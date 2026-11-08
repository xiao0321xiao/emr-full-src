import {
  docTemplates,
  DOC_CATEGORIES,
  type DocTemplate,
  type DocField,
} from './doc-templates';
import { richTemplateContents } from './rich-content-templates';
import {
  MOCK_TEMPLATES,
  type EmrTemplate,
  type TemplateField,
} from './emr-templates';

// ---------- Types ----------

export interface UnifiedTemplateField {
  id: string;
  name: string;
  key: string;
  type:
    | 'text'
    | 'date'
    | 'number'
    | 'select'
    | 'textarea'
    | 'radio'
    | 'doctor'
    | 'nurse'
    | 'department'
    | 'drug'
    | 'surgery'
    | 'exam';
  category: string;
  options?: string[];
  span?: 1 | 2;
  fullWidth?: boolean;
}

export interface UnifiedTemplate {
  id: string;
  source: 'doc' | 'custom';
  name: string;
  category: string;
  categoryId: string;
  version: string;
  paperSize: 'A4' | 'A5' | 'B5';
  fontFamily: string;
  fontSize: number;
  content: string;
  fields: UnifiedTemplateField[];
  layout?: 'default' | 'table' | 'narrow';
  docType?: 'single' | 'progress-record';
  createdAt: number;
  createdBy: string;
  updatedAt: number;
  updatedBy: string;
  audited: boolean;
  auditor?: string;
  isSpecial?: boolean;
}

export interface UnifiedCategory {
  id: string;
  name: string;
  count: number;
  children?: UnifiedCategory[];
}

// ---------- Constants ----------

const STORAGE_KEY = 'unified_templates_modified';
const CUSTOM_CATEGORY_ID = 'cat_custom';
const CUSTOM_CATEGORY_NAME = '自定义模板';
const SPECIAL_TEMPLATE_ID = 'doc_1';
const SPECIAL_CONTENT_MARKER = '__SPECIAL_KEEP_OLD__';

// ---------- Doc Template Conversion ----------

function convertDocField(field: DocField, index: number): UnifiedTemplateField {
  return {
    id: `f_${field.key}_${index}`,
    name: field.label,
    key: field.key,
    type: field.type,
    category: field.section || '默认分组',
    options: field.options,
    span: field.span,
    fullWidth: field.fullWidth,
  };
}

function docTemplateToUnified(doc: DocTemplate): UnifiedTemplate {
  const docId = `doc_${doc.id}`;
  const catIndex = DOC_CATEGORIES.indexOf(doc.cat);
  const categoryId = `cat_doc_${catIndex >= 0 ? catIndex : 0}`;
  const rawContent = richTemplateContents[String(doc.id)] || '';
  const isSpecial = docId === SPECIAL_TEMPLATE_ID;

  return {
    id: docId,
    source: 'doc',
    name: doc.name,
    category: doc.cat,
    categoryId,
    version: 'V1.0',
    paperSize: 'A4',
    fontFamily: '宋体',
    fontSize: 14,
    content: isSpecial ? SPECIAL_CONTENT_MARKER : rawContent,
    fields: doc.fields.map((f: DocField, i: number) => convertDocField(f, i)),
    layout: doc.layout,
    docType: doc.docType,
    createdAt: Date.now(),
    createdBy: '系统',
    updatedAt: Date.now(),
    updatedBy: '系统',
    audited: true,
    auditor: '系统',
    isSpecial,
  };
}

// ---------- Custom (Legacy) Template Conversion ----------

function emrTemplateToUnified(emr: EmrTemplate): UnifiedTemplate {
  return {
    id: emr.id,
    source: 'custom',
    name: emr.name,
    category: emr.category,
    categoryId: emr.categoryId,
    version: emr.version,
    paperSize: emr.paperSize,
    fontFamily: emr.fontFamily,
    fontSize: emr.fontSize,
    content: emr.content,
    fields: emr.fields.map((f: TemplateField) => ({
      id: f.id,
      name: f.name,
      key: f.key,
      type: f.type as UnifiedTemplateField['type'],
      category: f.category,
      options: f.options,
    })),
    createdAt: emr.createdAt,
    createdBy: emr.createdBy,
    updatedAt: emr.updatedAt,
    updatedBy: emr.updatedBy,
    audited: emr.audited,
    auditor: emr.auditor,
  };
}

