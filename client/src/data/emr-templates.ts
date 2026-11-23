import {
  listEmrTemplates,
  createEmrTemplate,
  updateEmrTemplate,
  deleteEmrTemplate,
} from '@client/src/api/emr-templates';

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

const LEGACY_STORAGE_KEY = 'emr_templates';

function normalizeApiTemplate(raw: Record<string, unknown>): EmrTemplate {
  const content = String(raw.content || '');
  return {
    id: String(raw.id || ''),
    code: String(raw.code || ''),
    name: String(raw.name || '未命名模板'),
    category: String(raw.category || '未分类'),
    categoryId: String(raw.categoryId || 'uncategorized'),
    version: String(raw.version || 'V1.0'),
    paperSize: raw.paperSize === 'A5' || raw.paperSize === 'B5' ? raw.paperSize : 'A4',
    fontFamily: String(raw.fontFamily || '宋体'),
    fontSize: Number(raw.fontSize) || 14,
    singleDoublePage: raw.singleDoublePage === 'double' ? 'double' : 'single',
    showHeaderFooter: Boolean(raw.showHeaderFooter),
    content,
    fields: Array.isArray(raw.fields) ? raw.fields as TemplateField[] : [],
    createdAt: Number(raw.createdAt) || Date.now(),
    createdBy: String(raw.createdBy || ''),
    updatedAt: Number(raw.updatedAt) || Date.now(),
    updatedBy: String(raw.updatedBy || ''),
    audited: Boolean(raw.audited),
    auditor: raw.auditor ? String(raw.auditor) : undefined,
  };
}

/** 首次接入后端时，把旧 localStorage 中真正有正文的模板迁移上云，避免历史数据丢失 */
async function migrateLegacyTemplates(): Promise<EmrTemplate[]> {
  if (typeof window === 'undefined') return [];
  let legacy: EmrTemplate[] = [];
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EmrTemplate[];
    if (!Array.isArray(parsed)) return [];
    legacy = parsed.filter((t) => String(t?.content || '').trim().length > 0);
  } catch {
    return [];
  }
  if (legacy.length === 0) return [];
  const migrated: EmrTemplate[] = [];
  for (const t of legacy) {
    try {
      const created = await createTemplate({
        code: t.code,
        name: t.name,
        category: t.category,
        categoryId: t.categoryId,
        version: t.version,
        paperSize: t.paperSize,
        fontFamily: t.fontFamily,
        fontSize: t.fontSize,
        singleDoublePage: t.singleDoublePage,
        showHeaderFooter: t.showHeaderFooter,
        content: t.content,
        fields: t.fields || [],
        createdBy: t.createdBy || '',
        updatedBy: t.updatedBy || '',
        audited: Boolean(t.audited),
        auditor: t.auditor,
      });
      migrated.push(created);
    } catch {
      // 单条迁移失败不影响其他模板
    }
  }
  if (migrated.length > 0) {
    const migratedCodes = new Set(migrated.map((t) => t.code));
    const remaining = legacy.filter((t) => !migratedCodes.has(t.code));
    try {
      if (remaining.length === 0) window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      else window.localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(remaining));
    } catch {
      // ignore
    }
  }
  return migrated;
}

async function fetchTemplates(): Promise<EmrTemplate[]> {
  const res = await listEmrTemplates();
  const items = (res.items || []).map(normalizeApiTemplate);
  const migrated = await migrateLegacyTemplates();
  return [...items, ...migrated];
}

function latestByCode(templates: EmrTemplate[]): EmrTemplate[] {
  const map = new Map<string, EmrTemplate>();
  for (const t of templates) {
    const existing = map.get(t.code);
    if (!existing || t.updatedAt > existing.updatedAt) map.set(t.code, t);
  }
  return Array.from(map.values());
}

export async function getTemplateCategories(): Promise<TemplateCategory[]> {
  const latest = latestByCode(await fetchTemplates());
  const map = new Map<string, TemplateCategory>();
  for (const t of latest) {
    const existing = map.get(t.categoryId);
    if (existing) existing.count += 1;
    else map.set(t.categoryId, { id: t.categoryId, name: t.category, count: 1 });
  }
  return Array.from(map.values());
}

export async function getTemplatesByCategory(categoryId?: string): Promise<EmrTemplate[]> {
  const latest = latestByCode(await fetchTemplates());
  if (!categoryId) return latest;
  return latest.filter((t) => t.categoryId === categoryId);
}

export async function getTemplateVersions(templateId: string): Promise<EmrTemplate[]> {
  const all = await fetchTemplates();
  const current = all.find((t) => t.id === templateId);
  if (!current) return [];
  return all
    .filter((item) => item.code === current.code)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getTemplateById(id: string): Promise<EmrTemplate | undefined> {
  return (await fetchTemplates()).find((t) => t.id === id);
}

export async function createTemplate(
  template: Omit<EmrTemplate, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<EmrTemplate> {
  const created = await createEmrTemplate(template as unknown as Record<string, unknown>);
  return normalizeApiTemplate(created);
}

export async function updateTemplate(
  id: string,
  patch: Partial<EmrTemplate>,
): Promise<EmrTemplate | undefined> {
  const updated = await updateEmrTemplate(id, patch as unknown as Record<string, unknown>);
  return normalizeApiTemplate(updated);
}

export async function deleteTemplate(id: string): Promise<boolean> {
  try {
    await deleteEmrTemplate(id);
    return true;
  } catch {
    return false;
  }
}

export async function getTemplateFields(templateId: string): Promise<TemplateField[]> {
  const t = await getTemplateById(templateId);
  return t?.fields ?? [];
}

export async function getLeafCategories(): Promise<TemplateCategory[]> {
  return getTemplateCategories();
}
