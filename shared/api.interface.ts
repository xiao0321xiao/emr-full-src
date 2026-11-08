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
  totalScore: number;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  symptomDescription?: string;
  reliability: ReliabilityResult | null;
  durationMs: number;
  createdAt: string;
}

export interface ReliabilityResult {
  score: number;
  level: 'high' | 'medium' | 'low';
  avgTimePerQuestion: number;
  patternConsistency: number;
  straightLineDetected: boolean;
  details: string;
}

export interface CreateAssessmentRequest {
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
  patientId?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
}

export interface CreateAssessmentResponse {
  id: string;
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
  totalScore: number;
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
  patientKey?: string;
  mrNo?: string;
  formData: Record<string, string | string[]>;
  doctorName?: string;
  doctorSigned: boolean;
  status: DocRecordStatus;
  qcStatus: QcDocStatus;
  qcComment?: string;
  qcReviewer?: string;
  qcReviewedAt?: string;
  qcScore?: number;
  qcLevel?: string;
  qcSuggestions?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export const QC_DOC_STATUSES = ['pending', 'reviewing', 'approved', 'rejected'] as const;
export type QcDocStatus = (typeof QC_DOC_STATUSES)[number];
export const isQcDocStatus = (v: string): v is QcDocStatus =>
  (QC_DOC_STATUSES as readonly string[]).includes(v);
export const QC_DOC_STATUS_LABELS: Record<QcDocStatus, string> = {
  pending: '待质控',
  reviewing: '质控中',
  approved: '已通过',
  rejected: '已退回',
};

export interface ListDocRecordsParams {
  patientId?: string;
  patientKey?: string;
  docId?: string;
}

export interface ListDocRecordsResponse {
  items: DocRecord[];
}

export interface CreateDocRecordRequest {
  docId: string;
  docName: string;
  patientId?: string;
  patientName?: string;
  patientKey?: string;
  mrNo?: string;
  formData: Record<string, string | string[]>;
  doctorName?: string;
  doctorSigned?: boolean;
  status?: DocRecordStatus;
  qcStatus?: QcDocStatus;
}

export interface CreateDocRecordResponse {
  id: string;
}

export interface UpdateDocRecordRequest {
  docName?: string;
  patientId?: string;
  patientName?: string;
  patientKey?: string;
  mrNo?: string;
  formData?: Record<string, string | string[]>;
  doctorName?: string;
  doctorSigned?: boolean;
  status?: DocRecordStatus;
  qcStatus?: QcDocStatus;
  qcComment?: string;
  qcReviewer?: string;
  qcReviewedAt?: string;
  qcScore?: number;
  qcLevel?: string;
  qcSuggestions?: string;
}

export interface EmrQcListParams {
  page: number;
  pageSize: number;
  status?: QcDocStatus;
  keyword?: string;
  doctorName?: string;
}

export interface EmrQcListResponse {
  items: DocRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface EmrQcApproveRequest {
  comment?: string;
  qcScore?: number;
  qcLevel?: string;
  qcSuggestions?: string;
  qcDoctor?: string;
  qcTime?: string;
}

export interface EmrQcRejectRequest {
  comment: string;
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
  createdAt: string;
}

export interface PatientMaster {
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
  extra?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface PatientMatchRequest {
  name?: string;
  gender?: string;
  age?: string;
  phone?: string;
  idCard?: string;
  outpatientNo?: string;
  inpatientNo?: string;
}

export interface PatientMatchResponse {
  patient: PatientMaster | null;
  matched: boolean;
  matchReason: string;
}

export interface PatientCreateRequest {
  name: string;
  gender?: string;
  age?: string;
  phone?: string;
  email?: string;
  idCard?: string;
  outpatientNo?: string;
  inpatientNo?: string;
}

export interface UpdatePatientEmailRequest {
  email: string;
}

export interface PatientHistoryItem {
  id: string;
  docId: string;
  docName: string;
  docCategory: string;
  mrNo?: string;
  patientName?: string;
  doctorName?: string;
  status: string;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PatientHistoryResponse {
  patient: PatientMaster;
  items: PatientHistoryItem[];
}

export interface PatientReassignRequest {
  recordId: string;
  oldPatientKey: string;
  newPatientKey: string;
  remark?: string;
}

export interface PatientReassignLog {
  id: string;
  recordId: string;
  docId?: string;
  docName?: string;
  oldPatientKey: string;
  newPatientKey: string;
  operator?: string;
  remark?: string;
  createdAt: string;
}

export interface MrNoGenerateResponse {
  mrNo: string;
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

export interface AdminUserAccountItem {
  id: string;
  username: string;
  realName?: string;
  role: string[];
  isActive: boolean;
  createdAt: string;
}

export interface AdminUserAccountListResponse {
  items: AdminUserAccountItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateAdminUserRequest {
  username: string;
  password: string;
  realName?: string;
  role?: string[];
}

export interface UpdateAdminPasswordRequest {
  newPassword: string;
}

export interface UpdateAdminStatusRequest {
  isActive: boolean;
}

export interface BusinessUserAccountItem {
  id: string;
  username: string;
  realName?: string;
  role: string[];
  department?: string;
  title?: string;
  empNo?: string;
  isActive: boolean;
  createdAt: string;
}

export interface BusinessUserAccountListResponse {
  items: BusinessUserAccountItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateBusinessUserRequest {
  username: string;
  password: string;
  realName?: string;
  role: string[];
  department?: string;
  title?: string;
  empNo?: string;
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
   role?: string[];
   name?: string;
   department?: string;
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
  displayName?: string;
  name?: string;
  episodeType?: string;
  severity?: string;
  subtype?: string;
  course?: string;
  specifiers?: string[];
  icd10?: string;
  icd11?: string;
  customIcd10?: string;
  customName?: string;
  isSuspected?: boolean;
}

export interface ClinicPreliminaryImpressionItem {
  diseaseKey: string;
  diseaseName: string;
  suspected: boolean;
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
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  idCard?: string;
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
  familyHistory?: string;
  physicalExam?: ClinicPhysicalExam;
  auxiliaryExam?: string;
  auxiliaryExamScales?: string[];
  auxiliaryExamSpecialtyExams?: ClinicSpecialtyExamItem[];
  diagnoses?: ClinicDiagnosisItem[];
  preliminaryDiagnoses?: ClinicDiagnosisItem[];
  preliminaryImpressions?: ClinicPreliminaryImpressionItem[];
  treatmentPlan?: ClinicTreatmentItem[];
  nonDrugTreatment?: string;
  healthEducation?: string;
  prescriptions?: ClinicPrescriptionItem[];
  doctorName?: string;
  signatureHidden?: string[];
  qcStatus?: 'pending' | 'approved' | 'rejected';
  qcComment?: string;
  qcReviewedAt?: string;
  qcReviewer?: string;
  userId?: string;
  status?: string;
  doctorSigned?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateClinicRecordRequest {
  recordNo: string;
  patientKey?: string;
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  email?: string;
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
  auxiliaryExamScales?: string[];
  auxiliaryExamSpecialtyExams?: ClinicSpecialtyExamItem[];
  diagnoses: ClinicDiagnosisItem[];
  preliminaryDiagnoses?: ClinicDiagnosisItem[];
  preliminaryImpressions?: ClinicPreliminaryImpressionItem[];
  treatmentPlan: ClinicTreatmentItem[];
  nonDrugTreatment: string;
  healthEducation: string;
  prescriptions: ClinicPrescriptionItem[];
  doctorName: string;
  signatureHidden?: string[];
}

export interface UpdateClinicRecordRequest {
  patientKey?: string;
  patientName?: string;
  gender?: string;
  age?: string;
  phone?: string;
  email?: string;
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
}

export interface ClinicRecordListResponse {
  items: ClinicRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UnifiedQcRecord {
  id: string;
  recordType: 'clinic' | 'emr';
  recordNo?: string;
  docName?: string;
  patientName: string;
  gender?: string;
  age?: string;
  department?: string;
  doctorName?: string;
  qcStatus: string;
  qcComment?: string;
  qcReviewer?: string;
  qcReviewedAt?: string;
  submitTime: string;
}

export interface UnifiedQcListResponse {
  items: UnifiedQcRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ClinicRecordListParams {
  page: number;
  pageSize: number;
  patientName?: string;
  patientKey?: string;
  department?: string;
}

export interface BatchDeleteClinicRecordsRequest {
  ids: string[];
}

export interface BatchDeleteClinicRecordsResponse {
  deletedCount: number;
}

// ========== 质控相关 ==========

export const QC_STATUS_VALUES = ['pending', 'approved', 'rejected'] as const;
export type QcStatus = (typeof QC_STATUS_VALUES)[number];
export const isQcStatus = (v: string): v is QcStatus =>
  (QC_STATUS_VALUES as readonly string[]).includes(v);
export const QC_STATUS_LABELS: Record<QcStatus, string> = {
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

export interface HisWard {
  deptId: string;
  deptName: string;
  ward: string;
  bedCount: number;
}

export interface HisWardListResponse {
  items: HisWard[];
  total: number;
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

export interface ProgressNoteDetail {
  id: string;
  noteType: string;
  title: string;
  content: string;
  doctorName?: string;
  noteTime: string;
  createdAt: string;
  updatedAt: string;
  patientName: string;
  gender?: string;
  age?: string;
  inpatientNo: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  admissionDate?: string;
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
  status: 'pending' | 'active' | 'verified' | 'executed' | 'stopped' | 'cancelled';
  orderUrgency?: 'normal' | 'stat';
  billingStatus?: 'unbilled' | 'billed';
  pharmacyStatus?: 'none' | 'not_applicable' | 'pending_dispense' | 'dispensed';
  price?: number;
  doctorName?: string;
  nurseName?: string;
  executedAt?: string;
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
  email?: string;
  idCard?: string;
  address: string;
  department?: string;
  diagnosis?: string;
  patientType: string;
  status: string;
  createdAt?: string;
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
  outpatientNo?: string;
  inpatientNo?: string;
  name: string;
  gender?: string;
  age?: string;
  birthDate?: string;
  phone?: string;
  email?: string;
  idCard?: string;
  address?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
  patientType?: string;
  status?: string;
  admissionDate?: string;
  createdAt?: string;
  /** 关联文书数量 */
  documentCount?: number;
}

export interface PatientListResponse {
  items: PatientItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreatePatientRequest {
  patientNo?: string;
  outpatientNo?: string;
  inpatientNo?: string;
  name: string;
  gender?: string;
  age?: string;
  birthDate?: string;
  phone?: string;
  email?: string;
  idCard?: string;
  address?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
  patientType?: string;
  status?: string;
  admissionDate?: string;
}

export interface UpdatePatientRequest {
  patientNo?: string;
  outpatientNo?: string;
  inpatientNo?: string;
  name?: string;
  gender?: string;
  age?: string;
  birthDate?: string;
  phone?: string;
  email?: string;
  idCard?: string;
  address?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
  patientType?: string;
  status?: string;
  admissionDate?: string;
}

/** 患者文书统计 */
export interface PatientDocCountResponse {
  clinicCount: number;
  hospitalCount: number;
  totalCount: number;
}

// ========== 邮件配置 ==========

export interface SmtpConfigResponse {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpFrom: string;
  smtpFromName: string;
  smtpSecure: boolean;
  /** 授权码是否已设置（不返回明文） */
  passwordSet: boolean;
}

export interface UpdateSmtpConfigRequest {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  /** 为空字符串表示不修改密码 */
  smtpPass: string;
  smtpFrom: string;
  smtpFromName: string;
  smtpSecure: boolean;
}

export interface TestEmailResponse {
  success: boolean;
  message: string;
}

// 旧版邮件配置类型（保留兼容）
export interface EmailConfigResponse {
  host: string;
  port: number;
  user: string;
  fromName: string;
  secure: boolean;
  /** 授权码是否已设置（不返回明文） */
  passwordSet: boolean;
}

export interface UpdateEmailConfigRequest {
  host?: string;
  port?: number;
  user?: string;
  /** 为空表示不修改密码 */
  password?: string;
  fromName?: string;
  secure?: boolean;
}

export interface TestEmailRequest {
  toEmail: string;
}

// ========== 邮件发送 ==========

export interface EmailAttachment {
  filename: string;
  contentBase64: string;
}

export interface SendEmailRequest {
  to: string;
  subject: string;
  html: string;
  attachments?: EmailAttachment[];
  patientId?: string;
  patientKey?: string;
  patientName?: string;
  documentType?: string;
  recordId?: string;
  recordNo?: string;
  sendMode?: 'auto' | 'manual';
  trigger?: string;
}

export interface SendEmailResponse {
  ok: boolean;
  messageId?: string;
  error?: string;
}

export interface EmailLogItem {
  id: string;
  recipientEmail: string;
  patientId?: string;
  patientKey?: string;
  patientName?: string;
  documentType?: string;
  recordId?: string;
  recordNo?: string;
  subject?: string;
  status: 'pending' | 'sent' | 'failed' | 'skipped' | 'success';
  errorMessage?: string;
  messageId?: string;
  trigger?: 'auto' | 'manual';
  attachments?: EmailAttachment[];
  createdAt: string;
}

export interface EmailLogListResponse {
  items: EmailLogItem[];
  total: number;
  page: number;
  pageSize: number;
}

// ========== 邮箱管理模块 ==========

export const EMAIL_DOC_TYPES = [
  'inpatient_cert',
  'outpatient_emr',
  'exam_request',
  'lab_request',
  'discharge_summary',
  'critical_value',
  'consultation',
  'scale_report',
] as const;
export type EmailDocType = (typeof EMAIL_DOC_TYPES)[number];
export const isEmailDocType = (v: string): v is EmailDocType =>
  (EMAIL_DOC_TYPES as readonly string[]).includes(v);
export const EMAIL_DOC_TYPE_LABELS: Record<EmailDocType, string> = {
  inpatient_cert: '住院证',
  outpatient_emr: '门诊病历',
  exam_request: '检查申请单',
  lab_request: '检验申请单',
  discharge_summary: '出院小结',
  critical_value: '危急值提醒',
  consultation: '会诊单',
  scale_report: '量表报告',
};

export const EMAIL_TRIGGER_MODES = ['instant', 'on_save', 'manual'] as const;
export type EmailTriggerMode = (typeof EMAIL_TRIGGER_MODES)[number];
export const EMAIL_TRIGGER_MODE_LABELS: Record<EmailTriggerMode, string> = {
  instant: '即时发送',
  on_save: '保存后发送',
  manual: '手动发送',
};

export interface EmailRule {
  id: string;
  docType: EmailDocType;
  docName: string;
  enabled: boolean;
  triggerMode: EmailTriggerMode;
  recipientSource: 'patient_email' | 'guardian_email' | 'both';
  attachPdf: boolean;
  retryCount: number;
  retryInterval: number;
  fallbackGuardian: boolean;
  updatedAt: string;
}

export interface EmailRuleListResponse {
  items: EmailRule[];
}

export interface UpdateEmailRuleRequest {
  enabled?: boolean;
  triggerMode?: EmailTriggerMode;
  recipientSource?: 'patient_email' | 'guardian_email' | 'both';
  attachPdf?: boolean;
  retryCount?: number;
  retryInterval?: number;
  fallbackGuardian?: boolean;
}

export interface EmailTemplate {
  id: string;
  docType: EmailDocType;
  docName: string;
  subject: string;
  bodyHtml: string;
  isDefault: boolean;
  updatedAt: string;
}

export interface EmailTemplateListResponse {
  items: EmailTemplate[];
}

export interface UpdateEmailTemplateRequest {
  subject?: string;
  bodyHtml?: string;
}

interface EmailTemplatePreviewRequest {
  docType: EmailDocType;
  subject?: string;
  bodyHtml?: string;
}

interface EmailTemplatePreviewResponse {
  subject: string;
  bodyHtml: string;
}

export const EMAIL_TEMPLATE_VARIABLES = [
  { key: '{{patientName}}', label: '患者姓名' },
  { key: '{{patientGender}}', label: '患者性别' },
  { key: '{{patientAge}}', label: '患者年龄' },
  { key: '{{outpatientNo}}', label: '门诊号' },
  { key: '{{inpatientNo}}', label: '住院号' },
  { key: '{{department}}', label: '科室' },
  { key: '{{bedNo}}', label: '床号' },
  { key: '{{docName}}', label: '文书名称' },
  { key: '{{docDate}}', label: '文书日期' },
  { key: '{{hospitalName}}', label: '医院名称' },
  { key: '{{viewLink}}', label: '查看链接' },
] as const;

export interface EmailLogListParams {
  page?: number;
  pageSize?: number;
  patientName?: string;
  docType?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  trigger?: string;
}

export interface EmailLogListResponseV2 {
  items: EmailLogItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface EmailLogResendResponse {
  ok: boolean;
  messageId?: string;
  error?: string;
}

export interface EmailLogBatchResendResponse {
  total: number;
  success: number;
  failed: number;
}

export interface EmailLogStatsResponse {
  totalSent: number;
  totalFailed: number;
  lastSuccessAt: string | null;
  lastFailureAt: string | null;
  lastFailureReason: string | null;
}

export interface EmailConfigFullResponse {
  host: string;
  port: number;
  encryption: 'ssl' | 'starttls' | 'none';
  connectionTimeout: number;
  enabled: boolean;
  user: string;
  passwordSet: boolean;
  fromName: string;
  replyTo: string;
  ccAddress: string;
  defaultTestRecipient?: string;
}

export interface UpdateEmailConfigFullRequest {
  host?: string;
  port?: number;
  encryption?: 'ssl' | 'starttls' | 'none';
  connectionTimeout?: number;
  enabled?: boolean;
  user?: string;
  password?: string;
  fromName?: string;
  replyTo?: string;
  ccAddress?: string;
}

export interface EmailConnectionTestResponse {
  ok: boolean;
  handshake: boolean;
  durationMs: number;
  error?: string;
}

export interface EmailRecipientItem {
  id: string;
  patientKey: string;
  name: string;
  gender?: string;
  age?: string;
  outpatientNos: string[];
  inpatientNos: string[];
  email?: string;
  guardianEmail?: string;
  lastSentAt: string | null;
}

export interface EmailRecipientListResponse {
  items: EmailRecipientItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface EmailRecipientListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  hasEmail?: boolean;
}

export interface UpdateEmailRecipientRequest {
  email?: string;
  guardianEmail?: string;
}

export interface DeleteEmailRecipientResponse {
  success: boolean;
  id: string;
}

export interface BatchDeleteEmailRecipientsResponse {
  success: boolean;
  count: number;
}

export interface ClearTestRecipientsResponse {
  success: boolean;
  clearedCount: number;
}

export interface EmailRecipientImportItem {
  patientKey?: string;
  name?: string;
  email?: string;
  guardianEmail?: string;
}

export interface EmailRecipientImportResponse {
  total: number;
  success: number;
  failed: number;
  errors: Array<{ row: number; message: string }>;
}

export interface EmailRecipientDeleteResponse {
  success: boolean;
  id: string;
}

export interface EmailRecipientBatchDeleteRequest {
  ids: string[];
}

export interface EmailRecipientBatchDeleteResponse {
  success: boolean;
  count: number;
}

export interface ClearTestDataResponse {
  success: boolean;
  clearedCount: number;
}

// ========== HIS 入院申请 ==========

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
  condition?: 'normal' | 'urgent';
  isDaycare?: boolean;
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
  condition?: 'normal' | 'urgent';
  isDaycare?: boolean;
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
  condition?: 'normal' | 'urgent';
  isDaycare?: boolean;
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
  department?: string;
  diagnosis?: string;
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
  department?: string;
  diagnosis?: string;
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

export interface HisSurgeryRequest {
  id: string;
  requestNo: string;
  inpatientId?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  surgeryName: string;
  surgeryLevel: HisSurgeryLevel;
  surgeryType: HisSurgeryType;
  anesthesiaType?: string;
  diagnosis?: string;
  indication?: string;
  surgeonName?: string;
  assistantName?: string;
  anesthesiologistName?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  operatingRoom?: string;
  status: HisSurgeryStatus;
  deptApprover?: string;
  deptApprovedAt?: string;
  deptApprovalOpinion?: string;
  anesthesiaApprover?: string;
  anesthesiaApprovedAt?: string;
  anesthesiaOpinion?: string;
  actualStartTime?: string;
  actualEndTime?: string;
  surgerySummary?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHisSurgeryRequestRequest {
  inpatientId?: string;
  clinicRecordId?: string;
  patientName: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  surgeryName: string;
  surgeryLevel?: HisSurgeryLevel;
  surgeryType?: HisSurgeryType;
  anesthesiaType?: string;
  diagnosis?: string;
  indication?: string;
  surgeonName?: string;
  assistantName?: string;
  remark?: string;
  autoSubmit?: boolean;
}

export interface UpdateHisSurgeryRequestRequest {
  patientName?: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  surgeryName?: string;
  surgeryLevel?: HisSurgeryLevel;
  surgeryType?: HisSurgeryType;
  anesthesiaType?: string;
  diagnosis?: string;
  indication?: string;
  surgeonName?: string;
  assistantName?: string;
  anesthesiologistName?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  operatingRoom?: string;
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

// ========== 测评码 ==========

export const ASSESSMENT_CODE_TYPES = ['single', 'batch'] as const;
export type AssessmentCodeType = (typeof ASSESSMENT_CODE_TYPES)[number];
export const isAssessmentCodeType = (v: string): v is AssessmentCodeType =>
  (ASSESSMENT_CODE_TYPES as readonly string[]).includes(v);
export const ASSESSMENT_CODE_TYPE_LABELS: Record<AssessmentCodeType, string> = {
  single: '专属码',
  batch: '批次码',
};

export const ASSESSMENT_CODE_STATUSES = ['active', 'used', 'expired', 'voided'] as const;
export type AssessmentCodeStatus = (typeof ASSESSMENT_CODE_STATUSES)[number];
export const isAssessmentCodeStatus = (v: string): v is AssessmentCodeStatus =>
  (ASSESSMENT_CODE_STATUSES as readonly string[]).includes(v);
export const ASSESSMENT_CODE_STATUS_LABELS: Record<AssessmentCodeStatus, string> = {
  active: '未使用',
  used: '已使用',
  expired: '已过期',
  voided: '已作废',
};

export interface AssessmentCodeRecord {
  id: string;
  code: string;
  type: AssessmentCodeType;
  batchId?: string;
  patientKey?: string;
  patientName?: string;
  scaleKey: string;
  scaleName: string;
  status: AssessmentCodeStatus;
  expiresAt: string;
  usedAt?: string;
  assessmentId?: string;
  createdByName?: string;
  remark?: string;
  createdAt: string;
}

export interface CreateSingleCodeRequest {
  patientKey: string;
  patientName: string;
  scaleKey: string;
  scaleName: string;
  expiresAt: string;
  remark?: string;
}

export interface CreateBatchCodeRequest {
  batchName: string;
  count: number;
  scaleKey: string;
  scaleName: string;
  expiresAt: string;
  remark?: string;
}

export interface VerifyAssessmentCodeRequest {
  code: string;
}

export interface VerifyAssessmentCodeResponse {
  valid: boolean;
  code: string;
  type: AssessmentCodeType;
  scaleKey: string;
  scaleName: string;
  patientKey?: string;
  patientName?: string;
  expiresAt: string;
  reason?: string;
}

export interface UseAssessmentCodeRequest {
  code: string;
  assessmentId: string;
  patientKey?: string;
  patientName?: string;
}

export interface AssessmentCodeListParams {
  page?: number;
  pageSize?: number;
  status?: AssessmentCodeStatus;
  type?: AssessmentCodeType;
  keyword?: string;
  batchId?: string;
}

export interface AssessmentCodeListResponse {
  items: AssessmentCodeRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface VoidAssessmentCodeRequest {
  id: string;
}

export interface RenewAssessmentCodeRequest {
  id: string;
  expiresAt: string;
}

