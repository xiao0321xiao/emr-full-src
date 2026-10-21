import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, ilike, count, inArray } from 'drizzle-orm';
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

  async create(
    userId: string,
    dto: CreateClinicRecordRequest,
  ): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(clinicRecords)
      .values({
        recordNo: dto.recordNo,
        patientName: dto.patientName,
        gender: dto.gender,
        age: dto.age,
        phone: dto.phone,
         department: dto.departments && dto.departments.length > 0
           ? dto.departments.join(',')
           : dto.department,
         visitDate: dto.visitDate,
        chiefComplaint: dto.chiefComplaint,
        presentIllness: dto.presentIllness,
        pastHistory: dto.pastHistory,
        personalHistory: dto.personalHistory,
        familyHistory: dto.familyHistory,
        physicalExam: JSON.stringify(dto.physicalExam),
        auxiliaryExam: dto.auxiliaryExam,
        diagnoses: JSON.stringify(dto.diagnoses),
        treatmentPlan: JSON.stringify(dto.treatmentPlan ?? []),
        nonDrugTreatment: dto.nonDrugTreatment,
        healthEducation: dto.healthEducation,
        prescriptions: JSON.stringify(dto.prescriptions),
        doctorName: dto.doctorName,
        userId: userId,
      })
      .returning({ id: clinicRecords.id });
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

    const whereConditions = [eq(clinicRecords.userId, userId)];
    if (params.patientName) {
      whereConditions.push(ilike(clinicRecords.patientName, `%${params.patientName}%`));
    }
    if (params.department) {
      whereConditions.push(eq(clinicRecords.department, params.department));
    }

    const [countResult] = await this.db
      .select({ count: count() })
      .from(clinicRecords)
      .where(and(...whereConditions));

    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(and(...whereConditions))
      .orderBy(desc(clinicRecords.createdAt))
      .limit(pageSize)
      .offset(offset);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateClinicRecordRequest,
  ): Promise<void> {
    const patch: Record<string, unknown> = {};
    if (dto.patientName !== undefined) patch.patientName = dto.patientName;
    if (dto.gender !== undefined) patch.gender = dto.gender;
    if (dto.age !== undefined) patch.age = dto.age;
    if (dto.phone !== undefined) patch.phone = dto.phone;
     if (dto.department !== undefined || dto.departments !== undefined) {
       const deptValue = dto.departments && dto.departments.length > 0
         ? dto.departments.join(',')
         : dto.department;
       patch.department = deptValue;
     }
    if (dto.visitDate !== undefined) patch.visitDate = dto.visitDate;
    if (dto.chiefComplaint !== undefined) patch.chiefComplaint = dto.chiefComplaint;
    if (dto.presentIllness !== undefined) patch.presentIllness = dto.presentIllness;
    if (dto.pastHistory !== undefined) patch.pastHistory = dto.pastHistory;
    if (dto.personalHistory !== undefined) patch.personalHistory = dto.personalHistory;
    if (dto.familyHistory !== undefined) patch.familyHistory = dto.familyHistory;
    if (dto.physicalExam !== undefined) {
      patch.physicalExam = JSON.stringify(dto.physicalExam);
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(dto.diagnoses);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(dto.treatmentPlan);
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(dto.prescriptions);
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;

    if (Object.keys(patch).length === 0) return;

    const updated = await this.db
      .update(clinicRecords)
      .set(patch)
      .where(and(eq(clinicRecords.id, id), eq(clinicRecords.userId, userId)))
      .returning({ id: clinicRecords.id });
    if (updated.length === 0) throw new NotFoundException('病历不存在');
  }

  async delete(id: string, userId: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(eq(clinicRecords.id, id), eq(clinicRecords.userId, userId)))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在');
  }

  async batchDelete(ids: string[], userId: string): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) {
      return { deletedCount: 0 };
    }
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(inArray(clinicRecords.id, ids), eq(clinicRecords.userId, userId)))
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
      whereConditions.push(eq(clinicRecords.department, params.department));
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [countResult] = await this.db
      .select({ count: count() })
      .from(clinicRecords)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(whereClause)
      .orderBy(desc(clinicRecords.createdAt))
      .limit(pageSize)
      .offset(offset);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  async updateByAdmin(
    id: string,
    dto: UpdateClinicRecordRequest,
  ): Promise<void> {
    const patch: Record<string, unknown> = {};
    if (dto.patientName !== undefined) patch.patientName = dto.patientName;
    if (dto.gender !== undefined) patch.gender = dto.gender;
    if (dto.age !== undefined) patch.age = dto.age;
    if (dto.phone !== undefined) patch.phone = dto.phone;
     if (dto.department !== undefined || dto.departments !== undefined) {
       const deptValue = dto.departments && dto.departments.length > 0
         ? dto.departments.join(',')
         : dto.department;
       patch.department = deptValue;
     }
    if (dto.visitDate !== undefined) patch.visitDate = dto.visitDate;
    if (dto.chiefComplaint !== undefined) patch.chiefComplaint = dto.chiefComplaint;
    if (dto.presentIllness !== undefined) patch.presentIllness = dto.presentIllness;
    if (dto.pastHistory !== undefined) patch.pastHistory = dto.pastHistory;
    if (dto.personalHistory !== undefined) patch.personalHistory = dto.personalHistory;
    if (dto.familyHistory !== undefined) patch.familyHistory = dto.familyHistory;
    if (dto.physicalExam !== undefined) {
      patch.physicalExam = JSON.stringify(dto.physicalExam);
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(dto.diagnoses);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(dto.treatmentPlan);
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(dto.prescriptions);
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;

    if (Object.keys(patch).length === 0) return;

    const updated = await this.db
      .update(clinicRecords)
      .set(patch)
      .where(eq(clinicRecords.id, id))
      .returning({ id: clinicRecords.id });
    if (updated.length === 0) throw new NotFoundException('病历不存在');
  }

  async deleteByAdmin(id: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在');
  }

  async batchDeleteByAdmin(ids: string[]): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) {
      return { deletedCount: 0 };
    }
    const deleted = await this.db
      .delete(clinicRecords)
      .where(inArray(clinicRecords.id, ids))
      .returning({ id: clinicRecords.id });
    return { deletedCount: deleted.length };
  }

  private mapRow(row: typeof clinicRecords.$inferSelect): ClinicRecord {
    return {
      id: row.id,
      recordNo: row.recordNo,
      patientName: row.patientName,
      gender: row.gender || '',
      age: row.age || '',
      phone: row.phone || '',
      department: row.department || '',
      departments: (row.department || '').split(',').filter(Boolean),
      visitDate: row.visitDate || '',
      chiefComplaint: row.chiefComplaint || '',
      presentIllness: row.presentIllness || '',
      pastHistory: row.pastHistory || '',
      personalHistory: row.personalHistory || '',
      familyHistory: row.familyHistory || '',
      physicalExam:
        typeof row.physicalExam === 'string'
          ? JSON.parse(row.physicalExam)
          : (row.physicalExam as unknown) || {
              consciousness: [],
              orientation: [],
              perception: [],
              thinking: [],
              emotion: [],
              cognition: [],
              behavior: [],
              general: '',
              notes: '',
            },
      auxiliaryExam: row.auxiliaryExam || '',
      diagnoses:
        typeof row.diagnoses === 'string'
          ? JSON.parse(row.diagnoses)
          : (row.diagnoses as unknown) || [],
      nonDrugTreatment: row.nonDrugTreatment || '',
      healthEducation: row.healthEducation || '',
       prescriptions:
         typeof row.prescriptions === 'string'
           ? JSON.parse(row.prescriptions)
           : (row.prescriptions as unknown) || [],
       treatmentPlan:
         typeof row.treatmentPlan === 'string'
           ? JSON.parse(row.treatmentPlan)
           : (row.treatmentPlan as unknown) || [],
       doctorName: row.doctorName || '',
      userId: row.userId || '',
      createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : '',
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : '',
    };
  }
}
