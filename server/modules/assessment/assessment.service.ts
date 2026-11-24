import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, like, count, inArray, or, isNull } from 'drizzle-orm';
import {
  assessments,
  assessmentTasks,
  assessmentTaskRecords,
  userSessions,
  assessmentCodes,
  appSettings,
  hisExaminationRequests,
  clinicRecords,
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
  GetAssessmentBatchResponse,
  GetAssessmentBatchItem,
} from '@shared/api.interface';

@Injectable()
export class AssessmentService {
  private readonly logger = new Logger(AssessmentService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  /** 本地同步的专属码影子数据（assessment_codes 直写被平台库拒绝时落在 app_settings）。 */
  private async loadSyncedCode(
    code: string,
  ): Promise<{ settingId: string; data: Record<string, any> } | null> {
    const rows = await this.db
      .select({ id: appSettings.id, value: appSettings.settingValue })
      .from(appSettings)
      .where(eq(appSettings.settingKey, `__emr_code__:${code}`))
      .limit(1);
    if (rows.length === 0) return null;
    try {
      return { settingId: rows[0].id, data: JSON.parse(rows[0].value) as Record<string, any> };
    } catch {
      return null;
    }
  }

  private async loadSyncedCodes(): Promise<Array<{ settingId: string; data: Record<string, any> }>> {
    const rows = await this.db
      .select({ id: appSettings.id, value: appSettings.settingValue })
      .from(appSettings)
      .where(like(appSettings.settingKey, '__emr_code__:%'));
    const out: Array<{ settingId: string; data: Record<string, any> }> = [];
    for (const row of rows) {
      try {
        out.push({ settingId: row.id, data: JSON.parse(row.value) as Record<string, any> });
      } catch {
        // 跳过损坏的 JSON
      }
    }
    return out;
  }

  async create(dto: CreateAssessmentRequest, appUserToken?: string): Promise<string> {
    // 校验测评码（如果提供）：必须为 active 状态
    let codeId: string | undefined;
    let syncedCodeSettingId: string | undefined;
    let syncedCodeData: Record<string, any> | undefined;
    let codeRow: Record<string, any> | undefined;
    if (dto.assessmentCode) {
      const rows = await this.db
        .select()
        .from(assessmentCodes)
        .where(eq(assessmentCodes.code, dto.assessmentCode))
        .limit(1);
      codeRow = rows[0] as Record<string, any> | undefined;
      if (!codeRow) {
        const synced = await this.loadSyncedCode(dto.assessmentCode);
        if (synced) {
          syncedCodeSettingId = synced.settingId;
          syncedCodeData = synced.data;
          codeRow = {
            code: synced.data.code,
            status: synced.data.status,
            expiresAt: synced.data.expires_at ? new Date(synced.data.expires_at) : undefined,
            scaleKey: synced.data.scale_key,
            scaleName: synced.data.scale_name,
            patientName: synced.data.patient_name,
            patientKey: synced.data.patient_key,
          };
        }
      }
      if (!codeRow) {
        throw new BadRequestException('测评码不存在');
      }
      codeId = codeRow.id;
      if (codeRow.status === 'completed' || codeRow.status === 'used') {
        throw new ConflictException('该测评码已完成测评，不可重复作答');
      }
      if (codeRow.status !== 'active') {
        throw new ConflictException('该测评码已失效');
      }
      // 检查是否过期
      if (codeRow.expiresAt && codeRow.expiresAt.getTime() < Date.now()) {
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
    const requestedClinicRecordId = this.safeUuid(dto.clinicRecordId);
    let safeClinicRecordId = requestedClinicRecordId;
    if (requestedClinicRecordId) {
      /* 扫码测评常带着本地 EMR 的病历号，这个病历在云端库里可能并不存在。
         直接写 clinic_record_id 会撞外键，Postgres 抛 500，前端就一直卡在“正在提交”。
         这里先确认病历存在，不存在就按“未关联病历”保存，测评本身不能因此失败。 */
      const recordExists = await this.db
        .select({ id: clinicRecords.id })
        .from(clinicRecords)
        .where(eq(clinicRecords.id, requestedClinicRecordId))
        .limit(1);
      if (recordExists.length === 0) {
        this.logger.warn(
          `测评携带的病历不存在（${requestedClinicRecordId}），改为未关联保存`,
        );
        safeClinicRecordId = undefined;

        /* 云端病历缺失时，专属测评仍按“病历号 + 患者身份 + 量表”兜底防重：
           同一患者在该任务下已提交过同一量表，不允许再次作答。 */
        const identityName = dto.userName?.trim();
        const identityAge = String(dto.age ?? '').trim();
        const identityGender = this.normalizeGender(dto.gender);
        if (identityName && identityGender && identityAge) {
          const duplicate = await this.db
            .select({ id: assessments.id })
            .from(assessments)
            .where(
              and(
                eq(assessments.userName, identityName),
                or(eq(assessments.gender, dto.gender), eq(assessments.gender, identityGender)),
                eq(assessments.age, identityAge),
                eq(assessments.scaleKey, dto.scaleKey),
              ),
            )
            .limit(1);
          if (duplicate.length > 0) {
            throw new ConflictException('该患者已完成此测评，请勿重复提交');
          }
        }
      } else {
        values.clinicRecordId = requestedClinicRecordId;
        const existing = await this.db
          .select({ id: assessments.id })
          .from(assessments)
          .where(
            and(
              eq(assessments.clinicRecordId, requestedClinicRecordId),
              eq(assessments.scaleKey, dto.scaleKey),
            ),
          )
          .limit(1);
        if (existing.length > 0) {
          throw new ConflictException('该病历已完成此测评，请勿重复提交');
        }
      }
    }

    let row: { id: string } | undefined;
    try {
      [row] = await this.db
        .insert(assessments)
        .values(values as typeof assessments.$inferInsert)
        .returning({ id: assessments.id });
    } catch (insertErr) {
      if (!safeClinicRecordId) throw insertErr;
      /* 外键兜底：即使前面查到存在，也可能存在并发删除/权限差异，重试一次不带病历号 */
      this.logger.warn(
        `测评写入带病历号失败，改为未关联保存：${insertErr instanceof Error ? insertErr.message : String(insertErr)}`,
      );
      delete (values as Record<string, unknown>).clinicRecordId;
      safeClinicRecordId = undefined;
      [row] = await this.db
        .insert(assessments)
        .values(values as typeof assessments.$inferInsert)
        .returning({ id: assessments.id });
    }

    if (!row) {
      throw new Error('创建测评记录失败');
    }

    // 标记测评码为已使用
    if (syncedCodeSettingId) {
      const updatedData = {
        ...(syncedCodeData || {}),
        status: 'completed',
        used_at: new Date().toISOString(),
        assessment_id: row.id,
      };
      await this.db
        .update(appSettings)
        .set({ settingValue: JSON.stringify(updatedData) })
        .where(eq(appSettings.id, syncedCodeSettingId));
      codeRow = {
        ...(codeRow || {}),
        status: 'completed',
        usedAt: new Date(),
        assessmentId: row.id,
      };
    } else if (codeId) {
      const [updated] = await this.db
        .update(assessmentCodes)
        .set({
          status: 'completed',
          usedAt: new Date(),
          assessmentId: row.id,
        })
        .where(eq(assessmentCodes.id, codeId))
        .returning();
      codeRow = updated as Record<string, any> | undefined;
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

    let row = rows[0] as Record<string, any> | undefined;
    if (!row) {
      const synced = await this.loadSyncedCode(code);
      if (!synced) {
        throw new NotFoundException('测评码不存在');
      }
      const data = synced.data;
      row = {
        code: data.code,
        status: data.status,
        expiresAt: data.expires_at ? new Date(data.expires_at) : undefined,
        usedAt: data.used_at ? new Date(data.used_at) : undefined,
        assessmentId: data.assessment_id,
        scaleKey: data.scale_key,
        scaleName: data.scale_name,
        patientName: data.patient_name,
        patientKey: data.patient_key,
      };
    }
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
   * 按批次 ID 查询整组测评码（受测者进入批次页查看各量表完成状态）
   */
  async getAssessmentBatch(batchId: string): Promise<GetAssessmentBatchResponse> {
    const rows = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.batchId, batchId));

    const now = Date.now();
    const items: GetAssessmentBatchItem[] = [];
    let patientName: string | undefined;

    if (rows.length > 0) {
      for (const row of rows) {
        const isCompleted = row.status === 'completed' || row.status === 'used';
        const isExpired = !isCompleted && row.expiresAt && row.expiresAt.getTime() < now;
        const status: GetAssessmentBatchItem['status'] = isCompleted
          ? 'completed'
          : isExpired
            ? 'expired'
            : 'active';
        items.push({
          code: row.code,
          scaleKey: row.scaleKey,
          scaleName: row.scaleName,
          status,
        });
        if (!patientName && row.patientName) patientName = row.patientName;
      }
    } else {
      /* 本地同步码影子表回退 */
      const syncedRows = (await this.loadSyncedCodes()).filter(
        (entry) => entry.data.batch_id === batchId,
      );
      for (const entry of syncedRows) {
        const data = entry.data;
        const isCompleted = data.status === 'completed' || data.status === 'used';
        const expiresAt = data.expires_at ? new Date(data.expires_at).getTime() : 0;
        const isExpired = !isCompleted && expiresAt > 0 && expiresAt < now;
        const status: GetAssessmentBatchItem['status'] = isCompleted
          ? 'completed'
          : isExpired
            ? 'expired'
            : 'active';
        items.push({
          code: data.code,
          scaleKey: data.scale_key,
          scaleName: data.scale_name,
          status,
        });
        if (!patientName && data.patient_name) patientName = data.patient_name;
      }
    }

    const allCompleted = items.length > 0 && items.every((i) => i.status === 'completed');
    return { items, patientName, allCompleted };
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

    if (examRows.length > 0) {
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
    } else {
      this.logger.warn(
        `未找到匹配的HIS辅助检查记录，仅回写病历文本: scale=${scaleName}, ` +
        `clinicRecordId=${clinicRecordId ?? 'N/A'}, patient=${codePatientName || patientName}`,
      );
    }

    // 同步回写病历 auxiliary_exam 文本（医生在病历详情页直接看到）
    if (clinicRecordId) {
      await this.writeBackClinicAuxiliaryExamText({
        clinicRecordId,
        scaleName,
        scaleKey,
        resultSummary,
        assessmentId,
      });
    }
  }

  private async writeBackClinicAuxiliaryExamText(params: {
    clinicRecordId: string;
    scaleName: string;
    scaleKey: string;
    resultSummary: string;
    assessmentId: string;
  }): Promise<void> {
    const { clinicRecordId, scaleName, resultSummary, assessmentId } = params;
    try {
      const rows = await this.db
        .select({ auxiliaryExam: clinicRecords.auxiliaryExam })
        .from(clinicRecords)
        .where(eq(clinicRecords.id, clinicRecordId))
        .limit(1);

      if (rows.length === 0) return;

      const currentText = rows[0].auxiliaryExam || '';
      const newText = this.replaceAuxExamScaleResult(currentText, scaleName, resultSummary, assessmentId);

      if (newText !== currentText) {
        await this.db
          .update(clinicRecords)
          .set({ auxiliaryExam: newText })
          .where(eq(clinicRecords.id, clinicRecordId));
        this.logger.log(
          `病历辅助检查文本已更新: clinicRecordId=${clinicRecordId}, scale=${scaleName}`,
        );
      }
    } catch (err: unknown) {
      this.logger.warn(
        `回写病历辅助检查文本失败: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  private replaceAuxExamScaleResult(
    text: string,
    scaleName: string,
    resultSummary: string,
    assessmentId: string,
  ): string {
    if (!text) return `${scaleName}：${resultSummary} [报告ID:${assessmentId}]`;

    const lines = text.split('\n');
    let found = false;
    const resultLine = `${scaleName}：${resultSummary} [报告ID:${assessmentId}]`;
    const normalizedTarget = this.normalizeScaleName(scaleName);

    const newLines = lines.map((line: string) => {
      if (found) return line;
      const trimmed = line.trim();
      if (!trimmed) return line;

      // 跳过【心理测评】汇总标记行
      if (trimmed.startsWith('【心理测评】')) return line;

      // 提取当前行的项目名
      let itemName = '';
      let hasPrefix = false;

      // 【待查】量表名
      const pendingMatch = trimmed.match(/^【待查】(.+)$/);
      if (pendingMatch) {
        itemName = pendingMatch[1].trim();
        hasPrefix = true;
      } else {
        // 量表名：结果
        const colonIdx = trimmed.indexOf('：');
        if (colonIdx > 0) {
          itemName = trimmed.slice(0, colonIdx).trim();
          hasPrefix = true;
        } else {
          // 纯名称行
          itemName = trimmed;
        }
      }

      // 去掉扫码测评等后缀
      const cleanItemName = itemName.replace(/（扫码测评）/g, '').trim();
      const normalizedItem = this.normalizeScaleName(cleanItemName);

      // 精确匹配 or 宽松匹配
      const matches = normalizedItem === normalizedTarget ||
        (normalizedItem.length > 2 && normalizedTarget.length > 2 &&
          (normalizedItem.includes(normalizedTarget) || normalizedTarget.includes(normalizedItem)));

      if (matches && hasPrefix) {
        found = true;
        return resultLine;
      }
      if (matches && !hasPrefix) {
        // 纯名称行（不太可能是量表，保守跳过）
      }

      return line;
    });

    if (!found) {
      newLines.push(resultLine);
    }

    return newLines.join('\n').trim();
  }

  private normalizeScaleName(name: string): string {
    return name
      .replace(/[（(][^）)]*[）)]/g, '')
      .replace(/[-_\s]/g, '')
      .toLowerCase();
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

  private normalizeGender(gender: string | undefined | null): string {
    const value = String(gender ?? '').trim().toLowerCase();
    if (value === 'male' || value === 'm') return '男';
    if (value === 'female' || value === 'f') return '女';
    return String(gender ?? '').trim();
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

  async getCompletedScaleKeys(query: {
    clinicRecordId?: string;
    userName?: string;
    gender?: string;
    age?: string;
    scaleKeys?: string[];
  }): Promise<string[]> {
    const conditions = [];
    const recordId = this.safeUuid(query.clinicRecordId);
    const identityName = query.userName?.trim();
    const identityAge = String(query.age ?? '').trim();
    const identityGender = this.normalizeGender(query.gender);
    const identityReady = Boolean(identityName && identityGender && identityAge);

    const clinicCondition = recordId ? eq(assessments.clinicRecordId, recordId) : undefined;
    const identityCondition = identityReady
      ? and(
          eq(assessments.userName, identityName),
          or(eq(assessments.gender, query.gender), eq(assessments.gender, identityGender)),
          eq(assessments.age, identityAge),
        )
      : undefined;

    if (clinicCondition && identityCondition) {
      conditions.push(or(clinicCondition, identityCondition));
    } else if (clinicCondition) {
      conditions.push(clinicCondition);
    } else if (identityCondition) {
      conditions.push(identityCondition);
    }

    const requestedKeys = (query.scaleKeys ?? []).map((k) => k.trim()).filter(Boolean);
    if (requestedKeys.length > 0) {
      conditions.push(inArray(assessments.scaleKey, requestedKeys));
    }

    if (conditions.length === 0) return [];

    const rows = await this.db
      .select({ scaleKey: assessments.scaleKey })
      .from(assessments)
      .where(and(...conditions));

    const keys = new Set<string>();
    for (const row of rows) {
      if (row.scaleKey) keys.add(row.scaleKey);
    }
    return Array.from(keys);
  }

  async findByClinicRecordId(clinicRecordId: string): Promise<ClinicAssessmentResult[]> {
    if (!this.isValidUuid(clinicRecordId)) {
      return [];
    }

    const rowShape = {
      id: assessments.id,
      scaleKey: assessments.scaleKey,
      scaleName: assessments.scaleName,
      totalScore: assessments.totalScore,
      resultLevel: assessments.resultLevel,
      resultDiagnosis: assessments.resultDiagnosis,
      resultSuggestion: assessments.resultSuggestion,
      factorScores: assessments.factorScores,
      createdAt: assessments.createdAt,
    };

    type ClinicAssessmentRow = {
      id: string;
      scaleKey: string;
      scaleName: string;
      totalScore: number | null;
      resultLevel: string | null;
      resultDiagnosis: string | null;
      resultSuggestion: string | null;
      factorScores: unknown;
      createdAt: Date;
    };

    const mapRows = (rows: ClinicAssessmentRow[]): ClinicAssessmentResult[] =>
      rows.map((row) => ({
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

    const linked = await this.db
      .select(rowShape)
      .from(assessments)
      .where(eq(assessments.clinicRecordId, clinicRecordId))
      .orderBy(desc(assessments.createdAt));

    if (linked.length > 0) {
      return mapRows(linked);
    }

    // 兼容先扫码测评、后保存门诊病历的场景：病历保存前提交的测评可能未写入 clinicRecordId。
    // 按病历患者姓名、性别、年龄和就诊日期回捞同一批次未关联测评，避免病历详情读不到结果。
    const clinicRows = await this.db
      .select({
        patientName: clinicRecords.patientName,
        gender: clinicRecords.gender,
        age: clinicRecords.age,
        visitDate: clinicRecords.visitDate,
      })
      .from(clinicRecords)
      .where(eq(clinicRecords.id, clinicRecordId))
      .limit(1);

    const clinic = clinicRows[0];
    if (!clinic?.patientName) {
      return [];
    }

    const conditions = [
      eq(assessments.userName, clinic.patientName),
      isNull(assessments.clinicRecordId),
    ];
    if (clinic.gender) conditions.push(eq(assessments.gender, clinic.gender));
    if (clinic.age) conditions.push(eq(assessments.age, clinic.age));

    const candidates = await this.db
      .select(rowShape)
      .from(assessments)
      .where(and(...conditions))
      .orderBy(desc(assessments.createdAt))
      .limit(50);

    const visitDay = (clinic.visitDate || '').slice(0, 10);
    const matched = visitDay
      ? candidates.filter((row) => row.createdAt.toISOString().slice(0, 10) === visitDay)
      : candidates;

    return mapRows(matched);
  }
}
