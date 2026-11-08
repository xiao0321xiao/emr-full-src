import { Injectable, Logger, OnModuleInit, BadRequestException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, and, desc, count, ilike, gte, lt, inArray, asc, sql, isNotNull, ne } from 'drizzle-orm';
import * as nodemailer from 'nodemailer';
import type { Transporter, SendMailOptions } from 'nodemailer';
import { emailSendLogs, appSettings, emailRules, emailTemplates, patientMaster } from '@server/database/schema';
import {
  EMAIL_DOC_TYPE_LABELS,
  EMAIL_TEMPLATE_VARIABLES,
} from '@shared/api.interface';
import type {
  SendEmailRequest,
  SendEmailResponse,
  EmailLogItem,
  EmailAttachment,
  EmailConfigResponse,
  UpdateEmailConfigRequest,
  EmailConfigFullResponse,
  UpdateEmailConfigFullRequest,
  EmailConnectionTestResponse,
  EmailLogStatsResponse,
  EmailRuleListResponse,
  EmailRule,
  UpdateEmailRuleRequest,
  EmailTemplateListResponse,
  EmailTemplate,
  UpdateEmailTemplateRequest,
  EmailLogListResponseV2,
  EmailLogResendResponse,
  EmailLogBatchResendResponse,
  EmailRecipientListResponse,
  EmailRecipientItem,
  UpdateEmailRecipientRequest,
  EmailRecipientImportItem,
  EmailRecipientImportResponse,
  EmailDocType,
} from '@shared/api.interface';

const ENV_SMTP_HOST = 'SMTP_HOST';
const ENV_SMTP_PORT = 'SMTP_PORT';
const ENV_SMTP_USER = 'SMTP_USER';
const ENV_SMTP_PASS = 'SMTP_PASS';
const ENV_SMTP_FROM = 'SMTP_FROM';
const ENV_SMTP_FROM_NAME = 'SMTP_FROM_NAME';
const ENV_SMTP_SECURE = 'SMTP_SECURE';

const DEFAULT_SMTP_HOST = 'smtp.163.com';
const DEFAULT_SMTP_PORT = '465';
const DEFAULT_SMTP_USER = 'nailongguodyrmyy@163.com';
const DEFAULT_SMTP_PASS = 'RW86bvui7P2TYTya';
const DEFAULT_FROM_NAME = '奶龙国第一人民医院';

// app_settings 中的配置 key
const SETTING_SMTP_HOST = 'smtp_host';
const SETTING_SMTP_PORT = 'smtp_port';
const SETTING_SMTP_USER = 'smtp_user';
const SETTING_SMTP_PASS = 'smtp_pass';
const SETTING_SMTP_FROM_NAME = 'smtp_from_name';
const SETTING_SMTP_FROM = 'smtp_from';
const SETTING_SMTP_SECURE = 'smtp_secure';

