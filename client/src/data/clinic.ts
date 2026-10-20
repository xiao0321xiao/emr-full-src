import { logger } from '@lark-apaas/client-toolkit/logger';
export interface PhysicalExam {
  general: string;
  consciousness: string[];
  orientation: string[];
  perception: string[];
  thinking: string[];
  emotion: string[];
  cognition: string[];
  behavior: string[];
  notes: string;
}

export interface PrescriptionItem {
  drugKey: string;
  dosage: string;
  duration: string;
}

export interface DiagnosisItem {
  diseaseKey: string;
  episodeType?: string;
  specifiers?: string[];
  customName?: string;
}

export const DIAGNOSIS_COMBO_OPTIONS: Record<string, {
  episodeTypes: string[];
  specifiers: string[];
  namePattern: (episode?: string, specifiers?: string[]) => string;
}> = {
  'bipolar-i-disorder': {
    episodeTypes: ['躁狂发作', '轻躁狂发作', '混合发作', '重度抑郁发作', '中度抑郁发作', '轻度抑郁发作'],
    specifiers: ['不伴有精神病性症状', '伴有精神病性症状（幻觉妄想）', '伴忧郁特征', '伴非典型特征', '伴紧张症'],
    namePattern: (episode, specs) => {
      if (!episode) return '双相 I 型障碍';
      const specStr = specs && specs.length > 0 ? specs[0].replace('（幻觉妄想）', '') : '';
      return `双相情感障碍，目前为${specStr ? specStr + '的' : ''}${episode}`;
    },
  },
  'bipolar-ii-disorder': {
    episodeTypes: ['轻躁狂发作', '重度抑郁发作', '中度抑郁发作', '轻度抑郁发作'],
    specifiers: ['不伴有精神病性症状', '伴有精神病性症状（幻觉妄想）', '伴忧郁特征', '伴非典型特征', '伴紧张症', '快速循环型'],
    namePattern: (episode, specs) => {
      if (!episode) return '双相 II 型障碍';
      const specStr = specs && specs.length > 0 ? specs[0].replace('（幻觉妄想）', '') : '';
      return `双相情感障碍 II 型，目前为${specStr ? specStr + '的' : ''}${episode}`;
    },
  },
  'major-depressive-disorder': {
    episodeTypes: ['重度抑郁发作', '中度抑郁发作', '轻度抑郁发作'],
    specifiers: ['不伴有精神病性症状', '伴有精神病性症状（幻觉妄想）', '伴忧郁特征', '伴非典型特征', '伴紧张症', '单次发作', '反复发作'],
    namePattern: (episode, specs) => {
      if (!episode) return '重性抑郁障碍';
      const specStr = specs && specs.length > 0 ? specs[0].replace('（幻觉妄想）', '') : '';
      return `抑郁发作，${specStr || '不伴有精神病性症状'}`;
    },
  },
  'persistent-depressive-disorder': {
    episodeTypes: [],
    specifiers: ['恶劣心境', '持续性抑郁障碍'],
    namePattern: (_e, specs) => {
      if (specs && specs.length > 0) return `持续性抑郁障碍（${specs[0]}）`;
      return '持续性抑郁障碍';
    },
  },
};

export function getDiagnosisDisplay(item: DiagnosisItem, diseaseNameFallback?: string): string {
  if (item.customName) return item.customName;
  const combo = DIAGNOSIS_COMBO_OPTIONS[item.diseaseKey];
  if (combo) {
    return combo.namePattern(item.episodeType, item.specifiers);
  }
  return diseaseNameFallback || item.diseaseKey;
}

function migrateDiagnoses(raw: unknown): DiagnosisItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item: unknown) => {
    if (typeof item === 'string') {
      return { diseaseKey: item };
    }
    if (item && typeof item === 'object' && 'diseaseKey' in item) {
      return item as DiagnosisItem;
    }
    return { diseaseKey: String(item) };
  });
}

export interface ClinicRecord {
  id: string;
  recordNo: string;
  visitDate: string;
  department: string;
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: PhysicalExam;
  auxiliaryExam: string;
  diagnoses: DiagnosisItem[];
  prescriptions: PrescriptionItem[];
  nonDrugTreatment: string;
  healthEducation: string;
  createdAt: number;
}

export interface RegistrationForm {
  patientName: string;
  gender: string;
  age: string;
  phone: string;
  department: string;
  chiefComplaint: string;
}

