import { emrDocs } from '@client/src/api';

export interface EmrTemplate {
  id: string;
  code: string;
  name: string;
  category: string;
  categoryId: string;
  version: string;
  paperSize: 'A4' | 'A5' | 'B5';
  fontFamily: string;
  fontSize: number;
  singleDoublePage: 'single' | 'double';
  showHeaderFooter: boolean;
  content: string;
  fields: TemplateField[];
  createdAt: number;
  createdBy: string;
  updatedAt: number;
  updatedBy: string;
  audited: boolean;
  auditor?: string;
}

export interface TemplateField {
  id: string;
  name: string;
  key: string;
  type: 'text' | 'date' | 'number' | 'select' | 'textarea';
  category: string;
  options?: string[];
}

export interface TemplateCategory {
  id: string;
  name: string;
  count: number;
  children?: TemplateCategory[];
}

const STORAGE_KEY = 'emr_templates';

const MOCK_FIELDS: TemplateField[] = [
  { id: 'f1', name: '患者姓名', key: 'patientName', type: 'text', category: '患者信息' },
  { id: 'f2', name: '性别', key: 'gender', type: 'select', category: '患者信息', options: ['男', '女'] },
  { id: 'f3', name: '年龄', key: 'age', type: 'number', category: '患者信息' },
  { id: 'f4', name: '住院号', key: 'inpatientNo', type: 'text', category: '住院信息' },
  { id: 'f5', name: '入院日期', key: 'admissionDate', type: 'date', category: '住院信息' },
  { id: 'f6', name: '出院日期', key: 'dischargeDate', type: 'date', category: '住院信息' },
  { id: 'f7', name: '诊断', key: 'diagnosis', type: 'textarea', category: '诊断信息' },
  { id: 'f8', name: '科室', key: 'department', type: 'select', category: '住院信息', options: ['精神心理科', '内科', '外科', '妇产科', '儿科', '急诊科'] },
  { id: 'f9', name: '床位号', key: 'bedNo', type: 'text', category: '住院信息' },
  { id: 'f10', name: '主诉', key: 'chiefComplaint', type: 'textarea', category: '诊断信息' },
];

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

