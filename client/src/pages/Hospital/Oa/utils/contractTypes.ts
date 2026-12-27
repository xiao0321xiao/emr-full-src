// OA 合同管理 —— 类型与常量

import { HOSPITAL_POSITIONS, findPosition, seriesOfPosition, type PositionSeries } from './positionCatalog';

export type PositionFamily = 'nurse' | 'doctor' | 'tech' | 'admin' | 'publichealth' | 'support';
export type ContractType = 'service' | 'rehire';
export type ContractStatus = 'active' | 'pending' | 'expired' | 'terminated';

export interface OaContract {
  id: string;
  no: string;
  type: ContractType;
  position: string;
  name: string;
  gender: string;
  idCard: string;
  phone: string;
  address: string;
  certNo: string;
  title: string;
  dept: string;
  startDate: string;
  endDate: string;
  probationMonths: string;
  weeklyHours: string;
  payAmount: string;
  payDay: string;
  penaltyMonths: string;
  insurance: string;
  remark: string;
  /** 签订日期（正文与封面“签订日期”下划线处） */
  signDate?: string;
  /** 甲方住所 */
  partyAAddress?: string;
  /** 甲方法定代表人 */
  partyALegal?: string;
  /** 甲方联系人 */
  partyAContact?: string;
  /** 甲方联系人电话（首部“联系电话”下划线处） */
  partyAPhone?: string;
  /** 其他约定（第十五条补充条款，自由填写，可换行） */
  customTerms?: string;
  /** 继续教育/培训费用承担方：甲 / 乙 */
  feeBearer?: string;
  /** 解除合同提前通知天数（考察期内） */
  noticeDays?: string;
  /** 夜班、值班、节假日值班补贴标准 */
  shiftSubsidy?: string;
  /** 延长工作时间或额外任务的报酬标准 */
  extraWorkPay?: string;
  /** 连续月度考核不合格次数（甲方单方解除条件） */
  failTimes?: string;
  /** 催告后仍未支付报酬的天数（乙方单方解除条件） */
  cureDays?: string;
  status: 'active' | 'terminated';
  creatorName: string;
  createdAt: string;
  updatedAt: string;
}

export const CONTRACT_TYPES: { value: ContractType; label: string }[] = [
  { value: 'service', label: '劳务合同' },
  { value: 'rehire', label: '返聘劳务协议' },
];

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  service: '劳务合同',
  rehire: '返聘劳务协议',
};

const FAMILY_BY_SERIES: Record<PositionSeries, PositionFamily> = {
  medical: 'doctor',
  nursing: 'nurse',
  tech: 'tech',
  pharmacy: 'tech',
  admin: 'admin',
  publichealth: 'publichealth',
  support: 'support',
};

/** 全部医院岗位（含序列、职级），由职位目录统一提供，杜绝两处清单不一致 */
export const POSITION_OPTIONS: { value: string; family: PositionFamily; series: PositionSeries; level: string }[] =
  HOSPITAL_POSITIONS.map((p) => ({
    value: p.name,
    family: FAMILY_BY_SERIES[p.series],
    series: p.series,
    level: p.level,
  }));

export const FAMILY_LABELS: Record<PositionFamily, string> = {
  nurse: '护理',
  doctor: '医疗',
  tech: '医技药学',
  admin: '管理行政',
  publichealth: '公卫院感',
  support: '工勤服务',
};

export function familyOfPosition(position: string): PositionFamily {
  return FAMILY_BY_SERIES[seriesOfPosition(position)];
}

/** 职位对应的默认供稿参数（月报酬、每周工时、默认科室） */
export function positionDefaults(position: string): { payBase: number; hours: number; dept: string } {
  const hit = findPosition(position);
  return {
    payBase: hit?.payBase ?? 9000,
    hours: hit?.hours ?? 40,
    dept: hit?.dept ?? '',
  };
}

export function formatMoney(amount: string): string {
  const raw = String(amount ?? '').replace(/[^\d.]/g, '');
  if (!raw) return '＿＿＿＿';
  const [intRaw, decRaw = ''] = raw.split('.');
  const intDigits = intRaw.replace(/^0+/, '');
  const jiao = decRaw[0] || '';
  const fen = decRaw[1] || '';
  if (!intDigits && !jiao.replace(/0/g, '') && !fen.replace(/0/g, '')) return '＿＿＿＿';
  const grouped = (intDigits || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = `${jiao}${fen}`.replace(/0+$/, '');
  return `奶币 ${grouped}${frac ? `.${frac}` : ''}`;
}

export function resolveStatus(c: OaContract): ContractStatus {
  if (c.status === 'terminated') return 'terminated';
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (c.startDate && c.startDate > todayStr) return 'pending';
  if (c.endDate && c.endDate < todayStr) return 'expired';
  return 'active';
}

export const STATUS_META: Record<ContractStatus, { label: string; className: string }> = {
  active: { label: '生效中', className: 'bg-emerald-100 text-emerald-700 border-0' },
  pending: { label: '待生效', className: 'bg-blue-100 text-blue-700 border-0' },
  expired: { label: '已到期', className: 'bg-slate-200 text-slate-600 border-0' },
  terminated: { label: '已解除', className: 'bg-red-100 text-red-700 border-0' },
};

/** 距到期天数，无结束日期返回 null */
export function daysToExpire(c: OaContract): number | null {
  if (!c.endDate) return null;
  const end = new Date(`${c.endDate}T00:00:00`);
  if (Number.isNaN(end.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - today.getTime()) / 86400000);
}
