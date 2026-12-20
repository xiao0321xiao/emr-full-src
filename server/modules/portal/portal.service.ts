import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq } from 'drizzle-orm';
import { appSettings } from '@server/database/schema';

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

@Injectable()
export class PortalService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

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
    return next;
  }
}