interface EmailLogListQuery {
  patientKey?: string;
  recordId?: string;
  page?: number;
  pageSize?: number;
}

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter | null = null;
  private fromAddress = '';
  private fromName = '';
  private configured = false;

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  onModuleInit(): void {
    // 启动时先从 app_settings 读取配置，失败则降级到环境变量
    this.loadConfigFromDb()
      .then((config) => {
        if (config) {
          this.initTransporter(config);
        } else {
          this.initTransporterFromEnv();
        }
      })
      .catch(() => {
        this.initTransporterFromEnv();
      });
  }

  /** 从 app_settings 读取 SMTP 配置，返回 null 表示无配置 */
  private async loadConfigFromDb(): Promise<{
    host: string;
    port: number;
    user: string;
    pass: string;
    fromAddress: string;
    fromName: string;
    secure: boolean;
  } | null> {
    try {
      const keys = [
        SETTING_SMTP_HOST,
        SETTING_SMTP_PORT,
        SETTING_SMTP_USER,
        SETTING_SMTP_PASS,
        SETTING_SMTP_FROM_NAME,
        SETTING_SMTP_FROM,
        SETTING_SMTP_SECURE,
      ];
      const rows = await this.db
        .select()
        .from(appSettings)
        .where(eq(appSettings.settingKey, keys[0])); // 只查一个判断是否有配置

      if (rows.length === 0) return null;

      // 读取全部配置
      const allRows = await this.db.select().from(appSettings);
      const map = new Map<string, string>();
      for (const row of allRows) {
        map.set(row.settingKey, row.settingValue);
      }

      const host = map.get(SETTING_SMTP_HOST);
      const user = map.get(SETTING_SMTP_USER);
      const pass = map.get(SETTING_SMTP_PASS);

      if (!host || !user || !pass) return null;

      const portStr = map.get(SETTING_SMTP_PORT) || DEFAULT_SMTP_PORT;
      const port = Number(portStr) || 465;
      const secure = map.get(SETTING_SMTP_SECURE) === 'true' || port === 465;
      const fromName = map.get(SETTING_SMTP_FROM_NAME) || DEFAULT_FROM_NAME;
      const fromAddress = map.get(SETTING_SMTP_FROM) || user;

      return { host, port, user, pass, fromAddress, fromName, secure };
    } catch {
      return null;
    }
  }

  private initTransporter(config: {
    host: string;
    port: number;
    user: string;
    pass: string;
    fromAddress: string;
    fromName: string;
    secure: boolean;
  }): void {
    try {
      this.transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: { user: config.user, pass: config.pass },
      });
      this.fromAddress = config.fromAddress;
      this.fromName = config.fromName;
      this.configured = true;
      this.logger.log(
        `SMTP 邮件服务已配置: ${config.host}:${config.port} (from: ${config.fromAddress})`,
      );
    } catch (err) {
      this.logger.error('SMTP 初始化失败', err);
      this.configured = false;
    }
  }

  private initTransporterFromEnv(): void {
    const host = process.env[ENV_SMTP_HOST] || DEFAULT_SMTP_HOST;
    const portStr = process.env[ENV_SMTP_PORT] || DEFAULT_SMTP_PORT;
    const user = process.env[ENV_SMTP_USER] || DEFAULT_SMTP_USER;
    const pass = process.env[ENV_SMTP_PASS] || DEFAULT_SMTP_PASS;
    const port = Number(portStr) || 465;
    const secure =
      process.env[ENV_SMTP_SECURE] === 'true' || port === 465;

    try {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
      this.fromAddress = process.env[ENV_SMTP_FROM] || user;
      this.fromName = process.env[ENV_SMTP_FROM_NAME] || DEFAULT_FROM_NAME;
      this.configured = true;
      this.logger.log(`SMTP 邮件服务已配置: ${host}:${port} (from: ${this.fromAddress})`);
    } catch (err) {
      this.logger.error('SMTP 初始化失败', err);
      this.configured = false;
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  /** 获取当前 SMTP 配置（不含密码明文） */
  async getEmailConfig(): Promise<EmailConfigResponse> {
    const allRows = await this.db.select().from(appSettings);
    const map = new Map<string, string>();
    for (const row of allRows) {
      map.set(row.settingKey, row.settingValue);
    }

    const dbHost = map.get(SETTING_SMTP_HOST);
    const dbPort = map.get(SETTING_SMTP_PORT);
    const dbUser = map.get(SETTING_SMTP_USER);
    const dbPass = map.get(SETTING_SMTP_PASS);
    const dbFromName = map.get(SETTING_SMTP_FROM_NAME);
    const dbFrom = map.get(SETTING_SMTP_FROM);
    const dbSecure = map.get(SETTING_SMTP_SECURE);

    // 有数据库配置则返回数据库配置，否则返回环境变量配置
    if (dbHost && dbUser && dbPass) {
      return {
        host: dbHost,
        port: Number(dbPort) || 465,
        user: dbUser,
        fromName: dbFromName || dbFrom || dbUser,
        secure: dbSecure === 'true' || Number(dbPort) === 465,
        passwordSet: true,
      };
    }

    // 环境变量兜底
    const envHost = process.env[ENV_SMTP_HOST] || DEFAULT_SMTP_HOST;
    const envPort = Number(process.env[ENV_SMTP_PORT] || DEFAULT_SMTP_PORT) || 465;
    const envUser = process.env[ENV_SMTP_USER] || DEFAULT_SMTP_USER;
    const envPass = process.env[ENV_SMTP_PASS] || DEFAULT_SMTP_PASS;
    const envFromName = process.env[ENV_SMTP_FROM_NAME] || DEFAULT_FROM_NAME;
    const envSecure = process.env[ENV_SMTP_SECURE] === 'true' || envPort === 465;

    return {
      host: envHost,
      port: envPort,
      user: envUser,
      fromName: envFromName,
      secure: envSecure,
      passwordSet: Boolean(envPass),
    };
  }

  /** 更新 SMTP 配置到 app_settings */
  async updateEmailConfig(dto: UpdateEmailConfigRequest): Promise<EmailConfigResponse> {
    // 先读取当前所有配置，保留未变更的值
    const allRows = await this.db.select().from(appSettings);
    const map = new Map<string, string>();
    for (const row of allRows) {
      map.set(row.settingKey, row.settingValue);
    }

    const updates: Array<{ key: string; value: string }> = [];

    if (dto.host !== undefined) updates.push({ key: SETTING_SMTP_HOST, value: dto.host });
    if (dto.port !== undefined) updates.push({ key: SETTING_SMTP_PORT, value: String(dto.port) });
    if (dto.user !== undefined) updates.push({ key: SETTING_SMTP_USER, value: dto.user });
    if (dto.fromName !== undefined) updates.push({ key: SETTING_SMTP_FROM_NAME, value: dto.fromName });
    if (dto.secure !== undefined) updates.push({ key: SETTING_SMTP_SECURE, value: String(dto.secure) });

    // 密码：空字符串表示不修改，有值则更新
    if (dto.password !== undefined && dto.password !== '') {
      updates.push({ key: SETTING_SMTP_PASS, value: dto.password });
    }

    // 如果 user 更新了但 from 未单独设置，同步 from address
    if (dto.user !== undefined && !map.has(SETTING_SMTP_FROM)) {
      updates.push({ key: SETTING_SMTP_FROM, value: dto.user });
    }

    for (const u of updates) {
      await this.upsertSetting(u.key, u.value);
    }

    // 重新加载 transporter
    const newConfig = await this.loadConfigFromDb();
    if (newConfig) {
      this.initTransporter(newConfig);
    }

    return this.getEmailConfig();
  }

  private async upsertSetting(key: string, value: string): Promise<void> {
    const [existing] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, key))
      .limit(1);

    if (existing) {
      await this.db
        .update(appSettings)
        .set({ settingValue: value })
        .where(eq(appSettings.settingKey, key));
    } else {
      await this.db.insert(appSettings).values({
        settingKey: key,
        settingValue: value,
      });
    }
  }

  /** 使用指定配置发送测试邮件（用于配置保存前验证） */
  async sendTestEmailWithConfig(to: string): Promise<SendEmailResponse> {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!to || !emailRegex.test(to)) {
      throw new BadRequestException('收件人邮箱格式不正确');
    }

    // 确保 transporter 是最新的（从 app_settings 读取）
    const dbConfig = await this.loadConfigFromDb();
    if (dbConfig) {
      this.initTransporter(dbConfig);
    }

    return this.sendTestEmail(to);
  }

  async sendEmail(req: SendEmailRequest): Promise<SendEmailResponse> {
    const { to, subject, html, attachments, patientId, patientKey, patientName, documentType, recordId, recordNo, sendMode } = req;

    if (!to) {
      return { ok: false, error: '收件人不能为空' };
    }

    const mailOptions: SendMailOptions = {
      from: `"${this.fromName}" <${this.fromAddress}>`,
      to,
      subject,
      html,
    };

    if (attachments && attachments.length > 0) {
      mailOptions.attachments = attachments.map(
        (a: EmailAttachment) => ({
          filename: a.filename,
          content: a.contentBase64,
          encoding: 'base64',
        }),
      );
    }

    const trigger = sendMode || 'manual';
    const logDocType = documentType || 'general';

    if (!this.configured || !this.transporter) {
      const errorMsg = 'SMTP 未配置，邮件未发送';
      this.logger.warn(`[邮件未发送] to=${to} subject=${subject} — ${errorMsg}`);
      await this.writeLog({
        recipientEmail: to,
        patientId,
        patientKey,
        patientName,
        documentType: logDocType,
        recordId,
        recordNo,
        subject,
        status: 'skipped',
        errorMessage: errorMsg,
        trigger,
      });
      return { ok: false, error: errorMsg };
    }

    try {
      const info = await this.transporter.sendMail(mailOptions);
      const messageId = info.messageId;
      this.logger.log(`邮件发送成功: to=${to} subject=${subject} messageId=${messageId}`);
      await this.writeLog({
        recipientEmail: to,
        patientId,
        patientKey,
        patientName,
        documentType: logDocType,
        recordId,
        recordNo,
        subject,
        status: 'success',
        messageId,
        trigger,
      });
      return { ok: true, messageId };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      this.logger.error(`邮件发送失败: to=${to} subject=${subject}`, err);
      await this.writeLog({
        recipientEmail: to,
        patientId,
        patientKey,
        patientName,
        documentType: logDocType,
        recordId,
        recordNo,
        subject,
        status: 'failed',
        errorMessage: errorMsg,
        trigger,
      });
      return { ok: false, error: errorMsg };
    }
  }

  async sendTestEmail(to: string): Promise<SendEmailResponse> {
    const recipient = to || 'nailongguodyrmyy@163.com';
    const subject = '【奶龙国第一人民医院】邮件系统连通性测试';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #2b6cb0; border-bottom: 2px solid #bee3f8; padding-bottom: 8px;">
          邮件系统连通性测试
        </h2>
        <p>您好，</p>
        <p>这是一封来自 <strong>奶龙国第一人民医院</strong> 信息系统的测试邮件。</p>
        <p>如果您收到了这封邮件，说明 SMTP 邮件服务已成功配置并正常工作。</p>
        <div style="background: #f0fff4; border-left: 4px solid #38a169; padding: 16px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; color: #22543d; font-weight: bold;">✓ 连通性测试通过</p>
          <p style="margin: 4px 0 0 0; color: #2f855a; font-size: 14px;">
            发送时间：${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}
          </p>
        </div>
        <p style="color: #718096; font-size: 14px; margin-top: 32px;">
          此邮件由系统自动发送，请勿直接回复。
        </p>
        <p style="color: #a0aec0; font-size: 12px;">
          — 奶龙国第一人民医院 信息科
        </p>
      </div>
    `;
    return this.sendEmail({
      to: recipient,
      subject,
      html,
      documentType: 'system-test',
      sendMode: 'manual',
    });
  }

  async getLogs(query: EmailLogListQuery): Promise<{ items: EmailLogItem[]; total: number }> {
    const { patientKey, recordId, page = 1, pageSize = 20 } = query;
    const conditions = [];

    if (patientKey) {
      conditions.push(eq(emailSendLogs.patientKey, patientKey));
    }
    if (recordId) {
      conditions.push(eq(emailSendLogs.recordId, recordId));
    }

    const baseQuery = conditions.length > 0
      ? this.db.select().from(emailSendLogs).where(and(...conditions))
      : this.db.select().from(emailSendLogs);

    const [{ count: total }] = await this.db
      .select({ count: count() })
      .from(emailSendLogs)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    const rows = await baseQuery
      .orderBy(desc(emailSendLogs.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const items: EmailLogItem[] = (rows as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id),
      recipientEmail: String(row.recipientEmail),
      patientId: row.patientId ? String(row.patientId) : undefined,
      patientKey: row.patientKey ? String(row.patientKey) : undefined,
      patientName: row.patientName ? String(row.patientName) : undefined,
      documentType: row.documentType ? String(row.documentType) : undefined,
      recordId: row.recordId ? String(row.recordId) : undefined,
      recordNo: row.recordNo ? String(row.recordNo) : undefined,
      subject: row.subject ? String(row.subject) : undefined,
      status: String(row.status) as EmailLogItem['status'],
      errorMessage: row.errorMessage ? String(row.errorMessage) : undefined,
      messageId: row.messageId ? String(row.messageId) : undefined,
      trigger: row.trigger ? String(row.trigger) as 'auto' | 'manual' : undefined,
      createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    }));

    return {
      items,
      total: Number(total),
    };
  }

  private async writeLog(params: {
    recipientEmail: string;
    patientId?: string;
    patientKey?: string;
    patientName?: string;
    documentType: string;
    recordId?: string;
    recordNo?: string;
    subject?: string;
    status: 'success' | 'failed' | 'skipped' | 'pending';
    errorMessage?: string;
    messageId?: string;
    trigger: 'auto' | 'manual';
  }): Promise<void> {
    try {
      const insertData: typeof emailSendLogs.$inferInsert = {
        recipientEmail: params.recipientEmail,
        documentType: params.documentType,
        status: params.status,
        trigger: params.trigger,
        patientId: params.patientId ?? undefined,
        patientKey: params.patientKey ?? undefined,
        patientName: params.patientName ?? undefined,
        recordId: params.recordId ?? undefined,
        recordNo: params.recordNo ?? undefined,
        subject: params.subject ?? undefined,
        errorMessage: params.errorMessage ?? undefined,
        messageId: params.messageId ?? undefined,
      };

      await this.db.insert(emailSendLogs).values(insertData);
    } catch (err) {
      this.logger.error('写入邮件日志失败', err);
    }
  }
}
