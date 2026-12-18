import { Inject, Injectable } from '@nestjs/common';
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

const STORAGE_KEY = 'portal_service_requests';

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
}
