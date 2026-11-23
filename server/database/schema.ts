/* eslint-disable */
/** auto generated, do not edit */
import { sql } from 'drizzle-orm';
import { boolean, date, foreignKey, index, integer, jsonb, numeric, pgTable, text, uniqueIndex, uuid, varchar, customType } from "drizzle-orm/pg-core"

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

export const sharedApiTokens = pgTable("shared_api_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  lastUsedAt: customTimestamptz("last_used_at", { precision: 6 }),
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
  uniqueIndex("shared_api_tokens_token_key").on(table.token),
]);

export const customDiagnoses = pgTable("custom_diagnoses", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  department: text("department"),
  deletedAt: customTimestamptz("_deleted_at", { precision: 3 }),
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
  index("idx_custom_diagnoses_name").on(table.name),
  index("idx_custom_diagnoses_deleted_at").on(table.deletedAt),
]);

export const assessmentCodes = pgTable("assessment_codes", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 32 }).notNull().unique(),
  type: varchar("type", { length: 16 }).notNull().default('single'),
  batchId: varchar("batch_id", { length: 64 }),
  patientKey: varchar("patient_key", { length: 64 }),
  patientName: varchar("patient_name", { length: 100 }),
  scaleKey: varchar("scale_key", { length: 64 }).notNull(),
  scaleName: varchar("scale_name", { length: 100 }).notNull(),
  status: varchar("status", { length: 16 }).notNull().default('active'),
  expiresAt: customTimestamptz("expires_at", { precision: 3 }).notNull(),
  usedAt: customTimestamptz("used_at", { precision: 3 }),
  assessmentId: uuid("assessment_id"),
  createdByName: varchar("created_by_name", { length: 100 }),
  remark: text("remark"),
  deletedAt: customTimestamptz("deleted_at", { precision: 6 }),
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
  uniqueIndex("assessment_codes_code_key").on(table.code),
  index("idx_assessment_codes_code").on(table.code),
  index("idx_assessment_codes_patient_key").on(table.patientKey),
  index("idx_assessment_codes_batch_id").on(table.batchId),
  index("idx_assessment_codes_status").on(table.status),
]);

export const emailTemplates = pgTable("email_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  docType: varchar("doc_type", { length: 50 }).notNull().unique(),
  docName: varchar("doc_name", { length: 100 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  bodyHtml: text("body_html").notNull(),
  isDefault: boolean("is_default").notNull().default(true),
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
  uniqueIndex("email_templates_doc_type_key").on(table.docType),
]);

export const emailRules = pgTable("email_rules", {
  id: uuid("id").primaryKey().defaultRandom(),
  docType: varchar("doc_type", { length: 50 }).notNull().unique(),
  docName: varchar("doc_name", { length: 100 }).notNull(),
  enabled: boolean("enabled").notNull().default(false),
  triggerMode: varchar("trigger_mode", { length: 20 }).notNull().default('manual'),
  recipientSource: varchar("recipient_source", { length: 30 }).notNull().default('patient_email'),
  attachPdf: boolean("attach_pdf").notNull().default(true),
  retryCount: integer("retry_count").notNull().default(3),
  retryInterval: integer("retry_interval").notNull().default(5),
  fallbackGuardian: boolean("fallback_guardian").notNull().default(true),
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
  uniqueIndex("email_rules_doc_type_key").on(table.docType),
]);

export const patientReassignLogs = pgTable("patient_reassign_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  recordId: uuid("record_id").notNull(),
  docId: varchar("doc_id", { length: 100 }),
  docName: varchar("doc_name", { length: 200 }),
  oldPatientKey: varchar("old_patient_key", { length: 64 }).notNull(),
  newPatientKey: varchar("new_patient_key", { length: 64 }).notNull(),
  operator: varchar("operator", { length: 100 }),
  remark: varchar("remark", { length: 500 }),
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
  index("idx_patient_reassign_record").on(table.recordId),
  index("idx_patient_reassign_old").on(table.oldPatientKey),
  index("idx_patient_reassign_new").on(table.newPatientKey),
]);

export const patientMaster = pgTable("patient_master", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientKey: varchar("patient_key", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 20 }),
  age: varchar("age", { length: 20 }),
  phone: varchar("phone", { length: 30 }),
  email: varchar("email", { length: 100 }),
  idCard: varchar("id_card", { length: 30 }),
  outpatientNos: text("outpatient_nos").array().notNull().default([]),
  inpatientNos: text("inpatient_nos").array().notNull().default([]),
  extra: jsonb("extra"),
  deletedAt: customTimestamptz("deleted_at", { precision: 6 }),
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
  uniqueIndex("patient_master_patient_key_key").on(table.patientKey),
  index("idx_patient_master_name").on(table.name),
  index("idx_patient_master_phone").on(table.phone),
  index("idx_patient_master_id_card").on(table.idCard),
  index("idx_patient_master_outpatient_nos").using("gin", table.outpatientNos),
  index("idx_patient_master_inpatient_nos").using("gin", table.inpatientNos),
]);

export const emailSendLogs = pgTable("email_send_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipientEmail: varchar("recipient_email", { length: 200 }).notNull(),
  patientId: uuid("patient_id"),
  patientName: varchar("patient_name", { length: 100 }),
  documentType: varchar("document_type", { length: 50 }).notNull(),
  recordId: uuid("record_id"),
  recordNo: varchar("record_no", { length: 50 }),
  subject: varchar("subject", { length: 500 }),
  status: varchar("status", { length: 20 }).notNull().default('pending'),
  errorMessage: text("error_message"),
  messageId: varchar("message_id", { length: 200 }),
  patientKey: varchar("patient_key", { length: 64 }),
  trigger: varchar("trigger", { length: 20 }).notNull().default('manual'),
  retryCount: integer("retry_count").notNull().default(0),
  ruleId: uuid("rule_id"),
  templateId: uuid("template_id"),
  attachments: jsonb("attachments"),
  deletedAt: customTimestamptz("deleted_at", { precision: 6 }),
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
  index("idx_email_logs_patient_id").on(table.patientId),
  index("idx_email_logs_status").on(table.status),
  index("idx_email_logs_doc_type").on(table.documentType),
  index("idx_email_logs_patient_key").on(table.patientKey),
  index("idx_email_logs_trigger").on(table.trigger),
]);

