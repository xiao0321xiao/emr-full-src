import {
  Inject,
  Injectable,
  Logger,
  OnModuleInit,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  DRIZZLE_DATABASE,
  FileService,
  type PostgresJsDatabase,
} from '@lark-apaas/fullstack-nestjs-core';
import { execFile } from 'child_process';
import * as fs from 'fs';
import { tmpdir } from 'os';
import { generateDocumentImage } from './document-renderer';
import { eq, desc, and, ilike, count, or, sql } from 'drizzle-orm';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config({ path: join(process.cwd(), '.env'), override: true });
import {
  emailTemplates,
  emailRules,
  emailSendLogs,
  patientMaster,
  hisInpatients,
} from '@server/database/schema';
import {
  buildEmailTemplateHtml,
  buildLoginUrl,
  buildViewUrl,
  type TemplateField,
} from './template-builder';
import type {
  EmailTemplate,
  EmailSendResult,
  EmailSendLog,
  EmailLogStatus,
  EmailLogListResponse,
  EmailLogListParams,
  PatientEmailItem,
  PatientEmailListResponse,
  PatientEmailListParams,
  UpsertPatientEmailRequest,
  EmailRule,
  EmailRuleListResponse,
  UpdateEmailRuleRequest,
  CreateEmailTemplateRequest,
  UpdateEmailTemplateRequest,
} from '@shared/api.interface';

const ENV_SMTP_HOST = 'SMTP_HOST';
const ENV_SMTP_PORT = 'SMTP_PORT';
const ENV_SMTP_USER = 'SMTP_USER';
const ENV_SMTP_PASS = 'SMTP_PASS';
const ENV_SMTP_FROM = 'SMTP_FROM';
const ENV_SMTP_FROM_NAME = 'SMTP_FROM_NAME';
const ENV_SMTP_SECURE = 'SMTP_SECURE';

interface GenerateDocumentImageParams {
  docType: string;
  recordNo: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  doctorName: string;
  date: string;
  diagnosis?: string;
  visitDate?: string;
  address?: string;
  phone?: string;
  stampEnabled?: boolean;
}

// 默认 SMTP 配置（163 邮箱），环境变量优先，缺省时使用默认值保证开发环境可用
const DEFAULT_SMTP_HOST = 'smtp.163.com';
const DEFAULT_SMTP_USER = 'nailongguodyrmyy@163.com';
const DEFAULT_SMTP_PASS = 'SSutqM8yhC8c7Umz';
const DEFAULT_SMTP_FROM = 'nailongguodyrmyy@163.com';
const DEFAULT_SMTP_FROM_NAME = '奶龙国奶蛙市第一人民医院';

// 默认模板种子数据
const DEFAULT_TEMPLATES: Array<{
  docType: string;
  docName: string;
  subject: string;
  fields: TemplateField[];
}> = [
  {
    docType: 'inpatient_cert',
    docName: '住院证',
    subject: '【住院证】您的住院证已开具',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '就诊科室', value: '{{appointmentDepartment}}' },
      { label: '初步诊断', value: '{{preliminaryDiagnosis}}' },
      { label: '登记号', value: '{{registrationNo}}' },
      { label: '预约日期', value: '{{outpatientDate}}' },
      { label: '开证医生', value: '{{prescribingDoctorName}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'outpatient_emr',
    docName: '门诊病历',
    subject: '【门诊病历】您的门诊病历已完成',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '就诊科室', value: '{{department}}' },
      { label: '就诊日期', value: '{{visitDate}}' },
      { label: '主诉', value: '{{chiefComplaint}}' },
      { label: '接诊医生', value: '{{doctorName}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'discharge_summary',
    docName: '出院小结',
    subject: '【出院小结】您的出院小结已生成',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
      { label: '入院日期', value: '{{admissionDate}}' },
      { label: '出院日期', value: '{{dischargeDate}}' },
      { label: '出院诊断', value: '{{dischargeDiagnosis}}' },
      { label: '住院天数', value: '{{daysHospitalized}}' },
    ],
  },
  {
    docType: 'exam_request',
    docName: '检查申请单',
    subject: '【检查申请】您的检查申请已提交',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '检查项目', value: '{{examItem}}' },
      { label: '检查科室', value: '{{examDepartment}}' },
      { label: '申请医生', value: '{{doctorName}}' },
      { label: '申请时间', value: '{{requestTime}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'lab_request',
    docName: '检验申请单',
    subject: '【检验申请】您的检验申请已提交',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '检验项目', value: '{{labItem}}' },
      { label: '申请科室', value: '{{department}}' },
      { label: '申请医生', value: '{{doctorName}}' },
      { label: '申请时间', value: '{{requestTime}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'scale_report',
    docName: '量表报告',
    subject: '【量表报告】您的测评报告已生成',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '量表名称', value: '{{scaleName}}' },
      { label: '总分', value: '{{totalScore}}' },
      { label: '结果等级', value: '{{resultLevel}}' },
      { label: '测评时间', value: '{{assessmentTime}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'critical_value',
    docName: '危急值提醒',
    subject: '【危急值提醒】您的检验结果需紧急关注',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '检验项目', value: '{{labItem}}' },
      { label: '危急值', value: '{{criticalValue}}' },
      { label: '参考范围', value: '{{referenceRange}}' },
      { label: '报告时间', value: '{{reportTime}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'consultation',
    docName: '会诊单',
    subject: '【会诊单】您的会诊申请已提交',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '会诊类型', value: '{{consultationType}}' },
      { label: '申请科室', value: '{{fromDepartment}}' },
      { label: '会诊科室', value: '{{toDepartment}}' },
      { label: '申请医生', value: '{{requestingDoctor}}' },
      { label: '申请时间', value: '{{requestTime}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'surgery_request',
    docName: '手术申请单',
    subject: '【奶龙国奶蛙市第一人民医院】手术申请单 - {{patientName}}',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '申请科室', value: '{{department}}' },
      { label: '手术名称', value: '{{surgeryName}}' },
      { label: '手术部位', value: '{{surgerySite}}' },
      { label: '申请医生', value: '{{surgeon}}' },
      { label: '申请时间', value: '{{requestTime}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
  {
    docType: 'surgery_record',
    docName: '手术记录',
    subject: '【奶龙国奶蛙市第一人民医院】手术记录 - {{patientName}}',
    fields: [
      { label: '患者姓名', value: '{{patientName}}' },
      { label: '手术名称', value: '{{surgeryName}}' },
      { label: '手术日期', value: '{{surgeryDate}}' },
      { label: '主刀医生', value: '{{surgeon}}' },
      { label: '麻醉方式', value: '{{anesthesiaType}}' },
      { label: '手术科室', value: '{{department}}' },
      { label: '住院号', value: '{{inpatientNo}}' },
    ],
  },
];

