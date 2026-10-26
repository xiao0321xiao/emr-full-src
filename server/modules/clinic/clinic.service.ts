import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, or, ilike, count, inArray, sql } from 'drizzle-orm';
import { clinicRecords } from '@server/database/schema';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListParams,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsResponse,
} from '@shared/api.interface';

@Injectable()
export class ClinicService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async onModuleInit(): Promise<void> {
    // 幂等加列：preliminary_impressions jsonb
    // 说明：schema.ts 由 codegen 自动生成，待 lark-cli 执行 DDL 后会自动刷新；
    // 此处通过 raw sql 兜底，确保即使 schema 未刷新也能正常写入。
    try {
      await this.db.execute(sql`
        ALTER TABLE clinic_records
        ADD COLUMN IF NOT EXISTS preliminary_impressions jsonb DEFAULT '[]'::jsonb
      `);
    } catch (err) {
      // 列已存在或权限不足时静默跳过，不影响启动
    }
  }

  /** 对 varchar 字段做静默截断，防止超长导致 500 */
  private truncateVarchar(value: string | undefined | null, max: number): string | undefined {
    if (value == null) return undefined;
    return value.slice(0, max);
  }

  async create(params: {
    userId: string;
    dto: CreateClinicRecordRequest;
  }): Promise<{ id: string }> {
    const { userId, dto } = params;
    const patientName = this.truncateVarchar(dto.patientName, 100) ?? '';
    const gender = this.truncateVarchar(dto.gender ?? '', 10);
    const age = this.truncateVarchar(dto.age ?? '', 20);
    const phone = this.truncateVarchar(dto.phone ?? '', 20);
    const visitMethod = this.truncateVarchar(dto.visitMethod, 50);
    const cooperation = this.truncateVarchar(dto.cooperation, 50);
    const occupation = this.truncateVarchar(dto.occupation, 100);
    const education = this.truncateVarchar(dto.education, 100);
    const ethnicity = this.truncateVarchar(dto.ethnicity, 50);
    const nativePlace = this.truncateVarchar(dto.nativePlace, 200);
    const address = this.truncateVarchar(dto.address, 500);
    const departmentRaw = dto.departments?.length
      ? dto.departments.join(',')
      : dto.department ?? '';
    const department = this.truncateVarchar(departmentRaw, 50);
    const visitDate = this.truncateVarchar(dto.visitDate, 30);
    const doctorName = this.truncateVarchar(dto.doctorName, 200);
    const preliminaryImpressionsJson = JSON.stringify(dto.preliminaryImpressions ?? []);

    const [result] = await this.db
      .insert(clinicRecords)
      .values({
        recordNo: dto.recordNo,
        patientName,
        gender,
        age,
        phone,
        visitMethod,
        cooperation,
        occupation,
        education,
        ethnicity,
        nativePlace,
        address,
        department,
        visitDate,
        chiefComplaint: dto.chiefComplaint ?? '',
        presentIllness: dto.presentIllness ?? '',
        pastHistory: dto.pastHistory ?? '',
        personalHistory: dto.personalHistory ?? '',
        familyHistory: dto.familyHistory ?? '',
        physicalExam: JSON.stringify(dto.physicalExam ?? {}),
        auxiliaryExam: dto.auxiliaryExam ?? '',
        diagnoses: JSON.stringify(dto.diagnoses ?? []),
        treatmentPlan: JSON.stringify(dto.treatmentPlan ?? []),
        nonDrugTreatment: dto.nonDrugTreatment ?? '',
        healthEducation: dto.healthEducation ?? '',
        prescriptions: JSON.stringify(dto.prescriptions ?? []),
        doctorName,
        signatureHidden: dto.signatureHidden ?? [],
        userId,
      } as typeof clinicRecords.$inferInsert)
      .returning({ id: clinicRecords.id });

    // 单独写 preliminary_impressions（schema.ts 可能尚未刷新，走 raw sql）
    try {
      await this.db.execute(sql`
        UPDATE clinic_records
        SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb
        WHERE id = ${result.id}::uuid
      `);
    } catch {
      // 列不存在时静默忽略
    }

    return { id: result.id };
  }

  async getById(id: string): Promise<ClinicRecord> {
    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (rows.length === 0) throw new NotFoundException('病历不存在');
    return this.mapRow(rows[0]);
  }

  async listByUser(
    userId: string,
    params: ClinicRecordListParams,
  ): Promise<ClinicRecordListResponse> {
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 10));
    const offset = (page - 1) * pageSize;

    const whereConditions = [or(
      sql`(${clinicRecords.userId}).user_id = ${userId}`,
      sql`(${clinicRecords.userId}).user_id IS NULL`,
      sql`(${clinicRecords.userId}).user_id = ''`,
    )];
    if (params.patientName) {
      whereConditions.push(ilike(clinicRecords.patientName, `%${params.patientName}%`));
    }
    if (params.department) {
      whereConditions.push(ilike(clinicRecords.department, `%${params.department}%`));
    }
    const whereClause = and(...whereConditions);

    const [[countResult], rows] = await Promise.all([
      this.db.select({ count: count() }).from(clinicRecords).where(whereClause),
      this.db
        .select()
        .from(clinicRecords)
        .where(whereClause)
        .orderBy(desc(clinicRecords.createdAt))
        .limit(pageSize)
        .offset(offset),
    ]);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  async update(params: {
    id: string;
    userId: string;
    dto: UpdateClinicRecordRequest;
  }): Promise<void> {
    const { id, userId, dto } = params;
    const patch = this.buildPatch(dto);
    const preliminaryImpressionsJson = this.buildPreliminaryImpressionsUpdate(dto);

    const existing = await this.db
      .select({ id: clinicRecords.id })
      .from(clinicRecords)
      .where(and(eq(clinicRecords.id, id), or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      )))
      .limit(1);
    if (existing.length === 0) throw new NotFoundException('病历不存在或无权限修改');

    const hasPatch = Object.keys(patch).length > 0;
    const hasPrelim = preliminaryImpressionsJson !== null;

    if (hasPatch) {
      patch.updatedAt = new Date();
      patch.updatedBy = userId;
      await this.db
        .update(clinicRecords)
        .set(patch as typeof clinicRecords.$inferInsert)
        .where(and(eq(clinicRecords.id, id), or(
          sql`(${clinicRecords.userId}).user_id = ${userId}`,
          sql`(${clinicRecords.userId}).user_id IS NULL`,
          sql`(${clinicRecords.userId}).user_id = ''`,
          sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
          sql`(${clinicRecords.createdBy}).user_id IS NULL`,
          sql`(${clinicRecords.createdBy}).user_id = ''`,
        )));
    }

    if (hasPrelim) {
      try {
        await this.db.execute(sql`
          UPDATE clinic_records
          SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb,
              _updated_at = CURRENT_TIMESTAMP
          WHERE id = ${id}::uuid
        `);
      } catch {
        // 列不存在时静默忽略
      }
    }

    if (!hasPatch && !hasPrelim) return;
  }

  async delete(id: string, userId: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(eq(clinicRecords.id, id), or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      )))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在或无权限删除');
  }

  async batchDelete(
    ids: string[],
    userId: string,
  ): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) return { deletedCount: 0 };
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(inArray(clinicRecords.id, ids), or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      )))
      .returning({ id: clinicRecords.id });
    return { deletedCount: deleted.length };
  }

  async listAllForAdmin(
    params: ClinicRecordListParams,
  ): Promise<ClinicRecordListResponse> {
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
    const offset = (page - 1) * pageSize;

    const whereConditions = [];
    if (params.patientName) {
      whereConditions.push(ilike(clinicRecords.patientName, `%${params.patientName}%`));
    }
    if (params.department) {
      whereConditions.push(ilike(clinicRecords.department, `%${params.department}%`));
    }
    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [[countResult], rows] = await Promise.all([
      this.db.select({ count: count() }).from(clinicRecords).where(whereClause),
      this.db
        .select()
        .from(clinicRecords)
        .where(whereClause)
        .orderBy(desc(clinicRecords.createdAt))
        .limit(pageSize)
        .offset(offset),
    ]);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  async getByIdForAdmin(id: string): Promise<ClinicRecord> {
    return this.getById(id);
  }

  async updateByAdmin(id: string, dto: UpdateClinicRecordRequest): Promise<void> {
    const patch = this.buildPatch(dto);
    const preliminaryImpressionsJson = this.buildPreliminaryImpressionsUpdate(dto);

    const existing = await this.db
      .select({ id: clinicRecords.id })
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (existing.length === 0) throw new NotFoundException('病历不存在或无权限修改');

    const hasPatch = Object.keys(patch).length > 0;
    const hasPrelim = preliminaryImpressionsJson !== null;

    if (hasPatch) {
      patch.updatedAt = new Date();
      await this.db
        .update(clinicRecords)
        .set(patch as typeof clinicRecords.$inferInsert)
        .where(eq(clinicRecords.id, id));
    }

    if (hasPrelim) {
      try {
        await this.db.execute(sql`
          UPDATE clinic_records
          SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb,
              _updated_at = CURRENT_TIMESTAMP
          WHERE id = ${id}::uuid
        `);
      } catch {
        // 列不存在时静默忽略
      }
    }

    if (!hasPatch && !hasPrelim) return;
  }

  async deleteByAdmin(id: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在');
  }

  async batchDeleteByAdmin(ids: string[]): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) return { deletedCount: 0 };
    const deleted = await this.db
      .delete(clinicRecords)
      .where(inArray(clinicRecords.id, ids))
      .returning({ id: clinicRecords.id });
    return { deletedCount: deleted.length };
  }

  private buildPatch(dto: UpdateClinicRecordRequest): Record<string, unknown> {
    const patch: Record<string, unknown> = {};
    if (dto.patientName !== undefined) {
      patch.patientName = this.truncateVarchar(dto.patientName, 100);
    }
    if (dto.gender !== undefined) patch.gender = this.truncateVarchar(dto.gender, 10);
    if (dto.age !== undefined) patch.age = this.truncateVarchar(dto.age, 20);
    if (dto.phone !== undefined) patch.phone = this.truncateVarchar(dto.phone, 20);
    if (dto.visitMethod !== undefined) {
      patch.visitMethod = this.truncateVarchar(dto.visitMethod, 50);
    }
    if (dto.cooperation !== undefined) {
      patch.cooperation = this.truncateVarchar(dto.cooperation, 50);
    }
    if (dto.occupation !== undefined) {
      patch.occupation = this.truncateVarchar(dto.occupation, 100);
    }
    if (dto.education !== undefined) {
      patch.education = this.truncateVarchar(dto.education, 100);
    }
    if (dto.ethnicity !== undefined) {
      patch.ethnicity = this.truncateVarchar(dto.ethnicity, 50);
    }
    if (dto.nativePlace !== undefined) {
      patch.nativePlace = this.truncateVarchar(dto.nativePlace, 200);
    }
    if (dto.address !== undefined) {
      patch.address = this.truncateVarchar(dto.address, 500);
    }
    if (dto.departments !== undefined || dto.department !== undefined) {
      const deptRaw =
        dto.departments && dto.departments.length > 0
          ? dto.departments.join(',')
          : dto.department ?? '';
      patch.department = this.truncateVarchar(deptRaw, 50);
    }
    if (dto.visitDate !== undefined) {
      patch.visitDate = this.truncateVarchar(dto.visitDate, 30);
    }
    if (dto.chiefComplaint !== undefined) patch.chiefComplaint = dto.chiefComplaint;
    if (dto.presentIllness !== undefined) patch.presentIllness = dto.presentIllness;
    if (dto.pastHistory !== undefined) patch.pastHistory = dto.pastHistory;
    if (dto.personalHistory !== undefined) patch.personalHistory = dto.personalHistory;
    if (dto.familyHistory !== undefined) patch.familyHistory = dto.familyHistory;
    if (dto.physicalExam !== undefined) {
      patch.physicalExam = JSON.stringify(dto.physicalExam ?? {});
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(dto.diagnoses ?? []);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(dto.treatmentPlan ?? []);
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(dto.prescriptions ?? []);
    }
    if (dto.doctorName !== undefined) {
      patch.doctorName = this.truncateVarchar(dto.doctorName, 200);
    }
    if (dto.signatureHidden !== undefined) {
      patch.signatureHidden = dto.signatureHidden;
    }
    return patch;
  }

  /** preliminaryImpressions 单独走 raw sql 更新，返回 true 表示有变更 */
  private buildPreliminaryImpressionsUpdate(
    dto: UpdateClinicRecordRequest,
  ): string | null {
    if (dto.preliminaryImpressions === undefined) return null;
    return JSON.stringify(dto.preliminaryImpressions ?? []);
  }

  private mapRow(row: typeof clinicRecords.$inferSelect): ClinicRecord {
    const deptStr = row.department ?? '';
    return {
      id: row.id,
      recordNo: row.recordNo,
      patientName: row.patientName,
      gender: row.gender ?? '',
      age: row.age ?? '',
      phone: row.phone ?? '',
      visitMethod: row.visitMethod ?? '',
      cooperation: row.cooperation ?? '',
      occupation: row.occupation ?? '',
      education: row.education ?? '',
      ethnicity: row.ethnicity ?? '',
      nativePlace: row.nativePlace ?? '',
      address: row.address ?? '',
      department: deptStr,
      departments: deptStr ? deptStr.split(',').filter(Boolean) : [],
      visitDate: row.visitDate ?? '',
      chiefComplaint: row.chiefComplaint ?? '',
      presentIllness: row.presentIllness ?? '',
      pastHistory: row.pastHistory ?? '',
      personalHistory: row.personalHistory ?? '',
      familyHistory: row.familyHistory ?? '',
      physicalExam:
        typeof row.physicalExam === 'string'
          ? JSON.parse(row.physicalExam)
          : (row.physicalExam as unknown) ?? {},
      auxiliaryExam: row.auxiliaryExam ?? '',
      diagnoses:
        typeof row.diagnoses === 'string'
          ? JSON.parse(row.diagnoses)
          : (row.diagnoses as unknown) ?? [],
      treatmentPlan:
        typeof row.treatmentPlan === 'string'
          ? JSON.parse(row.treatmentPlan)
          : (row.treatmentPlan as unknown) ?? [],
      nonDrugTreatment: row.nonDrugTreatment ?? '',
      healthEducation: row.healthEducation ?? '',
      prescriptions:
        typeof row.prescriptions === 'string'
          ? JSON.parse(row.prescriptions)
          : (row.prescriptions as unknown) ?? [],
      preliminaryImpressions: (row as any).preliminaryImpressions
        ? typeof (row as any).preliminaryImpressions === 'string'
          ? JSON.parse((row as any).preliminaryImpressions)
          : (row as any).preliminaryImpressions
        : [],
      doctorName: row.doctorName ?? '',
      signatureHidden: row.signatureHidden ?? [],
      userId: row.userId ?? '',
      createdAt: row.createdAt ? row.createdAt.toISOString() : '',
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
    };
  }
}