export const docRecords = pgTable("doc_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  docId: varchar("doc_id", { length: 100 }).notNull(),
  docName: varchar("doc_name", { length: 255 }).notNull(),
  patientId: varchar("patient_id", { length: 100 }),
  patientName: varchar("patient_name", { length: 100 }),
  formData: jsonb("form_data").notNull().default('{}'),
  doctorName: varchar("doctor_name", { length: 100 }),
  doctorSigned: boolean("doctor_signed").notNull().default(false),
  status: varchar("status", { length: 50 }).notNull().default('draft'),
  qcStatus: varchar("qc_status", { length: 20 }).notNull().default('pending'),
  qcComment: text("qc_comment"),
  qcReviewer: varchar("qc_reviewer", { length: 100 }),
  qcReviewedAt: customTimestamptz("qc_reviewed_at", { precision: 3 }),
  patientKey: varchar("patient_key", { length: 64 }),
  mrNo: varchar("mr_no", { length: 64 }).unique(),
  richHtml: text("rich_html"),
  deletedAt: customTimestamptz("deleted_at", { precision: 3 }),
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
  index("idx_doc_records_patient_name").on(table.patientName),
  index("idx_doc_records_status").on(table.status),
  // Complex index: CREATE INDEX idx_doc_records_created_by ON doc_records USING btree (((_created_by).user_id)),
  index("idx_doc_records_doc_id").on(table.docId),
  index("idx_doc_records_qc_status").on(table.qcStatus),
  index("idx_doc_records_patient_key").on(table.patientKey),
  uniqueIndex("idx_doc_records_mr_no").on(table.mrNo),
  index("idx_doc_records_deleted_at").on(table.deletedAt),
]);

export const hisConsultations = pgTable("his_consultations", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestNo: varchar("request_no", { length: 30 }).notNull().unique(),
  consultationType: varchar("consultation_type", { length: 20 }).notNull().default('general'),
  inpatientId: uuid("inpatient_id"),
  clinicRecordId: uuid("clinic_record_id"),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  patientGender: varchar("patient_gender", { length: 10 }),
  patientAge: varchar("patient_age", { length: 20 }),
  fromDepartment: varchar("from_department", { length: 100 }),
  toDepartment: varchar("to_department", { length: 100 }),
  diagnosis: text("diagnosis"),
  consultationReason: text("consultation_reason"),
  requestingDoctor: varchar("requesting_doctor", { length: 50 }),
  requestingDoctorId: uuid("requesting_doctor_id"),
  status: varchar("status", { length: 30 }).notNull().default('draft'),
  consultantDoctor: varchar("consultant_doctor", { length: 50 }),
  consultantDoctorId: uuid("consultant_doctor_id"),
  replyContent: text("reply_content"),
  repliedAt: customTimestamptz("replied_at", { precision: 3 }),
  consultationDate: varchar("consultation_date", { length: 20 }),
  consultationTime: varchar("consultation_time", { length: 20 }),
  consultationPlace: varchar("consultation_place", { length: 100 }),
  remark: text("remark"),
  conditionSummary: text("condition_summary"),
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
  uniqueIndex("his_consultations_request_no_key").on(table.requestNo),
  index("idx_his_consultations_status").on(table.status),
  index("idx_his_consultations_to_dept").on(table.toDepartment),
  index("idx_his_consultations_patient").on(table.patientName),
  index("idx_his_consultations_created").on(table.createdAt),
]);

export const hisBloodRequests = pgTable("his_blood_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestNo: varchar("request_no", { length: 30 }).notNull().unique(),
  inpatientId: uuid("inpatient_id"),
  clinicRecordId: uuid("clinic_record_id"),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  patientGender: varchar("patient_gender", { length: 10 }),
  patientAge: varchar("patient_age", { length: 20 }),
  department: varchar("department", { length: 100 }),
  ward: varchar("ward", { length: 50 }),
  bedNo: varchar("bed_no", { length: 20 }),
  bloodType: varchar("blood_type", { length: 10 }),
  rhType: varchar("rh_type", { length: 10 }),
  bloodComponent: varchar("blood_component", { length: 50 }).notNull(),
  quantity: integer("quantity").notNull(),
  unit: varchar("unit", { length: 10 }).default('U'),
  indication: text("indication"),
  hemoglobin: varchar("hemoglobin", { length: 20 }),
  requestingDoctor: varchar("requesting_doctor", { length: 50 }),
  requestingDoctorId: uuid("requesting_doctor_id"),
  status: varchar("status", { length: 30 }).notNull().default('draft'),
  auditDoctor: varchar("audit_doctor", { length: 50 }),
  auditOpinion: text("audit_opinion"),
  auditedAt: customTimestamptz("audited_at", { precision: 3 }),
  issuedAt: customTimestamptz("issued_at", { precision: 3 }),
  issuedBy: varchar("issued_by", { length: 50 }),
  bloodBagNo: varchar("blood_bag_no", { length: 100 }),
  transfusedAt: customTimestamptz("transfused_at", { precision: 3 }),
  transfusedBy: varchar("transfused_by", { length: 50 }),
  transfusionReaction: text("transfusion_reaction"),
  remark: text("remark"),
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
  uniqueIndex("his_blood_requests_request_no_key").on(table.requestNo),
  index("idx_his_blood_requests_status").on(table.status),
  index("idx_his_blood_requests_patient").on(table.patientName),
  index("idx_his_blood_requests_created").on(table.createdAt),
]);

