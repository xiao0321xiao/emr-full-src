import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

const ENV_SMTP_HOST = 'SMTP_HOST';
const ENV_SMTP_PORT = 'SMTP_PORT';
const ENV_SMTP_USER = 'SMTP_USER';
const ENV_SMTP_PASS = 'SMTP_PASS';
const ENV_SMTP_FROM = 'SMTP_FROM';
const ENV_SMTP_FROM_NAME = 'SMTP_FROM_NAME';
const ENV_SMTP_SECURE = 'SMTP_SECURE';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;
  private fromAddress = '';
  private fromName = '';
  private configured = false;

  onModuleInit(): void {
    const host = process.env[ENV_SMTP_HOST];
    const port = process.env[ENV_SMTP_PORT];
    const user = process.env[ENV_SMTP_USER];
    const pass = process.env[ENV_SMTP_PASS];

    if (!host || !user || !pass) {
      this.logger.warn(
        'SMTP 环境变量未配置（SMTP_HOST/SMTP_USER/SMTP_PASS），邮件服务降级为日志模式，验证码仅在服务端日志中输出',
      );
      this.configured = false;
      return;
    }

    const secure =
      process.env[ENV_SMTP_SECURE] === 'true' || Number(port) === 465;

    try {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(port) || 587,
        secure,
        auth: { user, pass },
      });
      this.fromAddress = process.env[ENV_SMTP_FROM] || user;
      this.fromName = process.env[ENV_SMTP_FROM_NAME] || '心理测评助手';
      this.configured = true;
      this.logger.log(`SMTP 邮件服务已配置: ${host} (from: ${this.fromAddress})`);
    } catch (err) {
      this.logger.error('SMTP 初始化失败，降级为日志模式', err);
      this.configured = false;
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  async sendVerificationCode(to: string, code: string): Promise<boolean> {
    if (!this.configured || !this.transporter) {
      this.logger.warn(
        `[邮件测试模式] 向 ${to} 发送重置密码验证码：${code}`,
      );
      return false;
    }

    const subject = '重置密码验证码';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
        <h2 style="color: #2b6cb0;">重置密码验证码</h2>
        <p>您好，</p>
        <p>您正在进行密码重置操作，验证码如下：</p>
        <div style="background: #ebf8ff; padding: 16px; border-radius: 8px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 8px; color: #2b6cb0;">
          ${code}
        </div>
        <p style="color: #718096; font-size: 14px;">
          验证码 5 分钟内有效，请勿泄露给他人。如非本人操作，请忽略此邮件。
        </p>
        <p style="color: #a0aec0; font-size: 12px; margin-top: 24px;">
          — 心理测评助手
        </p>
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
}
