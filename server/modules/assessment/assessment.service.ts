import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, like, count } from 'drizzle-orm';
import {
  assessments,
  assessmentTasks,
  assessmentTaskRecords,
  userSessions,
  assessmentCodes,
  hisExaminationRequests,
} from '@server/database/schema';
import type {
  CreateAssessmentRequest,
  GetAssessmentResponse,
  GetAssessmentCodeResponse,
  ReliabilityResult,
  AssessmentTask,
  TaskSubmitAssessmentRequest,
  ClinicAssessmentResult,
  SearchAssessmentsResponse,
  AssessmentRecord,
} from '@shared/api.interface';

@Injectable()
export class AssessmentService {
  private readonly logger = new Logger(AssessmentService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async create(dto: CreateAssessmentRequest, appUserToken?: string): Promise<string> {
    // 校验测评码（如果提供）：必须为 active 状态
    let codeId: string | undefined;
    if (dto.assessmentCode) {
      const codeRow = await this.db
        .select()
        .from(assessmentCodes)
        .where(eq(assessmentCodes.code, dto.assessmentCode))
        .limit(1);
      if (codeRow.length === 0) {
        throw new BadRequestException('测评码不存在');
      }
      const code = codeRow[0];
      codeId = codeRow[0].id;
      if (code.status === 'completed' || code.status === 'used') {
        throw new ConflictException('该测评码已完成测评，不可重复作答');
      }
      if (code.status !== 'active') {
        throw new ConflictException('该测评码已失效');
      }
      // 检查是否过期
      if (code.expiresAt && code.expiresAt.getTime() < Date.now()) {
        throw new ConflictException('该测评码已过期');
      }
    }

    let appUserId: string | undefined;
    if (appUserToken) {
      try {
        const [session] = await this.db
          .select()
          .from(userSessions)
          .where(eq(userSessions.sessionToken, appUserToken))
          .limit(1);
        if (session && session.expiresAt.getTime() > Date.now()) {
          appUserId = session.userId;
        }
      } catch {
        // ignore verification errors, proceed without user association
      }
    }

    const values: Record<string, unknown> = {
      scaleKey: dto.scaleKey,
      scaleName: dto.scaleName,
      userName: dto.userName,
      gender: dto.gender,
      age: dto.age,
      education: dto.education,
      maritalStatus: dto.maritalStatus,
      isAnonymous: dto.isAnonymous,
      answers: dto.answers as unknown as Record<string, unknown>,
      totalScore: dto.totalScore,
      factorScores: dto.factorScores as unknown as Record<string, unknown>,
      resultLevel: dto.resultLevel,
      resultDiagnosis: dto.resultDiagnosis,
      resultSuggestion: dto.resultSuggestion,
      symptomDescription: dto.symptomDescription ?? '',
      reliability: dto.reliability !== null
        ? (dto.reliability as unknown as Record<string, unknown>)
        : null,
      durationMs: dto.durationMs,
    };
    if (appUserId) {
      values.appUserId = appUserId;
    }
    const safeClinicRecordId = this.safeUuid(dto.clinicRecordId);
    if (safeClinicRecordId) {
      values.clinicRecordId = safeClinicRecordId;
      const existing = await this.db
        .select({ id: assessments.id })
        .from(assessments)
        .where(
          and(
            eq(assessments.clinicRecordId, safeClinicRecordId),
            eq(assessments.scaleKey, dto.scaleKey),
          ),
        )
        .limit(1);
      if (existing.length > 0) {
        throw new ConflictException('该病历已完成此测评，请勿重复提交');
      }
    }

    const [row] = await this.db
      .insert(assessments)
      .values(values as typeof assessments.$inferInsert)
      .returning({ id: assessments.id });

    if (!row) {
      throw new Error('创建测评记录失败');
    }

    // 标记测评码为已使用
    let codeRow: typeof assessmentCodes.$inferSelect | undefined;
    if (codeId) {
      const [updated] = await this.db
        .update(assessmentCodes)
        .set({
          status: 'completed',
          usedAt: new Date(),
          assessmentId: row.id,
        })
        .where(eq(assessmentCodes.id, codeId))
        .returning();
      codeRow = updated;
    }

    // 回写病历辅助检查（his_examination_requests）
    this.writeBackExaminationResult({
      assessmentId: row.id,
      scaleKey: dto.scaleKey,
      scaleName: dto.scaleName,
      totalScore: dto.totalScore,
      factorScores: dto.factorScores,
      resultLevel: dto.resultLevel,
      resultDiagnosis: dto.resultDiagnosis,
      resultSuggestion: dto.resultSuggestion,
      clinicRecordId: safeClinicRecordId,
      patientName: dto.userName,
      codePatientName: codeRow?.patientName ?? undefined,
      codePatientKey: codeRow?.patientKey ?? undefined,
    }).catch((err: unknown) => {
      this.logger.warn('回写辅助检查结果失败', err instanceof Error ? err.message : String(err));
    });

    this.logger.log(`测评记录已创建: ${row.id}`);
    return row.id;
  }

  /**
   * 根据测评码获取码状态与关联信息
   * 用于扫码进入测评页时的一次性校验
   */
  async getAssessmentCode(code: string): Promise<GetAssessmentCodeResponse> {
    const rows = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.code, code))
      .limit(1);

