import { Inject, Injectable, Logger, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, like, gte, count } from 'drizzle-orm';
import { assessmentCodes } from '@server/database/schema';
import type {
  CreateSingleCodeRequest,
  CreateBatchCodeRequest,
  VerifyAssessmentCodeResponse,
  UseAssessmentCodeRequest,
  AssessmentCodeListParams,
  AssessmentCodeListResponse,
  AssessmentCodeRecord,
} from '@shared/api.interface';

function generateShortCode(len = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < len; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function toRecord(row: typeof assessmentCodes.$inferSelect): AssessmentCodeRecord {
  return {
    id: row.id,
    code: row.code,
    type: row.type as AssessmentCodeRecord['type'],
    batchId: row.batchId ?? undefined,
    patientKey: row.patientKey ?? undefined,
    patientName: row.patientName ?? undefined,
    scaleKey: row.scaleKey,
    scaleName: row.scaleName,
    status: row.status as AssessmentCodeRecord['status'],
    expiresAt: row.expiresAt.toISOString(),
    usedAt: row.usedAt?.toISOString(),
    assessmentId: row.assessmentId ?? undefined,
    createdByName: row.createdByName ?? undefined,
    remark: row.remark ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

@Injectable()
export class AssessmentCodeService {
  private readonly logger = new Logger(AssessmentCodeService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async createSingle(dto: CreateSingleCodeRequest, creatorName?: string): Promise<AssessmentCodeRecord> {
    if (!dto.patientKey) throw new BadRequestException('缺少患者标识');
    if (!dto.scaleKey) throw new BadRequestException('缺少量表');
    if (!dto.expiresAt) throw new BadRequestException('缺少有效期');

    const code = await this.generateUniqueCode();
    const [row] = await this.db
      .insert(assessmentCodes)
      .values({
        code,
        type: 'single',
        patientKey: dto.patientKey,
        patientName: dto.patientName,
        scaleKey: dto.scaleKey,
        scaleName: dto.scaleName,
        status: 'active',
        expiresAt: new Date(dto.expiresAt),
        createdByName: creatorName,
        remark: dto.remark,
      })
      .returning();

    this.logger.log(`已生成专属测评码: ${code}`);
    return toRecord(row);
  }

  async createBatch(
    dto: CreateBatchCodeRequest,
    creatorName?: string,
  ): Promise<{ batchId: string; count: number; codes: AssessmentCodeRecord[] }> {
    if (!dto.count || dto.count < 1 || dto.count > 500) {
      throw new BadRequestException('生成数量需在 1-500 之间');
    }
    if (!dto.scaleKey) throw new BadRequestException('缺少量表');
    if (!dto.expiresAt) throw new BadRequestException('缺少有效期');

    const batchId = `B${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const rows: AssessmentCodeRecord[] = [];
    const expireDate = new Date(dto.expiresAt);

    for (let i = 0; i < dto.count; i++) {
      const code = await this.generateUniqueCode();
      const [inserted] = await this.db
        .insert(assessmentCodes)
        .values({
          code,
          type: 'batch',
          batchId,
          scaleKey: dto.scaleKey,
          scaleName: dto.scaleName,
          status: 'active',
          expiresAt: expireDate,
          createdByName: creatorName,
          remark: dto.remark ?? dto.batchName,
        })
        .returning();
      rows.push(toRecord(inserted));
    }

    this.logger.log(`已生成批次测评码: ${batchId}, 数量=${dto.count}`);
    return { batchId, count: dto.count, codes: rows };
  }

  async verify(code: string): Promise<VerifyAssessmentCodeResponse> {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { valid: false, code: '', type: 'single', scaleKey: '', scaleName: '', expiresAt: '', reason: '请输入测评码' };
    }

    const [row] = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.code, cleanCode))
      .limit(1);

    if (!row) {
      return { valid: false, code: cleanCode, type: 'single', scaleKey: '', scaleName: '', expiresAt: '', reason: '测评码不存在' };
    }

    const now = new Date();
    if (row.status === 'used') {
      return {
        valid: false,
        code: row.code,
        type: row.type as VerifyAssessmentCodeResponse['type'],
        scaleKey: row.scaleKey,
        scaleName: row.scaleName,
        patientKey: row.patientKey ?? undefined,
        patientName: row.patientName ?? undefined,
        expiresAt: row.expiresAt.toISOString(),
        reason: '该测评码已使用',
      };
    }
    if (row.status === 'voided') {
      return {
        valid: false,
        code: row.code,
        type: row.type as VerifyAssessmentCodeResponse['type'],
        scaleKey: row.scaleKey,
        scaleName: row.scaleName,
        patientKey: row.patientKey ?? undefined,
        patientName: row.patientName ?? undefined,
        expiresAt: row.expiresAt.toISOString(),
        reason: '该测评码已作废',
      };
    }
    if (row.expiresAt < now) {
      return {
        valid: false,
        code: row.code,
        type: row.type as VerifyAssessmentCodeResponse['type'],
        scaleKey: row.scaleKey,
        scaleName: row.scaleName,
        patientKey: row.patientKey ?? undefined,
        patientName: row.patientName ?? undefined,
        expiresAt: row.expiresAt.toISOString(),
        reason: '该测评码已过期',
      };
    }

    return {
      valid: true,
      code: row.code,
      type: row.type as VerifyAssessmentCodeResponse['type'],
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      patientKey: row.patientKey ?? undefined,
      patientName: row.patientName ?? undefined,
      expiresAt: row.expiresAt.toISOString(),
    };
  }

  async useCode(dto: UseAssessmentCodeRequest): Promise<void> {
    const cleanCode = dto.code.trim().toUpperCase();
    const [row] = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.code, cleanCode))
      .limit(1);

    if (!row) throw new NotFoundException('测评码不存在');
    if (row.status === 'used') throw new ConflictException('测评码已使用');
    if (row.status === 'voided') throw new ConflictException('测评码已作废');
    if (row.expiresAt < new Date()) throw new ConflictException('测评码已过期');

    const patch: Partial<typeof assessmentCodes.$inferInsert> = {
      status: 'used',
      usedAt: new Date(),
      assessmentId: dto.assessmentId,
    };
    if (dto.patientKey && row.type === 'batch') {
      patch.patientKey = dto.patientKey;
      patch.patientName = dto.patientName;
    }

    const [updated] = await this.db
      .update(assessmentCodes)
      .set(patch)
      .where(eq(assessmentCodes.id, row.id))
      .returning();

    if (!updated) throw new BadRequestException('使用测评码失败');
    this.logger.log(`测评码已使用: ${cleanCode}, assessmentId=${dto.assessmentId}`);
  }

  async list(params: AssessmentCodeListParams): Promise<AssessmentCodeListResponse> {
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));
    const offset = (page - 1) * pageSize;

    const conditions = [];
    if (params.status) conditions.push(eq(assessmentCodes.status, params.status));
    if (params.type) conditions.push(eq(assessmentCodes.type, params.type));
    if (params.batchId) conditions.push(eq(assessmentCodes.batchId, params.batchId));
    if (params.keyword) {
      conditions.push(like(assessmentCodes.code, `%${params.keyword.toUpperCase()}%`));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [countRes] = await this.db
      .select({ count: count() })
      .from(assessmentCodes)
      .where(where);

    const rows = await this.db
      .select()
      .from(assessmentCodes)
      .where(where)
      .orderBy(desc(assessmentCodes.createdAt))
      .limit(pageSize)
      .offset(offset);

    return {
      items: rows.map((r) => toRecord(r)),
      total: Number(countRes?.count ?? 0),
      page,
      pageSize,
    };
  }

  async findOne(id: string): Promise<AssessmentCodeRecord> {
    const [row] = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.id, id))
      .limit(1);
    if (!row) throw new NotFoundException('测评码不存在');
    return toRecord(row);
  }

  async voidCode(id: string): Promise<AssessmentCodeRecord> {
    const [row] = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.id, id))
      .limit(1);
    if (!row) throw new NotFoundException('测评码不存在');
    if (row.status === 'used') throw new ConflictException('已使用的测评码不能作废');
    if (row.status === 'voided') throw new ConflictException('测评码已作废');

    const [updated] = await this.db
      .update(assessmentCodes)
      .set({ status: 'voided' })
      .where(eq(assessmentCodes.id, id))
      .returning();
    if (!updated) throw new BadRequestException('作废失败');
    this.logger.log(`测评码已作废: ${row.code}`);
    return toRecord(updated);
  }

  async renew(id: string, expiresAt: string): Promise<AssessmentCodeRecord> {
    const [row] = await this.db
      .select()
      .from(assessmentCodes)
      .where(eq(assessmentCodes.id, id))
      .limit(1);
    if (!row) throw new NotFoundException('测评码不存在');
    if (row.status === 'used') throw new ConflictException('已使用的测评码不能续期');

    const newExpire = new Date(expiresAt);
    if (newExpire <= new Date()) throw new BadRequestException('续期时间需晚于当前时间');

    const [updated] = await this.db
      .update(assessmentCodes)
      .set({
        expiresAt: newExpire,
        status: row.status === 'expired' ? 'active' : row.status,
      })
      .where(eq(assessmentCodes.id, id))
      .returning();
    if (!updated) throw new BadRequestException('续期失败');
    this.logger.log(`测评码已续期: ${row.code}`);
    return toRecord(updated);
  }

  private async generateUniqueCode(): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const code = generateShortCode(8);
      const [existing] = await this.db
        .select({ id: assessmentCodes.id })
        .from(assessmentCodes)
        .where(eq(assessmentCodes.code, code))
        .limit(1);
      if (!existing) return code;
    }
    throw new BadRequestException('生成测评码失败，请稍后重试');
  }
}