export const hisSurgeryRequests = pgTable("his_surgery_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestNo: varchar("request_no", { length: 30 }).notNull().unique(),
  inpatientId: uuid("inpatient_id"),
  clinicRecordId: uuid("clinic_record_id"),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  patientGender: varchar("patient_gender", { length: 10 }),
  patientAge: varchar("patient_age", { length: 20 }),
  department: varchar("department", { length: 100 }),
  ward: varchar("ward", { length: 50 }),
  bedNo: varchar("bed_no", { length: 20 }),
  surgeryName: varchar("surgery_name", { length: 200 }).notNull(),
  surgeryLevel: varchar("surgery_level", { length: 20 }).default('level_1'),
  surgeryType: varchar("surgery_type", { length: 20 }).default('elective'),
  anesthesiaType: varchar("anesthesia_type", { length: 50 }),
  diagnosis: text("diagnosis"),
  indication: text("indication"),
  surgeonName: varchar("surgeon_name", { length: 50 }),
  surgeonId: uuid("surgeon_id"),
  assistantName: varchar("assistant_name", { length: 50 }),
  anesthesiologistName: varchar("anesthesiologist_name", { length: 50 }),
  scheduledDate: varchar("scheduled_date", { length: 20 }),
  scheduledTime: varchar("scheduled_time", { length: 20 }),
  operatingRoom: varchar("operating_room", { length: 50 }),
  status: varchar("status", { length: 30 }).notNull().default('draft'),
  deptApprover: varchar("dept_approver", { length: 50 }),
  deptApprovedAt: customTimestamptz("dept_approved_at", { precision: 3 }),
  deptApprovalOpinion: text("dept_approval_opinion"),
  anesthesiaApprover: varchar("anesthesia_approver", { length: 50 }),
  anesthesiaApprovedAt: customTimestamptz("anesthesia_approved_at", { precision: 3 }),
  anesthesiaOpinion: text("anesthesia_opinion"),
  actualStartTime: customTimestamptz("actual_start_time", { precision: 3 }),
  actualEndTime: customTimestamptz("actual_end_time", { precision: 3 }),
  surgerySummary: text("surgery_summary"),
  remark: text("remark"),
  surgerySite: varchar("surgery_site", { length: 200 }),
  surgeryPosition: varchar("surgery_position", { length: 100 }),
  incisionType: varchar("incision_type", { length: 50 }),
  needIcu: varchar("need_icu", { length: 10 }).default('否'),
  bloodPreparation: varchar("blood_preparation", { length: 10 }).default('否'),
  bloodAmount: varchar("blood_amount", { length: 100 }),
  skinTest: varchar("skin_test", { length: 10 }).default('否'),
  isDaySurgery: varchar("is_day_surgery", { length: 10 }).default('否'),
  patientCondition: text("patient_condition"),
  surgeryPurpose: text("surgery_purpose"),
  surgeryDepartment: varchar("surgery_department", { length: 100 }),
  /**
   * @type { name: string, code: string, level?: string, type?: string }[]
   */
  surgeryItemsJson: jsonb("surgery_items_json"),
  surgeryCode: varchar("surgery_code", { length: 50 }),
  scrubNurse: varchar("scrub_nurse", { length: 50 }),
  circulatingNurse: varchar("circulating_nurse", { length: 50 }),
  implants: text("implants"),
  preoperativeMeds: text("preoperative_meds"),
  preoperativePrep: text("preoperative_prep"),
  anesthesiaRequirements: text("anesthesia_requirements"),
  intraoperativeRequirements: text("intraoperative_requirements"),
  postoperativeNotes: text("postoperative_notes"),
  specialNotes: text("special_notes"),
  estimatedDuration: varchar("estimated_duration", { length: 50 }),
  applicantSignerName: varchar("applicant_signer_name", { length: 50 }),
  applicantSignImageKey: varchar("applicant_sign_image_key", { length: 100 }),
  applicantSignedAt: customTimestamptz("applicant_signed_at", { precision: 3 }),
  deptApproverSignerName: varchar("dept_approver_signer_name", { length: 50 }),
  deptApproverSignImageKey: varchar("dept_approver_sign_image_key", { length: 100 }),
  deptApproverSignedAt: customTimestamptz("dept_approver_signed_at", { precision: 3 }),
  anesthesiaApproverSignerName: varchar("anesthesia_approver_signer_name", { length: 50 }),
  anesthesiaApproverSignImageKey: varchar("anesthesia_approver_sign_image_key", { length: 100 }),
  anesthesiaApproverSignedAt: customTimestamptz("anesthesia_approver_signed_at", { precision: 3 }),
  secondAssistantName: varchar("second_assistant_name", { length: 50 }),
  bloodLoss: varchar("blood_loss", { length: 100 }),
  deletedAt: customTimestamptz("deleted_at", { precision: 3 }),
  pastHistory: text("past_history"),
  pastSurgeryHistory: text("past_surgery_history"),
  comorbidities: text("comorbidities"),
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
  uniqueIndex("his_surgery_requests_request_no_key").on(table.requestNo),
  index("idx_his_surgery_requests_status").on(table.status),
  index("idx_his_surgery_requests_patient").on(table.patientName),
  index("idx_his_surgery_requests_scheduled_date").on(table.scheduledDate),
  index("idx_his_surgery_requests_deleted_at").on(table.deletedAt),
]);

export const hisPrescriptionItems = pgTable("his_prescription_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  prescriptionId: uuid("prescription_id").notNull(),
  drugKey: varchar("drug_key", { length: 50 }),
  drugName: varchar("drug_name", { length: 200 }).notNull(),
  specLabel: varchar("spec_label", { length: 100 }),
  dosage: varchar("dosage", { length: 100 }),
  frequency: varchar("frequency", { length: 50 }),
  route: varchar("route", { length: 50 }),
  quantity: integer("quantity").notNull().default(1),
  unit: varchar("unit", { length: 20 }),
  unitPrice: numeric("unit_price").default('0'),
  subtotal: numeric("subtotal").default('0'),
  durationDays: integer("duration_days"),
  remark: text("remark"),
  sortOrder: integer("sort_order").default(0),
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
  index("idx_his_prescription_items_prescription").on(table.prescriptionId),
  foreignKey({
    columns: [table.prescriptionId],
    foreignColumns: [hisPrescriptions.id],
    name: "his_prescription_items_prescription_id_fkey",
  }).onDelete("cascade"),
]);

