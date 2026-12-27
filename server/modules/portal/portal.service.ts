import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq } from 'drizzle-orm';
import { appSettings, patientMaster } from '@server/database/schema';
import { MailService } from '../mail/mail.service';

export interface PortalServiceRequestRecord {
  id: string;
  requestNo?: string;
  serviceKey: string;
  serviceTitle: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  values: Record<string, string>;
  status: string;
  reply?: string;
  createdAt: string;
  repliedAt?: string;
}

export interface PortalConsultMessage {
  id: string;
  sender: 'patient' | 'doctor';
  senderName?: string;
  text: string;
  image?: string;
  at: string;
}

export interface PortalConsultThread {
  id: string;
  threadNo?: string;
  patientName: string;
  patientNo?: string;
  phone?: string;
  dept?: string;
  service?: string;
  doctorName?: string;
  subject?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  reply?: string;
  messages: PortalConsultMessage[];
}

const STORAGE_KEY = 'portal_service_requests';
const CONSULT_KEY = 'portal_consult_threads';

const PORTAL_NOTIFY_ACCOUNT_KEY = 'patient_portal_accounts';
/** 最近一次「医生回复邮件」发送结果，按患者归档，供门诊工作站展示 */
const PORTAL_NOTIFY_STATUS_KEY = 'portal_reply_notify_status';
const PORTAL_PUBLIC_BASE =
  process.env.APP_BASE_URL || 'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';

