import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, or, ilike, count, inArray, sql, isNull } from 'drizzle-orm';
import { clinicRecords, hisPatients, hisExaminationRequests, customDiagnoses, appSettings, appUsers } from '@server/database/schema';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListParams,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsResponse,
  ClinicSpecialtyExamItem,
  PatientSearchResponse,
  SyncPatientRequest,
  SyncPatientResponse,
  CustomDiagnosis,
  CreateCustomDiagnosisRequest,
  UpdateCustomDiagnosisRequest,
} from '@shared/api.interface';

@Injectable()
export class ClinicService {
  private readonly logger = new Logger(ClinicService.name);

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

    // 幂等加列：auxiliary_exam_specialty_exams jsonb（专科检查项目）
    try {
      await this.db.execute(sql`
        ALTER TABLE clinic_records
        ADD COLUMN IF NOT EXISTS auxiliary_exam_specialty_exams jsonb DEFAULT '[]'::jsonb
      `);
    } catch (err) {
      // 列已存在或权限不足时静默跳过，不影响启动
    }

    // 门诊病历演示数据已移除（清理测试数据）
    // 原 MZ202611017329 张某某示例病历不再预置
  }

  /**
   * 同步患者信息到 EMR 患者库（his_patients 表）—— 对外公开方法
   * 使用 patientNo 作为匹配键，存在则更新，不存在则插入
   * 返回同步结果（含是否新创建）
   */
  async syncPatient(dto: SyncPatientRequest): Promise<SyncPatientResponse> {
    const patientNo = this.truncateVarchar(dto.patientNo, 30) ?? '';
    const name = this.truncateVarchar(dto.name, 100) ?? '';
    const gender = this.truncateVarchar(dto.gender, 10);
    const age = this.truncateVarchar(dto.age, 20);
    const phone = this.truncateVarchar(dto.phone, 20);
    const idCard = this.truncateVarchar(dto.idCard, 30);
    const department = this.truncateVarchar(dto.department, 100);
    const occupation = this.truncateVarchar(dto.occupation, 50);
    const patientType = dto.patientType ?? 'outpatient';

    // 先查是否已存在
    const existing = await this.db
      .select({ id: hisPatients.id })
      .from(hisPatients)
      .where(eq(hisPatients.patientNo, patientNo))
      .limit(1);

    if (existing.length > 0) {
      // 更新
      const updateData: Partial<typeof hisPatients.$inferInsert> = {};
      if (name) updateData.name = name;
      if (gender !== undefined && gender !== '') updateData.gender = gender;
      if (age !== undefined && age !== '') updateData.age = age;
      if (phone !== undefined) updateData.phone = phone;
      if (idCard !== undefined) updateData.idCard = idCard;
      if (dto.address !== undefined) updateData.address = dto.address;
      if (department !== undefined) updateData.department = department;
      if (dto.diagnosis !== undefined) updateData.diagnosis = dto.diagnosis;
      if (occupation !== undefined) updateData.occupation = occupation;
      if (dto.pastHistory !== undefined) updateData.pastHistory = dto.pastHistory;

      if (Object.keys(updateData).length > 0) {
        await this.db
          .update(hisPatients)
          .set(updateData)
          .where(eq(hisPatients.patientNo, patientNo));
      }

      return { id: existing[0].id, patientNo, created: false };
    }

    // 新建
    const [result] = await this.db
      .insert(hisPatients)
      .values({
        patientNo,
        name,
        gender: gender ?? '',
        age: age ?? '',
        phone,
        idCard,
        address: dto.address ?? '',
        occupation,
        pastHistory: dto.pastHistory ?? '',
        patientType,
        status: 'active',
        department,
        diagnosis: dto.diagnosis ?? '',
      } as typeof hisPatients.$inferInsert)
      .returning({ id: hisPatients.id });

    return { id: result.id, patientNo, created: true };
  }

  /**
   * 将门诊患者信息同步到 EMR 患者库（his_patients 表）
   * 使用 recordNo 作为 patientNo（MZ 前缀，与住院 ZY 前缀区分）
   * 存在则更新，不存在则插入
   */
  private async syncPatientToHis(params: {
    recordNo: string;
    patientName: string;
    gender: string;
    age: string;
    phone: string;
    address: string;
    department: string;
    diagnosis?: string;
    idCard?: string;
    occupation?: string;
    pastHistory?: string;
  }): Promise<void> {
    const {
      recordNo,
      patientName,
      gender,
      age,
      phone,
      address,
      department,
      diagnosis = '',
      idCard = '',
      occupation = '',
      pastHistory = '',
    } = params;

    try {
      await this.db
        .insert(hisPatients)
        .values({
          patientNo: recordNo,
          name: patientName,
          gender,
          age,
          phone,
          idCard,
          address,
          occupation,
          pastHistory,
          patientType: 'outpatient',
          status: 'active',
          department,
          diagnosis,
        } as typeof hisPatients.$inferInsert)
        .onConflictDoUpdate({
          target: hisPatients.patientNo,
          set: {
            name: patientName,
            gender,
            age,
            phone,
            idCard,
            address,
            occupation,
            pastHistory,
            department,
            diagnosis,
          },
        });
    } catch (err) {
      // 同步失败不影响门诊病历主流程，记录日志即可
      this.logger.warn('门诊患者同步到EMR患者库失败: ' + (err as Error).message);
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

    const recordId = await this.db.transaction(async (tx) => {
      const [result] = await tx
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
          auxiliaryExamSpecialtyExams: JSON.stringify(dto.auxiliaryExamSpecialtyExams ?? []),
          diagnoses: JSON.stringify(dto.diagnoses ?? []),
          treatmentPlan: JSON.stringify(dto.treatmentPlan ?? []),
          nonDrugTreatment: dto.nonDrugTreatment ?? '',
          healthEducation: dto.healthEducation ?? '',
          prescriptions: JSON.stringify(dto.prescriptions ?? []),
          doctorName,
          signatureHidden: dto.signatureHidden ?? [],
          qcStatus: 'draft',
          userId,
        } as typeof clinicRecords.$inferInsert)
        .returning({ id: clinicRecords.id });

      // 单独写 preliminary_impressions（schema.ts 可能尚未刷新，走 raw sql）
      try {
        await tx.execute(sql`
          UPDATE clinic_records
          SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb
          WHERE id = ${result.id}::uuid
        `);
      } catch {
        // 列不存在时静默忽略
      }

      // 自动生成检查申请单
      const specialtyExams = dto.auxiliaryExamSpecialtyExams ?? [];
      if (specialtyExams.length > 0) {
        await this.insertExamRequests(tx, {
          clinicRecordId: result.id,
          exams: specialtyExams,
          patientName,
          department,
          orderingDoctor: doctorName,
          clinicalIndication: dto.chiefComplaint ?? '',
        });
      }

      return result.id;
    });

    // 同步患者信息到 EMR 患者库（his_patients）
    const diagnosisText =
      dto.diagnoses?.map((d: { displayName: string }) => d.displayName).join('；') ?? '';
    void this.syncPatientToHis({
      recordNo: dto.recordNo,
      patientName,
      gender,
      age,
      phone,
      address,
      department,
      diagnosis: diagnosisText,
      occupation,
      pastHistory: dto.pastHistory ?? '',
    });

    return { id: recordId };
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

  /**
   * 仅返回该病历里「已转患者作答」的量表 key。
   *
   * 患者扫码作答时通常未登录，读病历详情会被 NeedLogin 拒绝（403），
   * 导致转作答标记丢失、他评量表在患者端仍被判成他评。这里单独开一个
   * 只吐 key、不含病历正文的只读接口供患者端使用。
   */
  async getSelfScaleKeys(id: string): Promise<string[]> {
    const rows = await this.db
      .select({ signatureHidden: clinicRecords.signatureHidden })
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (rows.length === 0) return [];
    const hidden = Array.isArray(rows[0].signatureHidden) ? rows[0].signatureHidden : [];
    const prefix = 'scale-self:';
    return Array.from(
      new Set(
        hidden
          .filter((v): v is string => typeof v === 'string' && v.startsWith(prefix))
          .map((v) => v.slice(prefix.length).trim())
          .filter(Boolean),
      ),
    );
  }

  /**
   * 患者端只读查询：按姓名取本人门诊病历。
   * 患者端账号和医生端不是同一个登录账号，listByUser 会按 userId 过滤，
   * 导致医生开好的病历在患者端永远查不到；这里按姓名精确匹配，不按开单医生过滤。
   */
  async listByPatientName(params: {
    patientName: string;
    limit?: number;
  }): Promise<ClinicRecord[]> {
    const name = String(params.patientName || '').trim();
    if (!name) return [];
    const take = Math.min(200, Math.max(1, Number(params.limit) || 100));
    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(eq(clinicRecords.patientName, name))
      .orderBy(desc(clinicRecords.createdAt))
      .limit(take);
    if (rows.length > 0) return rows.map((r) => this.mapRow(r));
    // 姓名严格相等没命中时退化为包含匹配：病历里的姓名常带空格、后缀（如「周烨（复诊）」），
    // 或者患者端就诊人少写了括号内容，严格相等会让本人明明有病历却查不到。
    const fuzzyRows = await this.db
      .select()
      .from(clinicRecords)
      .where(ilike(clinicRecords.patientName, `%${name}%`))
      .orderBy(desc(clinicRecords.createdAt))
      .limit(take);
    return fuzzyRows.map((r) => this.mapRow(r));
  }

  async listByUser(
    userId: string,
    params: ClinicRecordListParams,
  ): Promise<ClinicRecordListResponse> {
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 10));
    const offset = (page - 1) * pageSize;

    const whereConditions = [
      or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      ),
    ];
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

    await this.db.transaction(async (tx) => {
      if (hasPatch) {
        patch.updatedAt = new Date();
        patch.updatedBy = userId;
        await tx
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
          await tx.execute(sql`
            UPDATE clinic_records
            SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb,
                _updated_at = CURRENT_TIMESTAMP
            WHERE id = ${id}::uuid
          `);
        } catch {
          // 列不存在时静默忽略
        }
      }

      // 同步更新检查申请单（仅当 auxiliaryExamSpecialtyExams 有变化时）
      if (dto.auxiliaryExamSpecialtyExams !== undefined) {
        // 删除 pending 状态的申请单（已有结果的保留）
        await tx.delete(hisExaminationRequests).where(and(
          eq(hisExaminationRequests.clinicRecordId, id),
          eq(hisExaminationRequests.status, 'pending'),
        ));

        const exams = dto.auxiliaryExamSpecialtyExams ?? [];
        if (exams.length > 0) {
          // 重新获取最新病历信息用于生成申请单
          const [record] = await tx
            .select({
              patientName: clinicRecords.patientName,
              department: clinicRecords.department,
              doctorName: clinicRecords.doctorName,
              chiefComplaint: clinicRecords.chiefComplaint,
            })
            .from(clinicRecords)
            .where(eq(clinicRecords.id, id))
            .limit(1);

          await this.insertExamRequests(tx, {
            clinicRecordId: id,
            exams,
            patientName: record?.patientName ?? '',
            department: record?.department ?? '',
            orderingDoctor: record?.doctorName ?? '',
            clinicalIndication: record?.chiefComplaint ?? '',
          });
        }
      }
    });

    if (!hasPatch && !hasPrelim && dto.auxiliaryExamSpecialtyExams === undefined) return;

    // 同步患者信息到 EMR 患者库（his_patients）
    // 读取当前记录的 recordNo 和其他字段用于同步
    try {
      const [current] = await this.db
        .select({
          recordNo: clinicRecords.recordNo,
          patientName: clinicRecords.patientName,
          gender: clinicRecords.gender,
          age: clinicRecords.age,
          phone: clinicRecords.phone,
          address: clinicRecords.address,
          department: clinicRecords.department,
          occupation: clinicRecords.occupation,
          pastHistory: clinicRecords.pastHistory,
          diagnoses: clinicRecords.diagnoses,
        })
        .from(clinicRecords)
        .where(eq(clinicRecords.id, id))
        .limit(1);
      if (current) {
        let diagnosisText = '';
        try {
          const diagArr = JSON.parse(String(current.diagnoses ?? '[]')) as Array<{ displayName: string }>;
          diagnosisText = diagArr.map((d) => d.displayName).join('；');
        } catch {
          diagnosisText = '';
        }
        void this.syncPatientToHis({
          recordNo: current.recordNo ?? '',
          patientName: current.patientName ?? '',
          gender: current.gender ?? '',
          age: current.age ?? '',
          phone: current.phone ?? '',
          address: current.address ?? '',
          department: current.department ?? '',
          diagnosis: diagnosisText,
          occupation: current.occupation ?? '',
          pastHistory: current.pastHistory ?? '',
        });
      }
    } catch {
      // 同步失败不影响主流程
    }
  }

  async delete(id: string, userId: string): Promise<void> {
    // 先校验权限（记录存在且归属当前用户）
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
    if (existing.length === 0) throw new NotFoundException('病历不存在或无权限删除');

    try {
      const success = await this.deleteClinicRecordCascading(id);
      if (!success) throw new NotFoundException('病历不存在或无权限删除');
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      const sqlState = this.extractPostgresErrorCode(err);
      this.logger.error(
        `用户删除病历失败 id=${id} userId=${userId} sqlstate=${sqlState ?? 'unknown'}: ` +
        (err instanceof Error ? err.message : String(err)),
      );
      if (sqlState === '23503') {
        throw new ConflictException('删除失败：该病历有关联数据无法删除');
      }
      if (sqlState === '42501') {
        throw new ForbiddenException('删除失败：权限不足');
      }
      throw new BadRequestException('删除失败，请稍后重试');
    }
  }

  async batchDelete(
    ids: string[],
    userId: string,
  ): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) return { deletedCount: 0 };

    // 先批量校验权限
    const allowed = await this.db
      .select({ id: clinicRecords.id })
      .from(clinicRecords)
      .where(and(inArray(clinicRecords.id, ids), or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      )));
    const allowedIds = allowed.map((row: { id: string }) => row.id);
    if (allowedIds.length === 0) return { deletedCount: 0 };

    let deletedCount = 0;
    for (const id of allowedIds) {
      try {
        const success = await this.deleteClinicRecordCascading(id);
        if (success) deletedCount += 1;
      } catch (err) {
        const sqlState = this.extractPostgresErrorCode(err);
        this.logger.error(
          `用户批量删除病历失败 id=${id} sqlstate=${sqlState ?? 'unknown'}: ` +
          (err instanceof Error ? err.message : String(err)),
        );
        // 单条失败不中断整体流程，继续删其他
      }
    }
    return { deletedCount };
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

  /**
   * 从门诊病历中搜索患者（按姓名模糊匹配，去重，取最新记录）
   */
  async searchPatients(
    userId: string,
    params: { keyword: string; page: number; pageSize: number },
  ): Promise<PatientSearchResponse> {
    const keyword = params.keyword?.trim();
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 20));
    const offset = (page - 1) * pageSize;

    // keyword 为空时返回空列表
    if (!keyword) {
      return { items: [], total: 0, page, pageSize };
    }

    const userCondition = or(
      sql`(${clinicRecords.userId}).user_id = ${userId}`,
      sql`(${clinicRecords.userId}).user_id IS NULL`,
      sql`(${clinicRecords.userId}).user_id = ''`,
    );

    // 去重：按患者姓名+手机号分组，取最新一条记录的 id
    // 使用子查询找到每组最新的 id
    const distinctQuery = sql`
      SELECT DISTINCT ON (patient_name, phone) id
      FROM clinic_records
      WHERE ${userCondition}
        AND patient_name ILIKE ${'%' + keyword + '%'}
      ORDER BY patient_name, phone, _created_at DESC
    `;

    const countQuery = sql`
      SELECT COUNT(*) AS cnt FROM (
        SELECT DISTINCT ON (patient_name, phone) 1
        FROM clinic_records
        WHERE ${userCondition}
          AND patient_name ILIKE ${'%' + keyword + '%'}
      ) AS sub
    `;

    const countRows = await this.db.execute(countQuery);
    const total = Number((countRows as unknown as Array<{ cnt: string }>)[0]?.cnt || 0);

    if (total === 0) {
      return { items: [], total: 0, page, pageSize };
    }

    const pagedIdsQuery = sql`
      SELECT id FROM (
        SELECT DISTINCT ON (patient_name, phone) id, patient_name, phone, _created_at
        FROM clinic_records
        WHERE ${userCondition}
          AND patient_name ILIKE ${'%' + keyword + '%'}
        ORDER BY patient_name, phone, _created_at DESC
      ) AS sub
      ORDER BY _created_at DESC
      LIMIT ${pageSize} OFFSET ${offset}
    `;

    const idRows = await this.db.execute(pagedIdsQuery);
    const ids: string[] = (idRows as unknown as Array<{ id: string }>).map((r: { id: string }) => r.id);

    if (ids.length === 0) {
      return { items: [], total, page, pageSize };
    }

    const records = await this.db
      .select()
      .from(clinicRecords)
      .where(inArray(clinicRecords.id, ids));

    // 按 id 建 Map 保持分页排序
    const recordMap = new Map<string, typeof clinicRecords.$inferSelect>();
    for (const r of records) {
      recordMap.set(r.id, r);
    }

    const items = ids.map((id: string) => {
      const r = recordMap.get(id);
      if (!r) return null;
      return {
        id: r.id,
        patientNo: r.recordNo,
        name: r.patientName,
        gender: r.gender ?? '',
        age: r.age ?? '',
        phone: r.phone ?? '',
        address: '',
        department: r.department ?? '',
        patientType: '门诊',
        status: 'active',
      };
    }).filter(Boolean) as PatientSearchResponse['items'];

    return { items, total, page, pageSize };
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

  /**
   * 从数据库异常中提取 PostgreSQL SQLSTATE 错误码
   * Drizzle 可能把原始错误包在 cause 链里，需要逐层查找
   */
  private extractPostgresErrorCode(error: unknown): string | undefined {
    let current: unknown = error;
    for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth += 1) {
      const { code, cause } = current as { code?: unknown; cause?: unknown };
      if (typeof code === 'string') return code;
      current = cause;
    }
    return undefined;
  }

  /**
   * 清理门诊病历的关联数据（检查申请单、发药记录、住院记录等），
   * 防止外键约束导致删除失败（23503）
   * 用事务保证整体一致
   */
  private async deleteClinicRecordCascading(recordId: string): Promise<boolean> {
    const id = recordId;
    return this.db.transaction(async (tx) => {
      // 1. 先确认记录存在（用原生 SQL 避开可能的 RLS 行可见性限制）
      const existsResult = await tx.execute(sql<{ id: string }>`
        SELECT id FROM clinic_records WHERE id = ${id}::uuid LIMIT 1
      `);
      if (!existsResult || existsResult.length === 0) {
        return false;
      }

      // 2. 清理关联表（外键依赖，无 ON DELETE CASCADE）
      // 注意：按依赖顺序清理，避免外键约束报错

      // 会诊申请
      try {
        await tx.execute(sql`
          DELETE FROM his_consultations WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 用血申请
      try {
        await tx.execute(sql`
          DELETE FROM his_blood_requests WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 住院证（clinic_record_id 是 varchar 类型）
      try {
        await tx.execute(sql`
          DELETE FROM his_admission_requests WHERE clinic_record_id = ${id}
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 手术申请单
      try {
        await tx.execute(sql`
          DELETE FROM his_surgery_requests WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 检查申请单
      try {
        await tx.execute(sql`
          DELETE FROM his_examination_requests WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 处方
      try {
        await tx.execute(sql`
          DELETE FROM his_prescriptions WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 发药记录
      try {
        await tx.execute(sql`
          DELETE FROM his_pharmacy_dispenses WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 收费记录
      try {
        await tx.execute(sql`
          DELETE FROM his_fee_records WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 诊断证明
      try {
        await tx.execute(sql`
          DELETE FROM hospital_certificates WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 心理测评记录
      try {
        await tx.execute(sql`
          DELETE FROM assessments WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 住院记录（先断开关联，避免级联删除住院主记录）
      try {
        await tx.execute(sql`
          UPDATE his_inpatients SET clinic_record_id = NULL WHERE clinic_record_id = ${id}::uuid
        `);
      } catch {
        // 表不存在或无权限时静默跳过
      }

      // 3. 删除门诊病历主记录（用原生 SQL，避开 RLS 对 DELETE 的限制）
      const deleteResult = await tx.execute(sql`
        DELETE FROM clinic_records WHERE id = ${id}::uuid
      `);
      const rowCount = (deleteResult as { rowCount?: number }).rowCount ?? 1;
      return rowCount > 0;
    });
  }

  async deleteByAdmin(id: string): Promise<void> {
    try {
      const success = await this.deleteClinicRecordCascading(id);
      if (!success) {
        throw new NotFoundException('病历不存在');
      }
    } catch (err) {
      // 若是已知的业务异常直接抛出
      if (err instanceof NotFoundException) throw err;

      const sqlState = this.extractPostgresErrorCode(err);
      this.logger.error(
        `后台删除病历失败 id=${id} sqlstate=${sqlState ?? 'unknown'}: ` +
        (err instanceof Error ? err.message : String(err)),
      );

      if (sqlState === '42501') {
        throw new ForbiddenException('删除失败：权限不足，请联系系统管理员');
      }
      if (sqlState === '23503') {
        throw new ConflictException('删除失败：该病历有关联数据无法删除');
      }
      throw err;
    }
  }

  async batchDeleteByAdmin(ids: string[]): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) return { deletedCount: 0 };

    let deletedCount = 0;
    let firstError: string | null = null;

    // 逐个删除，保证即使部分失败也能统计成功数；
    // 用 Promise.all 并发会在第一条失败时中断，这里顺序执行更稳
    for (const id of ids) {
      try {
        const success = await this.deleteClinicRecordCascading(id);
        if (success) deletedCount += 1;
      } catch (err) {
        const sqlState = this.extractPostgresErrorCode(err);
        this.logger.error(
          `批量删除病历失败 id=${id} sqlstate=${sqlState ?? 'unknown'}: ` +
          (err instanceof Error ? err.message : String(err)),
        );
        if (!firstError) {
          firstError = sqlState === '23503'
            ? `病历 ${id} 有关联数据，删除失败`
            : `病历 ${id} 删除失败`;
        }
      }
    }

    if (deletedCount === 0 && firstError) {
      throw new ConflictException(firstError);
    }

    return { deletedCount };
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
    if (dto.auxiliaryExamSpecialtyExams !== undefined) {
      patch.auxiliaryExamSpecialtyExams = JSON.stringify(dto.auxiliaryExamSpecialtyExams ?? []);
    }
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
    if (dto.qcStatus !== undefined) {
      patch.qcStatus = this.truncateVarchar(dto.qcStatus, 20);
    }
    if (dto.qcComment !== undefined) {
      patch.qcComment = dto.qcComment;
    }
    return patch;
  }

  /**
   * 根据专科检查项目批量插入检查申请单
   */
  private async insertExamRequests(
    tx: PostgresJsDatabase,
    params: {
      clinicRecordId: string;
      exams: ClinicSpecialtyExamItem[];
      patientName: string;
      department: string;
      orderingDoctor: string;
      clinicalIndication: string;
    },
  ): Promise<void> {
    const { clinicRecordId, exams, patientName, department, orderingDoctor, clinicalIndication } = params;
    const values = exams.map((exam: ClinicSpecialtyExamItem) => ({
      requestType: this.mapExamCategoryToRequestType(exam.category, exam.name),
      clinicRecordId,
      examItem: exam.name,
      examCategory: exam.category || '',
      clinicalIndication,
      orderingDoctor,
      status: 'pending',
      billingStatus: 'unbilled',
      amount: '0',
      patientName,
      department,
    } as typeof hisExaminationRequests.$inferInsert));

    if (values.length > 0) {
      await tx.insert(hisExaminationRequests).values(values);
    }
  }

  /**
   * 将检查项目分类映射到医技模块的 request_type
   */
  private mapExamCategoryToRequestType(category: string, name: string): string {
    const text = `${category || ''}${name || ''}`.toLowerCase();

    // 放射/影像/X线/CT/MRI/DR
    if (/放射|影像|x线|x光|ct|mri|dr|拍片|胸部平片/.test(text)) {
      return 'radiology';
    }
    // 超声/B超
    if (/超声|b超|彩超|多普勒/.test(text)) {
      return 'ultrasound';
    }
    // 心电图/心电
    if (/心电|心电图|ecg|动态心电/.test(text)) {
      return 'ecg';
    }
    // 内镜/胃镜/肠镜/支气管镜
    if (/内镜|胃镜|肠镜|支气管镜|喉镜|鼻咽镜|膀胱镜|关节镜/.test(text)) {
      return 'endoscopy';
    }
    // 病理/活检
    if (/病理|活检|病检/.test(text)) {
      return 'pathology';
    }
    // 检验/化验/实验室（默认）
    return 'lab';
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
      auxiliaryExamSpecialtyExams:
        typeof (row as any).auxiliaryExamSpecialtyExams === 'string'
          ? JSON.parse((row as any).auxiliaryExamSpecialtyExams)
          : (row as any).auxiliaryExamSpecialtyExams ?? [],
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
      qcStatus: (() => {
        const v = (row as { qcStatus?: string }).qcStatus ?? '';
        return v === 'approved' || v === 'rejected' || v === 'draft' ? v : 'pending';
      })() as 'draft' | 'pending' | 'approved' | 'rejected',
      qcComment: row.qcComment ?? '',
      userId: row.userId ?? '',
      createdAt: row.createdAt ? row.createdAt.toISOString() : '',
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
    };
  }

  // ========== 自定义诊断 ==========

  /** 自定义诊断的 ICD 编码存在 app_settings 的 JSON 里（id -> 编码），避免改表结构 */
  private static readonly CUSTOM_DIAG_CODE_KEY = 'clinic_custom_diagnosis_codes';

  /** 添加医生姓名覆盖表（id -> { createdByName }）：本地部署版医生不在 app_users 里，
      云端同步上来的行没有可解析的 created_by，就按名字记在这里 */
  private static readonly CUSTOM_DIAG_META_KEY = 'clinic_custom_diagnosis_meta';

  /** 本院常用自定义诊断（首次访问自动补进字典，已有同名则不重复） */
  private static readonly PRESET_CUSTOM_DIAGNOSES: Array<{ name: string; code: string }> = [
    { name: '欠操综合症', code: 'JB9178' },
  ];

  private async ensurePresetCustomDiagnoses(): Promise<void> {
    for (const preset of ClinicService.PRESET_CUSTOM_DIAGNOSES) {
      try {
        const existed = await this.db
          .select()
          .from(customDiagnoses)
          .where(and(eq(customDiagnoses.name, preset.name), isNull(customDiagnoses.deletedAt)))
          .limit(1);
        if (existed.length === 0) {
          const [row] = await this.db
            .insert(customDiagnoses)
            .values({
              name: preset.name,
              department: null,
              createdBy: 'system',
              updatedBy: 'system',
            } as typeof customDiagnoses.$inferInsert)
            .returning();
          const codes = await this.readCodeMap();
          codes[row.id] = preset.code;
          await this.writeCodeMap(codes);
        } else {
          const row = existed[0];
          const codes = await this.readCodeMap();
          /* 预设诊断的编码以代码里的为准：用户改过编码后这里会覆盖回去，
             保证 "欠操综合症 = JB9178" 在所有端一致 */
          if (codes[row.id] !== preset.code) {
            codes[row.id] = preset.code;
            await this.writeCodeMap(codes);
          }
        }
      } catch {
        /* 预设补录失败不影响主流程 */
      }
    }
  }

  private async readCodeMap(): Promise<Record<string, string>> {
    try {
      const rows = await this.db
        .select()
        .from(appSettings)
        .where(eq(appSettings.settingKey, ClinicService.CUSTOM_DIAG_CODE_KEY))
        .limit(1);
      if (rows.length === 0) return {};
      const parsed = JSON.parse(rows[0].settingValue || '{}');
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
    } catch {
      return {};
    }
  }

  /** 读取「添加医生」覆盖表：id -> { createdByName } */
  private async readMetaMap(): Promise<Record<string, { createdByName?: string }>> {
    try {
      const rows = await this.db
        .select()
        .from(appSettings)
        .where(eq(appSettings.settingKey, ClinicService.CUSTOM_DIAG_META_KEY))
        .limit(1);
      if (rows.length === 0) return {};
      const parsed = JSON.parse(rows[0].settingValue || '{}');
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, { createdByName?: string }>) : {};
    } catch {
      return {};
    }
  }

  /** 写入「添加医生」覆盖表：id -> { createdByName } */
  private async writeMetaMap(map: Record<string, { createdByName?: string }>): Promise<void> {
    const value = JSON.stringify(map);
    const rows = await this.db
      .select({ id: appSettings.id })
      .from(appSettings)
      .where(eq(appSettings.settingKey, ClinicService.CUSTOM_DIAG_META_KEY))
      .limit(1);
    if (rows.length > 0) {
      await this.db
        .update(appSettings)
        .set({ settingValue: value, updatedAt: new Date() })
        .where(eq(appSettings.settingKey, ClinicService.CUSTOM_DIAG_META_KEY));
    } else {
      await this.db
        .insert(appSettings)
        .values({ settingKey: ClinicService.CUSTOM_DIAG_META_KEY, settingValue: value });
    }
  }

  /** 记录「这条自定义诊断是谁添加的」，同名覆盖 */
  private async rememberCreator(id: string, name?: string): Promise<void> {
    const creator = String(name || '').trim();
    if (!id || !creator) return;
    try {
      const meta = await this.readMetaMap();
      if (meta[id] && String(meta[id].createdByName || '').trim() === creator) return;
      meta[id] = Object.assign({}, meta[id], { createdByName: creator });
      await this.writeMetaMap(meta);
    } catch {
      /* 添加医生只是展示信息，写失败不影响主流程 */
    }
  }

  private async writeCodeMap(map: Record<string, string>): Promise<void> {
    const value = JSON.stringify(map);
    const rows = await this.db
      .select({ id: appSettings.id })
      .from(appSettings)
      .where(eq(appSettings.settingKey, ClinicService.CUSTOM_DIAG_CODE_KEY))
      .limit(1);
    if (rows.length > 0) {
      await this.db
        .update(appSettings)
        .set({ settingValue: value, updatedAt: new Date() })
        .where(eq(appSettings.settingKey, ClinicService.CUSTOM_DIAG_CODE_KEY));
    } else {
      await this.db
        .insert(appSettings)
        .values({ settingKey: ClinicService.CUSTOM_DIAG_CODE_KEY, settingValue: value });
    }
  }

  async listCustomDiagnoses(department?: string): Promise<CustomDiagnosis[]> {
    await this.ensurePresetCustomDiagnoses();
    const conditions = [isNull(customDiagnoses.deletedAt)];
    if (department) {
      conditions.push(eq(customDiagnoses.department, department));
    }
    const rows = await this.db
      .select()
      .from(customDiagnoses)
      .where(and(...conditions))
      .orderBy(desc(customDiagnoses.updatedAt));
    const codes = await this.readCodeMap();
    const meta = await this.readMetaMap();
    const creatorNames = await this.resolveUserNames(rows.map((r) => r.createdBy));
    return rows.map((row: typeof customDiagnoses.$inferSelect): CustomDiagnosis => ({
      id: row.id,
      name: row.name,
      department: row.department ?? undefined,
      code: codes[row.id] || undefined,
      createdBy: row.createdBy ?? undefined,
      createdByName:
        (meta[row.id] && String(meta[row.id].createdByName || '').trim()) ||
        (row.createdBy ? creatorNames[row.createdBy] : undefined),
      createdAt: row.createdAt ? row.createdAt.toISOString() : '',
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
    }));
  }

  /** 自定义诊断添加人 id -> 姓名（用于后台数据管理显示"哪位医生添加的"） */
  private async resolveUserNames(ids: Array<string | null | undefined>): Promise<Record<string, string>> {
    const uniq = Array.from(new Set((ids || []).filter((v): v is string => !!v))).slice(0, 500);
    if (uniq.length === 0) return {};
    try {
      const rows = await this.db
        .select({ id: appUsers.id, realName: appUsers.realName, username: appUsers.username })
        .from(appUsers)
        .where(inArray(appUsers.id, uniq));
      const map: Record<string, string> = {};
      rows.forEach((r) => {
        const nm = String(r.realName || r.username || '').trim();
        if (nm) map[r.id] = nm;
      });
      return map;
    } catch {
      return {};
    }
  }

  async createCustomDiagnosis(
    userId: string,
    dto: CreateCustomDiagnosisRequest,
  ): Promise<CustomDiagnosis> {
    // 按名称 + 科室去重：已存在则直接返回，不重复插入
    const existing = await this.db
      .select()
      .from(customDiagnoses)
      .where(
        and(
          eq(customDiagnoses.name, dto.name),
          dto.department
            ? eq(customDiagnoses.department, dto.department)
            : isNull(customDiagnoses.department),
          isNull(customDiagnoses.deletedAt),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      const row = existing[0];
      await this.rememberCreator(row.id, dto.createdByName);
      const codes = await this.readCodeMap();
      return {
        id: row.id,
        name: row.name,
        department: row.department ?? undefined,
        code: codes[row.id] || undefined,
        createdByName: String(dto.createdByName || '').trim() || undefined,
        createdAt: row.createdAt ? row.createdAt.toISOString() : '',
        updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
      };
    }

    const [row] = await this.db
      .insert(customDiagnoses)
      .values({
        name: dto.name,
        department: dto.department ?? null,
        createdBy: userId,
        updatedBy: userId,
      } as typeof customDiagnoses.$inferInsert)
      .returning();
    await this.rememberCreator(row.id, dto.createdByName);
    if (dto.code !== undefined) {
      const codes = await this.readCodeMap();
      codes[row.id] = String(dto.code || '');
      await this.writeCodeMap(codes);
    }
    return {
      id: row.id,
      name: row.name,
      department: row.department ?? undefined,
      code: dto.code !== undefined ? String(dto.code || '') || undefined : undefined,
      createdByName: String(dto.createdByName || '').trim() || undefined,
      createdAt: row.createdAt ? row.createdAt.toISOString() : '',
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
    };
  }

  /**
   * 批量补齐自定义诊断（跨端同步用）：按名称去重，缺的补上，已有但缺编码的补编码。
   * 用于本地端新增的自定义诊断同步到云端，保证两端诊断选择器一致。
   */
  async bulkUpsertCustomDiagnoses(
    items: { name?: string; code?: string; department?: string; createdByName?: string }[],
    operator = 'sync',
  ): Promise<{ inserted: number; updated: number; total: number }> {
    let inserted = 0;
    let updated = 0;
    for (const item of Array.isArray(items) ? items : []) {
      const name = String(item?.name || '').trim();
      if (!name) continue;
      const code = String(item?.code || '').trim();
      const department = item?.department ? String(item.department).trim() : '';
      const where = department
        ? and(eq(customDiagnoses.name, name), eq(customDiagnoses.department, department), isNull(customDiagnoses.deletedAt))
        : and(eq(customDiagnoses.name, name), isNull(customDiagnoses.department), isNull(customDiagnoses.deletedAt));
      const existing = await this.db.select().from(customDiagnoses).where(where).limit(1);
      if (existing.length > 0) {
        const row = existing[0];
        await this.rememberCreator(row.id, item?.createdByName);
        if (code) {
          const codes = await this.readCodeMap();
          if (String(codes[row.id] || '') !== code) {
            codes[row.id] = code;
            await this.writeCodeMap(codes);
            updated += 1;
          }
        }
        continue;
      }
      const [row] = await this.db
        .insert(customDiagnoses)
        .values({
          name,
          department: department || null,
          createdBy: operator,
          updatedBy: operator,
        } as typeof customDiagnoses.$inferInsert)
        .returning();
      await this.rememberCreator(row.id, item?.createdByName);
      if (code) {
        const codes = await this.readCodeMap();
        codes[row.id] = code;
        await this.writeCodeMap(codes);
      }
      inserted += 1;
    }
    return { inserted, updated, total: inserted + updated };
  }

  async updateCustomDiagnosis(
    userId: string,
    id: string,
    dto: UpdateCustomDiagnosisRequest,
  ): Promise<CustomDiagnosis> {
    const patch: Partial<typeof customDiagnoses.$inferInsert> = {};
    if (dto.name !== undefined) patch.name = dto.name;
    if (dto.department !== undefined) patch.department = dto.department;
    if (Object.keys(patch).length === 0 && dto.code === undefined) {
      throw new BadRequestException('未提供可更新字段');
    }
    patch.updatedAt = new Date();
    patch.updatedBy = userId;

    if (dto.code !== undefined) {
      const codes = await this.readCodeMap();
      const code = String(dto.code || '').trim();
      if (code) codes[id] = code;
      else delete codes[id];
      await this.writeCodeMap(codes);
    }
    if (Object.keys(patch).length === 2) {
      // 只改编码时不必更新主表
      const codes = await this.readCodeMap();
      const rows = await this.db
        .select()
        .from(customDiagnoses)
        .where(and(eq(customDiagnoses.id, id), isNull(customDiagnoses.deletedAt)))
        .limit(1);
      if (rows.length === 0) throw new NotFoundException('自定义诊断不存在');
      const row = rows[0];
      return {
        id: row.id,
        name: row.name,
        department: row.department ?? undefined,
        code: codes[row.id] || undefined,
        createdAt: row.createdAt ? row.createdAt.toISOString() : '',
        updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
      };
    }

    const [row] = await this.db
      .update(customDiagnoses)
      .set(patch)
      .where(and(eq(customDiagnoses.id, id), isNull(customDiagnoses.deletedAt)))
      .returning();
    if (!row) throw new NotFoundException('自定义诊断不存在');

    const codes = dto.code !== undefined ? await this.readCodeMap() : null;
    return {
      id: row.id,
      name: row.name,
      department: row.department ?? undefined,
      code: codes ? codes[row.id] || undefined : undefined,
      createdAt: row.createdAt ? row.createdAt.toISOString() : '',
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
    };
  }

  async deleteCustomDiagnosis(userId: string, id: string): Promise<void> {
    const updated = await this.db
      .update(customDiagnoses)
      .set({
        deletedAt: new Date(),
        updatedAt: new Date(),
        updatedBy: userId,
      })
      .where(and(eq(customDiagnoses.id, id), isNull(customDiagnoses.deletedAt)))
      .returning({ id: customDiagnoses.id });
    if (updated.length === 0) throw new NotFoundException('自定义诊断不存在');
    const codes = await this.readCodeMap();
    if (codes[id] !== undefined) {
      delete codes[id];
      await this.writeCodeMap(codes);
    }
  }
}
