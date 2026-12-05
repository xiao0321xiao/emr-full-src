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
import { eq, or, and, isNull, desc, count, gt, lt, notExists } from 'drizzle-orm';
import { pbkdf2Sync, randomBytes } from 'crypto';
import { appUsers, userSessions, assessments, assessmentCodes, passwordResetCodes } from '@server/database/schema';
 import { MailService } from '../mail/mail.service';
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
  ChangePasswordRequest,
  ChangePasswordResponse,
} from '@shared/api.interface';

const ITERATIONS = 100000;
const KEY_LEN = 64;
const DIGEST = 'sha256';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 小时
const VERIFY_CODE_TTL_MS = 5 * 60 * 1000; // 验证码 5 分钟有效
const VERIFY_CODE_RESEND_COOLDOWN_MS = 60 * 1000; // 发送冷却 60 秒
const VERIFY_CODE_MAX_ATTEMPTS = 5; // 最多连续错误 5 次
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 重置 token 30 分钟有效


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

  constructor(
     @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
     private readonly mailService: MailService,
   ) {}

  async register(dto: UserRegisterRequest): Promise<UserRegisterResponse> {
     if (!/^1\d{10}$/.test(dto.phone)) {
       throw new BadRequestException('请输入正确的手机号码');
     }

     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.email)) {
       throw new BadRequestException('请输入正确的邮箱地址');
     }

     const [existingUsername] = await this.db
       .select()
       .from(appUsers)
       .where(eq(appUsers.username, dto.username))
       .limit(1);

     if (existingUsername) {
       throw new ConflictException('用户名已存在');
     }

     const [existingPhone] = await this.db
       .select()
       .from(appUsers)
       .where(eq(appUsers.phone, dto.phone))
       .limit(1);

     if (existingPhone) {
       throw new ConflictException('该手机号已被注册');
     }

     const [existingEmail] = await this.db
       .select()
       .from(appUsers)
       .where(eq(appUsers.email, dto.email))
       .limit(1);

     if (existingEmail) {
       throw new ConflictException('该邮箱已被注册');
     }

     const passwordHash = hashPassword(dto.password);

     const [row] = await this.db
       .insert(appUsers)
       .values({
         username: dto.username,
         passwordHash,
         phone: dto.phone,
         email: dto.email,
       })
       .returning({ id: appUsers.id, username: appUsers.username, phone: appUsers.phone, email: appUsers.email });

     if (!row) {
       throw new Error('注册失败');
     }

     this.logger.log(`用户注册成功: ${row.username}`);
     return { userId: row.id, username: row.username, phone: row.phone ?? '', email: row.email ?? '' };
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

    // 登录后尝试将未绑定用户的历史匿名测评（按姓名匹配）挂到当前用户下
    try {
      const matchConditions = [isNull(assessments.appUserId)];
      const nameCandidates: string[] = [];
      if (user.username) nameCandidates.push(user.username);
      if (user.realName) nameCandidates.push(user.realName);
      if (nameCandidates.length > 0) {
        matchConditions.push(
          or(...nameCandidates.map((name: string) => eq(assessments.userName, name))),
        );
      }
      if (matchConditions.length > 1) {
        await this.db.update(assessments)
          .set({ appUserId: user.id })
          .where(and(...matchConditions));
      }
    } catch {
      // 静默失败，不影响登录
    }

    this.logger.log(`用户登录成功: ${user.username}`);
    return { token, username: user.username };
  }

  async sendForgotPasswordCode(
     dto: ForgotPasswordSendCodeRequest,
   ): Promise<ForgotPasswordSendCodeResponse> {
     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.email)) {
       throw new BadRequestException('请输入正确的邮箱地址');
     }

     const [user] = await this.db
       .select({ id: appUsers.id })
       .from(appUsers)
       .where(eq(appUsers.email, dto.email))
       .limit(1);

     if (!user) {
       throw new BadRequestException('该邮箱未注册');
     }

      const now = new Date();
      const [lastCode] = await this.db
        .select()
        .from(passwordResetCodes)
        .where(eq(passwordResetCodes.email, dto.email))
        .orderBy(desc(passwordResetCodes.createdAt))
        .limit(1);

      if (lastCode && now.getTime() - lastCode.createdAt.getTime() < VERIFY_CODE_RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil(
          (VERIFY_CODE_RESEND_COOLDOWN_MS - (now.getTime() - lastCode.createdAt.getTime())) / 1000,
        );
        throw new BadRequestException(`验证码发送过于频繁，请 ${waitSec} 秒后再试`);
      }

      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(now.getTime() + VERIFY_CODE_TTL_MS);

      const [inserted] = await this.db
        .insert(passwordResetCodes)
        .values({
          email: dto.email,
          code,
          expiresAt,
          isUsed: false,
        })
        .returning({ id: passwordResetCodes.id });

      const sent = await this.mailService.sendVerificationCode(dto.email, code);
      if (!sent) {
        if (this.mailService.isConfigured()) {
          this.logger.error(`邮件发送失败: ${dto.email}`);
          if (inserted) {
            await this.db.delete(passwordResetCodes).where(eq(passwordResetCodes.id, inserted.id));
          }
          throw new BadRequestException('邮件发送失败，请稍后再试或联系管理员');
        }
        this.logger.warn(`SMTP 未配置，验证码记录在服务端日志中: ${dto.email}`);
        return { message: '邮件服务暂未配置，请联系管理员配置 SMTP 后使用' };
      }

     this.logger.log(`重置密码验证码已发送: ${dto.email}`);
     return { message: '验证码已发送至您的邮箱，请注意查收' };
   }

   async verifyForgotPasswordCode(
      dto: ForgotPasswordVerifyRequest,
    ): Promise<ForgotPasswordVerifyResponse> {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.email)) {
        throw new BadRequestException('请输入正确的邮箱地址');
      }
      if (!/^\d{6}$/.test(dto.code)) {
        throw new BadRequestException('验证码格式不正确');
      }

      const now = new Date();
      const [latest] = await this.db
        .select()
        .from(passwordResetCodes)
        .where(
          and(
            eq(passwordResetCodes.email, dto.email),
            eq(passwordResetCodes.isUsed, false),
            gt(passwordResetCodes.expiresAt, now),
          ),
        )
        .orderBy(desc(passwordResetCodes.createdAt))
        .limit(1);

      if (!latest) {
        throw new BadRequestException('请先获取验证码');
      }
      if (latest.code !== dto.code) {
        throw new BadRequestException('验证码错误，请重试');
      }

      const token = randomBytes(32).toString('hex');
      const tokenExpiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_MS);

      await this.db
        .update(passwordResetCodes)
        .set({
          isUsed: true,
          resetToken: token,
          resetTokenExpiresAt: tokenExpiresAt,
          updatedAt: now,
        })
        .where(eq(passwordResetCodes.id, latest.id));

      this.logger.log(`重置密码验证码通过: ${dto.email}`);
      return { token };
    }

   async resetPassword(
      dto: ForgotPasswordResetRequest,
    ): Promise<ForgotPasswordResetResponse> {
      const now = new Date();
      const [entry] = await this.db
        .select()
        .from(passwordResetCodes)
        .where(
          and(
            eq(passwordResetCodes.resetToken, dto.token),
            eq(passwordResetCodes.isUsed, true),
            gt(passwordResetCodes.resetTokenExpiresAt, now),
          ),
        )
        .limit(1);

      if (!entry) {
        throw new BadRequestException('重置链接无效或已过期');
      }

      if (!dto.newPassword || dto.newPassword.length < 6 || dto.newPassword.length > 32) {
        throw new BadRequestException('密码长度为 6-32 个字符');
      }

      const passwordHash = hashPassword(dto.newPassword);
      const updated = await this.db
        .update(appUsers)
        .set({ passwordHash })
        .where(eq(appUsers.email, entry.email))
        .returning({ id: appUsers.id });

      if (updated.length === 0) {
        throw new NotFoundException('用户不存在');
      }

      await this.db
        .update(passwordResetCodes)
        .set({ resetToken: null, resetTokenExpiresAt: null, updatedAt: now })
        .where(eq(passwordResetCodes.id, entry.id));

      this.logger.log(`用户密码重置成功: ${entry.email}`);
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
       email: user.email ?? null,
       realName: user.realName ?? '',
       gender: user.gender ?? '',
       age: user.age ?? '',
       avatarUrl: user.avatarUrl ?? '',
     };
   }

   async changePassword(
    userId: string,
    dto: ChangePasswordRequest,
  ): Promise<ChangePasswordResponse> {
    const [user] = await this.db
      .select()
      .from(appUsers)
      .where(eq(appUsers.id, userId))
      .limit(1);

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    if (!dto.oldPassword || !verifyPassword(dto.oldPassword, user.passwordHash)) {
      throw new BadRequestException('原密码不正确');
    }

    if (!dto.newPassword || dto.newPassword.length < 6 || dto.newPassword.length > 32) {
      throw new BadRequestException('密码长度为 6-32 个字符');
    }

    if (dto.oldPassword === dto.newPassword) {
      throw new BadRequestException('新密码不能与原密码相同');
    }

    const passwordHash = hashPassword(dto.newPassword);
    await this.db
      .update(appUsers)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(appUsers.id, userId));

    this.logger.log(`用户修改密码成功: ${user.username}`);
    return { message: '密码修改成功' };
  }

   async updateProfile(
    userId: string,
    dto: UpdateUserProfileRequest,
  ): Promise<UserProfileResponse> {    const patch: Partial<typeof appUsers.$inferInsert> = {};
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
         email: appUsers.email,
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
       email: updated.email ?? null,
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

     // 先查当前用户的 username 和 realName，用于匹配历史匿名测评
     const [user] = await this.db
       .select({
         username: appUsers.username,
         realName: appUsers.realName,
       })
       .from(appUsers)
       .where(eq(appUsers.id, userId))
       .limit(1);

     if (!user) {
       throw new NotFoundException('用户不存在');
     }

     // 匿名记录的姓名匹配条件：匹配 username，realName 非空时也匹配 realName
     const nameMatchConditions = [eq(assessments.userName, user.username)];
     if (user.realName) {
       nameMatchConditions.push(eq(assessments.userName, user.realName));
     }

     // 已绑定的记录 + 匿名但姓名匹配的历史记录；
     // 医生开具的测评（关联门诊病历 / 经专属测评码提交）不进患者自助列表，
     // 结果只由医师在综合报告单出具。
     const whereClause = and(
       isNull(assessments.clinicRecordId),
       notExists(
         this.db
           .select({ id: assessmentCodes.id })
           .from(assessmentCodes)
           .where(eq(assessmentCodes.assessmentId, assessments.id)),
       ),
       or(
         eq(assessments.appUserId, userId),
         and(isNull(assessments.appUserId), or(...nameMatchConditions)),
       ),
     );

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
    };
  }
}
