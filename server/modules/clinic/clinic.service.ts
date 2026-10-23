import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, ilike, count, inArray, sql } from 'drizzle-orm';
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
  private readonly logger = new Logger(ClinicService.name);

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  /**
   * 创建门诊病历：写入患者基本信息、主诉现病史、诊断、处方等全部字段
   * 复杂对象（physicalExam / diagnoses / prescriptions / treatmentPlan）以 JSON 形式存储
   */
  // 复杂对象（physicalExam / diagnoses / prescriptions / treatmentPlan）以 JSON 形式存储
  async create(
    userId: string,
    dto: CreateClinicRecordRequest,
  ): Promise<{ id: string }> {
    try {
      const recordNo = dto.recordNo || `MR${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const deptValue =
        dto.departments && dto.departments.length > 0
          ? dto.departments.join(',')
          : dto.department || '';
      const insertValues: Record<string, unknown> = {
        recordNo,
        patientName: dto.patientName || '未填写',
        gender: dto.gender || '',
        age: dto.age !== undefined && dto.age !== null ? String(dto.age) : '',
        phone: dto.phone || '',
        visitMethod: dto.visitMethod || '',
        cooperation: dto.cooperation || '',
        occupation: dto.occupation || '',
        ethnicity: dto.ethnicity || '',
        nativePlace: dto.nativePlace || '',
        address: dto.address || '',
        department: deptValue,
        visitDate: dto.visitDate || '',
        chiefComplaint: dto.chiefComplaint || '',
        presentIllness: dto.presentIllness || '',
        pastHistory: dto.pastHistory || '',
        personalHistory: dto.personalHistory || '',
        familyHistory: dto.familyHistory || '',
        physicalExam: JSON.stringify(dto.physicalExam && typeof dto.physicalExam === 'object' ? dto.physicalExam : {}),
        auxiliaryExam: dto.auxiliaryExam || '',
        diagnoses: JSON.stringify(Array.isArray(dto.diagnoses) ? dto.diagnoses : []),
        treatmentPlan: JSON.stringify(Array.isArray(dto.treatmentPlan) ? dto.treatmentPlan : []),
        nonDrugTreatment: dto.nonDrugTreatment || '',
        healthEducation: dto.healthEducation || '',
        prescriptions: JSON.stringify(Array.isArray(dto.prescriptions) ? dto.prescriptions : []),
        doctorName: dto.doctorName || '',
        userId,
      };
      const [result] = await this.db
        .insert(clinicRecords)
        .values(insertValues as typeof clinicRecords.$inferInsert)
        .returning({ id: clinicRecords.id });
      return { id: result.id };
    } catch (err: unknown) {
      this.logger.error('创建门诊病历失败', JSON.stringify(err, Object.getOwnPropertyNames(err)));
      throw err;
    }
  }

  // 按 ID 获取单条病历详情；不存在时抛出 404
  async getById(id: string): Promise<ClinicRecord> {
    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (rows.length === 0) throw new NotFoundException('病历不存在');
    return this.mapRow(rows[0]);
  }

  // 按用户查询其名下病历列表（分页）
  // 过滤条件：患者姓名模糊匹配 + 科室精确匹配；按创建时间倒序
  async listByUser(
    userId: string,
    params: ClinicRecordListParams,
  ): Promise<ClinicRecordListResponse> {
    // 分页参数安全校验：page 最小 1，pageSize 1~50
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 10));
    const offset = (page - 1) * pageSize;

    // 必须按 userId 过滤，确保用户只能看到自己创建的病历
    const whereConditions = [eq(clinicRecords.userId, userId)];
    if (params.patientName) {
      whereConditions.push(ilike(clinicRecords.patientName, `%${params.patientName}%`));
    }
    if (params.department) {
      whereConditions.push(ilike(clinicRecords.department, `%${params.department}%`));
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

  // 增量更新病历：仅更新 DTO 中显式提供的字段
  // 双重校验：id + userId 共同作为条件，防止越权修改他人病历
  async update(
    id: string,
    userId: string,
    dto: UpdateClinicRecordRequest,
  ): Promise<void> {
    const patch: Record<string, unknown> = {};
    if (dto.patientName !== undefined) patch.patientName = dto.patientName;
    if (dto.gender !== undefined) patch.gender = dto.gender;
    if (dto.age !== undefined && dto.age !== null) patch.age = String(dto.age);
    if (dto.phone !== undefined) patch.phone = dto.phone;
    if (dto.visitMethod !== undefined) patch.visitMethod = dto.visitMethod;
    if (dto.cooperation !== undefined) patch.cooperation = dto.cooperation;
    if (dto.occupation !== undefined) patch.occupation = dto.occupation;
    if (dto.ethnicity !== undefined) patch.ethnicity = dto.ethnicity;
    if (dto.nativePlace !== undefined) patch.nativePlace = dto.nativePlace;
    if (dto.address !== undefined) patch.address = dto.address;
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
      patch.physicalExam = JSON.stringify(
        dto.physicalExam && typeof dto.physicalExam === 'object' ? dto.physicalExam : {},
      );
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(Array.isArray(dto.diagnoses) ? dto.diagnoses : []);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(
        Array.isArray(dto.treatmentPlan) ? dto.treatmentPlan : [],
      );
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(
        Array.isArray(dto.prescriptions) ? dto.prescriptions : [],
      );
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;

    if (Object.keys(patch).length === 0) return;

    patch.updatedAt = new Date();
    patch.updatedBy = userId;

    const updated = await this.db
      .update(clinicRecords)
      .set(patch)
      .where(and(eq(clinicRecords.id, id), eq(clinicRecords.userId, userId)))
      .returning({ id: clinicRecords.id });
    if (updated.length === 0) throw new NotFoundException('病历不存在');
  }

  // 删除单条病历：按 id + userId 双重校验，越权时返回 404
  async delete(id: string, userId: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(eq(clinicRecords.id, id), eq(clinicRecords.userId, userId)))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在');
  }

  // 批量删除病历：一次删除多条，返回实际删除数量
  // 同样按 userId 限制，只删除当前用户名下的记录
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

  // 管理员查询全部病历（无 userId 限制），用于后台管理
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
    if (dto.age !== undefined && dto.age !== null) patch.age = String(dto.age);
    if (dto.phone !== undefined) patch.phone = dto.phone;
    if (dto.visitMethod !== undefined) patch.visitMethod = dto.visitMethod;
    if (dto.cooperation !== undefined) patch.cooperation = dto.cooperation;
    if (dto.occupation !== undefined) patch.occupation = dto.occupation;
    if (dto.ethnicity !== undefined) patch.ethnicity = dto.ethnicity;
    if (dto.nativePlace !== undefined) patch.nativePlace = dto.nativePlace;
    if (dto.address !== undefined) patch.address = dto.address;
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
      patch.physicalExam = JSON.stringify(
        dto.physicalExam && typeof dto.physicalExam === 'object' ? dto.physicalExam : {},
      );
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(Array.isArray(dto.diagnoses) ? dto.diagnoses : []);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(
        Array.isArray(dto.treatmentPlan) ? dto.treatmentPlan : [],
      );
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(
        Array.isArray(dto.prescriptions) ? dto.prescriptions : [],
      );
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;

    if (Object.keys(patch).length === 0) return;

    patch.updatedAt = new Date();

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

  // 数据库行 → 业务对象映射
  // 处理 JSON 字段（physicalExam / diagnoses / prescriptions / treatmentPlan）的反序列化
  // 以及 departments 从逗号分隔字符串转为数组
  private mapRow(row: typeof clinicRecords.$inferSelect): ClinicRecord {
    return {
      id: row.id,
      recordNo: row.recordNo,
      patientName: row.patientName,
      gender: row.gender || '',
      age: row.age || '',
      phone: row.phone || '',
      visitMethod: (row as Record<string, unknown>).visitMethod as string || '',
      cooperation: (row as Record<string, unknown>).cooperation as string || '',
      occupation: (row as Record<string, unknown>).occupation as string || '',
      ethnicity: (row as Record<string, unknown>).ethnicity as string || '',
      nativePlace: (row as Record<string, unknown>).nativePlace as string || '',
      address: (row as Record<string, unknown>).address as string || '',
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
              consciousnessNotes: '',
              orientation: [],
              orientationNotes: '',
              perception: [],
              perceptionNotes: '',
              thinking: [],
              thinkingNotes: '',
              emotion: [],
              emotionNotes: '',
              cognition: [],
              cognitionNotes: '',
              behavior: [],
              behaviorNotes: '',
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
