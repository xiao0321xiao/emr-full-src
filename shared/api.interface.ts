/* 前后端共享的类型写在这里 */

export interface AssessmentRecord {
  id: string;
  scaleKey: string;
  scaleName: string;
  userName: string;
  gender: string;
  age: string;
  education: string;
  maritalStatus: string;
  isAnonymous: boolean;
  answers: number[];
  totalScore: number | null;
  /** 真实总粗分（未做标准分转换），旧记录可能缺失 */
  rawScore?: number | null;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  symptomDescription?: string;
  reliability: ReliabilityResult | null;
  durationMs: number;
  /** 测试人签名人（医师/护士他评），旧记录可能缺失 */
  testerName?: string;
  /** 复核人签名人，旧记录可能缺失 */
  reviewerName?: string;
  /** 关联的门诊病历 ID（患者扫码/医师开单时写入），旧记录可能缺失 */
  clinicRecordId?: string;
  createdAt: string;
}

export interface ReliabilityResult {
  score: number;
  level: 'high' | 'medium' | 'low';
  avgTimePerQuestion: number;
  patternConsistency: number;
  straightLineDetected: boolean;
  details: string;
  /** 历史记录缺失时按答案与总答题时长补算，非原始实时采集 */
  backfilled?: boolean;
  /** AI 可靠性复核（在规则评估之外再跑一遍语义/一致性判断） */
  ai?: {
    score: number;
    level: 'high' | 'medium' | 'low';
    comment: string;
    at: string;
    model?: string;
  };
}

export interface CreateAssessmentRequest {
  /** 仅回写双签时传记录 id，其余字段可省略 */
  id?: string;
  scaleKey: string;
  scaleName: string;
  userName: string;
  gender: string;
  age: string;
  education: string;
  maritalStatus: string;
  isAnonymous: boolean;
  answers: number[];
  totalScore: number;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  symptomDescription?: string;
  reliability: ReliabilityResult | null;
  durationMs: number;
  clinicRecordId?: string;
  /** 门诊病历号：本地/云端记录 ID 不一致时，用病历号找回云端同一条病历并挂接报告 */
  clinicRecordNo?: string;
  assessmentCode?: string;
  /** 门诊/检查单生成的一次性量表任务号，用于区分医师新开的测评任务 */
  taskId?: string;
  /** 门诊量表任务页提交：医师已开单，本次作答是新任务，不按历史记录拦截 */
  issuedFromClinicTask?: boolean;
  /** 测试人签名人（可选，医护他评落库） */
  testerName?: string;
  /** 复核人签名人（可选，医护他评落库） */
  reviewerName?: string;
}

export interface CreateAssessmentResponse {
  id: string;
}

export interface GetAssessmentCodeResponse {
  code: string;
  status: 'active' | 'completed' | 'expired';
  used: boolean;
  message?: string;
  scaleKey?: string;
  scaleName?: string;
  patientName?: string;
  patientKey?: string;
  assessmentId?: string;
  clinicRecordId?: string;
  expiresAt?: string;
  usedAt?: string;
}

export interface AdminAssessmentCodeItem {
  id: string;
  code: string;
  type: string;
  batchId?: string;
  scaleKey: string;
  scaleName: string;
  patientKey?: string;
  patientName?: string;
  status: 'active' | 'used' | 'completed';
  expiresAt: string;
  usedAt?: string;
  assessmentId?: string;
  createdByName?: string;
  remark?: string;
  createdAt: string;
}

export interface AdminCreateAssessmentCodeRequest {
  scaleKey?: string;
  scaleName?: string;
  scaleKeys?: string[];
  scaleNames?: string[];
  patientKey?: string;
  patientName?: string;
  patientId?: string;
  gender?: string;
  age?: string;
  department?: string;
  bedNo?: string;
  inpatientNo?: string;
  expiresAt?: string;
  remark?: string;
}

export interface AdminAssessmentCodeCreatedItem {
  id: string;
  code: string;
  scaleKey: string;
  scaleName: string;
}

export interface AdminCreateAssessmentCodeResponse {
  batchId: string;
  codes: AdminAssessmentCodeCreatedItem[];
  /* 本地部署版专用：云端 assessment_codes 写入失败时的提示，线上不返回 */
  syncWarning?: string;
}

export interface GetPatientAssessedScalesResponse {
  assessedScales: string[];
}

export interface GetAssessmentBatchItem {
  code: string;
  scaleKey: string;
  scaleName: string;
  status: 'active' | 'completed' | 'expired';
}

export interface GetAssessmentBatchResponse {
  items: GetAssessmentBatchItem[];
  patientName?: string;
  patientId?: string;
  gender?: string;
  age?: string;
  department?: string;
  bedNo?: string;
  inpatientNo?: string;
  allCompleted: boolean;
}

export interface AdminListAssessmentCodesResponse {
  items: AdminAssessmentCodeItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface GetAssessmentResponse {
  id: string;
  scaleKey: string;
  scaleName: string;
  userName: string;
  gender: string;
  age: string;
  isAnonymous: boolean;
  answers: number[];
  totalScore: number | null;
  /** 真实总粗分（未做标准分转换），旧记录可能缺失 */
  rawScore?: number | null;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  symptomDescription?: string;
  reliability: ReliabilityResult | null;
  durationMs: number;
  education: string;
  maritalStatus: string;
  clinicRecordId?: string;
  inpatientNo?: string;
  admissionDate?: string;
  dischargeDate?: string;
  /** 测试人签名人，旧记录可能缺失 */
  testerName?: string;
  /** 复核人签名人，旧记录可能缺失 */
  reviewerName?: string;
  createdAt: string;
}

/* 文书记录（EMR Docs） */

export const DOC_RECORD_STATUSES = [
  'draft',
  'saved',
  'pending_review',
  'qc_pending',
  'qc_done',
] as const;
export type DocRecordStatus = (typeof DOC_RECORD_STATUSES)[number];
export const isDocRecordStatus = (v: string): v is DocRecordStatus =>
  (DOC_RECORD_STATUSES as readonly string[]).includes(v);
export const DOC_RECORD_STATUS_LABELS: Record<DocRecordStatus, string> = {
  draft: '草稿',
  saved: '已保存',
  pending_review: '待审核',
  qc_pending: '待质控',
  qc_done: '已质控',
};

export interface DocRecord {
  id: string;
  docId: string;
  docName: string;
  patientId?: string;
  patientName?: string;
  formData: Record<string, string | string[]>;
  richHtml?: string;
  doctorName?: string;
  doctorSigned: boolean;
  status: DocRecordStatus;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface ListDocRecordsParams {
  patientId?: string;
  docId?: string;
}

export interface ListDocRecordsResponse {
  items: DocRecord[];
  total: number;
}

export interface CreateDocRecordRequest {
  docId: string;
  docName: string;
  patientId?: string;
  patientName?: string;
  formData: Record<string, string | string[]>;
  richHtml?: string;
  doctorName?: string;
  doctorSigned?: boolean;
  status?: DocRecordStatus;
}

export interface CreateDocRecordResponse {
  id: string;
}

export interface UpdateDocRecordRequest {
  docName?: string;
  patientId?: string;
  patientName?: string;
  formData?: Record<string, string | string[]>;
  richHtml?: string;
  doctorName?: string;
  doctorSigned?: boolean;
  status?: DocRecordStatus;
}

export interface GetCompletedScaleKeysResponse {
  scaleKeys: string[];
}

export interface ClinicAssessmentResult {
  id: string;
  scaleKey: string;
  scaleName: string;
  totalScore: number;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  factorScores: Record<string, number>;
  /** 逐题作答（选项索引），用于结果复核 */
  answers?: number[];
  /** 未换算标准分前的粗分（SDS/SAS 等） */
  rawScore?: number | null;
  gender?: string;
  age?: number | string;
  /** 作答可靠性；低可靠或检测到连续相同选项时不参与“高置信”勾选 */
  reliability?: ReliabilityResult | null;
  createdAt: string;
  /** 是否由医生在病历页手动关联；仅这类报告允许取消关联 */
  linkedManually?: boolean;
}

export interface SearchAssessmentsParams {
  userName?: string;
  scaleKey?: string;
  page?: number;
  pageSize?: number;
}

export interface SearchAssessmentsResponse {
  items: AssessmentRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminListAssessmentsParams {
  page: number;
  pageSize: number;
  scaleKey?: string;
}

export interface AdminListAssessmentsResponse {
  items: AssessmentRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminUserItem {
  id: string;
  username: string;
  phone: string;
  createdAt: string;
  assessmentCount: number;
}

export interface AdminListUsersResponse {
  items: AdminUserItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminLoginRequest {
  username: string;
  password: string;
}

export interface AdminLoginResponse {
  token: string;
  username: string;
}

// ==== App Settings ====

export interface PublicSettingsResponse {
  allowAnonymous: boolean;
  enableReliability: boolean;
  siteOpen: boolean;
  requireLogin: boolean;
}

export interface AdminUpdateSettingsRequest {
  allowAnonymous?: boolean;
  enableReliability?: boolean;
  siteOpen?: boolean;
  requireLogin?: boolean;
}

export interface AdminSettingsResponse {
  allowAnonymous: boolean;
  enableReliability: boolean;
  siteOpen: boolean;
  requireLogin: boolean;
}

// ==== Announcements ====

export interface Announcement {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminListAnnouncementsResponse {
  items: Announcement[];
  total: number;
}

export interface AdminCreateAnnouncementRequest {
  title: string;
  content: string;
  isActive?: boolean;
}

export interface AdminUpdateAnnouncementRequest {
  title?: string;
  content?: string;
  isActive?: boolean;
}

export interface PublicLatestAnnouncementResponse {
  announcement: Announcement | null;
}

// ==== Users Auth ====

export interface UserRegisterRequest {
   username: string;
   password: string;
   phone: string;
   email: string;
 }
 