export const hisPrescriptions = pgTable("his_prescriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  prescriptionNo: varchar("prescription_no", { length: 30 }).notNull().unique(),
  prescriptionType: varchar("prescription_type", { length: 20 }).notNull().default('outpatient'),
  clinicRecordId: uuid("clinic_record_id"),
  inpatientId: uuid("inpatient_id"),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  patientGender: varchar("patient_gender", { length: 10 }),
  patientAge: varchar("patient_age", { length: 20 }),
  department: varchar("department", { length: 100 }),
  diagnosis: text("diagnosis"),
  prescribingDoctor: varchar("prescribing_doctor", { length: 50 }),
  prescribingDoctorId: uuid("prescribing_doctor_id"),
  totalAmount: numeric("total_amount").notNull().default('0'),
  status: varchar("status", { length: 30 }).notNull().default('draft'),
  billingStatus: varchar("billing_status", { length: 20 }).default('unbilled'),
  paidAt: customTimestamptz("paid_at", { precision: 3 }),
  cashierName: varchar("cashier_name", { length: 50 }),
  paymentMethod: varchar("payment_method", { length: 20 }).default('self_pay'),
  dispensedAt: customTimestamptz("dispensed_at", { precision: 3 }),
  pharmacistName: varchar("pharmacist_name", { length: 50 }),
  remark: text("remark"),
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
  uniqueIndex("his_prescriptions_prescription_no_key").on(table.prescriptionNo),
  index("idx_his_prescriptions_status").on(table.status),
  index("idx_his_prescriptions_billing_status").on(table.billingStatus),
  index("idx_his_prescriptions_patient").on(table.patientName),
  index("idx_his_prescriptions_clinic_record").on(table.clinicRecordId),
  index("idx_his_prescriptions_inpatient").on(table.inpatientId),
  index("idx_his_prescriptions_created").on(table.createdAt),
]);

export const hospitalCertificates = pgTable("hospital_certificates", {
  id: uuid("id").primaryKey().defaultRandom(),
  clinicRecordId: uuid("clinic_record_id"),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  patientGender: varchar("patient_gender", { length: 10 }),
  patientAge: varchar("patient_age", { length: 20 }),
  contactPhone: varchar("contact_phone", { length: 20 }),
  contactPerson: varchar("contact_person", { length: 50 }),
  contactPersonPhone: varchar("contact_person_phone", { length: 20 }),
  preliminaryDiagnosis: text("preliminary_diagnosis"),
  appointmentDepartment: varchar("appointment_department", { length: 100 }),
  appointmentWard: varchar("appointment_ward", { length: 100 }),
  outpatientDate: date("outpatient_date"),
  condition: varchar("condition", { length: 20 }).default('normal'),
  isDaycare: boolean("is_daycare").default(false),
  depositAmount: numeric("deposit_amount").default('0'),
  applyDepartment: varchar("apply_department", { length: 100 }),
  prescribingDoctorId: uuid("prescribing_doctor_id"),
  prescribingDoctorName: varchar("prescribing_doctor_name", { length: 50 }),
  doctorSignature: varchar("doctor_signature", { length: 500 }),
  registrationNo: varchar("registration_no", { length: 30 }).notNull().unique(),
  appointmentBed: varchar("appointment_bed", { length: 50 }),
  deletedAt: customTimestamptz("deleted_at", { precision: 6 }),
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
  uniqueIndex("hospital_certificates_registration_no_key").on(table.registrationNo),
  index("idx_hospital_certificates_patient_name").on(table.patientName),
  index("idx_hospital_certificates_registration_no").on(table.registrationNo),
  index("idx_hospital_certificates_clinic_record_id").on(table.clinicRecordId),
  index("idx_hospital_certificates_created_at").on(table.createdAt),
  index("idx_hospital_certificates_appointment_dept").on(table.appointmentDepartment),
  foreignKey({
    columns: [table.clinicRecordId],
    foreignColumns: [clinicRecords.id],
    name: "hospital_certificates_clinic_record_id_fkey",
  }).onDelete("set null"),
]);

