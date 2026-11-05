/**
 * 富文本模板占位符替换引擎
 * 将模板 HTML 中的 {字段名} 占位符（.field-placeholder span）替换为真实数据
 *
 * 注意：
 * - replaceTemplateFields 依赖 DOMParser，仅在浏览器环境可用
 * - replacePlaceholdersInString 为纯字符串替换，Node.js / 浏览器均可使用
 */

export interface ReplaceContext {
  patient?: {
    name?: string;
    gender?: string;
    age?: string | number;
    idCard?: string;
    phone?: string;
    address?: string;
    patientNo?: string;
    inpatientNo?: string;
    outpatientNo?: string;
    bedNo?: string;
    department?: string;
    ward?: string;
    admissionDate?: string;
    dischargeDate?: string;
    [key: string]: string | number | undefined;
  };
  doctor?: {
    name?: string;
    title?: string;
    department?: string;
    [key: string]: string | undefined;
  };
  record?: {
    recordNo?: string;
    visitDate?: string;
    [key: string]: string | undefined;
  };
  diagnosis?: {
    mainDiagnosis?: string;
    [key: string]: string | undefined;
  };
  [key: string]: Record<string, string | number | undefined> | undefined;
}

/**
 * 字段查找优先级顺序
 */
const CATEGORY_PRIORITY: Array<keyof ReplaceContext> = [
  'patient',
  'doctor',
  'record',
  'diagnosis',
];

/**
 * 在 context 中按优先级查找字段值
 * 先查 patient → doctor → record → diagnosis，最后查 context 顶层其他分类
 */
function findValueInContext(
  key: string,
  context: ReplaceContext
): string | number | undefined {
  // 1. 按优先级查已知分类
  for (const category of CATEGORY_PRIORITY) {
    const group = context[category];
    if (group && typeof group === 'object' && key in group) {
      const val = group[key];
      if (val !== undefined && val !== null && val !== '') {
        return val;
      }
    }
  }

  // 2. 查 context 顶层其他分类（非已知分类的自定义分组）
  const knownSet = new Set(CATEGORY_PRIORITY);
  for (const category of Object.keys(context)) {
    if (knownSet.has(category)) continue;
    const group = context[category];
    if (group && typeof group === 'object' && key in group) {
      const val = group[key];
      if (val !== undefined && val !== null && val !== '') {
        return val;
      }
    }
  }

  return undefined;
}

/**
 * 将富文本 HTML 中的 {字段名} 占位符替换为真实数据
 * 遍历所有 .field-placeholder span，读取 data-field 属性，
 * 在 context 中找到值后替换为纯文本（去掉橙黄高亮样式），
 * 找不到值时保留原样（橙黄占位符不变）。
 *
 * 仅在浏览器环境可用（依赖 DOMParser / document）
 */
export function replaceTemplateFields(
  html: string,
  context: ReplaceContext
): string {
  if (typeof html !== 'string' || !html) return html;
  if (typeof document === 'undefined' || typeof DOMParser === 'undefined') {
    // 非浏览器环境直接返回原 HTML
    return html;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // 处理解析错误（如 DOMParser 返回错误文档）
  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    return html;
  }

  const placeholders = doc.querySelectorAll('.field-placeholder');

  placeholders.forEach((el) => {
    const key = el.getAttribute('data-field') || '';
    if (!key) return;

    const value = findValueInContext(key, context);
    if (value !== undefined && value !== null && value !== '') {
      // 替换为纯文本节点，去掉橙黄高亮样式
      const textNode = doc.createTextNode(String(value));
      el.parentNode?.replaceChild(textNode, el);
    }
    // 找不到值保持原样（橙黄占位符保留）
  });

  return doc.body.innerHTML;
}

/**
 * 从模板的 fields 中提取所有字段 key
 */
export function extractFieldKeys(
  fields: Array<{ key: string; name: string; category?: string }>
): string[] {
  if (!Array.isArray(fields)) return [];
  return fields.map((f) => f.key).filter(Boolean);
}

/**
 * 简单字符串替换：直接用正则替换 {key} 形式的占位符
 * 不解析 DOM，不依赖浏览器，适用于纯文本或轻量场景
 *
 * 注意：只做字面量 {key} → value 替换，不会移除 HTML 中的 span 样式
 */
export function replacePlaceholdersInString(
  html: string,
  data: Record<string, string>
): string {
  if (typeof html !== 'string' || !html) return html;
  return html.replace(/\{([^}]+)\}/g, (match, key) => {
    const k = String(key);
    return data[k] !== undefined && data[k] !== '' ? data[k] : match;
  });
}
