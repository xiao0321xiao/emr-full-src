import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, count } from 'drizzle-orm';
import { pbkdf2Sync, randomBytes } from 'crypto';
import { appUsers, userSessions, assessments } from '@server/database/schema';
import type {
  UserRegisterRequest,
  UserRegisterResponse,
  UserLoginRequest,
  UserLoginResponse,
  UserProfileResponse,
  UpdateUserProfileRequest,
  UserAssessmentsResponse,
  ReliabilityResult,
  ForgotPasswordSendCodeRequest,
  ForgotPasswordSendCodeResponse,
  ForgotPasswordVerifyRequest,
  ForgotPasswordVerifyResponse,
  ForgotPasswordResetRequest,
  ForgotPasswordResetResponse,
} from '@shared/api.interface';

const ITERATIONS = 100000;
const KEY_LEN = 64;
const DIGEST = 'sha256';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 小时
const VERIFY_CODE_TTL_MS = 10 * 60 * 1000; // 验证码 10 分钟有效
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 重置 token 30 分钟有效

interface CodeEntry {
  code: string;
  expiresAt: number;
}

interface ResetTokenEntry {
  phone: string;
  expiresAt: number;
}

const verificationCodes = new Map<string, CodeEntry>();
const resetTokens = new Map<string, ResetTokenEntry>();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST).toString('hex');
  return `pbkdf2$${ITERATIONS}$${salt}$${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') {
    return false;
  }
  const iterations = parseInt(parts[1], 10);
  const salt = parts[2];
  const expectedHash = parts[3];
  const actualHash = pbkdf2Sync(password, salt, iterations, KEY_LEN, DIGEST).toString('hex');
  return actualHash === expectedHash;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async register(dto: UserRegisterRequest): Promise<UserRegisterResponse> {
    // 校验手机号格式
    if (!/^1\d{10}$/.test(dto.phone)) {
      throw new BadRequestException('请输入正确的手机号码');
    }

    // 检查用户名是否存在
    const [existingUsername] = await this.db
      .select()
      .from(appUsers)
      .where(eq(appUsers.username, dto.username))
      .limit(1);

    if (existingUsername) {
      throw new ConflictException('用户名已存在');
    }

    // 检查手机号是否已注册
    const [existingPhone] = await this.db
      .select()
      .from(appUsers)
      .where(eq(appUsers.phone, dto.phone))
      .limit(1);

    if (existingPhone) {
      throw new ConflictException('该手机号已被注册');
    }

    const passwordHash = hashPassword(dto.password);

    const [row] = await this.db
      .insert(appUsers)
      .values({
        username: dto.username,
        passwordHash,
        phone: dto.phone,
      })
      .returning({ id: appUsers.id, username: appUsers.username, phone: appUsers.phone });

    if (!row) {
      throw new Error('注册失败');
    }

    this.logger.log(`用户注册成功: ${row.username}`);
    return { userId: row.id, username: row.username, phone: row.phone };
  }

  async login(dto: UserLoginRequest): Promise<UserLoginResponse> {
    const [user] = await this.db
      .select()
      .from(appUsers)
      .where(eq(appUsers.username, dto.username))
      .limit(1);

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await this.db.insert(userSessions).values({
      sessionToken: token,
      userId: user.id,
      expiresAt,
    });

    this.logger.log(`用户登录成功: ${user.username}`);
    return { token, username: user.username };
  }

  async sendForgotPasswordCode(
    dto: ForgotPasswordSendCodeRequest,
  ): Promise<ForgotPasswordSendCodeResponse> {
    if (!/^1\d{10}$/.test(dto.phone)) {
      throw new BadRequestException('请输入正确的手机号码');
    }

    const [user] = await this.db
      .select({ id: appUsers.id })
      .from(appUsers)
      .where(eq(appUsers.phone, dto.phone))
      .limit(1);

    if (!user) {
      throw new BadRequestException('该手机号未注册');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    verificationCodes.set(dto.phone, {
      code,
      expiresAt: Date.now() + VERIFY_CODE_TTL_MS,
    });

    this.logger.log(`发送重置密码验证码: ${dto.phone} -> ${code}`);
    return { message: `验证码已发送（测试验证码：${code}）` };
  }

  async verifyForgotPasswordCode(
    dto: ForgotPasswordVerifyRequest,
  ): Promise<ForgotPasswordVerifyResponse> {
    if (!/^1\d{10}$/.test(dto.phone)) {
      throw new BadRequestException('请输入正确的手机号码');
    }
    if (!/^\d{6}$/.test(dto.code)) {
      throw new BadRequestException('验证码格式不正确');
    }

    const entry = verificationCodes.get(dto.phone);
    if (!entry || entry.code !== dto.code) {
      throw new BadRequestException('验证码错误');
    }
    if (entry.expiresAt < Date.now()) {
      verificationCodes.delete(dto.phone);
      throw new BadRequestException('验证码已过期');
    }

    verificationCodes.delete(dto.phone);
    const token = randomBytes(32).toString('hex');
    resetTokens.set(token, {
      phone: dto.phone,
      expiresAt: Date.now() + RESET_TOKEN_TTL_MS,
    });

    this.logger.log(`重置密码验证码通过: ${dto.phone}`);
    return { token };
  }

  async resetPassword(
    dto: ForgotPasswordResetRequest,
  ): Promise<ForgotPasswordResetResponse> {
    const entry = resetTokens.get(dto.token);
    if (!entry || entry.expiresAt < Date.now()) {
      throw new BadRequestException('重置链接无效或已过期');
    }

    if (!dto.newPassword || dto.newPassword.length < 6 || dto.newPassword.length > 32) {
      throw new BadRequestException('密码长度为 6-32 个字符');
    }

    const passwordHash = hashPassword(dto.newPassword);
    const updated = await this.db
      .update(appUsers)
      .set({ passwordHash })
      .where(eq(appUsers.phone, entry.phone))
      .returning({ id: appUsers.id });

    if (updated.length === 0) {
      throw new NotFoundException('用户不存在');
    }

    resetTokens.delete(dto.token);
    this.logger.log(`用户密码重置成功: ${entry.phone}`);
    return { message: '密码重置成功' };
  }

  async verifyToken(token: string): Promise<string | null> {
    const [row] = await this.db
      .select()
      .from(userSessions)
      .where(eq(userSessions.sessionToken, token))
      .limit(1);

    if (!row) {
      return null;
    }

    if (row.expiresAt.getTime() < Date.now()) {
      return null;
    }

    return row.userId;
  }

  async getProfile(userId: string): Promise<UserProfileResponse> {
    const [user] = await this.db
      .select()
      .from(appUsers)
      .where(eq(appUsers.id, userId))
      .limit(1);

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return {
      userId: user.id,
      username: user.username,
      phone: user.phone ?? null,
      realName: user.realName ?? '',
      gender: user.gender ?? '',
      age: user.age ?? '',
      avatarUrl: user.avatarUrl ?? '',
    };
  }

  async updateProfile(
    userId: string,
    dto: UpdateUserProfileRequest,
  ): Promise<UserProfileResponse> {
    const patch: Partial<typeof appUsers.$inferInsert> = {};
    if (dto.realName !== undefined) patch.realName = dto.realName;
    if (dto.gender !== undefined) patch.gender = dto.gender;
    if (dto.age !== undefined) patch.age = dto.age;
    if (dto.avatarUrl !== undefined) patch.avatarUrl = dto.avatarUrl;

    if (Object.keys(patch).length === 0) {
      return this.getProfile(userId);
    }

    const [updated] = await this.db
      .update(appUsers)
      .set(patch)
      .where(eq(appUsers.id, userId))
      .returning({
        id: appUsers.id,
        username: appUsers.username,
        phone: appUsers.phone,
        realName: appUsers.realName,
        gender: appUsers.gender,
        age: appUsers.age,
        avatarUrl: appUsers.avatarUrl,
      });

    if (!updated) {
      throw new NotFoundException('用户不存在');
    }

    return {
      userId: updated.id,
      username: updated.username,
      phone: updated.phone ?? null,
      realName: updated.realName ?? '',
      gender: updated.gender ?? '',
      age: updated.age ?? '',
      avatarUrl: updated.avatarUrl ?? '',
    };
  }

  async getUserAssessments(
    userId: string,
    page: number,
    pageSize: number,
  ): Promise<UserAssessmentsResponse> {
    const offset = (page - 1) * pageSize;

    const [items, countResult] = await Promise.all([
      this.db
        .select()
        .from(assessments)
        .where(eq(assessments.appUserId, userId))
        .orderBy(desc(assessments.createdAt))
        .limit(pageSize)
        .offset(offset),
      this.db
        .select({ count: count() })
        .from(assessments)
        .where(eq(assessments.appUserId, userId)),
    ]);

    const total = Number(countResult[0]?.count ?? 0);

    return {
      items: items.map((item) => this.mapAssessment(item)),
      total,
      page,
      pageSize,
    };
  }

  private mapAssessment(row: typeof assessments.$inferSelect): UserAssessmentsResponse['items'][number] {
    return {
      id: row.id,
      scaleKey: row.scaleKey,
      scaleName: row.scaleName,
      userName: row.userName,
      gender: row.gender,
      age: row.age,
      education: row.education ?? '',
      maritalStatus: row.maritalStatus ?? '',
      isAnonymous: row.isAnonymous,
      answers: (row.answers ?? []) as number[],
      totalScore: row.totalScore ?? 0,
      factorScores: (row.factorScores ?? {}) as Record<string, number>,
      resultLevel: row.resultLevel ?? '',
      resultDiagnosis: row.resultDiagnosis ?? '',
      resultSuggestion: row.resultSuggestion ?? '',
      reliability: (row.reliability ?? null) as ReliabilityResult | null,
      durationMs: row.durationMs ?? 0,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
