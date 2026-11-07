import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, and, desc, count } from 'drizzle-orm';
import * as nodemailer from 'nodemailer';
import type { Transporter, SendMailOptions } from 'nodemailer';
import { emailSendLogs } from '@server/database/schema';
import type {
  SendEmailRequest,
  SendEmailResponse,
  EmailLogItem,
  EmailAttachment,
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
const DEFAULT_SMTP_PASS = 'JPmwS37PLyEMf5qs';
const DEFAULT_FROM_NAME = '奶龙国第一人民医院';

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
      const insertData: Record<string, unknown> = {
        recipientEmail: params.recipientEmail,
        documentType: params.documentType,
        status: params.status,
        trigger: params.trigger,
      };
      if (params.patientId) insertData.patientId = params.patientId;
      if (params.patientKey) insertData.patientKey = params.patientKey;
      if (params.patientName) insertData.patientName = params.patientName;
      if (params.recordId) insertData.recordId = params.recordId;
      if (params.recordNo) insertData.recordNo = params.recordNo;
      if (params.subject) insertData.subject = params.subject;
      if (params.errorMessage) insertData.errorMessage = params.errorMessage;
      if (params.messageId) insertData.messageId = params.messageId;

      await this.db.insert(emailSendLogs).values(insertData);
    } catch (err) {
      this.logger.error('写入邮件日志失败', err);
    }
  }
}
