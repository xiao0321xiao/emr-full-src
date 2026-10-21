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
  createdAt: string;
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

export interface ClinicPhysicalExam {
  consciousness: string[];
  orientation: string[];
  perception: string[];
  thinking: string[];
  emotion: string[];
  cognition: string[];
  behavior: string[];
  general: string;
  notes: string;
}

export interface ClinicDiagnosisItem {
  diseaseKey: string;
  displayName: string;
  severity?: string;
  subtype?: string;
  course?: string;
  icd10?: string;
  icd11?: string;
  isSuspected?: boolean;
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
}

export interface ClinicRecord {
  id: string;
  recordNo: string;
  patientName: string;
  gender: string;
  age: string;
  phone: string;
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
  diagnoses: ClinicDiagnosisItem[];
  treatmentPlan: { key: string; name: string; details?: string }[];
  nonDrugTreatment: string;
  healthEducation: string;
  prescriptions: ClinicPrescriptionItem[];
  doctorName: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClinicRecordRequest {
  recordNo: string;
  patientName: string;
  gender: string;
  age: string;
  phone: string;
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
  diagnoses: ClinicDiagnosisItem[];
  treatmentPlan: { key: string; name: string; details?: string }[];
  nonDrugTreatment: string;
  healthEducation: string;
  prescriptions: ClinicPrescriptionItem[];
  doctorName: string;
}

export interface UpdateClinicRecordRequest {
  patientName?: string;
  gender?: string;
  age?: string;
  phone?: string;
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
  diagnoses?: ClinicDiagnosisItem[];
  treatmentPlan?: { key: string; name: string; details?: string }[];
  nonDrugTreatment?: string;
  healthEducation?: string;
  prescriptions?: ClinicPrescriptionItem[];
  doctorName?: string;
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
  bedType: 'general' | 'icu' | 'vip' | 'isolation';
  status: 'empty' | 'occupied' | 'cleaning' | 'maintenance';
  deptName?: string;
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
  dischargeDiagnosis?: string;
  daysHospitalized?: number;
  totalCost?: number;
  depositPaid?: number;
  admittingDeptName?: string;
  currentDeptName?: string;
  bedNo?: string;
}

export interface HisInpatientListResponse {
  items: HisInpatient[];
  total: number;
  page: number;
  pageSize: number;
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
  status: 'pending' | 'active' | 'executed' | 'stopped' | 'cancelled';
  doctorName?: string;
  nurseName?: string;
  executedAt?: string;
  remark?: string;
  patientName?: string;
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
  doctorName?: string;
  remark?: string;
}

export interface HisProgressNote {
  id: string;
  inpatientId: string;
  noteType: 'first_progress' | 'daily' | 'senior_rounding' | 'pre_shift' | 'pre_discharge' | 'surgical' | 'anesthesia' | 'consultation';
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
  status: 'pending' | 'sampling' | 'processing' | 'resulted' | 'cancelled';
  result?: string;
  resultDoctor?: string;
  resultTime?: string;
  departmentTo?: string;
  patientName?: string;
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

