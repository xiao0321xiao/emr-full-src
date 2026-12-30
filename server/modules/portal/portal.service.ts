import { BadRequestException, ForbiddenException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, sql } from 'drizzle-orm';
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
  /** 单张图片（旧字段，兼容历史消息） */
  image?: string;
  /** 批量图片（最多 9 张，data URL） */
  images?: string[];
  /** 批量视频（最多 3 个，data URL） */
  videos?: string[];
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
  /** 医生拒诊：拒诊时间、原因、退款状态 */
  rejectedAt?: string;
  rejectReason?: string;
  refundStatus?: string;
  refundAmount?: number;
  /** 取消拒诊：恢复时间与操作医生 */
  restoredAt?: string;
  restoredBy?: string;
  /** 患者可发送消息条数：不设上限，此字段仅记录医生赠送的累计条数 */
  messageLimit?: number;
  /** 医生累计赠送的条数 */
  giftMessages?: number;
  /** 赠送记录 */
  giftLog?: Array<{ at: string; extra: number; by?: string; note?: string }>;
}

const STORAGE_KEY = 'portal_service_requests';
const CONSULT_KEY = 'portal_consult_threads';
/* 图文咨询默认允许患者发送的条数；赠送次数在此基础上累加，不会被覆盖 */
const CONSULT_DEFAULT_LIMIT = 20;
/* 图文咨询建单互斥链：进程内串行化 createConsult，避免并发重复建单 */
let consultCreateChain: Promise<unknown> = Promise.resolve();
const SERVICE_STATUS_KEY = 'portal_service_status';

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

  /** 医生端消息提醒邮箱：患者发来图文消息时，把消息内容转发到这里（可用环境变量覆盖） */
  private static readonly DOCTOR_NOTIFY_EMAIL = 'leke2024@yeah.net';

  private resolveDoctorNotifyEmail(): string {
    return String(process.env.DOCTOR_NOTIFY_EMAIL || PortalService.DOCTOR_NOTIFY_EMAIL).trim();
  }

  /** 医生端移动版链接：邮件里点一下就能在手机上回消息 */
  private buildDoctorMobileUrl(threadId?: string): string {
    const base = `${PORTAL_PUBLIC_BASE}/doctor-mobile`;
    return threadId ? `${base}?thread=${encodeURIComponent(threadId)}` : base;
  }

  private static escapeHtml(value: string): string {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** 同一会话的邮件统一主题（收件箱折叠成同一对话的关键之一） */
  private buildDoctorNotifySubject(thread: PortalConsultThread): string {
    const patientName = String(thread.patientName || '患者');
    const dept = String(thread.dept || '图文咨询');
    const shortId = String(thread.id || '').replace(/[^A-Za-z0-9]/g, '').slice(-6).toUpperCase();
    return `【图文咨询】${patientName} · ${dept}${shortId ? ` · 会话 ${shortId}` : ''}`;
  }

  /** 同一会话的邮件线程头：首封作为根，后续邮件都回复这根，收件箱里自动归入同一对话 */
  private buildDoctorNotifyHeaders(
    thread: PortalConsultThread,
    isFirst?: boolean,
  ): Record<string, string> {
    const key = String(thread.id || 'unknown').replace(/[^A-Za-z0-9._-]/g, '');
    const rootId = `<consult-${key}@nailongguo-emr>`;
    if (isFirst) return { 'Message-ID': rootId };
    const stamp = `${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
    return {
      'Message-ID': `<consult-${key}.${stamp}@nailongguo-emr>`,
      'In-Reply-To': rootId,
      References: rootId,
    };
  }

  /** 患者发来图文消息 → 转发邮件给医生端邮箱（失败只记日志，不影响消息发送） */
  private async notifyDoctorOfPatientMessage(params: {
    thread: PortalConsultThread;
    text?: string;
    imageCount?: number;
    videoCount?: number;
    isFirst?: boolean;
  }): Promise<void> {
    try {
      const to = this.resolveDoctorNotifyEmail();
      if (!to) return;
      const thread = params.thread;
      const esc = PortalService.escapeHtml;
      const counts: string[] = [];
      if (params.imageCount) counts.push(`图片 ${params.imageCount} 张`);
      if (params.videoCount) counts.push(`视频 ${params.videoCount} 个`);
      const mediaText = counts.length ? `（含${counts.join('、')}）` : '';
      const bodyText = String(params.text || '').trim() || (counts.length ? `[${counts.join('、')}]` : '[空消息]');
      const when = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });
      const threadUrl = this.buildDoctorMobileUrl(thread.id);
      const listUrl = this.buildDoctorMobileUrl();
      const unreadTip = String(thread.status || '') === '待回复' ? '待回复' : String(thread.status || '');
      const patientMsgCount = Array.isArray(thread.messages)
        ? thread.messages.filter((m) => String(m.sender) === 'patient').length
        : 0;
      const html = `
        <div style="font-family: Arial, 'Microsoft YaHei', sans-serif; max-width: 580px; margin: 0 auto; color: #222; font-size: 14px; line-height: 1.9;">
          <div style="border-bottom: 2px solid #1fac93; padding-bottom: 10px; margin-bottom: 18px;">
            <div style="font-size: 17px; font-weight: bold; letter-spacing: 5px;">奶龙国奶蛙市第一人民医院</div>
            <div style="font-size: 9px; color: #888; letter-spacing: 0.6px; white-space: nowrap;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
          </div>
          <p><b>${esc(String(thread.doctorName || '接诊医生'))}</b> 医生，您好：</p>
          <p>患者 <b>${esc(String(thread.patientName || '患者'))}</b> 在<b>图文咨询</b>${params.isFirst ? '发起了一次新的咨询' : '发来了一条新消息'}，请及时查看并回复。</p>
          <p style="font-size: 12px; color: #6b7c76;">同一会话的所有消息都会汇总在本邮件对话中${patientMsgCount ? `（本会话累计 ${patientMsgCount} 条患者消息）` : ''}。</p>
          <div style="background: #f5fbf9; border-left: 4px solid #1fac93; padding: 12px 14px; margin: 14px 0; border-radius: 4px;">
            <div style="font-size: 12px; color: #6b7c76; margin-bottom: 6px;">患者消息内容</div>
            <div style="font-size: 15px; color: #1a1a1a; white-space: pre-wrap;">${esc(bodyText)}${esc(mediaText)}</div>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #333; margin: 12px 0;">
            <tr><td style="padding: 6px 0; color: #6b7c76; width: 88px;">患者姓名</td><td style="padding: 6px 0;">${esc(String(thread.patientName || '—'))}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7c76;">就诊号</td><td style="padding: 6px 0;">${esc(String(thread.patientNo || '—'))}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7c76;">联系电话</td><td style="padding: 6px 0;">${esc(String(thread.phone || '—'))}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7c76;">咨询科室</td><td style="padding: 6px 0;">${esc(String(thread.dept || '—'))}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7c76;">咨询主题</td><td style="padding: 6px 0;">${esc(String(thread.subject || '图文咨询'))}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7c76;">当前状态</td><td style="padding: 6px 0;">${esc(unreadTip || '—')}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7c76;">发送时间</td><td style="padding: 6px 0;">${esc(when)}</td></tr>
          </table>
          <p style="margin: 22px 0;">
            <a href="${threadUrl}" style="display: inline-block; background: #1fac93; color: #fff; text-decoration: none; padding: 10px 22px; border-radius: 6px; font-size: 14px;">手机打开并回复</a>
          </p>
          <p style="font-size: 12px; color: #888;">医生端移动版（可直接在手机上回复）：<br />${threadUrl}</p>
          <p style="font-size: 12px; color: #888;">全部待回复消息：<br />${listUrl}</p>
          <p style="font-size: 12px; color: #888; margin-top: 18px;">本邮件由系统自动发送，请勿直接回复。</p>
        </div>
      `;
      const result = await this.mailService.sendRawHtmlEmail({
        to,
        subject: this.buildDoctorNotifySubject(thread),
        html,
        headers: this.buildDoctorNotifyHeaders(thread, params.isFirst),
      });
      if (!result.success) {
        this.logger.warn(`医生提醒邮件发送失败(${to}): ${result.error || '未知错误'}`);
      }
    } catch (err) {
      this.logger.warn(`医生提醒邮件异常: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /** 对外查询：患者消息提醒的医生端邮箱 */
  getDoctorNotifyEmail(): string {
    return this.resolveDoctorNotifyEmail();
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
          <div style="font-size: 17px; font-weight: bold; letter-spacing: 5px;">奶龙国奶蛙市第一人民医院</div>
          <div style="font-size: 9px; color: #888; letter-spacing: 0.6px; white-space: nowrap;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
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
    return rows
      .slice()
      .map((item) => this.withConsultLimit(item))
      .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
  }

  async getConsult(id: string): Promise<PortalConsultThread | null> {
    const all = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const row = all.find((item) => String(item.id) === String(id)) || null;
    return row ? this.withConsultLimit(row) : null;
  }

  /**
   * 统一解析会话的「可发条数上限 = 默认 20 + 累计赠送」。
   * 旧版本赠送时把「赠送条数」直接当成总上限写进了 messageLimit（20 条被写成 1、11 这种），
   * 这里按新口径纠正显示值，避免医生端出现「赠送后总数反而变小」。
   */
  private consultLimitOf(thread: { messageLimit?: number; giftMessages?: number } | null | undefined): number {
    const gift = Number(thread?.giftMessages) || 0;
    const raw = Number(thread?.messageLimit) || 0;
    const base = CONSULT_DEFAULT_LIMIT + gift;
    if (raw <= 0) return base;
    return raw < base ? base : raw;
  }

  private withConsultLimit(thread: PortalConsultThread): PortalConsultThread {
    const limit = this.consultLimitOf(thread);
    if (Number(thread.messageLimit) === limit) return thread;
    return { ...thread, messageLimit: limit };
  }

  /* ---------------- 全科停诊开关（停诊期间患者端不可预约、不可发起图文咨询） ---------------- */
  async getServiceStatus(): Promise<{ suspended: boolean; reason: string; updatedAt: string; updatedBy: string }> {
    const rows = await this.readStore<Record<string, unknown>>(SERVICE_STATUS_KEY);
    const row = Array.isArray(rows) ? rows[0] : null;
    return Object.assign({ suspended: false, reason: '', updatedAt: '', updatedBy: '' }, row || {});
  }

  async setServiceStatus(dto: { suspended?: boolean; reason?: string; updatedBy?: string }) {
    const next = Object.assign({}, await this.getServiceStatus(), {
      suspended: !!dto?.suspended,
      reason: String(dto?.reason || '').trim(),
      updatedBy: String(dto?.updatedBy || ''),
      updatedAt: new Date().toISOString(),
    });
    await this.writeStore(SERVICE_STATUS_KEY, [next]);
    return next;
  }

  /** 停诊校验：患者端提交图文咨询前拦截 */
  private async assertNotSuspended(): Promise<void> {
    const status = await this.getServiceStatus();
    if (!status.suspended) return;
    const why = String(status.reason || '').trim();
    throw new ForbiddenException(`当前全院停诊中，暂不受理图文咨询${why ? '（' + why + '）' : ''}，请留意医院后续开诊通知`);
  }

  /** 患者端提交前自查：该账号是否被永久拒诊（图文咨询 / 挂号） */
  async getRestriction(query: {
    patientName?: string;
    patientNo?: string;
    phone?: string;
    patientId?: string;
    accountId?: string;
    idCard?: string;
  }): Promise<{ consultBlocked: boolean; registrationBlocked: boolean; matched: string }> {
    const accounts = await this.readStore<Record<string, unknown>>(PORTAL_NOTIFY_ACCOUNT_KEY);
    const no = String(query.patientNo || '').trim().toUpperCase();
    const phone = String(query.phone || '').trim();
    const name = String(query.patientName || '').trim().replace(/\s+/g, '');
    const patientId = String(query.patientId || '').trim();
    const accountId = String(query.accountId || '').trim();
    const idCard = String(query.idCard || '').trim().toUpperCase();
    if (!no && !phone && !name && !patientId && !idCard && !accountId) {
      return { consultBlocked: false, registrationBlocked: false, matched: '' };
    }
    const hit = accounts.find((item) => {
      if (!item) return false;
      if (accountId && String(item.id || '') === accountId) return true;
      if (patientId && String(item.patientId || '') === patientId) return true;
      if (idCard && String(item.idCard || '').trim().toUpperCase() === idCard) return true;
      if (no && String(item.patientNo || '').trim().toUpperCase() === no) return true;
      if (phone && String(item.phone || '').trim() === phone) return true;
      if (name && String(item.name || '').trim().replace(/\s+/g, '') === name) return true;
      return false;
    });
    return {
      consultBlocked: Boolean(hit && hit.consultBlocked),
      registrationBlocked: Boolean(hit && hit.registrationBlocked),
      matched: hit ? String(hit.name || '') : '',
    };
  }

  /** 挂号端账号被「图文咨询永久拒诊」后，任何入口都不再放行图文咨询 */
  private async assertConsultAllowed(dto: { patientName?: string; patientNo?: string; phone?: string; patientId?: string; accountId?: string; idCard?: string }): Promise<void> {
    const accounts = await this.readStore<Record<string, unknown>>(PORTAL_NOTIFY_ACCOUNT_KEY);
    const no = String(dto.patientNo || '').trim().toUpperCase();
    const phone = String(dto.phone || '').trim();
    const name = String(dto.patientName || '').trim().replace(/\s+/g, '');
    const patientId = String(dto.patientId || '').trim();
    const accountId = String(dto.accountId || '').trim();
    const idCard = String(dto.idCard || '').trim().toUpperCase();
    if (!no && !phone && !name && !patientId && !idCard) return;
    /* 任意身份字段命中即视为同一账号：账号ID / 患者主档ID / 身份证 / 就诊卡号 / 手机 / 姓名 */
    const hit = accounts.find((item) => {
      if (!item) return false;
      if (accountId && String(item.id || '') === accountId) return true;
      if (patientId && String(item.patientId || '') === patientId) return true;
      if (idCard && String(item.idCard || '').trim().toUpperCase() === idCard) return true;
      if (no && String(item.patientNo || '').trim().toUpperCase() === no) return true;
      if (phone && String(item.phone || '').trim() === phone) return true;
      if (name && String(item.name || '').trim().replace(/\s+/g, '') === name) return true;
      return false;
    });
    if (hit && hit.consultBlocked) {
      throw new ForbiddenException('该账号已被永久拒诊图文咨询，无法使用在线问诊服务，请到院现场就诊');
    }
  }

  /* 医生撤回自己发出的消息 */
  async recallConsultMessage(id: string, msgId: string): Promise<PortalConsultThread> {
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx < 0) throw new NotFoundException('会话不存在');
    const thread = list[idx];
    /* 医生可撤回自己在拒诊后补发的说明，不因会话结束而禁用 */
    const messages = Array.isArray(thread.messages) ? thread.messages.slice() : [];
    const mi = messages.findIndex((msg) => String((msg as any).id) === String(msgId));
    if (mi < 0) throw new NotFoundException('消息不存在');
    if (String((messages[mi] as any).sender || '') !== 'doctor') {
      throw new BadRequestException('只能撤回自己发出的消息');
    }
    messages[mi] = Object.assign({}, messages[mi], {
      recalled: true,
      recalledAt: new Date().toISOString(),
      text: '医生撤回了一条消息',
      image: undefined,
      images: undefined,
      videos: undefined,
      report: undefined,
    });
    const next = { ...thread, messages, updatedAt: new Date().toISOString() };
    list[idx] = next;
    await this.writeStore(CONSULT_KEY, list);
    return next;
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
    /* 建单串行化：连点/重试是两个并发请求，各自读到「没有重复单」就会各建一条，
       患者端因此出现两个一样的对话窗口。用一条 promise 链把建单排队。 */
    const prior = consultCreateChain;
    let release: () => void = () => {};
    consultCreateChain = new Promise<void>((resolve) => {
      release = resolve;
    });
    try {
      await prior;
      return await this.createConsultInner(dto);
    } finally {
      release();
    }
  }

  private async createConsultInner(dto: {
    patientName?: string;
    patientNo?: string;
    phone?: string;
    dept?: string;
    service?: string;
    doctorName?: string;
    subject?: string;
    symptom?: string;
  }): Promise<PortalConsultThread> {
    await this.assertNotSuspended();
    await this.assertConsultAllowed(dto);
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    /* 防重复建单：同一患者 10 分钟内未结束的会话直接复用，避免同一申请出现两个对话窗口 */
    {
      const no0 = String(dto.patientNo || '').trim().toUpperCase();
      const nm0 = String(dto.patientName || '').trim().replace(/\s+/g, '');
      const dept0 = String(dto.dept || '').trim();
      const doc0 = String(dto.doctorName || '').trim();
      const dup = list.find((item) => {
        const st = String((item as any).status || '');
        if (!st || st === '已拒诊' || st === '已结束' || st === '已关闭') return false;
        const sameNo = no0 && String(item.patientNo || '').trim().toUpperCase() === no0;
        const sameName = nm0 && String(item.patientName || '').trim().replace(/\s+/g, '') === nm0;
        if (!sameNo && !sameName) return false;
        /* 科室和医生也要一致：患者换科室/换医生属于新的申请 */
        if (dept0 && String(item.dept || '').trim() && dept0 !== String(item.dept || '').trim()) return false;
        if (doc0 && String(item.doctorName || '').trim() && doc0 !== String(item.doctorName || '').trim()) return false;
        const at = new Date(String(item.createdAt || '')).getTime();
        return Number.isFinite(at) && Date.now() - at < 10 * 60 * 1000;
      });
      if (dup) return dup;
    }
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
      /* 新建会话即固化默认上限，后续赠送在此之上累加 */
      messageLimit: CONSULT_DEFAULT_LIMIT,
      giftMessages: 0,
      messages: symptom
        ? [{ id: `msg_${Date.now()}_1`, sender: 'patient', senderName: String(dto.patientName || ''), text: symptom, at: now }]
        : [],
    };
    list.unshift(thread);
    await this.writeStore(CONSULT_KEY, list);
    /* 新咨询：把患者首条描述直接转到医生端提醒邮箱 */
    if (symptom) {
      await this.notifyDoctorOfPatientMessage({ thread, text: symptom, isFirst: true });
    }
    return thread;
  }

  async appendConsultMessage(
    id: string,
    dto: { sender?: string; text?: string; senderName?: string; image?: string; images?: string[]; videos?: string[]; report?: Record<string, unknown> },
  ): Promise<PortalConsultThread | null> {
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx < 0) return null;
    const current = list[idx];
    const text = String(dto.text || '').trim();
    const image = String(dto.image || '').trim();
    const images = (Array.isArray(dto.images) ? dto.images : []).map((item) => String(item || '')).filter(Boolean).slice(0, 9);
    const videos = (Array.isArray(dto.videos) ? dto.videos : []).map((item) => String(item || '')).filter(Boolean).slice(0, 3);
    if (!text && !image && images.length === 0 && videos.length === 0) return current;
    const at = new Date().toISOString();
    const sender: 'patient' | 'doctor' = dto.sender === 'doctor' ? 'doctor' : 'patient';
    const messages = Array.isArray(current.messages) ? current.messages.slice() : [];
    /* 已拒诊：患者端结束，不再接受患者消息；医生仍可继续发送说明 */
    if (String(current.status || '') === '已拒诊' && sender !== 'doctor') {
      throw new BadRequestException('该对话已结束');
    }
    /* 图文咨询对话规则在服务端强制：医生首次回复后 24 小时内有效；患者发送条数不设上限 */
    if (sender === 'patient') {
      const firstDoctor = messages.find((msg) => msg.sender === 'doctor');
      if (firstDoctor && Date.now() - new Date(firstDoctor.at).getTime() > 24 * 3600 * 1000) {
        throw new BadRequestException('本次图文咨询已超过 24 小时有效期，对话已结束，如需继续请重新发起咨询');
      }
    }
    /* 邮件/列表摘要用：有图有视频时补一句文字说明，避免邮件里只剩空白 */
    const mediaSummary = [
      images.length || image ? `图片 ${images.length + (image ? 1 : 0)} 张` : '',
      videos.length ? `视频 ${videos.length} 个` : '',
    ].filter(Boolean).join('、');
    messages.push({
      id: `msg_${Date.now()}_${messages.length + 1}`,
      sender,
      senderName: dto.senderName ? String(dto.senderName) : '',
      text: text || (mediaSummary ? `[${mediaSummary}]` : ''),
      ...(image ? { image } : {}),
      ...(images.length ? { images } : {}),
      ...(videos.length ? { videos } : {}),
      ...(dto.report ? { report: dto.report } : {}),
      at,
    });
    const next: PortalConsultThread = {
      ...current,
      messages,
      updatedAt: at,
      status: String((current as any).status || '') === '已拒诊' ? '已拒诊' : (sender === 'doctor' ? '已回复' : '待回复'),
      reply: sender === 'doctor' ? (text || (mediaSummary ? `[${mediaSummary}]` : '[消息]')) : current.reply || '',
    };
    list[idx] = next;
    await this.writeStore(CONSULT_KEY, list);
    /* 患者发来新消息：转发到医生端提醒邮箱（不阻塞、失败不影响发送） */
    if (sender === 'patient') {
      await this.notifyDoctorOfPatientMessage({
        thread: next,
        text: text || (mediaSummary ? `[${mediaSummary}]` : ''),
        imageCount: images.length + (image ? 1 : 0),
        videoCount: videos.length,
      });
    }
    /* 医生回复图文咨询后，邮件通知患者及时查看 */
    if (sender === 'doctor') {
      await this.notifyReplyByEmail({
        patientNo: next.patientNo,
        patientName: next.patientName,
        doctorName: dto.senderName ? String(dto.senderName) : String(next.doctorName || ''),
        subject: next.subject || '图文咨询',
        replyText: text || (mediaSummary ? `[${mediaSummary}]` : '[消息]'),
        scene: 'consult',
      });
    }
    return next;
  }

  /* ============ 拒诊患者：退号退费 + 邮件告知 ============ */

  /** 拒诊邮件：说明拒诊原因、退费到账方式，附患者端入口 */
  private buildRejectEmailHtml(params: {
    patientName: string;
    doctorName: string;
    subject: string;
    reason: string;
    refundText: string;
  }): string {
    const link = `${PORTAL_PUBLIC_BASE}/patient`;
    const safeName = (params.patientName || '您好').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeDoctor = (params.doctorName || '接诊医生').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeSubject = (params.subject || '图文咨询').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeReason = (params.reason || '不符合线上接诊条件').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br />');
    const safeRefund = (params.refundText || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `
      <div style="font-family: Arial, 'Microsoft YaHei', sans-serif; max-width: 580px; margin: 0 auto; color: #222; font-size: 14px; line-height: 1.9;">
        <div style="border-bottom: 2px solid #1fac93; padding-bottom: 10px; margin-bottom: 18px;">
          <div style="font-size: 17px; font-weight: bold; letter-spacing: 5px;">奶龙国奶蛙市第一人民医院</div>
          <div style="font-size: 9px; color: #888; letter-spacing: 0.6px; white-space: nowrap;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
        </div>
        <p>${safeName}，您好：</p>
        <p>您在<b>图文咨询</b>中提交的「${safeSubject}」，经 <b>${safeDoctor}</b> 评估后<b>暂不适合线上接诊</b>，本次咨询已由医生拒诊，挂号费用<b>全额退回</b>。</p>
        <div style="background: #fff7f5; border-left: 4px solid #e0734f; padding: 12px 14px; margin: 14px 0; border-radius: 4px;">
          <div style="font-size: 12px; color: #8a6a60; margin-bottom: 6px;">拒诊原因</div>
          <div style="font-size: 14px; color: #1a1a1a;">${safeReason}</div>
        </div>
        <div style="background: #f5fbf9; border-left: 4px solid #1fac93; padding: 12px 14px; margin: 14px 0; border-radius: 4px;">
          <div style="font-size: 12px; color: #6b7c76; margin-bottom: 6px;">退款说明</div>
          <div style="font-size: 14px; color: #1a1a1a;">${safeRefund}</div>
        </div>
        <p>如病情需要，请到院现场就诊或重新预约挂号；如有疑问可在患者端「在线咨询」留言。</p>
        <p style="margin: 22px 0;">
          <a href="${link}" style="display: inline-block; background: #1fac93; color: #fff; text-decoration: none; padding: 10px 22px; border-radius: 6px; font-size: 14px;">进入患者端查看</a>
        </p>
        <p style="font-size: 12px; color: #888;">若按钮无法点击，请复制链接在浏览器打开：<br />${link}</p>
        <p style="font-size: 12px; color: #888; margin-top: 18px;">本邮件由系统自动发送，请勿直接回复。</p>
      </div>
    `;
  }

  /** 找到该患者待就诊的挂号记录（优先同名+同科室/同医生，取最新一条） */
  private async findRegistrationForRefund(params: {
    patientNo?: string;
    patientName?: string;
    dept?: string;
    doctorName?: string;
  }): Promise<Record<string, unknown> | null> {
    const rows = await this.db
      .select({ settingKey: appSettings.settingKey, settingValue: appSettings.settingValue })
      .from(appSettings)
      .where(sql`${appSettings.settingKey} LIKE ${'his_registration:%'}`);
    const name = String(params.patientName || '').trim();
    const no = String(params.patientNo || '').trim();
    const candidates = rows
      .map((row) => {
        try {
          return { key: row.settingKey, record: JSON.parse(row.settingValue) as Record<string, unknown> };
        } catch {
          return null;
        }
      })
      .filter((item): item is { key: string; record: Record<string, unknown> } => Boolean(item))
      .filter((item) => {
        const st = String(item.record.status ?? '');
        if (!['已挂号', '待就诊', '待支付'].includes(st)) return false;
        const rNo = String(item.record.patientNo ?? '').trim();
        const rName = String(item.record.patientName ?? '').trim();
        if (no && rNo) return rNo === no;
        return Boolean(name) && rName === name;
      })
      .sort((a, b) => String(b.record.regTime ?? '').localeCompare(String(a.record.regTime ?? '')));
    if (candidates.length === 0) return null;
    const dept = String(params.dept || '').trim();
    const doctor = String(params.doctorName || '').trim();
    const sameDept = candidates.find((item) => (!dept || String(item.record.department ?? '') === dept) && (!doctor || String(item.record.doctor ?? '') === doctor));
    const picked = sameDept || candidates[0];
    return { ...picked.record, __settingKey: picked.key };
  }

  /** 医生赠送图文咨询对话次数：留一条系统提示并累计赠送条数（发送条数本身不设上限） */
  async grantConsultMessages(
    id: string,
    dto: { extra?: number; doctorName?: string; note?: string },
  ): Promise<PortalConsultThread | null> {
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx < 0) return null;
    const current = list[idx];
    const extra = Math.min(200, Math.floor(Number(dto.extra) || 0));
    if (extra <= 0) throw new BadRequestException('赠送次数必须大于 0');
    const at = new Date().toISOString();
    const prevLimit = this.consultLimitOf(current);
    const messages = Array.isArray(current.messages) ? current.messages.slice() : [];
    const doctorName = String(dto.doctorName || current.doctorName || '医生');
    const note = String(dto.note || '').trim();
    messages.push({
      id: `msg_${Date.now()}_${messages.length + 1}`,
      sender: 'doctor',
      senderName: doctorName,
      text: `【系统提示】医生已为您额外赠送 ${extra} 条消息次数（本次咨询发送条数不限）。${note ? `\n${note}` : ''}`,
      at,
    });
    const next: PortalConsultThread = {
      ...current,
      messageLimit: prevLimit + extra,
      giftMessages: (Number(current.giftMessages) || 0) + extra,
      giftLog: [...(Array.isArray(current.giftLog) ? current.giftLog : []), { at, extra, by: doctorName, note: note || undefined }],
      messages,
      updatedAt: at,
    };
    list[idx] = next;
    await this.writeStore(CONSULT_KEY, list);
    return next;
  }

  /** 医生拒诊：会话置为已拒诊、退号退费、邮件告知患者 */
  async rejectConsultThread(
    id: string,
    dto: { reason?: string; doctorName?: string; refundFee?: boolean } = {},
  ): Promise<{ thread: PortalConsultThread | null; refunded: boolean; fee: number; regNo: string }> {
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx < 0) return { thread: null, refunded: false, fee: 0, regNo: '' };
    const current = list[idx];
    const at = new Date().toISOString();
    const reason = String(dto.reason || '').trim() || '经医生评估，本次线上图文咨询暂不适合接诊，建议到院现场就诊';
    const doctorName = String(dto.doctorName || current.doctorName || '').trim();

    /* 退号退费：把对应的挂号记录置为已退号，并记录退款时间与原因 */
    let fee = 0;
    let regNo = '';
    let refunded = false;
    if (dto.refundFee !== false) {
      const reg = await this.findRegistrationForRefund({
        patientNo: current.patientNo,
        patientName: current.patientName,
        dept: current.dept,
        doctorName,
      });
      if (reg) {
        const key = String(reg.__settingKey || '');
        const record: Record<string, unknown> = { ...reg };
        delete record.__settingKey;
        fee = Number(record.fee ?? record.regFee ?? record.amount ?? 0) || 0;
        regNo = String(record.regNo ?? '');
        record.status = '已退号';
        record.refundedAt = at;
        record.refundReason = reason;
        record.refundAmount = fee;
        record.refundSource = '医生拒诊';
        if (key) {
          await this.db
            .update(appSettings)
            .set({ settingValue: JSON.stringify(record) })
            .where(eq(appSettings.settingKey, key));
          refunded = true;
        }
      }
    }

    const refundText = refunded
      ? `本次挂号费 ¥${fee.toFixed(2)}（挂号单 ${regNo}）已全额退回原支付渠道，通常 1-3 个工作日到账。`
      : '本次未查询到待退费挂号记录；如已缴费，请联系挂号处核对后退回。';
    const messages = Array.isArray(current.messages) ? current.messages.slice() : [];
    messages.push({
      id: `msg_${Date.now()}_${messages.length + 1}`,
      sender: 'doctor',
      senderName: doctorName || '接诊医生',
      text: `【拒诊通知】${reason}
${refundText}`,
      at,
    });
    const next: PortalConsultThread = {
      ...current,
      messages,
      updatedAt: at,
      status: '已拒诊',
      rejectedAt: at,
      rejectReason: reason,
      refundStatus: refunded ? '已退费' : '未退费',
    };
    list[idx] = next;
    await this.writeStore(CONSULT_KEY, list);

    /* 邮件告知患者：拒诊原因 + 退款说明 */
    try {
      const to = (await this.resolveNotifyEmail({ patientNo: next.patientNo, patientName: next.patientName }))
        || (await this.resolveFallbackNotifyEmail());
      if (to) {
        const result = await this.mailService.sendRawHtmlEmail({
          to,
          subject: `【拒诊通知】${doctorName || '接诊医生'} 未接诊您的图文咨询，挂号费已退回`,
          html: this.buildRejectEmailHtml({
            patientName: String(next.patientName || ''),
            doctorName,
            subject: String(next.subject || '图文咨询'),
            reason,
            refundText,
          }),
        });
        if (!result.success) this.logger.warn(`拒诊邮件发送失败(${to}): ${result.error || '未知错误'}`);
        await this.recordNotifyResult({ patientNo: next.patientNo, patientName: next.patientName }, { to, ok: result.success, error: result.error || '' });
      }
    } catch (err) {
      this.logger.warn(`拒诊邮件通知异常: ${err instanceof Error ? err.message : String(err)}`);
    }
    return { thread: next, refunded, fee, regNo };
  }

  /** 医生取消拒诊：会话恢复可对话，并撤回该次拒诊自动做的退号 */
  async cancelConsultReject(
    id: string,
    dto: { doctorName?: string } = {},
  ): Promise<{ thread: PortalConsultThread | null; restored: boolean; regNo: string }> {
    const list = await this.readStore<PortalConsultThread>(CONSULT_KEY);
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx < 0) return { thread: null, restored: false, regNo: '' };
    const current = list[idx];
    if (String(current.status || '') !== '已拒诊') throw new BadRequestException('该会话当前不是已拒诊状态，无需取消');
    const at = new Date().toISOString();
    const doctorName = String(dto.doctorName || current.doctorName || '医生').trim();

    /* 撤回退号：只动「同患者 + 来源为医生拒诊 + 当前已退号」的最新一条 */
    let restored = false;
    let regNo = '';
    try {
      const rows = await this.db
        .select({ settingKey: appSettings.settingKey, settingValue: appSettings.settingValue })
        .from(appSettings)
        .where(sql`${appSettings.settingKey} LIKE ${'his_registration:%'}`);
      const no = String(current.patientNo || '').trim();
      const name = String(current.patientName || '').trim();
      const hit = rows
        .map((row) => {
          try {
            return { key: row.settingKey, record: JSON.parse(row.settingValue) as Record<string, unknown> };
          } catch {
            return null;
          }
        })
        .filter((item): item is { key: string; record: Record<string, unknown> } => Boolean(item))
        .filter((item) => String(item.record.status ?? '') === '已退号' && String(item.record.refundSource ?? '') === '医生拒诊')
        .filter((item) => (no && String(item.record.patientNo ?? '').trim() === no)
          || (!no && name && String(item.record.patientName ?? '').trim() === name))
        .sort((a, b) => String(b.record.refundedAt ?? '').localeCompare(String(a.record.refundedAt ?? '')))[0];
      if (hit) {
        const record: Record<string, unknown> = { ...hit.record, status: '已挂号', restoredAt: at, restoredReason: '医生取消拒诊' };
        delete record.refundedAt;
        delete record.refundReason;
        delete record.refundAmount;
        delete record.refundSource;
        regNo = String(record.regNo ?? record.id ?? '');
        await this.db
          .update(appSettings)
          .set({ settingValue: JSON.stringify(record) })
          .where(eq(appSettings.settingKey, hit.key));
        restored = true;
      }
    } catch (err) {
      this.logger.warn(`取消拒诊恢复挂号单失败: ${err instanceof Error ? err.message : String(err)}`);
    }

    const messages = Array.isArray(current.messages) ? current.messages.slice() : [];
    const hadDoctorChat = messages.some((msg) => msg && msg.sender === 'doctor' && !('system' in msg));
    messages.push({
      id: `msg_${Date.now()}_${messages.length + 1}`,
      sender: 'doctor',
      senderName: doctorName,
      text: `【系统提示】医生已取消拒诊，本次图文咨询恢复进行。${restored ? `该次拒诊自动退回的挂号单已恢复为「已挂号」（挂号单 ${regNo}），请到挂号处核对缴费。` : ''}`,
      at,
    });
    const next: PortalConsultThread = {
      ...current,
      messages,
      updatedAt: at,
      status: hadDoctorChat ? '已回复' : '待回复',
      reply: hadDoctorChat ? (current.reply || '') : '',
      rejectedAt: undefined,
      rejectReason: undefined,
      refundStatus: restored ? '已撤销退费' : (current.refundStatus || ''),
      refundAmount: undefined,
      restoredAt: at,
      restoredBy: doctorName,
    };
    list[idx] = next;
    await this.writeStore(CONSULT_KEY, list);
    return { thread: next, restored, regNo };
  }
}