export const DEPARTMENTS = [
  { key: 'psychiatry', name: '精神科' },
  { key: 'psychology', name: '心理科' },
  { key: 'child-psychiatry', name: '儿童精神科' },
];

export const CONSCIOUSNESS_OPTIONS = ['清醒', '嗜睡', '昏睡', '昏迷', '谵妄'];
export const ORIENTATION_OPTIONS = [
  '完整',
  '时间定向障碍',
  '地点定向障碍',
  '人物定向障碍',
];
export const PERCEPTION_OPTIONS = [
  '正常',
  '错觉',
  '幻听',
  '幻视',
  '幻触',
  '幻嗅',
  '幻味',
  '内脏性幻觉',
  '感知综合障碍',
];
export const THINKING_OPTIONS = [
  '正常',
  '思维奔逸',
  '思维迟缓',
  '思维贫乏',
  '思维散漫',
  '思维破裂',
  '关系妄想',
  '被害妄想',
  '夸大妄想',
  '嫉妒妄想',
  '钟情妄想',
  '疑病妄想',
  '强迫观念',
  '思维被插入',
  '思维被洞悉',
  '思维中断',
];
export const EMOTION_OPTIONS = [
  '正常',
  '情感高涨',
  '情感低落',
  '焦虑',
  '恐惧',
  '易激惹',
  '情感淡漠',
  '情感倒错',
  '矛盾情感',
  '情感不稳',
  '病理性激情',
];
export const COGNITION_OPTIONS = [
  '正常',
  '记忆增强',
  '记忆减退',
  '顺行性遗忘',
  '逆行性遗忘',
  '错构',
  '虚构',
  '注意增强',
  '注意涣散',
  '注意减退',
  '智能损害',
];
export const BEHAVIOR_OPTIONS = [
  '正常',
  '意志增强',
  '意志减退',
  '意志缺乏',
  '刻板动作',
  '模仿动作',
  '作态',
  '强迫动作',
  '冲动行为',
  '木僵',
  '蜡样屈曲',
  '违拗',
  '缄默',
];

const STORAGE_KEY = 'clinic_records';
const PENDING_KEY = 'clinic_pending_registration';

export function generateRecordNo(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `MZ${y}${m}${d}${rand}`;
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function saveRecord(record: ClinicRecord): void {
  const records = getAllRecords();
  const existingIndex = records.findIndex((r) => r.id === record.id);
  if (existingIndex >= 0) {
    records[existingIndex] = record;
  } else {
    records.unshift(record);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('保存病历失败', String(e));
  }
}

export function getAllRecords(): ClinicRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as ClinicRecord[];
    if (!Array.isArray(data)) return [];
    return data.map((r) => ({
      ...r,
      diagnoses: migrateDiagnoses(r.diagnoses),
    }));
  } catch (e) {
    return [];
  }
}

export function getRecordById(id: string): ClinicRecord | undefined {
  const records = getAllRecords();
  return records.find((r) => r.id === id);
}

export function deleteRecord(id: string): void {
  const records = getAllRecords().filter((r) => r.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('删除病历失败', String(e));
  }
}

export function savePendingRegistration(form: RegistrationForm): void {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(form));
  } catch (e) {
    logger.error('保存挂号信息失败', String(e));
  }
}

export function getPendingRegistration(): RegistrationForm | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RegistrationForm;
  } catch (e) {
    return null;
  }
}

export function clearPendingRegistration(): void {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch (e) {
    // ignore
  }
}

export function createEmptyRecord(form: RegistrationForm): ClinicRecord {
  const now = new Date();
  const visitDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return {
    id: generateId(),
    recordNo: generateRecordNo(),
    visitDate,
    department: form.department,
    patientName: form.patientName,
    gender: form.gender,
    age: form.age,
    phone: form.phone,
    chiefComplaint: form.chiefComplaint,
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExam: {
      general: '',
      consciousness: ['清醒'],
      orientation: ['完整'],
      perception: ['正常'],
      thinking: ['正常'],
      emotion: ['正常'],
      cognition: ['正常'],
      behavior: ['正常'],
      notes: '',
    },
    auxiliaryExam: '',
    diagnoses: [],
    prescriptions: [],
    nonDrugTreatment: '',
    healthEducation: '',
    createdAt: Date.now(),
  };
}
