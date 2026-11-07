import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, ilike, or, and, sql } from 'drizzle-orm';
import { patientMaster, patientReassignLogs, docRecords } from '@server/database/schema';
import type {
  PatientMaster,
  PatientMatchRequest,
  PatientMatchResponse,
  PatientCreateRequest,
  PatientHistoryItem,
  PatientHistoryResponse,
  PatientReassignRequest,
  PatientReassignLog,
} from '@shared/api.interface';

function extractPostgresErrorCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth += 1) {
    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === 'string') return code;
    current = cause;
  }
  return undefined;
}

const DOC_TYPE_CODE_MAP: Record<string, string> = {
  '入院记录': 'RY01',
  '首次病程记录': 'BY01',
  '日常病程记录': 'BY02',
  '上级医师查房记录': 'BY03',
  '疑难病例讨论记录': 'BY04',
  '术前小结': 'SS01',
  '术前讨论记录': 'SS02',
  '手术记录': 'SS03',
  '术后首次病程记录': 'SS04',
  '麻醉记录': 'MZ01',
  '会诊记录': 'HZ01',
  '转科记录': 'ZK01',
  '出院记录': 'CY01',
  '死亡记录': 'SW01',
  '门诊病历': 'MZ02',
  '急诊病历': 'JZ01',
  '同意书': 'TY01',
  'consent': 'TY01',
  '手术申请': 'SSSQ',
  '检查申请': 'JCSQ',
  '检验申请': 'JYSQ',
  'assessment': 'LB01',
  '量表': 'LB01',
  '病案首页': 'BA01',
  '长期医嘱': 'YZ01',
  '临时医嘱': 'YZ02',
  '体温单': 'TWD1',
  '护理记录': 'HL01',
  '住院证': 'ZYZ1',
};

function getDocTypeCode(docTypeCode: string): string {
  if (/^[A-Z]{2}\d{2}$/.test(docTypeCode)) {
    return docTypeCode;
  }
  for (const [keyword, code] of Object.entries(DOC_TYPE_CODE_MAP)) {
    if (docTypeCode.includes(keyword)) {
      return code;
    }
  }
  return 'QT01';
}

function getDocCategory(docId: string): string {
  const inpatientKeywords = [
    '入院记录', '首次病程记录', '日常病程记录', '上级医师查房记录',
    '疑难病例讨论记录', '术前小结', '术前讨论记录', '手术记录',
    '术后首次病程记录', '麻醉记录', '会诊记录', '转科记录',
    '出院记录', '死亡记录',
  ];
  const outpatientKeywords = ['门诊病历', '急诊病历', '模拟门诊病历'];
  const consentKeywords = ['同意书', 'consent'];
  const surgeryKeywords = ['手术申请'];
  const examKeywords = ['检查申请', '检验申请'];
  const scaleKeywords = ['assessment', '量表'];
  const medicalRecordKeywords = ['病案首页'];
  const orderKeywords = ['长期医嘱', '临时医嘱'];
  const nursingKeywords = ['体温单', '护理记录'];
  const admissionKeywords = ['住院证'];

  if (inpatientKeywords.some((k: string) => docId.includes(k))) return '住院文书';
  if (outpatientKeywords.some((k: string) => docId.includes(k))) return '门诊文书';
  if (consentKeywords.some((k: string) => docId.includes(k))) return '知情同意';
  if (surgeryKeywords.some((k: string) => docId.includes(k))) return '手术麻醉';
  if (examKeywords.some((k: string) => docId.includes(k))) return '检查检验';
  if (scaleKeywords.some((k: string) => docId.includes(k))) return '量表报告';
  if (medicalRecordKeywords.some((k: string) => docId.includes(k))) return '病案首页';
  if (orderKeywords.some((k: string) => docId.includes(k))) return '医嘱单';
  if (nursingKeywords.some((k: string) => docId.includes(k))) return '护理文书';
  if (admissionKeywords.some((k: string) => docId.includes(k))) return '住院证';
  return '其他';
}

