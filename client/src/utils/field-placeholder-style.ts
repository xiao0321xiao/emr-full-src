/**
 * 字段占位符统一样式（花括号样式）
 *
 * 三套来源统一：
 * 1. 门诊富文本模板（rich-content-templates.ts）
 * 2. 住院富文本完整模板（rich-full-templates.ts）
 * 3. RichTextEditor 编辑器内字段
 *
 * 统一规则：
 * - 编辑态：{{字段名}} + 极浅底纹 + 灰色文字
 * - 展示/打印态（有值）：正常值，无边框无背景
 * - 展示/打印态（无值）：下划线 + 透明文字
 */

/** 字段占位符 - 编辑态花括号样式（内联 style 字符串） */
export const FIELD_BRACE_EDIT_STYLE =
  'color:#475569;background-color:#f8fafc;padding:0 2px;cursor:pointer;' +
  'white-space:nowrap;vertical-align:baseline;font-size:inherit;' +
  'line-height:inherit;font-family:inherit;display:inline;';

/** 字段占位符 - 非编辑态（展示/打印）样式：普通内联文本，无边框无背景 */
export const FIELD_DISPLAY_STYLE =
  'display:inline;background:transparent;border:none;padding:0;' +
  'color:inherit;font-size:inherit;font-family:inherit;line-height:inherit;';

/**
 * 生成编辑态花括号字段 HTML（用于模板生成）
 * @param key 字段 key（data-field）
 * @param label 字段显示名
 */
export function buildBraceFieldHtml(key: string, label: string): string {
  return (
    `<span class="field-placeholder" data-field="${key}" data-label="${label}" ` +
    `style="${FIELD_BRACE_EDIT_STYLE}">{{${label}}}</span>`
  );
}