// ---------- Storage Helpers ----------

function loadModifiedFromStorage(): Record<string, Partial<UnifiedTemplate>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<string, Partial<UnifiedTemplate>>;
    }
  } catch {
    // ignore
  }
  return {};
}

function saveModifiedToStorage(
  modified: Record<string, Partial<UnifiedTemplate>>
): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(modified));
}

// ---------- Base Templates (read-only source) ----------

function getBaseDocTemplates(): UnifiedTemplate[] {
  return docTemplates.map((d: DocTemplate) => docTemplateToUnified(d));
}

function getBaseCustomTemplates(): UnifiedTemplate[] {
  // Only keep the "latest" of each code from MOCK_TEMPLATES for the unified list.
  const latestMap = new Map<string, EmrTemplate>();
  for (const t of MOCK_TEMPLATES) {
    const existing = latestMap.get(t.code);
    if (!existing || t.updatedAt > existing.updatedAt) {
      latestMap.set(t.code, t);
    }
  }
  const latest = Array.from(latestMap.values());
  return latest.map((e: EmrTemplate) => emrTemplateToUnified(e));
}

// ---------- Merged Templates (base + user modifications + custom-created) ----------

let customTemplatesCache: UnifiedTemplate[] | null = null;
let customTemplatesModified: number = 0;

function getCustomTemplates(): UnifiedTemplate[] {
  if (customTemplatesCache) return customTemplatesCache;
  customTemplatesCache = getBaseCustomTemplates();
  return customTemplatesCache;
}

function getAllTemplates(): UnifiedTemplate[] {
  const docBase = getBaseDocTemplates();
  const modified = loadModifiedFromStorage();
  const custom = getCustomTemplates();

  // Apply user modifications on top of doc templates
  const mergedDocs = docBase.map((t: UnifiedTemplate) => {
    const patch = modified[t.id];
    if (patch) {
      return { ...t, ...patch, updatedAt: patch.updatedAt ?? t.updatedAt };
    }
    return t;
  });

  return [...mergedDocs, ...custom];
}

// ---------- Category Helpers ----------

function buildDocCategories(): UnifiedCategory[] {
  const allTemplates = getAllTemplates();
  return DOC_CATEGORIES.map((catName: string, index: number) => {
    const catId = `cat_doc_${index}`;
    const count = allTemplates.filter(
      (t: UnifiedTemplate) => t.source === 'doc' && t.categoryId === catId
    ).length;
    return {
      id: catId,
      name: catName,
      count,
    };
  });
}

function buildCustomCategory(): UnifiedCategory {
  const count = getCustomTemplates().length;
  return {
    id: CUSTOM_CATEGORY_ID,
    name: CUSTOM_CATEGORY_NAME,
    count,
  };
}

// ---------- Public API ----------

export function getAllCategories(): UnifiedCategory[] {
  return [...buildDocCategories(), buildCustomCategory()];
}

export function getTemplatesByCategory(categoryId: string): UnifiedTemplate[] {
  const all = getAllTemplates();
  if (categoryId === CUSTOM_CATEGORY_ID) {
    return all.filter((t: UnifiedTemplate) => t.source === 'custom');
  }
  return all.filter(
    (t: UnifiedTemplate) =>
      t.source === 'doc' && t.categoryId === categoryId
  );
}

export function getTemplateById(id: string): UnifiedTemplate | undefined {
  return getAllTemplates().find((t: UnifiedTemplate) => t.id === id);
}

export function searchTemplates(keyword: string): UnifiedTemplate[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return [];
  return getAllTemplates().filter(
    (t: UnifiedTemplate) =>
      t.name.toLowerCase().includes(kw) ||
      t.category.toLowerCase().includes(kw)
  );
}

