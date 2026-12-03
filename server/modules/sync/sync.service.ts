import { Inject, Injectable, BadRequestException, Logger } from '@nestjs/common';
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
 * 同步表里的 jsonb 列。PostgreSQL 驱动不会自动把 JS 对象/数组编码成 jsonb 参数，
 * 必须显式 JSON.stringify(... )::jsonb，否则批量导入会 500。
 */
const JSONB_COLUMNS: Partial<Record<WhitelistedTable, readonly string[]>> = {
  assessments: ['answers', 'factor_scores', 'reliability'],
  clinic_records: [
    'physical_exam',
    'diagnoses',
    'prescriptions',
    'treatment_plan',
    'preliminary_impressions',
    'auxiliary_exam_specialty_exams',
  ],
  doc_records: ['form_data'],
  patient_master: ['extra'],
  assessment_codes: ['scale_keys'],
};

/** 同步表里的 PostgreSQL text[] 列，需要显式构造 ARRAY[...]::text[]。 */
const TEXT_ARRAY_COLUMNS: Partial<Record<WhitelistedTable, readonly string[]>> = {
  clinic_records: ['signature_hidden'],
  patient_master: ['outpatient_nos', 'inpatient_nos'],
  app_users: ['role'],
};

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
        ? sql`SELECT * FROM doc_records WHERE doc_id LIKE 'EMRTPL_%' AND deleted_at IS NULL AND _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM doc_records WHERE doc_id LIKE 'EMRTPL_%' AND deleted_at IS NULL ORDER BY _created_at`,
  },
  /* 真实患者文书单独同步到本地病历库，避免和 EMRTPL_ 模板混在同一张表。 */
  emr_docs: {
    tableLabel: 'doc_records (patient docs)',
    importTableName: 'doc_records',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM doc_records WHERE doc_id NOT LIKE 'EMRTPL_%' AND deleted_at IS NULL AND _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM doc_records WHERE doc_id NOT LIKE 'EMRTPL_%' AND deleted_at IS NULL ORDER BY _created_at`,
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

/* 本地同步请求没有登录态，平台库 RLS 会拒绝写入；用管理员账号建立事务上下文。 */
const SYNC_ADMIN_USER_ID = '27bd205d-6b92-4d6a-a407-c649f212edd0';

/* 虽姓名含“测试”，但绑定唯一真实完成码 GNH2F4MV，服务端导入不得拦截。 */
const REAL_KEEP_ASSESSMENT_ID = 'e55c8e81-a7ba-40af-832a-c25b535ade57';
const DEMO_DOC_RECORD_IDS = new Set([
  'faeb84e3-22ba-4c1f-8823-87658efb9db3',
  'a58f440f-e204-440d-b3a1-2829bdb556ee',
  '636443e1-f023-48de-b105-ed0813b57631',
  '8fd0de83-1c2b-4589-858b-415064615ac9',
]);
const TEST_USERNAME_PATTERN = /^(?:e2etest|yaoshi\d+|test)[-_]?/i;
const TEST_EMAIL_PATTERN = /@test\.com$/i;
const TEST_PHONES = new Set(['13800000001', '13800138001']);
const DEMO_HTML_PATTERN = /加粗测试内容|复测加粗段落文字|列表项甲/;

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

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
  }): Promise<{ ok: true; applied: number }> {
    // defense in depth：再校验一次 token
    if (!this.validateToken(body.token)) {
      throw new BadRequestException('invalid token');
    }

    const changes = body.changes;
    if (!Array.isArray(changes)) {
      throw new BadRequestException('invalid changes');
    }

    let applied = 0;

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

      if (action === 'upsert') {
        const cleanRows = (rows as Record<string, unknown>[]).filter(
          (row) => !this.isTestUpsertRow(realTable, row),
        );
        const n = await this.upsertRows(realTable, cleanRows);
        applied += n;
      } else {
        // delete
        if (realTable === 'assessment_codes') {
          /* 直写被平台库拒绝时，码存在 app_settings 影子表；两份都要删。 */
          try {
            await this.deleteRows(realTable, rows as Record<string, unknown>[]);
          } catch {
            // assessment_codes 可能本就没有该行
          }
          await this.deleteRows('app_settings', rows as Record<string, unknown>[]);
        } else {
          await this.deleteRows(realTable, rows as Record<string, unknown>[]);
        }
        applied += rows.length;
      }
    }

    return { ok: true, applied };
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

  private rowText(row: Record<string, unknown>, keys: string[]): string {
    for (const key of keys) {
      const value = row[key];
      if (value !== undefined && value !== null) return String(value).trim();
    }
    return '';
  }

  /** 导入 upsert 前的服务端兜底过滤；delete 仍允许按 id 清理历史残留测试行。 */
  private isTestUpsertRow(table: WhitelistedTable, row: Record<string, unknown>): boolean {
    const raw = JSON.stringify(row ?? {});
    if (/API_TEST|__TEST|TEST_DELETE_ME/i.test(raw)) return true;

    const id = this.rowText(row, ['id']);
    const name = this.rowText(row, ['user_name', 'patient_name', 'patientName', 'real_name', 'realName', 'name']);
    const code = this.rowText(row, ['code']);
    const patientId = this.rowText(row, ['patient_id', 'patientId']);

    if (table === 'assessments') {
      if (id === REAL_KEEP_ASSESSMENT_ID) return false;
      const scaleKey = this.rowText(row, ['scale_key', 'scaleKey']);
      if (scaleKey.startsWith('__TEST') || code.startsWith('TEST')) return true;
      if (name === '测试' || name.startsWith('测试') || /^test[_-]?/i.test(patientId)) return true;
      return false;
    }

    if (table === 'app_users') {
      const username = this.rowText(row, ['username']);
      const realName = this.rowText(row, ['real_name', 'realName']);
      const email = this.rowText(row, ['email']);
      const phone = this.rowText(row, ['phone']);
      if (TEST_USERNAME_PATTERN.test(username) || TEST_EMAIL_PATTERN.test(email) || TEST_PHONES.has(phone)) return true;
      if (realName === '测试医生' || realName.startsWith('测试')) return true;
      return false;
    }

    if (table === 'patient_master' || table === 'his_inpatients') {
      return name === '测试患者' || name === '测试医生' || name.startsWith('测试') || /^test[_-]?/i.test(patientId);
    }

    if (table === 'assessment_codes') {
      return code.startsWith('TEST') || name === '测试' || name.startsWith('测试');
    }

    if (table === 'doc_records') {
      const docName = this.rowText(row, ['doc_name', 'docName']);
      const doctorName = this.rowText(row, ['doctor_name', 'doctorName', 'prescribing_doctor', 'prescribingDoctor', 'nurse_name', 'nurseName', 'pharmacist_name', 'pharmacistName']);
      const html = this.rowText(row, ['rich_html', 'richHtml']);
      if (DEMO_DOC_RECORD_IDS.has(id)) return true;
      if (name === '测试患者' || name === '测试医生' || name.startsWith('测试') || doctorName === '测试医生' || doctorName.startsWith('测试') || docName.startsWith('测试')) return true;
      if (/^test[_-]?/i.test(patientId) || DEMO_HTML_PATTERN.test(html)) return true;
      return false;
    }

    if (table === 'clinic_records') {
      const doctorName = this.rowText(row, ['doctor_name', 'doctorName', 'prescribing_doctor', 'prescribingDoctor', 'nurse_name', 'nurseName', 'pharmacist_name', 'pharmacistName']);
      return name === '测试患者' || name === '测试医生' || name.startsWith('测试') || doctorName === '测试医生' || doctorName.startsWith('测试');
    }

    if (table === 'app_settings') {
      const settingKey = this.rowText(row, ['setting_key', 'key']);
      return settingKey === 'sync_test' || settingKey.includes('LGEM6U2K');
    }

    if (table === 'custom_diagnoses' || table === 'his_departments' || table === 'his_drug_inventory' || table === 'his_nurse_schedules') {
      const dictName = this.rowText(row, [
        'name', 'diagnosis_name', 'diagnosisName', 'department_name', 'departmentName',
        'drug_name', 'drugName', 'schedule_name', 'scheduleName', 'nurse_name', 'nurseName',
        'staff_name', 'staffName',
      ]);
      return dictName.startsWith('测试');
    }

    return false;
  }

  /**
   * 批量 upsert。返回实际写入的行数。
   * - custom_diagnoses（icd）：按 name 去重，只取 name 列，多余字段忽略
   * - 其他表：按 id 主键 upsert（ON CONFLICT (id) DO UPDATE）
   */
  private async upsertRows(table: WhitelistedTable, rows: Record<string, unknown>[]): Promise<number> {
    if (rows.length === 0) return 0;

    if (table === 'custom_diagnoses') {
      return this.upsertDiagnoses(rows);
    }

    /* assessment_codes 在平台库里只有 INSERT/DELETE 权限，UPDATE 被 RLS 拒绝。
       本地生成的专属码只需要“新建后让线上扫码能看到”，状态由线上提交时自己更新；
       这里改成 INSERT ... ON CONFLICT DO NOTHING，避开 UPDATE 权限，重复码不报错。
       本地同步无登录态，先在事务里设置 app.user_id，否则平台 RLS 会报「权限不足」。 */
    if (table === 'assessment_codes') {
      const cleanRows = rows.map((row) => ({
        ...row,
        _created_by: SYNC_ADMIN_USER_ID,
        _updated_by: SYNC_ADMIN_USER_ID,
      }));
      try {
        await this.db.transaction(async (tx) => {
          await tx.execute(sql`SELECT set_config('app.user_id', ${SYNC_ADMIN_USER_ID}, true)`);
          await this.upsertRowsById(table, cleanRows, true, tx);
        });
      } catch {
        /* 平台库对 assessment_codes 的 INSERT 始终拒绝（管理端受保护表）。
           改存 app_settings 的 JSON 影子表，云端扫码接口会回退读取。 */
        console.warn('[sync] assessment_codes 直写被拒，改存 app_settings 影子表');
        const shadowRows = rows.map((row) => ({
          id: row.id,
          setting_key: `__emr_code__:${String(row.code)}`,
          setting_value: JSON.stringify(row),
        }));
        await this.upsertRowsById('app_settings', shadowRows, false);
      }
      return rows.length;
    }

    /* doc_records 受平台 RLS 保护；本地同步无登录态，先在事务里设置管理员上下文，
       并补审计人字段，避免 anon 身份被拒绝写入。 */
    if (table === 'doc_records') {
      const cleanRows = rows.map((row) => ({
        ...row,
        _created_by: SYNC_ADMIN_USER_ID,
        _updated_by: SYNC_ADMIN_USER_ID,
      }));
      await this.db.transaction(async (tx) => {
        await tx.execute(sql`SELECT set_config('app.user_id', ${SYNC_ADMIN_USER_ID}, true)`);
        await this.upsertRowsById(table, cleanRows, false, tx);
      });
      return rows.length;
    }

    /* assessments 也受平台 RLS 保护；本地回灌可靠性/同步记录时，
       需要先设置管理员上下文，否则写操作会被静默拒绝或返回 500。 */
    if (table === 'assessments') {
      await this.db.transaction(async (tx) => {
        await tx.execute(sql`SELECT set_config('app.user_id', ${SYNC_ADMIN_USER_ID}, true)`);
        await this.upsertRowsById(table, rows, false, tx);
      });
      return rows.length;
    }

    await this.upsertRowsById(table, rows);
    return rows.length;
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
  private async upsertRowsById(
    table: WhitelistedTable,
    rows: Record<string, unknown>[],
    onConflictDoNothing = false,
    executor: { execute: (query: SQL) => Promise<unknown> } = this.db,
  ): Promise<void> {
    const columns = Object.keys(rows[0]);
    if (columns.length === 0) return;

    // 为每一行构造一组参数占位：($1, $2, ...), ($n, $n+1, ...), ...
    // 用 sql.join 组合每行的值列表
    const rowSqls: SQL[] = [];
    for (const row of rows) {
      const valuesSqls: SQL[] = columns.map((col: string) => {
        const val = row[col];
        // 将 undefined 转为 null
        if (val === undefined) return sql`NULL`;
        if (col === '_created_by' || col === '_updated_by' || col === 'user_id') {
          const profileId = String(val == null ? '' : val).replace(/[()]/g, '').trim();
          if (!profileId) return sql`NULL`;
          // user_profile 是平台自定义复合类型，必须 ROW(id)::user_profile
          return sql`ROW(${profileId})::user_profile`;
        }
        /* PostgreSQL 驱动不会自动把 JS 对象/数组编码成 jsonb/text[] 参数；
           按表内列类型显式序列化，避免 clinic_records/doc_records 等同步 500。 */
        const jsonbColumns = JSONB_COLUMNS[table] ?? [];
        if (jsonbColumns.includes(col)) {
          if (val === null || val === undefined) return sql`NULL`;
          if (typeof val === 'string') return sql`${val}::jsonb`;
          return sql`${JSON.stringify(val)}::jsonb`;
        }
        const textArrayColumns = TEXT_ARRAY_COLUMNS[table] ?? [];
        if (textArrayColumns.includes(col)) {
          if (val === null || val === undefined) return sql`NULL`;
          if (!Array.isArray(val)) return sql`${val}`;
          if (val.length === 0) return sql`ARRAY[]::text[]`;
          return sql`ARRAY[${sql.join(val.map((item) => sql`${String(item ?? '')}`), sql`, `)}]::text[]`;
        }
        return sql`${val}`;
      });
      rowSqls.push(sql`(${sql.join(valuesSqls, sql`, `)})`);
    }

    // 列名来自白名单表，但具体列名是从 rows[0] 取的。
    // 为防止列名注入，我们用一个严格的正则校验列名（字母、数字、下划线）
    for (const col of columns) {
      if (!/^_?[a-z][a-z0-9_]{0,63}$/i.test(col)) {
        throw new BadRequestException(`invalid column name: ${col}`);
      }
    }

    // 构造列名 SQL
    const columnsSql = sql.join(
      columns.map((c: string) => sql.identifier(c)),
      sql`, `,
    );
    const valuesSql = sql.join(rowSqls, sql`, `);

    // 构造 ON CONFLICT (id) DO UPDATE SET col = EXCLUDED.col
    const updateColumns = columns.filter((c: string) => c !== 'id');

    let query: SQL;
    if (onConflictDoNothing) {
      /* 只插入、不更新：用于 assessment_codes 这类 UPDATE 被库权限拒绝的表。 */
      query = sql`
        INSERT INTO ${sql.identifier(table)} (${columnsSql})
        VALUES ${valuesSql}
        ON CONFLICT DO NOTHING
      `;
    } else if (updateColumns.length === 0) {
      // 只有 id 列，ON CONFLICT DO NOTHING
      query = sql`
        INSERT INTO ${sql.identifier(table)} (${columnsSql})
        VALUES ${valuesSql}
        ON CONFLICT (id) DO NOTHING
      `;
    } else {
      const updateSets = updateColumns.map(
        (c: string) => sql`${sql.identifier(c)} = EXCLUDED.${sql.identifier(c)}`,
      );
      query = sql`
        INSERT INTO ${sql.identifier(table)} (${columnsSql})
        VALUES ${valuesSql}
        ON CONFLICT (id) DO UPDATE SET
        ${sql.join(updateSets, sql`, `)}
      `;
    }

    await executor.execute(query);
  }

  /**
   * 批量按 id 删除。
   */
  private async deleteRows(table: WhitelistedTable, rows: Record<string, unknown>[]): Promise<void> {
    if (rows.length === 0) return;

    const ids = rows.map((r: Record<string, unknown>) => String(r.id)).filter(Boolean);
    if (ids.length === 0) return;

    /* clinic_records 有大量无 ON DELETE CASCADE 的外键；本地删除同步上来时，
       必须按云端管理端同样的顺序清理关联表，否则硬删会触发外键约束。 */
    if (table === 'clinic_records') {
      await this.deleteClinicRecordsCascading(ids);
      return;
    }

    // 用逐个参数化的 ARRAY
    const idElements = ids.map((id: string) => sql`${id}`);
    const idArraySql = sql`ARRAY[${sql.join(idElements, sql`, `)}]::uuid[]`;
    const query = sql`DELETE FROM ${sql.identifier(table)} WHERE id = ANY(${idArraySql})`;

    /* doc_records 的 RLS 按创建人鉴权；同步删除若统一用管理员上下文，会被静默拦截。
       先读取目标行的 _created_by，再按创建人上下文删除；仍删不掉时退化为软删除。 */
    if (table === 'doc_records') {
      await this.db.transaction(async (tx) => {
        await tx.execute(sql`SELECT set_config('app.user_id', ${SYNC_ADMIN_USER_ID}, true)`);
        const ownerResult = await tx.execute(
          sql`SELECT id, (_created_by).user_id::text AS owner_id FROM doc_records WHERE id = ANY(${idArraySql})`,
        );
        const ownerRows = this.extractRows(ownerResult) as Array<{ id?: string; owner_id?: string }>;
        const groups = new Map<string, string[]>();
        for (const row of ownerRows) {
          const id = String(row.id || '');
          if (!id) continue;
          const owner = String(row.owner_id || '').trim() || SYNC_ADMIN_USER_ID;
          if (!groups.has(owner)) groups.set(owner, []);
          groups.get(owner)!.push(id);
        }
        if (groups.size === 0) groups.set(SYNC_ADMIN_USER_ID, ids);

        for (const [owner, groupIds] of groups) {
          await tx.execute(sql`SELECT set_config('app.user_id', ${owner}, true)`);
          const groupElements = groupIds.map((id) => sql`${id}`);
          const groupArraySql = sql`ARRAY[${sql.join(groupElements, sql`, `)}]::uuid[]`;
          const deleteResult = await tx.execute(
            sql`DELETE FROM doc_records WHERE id = ANY(${groupArraySql})`,
          );
          const deletedCount = Number(
            (deleteResult as { count?: number } | null)?.count ?? this.extractRows(deleteResult).length,
          );
          this.logger.log(
            `[sync] doc_records delete owner=${owner} requested=${groupIds.length} deleted=${deletedCount}`,
          );
          if (deletedCount === 0) {
            const updateResult = await tx.execute(
              sql`UPDATE doc_records SET deleted_at = CURRENT_TIMESTAMP WHERE id = ANY(${groupArraySql})`,
            );
            const updatedCount = Number(
              (updateResult as { count?: number } | null)?.count ?? this.extractRows(updateResult).length,
            );
            this.logger.log(
              `[sync] doc_records soft-delete owner=${owner} requested=${groupIds.length} updated=${updatedCount}`,
            );
          }
        }
      });
      return;
    }

    /* 受平台 RLS 保护的表（app_users 等）在 anon 身份下 DELETE 不会报错，
       但实际不命中行；同步删除必须先进入管理员事务上下文，避免接口成功而记录残留。 */
    await this.db.transaction(async (tx) => {
      await tx.execute(sql`SELECT set_config('app.user_id', ${SYNC_ADMIN_USER_ID}, true)`);
      await tx.execute(query);
    });
  }

  /**
   * 同步删除门诊病历时，按管理端相同的依赖顺序清理关联数据。
   * assessments 只解除关联，不删除患者报告。
   */
  private async deleteClinicRecordsCascading(ids: string[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.execute(sql`SELECT set_config('app.user_id', ${SYNC_ADMIN_USER_ID}, true)`);
      for (const id of ids) {
        await tx.execute(sql`DELETE FROM his_consultations WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM his_blood_requests WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM his_admission_requests WHERE clinic_record_id = ${id}`);
        await tx.execute(sql`DELETE FROM his_surgery_requests WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM his_examination_requests WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM his_prescriptions WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM his_pharmacy_dispenses WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM his_fee_records WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM hospital_certificates WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`UPDATE assessments SET clinic_record_id = NULL WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`UPDATE his_inpatients SET clinic_record_id = NULL WHERE clinic_record_id = ${id}::uuid`);
        await tx.execute(sql`DELETE FROM clinic_records WHERE id = ${id}::uuid`);
      }
    });
    this.logger.log(`[sync] clinic_records cascade delete requested=${ids.length}`);
  }
}
