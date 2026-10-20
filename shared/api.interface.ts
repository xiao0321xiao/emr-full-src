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