 export interface UserRegisterResponse {
   userId: string;
   username: string;
   phone: string;
   email: string;
 }

export interface UserLoginRequest {
  username: string;
  password: string;
}

export interface UserLoginResponse {
  token: string;
  username: string;
}

export interface ForgotPasswordSendCodeRequest {
   email: string;
 }

export interface ForgotPasswordSendCodeResponse {
  message: string;
}

export interface ForgotPasswordVerifyRequest {
   email: string;
   code: string;
 }

export interface ForgotPasswordVerifyResponse {
  token: string;
}

export interface ForgotPasswordResetRequest {
  token: string;
  newPassword: string;
}

export interface ForgotPasswordResetResponse {
  message: string;
}

export interface UpdateUserProfileRequest {
  realName?: string;
  gender?: string;
  age?: string;
  avatarUrl?: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface UserProfileResponse {
   userId: string;
   username: string;
   phone: string | null;
   email: string | null;
   realName: string;
   gender: string;
   age: string;
   avatarUrl: string;
 }

export interface UserAssessmentsResponse {
  items: AssessmentRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  todayNewUsers: number;
  totalAssessments: number;
  todayAssessments: number;
  anonymousAssessments: number;
}

export interface AdminDashboardTrendItem {
  date: string;
  count: number;
}

export interface AdminDashboardScaleRankItem {
  scaleKey: string;
  scaleName: string;
  count: number;
}

export interface AdminDashboardRecentItem {
  id: string;
  scaleKey: string;
  scaleName: string;
  userName: string;
  isAnonymous: boolean;
  resultLevel: string;
  /** 作答数组：前端据此按当前量表口径重算等级，避免展示历史模板残留的「重度」 */
  answers?: number[];
  createdAt: string;
}

export interface AdminDashboardResponse {
  stats: AdminDashboardStats;
  trend: AdminDashboardTrendItem[];
  scaleRank: AdminDashboardScaleRankItem[];
  recentAssessments: AdminDashboardRecentItem[];
}

export interface AssessmentTask {
  id: string;
  name: string;
  description: string;
  scaleKeys: string[];
  requireInfo: boolean;
  isActive: boolean;
  createdAt: string;
  recordCount?: number;
  participantCount?: number;
}

export interface CreateAssessmentTaskRequest {
  name: string;
  description?: string;
  scaleKeys: string[];
  requireInfo: boolean;
  isActive: boolean;
}

export interface UpdateAssessmentTaskRequest {
  name?: string;
  description?: string;
  scaleKeys?: string[];
  requireInfo?: boolean;
  isActive?: boolean;
}

export interface AssessmentTaskListResponse {
  items: AssessmentTask[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TaskSubmitAssessmentRequest {
  taskId: string;
  scaleKey: string;
  scaleName: string;
  userName: string;
  gender: string;
  age: string;
  education: string;
  maritalStatus: string;
  isAnonymous: boolean;
  answers: number[];
  totalScore: number;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  symptomDescription?: string;
  reliability: ReliabilityResult | null;
  durationMs: number;
  participantKey: string;
}

export interface TaskResultItem {
  assessmentId: string;
  participantKey: string;
  scaleKey: string;
  scaleName: string;
  totalScore: number;
  resultLevel: string;
  userName: string;
  createdAt: string;
}

export interface TaskParticipantItem {
  participantKey: string;
  userName: string;
  gender: string;
  age: string;
  scaleCount: number;
  completedScales: string[];
  totalScales: number;
  status: 'completed' | 'in_progress';
  firstSubmitAt: string;
  latestSubmitAt: string;
}

export interface TaskParticipantListResponse {
  items: TaskParticipantItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TaskParticipantAssessmentsResponse {
  items: GetAssessmentResponse[];
}

// ==== Clinic Records (门诊病历) ====

export interface ClinicSpecialtyExamItem {
  id: string;
  category: string;
  name: string;
  result: string;
  examSite?: string;
  examPurpose?: string;
  clinicalDiagnosis?: string;
}

export interface ClinicPhysicalExam {
  consciousness: string[];
  consciousnessNotes?: string;
  orientation: string[];
  orientationNotes?: string;
  perception: string[];
  perceptionNotes?: string;
  thinking: string[];
  thinkingNotes?: string;
  emotion: string[];
  emotionNotes?: string;
  cognition: string[];
  cognitionNotes?: string;
  behavior: string[];
  behaviorNotes?: string;
  general: string;
  notes: string;
  customSpecialtyExams?: ClinicSpecialtyExamItem[];
}

export interface ClinicDiagnosisItem {
  diseaseKey: string;
  displayName: string;
  customName?: string;
  customIcd10?: string;
  episodeType?: string;
  severity?: string;
  subtype?: string;
  course?: string;
  specifiers?: string[];
  icd10?: string;
  icd11?: string;
  isSuspected?: boolean;
}

export interface ClinicPreliminaryImpressionItem {
  diseaseKey: string;
  diseaseName: string;
  customName?: string;
  suspected: boolean;
  episodeType?: string;
  severity?: string;
  subtype?: string;
  course?: string;
  specifiers?: string[];
  icd10?: string;
  icd11?: string;
  customIcd10?: string;
}

export interface ClinicTreatmentItem {
  key: string;
  name: string;
  details?: string;
  type?: string;
  surgeryDate?: string;
  anesthesia?: string;
  surgeon?: string;
}

export interface ClinicPrescriptionItem {
  drugKey: string;
  drugName: string;
  form?: string;
  specLabel?: string;
  manufacturer?: string;
  dosage?: string;
  frequency?: string;
  timeOfDay?: string;
  route?: string;
  usage?: string;
  durationDays?: number;
  quantity?: number;
  quantityUnit?: string;
  dosageMode?: 'simple' | 'flexible';
  morningDosage?: string;
  noonDosage?: string;
  eveningDosage?: string;
  bedtimeDosage?: string;
  frequencyPreset?: string;
  remark?: string;
}

export interface ClinicRecord {
  id: string;
  recordNo: string;
  patientId?: string;
  patientKey?: string;
  outpatientNo?: string;
  patientName: string;
  /** 住院患者扫码作答时带出的床号（门诊病历可为空） */
  bedNo?: string;
  /** 住院患者扫码作答时带出的住院号（门诊病历可为空） */
  inpatientNo?: string;
  gender: string;
  age: string;
  phone: string;
  visitMethod?: string;
  cooperation?: string;
  occupation?: string;
  education?: string;
  ethnicity?: string;
  nativePlace?: string;
  address?: string;
  department: string;
  departments: string[];
  visitDate: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: ClinicPhysicalExam;
  auxiliaryExam: string;
  /** 医生手工「转患者作答」的量表 key */
  scaleSelfKeys?: string[];
  auxiliaryExamSpecialtyExams?: ClinicSpecialtyExamItem[];
  diagnoses: ClinicDiagnosisItem[];
  preliminaryImpressions?: ClinicPreliminaryImpressionItem[];
  treatmentPlan: ClinicTreatmentItem[];
  nonDrugTreatment: string;
  healthEducation: string;
  prescriptions: ClinicPrescriptionItem[];
  doctorName: string;
  signatureHidden: string[];
  qcStatus?: QcStatus;
  qcComment?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClinicRecordRequest {
  /** 服务端主键；新建时不传，更新时传原 id，避免按病历号匹配不到时新建重复记录 */
  id?: string;
  recordNo: string;
  patientId?: string;
  patientKey?: string;
  outpatientNo?: string;
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  visitMethod?: string;
  cooperation?: string;
  occupation?: string;
  education?: string;
  ethnicity?: string;
  nativePlace?: string;
  address?: string;
  department: string;
  departments: string[];
  visitDate: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: ClinicPhysicalExam;
  auxiliaryExam: string;
  /** 医生手工「转患者作答」的量表 key */
  scaleSelfKeys?: string[];
  auxiliaryExamSpecialtyExams?: ClinicSpecialtyExamItem[];
  diagnoses: ClinicDiagnosisItem[];
  preliminaryImpressions?: ClinicPreliminaryImpressionItem[];
  treatmentPlan: ClinicTreatmentItem[];
  nonDrugTreatment: string;
  healthEducation: string;
  prescriptions: ClinicPrescriptionItem[];
  doctorName: string;
  signatureHidden?: string[];
}

export interface UpdateClinicRecordRequest {
  patientName?: string;
  gender?: string;
  age?: string;
  phone?: string;
  visitMethod?: string;
  cooperation?: string;
  occupation?: string;
  education?: string;
  ethnicity?: string;
  nativePlace?: string;
  address?: string;
  department?: string;
  departments?: string[];
  visitDate?: string;
  chiefComplaint?: string;
  presentIllness?: string;
  pastHistory?: string;
  personalHistory?: string;
  /** 医生手工「转患者作答」的量表 key */
  scaleSelfKeys?: string[];
  familyHistory?: string;
  physicalExam?: ClinicPhysicalExam;
  auxiliaryExam?: string;
  auxiliaryExamSpecialtyExams?: ClinicSpecialtyExamItem[];
  diagnoses?: ClinicDiagnosisItem[];
  preliminaryImpressions?: ClinicPreliminaryImpressionItem[];
  treatmentPlan?: ClinicTreatmentItem[];
  nonDrugTreatment?: string;
  healthEducation?: string;
  healthEducationNumber?: string;
  prescriptions?: ClinicPrescriptionItem[];
  doctorName?: string;
  signatureHidden?: string[];
  qcStatus?: QcStatus;
  qcComment?: string;
}

export interface ClinicRecordListResponse {
  items: ClinicRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ClinicRecordListParams {
  page: number;
  pageSize: number;
  patientName?: string;
  department?: string;
}

export interface BatchDeleteClinicRecordsRequest {
  ids: string[];
}

export interface BatchDeleteClinicRecordsResponse {
  deletedCount: number;
}

// ========== 重复病历合并相关 ==========

export interface DuplicateClinicRecordItem {
  id: string;
  recordNo: string;
  patientName: string;
  visitDate: string;
  department: string;
  createdAt: string;
}

export interface DuplicateClinicRecordGroup {
  groupKey: string;
  patientName: string;
  visitDate: string;
  department: string;
  count: number;
  records: DuplicateClinicRecordItem[];
}

export interface DuplicateClinicRecordsResponse {
  groups: DuplicateClinicRecordGroup[];
  totalGroups: number;
  totalDuplicates: number;
}

export interface MergeDuplicateClinicRecordsRequest {
  groupKey: string;
  keepId: string;
}

export interface MergeDuplicateClinicRecordsResponse {
  success: boolean;
  deletedCount: number;
  keptId: string;
}

// ========== 质控相关 ==========

export const QC_STATUS_VALUES = ['draft', 'pending', 'approved', 'rejected'] as const;
export type QcStatus = (typeof QC_STATUS_VALUES)[number];
export const isQcStatus = (v: string): v is QcStatus =>
  (QC_STATUS_VALUES as readonly string[]).includes(v);
export const QC_STATUS_LABELS: Record<QcStatus, string> = {
  draft: '书写中',
  pending: '待质控',
  approved: '已通过',
  rejected: '已驳回',
};

export interface ClinicQcListParams {
  page: number;
  pageSize: number;
  status?: QcStatus;
  keyword?: string;
  department?: string;
}

export interface ClinicQcApproveRequest {
  comment?: string;
}

export interface ClinicQcRejectRequest {
  comment: string;
}

// ========== HIS 住院系统类型 ==========

export interface HisDepartment {
  id: string;
  code: string;
  name: string;
  deptType: 'clinical' | 'medical_tech' | 'functional';
  description?: string;
  campusId?: string;
}

export interface HisBed {
  id: string;
  deptId: string;
  bedNo: string;
  ward?: string;
  roomNo?: string;
  bedType: 'general' | 'icu' | 'vip' | 'isolation' | 'single' | 'double';
  status: 'empty' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
  deptName?: string;
  patientName?: string;
  patientId?: string;
}

export interface HisBedListResponse {
  items: HisBed[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HisCreateBedRequest {
  deptId: string;
  bedNo: string;
  ward?: string;
  roomNo?: string;
  bedType?: 'general' | 'icu' | 'vip' | 'isolation' | 'single' | 'double';
  status?: 'empty' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
}

export interface HisUpdateBedRequest {
  bedNo?: string;
  ward?: string;
  roomNo?: string;
  bedType?: 'general' | 'icu' | 'vip' | 'isolation' | 'single' | 'double';
  status?: 'empty' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
  deptId?: string;
}

/** 预约床位请求 */
export interface HisReserveBedRequest {
  reservedBy?: string;
  admissionId?: string;
  patientId?: string;
  patientName?: string;
}

/** 占用床位请求（入院时） */
export interface HisOccupyBedRequest {
  patientId?: string;
  patientName?: string;
  inpatientId?: string;
}

/** 释放床位请求（出院/退床） */
export interface HisReleaseBedRequest {
  reason?: 'discharge' | 'cancel_reserve' | 'transfer_out';
}

/** 修改住院患者床位请求 */
export interface HisUpdateInpatientBedRequest {
  bedId: string;
  bedNo: string;
  ward?: string;
  deptId: string;
  deptName: string;
}

export interface HisInpatient {
  id: string;
  /** 患者主档 id（门诊/住院共用），医嘱 inpatientId 与之对应 */
  patientId?: string;
  inpatientNo: string;
  clinicRecordId?: string;
  patientName: string;
  gender?: string;
  age?: string;
  phone?: string;
  address?: string;
  idCard?: string;
  admittingDeptId: string;
  currentDeptId: string;
  bedId?: string;
  admissionDate?: string;
  dischargeDate?: string;
  status: 'admitted' | 'transferred' | 'discharged';
  nursingGrade?: string;
  dietType?: string;
  diagnosis?: string;
  allergyHistory?: string;
  dischargeDiagnosis?: string;
  daysHospitalized?: number;
  totalCost?: number;
  depositPaid?: number;
  admittingDeptName?: string;
  currentDeptName?: string;
  bedNo?: string;
  ward?: string;
  /** 医疗组与责任护士（床位视图直接展示） */
  superiorDoctor?: string;
  attendingDoctor?: string;
  primaryDoctor?: string;
  director?: string;
  primaryNurse?: string;
}

export interface HisInpatientListParams {
  page: number;
  pageSize: number;
  patientName?: string;
  keyword?: string;
  deptId?: string;
  status?: string;
}

export interface HisInpatientListResponse {
  items: HisInpatient[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UpdateHisInpatientDiagnosisRequest {
  diagnosis: string;
}

export interface UpdateHisInpatientRequest {
  gender?: string;
  age?: string;
  admittingDeptId?: string;
  currentDeptId?: string;
  bedId?: string;
  diagnosis?: string;
}

export interface CreateHisInpatientRequest {
  patientName: string;
  patientId?: string;
  patientKey?: string;
  gender?: string;
  age?: string | number;
  phone?: string;
  idCard?: string;
  address?: string;
  clinicRecordId?: string;
  deptId?: string;
  admittingDeptId?: string;
  bedId?: string;
  diagnosis?: string;
  nursingGrade?: string;
  nursingLevel?: string;
  dietType?: string;
  admissionReason?: string;
  attendingDoctor?: string;
  prepaidDeposit?: number;
}

export interface DischargeRequest {
  dischargeDiagnosis?: string;
  dischargeDate: string;
  dischargeMedications?: string;
  dischargeOrder?: string;
}

export interface TransferRequest {
  type: 'dept_transfer' | 'bed_transfer';
  fromDeptId?: string;
  toDeptId?: string;
  fromBedId?: string;
  toBedId?: string;
  reason?: string;
}

export interface HisOrder {
  id: string;
  inpatientId: string;
  orderType: 'long_term' | 'temporary';
  orderCategory: 'drug' | 'nursing' | 'diet' | 'monitor' | 'examination' | 'treatment';
  content: string;
  dosage?: string;
  frequency?: string;
  route?: string;
  startTime?: string;
  stopTime?: string;
  /** 执行停嘱的医生（谁操作停组就签谁） */
  stopDoctor?: string;
  stopDoctorSignatureUrl?: string;
  /** 停嘱护士（执行护士自动带出） */
  stopNurse?: string;
  stopNurseSignatureUrl?: string;
  status: 'pending' | 'active' | 'verified' | 'executed' | 'stopped' | 'cancelled';
  orderUrgency?: 'normal' | 'stat';
  billingStatus?: 'unbilled' | 'billed';
  pharmacyStatus?: 'none' | 'not_applicable' | 'pending_dispense' | 'dispensed';
  price?: number;
  doctorName?: string;
  nurseName?: string;
  /** 护士签名图（护士档案 signature_url），用于医嘱单护士签名列 */
  nurseSignatureUrl?: string;
  nurseSignedAt?: string;
  verifiedAt?: string;
  executedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  remark?: string;
  patientName?: string;
  department?: string;
  bedNo?: string;
}

export interface CreateHisOrderRequest {
  inpatientId: string;
  orderType: 'long_term' | 'temporary';
  orderCategory: 'drug' | 'nursing' | 'diet' | 'monitor' | 'examination' | 'treatment';
  content: string;
  dosage?: string;
  frequency?: string;
  route?: string;
  orderUrgency?: 'normal' | 'stat';
  price?: number;
  doctorName?: string;
  remark?: string;
}

export interface HisProgressNote {
  id: string;
  inpatientId: string;
  noteType: 'first_progress' | 'daily' | 'senior_rounding' | 'pre_shift' | 'pre_discharge' | 'surgical' | 'anesthesia' | 'consultation' | 'admission' | 'consent_admission';
  title: string;
  content: string;
  doctorName?: string;
  noteTime: string;
}

export interface CreateHisProgressNoteRequest {
  inpatientId: string;
  noteType: HisProgressNote['noteType'];
  title: string;
  content: string;
  doctorName?: string;
  noteTime: string;
}

export interface UpdateHisProgressNoteRequest {
  title?: string;
  content?: string;
  doctorName?: string;
  noteTime?: string;
}

export interface HisVitalSign {
  id: string;
  inpatientId: string;
  recordDate: string;
  recordTime: string;
  temperature?: number;
  pulse?: number;
  respiration?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  height?: number;
  weight?: number;
  painScore?: number;
  nurseName?: string;
  remark?: string;
}

export interface CreateHisVitalSignRequest {
  inpatientId: string;
  recordDate: string;
  recordTime: string;
  temperature?: number;
  pulse?: number;
  respiration?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  height?: number;
  weight?: number;
  painScore?: number;
  nurseName?: string;
  remark?: string;
}

export interface HisNursingRecord {
  id: string;
  inpatientId: string;
  recordType: 'general' | 'intake_output' | 'fall_risk' | 'pressure_sore';
  content: string;
  intakeAmount?: number;
  outputAmount?: number;
  nurseName?: string;
  recordTime: string;
}

export interface CreateHisNursingRecordRequest {
  inpatientId: string;
  recordType: HisNursingRecord['recordType'];
  content: string;
  intakeAmount?: number;
  outputAmount?: number;
  nurseName?: string;
  recordTime: string;
}

export interface HisDrugInventory {
  id: string;
  drugKey: string;
  drugName: string;
  specLabel?: string;
  manufacturer?: string;
  batchNo?: string;
  expiryDate?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  lowStockThreshold: number;
  category?: string;
}

export interface HisPharmacyDispense {
  id: string;
  dispenseType: 'outpatient' | 'inpatient';
  clinicRecordId?: string;
  inpatientId?: string;
  orderId?: string;
  drugName: string;
  specLabel?: string;
  quantity: number;
  unit?: string;
  pharmacistName?: string;
  status: 'pending' | 'dispensed' | 'cancelled';
  dispensedAt?: string;
  patientName?: string;
  patientNo?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  department?: string;
  bedNo?: string;
  orderingDoctor?: string;
  createdAt?: string;
}

export interface CreatePharmacyDispenseRequest {
  dispenseType: 'outpatient' | 'inpatient';
  clinicRecordId?: string;
  inpatientId?: string;
  orderId?: string;
  drugName: string;
  specLabel?: string;
  quantity: number;
  unit?: string;
  patientName?: string;
  patientNo?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  department?: string;
  bedNo?: string;
  orderingDoctor?: string;
}

export interface HisExamRequest {
  id: string;
  requestType: 'lab' | 'radiology' | 'ultrasound' | 'ecg' | 'endoscopy' | 'pathology';
  inpatientId?: string;
  clinicRecordId?: string;
  examItem: string;
  examCategory?: string;
  clinicalIndication?: string;
  orderingDoctor?: string;
  status: 'pending' | 'sampling' | 'processing' | 'paid' | 'resulted' | 'cancelled';
  result?: string;
  resultDoctor?: string;
  resultTime?: string;
  departmentTo?: string;
  billingStatus?: 'unbilled' | 'billed' | 'paid';
  paidAt?: string;
  cashierName?: string;
  paymentMethod?: string;
  amount?: number;
  patientName?: string;
  department?: string;
}

export interface CreateExamRequestRequest {
  requestType: HisExamRequest['requestType'];
  inpatientId?: string;
  clinicRecordId?: string;
  examItem: string;
  examCategory?: string;
  clinicalIndication?: string;
  orderingDoctor?: string;
  departmentTo?: string;
}

export interface UpdateExamResultRequest {
  result: string;
  resultDoctor?: string;
}

export interface HisFeeRecord {
  id: string;
  feeType: string;
  sourceType: 'outpatient' | 'inpatient';
  clinicRecordId?: string;
  inpatientId?: string;
  itemName: string;
  amount: number;
  quantity?: number;
  unit?: string;
  paymentMethod?: string;
  status: 'unpaid' | 'paid' | 'refunded';
  cashierName?: string;
  paidAt?: string;
  remark?: string;
}

export interface CreateFeeRecordRequest {
  feeType: string;
  sourceType: 'outpatient' | 'inpatient';
  clinicRecordId?: string;
  inpatientId?: string;
  itemName: string;
  amount: number;
  quantity?: number;
  unit?: string;
  paymentMethod?: string;
  cashierName?: string;
  remark?: string;
}

export interface HisDeposit {
  id: string;
  inpatientId: string;
  amount: number;
  paymentMethod?: string;
  transactionType: 'deposit' | 'refund';
  cashierName?: string;
  remark?: string;
  createdAt: string;
}

export interface CreateDepositRequest {
  inpatientId: string;
  amount: number;
  paymentMethod?: string;
  transactionType: 'deposit' | 'refund';
  cashierName?: string;
  remark?: string;
}

export interface HisDischargeSummary {
  id: string;
  inpatientId: string;
  admissionDiagnosis?: string;
  dischargeDiagnosis?: string;
  admissionCondition?: string;
  treatmentProcess?: string;
  dischargeCondition?: string;
  dischargeOrder?: string;
  dischargeMedications?: string;
  hospitalDays?: number;
  attendingDoctor?: string;
  dischargeDate?: string;
}

export interface HisInpatientRecordHome {
  id: string;
  inpatientId: string;
  patientName: string;
  gender?: string;
  age?: string;
  idCard?: string;
  address?: string;
  phone?: string;
  admissionDate?: string;
  dischargeDate?: string;
  hospitalDays?: number;
  admittingDept?: string;
  dischargingDept?: string;
  bedNo?: string;
  admissionDiagnosis?: string;
  dischargeDiagnosis?: string;
  pathologicalDiagnosis?: string;
  operations?: { name: string; date: string; operator?: string; anesthesia?: string }[];
  complications?: string;
  hospitalCost?: number;
  attendingDoctor?: string;
}

export interface HisCampus {
  id: string;
  code: 'center' | 'east' | 'north' | 'south' | 'west';
  name: string;
  description?: string;
}

export interface HisStatisticsOverview {
  todayRegistrations: number;
  todayOutpatientVisits: number;
  todayDischarges: number;
  occupiedBeds: number;
  totalBeds: number;
  bedOccupancyRate: string;
  todayRevenue: number;
  deptRevenueRanking: { deptName: string; revenue: number }[];
}

export interface MedicalRecordsStatisticsResponse {
  inShelf: number;
  dischargedThisMonth: number;
  pendingArchive: number;
  borrowing: number;
}

// ========== HIS 用户系统 ==========

export type HisUserRole = 'admin' | 'doctor' | 'nurse' | 'pharmacist' | 'cashier' | 'therapist' | 'medtech';

export interface HisUser {
  id: string;
  username: string;
  employeeNo: string;
  realName: string;
  gender?: string;
  age?: string;
  avatarUrl?: string;
  phone?: string;
  email?: string;
  roles: HisUserRole[];
  departmentId?: string;
  department?: string;
  title?: string;
  level?: string;
  signatureUrl?: string;
  isActive: boolean;
  createdAt: string;
  specialty?: string;
  introduction?: string;
}

export interface HisLoginRequest {
  username: string;
  password: string;
}

export interface HisLoginResponse {
  token: string;
  user: HisUser;
}

export interface HisCreateUserRequest {
  username: string;
  password: string;
  employeeNo?: string;
  realName: string;
  roles: HisUserRole[];
  gender?: string;
  age?: string;
  departmentId?: string;
  department?: string;
  title?: string;
  level?: string;
  phone?: string;
  email?: string;
}

export interface HisUpdateUserRequest {
  employeeNo?: string;
  realName?: string;
  password?: string;
  roles?: HisUserRole[];
  gender?: string;
  age?: string;
  departmentId?: string;
  department?: string;
  title?: string;
  level?: string;
  signatureUrl?: string;
  isActive?: boolean;
  phone?: string;
  email?: string;
  specialty?: string;
  introduction?: string;
}

export interface HisUserListResponse {
  items: HisUser[];
  total: number;
}

export interface HisBatchGenerateUsersRequest {
  count?: number;
  role?: HisUserRole;
}

export interface HisBatchGenerateUsersResponse {
  generated: number;
  total: number;
  message: string;
}

// ========== HIS 排班 ==========

export interface HisOutpatientSchedule {
  id: string;
  doctorId: string;
  doctorName?: string;
  doctorTitle?: string;
  departmentId: string;
  departmentName?: string;
  dayOfWeek: number;
  period: string;
  roomNo: string;
  quota: number;
  isActive: boolean;
}

export interface HisInpatientSchedule {
  id: string;
  doctorId: string;
  doctorName?: string;
  doctorTitle?: string;
  departmentId: string;
  departmentName?: string;
  scheduleDate: string;
  shiftType: string;
  isActive: boolean;
}

export interface HisNurseSchedule {
  id: string;
  nurseId: string;
  nurseName?: string;
  departmentId: string;
  departmentName?: string;
  scheduleDate: string;
  shiftType: string;
  isActive: boolean;
}

export interface HisScheduleListResponse<T> {
  items: T[];
  total: number;
}

// ========== HIS 批量删除 ==========

export interface HisBatchDeleteRequest {
  ids: string[];
}

export interface HisBatchDeleteResponse {
  deletedCount: number;
}

// ========== HIS 科室管理 ==========

export interface HisCreateDepartmentRequest {
  code: string;
  name: string;
  deptType: 'clinical' | 'medical_tech' | 'functional';
  description?: string;
}

export interface HisUpdateDepartmentRequest {
  name?: string;
  deptType?: 'clinical' | 'medical_tech' | 'functional';
  description?: string;
}

// ========== HIS 药品库存管理 ==========

export interface HisCreateDrugRequest {
  drugKey: string;
  drugName: string;
  specLabel?: string;
  manufacturer?: string;
  batchNo?: string;
  expiryDate?: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  lowStockThreshold?: number;
}

export interface HisUpdateDrugRequest {
  drugName?: string;
  specLabel?: string;
  manufacturer?: string;
  batchNo?: string;
  expiryDate?: string;
  quantity?: number;
  unit?: string;
  unitPrice?: number;
  lowStockThreshold?: number;
}

export interface HisPurchaseOrder {
  id: string;
  orderNo: string;
  supplier?: string;
  items: { drugId: string; drugName: string; quantity: number; unitPrice: number }[];
  totalAmount: number;
  status: 'pending' | 'received' | 'cancelled';
  operatorName?: string;
  createdAt: string;
  receivedAt?: string;
}

export interface HisCreatePurchaseOrderRequest {
  supplier?: string;
  items: { drugId?: string; drugName: string; quantity: number; unitPrice: number }[];
  operatorName?: string;
}

export interface HisPurchaseOrderListResponse {
  items: HisPurchaseOrder[];
  total: number;
}

export interface HisRequisition {
  id: string;
  requisitionNo: string;
  department?: string;
  items: { drugId: string; drugName: string; quantity: number }[];
  status: 'pending' | 'approved' | 'rejected' | 'dispensed';
  requesterName?: string;
  createdAt: string;
}

export interface HisCreateRequisitionRequest {
  department?: string;
  items: { drugId?: string; drugName: string; quantity: number }[];
  requesterName?: string;
}

export interface HisRequisitionListResponse {
  items: HisRequisition[];
  total: number;
}

export interface HisStocktake {
  id: string;
  stocktakeNo: string;
  items: { drugId: string; drugName: string; systemQty: number; actualQty: number; diffQty: number }[];
  status: 'draft' | 'confirmed';
  operatorName?: string;
  createdAt: string;
  confirmedAt?: string;
}

export interface HisCreateStocktakeRequest {
  items: { drugId: string; drugName: string; systemQty: number; actualQty: number }[];
  operatorName?: string;
}

export interface HisStocktakeListResponse {
  items: HisStocktake[];
  total: number;
}

// ========== HIS 公告管理 ==========

export interface HisAnnouncementListResponse {
  items: Announcement[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HisCreateAnnouncementRequest {
  title: string;
  content: string;
  isActive?: boolean;
}

export interface HisUpdateAnnouncementRequest {
  title?: string;
  content?: string;
  isActive?: boolean;
}

// ========== HIS 审计日志 ==========

export interface HisAuditLog {
  id: string;
  userId?: string;
  username?: string;
  action: string;
  module: string;
  targetId?: string;
  detail?: string;
  ip?: string;
  createdAt: string;
}

export interface HisAuditLogListResponse {
  items: HisAuditLog[];
  total: number;
  page: number;
  pageSize: number;
}

// ========== HIS 系统字典 ==========

export interface HisDictItem {
  id: string;
  category: string;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface HisCreateDictItemRequest {
  category: string;
  code: string;
  name: string;
  sortOrder?: number;
}

export interface HisUpdateDictItemRequest {
  name?: string;
  sortOrder?: number;
  isActive?: boolean;
}

// ========== HIS 医保结算 ==========

export interface HisInsuranceSettlement {
  id: string;
  settlementNo: string;
  inpatientId?: string;
  patientName?: string;
  totalAmount: number;
  insuranceAmount: number;
  selfPayAmount: number;
  status: 'pending' | 'settled' | 'rejected';
  settlementDate?: string;
  remark?: string;
  createdAt: string;
}

export interface HisInsuranceSettlementListResponse {
  items: HisInsuranceSettlement[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HisInsuranceDrugItem {
  id: string;
  drugCode: string;
  drugName: string;
  specLabel?: string;
  reimbursementRate: number;
  category: 'class_a' | 'class_b' | 'class_c';
  isReimbursable: boolean;
}

export interface HisInsuranceDrugDirectoryResponse {
  items: HisInsuranceDrugItem[];
  total: number;
}

export interface HisInsurancePolicy {
  id: string;
  policyKey: string;
  policyName: string;
  policyValue: string;
  description?: string;
}

export interface HisInsurancePoliciesResponse {
  items: HisInsurancePolicy[];
}

// ========== HIS 运维 / 日志 ==========

export interface HisSystemLog {
  id: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  module: string;
  message: string;
  detail?: string;
  createdAt: string;
}

export interface HisSystemLogListResponse {
  items: HisSystemLog[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HisSystemMetrics {
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  activeUsers: number;
  totalRequests: number;
  errorRate: number;
  avgResponseTime: number;
  dbConnections: number;
  uptimeSeconds: number;
}

// ========== HIS 业务数据重置 ==========

export interface HisResetBusinessDataResponse {
  success: boolean;
  clearedTables: string[];
  resetBeds: number;
  resetDrugStock: number;
}

// ========== HIS 库存单据（统一单据表） ==========

export type HisInventoryOrderType = 'purchase' | 'outbound' | 'stocktake';
export type HisInventoryOrderStatus = 'draft' | 'submitted' | 'completed';

export interface HisInventoryOrderItem {
  drugId: string;
  drugName: string;
  specLabel?: string;
  manufacturer?: string;
  quantity: number;
  unitPrice?: number;
  subtotal?: number;
}

export interface HisInventoryOrder {
  id: string;
  orderNo: string;
  type: HisInventoryOrderType;
  status: HisInventoryOrderStatus;
  supplier?: string;
  operator?: string;
  totalAmount: number;
  remark?: string;
  items: HisInventoryOrderItem[];
  createdAt: string;
  submittedAt?: string;
  completedAt?: string;
}

export interface HisInventoryOrderListResponse {
  items: HisInventoryOrder[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HisCreateInventoryOrderRequest {
  type: HisInventoryOrderType;
  supplier?: string;
  operator?: string;
  remark?: string;
  items: HisInventoryOrderItem[];
}

export interface HisUpdateInventoryOrderRequest {
  supplier?: string;
  operator?: string;
  remark?: string;
  status?: HisInventoryOrderStatus;
  items?: HisInventoryOrderItem[];
}

// ========== HIS 库存调整 ==========

export interface HisAdjustStockRequest {
  quantity: number;
  adjustType: 'increase' | 'decrease' | 'set';
  operator?: string;
  remark?: string;
}

// ========== HIS 全局患者搜索 ==========

export interface PatientSearchItem {
  id: string;
  patientNo: string;
  /** 门诊号 */
  outpatientNo?: string;
  /** 住院号 */
  inpatientNo?: string;
  name: string;
  gender: string;
  age: string;
  birthDate?: string;
  phone: string;
  idCard?: string;
  address: string;
  department?: string;
  diagnosis?: string;
  bedNo?: string;
  patientType: string;
  status: string;
}

export interface PatientSearchResponse {
  items: PatientSearchItem[];
  total: number;
  page: number;
  pageSize: number;
}

// ========== 患者同步（门诊→EMR） ==========

export interface SyncPatientRequest {
  patientNo: string;
  name: string;
  gender?: string;
  age?: string;
  phone?: string;
  idCard?: string;
  address?: string;
  department?: string;
  diagnosis?: string;
  occupation?: string;
  pastHistory?: string;
  patientType?: 'outpatient' | 'inpatient';
}

export interface SyncPatientResponse {
  id: string;
  patientNo: string;
  created: boolean;
}

// ========== HIS 患者 CRUD ==========

export interface PatientItem {
  id: string;
  patientNo: string;
  /** 全站患者主键，跨门诊/住院/病历统一绑定 */
  patientKey?: string;
  patient_key?: string;
  outpatientNo?: string;
  /** 该患者全部门诊号（每次门诊可新增一个） */
  outpatientNos?: string[];
  outpatient_nos?: string[];
  inpatientNo?: string;
  /** 该患者全部住院号（每次住院自动新增一个） */
  inpatientNos?: string[];
  inpatient_nos?: string[];
  admissions?: Array<{
    inpatientNo: string;
    admissionDate?: string;
    department?: string;
    bedNo?: string;
    status?: string;
    inpatientId?: string;
  }>;
  name: string;
  patientName?: string;
  gender?: string;
  age?: string;
  birthDate?: string;
  phone?: string;
  idCard?: string;
  address?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
  /** 上级医师（默认乐可） */
  superiorDoctor?: string;
  /** 主治医师 */
  attendingDoctor?: string;
  /** 管床医师 */
  primaryDoctor?: string;
  /** 科主任 */
  director?: string;
  /** 责任护士 */
  primaryNurse?: string;
  extra?: string | Record<string, unknown>;
  patientType?: string;
  status?: string;
  admissionDate?: string;
  createdAt?: string;
}

export interface PatientListResponse {
  items: PatientItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreatePatientRequest {
  patientNo?: string;
  patientKey?: string;
  outpatientNo?: string;
  /** 可一次录入多个门诊号 */
  outpatientNos?: string[];
  inpatientNo?: string;
  /** 可一次录入多个住院号；新住院由服务端自动追加 */
  inpatientNos?: string[];
  name: string;
  gender?: string;
  age?: string;
  birthDate?: string;
  phone?: string;
  idCard?: string;
  address?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
  /** 上级医师（默认乐可） */
  superiorDoctor?: string;
  /** 主治医师 */
  attendingDoctor?: string;
  /** 管床医师 */
  primaryDoctor?: string;
  /** 科主任 */
  director?: string;
  /** 责任护士 */
  primaryNurse?: string;
  extra?: string | Record<string, unknown>;
  patientType?: string;
  status?: string;
  admissionDate?: string;
}

export interface UpdatePatientRequest {
  patientNo?: string;
  patientKey?: string;
  outpatientNo?: string;
  outpatientNos?: string[];
  inpatientNo?: string;
  inpatientNos?: string[];
  name?: string;
  gender?: string;
  age?: string;
  birthDate?: string;
  phone?: string;
  idCard?: string;
  address?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
  /** 上级医师（默认乐可） */
  superiorDoctor?: string;
  /** 主治医师 */
  attendingDoctor?: string;
  /** 管床医师 */
  primaryDoctor?: string;
  /** 科主任 */
  director?: string;
  /** 责任护士 */
  primaryNurse?: string;
  extra?: string | Record<string, unknown>;
  patientType?: string;
  status?: string;
  admissionDate?: string;
}

// ========== HIS 入院申请 ==========

export interface HisAdmissionRequest {
  id: string;
  requestNo: string;
  patientId: string;
  patientName: string;
  gender?: string;
  age?: string;
  phone?: string;
  fromDepartmentId?: string;
  fromDepartment?: string;
  toDepartmentId: string;
  toDepartment?: string;
  admittingDoctor?: string;
  admittingDoctorId?: string;
  admissionReason?: string;
  preliminaryDiagnosis?: string;
  status: 'pending' | 'confirmed' | 'rejected';
  clinicRecordId?: string;
  priority?: string;
  createdAt: string;
}

export interface CreateHisAdmissionRequestRequest {
  patientId: string;
  patientName: string;
  gender?: string;
  age?: string;
  phone?: string;
  fromDepartmentId?: string;
  fromDepartment?: string;
  toDepartmentId: string;
  toDepartment?: string;
  admittingDoctor?: string;
  admittingDoctorId?: string;
  admissionReason?: string;
  preliminaryDiagnosis?: string;
  clinicRecordId?: string;
  priority?: string;
  bedId?: string;
}

export interface HisAdmissionRequestListResponse {
  items: HisAdmissionRequest[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ExamItem {
  id: string;
  name: string;
  code: string;
  category: string;
  type: 'lab' | 'imaging';
  price: number;
  unit?: string;
  specimen?: string;
  description?: string;
  subCategory?: string;
  aliases?: string[];
}

export interface ExamItemListResponse {
  items: ExamItem[];
  total: number;
  categories: string[];
}

// ========== 手术操作字典（ICD-9-CM-3）==========

export interface SurgeryItem {
  id: string;
  name: string;
  icd9Code: string;
  chapter: string;
  chapterCode: string;
  system: string;
  grade: '一级' | '二级' | '三级' | '四级';
  price?: number;
  aliases?: string[];
}

export interface SurgeryItemListResponse {
  items: SurgeryItem[];
  total: number;
  chapters: { chapter: string; chapterCode: string; count: number }[];
  grades: string[];
}

// ========== 医疗服务收费项目字典 ==========

export interface FeeItem {
  id: string;
  name: string;
  code: string;
  category: string;
  price: number;
  unit: string;
  grade?: string;
}

export interface FeeItemListResponse {
  items: FeeItem[];
  total: number;
  categories: string[];
}

// ========== 住院证（住院单） ==========

export interface HospitalCertificate {
  id: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPersonPhone?: string;
  preliminaryDiagnosis?: string;
  appointmentDepartment?: string;
  appointmentWard?: string;
  appointmentBed?: string;
  outpatientDate?: string;
  condition?: 'normal' | 'urgent' | 'critical';
  isDaycare?: boolean;
  greenChannel?: boolean;
  depositAmount?: number;
  applyDepartment?: string;
  prescribingDoctorId?: string;
  prescribingDoctorName?: string;
  doctorSignature?: string;
  registrationNo: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHospitalCertificateRequest {
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPersonPhone?: string;
  preliminaryDiagnosis?: string;
  appointmentDepartment?: string;
  appointmentWard?: string;
  appointmentBed?: string;
  outpatientDate?: string;
  condition?: 'normal' | 'urgent' | 'critical';
  isDaycare?: boolean;
  greenChannel?: boolean;
  depositAmount?: number;
  applyDepartment?: string;
  prescribingDoctorId?: string;
  prescribingDoctorName?: string;
  doctorSignature?: string;
}

export interface UpdateHospitalCertificateRequest {
  patientName?: string;
  patientGender?: string;
  patientAge?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPersonPhone?: string;
  preliminaryDiagnosis?: string;
  appointmentDepartment?: string;
  appointmentWard?: string;
  appointmentBed?: string;
  outpatientDate?: string;
  condition?: 'normal' | 'urgent' | 'critical';
  isDaycare?: boolean;
  greenChannel?: boolean;
  depositAmount?: number;
  applyDepartment?: string;
  prescribingDoctorId?: string;
  prescribingDoctorName?: string;
  doctorSignature?: string;
}

export interface HospitalCertificateListResponse {
  items: HospitalCertificate[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HospitalCertificateListParams {
  page: number;
  pageSize: number;
  patientName?: string;
  department?: string;
  clinicRecordId?: string;
}

// ========== HIS 文书记录汇总 ==========

export const DOCUMENT_RECORD_TYPES = [
  'certificate',
  'examination',
  'surgery',
  'blood',
  'consultation',
  'prescription',
  'admission',
] as const;
export type DocumentRecordType = (typeof DOCUMENT_RECORD_TYPES)[number];
export const isDocumentRecordType = (v: string): v is DocumentRecordType =>
  (DOCUMENT_RECORD_TYPES as readonly string[]).includes(v);
export const DOCUMENT_RECORD_TYPE_LABELS: Record<DocumentRecordType, string> = {
  certificate: '诊断证明',
  examination: '检查申请单',
  surgery: '手术申请单',
  blood: '输血申请单',
  consultation: '会诊申请单',
  prescription: '处方',
  admission: '入院申请单',
};

export interface DocumentRecordItem {
  id: string;
  type: DocumentRecordType;
  typeName: string;
  patientName: string;
  department?: string;
  doctorName?: string;
  registrationNo?: string;
  diagnosis?: string;
  createdAt: string;
}

export interface ListDocumentRecordsRequest {
  page: number;
  pageSize: number;
  type?: DocumentRecordType;
  patientName?: string;
  startDate?: string;
  endDate?: string;
}

export interface ListDocumentRecordsResponse {
  items: DocumentRecordItem[];
  total: number;
  page: number;
  pageSize: number;
}

// ========== HIS 处方主表（数据流通核心）==========

export type HisPrescriptionStatus =
  | 'draft'
  | 'pending_payment'
  | 'paid'
  | 'pending_dispense'
  | 'dispensed'
  | 'cancelled';

export type HisPrescriptionType = 'outpatient' | 'inpatient' | 'emergency';

export interface HisPrescriptionItem {
  id: string;
  prescriptionId: string;
  drugKey?: string;
  drugName: string;
  specLabel?: string;
  dosage?: string;
  frequency?: string;
  route?: string;
  quantity: number;
  unit?: string;
  unitPrice?: number;
  subtotal?: number;
  durationDays?: number;
  remark?: string;
  sortOrder?: number;
}

export interface HisPrescription {
  id: string;
  prescriptionNo: string;
  prescriptionType: HisPrescriptionType;
  clinicRecordId?: string;
  inpatientId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  patientNo?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  department?: string;
  diagnosis?: string;
  bedNo?: string;
  prescribingDoctor?: string;
  totalAmount: number;
  status: HisPrescriptionStatus;
  billingStatus: 'unbilled' | 'billed' | 'paid' | 'refunded';
  paidAt?: string;
  cashierName?: string;
  paymentMethod?: string;
  dispensedAt?: string;
  pharmacistName?: string;
  remark?: string;
  items?: HisPrescriptionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateHisPrescriptionRequest {
  prescriptionType: HisPrescriptionType;
  clinicRecordId?: string;
  inpatientId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  patientNo?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  department?: string;
  diagnosis?: string;
  bedNo?: string;
  prescribingDoctor?: string;
  items: Omit<HisPrescriptionItem, 'id' | 'prescriptionId'>[];
  remark?: string;
  autoSendToPayment?: boolean;
}

export interface UpdateHisPrescriptionRequest {
  diagnosis?: string;
  prescribingDoctor?: string;
  items?: Omit<HisPrescriptionItem, 'id' | 'prescriptionId'>[];
  remark?: string;
}

export interface HisPrescriptionListParams {
  page: number;
  pageSize: number;
  status?: HisPrescriptionStatus;
  billingStatus?: string;
  patientName?: string;
  department?: string;
  prescriptionType?: HisPrescriptionType;
  keyword?: string;
}

export interface HisPrescriptionListResponse {
  items: HisPrescription[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SendPrescriptionToPaymentRequest {
  prescriptionIds: string[];
}

export interface ConfirmPrescriptionPaymentRequest {
  prescriptionIds: string[];
  paymentMethod?: string;
  cashierName?: string;
  autoSendToPharmacy?: boolean;
}

export interface DispensePrescriptionRequest {
  prescriptionId: string;
  pharmacistName?: string;
}

// ========== HIS 检查/检验申请（扩展状态）==========

export interface SendExamToPaymentRequest {
  examRequestIds: string[];
}

export interface ConfirmExamPaymentRequest {
  examRequestIds: string[];
  paymentMethod?: string;
  cashierName?: string;
}

// ========== HIS 手术申请 ==========

export type HisSurgeryStatus =
  | 'draft'
  | 'pending_dept_approval'
  | 'dept_approved'
  | 'pending_anesthesia'
  | 'approved'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type HisSurgeryLevel = 'level_1' | 'level_2' | 'level_3' | 'level_4';
export type HisSurgeryType = 'elective' | 'emergency';

export interface SurgeryItemDto {
  name: string;
  code?: string;
  level?: string;
  type?: string;
}

export interface HisSurgeryRequest {
  id: string;
  requestNo: string;
  inpatientId?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  surgeryDepartment?: string;
  ward?: string;
  bedNo?: string;
  surgeryName: string;
  surgeryLevel: HisSurgeryLevel;
  surgeryType: HisSurgeryType;
  surgerySite?: string;
  surgeryPosition?: string;
  incisionType?: string;
  needIcu?: string;
  bloodPreparation?: string;
  bloodAmount?: string;
  bloodLoss?: string;
  skinTest?: string;
  isDaySurgery?: string;
  patientCondition?: string;
  surgeryPurpose?: string;
  anesthesiaType?: string;
  diagnosis?: string;
  indication?: string;
  surgeonName?: string;
  assistantName?: string;
  secondAssistantName?: string;
  anesthesiologistName?: string;
  scrubNurse?: string;
  circulatingNurse?: string;
  scheduledDate?: string;
  estimatedDuration?: string;
  scheduledTime?: string;
  operatingRoom?: string;
  status: HisSurgeryStatus;
  deptApprover?: string;
  deptApprovedAt?: string;
  deptApprovalOpinion?: string;
  anesthesiaApprover?: string;
  anesthesiaApprovedAt?: string;
  anesthesiaOpinion?: string;
  applicantSignerName?: string;
  applicantSignImageKey?: string;
  applicantSignedAt?: string;
  deptApproverSignerName?: string;
  deptApproverSignImageKey?: string;
  deptApproverSignedAt?: string;
  anesthesiaApproverSignerName?: string;
  anesthesiaApproverSignImageKey?: string;
  anesthesiaApproverSignedAt?: string;
  medicalRecordNo?: string;
  allergies?: string;
  pastHistory?: string;
  pastSurgeryHistory?: string;
  comorbidities?: string;
  surgeryCode?: string;
  surgeryItems?: SurgeryItemDto[];
  implants?: string;
  preoperativeMeds?: string;
  preoperativePrep?: string;
  anesthesiaRequirements?: string;
  intraoperativeRequirements?: string;
  postoperativeNotes?: string;
  specialNotes?: string;
  actualStartTime?: string;
  actualEndTime?: string;
  surgerySummary?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHisSurgeryRequestRequest {
  inpatientId?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  surgeryDepartment?: string;
  ward?: string;
  bedNo?: string;
  surgeryName: string;
  surgeryLevel?: HisSurgeryLevel;
  surgeryType?: HisSurgeryType;
  surgeryCode?: string;
  surgeryItems?: SurgeryItemDto[];
  surgerySite?: string;
  surgeryPosition?: string;
  incisionType?: string;
  needIcu?: string;
  bloodPreparation?: string;
  bloodAmount?: string;
  bloodLoss?: string;
  skinTest?: string;
  isDaySurgery?: string;
  patientCondition?: string;
  surgeryPurpose?: string;
  anesthesiaType?: string;
  diagnosis?: string;
  indication?: string;
  surgeonName?: string;
  assistantName?: string;
  secondAssistantName?: string;
  anesthesiologistName?: string;
  scrubNurse?: string;
  circulatingNurse?: string;
  scheduledDate?: string;
  estimatedDuration?: string;
  scheduledTime?: string;
  operatingRoom?: string;
  medicalRecordNo?: string;
  allergies?: string;
  pastHistory?: string;
  pastSurgeryHistory?: string;
  comorbidities?: string;
  implants?: string;
  preoperativeMeds?: string;
  preoperativePrep?: string;
  anesthesiaRequirements?: string;
  intraoperativeRequirements?: string;
  postoperativeNotes?: string;
  specialNotes?: string;
  deptApprovalOpinion?: string;
  directorOpinion?: string;
  anesthesiaOpinion?: string;
  applicantSignerName?: string;
  applicantSignImageKey?: string;
  applicantSignedAt?: string;
  deptApproverSignerName?: string;
  deptApproverSignImageKey?: string;
  deptApproverSignedAt?: string;
  anesthesiaApproverSignerName?: string;
  anesthesiaApproverSignImageKey?: string;
  anesthesiaApproverSignedAt?: string;
  requestNo?: string;
  remark?: string;
  autoSubmit?: boolean;
  /** 本地 JSON 数据源没有服务端默认值时，由前端显式落草稿状态，避免列表状态为空 */
  status?: HisSurgeryStatus;
}

export interface UpdateHisSurgeryRequestRequest {
  inpatientId?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  patientName?: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  surgeryDepartment?: string;
  ward?: string;
  bedNo?: string;
  surgeryName?: string;
  surgeryLevel?: HisSurgeryLevel;
  surgeryType?: HisSurgeryType;
  surgeryCode?: string;
  surgeryItems?: SurgeryItemDto[];
  surgerySite?: string;
  surgeryPosition?: string;
  incisionType?: string;
  needIcu?: string;
  bloodPreparation?: string;
  bloodAmount?: string;
  bloodLoss?: string;
  skinTest?: string;
  isDaySurgery?: string;
  patientCondition?: string;
  surgeryPurpose?: string;
  anesthesiaType?: string;
  diagnosis?: string;
  indication?: string;
  surgeonName?: string;
  assistantName?: string;
  secondAssistantName?: string;
  anesthesiologistName?: string;
  scrubNurse?: string;
  circulatingNurse?: string;
  scheduledDate?: string;
  estimatedDuration?: string;
  scheduledTime?: string;
  operatingRoom?: string;
  medicalRecordNo?: string;
  allergies?: string;
  pastHistory?: string;
  pastSurgeryHistory?: string;
  comorbidities?: string;
  implants?: string;
  preoperativeMeds?: string;
  preoperativePrep?: string;
  anesthesiaRequirements?: string;
  intraoperativeRequirements?: string;
  postoperativeNotes?: string;
  specialNotes?: string;
  deptApprovalOpinion?: string;
  directorOpinion?: string;
  anesthesiaOpinion?: string;
  applicantSignerName?: string;
  applicantSignImageKey?: string;
  applicantSignedAt?: string;
  deptApproverSignerName?: string;
  deptApproverSignImageKey?: string;
  deptApproverSignedAt?: string;
  anesthesiaApproverSignerName?: string;
  anesthesiaApproverSignImageKey?: string;
  anesthesiaApproverSignedAt?: string;
  requestNo?: string;
  remark?: string;
}

export interface HisSurgeryRequestListParams {
  page: number;
  pageSize: number;
  status?: HisSurgeryStatus;
  patientName?: string;
  department?: string;
  scheduledDate?: string;
  keyword?: string;
}

export interface HisSurgeryRequestListResponse {
  items: HisSurgeryRequest[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApproveSurgeryRequestRequest {
  approvalType: 'department' | 'anesthesia';
  approverName: string;
  opinion?: string;
  approved: boolean;
  approvedAt?: string;
}

export interface ScheduleSurgeryRequest {
  scheduledDate: string;
  scheduledTime: string;
  operatingRoom?: string;
  anesthesiologistName?: string;
}

export interface CompleteSurgeryRequest {
  actualStartTime: string;
  actualEndTime: string;
  surgerySummary: string;
}

// ========== HIS 输血申请 ==========

export type HisBloodRequestStatus =
  | 'draft'
  | 'pending_audit'
  | 'approved'
  | 'rejected'
  | 'issued'
  | 'transfused'
  | 'cancelled';

export type HisBloodComponentType =
  | 'whole_blood'
  | 'rbc'
  | 'platelet'
  | 'plasma'
  | 'cryoprecipitate';

export interface HisBloodRequest {
  id: string;
  requestNo: string;
  inpatientId?: string;
  inpatientNo?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  bloodType?: string;
  rhType?: string;
  bloodComponent: HisBloodComponentType;
  quantity: number;
  unit: string;
  indication?: string;
  hemoglobin?: string;
  requestingDoctor?: string;
  status: HisBloodRequestStatus;
  auditDoctor?: string;
  auditOpinion?: string;
  auditedAt?: string;
  issuedAt?: string;
  issuedBy?: string;
  bloodBagNo?: string;
  transfusedAt?: string;
  transfusedBy?: string;
  transfusionReaction?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHisBloodRequestRequest {
  inpatientId?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  bloodType?: string;
  rhType?: string;
  bloodComponent: HisBloodComponentType;
  quantity: number;
  unit?: string;
  indication?: string;
  hemoglobin?: string;
  requestingDoctor?: string;
  remark?: string;
  autoSubmit?: boolean;
}

export interface UpdateHisBloodRequestRequest {
  bloodComponent?: HisBloodComponentType;
  quantity?: number;
  unit?: string;
  indication?: string;
  hemoglobin?: string;
  bloodType?: string;
  rhType?: string;
  remark?: string;
}

export interface HisBloodRequestListParams {
  page: number;
  pageSize: number;
  status?: HisBloodRequestStatus;
  patientName?: string;
  department?: string;
  keyword?: string;
}

export interface HisBloodRequestListResponse {
  items: HisBloodRequest[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AuditBloodRequestRequest {
  auditDoctor: string;
  auditOpinion?: string;
  approved: boolean;
}

export interface IssueBloodRequestRequest {
  issuedBy: string;
  bloodBagNo?: string;
}

export interface TransfuseBloodRequestRequest {
  transfusedBy: string;
  transfusionReaction?: string;
}

// ========== HIS 会诊申请 ==========

export type HisConsultationStatus =
  | 'draft'
  | 'pending_reply'
  | 'replied'
  | 'cancelled';

export type HisConsultationType =
  | 'general'
  | 'specialty'
  | 'emergency'
  | 'mdt'
  | 'remote';

export interface HisConsultation {
  id: string;
  requestNo: string;
  consultationType: HisConsultationType;
  inpatientId?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  fromDepartment?: string;
  toDepartment?: string;
  diagnosis?: string;
  consultationReason?: string;
  conditionSummary?: string;
  requestingDoctor?: string;
  status: HisConsultationStatus;
  consultantDoctor?: string;
  replyContent?: string;
  repliedAt?: string;
  consultationDate?: string;
  consultationTime?: string;
  consultationPlace?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHisConsultationRequest {
  consultationType?: HisConsultationType;
  inpatientId?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  fromDepartment?: string;
  toDepartment: string;
  diagnosis?: string;
  consultationReason: string;
  conditionSummary?: string;
  requestingDoctor?: string;
  consultationDate?: string;
  consultationTime?: string;
  consultationPlace?: string;
  remark?: string;
  autoSubmit?: boolean;
}

export interface UpdateHisConsultationRequest {
  consultationType?: HisConsultationType;
  toDepartment?: string;
  diagnosis?: string;
  consultationReason?: string;
  conditionSummary?: string;
  consultationDate?: string;
  consultationTime?: string;
  consultationPlace?: string;
  remark?: string;
}

export interface HisConsultationListParams {
  page: number;
  pageSize: number;
  status?: HisConsultationStatus;
  patientName?: string;
  fromDepartment?: string;
  toDepartment?: string;
  keyword?: string;
}

export interface HisConsultationListResponse {
  items: HisConsultation[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ReplyConsultationRequest {
  consultantDoctor: string;
  replyContent: string;
}

// ========== 患者类型常量 ==========

export const PATIENT_TYPES = ['outpatient', 'inpatient'] as const;
export type PatientType = (typeof PATIENT_TYPES)[number];
export const isPatientType = (v: string): v is PatientType =>
  (PATIENT_TYPES as readonly string[]).includes(v);
export const PATIENT_TYPE_LABELS: Record<PatientType, string> = {
  outpatient: '门诊',
  inpatient: '住院',
};

// ========== 邮件模块 ==========

// --- 邮件模板构建参数 ---

export interface TemplateField {
  label: string;
  value: string;
}

export interface BuildTemplateParams {
  /** 文书标题 */
  title: string;
  /** 患者姓名 */
  patientName: string;
  /** 文书名称 */
  docName: string;
  /** 左侧信息表（标签-值对） */
  leftFields: TemplateField[];
  /** 右侧信息表（标签-值对） */
  rightFields: TemplateField[];
  /** 就诊科室（在科室/日期行展示） */
  department?: string;
  /** 就诊/申请日期（YYYY-MM-DD） */
  visitDate?: string;
  /** 查看完整单据 URL */
  viewUrl: string;
  /** 登录医院系统 URL */
  loginUrl: string;
  /** 发送时间 */
  sendTime: string;
  /** 文书图片 URL（可选，有则内嵌显示） */
  documentImageUrl?: string;
  /** 文书图片下载链接（可选） */
  documentDownloadUrl?: string;
}

// --- 邮件模板 ---

export interface EmailTemplate {
  id: string;
  docType: string;
  docName: string;
  subject: string;
  bodyHtml: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailTemplateListResponse {
  items: EmailTemplate[];
}

export interface CreateEmailTemplateRequest {
  docType: string;
  docName: string;
  subject: string;
  bodyHtml: string;
  isDefault?: boolean;
}

export interface UpdateEmailTemplateRequest {
  subject?: string;
  bodyHtml?: string;
  docName?: string;
  isDefault?: boolean;
}

export interface TestEmailSendRequest {
  recipient: string;
  data: Record<string, string>;
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  logId?: string;
  error?: string;
}

/** 手动发送文书邮件请求 */
export interface SendDocEmailRequest {
  recipientEmail: string;
  subject?: string;
  body?: string;
  attachDocument?: boolean;
  /** 前端截图的 base64 data URL，attachDocument 为 true 时可用 */
  imageBase64?: string;
  /** 网页正文 HTML；传入后优先于纯文本 body */
  html?: string;
}

export interface SmtpConfigStatus {
  configured: boolean;
  host?: string;
  port?: number;
  user?: string;
  secure?: boolean;
}

export interface EmailConfigStatus {
  configured: boolean;
  host: string;
  port: number;
  user: string;
  secure: boolean;
}

// --- 发送记录 ---

export const EMAIL_LOG_STATUSES = ['pending', 'sent', 'failed', 'skipped'] as const;
export type EmailLogStatus = (typeof EMAIL_LOG_STATUSES)[number];
export const isEmailLogStatus = (v: string): v is EmailLogStatus =>
  (EMAIL_LOG_STATUSES as readonly string[]).includes(v);
export const EMAIL_LOG_STATUS_LABELS: Record<EmailLogStatus, string> = {
  pending: '待发送',
  sent: '已发送',
  failed: '发送失败',
  skipped: '已跳过',
};

export interface EmailSendLog {
  id: string;
  recipientEmail: string;
  patientId?: string;
  patientName?: string;
  documentType: string;
  recordId?: string;
  recordNo?: string;
  subject: string;
  status: EmailLogStatus;
  errorMessage?: string;
  messageId?: string;
  patientKey?: string;
  trigger: string;
  retryCount: number;
  ruleId?: string;
  templateId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailLogListParams {
  page: number;
  pageSize: number;
  documentType?: string;
  status?: EmailLogStatus;
  recipientEmail?: string;
}

export interface EmailLogListResponse {
  items: EmailSendLog[];
  total: number;
  page: number;
  pageSize: number;
}

// --- 患者联系邮箱 ---

export interface PatientEmailItem {
  patientKey: string;
  name: string;
  gender?: string;
  age?: string;
  phone?: string;
  email?: string;
}

export interface PatientEmailListParams {
  page: number;
  pageSize: number;
  patientName?: string;
}

export interface PatientEmailListResponse {
  items: PatientEmailItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UpsertPatientEmailRequest {
  patientKey: string;
  email: string;
  name?: string;
  gender?: string;
  age?: string;
  phone?: string;
}

// --- 自动发送规则 ---

export interface EmailRule {
  id: string;
  docType: string;
  docName: string;
  enabled: boolean;
  triggerMode: string;
  recipientSource: string;
  attachPdf: boolean;
  retryCount: number;
  retryInterval: number;
  fallbackGuardian: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailRuleListResponse {
  items: EmailRule[];
}

export interface UpdateEmailRuleRequest {
  enabled?: boolean;
  recipientSource?: string;
  triggerMode?: string;
  attachPdf?: boolean;
  retryCount?: number;
  retryInterval?: number;
  fallbackGuardian?: boolean;
}

// ==== Custom Diagnoses (自定义诊断) ====

export interface CustomDiagnosis {
  id: string;
  name: string;
  department?: string;
  /** 自定义诊断的 ICD 编码（可空，由基础数据-诊断字典维护） */
  code?: string;
  /** 添加人（医生）账号 id；后台数据管理里据此显示"谁加的" */
  createdBy?: string;
  /** 添加人姓名（服务端按账号解析后的中文名） */
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListCustomDiagnosesResponse {
  items: CustomDiagnosis[];
}

export interface CreateCustomDiagnosisRequest {
  name: string;
  department?: string;
  code?: string;
  /** 添加医生姓名（前端当前登录医生，写入「添加医生」列） */
  createdByName?: string;
}

export interface UpdateCustomDiagnosisRequest {
  name?: string;
  department?: string;
  code?: string;
}

// ========== 双端同步（shared）实体类型 ==========

export type SharedEntityKind =
  | 'patient'
  | 'clinic_record'
  | 'assessment'
  | 'emr_document'
  | 'template';

export const SHARED_ENTITY_KINDS: SharedEntityKind[] = [
  'patient',
  'clinic_record',
  'assessment',
  'emr_document',
  'template',
];

export interface SharedPatient {
  id: string;
  patientKey: string;
  name: string;
  gender?: string;
  age?: string;
  phone?: string;
  email?: string;
  idCard?: string;
  outpatientNos: string[];
  inpatientNos: string[];
  extra: Record<string, unknown> | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SharedClinicRecord {
  id: string;
  recordNo: string;
  patientName: string;
  gender?: string;
  age?: string;
  phone?: string;
  department?: string;
  visitDate?: string;
  chiefComplaint?: string;
  presentIllness?: string;
  pastHistory?: string;
  personalHistory?: string;
  familyHistory?: string;
  physicalExam: Record<string, unknown> | null;
  auxiliaryExam?: string;
  diagnoses: Record<string, unknown>[] | null;
  nonDrugTreatment?: string;
  healthEducation?: string;
  prescriptions: Record<string, unknown>[] | null;
  doctorName?: string;
  treatmentPlan: Record<string, unknown>[] | null;
  visitMethod?: string;
  cooperation?: string;
  occupation?: string;
  ethnicity?: string;
  nativePlace?: string;
  address?: string;
  education?: string;
  preliminaryImpressions: Record<string, unknown>[] | null;
  auxiliaryExamSpecialtyExams: Record<string, unknown>[] | null;
  qcStatus: string;
  qcComment?: string;
  patientId: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SharedAssessment {
  id: string;
  scaleKey: string;
  scaleName: string;
  userName: string;
  gender: string;
  age: string;
  isAnonymous: boolean;
  answers: Record<string, unknown>[];
  totalScore: number | null;
  factorScores: Record<string, unknown> | null;
  resultLevel: string | null;
  resultDiagnosis?: string;
  resultSuggestion?: string;
  reliability: Record<string, unknown> | null;
  durationMs: number | null;
  education?: string;
  maritalStatus?: string;
  clinicRecordId: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SharedEmrDocument {
  id: string;
  docId: string;
  docName: string;
  patientId: string | null;
  patientName: string | null;
  formData: Record<string, unknown> | null;
  richHtml: string | null;
  doctorName: string | null;
  doctorSigned: boolean;
  status: string;
  qcStatus: string;
  qcComment: string | null;
  qcReviewer: string | null;
  qcReviewedAt: string | null;
  patientKey: string | null;
  mrNo: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SharedTemplate {
  id: string;
  key: string;
  name: string;
  category: string;
  type: 'clinic' | 'emr';
}

export interface SharedHealthResponse {
  ok: boolean;
  version: string;
}

export interface SharedSnapshotResponse {
  serverTime: string;
  patients: SharedPatient[];
  clinicRecords: SharedClinicRecord[];
  assessments: SharedAssessment[];
  emrDocuments: SharedEmrDocument[];
  templates: SharedTemplate[];
}

export interface SharedListPatientsResponse {
  items: SharedPatient[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SharedListClinicRecordsResponse {
  items: SharedClinicRecord[];
}

export interface SharedListAssessmentsResponse {
  items: SharedAssessment[];
}

export interface SharedListEmrDocumentsResponse {
  items: SharedEmrDocument[];
}

export interface SharedListTemplatesResponse {
  items: SharedTemplate[];
}

export interface SharedPushBatchEntity {
  kind: SharedEntityKind;
  id: string;
  updatedAt: string;
  data: Record<string, unknown>;
}

export interface SharedPushBatchRequest {
  entities: SharedPushBatchEntity[];
}

export interface SharedPushBatchResult {
  kind: SharedEntityKind;
  id: string;
  status: 'applied' | 'conflict' | 'error';
  message?: string;
  latest?: Record<string, unknown>;
}

export interface SharedPushBatchResponse {
  results: SharedPushBatchResult[];
  serverTime: string;
}

export interface SharedApiToken {
  id: string;
  name: string;
  isActive: boolean;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface SharedCreateTokenResponse {
  token: SharedApiToken & { tokenValue: string };
}

export interface SharedListTokensResponse {
  items: SharedApiToken[];
}


