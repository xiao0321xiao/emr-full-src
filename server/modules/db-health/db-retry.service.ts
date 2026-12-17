import { Injectable, Logger, Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { sql } from 'drizzle-orm';

type DbOperation<T> = (db: PostgresJsDatabase) => Promise<T>;

const CONNECTION_ERROR_CODES = new Set([
  '53300',
  '08006',
  '08001',
  '08004',
  '57P01',
  '57P03',
  'ECONNREFUSED',
  'ETIMEDOUT',
]);

@Injectable()
export class DbRetryService {
  private readonly logger = new Logger(DbRetryService.name);

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async withRetry<T>(operation: DbOperation<T>, maxRetries: number = 1): Promise<T> {
    let lastError: unknown = null;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        return await operation(this.db);
      } catch (err) {
        lastError = err;
        const code = this.extractErrorCode(err);
        const message = err instanceof Error ? err.message : String(err);

        if (!this.isConnectionError(code, message) || attempt >= maxRetries) {
          throw err;
        }

        const delayMs = 200 * (attempt + 1);
        this.logger.warn(
          `数据库连接类错误（code=${code ?? 'unknown'}），${delayMs}ms后第${attempt + 1}次重试`,
        );
        await this.sleep(delayMs);
      }
    }

    throw lastError;
  }

  async getConnectionStats(): Promise<{
    active: number;
    idle: number;
    total: number;
    maxConnections: string;
  }> {
    const result = await this.db.execute(sql<{
      state: string;
      count: string;
    }>`
      SELECT state, count(*)::int AS count
      FROM pg_stat_activity
      WHERE datname = current_database()
        AND usename = current_user
      GROUP BY state
    `);

    const rows = result as unknown as Array<{ state: string; count: number }>;
    let active = 0;
    let idle = 0;
    for (const row of rows) {
      if (row.state === 'active') active = row.count;
      else if (row.state === 'idle') idle = row.count;
    }

    const maxResult = await this.db.execute(sql<{ max_conn: string }>`
      SELECT setting::int AS max_conn FROM pg_settings WHERE name = 'max_connections'
    `);
    const maxRows = maxResult as unknown as Array<{ max_conn: number }>;

    return {
      active,
      idle,
      total: active + idle,
      maxConnections: String(maxRows[0]?.max_conn ?? 'unknown'),
    };
  }

  private isConnectionError(code: string | undefined, message: string): boolean {
    if (code && CONNECTION_ERROR_CODES.has(code)) return true;
    const lower = message.toLowerCase();
    return lower.includes('remaining connection slots') ||
      lower.includes('too many connections') ||
      lower.includes('connection pool exhausted') ||
      lower.includes('no more connections') ||
      lower.includes('connection refused') ||
      lower.includes('connection timeout') ||
      lower.includes('connect econnrefused') ||
      lower.includes('connect etimedout');
  }

  private extractErrorCode(error: unknown): string | undefined {
    let current: unknown = error;
    for (let depth = 0; depth < 6 && current && typeof current === 'object'; depth += 1) {
      const { code, cause } = current as { code?: unknown; cause?: unknown };
      if (typeof code === 'string' && (code.length === 5 || code.startsWith('E') || /^[0-9A-Z]{5}$/.test(code))) {
        return code;
      }
      current = cause;
    }
    return undefined;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