export const hisNurseSchedules = pgTable("his_nurse_schedules", {
  id: uuid("id").primaryKey().defaultRandom(),
  nurseId: uuid("nurse_id").notNull(),
  departmentId: uuid("department_id"),
  scheduleDate: date("schedule_date").notNull(),
  shiftType: varchar("shift_type", { length: 20 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 6 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 6 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_nurse_person").on(table.nurseId),
  index("idx_nurse_date").on(table.scheduleDate),
  foreignKey({
    columns: [table.departmentId],
    foreignColumns: [hisDepartments.id],
    name: "his_nurse_schedules_department_id_fkey",
  }),
  foreignKey({
    columns: [table.nurseId],
    foreignColumns: [appUsers.id],
    name: "his_nurse_schedules_nurse_id_fkey",
  }).onDelete("cascade"),
]);

export const hisInpatientSchedules = pgTable("his_inpatient_schedules", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull(),
  departmentId: uuid("department_id"),
  scheduleDate: date("schedule_date").notNull(),
  shiftType: varchar("shift_type", { length: 20 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 6 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 6 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_inp_doc").on(table.doctorId),
  index("idx_inp_date").on(table.scheduleDate),
  foreignKey({
    columns: [table.departmentId],
    foreignColumns: [hisDepartments.id],
    name: "his_inpatient_schedules_department_id_fkey",
  }),
  foreignKey({
    columns: [table.doctorId],
    foreignColumns: [appUsers.id],
    name: "his_inpatient_schedules_doctor_id_fkey",
  }).onDelete("cascade"),
]);

export const hisOutpatientSchedules = pgTable("his_outpatient_schedules", {
  id: uuid("id").primaryKey().defaultRandom(),
  doctorId: uuid("doctor_id").notNull(),
  departmentId: uuid("department_id"),
  dayOfWeek: integer("day_of_week").notNull(),
  period: varchar("period", { length: 20 }).notNull(),
  roomNo: varchar("room_no", { length: 50 }),
  quota: integer("quota"),
  isActive: boolean("is_active").notNull().default(true),
  // System field: Creation time (auto-filled, do not modify)
  createdAt: customTimestamptz("_created_at", { precision: 6 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Creator (auto-filled, do not modify)
  createdBy: userProfile("_created_by"),
  // System field: Update time (auto-filled, do not modify)
  updatedAt: customTimestamptz("_updated_at", { precision: 6 }).notNull().default(sql`CURRENT_TIMESTAMP`),
  // System field: Updater (auto-filled, do not modify)
  updatedBy: userProfile("_updated_by"),
}, (table) => [
  index("idx_outp_doc").on(table.doctorId),
  index("idx_outp_dept").on(table.departmentId),
  foreignKey({
    columns: [table.departmentId],
    foreignColumns: [hisDepartments.id],
    name: "his_outpatient_schedules_department_id_fkey",
  }),
  foreignKey({
    columns: [table.doctorId],
    foreignColumns: [appUsers.id],
    name: "his_outpatient_schedules_doctor_id_fkey",
  }).onDelete("cascade"),
]);

export const hisAdmissionRequests = pgTable("his_admission_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestNo: varchar("request_no", { length: 30 }).notNull().unique(),
  patientId: varchar("patient_id", { length: 50 }).notNull(),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 10 }),
  age: varchar("age", { length: 20 }),
  phone: varchar("phone", { length: 20 }),
  fromDepartmentId: varchar("from_department_id", { length: 50 }),
  fromDepartment: varchar("from_department", { length: 100 }),
  toDepartmentId: varchar("to_department_id", { length: 50 }).notNull(),
  toDepartment: varchar("to_department", { length: 100 }),
  admittingDoctor: varchar("admitting_doctor", { length: 50 }),
  admittingDoctorId: varchar("admitting_doctor_id", { length: 50 }),
  admissionReason: text("admission_reason"),
  preliminaryDiagnosis: varchar("preliminary_diagnosis", { length: 500 }),
  status: varchar("status", { length: 20 }).default('pending'),
  clinicRecordId: varchar("clinic_record_id", { length: 50 }),
  priority: varchar("priority", { length: 20 }).default('normal'),
  deletedAt: customTimestamptz("deleted_at", { precision: 6 }),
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
  uniqueIndex("his_admission_requests_request_no_key").on(table.requestNo),
  index("idx_his_admission_status").on(table.status),
  index("idx_his_admission_patient").on(table.patientId),
  index("idx_his_admission_dept").on(table.toDepartmentId),
]);

export const hisPatients = pgTable("his_patients", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientNo: varchar("patient_no", { length: 30 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 10 }),
  age: varchar("age", { length: 20 }),
  phone: varchar("phone", { length: 20 }),
  idCard: varchar("id_card", { length: 30 }),
  address: text("address"),
  maritalStatus: varchar("marital_status", { length: 20 }),
  occupation: varchar("occupation", { length: 50 }),
  emergencyContact: varchar("emergency_contact", { length: 50 }),
  emergencyPhone: varchar("emergency_phone", { length: 20 }),
  allergen: text("allergen"),
  pastHistory: text("past_history"),
  patientType: varchar("patient_type", { length: 20 }).default('outpatient'),
  status: varchar("status", { length: 20 }).default('active'),
  department: varchar("department", { length: 100 }),
  diagnosis: text("diagnosis"),
  birthDate: date("birth_date"),
  email: varchar("email", { length: 100 }),
  deletedAt: customTimestamptz("deleted_at", { precision: 6 }),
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
  uniqueIndex("his_patients_patient_no_key").on(table.patientNo),
  index("idx_his_patients_name").on(table.name),
  index("idx_his_patients_phone").on(table.phone),
  index("idx_his_patients_no").on(table.patientNo),
]);

export const hisCampuses = pgTable("his_campuses", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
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
  uniqueIndex("his_campuses_code_key").on(table.code),
]);

export const hisInpatientRecordsHome = pgTable("his_inpatient_records_home", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull().unique(),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 10 }),
  age: varchar("age", { length: 20 }),
  idCard: varchar("id_card", { length: 30 }),
  address: text("address"),
  phone: varchar("phone", { length: 20 }),
  admissionDate: customTimestamptz("admission_date", { precision: 3 }),
  dischargeDate: customTimestamptz("discharge_date", { precision: 3 }),
  hospitalDays: integer("hospital_days"),
  admittingDept: varchar("admitting_dept", { length: 100 }),
  dischargingDept: varchar("discharging_dept", { length: 100 }),
  bedNo: varchar("bed_no", { length: 20 }),
  admissionDiagnosis: text("admission_diagnosis"),
  dischargeDiagnosis: text("discharge_diagnosis"),
  pathologicalDiagnosis: text("pathological_diagnosis"),
  /**
   * @type { name: string, date: string, operator?: string, anesthesia?: string }[]
   */
  operations: jsonb("operations").default('[]'),
  complications: text("complications"),
  hospitalCost: numeric("hospital_cost").default('0'),
  attendingDoctor: varchar("attending_doctor", { length: 50 }),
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
  uniqueIndex("his_inpatient_records_home_inpatient_id_key").on(table.inpatientId),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_inpatient_records_home_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisDischargeSummaries = pgTable("his_discharge_summaries", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull().unique(),
  admissionDiagnosis: text("admission_diagnosis"),
  dischargeDiagnosis: text("discharge_diagnosis"),
  admissionCondition: text("admission_condition"),
  treatmentProcess: text("treatment_process"),
  dischargeCondition: text("discharge_condition"),
  dischargeOrder: text("discharge_order"),
  dischargeMedications: text("discharge_medications"),
  hospitalDays: integer("hospital_days"),
  attendingDoctor: varchar("attending_doctor", { length: 50 }),
  dischargeDate: customTimestamptz("discharge_date", { precision: 3 }),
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
  uniqueIndex("his_discharge_summaries_inpatient_id_key").on(table.inpatientId),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_discharge_summaries_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisTransfers = pgTable("his_transfers", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull(),
  transferType: varchar("transfer_type", { length: 20 }).notNull(),
  fromDeptId: uuid("from_dept_id"),
  toDeptId: uuid("to_dept_id"),
  fromBedId: uuid("from_bed_id"),
  toBedId: uuid("to_bed_id"),
  reason: text("reason"),
  transferTime: customTimestamptz("transfer_time", { precision: 3 }).notNull(),
  doctorName: varchar("doctor_name", { length: 50 }),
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
  index("idx_his_transfers_inpatient").on(table.inpatientId),
  foreignKey({
    columns: [table.toBedId],
    foreignColumns: [hisBeds.id],
    name: "his_transfers_to_bed_id_fkey",
  }),
  foreignKey({
    columns: [table.fromBedId],
    foreignColumns: [hisBeds.id],
    name: "his_transfers_from_bed_id_fkey",
  }),
  foreignKey({
    columns: [table.toDeptId],
    foreignColumns: [hisDepartments.id],
    name: "his_transfers_to_dept_id_fkey",
  }),
  foreignKey({
    columns: [table.fromDeptId],
    foreignColumns: [hisDepartments.id],
    name: "his_transfers_from_dept_id_fkey",
  }),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_transfers_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisDeposits = pgTable("his_deposits", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull(),
  amount: numeric("amount").notNull(),
  paymentMethod: varchar("payment_method", { length: 20 }).default('self_pay'),
  transactionType: varchar("transaction_type", { length: 10 }).notNull(),
  cashierName: varchar("cashier_name", { length: 50 }),
  remark: text("remark"),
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
  index("idx_his_deposits_inpatient").on(table.inpatientId),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_deposits_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisFeeRecords = pgTable("his_fee_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  feeType: varchar("fee_type", { length: 30 }).notNull(),
  sourceType: varchar("source_type", { length: 20 }).notNull(),
  clinicRecordId: uuid("clinic_record_id"),
  inpatientId: uuid("inpatient_id"),
  itemName: varchar("item_name", { length: 200 }).notNull(),
  amount: numeric("amount").notNull(),
  quantity: integer("quantity").default(1),
  unit: varchar("unit", { length: 20 }),
  paymentMethod: varchar("payment_method", { length: 20 }).default('self_pay'),
  status: varchar("status", { length: 20 }).notNull().default('paid'),
  cashierName: varchar("cashier_name", { length: 50 }),
  paidAt: customTimestamptz("paid_at", { precision: 3 }),
  remark: text("remark"),
  prescriptionId: uuid("prescription_id"),
  examRequestId: uuid("exam_request_id"),
  surgeryRequestId: uuid("surgery_request_id"),
  sourceId: uuid("source_id"),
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
  index("idx_his_fee_inpatient").on(table.inpatientId),
  index("idx_his_fee_type").on(table.feeType),
  index("idx_his_fee_records_status").on(table.status),
  index("idx_his_fee_records_created").on(table.createdAt),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_fee_records_inpatient_id_fkey",
  }),
  foreignKey({
    columns: [table.clinicRecordId],
    foreignColumns: [clinicRecords.id],
    name: "his_fee_records_clinic_record_id_fkey",
  }),
]);