// 默认规则种子数据
// 手术申请单 / 手术记录默认开启自动发送；其余默认关闭（手动发送）
const AUTO_ENABLED_DOC_TYPES = new Set(['surgery_request', 'surgery_record']);
const DEFAULT_RULES = DEFAULT_TEMPLATES.map(t => ({
  docType: t.docType,
  docName: t.docName,
  enabled: AUTO_ENABLED_DOC_TYPES.has(t.docType),
  triggerMode: AUTO_ENABLED_DOC_TYPES.has(t.docType) ? 'auto' : 'manual',
  recipientSource: 'patient_email',
  attachPdf: true,
  retryCount: 3,
  retryInterval: 5,
  fallbackGuardian: true,
}));

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;
  private fromAddress = '';
  private fromName = '';
  private configured = false;
  private readonly smtpConfig = { host: '', port: 0, user: '', secure: false };

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
    private readonly fileService: FileService,
  ) {}

  onModuleInit(): void {
    void this.initSmtp();
    void this.seedDefaultTemplatesAndRules();
  }

  /**
   * SMTP 配置：仅使用 465/SSL（163 邮箱仅支持 SSL）
   */
  private readonly SMTP_PORT = 465;
  private readonly SMTP_SECURE = true;

  private async initSmtp(): Promise<void> {
    const host = process.env[ENV_SMTP_HOST] || DEFAULT_SMTP_HOST;
    const user = process.env[ENV_SMTP_USER] || DEFAULT_SMTP_USER;
    const pass = process.env[ENV_SMTP_PASS] || DEFAULT_SMTP_PASS;

    this.fromAddress = process.env[ENV_SMTP_FROM] || DEFAULT_SMTP_FROM;
    this.fromName = process.env[ENV_SMTP_FROM_NAME] || DEFAULT_SMTP_FROM_NAME;

    try {
      const transporter = nodemailer.createTransport({
        host,
        port: this.SMTP_PORT,
        secure: this.SMTP_SECURE,
        auth: { user, pass },
        tls: {
          servername: host,
          rejectUnauthorized: false,
        },
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 15000,
      });

      await transporter.verify();

      this.transporter = transporter;
      this.configured = true;
      this.smtpConfig.host = host;
      this.smtpConfig.port = this.SMTP_PORT;
      this.smtpConfig.user = user;
      this.smtpConfig.secure = this.SMTP_SECURE;
      this.logger.log(
        `SMTP 邮件服务已配置: ${host}:${this.SMTP_PORT} (SSL, from: ${this.fromAddress})`,
      );
    } catch (err) {
      const errMsg = this.formatSmtpError(err);
      this.logger.error(`SMTP 初始化失败: ${errMsg}`);
      this.configured = false;
    }
  }

  /**
   * 格式化 SMTP 错误，提取错误码和完整文案
   */
  private formatSmtpError(err: unknown): string {
    if (!(err instanceof Error)) return String(err);
    const e = err as Error & {
      code?: string | number;
      response?: string;
      responseCode?: number;
      command?: string;
    };
    const parts: string[] = [];
    if (e.code) parts.push(`code=${String(e.code)}`);
    if (e.responseCode) parts.push(`responseCode=${e.responseCode}`);
    if (e.command) parts.push(`command=${e.command}`);
    const msg = e.response?.trim() || e.message;
    parts.push(msg);
    return parts.join(' | ');
  }

  /**
   * 确保 transporter 可用（懒初始化 / 断线重连时可扩展）
   */
  private ensureTransporter(): Transporter | null {
    return this.transporter;
  }

  isConfigured(): boolean {
    return this.configured;
  }

  getSmtpConfigStatus(): {
    configured: boolean;
    host?: string;
    port?: number;
    user?: string;
    secure?: boolean;
  } {
    if (!this.configured) return { configured: false };
    return {
      configured: true,
      host: this.smtpConfig.host,
      port: this.smtpConfig.port,
      user: this.smtpConfig.user,
      secure: this.smtpConfig.secure,
    };
  }

  async verifySmtpConnection(): Promise<{
    success: boolean;
    response?: string;
    error?: string;
  }> {
    const t = this.ensureTransporter();
    if (!t) return { success: false, error: 'SMTP 未配置' };
    try {
      const result = await t.verify();
      return { success: true, response: result ? String(result) : '250 OK' };
    } catch (err) {
      return { success: false, error: this.formatSmtpError(err) };
    }
  }

  /**
   * 发送测试邮件
   * @param to 收件人邮箱地址
   * @returns 发送结果：成功返回 messageId 和 response，失败返回错误详情
   */
  async sendTestEmail(to: string): Promise<{
    success: boolean;
    messageId?: string;
    response?: string;
    error?: string;
  }> {
    if (!this.configured || !this.transporter) {
      return {
        success: false,
        error: 'SMTP 未配置，邮件服务当前为日志模式',
      };
    }

    // 创建发送日志（测试发送也算一次发送）
    const logId = await this.createLog({
      recipientEmail: to,
      documentType: 'smtp_test',
      subject: '奶龙国奶蛙市第一人民医院 SMTP 测试',
      trigger: 'test',
    });

    try {
      const info = await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromAddress}>`,
        to,
        subject: '奶龙国奶蛙市第一人民医院 SMTP 测试',
        text: '这是一封来自奶龙国奶蛙市第一人民医院邮件系统的测试邮件。',
      });
      this.logger.log(`测试邮件已发送: ${to} (messageId: ${info.messageId})`);
      await this.markSuccess(logId, info.messageId);
      return {
        success: true,
        messageId: info.messageId,
        response: info.response,
      };
    } catch (err) {
      const errMsg = this.formatSmtpError(err);
      this.logger.error(`测试邮件发送失败: ${to}`, err);
      await this.markFailed(logId, errMsg);
      return {
        success: false,
        error: errMsg,
      };
    }
  }

  /**
   * 初始化种子数据：空表时插入 7 条默认模板 + 对应规则
   */
  private async seedDefaultTemplatesAndRules(): Promise<void> {
    try {
      const templateValues = DEFAULT_TEMPLATES.map(t => {
        const mid = Math.ceil(t.fields.length / 2);
        const leftFields = t.fields.slice(0, mid);
        const rightFields = t.fields.slice(mid);
        const bodyHtml = buildEmailTemplateHtml({
          title: t.subject.replace(/^【.*?】/, '').trim(),
          patientName: '{{patientName}}',
          docName: t.docName,
          leftFields,
          rightFields,
          department: '{{department}}',
          visitDate: '{{visitDate}}',
          viewUrl: '{{viewUrl}}',
          loginUrl: '{{loginUrl}}',
          sendTime: '{{sendTime}}',
          documentImageUrl: '{{documentImageUrl}}',
          documentDownloadUrl: '{{documentDownloadUrl}}',
        });
        return {
          docType: t.docType,
          docName: t.docName,
          subject: t.subject,
          bodyHtml,
          isDefault: true,
        };
      });

      const [existingCountResult] = await this.db
        .select({ count: count() })
        .from(emailTemplates);
      const totalCount = Number(existingCountResult.count);

      if (totalCount === 0) {
        await this.db.insert(emailTemplates).values(templateValues);
        this.logger.log(`已初始化 ${templateValues.length} 条默认邮件模板`);
      } else {
        for (const tpl of templateValues) {
          await this.db
            .insert(emailTemplates)
            .values(tpl)
            .onConflictDoUpdate({
              target: [emailTemplates.docType],
              set: { bodyHtml: tpl.bodyHtml, subject: tpl.subject, docName: tpl.docName },
            });
        }
        this.logger.log(`已幂等补齐/更新默认邮件模板，共 ${templateValues.length} 条`);
      }

      const [ruleCountResult] = await this.db
        .select({ count: count() })
        .from(emailRules);
      const ruleCount = Number(ruleCountResult.count);
      if (ruleCount === 0) {
        await this.db.insert(emailRules).values(DEFAULT_RULES);
        this.logger.log(`已初始化 ${DEFAULT_RULES.length} 条默认邮件规则`);
      } else {
        for (const rule of DEFAULT_RULES) {
          await this.db
            .insert(emailRules)
            .values(rule)
            .onConflictDoNothing({ target: emailRules.docType });
        }
        this.logger.log(`已幂等补齐邮件规则，共 ${DEFAULT_RULES.length} 条`);
      }
    } catch (err) {
      this.logger.error('初始化邮件种子数据失败', err);
    }
  }

  // ======== 通用模板邮件发送 ========

  async sendTemplateEmail(params: {
    to: string;
    subject: string;
    templateHtml: string;
    attachments?: Array<{
      filename: string;
      path?: string;
      content?: Buffer;
      contentType?: string;
    }>;
  }): Promise<EmailSendResult> {
    const { to, subject, templateHtml, attachments } = params;

    if (!this.configured || !this.transporter) {
      this.logger.warn(`[SMTP未配置] 尝试重新初始化后发送: ${to} / ${subject}`);
      await this.initSmtp();
      if (!this.configured || !this.transporter) {
        return { success: false, error: 'SMTP 未配置，请先配置邮件服务器' };
      }
    }

    try {
      const info = await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromAddress}>`,
        to,
        subject,
        html: templateHtml,
        textEncoding: 'base64',
        attachments: attachments?.length ? attachments : undefined,
      });
      this.logger.log(`模板邮件已发送: ${to} (${subject})`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`发送模板邮件失败: ${to}`, err);
      return { success: false, error: message };
    }
  }

  // ======== 发送日志 ========

  async createLog(data: {
    recipientEmail: string;
    patientName?: string;
    patientKey?: string;
    patientId?: string;
    documentType: string;
    recordId?: string;
    recordNo?: string;
    subject: string;
    trigger?: string;
    ruleId?: string;
    templateId?: string;
  }): Promise<string> {
    const [result] = await this.db
      .insert(emailSendLogs)
      .values({
        recipientEmail: data.recipientEmail,
        patientName: data.patientName,
        patientKey: data.patientKey,
        patientId: data.patientId,
        documentType: data.documentType,
        recordId: data.recordId,
        recordNo: data.recordNo,
        subject: data.subject,
        status: 'pending',
        trigger: data.trigger || 'manual',
        ruleId: data.ruleId,
        templateId: data.templateId,
      })
      .returning({ id: emailSendLogs.id });
    return result.id;
  }

  async markSuccess(id: string, messageId: string): Promise<void> {
    await this.db
      .update(emailSendLogs)
      .set({
        status: 'sent' as EmailLogStatus,
        messageId,
      })
      .where(eq(emailSendLogs.id, id));
  }

  async markFailed(id: string, errorMessage: string): Promise<void> {
    await this.db
      .update(emailSendLogs)
      .set({
        status: 'failed' as EmailLogStatus,
        errorMessage,
      })
      .where(eq(emailSendLogs.id, id));
  }

  async markSkipped(id: string, reason: string): Promise<void> {
    await this.db
      .update(emailSendLogs)
      .set({
        status: 'skipped' as EmailLogStatus,
        errorMessage: reason,
      })
      .where(eq(emailSendLogs.id, id));
  }

  // ======== 模板管理 ========

  async listTemplates(): Promise<EmailTemplate[]> {
    const rows = await this.db
      .select()
      .from(emailTemplates)
      .orderBy(desc(emailTemplates.createdAt));
    return rows.map(r => this.mapTemplate(r));
  }

  async getTemplate(id: string): Promise<EmailTemplate | null> {
    const [row] = await this.db
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.id, id))
      .limit(1);
    return row ? this.mapTemplate(row) : null;
  }

  async getTemplateByDocType(docType: string): Promise<EmailTemplate | null> {
    const [row] = await this.db
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.docType, docType))
      .limit(1);
    return row ? this.mapTemplate(row) : null;
  }

  async createTemplate(dto: CreateEmailTemplateRequest): Promise<EmailTemplate> {
    const [result] = await this.db
      .insert(emailTemplates)
      .values({
        docType: dto.docType,
        docName: dto.docName,
        subject: dto.subject,
        bodyHtml: dto.bodyHtml,
        isDefault: dto.isDefault ?? false,
      })
      .returning({ id: emailTemplates.id });
    const tpl = await this.getTemplate(result.id);
    if (!tpl) throw new Error('创建模板失败');
    return tpl;
  }

  async updateTemplate(
    id: string,
    dto: UpdateEmailTemplateRequest,
  ): Promise<EmailTemplate> {
    const patch: Partial<typeof emailTemplates.$inferInsert> = {};
    if (dto.subject !== undefined) patch.subject = dto.subject;
    if (dto.bodyHtml !== undefined) patch.bodyHtml = dto.bodyHtml;
    if (dto.docName !== undefined) patch.docName = dto.docName;
    if (dto.isDefault !== undefined) patch.isDefault = dto.isDefault;

    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('未提供可更新字段');
    }

    const updated = await this.db
      .update(emailTemplates)
      .set(patch)
      .where(eq(emailTemplates.id, id))
      .returning({ id: emailTemplates.id });

    if (updated.length === 0) {
      throw new NotFoundException('模板不存在');
    }

    const tpl = await this.getTemplate(id);
    if (!tpl) throw new Error('模板不存在');
    return tpl;
  }

  async toggleTemplate(id: string): Promise<EmailTemplate> {
    const tpl = await this.getTemplate(id);
    if (!tpl) throw new NotFoundException('模板不存在');

    await this.db
      .update(emailTemplates)
      .set({ isDefault: !tpl.isDefault })
      .where(eq(emailTemplates.id, id));

    const updated = await this.getTemplate(id);
    if (!updated) throw new Error('模板不存在');
    return updated;
  }

  /**
   * 测试发送模板邮件
   * 将模板中的 {{key}} 替换为 data 里的值
   */
  async testSendTemplate(
    id: string,
    recipient: string,
    data: Record<string, string>,
  ): Promise<EmailSendResult> {
    const tpl = await this.getTemplate(id);
    if (!tpl) {
      return { success: false, error: '模板不存在' };
    }

    const subject = this.renderTemplate(tpl.subject, data);
    const html = this.renderTemplate(tpl.bodyHtml, data);

    // 文书图片附件
    const attachments: Array<{
      filename: string;
      path?: string;
      content?: Buffer;
      contentType?: string;
    }> = [];
    if (data.documentImageUrl) {
      attachments.push({
        filename: `${tpl.docName || '文书'}.png`,
        path: data.documentImageUrl,
        contentType: 'image/png',
      });
    }

    // 创建发送日志（测试发送也算一次发送）
    const logId = await this.createLog({
      recipientEmail: recipient,
      documentType: tpl.docType,
      subject,
      trigger: 'test',
      templateId: id,
    });

    const result = await this.sendTemplateEmail({
      to: recipient,
      subject,
      templateHtml: html,
      attachments: attachments.length ? attachments : undefined,
    });

    if (result.success && result.messageId) {
      await this.markSuccess(logId, result.messageId);
    } else {
      await this.markFailed(logId, result.error || '发送失败');
    }

    return result;
  }

  private renderTemplate(template: string, data: Record<string, string>): string {
    let result = template;
    // 递归从内向外处理条件块，避免嵌套 {{#if}} 时非贪婪匹配提前命中第一个 {{/if}}
    let prev = '';
    while (prev !== result) {
      prev = result;
      result = result.replace(
        /\{\{#if\s+(\w+)\}\}((?:(?!\{\{#if)[\s\S])*?)\{\{\/if\}\}/g,
        (_match, key: string, content: string) => {
          return data[key] ? content : '';
        },
      );
    }
    // 替换简单变量
    result = result.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
      return data[key] ?? '';
    });
    // 残渣检测与清理：防止未匹配的模板语法泄漏到邮件正文
    if (/\{\{|\}\}/.test(result)) {
      this.logger.warn(
        `模板渲染后仍有未替换变量，已清理: ${result.slice(0, 200)}`,
      );
      result = result.replace(/\{\{[^}]*\}\}/g, '');
    }
    return result;
  }

  // ======== 发送记录列表 ========

  async listLogs(params: EmailLogListParams): Promise<EmailLogListResponse> {
    const { page, pageSize, documentType, status, recipientEmail } = params;
    const offset = (page - 1) * pageSize;

    const conditions = [];
    if (documentType) conditions.push(eq(emailSendLogs.documentType, documentType));
    if (status) conditions.push(eq(emailSendLogs.status, status));
    if (recipientEmail) conditions.push(ilike(emailSendLogs.recipientEmail, `%${recipientEmail}%`));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(emailSendLogs)
        .where(where)
        .orderBy(desc(emailSendLogs.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(emailSendLogs)
        .where(where),
    ]);

    return {
      items: rows.map(r => this.mapLog(r)),
      total: Number(countResult[0].count),
      page,
      pageSize,
    };
  }

  async getLog(id: string): Promise<EmailSendLog | null> {
    const [row] = await this.db
      .select()
      .from(emailSendLogs)
      .where(eq(emailSendLogs.id, id))
      .limit(1);
    return row ? this.mapLog(row) : null;
  }

  /**
   * 重发邮件
   */
  async resendLog(id: string): Promise<EmailSendResult> {
    const log = await this.getLog(id);
    if (!log) {
      return { success: false, error: '发送记录不存在' };
    }

    const tpl = log.templateId
      ? await this.getTemplate(log.templateId)
      : await this.getTemplateByDocType(log.documentType);

    if (!tpl) {
      return { success: false, error: '未找到对应邮件模板' };
    }

    const result = await this.sendTemplateEmail({
      to: log.recipientEmail,
      subject: log.subject,
      templateHtml: tpl.bodyHtml,
    });

    if (result.success && result.messageId) {
      await this.markSuccess(id, result.messageId);
    } else {
      await this.markFailed(id, result.error || '发送失败');
    }

    return result;
  }

  // ======== 患者联系邮箱 ========

  async listPatientEmails(
    params: PatientEmailListParams,
  ): Promise<PatientEmailListResponse> {
    const { page, pageSize, patientName } = params;
    const offset = (page - 1) * pageSize;

    const conditions = [];
    if (patientName) {
      conditions.push(ilike(patientMaster.name, `%${patientName}%`));
    }
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countResult] = await Promise.all([
      this.db
        .select({
          patientKey: patientMaster.patientKey,
          name: patientMaster.name,
          gender: patientMaster.gender,
          age: patientMaster.age,
          phone: patientMaster.phone,
          email: patientMaster.email,
        })
        .from(patientMaster)
        .where(where)
        .orderBy(desc(patientMaster.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(patientMaster)
        .where(where),
    ]);

    return {
      items: rows as PatientEmailItem[],
      total: Number(countResult[0].count),
      page,
      pageSize,
    };
  }

  /**
   * 新增/更新患者邮箱
   */
  async upsertPatientEmail(dto: UpsertPatientEmailRequest): Promise<PatientEmailItem> {
    // 先查是否存在
    const [existing] = await this.db
      .select()
      .from(patientMaster)
      .where(eq(patientMaster.patientKey, dto.patientKey))
      .limit(1);

    if (existing) {
      await this.db
        .update(patientMaster)
        .set({ email: dto.email })
        .where(eq(patientMaster.patientKey, dto.patientKey));
      const [updated] = await this.db
        .select({
          patientKey: patientMaster.patientKey,
          name: patientMaster.name,
          gender: patientMaster.gender,
          age: patientMaster.age,
          phone: patientMaster.phone,
          email: patientMaster.email,
        })
        .from(patientMaster)
        .where(eq(patientMaster.patientKey, dto.patientKey))
        .limit(1);
      return updated as PatientEmailItem;
    }

    // 不存在则插入
    await this.db.insert(patientMaster).values({
      patientKey: dto.patientKey,
      name: dto.name || dto.patientKey,
      gender: dto.gender,
      age: dto.age,
      phone: dto.phone,
      email: dto.email,
    });

    const [inserted] = await this.db
      .select({
        patientKey: patientMaster.patientKey,
        name: patientMaster.name,
        gender: patientMaster.gender,
        age: patientMaster.age,
        phone: patientMaster.phone,
        email: patientMaster.email,
      })
      .from(patientMaster)
      .where(eq(patientMaster.patientKey, dto.patientKey))
      .limit(1);
    return inserted as PatientEmailItem;
  }

  async clearPatientEmail(patientKey: string): Promise<void> {
    await this.db
      .update(patientMaster)
      .set({ email: '' })
      .where(eq(patientMaster.patientKey, patientKey));
  }

  /**
   * 根据 patientKey 获取患者邮箱
   */
  async getPatientEmailByKey(patientKey: string): Promise<string | null> {
    const [row] = await this.db
      .select({ email: patientMaster.email })
      .from(patientMaster)
      .where(eq(patientMaster.patientKey, patientKey))
      .limit(1);
    return row?.email || null;
  }

  async getPatientEmailByNo(no: string): Promise<string | null> {
    const [row] = await this.db
      .select({ email: patientMaster.email })
      .from(patientMaster)
      .where(or(
        eq(patientMaster.patientKey, no),
        sql`${patientMaster.outpatientNos} @> ARRAY[${no}]::text[]`,
        sql`${patientMaster.inpatientNos} @> ARRAY[${no}]::text[]`,
      ))
      .limit(1);
    if (row?.email) return row.email;

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!UUID_REGEX.test(no)) return null;

    const [inpatientRow] = await this.db
      .select({ inpatientNo: hisInpatients.inpatientNo })
      .from(hisInpatients)
      .where(eq(hisInpatients.id, no))
      .limit(1);
    if (!inpatientRow?.inpatientNo) return null;

    const [masterRow] = await this.db
      .select({ email: patientMaster.email })
      .from(patientMaster)
      .where(sql`${patientMaster.inpatientNos} @> ARRAY[${inpatientRow.inpatientNo}]::text[]`)
      .limit(1);
    return masterRow?.email || null;
  }

  // ======== 自动发送规则 ========

  async listRules(): Promise<EmailRuleListResponse> {
    const rows = await this.db
      .select()
      .from(emailRules)
      .orderBy(desc(emailRules.createdAt));
    return { items: rows.map(r => this.mapRule(r)) };
  }

  async getRuleByDocType(docType: string): Promise<EmailRule | null> {
    const [row] = await this.db
      .select()
      .from(emailRules)
      .where(eq(emailRules.docType, docType))
      .limit(1);
    return row ? this.mapRule(row) : null;
  }

  async updateRule(
    id: string,
    dto: UpdateEmailRuleRequest,
  ): Promise<EmailRule> {
    const patch: Partial<typeof emailRules.$inferInsert> = {};
    if (dto.enabled !== undefined) patch.enabled = dto.enabled;
    if (dto.recipientSource !== undefined) patch.recipientSource = dto.recipientSource;
    if (dto.triggerMode !== undefined) patch.triggerMode = dto.triggerMode;
    if (dto.attachPdf !== undefined) patch.attachPdf = dto.attachPdf;
    if (dto.retryCount !== undefined) patch.retryCount = dto.retryCount;
    if (dto.retryInterval !== undefined) patch.retryInterval = dto.retryInterval;
    if (dto.fallbackGuardian !== undefined) patch.fallbackGuardian = dto.fallbackGuardian;

    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('未提供可更新字段');
    }

    const updated = await this.db
      .update(emailRules)
      .set(patch)
      .where(eq(emailRules.id, id))
      .returning({ id: emailRules.id });

    if (updated.length === 0) {
      throw new NotFoundException('规则不存在');
    }

    const [row] = await this.db
      .select()
      .from(emailRules)
      .where(eq(emailRules.id, id))
      .limit(1);
    return this.mapRule(row);
  }

  // ======== 文书图片生成 ========

  /** 支持生成图片的文书类型 */
  private readonly IMAGE_SUPPORTED_DOC_TYPES = [
    'inpatient_cert',
    'outpatient_emr',
    'discharge_summary',
    'exam_request',
    'lab_request',
    'consultation',
    'surgery_request',
    'surgery_record',
  ] as const;

  private readonly DOC_NAME_MAP: Record<string, string> = {
    inpatient_cert: '住院证',
    outpatient_emr: '门诊病历',
    discharge_summary: '出院小结',
    exam_request: '检查申请单',
    lab_request: '检验申请单',
    consultation: '会诊单',
    surgery_request: '手术申请单',
    surgery_record: '手术记录',
    scale_report: '量表报告',
    critical_value: '危急值提醒',
  };

  /**
   * 生成文书 PNG 图片
   * 使用 SVG 字符串 + resvg-js 渲染
   * 失败时返回 null，不影响主流程
   */
  async generateDocumentImage(
    params: GenerateDocumentImageParams,
  ): Promise<Buffer | null> {
    return generateDocumentImage(params);
  }

  // ======== 自动发信入口（供业务模块调用） ========

  /**
   * 文书创建后异步触发自动发信（fire-and-forget）
   * 不抛出异常，所有错误内部捕获并写日志
   */
  triggerAutoSend(params: {
    docType: string;
    recordId: string;
    recordNo?: string;
    patientKey?: string;
    patientName?: string;
    patientId?: string;
    docName?: string;
    fields: Record<string, string>;
    viewUrl?: string;
  }): void {
    // fire-and-forget，不 await
    void this.autoSendEmail(params).catch(err => {
      this.logger.error('自动发信异常', err);
    });
  }

  private async autoSendEmail(params: {
    docType: string;
    recordId: string;
    recordNo?: string;
    patientKey?: string;
    patientName?: string;
    patientId?: string;
    docName?: string;
    fields: Record<string, string>;
    viewUrl?: string;
  }): Promise<void> {
    const {
      docType,
      recordId,
      recordNo,
      patientKey,
      patientName,
      patientId,
      fields,
      viewUrl,
    } = params;

    try {
      // 1. 查规则
      const rule = await this.getRuleByDocType(docType);
      if (!rule || !rule.enabled) {
        return; // 规则不存在或未启用，跳过
      }

      // 2. 查模板
      const tpl = await this.getTemplateByDocType(docType);
      if (!tpl) {
        this.logger.warn(`自动发信跳过：未找到 ${docType} 对应的邮件模板`);
        return;
      }

      // 3. 查患者邮箱
      let recipientEmail = '';
      if (patientKey) {
        recipientEmail = (await this.getPatientEmailByKey(patientKey)) || '';
      } else if (patientId) {
        recipientEmail = (await this.getPatientEmailByNo(patientId)) || '';
      }

      // 4. 先建日志（pending）
      const logSubject = this.renderTemplate(tpl.subject, {
        patientName: patientName || '患者',
        docName: rule.docName,
        ...fields,
      });
      const logId = await this.createLog({
        recipientEmail: recipientEmail || 'unknown@unknown.com',
        patientName,
        patientKey,
        patientId,
        documentType: docType,
        recordId,
        recordNo,
        subject: logSubject,
        trigger: 'auto',
        ruleId: rule.id,
        templateId: tpl.id,
      });

      // 5. 无邮箱 → 跳过日志
      if (!recipientEmail) {
        await this.markSkipped(logId, '患者无邮箱');
        this.logger.warn(`自动发信跳过（无收件邮箱）: ${docType} / ${patientKey}`);
        return;
      }

      // 6. 文书图片生成 + 上传
      let pngBuffer: Buffer | null = null;
      if (this.IMAGE_SUPPORTED_DOC_TYPES.includes(docType as typeof this.IMAGE_SUPPORTED_DOC_TYPES[number])) {
        try {
          pngBuffer = await this.generateDocumentImage({
            docType,
            recordNo: recordNo || '',
            patientName: patientName || fields.patientName || '患者',
            patientGender: fields.gender || fields.patientGender || '—',
            patientAge: fields.age || fields.patientAge || '—',
            department:
              fields.department ||
              fields.appointmentDepartment ||
              fields.examDepartment ||
              '—',
            doctorName:
              fields.doctorName ||
              fields.prescribingDoctorName ||
              fields.requestingDoctor ||
              '—',
            date:
              fields.visitDate ||
              fields.requestTime ||
              fields.outpatientDate ||
              fields.dischargeDate ||
              '',
            diagnosis:
              fields.preliminaryDiagnosis ||
              fields.dischargeDiagnosis ||
              fields.diagnosis ||
              '',
            visitDate:
              fields.visitDate || fields.outpatientDate || '',
            address: fields.address || '',
            phone: fields.phone || '',
            stampEnabled: false,
          });
        } catch (err) {
          this.logger.warn(
            `自动发信图片生成跳过: ${docType} / ${recordNo}`,
            err instanceof Error ? err.message : String(err),
          );
          pngBuffer = null;
        }

        // 上传到云存储
        if (pngBuffer) {
          try {
            const docName = this.DOC_NAME_MAP[docType] || '文书';
            const fileName = `${docName}-${recordNo || 'record'}.png`;
            const uploadResult = await this.fileService.upload(pngBuffer, {
              fileName,
              contentType: 'image/png',
            });
            const downloadUrl =
              (uploadResult as { downloadURL?: string; downloadUrl?: string })
                .downloadURL ||
              (uploadResult as { downloadURL?: string; downloadUrl?: string })
                .downloadUrl ||
              '';
            if (downloadUrl) {
              fields.documentImageUrl = downloadUrl;
              fields.documentDownloadUrl = downloadUrl;
            }
          } catch (err) {
            this.logger.warn(
              `文书图片上传失败: ${docType} / ${recordNo}`,
              err instanceof Error ? err.message : String(err),
            );
          }
        }
      }

      // 7. 渲染模板
      const sendTime = this.formatDateTime(new Date());
      const loginUrl = buildLoginUrl();
      const finalViewUrl = viewUrl || (recordId ? buildViewUrl(recordId) : '');
      const resolvedPatientName = patientName || fields.patientName || '患者';
      const resolvedDepartment =
        fields.department || fields.appointmentDepartment || fields.examDepartment || '';
      const resolvedVisitDate =
        fields.visitDate || fields.requestTime || fields.outpatientDate || '';

      let html = '';
      let subject = '';

      // 住院证：有 PNG 时用整页图片替换信息表；失败时降级为原表格模板
      const isInpatientCert = docType === 'inpatient_cert';
      if (isInpatientCert && pngBuffer) {
        const dataUri = `data:image/png;base64,${pngBuffer.toString('base64')}`;
        subject = this.renderTemplate(tpl.subject, {
          patientName: resolvedPatientName,
          ...fields,
        });
        // 注：leftFields / rightFields 在 documentImageDataUri 存在时不会被渲染，
        // 仅作为必填参数占位传入
        html = buildEmailTemplateHtml({
          title: tpl.subject.replace(/^【.*?】/, '').trim(),
          patientName: resolvedPatientName,
          docName: tpl.docName,
          leftFields: [],
          rightFields: [],
          department: resolvedDepartment,
          visitDate: resolvedVisitDate,
          viewUrl: finalViewUrl,
          loginUrl,
          sendTime,
          documentImageUrl: fields.documentImageUrl || '',
          documentDownloadUrl: fields.documentDownloadUrl || '',
          documentImageDataUri: dataUri,
        });
      } else {
        const renderData: Record<string, string> = {
          patientName: resolvedPatientName,
          docName: rule.docName,
          viewUrl: finalViewUrl,
          loginUrl,
          department: resolvedDepartment,
          visitDate: resolvedVisitDate,
          documentImageUrl: fields.documentImageUrl || '',
          documentDownloadUrl: fields.documentDownloadUrl || '',
          sendTime,
          ...fields,
          inpatientNo: fields.inpatientNo || '—',
        };

        subject = this.renderTemplate(tpl.subject, renderData);
        html = this.renderTemplate(tpl.bodyHtml, renderData);
      }

      // 文书图片附件（优先使用 Buffer，无 Buffer 时回退到 URL）
      const attachments: Array<{
        filename: string;
        path?: string;
        content?: Buffer;
        contentType?: string;
      }> = [];
      if (pngBuffer && fields.documentImageUrl) {
        const docName = this.DOC_NAME_MAP[docType] || tpl.docName || '文书';
        let filename: string;
        if (isInpatientCert) {
          const dateStr = (resolvedVisitDate || '').replace(/\//g, '-');
          filename = `住院证_${resolvedPatientName}_${dateStr || '日期'}.png`;
        } else {
          filename = `${docName}-${recordNo || 'record'}.png`;
        }
        attachments.push({
          filename,
          content: pngBuffer,
          contentType: 'image/png',
        });
      } else if (fields.documentImageUrl && !pngBuffer) {
        attachments.push({
          filename: `${tpl.docName || '文书'}.png`,
          path: fields.documentImageUrl,
          contentType: 'image/png',
        });
      }

      // 8. 发送
      const result = await this.sendTemplateEmail({
        to: recipientEmail,
        subject,
        templateHtml: html,
        attachments: attachments.length ? attachments : undefined,
      });

      // 9. 更新日志
      if (result.success && result.messageId) {
        await this.markSuccess(logId, result.messageId);
      } else {
        await this.markFailed(logId, result.error || '发送失败');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`自动发信异常: ${docType}`, err);
      // 尝试记录失败日志
      try {
        await this.createLog({
          recipientEmail: 'unknown@unknown.com',
          patientName,
          patientKey,
          patientId,
          documentType: docType,
          recordId,
          recordNo,
          subject: `${docType} 自动邮件`,
          trigger: 'auto',
        }).then(async logId => {
          await this.markFailed(logId, message);
        });
      } catch {
        // ignore
      }
    }
  }

  private formatDateTime(date: Date): string {
    const pad = (n: number): string => String(n).padStart(2, '0');
    return `${date.getFullYear()}年${pad(date.getMonth() + 1)}月${pad(date.getDate())}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  // ======== Mapper ========

  private mapTemplate(row: typeof emailTemplates.$inferSelect): EmailTemplate {
    return {
      id: row.id,
      docType: row.docType,
      docName: row.docName,
      subject: row.subject,
      bodyHtml: row.bodyHtml,
      isDefault: row.isDefault,
      createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : '',
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : '',
    };
  }

  private mapLog(row: typeof emailSendLogs.$inferSelect): EmailSendLog {
    return {
      id: row.id,
      recipientEmail: row.recipientEmail,
      patientId: row.patientId ?? undefined,
      patientName: row.patientName ?? undefined,
      documentType: row.documentType,
      recordId: row.recordId ?? undefined,
      recordNo: row.recordNo ?? undefined,
      subject: row.subject,
      status: row.status as EmailLogStatus,
      errorMessage: row.errorMessage ?? undefined,
      messageId: row.messageId ?? undefined,
      patientKey: row.patientKey ?? undefined,
      trigger: row.trigger,
      retryCount: row.retryCount,
      ruleId: row.ruleId ?? undefined,
      templateId: row.templateId ?? undefined,
      createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : '',
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : '',
    };
  }

  private mapRule(row: typeof emailRules.$inferSelect): EmailRule {
    return {
      id: row.id,
      docType: row.docType,
      docName: row.docName,
      enabled: row.enabled,
      triggerMode: row.triggerMode,
      recipientSource: row.recipientSource,
      attachPdf: row.attachPdf,
      retryCount: row.retryCount,
      retryInterval: row.retryInterval,
      fallbackGuardian: row.fallbackGuardian,
      createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : '',
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : '',
    };
  }

  // ======== 保留原有方法 ========

  async sendVerificationCode(to: string, code: string): Promise<boolean> {
    if (!this.configured || !this.transporter) {
      this.logger.warn(
        `[SMTP未配置] 跳过发送验证码: ${to}`,
      );
      return false;
    }

    const subject = '奶龙国奶蛙市第一人民医院 · 一次性代码（验证码）';
    const html = `
      <div style="font-family: Arial, 'Microsoft YaHei', sans-serif; max-width: 560px; margin: 0 auto; color: #222; font-size: 14px; line-height: 1.9;">
        <p>你好!</p>
        <p>我们已收到你要求获得奶龙国奶蛙市第一人民医院帐户所用的一次性代码(验证码)的申请。</p>
        <p>你的一次性代码(验证码)为: </p>
        <div style="font-size: 26px; font-weight: bold; letter-spacing: 6px; color: #1a1a1a; padding: 4px 0 10px;">
          ${code}
        </div>
        <p>仅在官方网站或应用上输入此代码(验证码)。不要与任何人共享。我们绝不会在官方平台之外索要它。</p>
        <p>谢谢，<br />奶龙国奶蛙市第一人民医院帐户团队</p>
      </div>
    `;

    try {
      await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromAddress}>`,
        to,
        subject,
        html,
      });
      this.logger.log(`重置密码邮件已发送: ${to}`);
      return true;
    } catch (err) {
      this.logger.error(`发送邮件失败: ${to}`, err);
      return false;
    }
  }

  /** 发送任意 HTML 页面邮件（量表检查单等富页面） */
  async sendRawHtmlEmail(params: {
    to: string;
    subject: string;
    html: string;
    /** 自定义邮件头：用于同一会话的多封邮件在收件箱里聚合成一个对话（Message-ID / In-Reply-To / References） */
    headers?: Record<string, string>;
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.transporter) {
      await this.initSmtp();
    }
    if (!this.transporter) {
      return { success: false, error: 'SMTP 邮件服务未配置或连接失败' };
    }
    try {
      const info = await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromAddress}>`,
        to: params.to,
        subject: params.subject,
        html: params.html,
        ...(params.headers && Object.keys(params.headers).length ? { headers: params.headers } : {}),
      });
      this.logger.log(`HTML 页面邮件已发送: ${params.to}`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      this.logger.error(`发送 HTML 页面邮件失败: ${params.to}`, err);
      return {
        success: false,
        error: err instanceof Error ? this.formatSmtpError(err) : String(err),
      };
    }
  }

  async sendDocToRecipient(params: {
    docType: string;
    recordId: string;
    recordNo?: string;
    recipientEmail: string;
    patientName?: string;
    trigger?: 'manual' | 'auto' | 'test';
    fields: Record<string, string>;
    /** 前端截图传来的 base64 data URL（data:image/png;base64,...） */
    imageBase64?: string;
  }): Promise<EmailSendResult> {
    const {
      docType,
      recordId,
      recordNo,
      recipientEmail,
      patientName,
      trigger = 'manual',
      fields,
      imageBase64,
    } = params;

    const tpl = await this.getTemplateByDocType(docType);
    if (!tpl) {
      return { success: false, error: `未找到 ${docType} 对应的邮件模板` };
    }

    let pngBuffer: Buffer | null = null;
    let documentImageUrl = '';
    let documentDownloadUrl = '';

    // 优先使用前端传来的 base64 图片（住院证手动发送场景）
    if (imageBase64) {
      try {
        const base64Data = imageBase64.replace(/^data:image\/png;base64,/, '');
        pngBuffer = Buffer.from(base64Data, 'base64');
      } catch (err) {
        this.logger.warn(
          `前端 base64 图片解码失败: ${docType} / ${recordNo}`,
          err instanceof Error ? err.message : String(err),
        );
        pngBuffer = null;
      }

      if (pngBuffer) {
        try {
          const docName = this.DOC_NAME_MAP[docType] || '文书';
          const fileName = `${docName}-${recordNo || 'record'}.png`;
          const uploadResult = await this.fileService.upload(pngBuffer, {
            fileName,
            contentType: 'image/png',
          });
          const downloadUrl =
            (uploadResult as { downloadURL?: string; downloadUrl?: string })
              .downloadURL ||
            (uploadResult as { downloadURL?: string; downloadUrl?: string })
              .downloadUrl ||
            '';
          if (downloadUrl) {
            documentImageUrl = downloadUrl;
            documentDownloadUrl = downloadUrl;
          }
        } catch (err) {
          this.logger.warn(
            `文书图片上传失败: ${docType} / ${recordNo}`,
            err instanceof Error ? err.message : String(err),
          );
        }
      }
    } else if (
      this.IMAGE_SUPPORTED_DOC_TYPES.includes(
        docType as typeof this.IMAGE_SUPPORTED_DOC_TYPES[number],
      )
    ) {
      // 自动发信等无前端截图的场景，尝试服务端生成图片
      try {
        pngBuffer = await this.generateDocumentImage({
          docType,
          recordNo: recordNo || '',
          patientName: patientName || fields.patientName || '患者',
          patientGender: fields.gender || fields.patientGender || '—',
          patientAge: fields.age || fields.patientAge || '—',
          department:
            fields.department ||
            fields.appointmentDepartment ||
            fields.examDepartment ||
            '—',
          doctorName:
            fields.doctorName ||
            fields.prescribingDoctorName ||
            fields.requestingDoctor ||
            '—',
          date:
            fields.visitDate ||
            fields.requestTime ||
            fields.outpatientDate ||
            fields.dischargeDate ||
            '',
          diagnosis:
            fields.preliminaryDiagnosis ||
            fields.dischargeDiagnosis ||
            fields.diagnosis ||
            '',
          visitDate: fields.visitDate || fields.outpatientDate || '',
          address: fields.address || '',
          phone: fields.phone || '',
          stampEnabled: false,
        });
      } catch (err) {
        this.logger.warn(
          `文书图片生成跳过: ${docType} / ${recordNo}`,
          err instanceof Error ? err.message : String(err),
        );
      }

      if (pngBuffer) {
        try {
          const docName = this.DOC_NAME_MAP[docType] || '文书';
          const fileName = `${docName}-${recordNo || 'record'}.png`;
          const uploadResult = await this.fileService.upload(pngBuffer, {
            fileName,
            contentType: 'image/png',
          });
          const downloadUrl =
            (uploadResult as { downloadURL?: string; downloadUrl?: string })
              .downloadURL ||
            (uploadResult as { downloadURL?: string; downloadUrl?: string })
              .downloadUrl ||
            '';
          if (downloadUrl) {
            documentImageUrl = downloadUrl;
            documentDownloadUrl = downloadUrl;
          }
        } catch (err) {
          this.logger.warn(
            `文书图片上传失败: ${docType} / ${recordNo}`,
            err instanceof Error ? err.message : String(err),
          );
        }
      }
    }

    const sendTime = this.formatDateTime(new Date());
    const loginUrl = buildLoginUrl();
    const viewUrl = recordId ? buildViewUrl(recordId) : '';
    const resolvedPatientName = patientName || fields.patientName || '患者';
    const resolvedDepartment =
      fields.department || fields.appointmentDepartment || fields.examDepartment || '';
    const resolvedVisitDate =
      fields.visitDate || fields.requestTime || fields.outpatientDate || '';

    let html = '';
    let subject = '';

    // 住院证：有 PNG 时用整页图片替换信息表；无图片时直接报错，不降级表格
    const isInpatientCert = docType === 'inpatient_cert';
    if (isInpatientCert) {
      if (!pngBuffer) {
        return { success: false, error: '文书图片生成失败，未发送' };
      }
      const dataUri = `data:image/png;base64,${pngBuffer.toString('base64')}`;
      subject = this.renderTemplate(tpl.subject, {
        patientName: resolvedPatientName,
        ...fields,
      });
      html = buildEmailTemplateHtml({
        title: tpl.subject.replace(/^【.*?】/, '').trim(),
        patientName: resolvedPatientName,
        docName: tpl.docName,
        leftFields: [],
        rightFields: [],
        department: resolvedDepartment,
        visitDate: resolvedVisitDate,
        viewUrl,
        loginUrl,
        sendTime,
        documentImageUrl,
        documentDownloadUrl,
        documentImageDataUri: dataUri,
      });
    } else {
      const renderData: Record<string, string> = {
        patientName: resolvedPatientName,
        docName: tpl.docName || '',
        viewUrl,
        loginUrl,
        department: resolvedDepartment,
        visitDate: resolvedVisitDate,
        documentImageUrl,
        documentDownloadUrl,
        sendTime,
        ...fields,
        inpatientNo: fields.inpatientNo || '—',
      };

      subject = this.renderTemplate(tpl.subject, renderData);
      html = this.renderTemplate(tpl.bodyHtml, renderData);
    }

    const attachments: Array<{
      filename: string;
      path?: string;
      content?: Buffer;
      contentType?: string;
    }> = [];
    if (pngBuffer && documentImageUrl) {
      let filename: string;
      if (isInpatientCert) {
        const dateStr = (resolvedVisitDate || '').replace(/\//g, '-');
        filename = `住院证_${resolvedPatientName}_${dateStr || '日期'}.png`;
      } else {
        const docName = this.DOC_NAME_MAP[docType] || tpl.docName || '文书';
        filename = `${docName}-${recordNo || 'record'}.png`;
      }
      attachments.push({
        filename,
        content: pngBuffer,
        contentType: 'image/png',
      });
    } else if (documentImageUrl && !pngBuffer) {
      attachments.push({
        filename: `${tpl.docName || '文书'}.png`,
        path: documentImageUrl,
        contentType: 'image/png',
      });
    }

    const logId = await this.createLog({
      recipientEmail,
      patientName,
      documentType: docType,
      recordId,
      recordNo,
      subject,
      trigger,
      templateId: tpl.id,
    });

    const result = await this.sendTemplateEmail({
      to: recipientEmail,
      subject,
      templateHtml: html,
      attachments: attachments.length ? attachments : undefined,
    });

    if (result.success && result.messageId) {
      await this.markSuccess(logId, result.messageId);
    } else {
      await this.markFailed(logId, result.error || '发送失败');
    }

    return result;
  }

  /**
   * 手动发送文书邮件（支持自定义主题/正文覆盖模板）
   * 适用于页面「发送邮件」按钮手动触发场景
   */
  async sendManualDocEmail(params: {
    docType: string;
    recordId: string;
    recordNo?: string;
    recipientEmail: string;
    patientName?: string;
    /** 自定义主题，为空时用默认模板 */
    subject?: string;
    /** 自定义正文（纯文本或 HTML），为空时用默认模板渲染 */
    body?: string;
    /** 是否附上文书图片 */
    attachDocument?: boolean;
    /** 前端传来的文书图片 base64（attachDocument=true 时优先使用） */
    imageBase64?: string;
    fields: Record<string, string>;
  }): Promise<EmailSendResult> {
    const {
      docType,
      recordId,
      recordNo,
      recipientEmail,
      patientName,
      subject: customSubject,
      body: customBody,
      attachDocument,
      imageBase64,
      fields,
    } = params;

    const tpl = await this.getTemplateByDocType(docType);

    // 准备附件
    let pngBuffer: Buffer | null = null;
    let documentImageUrl = '';
    let documentDownloadUrl = '';
    const attachments: Array<{
      filename: string;
      path?: string;
      content?: Buffer;
      contentType?: string;
    }> = [];

    if (attachDocument) {
      // 优先使用前端截图
      if (imageBase64) {
        try {
          const base64Data = imageBase64.replace(/^data:image\/png;base64,/, '');
          pngBuffer = Buffer.from(base64Data, 'base64');
        } catch (err) {
          this.logger.warn(
            `手动发信 base64 图片解码失败: ${docType} / ${recordNo}`,
            err instanceof Error ? err.message : String(err),
          );
        }
      } else if (
        this.IMAGE_SUPPORTED_DOC_TYPES.includes(
          docType as typeof this.IMAGE_SUPPORTED_DOC_TYPES[number],
        )
      ) {
        // 服务端生成
        try {
          pngBuffer = await this.generateDocumentImage({
            docType,
            recordNo: recordNo || '',
            patientName: patientName || fields.patientName || '患者',
            patientGender: fields.gender || fields.patientGender || '—',
            patientAge: fields.age || fields.patientAge || '—',
            department:
              fields.department ||
              fields.appointmentDepartment ||
              fields.examDepartment ||
              fields.surgeryDepartment ||
              '—',
            doctorName:
              fields.doctorName ||
              fields.prescribingDoctorName ||
              fields.requestingDoctor ||
              fields.surgeonName ||
              fields.surgeon ||
              '—',
            date:
              fields.visitDate ||
              fields.requestTime ||
              fields.outpatientDate ||
              fields.surgeryDate ||
              fields.scheduledDate ||
              '',
            diagnosis:
              fields.preliminaryDiagnosis ||
              fields.dischargeDiagnosis ||
              fields.diagnosis ||
              '',
            visitDate: fields.visitDate || fields.outpatientDate || '',
            address: fields.address || '',
            phone: fields.phone || '',
            stampEnabled: false,
          });
        } catch (err) {
          this.logger.warn(
            `手动发信图片生成跳过: ${docType} / ${recordNo}`,
            err instanceof Error ? err.message : String(err),
          );
        }
      }

      if (pngBuffer) {
        try {
          const docName = this.DOC_NAME_MAP[docType] || '文书';
          const fileName = `${docName}-${recordNo || 'record'}.png`;
          const uploadResult = await this.fileService.upload(pngBuffer, {
            fileName,
            contentType: 'image/png',
          });
          const downloadUrl =
            (uploadResult as { downloadURL?: string; downloadUrl?: string })
              .downloadURL ||
            (uploadResult as { downloadURL?: string; downloadUrl?: string })
              .downloadUrl ||
            '';
          if (downloadUrl) {
            documentImageUrl = downloadUrl;
            documentDownloadUrl = downloadUrl;
          }
          attachments.push({
            filename: fileName,
            content: pngBuffer,
            contentType: 'image/png',
          });
        } catch (err) {
          this.logger.warn(
            `手动发信文书图片上传失败: ${docType} / ${recordNo}`,
            err instanceof Error ? err.message : String(err),
          );
        }
      }
    }

    // 构建主题和正文
    const sendTime = this.formatDateTime(new Date());
    const resolvedPatientName = patientName || fields.patientName || '患者';
    const resolvedDepartment =
      fields.department ||
      fields.appointmentDepartment ||
      fields.examDepartment ||
      fields.surgeryDepartment ||
      '';
    const resolvedVisitDate =
      fields.visitDate ||
      fields.requestTime ||
      fields.outpatientDate ||
      fields.surgeryDate ||
      fields.scheduledDate ||
      '';

    let subject: string;
    let html: string;

    if (customSubject) {
      subject = customSubject;
    } else if (tpl) {
      subject = this.renderTemplate(tpl.subject, {
        patientName: resolvedPatientName,
        ...fields,
      });
    } else {
      subject = `【${this.DOC_NAME_MAP[docType] || '文书'}】${resolvedPatientName}`;
    }

    if (customBody) {
      // 自定义正文：用简单换行转 HTML 包裹在邮件框架中
      const bodyHtml = customBody
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br />');
      html = buildEmailTemplateHtml({
        title: subject.replace(/^【.*?】/, '').trim(),
        patientName: resolvedPatientName,
        docName: tpl?.docName || this.DOC_NAME_MAP[docType] || '文书',
        leftFields: [{ label: '正文内容', value: '' }],
        rightFields: [],
        department: resolvedDepartment,
        visitDate: resolvedVisitDate,
        viewUrl: recordId ? buildViewUrl(recordId) : '',
        loginUrl: buildLoginUrl(),
        sendTime,
        documentImageUrl: attachDocument ? documentImageUrl : undefined,
        documentDownloadUrl: attachDocument ? documentDownloadUrl : undefined,
      });
      // 将自定义正文插入到信息表的位置（替换掉 leftFields 表）
      html = html.replace(
        /<table width="100%"[^>]*>([\s\S]*?)<\/table>/,
        `<div style="padding: 16px 20px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; color: #1a202c; font-size: 14px; line-height: 1.8;">${bodyHtml}</div>`,
      );
      // 渲染模板条件块（文书图片、下载链接等）
      html = this.renderTemplate(html, {
        patientName: resolvedPatientName,
        docName: tpl?.docName || this.DOC_NAME_MAP[docType] || '文书',
        viewUrl: recordId ? buildViewUrl(recordId) : '',
        loginUrl: buildLoginUrl(),
        department: resolvedDepartment,
        visitDate: resolvedVisitDate,
        documentImageUrl: attachDocument ? documentImageUrl || '' : '',
        documentDownloadUrl: attachDocument ? documentDownloadUrl || '' : '',
        sendTime,
        ...fields,
        inpatientNo: fields.inpatientNo || '—',
      });
    } else if (tpl) {
      // 用默认模板渲染
      const viewUrl = recordId ? buildViewUrl(recordId) : '';
      const renderData: Record<string, string> = {
        patientName: resolvedPatientName,
        docName: tpl.docName || '',
        viewUrl,
        loginUrl: buildLoginUrl(),
        department: resolvedDepartment,
        visitDate: resolvedVisitDate,
        documentImageUrl,
        documentDownloadUrl,
        sendTime,
        ...fields,
        inpatientNo: fields.inpatientNo || '—',
      };
      html = this.renderTemplate(tpl.bodyHtml, renderData);
    } else {
      html = `<p>您好，${resolvedPatientName}：</p><p>您的${this.DOC_NAME_MAP[docType] || '文书'}已生成。</p>`;
    }

    // 写日志
    const logId = await this.createLog({
      recipientEmail,
      patientName,
      documentType: docType,
      recordId,
      recordNo,
      subject,
      trigger: 'manual',
      templateId: tpl?.id,
    });

    const result = await this.sendTemplateEmail({
      to: recipientEmail,
      subject,
      templateHtml: html,
      attachments: attachments.length ? attachments : undefined,
    });

    if (result.success && result.messageId) {
      await this.markSuccess(logId, result.messageId);
    } else {
      await this.markFailed(logId, result.error || '发送失败');
    }

    return { ...result, logId };
  }
}