export function updateTemplate(
  id: string,
  patch: Partial<UnifiedTemplate>
): UnifiedTemplate | undefined {
  const template = getTemplateById(id);
  if (!template) return undefined;

  if (template.source === 'doc') {
    // Save modification patch to localStorage
    const modified = loadModifiedFromStorage();
    const existing = modified[id] || {};
    const merged: Partial<UnifiedTemplate> = {
      ...existing,
      ...patch,
      updatedAt: Date.now(),
    };
    modified[id] = merged;
    saveModifiedToStorage(modified);
    return { ...template, ...merged, updatedAt: merged.updatedAt! };
  }

  // Custom template: update in-memory cache + localStorage
  const customs = getCustomTemplates();
  const idx = customs.findIndex((t: UnifiedTemplate) => t.id === id);
  if (idx === -1) return undefined;
  const updated: UnifiedTemplate = {
    ...customs[idx],
    ...patch,
    updatedAt: Date.now(),
  };
  customs[idx] = updated;
  customTemplatesModified += 1;
  persistCustomTemplates(customs);
  return updated;
}

export function createTemplate(
  data: Omit<UnifiedTemplate, 'id' | 'createdAt' | 'updatedAt'> & {
    id?: string;
  }
): UnifiedTemplate {
  const now = Date.now();
  const newTemplate: UnifiedTemplate = {
    ...data,
    id: data.id || `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    source: 'custom',
    createdAt: now,
    updatedAt: now,
  } as UnifiedTemplate;

  const customs = [...getCustomTemplates(), newTemplate];
  customTemplatesCache = customs;
  customTemplatesModified += 1;
  persistCustomTemplates(customs);
  return newTemplate;
}

export function deleteTemplate(id: string): boolean {
  const template = getTemplateById(id);
  if (!template) return false;

  if (template.source === 'doc') {
    // Cannot delete official templates
    return false;
  }

  const customs = getCustomTemplates().filter(
    (t: UnifiedTemplate) => t.id !== id
  );
  customTemplatesCache = customs;
  customTemplatesModified += 1;
  persistCustomTemplates(customs);
  return true;
}

export function getTemplateVersions(
  templateCode?: string
): UnifiedTemplate[] {
  // For doc templates: only one version
  // For custom templates: find all versions by code from MOCK_TEMPLATES
  if (!templateCode) return [];

  // Check if it's a doc template (no version history)
  const tmpl = getAllTemplates().find(
    (t: UnifiedTemplate) => t.id === templateCode
  );
  if (tmpl && tmpl.source === 'doc') {
    return [tmpl];
  }

  // For custom templates, return all versions with matching code
  const matchingEmr = MOCK_TEMPLATES.filter(
    (e: EmrTemplate) => e.code === (tmpl ? getEmrCode(tmpl) : templateCode)
  );
  if (matchingEmr.length > 0) {
    return matchingEmr
      .map((e: EmrTemplate) => emrTemplateToUnified(e))
      .sort((a: UnifiedTemplate, b: UnifiedTemplate) => b.updatedAt - a.updatedAt);
  }

  // If not found in mock, check custom templates
  const customs = getCustomTemplates().filter(
    (t: UnifiedTemplate) => t.id === templateCode
  );
  return customs;
}

// Helper: derive a "code" from custom template (use id as proxy if no code field)
function getEmrCode(tmpl: UnifiedTemplate): string {
  // Find the matching emr template by id
  const emr = MOCK_TEMPLATES.find((e: EmrTemplate) => e.id === tmpl.id);
  return emr?.code || tmpl.id;
}

// Persist custom templates to a separate storage key
const CUSTOM_STORAGE_KEY = 'unified_templates_custom';

function persistCustomTemplates(templates: UnifiedTemplate[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(templates));
  } catch {
    // ignore
  }
}

function loadCustomTemplatesFromStorage(): UnifiedTemplate[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as UnifiedTemplate[];
    }
  } catch {
    // ignore
  }
  return null;
}

// Initialize custom cache: prefer stored version, fall back to base
(function initCustomCache() {
  const stored = loadCustomTemplatesFromStorage();
  if (stored && stored.length > 0) {
    customTemplatesCache = stored;
  }
})();
