/* 前后端共享的类型写在这里 */

export interface AssessmentRecord {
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
  reliability: ReliabilityResult;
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
  isAnonymous: boolean;
  answers: number[];
  totalScore: number;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  reliability: ReliabilityResult;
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
  reliability: ReliabilityResult;
  durationMs: number;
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

export interface AdminLoginRequest {
  username: string;
  password: string;
}

export interface AdminLoginResponse {
  token: string;
  username: string;
}
