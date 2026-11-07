import { Inject, Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, ilike, or, count, sql } from 'drizzle-orm';
import { docRecords } from '@server/database/schema';
import type {
  DocRecord,
  CreateDocRecordRequest,
  UpdateDocRecordRequest,
  ListDocRecordsParams,
  DocRecordStatus,
  QcDocStatus,
} from '@shared/api.interface';

@Injectable()
export class EmrDocsService {
  private readonly logger = new Logger(EmrDocsService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async list(params: ListDocRecordsParams): Promise<DocRecord[]> {
    const conditions = [];
    if (params.patientId) {
      conditions.push(eq(docRecords.patientId, params.patientId));
    }
    if (params.patientKey) {
      conditions.push(eq(docRecords.patientKey, params.patientKey));
    }
    if (params.docId !== undefined) {
      conditions.push(eq(docRecords.docId, params.docId));
    }
    const allRows = conditions.length > 0
      ? await this.db
          .select()
          .from(docRecords)
          .where(and(...conditions))
          .orderBy(desc(docRecords.updatedAt))
      : await this.db
          .select()
          .from(docRecords)
          .orderBy(desc(docRecords.updatedAt));

    return allRows
      .filter((row) => {
        const formData = (row.formData ?? {}) as Record<string, unknown>;
        const keys = Object.keys(formData);
        if (keys.length === 0) return false;
        return keys.some((k) => {
          const v = formData[k];
          if (v == null) return false;
          if (typeof v === 'string') return v.trim().length > 0;
          if (Array.isArray(v)) return v.some((item) => typeof item === 'string' && item.trim().length > 0);
          return true;
        });
      })
      .map((row) => this.toDocRecord(row));
  }

  async findOne(id: string): Promise<DocRecord> {
    const [row] = await this.db
      .select()
      .from(docRecords)
      .where(eq(docRecords.id, id))
      .limit(1);
    if (!row) {
      throw new NotFoundException('文书记录不存在');
    }
    return this.toDocRecord(row);
  }

  async create(dto: CreateDocRecordRequest, userId?: string): Promise<string> {
    const values: typeof docRecords.$inferInsert = {
      docId: dto.docId,
      docName: dto.docName,
      patientId: dto.patientId ?? null,
      patientName: dto.patientName ?? null,
      patientKey: dto.patientKey ?? null,
      formData: dto.formData as unknown as typeof docRecords.$inferInsert.formData,
      doctorName: dto.doctorName ?? null,
      doctorSigned: dto.doctorSigned ?? false,
      status: dto.status ?? 'draft',
      ...(userId ? { createdBy: userId, updatedBy: userId } : {}),
    };
    const [row] = await this.db
      .insert(docRecords)
      .values(values)
      .returning({ id: docRecords.id });
    return row.id;
  }

  async update(id: string, dto: UpdateDocRecordRequest, userId?: string): Promise<void> {
    const patch: Record<string, unknown> = {};
    if (dto.docName !== undefined) patch.docName = dto.docName;
    if (dto.patientId !== undefined) patch.patientId = dto.patientId;
    if (dto.patientName !== undefined) patch.patientName = dto.patientName;
    if (dto.patientKey !== undefined) patch.patientKey = dto.patientKey;
    if (dto.formData !== undefined) {
      patch.formData = dto.formData as unknown as Record<string, unknown>;
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;
    if (dto.doctorSigned !== undefined) patch.doctorSigned = dto.doctorSigned;
    if (dto.status !== undefined) patch.status = dto.status;
    if (dto.qcStatus !== undefined) patch.qcStatus = dto.qcStatus;
    if (dto.qcComment !== undefined) patch.qcComment = dto.qcComment;
    if (dto.qcReviewer !== undefined) patch.qcReviewer = dto.qcReviewer;
    if (dto.qcReviewedAt !== undefined) patch.qcReviewedAt = new Date(dto.qcReviewedAt);

    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('未提供可更新字段');
    }

    patch.updatedAt = new Date();
    if (userId) {
      patch.updatedBy = userId;
    }

    const updated = await this.db
      .update(docRecords)
      .set(patch)
      .where(eq(docRecords.id, id))
      .returning({ id: docRecords.id });
    if (updated.length === 0) {
      throw new NotFoundException('文书记录不存在');
    }
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.db
      .delete(docRecords)
      .where(eq(docRecords.id, id))
      .returning({ id: docRecords.id });
    if (deleted.length === 0) {
      throw new NotFoundException('文书记录不存在');
    }
  }

  async listQc(params: {
    page: number;
    pageSize: number;
    status?: QcDocStatus;
    keyword?: string;
    doctorName?: string;
  }): Promise<{ items: DocRecord[]; total: number }> {
    const safePage = Math.max(1, params.page || 1);
    const safePageSize = Math.min(100, Math.max(1, params.pageSize || 20));
    const offset = (safePage - 1) * safePageSize;

    const conditions = [];
    if (params.status) {
      conditions.push(eq(docRecords.qcStatus, params.status));
    }
    if (params.keyword) {
      const pattern = `%${params.keyword}%`;
      conditions.push(
        or(
          ilike(docRecords.patientName, pattern),
          ilike(docRecords.docName, pattern),
        ),
      );
    }
    if (params.doctorName) {
      conditions.push(ilike(docRecords.doctorName, `%${params.doctorName}%`));
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(docRecords)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(docRecords)
      .where(whereClause)
      .orderBy(desc(docRecords.updatedAt))
      .limit(safePageSize)
      .offset(offset);

    return {
      items: rows.map((row) => this.toDocRecord(row)),
      total: Number(total),
    };
  }

  async approveQc(id: string, comment?: string, reviewer?: string): Promise<void> {
    const updated = await this.db
      .update(docRecords)
      .set({
        qcStatus: 'approved',
        qcComment: comment ?? null,
        qcReviewer: reviewer ?? null,
        qcReviewedAt: new Date(),
        status: 'qc_done' as const,
      })
      .where(eq(docRecords.id, id))
      .returning({ id: docRecords.id });
    if (updated.length === 0) {
      throw new NotFoundException('文书记录不存在');
    }
  }

  async rejectQc(id: string, comment: string, reviewer?: string): Promise<void> {
    if (!comment || comment.trim().length === 0) {
      throw new BadRequestException('驳回必须填写意见');
    }
    const updated = await this.db
      .update(docRecords)
      .set({
        qcStatus: 'rejected',
        qcComment: comment,
        qcReviewer: reviewer ?? null,
        qcReviewedAt: new Date(),
      })
      .where(eq(docRecords.id, id))
      .returning({ id: docRecords.id });
    if (updated.length === 0) {
      throw new NotFoundException('文书记录不存在');
    }
  }

  private toDocRecord(row: typeof docRecords.$inferSelect): DocRecord {
    const formData = (row.formData ?? {}) as Record<string, string | string[]>;
    const status = (row.status as DocRecordStatus) ?? 'draft';
    const qcStatus = (row.qcStatus as QcDocStatus) ?? 'pending';
    return {
      id: row.id,
      docId: row.docId,
      docName: row.docName,
      patientId: row.patientId ?? undefined,
      patientName: row.patientName ?? undefined,
      patientKey: row.patientKey ?? undefined,
      mrNo: row.mrNo ?? undefined,
      formData,
      doctorName: row.doctorName ?? undefined,
      doctorSigned: row.doctorSigned,
      status,
      qcStatus,
      qcComment: row.qcComment ?? undefined,
      qcReviewer: row.qcReviewer ?? undefined,
      qcReviewedAt: row.qcReviewedAt ? row.qcReviewedAt.toISOString() : undefined,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      createdBy: row.createdBy ?? undefined,
      updatedBy: row.updatedBy ?? undefined,
    };
  }
}