    if (rows.length === 0) {
      throw new NotFoundException('测评码不存在');
    }

    const row = rows[0];
    const isExpired = row.expiresAt && row.expiresAt.getTime() < Date.now();
    const isUsed = row.status === 'completed' || row.status === 'used';

    if (isUsed) {
      throw new ConflictException('该测评码已完成测评，不可重复作答');
    }
    if (isExpired) {
      throw new ConflictException('该测评码已过期');
    }
    if (row.status !== 'active') {
      throw new ConflictException('该测评码已失效');
    }

    return {
      code: row.code,
      status: 'active',
      used: false,
      scaleKey: row.scaleKey ?? undefined,
      scaleName: row.scaleName ?? undefined,
      patientName: row.patientName ?? undefined,
      patientKey: row.patientKey ?? undefined,
      assessmentId: row.assessmentId ?? undefined,
      // assessment_codes 没有 clinic_record_id 字段，不从这里返回
      expiresAt: row.expiresAt ? row.expiresAt.toISOString() : undefined,
      usedAt: row.usedAt ? row.usedAt.toISOString() : undefined,
    };
  }

  /**
   * 回写病历辅助检查结果
   * 优先按 clinicRecordId + examItem 匹配，兜底按 patientName + examItem + status='pending' 匹配
   * 找不到时仅打 warn 日志，不抛出异常
   */
  private async writeBackExaminationResult(params: {
    assessmentId: string;
    scaleKey: string;
    scaleName: string;
    totalScore: number;
    factorScores: Record<string, number>;
    resultLevel: string;
    resultDiagnosis: string;
    resultSuggestion: string;
    clinicRecordId?: string;
    patientName: string;
    codePatientName?: string;
    codePatientKey?: string;
  }): Promise<void> {
    const {
      assessmentId,
      scaleKey,
      scaleName,
      totalScore,
      factorScores,
      resultLevel,
      resultDiagnosis,
      resultSuggestion,
      clinicRecordId,
      patientName,
      codePatientName,
      codePatientKey,
    } = params;

    const resultSummary = `总分：${totalScore}，分级：${resultLevel}，结论：${resultDiagnosis}`;
    const resultData = {
      assessmentId,
      totalScore,
      factorScores,
      resultLevel,
      resultDiagnosis,
      resultSuggestion,
      scaleKey,
      scaleName,
    };

    let examRows: typeof hisExaminationRequests.$inferSelect[] = [];

    // 优先方案：按 clinicRecordId + examItem 匹配
    if (clinicRecordId) {
      examRows = await this.db
        .select()
        .from(hisExaminationRequests)
        .where(
          and(
            eq(hisExaminationRequests.clinicRecordId, clinicRecordId),
            eq(hisExaminationRequests.examItem, scaleName),
          ),
        )
        .limit(1);
    }

    // 兜底方案：按 patientName + examItem + status='pending' 匹配
    if (examRows.length === 0) {
      const nameToMatch = codePatientName || patientName;
      if (nameToMatch) {
        examRows = await this.db
          .select()
          .from(hisExaminationRequests)
          .where(
            and(
              eq(hisExaminationRequests.examItem, scaleName),
              eq(hisExaminationRequests.status, 'pending'),
              eq(hisExaminationRequests.patientName, nameToMatch),
            ),
          )
          .orderBy(desc(hisExaminationRequests.createdAt))
          .limit(1);
      }
    }

    if (examRows.length === 0) {
      this.logger.warn(
        `未找到匹配的辅助检查记录，跳过回写: scale=${scaleName}, ` +
        `clinicRecordId=${clinicRecordId ?? 'N/A'}, patient=${codePatientName || patientName}`,
      );
      return;
    }

    const examRow = examRows[0];
    await this.db
      .update(hisExaminationRequests)
      .set({
        status: 'completed',
        result: resultSummary,
        resultData: resultData as unknown as Record<string, unknown>,
        resultTime: new Date(),
      })
      .where(eq(hisExaminationRequests.id, examRow.id));

    this.logger.log(
      `辅助检查结果已回写: examId=${examRow.id}, scale=${scaleName}, assessment=${assessmentId}`,
    );
  }

  async findOne(id: string): Promise<GetAssessmentResponse> {
    if (!this.isValidUuid(id)) {
      throw new NotFoundException('测评记录不存在');
    }
    const [row] = await this.db
      .select()
      .from(assessments)
      .where(eq(assessments.id, id))
      .limit(1);

    if (!row) {
      throw new NotFoundException('测评记录不存在');
    }

    return this.mapToResponse(row);
  }

  private isValidUuid(id: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  }

  private safeUuid(value: string | undefined | null): string | undefined {
    if (!value) return undefined;
    return this.isValidUuid(value) ? value : undefined;
  }

  async getActiveTask(id: string): Promise<AssessmentTask> {
    if (!this.isValidUuid(id)) {
      throw new NotFoundException('任务不存在');
    }
    const [row] = await this.db
      .select()
      .from(assessmentTasks)
      .where(eq(assessmentTasks.id, id))
      .limit(1);

    if (!row || !row.isActive) {
      throw new NotFoundException('测评任务不存在或未激活');
    }

    return {
      id: row.id,
      name: row.name,
      description: row.description ?? '',
      scaleKeys: (row.scaleKeys ?? []) as string[],
      requireInfo: row.requireInfo,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async submitTaskAssessment(dto: TaskSubmitAssessmentRequest, appUserToken?: string): Promise<{ assessmentId: string }> {
    const task = await this.getActiveTask(dto.taskId);

    const assessmentId = await this.create({
      scaleKey: dto.scaleKey,
      scaleName: dto.scaleName,
      userName: dto.userName,
      gender: dto.gender,
      age: dto.age,
      education: dto.education,
      maritalStatus: dto.maritalStatus,
      isAnonymous: dto.isAnonymous,
      answers: dto.answers,
      totalScore: dto.totalScore,
      factorScores: dto.factorScores,
      resultLevel: dto.resultLevel,
      resultDiagnosis: dto.resultDiagnosis,
      resultSuggestion: dto.resultSuggestion,
      symptomDescription: dto.symptomDescription,
      reliability: dto.reliability,
      durationMs: dto.durationMs,
    }, appUserToken);

    await this.db.insert(assessmentTaskRecords).values({
      taskId: task.id,
      assessmentId,
      participantKey: dto.participantKey,
    });

    this.logger.log(`任务测评已提交: task=${task.id}, assessment=${assessmentId}`);
    return { assessmentId };
  }

  private mapToResponse(row: typeof assessments.$inferSelect): GetAssessmentResponse {
    return {
      id: row.id,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      userName: row.userName,
      gender: row.gender,
      age: row.age ?? '',
      education: row.education ?? '',
      maritalStatus: row.maritalStatus ?? '',
      isAnonymous: row.isAnonymous,
      answers: (row.answers ?? []) as number[],
      totalScore: row.totalScore ?? 0,
      factorScores: (row.factorScores ?? {}) as Record<string, number>,
      resultLevel: row.resultLevel ?? '',
      resultDiagnosis: row.resultDiagnosis ?? '',
      resultSuggestion: row.resultSuggestion ?? '',
      symptomDescription: '',
      reliability: (row.reliability ?? null) as ReliabilityResult | null,
      durationMs: row.durationMs ?? 0,
      clinicRecordId: row.clinicRecordId ?? undefined,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async search(
    userName?: string,
    scaleKey?: string,
    page: number = 1,
    pageSize: number = 20,
  ): Promise<SearchAssessmentsResponse> {
    const conditions = [];
    if (userName) {
      conditions.push(like(assessments.userName, `%${userName}%`));
    }
    if (scaleKey) {
      conditions.push(eq(assessments.scaleKey, scaleKey));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (page - 1) * pageSize;

    const [countResult, rows] = await Promise.all([
      this.db
        .select({ count: count() })
        .from(assessments)
        .where(whereClause),
      this.db
        .select()
        .from(assessments)
        .where(whereClause)
        .orderBy(desc(assessments.createdAt))
        .limit(pageSize)
        .offset(offset),
    ]);

    const total = Number(countResult[0]?.count ?? 0);
    const items: AssessmentRecord[] = rows.map((row) => ({
      id: row.id,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      userName: row.userName,
      gender: row.gender,
      age: row.age ?? '',
      education: row.education ?? '',
      maritalStatus: row.maritalStatus ?? '',
      isAnonymous: row.isAnonymous,
      answers: (row.answers ?? []) as number[],
      totalScore: row.totalScore ?? 0,
      factorScores: (row.factorScores ?? {}) as Record<string, number>,
      resultLevel: row.resultLevel ?? '',
      resultDiagnosis: row.resultDiagnosis ?? '',
      resultSuggestion: row.resultSuggestion ?? '',
      symptomDescription: '',
      reliability: (row.reliability ?? null) as ReliabilityResult | null,
      durationMs: row.durationMs ?? 0,
      createdAt: row.createdAt.toISOString(),
    }));

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async findByClinicRecordId(clinicRecordId: string): Promise<ClinicAssessmentResult[]> {
    if (!this.isValidUuid(clinicRecordId)) {
      return [];
    }
    const rows = await this.db
      .select({
        id: assessments.id,
        scaleKey: assessments.scaleKey,
        scaleName: assessments.scaleName,
        totalScore: assessments.totalScore,
        resultLevel: assessments.resultLevel,
        resultDiagnosis: assessments.resultDiagnosis,
        resultSuggestion: assessments.resultSuggestion,
        factorScores: assessments.factorScores,
        createdAt: assessments.createdAt,
      })
      .from(assessments)
      .where(eq(assessments.clinicRecordId, clinicRecordId))
      .orderBy(desc(assessments.createdAt));

    return rows.map((row) => ({
      id: row.id,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      totalScore: row.totalScore ?? 0,
      resultLevel: row.resultLevel ?? '',
      resultDiagnosis: row.resultDiagnosis ?? '',
      resultSuggestion: row.resultSuggestion ?? '',
      factorScores: (row.factorScores ?? {}) as Record<string, number>,
      createdAt: row.createdAt.toISOString(),
    }));
  }
}
