/* eslint-disable */
/** auto generated, do not edit */
import { sql } from 'drizzle-orm';
import { boolean, foreignKey, index, integer, jsonb, pgTable, text, uniqueIndex, uuid, varchar, customType } from "drizzle-orm/pg-core"

export const customTimestamptz = customType<{
  data: Date;
  driverData: string;
  config: { precision?: number };
}>({
  dataType(config) {
    const precision = typeof config?.precision !== 'undefined'
      ? ` (${config.precision})`
      : '';
    return `timestamptz${precision}`;
  },
  toDriver(value: Date | string | number) {
    if (value == null) return value as any;
    if (typeof value === 'number') return new Date(value).toISOString();
    if (typeof value === 'string') return value;
    if (value instanceof Date) return value.toISOString();
    throw new Error('Invalid timestamp value');
  },
  fromDriver(value: string | Date): Date {
    if (value instanceof Date) return value;
    return new Date(value);
  },
});

export const userProfile = customType<{
  data: string;
  driverData: string;
}>({
  dataType() {
    return 'user_profile';
  },
  toDriver(value: string) {
    return sql`ROW(${value})::user_profile`;
  },
  fromDriver(value: string) {
    const [userId] = value.slice(1, -1).split(',');
    return userId.trim();
  },
});

export type FileAttachment = {
  bucket_id: string;
  file_path: string;
};

export const fileAttachment = customType<{
  data: FileAttachment;
  driverData: string;
}>({
  dataType() {
    return 'file_attachment';
  },
  toDriver(value: FileAttachment) {
    return sql`ROW(${value.bucket_id},${value.file_path})::file_attachment`;
  },
  fromDriver(value: string): FileAttachment {
    const [bucketId, filePath] = value.slice(1, -1).split(',');
    return { bucket_id: bucketId.trim(), file_path: filePath.trim() };
  },
});

export function escapeLiteral(str: string): string {
  return "'" + str.replace(/'/g, "''") + "'";
}

export const userProfileArray = customType<{
  data: string[];
  driverData: string;
}>({
  dataType() {
    return 'user_profile[]';
  },
  toDriver(value: string[]) {
    if (!value || value.length === 0) {
      return sql`'{}'::user_profile[]`;
    }
    const elements = value.map(id => `ROW(${escapeLiteral(id)})::user_profile`).join(',');
    return sql.raw(`ARRAY[${elements}]::user_profile[]`);
  },
  fromDriver(value: string): string[] {
    if (!value || value === '{}') return [];
    const inner = value.slice(1, -1);
    const matches = inner.match(/\([^)]*\)/g) || [];
    return matches.map(m => m.slice(1, -1).split(',')[0].trim());
  },
});

export const fileAttachmentArray = customType<{
  data: FileAttachment[];
  driverData: string;
}>({
  dataType() {
    return 'file_attachment[]';
  },
  toDriver(value: FileAttachment[]) {
    if (!value || value.length === 0) {
      return sql`'{}'::file_attachment[]`;
    }
    const elements = value.map(f =>
      `ROW(${escapeLiteral(f.bucket_id)},${escapeLiteral(f.file_path)})::file_attachment`
    ).join(',');
    return sql.raw(`ARRAY[${elements}]::file_attachment[]`);
  },
  fromDriver(value: string): FileAttachment[] {
    if (!value || value === '{}') return [];
    const inner = value.slice(1, -1);
    const matches = inner.match(/\([^)]*\)/g) || [];
    return matches.map(m => {
      const [bucketId, filePath] = m.slice(1, -1).split(',');
      return { bucket_id: bucketId.trim(), file_path: filePath.trim() };
    });
  },
});

export const clinicRecords = pgTable("clinic_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  recordNo: varchar("record_no", { length: 50 }).notNull(),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 10 }),
  age: varchar("age", { length: 20 }),
  phone: varchar("phone", { length: 20 }),
  department: varchar("department", { length: 50 }),
  visitDate: varchar("visit_date", { length: 30 }),
  chiefComplaint: text("chief_complaint"),
  presentIllness: text("present_illness"),
  pastHistory: text("past_history"),
  personalHistory: text("personal_history"),
  familyHistory: text("family_history"),
  /**
   * @type { consciousness: string[], orientation: string[], perception: string[], thinking: string[], emotion: string[], cognition: string[], behavior: string[], general: string, notes: string }
   */
  physicalExam: jsonb("physical_exam").default('{}'),
  auxiliaryExam: text("auxiliary_exam"),
  /**
   * @type { diseaseKey: string, displayName: string, severity?: string, subtype?: string, course?: string, icd10?: string, icd11?: string }[]
   */
  diagnoses: jsonb("diagnoses").default('[]'),
  nonDrugTreatment: text("non_drug_treatment"),
  healthEducation: text("health_education"),
  /**
   * @type { drugKey: string, drugName: string, form?: string, specLabel?: string, manufacturer?: string, dosage?: string, frequency?: string, timeOfDay?: string, route?: string, durationDays?: number, quantity?: number }[]
   */
  prescriptions: jsonb("prescriptions").default('[]'),
  doctorName: varchar("doctor_name", { length: 50 }),
  userId: userProfile("user_id").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  /**
   * @type { key: string, name: string, details?: string }[]
   */
  treatmentPlan: jsonb("treatment_plan").default('[]'),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
}, (table) => [
  // Complex index: CREATE INDEX idx_clinic_records_user_id ON clinic_records USING btree (((user_id).user_id)),
  index("idx_clinic_records_record_no").on(table.recordNo),
  index("idx_clinic_records_created_at").on(table.createdAt),
]);