const MOCK_TEMPLATES: EmrTemplate[] = [
  // 精神心理科 - 入院记录
  {
    id: 'tpl_001',
    code: 'EMR-PSY-001',
    name: '入院记录',
    category: '入院记录',
    categoryId: 'cat_psy_admission',
    version: 'V2.1',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 8),
    createdAt: now - 60 * day,
    createdBy: '张医生',
    updatedAt: now - 10 * day,
    updatedBy: '李医生',
    audited: true,
    auditor: '王主任',
  },
  {
    id: 'tpl_001_v2',
    code: 'EMR-PSY-001',
    name: '入院记录',
    category: '入院记录',
    categoryId: 'cat_psy_admission',
    version: 'V2.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 6),
    createdAt: now - 120 * day,
    createdBy: '张医生',
    updatedAt: now - 65 * day,
    updatedBy: '张医生',
    audited: true,
    auditor: '王主任',
  },
  {
    id: 'tpl_001_v1',
    code: 'EMR-PSY-001',
    name: '入院记录',
    category: '入院记录',
    categoryId: 'cat_psy_admission',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: false,
    content: '',
    fields: MOCK_FIELDS.slice(0, 4),
    createdAt: now - 200 * day,
    createdBy: '张医生',
    updatedAt: now - 180 * day,
    updatedBy: '张医生',
    audited: true,
    auditor: '王主任',
  },
  // 首次病程记录
  {
    id: 'tpl_002',
    code: 'EMR-PSY-002',
    name: '首次病程记录',
    category: '病程记录',
    categoryId: 'cat_psy_course',
    version: 'V1.5',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 5),
    createdAt: now - 90 * day,
    createdBy: '李医生',
    updatedAt: now - 20 * day,
    updatedBy: '李医生',
    audited: true,
    auditor: '王主任',
  },
  {
    id: 'tpl_002_v1',
    code: 'EMR-PSY-002',
    name: '首次病程记录',
    category: '病程记录',
    categoryId: 'cat_psy_course',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 3),
    createdAt: now - 150 * day,
    createdBy: '李医生',
    updatedAt: now - 100 * day,
    updatedBy: '李医生',
    audited: false,
  },
  // 日常病程记录
  {
    id: 'tpl_003',
    code: 'EMR-PSY-003',
    name: '日常病程记录',
    category: '病程记录',
    categoryId: 'cat_psy_course',
    version: 'V1.2',
    paperSize: 'A4',
    fontFamily: '仿宋',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 4),
    createdAt: now - 70 * day,
    createdBy: '王医生',
    updatedAt: now - 15 * day,
    updatedBy: '王医生',
    audited: true,
    auditor: '王主任',
  },
  // 出院记录
  {
    id: 'tpl_004',
    code: 'EMR-PSY-004',
    name: '出院记录',
    category: '出院记录',
    categoryId: 'cat_psy_discharge',
    version: 'V2.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'double',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS,
    createdAt: now - 100 * day,
    createdBy: '张医生',
    updatedAt: now - 30 * day,
    updatedBy: '李医生',
    audited: true,
    auditor: '王主任',
  },
  {
    id: 'tpl_004_v1',
    code: 'EMR-PSY-004',
    name: '出院记录',
    category: '出院记录',
    categoryId: 'cat_psy_discharge',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: false,
    content: '',
    fields: MOCK_FIELDS.slice(0, 8),
    createdAt: now - 180 * day,
    createdBy: '张医生',
    updatedAt: now - 120 * day,
    updatedBy: '张医生',
    audited: true,
    auditor: '王主任',
  },
  // 会诊记录
  {
    id: 'tpl_005',
    code: 'EMR-PSY-005',
    name: '会诊记录',
    category: '会诊记录',
    categoryId: 'cat_psy_consult',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 6),
    createdAt: now - 45 * day,
    createdBy: '赵医生',
    updatedAt: now - 45 * day,
    updatedBy: '赵医生',
    audited: false,
  },
  // 手术同意书
  {
    id: 'tpl_006',
    code: 'EMR-PSY-006',
    name: '手术同意书',
    category: '知情同意书',
    categoryId: 'cat_psy_consent',
    version: 'V1.3',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 5),
    createdAt: now - 80 * day,
    createdBy: '王主任',
    updatedAt: now - 5 * day,
    updatedBy: '王主任',
    audited: true,
    auditor: '王主任',
  },
  // 麻醉同意书
  {
    id: 'tpl_007',
    code: 'EMR-PSY-007',
    name: '麻醉同意书',
    category: '知情同意书',
    categoryId: 'cat_psy_consent',
    version: 'V1.1',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 5),
    createdAt: now - 65 * day,
    createdBy: '王主任',
    updatedAt: now - 25 * day,
    updatedBy: '王主任',
    audited: true,
    auditor: '王主任',
  },
  // 特殊检查同意书
  {
    id: 'tpl_008',
    code: 'EMR-PSY-008',
    name: '特殊检查同意书',
    category: '知情同意书',
    categoryId: 'cat_psy_consent',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 5),
    createdAt: now - 55 * day,
    createdBy: '李医生',
    updatedAt: now - 55 * day,
    updatedBy: '李医生',
    audited: false,
  },
  // 内科模板
  {
    id: 'tpl_009',
    code: 'EMR-INT-001',
    name: '内科入院记录',
    category: '入院记录',
    categoryId: 'cat_int_admission',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 7),
    createdAt: now - 100 * day,
    createdBy: '陈医生',
    updatedAt: now - 40 * day,
    updatedBy: '陈医生',
    audited: true,
    auditor: '刘主任',
  },
  {
    id: 'tpl_010',
    code: 'EMR-INT-002',
    name: '内科病程记录',
    category: '病程记录',
    categoryId: 'cat_int_course',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 5),
    createdAt: now - 85 * day,
    createdBy: '陈医生',
    updatedAt: now - 35 * day,
    updatedBy: '陈医生',
    audited: false,
  },
  // 外科模板
  {
    id: 'tpl_011',
    code: 'EMR-SUR-001',
    name: '外科入院记录',
    category: '入院记录',
    categoryId: 'cat_sur_admission',
    version: 'V1.2',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 8),
    createdAt: now - 110 * day,
    createdBy: '周医生',
    updatedAt: now - 28 * day,
    updatedBy: '周医生',
    audited: true,
    auditor: '杨主任',
  },
  {
    id: 'tpl_012',
    code: 'EMR-SUR-002',
    name: '手术记录',
    category: '手术记录',
    categoryId: 'cat_sur_surgery',
    version: 'V2.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'double',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS,
    createdAt: now - 95 * day,
    createdBy: '杨主任',
    updatedAt: now - 18 * day,
    updatedBy: '杨主任',
    audited: true,
    auditor: '杨主任',
  },
  // 妇产科
  {
    id: 'tpl_013',
    code: 'EMR-OBG-001',
    name: '产科入院记录',
    category: '入院记录',
    categoryId: 'cat_obg_admission',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 7),
    createdAt: now - 75 * day,
    createdBy: '吴医生',
    updatedAt: now - 22 * day,
    updatedBy: '吴医生',
    audited: true,
    auditor: '郑主任',
  },
  // 儿科
  {
    id: 'tpl_014',
    code: 'EMR-PED-001',
    name: '儿科入院记录',
    category: '入院记录',
    categoryId: 'cat_ped_admission',
    version: 'V1.1',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 7),
    createdAt: now - 60 * day,
    createdBy: '孙医生',
    updatedAt: now - 12 * day,
    updatedBy: '孙医生',
    audited: false,
  },
  // 急诊科
  {
    id: 'tpl_015',
    code: 'EMR-EMG-001',
    name: '急诊病历',
    category: '急诊记录',
    categoryId: 'cat_emg_record',
    version: 'V1.0',
    paperSize: 'A5',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: false,
    content: '',
    fields: MOCK_FIELDS.slice(0, 6),
    createdAt: now - 50 * day,
    createdBy: '钱医生',
    updatedAt: now - 8 * day,
    updatedBy: '钱医生',
    audited: true,
    auditor: '冯主任',
  },
  // 医技科室
  {
    id: 'tpl_016',
    code: 'EMR-MED-001',
    name: '检验报告模板',
    category: '医技报告',
    categoryId: 'cat_med_lab',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 5),
    createdAt: now - 40 * day,
    createdBy: '韩医生',
    updatedAt: now - 40 * day,
    updatedBy: '韩医生',
    audited: false,
  },
  {
    id: 'tpl_017',
    code: 'EMR-MED-002',
    name: '影像报告模板',
    category: '医技报告',
    categoryId: 'cat_med_rad',
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single',
    showHeaderFooter: true,
    content: '',
    fields: MOCK_FIELDS.slice(0, 5),
    createdAt: now - 35 * day,
    createdBy: '韩医生',
    updatedAt: now - 20 * day,
    updatedBy: '韩医生',
    audited: true,
    auditor: '冯主任',
  },
];