@Injectable()
export class PortalService {
  private readonly logger = new Logger(PortalService.name);

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
    private readonly mailService: MailService,
  ) {}

  /* ============ 医生回复邮件通知 ============ */
  /** 解析收件邮箱：优先患者端账号邮箱（账号姓名/绑定卡号匹配），其次病历主索引 */
  private async resolveNotifyEmail(params: {
    patientNo?: string;
    patientName?: string;
  }): Promise<string> {
    const name = String(params.patientName || '').trim();
    const no = String(params.patientNo || '').trim();
    try {
      const accounts = await this.readStore<Record<string, unknown>>(PORTAL_NOTIFY_ACCOUNT_KEY);
      const matched = accounts.find((item) => {
        const accountName = String(item?.name || '').trim();
        const accountNo = String(item?.patientNo || '').trim();
        const boundNames = Array.isArray(item?.patientNames)
          ? (item.patientNames as unknown[]).map((v) => String(v || '').trim())
          : [];
        if (name && (accountName === name || boundNames.includes(name))) return true;
        if (no && accountNo === no) return true;
        return false;
      });
      const email = String(matched?.email || '').trim();
      if (email) return email;
    } catch (err) {
      this.logger.warn(`读取患者端账号邮箱失败: ${err instanceof Error ? err.message : String(err)}`);
    }
    try {
      if (no) {
        const byNo = await this.mailService.getPatientEmailByNo(no);
        if (byNo) return byNo;
      }
      if (name) {
        const [row] = await this.db
          .select({ email: patientMaster.email })
          .from(patientMaster)
          .where(eq(patientMaster.name, name))
          .limit(1);
        if (row?.email) return row.email;
      }
    } catch (err) {
      this.logger.warn(`按病历主索引取邮箱失败: ${err instanceof Error ? err.message : String(err)}`);
    }
    return '';
  }

  /** 备用通知邮箱：患者没登记邮箱时，至少让院方邮箱收到一封，避免「回复了但没人知道」 */
  private static readonly FALLBACK_NOTIFY_EMAIL = 'nailongguodyrmyy@163.com';

  private async resolveFallbackNotifyEmail(): Promise<string> {
    try {
      const [row] = await this.db
        .select()
        .from(appSettings)
        .where(eq(appSettings.settingKey, 'portal_reply_notify_fallback_email'))
        .limit(1);
      const value = String(row?.settingValue || '').trim();
      if (value) return value;
    } catch {
      /* 读不到就走默认 */
    }
    return PortalService.FALLBACK_NOTIFY_EMAIL;
  }

  /** 对外查询：这条会话回复后邮件会发到哪个邮箱（门诊工作站展示给医生看） */
  async getReplyNotifyEmail(params: { patientNo?: string; patientName?: string }): Promise<{ email: string; fallback: boolean }> {
    const email = await this.resolveNotifyEmail(params);
    if (email) return { email, fallback: false };
    return { email: await this.resolveFallbackNotifyEmail(), fallback: true };
  }

  private buildReplyEmailHtml(params: {
    patientName: string;
    doctorName: string;
    subject: string;
    replyText: string;
    scene: 'consult' | 'request';
  }): string {
    const { patientName, doctorName, subject, replyText } = params;
    const sceneText = params.scene === 'consult' ? '图文咨询' : '在线留言';
    const link = `${PORTAL_PUBLIC_BASE}/patient`;
    const safeName = patientName || '您好';
    const safeDoctor = doctorName || '接诊医生';
    const safeSubject = subject || sceneText;
    const safeReply = (replyText || '[医生回复了图片/语音]')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br />');
    return `
      <div style="font-family: Arial, 'Microsoft YaHei', sans-serif; max-width: 580px; margin: 0 auto; color: #222; font-size: 14px; line-height: 1.9;">
        <div style="border-bottom: 2px solid #1fac93; padding-bottom: 10px; margin-bottom: 18px;">
          <div style="font-size: 17px; font-weight: bold;">奶龙国奶蛙市第一人民医院</div>
          <div style="font-size: 11px; color: #888; letter-spacing: 1px;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
        </div>
        <p>${safeName}，您好：</p>
        <p>您在<b>${sceneText}</b>中提交的「${safeSubject}」，<b>${safeDoctor}</b> 已回复，请及时查看消息。</p>
        <div style="background: #f5fbf9; border-left: 4px solid #1fac93; padding: 12px 14px; margin: 14px 0; border-radius: 4px;">
          <div style="font-size: 12px; color: #6b7c76; margin-bottom: 6px;">医生回复内容</div>
          <div style="font-size: 14px; color: #1a1a1a;">${safeReply}</div>
        </div>
        <p style="margin: 22px 0;">
          <a href="${link}" style="display: inline-block; background: #1fac93; color: #fff; text-decoration: none; padding: 10px 22px; border-radius: 6px; font-size: 14px;">进入患者端查看消息</a>
        </p>
        <p style="font-size: 12px; color: #888;">若按钮无法点击，请复制链接在浏览器打开：<br />${link}</p>
        <p style="font-size: 12px; color: #888; margin-top: 18px;">本邮件由系统自动发送，请勿直接回复。</p>
      </div>
    `;
  }

  /** 医生回复后发邮件通知患者（失败只记日志，不影响回复本身） */
  private async notifyReplyByEmail(params: {
    patientNo?: string;
    patientName?: string;
    doctorName?: string;
    subject?: string;
    replyText?: string;
    scene: 'consult' | 'request';
  }): Promise<void> {
    try {
      const to = await this.resolveNotifyEmail({
        patientNo: params.patientNo,
        patientName: params.patientName,
      });
      const target = to || (await this.resolveFallbackNotifyEmail());
      if (!target) {
        this.logger.warn(`医生回复邮件未发送：患者「${params.patientName || '-'}」未登记邮箱`);
        return;
      }
      const subject =
        params.scene === 'consult'
          ? `【医生回复】${params.doctorName || '接诊医生'} 已回复您的图文咨询`
          : `【医生回复】您的在线留言已有回复`;
      const result = await this.mailService.sendRawHtmlEmail({
        to: target,
        subject,
        html: this.buildReplyEmailHtml({
          patientName: String(params.patientName || ''),
          doctorName: String(params.doctorName || ''),
          subject: String(params.subject || ''),
          replyText: String(params.replyText || ''),
          scene: params.scene,
        }),
      });
      if (!result.success) {
        this.logger.warn(`医生回复邮件发送失败(${target}): ${result.error || '未知错误'}`);
      }
      await this.recordNotifyResult(params, { to: target, ok: result.success, error: result.error || '' });
    } catch (err) {
      this.logger.warn(`医生回复邮件通知异常: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /** 归档最近一次邮件发送结果（每个患者只留一条） */
  private async recordNotifyResult(
    params: { patientNo?: string; patientName?: string },
    result: { to: string; ok: boolean; error?: string },
  ): Promise<void> {
    try {
      const list = await this.readStore<{
        key: string;
        to: string;
        ok: boolean;
        error?: string;
        at: string;
      }>(PORTAL_NOTIFY_STATUS_KEY);
      const key = String(params.patientNo || '').trim() || String(params.patientName || '').trim();
      if (!key) return;
      const next = list.filter((item) => item.key !== key);
      next.unshift({ key, to: result.to, ok: result.ok, error: result.error || '', at: new Date().toISOString() });
      await this.writeStore(PORTAL_NOTIFY_STATUS_KEY, next.slice(0, 300));
    } catch (err) {
      this.logger.warn(`记录邮件通知结果失败: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /** 门诊工作站展示：会发给谁 + 邮件服务状态 + 最近一次发送结果 */
  async getNotifyStatus(params: { patientNo?: string; patientName?: string }): Promise<{
    email: string;
    fallback: boolean;
    smtpConfigured: boolean;
    last: { to: string; ok: boolean; error?: string; at: string } | null;
  }> {
    const email = await this.resolveNotifyEmail({ patientNo: params.patientNo, patientName: params.patientName });
    const target = email || (await this.resolveFallbackNotifyEmail());
    const status = this.mailService.getSmtpConfigStatus();
    let last: { to: string; ok: boolean; error?: string; at: string } | null = null;
    try {
      const list = await this.readStore<{ key: string; to: string; ok: boolean; error?: string; at: string }>(PORTAL_NOTIFY_STATUS_KEY);
      const key = String(params.patientNo || '').trim() || String(params.patientName || '').trim();
      const hit = list.find((item) => item.key === key);
      if (hit) last = { to: hit.to, ok: hit.ok, error: hit.error, at: hit.at };
    } catch {
      /* 读不到就没有历史记录 */
    }
    return { email: target, fallback: !email, smtpConfigured: Boolean(status.configured), last };
  }

  private async readAll(): Promise<PortalServiceRequestRecord[]> {
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, STORAGE_KEY))
      .limit(1);
    if (!row || !row.settingValue) return [];
    try {
      const parsed = JSON.parse(row.settingValue);
      return Array.isArray(parsed) ? (parsed as PortalServiceRequestRecord[]) : [];
    } catch {
      return [];
    }
  }

  private async writeAll(list: PortalServiceRequestRecord[]): Promise<void> {
    const value = JSON.stringify(list);
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, STORAGE_KEY))
      .limit(1);
    if (row) {
      await this.db
        .update(appSettings)
        .set({ settingValue: value })
        .where(eq(appSettings.settingKey, STORAGE_KEY));
    } else {
      await this.db.insert(appSettings).values({ settingKey: STORAGE_KEY, settingValue: value });
    }
  }

  private nextRequestNo(list: PortalServiceRequestRecord[]): string {
    const now = new Date();
    const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const prefix = `PT${day}`;
    let seq = 0;
    for (const item of list) {
      const no = String(item.requestNo || '');
      if (no.startsWith(prefix)) {
        const n = Number.parseInt(no.slice(prefix.length), 10);
        if (!Number.isNaN(n) && n > seq) seq = n;
      }
    }
    return `${prefix}${String(seq + 1).padStart(3, '0')}`;
  }

  async list(patientName?: string): Promise<PortalServiceRequestRecord[]> {
    const all = await this.readAll();
    const rows = patientName
      ? all.filter((item) => String(item.patientName || '') === String(patientName))
      : all;
    return rows
      .slice()
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  async create(dto: {
    serviceKey?: string;
    serviceTitle?: string;
    patientName?: string;
    patientNo?: string;
    phone?: string;
    values?: Record<string, string>;
  }): Promise<PortalServiceRequestRecord> {
    const serviceKey = String(dto.serviceKey || '').trim();
    if (!serviceKey) throw new Error('缺少服务编号');
    const list = await this.readAll();
    const record: PortalServiceRequestRecord = {
      id: `psr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      requestNo: this.nextRequestNo(list),
      serviceKey,
      serviceTitle: String(dto.serviceTitle || ''),
      patientName: String(dto.patientName || ''),
      patientNo: dto.patientNo ? String(dto.patientNo) : '',
      phone: dto.phone ? String(dto.phone) : '',
      values: dto.values && typeof dto.values === 'object' ? dto.values : {},
      status: '待处理',
      reply: '',
      createdAt: new Date().toISOString(),
    };
    list.unshift(record);
    await this.writeAll(list);
    return record;
  }

  async update(
    id: string,
    dto: { reply?: string; status?: string },
  ): Promise<PortalServiceRequestRecord | null> {
    const list = await this.readAll();
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx < 0) return null;
    const current = list[idx];
    const next: PortalServiceRequestRecord = { ...current };
    if (dto.reply !== undefined) next.reply = String(dto.reply);
    if (dto.status !== undefined) next.status = String(dto.status);
    if (dto.status === '已回复' || dto.reply !== undefined) {
      next.repliedAt = new Date().toISOString();
    }
    list[idx] = next;
    await this.writeAll(list);
    /* 医生回复在线留言后，邮件通知患者及时查看 */
    if (dto.reply !== undefined && String(dto.reply).trim()) {
      await this.notifyReplyByEmail({
        patientNo: next.patientNo,
        patientName: next.patientName,
        subject: next.serviceTitle || '在线留言',
        replyText: String(dto.reply),
        scene: 'request',
      });
    }
    return next;
  }

  /* ---------------- 互联网医院图文咨询会话（患者端发起，门诊工作站回复） ---------------- */
  private async readStore<T>(key: string): Promise<T[]> {
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, key))
      .limit(1);
    if (!row || !row.settingValue) return [];
    try {
      const parsed = JSON.parse(row.settingValue);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  private async writeStore<T>(key: string, list: T[]): Promise<void> {
    const value = JSON.stringify(list);
    const [row] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, key))
      .limit(1);
    if (row) {
      await this.db.update(appSettings).set({ settingValue: value }).where(eq(appSettings.settingKey, key));
    } else {
      await this.db.insert(appSettings).values({ settingKey: key, settingValue: value });
    }
  }

  async listConsults(patientName?: string): Promise<PortalConsultThread[]> {
    const all = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const rows = patientName
      ? all.filter((item) => String(item.patientName || '') === String(patientName))
      : all;
    return rows.slice().sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
  }

  async getConsult(id: string): Promise<PortalConsultThread | null> {
    const all = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    return all.find((item) => String(item.id) === String(id)) || null;
  }

  async createConsult(dto: {
    patientName?: string;
    patientNo?: string;
    phone?: string;
    dept?: string;
    service?: string;
    doctorName?: string;
    subject?: string;
    symptom?: string;
  }): Promise<PortalConsultThread> {
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const now = new Date().toISOString();
    const symptom = String(dto.symptom || '').trim();
    const thread: PortalConsultThread = {
      id: `ict_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      patientName: String(dto.patientName || ''),
      patientNo: dto.patientNo ? String(dto.patientNo) : '',
      phone: dto.phone ? String(dto.phone) : '',
      dept: String(dto.dept || ''),
      service: String(dto.service || 'consult'),
      doctorName: String(dto.doctorName || ''),
      subject: String(dto.subject || symptom.slice(0, 24) || '图文咨询'),
      status: '待回复',
      createdAt: now,
      updatedAt: now,
      reply: '',
      messages: symptom
        ? [{ id: `msg_${Date.now()}_1`, sender: 'patient', senderName: String(dto.patientName || ''), text: symptom, at: now }]
        : [],
    };
    list.unshift(thread);
    await this.writeStore(CONSULT_KEY, list);
    return thread;
  }

  async appendConsultMessage(
    id: string,
    dto: { sender?: string; text?: string; senderName?: string; image?: string },
  ): Promise<PortalConsultThread | null> {
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx < 0) return null;
    const current = list[idx];
    const text = String(dto.text || '').trim();
    const image = String(dto.image || '').trim();
    if (!text && !image) return current;
    const at = new Date().toISOString();
    const sender: 'patient' | 'doctor' = dto.sender === 'doctor' ? 'doctor' : 'patient';
    const messages = Array.isArray(current.messages) ? current.messages.slice() : [];
    /* 图文咨询对话规则在服务端强制：医生首次回复后 24 小时内有效，患者侧最多 20 条 */
    if (sender === 'patient') {
      const patientSent = messages.filter((msg) => msg.sender === 'patient').length;
      if (patientSent >= 20) {
        throw new BadRequestException('本次图文咨询已发送 20 条消息，对话已结束，如需继续请重新发起咨询');
      }
      const firstDoctor = messages.find((msg) => msg.sender === 'doctor');
      if (firstDoctor && Date.now() - new Date(firstDoctor.at).getTime() > 24 * 3600 * 1000) {
        throw new BadRequestException('本次图文咨询已超过 24 小时有效期，对话已结束，如需继续请重新发起咨询');
      }
    }
    messages.push({
      id: `msg_${Date.now()}_${messages.length + 1}`,
      sender,
      senderName: dto.senderName ? String(dto.senderName) : '',
      text,
      ...(image ? { image } : {}),
      at,
    });
    const next: PortalConsultThread = {
      ...current,
      messages,
      updatedAt: at,
      status: sender === 'doctor' ? '已回复' : '待回复',
      reply: sender === 'doctor' ? (text || '[图片]') : current.reply || '',
    };
    list[idx] = next;
    await this.writeStore(CONSULT_KEY, list);
    /* 医生回复图文咨询后，邮件通知患者及时查看 */
    if (sender === 'doctor') {
      await this.notifyReplyByEmail({
        patientNo: next.patientNo,
        patientName: next.patientName,
        doctorName: dto.senderName ? String(dto.senderName) : String(next.doctorName || ''),
        subject: next.subject || '图文咨询',
        replyText: text || '[图片]',
        scene: 'consult',
      });
    }
    return next;
  }
}
