import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, count, like } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { assessments, adminSessions } from '@server/database/schema';
import type {
  AdminListAssessmentsResponse,
  AdminLoginResponse,
  GetAssessmentResponse,
  ReliabilityResult,
} from '@shared/api.interface';

const ADMIN_USERNAME = 'XYH';
const ADMIN_PASSWORD = '010321';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 小时

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async login(username: string, password: string): Promise<AdminLoginResponse> {
    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await this.db.insert(adminSessions).values({
      sessionToken: token,
      adminUsername: username,
      expiresAt,
    });

    this.logger.log(`管理员登录成功: ${username}`);
    return { token, username };
  }

  async verifyToken(token: string): Promise<boolean> {
    const [row] = await this.db
      .select()
      .from(adminSessions)
      .where(eq(adminSessions.sessionToken, token))
      .limit(1);

    if (!row) {
      return false;
    }

    if (row.expiresAt.getTime() < Date.now()) {
      return false;
    }

    return true;
  }

  async listAssessments(
    page: number,
    pageSize: number,
    scaleKey?: string,
  ): Promise<AdminListAssessmentsResponse> {
    const whereConditions = [];
    if (scaleKey) {
      whereConditions.push(eq(assessments.scaleKey, scaleKey));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    const offset = (page - 1) * pageSize;

    const [items, countResult] = await Promise.all([
      this.db
        .select()
        .from(assessments)
        .where(whereClause)
        .orderBy(desc(assessments.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(assessments)
        .where(whereClause),
    ]);

    const total = Number(countResult[0]?.count ?? 0);

    return {
      items: items.map((item) => this.mapToResponse(item)),
      total,
      page,
      pageSize,
    };
  }

  async findOneAssessment(id: string): Promise<GetAssessmentResponse> {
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

  async deleteAssessment(id: string): Promise<void> {
    const deleted = await this.db
      .delete(assessments)
      .where(eq(assessments.id, id))
      .returning({ id: assessments.id });

    if (deleted.length === 0) {
      throw new NotFoundException('测评记录不存在');
    }

    this.logger.log(`测评记录已删除: ${id}`);
  }

  private generateToken(): string {
    return randomBytes(32).toString('hex');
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