export const hisExaminationRequests = pgTable("his_examination_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestType: varchar("request_type", { length: 20 }).notNull(),
  inpatientId: uuid("inpatient_id"),
  clinicRecordId: uuid("clinic_record_id"),
  examItem: varchar("exam_item", { length: 200 }).notNull(),
  examCategory: varchar("exam_category", { length: 100 }),
  clinicalIndication: text("clinical_indication"),
  orderingDoctor: varchar("ordering_doctor", { length: 50 }),
  status: varchar("status", { length: 20 }).notNull().default('pending'),
  result: text("result"),
  /**
   * @type { items: { name: string, value: string, unit?: string, reference?: string, abnormal?: boolean }[] }
   */
  resultData: jsonb("result_data").default('{}'),
  resultDoctor: varchar("result_doctor", { length: 50 }),
  resultTime: customTimestamptz("result_time", { precision: 3 }),
  departmentTo: varchar("department_to", { length: 50 }),
  billingStatus: varchar("billing_status", { length: 20 }).default('unbilled'),
  paidAt: customTimestamptz("paid_at", { precision: 3 }),
  cashierName: varchar("cashier_name", { length: 50 }),
  paymentMethod: varchar("payment_method", { length: 20 }).default('self_pay'),
  amount: numeric("amount").default('0'),
  patientName: varchar("patient_name", { length: 100 }),
  department: varchar("department", { length: 100 }),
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
  index("idx_his_exam_req_status").on(table.status),
  index("idx_his_exam_req_type").on(table.requestType),
  index("idx_his_exam_billing_status").on(table.billingStatus),
  foreignKey({
    columns: [table.clinicRecordId],
    foreignColumns: [clinicRecords.id],
    name: "his_examination_requests_clinic_record_id_fkey",
  }),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_examination_requests_inpatient_id_fkey",
  }),
]);

export const hisPharmacyDispenses = pgTable("his_pharmacy_dispenses", {
  id: uuid("id").primaryKey().defaultRandom(),
  dispenseType: varchar("dispense_type", { length: 20 }).notNull(),
  clinicRecordId: uuid("clinic_record_id"),
  inpatientId: uuid("inpatient_id"),
  orderId: uuid("order_id"),
  drugName: varchar("drug_name", { length: 200 }).notNull(),
  specLabel: varchar("spec_label", { length: 100 }),
  quantity: integer("quantity").notNull(),
  unit: varchar("unit", { length: 20 }),
  pharmacistName: varchar("pharmacist_name", { length: 50 }),
  status: varchar("status", { length: 20 }).notNull().default('pending'),
  dispensedAt: customTimestamptz("dispensed_at", { precision: 3 }),
  prescriptionId: uuid("prescription_id"),
  amount: numeric("amount").default('0'),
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
  index("idx_his_pharmacy_dispenses_status").on(table.status),
  foreignKey({
    columns: [table.orderId],
    foreignColumns: [hisOrders.id],
    name: "his_pharmacy_dispenses_order_id_fkey",
  }),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_pharmacy_dispenses_inpatient_id_fkey",
  }),
  foreignKey({
    columns: [table.clinicRecordId],
    foreignColumns: [clinicRecords.id],
    name: "his_pharmacy_dispenses_clinic_record_id_fkey",
  }),
]);

export const hisDrugInventory = pgTable("his_drug_inventory", {
  id: uuid("id").primaryKey().defaultRandom(),
  drugKey: varchar("drug_key", { length: 50 }).notNull(),
  drugName: varchar("drug_name", { length: 200 }).notNull(),
  specLabel: varchar("spec_label", { length: 100 }),
  manufacturer: varchar("manufacturer", { length: 200 }),
  batchNo: varchar("batch_no", { length: 50 }),
  expiryDate: varchar("expiry_date", { length: 20 }),
  quantity: integer("quantity").notNull().default(0),
  unit: varchar("unit", { length: 20 }).default('盒'),
  unitPrice: numeric("unit_price").default('0'),
  lowStockThreshold: integer("low_stock_threshold").default(10),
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
  uniqueIndex("idx_his_drug_inventory_key_batch").on(table.drugKey, table.batchNo),
]);

