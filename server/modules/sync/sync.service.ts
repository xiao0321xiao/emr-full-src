import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { sql, type SQL } from 'drizzle-orm';

/**
 * 允许导入/导出的真实数据库表名白名单，防止 SQL 注入。
 */
export const TABLE_WHITELIST = [
  'patient_master',
  'app_users',
  'custom_diagnoses',
  'his_drug_inventory',
  'assessments',
  'clinic_records',
  'his_inpatients',
  'doc_records',
  'his_departments',
  'app_settings',
  'assessment_codes',
  'his_nurse_schedules',
] as const;

/**
 * 逻辑表名到真实表名的映射（导入时请求体可能传逻辑名如 'icd'）。
 */
const TABLE_ALIAS_MAP: Record<string, WhitelistedTable> = {
  icd: 'custom_diagnoses',
};

export type WhitelistedTable = (typeof TABLE_WHITELIST)[number];

/**
 * 13 个业务分类 key 到真实表 / 查询 SQL 的映射配置。
 * - sql: 完整查询 SQL（带 ORDER BY），用于导出和变更查询
 * - tableLabel: 返回给前端的 table 展示名
 * - hasCreatedAt: 是否有 _created_at 字段（控制 ORDER BY）
 */
interface CategoryConfig {
  tableLabel: string;
  buildQuery: (sinceIso?: string) => SQL;
  importTableName?: WhitelistedTable;
}

const CATEGORIES: Record<string, CategoryConfig> = {
  patients: {
    tableLabel: 'patient_master',
    importTableName: 'patient_master',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM patient_master WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM patient_master ORDER BY _created_at`,
  },
  doctors: {
    tableLabel: 'app_users',
    importTableName: 'app_users',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM app_users WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM app_users ORDER BY _created_at`,
  },
  nurses: {
    tableLabel: 'app_users (nurse subset)',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM app_users WHERE role @> ARRAY['nurse']::text[] AND _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM app_users WHERE role @> ARRAY['nurse']::text[] ORDER BY _created_at`,
  },
  signatures: {
    tableLabel: 'app_users (signature subset)',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT id, real_name, title, signature_url, _created_at, _updated_at FROM app_users WHERE signature_url IS NOT NULL AND _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT id, real_name, title, signature_url, _created_at, _updated_at FROM app_users WHERE signature_url IS NOT NULL ORDER BY _created_at`,
  },
  icd: {
    tableLabel: 'custom_diagnoses',
    importTableName: 'custom_diagnoses',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM custom_diagnoses WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM custom_diagnoses ORDER BY _created_at`,
  },
  drugs: {
    tableLabel: 'his_drug_inventory',
    importTableName: 'his_drug_inventory',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM his_drug_inventory WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM his_drug_inventory ORDER BY _created_at`,
  },
  scales: {
    tableLabel: 'frontend (no db table)',
    buildQuery: () => sql`SELECT 1 WHERE 1 = 0`,
  },
  assessments: {
    tableLabel: 'assessments',
    importTableName: 'assessments',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM assessments WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM assessments ORDER BY _created_at`,
  },
  clinic_records: {
    tableLabel: 'clinic_records',
    importTableName: 'clinic_records',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM clinic_records WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM clinic_records ORDER BY _created_at`,
  },
  emr_templates: {
    tableLabel: 'doc_records',
    importTableName: 'doc_records',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM doc_records WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM doc_records ORDER BY _created_at`,
  },
  departments: {
    tableLabel: 'his_departments',
    importTableName: 'his_departments',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM his_departments WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM his_departments ORDER BY _created_at`,
  },
  settings: {
    tableLabel: 'app_settings',
    importTableName: 'app_settings',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM app_settings WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM app_settings ORDER BY _created_at`,
  },
  assessment_codes: {
    tableLabel: 'assessment_codes',
    importTableName: 'assessment_codes',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM assessment_codes WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM assessment_codes ORDER BY _created_at`,
  },
};

const SYNC_TOKEN = 'sync_emr_2026';

