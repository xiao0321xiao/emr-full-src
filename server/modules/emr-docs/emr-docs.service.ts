import { Inject, Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, isNull, isNotNull, count, notLike, like } from 'drizzle-orm';
import { docRecords } from '@server/database/schema';
import type {
  DocRecord,
  CreateDocRecordRequest,
  UpdateDocRecordRequest,
  ListDocRecordsParams,
  DocRecordStatus,
} from '@shared/api.interface';

@Injectable()
export class EmrDocsService {
  private readonly logger = new Logger(EmrDocsService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async list(params: ListDocRecordsParams): Promise<DocRecord[]> {
    const conditions = [isNull(docRecords.deletedAt), notLike(docRecords.docId, 'EMRTPL_%')];
    if (params.patientId) {
      conditions.push(eq(docRecords.patientId, params.patientId));
    }
    if (params.docId !== undefined) {
      conditions.push(eq(docRecords.docId, params.docId));
    }
    const rows = await this.db
      .select()
      .from(docRecords)
      .where(and(...conditions))
      .orderBy(desc(docRecords.updatedAt));

    return rows.map((row) => this.toDocRecord(row));
  }

  /** 已保存过内容的文书模板（按文书编号取最新一条） */
  async listTemplates(): Promise<Array<{ docId: string; richHtml: string }>> {
    const rows = await this.db
      .select({ docId: docRecords.docId, richHtml: docRecords.richHtml })
      .from(docRecords)
      .where(and(isNull(docRecords.deletedAt), isNotNull(docRecords.richHtml), notLike(docRecords.docId, 'EMRTPL_%')))
      .orderBy(desc(docRecords.updatedAt));
    const latest = new Map<string, string>();
    for (const row of rows) {
      if (row.docId === null || row.docId === undefined) continue;
      const html = row.richHtml ?? '';
      if (!html.trim()) continue;
      if (!latest.has(row.docId)) latest.set(row.docId, html);
    }
    return Array.from(latest.entries()).map(([docId, richHtml]) => ({ docId, richHtml }));
  }

  async count(params: ListDocRecordsParams): Promise<number> {
    const conditions = [isNull(docRecords.deletedAt), notLike(docRecords.docId, 'EMRTPL_%')];
    if (params.patientId) {
      conditions.push(eq(docRecords.patientId, params.patientId));
    }
    if (params.docId !== undefined) {
      conditions.push(eq(docRecords.docId, params.docId));
    }
    const [{ value }] = await this.db
      .select({ value: count() })
      .from(docRecords)
      .where(and(...conditions));
    return Number(value);
  }

  /** 病历模板库：使用 doc_records 的保留编号 EMRTPL_* 持久化，与普通文书隔离 */
  private readonly TEMPLATE_PREFIX = 'EMRTPL_';

  private toEmrTemplate(row: typeof docRecords.$inferSelect): Record<string, unknown> {
    const form = (row.formData || {}) as Record<string, unknown>;
    const meta = form.__template && typeof form.__template === 'object'
      ? form.__template as Record<string, unknown>
      : {};
    return {
      ...meta,
      id: row.id,
      code: String(meta.code || row.docId.replace(/^EMRTPL_/, '')),
      name: String(meta.name || row.docName || ''),
      content: row.richHtml || '',
      createdAt: new Date(row.createdAt).getTime(),
      updatedAt: new Date(row.updatedAt).getTime(),
    };
  }

  async listEmrTemplates(): Promise<Record<string, unknown>[]> {
    const rows = await this.db
      .select()
      .from(docRecords)
      .where(and(isNull(docRecords.deletedAt), like(docRecords.docId, `${this.TEMPLATE_PREFIX}%`)))
      .orderBy(desc(docRecords.updatedAt));
    return rows.map((row) => this.toEmrTemplate(row));
  }

  async createEmrTemplate(
    data: Record<string, unknown>,
    userId?: string,
  ): Promise<Record<string, unknown>> {
    const code = String(data.code || `TPL_${Date.now()}`);
    const name = String(data.name || '未命名模板');
    const content = String(data.content || '');
    const meta = { ...data, code, name, content: undefined };
    delete (meta as Record<string, unknown>).content;
    const values: typeof docRecords.$inferInsert = {
      docId: `${this.TEMPLATE_PREFIX}${code}`,
      docName: name,
      formData: { __template: meta } as unknown as typeof docRecords.$inferInsert.formData,
      richHtml: content,
      status: 'template',
      ...(userId ? { createdBy: userId, updatedBy: userId } : {}),
    };
    const [row] = await this.db.insert(docRecords).values(values).returning();
    return this.toEmrTemplate(row);
  }

  async updateEmrTemplate(
    id: string,
    patch: Record<string, unknown>,
    userId?: string,
  ): Promise<Record<string, unknown>> {
    const [row] = await this.db
      .select()
      .from(docRecords)
      .where(and(
        eq(docRecords.id, id),
        isNull(docRecords.deletedAt),
        like(docRecords.docId, `${this.TEMPLATE_PREFIX}%`),
      ))
      .limit(1);
    if (!row) throw new NotFoundException('模板不存在');
    const form = (row.formData || {}) as Record<string, unknown>;
    const meta = form.__template && typeof form.__template === 'object'
      ? form.__template as Record<string, unknown>
      : {};
    const nextMeta: Record<string, unknown> = { ...meta, ...patch };
    const nextContent = patch.content !== undefined ? String(patch.content || '') : (row.richHtml || '');
    delete nextMeta.content;
    const updateValues: Record<string, unknown> = {
      formData: { ...form, __template: nextMeta },
      richHtml: nextContent,
      ...(patch.name !== undefined ? { docName: String(patch.name) } : {}),
      ...(userId ? { updatedBy: userId } : {}),
    };
    const [updated] = await this.db
      .update(docRecords)
      .set(updateValues)
      .where(eq(docRecords.id, id))
      .returning();
    return this.toEmrTemplate(updated);
  }

  async deleteEmrTemplate(id: string): Promise<void> {
    const [row] = await this.db
      .select({ docId: docRecords.docId })
      .from(docRecords)
      .where(and(eq(docRecords.id, id), isNull(docRecords.deletedAt)))
      .limit(1);
    if (!row) throw new NotFoundException('模板不存在');
    await this.db
      .update(docRecords)
      .set({ deletedAt: new Date() })
      .where(and(eq(docRecords.docId, row.docId), isNull(docRecords.deletedAt)));
  }

  async findOne(id: string): Promise<DocRecord> {
    const [row] = await this.db
      .select()
      .from(docRecords)
      .where(and(eq(docRecords.id, id), isNull(docRecords.deletedAt)))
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
      formData: dto.formData as unknown as typeof docRecords.$inferInsert.formData,
      richHtml: dto.richHtml ?? null,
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
    if (dto.formData !== undefined) {
      patch.formData = dto.formData as unknown as Record<string, unknown>;
    }
    if (dto.richHtml !== undefined) {
      patch.richHtml = dto.richHtml;
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;
    if (dto.doctorSigned !== undefined) patch.doctorSigned = dto.doctorSigned;
    if (dto.status !== undefined) patch.status = dto.status;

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
    const updated = await this.db
      .update(docRecords)
      .set({ deletedAt: new Date() })
      .where(and(eq(docRecords.id, id), isNull(docRecords.deletedAt)))
      .returning({ id: docRecords.id });
    if (updated.length === 0) {
      throw new NotFoundException('文书记录不存在');
    }
  }

  private toDocRecord(row: typeof docRecords.$inferSelect): DocRecord {
    const formData = (row.formData ?? {}) as Record<string, string | string[]>;
    const status = (row.status as DocRecordStatus) ?? 'draft';
    return {
      id: row.id,
      docId: row.docId,
      docName: row.docName,
      patientId: row.patientId ?? undefined,
      patientName: row.patientName ?? undefined,
      formData,
      richHtml: row.richHtml ?? undefined,
      doctorName: row.doctorName ?? undefined,
      doctorSigned: row.doctorSigned,
      status,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      createdBy: row.createdBy ?? undefined,
      updatedBy: row.updatedBy ?? undefined,
    };
  }
}
