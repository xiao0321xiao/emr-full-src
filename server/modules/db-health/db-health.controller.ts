import { Controller, Get, Query, ForbiddenException } from '@nestjs/common';
import { DbRetryService } from './db-retry.service';
import { Inject, Logger } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { sql } from 'drizzle-orm';

@Controller('api/debug/db')
export class DbHealthController {
  private readonly logger = new Logger(DbHealthController.name);

  constructor(
    private readonly dbRetryService: DbRetryService,
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  @Get('stats')
  async getConnectionStats() {
    return this.dbRetryService.getConnectionStats();
  }

  @Get('stress-test')
  async stressTest(@Query('count') countStr?: string) {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException('生产环境已关闭数据库压力测试写入');
    }
    const count = Math.min(Number(countStr) || 10, 50);
    const before = await this.dbRetryService.getConnectionStats();
    this.logger.log(`压力测试开始：连续${count}次写入，测试前连接状态 active=${before.active} idle=${before.idle}`);

    const results: Array<{ seq: number; ok: boolean; error?: string }> = [];
    const startTime = Date.now();

    for (let i = 1; i <= count; i += 1) {
      try {
        await this.dbRetryService.withRetry(async (db) => {
          const recordNo = `DB${Date.now()}${String(i).padStart(4, '0')}`;
          return db.execute(sql`
            INSERT INTO clinic_records (id, record_no, patient_name, gender, age, department, visit_date, chief_complaint, doctor_name)
            VALUES (
              gen_random_uuid(),
              ${recordNo}::text,
              ${`[DB_STRESS] 测试患者 ${i}`}::text,
              '男'::text,
              '30'::text,
              '心理科'::text,
              '2026-11-14'::text,
              ${`压力测试用主诉 ${i}`}::text,
              '测试医生'::text
            )
          `);
        });
        results.push({ seq: i, ok: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        let causeInfo = '';
        let c: unknown = (err as { cause?: unknown }).cause;
        let depth = 0;
        while (c && typeof c === 'object' && depth < 5) {
          const cErr = c as { code?: string; message?: string; cause?: unknown };
          causeInfo += `[cause${depth}: code=${cErr.code ?? '?'} msg=${cErr.message?.slice(0, 200) ?? '?'}] `;
          c = cErr.cause;
          depth += 1;
        }
        const fullError = causeInfo ? `${message} | ${causeInfo}` : message;
        results.push({ seq: i, ok: false, error: fullError });
        this.logger.error(`压力测试第${i}次失败: ${fullError}`);
      }
    }

    const after = await this.dbRetryService.getConnectionStats();
    const duration = Date.now() - startTime;
    const successCount = results.filter((r) => r.ok).length;
    const failCount = results.filter((r) => !r.ok).length;

    this.logger.log(
      `压力测试完成：成功${successCount}次/失败${failCount}次，耗时${duration}ms，测试后连接状态 active=${after.active} idle=${after.idle}`,
    );

    return {
      count,
      successCount,
      failCount,
      durationMs: duration,
      before,
      after,
      failedItems: results.filter((r) => !r.ok),
    };
  }

  @Get('stress-cleanup')
  async stressCleanup() {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException('生产环境已关闭压力测试残留清理入口');
    }
    const result = await this.db.execute(sql`
      DELETE FROM clinic_records WHERE patient_name LIKE '[DB_STRESS]%'
    `);
    const rowCount = (result as unknown as { rowCount: number }).rowCount ?? 0;
    return { deleted: rowCount };
  }
}
