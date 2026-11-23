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

const MOCK_TEMPLATES: EmrTemplate[] = [];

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
    // 清除历史空模板（含旧版演示模板），只保留有正文的模板与病案首页
    templates = templates.filter((t) => t.code === 'EMR-TPL-011' || (t.content && t.content.trim().length > 0));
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
  const latest = getLatestTemplates();
  const map = new Map<string, TemplateCategory>();
  for (const t of latest) {
    const existing = map.get(t.categoryId);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(t.categoryId, { id: t.categoryId, name: t.category, count: 1 });
    }
  }
  return Array.from(map.values());
}

export function getTemplatesByCategory(categoryId?: string): EmrTemplate[] {
  const latest = getLatestTemplates();
  if (!categoryId) return latest;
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
  return getTemplateCategories();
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