export const passwordResetCodes = pgTable("password_reset_codes", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  expiresAt: customTimestamptz("expires_at", { precision: 3 }).notNull(),
  isUsed: boolean("is_used").notNull().default(false),
  resetToken: varchar("reset_token", { length: 100 }).unique(),
  resetTokenExpiresAt: customTimestamptz("reset_token_expires_at", { precision: 3 }),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
}, (table) => [
  index("idx_password_reset_codes_email").on(table.email),
  index("idx_password_reset_codes_email_active").on(table.email, table.isUsed, table.expiresAt),
  uniqueIndex("idx_password_reset_codes_reset_token").on(table.resetToken),
]);

export const assessmentTaskRecords = pgTable("assessment_task_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  taskId: uuid("task_id").notNull(),
  assessmentId: uuid("assessment_id").notNull(),
  participantKey: varchar("participant_key", { length: 100 }).notNull(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("assessment_task_records_task_id_assessment_id_key").on(table.taskId, table.assessmentId),
  index("idx_assessment_task_records_task_id").on(table.taskId),
  index("idx_assessment_task_records_assessment_id").on(table.assessmentId),
  foreignKey({
    columns: [table.taskId],
    foreignColumns: [assessmentTasks.id],
    name: "assessment_task_records_task_id_fkey",
  }).onDelete("cascade"),
  foreignKey({
    columns: [table.assessmentId],
    foreignColumns: [assessments.id],
    name: "assessment_task_records_assessment_id_fkey",
  }).onDelete("cascade"),
]);

export const assessmentTasks = pgTable("assessment_tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  /**
   * 包含量表
   */
  scaleKeys: jsonb("scale_keys").notNull().default('[]'),
  requireInfo: boolean("require_info").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
}, (table) => [
  index("idx_assessment_tasks_active").on(table.isActive),
]);

export const announcements = pgTable("announcements", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull(),
  isActive: boolean("is_active").notNull().default(false),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
}, (table) => [
  index("idx_announcements_created_at").on(table.createdAt),
]);

export const appSettings = pgTable("app_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  settingKey: varchar("setting_key", { length: 50 }).notNull().unique(),
  settingValue: text("setting_value").notNull(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("app_settings_setting_key_key").on(table.settingKey),
]);

export const userSessions = pgTable("user_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  sessionToken: varchar("session_token", { length: 100 }).notNull().unique(),
  expiresAt: customTimestamptz("expires_at", { precision: 3 }).notNull(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("user_sessions_session_token_key").on(table.sessionToken),
  foreignKey({
    columns: [table.userId],
    foreignColumns: [appUsers.id],
    name: "user_sessions_user_id_fkey",
  }).onDelete("cascade"),
]);

export const appUsers = pgTable("app_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 20 }).unique(),
  realName: varchar("real_name", { length: 50 }),
  gender: varchar("gender", { length: 10 }),
  age: varchar("age", { length: 10 }),
  avatarUrl: varchar("avatar_url", { length: 500 }),
  email: varchar("email", { length: 255 }).unique(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
}, (table) => [
  uniqueIndex("app_users_username_key").on(table.username),
  uniqueIndex("app_users_phone_key").on(table.phone),
  uniqueIndex("app_users_email_key").on(table.email),
]);

export const adminSessions = pgTable("admin_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionToken: varchar("session_token", { length: 100 }).notNull().unique(),
  adminUsername: varchar("admin_username", { length: 50 }).notNull(),
  expiresAt: customTimestamptz("expires_at", { precision: 3 }).notNull(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("admin_sessions_session_token_key").on(table.sessionToken),
]);

export const assessments = pgTable("assessments", {
  id: uuid("id").primaryKey().defaultRandom(),
  scaleKey: varchar("scale_key", { length: 50 }).notNull(),
  scaleName: varchar("scale_name", { length: 200 }).notNull(),
  userName: varchar("user_name", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 10 }).notNull(),
  age: varchar("age", { length: 10 }).notNull(),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  /**
   * 答题记录
   */
  answers: jsonb("answers").notNull().default('[]'),
  totalScore: integer("total_score"),
  /**
   * 因子得分
   */
  factorScores: jsonb("factor_scores").default('{}'),
  resultLevel: varchar("result_level", { length: 100 }),
  resultDiagnosis: text("result_diagnosis"),
  resultSuggestion: text("result_suggestion"),
  /**
   * 可靠性评估
   */
  reliability: jsonb("reliability").default('{}'),
  durationMs: integer("duration_ms").default(0),
  appUserId: uuid("app_user_id"),
  education: varchar("education", { length: 20 }).notNull(),
  maritalStatus: varchar("marital_status", { length: 20 }).notNull(),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 3 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
}, (table) => [
  index("idx_assessments_scale_key").on(table.scaleKey),
  index("idx_assessments_created_at").on(table.createdAt),
  foreignKey({
    columns: [table.appUserId],
    foreignColumns: [appUsers.id],
    name: "assessments_app_user_id_fkey",
  }).onDelete("cascade"),
]);

// table aliases
export const adminSessionsTable = adminSessions;
export const announcementsTable = announcements;
export const appSettingsTable = appSettings;
export const appUsersTable = appUsers;
export const assessmentTaskRecordsTable = assessmentTaskRecords;
export const assessmentTasksTable = assessmentTasks;
export const assessmentsTable = assessments;
export const clinicRecordsTable = clinicRecords;
export const passwordResetCodesTable = passwordResetCodes;
export const userSessionsTable = userSessions;
