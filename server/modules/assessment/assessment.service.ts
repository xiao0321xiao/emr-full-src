import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, like, count, inArray, or, isNull, gte } from 'drizzle-orm';
import {
  assessments,
  assessmentTasks,
  assessmentTaskRecords,
  userSessions,
  assessmentCodes,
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

  async create(dto: CreateAssessmentRequest, appUserToken?: string): Promise<string> {
    /* 双签回写走同一 POST：带 id 且不带量表键时只更新签名，不再走新建流程。
       签名暂存在 assessments.reliability 的 signatures 子对象里，
       无需平台新增列即可持久化，后续若开列可无痛迁移。 */
    if (!dto.scaleKey && dto.id) {
      return this.updateSignatures(dto.id, {
        testerName: dto.testerName,
        reviewerName: dto.reviewerName,
      });
    }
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

    const clinicRecordNo = dto.clinicRecordNo?.trim();
    /* 云端病历 UUID 与本地不一致时，病历号兜底可能查不到；
       把病历号随 reliability 一并落库，本地同步拉取后可按病历号把报告挂回本地病历。 */
    const reliabilityPayload = dto.reliability
      ? { ...(dto.reliability as unknown as Record<string, unknown>), ...(clinicRecordNo ? { clinicRecordNo } : {}) }
      : dto.reliability;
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
      reliability: reliabilityPayload !== null
        ? (reliabilityPayload as unknown as Record<string, unknown>)
        : null,
      durationMs: dto.durationMs,
    };
    if (appUserId) {
      values.appUserId = appUserId;
    }
    const requestedClinicRecordId = this.safeUuid(dto.clinicRecordId);
    let safeClinicRecordId = requestedClinicRecordId;
    let linkedClinicRecordId = requestedClinicRecordId;
    /* 测评码/门诊一次性任务本身就是一次新的评测指令：
       同一患者既往做过同名量表，不应再被历史记录拦住。
       只有既没带测评码、也没带任务号的手工发起测评，才按病历/患者身份做兜底防重。 */
    const issuedByCode = Boolean(dto.assessmentCode || dto.taskId || dto.issuedFromClinicTask);
    if (requestedClinicRecordId) {
      /* 扫码测评常带着本地 EMR 的病历号，这个病历在云端库里可能并不存在。
         直接写 clinic_record_id 会撞外键，Postgres 抛 500，前端就一直卡在“正在提交”。
         这里先确认 UUID 是否存在；不存在再用病历号找云端同一条病历。 */
      const recordExists = await this.db
        .select({ id: clinicRecords.id })
        .from(clinicRecords)
        .where(eq(clinicRecords.id, requestedClinicRecordId))
        .limit(1);
      if (recordExists.length === 0) {
        linkedClinicRecordId = undefined;
        safeClinicRecordId = undefined;
        this.logger.warn(
          `测评携带的病历 UUID 不存在（${requestedClinicRecordId}），尝试按病历号关联`,
        );
      }
    }
    /* 本地与线上记录 ID 不一致时，用病历号找回云端记录：
       这样测评报告才能挂回门诊病历，不会一直显示“测评报告(0)”。 */
    if (!linkedClinicRecordId && clinicRecordNo) {
      const byRecordNo = await this.db
        .select({ id: clinicRecords.id })
        .from(clinicRecords)
        .where(eq(clinicRecords.recordNo, clinicRecordNo))
        .limit(1);
      if (byRecordNo.length > 0) {
        linkedClinicRecordId = byRecordNo[0].id;
        safeClinicRecordId = linkedClinicRecordId;
        this.logger.log(
          `测评按病历号 ${clinicRecordNo} 关联到云端病历 ${linkedClinicRecordId}`,
        );
      }
    }

    if (linkedClinicRecordId) {
      values.clinicRecordId = linkedClinicRecordId;
      if (!issuedByCode) {
        const existing = await this.db
          .select({ id: assessments.id })
          .from(assessments)
          .where(
            and(
              eq(assessments.clinicRecordId, linkedClinicRecordId),
              eq(assessments.scaleKey, dto.scaleKey),
            ),
          )
          .limit(1);
        if (existing.length > 0) {
          throw new ConflictException('该病历已完成此测评，请勿重复提交');
        }
      }
    } else if (requestedClinicRecordId && !issuedByCode) {
      /* 云端病历确实找不到时，手工发起的测评仍按“患者身份 + 量表”兜底防重：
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
   * 按批次 ID 查询整组测评码（受测者进入批次页查看各量表完成状态）
   */
  async getAssessmentBatch(batchId: string): Promise<GetAssessmentBatchResponse> {
    const rows = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.batchId, batchId));

    const now = Date.now();
    const items: GetAssessmentBatchItem[] = rows.map((row) => {
      const isCompleted = row.status === 'completed' || row.status === 'used';
      const isExpired = !isCompleted && row.expiresAt && row.expiresAt.getTime() < now;
      const status: GetAssessmentBatchItem['status'] = isCompleted
        ? 'completed'
        : isExpired
          ? 'expired'
          : 'active';
      return {
        code: row.code,
        scaleKey: row.scaleKey,
        scaleName: row.scaleName,
        status,
      };
    });

    const patientName = rows.map((r) => r.patientName).find((n) => n) ?? undefined;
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
    const signatures = this.readSignatures(row.reliability);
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
      ...(signatures.testerName ? { testerName: signatures.testerName } : {}),
      ...(signatures.reviewerName ? { reviewerName: signatures.reviewerName } : {}),
    };
  }

  /** 从 reliability JSON 的 signatures 子对象读取双签，兼容未开列的历史数据 */
  private readSignatures(reliability: unknown): { testerName?: string; reviewerName?: string } {
    const sig = (reliability as { signatures?: { testerName?: unknown; reviewerName?: unknown } } | null)
      ?.signatures;
    const pick = (value: unknown): string | undefined =>
      typeof value === 'string' && value.trim() ? value.trim() : undefined;
    return { testerName: pick(sig?.testerName), reviewerName: pick(sig?.reviewerName) };
  }

  /**
   * 回写测评记录的双签：写入 reliability.signatures，不动其余字段。
   * 空字符串表示清除该签名。无需数据库新增列，平台开列后可平滑迁移。
   */
  private async updateSignatures(
    id: string,
    patch: { testerName?: string; reviewerName?: string },
  ): Promise<string> {
    const safeId = this.safeUuid(id);
    if (!safeId) {
      throw new BadRequestException('测评记录 id 非法');
    }
    const [row] = await this.db
      .select({ reliability: assessments.reliability })
      .from(assessments)
      .where(and(eq(assessments.id, safeId), isNull(assessments.deletedAt)))
      .limit(1);
    if (!row) {
      throw new NotFoundException('测评记录不存在或已删除');
    }
    const base =
      row.reliability && typeof row.reliability === 'object' && !Array.isArray(row.reliability)
        ? { ...(row.reliability as Record<string, unknown>) }
        : {};
    const prev =
      base.signatures && typeof base.signatures === 'object' && !Array.isArray(base.signatures)
        ? { ...(base.signatures as Record<string, unknown>) }
        : {};
    const apply = (key: 'testerName' | 'reviewerName', value?: string) => {
      if (value === undefined) return;
      const trimmed = value.trim();
      if (trimmed) prev[key] = trimmed;
      else delete prev[key];
    };
    apply('testerName', patch.testerName);
    apply('reviewerName', patch.reviewerName);
    if (Object.keys(prev).length > 0) base.signatures = prev;
    else delete base.signatures;
    await this.db
      .update(assessments)
      .set({ reliability: base })
      .where(eq(assessments.id, safeId));
    return safeId;
  }

  async search(
    userName?: string,
    scaleKey?: string,
    page: number = 1,
    pageSize: number = 20,
  ): Promise<SearchAssessmentsResponse> {
    const conditions = [isNull(assessments.deletedAt)];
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
    const items: AssessmentRecord[] = rows.map((row) => {
      const signatures = this.readSignatures(row.reliability);
      return {
      id: row.id,      scaleKey: row.scaleKey,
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
      ...(signatures.testerName ? { testerName: signatures.testerName } : {}),
      ...(signatures.reviewerName ? { reviewerName: signatures.reviewerName } : {}),
      ...(row.clinicRecordId ? { clinicRecordId: row.clinicRecordId } : {}),
      };
    });

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  /** 同名但尚未关联病历的测评；仅作医生手动关联候选，不做自动绑定 */
  async listUnlinkedByUserName(userName: string): Promise<AssessmentRecord[]> {
    const name = String(userName ?? '').trim();
    if (!name) return [];
    const rows = await this.db
      .select()
      .from(assessments)
      .where(and(
        eq(assessments.userName, name),
        isNull(assessments.clinicRecordId),
        isNull(assessments.deletedAt),
      ))
      .orderBy(desc(assessments.createdAt))
      .limit(200);
    return rows.map((row) => {
      const signatures = this.readSignatures(row.reliability);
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
        createdAt: row.createdAt.toISOString(),
        ...(signatures.testerName ? { testerName: signatures.testerName } : {}),
        ...(signatures.reviewerName ? { reviewerName: signatures.reviewerName } : {}),
      };
    });
  }

  /** 医生确认后把单条历史测评挂到病历；姓名必须一致，避免跨患者误绑 */
  async linkToClinicRecord(assessmentId: string, clinicRecordId: string): Promise<boolean> {
    const safeAssessmentId = this.safeUuid(assessmentId);
    const safeRecordId = this.safeUuid(clinicRecordId);
    if (!safeAssessmentId || !safeRecordId) {
      throw new BadRequestException('测评 id 或病历 id 格式不正确');
    }
    const [record] = await this.db
      .select({ patientName: clinicRecords.patientName })
      .from(clinicRecords)
      .where(eq(clinicRecords.id, safeRecordId))
      .limit(1);
    if (!record) throw new NotFoundException('病历不存在');
    const [row] = await this.db
      .select({ userName: assessments.userName, reliability: assessments.reliability })
      .from(assessments)
      .where(and(eq(assessments.id, safeAssessmentId), isNull(assessments.deletedAt)))
      .limit(1);
    if (!row) throw new NotFoundException('测评记录不存在');
    const assessmentName = String(row.userName ?? '').trim();
    const recordName = String(record.patientName ?? '').trim();
    if (!assessmentName || !recordName || assessmentName !== recordName) {
      throw new ConflictException('测评姓名与病历患者姓名不一致，已拒绝关联');
    }
    const reliability =
      row.reliability && typeof row.reliability === 'object' && !Array.isArray(row.reliability)
        ? (() => {
          const next = { ...(row.reliability as Record<string, unknown>) };
          delete next.manualUnlinked;
          next.manualLink = true;
          return next;
        })()
        : { manualLink: true };
    await this.db
      .update(assessments)
      .set({ clinicRecordId: safeRecordId, reliability, updatedAt: new Date() })
      .where(eq(assessments.id, safeAssessmentId));
    return true;
  }

  /** 取消医生手动关联；自动回挂或身份兜底展示的报告不允许取消，避免误删真实归属 */
  async unlinkFromClinicRecord(assessmentId: string, clinicRecordId: string): Promise<boolean> {
    const safeAssessmentId = this.safeUuid(assessmentId);
    const safeRecordId = this.safeUuid(clinicRecordId);
    if (!safeAssessmentId || !safeRecordId) {
      throw new BadRequestException('测评 id 或病历 id 格式不正确');
    }
    const [row] = await this.db
      .select({
        clinicRecordId: assessments.clinicRecordId,
        reliability: assessments.reliability,
      })
      .from(assessments)
      .where(and(eq(assessments.id, safeAssessmentId), isNull(assessments.deletedAt)))
      .limit(1);
    if (!row) throw new NotFoundException('测评记录不存在');
    if (String(row.clinicRecordId ?? '') !== safeRecordId) {
      throw new ConflictException('该测评当前未关联到本病历，无法取消');
    }
    const manual =
      row.reliability && typeof row.reliability === 'object' && !Array.isArray(row.reliability)
        ? (row.reliability as Record<string, unknown>).manualLink === true
        : false;
    if (!manual) {
      throw new ConflictException('仅支持取消医生手动关联的报告');
    }
    const reliability =
      row.reliability && typeof row.reliability === 'object' && !Array.isArray(row.reliability)
        ? { ...(row.reliability as Record<string, unknown>), manualLink: false, manualUnlinked: true }
        : { manualLink: false, manualUnlinked: true };
    await this.db
      .update(assessments)
      .set({ clinicRecordId: null, reliability, updatedAt: new Date() })
      .where(eq(assessments.id, safeAssessmentId));
    return true;
  }

  async getCompletedScaleKeys(query: {
    clinicRecordId?: string;
    userName?: string;
    gender?: string;
    age?: string;
    scaleKeys?: string[];
    code?: string;
  }): Promise<string[]> {
    const conditions = [];
    const recordId = this.safeUuid(query.clinicRecordId);
    const identityName = query.userName?.trim();
    const identityAge = String(query.age ?? '').trim();
    const identityGender = this.normalizeGender(query.gender);
    const identityReady = Boolean(identityName && identityGender && identityAge);

    // 有病历号时只认直接关联该病历的作答；姓名/性别/年龄兜底只能在无病历号时使用，
    // 否则同名患者的既往自评（SDS/SAS 等）会被误判为本单“已完成”。
    if (recordId) {
      conditions.push(eq(assessments.clinicRecordId, recordId));
    } else if (identityReady) {
      conditions.push(
        and(
          eq(assessments.userName, identityName),
          or(eq(assessments.gender, query.gender), eq(assessments.gender, identityGender)),
          eq(assessments.age, identityAge),
        ),
      );
    }

    // 专属码批次：只统计本码生成之后的作答，避免历史同名记录/旧数据被计入。
    const codeText = String(query.code ?? '').trim();
    if (codeText) {
      const [codeRow] = await this.db
        .select({ createdAt: assessmentCodes.createdAt })
        .from(assessmentCodes)
        .where(eq(assessmentCodes.code, codeText))
        .limit(1);
      if (codeRow?.createdAt) {
        conditions.push(gte(assessments.createdAt, codeRow.createdAt));
      }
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

  // 医师在病历页点“重新测量”时，删除该量表在本病历下的旧作答，再重新作答
  async deleteForClinicRecord(id: string, clinicRecordId: string): Promise<boolean> {
    if (!this.isValidUuid(id) || !this.isValidUuid(clinicRecordId)) {
      throw new BadRequestException('测评记录或病历标识无效');
    }
    /* 云端病历缺失时，测评会按未关联病历保存（clinicRecordId 为空），
       此时旧逻辑按 clinicRecordId 精确匹配会删不掉这条作答，
       重新作答又会被“患者已完成此测评”的兜底防重拦住。
       重测针对的是用户点中的那一条记录，按 id 删除即可；
       clinicRecordId 仅用于校验归属，为空时同样允许删除。 */
    const deleted = await this.db
      .delete(assessments)
      .where(
        and(
          eq(assessments.id, id),
          or(
            eq(assessments.clinicRecordId, clinicRecordId),
            isNull(assessments.clinicRecordId),
          ),
        ),
      )
      .returning({ id: assessments.id });
    if (deleted.length > 0) return true;
    /* 平台库对 RETURNING 偶发不返回受影响行，但删除已生效；
       再查一次 id 是否仍存在，避免“删除成功却提示未找到”阻断重新测量。 */
    const remain = await this.db
      .select({ id: assessments.id })
      .from(assessments)
      .where(eq(assessments.id, id))
      .limit(1);
    return remain.length === 0;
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
      reliability: assessments.reliability,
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
      reliability: unknown;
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
        reliability: (row.reliability ?? null) as ReliabilityResult | null,
        linkedManually: Boolean(
          row.reliability && typeof row.reliability === 'object' && !Array.isArray(row.reliability)
            && (row.reliability as Record<string, unknown>).manualLink === true,
        ),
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
    const matched = (visitDay
      ? candidates.filter((row) => row.createdAt.toISOString().slice(0, 10) === visitDay)
      : candidates).filter((row) => !(
      row.reliability && typeof row.reliability === 'object' && !Array.isArray(row.reliability)
      && (row.reliability as Record<string, unknown>).manualUnlinked === true
    ));

    return mapRows(matched);
  }
}