const HOMEPAGE_TEMPLATE: EmrTemplate = {
  id: 'tpl_homepage_011',
  code: 'EMR-TPL-011',
  name: '住院病案首页',
  category: '病案首页',
  categoryId: 'cat_homepage',
  version: 'V1.0',
  paperSize: 'A4',
  fontFamily: '宋体',
  fontSize: 14,
  singleDoublePage: 'single',
  showHeaderFooter: true,
  content: '',
  fields: MOCK_FIELDS.slice(0, 8),
  createdAt: now - 30 * day,
  createdBy: '系统',
  updatedAt: now - 30 * day,
  updatedBy: '系统',
  audited: true,
  auditor: '医务科',
};

function loadFromStorage(): EmrTemplate[] {
  if (typeof window === 'undefined') return MOCK_TEMPLATES;
  let templates: EmrTemplate[];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    templates = raw ? (JSON.parse(raw) as EmrTemplate[]) : MOCK_TEMPLATES;
  } catch (e) {
    templates = MOCK_TEMPLATES;
  }

  const hasHomepage = templates.some((t) => t.code === 'EMR-TPL-011');
  if (!hasHomepage) {
    templates = [...templates, HOMEPAGE_TEMPLATE];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch (e) {
      // ignore
    }
  }

  return templates;
}

