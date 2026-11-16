import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, gt, count, ilike, or } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import {
  patientMaster,
  clinicRecords,
  assessments,
  docRecords,
} from '@server/database/schema';
import type {
  SharedSnapshotResponse,
  SharedPatient,
  SharedClinicRecord,
  SharedAssessment,
  SharedEmrDocument,
  SharedTemplate,
  SharedPushBatchRequest,
  SharedPushBatchResponse,
  SharedPushBatchResult,
  SharedEntityKind,
} from '@shared/api.interface';

const TEMPLATES: SharedTemplate[] = [
  { id: 'tpl-outpatient', key: 'outpatient', name: '门诊病历', category: '门诊', type: 'clinic' },
  { id: 'tpl-admission', key: 'admission_note', name: '入院记录', category: '住院', type: 'emr' },
  { id: 'tpl-daily-course', key: 'daily_course', name: '病程记录', category: '住院', type: 'emr' },
  { id: 'tpl-surgery', key: 'surgery_note', name: '手术记录', category: '手术', type: 'emr' },
  { id: 'tpl-discharge', key: 'discharge_summary', name: '出院记录', category: '住院', type: 'emr' },
];

@Injectable()
export class SharedService {
  private readonly logger = new Logger(SharedService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  // ========== Snapshot ==========

  async getSnapshot(since?: string): Promise<SharedSnapshotResponse> {
    const sinceDate = since ? new Date(since) : undefined;

    const [patients, clinicRecordsList, assessmentsList, emrDocuments] = await Promise.all([
      this.fetchPatients(sinceDate),
      this.fetchClinicRecords(sinceDate),
      this.fetchAssessments(sinceDate),
      this.fetchEmrDocuments(sinceDate),
    ]);

    return {
      serverTime: new Date().toISOString(),
      patients,
      clinicRecords: clinicRecordsList,
      assessments: assessmentsList,
      emrDocuments,
      templates: TEMPLATES,
    };
  }

  private async fetchPatients(since?: Date): Promise<SharedPatient[]> {
    const where = since ? gt(patientMaster.updatedAt, since) : undefined;
    const query = where
      ? this.db.select().from(patientMaster).where(where)
      : this.db.select().from(patientMaster);
    const rows = await query.orderBy(desc(patientMaster.updatedAt));
    return rows.map((row) => this.toSharedPatient(row));
  }

  private async fetchClinicRecords(since?: Date): Promise<SharedClinicRecord[]> {
    const where = since ? gt(clinicRecords.updatedAt, since) : undefined;
    const query = where
      ? this.db.select().from(clinicRecords).where(where)
      : this.db.select().from(clinicRecords);
    const rows = await query.orderBy(desc(clinicRecords.updatedAt));
    return rows.map((row) => this.toSharedClinicRecord(row));
  }

  private async fetchAssessments(since?: Date): Promise<SharedAssessment[]> {
    const where = since ? gt(assessments.updatedAt, since) : undefined;
    const query = where
      ? this.db.select().from(assessments).where(where)
      : this.db.select().from(assessments);
    const rows = await query.orderBy(desc(assessments.updatedAt));
    return rows.map((row) => this.toSharedAssessment(row));
  }

  private async fetchEmrDocuments(since?: Date): Promise<SharedEmrDocument[]> {
    const where = since ? gt(docRecords.updatedAt, since) : undefined;
    const query = where
      ? this.db.select().from(docRecords).where(where)
      : this.db.select().from(docRecords);
    const rows = await query.orderBy(desc(docRecords.updatedAt));
    return rows.map((row) => this.toSharedEmrDocument(row));
  }

  // ========== Push Batch ==========

  async pushBatch(dto: SharedPushBatchRequest): Promise<SharedPushBatchResponse> {
    const results: SharedPushBatchResult[] = await Promise.all(
      dto.entities.map((entity) =>
        this.pushOne(entity.kind, entity.id, entity.updatedAt, entity.data),
      ),
    );
    return {
      results,
      serverTime: new Date().toISOString(),
    };
  }

  private async pushOne(
    kind: SharedEntityKind,
    id: string,
    updatedAt: string,
    data: Record<string, unknown>,
  ): Promise<SharedPushBatchResult> {
    try {
      const incomingTime = new Date(updatedAt).getTime();
      if (Number.isNaN(incomingTime)) {
        return { kind, id, status: 'error', message: 'Invalid updatedAt timestamp' };
      }

      switch (kind) {
        case 'patient':
          return this.pushPatient(id, incomingTime, data);
        case 'clinic_record':
          return this.pushClinicRecord(id, incomingTime, data);
        case 'assessment':
          return this.pushAssessment(id, incomingTime, data);
        case 'emr_document':
          return this.pushEmrDocument(id, incomingTime, data);
        case 'template':
          return { kind, id, status: 'conflict', message: 'Templates are read-only' };
        default:
          return { kind, id, status: 'error', message: `Unknown entity kind: ${kind}` };
      }
    } catch (error) {
      this.logger.error(`pushOne failed for ${kind}/${id}`, error as Error);
      return {
        kind,
        id,
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async pushPatient(
    id: string,
    incomingTime: number,
    data: Record<string, unknown>,
  ): Promise<SharedPushBatchResult> {
    const [existing] = await this.db
      .select()
      .from(patientMaster)
      .where(eq(patientMaster.id, id))
      .limit(1);

    if (existing) {
      const serverTime = existing.updatedAt.getTime();
      if (incomingTime <= serverTime) {
        return {
          kind: 'patient',
          id,
          status: 'conflict',
          latest: this.toSharedPatient(existing) as unknown as Record<string, unknown>,
        };
      }
      const values = this.buildPatientPatch(data);
      values.updatedAt = new Date(incomingTime);
      const [updated] = await this.db
        .update(patientMaster)
        .set(values)
        .where(eq(patientMaster.id, id))
        .returning();
      return {
        kind: 'patient',
        id,
        status: 'applied',
        latest: this.toSharedPatient(updated[0]) as unknown as Record<string, unknown>,
      };
    }

    const insertValues = this.buildPatientInsert(data);
    insertValues.id = id;
    const [inserted] = await this.db
      .insert(patientMaster)
      .values(insertValues)
      .onConflictDoNothing()
      .returning();
    if (!inserted) {
      const [retry] = await this.db
        .select()
        .from(patientMaster)
        .where(eq(patientMaster.id, id))
        .limit(1);
      if (retry) {
        return {
          kind: 'patient',
          id,
          status: 'conflict',
          latest: this.toSharedPatient(retry) as unknown as Record<string, unknown>,
        };
      }
      return { kind: 'patient', id, status: 'error', message: 'Insert failed' };
    }
    return {
      kind: 'patient',
      id,
      status: 'applied',
      latest: this.toSharedPatient(inserted) as unknown as Record<string, unknown>,
    };
  }

  private async pushClinicRecord(
    id: string,
    incomingTime: number,
    data: Record<string, unknown>,
  ): Promise<SharedPushBatchResult> {
    const [existing] = await this.db
      .select()
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);

    if (existing) {
      const serverTime = existing.updatedAt.getTime();
      if (incomingTime <= serverTime) {
        return {
          kind: 'clinic_record',
          id,
          status: 'conflict',
          latest: this.toSharedClinicRecord(existing) as unknown as Record<string, unknown>,
        };
      }
      const values = this.buildClinicRecordPatch(data);
      values.updatedAt = new Date(incomingTime);
      const [updated] = await this.db
        .update(clinicRecords)
        .set(values)
        .where(eq(clinicRecords.id, id))
        .returning();
      return {
        kind: 'clinic_record',
        id,
        status: 'applied',
        latest: this.toSharedClinicRecord(updated[0]) as unknown as Record<string, unknown>,
      };
    }

    const insertValues = this.buildClinicRecordInsert(data);
    insertValues.id = id;
    const [inserted] = await this.db
      .insert(clinicRecords)
      .values(insertValues)
      .onConflictDoNothing()
      .returning();
    if (!inserted) {
      const [retry] = await this.db
        .select()
        .from(clinicRecords)
        .where(eq(clinicRecords.id, id))
        .limit(1);
      if (retry) {
        return {
          kind: 'clinic_record',
          id,
          status: 'conflict',
          latest: this.toSharedClinicRecord(retry) as unknown as Record<string, unknown>,
        };
      }
      return { kind: 'clinic_record', id, status: 'error', message: 'Insert failed' };
    }
    return {
      kind: 'clinic_record',
      id,
      status: 'applied',
      latest: this.toSharedClinicRecord(inserted) as unknown as Record<string, unknown>,
    };
  }

  private async pushAssessment(
    id: string,
    incomingTime: number,
    data: Record<string, unknown>,
  ): Promise<SharedPushBatchResult> {
    const [existing] = await this.db
      .select()
      .from(assessments)
      .where(eq(assessments.id, id))
      .limit(1);

    if (existing) {
      const serverTime = existing.updatedAt.getTime();
      if (incomingTime <= serverTime) {
        return {
          kind: 'assessment',
          id,
          status: 'conflict',
          latest: this.toSharedAssessment(existing) as unknown as Record<string, unknown>,
        };
      }
      const values = this.buildAssessmentPatch(data);
      values.updatedAt = new Date(incomingTime);
      const [updated] = await this.db
        .update(assessments)
        .set(values)
        .where(eq(assessments.id, id))
        .returning();
      return {
        kind: 'assessment',
        id,
        status: 'applied',
        latest: this.toSharedAssessment(updated[0]) as unknown as Record<string, unknown>,
      };
    }

    const insertValues = this.buildAssessmentInsert(data);
    insertValues.id = id;
    const [inserted] = await this.db
      .insert(assessments)
      .values(insertValues)
      .onConflictDoNothing()
      .returning();
    if (!inserted) {
      const [retry] = await this.db
        .select()
        .from(assessments)
        .where(eq(assessments.id, id))
        .limit(1);
      if (retry) {
        return {
          kind: 'assessment',
          id,
          status: 'conflict',
          latest: this.toSharedAssessment(retry) as unknown as Record<string, unknown>,
        };
      }
      return { kind: 'assessment', id, status: 'error', message: 'Insert failed' };
    }
    return {
      kind: 'assessment',
      id,
      status: 'applied',
      latest: this.toSharedAssessment(inserted) as unknown as Record<string, unknown>,
    };
  }

  private async pushEmrDocument(
    id: string,
    incomingTime: number,
    data: Record<string, unknown>,
  ): Promise<SharedPushBatchResult> {
    const [existing] = await this.db
      .select()
      .from(docRecords)
      .where(eq(docRecords.id, id))
      .limit(1);

    if (existing) {
      const serverTime = existing.updatedAt.getTime();
      if (incomingTime <= serverTime) {
        return {
          kind: 'emr_document',
          id,
          status: 'conflict',
          latest: this.toSharedEmrDocument(existing) as unknown as Record<string, unknown>,
        };
      }
      const values = this.buildEmrDocumentPatch(data);
      values.updatedAt = new Date(incomingTime);
      const [updated] = await this.db
        .update(docRecords)
        .set(values)
        .where(eq(docRecords.id, id))
        .returning();
      return {
        kind: 'emr_document',
        id,
        status: 'applied',
        latest: this.toSharedEmrDocument(updated[0]) as unknown as Record<string, unknown>,
      };
    }

    const insertValues = this.buildEmrDocumentInsert(data);
    insertValues.id = id;
    const [inserted] = await this.db
      .insert(docRecords)
      .values(insertValues)
      .onConflictDoNothing()
      .returning();
    if (!inserted) {
      const [retry] = await this.db
        .select()
        .from(docRecords)
        .where(eq(docRecords.id, id))
        .limit(1);
      if (retry) {
        return {
          kind: 'emr_document',
          id,
          status: 'conflict',
          latest: this.toSharedEmrDocument(retry) as unknown as Record<string, unknown>,
        };
      }
      return { kind: 'emr_document', id, status: 'error', message: 'Insert failed' };
    }
    return {
      kind: 'emr_document',
      id,
      status: 'applied',
      latest: this.toSharedEmrDocument(inserted) as unknown as Record<string, unknown>,
    };
  }

  // ========== Patients CRUD ==========

  async listPatients(
    page: number,
    pageSize: number,
    q?: string,
  ): Promise<{ items: SharedPatient[]; total: number }> {
    const offset = (page - 1) * pageSize;
    let whereClause: SQL | undefined;
    if (q) {
      whereClause = or(
        ilike(patientMaster.name, `%${q}%`),
        ilike(patientMaster.phone, `%${q}%`),
        ilike(patientMaster.patientKey, `%${q}%`),
      );
    }

    const [items, totalResult] = await Promise.all([
      this.db
        .select()
        .from(patientMaster)
        .where(whereClause)
        .orderBy(desc(patientMaster.updatedAt))
        .limit(pageSize)
        .offset(offset),
      this.db.select({ value: count() }).from(patientMaster).where(whereClause),
    ]);

    return {
      items: items.map((row) => this.toSharedPatient(row)),
      total: Number(totalResult[0]?.value ?? 0),
    };
  }

  async getPatient(id: string): Promise<SharedPatient> {
    const [row] = await this.db
      .select()
      .from(patientMaster)
      .where(eq(patientMaster.id, id))
      .limit(1);
    if (!row) {
      throw new NotFoundException('Patient not found');
    }
    return this.toSharedPatient(row);
  }

  async createPatient(data: Record<string, unknown>): Promise<SharedPatient> {
    const values = this.buildPatientInsert(data);
    if (data.id) values.id = String(data.id);
    const [row] = await this.db.insert(patientMaster).values(values).returning();
    return this.toSharedPatient(row);
  }

  async updatePatient(id: string, data: Record<string, unknown>): Promise<SharedPatient> {
    const patch = this.buildPatientPatch(data);
    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('No updatable fields provided');
    }
    patch.updatedAt = new Date();
    const [updated] = await this.db
      .update(patientMaster)
      .set(patch)
      .where(eq(patientMaster.id, id))
      .returning();
    if (!updated) {
      throw new NotFoundException('Patient not found');
    }
    return this.toSharedPatient(updated);
  }

  // ========== Clinic Records CRUD ==========

  async listClinicRecords(patientId?: string): Promise<SharedClinicRecord[]> {
    // clinicRecords 表没有 patientId 字段，忽略 patientId 过滤
    void patientId;
    const rows = await this.db
      .select()
      .from(clinicRecords)
      .orderBy(desc(clinicRecords.updatedAt));
    return rows.map((row) => this.toSharedClinicRecord(row));
  }

  async getClinicRecord(id: string): Promise<SharedClinicRecord> {
    const [row] = await this.db
      .select()
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (!row) {
      throw new NotFoundException('Clinic record not found');
    }
    return this.toSharedClinicRecord(row);
  }

  async createClinicRecord(data: Record<string, unknown>): Promise<SharedClinicRecord> {
    const values = this.buildClinicRecordInsert(data);
    if (data.id) values.id = String(data.id);
    const [row] = await this.db.insert(clinicRecords).values(values).returning();
    return this.toSharedClinicRecord(row);
  }

  async updateClinicRecord(id: string, data: Record<string, unknown>): Promise<SharedClinicRecord> {
    const patch = this.buildClinicRecordPatch(data);
    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('No updatable fields provided');
    }
    patch.updatedAt = new Date();
    const [updated] = await this.db
      .update(clinicRecords)
      .set(patch)
      .where(eq(clinicRecords.id, id))
      .returning();
    if (!updated) {
      throw new NotFoundException('Clinic record not found');
    }
    return this.toSharedClinicRecord(updated);
  }

  // ========== Assessments CRUD ==========

  async listAssessments(patientId?: string): Promise<SharedAssessment[]> {
    // assessments 没有直接 patientId 字段，忽略 patientId 过滤
    void patientId;
    const rows = await this.db
      .select()
      .from(assessments)
      .orderBy(desc(assessments.updatedAt));
    return rows.map((row) => this.toSharedAssessment(row));
  }

  async getAssessment(id: string): Promise<SharedAssessment> {
    const [row] = await this.db
      .select()
      .from(assessments)
      .where(eq(assessments.id, id))
      .limit(1);
    if (!row) {
      throw new NotFoundException('Assessment not found');
    }
    return this.toSharedAssessment(row);
  }

  async createAssessment(data: Record<string, unknown>): Promise<SharedAssessment> {
    const values = this.buildAssessmentInsert(data);
    if (data.id) values.id = String(data.id);
    const [row] = await this.db.insert(assessments).values(values).returning();
    return this.toSharedAssessment(row);
  }

  async updateAssessment(id: string, data: Record<string, unknown>): Promise<SharedAssessment> {
    const patch = this.buildAssessmentPatch(data);
    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('No updatable fields provided');
    }
    patch.updatedAt = new Date();
    const [updated] = await this.db
      .update(assessments)
      .set(patch)
      .where(eq(assessments.id, id))
      .returning();
    if (!updated) {
      throw new NotFoundException('Assessment not found');
    }
    return this.toSharedAssessment(updated);
  }