@Injectable()
export class SyncService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  /** 校验 token，供中间件和 defense in depth 使用 */
  validateToken(token: string | undefined): boolean {
    return token === SYNC_TOKEN;
  }

  /** 导出全量数据 */
  async exportAll(): Promise<{
    ok: true;
    exportedAt: string;
    tables: Record<string, { table: string; rows: unknown[] }>;
  }> {
    const tables: Record<string, { table: string; rows: unknown[] }> = {};

    for (const [key, cfg] of Object.entries(CATEGORIES)) {
      const result = await this.db.execute(cfg.buildQuery());
      const rows = this.extractRows(result);
      tables[key] = { table: cfg.tableLabel, rows };
    }

    return {
      ok: true,
      exportedAt: new Date().toISOString(),
      tables,
    };
  }

  /**
   * 应用导入变更。
   * body: { token, changes: [{ table, action, rows }] }
   */
  async applyImport(body: {
    token?: string;
    changes?: Array<{ table?: string; action?: string; rows?: unknown[] }>;
  }): Promise<{
    ok: true;
    applied: number;
    failed: number;
    failedRows: Array<{ table: string; id?: string; error: string }>;
  }> {
    // defense in depth：再校验一次 token
    if (!this.validateToken(body.token)) {
      throw new BadRequestException('invalid token');
    }

    const changes = body.changes;
    if (!Array.isArray(changes)) {
      throw new BadRequestException('invalid changes');
    }

    let applied = 0;
    const failed: Array<{ table: string; id?: string; error: string }> = [];

    for (const change of changes) {
      const table = change.table;
      const action = change.action;
      const rows = change.rows;

      const realTable: WhitelistedTable | undefined =
        TABLE_WHITELIST.includes(table as WhitelistedTable)
          ? (table as WhitelistedTable)
          : TABLE_ALIAS_MAP[table];
      if (!realTable) {
        throw new BadRequestException(`table not allowed: ${String(table)}`);
      }
      if (action !== 'upsert' && action !== 'delete') {
        throw new BadRequestException(`invalid action: ${String(action)}`);
      }
      if (!Array.isArray(rows)) {
        throw new BadRequestException('rows must be array');
      }
      if (rows.length === 0) continue;

      /* 单表失败不能拖死整批：老版本客户端一次推多张表，其中一张脏表会让整批 500，
         云端一条都进不来。这里逐表兜底，能写的先写，失败的行单独记下来返回。 */
      try {
        if (action === 'upsert') {
          const result = await this.upsertRows(realTable, rows as Record<string, unknown>[]);
          applied += result.written;
          result.failed.forEach((f) => failed.push({ table: String(table), ...f }));
        } else {
          // delete
          await this.deleteRows(realTable, rows as Record<string, unknown>[]);
          applied += rows.length;
        }
      } catch (err) {
        failed.push({ table: String(table), error: this.describeError(err) });
      }
    }

    return {
      ok: true,
      applied,
      failed: failed.length,
      failedRows: failed.slice(0, 50),
    };
  }

  /** 查询指定时间之后的变更（基于 _updated_at 的快照模式） */
  async getChanges(since: string | undefined): Promise<{
    ok: true;
    serverTime: string;
    mode: 'snapshot';
    changes: Array<{ table: string; action: 'upsert'; rows: unknown[] }>;
  }> {
    const changes: Array<{ table: string; action: 'upsert'; rows: unknown[] }> = [];

    let sinceIso: string | undefined;
    if (since) {
      // 解析 since：支持 ISO 字符串或数字时间戳
      const parsed = !isNaN(Number(since))
        ? new Date(Number(since)).toISOString()
        : new Date(since).toISOString();
      if (Number.isNaN(new Date(parsed).getTime())) {
        throw new BadRequestException('invalid since timestamp');
      }
      sinceIso = parsed;
    } else {
      sinceIso = new Date(0).toISOString();
    }

    // 只对有真实 import 表的分类做变更追踪（避免虚拟分类干扰）
    for (const [key, cfg] of Object.entries(CATEGORIES)) {
      // 跳过纯虚拟/前端内置的分类（scales 等）
      if (!cfg.importTableName && key !== 'nurses' && key !== 'signatures') continue;

      const result = await this.db.execute(cfg.buildQuery(sinceIso));
      const rows = this.extractRows(result);
      if (rows.length > 0) {
        changes.push({
          table: cfg.tableLabel,
          action: 'upsert',
          rows,
        });
      }
    }

    return {
      ok: true,
      serverTime: new Date().toISOString(),
      mode: 'snapshot',
      changes,
    };
  }

  // —— 私有方法 ——

  /**
   * 从 db.execute() 返回值中提取行数组。
   * Postgres.js 驱动下 db.execute 返回数组本身；其他驱动可能返回 { rows: [...] }。
   */
  private extractRows(result: unknown): unknown[] {
    if (Array.isArray(result)) return result;
    if (result && typeof result === 'object' && 'rows' in result) {
      return (result as { rows: unknown[] }).rows ?? [];
    }
    return [];
  }

  /**
   * 批量 upsert。返回实际写入的行数。
   * - custom_diagnoses（icd）：按 name 去重，只取 name 列，多余字段忽略
   * - 其他表：按 id 主键 upsert（ON CONFLICT (id) DO UPDATE）
   */
  private async upsertRows(
    table: WhitelistedTable,
    rows: Record<string, unknown>[],
  ): Promise<{ written: number; failed: Array<{ id?: string; error: string }> }> {
    if (rows.length === 0) return { written: 0, failed: [] };

    if (table === 'custom_diagnoses') {
      return { written: await this.upsertDiagnoses(rows), failed: [] };
    }

    /* 老版本客户端会多带 _created_at/_created_by 这类平台审计列，直接拼进 SQL 会报
       "invalid column name" 让整批 400。这里先按库里的真实列名过滤，多出来的列直接忽略；
       字段结构不一致的行按“列集合”分组批量写，某组失败再逐行回退，坏行跳过不阻塞其它行。 */
    const allowed = await this.getAllowedColumns(table);
    const groups = new Map<string, Record<string, unknown>[]>();
    const failed: Array<{ id?: string; error: string }> = [];

    for (const row of rows) {
      if (!row || typeof row !== 'object') {
        failed.push({ error: 'row must be object' });
        continue;
      }
      const keys = Object.keys(row).filter((col) => {
        if (/^[a-z][a-z0-9_]{0,62}$/.test(col) === false) return false;
        if (col.startsWith('_')) return false;
        return allowed.size > 0 ? allowed.has(col) : true;
      });
      if (!keys.includes('id')) {
        failed.push({ error: 'row missing id column' });
        continue;
      }
      const clean: Record<string, unknown> = {};
      keys.forEach((col) => {
        clean[col] = row[col];
      });
      const sig = keys.slice().sort().join(',');
      const list = groups.get(sig);
      if (list) list.push(clean);
      else groups.set(sig, [clean]);
    }

    let written = 0;
    for (const list of groups.values()) {
      try {
        await this.upsertRowsById(table, list);
        written += list.length;
      } catch (err) {
        const message = this.describeError(err);
        for (const row of list) {
          try {
            await this.upsertRowsById(table, [row]);
            written += 1;
          } catch (rowErr) {
            failed.push({
              id: row.id === undefined || row.id === null ? undefined : String(row.id),
              error: this.describeError(rowErr),
            });
          }
        }
        if (list.length > 1) {
          console.warn('[sync] 分批写入失败已逐行回退', table, message);
        }
      }
    }

    return { written, failed };
  }

  /** 只吐出数据库真正的原因，避免把整条 SQL 塞进响应 */
  private describeError(err: unknown): string {
    const cause = (err as { cause?: { message?: string } })?.cause;
    if (cause && typeof cause.message === 'string' && cause.message.length > 0) {
      return cause.message.slice(0, 200);
    }
    const message = err instanceof Error ? err.message : String(err);
    return message.slice(0, 200);
  }

  /** 读一次表结构并缓存，用于过滤客户端多带的列（审计列等）。 */
  private columnCache = new Map<string, Set<string>>();

  private async getAllowedColumns(table: string): Promise<Set<string>> {
    const cached = this.columnCache.get(table);
    if (cached) return cached;
    const result = await this.db.execute(sql`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = ${table}
    `);
    const rows = this.extractRows(result) as Array<{
      column_name?: string;
      columnName?: string;
      COLUMN_NAME?: string;
    }>;
    const set = new Set(
      rows
        .map((row) => {
          if (!row) return '';
          const name = row.column_name || row.columnName || row.COLUMN_NAME;
          return String(name || '').trim();
        })
        .filter((name) => name.length > 0),
    );
    if (set.size > 0) this.columnCache.set(table, set);
    return set;
  }

  /**
   * ICD 诊断字典专用 upsert：按 name 去重，只写入 name 字段。
   * - 先在内存中按 name 去重（同批内）
   * - 再查库过滤已存在的 name
   * - 批量插入新记录
   */
  private async upsertDiagnoses(rows: Record<string, unknown>[]): Promise<number> {
    const uniqueNames = new Set<string>();
    for (const row of rows) {
      const name = row.name;
      if (typeof name === 'string' && name.trim().length > 0) {
        uniqueNames.add(name.trim());
      }
    }
    const names = Array.from(uniqueNames);
    if (names.length === 0) return 0;

    const nameElements = names.map((n: string) => sql`${n}`);
    const nameArraySql = sql`ARRAY[${sql.join(nameElements, sql`, `)}]::text[]`;

    const existingResult = await this.db.execute(
      sql`SELECT name FROM custom_diagnoses WHERE name = ANY(${nameArraySql})`,
    );
    const existingRows = this.extractRows(existingResult) as Array<{ name: string }>;
    const existingNames = new Set(existingRows.map((r: { name: string }) => r.name));

    const newNames = names.filter((n: string) => !existingNames.has(n));
    if (newNames.length === 0) return 0;

    const valueSqls = newNames.map((n: string) => sql`(${sql`${n}`})`);
    await this.db.execute(sql`
      INSERT INTO custom_diagnoses (name)
      VALUES ${sql.join(valueSqls, sql`, `)}
    `);

    return newNames.length;
  }

  /**
   * 按 id 主键批量 upsert（通用逻辑）。动态取第一行的 keys 作为列名，使用 ON CONFLICT (id) DO UPDATE。
   * 所有值通过参数化传入。
   */
  private async upsertRowsById(table: WhitelistedTable, rows: Record<string, unknown>[]): Promise<void> {
    const columns = Object.keys(rows[0]);
    if (columns.length === 0) return;

    // 列名来自白名单表，但具体列名是从 rows[0] 取的，先做严格校验防止注入
    for (const col of columns) {
      if (!/^[a-z][a-z0-9_]{0,63}$/i.test(col)) {
        throw new BadRequestException(`invalid column name: ${col}`);
      }
    }

    const allowed = await this.getAllowedColumns(table);
    const usable = (col: string) =>
      col === '_created_at' || col === '_updated_at'
        ? true
        : !col.startsWith('_') && (allowed.size === 0 || allowed.has(col));
    const now = new Date().toISOString();

    // 用 jsonb_populate_record 交给数据库按真实列类型转换：jsonb / text[] / uuid / 时间戳
    // 都不用手工拼参数，也不会出现空数组被拼成 () 的语法错误；
    // 客户端多带的审计列、库里不存在的列会被自动忽略。
    const updateColumns = columns.filter((c: string) => c !== 'id' && usable(c));

    for (const row of rows) {
      const payload: Record<string, unknown> = {};
      for (const col of columns) {
        if (!usable(col)) continue;
        payload[col] = row[col] === undefined ? null : row[col];
      }
      if (payload.id === undefined || payload.id === null) {
        throw new BadRequestException('row missing id column');
      }
      // 平台审计列是 NOT NULL，老客户端不带就会整行被拒，这里统一补齐
      if (payload._created_at === undefined || payload._created_at === null) {
        payload._created_at = now;
      }
      payload._updated_at = now;
      const conflictSql =
        updateColumns.length === 0
          ? sql`ON CONFLICT (id) DO NOTHING`
          : sql`ON CONFLICT (id) DO UPDATE SET ${sql.join(
              updateColumns.map(
                (c: string) => sql`${sql.identifier(c)} = EXCLUDED.${sql.identifier(c)}`,
              ),
              sql`, `,
            )}`;
      await this.db.execute(sql`
        INSERT INTO ${sql.identifier(table)}
        SELECT * FROM jsonb_populate_record(NULL::${sql.identifier(table)}, ${JSON.stringify(payload)}::jsonb)
        ${conflictSql}
      `);
    }
  }

  /**
   * 批量按 id 删除。
   */
  private async deleteRows(table: WhitelistedTable, rows: Record<string, unknown>[]): Promise<void> {
    if (rows.length === 0) return;

    const ids = rows.map((r: Record<string, unknown>) => String(r.id)).filter(Boolean);
    if (ids.length === 0) return;

    // 用逐个参数化的 ARRAY
    const idElements = ids.map((id: string) => sql`${id}`);
    const idArraySql = sql`ARRAY[${sql.join(idElements, sql`, `)}]::uuid[]`;

    await this.db.execute(
      sql`DELETE FROM ${sql.identifier(table)} WHERE id = ANY(${idArraySql})`,
    );
  }
}