export const hisNursingRecords = pgTable("his_nursing_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull(),
  recordType: varchar("record_type", { length: 30 }).default('general'),
  content: text("content").notNull(),
  intakeAmount: integer("intake_amount"),
  outputAmount: integer("output_amount"),
  nurseName: varchar("nurse_name", { length: 50 }),
  recordTime: customTimestamptz("record_time", { precision: 3 }).notNull(),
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
  index("idx_his_nursing_records_inpatient").on(table.inpatientId),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_nursing_records_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisVitalSigns = pgTable("his_vital_signs", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull(),
  recordDate: varchar("record_date", { length: 20 }).notNull(),
  recordTime: varchar("record_time", { length: 10 }).notNull(),
  temperature: numeric("temperature"),
  pulse: integer("pulse"),
  respiration: integer("respiration"),
  bloodPressureSystolic: integer("blood_pressure_systolic"),
  bloodPressureDiastolic: integer("blood_pressure_diastolic"),
  height: numeric("height"),
  weight: numeric("weight"),
  painScore: integer("pain_score"),
  nurseName: varchar("nurse_name", { length: 50 }),
  remark: text("remark"),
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
  index("idx_his_vital_signs_inpatient").on(table.inpatientId),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_vital_signs_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisProgressNotes = pgTable("his_progress_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull(),
  noteType: varchar("note_type", { length: 30 }).notNull(),
  title: varchar("title", { length: 200 }),
  content: text("content").notNull(),
  doctorName: varchar("doctor_name", { length: 50 }),
  noteTime: customTimestamptz("note_time", { precision: 3 }).notNull(),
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
  index("idx_his_progress_notes_inpatient").on(table.inpatientId),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_progress_notes_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisOrders = pgTable("his_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientId: uuid("inpatient_id").notNull(),
  orderType: varchar("order_type", { length: 20 }).notNull(),
  orderCategory: varchar("order_category", { length: 30 }).notNull(),
  content: text("content").notNull(),
  dosage: varchar("dosage", { length: 100 }),
  frequency: varchar("frequency", { length: 50 }),
  route: varchar("route", { length: 50 }),
  startTime: customTimestamptz("start_time", { precision: 3 }),
  stopTime: customTimestamptz("stop_time", { precision: 3 }),
  status: varchar("status", { length: 20 }).notNull().default('pending'),
  doctorName: varchar("doctor_name", { length: 50 }),
  nurseName: varchar("nurse_name", { length: 50 }),
  nurseSignatureUrl: varchar("nurse_signature_url", { length: 500 }),
  executedAt: customTimestamptz("executed_at", { precision: 3 }),
  remark: text("remark"),
  billingStatus: varchar("billing_status", { length: 20 }).default('unbilled'),
  pharmacyStatus: varchar("pharmacy_status", { length: 20 }).default('not_applicable'),
  price: numeric("price").default('0'),
  patientName: varchar("patient_name", { length: 100 }),
  department: varchar("department", { length: 100 }),
  bedNo: varchar("bed_no", { length: 20 }),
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
  index("idx_his_orders_inpatient").on(table.inpatientId),
  index("idx_his_orders_status").on(table.status),
  index("idx_his_orders_billing_status").on(table.billingStatus),
  index("idx_his_orders_pharmacy_status").on(table.pharmacyStatus),
  foreignKey({
    columns: [table.inpatientId],
    foreignColumns: [hisInpatients.id],
    name: "his_orders_inpatient_id_fkey",
  }).onDelete("cascade"),
]);

export const hisInpatients = pgTable("his_inpatients", {
  id: uuid("id").primaryKey().defaultRandom(),
  inpatientNo: varchar("inpatient_no", { length: 30 }).notNull().unique(),
  clinicRecordId: uuid("clinic_record_id"),
  patientName: varchar("patient_name", { length: 100 }).notNull(),
  gender: varchar("gender", { length: 10 }),
  age: varchar("age", { length: 20 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  idCard: varchar("id_card", { length: 30 }),
  admittingDeptId: uuid("admitting_dept_id").notNull(),
  currentDeptId: uuid("current_dept_id").notNull(),
  bedId: uuid("bed_id"),
  admissionDate: customTimestamptz("admission_date", { precision: 3 }),
  dischargeDate: customTimestamptz("discharge_date", { precision: 3 }),
  status: varchar("status", { length: 20 }).notNull().default('admitted'),
  nursingGrade: varchar("nursing_grade", { length: 20 }),
  dietType: varchar("diet_type", { length: 30 }),
  diagnosis: varchar("diagnosis", { length: 500 }),
  dischargeDiagnosis: varchar("discharge_diagnosis", { length: 500 }),
  daysHospitalized: integer("days_hospitalized").default(0),
  totalCost: numeric("total_cost").default('0'),
  depositPaid: numeric("deposit_paid").default('0'),
  campusId: uuid("campus_id"),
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
  uniqueIndex("his_inpatients_inpatient_no_key").on(table.inpatientNo),
  index("idx_his_inpatients_status").on(table.status),
  index("idx_his_inpatients_dept").on(table.currentDeptId),
  index("idx_his_inpatients_bed").on(table.bedId),
  foreignKey({
    columns: [table.bedId],
    foreignColumns: [hisBeds.id],
    name: "his_inpatients_bed_id_fkey",
  }),
  foreignKey({
    columns: [table.currentDeptId],
    foreignColumns: [hisDepartments.id],
    name: "his_inpatients_current_dept_id_fkey",
  }),
  foreignKey({
    columns: [table.admittingDeptId],
    foreignColumns: [hisDepartments.id],
    name: "his_inpatients_admitting_dept_id_fkey",
  }),
  foreignKey({
    columns: [table.clinicRecordId],
    foreignColumns: [clinicRecords.id],
    name: "his_inpatients_clinic_record_id_fkey",
  }),
]);

export const hisBeds = pgTable("his_beds", {
  id: uuid("id").primaryKey().defaultRandom(),
  deptId: uuid("dept_id").notNull(),
  bedNo: varchar("bed_no", { length: 20 }).notNull(),
  ward: varchar("ward", { length: 50 }),
  roomNo: varchar("room_no", { length: 20 }),
  bedType: varchar("bed_type", { length: 20 }).default('general'),
  status: varchar("status", { length: 20 }).notNull().default('empty'),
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
  index("idx_his_beds_dept").on(table.deptId),
  uniqueIndex("idx_his_beds_dept_bedno").on(table.deptId, table.bedNo),
  foreignKey({
    columns: [table.deptId],
    foreignColumns: [hisDepartments.id],
    name: "his_beds_dept_id_fkey",
  }).onDelete("cascade"),
]);

export const hisDepartments = pgTable("his_departments", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  deptType: varchar("dept_type", { length: 20 }).notNull().default('clinical'),
  description: text("description"),
  campusId: uuid("campus_id"),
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
  uniqueIndex("his_departments_code_key").on(table.code),
]);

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
  doctorName: varchar("doctor_name", { length: 200 }),
  userId: userProfile("user_id").default(sql`CASE
    WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL`),
  /**
   * @type { key: string, name: string, details?: string }[]
   */
  treatmentPlan: jsonb("treatment_plan").default('[]'),
  visitMethod: varchar("visit_method", { length: 50 }),
  cooperation: varchar("cooperation", { length: 50 }),
  occupation: varchar("occupation", { length: 100 }),
  ethnicity: varchar("ethnicity", { length: 50 }),
  nativePlace: varchar("native_place", { length: 200 }),
  address: varchar("address", { length: 500 }),
  signatureHidden: text("signature_hidden").array().notNull().default([]),
  education: varchar("education", { length: 100 }),
  /**
   * @type { key: string, content: string, impressionType: string }[]
   */
  preliminaryImpressions: jsonb("preliminary_impressions").default('[]'),
  /**
   * @type { name: string, category: string, details?: string }[]
   */
  auxiliaryExamSpecialtyExams: jsonb("auxiliary_exam_specialty_exams").default('[]'),
  qcStatus: varchar("qc_status", { length: 20 }).notNull().default('pending'),
  qcComment: text("qc_comment"),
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
  index("idx_clinic_records_qc_status").on(table.qcStatus),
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
    columns: [table.assessmentId],
    foreignColumns: [assessments.id],
    name: "assessment_task_records_assessment_id_fkey",
  }).onDelete("cascade"),
  foreignKey({
    columns: [table.taskId],
    foreignColumns: [assessmentTasks.id],
    name: "assessment_task_records_task_id_fkey",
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
  settingKey: varchar("setting_key", { length: 200 }).notNull().unique(),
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
  role: text("role").array().default(sql`ARRAY['user'::text]`),
  departmentId: uuid("department_id"),
  title: varchar("title", { length: 50 }),
  level: varchar("level", { length: 20 }),
  signatureUrl: varchar("signature_url", { length: 500 }),
  isActive: boolean("is_active").default(true),
  empNo: varchar("emp_no", { length: 20 }).unique(),
  specialty: varchar("specialty", { length: 200 }),
  introduction: text("introduction"),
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
  uniqueIndex("idx_app_users_emp_no").on(table.empNo),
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
  clinicRecordId: uuid("clinic_record_id"),
  deletedAt: customTimestamptz("deleted_at", { precision: 6 }),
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
  index("idx_assessments_clinic_record_id").on(table.clinicRecordId),
  foreignKey({
    columns: [table.clinicRecordId],
    foreignColumns: [clinicRecords.id],
    name: "assessments_clinic_record_id_fkey",
  }).onDelete("set null"),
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
export const assessmentCodesTable = assessmentCodes;
export const assessmentTaskRecordsTable = assessmentTaskRecords;
export const assessmentTasksTable = assessmentTasks;
export const assessmentsTable = assessments;
export const clinicRecordsTable = clinicRecords;
export const customDiagnosesTable = customDiagnoses;
export const docRecordsTable = docRecords;
export const emailRulesTable = emailRules;
export const emailSendLogsTable = emailSendLogs;
export const emailTemplatesTable = emailTemplates;
export const hisAdmissionRequestsTable = hisAdmissionRequests;
export const hisBedsTable = hisBeds;
export const hisBloodRequestsTable = hisBloodRequests;
export const hisCampusesTable = hisCampuses;
export const hisConsultationsTable = hisConsultations;
export const hisDepartmentsTable = hisDepartments;
export const hisDepositsTable = hisDeposits;
export const hisDischargeSummariesTable = hisDischargeSummaries;
export const hisDrugInventoryTable = hisDrugInventory;
export const hisExaminationRequestsTable = hisExaminationRequests;
export const hisFeeRecordsTable = hisFeeRecords;
export const hisInpatientRecordsHomeTable = hisInpatientRecordsHome;
export const hisInpatientSchedulesTable = hisInpatientSchedules;
export const hisInpatientsTable = hisInpatients;
export const hisNurseSchedulesTable = hisNurseSchedules;
export const hisNursingRecordsTable = hisNursingRecords;
export const hisOrdersTable = hisOrders;
export const hisOutpatientSchedulesTable = hisOutpatientSchedules;
export const hisPatientsTable = hisPatients;
export const hisPharmacyDispensesTable = hisPharmacyDispenses;
export const hisPrescriptionItemsTable = hisPrescriptionItems;
export const hisPrescriptionsTable = hisPrescriptions;
export const hisProgressNotesTable = hisProgressNotes;
export const hisSurgeryRequestsTable = hisSurgeryRequests;
export const hisTransfersTable = hisTransfers;
export const hisVitalSignsTable = hisVitalSigns;
export const hospitalCertificatesTable = hospitalCertificates;
export const passwordResetCodesTable = passwordResetCodes;
export const patientMasterTable = patientMaster;
export const patientReassignLogsTable = patientReassignLogs;
export const sharedApiTokensTable = sharedApiTokens;
export const userSessionsTable = userSessions;
