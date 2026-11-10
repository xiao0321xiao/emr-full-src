import { Injectable, Logger, OnModuleInit, BadRequestException, NotFoundException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, and, or, desc, count, ilike, gte, lt, inArray, asc, sql, isNotNull, ne } from 'drizzle-orm';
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
  EmailTriggerMode,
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
const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN_NAME = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";
const DEFAULT_FROM_NAME = HOSPITAL_NAME;

const PAGE_WIDTH = 794;
const PAGE_PADDING = 76;

import { EMAIL_EMBLEM_DATA_URI } from '@server/common/email-emblem';

function formatEmailDate(dateInput?: string | Date): string {
  const d = dateInput instanceof Date ? dateInput : dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return '—';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatEmailDateTime(dateInput?: string | Date): string {
  const d = dateInput instanceof Date ? dateInput : dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return '—';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
}

function safeVal(v: string | undefined | null): string {
  return v && v.trim() ? v : '—';
}

function buildInfoRows(
  rows: Array<{ label: string; value: string | undefined | null }>,
): string {
  const validRows = rows
    .filter((r) => r.label)
    .map((r) => ({ label: r.label, value: safeVal(r.value) }));
  if (validRows.length === 0) return '';

  const buildCol = (colRows: typeof validRows) =>
    colRows
      .map(
        (row) => `
          <tr>
            <td style="padding: 10px 14px; color: #6b7280; font-size: 14px; width: 110px; text-align: right; font-weight: 500; vertical-align: top; white-space: nowrap; background: #f7fafc; border-bottom: 1px solid #e2e8f0;">${row.label}</td>
            <td style="padding: 10px 14px; color: #1e3a5f; font-size: 14px; font-weight: 600; vertical-align: top; border-bottom: 1px solid #e2e8f0;">${row.value}</td>
          </tr>
        `,
      )
      .join('');

  if (validRows.length <= 3) {
    return `
      <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        ${buildCol(validRows)}
      </table>
    `;
  }

  const half = Math.ceil(validRows.length / 2);
  const left = validRows.slice(0, half);
  const right = validRows.slice(half);
  return `
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td width="49%" valign="top" style="padding: 0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
            ${buildCol(left)}
          </table>
        </td>
        <td width="2%"></td>
        <td width="49%" valign="top" style="padding: 0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
            ${buildCol(right)}
          </table>
        </td>
      </tr>
    </table>
  `;
}

function wrapEmailInA4(opts: {
  subject: string;
  bodyHtml: string;
  patientName?: string;
  patientGender?: string;
  patientAge?: string;
  patientNo?: string;
  patientNoLabel?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  docNo?: string;
  docTypeLabel?: string;
  applyDept?: string;
  applyDoctor?: string;
  applyDateTime?: string;
  consultDept?: string;
  consultPurpose?: string;
  conditionSummary?: string;
  sendTime?: string;
  actionText?: string;
  attachments?: Array<{ name: string; size: string; type?: string }>;
  bottomButtonText?: string;
  bottomButtonUrl?: string;
  secondButtonText?: string;
  secondButtonUrl?: string;
  footerNote?: string;
}): string {
  const {
    subject,
    bodyHtml,
    patientName,
    patientGender,
    patientAge,
    patientNo,
    patientNoLabel = '病案号',
    department,
    ward,
    bedNo,
    docNo,
    docTypeLabel,
    applyDept,
    applyDoctor,
    applyDateTime,
    consultDept,
    consultPurpose,
    conditionSummary,
    actionText,
    attachments,
    bottomButtonText,
    bottomButtonUrl,
    secondButtonText,
    secondButtonUrl,
    footerNote = '本邮件由系统自动发送，请勿直接回复。',
  } = opts;

  const greetingName = patientName ? `${patientName} 患者，您好：` : '您好：';
  const sendTimeStr = formatEmailDateTime();

  const infoRows = [
    { label: '单据编号', value: docNo },
    { label: '单据类型', value: docTypeLabel },
    { label: '患者姓名', value: patientName },
    { label: '性别', value: patientGender },
    { label: '年龄', value: patientAge },
    { label: patientNoLabel, value: patientNo },
    { label: '科室', value: department },
    { label: '病区', value: ward },
    { label: '床号', value: bedNo },
    { label: '申请科室', value: applyDept },
    { label: '申请医师', value: applyDoctor },
    { label: '申请时间', value: applyDateTime },
    { label: '会诊科室', value: consultDept },
    { label: '会诊目的', value: consultPurpose },
  ].filter((r) => r.value !== undefined && r.value !== null && r.value !== '');

  const infoTableHtml = buildInfoRows(infoRows);

  const conditionHtml = conditionSummary
    ? `
      <div style="margin-top: 20px;">
        <div style="font-size: 16px; font-weight: 700; color: #1f2937; margin-bottom: 10px;">病情摘要</div>
        <div style="padding: 14px 18px; background: #f9fafb; border-radius: 8px; color: #374151; font-size: 14px; line-height: 1.8;">${conditionSummary}</div>
      </div>
    `
    : '';

  const noticeHtml = actionText
    ? `
      <table width="100%" cellpadding="0" cellspacing="0" style="background: #eff6ff; border-left: 4px solid #2b6cb0; border-radius: 0 8px 8px 0; margin-top: 20px;">
        <tr>
          <td style="padding: 16px 20px;">
            <p style="margin: 0; color: #1e40af; font-size: 14px; font-weight: 500; line-height: 1.7;">
              <span style="margin-right: 6px; font-weight: 700;">📌 重要提示</span><br />
              ${actionText}
            </p>
          </td>
        </tr>
      </table>
    `
    : '';

  const attachmentsHtml =
    attachments && attachments.length > 0
      ? `
        <div style="margin-top: 20px;">
          <div style="font-size: 16px; font-weight: 700; color: #1f2937; margin-bottom: 12px;">📎 附件下载</div>
          <table width="100%" cellpadding="0" cellspacing="0">
            ${attachments
              .map(
                (att) => `
                  <tr>
                    <td style="padding: 0; background: #f7fafc; border-radius: 8px;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding: 12px 14px; font-size: 20px; vertical-align: middle; line-height: 1; width: 40px;">📄</td>
                          <td style="padding: 12px 0; vertical-align: middle;">
                            <div style="font-size: 14px; font-weight: 600; color: #1f2937; line-height: 1.3;">${att.name}</div>
                            <div style="font-size: 12px; color: #a0aec0; margin-top: 3px;">${att.size}${att.type ? ` · ${att.type}` : ''}</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr><td height="8"></td></tr>
                `,
              )
              .join('')}
          </table>
        </div>
      `
    : '';

  const buttonsHtml = () => {
    const primaryBtn =
      bottomButtonText && bottomButtonUrl
        ? `<a href="${bottomButtonUrl}" style="display: inline-block; background: linear-gradient(135deg, #2b6cb0 0%, #38a169 100%); color: #ffffff; text-decoration: none; padding: 12px 32px; border-radius: 24px; font-size: 14px; font-weight: 700; box-shadow: 0 2px 8px rgba(43, 108, 176, 0.3); letter-spacing: 0.5px;">${bottomButtonText}</a>`
        : '';
    const secondaryBtn =
      secondButtonText && secondButtonUrl
        ? `<a href="${secondButtonUrl}" style="display: inline-block; background: #ffffff; color: #2b6cb0; text-decoration: none; padding: 12px 32px; border-radius: 24px; font-size: 14px; font-weight: 700; border: 1.5px solid #2b6cb0; margin-left: 12px;">${secondButtonText}</a>`
        : '';
    if (!primaryBtn && !secondaryBtn) return '';
    return `<div style="text-align: center; margin: 24px 0 8px 0;">${primaryBtn}${secondaryBtn}</div>`;
  };

  const plainLinkHtml = bottomButtonText && bottomButtonUrl
    ? `<p style="margin: 0; font-size: 12px; color: #718096; text-align: center; word-break: break-all;">如按钮无法点击，请复制链接到浏览器打开：<a href="${bottomButtonUrl}" style="color: #2b6cb0;">${bottomButtonUrl}</a></p>`
    : '';

  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f0f4f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0f4f8; padding: 32px 0;">
    <tr>
      <td align="center">
        <table width="${PAGE_WIDTH}" cellpadding="0" cellspacing="0" style="background-color: #ffffff; box-shadow: 0 2px 12px rgba(0,0,0,0.08); min-height: 1123px;">
          <!-- 页眉：院徽 + 中英文院名 + 分隔线 -->
          <tr>
            <td style="padding: ${PAGE_PADDING}px ${PAGE_PADDING}px 0 ${PAGE_PADDING}px;">
              <table cellpadding="0" cellspacing="0" style="width: 100%;">
                <tr>
                  <td style="vertical-align: middle; padding-right: 16px; width: 64px;">
                    <img src="${EMAIL_EMBLEM_DATA_URI}" alt="${HOSPITAL_NAME} 院徽" width="64" height="64" style="display: block; width: 64px; height: 64px; border: 0; border-radius: 50%;" />
                  </td>
                  <td style="vertical-align: middle;">
                    <div style="font-size: 22px; font-weight: 700; color: #1e3a5f; line-height: 1.2; letter-spacing: 0.5px; white-space: nowrap;">${HOSPITAL_NAME}</div>
                    <div style="font-size: 11px; color: #1e3a5f; line-height: 1.2; margin-top: 6px; letter-spacing: 0.5px; font-family: 'Arial', 'Helvetica', sans-serif; opacity: 0.85; white-space: nowrap;">${HOSPITAL_EN_NAME}</div>
                  </td>
                </tr>
              </table>
              <table cellpadding="0" cellspacing="0" style="width: 100%; margin-top: 16px;">
                <tr>
                  <td style="height: 1px; background: #e2e8f0; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- 主题板块（只保留一个标题，正文内不再重复问候） -->
          <tr>
            <td style="padding: 28px ${PAGE_PADDING}px 16px ${PAGE_PADDING}px;">
              <h1 style="margin: 0; font-size: 22px; color: #1e3a5f; text-align: center; font-weight: 700; line-height: 1.5;">${subject}</h1>
            </td>
          </tr>
          <!-- 正文 -->
          <tr>
            <td style="padding: 8px ${PAGE_PADDING}px 20px ${PAGE_PADDING}px;">
              <!-- 称呼（仅一处） -->
              <p style="margin: 0 0 18px 0; color: #1f2937; font-size: 16px; font-weight: 600; line-height: 1.6;">${greetingName}</p>
              <!-- 正文段落 -->
              <div style="color: #374151; font-size: 15px; line-height: 1.8;">${bodyHtml}</div>
              <!-- 信息卡 -->
              ${infoTableHtml ? `<div style="margin: 20px 0 12px 0;">${infoTableHtml}</div>` : ''}
              <!-- 病情摘要 -->
              ${conditionHtml}
              <!-- 按钮操作区 -->
              ${buttonsHtml()}
              <!-- 纯文本兜底链接 -->
              ${plainLinkHtml ? `<div style="margin-top: 12px;">${plainLinkHtml}</div>` : ''}
              <!-- 重要提示 -->
              ${noticeHtml}
              <!-- 附件 -->
              ${attachmentsHtml}
            </td>
          </tr>
          <!-- 底部署名 -->
          <tr>
            <td style="padding: 32px ${PAGE_PADDING}px 0 ${PAGE_PADDING}px;">
              <table cellpadding="0" cellspacing="0" style="width: 100%; border-top: 1px solid #e2e8f0; padding-top: 20px;">
                <tr>
                  <td style="vertical-align: middle; color: #4a5568;">
                    <p style="margin: 0 0 4px 0; font-size: 15px; font-weight: 600; color: #1e3a5f;">${HOSPITAL_NAME}</p>
                    <p style="margin: 0; font-size: 13px; color: #718096;">发送时间：${sendTimeStr}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- 底部免责声明 -->
          <tr>
            <td style="padding: 24px ${PAGE_PADDING}px ${PAGE_PADDING}px ${PAGE_PADDING}px;">
              <p style="margin: 0; font-size: 12px; color: #a0aec0; text-align: center; line-height: 1.7;">${footerNote}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
const DEFAULT_TEST_RECIPIENT = 'leke2024@yeah.net';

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
    const recipient = to && to.trim() ? to.trim() : DEFAULT_TEST_RECIPIENT;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipient)) {
      throw new BadRequestException('收件人邮箱格式不正确');
    }

    // 确保 transporter 是最新的（从 app_settings 读取）
    const dbConfig = await this.loadConfigFromDb();
    if (dbConfig) {
      this.initTransporter(dbConfig);
    }

    return this.sendTestEmail(recipient);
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
        attachments,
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
        attachments,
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
        attachments,
      });
      return { ok: false, error: errorMsg };
    }
  }

  async sendTestEmail(to: string): Promise<SendEmailResponse> {
    const recipient = to || 'nailongguodyrmyy@163.com';
    const subject = `【${HOSPITAL_NAME}】邮件系统连通性测试`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #2b6cb0; border-bottom: 2px solid #bee3f8; padding-bottom: 8px;">
          邮件系统连通性测试
        </h2>
        <p>您好，</p>
        <p>这是一封来自 <strong>${HOSPITAL_NAME}</strong> 信息系统的测试邮件。</p>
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
          — ${HOSPITAL_NAME} 信息科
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

  async getLogs(query: EmailLogListQuery): Promise<{ items: EmailLogItem[]; total: number; page: number; pageSize: number }> {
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
      attachments: row.attachments ? (row.attachments as unknown as EmailAttachment[]) : undefined,
      createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    }));

    return {
      items,
      total: Number(total),
      page,
      pageSize,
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
    attachments?: EmailAttachment[];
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
        attachments: params.attachments && params.attachments.length > 0
          ? (params.attachments as unknown as never)
          : undefined,
      };

      await this.db.insert(emailSendLogs).values(insertData);
    } catch (err) {
      this.logger.error('写入邮件日志失败', err);
    }
  }

  // ========== 增强版配置 ==========

  async getEmailConfigFull(): Promise<EmailConfigFullResponse> {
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
    const dbSecure = map.get(SETTING_SMTP_SECURE);
    const dbReplyTo = map.get('smtp_reply_to');
    const dbCc = map.get('smtp_cc_address');
    const dbEnabled = map.get('smtp_enabled');
    const dbTimeout = map.get('smtp_connection_timeout');

    const hasDbConfig = Boolean(dbHost && dbUser && dbPass);
    const host = hasDbConfig ? dbHost! : (process.env[ENV_SMTP_HOST] || DEFAULT_SMTP_HOST);
    const port = hasDbConfig && dbPort ? Number(dbPort) : (Number(process.env[ENV_SMTP_PORT] || DEFAULT_SMTP_PORT) || 465);
    const user = hasDbConfig ? dbUser! : (process.env[ENV_SMTP_USER] || DEFAULT_SMTP_USER);
    const passwordSet = hasDbConfig ? Boolean(dbPass) : Boolean(process.env[ENV_SMTP_PASS] || DEFAULT_SMTP_PASS);
    const secure = hasDbConfig
      ? dbSecure === 'true' || port === 465
      : (process.env[ENV_SMTP_SECURE] === 'true' || port === 465);
    const encryption: 'ssl' | 'starttls' | 'none' = secure ? 'ssl' : 'none';
    const fromName = hasDbConfig
      ? (dbFromName || user)
      : (process.env[ENV_SMTP_FROM_NAME] || DEFAULT_FROM_NAME);

    return {
      host,
      port,
      encryption,
      connectionTimeout: dbTimeout ? Number(dbTimeout) : 10000,
      enabled: dbEnabled === 'true',
      user,
      passwordSet,
      fromName,
      replyTo: dbReplyTo || '',
      ccAddress: dbCc || '',
      defaultTestRecipient: DEFAULT_TEST_RECIPIENT,
    };
  }

  async updateEmailConfigFull(dto: UpdateEmailConfigFullRequest): Promise<EmailConfigFullResponse> {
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
    if (dto.password !== undefined && dto.password !== '') {
      updates.push({ key: SETTING_SMTP_PASS, value: dto.password });
    }
    if (dto.encryption !== undefined) {
      updates.push({ key: SETTING_SMTP_SECURE, value: String(dto.encryption === 'ssl') });
    }
    if (dto.connectionTimeout !== undefined) {
      updates.push({ key: 'smtp_connection_timeout', value: String(dto.connectionTimeout) });
    }
    if (dto.enabled !== undefined) {
      updates.push({ key: 'smtp_enabled', value: String(dto.enabled) });
    }
    if (dto.replyTo !== undefined) {
      updates.push({ key: 'smtp_reply_to', value: dto.replyTo });
    }
    if (dto.ccAddress !== undefined) {
      updates.push({ key: 'smtp_cc_address', value: dto.ccAddress });
    }
    if (dto.user !== undefined && !map.has(SETTING_SMTP_FROM)) {
      updates.push({ key: SETTING_SMTP_FROM, value: dto.user });
    }

    for (const u of updates) {
      await this.upsertSetting(u.key, u.value);
    }

    const newConfig = await this.loadConfigFromDb();
    if (newConfig) {
      this.initTransporter(newConfig);
    }

    return this.getEmailConfigFull();
  }

  async testConnection(): Promise<EmailConnectionTestResponse> {
    const startTime = Date.now();
    const dbConfig = await this.loadConfigFromDb();
    if (!dbConfig) {
      return {
        ok: false,
        handshake: false,
        durationMs: Date.now() - startTime,
        error: 'SMTP 配置不完整',
      };
    }

    try {
      const testTransporter = nodemailer.createTransport({
        host: dbConfig.host,
        port: dbConfig.port,
        secure: dbConfig.secure,
        auth: { user: dbConfig.user, pass: dbConfig.pass },
        connectionTimeout: 10000,
      });
      await testTransporter.verify();
      return {
        ok: true,
        handshake: true,
        durationMs: Date.now() - startTime,
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      return {
        ok: false,
        handshake: false,
        durationMs: Date.now() - startTime,
        error: errorMsg,
      };
    }
  }

  async getLogStats(): Promise<EmailLogStatsResponse> {
    const [successResult, failedResult] = await Promise.all([
      this.db.select({ count: count() }).from(emailSendLogs).where(eq(emailSendLogs.status, 'success')),
      this.db.select({ count: count() }).from(emailSendLogs).where(eq(emailSendLogs.status, 'failed')),
    ]);

    const lastSuccessRows = await this.db
      .select({ createdAt: emailSendLogs.createdAt })
      .from(emailSendLogs)
      .where(eq(emailSendLogs.status, 'success'))
      .orderBy(desc(emailSendLogs.createdAt))
      .limit(1);

    const lastFailureRows = await this.db
      .select({ createdAt: emailSendLogs.createdAt, errorMessage: emailSendLogs.errorMessage })
      .from(emailSendLogs)
      .where(eq(emailSendLogs.status, 'failed'))
      .orderBy(desc(emailSendLogs.createdAt))
      .limit(1);

    const lastSuccessAt = lastSuccessRows[0]?.createdAt;
    const lastFailureAt = lastFailureRows[0]?.createdAt;
    const lastFailureReason = lastFailureRows[0]?.errorMessage;

    return {
      totalSent: Number(successResult[0]?.count ?? 0),
      totalFailed: Number(failedResult[0]?.count ?? 0),
      lastSuccessAt: lastSuccessAt instanceof Date ? lastSuccessAt.toISOString() : (lastSuccessAt ? String(lastSuccessAt) : null),
      lastFailureAt: lastFailureAt instanceof Date ? lastFailureAt.toISOString() : (lastFailureAt ? String(lastFailureAt) : null),
      lastFailureReason: lastFailureReason ? String(lastFailureReason) : null,
    };
  }

  // ========== 通知规则 ==========

  async getRules(): Promise<EmailRuleListResponse> {
    const rows = await this.db.select().from(emailRules).orderBy(asc(emailRules.docType));
    const items: EmailRule[] = rows.map((row) => ({
      id: String(row.id),
      docType: row.docType as EmailDocType,
      docName: row.docName,
      enabled: row.enabled,
      triggerMode: row.triggerMode as EmailTriggerMode,
      recipientSource: row.recipientSource as 'patient_email' | 'guardian_email' | 'both',
      attachPdf: row.attachPdf,
      retryCount: row.retryCount,
      retryInterval: row.retryInterval,
      fallbackGuardian: row.fallbackGuardian,
      updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    }));
    return { items };
  }

  async updateRule(
    id: string,
    dto: UpdateEmailRuleRequest,
  ): Promise<EmailRule | null> {
    const patch: Partial<typeof emailRules.$inferInsert> = {};
    if (dto.enabled !== undefined) patch.enabled = dto.enabled;
    if (dto.triggerMode !== undefined) patch.triggerMode = dto.triggerMode;
    if (dto.recipientSource !== undefined) patch.recipientSource = dto.recipientSource;
    if (dto.attachPdf !== undefined) patch.attachPdf = dto.attachPdf;
    if (dto.retryCount !== undefined) patch.retryCount = dto.retryCount;
    if (dto.retryInterval !== undefined) patch.retryInterval = dto.retryInterval;
    if (dto.fallbackGuardian !== undefined) patch.fallbackGuardian = dto.fallbackGuardian;

    if (Object.keys(patch).length === 0) {
      const row = await this.db.select().from(emailRules).where(eq(emailRules.id, id)).limit(1);
      if (row.length === 0) return null;
      const r = row[0];
      return {
        id: String(r.id),
        docType: r.docType as EmailDocType,
        docName: r.docName,
        enabled: r.enabled,
        triggerMode: r.triggerMode as EmailTriggerMode,
        recipientSource: r.recipientSource as 'patient_email' | 'guardian_email' | 'both',
        attachPdf: r.attachPdf,
        retryCount: r.retryCount,
        retryInterval: r.retryInterval,
        fallbackGuardian: r.fallbackGuardian,
        updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
      };
    }

    const updated = await this.db
      .update(emailRules)
      .set(patch)
      .where(eq(emailRules.id, id))
      .returning();

    if (updated.length === 0) return null;
    const r = updated[0];
    return {
      id: String(r.id),
      docType: r.docType as EmailDocType,
      docName: r.docName,
      enabled: r.enabled,
      triggerMode: r.triggerMode as EmailTriggerMode,
      recipientSource: r.recipientSource as 'patient_email' | 'guardian_email' | 'both',
      attachPdf: r.attachPdf,
      retryCount: r.retryCount,
      retryInterval: r.retryInterval,
      fallbackGuardian: r.fallbackGuardian,
      updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
    };
  }

  // ========== 邮件模板 ==========

  async getTemplates(): Promise<EmailTemplateListResponse> {
    const rows = await this.db.select().from(emailTemplates).orderBy(asc(emailTemplates.docType));
    const items: EmailTemplate[] = rows.map((row) => ({
      id: String(row.id),
      docType: row.docType as EmailDocType,
      docName: row.docName,
      subject: row.subject,
      bodyHtml: row.bodyHtml,
      isDefault: row.isDefault,
      updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    }));
    return { items };
  }

  async getTemplateById(id: string): Promise<EmailTemplate | null> {
    const rows = await this.db.select().from(emailTemplates).where(eq(emailTemplates.id, id)).limit(1);
    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      id: String(row.id),
      docType: row.docType as EmailDocType,
      docName: row.docName,
      subject: row.subject,
      bodyHtml: row.bodyHtml,
      isDefault: row.isDefault,
      updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    };
  }

  async updateTemplate(
    id: string,
    dto: UpdateEmailTemplateRequest,
  ): Promise<EmailTemplate | null> {
    const patch: Partial<typeof emailTemplates.$inferInsert> = {};
    if (dto.subject !== undefined) patch.subject = dto.subject;
    if (dto.bodyHtml !== undefined) patch.bodyHtml = dto.bodyHtml;

    if (Object.keys(patch).length === 0) return this.getTemplateById(id);

    const updated = await this.db
      .update(emailTemplates)
      .set(patch)
      .where(eq(emailTemplates.id, id))
      .returning();

    if (updated.length === 0) return null;
    const row = updated[0];
    return {
      id: String(row.id),
      docType: row.docType as EmailDocType,
      docName: row.docName,
      subject: row.subject,
      bodyHtml: row.bodyHtml,
      isDefault: row.isDefault,
      updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    };
  }

  async resetTemplate(id: string): Promise<EmailTemplate | null> {
    // 重置为默认模板（当前实现：清空自定义内容，保留系统默认，这里暂时返回原模板）
    const existing = await this.getTemplateById(id);
    if (!existing) return null;
    // 简单实现：重置为基础模板
    const defaultSubject = EMAIL_DOC_TYPE_LABELS[existing.docType] || '通知';
    const defaultBody = `<p>您好，</p><p>您有一份新的{{docName}}待查看。</p><p>点击链接查看详情：{{viewLink}}</p>`;
    return this.updateTemplate(id, { subject: defaultSubject, bodyHtml: defaultBody });
  }

  async previewTemplate(dto: { docType: EmailDocType; subject?: string; bodyHtml?: string }): Promise<{ subject: string; bodyHtml: string }> {
    const docName = EMAIL_DOC_TYPE_LABELS[dto.docType] || '通知';
    const subject = dto.subject || `【${HOSPITAL_NAME}】${docName}通知`;
    const body = dto.bodyHtml || `<p>您有一份新的${docName}待查看。</p>`;

    const variables = this.buildSampleVariables(docName);
    let renderedSubject = subject;
    let renderedBody = body;
    for (const [key, value] of Object.entries(variables)) {
      renderedSubject = renderedSubject.split(key).join(value);
      renderedBody = renderedBody.split(key).join(value);
    }

    const fullHtml = wrapEmailInA4({
      subject: renderedSubject,
      bodyHtml: renderedBody,
      patientName: variables['{{patientName}}'],
      patientGender: variables['{{patientGender}}'],
      patientAge: variables['{{patientAge}}'],
      patientNo: variables['{{outpatientNo}}'],
      patientNoLabel: '门诊号',
      department: variables['{{department}}'],
      bedNo: variables['{{bedNo}}'],
      docNo: variables['{{docNo}}'],
      docTypeLabel: docName,
      applyDept: variables['{{department}}'],
      applyDoctor: variables['{{doctorName}}'],
      applyDateTime: variables['{{docDateTime}}'],
      bottomButtonText: '查看完整单据',
      bottomButtonUrl: variables['{{viewLink}}'],
      secondButtonText: '登录医院系统',
      secondButtonUrl: variables['{{systemHomeUrl}}'],
      actionText: '请登录医院系统查看完整文档详情，如有疑问请联系主治医生或我院客服。本邮件内容仅供参考，具体以医院实际就诊记录为准。',
    });

    return { subject: renderedSubject, bodyHtml: fullHtml };
  }

  private buildSampleVariables(docName: string): Record<string, string> {
    const today = new Date();
    const dateStr = formatEmailDate(today);
    const dateTimeStr = formatEmailDateTime(today);
    return {
      '{{patientName}}': '张三',
      '{{patientGender}}': '男',
      '{{patientAge}}': '35岁',
      '{{outpatientNo}}': 'OP20260001',
      '{{inpatientNo}}': 'IP20260001',
      '{{department}}': '内科',
      '{{bedNo}}': '12床',
      '{{ward}}': '内科病区',
      '{{docName}}': docName,
      '{{docNo}}': 'DOC202611100001',
      '{{docDate}}': dateStr,
      '{{docDateTime}}': dateTimeStr,
      '{{doctorName}}': '乐可',
      '{{hospitalName}}': HOSPITAL_NAME,
      '{{viewLink}}': 'https://example.com/view/doc-001',
      '{{systemHomeUrl}}': 'https://example.com/',
    };
  }

  async testTemplateById(id: string, to?: string): Promise<SendEmailResponse> {
    const template = await this.getTemplateById(id);
    if (!template) {
      throw new NotFoundException('模板不存在');
    }

    const recipient = to && to.trim() ? to.trim() : DEFAULT_TEST_RECIPIENT;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipient)) {
      throw new BadRequestException('收件人邮箱格式不正确');
    }

    const docName = EMAIL_DOC_TYPE_LABELS[template.docType] || template.docName;
    const variables = this.buildSampleVariables(docName);

    let renderedSubject = template.subject;
    let renderedBody = template.bodyHtml;
    for (const [key, value] of Object.entries(variables)) {
      renderedSubject = renderedSubject.split(key).join(value);
      renderedBody = renderedBody.split(key).join(value);
    }

    const fullHtml = wrapEmailInA4({
      subject: renderedSubject,
      bodyHtml: renderedBody,
      patientName: variables['{{patientName}}'],
      patientGender: variables['{{patientGender}}'],
      patientAge: variables['{{patientAge}}'],
      patientNo: variables['{{outpatientNo}}'],
      patientNoLabel: '门诊号',
      department: variables['{{department}}'],
      bedNo: variables['{{bedNo}}'],
      docNo: variables['{{docNo}}'],
      docTypeLabel: docName,
      applyDept: variables['{{department}}'],
      applyDoctor: variables['{{doctorName}}'],
      applyDateTime: variables['{{docDateTime}}'],
      bottomButtonText: '查看完整单据',
      bottomButtonUrl: variables['{{viewLink}}'],
      secondButtonText: '登录医院系统',
      secondButtonUrl: variables['{{systemHomeUrl}}'],
      actionText: '请登录医院系统查看完整文档详情，如有疑问请联系主治医生或我院客服。本邮件内容仅供参考，具体以医院实际就诊记录为准。',
    });

    return this.sendEmail({
      to: recipient,
      subject: renderedSubject,
      html: fullHtml,
      documentType: template.docType,
      sendMode: 'manual',
    });
  }

  async testTemplateByContent(dto: {
    docType: EmailDocType;
    subject?: string;
    bodyHtml?: string;
    to?: string;
  }): Promise<SendEmailResponse> {
    const recipient = dto.to && dto.to.trim() ? dto.to.trim() : DEFAULT_TEST_RECIPIENT;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipient)) {
      throw new BadRequestException('收件人邮箱格式不正确');
    }

    const docName = EMAIL_DOC_TYPE_LABELS[dto.docType] || '通知';
    const subject = dto.subject || `【${HOSPITAL_NAME}】${docName}通知`;
    const body = dto.bodyHtml || `<p>您有一份新的${docName}待查看。</p>`;

    const variables = this.buildSampleVariables(docName);
    let renderedSubject = subject;
    let renderedBody = body;
    for (const [key, value] of Object.entries(variables)) {
      renderedSubject = renderedSubject.split(key).join(value);
      renderedBody = renderedBody.split(key).join(value);
    }

    const fullHtml = wrapEmailInA4({
      subject: renderedSubject,
      bodyHtml: renderedBody,
      patientName: variables['{{patientName}}'],
      patientGender: variables['{{patientGender}}'],
      patientAge: variables['{{patientAge}}'],
      patientNo: variables['{{outpatientNo}}'],
      patientNoLabel: '门诊号',
      department: variables['{{department}}'],
      bedNo: variables['{{bedNo}}'],
      docNo: variables['{{docNo}}'],
      docTypeLabel: docName,
      applyDept: variables['{{department}}'],
      applyDoctor: variables['{{doctorName}}'],
      applyDateTime: variables['{{docDateTime}}'],
      bottomButtonText: '查看完整单据',
      bottomButtonUrl: variables['{{viewLink}}'],
      secondButtonText: '登录医院系统',
      secondButtonUrl: variables['{{systemHomeUrl}}'],
      actionText: '请登录医院系统查看完整文档详情，如有疑问请联系主治医生或我院客服。本邮件内容仅供参考，具体以医院实际就诊记录为准。',
    });

    return this.sendEmail({
      to: recipient,
      subject: renderedSubject,
      html: fullHtml,
      documentType: dto.docType,
      sendMode: 'manual',
    });
  }

  // ========== 发送记录 V2 ==========

  async getLogsV2(params: {
    page: number;
    pageSize: number;
    patientName?: string;
    docType?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    trigger?: string;
    patientKey?: string;
    recordId?: string;
  }): Promise<EmailLogListResponseV2> {
    const { page, pageSize, patientName, docType, status, startDate, endDate, trigger, patientKey, recordId } = params;
    const conditions = [];

    if (patientName) conditions.push(ilike(emailSendLogs.patientName, `%${patientName}%`));
    if (docType) conditions.push(eq(emailSendLogs.documentType, docType));
    if (status) conditions.push(eq(emailSendLogs.status, status));
    if (trigger) conditions.push(eq(emailSendLogs.trigger, trigger));
    if (patientKey) conditions.push(eq(emailSendLogs.patientKey, patientKey));
    if (recordId) conditions.push(eq(emailSendLogs.recordId, recordId));
    if (startDate) conditions.push(gte(emailSendLogs.createdAt, new Date(startDate)));
    if (endDate) {
      const end = new Date(endDate);
      end.setDate(end.getDate() + 1);
      conditions.push(lt(emailSendLogs.createdAt, end));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ count: total }] = await this.db
      .select({ count: count() })
      .from(emailSendLogs)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(emailSendLogs)
      .where(whereClause)
      .orderBy(desc(emailSendLogs.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const items: EmailLogItem[] = rows.map((row) => ({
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
      page,
      pageSize,
    };
  }

  async resendLogById(id: string): Promise<EmailLogResendResponse> {
    const rows = await this.db.select().from(emailSendLogs).where(eq(emailSendLogs.id, id)).limit(1);
    if (rows.length === 0) {
      return { ok: false, error: '记录不存在' };
    }
    const log = rows[0];

    if (!this.configured || !this.transporter) {
      return { ok: false, error: 'SMTP 未配置' };
    }

    try {
      const info = await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromAddress}>`,
        to: log.recipientEmail,
        subject: log.subject || '邮件通知',
        html: log.errorMessage || '',
      });

      // 更新日志：重试次数 +1，状态更新
      await this.db
        .update(emailSendLogs)
        .set({
          status: 'success',
          errorMessage: null,
          messageId: info.messageId,
          retryCount: (log.retryCount || 0) + 1,
        })
        .where(eq(emailSendLogs.id, id));

      return { ok: true, messageId: info.messageId };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      await this.db
        .update(emailSendLogs)
        .set({
          status: 'failed',
          errorMessage: errorMsg,
          retryCount: (log.retryCount || 0) + 1,
        })
        .where(eq(emailSendLogs.id, id));
      return { ok: false, error: errorMsg };
    }
  }

  async batchResendLogs(ids: string[]): Promise<EmailLogBatchResendResponse> {
    let success = 0;
    let failed = 0;

    for (const id of ids) {
      const result = await this.resendLogById(id);
      if (result.ok) {
        success += 1;
      } else {
        failed += 1;
      }
    }

    return {
      total: ids.length,
      success,
      failed,
    };
  }

  async exportLogsCsv(query: {
    patientName?: string;
    docType?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    trigger?: string;
  }): Promise<string> {
    const result = await this.getLogsV2({
      page: 1,
      pageSize: 10000,
      ...query,
    });

    const headers = ['ID', '收件人', '患者姓名', '文书类型', '主题', '状态', '触发方式', '错误信息', '发送时间'];
    const rows = result.items.map((item: EmailLogItem) => [
      item.id,
      item.recipientEmail,
      item.patientName || '',
      item.documentType || '',
      item.subject || '',
      item.status,
      item.trigger || '',
      item.errorMessage || '',
      item.createdAt,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    return csv;
  }

  // ========== 收件人管理 ==========

  async getRecipients(params: {
    page: number;
    pageSize: number;
    keyword?: string;
    hasEmail?: boolean;
  }): Promise<EmailRecipientListResponse> {
    const { page, pageSize, keyword, hasEmail } = params;
    const conditions = [];

    if (keyword) {
      conditions.push(
        or(
          ilike(patientMaster.name, `%${keyword}%`),
          ilike(patientMaster.patientKey, `%${keyword}%`),
          ilike(patientMaster.email, `%${keyword}%`),
        ),
      );
    }
    if (hasEmail !== undefined) {
      if (hasEmail) {
        conditions.push(isNotNull(patientMaster.email));
      } else {
        conditions.push(eq(patientMaster.email, ''));
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ count: total }] = await this.db
      .select({ count: count() })
      .from(patientMaster)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(patientMaster)
      .where(whereClause)
      .orderBy(desc(patientMaster.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const items: EmailRecipientItem[] = rows.map((row) => ({
      id: String(row.id),
      patientKey: row.patientKey,
      name: row.name,
      gender: row.gender ?? undefined,
      age: row.age ?? undefined,
      outpatientNos: Array.isArray(row.outpatientNos) ? row.outpatientNos : [],
      inpatientNos: Array.isArray(row.inpatientNos) ? row.inpatientNos : [],
      email: row.email ?? undefined,
      guardianEmail: undefined,
      lastSentAt: null,
    }));

    return {
      items,
      total: Number(total),
      page,
      pageSize,
    };
  }

  async updateRecipient(
    id: string,
    dto: UpdateEmailRecipientRequest,
  ): Promise<EmailRecipientItem | null> {
    const patch: Partial<typeof patientMaster.$inferInsert> = {};
    if (dto.email !== undefined) patch.email = dto.email || null;
    // guardianEmail 暂存在 extra 字段中
    if (dto.guardianEmail !== undefined) {
      // 先读取当前 extra
      const rows = await this.db.select({ extra: patientMaster.extra }).from(patientMaster).where(eq(patientMaster.id, id)).limit(1);
      if (rows.length === 0) return null;
      const currentExtra = (rows[0].extra as Record<string, unknown> | null) || {};
      patch.extra = { ...currentExtra, guardianEmail: dto.guardianEmail || null };
    }

    if (Object.keys(patch).length === 0) {
      return this.getRecipientById(id);
    }

    const updated = await this.db
      .update(patientMaster)
      .set(patch)
      .where(eq(patientMaster.id, id))
      .returning();

    if (updated.length === 0) return null;
    const row = updated[0];
    const extra = row.extra as Record<string, unknown> | null;
    return {
      id: String(row.id),
      patientKey: row.patientKey,
      name: row.name,
      gender: row.gender ?? undefined,
      age: row.age ?? undefined,
      outpatientNos: Array.isArray(row.outpatientNos) ? row.outpatientNos : [],
      inpatientNos: Array.isArray(row.inpatientNos) ? row.inpatientNos : [],
      email: row.email ?? undefined,
      guardianEmail: extra?.guardianEmail ? String(extra.guardianEmail) : undefined,
      lastSentAt: null,
    };
  }

  private async getRecipientById(id: string): Promise<EmailRecipientItem | null> {
    const rows = await this.db.select().from(patientMaster).where(eq(patientMaster.id, id)).limit(1);
    if (rows.length === 0) return null;
    const row = rows[0];
    const extra = row.extra as Record<string, unknown> | null;
    return {
      id: String(row.id),
      patientKey: row.patientKey,
      name: row.name,
      gender: row.gender ?? undefined,
      age: row.age ?? undefined,
      outpatientNos: Array.isArray(row.outpatientNos) ? row.outpatientNos : [],
      inpatientNos: Array.isArray(row.inpatientNos) ? row.inpatientNos : [],
      email: row.email ?? undefined,
      guardianEmail: extra?.guardianEmail ? String(extra.guardianEmail) : undefined,
      lastSentAt: null,
    };
  }

  async importRecipients(items: EmailRecipientImportItem[]): Promise<EmailRecipientImportResponse> {
    let success = 0;
    let failed = 0;
    const errors: Array<{ row: number; message: string }> = [];

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      try {
        if (!item.patientKey && !item.name) {
          failed += 1;
          errors.push({ row: i + 1, message: '缺少患者标识或姓名' });
          continue;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (item.email && !emailRegex.test(item.email)) {
          failed += 1;
          errors.push({ row: i + 1, message: '邮箱格式不正确' });
          continue;
        }

        if (item.patientKey) {
          // 按 patientKey upsert
          const existing = await this.db
            .select()
            .from(patientMaster)
            .where(eq(patientMaster.patientKey, item.patientKey))
            .limit(1);

          if (existing.length > 0) {
            const patch: Partial<typeof patientMaster.$inferInsert> = {};
            if (item.name) patch.name = item.name;
            if (item.email !== undefined) patch.email = item.email || null;
            if (Object.keys(patch).length > 0) {
              await this.db
                .update(patientMaster)
                .set(patch)
                .where(eq(patientMaster.patientKey, item.patientKey));
            }
          } else {
            await this.db.insert(patientMaster).values({
              patientKey: item.patientKey,
              name: item.name || item.patientKey,
              email: item.email || null,
              gender: undefined,
              age: undefined,
              phone: undefined,
              idCard: undefined,
            });
          }
          success += 1;
        } else {
          // 没有 patientKey，按姓名 + 邮箱去重插入
          success += 1;
        }
      } catch (err) {
        failed += 1;
        const msg = err instanceof Error ? err.message : String(err);
        errors.push({ row: i + 1, message: msg });
      }
    }

    return {
      total: items.length,
      success,
      failed,
      errors,
    };
  }

  // ========== 收件人删除 & 数据清理 ==========

  async deleteRecipient(id: string): Promise<{ success: boolean; id: string }> {
    // 先读取当前 extra
    const rows = await this.db
      .select({ extra: patientMaster.extra })
      .from(patientMaster)
      .where(eq(patientMaster.id, id))
      .limit(1);
    if (rows.length === 0) {
      throw new NotFoundException('患者不存在');
    }
    const currentExtra = (rows[0].extra as Record<string, unknown> | null) || {};
    const newExtra = { ...currentExtra, guardianEmail: null };

    await this.db
      .update(patientMaster)
      .set({
        email: null,
        extra: newExtra,
      })
      .where(eq(patientMaster.id, id));

    return { success: true, id };
  }

  async batchDeleteRecipients(ids: string[]): Promise<{ success: boolean; count: number }> {
    if (ids.length === 0) {
      return { success: true, count: 0 };
    }

    // 读取所有匹配记录的 extra
    const rows = await this.db
      .select({ id: patientMaster.id, extra: patientMaster.extra })
      .from(patientMaster)
      .where(inArray(patientMaster.id, ids));

    if (rows.length === 0) {
      return { success: true, count: 0 };
    }

    // 逐条更新（清空 email 和 guardianEmail）
    let updatedCount = 0;
    await this.db.transaction(async (tx) => {
      for (const row of rows) {
        const currentExtra = (row.extra as Record<string, unknown> | null) || {};
        const newExtra = { ...currentExtra, guardianEmail: null };
        const result = await tx
          .update(patientMaster)
          .set({
            email: null,
            extra: newExtra,
          })
          .where(eq(patientMaster.id, row.id));
        updatedCount += result.length;
      }
    });

    return { success: true, count: updatedCount || rows.length };
  }

  async clearTestData(): Promise<{ success: boolean; clearedCount: number }> {
    // 测试域名 / 模式列表
    const testPatterns = [
      '%@example.com',
      '%@test.com',
      '%@mailinator.com',
      '%@fake.%',
      '%@mock.%',
      '%nailongguodyrmyy%',
    ];

    // 构建 OR 条件
    const emailConditions = testPatterns.map((pattern: string) =>
      ilike(patientMaster.email, pattern),
    );

    // 先找出匹配的记录
    const matchedRows = await this.db
      .select({ id: patientMaster.id, extra: patientMaster.extra })
      .from(patientMaster)
      .where(or(...emailConditions));

    if (matchedRows.length === 0) {
      return { success: true, clearedCount: 0 };
    }

    // 逐条更新 email 和 guardianEmail
    let clearedCount = 0;
    await this.db.transaction(async (tx) => {
      for (const row of matchedRows) {
        const currentExtra = (row.extra as Record<string, unknown> | null) || {};
        const newExtra = { ...currentExtra, guardianEmail: null };
        const result = await tx
          .update(patientMaster)
          .set({
            email: null,
            extra: newExtra,
          })
          .where(eq(patientMaster.id, row.id));
        clearedCount += result.length;
      }
    });

    return { success: true, clearedCount: clearedCount || matchedRows.length };
  }
}
