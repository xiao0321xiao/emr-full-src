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
  /* 门诊/住院开出的处方（含药品明细）与电子住院证：本地医生工作站开的单子必须能上云，
     患者端「我的处方」「电子住院证」才看得到；云端开的也要能拉到本地各台电脑。 */
  'his_prescriptions',
  'his_prescription_items',
  'hospital_certificates',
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
  inpatients: {
    tableLabel: 'his_inpatients',
    importTableName: 'his_inpatients',
    buildQuery: () => sql`SELECT * FROM his_inpatients`,
  },
  /* 处方主表与药品明细：tableLabel 用业务名，本地同步层据此落到 his_prescriptions.json；
     importTableName 才是真实物理表，import 时用它写入。 */
  prescriptions: {
    tableLabel: 'prescriptions',
    importTableName: 'his_prescriptions',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM his_prescriptions WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM his_prescriptions ORDER BY _created_at`,
  },
  prescription_items: {
    tableLabel: 'prescription_items',
    importTableName: 'his_prescription_items',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM his_prescription_items WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM his_prescription_items ORDER BY _created_at`,
  },
  hospital_certificates: {
    tableLabel: 'hospital_certificates',
    importTableName: 'hospital_certificates',
    buildQuery: (sinceIso) =>
      sinceIso
        ? sql`SELECT * FROM hospital_certificates WHERE _updated_at > ${sinceIso} ORDER BY _created_at`
        : sql`SELECT * FROM hospital_certificates ORDER BY _created_at`,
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
      let rows = this.extractRows(result);
      if (key === 'icd') rows = await this.decorateDiagnoses(rows);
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
        const n = await this.upsertRows(realTable, rows as Record<string, unknown>[]);
        applied += n;
      } else {
        // delete
        await this.deleteRows(realTable, rows as Record<string, unknown>[]);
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
      let rows = this.extractRows(result);
      if (key === 'icd') rows = await this.decorateDiagnoses(rows);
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
  private async upsertRows(table: WhitelistedTable, rows: Record<string, unknown>[]): Promise<number> {
    if (rows.length === 0) return 0;

    if (table === 'custom_diagnoses') {
      return this.upsertDiagnoses(rows);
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
    type DiagMeta = { code: string; createdByName: string; department: string | null };
    const byName = new Map<string, DiagMeta>();
    for (const row of rows) {
      const rawName = row.name;
      if (typeof rawName !== 'string') continue;
      const name = rawName.trim();
      if (!name) continue;
      const prev = byName.get(name);
      const code = row.code != null ? String(row.code).trim() : '';
      const byRaw = row.created_by_name != null ? row.created_by_name : row.createdByName;
      const byNameValue = byRaw != null ? String(byRaw).trim() : '';
      const deptRaw = row.department != null ? String(row.department).trim() : '';
      byName.set(name, {
        code: code || (prev ? prev.code : ''),
        createdByName: byNameValue || (prev ? prev.createdByName : ''),
        department: deptRaw || (prev ? prev.department : null),
      });
    }
    const names = Array.from(byName.keys());
    if (names.length === 0) return 0;

    const nameElements = names.map((n: string) => sql`${n}`);
    const nameArraySql = sql`ARRAY[${sql.join(nameElements, sql`, `)}]::text[]`;

    const existingResult = await this.db.execute(
      sql`SELECT id, name FROM custom_diagnoses WHERE name = ANY(${nameArraySql})`,
    );
    const existingRows = this.extractRows(existingResult) as Array<{ id: string; name: string }>;
    const existingNames = new Set(existingRows.map((r: { name: string }) => r.name));

    const newNames = names.filter((n: string) => !existingNames.has(n));
    if (newNames.length > 0) {
      const valueSqls = newNames.map((n: string) => {
        const meta = byName.get(n);
        const dept = meta && meta.department ? sql`${meta.department}` : sql`NULL`;
        /* 本地部署版同步上来的诊断没有云端账号：不写 _created_by（列类型是账号 uuid），
           添加医生姓名统一记在 app_settings 覆盖表里 */
        return sql`(${sql`${n}`}, ${dept})`;
      });
      await this.db.execute(sql`
        INSERT INTO custom_diagnoses (name, department)
        VALUES ${sql.join(valueSqls, sql`, `)}
      `);
    }

    /* 编码与添加医生姓名重新按 name 回查 id 后写入 app_settings（custom_diagnoses 没有这两列） */
    const idResult = await this.db.execute(
      sql`SELECT id, name FROM custom_diagnoses WHERE name = ANY(${nameArraySql})`,
    );
    const idRows = this.extractRows(idResult) as Array<{ id: string; name: string }>;
    if (idRows.length === 0) return names.length;

    const codes = await this.readSettingJson('clinic_custom_diagnosis_codes');
    const metaMap = await this.readSettingJson('clinic_custom_diagnosis_meta');
    let codeChanged = false;
    let metaChanged = false;
    for (const item of idRows) {
      const meta = byName.get(item.name);
      if (!meta) continue;
      if (meta.code && codes[item.id] !== meta.code) {
        codes[item.id] = meta.code;
        codeChanged = true;
      }
      if (meta.createdByName) {
        const prev = (metaMap[item.id] && typeof metaMap[item.id] === 'object') ? metaMap[item.id] : {};
        if (prev.createdByName !== meta.createdByName) {
          metaMap[item.id] = Object.assign({}, prev, { createdByName: meta.createdByName });
          metaChanged = true;
        }
      }
    }
    if (codeChanged) await this.writeSettingJson('clinic_custom_diagnosis_codes', codes);
    if (metaChanged) await this.writeSettingJson('clinic_custom_diagnosis_meta', metaMap);

    return names.length;
  }

  /** 读取 app_settings 里某个 JSON 配置（自定义诊断的编码表 / 添加医生表都放这里） */
  private async readSettingJson(key: string): Promise<Record<string, any>> {
    try {
      const result = await this.db.execute(
        sql`SELECT setting_value FROM app_settings WHERE setting_key = ${key} LIMIT 1`,
      );
      const rows = this.extractRows(result) as Array<{ setting_value?: string }>;
      if (!rows.length) return {};
      const parsed = JSON.parse(rows[0].setting_value || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  private async writeSettingJson(key: string, value: Record<string, any>): Promise<void> {
    const text = JSON.stringify(value || {});
    const updated = await this.db.execute(sql`
      UPDATE app_settings SET setting_value = ${text}, _updated_at = CURRENT_TIMESTAMP
      WHERE setting_key = ${key}
      RETURNING id
    `);
    const touched = this.extractRows(updated);
    if (touched.length > 0) return;
    await this.db.execute(sql`
      INSERT INTO app_settings (setting_key, setting_value) VALUES (${key}, ${text})
    `);
  }

  /** 导出诊断时把编码和添加医生姓名拼回行里，本地端才能显示「编码」和「哪位医生添加的」 */
  private async decorateDiagnoses(rows: unknown[]): Promise<unknown[]> {
    const list = Array.isArray(rows) ? (rows as Array<Record<string, unknown>>) : [];
    if (!list.length) return list;
    const codes = await this.readSettingJson('clinic_custom_diagnosis_codes');
    const metaMap = await this.readSettingJson('clinic_custom_diagnosis_meta');
    const creatorIds = Array.from(
      new Set(list.map((r) => String(r._created_by || '')).filter((id) => id && id !== 'system')),
    );
    const nameById = new Map<string, string>();
    if (creatorIds.length) {
      try {
        const elems = creatorIds.map((id) => sql`${id}`);
        const res = await this.db.execute(sql`
          SELECT id, real_name, username FROM app_users WHERE id = ANY(ARRAY[${sql.join(elems, sql`, `)}]::uuid[])
        `);
        (this.extractRows(res) as Array<{ id: string; real_name?: string; username?: string }>).forEach((u) => {
          const nm = String(u.real_name || u.username || '').trim();
          if (nm) nameById.set(u.id, nm);
        });
      } catch {
        /* 解析不到名字不影响导出 */
      }
    }
    return list.map((row) => {
      const id = String(row.id || '');
      const meta = (metaMap[id] && typeof metaMap[id] === 'object') ? metaMap[id] : {};
      const creatorName = String(meta.createdByName || nameById.get(String(row._created_by || '')) || '').trim();
      return Object.assign({}, row, {
        code: codes[id] || '',
        created_by_name: creatorName,
      });
    });
  }

  /**
   * 按 id 主键批量 upsert（通用逻辑）。动态取第一行的 keys 作为列名，使用 ON CONFLICT (id) DO UPDATE。
   * 所有值通过参数化传入。
   */
  private async upsertRowsById(table: WhitelistedTable, rows: Record<string, unknown>[]): Promise<void> {
    /* 列名取整批所有行的并集：只按 rows[0] 取列时，后面行多出来的字段（如某张处方
       有 paid_at、第一张没有）会被静默丢成 NULL，表现为“推成功但云端少字段”。 */
    const columnSet = new Set<string>();
    for (const row of rows) {
      Object.keys(row || {}).forEach((col) => columnSet.add(col));
    }
    const columns = Array.from(columnSet);
    if (columns.length === 0) return;

    // 为每一行构造一组参数占位：($1, $2, ...), ($n, $n+1, ...), ...
    // 用 sql.join 组合每行的值列表
    const rowSqls: SQL[] = [];
    for (const row of rows) {
      const valuesSqls: SQL[] = columns.map((col: string) => {
        const val = row[col];
        // 将 undefined 转为 null
        if (val === undefined) return sql`NULL`;
        return sql`${val}`;
      });
      rowSqls.push(sql`(${sql.join(valuesSqls, sql`, `)})`);
    }

    // 列名来自白名单表，但具体列名是从 rows[0] 取的。
    // 为防止列名注入，我们用一个严格的正则校验列名（字母、数字、下划线）
    for (const col of columns) {
      if (!/^[a-z][a-z0-9_]{0,63}$/i.test(col)) {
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
    if (updateColumns.length === 0) {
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

    await this.db.execute(query);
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
