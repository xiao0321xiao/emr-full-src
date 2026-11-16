import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc } from 'drizzle-orm';
import { randomBytes, createHash } from 'crypto';
import { sharedApiTokens } from '@server/database/schema';
import type { SharedApiToken } from '@shared/api.interface';

@Injectable()
export class SharedTokenService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async validateToken(tokenValue: string): Promise<boolean> {
    const [row] = await this.db
      .select()
      .from(sharedApiTokens)
      .where(eq(sharedApiTokens.token, tokenValue))
      .limit(1);
    return !!row && row.isActive;
  }

  async createToken(
    name: string,
    createdBy?: string,
  ): Promise<{ id: string; name: string; tokenValue: string; isActive: boolean; createdAt: string }> {
    const tokenValue = this.generateToken();
    const values: typeof sharedApiTokens.$inferInsert = {
      token: tokenValue,
      name,
      isActive: true,
      ...(createdBy ? { createdBy, updatedBy: createdBy } : {}),
    };
    const [row] = await this.db
      .insert(sharedApiTokens)
      .values(values)
      .returning({ id: sharedApiTokens.id, name: sharedApiTokens.name, isActive: sharedApiTokens.isActive, createdAt: sharedApiTokens.createdAt });
    return {
      id: row.id,
      name: row.name,
      tokenValue,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async listTokens(): Promise<SharedApiToken[]> {
    const rows = await this.db
      .select({
        id: sharedApiTokens.id,
        name: sharedApiTokens.name,
        isActive: sharedApiTokens.isActive,
        lastUsedAt: sharedApiTokens.lastUsedAt,
        createdAt: sharedApiTokens.createdAt,
      })
      .from(sharedApiTokens)
      .orderBy(desc(sharedApiTokens.createdAt));
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      isActive: row.isActive,
      lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async revokeToken(id: string): Promise<void> {
    const updated = await this.db
      .update(sharedApiTokens)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(sharedApiTokens.id, id))
      .returning({ id: sharedApiTokens.id });
    if (updated.length === 0) {
      throw new NotFoundException('Token not found');
    }
  }

  async touchLastUsed(tokenValue: string): Promise<void> {
    await this.db
      .update(sharedApiTokens)
      .set({ lastUsedAt: new Date() })
      .where(eq(sharedApiTokens.token, tokenValue));
  }

  private generateToken(): string {
    const randomHex = randomBytes(32).toString('hex');
    const hash = createHash('sha256').update(randomHex).digest('hex');
    return `sh_${hash.slice(0, 32)}`;
  }
}
