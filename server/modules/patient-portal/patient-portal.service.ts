import { Inject, Injectable, Logger, NotFoundException, ConflictException, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { and, eq, isNull, or } from 'drizzle-orm';
import * as nodemailer from 'nodemailer';
import { appSettings, patientMaster } from '@server/database/schema';
import { ClinicService } from '@server/modules/clinic/clinic.service';

/* 院内统一发信账号，环境变量优先 */
const PORTAL_SMTP_HOST = process.env.SMTP_HOST || 'smtp.163.com';
const PORTAL_SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const PORTAL_SMTP_SECURE = String(process.env.SMTP_SECURE || 'true') !== 'false';
const PORTAL_SMTP_USER = process.env.SMTP_USER || 'nailongguodyrmyy@163.com';
const PORTAL_SMTP_PASS = process.env.SMTP_PASS || 'SSutqM8yhC8c7Umz';
const PORTAL_SMTP_FROM = process.env.SMTP_FROM || PORTAL_SMTP_USER;
const PORTAL_SMTP_FROM_NAME = '奶龙国奶蛙市第一人民医院';

export interface PortalAccountRecord {
  id: string;
  name: string;
  idCard?: string;
  email: string;
  password: string;
  relation?: string;
  patientId?: string;
  /** 一个账号可绑定多张电子健康卡；patientId 始终是当前主卡 */
  patientIds?: string[];
  patientNo?: string;
  status: 'active' | 'disabled';
  /** 图文咨询永久拒诊：置 true 后该账号无法再发起/继续图文咨询 */
  consultBlocked?: boolean;
  /** 挂号永久拒诊：置 true 后该账号无法在挂号端自助挂号 */
  registrationBlocked?: boolean;
  /** 永久拒诊时间，便于追溯 */
  blockedAt?: string;
  createdAt: string;
  lastLoginAt?: string;
  createdBy?: string;
}

interface PortalPatientPayload {
  id: string;
  name: string;
  gender: string;
  age: string;
  patientNo: string;
  inpatientNo: string;
  idCard: string;
  phone: string;
  address?: string;
  relation?: string;
  department: string;
  bedNo: string;
}

const STORAGE_KEY = 'patient_portal_accounts';
const CODE_KEY = 'patient_portal_codes';

@Injectable()
export class PatientPortalService {
  private readonly logger = new Logger(PatientPortalService.name);
  private mailer: nodemailer.Transporter | null = null;

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
    private readonly clinicService: ClinicService,
  ) {}

  /**
   * 患者端「门诊病历」只读查询。
   * 患者端账号 ≠ 医生端账号，原 /api/clinic/records/mine 按医生 userId 过滤，
   * 患者自己登录永远查不到医生开的病历；这里按就诊人姓名查（带身份证时只用来收敛同名）。
   */
  async listClinicRecords(patientName: string, idCard?: string) {
    const name = String(patientName || '').trim();
    if (!name) return { items: [], total: 0 };
    const items = await this.clinicService.listByPatientName({ patientName: name, limit: 100 });
    /* 病历表里没有身份证字段，同名只能靠调用方（患者端）再按 idCard 收敛，这里原样返回 */
    void idCard;
    return { items, total: items.length };
  }

  /* 验证码必须落库：云端可能多实例运行，内存 Map 会出现“这台发、那台校验”导致永远提示已过期。
     同一邮箱保留最近 3 个未过期验证码，避免用户连点两次后拿第一封邮件的码被判错。 */
  private async readCodes(): Promise<Record<string, Array<{ code: string; name: string; expiresAt: number }>>> {
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, CODE_KEY))
      .limit(1);
    if (!row || !row.settingValue) return {};
    try {
      const parsed = JSON.parse(row.settingValue);
      if (!parsed || typeof parsed !== 'object') return {};
      const result: Record<string, Array<{ code: string; name: string; expiresAt: number }>> = {};
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (Array.isArray(value)) {
          result[key] = value.filter((item) => item && typeof item === 'object') as Array<{ code: string; name: string; expiresAt: number }>;
        } else if (value && typeof value === 'object') {
          result[key] = [value as { code: string; name: string; expiresAt: number }];
        }
      }
      return result;
    } catch {
      return {};
    }
  }

  private async writeCodes(map: Record<string, Array<{ code: string; name: string; expiresAt: number }>>): Promise<void> {
    const now = Date.now();
    /* 顺手清理过期项，避免无限增长 */
    for (const key of Object.keys(map)) {
      const kept = (map[key] || []).filter((item) => item && item.expiresAt > now);
      if (kept.length) map[key] = kept;
      else delete map[key];
    }
    const value = JSON.stringify(map);
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, CODE_KEY))
      .limit(1);
    if (row) {
      await this.db.update(appSettings).set({ settingValue: value }).where(eq(appSettings.settingKey, CODE_KEY));
    } else {
      await this.db.insert(appSettings).values({ settingKey: CODE_KEY, settingValue: value });
    }
  }

  private async saveCode(email: string, code: string, name: string): Promise<void> {
    const map = await this.readCodes();
    const list = (map[email] || []).filter((item) => item.expiresAt > Date.now());
    list.unshift({ code, name, expiresAt: Date.now() + 10 * 60 * 1000 });
    map[email] = list.slice(0, 3);
    await this.writeCodes(map);
  }

  private async getCodes(email: string): Promise<Array<{ code: string; name: string; expiresAt: number }>> {
    const map = await this.readCodes();
    return (map[email] || []).filter((item) => item.expiresAt >= Date.now());
  }

  private async clearCode(email: string): Promise<void> {
    const map = await this.readCodes();
    if (map[email]) {
      delete map[email];
      await this.writeCodes(map);
    }
  }

  private getMailer(): nodemailer.Transporter {
    if (!this.mailer) {
      this.mailer = nodemailer.createTransport({
        host: PORTAL_SMTP_HOST,
        port: PORTAL_SMTP_PORT,
        secure: PORTAL_SMTP_SECURE,
        auth: { user: PORTAL_SMTP_USER, pass: PORTAL_SMTP_PASS },
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 20000,
      });
    }
    return this.mailer;
  }

  private async readAll(): Promise<PortalAccountRecord[]> {
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, STORAGE_KEY))
      .limit(1);
    if (!row || !row.settingValue) return [];
    try {
      const parsed = JSON.parse(row.settingValue);
      return Array.isArray(parsed) ? (parsed as PortalAccountRecord[]) : [];
    } catch {
      return [];
    }
  }

  private async writeAll(list: PortalAccountRecord[]): Promise<void> {
    const value = JSON.stringify(list);
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, STORAGE_KEY))
      .limit(1);
    if (row) {
      await this.db.update(appSettings).set({ settingValue: value }).where(eq(appSettings.settingKey, STORAGE_KEY));
    } else {
      await this.db.insert(appSettings).values({ settingKey: STORAGE_KEY, settingValue: value });
    }
  }

  private mask(account: PortalAccountRecord): PortalAccountRecord {
    const pwd = String(account.password || '');
    /* 列表接口不得回传明文密码，只给掩码 */
    return {
      ...account,
      password: '',
      maskedPassword: pwd ? `${pwd.slice(0, 2)}****${pwd.slice(-2)}` : '',
    } as PortalAccountRecord;
  }

  private toPatientPayload(row: Record<string, unknown> | null | undefined): PortalPatientPayload | null {
    if (!row) return null;
    const extra = (row.extra || {}) as Record<string, unknown>;
    const outpatientNos = (row.outpatientNos || []) as string[];
    const inpatientNos = (row.inpatientNos || []) as string[];
    return {
      id: String(row.id || ''),
      name: String(row.name || ''),
      gender: String(row.gender || ''),
      age: String(row.age || ''),
      patientNo: String(outpatientNos[0] || ''),
      inpatientNo: String(inpatientNos[0] || ''),
      idCard: String(row.idCard || ''),
      phone: String(row.phone || ''),
      address: String(extra.address || ''),
      relation: String(extra.relation || ''),
      department: String(extra.department || ''),
      bedNo: String(extra.bedNo || ''),
    };
  }

  private async findPatient(idCard?: string, name?: string): Promise<Record<string, unknown> | null> {
    const cleanId = String(idCard || '').replace(/\s/g, '').toUpperCase();
    const cleanName = String(name || '').trim();
    const filters = [];
    if (cleanId) filters.push(eq(patientMaster.idCard, cleanId));
    if (cleanName) filters.push(eq(patientMaster.name, cleanName));
    if (filters.length === 0) return null;
    const rows = await this.db
      .select()
      .from(patientMaster)
      .where(and(isNull(patientMaster.deletedAt), filters.length > 1 ? or(...filters) : filters[0]))
      .limit(1);
    return (rows[0] as unknown as Record<string, unknown>) || null;
  }

  /** 无身份证绑卡时按「姓名 + 邮箱」定位已有就诊人，避免同名重复建档 */
  private async findPatientByNameEmail(name?: string, email?: string): Promise<Record<string, unknown> | null> {
    const cleanName = String(name || '').trim();
    if (!cleanName) return null;
    const rows = await this.db
      .select()
      .from(patientMaster)
      .where(and(isNull(patientMaster.deletedAt), eq(patientMaster.name, cleanName)));
    const list = (rows || []) as unknown as Record<string, unknown>[];
    if (list.length === 0) return null;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (cleanEmail) {
      const hit = list.find((item) => String(((item.extra || {}) as Record<string, unknown>).email || '').toLowerCase() === cleanEmail);
      if (hit) return hit;
    }
    return list[0];
  }

  private async findPatientById(id?: string): Promise<Record<string, unknown> | null> {
    if (!id) return null;
    const rows = await this.db
      .select()
      .from(patientMaster)
      .where(and(eq(patientMaster.id, id), isNull(patientMaster.deletedAt)))
      .limit(1);
    return (rows[0] as unknown as Record<string, unknown>) || null;
  }

  /**
   * 就诊卡号统一为 LEKE + 年月日 + 4 位序号。
   * allowCreate=false 时只认患者主档里已有的 LEKE 号，不新发卡（注册/新增账号沿用“没有就为空”）。
   * allowCreate=true 用于把历史门诊号（MZ…）统一改成 LEKE 规格。
   */
  private async ensureLekeCardNo(
    patient: Record<string, unknown> | null | undefined,
    accounts: PortalAccountRecord[],
    allowCreate = false,
  ): Promise<string> {
    if (!patient) return '';
    const nos: string[] = Array.isArray(patient.outpatientNos) ? (patient.outpatientNos as string[]) : [];
    const own = [...nos, String(patient.patientNo || '')];
    for (const n of own) {
      if (/^LEKE/i.test(String(n || ''))) return String(n);
    }
    if (!allowCreate) return '';
    const used = new Set<string>();
    own.forEach((n) => { const v = String(n || '').trim(); if (v) used.add(v); });
    accounts.forEach((a) => { const v = String(a?.patientNo || '').trim(); if (v) used.add(v); });
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    let no = '';
    for (let i = 0; i < 200; i += 1) {
      const cand = `LEKE${ymd}${Math.floor(1000 + Math.random() * 9000)}`;
      if (!used.has(cand)) { no = cand; break; }
    }
    if (!no) no = `LEKE${ymd}${String(Date.now()).slice(-4)}`;
    await this.db
      .update(patientMaster)
      .set({ outpatientNos: [no, ...nos] })
      .where(eq(patientMaster.id, String(patient.id)));
    return no;
  }

  private async ensurePatient(name: string, idCard?: string, gender?: string, age?: string): Promise<Record<string, unknown> | null> {
    const existing = await this.findPatient(idCard, idCard ? undefined : name);
    if (existing) return existing;
    const cleanId = String(idCard || '').replace(/\s/g, '').toUpperCase();
    let derivedGender = String(gender || '');
    let derivedAge = String(age || '');
    if (cleanId.length === 18) {
      if (!derivedGender) derivedGender = Number(cleanId.slice(16, 17)) % 2 === 1 ? '男' : '女';
      if (!derivedAge) {
        const birthYear = Number(cleanId.slice(6, 10));
        if (!Number.isNaN(birthYear)) derivedAge = String(Math.max(0, new Date().getFullYear() - birthYear));
      }
    }
    if (!name) return null;
    const [created] = await this.db
      .insert(patientMaster)
      .values({
        patientKey: `PA${Date.now()}${Math.floor(Math.random() * 900 + 100)}`,
        name,
        gender: derivedGender || null,
        age: derivedAge || null,
        idCard: cleanId || null,
      })
      .returning();
    return (created as unknown as Record<string, unknown>) || null;
  }

  private boundIds(account: PortalAccountRecord): string[] {
    const ids: string[] = [];
    [account.patientId, ...(account.patientIds || [])].forEach((id) => {
      const value = String(id || '').trim();
      if (value && !ids.includes(value)) ids.push(value);
    });
    return ids;
  }

  private async boundPatients(account: PortalAccountRecord): Promise<PortalPatientPayload[]> {
    const items: PortalPatientPayload[] = [];
    for (const id of this.boundIds(account)) {
      const row = await this.findPatientById(id);
      const payload = this.toPatientPayload(row);
      if (payload) items.push(payload);
    }
    return items;
  }

  /** 身份证号校验：18 位并校验末位，避免只凭姓名就绑定到他人档案 */
  private validIdCard(value: string): boolean {
    const id = String(value || '').replace(/\s/g, '').toUpperCase();
    if (!/^\d{17}[\dX]$/.test(id)) return false;
    const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
    const codes = '10X98765432';
    let sum = 0;
    for (let i = 0; i < 17; i += 1) sum += Number(id[i]) * weights[i];
    return codes[sum % 11] === id[17];
  }

  async listPatients(accountId: string) {
    const accounts = await this.readAll();
    const account = accounts.find((item) => String(item.id) === String(accountId));
    if (!account) throw new NotFoundException('账号不存在');
    if (account.status === 'disabled') throw new ForbiddenException('该账号已被停用');
    const items = await this.boundPatients(account);
    return { success: true, items, total: items.length };
  }

  /** 实名申领电子健康卡：按身份证号+姓名核验，绑定到已有账号，最多 5 张 */
  async bindPatient(accountId: string, body: Record<string, unknown>) {
    const accounts = await this.readAll();
    const account = accounts.find((item) => String(item.id) === String(accountId));
    if (!account) throw new NotFoundException('账号不存在');
    if (account.status === 'disabled') throw new ForbiddenException('该账号已被停用，请联系医院管理员');
    const name = String(body?.name || '').trim();
    const idCard = String(body?.idCard || '').replace(/\s/g, '').toUpperCase();
    const phone = String(body?.phone || '').trim();
    const address = String(body?.address || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const relation = String(body?.relation || '本人').trim() || '本人';
    const noId = body?.noId === true;
    if (!name) throw new BadRequestException('请填写就诊人姓名');
    if (!noId) {
      if (!idCard) throw new BadRequestException('请填写身份证号');
      if (!this.validIdCard(idCard)) throw new BadRequestException('身份证号格式不正确，请核对后重试');
    }
    if (phone && !/^1\d{10}$/.test(phone)) throw new BadRequestException('手机号码格式不正确');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestException('邮箱格式不正确，请核对后重试');
    if (this.boundIds(account).length >= 5) throw new BadRequestException('每个账号最多可绑定五张就诊卡');

    let patient = noId ? await this.findPatientByNameEmail(name, email) : await this.findPatient(idCard, undefined);
    if (patient) {
      const storedName = String(patient.name || '').trim();
      if (storedName && storedName !== name) throw new ConflictException('姓名与身份证号不一致，请核对后重试');
    }
    if (!patient) {
      const cleanId = noId ? '' : idCard;
      const gender = !noId && cleanId.length === 18 ? (Number(cleanId.slice(16, 17)) % 2 === 1 ? '男' : '女') : null;
      const age = !noId && cleanId.length === 18
        ? String(Math.max(0, new Date().getFullYear() - Number(cleanId.slice(6, 10))))
        : null;
      const [created] = await this.db
        .insert(patientMaster)
        .values({
          patientKey: `PA${Date.now()}${Math.floor(Math.random() * 900 + 100)}`,
          name,
          gender,
          age,
          idCard: cleanId || null,
          phone: phone || null,
          extra: email ? { address, relation, email } : { address, relation },
        })
        .returning();
      patient = (created as unknown as Record<string, unknown>) || null;
    } else if (phone || address || relation || email) {
      const extra = ((patient.extra || {}) as Record<string, unknown>);
      const [updated] = await this.db
        .update(patientMaster)
        .set({
          phone: phone || (patient.phone as string) || null,
          extra: { ...extra, address: address || extra.address || '', relation: relation || extra.relation || '本人', email: email || extra.email || '' },
        })
        .where(eq(patientMaster.id, String(patient.id)))
        .returning();
      patient = (updated as unknown as Record<string, unknown>) || patient;
    }
    if (!patient) throw new BadRequestException('申领失败，请稍后重试');

    const ids = this.boundIds(account);
    if (!ids.includes(String(patient.id))) ids.push(String(patient.id));
    account.patientIds = ids;
    if (!account.patientId) account.patientId = String(patient.id);
    await this.writeAll(accounts);
    const items = await this.boundPatients(account);
    return { success: true, patient: this.toPatientPayload(patient), items, total: items.length };
  }

  async sendCode(email: string, name: string) {
    const clean = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw new BadRequestException('请输入正确的邮箱地址');
    if (!String(name || '').trim()) throw new BadRequestException('请填写姓名');
    const accounts = await this.readAll();
    const exists = accounts.find((item) => String(item.email || '').toLowerCase() === clean);
    if (exists && exists.status === 'disabled') throw new ForbiddenException('该账号已被禁用，请联系医院管理员');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await this.saveCode(clean, code, String(name).trim());
    const displayName = String(name).trim();
    try {
      await this.getMailer().sendMail({
        from: `"${PORTAL_SMTP_FROM_NAME}" <${PORTAL_SMTP_FROM}>`,
        to: clean,
        subject: `${PORTAL_SMTP_FROM_NAME} · 就诊人绑定验证码`,
        text: `${displayName}，你好!

我们已收到你要求获得${PORTAL_SMTP_FROM_NAME}帐户所用的一次性代码(验证码)的申请。

你的一次性代码(验证码)为: ${code}

仅在官方网站或应用上输入此代码(验证码)。不要与任何人共享。我们绝不会在官方平台之外索要它。

谢谢，
${PORTAL_SMTP_FROM_NAME}帐户团队`,
      });
    } catch (error) {
      await this.clearCode(clean);
      this.logger.error(`验证码邮件发送失败 to=${clean}: ${(error as Error)?.message || error}`);
      throw new BadRequestException('验证码邮件发送失败，请稍后重试，或联系医院挂号窗口处理');
    }
    return { success: true, message: `验证码已发送至 ${clean}，请到邮箱查收（含垃圾邮件箱）` };
  }

  async register(body: Record<string, unknown>) {
    const email = String(body?.email || '').trim().toLowerCase();
    const name = String(body?.name || '').trim();
    const idCard = String(body?.idCard || '').replace(/\s/g, '').toUpperCase();
    const password = String(body?.password || '').trim();
    const code = String(body?.code || '').trim();
    if (!name || !email || !password || !code) throw new BadRequestException('请完整填写注册信息（身份证号可不填）');
    if (password.length < 6) throw new BadRequestException('密码至少 6 位');
    const codes = await this.getCodes(email);
    const matched = codes.find((item) => item.code === code);
    if (!matched) throw new BadRequestException('验证码错误或已过期，请点“获取验证码”重新获取');
    if (matched.name !== name) throw new BadRequestException('验证码与姓名不匹配');
    const accounts = await this.readAll();
    if (accounts.some((item) => String(item.email || '').toLowerCase() === email)) throw new ConflictException('该邮箱已注册');
    const patient = (await this.ensurePatient(name, idCard)) || null;
    /* 注册不自动发就诊卡号：只认患者主档里已有的 LEKE 卡号，没有就留空 */
    /* 注册即发就诊卡号（LEKE 规格），保证每个账号都能绑定/挂号 */
    const patientNo = await this.ensureLekeCardNo(patient, accounts, true);
    const account: PortalAccountRecord = {
      id: `PA${Date.now()}`,
      name,
      idCard,
      email,
      password,
      relation: String(body?.relation || '本人'),
      patientId: patient ? String(patient.id) : undefined,
      patientIds: patient ? [String(patient.id)] : [],
      patientNo,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    accounts.push(account);
    await this.writeAll(accounts);
    await this.clearCode(email);
    return { success: true, account: this.mask(account), patient: this.toPatientPayload(patient) };
  }

  async login(email: string, password: string) {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean || !password) throw new BadRequestException('请输入邮箱和密码');
    const accounts = await this.readAll();
    const account = accounts.find((item) => String(item.email || '').toLowerCase() === clean);
    if (!account) throw new UnauthorizedException('邮箱或密码错误');
    /* 被管理员停用的账号：直接明确告知「因违规被停用」，不要提示邮箱密码错误 */
    if (account.status === 'disabled') throw new ForbiddenException('你的账号因违规已被停用，无法登录；如有疑问请联系门诊服务台');
    if (String(account.password || '') !== String(password)) throw new UnauthorizedException('邮箱或密码错误');
    account.lastLoginAt = new Date().toISOString();
    await this.writeAll(accounts);
    const patient = (await this.findPatientById(account.patientId)) || (await this.findPatient(account.idCard, account.name));
    return { success: true, account: this.mask(account), patient: this.toPatientPayload(patient), patients: await this.boundPatients(account) };
  }

  /** 会话状态：供患者端轮询，账号被停用即返回 disabled，前端立刻踢出 */
  async getAccountSessionState(id: string): Promise<{ exists: boolean; status: 'active' | 'disabled'; message: string }> {
    const accounts = await this.readAll();
    const account = accounts.find((item) => String(item.id) === String(id));
    if (!account) return { exists: false, status: 'disabled', message: '该账号不存在或已被删除' };
    if (account.status === 'disabled') {
      return { exists: true, status: 'disabled', message: '你的账号因违规已被停用' };
    }
    return { exists: true, status: 'active', message: '' };
  }

  async list() {
    const accounts = await this.readAll();
    const items = [];
    let migrated = false;
    for (const account of accounts) {
      const patient = (await this.findPatientById(account.patientId)) || (await this.findPatient(account.idCard, account.name));
      /* 卡号规格统一：旧门诊号(MZ…)换成 LEKE；空号只在主档本来就有 LEKE 时补齐，不新发 */
      const current = String(account.patientNo || '');
      if (!/^LEKE/i.test(current)) {
        /* 每个账号必须有就诊卡号：旧门诊号(MZ…)换成 LEKE，空号直接发一张 */
        const leke = await this.ensureLekeCardNo(patient, accounts, true);
        if (leke && leke !== current) {
          account.patientNo = leke;
          migrated = true;
        }
      }
      const patientPayload = this.toPatientPayload(patient);
      if (patientPayload && !patientPayload.patientNo && account.patientNo) patientPayload.patientNo = account.patientNo;
      items.push({ ...this.mask(account), patient: patientPayload });
    }
    if (migrated) await this.writeAll(accounts);
    return { items, total: items.length };
  }

  async create(body: Record<string, unknown>) {
    const email = String(body?.email || '').trim().toLowerCase();
    const name = String(body?.name || '').trim();
    const password = String(body?.password || '').trim();
    if (!name || !email || !password) throw new BadRequestException('姓名、邮箱、密码必填');
    const accounts = await this.readAll();
    if (accounts.some((item) => String(item.email || '').toLowerCase() === email)) throw new ConflictException('该邮箱已存在');
    const patient = await this.ensurePatient(name, String(body?.idCard || ''), String(body?.gender || ''), String(body?.age || ''));
    /* 后台新增账号同样不新发卡号，只沿用患者已有的 LEKE 卡号 */
    /* 注册即发就诊卡号（LEKE 规格），保证每个账号都能绑定/挂号 */
    const patientNo = await this.ensureLekeCardNo(patient, accounts, true);
    const account: PortalAccountRecord = {
      id: `PA${Date.now()}`,
      name,
      idCard: String(body?.idCard || ''),
      email,
      password,
      relation: String(body?.relation || '本人'),
      patientId: patient ? String(patient.id) : undefined,
      patientIds: patient ? [String(patient.id)] : [],
      patientNo,
      status: body?.status === 'disabled' ? 'disabled' : 'active',
      createdAt: new Date().toISOString(),
      createdBy: 'admin',
    };
    accounts.push(account);
    await this.writeAll(accounts);
    return { success: true, account: this.mask(account), patient: this.toPatientPayload(patient) };
  }

  async update(id: string, body: Record<string, unknown>) {
    const accounts = await this.readAll();
    const index = accounts.findIndex((item) => String(item.id) === String(id));
    if (index < 0) throw new NotFoundException('账号不存在');
    if (body?.password) accounts[index].password = String(body.password);
    if (body?.status) accounts[index].status = body.status === 'disabled' ? 'disabled' : 'active';
    /* 永久拒诊开关：图文咨询 / 挂号 分别独立控制 */
    if (body?.consultBlocked !== undefined) {
      accounts[index].consultBlocked = body.consultBlocked === true || body.consultBlocked === 'true';
      accounts[index].blockedAt = new Date().toISOString();
    }
    if (body?.registrationBlocked !== undefined) {
      accounts[index].registrationBlocked = body.registrationBlocked === true || body.registrationBlocked === 'true';
      accounts[index].blockedAt = new Date().toISOString();
    }
    if (body?.name) accounts[index].name = String(body.name);
    /* 后台可手工设置/修改就诊卡号：必须 LEKE + 8 位日期 + 4 位序号，且不能被别的账号占用 */
    if (body?.patientNo !== undefined) {
      const cardNo = String(body.patientNo || '').replace(/\s/g, '').toUpperCase();
      if (!/^LEKE\d{12}$/.test(cardNo)) {
        throw new BadRequestException('就诊卡号格式应为 LEKE + 8 位日期 + 4 位序号，例如 LEKE202612190001');
      }
      if (accounts.some((item, i) => i !== index && String(item.patientNo || '').toUpperCase() === cardNo)) {
        throw new ConflictException('该就诊卡号已被其他账号占用');
      }
      accounts[index].patientNo = cardNo;
      const patient = (await this.findPatientById(accounts[index].patientId))
        || (await this.findPatient(accounts[index].idCard, accounts[index].name));
      if (patient) {
        const nos: string[] = Array.isArray(patient.outpatientNos) ? (patient.outpatientNos as string[]) : [];
        const rest = nos.filter((no) => String(no || '').toUpperCase() !== cardNo);
        await this.db
          .update(patientMaster)
          .set({ outpatientNos: [cardNo, ...rest] })
          .where(eq(patientMaster.id, String(patient.id)));
      }
    }
    /* 后台可手工设置性别/年龄：账号与绑定的门诊患者主档同步 */
    const genderInput = body?.gender === undefined ? undefined : String(body.gender || '').trim();
    const ageInput = body?.age === undefined ? undefined : String(body.age ?? '').replace(/[^\d]/g, '');
    if (genderInput !== undefined) accounts[index].gender = genderInput;
    if (ageInput !== undefined) accounts[index].age = ageInput;
    if (genderInput !== undefined || ageInput !== undefined) {
      const patient = (await this.findPatientById(accounts[index].patientId))
        || (await this.findPatient(accounts[index].idCard, accounts[index].name));
      if (patient) {
        const patch: Record<string, unknown> = {};
        if (genderInput !== undefined) patch.gender = genderInput;
        if (ageInput !== undefined && ageInput !== '') patch.age = Number(ageInput);
        await this.db
          .update(patientMaster)
          .set(patch)
          .where(eq(patientMaster.id, String(patient.id)));
      }
    }
    await this.writeAll(accounts);
    return { success: true, account: this.mask(accounts[index]) };
  }

  async remove(id: string) {
    const accounts = await this.readAll();
    const kept = accounts.filter((item) => String(item.id) !== String(id));
    if (kept.length === accounts.length) throw new NotFoundException('账号不存在');
    await this.writeAll(kept);
    return { success: true };
  }
}
