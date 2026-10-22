// OA 模块 localStorage 持久化工具

const PREFIX = 'oa_';

export function loadOaData<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore
  }
  return fallback;
}

export function saveOaData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(data));
  } catch {
    // ignore
  }
}

// 公文
export interface OaDocument {
  id: string;
  docNo: string;
  title: string;
  type: string;
  dept: string;
  content: string;
  mainTo: string[]; // 主送人员ID
  ccTo: string[];   // 抄送人员ID
  attachment: string;
  urgency: 'normal' | 'urgent';
  status: 'draft' | 'issued' | 'read';
  creatorId: string;
  creatorName: string;
  createdAt: string;
  issuedAt?: string;
}

// 审批
export interface OaApproval {
  id: string;
  title: string;
  type: string;
  reason: string;
  applicantId: string;
  applicantName: string;
  approverId: string;
  approverName: string;
  applyTime: string;
  urgent: boolean;
  status: 'pending' | 'approved' | 'rejected';
  result?: '通过' | '驳回';
  opinion?: string;
  handleTime?: string;
}

// 公告
export interface OaNotice {
  id: string;
  title: string;
  type: string;
  dept: string;
  content: string;
  top: boolean;
  publisherId: string;
  publisherName: string;
  publishTime: string;
  views: number;
}

// 考勤
export interface OaAttendance {
  id: string;
  userId: string;
  userName: string;
  dept: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: 'normal' | 'late' | 'early' | 'overtime' | 'leave' | 'absent';
  workHours: string;
  lateMinutes: number;
}

export const STATUS_LABELS: Record<string, string> = {
  normal: '正常',
  late: '迟到',
  early: '早退',
  overtime: '加班',
  leave: '请假',
  absent: '旷工',
};

export const STATUS_COLORS: Record<string, string> = {
  normal: 'bg-emerald-100 text-emerald-700',
  late: 'bg-amber-100 text-amber-700',
  early: 'bg-orange-100 text-orange-700',
  overtime: 'bg-blue-100 text-blue-700',
  leave: 'bg-purple-100 text-purple-700',
  absent: 'bg-red-100 text-red-700',
};

export function genId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDateTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
