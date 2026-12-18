import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { appSettings } from '@server/database/schema';

/* 患者挂号端账号：与本地部署版 patient-portal-accounts.json 保持同一份结构，
   存在 app_settings 的 portal_accounts 键里，避免新建物理表。 */
const ACCOUNTS_KEY = 'portal_accounts';

type PortalAccount = {
  id: string;
  name: string;
  idCard?: string;
  email: string;
  password: string;
  relation?: string;
  patientId?: string;
  patientNo?: string;
  status: 'active' | 'disabled';
  createdAt?: string;
  lastLoginAt?: string;
};

@Injectable()
export class PatientPortalService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  private async readAccounts(): Promise<PortalAccount[]> {
    const rows = await this.db.select().from(appSettings).where(eq(appSettings.settingKey, ACCOUNTS_KEY));
    if (!rows.length) return [];
    try {
      const parsed = JSON.parse(rows[0].settingValue || '[]');
      if (Array.isArray(parsed)) return parsed as PortalAccount[];
      const items = (parsed as { items?: PortalAccount[] } | null)?.items;
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  }

  private async writeAccounts(list: PortalAccount[]): Promise<void> {
    const value = JSON.stringify(list);
    const rows = await this.db.select().from(appSettings).where(eq(appSettings.settingKey, ACCOUNTS_KEY));
    if (rows.length) {
      await this.db
        .update(appSettings)
        .set({ settingValue: value, updatedAt: new Date() })
        .where(eq(appSettings.settingKey, ACCOUNTS_KEY));
    } else {
      await this.db.insert(appSettings).values({ settingKey: ACCOUNTS_KEY, settingValue: value });
    }
  }

  private view(account: PortalAccount) {
    const raw = String(account.password || '');
    const masked = raw ? raw.slice(0, 2) + '****' + raw.slice(-2) : '';
    return { ...account, maskedPassword: masked };
  }

  private patientOf(account: PortalAccount) {
    return {
      id: account.patientId || account.id,
      name: account.name,
      gender: '',
      age: '',
      patientNo: account.patientNo || '',
      inpatientNo: '',
      idCard: account.idCard || '',
      phone: '',
      department: '',
      bedNo: '',
    };
  }

  async login(body: { email?: string; password?: string }) {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!email || !password) throw new BadRequestException({ success: false, error: '请输入邮箱和密码' });
    const accounts = await this.readAccounts();
    const account = accounts.find((a) => String(a.email || '').toLowerCase() === email);
    if (!account) throw new UnauthorizedException({ success: false, error: '邮箱或密码错误' });
    if (account.status === 'disabled') {
      throw new ForbiddenException({ success: false, error: '该账号已被禁用，请联系医院管理员' });
    }
    if (String(account.password || '') !== password) {
      throw new UnauthorizedException({ success: false, error: '邮箱或密码错误' });
    }
    account.lastLoginAt = new Date().toISOString();
    await this.writeAccounts(accounts);
    return { success: true, account: this.view(account), patient: this.patientOf(account) };
  }

  async listAccounts() {
    const list = await this.readAccounts();
    const items = list.map((a) => ({ ...this.view(a), patient: this.patientOf(a) }));
    return { items, total: items.length };
  }

  async createAccount(body: Record<string, string>) {
    const email = String(body.email || '').trim().toLowerCase();
    if (!body.name || !email || !body.password) {
      throw new BadRequestException({ success: false, error: '姓名、邮箱、密码必填' });
    }
    const accounts = await this.readAccounts();
    if (accounts.some((a) => String(a.email || '').toLowerCase() === email)) {
      throw new ConflictException({ success: false, error: '该邮箱已存在' });
    }
    const account: PortalAccount = {
      id: String(body.id || 'PA' + Date.now()),
      name: String(body.name),
      idCard: String(body.idCard || ''),
      email,
      password: String(body.password),
      relation: String(body.relation || '本人'),
      patientId: String(body.patientId || ''),
      patientNo: String(body.patientNo || ''),
      status: body.status === 'disabled' ? 'disabled' : 'active',
      createdAt: String(body.createdAt || new Date().toISOString()),
      lastLoginAt: String(body.lastLoginAt || ''),
    };
    accounts.push(account);
    await this.writeAccounts(accounts);
    return { success: true, account: this.view(account), patient: this.patientOf(account) };
  }

  async register(body: Record<string, string>) {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '').trim();
    const name = String(body.name || '').trim();
    if (!name || !email || !password) {
      throw new BadRequestException({ success: false, error: '请完整填写注册信息' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException({ success: false, error: '邮箱格式不正确' });
    }
    if (password.length < 6) throw new BadRequestException({ success: false, error: '密码至少 6 位' });
    const accounts = await this.readAccounts();
    if (accounts.some((a) => String(a.email || '').toLowerCase() === email)) {
      throw new ConflictException({ success: false, error: '该邮箱已注册' });
    }
    const account: PortalAccount = {
      id: 'PA' + Date.now(),
      name,
      idCard: String(body.idCard || '').replace(/\s/g, '').toUpperCase(),
      email,
      password,
      relation: String(body.relation || '本人'),
      patientId: '',
      patientNo: '',
      status: 'active',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    accounts.push(account);
    await this.writeAccounts(accounts);
    return { success: true, account: this.view(account), patient: this.patientOf(account) };
  }

  /* 网页端不配置 SMTP，验证码走本地端；这里明确提示，避免前端 404。 */
  async sendCode(body: { email?: string; name?: string }) {
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException({ success: false, error: '请输入正确的邮箱地址' });
    }
    throw new BadRequestException({
      success: false,
      error: '网页端暂未开通邮箱验证码，请在院内本地端完成注册后再到网页端登录',
    });
  }

  async updateAccount(id: string, body: Record<string, string>) {
    const accounts = await this.readAccounts();
    const idx = accounts.findIndex((a) => String(a.id) === String(id));
    if (idx < 0) throw new NotFoundException({ success: false, error: '账号不存在' });
    if (body.password) accounts[idx].password = String(body.password);
    if (body.status) accounts[idx].status = body.status === 'disabled' ? 'disabled' : 'active';
    if (body.name) accounts[idx].name = String(body.name);
    await this.writeAccounts(accounts);
    return { success: true, account: this.view(accounts[idx]) };
  }

  async deleteAccount(id: string) {
    const accounts = await this.readAccounts();
    const kept = accounts.filter((a) => String(a.id) !== String(id));
    if (kept.length === accounts.length) throw new NotFoundException({ success: false, error: '账号不存在' });
    await this.writeAccounts(kept);
    return { success: true };
  }
}