  // ========== Emr Documents CRUD ==========

  async listEmrDocuments(patientId?: string): Promise<SharedEmrDocument[]> {
    const conditions = [];
    if (patientId) {
      conditions.push(eq(docRecords.patientId, patientId));
    }
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await this.db
      .select()
      .from(docRecords)
      .where(where)
      .orderBy(desc(docRecords.updatedAt));
    return rows.map((row) => this.toSharedEmrDocument(row));
  }

  async getEmrDocument(id: string): Promise<SharedEmrDocument> {
    const [row] = await this.db
      .select()
      .from(docRecords)
      .where(eq(docRecords.id, id))
      .limit(1);
    if (!row) {
      throw new NotFoundException('EMR document not found');
    }
    return this.toSharedEmrDocument(row);
  }

  async createEmrDocument(data: Record<string, unknown>): Promise<SharedEmrDocument> {
    const values = this.buildEmrDocumentInsert(data);
    if (data.id) values.id = String(data.id);
    const [row] = await this.db.insert(docRecords).values(values).returning();
    return this.toSharedEmrDocument(row);
  }

  async updateEmrDocument(
    id: string,
    data: Record<string, unknown>,
    ifMatchUpdatedAt?: string,
  ): Promise<SharedEmrDocument> {
    const [existing] = await this.db
      .select()
      .from(docRecords)
      .where(eq(docRecords.id, id))
      .limit(1);
    if (!existing) {
      throw new NotFoundException('EMR document not found');
    }

    if (ifMatchUpdatedAt) {
      const expectedTime = new Date(ifMatchUpdatedAt).getTime();
      const currentTime = existing.updatedAt.getTime();
      if (Math.abs(expectedTime - currentTime) > 1000) {
        throw new ConflictException(
          'Version conflict: document has been modified since your last read',
        );
      }
    }

    const patch = this.buildEmrDocumentPatch(data);
    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('No updatable fields provided');
    }
    patch.updatedAt = new Date();
    const [updated] = await this.db
      .update(docRecords)
      .set(patch)
      .where(eq(docRecords.id, id))
      .returning();
    if (!updated) {
      throw new NotFoundException('EMR document not found');
    }
    return this.toSharedEmrDocument(updated);
  }

  // ========== Templates ==========

  listTemplates(): SharedTemplate[] {
    return TEMPLATES;
  }

  // ========== Build Insert Helpers ==========

  private buildPatientInsert(data: Record<string, unknown>): typeof patientMaster.$inferInsert {
    const values: Record<string, unknown> = {};
    if (data.patientKey !== undefined) values.patientKey = String(data.patientKey);
    if (data.name !== undefined) values.name = String(data.name);
    if (data.gender !== undefined) values.gender = data.gender as string;
    if (data.age !== undefined) values.age = data.age as string;
    if (data.phone !== undefined) values.phone = data.phone as string;
    if (data.email !== undefined) values.email = data.email as string;
    if (data.idCard !== undefined) values.idCard = data.idCard as string;
    if (data.outpatientNos !== undefined)
      values.outpatientNos = data.outpatientNos as string[];
    if (data.inpatientNos !== undefined)
      values.inpatientNos = data.inpatientNos as string[];
    if (data.extra !== undefined) values.extra = data.extra as Record<string, unknown>;
    if (data.deletedAt !== undefined) {
      values.deletedAt = data.deletedAt ? new Date(String(data.deletedAt)) : null;
    }
    return values as typeof patientMaster.$inferInsert;
  }

  private buildPatientPatch(data: Record<string, unknown>): Partial<typeof patientMaster.$inferInsert> {
    return this.buildPatientInsert(data);
  }

  private buildClinicRecordInsert(
    data: Record<string, unknown>,
  ): typeof clinicRecords.$inferInsert {
    const values: Record<string, unknown> = {};
    if (data.recordNo !== undefined) values.recordNo = String(data.recordNo);
    if (data.patientName !== undefined) values.patientName = String(data.patientName);
    if (data.gender !== undefined) values.gender = data.gender as string;
    if (data.age !== undefined) values.age = data.age as string;
    if (data.phone !== undefined) values.phone = data.phone as string;
    if (data.department !== undefined) values.department = data.department as string;
    if (data.visitDate !== undefined) values.visitDate = data.visitDate as string;
    if (data.chiefComplaint !== undefined) values.chiefComplaint = data.chiefComplaint as string;
    if (data.presentIllness !== undefined) values.presentIllness = data.presentIllness as string;
    if (data.pastHistory !== undefined) values.pastHistory = data.pastHistory as string;
    if (data.personalHistory !== undefined) values.personalHistory = data.personalHistory as string;
    if (data.familyHistory !== undefined) values.familyHistory = data.familyHistory as string;
    if (data.physicalExam !== undefined)
      values.physicalExam = data.physicalExam as Record<string, unknown>;
    if (data.auxiliaryExam !== undefined) values.auxiliaryExam = data.auxiliaryExam as string;
    if (data.diagnoses !== undefined) values.diagnoses = data.diagnoses as unknown[];
    if (data.nonDrugTreatment !== undefined)
      values.nonDrugTreatment = data.nonDrugTreatment as string;
    if (data.healthEducation !== undefined)
      values.healthEducation = data.healthEducation as string;
    if (data.prescriptions !== undefined) values.prescriptions = data.prescriptions as unknown[];
    if (data.doctorName !== undefined) values.doctorName = data.doctorName as string;
    if (data.treatmentPlan !== undefined) values.treatmentPlan = data.treatmentPlan as unknown[];
    if (data.visitMethod !== undefined) values.visitMethod = data.visitMethod as string;
    if (data.cooperation !== undefined) values.cooperation = data.cooperation as string;
    if (data.occupation !== undefined) values.occupation = data.occupation as string;
    if (data.ethnicity !== undefined) values.ethnicity = data.ethnicity as string;
    if (data.nativePlace !== undefined) values.nativePlace = data.nativePlace as string;
    if (data.address !== undefined) values.address = data.address as string;
    if (data.education !== undefined) values.education = data.education as string;
    if (data.preliminaryImpressions !== undefined)
      values.preliminaryImpressions = data.preliminaryImpressions as unknown[];
    if (data.auxiliaryExamSpecialtyExams !== undefined)
      values.auxiliaryExamSpecialtyExams = data.auxiliaryExamSpecialtyExams as unknown[];
    if (data.qcStatus !== undefined) values.qcStatus = data.qcStatus as string;
    if (data.qcComment !== undefined) values.qcComment = data.qcComment as string;
    if (data.signatureHidden !== undefined)
      values.signatureHidden = data.signatureHidden as string[];
    return values as typeof clinicRecords.$inferInsert;
  }

  private buildClinicRecordPatch(
    data: Record<string, unknown>,
  ): Partial<typeof clinicRecords.$inferInsert> {
    return this.buildClinicRecordInsert(data);
  }

  private buildAssessmentInsert(
    data: Record<string, unknown>,
  ): typeof assessments.$inferInsert {
    const values: Record<string, unknown> = {};
    if (data.scaleKey !== undefined) values.scaleKey = String(data.scaleKey);
    if (data.scaleName !== undefined) values.scaleName = String(data.scaleName);
    if (data.userName !== undefined) values.userName = String(data.userName);
    if (data.gender !== undefined) values.gender = String(data.gender);
    if (data.age !== undefined) values.age = String(data.age);
    if (data.isAnonymous !== undefined) values.isAnonymous = Boolean(data.isAnonymous);
    if (data.answers !== undefined) values.answers = data.answers as unknown;
    if (data.totalScore !== undefined)
      values.totalScore = data.totalScore != null ? Number(data.totalScore) : null;
    if (data.factorScores !== undefined)
      values.factorScores = data.factorScores as Record<string, unknown>;
    if (data.resultLevel !== undefined) values.resultLevel = data.resultLevel as string;
    if (data.resultDiagnosis !== undefined) values.resultDiagnosis = data.resultDiagnosis as string;
    if (data.resultSuggestion !== undefined)
      values.resultSuggestion = data.resultSuggestion as string;
    if (data.reliability !== undefined)
      values.reliability = data.reliability as Record<string, unknown>;
    if (data.durationMs !== undefined)
      values.durationMs = data.durationMs != null ? Number(data.durationMs) : 0;
    if (data.education !== undefined) values.education = String(data.education);
    if (data.maritalStatus !== undefined) values.maritalStatus = String(data.maritalStatus);
    if (data.clinicRecordId !== undefined) values.clinicRecordId = data.clinicRecordId as string;
    if (data.deletedAt !== undefined) {
      values.deletedAt = data.deletedAt ? new Date(String(data.deletedAt)) : null;
    }
    return values as typeof assessments.$inferInsert;
  }

  private buildAssessmentPatch(
    data: Record<string, unknown>,
  ): Partial<typeof assessments.$inferInsert> {
    return this.buildAssessmentInsert(data);
  }

  private buildEmrDocumentInsert(
    data: Record<string, unknown>,
  ): typeof docRecords.$inferInsert {
    const values: Record<string, unknown> = {};
    if (data.docId !== undefined) values.docId = String(data.docId);
    if (data.docName !== undefined) values.docName = String(data.docName);
    if (data.patientId !== undefined) values.patientId = data.patientId as string;
    if (data.patientName !== undefined) values.patientName = data.patientName as string;
    if (data.formData !== undefined) values.formData = data.formData as Record<string, unknown>;
    if (data.richHtml !== undefined) values.richHtml = data.richHtml as string;
    if (data.doctorName !== undefined) values.doctorName = data.doctorName as string;
    if (data.doctorSigned !== undefined) values.doctorSigned = Boolean(data.doctorSigned);
    if (data.status !== undefined) values.status = String(data.status);
    if (data.qcStatus !== undefined) values.qcStatus = String(data.qcStatus);
    if (data.qcComment !== undefined) values.qcComment = data.qcComment as string;
    if (data.qcReviewer !== undefined) values.qcReviewer = data.qcReviewer as string;
    if (data.qcReviewedAt !== undefined) {
      values.qcReviewedAt = data.qcReviewedAt ? new Date(String(data.qcReviewedAt)) : null;
    }
    if (data.patientKey !== undefined) values.patientKey = data.patientKey as string;
    if (data.mrNo !== undefined) values.mrNo = data.mrNo as string;
    if (data.deletedAt !== undefined) {
      values.deletedAt = data.deletedAt ? new Date(String(data.deletedAt)) : null;
    }
    return values as typeof docRecords.$inferInsert;
  }

  private buildEmrDocumentPatch(
    data: Record<string, unknown>,
  ): Partial<typeof docRecords.$inferInsert> {
    return this.buildEmrDocumentInsert(data);
  }

  // ========== Mappers ==========

  private toSharedPatient(row: typeof patientMaster.$inferSelect): SharedPatient {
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
      extra: (row.extra as Record<string, unknown> | null) ?? null,
      deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toSharedClinicRecord(row: typeof clinicRecords.$inferSelect): SharedClinicRecord {
    return {
      id: row.id,
      recordNo: row.recordNo,
      patientName: row.patientName,
      gender: row.gender ?? undefined,
      age: row.age ?? undefined,
      phone: row.phone ?? undefined,
      department: row.department ?? undefined,
      visitDate: row.visitDate ?? undefined,
      chiefComplaint: row.chiefComplaint ?? undefined,
      presentIllness: row.presentIllness ?? undefined,
      pastHistory: row.pastHistory ?? undefined,
      personalHistory: row.personalHistory ?? undefined,
      familyHistory: row.familyHistory ?? undefined,
      physicalExam: (row.physicalExam as Record<string, unknown> | null) ?? null,
      auxiliaryExam: row.auxiliaryExam ?? undefined,
      diagnoses: (row.diagnoses as Record<string, unknown>[] | null) ?? null,
      nonDrugTreatment: row.nonDrugTreatment ?? undefined,
      healthEducation: row.healthEducation ?? undefined,
      prescriptions: (row.prescriptions as Record<string, unknown>[] | null) ?? null,
      doctorName: row.doctorName ?? undefined,
      treatmentPlan: (row.treatmentPlan as Record<string, unknown>[] | null) ?? null,
      visitMethod: row.visitMethod ?? undefined,
      cooperation: row.cooperation ?? undefined,
      occupation: row.occupation ?? undefined,
      ethnicity: row.ethnicity ?? undefined,
      nativePlace: row.nativePlace ?? undefined,
      address: row.address ?? undefined,
      education: row.education ?? undefined,
      preliminaryImpressions:
        (row.preliminaryImpressions as Record<string, unknown>[] | null) ?? null,
      auxiliaryExamSpecialtyExams:
        (row.auxiliaryExamSpecialtyExams as Record<string, unknown>[] | null) ?? null,
      qcStatus: row.qcStatus,
      qcComment: row.qcComment ?? undefined,
      patientId: null,
      deletedAt: null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toSharedAssessment(row: typeof assessments.$inferSelect): SharedAssessment {
    return {
      id: row.id,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      userName: row.userName,
      gender: row.gender,
      age: row.age,
      isAnonymous: row.isAnonymous,
      answers: (row.answers as Record<string, unknown>[]) ?? [],
      totalScore: row.totalScore ?? null,
      factorScores: (row.factorScores as Record<string, unknown> | null) ?? null,
      resultLevel: row.resultLevel ?? null,
      resultDiagnosis: row.resultDiagnosis ?? undefined,
      resultSuggestion: row.resultSuggestion ?? undefined,
      reliability: (row.reliability as Record<string, unknown> | null) ?? null,
      durationMs: row.durationMs ?? null,
      education: row.education ?? undefined,
      maritalStatus: row.maritalStatus ?? undefined,
      clinicRecordId: row.clinicRecordId ?? null,
      deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toSharedEmrDocument(row: typeof docRecords.$inferSelect): SharedEmrDocument {
    return {
      id: row.id,
      docId: row.docId,
      docName: row.docName,
      patientId: row.patientId ?? null,
      patientName: row.patientName ?? null,
      formData: (row.formData as Record<string, unknown> | null) ?? null,
      richHtml: row.richHtml ?? null,
      doctorName: row.doctorName ?? null,
      doctorSigned: row.doctorSigned,
      status: row.status,
      qcStatus: row.qcStatus,
      qcComment: row.qcComment ?? null,
      qcReviewer: row.qcReviewer ?? null,
      qcReviewedAt: row.qcReviewedAt ? row.qcReviewedAt.toISOString() : null,
      patientKey: row.patientKey ?? null,
      mrNo: row.mrNo ?? null,
      deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