@Injectable()
export class PatientService {
  private readonly logger = new Logger(PatientService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async matchPatient(dto: PatientMatchRequest): Promise<PatientMatchResponse> {
    // 1. 身份证号精确匹配
    if (dto.idCard) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(eq(patientMaster.idCard, dto.idCard))
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '身份证号匹配',
        };
      }
    }

    // 2. 门诊号匹配
    if (dto.outpatientNo) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(sql`${patientMaster.outpatientNos} @> ARRAY[${dto.outpatientNo}]::text[]`)
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '门诊号匹配',
        };
      }
    }

    // 3. 住院号匹配
    if (dto.inpatientNo) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(sql`${patientMaster.inpatientNos} @> ARRAY[${dto.inpatientNo}]::text[]`)
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '住院号匹配',
        };
      }
    }

    // 4. 手机号精确匹配
    if (dto.phone) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(eq(patientMaster.phone, dto.phone))
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '手机号匹配',
        };
      }
    }

    // 5. 姓名+性别+年龄同时匹配
    if (dto.name && dto.gender && dto.age) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(
          and(
            eq(patientMaster.name, dto.name),
            eq(patientMaster.gender, dto.gender),
            eq(patientMaster.age, dto.age),
          ),
        )
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '姓名+性别+年龄匹配',
        };
      }
    }

    return { patient: null, matched: false, matchReason: '' };
  }

  async createPatient(dto: PatientCreateRequest): Promise<PatientMaster> {
    const matchResult = await this.matchPatient(dto);

    if (matchResult.matched && matchResult.patient) {
      // 合并更新
      const existing = matchResult.patient;
      const patch: Record<string, unknown> = {};

      if (dto.name) patch.name = dto.name;
      if (dto.gender) patch.gender = dto.gender;
      if (dto.age) patch.age = dto.age;
      if (dto.phone) patch.phone = dto.phone;
      if (dto.email) patch.email = dto.email;
      if (dto.idCard) patch.idCard = dto.idCard;

      // 合并门诊号
      if (dto.outpatientNo && !existing.outpatientNos.includes(dto.outpatientNo)) {
        const newOutpatientNos = [...existing.outpatientNos, dto.outpatientNo];
        patch.outpatientNos = newOutpatientNos;
      }

      // 合并住院号
      if (dto.inpatientNo && !existing.inpatientNos.includes(dto.inpatientNo)) {
        const newInpatientNos = [...existing.inpatientNos, dto.inpatientNo];
        patch.inpatientNos = newInpatientNos;
      }

      if (Object.keys(patch).length > 0) {
        patch.updatedAt = new Date();
        const [updated] = await this.db
          .update(patientMaster)
          .set(patch)
          .where(eq(patientMaster.patientKey, existing.patientKey))
          .returning();
        return this.toPatientMaster(updated);
      }

      return existing;
    }

    // 新建记录
    const patientKey = this.generatePatientKey();
    try {
      const [row] = await this.db
        .insert(patientMaster)
        .values({
          patientKey,
          name: dto.name,
          gender: dto.gender ?? null,
          age: dto.age ?? null,
          phone: dto.phone ?? null,
          email: dto.email ?? null,
          idCard: dto.idCard ?? null,
          outpatientNos: dto.outpatientNo ? [dto.outpatientNo] : [],
          inpatientNos: dto.inpatientNo ? [dto.inpatientNo] : [],
          extra: null,
        })
        .returning();
      return this.toPatientMaster(row);
    } catch (error: unknown) {
      const code = extractPostgresErrorCode(error);
      if (code === '23505') {
        // 唯一冲突，重试一次匹配
        const retryResult = await this.matchPatient(dto);
        if (retryResult.matched && retryResult.patient) {
          return retryResult.patient;
        }
        throw new ConflictException('患者主索引创建冲突');
      }
      throw error;
    }
  }

  async getPatient(patientKey: string): Promise<PatientMaster> {
    const [row] = await this.db
      .select()
      .from(patientMaster)
      .where(eq(patientMaster.patientKey, patientKey))
      .limit(1);
    if (!row) {
      throw new NotFoundException('患者不存在');
    }
    return this.toPatientMaster(row);
  }

  async searchPatients(keyword: string): Promise<PatientMaster[]> {
    if (!keyword || keyword.trim().length === 0) {
      return [];
    }
    const pattern = `%${keyword}%`;
    const rows = await this.db
      .select()
      .from(patientMaster)
      .where(
        or(
          ilike(patientMaster.name, pattern),
          ilike(patientMaster.phone, pattern),
          ilike(patientMaster.idCard, pattern),
          sql`array_to_string(${patientMaster.outpatientNos}, ',') ilike ${pattern}`,
          sql`array_to_string(${patientMaster.inpatientNos}, ',') ilike ${pattern}`,
        ),
      )
      .orderBy(desc(patientMaster.updatedAt))
      .limit(50);

    return rows.map((row) => this.toPatientMaster(row));
  }

  async getPatientHistory(patientKey: string): Promise<PatientHistoryResponse> {
    const patient = await this.getPatient(patientKey);

    const rows = await this.db
      .select()
      .from(docRecords)
      .where(
        and(
          eq(docRecords.patientKey, patientKey),
          sql`${docRecords.status} != 'draft'`,
          sql`${docRecords.formData} is not null`,
          sql`${docRecords.formData} != '{}'::jsonb`,
        ),
      )
      .orderBy(desc(docRecords.updatedAt));

    const items: PatientHistoryItem[] = rows.map((row) => ({
      id: row.id,
      docId: row.docId,
      docName: row.docName,
      docCategory: getDocCategory(row.docName),
      mrNo: row.mrNo ?? undefined,
      patientName: row.patientName ?? undefined,
      doctorName: row.doctorName ?? undefined,
      status: row.status,
      pageCount: 1,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));

    return { patient, items };
  }

  async generateMrNo(docTypeCode: string): Promise<string> {
    const typeCode = getDocTypeCode(docTypeCode);
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}${mm}${dd}`;
    const prefix = `MR-${typeCode}-${dateStr}-`;
    const pattern = `${prefix}%`;

    const rows = await this.db
      .select({ mrNo: docRecords.mrNo })
      .from(docRecords)
      .where(sql`${docRecords.mrNo} like ${pattern}`)
      .orderBy(desc(docRecords.mrNo))
      .limit(1);

    let seq = 1;
    if (rows.length > 0 && rows[0].mrNo) {
      const lastSeqStr = rows[0].mrNo.slice(prefix.length);
      const lastSeq = parseInt(lastSeqStr, 10);
      if (!isNaN(lastSeq)) {
        seq = lastSeq + 1;
      }
    }

    const seqStr = String(seq).padStart(4, '0');
    return `${prefix}${seqStr}`;
  }

  async reassignPatient(dto: PatientReassignRequest, operator?: string): Promise<void> {
    if (dto.oldPatientKey === dto.newPatientKey) {
      throw new BadRequestException('新患者与原患者相同，无需改绑');
    }

    await this.db.transaction(async (tx) => {
      // 校验两个 patientKey 都存在
      const [oldPatient] = await tx
        .select({ patientKey: patientMaster.patientKey })
        .from(patientMaster)
        .where(eq(patientMaster.patientKey, dto.oldPatientKey))
        .limit(1);
      if (!oldPatient) {
        throw new NotFoundException('原患者不存在');
      }

      const [newPatient] = await tx
        .select({ patientKey: patientMaster.patientKey })
        .from(patientMaster)
        .where(eq(patientMaster.patientKey, dto.newPatientKey))
        .limit(1);
      if (!newPatient) {
        throw new NotFoundException('新患者不存在');
      }

      // 查出 doc_records 记录
      const [record] = await tx
        .select()
        .from(docRecords)
        .where(eq(docRecords.id, dto.recordId))
        .limit(1);
      if (!record) {
        throw new NotFoundException('文书记录不存在');
      }

      // 更新 doc_records.patient_key
      const updated = await tx
        .update(docRecords)
        .set({
          patientKey: dto.newPatientKey,
          updatedAt: new Date(),
        })
        .where(eq(docRecords.id, dto.recordId))
        .returning({ id: docRecords.id });
      if (updated.length === 0) {
        throw new NotFoundException('文书记录更新失败');
      }

      // 写入 patient_reassign_logs
      await tx.insert(patientReassignLogs).values({
        recordId: dto.recordId,
        docId: record.docId,
        docName: record.docName,
        oldPatientKey: dto.oldPatientKey,
        newPatientKey: dto.newPatientKey,
        operator: operator ?? null,
        remark: dto.remark ?? null,
      });
    });
  }

  async listReassignLogs(recordId?: string): Promise<PatientReassignLog[]> {
    const rows = recordId
      ? await this.db
          .select()
          .from(patientReassignLogs)
          .where(eq(patientReassignLogs.recordId, recordId))
          .orderBy(desc(patientReassignLogs.createdAt))
      : await this.db
          .select()
          .from(patientReassignLogs)
          .orderBy(desc(patientReassignLogs.createdAt));

    return rows.map((row) => ({
      id: row.id,
      recordId: row.recordId,
      docId: row.docId ?? undefined,
      docName: row.docName ?? undefined,
      oldPatientKey: row.oldPatientKey,
      newPatientKey: row.newPatientKey,
      operator: row.operator ?? undefined,
      remark: row.remark ?? undefined,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  private generatePatientKey(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `P${timestamp}${random}`;
  }

  private toPatientMaster(row: typeof patientMaster.$inferSelect): PatientMaster {
    return {
      id: row.id,
      patientKey: row.patientKey,
      name: row.name,
      gender: row.gender ?? undefined,
      age: row.age ?? undefined,
      phone: row.phone ?? undefined,
      email: row.email ?? undefined,
      idCard: row.idCard ?? undefined,
      outpatientNos: row.outpatientNos ?? [],
      inpatientNos: row.inpatientNos ?? [],
      extra: row.extra ? (row.extra as Record<string, unknown>) : undefined,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
