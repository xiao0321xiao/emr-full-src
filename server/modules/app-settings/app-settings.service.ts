import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc } from 'drizzle-orm';
import { appSettings, announcements } from '@server/database/schema';
import type {
  AdminSettingsResponse,
  AdminUpdateSettingsRequest,
  PublicSettingsResponse,
  PublicLatestAnnouncementResponse,
  Announcement,
} from '@shared/api.interface';

@Injectable()
export class AppSettingsService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async getPublicSettings(): Promise<PublicSettingsResponse> {
    const rows = await this.db.select().from(appSettings);

    const map = new Map<string, string>();
    for (const row of rows) {
      map.set(row.settingKey, row.settingValue);
    }

    return {
      allowAnonymous: map.get('allow_anonymous') === 'true',
      enableReliability: map.get('enable_reliability') === 'true',
      siteOpen: map.get('site_open') !== 'false',
      requireLogin: map.get('require_login') === 'true',
    };
  }

  async getAllSettings(): Promise<AdminSettingsResponse> {
    return this.getPublicSettings();
  }

  async updateSettings(dto: AdminUpdateSettingsRequest): Promise<AdminSettingsResponse> {
    if (dto.allowAnonymous !== undefined) {
      await this.upsertSetting('allow_anonymous', String(dto.allowAnonymous));
    }
    if (dto.enableReliability !== undefined) {
      await this.upsertSetting('enable_reliability', String(dto.enableReliability));
    }
    if (dto.siteOpen !== undefined) {
      await this.upsertSetting('site_open', String(dto.siteOpen));
    }
    if (dto.requireLogin !== undefined) {
      await this.upsertSetting('require_login', String(dto.requireLogin));
    }
    return this.getAllSettings();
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

  async getLatestAnnouncement(): Promise<PublicLatestAnnouncementResponse> {
    const [row] = await this.db
      .select()
      .from(announcements)
      .where(eq(announcements.isActive, true))
      .orderBy(desc(announcements.createdAt))
      .limit(1);
    const announcement: Announcement | null = row
      ? {
          id: row.id,
          title: row.title,
          content: row.content,
          isActive: row.isActive,
          createdAt: row.createdAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
        }
      : null;
    return { announcement };
  }
}
