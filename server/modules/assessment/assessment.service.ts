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

  async create(dto: CreateAssessmentRequest): Promise<string> {
    const [row] = await this.db
      .insert(assessments)
      .values({
        scaleKey: dto.scaleKey,
        scaleName: dto.scaleName,
        userName: dto.userName,
        gender: dto.gender,
        age: dto.age,
        isAnonymous: dto.isAnonymous,
        answers: dto.answers as unknown as Record<string, unknown>,
        totalScore: dto.totalScore,
        factorScores: dto.factorScores as unknown as Record<string, unknown>,
        resultLevel: dto.resultLevel,
        resultDiagnosis: dto.resultDiagnosis,
        resultSuggestion: dto.resultSuggestion,
        reliability: dto.reliability as unknown as Record<string, unknown>,
        durationMs: dto.durationMs,
      })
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
      isAnonymous: row.isAnonymous,
      answers: (row.answers ?? []) as number[],
      totalScore: row.totalScore ?? 0,
      factorScores: (row.factorScores ?? {}) as Record<string, number>,
      resultLevel: row.resultLevel ?? '',
      resultDiagnosis: row.resultDiagnosis ?? '',
      resultSuggestion: row.resultSuggestion ?? '',
      reliability: (row.reliability ?? {}) as ReliabilityResult,
      durationMs: row.durationMs ?? 0,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
