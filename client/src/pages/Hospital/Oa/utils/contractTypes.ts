// OA 合同管理 —— 类型与常量

export type PositionFamily = 'nurse' | 'doctor' | 'tech';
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

export const POSITION_OPTIONS: { value: string; family: PositionFamily }[] = [
  { value: '主任护师', family: 'nurse' },
  { value: '副主任护师', family: 'nurse' },
  { value: '主管护师', family: 'nurse' },
  { value: '护师', family: 'nurse' },
  { value: '护士', family: 'nurse' },
  { value: '护士长', family: 'nurse' },
  { value: '副护士长', family: 'nurse' },
  { value: '科护士长', family: 'nurse' },
  { value: '护理部主任', family: 'nurse' },
  { value: '助产士', family: 'nurse' },
  { value: '护理员', family: 'nurse' },
  { value: '主任医师', family: 'doctor' },
  { value: '副主任医师', family: 'doctor' },
  { value: '主治医师', family: 'doctor' },
  { value: '住院医师', family: 'doctor' },
  { value: '助理医师', family: 'doctor' },
  { value: '心理治疗师', family: 'doctor' },
  { value: '心理咨询师', family: 'doctor' },
  { value: '主任药师', family: 'tech' },
  { value: '副主任药师', family: 'tech' },
  { value: '主管药师', family: 'tech' },
  { value: '药师', family: 'tech' },
  { value: '药士', family: 'tech' },
  { value: '主任技师', family: 'tech' },
  { value: '副主任技师', family: 'tech' },
  { value: '主管技师', family: 'tech' },
  { value: '技师', family: 'tech' },
  { value: '技士', family: 'tech' },
  { value: '检验师', family: 'tech' },
  { value: '影像技师', family: 'tech' },
];

export const FAMILY_LABELS: Record<PositionFamily, string> = {
  nurse: '护理',
  doctor: '医疗',
  tech: '医技',
};

export function familyOfPosition(position: string): PositionFamily {
  const hit = POSITION_OPTIONS.find((p) => p.value === position);
  if (hit) return hit.family;
  if (position.includes('医师')) return 'doctor';
  if (position.includes('药') || position.includes('技') || position.includes('检验')) return 'tech';
  return 'nurse';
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
