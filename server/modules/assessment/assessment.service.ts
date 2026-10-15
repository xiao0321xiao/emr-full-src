import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq } from 'drizzle-orm';
import { assessments } from '@server/database/schema';
import type {
  CreateAssessmentRequest,
  GetAssessmentResponse,
  ReliabilityResult,
} from '@shared/api.interface';

@Injectable()
export class AssessmentService {
  private readonly logger = new Logger(AssessmentService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async create(dto: CreateAssessmentRequest, appUserToken?: string): Promise<string> {
    let appUserId: string | undefined;
    if (appUserToken) {
      // Direct DB check of user session to avoid circular module dependency
      try {
        const { userSessions } = await import('@server/database/schema');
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

    const [row] = await this.db
      .insert(assessments)
      .values(values as typeof assessments.$inferInsert)
      .returning({ id: assessments.id });

    if (!row) {
      throw new Error('创建测评记录失败');
    }

    this.logger.log(`测评记录已创建: ${row.id}`);
    return row.id;
  }

  async findOne(id: string): Promise<GetAssessmentResponse> {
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

  private mapToResponse(row: typeof assessments.$inferSelect): GetAssessmentResponse {
    return {
      id: row.id,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      userName: row.userName,
      gender: row.gender,
      age: row.age,
      education: row.education,
      maritalStatus: row.maritalStatus,
      isAnonymous: row.isAnonymous,
      answers: (row.answers ?? []) as number[],
      totalScore: row.totalScore ?? 0,
      factorScores: (row.factorScores ?? {}) as Record<string, number>,
      resultLevel: row.resultLevel ?? '',
      resultDiagnosis: row.resultDiagnosis ?? '',
      resultSuggestion: row.resultSuggestion ?? '',
      symptomDescription: row.symptomDescription ?? '',
      reliability: (row.reliability ?? null) as ReliabilityResult | null,
      durationMs: row.durationMs ?? 0,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