function saveToStorage(templates: EmrTemplate[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
}

export const MOCK_CATEGORIES: TemplateCategory[] = [
  {
    id: 'cat_homepage',
    name: '病案首页',
    count: 1,
  },
  {
    id: 'cat_psychology',
    name: '精神心理科',
    count: 8,
    children: [
      { id: 'cat_psy_admission', name: '入院记录', count: 1 },
      { id: 'cat_psy_course', name: '病程记录', count: 2 },
      { id: 'cat_psy_discharge', name: '出院记录', count: 1 },
      { id: 'cat_psy_consult', name: '会诊记录', count: 1 },
      { id: 'cat_psy_consent', name: '知情同意书', count: 3 },
    ],
  },
  {
    id: 'cat_internal',
    name: '内科',
    count: 2,
    children: [
      { id: 'cat_int_admission', name: '入院记录', count: 1 },
      { id: 'cat_int_course', name: '病程记录', count: 1 },
    ],
  },
  {
    id: 'cat_surgery',
    name: '外科',
    count: 2,
    children: [
      { id: 'cat_sur_admission', name: '入院记录', count: 1 },
      { id: 'cat_sur_surgery', name: '手术记录', count: 1 },
    ],
  },
  {
    id: 'cat_obstetrics',
    name: '妇产科',
    count: 1,
    children: [
      { id: 'cat_obg_admission', name: '入院记录', count: 1 },
    ],
  },
  {
    id: 'cat_pediatrics',
    name: '儿科',
    count: 1,
    children: [
      { id: 'cat_ped_admission', name: '入院记录', count: 1 },
    ],
  },
  {
    id: 'cat_emergency',
    name: '急诊科',
    count: 1,
    children: [
      { id: 'cat_emg_record', name: '急诊记录', count: 1 },
    ],
  },
  {
    id: 'cat_medical',
    name: '医技科室',
    count: 2,
    children: [
      { id: 'cat_med_lab', name: '检验报告', count: 1 },
      { id: 'cat_med_rad', name: '影像报告', count: 1 },
    ],
  },
];

let templatesCache: EmrTemplate[] | null = null;

function getTemplates(): EmrTemplate[] {
  if (!templatesCache) {
    templatesCache = loadFromStorage();
  }
  return templatesCache;
}

function persist(templates: EmrTemplate[]): void {
  templatesCache = templates;
  saveToStorage(templates);
}

// 获取最新版本的模板（每个 code 只保留最新版本）
function getLatestTemplates(): EmrTemplate[] {
  const all = getTemplates();
  const map = new Map<string, EmrTemplate>();
  for (const t of all) {
    const existing = map.get(t.code);
    if (!existing || t.updatedAt > existing.updatedAt) {
      map.set(t.code, t);
    }
  }
  return Array.from(map.values());
}

export function getTemplateCategories(): TemplateCategory[] {
  return MOCK_CATEGORIES;
}

export function getTemplatesByCategory(categoryId?: string): EmrTemplate[] {
  const latest = getLatestTemplates();
  if (!categoryId) return latest;

  // 检查 categoryId 是否是父分类
  const parentCat = MOCK_CATEGORIES.find((c) => c.id === categoryId);
  if (parentCat && parentCat.children) {
    const childIds = parentCat.children.map((c) => c.id);
    return latest.filter((t) => childIds.includes(t.categoryId));
  }

  return latest.filter((t) => t.categoryId === categoryId);
}

export function getTemplateVersions(templateId: string): EmrTemplate[] {
  const t = getTemplateById(templateId);
  if (!t) return [];
  const all = getTemplates();
  return all
    .filter((item) => item.code === t.code)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getTemplateById(id: string): EmrTemplate | undefined {
  return getTemplates().find((t) => t.id === id);
}

export function createTemplate(
  template: Omit<EmrTemplate, 'id' | 'createdAt' | 'updatedAt'>
): EmrTemplate {
  const now = Date.now();
  const newTemplate: EmrTemplate = {
    ...template,
    id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    updatedAt: now,
  };
  const all = [...getTemplates(), newTemplate];
  persist(all);
  return newTemplate;
}

export function updateTemplate(
  id: string,
  patch: Partial<EmrTemplate>
): EmrTemplate | undefined {
  const all = getTemplates();
  const idx = all.findIndex((t) => t.id === id);
  if (idx === -1) return undefined;
  const updated: EmrTemplate = { ...all[idx], ...patch, updatedAt: Date.now() };
  all[idx] = updated;
  persist(all);
  return updated;
}

export function deleteTemplate(id: string): boolean {
  const t = getTemplateById(id);
  if (!t) return false;
  // 删除该 code 的所有版本
  const all = getTemplates().filter((item) => item.code !== t.code);
  persist(all);
  return true;
}

export function getTemplateFields(templateId: string): TemplateField[] {
  const t = getTemplateById(templateId);
  return t?.fields ?? [];
}


export function getLeafCategories(): TemplateCategory[] {
  const leaves: TemplateCategory[] = [];
  for (const cat of MOCK_CATEGORIES) {
    if (cat.children && cat.children.length > 0) {
      leaves.push(...cat.children);
    } else {
      leaves.push(cat);
    }
  }
  return leaves;
}

export async function syncHomepageTemplateContent(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const templates = getTemplates();
  const homepage = templates.find((t) => t.code === 'EMR-TPL-011');
  if (!homepage) return false;
  if (homepage.content && homepage.content.trim().length > 0) {
    return true;
  }
  try {
    const res = await emrDocs.listDocRecords({ docId: 11 });
    const record = res?.items?.[0];
    if (record?.richHtml) {
      updateTemplate(homepage.id, { content: record.richHtml });
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}

