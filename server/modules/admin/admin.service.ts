import {
  Inject,
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, count, isNull, gte, lt, sql, inArray } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import {
  assessments,
  adminSessions,
  appSettings,
  appUsers,
  announcements,
  assessmentTasks,
  assessmentTaskRecords,
  assessmentCodes,
} from '@server/database/schema';
import type {
  AdminListAssessmentsResponse,
  AdminListUsersResponse,
  AdminLoginResponse,
  AdminSettingsResponse,
  AdminUpdateSettingsRequest,
  GetAssessmentResponse,
  ReliabilityResult,
  Announcement,
  AdminCreateAnnouncementRequest,
  AdminUpdateAnnouncementRequest,
  AdminListAnnouncementsResponse,
  AdminDashboardResponse,
  AdminDashboardStats,
  AdminDashboardTrendItem,
  AdminDashboardScaleRankItem,
  AdminDashboardRecentItem,
  AssessmentTask,
  AssessmentTaskListResponse,
  CreateAssessmentTaskRequest,
  UpdateAssessmentTaskRequest,
   TaskResultItem,
   TaskParticipantAssessmentsResponse,
   TaskParticipantItem,
   TaskParticipantListResponse,
   AdminAssessmentCodeItem,
   AdminCreateAssessmentCodeRequest,
   AdminCreateAssessmentCodeResponse,
   AdminListAssessmentCodesResponse,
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

  async listUsers(
    page: number,
    pageSize: number,
  ): Promise<AdminListUsersResponse> {
    const offset = (page - 1) * pageSize;

    const [rows, countResult] = await Promise.all([
      this.db
        .select({
          id: appUsers.id,
          username: appUsers.username,
          phone: appUsers.phone,
          createdAt: appUsers.createdAt,
          assessmentCount: this.db.$count(
            assessments,
            eq(assessments.appUserId, appUsers.id),
          ),
        })
        .from(appUsers)
        .orderBy(desc(appUsers.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db.select({ count: count() }).from(appUsers),
    ]);

    const registeredTotal = Number(countResult[0]?.count ?? 0);

    // Count anonymous assessments (appUserId IS NULL)
    const [anonymousCountRow] = await this.db
      .select({ count: count() })
      .from(assessments)
      .where(isNull(assessments.appUserId));
    const anonymousCount = Number(anonymousCountRow?.count ?? 0);

    const items = rows.map((row) => ({
      id: row.id,
      username: row.username,
      phone: row.phone ?? '',
      createdAt: row.createdAt.toISOString(),
      assessmentCount: Number(row.assessmentCount),
    }));

    // Prepend anonymous row on first page
    if (page === 1 && anonymousCount > 0) {
      items.unshift({
        id: 'anonymous',
        username: '未登录用户',
        phone: '-',
        createdAt: '',
        assessmentCount: anonymousCount,
      });
    }

    const total = registeredTotal + (anonymousCount > 0 ? 1 : 0);

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async listUserAssessments(
    userId: string,
    page: number,
    pageSize: number,
  ): Promise<AdminListAssessmentsResponse> {
    const whereConditions = [];
    if (userId === 'anonymous') {
      whereConditions.push(isNull(assessments.appUserId));
    } else {
      whereConditions.push(eq(assessments.appUserId, userId));
    }

    const whereClause = and(...whereConditions);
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

  async listAssessments(
    page: number,
    pageSize: number,
    scaleKey?: string,
  ): Promise<AdminListAssessmentsResponse> {
    const whereConditions = [isNull(assessments.deletedAt)];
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

  async exportAssessmentsCsv(): Promise<string> {
    const rows = await this.db
      .select()
      .from(assessments)
      .orderBy(desc(assessments.createdAt));

    const header = ['姓名', '性别', '年龄', '文化程度', '婚姻状况', '量表名称', '总分', '结果等级', '测评时间'];
    const lines: string[] = [header.join(',')];

    for (const row of rows) {
      const line = [
        this.escapeCsv(row.userName),
        this.escapeCsv(row.gender),
        this.escapeCsv(row.age),
        this.escapeCsv(row.education),
        this.escapeCsv(row.maritalStatus),
        this.escapeCsv(row.scaleName),
        String(row.totalScore ?? 0),
        this.escapeCsv(row.resultLevel ?? ''),
        this.escapeCsv(row.createdAt.toISOString()),
      ].join(',');
      lines.push(line);
    }

    // Add BOM for Excel UTF-8 compatibility
    return '\uFEFF' + lines.join('\n');
  }

  async getSettings(): Promise<AdminSettingsResponse> {
    const rows = await this.db.select().from(appSettings);
    const map = new Map<string, string>();
    for (const row of rows) {
      map.set(row.settingKey, row.settingValue);
    }
    return {
      allowAnonymous: map.get('allow_anonymous') === 'true',
      enableReliability: map.get('enable_reliability') === 'true',
      siteOpen: map.get('site_open') !== 'false',
      requireLogin: map.get('require_login') === 'true',
    };
  }

  async updateSettings(dto: AdminUpdateSettingsRequest): Promise<AdminSettingsResponse> {
    if (dto.allowAnonymous !== undefined) {
      await this.upsertSetting('allow_anonymous', String(dto.allowAnonymous));
    }
    if (dto.enableReliability !== undefined) {
      await this.upsertSetting('enable_reliability', String(dto.enableReliability));
    }
    if (dto.siteOpen !== undefined) {
      await this.upsertSetting('site_open', String(dto.siteOpen));
    }
    if (dto.requireLogin !== undefined) {
      await this.upsertSetting('require_login', String(dto.requireLogin));
    }
    return this.getSettings();
  }

  private async upsertSetting(key: string, value: string): Promise<void> {
    const [existing] = await this.db
      .select()
      .from(appSettings)
      .where(eq(appSettings.settingKey, key))
      .limit(1);

    if (existing) {
      await this.db
        .update(appSettings)
        .set({ settingValue: value })
        .where(eq(appSettings.settingKey, key));
    } else {
      await this.db.insert(appSettings).values({
        settingKey: key,
        settingValue: value,
      });
    }
  }

  private escapeCsv(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return '"' + value.replace(/"/g, '""') + '"';
    }
    return value;
  }

  private generateToken(): string {
    return randomBytes(32).toString('hex');
  }

  // ===== Assessment Codes =====

  private generateAssessmentCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i += 1) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      code += chars[randomIndex];
    }
    return code;
  }

  async createAssessmentCode(
    dto: AdminCreateAssessmentCodeRequest,
    adminUsername: string,
  ): Promise<AdminCreateAssessmentCodeResponse> {
    // 归一化 scaleKeys / scaleNames：兼容旧的单量表字段
    let scaleKeys: string[] = [];
    let scaleNames: string[] = [];
    if (dto.scaleKeys && dto.scaleKeys.length > 0) {
      scaleKeys = dto.scaleKeys;
      scaleNames = dto.scaleNames && dto.scaleNames.length === scaleKeys.length
        ? dto.scaleNames
        : scaleKeys.map((k: string) => k);
    } else if (dto.scaleKey) {
      scaleKeys = [dto.scaleKey];
      scaleNames = [dto.scaleName || dto.scaleKey];
    }
    if (scaleKeys.length === 0) {
      throw new BadRequestException('请至少选择一个量表');
    }

    const defaultExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : defaultExpiresAt;

    // 生成 batchId（时间戳 + 随机串）
    const batchId = this.generateBatchId();

    const codes: Array<{ id: string; code: string; scaleKey: string; scaleName: string }> = [];

    for (let i = 0; i < scaleKeys.length; i += 1) {
      const key = scaleKeys[i];
      const name = scaleNames[i];
      // 生成唯一 code，最多重试 5 次
      let code = '';
      for (let attempt = 0; attempt < 5; attempt += 1) {
        code = this.generateAssessmentCode();
        const existing = await this.db
          .select({ id: assessmentCodes.id })
          .from(assessmentCodes)
          .where(eq(assessmentCodes.code, code))
          .limit(1);
        if (existing.length === 0) break;
      }

      const [row] = await this.db
        .insert(assessmentCodes)
        .values({
          code,
          type: scaleKeys.length > 1 ? 'batch' : 'single',
          batchId,
          scaleKey: key,
          scaleName: name,
          patientKey: dto.patientKey ?? null,
          patientName: dto.patientName ?? null,
          status: 'active',
          expiresAt,
          createdByName: adminUsername,
          remark: dto.remark ?? null,
        })
        .returning({ id: assessmentCodes.id, code: assessmentCodes.code });

      if (!row) {
        throw new Error('创建测评码失败');
      }
      codes.push({ id: row.id, code: row.code, scaleKey: key, scaleName: name });
      this.logger.log(`测评码已创建: ${row.code} (${name}) batch=${batchId}`);
    }

    return { batchId, codes };
  }

  private generateBatchId(): string {
    const ts = Date.now().toString(36);
    const rand = randomBytes(4).toString('hex');
    return `B${ts}${rand}`.toUpperCase();
  }

  async listAssessmentCodes(
    page: number,
    pageSize: number,
    scaleKey?: string,
    status?: string,
  ): Promise<AdminListAssessmentCodesResponse> {
    const whereConditions = [];
    if (scaleKey) {
      whereConditions.push(eq(assessmentCodes.scaleKey, scaleKey));
    }
    if (status) {
      whereConditions.push(eq(assessmentCodes.status, status));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    const offset = (page - 1) * pageSize;

    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(assessmentCodes)
        .where(whereClause)
        .orderBy(desc(assessmentCodes.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(assessmentCodes)
        .where(whereClause),
    ]);

    const total = Number(countResult[0]?.count ?? 0);
    const items: AdminAssessmentCodeItem[] = rows.map((row) => ({
      id: row.id,
      code: row.code,
      type: row.type,
      batchId: row.batchId ?? undefined,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      patientKey: row.patientKey ?? undefined,
      patientName: row.patientName ?? undefined,
      status: row.status as 'active' | 'used' | 'completed',
      expiresAt: row.expiresAt.toISOString(),
      usedAt: row.usedAt ? row.usedAt.toISOString() : undefined,
      assessmentId: row.assessmentId ?? undefined,
      createdByName: row.createdByName ?? undefined,
      remark: row.remark ?? undefined,
      createdAt: row.createdAt.toISOString(),
    }));

    /* 本地端创建、因平台权限落到 app_settings 影子表的码，也要在云端后台列表可见。 */
    if (total > 0) {
      return { items, total, page, pageSize };
    }
    const shadowRows = await this.db
      .select()
      .from(appSettings)
      .where(sql`${appSettings.settingKey} LIKE ${'__emr_code__:%'}`)
      .orderBy(desc(appSettings.createdAt))
      .limit(5000);
    const directCodes = new Set(items.map((x) => x.code));
    const shadowItems: AdminAssessmentCodeItem[] = [];
    for (const shadow of shadowRows) {
      try {
        const r = JSON.parse(shadow.settingValue) as Record<string, unknown>;
        const code = String(r.code ?? '');
        if (!code || directCodes.has(code)) continue;
        const item: AdminAssessmentCodeItem = {
          id: String(r.id ?? shadow.id),
          code,
          type: String(r.type ?? 'single'),
          batchId: r.batch_id ? String(r.batch_id) : undefined,
          scaleKey: String(r.scale_key ?? ''),
          scaleName: String(r.scale_name ?? ''),
          patientKey: r.patient_key ? String(r.patient_key) : undefined,
          patientName: r.patient_name ? String(r.patient_name) : undefined,
          status: String(r.status ?? 'active') as 'active' | 'used' | 'completed',
          expiresAt: String(r.expires_at ?? shadow.createdAt.toISOString()),
          usedAt: r.used_at ? String(r.used_at) : undefined,
          assessmentId: r.assessment_id ? String(r.assessment_id) : undefined,
          createdByName: r.created_by_name ? String(r.created_by_name) : undefined,
          remark: r.remark ? String(r.remark) : undefined,
          createdAt: String(r.created_at ?? shadow.createdAt.toISOString()),
        };
        if (scaleKey && item.scaleKey !== scaleKey) continue;
        if (status && item.status !== status) continue;
        shadowItems.push(item);
      } catch {
        // 影子数据损坏时跳过，不影响其他码
      }
    }

    const merged = [...items, ...shadowItems].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      items: merged.slice(offset, offset + pageSize),
      total: merged.length,
      page,
      pageSize,
    };
  }

  async deleteAssessmentCode(id: string): Promise<void> {
    const deleted = await this.db
      .delete(assessmentCodes)
      .where(eq(assessmentCodes.id, id))
      .returning({ id: assessmentCodes.id });
    const shadowDeleted = await this.db
      .delete(appSettings)
      .where(eq(appSettings.id, id))
      .returning({ id: appSettings.id });

    if (deleted.length === 0 && shadowDeleted.length === 0) {
      throw new NotFoundException('测评码不存在');
    }

    this.logger.log(`测评码已删除: ${id}`);
  }

  async getPatientAssessedScales(patientKey: string): Promise<string[]> {
    const rows = await this.db
      .select({ scaleKey: assessmentCodes.scaleKey })
      .from(assessmentCodes)
      .innerJoin(
        assessments,
        eq(assessmentCodes.assessmentId, assessments.id),
      )
      .where(
        and(
          eq(assessmentCodes.patientKey, patientKey),
          eq(assessmentCodes.status, 'completed'),
          isNull(assessments.deletedAt),
        ),
      )
      .groupBy(assessmentCodes.scaleKey);

    return rows.map((row) => row.scaleKey);
  }

  // ===== Announcements =====

  async listAnnouncements(page: number, pageSize: number): Promise<AdminListAnnouncementsResponse> {
    const offset = (page - 1) * pageSize;
    const [countResult] = await this.db.select({ count: count() }).from(announcements);
    const rows = await this.db
      .select()
      .from(announcements)
      .orderBy(desc(announcements.createdAt))
      .limit(pageSize)
      .offset(offset);
    return {
      items: rows.map((row) => this.mapAnnouncement(row)),
      total: Number(countResult.count),
    };
  }

  async createAnnouncement(dto: AdminCreateAnnouncementRequest): Promise<Announcement> {
    const [row] = await this.db
      .insert(announcements)
      .values({
        title: dto.title,
        content: dto.content,
        isActive: dto.isActive ?? false,
      })
      .returning();
    return this.mapAnnouncement(row);
  }

  async updateAnnouncement(
    id: string,
    dto: AdminUpdateAnnouncementRequest,
  ): Promise<Announcement> {
    const patch: Partial<typeof announcements.$inferInsert> = {};
    if (dto.title !== undefined) patch.title = dto.title;
    if (dto.content !== undefined) patch.content = dto.content;
    if (dto.isActive !== undefined) patch.isActive = dto.isActive;
    if (Object.keys(patch).length === 0) {
      throw new Error('未提供可更新字段');
    }
    const [row] = await this.db
      .update(announcements)
      .set(patch)
      .where(eq(announcements.id, id))
      .returning();
    if (!row) {
      throw new NotFoundException('公告不存在');
    }
    return this.mapAnnouncement(row);
  }

  async deleteAnnouncement(id: string): Promise<void> {
    const deleted = await this.db
      .delete(announcements)
      .where(eq(announcements.id, id))
      .returning({ id: announcements.id });
    if (deleted.length === 0) {
      throw new NotFoundException('公告不存在');
    }
  }

  async getLatestActiveAnnouncement(): Promise<Announcement | null> {
    const [row] = await this.db
      .select()
      .from(announcements)
      .where(eq(announcements.isActive, true))
      .orderBy(desc(announcements.createdAt))
      .limit(1);
    return row ? this.mapAnnouncement(row) : null;
  }

  private mapAnnouncement(
    row: typeof announcements.$inferSelect,
  ): Announcement {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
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

  async getDashboard(): Promise<AdminDashboardResponse> {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dayAfter = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);

    const [
      totalUsersRow,
      todayUsersRow,
      totalAssessmentsRow,
      todayAssessmentsRow,
      anonymousAssessmentsRow,
      trendRows,
      scaleRankRows,
      recentRows,
    ] = await Promise.all([
      this.db
        .select({ count: count() })
        .from(appUsers),
      this.db
        .select({ count: count() })
        .from(appUsers)
        .where(gte(appUsers.createdAt, todayStart)),
      this.db
        .select({ count: count() })
        .from(assessments),
      this.db
        .select({ count: count() })
        .from(assessments)
        .where(gte(assessments.createdAt, todayStart)),
      this.db
        .select({ count: count() })
        .from(assessments)
        .where(eq(assessments.isAnonymous, true)),
      this.db
        .select({
          date: sql<string>`DATE(${assessments.createdAt})`,
          count: count(),
        })
        .from(assessments)
        .where(gte(assessments.createdAt, sevenDaysAgo))
        .groupBy(sql`DATE(${assessments.createdAt})`)
        .orderBy(sql`DATE(${assessments.createdAt})`),
      this.db
        .select({
          scaleKey: assessments.scaleKey,
          scaleName: assessments.scaleName,
          count: count(),
        })
        .from(assessments)
        .groupBy(assessments.scaleKey, assessments.scaleName)
        .orderBy(({ count: cnt }) => desc(cnt)),
      this.db
        .select({
          id: assessments.id,
          scaleKey: assessments.scaleKey,
          scaleName: assessments.scaleName,
          userName: assessments.userName,
          isAnonymous: assessments.isAnonymous,
          resultLevel: assessments.resultLevel,
          createdAt: assessments.createdAt,
        })
        .from(assessments)
        .orderBy(desc(assessments.createdAt))
        .limit(10),
    ]);

    const stats: AdminDashboardStats = {
      totalUsers: Number(totalUsersRow[0]?.count ?? 0),
      todayNewUsers: Number(todayUsersRow[0]?.count ?? 0),
      totalAssessments: Number(totalAssessmentsRow[0]?.count ?? 0),
      todayAssessments: Number(todayAssessmentsRow[0]?.count ?? 0),
      anonymousAssessments: Number(anonymousAssessmentsRow[0]?.count ?? 0),
    };

    const trendMap = new Map<string, number>();
    for (const r of trendRows) {
      trendMap.set(r.date, Number(r.count));
    }
    const trend: AdminDashboardTrendItem[] = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(todayStart.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      trend.push({ date: dateStr, count: trendMap.get(dateStr) ?? 0 });
    }

    const scaleRankMap = new Map<string, { scaleKey: string; scaleName: string; count: number }>();
    for (const r of scaleRankRows) {
      const existing = scaleRankMap.get(r.scaleKey);
      if (existing) {
        existing.count += Number(r.count);
      } else {
        scaleRankMap.set(r.scaleKey, {
          scaleKey: r.scaleKey,
          scaleName: r.scaleName,
          count: Number(r.count),
        });
      }
    }
    const scaleRank: AdminDashboardScaleRankItem[] = Array.from(scaleRankMap.values())
      .sort((a, b) => b.count - a.count);

    const recentAssessments: AdminDashboardRecentItem[] = recentRows.map((r) => ({
      id: r.id,
      scaleKey: r.scaleKey,
      scaleName: r.scaleName,
      userName: r.userName,
      isAnonymous: r.isAnonymous,
      resultLevel: r.resultLevel ?? '',
      createdAt: r.createdAt.toISOString(),
    }));

    return { stats, trend, scaleRank, recentAssessments };
  }

  // ===== Assessment Tasks =====

  async listTasks(page: number, pageSize: number): Promise<AssessmentTaskListResponse> {
    const offset = (page - 1) * pageSize;

    const [rows, countResult] = await Promise.all([
      this.db
        .select({
          id: assessmentTasks.id,
          name: assessmentTasks.name,
          description: assessmentTasks.description,
          scaleKeys: assessmentTasks.scaleKeys,
          requireInfo: assessmentTasks.requireInfo,
          isActive: assessmentTasks.isActive,
          createdAt: assessmentTasks.createdAt,
          recordCount: this.db.$count(
            assessmentTaskRecords,
            eq(assessmentTaskRecords.taskId, assessmentTasks.id),
          ),
        })
        .from(assessmentTasks)
        .orderBy(desc(assessmentTasks.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db.select({ count: count() }).from(assessmentTasks),
    ]);

    const taskIds = rows.map((r) => r.id);
    let participantCountsMap: Map<string, number> = new Map();
    if (taskIds.length > 0) {
      const pCountRows = await this.db
        .select({
          taskId: assessmentTaskRecords.taskId,
          participantCount: sql<number>`COUNT(DISTINCT ${assessmentTaskRecords.participantKey})`,
        })
        .from(assessmentTaskRecords)
        .where(inArray(assessmentTaskRecords.taskId, taskIds))
        .groupBy(assessmentTaskRecords.taskId);
      for (const r of pCountRows) {
        participantCountsMap.set(r.taskId, Number(r.participantCount ?? 0));
      }
    }

    const total = Number(countResult[0]?.count ?? 0);
    const items: AssessmentTask[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description ?? '',
      scaleKeys: (row.scaleKeys ?? []) as string[],
      requireInfo: row.requireInfo,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      recordCount: Number(row.recordCount),
      participantCount: participantCountsMap.get(row.id) ?? 0,
    }));

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async createTask(dto: CreateAssessmentTaskRequest): Promise<{ id: string }> {
    const [row] = await this.db
      .insert(assessmentTasks)
      .values({
        name: dto.name,
        description: dto.description ?? '',
        scaleKeys: dto.scaleKeys as unknown as Record<string, unknown>,
        requireInfo: dto.requireInfo,
        isActive: dto.isActive,
      })
      .returning({ id: assessmentTasks.id });

    if (!row) {
      throw new Error('创建测评任务失败');
    }

    this.logger.log(`测评任务已创建: ${row.id}`);
    return { id: row.id };
  }

  private isValidTaskUuid(id: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  }

  async getTask(id: string): Promise<AssessmentTask & { recordCount: number }> {
    if (!this.isValidTaskUuid(id)) throw new NotFoundException('任务不存在');
    const [row] = await this.db
      .select({
        id: assessmentTasks.id,
        name: assessmentTasks.name,
        description: assessmentTasks.description,
        scaleKeys: assessmentTasks.scaleKeys,
        requireInfo: assessmentTasks.requireInfo,
        isActive: assessmentTasks.isActive,
        createdAt: assessmentTasks.createdAt,
        recordCount: this.db.$count(
          assessmentTaskRecords,
          eq(assessmentTaskRecords.taskId, assessmentTasks.id),
        ),
      })
      .from(assessmentTasks)
      .where(eq(assessmentTasks.id, id))
      .limit(1);

    if (!row) {
      throw new NotFoundException('测评任务不存在');
    }

    return {
      id: row.id,
      name: row.name,
      description: row.description ?? '',
      scaleKeys: (row.scaleKeys ?? []) as string[],
      requireInfo: row.requireInfo,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      recordCount: Number(row.recordCount),
    };
  }

  async updateTask(
    id: string,
    dto: UpdateAssessmentTaskRequest,
  ): Promise<{ id: string }> {
    if (!this.isValidTaskUuid(id)) throw new NotFoundException('任务不存在');
    const patch: Partial<typeof assessmentTasks.$inferInsert> = {};
    if (dto.name !== undefined) patch.name = dto.name;
    if (dto.description !== undefined) patch.description = dto.description;
    if (dto.scaleKeys !== undefined) {
      patch.scaleKeys = dto.scaleKeys as unknown as Record<string, unknown>;
    }
    if (dto.requireInfo !== undefined) patch.requireInfo = dto.requireInfo;
    if (dto.isActive !== undefined) patch.isActive = dto.isActive;
    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('未提供可更新字段');
    }

    patch.updatedAt = new Date();

    const updated = await this.db
      .update(assessmentTasks)
      .set(patch)
      .where(eq(assessmentTasks.id, id))
      .returning({ id: assessmentTasks.id });

    if (updated.length === 0) {
      throw new NotFoundException('测评任务不存在');
    }

    return { id: updated[0].id };
  }

  async deleteTask(id: string): Promise<void> {
    if (!this.isValidTaskUuid(id)) throw new NotFoundException('任务不存在');
    const deleted = await this.db
      .delete(assessmentTasks)
      .where(eq(assessmentTasks.id, id))
      .returning({ id: assessmentTasks.id });

    if (deleted.length === 0) {
      throw new NotFoundException('测评任务不存在');
    }

    this.logger.log(`测评任务已删除: ${id}`);
  }

  async deleteTaskParticipant(
    taskId: string,
    participantKey: string,
  ): Promise<{ success: boolean; deletedCount: number }> {
    if (!this.isValidTaskUuid(taskId)) throw new NotFoundException('任务不存在');

    const encodedKey = encodeURIComponent(participantKey);
    const targetKeys = [participantKey];
    if (encodedKey !== participantKey) targetKeys.push(encodedKey);

    const recordRows = await this.db
      .select({ assessmentId: assessmentTaskRecords.assessmentId })
      .from(assessmentTaskRecords)
      .where(and(
        eq(assessmentTaskRecords.taskId, taskId),
        inArray(assessmentTaskRecords.participantKey, targetKeys),
      ));

    const assessmentIds = recordRows.map((r) => r.assessmentId);
    if (assessmentIds.length === 0) {
      return { success: true, deletedCount: 0 };
    }

    await this.db.transaction(async (tx) => {
      await tx
        .delete(assessmentTaskRecords)
        .where(and(
          eq(assessmentTaskRecords.taskId, taskId),
          inArray(assessmentTaskRecords.participantKey, targetKeys),
        ));

      await tx
        .delete(assessments)
        .where(inArray(assessments.id, assessmentIds));
    });

    this.logger.log(`已删除任务参与者: taskId=${taskId}, participantKey=${participantKey}, count=${assessmentIds.length}`);
    return { success: true, deletedCount: assessmentIds.length };
  }

  async listTaskRecords(
    taskId: string,
    page: number,
    pageSize: number,
  ): Promise<{ items: TaskResultItem[]; total: number; page: number; pageSize: number }> {
    if (!this.isValidTaskUuid(taskId)) throw new NotFoundException('任务不存在');
    const offset = (page - 1) * pageSize;

    const [rows, countResult] = await Promise.all([
      this.db
        .select({
          assessmentId: assessmentTaskRecords.assessmentId,
          participantKey: assessmentTaskRecords.participantKey,
          scaleKey: assessments.scaleKey,
          scaleName: assessments.scaleName,
          totalScore: assessments.totalScore,
          resultLevel: assessments.resultLevel,
          userName: assessments.userName,
          createdAt: assessmentTaskRecords.createdAt,
        })
        .from(assessmentTaskRecords)
        .innerJoin(
          assessments,
          eq(assessmentTaskRecords.assessmentId, assessments.id),
        )
        .where(eq(assessmentTaskRecords.taskId, taskId))
        .orderBy(desc(assessmentTaskRecords.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(assessmentTaskRecords)
        .where(eq(assessmentTaskRecords.taskId, taskId)),
    ]);

    const total = Number(countResult[0]?.count ?? 0);
    const items: TaskResultItem[] = rows.map((row) => ({
      assessmentId: row.assessmentId,
      participantKey: row.participantKey,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      totalScore: row.totalScore ?? 0,
      resultLevel: row.resultLevel ?? '',
      userName: row.userName,
      createdAt: row.createdAt.toISOString(),
    }));

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async listTaskParticipants(
    taskId: string,
    page: number,
    pageSize: number,
  ): Promise<TaskParticipantListResponse> {
    if (!this.isValidTaskUuid(taskId)) throw new NotFoundException('任务不存在');
    const offset = (page - 1) * pageSize;

    const allRows = await this.db
      .select({
        participantKey: assessmentTaskRecords.participantKey,
        scaleKey: assessments.scaleKey,
        scaleName: assessments.scaleName,
        userName: assessments.userName,
        gender: assessments.gender,
        age: assessments.age,
        createdAt: assessmentTaskRecords.createdAt,
      })
      .from(assessmentTaskRecords)
      .innerJoin(
        assessments,
        eq(assessmentTaskRecords.assessmentId, assessments.id),
      )
      .where(eq(assessmentTaskRecords.taskId, taskId))
      .orderBy(desc(assessmentTaskRecords.createdAt));

    const groups = new Map<string, {
      participantKey: string;
      userName: string;
      gender: string;
      age: string;
      scales: { key: string; name: string; at: Date }[];
      firstAt: Date;
      latestAt: Date;
    }>();

    for (const row of allRows) {
      const key = row.participantKey;
      const existing = groups.get(key);
      if (existing) {
        existing.scales.push({ key: row.scaleKey, name: row.scaleName, at: row.createdAt });
        if (row.createdAt < existing.firstAt) existing.firstAt = row.createdAt;
        if (row.createdAt > existing.latestAt) existing.latestAt = row.createdAt;
      } else {
        groups.set(key, {
          participantKey: key,
          userName: row.userName,
          gender: row.gender ?? '',
          age: row.age ?? '',
          scales: [{ key: row.scaleKey, name: row.scaleName, at: row.createdAt }],
          firstAt: row.createdAt,
          latestAt: row.createdAt,
        });
      }
    }

    const task = await this.db
      .select({ scaleKeys: assessmentTasks.scaleKeys })
      .from(assessmentTasks)
      .where(eq(assessmentTasks.id, taskId))
      .limit(1);
    const taskScaleKeys: string[] = (task[0]?.scaleKeys as string[] | undefined) ?? [];
    const totalScales = taskScaleKeys.length;

    const participantList: TaskParticipantItem[] = Array.from(groups.values())
      .sort((a, b) => b.latestAt.getTime() - a.latestAt.getTime())
      .map((g) => ({
        participantKey: g.participantKey,
        userName: g.userName,
        gender: g.gender,
        age: g.age,
        scaleCount: g.scales.length,
        completedScales: g.scales.map((s) => s.name),
        totalScales,
        status: g.scales.length >= totalScales && totalScales > 0 ? 'completed' : 'in_progress',
        firstSubmitAt: g.firstAt.toISOString(),
        latestSubmitAt: g.latestAt.toISOString(),
      }));

    const total = participantList.length;
    const items = participantList.slice(offset, offset + pageSize);

    return { items, total, page, pageSize };
  }

  async getTaskParticipantAssessments(
    taskId: string,
    participantKey: string,
  ): Promise<TaskParticipantAssessmentsResponse> {
    if (!this.isValidTaskUuid(taskId)) throw new NotFoundException('任务不存在');

    const encodedKey = encodeURIComponent(participantKey);
    const targetKeys = [participantKey];
    if (encodedKey !== participantKey) targetKeys.push(encodedKey);

    let rows = await this.db
      .select()
      .from(assessmentTaskRecords)
      .innerJoin(
        assessments,
        eq(assessmentTaskRecords.assessmentId, assessments.id),
      )
      .where(and(
        eq(assessmentTaskRecords.taskId, taskId),
        inArray(assessmentTaskRecords.participantKey, targetKeys),
      ))
      .orderBy(desc(assessmentTaskRecords.createdAt));

    if (rows.length === 0) {
      const likePattern = `%${participantKey.includes('_') ? participantKey.split('_').pop() ?? '' : ''}%`;
      if (likePattern !== '%%') {
        rows = await this.db
          .select()
          .from(assessmentTaskRecords)
          .innerJoin(
            assessments,
            eq(assessmentTaskRecords.assessmentId, assessments.id),
          )
          .where(and(
            eq(assessmentTaskRecords.taskId, taskId),
            sql`${assessmentTaskRecords.participantKey} LIKE ${likePattern}`,
          ))
          .orderBy(desc(assessmentTaskRecords.createdAt))
          .limit(20);
      }
    }

    const items = rows.map((row) => this.mapToResponse(row.assessments));

    return { items };
  }
}
