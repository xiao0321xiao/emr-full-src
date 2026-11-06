/**
 * 病程文书二级标题中英文映射与格式化工具
 *
 * 用法：
 *   renderEmrSectionedText(text, mode) — 把纯文本里的【标题】或"一、标题"行，
 *   渲染成带中英文两行的二级标题块。
 *
 * mode:
 *   - 'html': 返回 HTML 字符串（供 dangerouslySetInnerHTML / 打印模板使用）
 *   - 'react': 返回 JSX 元素数组（供 React 组件内使用）
 *
 * 识别规则：
 *   1. 【中文标题】—— 方括号包裹、独占一行、内容为常见医学文书标题
 *   2. 一、二、三、四、五、六、七、八、九、十、标题—— 中文数字序号开头
 *   3. 1. 2. 3. 标题—— 阿拉伯数字点号开头
 *
 * 只把匹配到英文名映射表的行当成标题；未匹配的行保留原样。
 * 正文里的"1. xxx"普通列表项不会被误判，因为它们后面跟的内容不是已知标题词。
 */

export const SECTION_EN_MAP: Record<string, string> = {
  '病例特点': 'CASE FEATURES',
  '初步诊断': 'INITIAL DIAGNOSIS',
  '诊断依据': 'DIAGNOSTIC BASIS',
  '鉴别诊断': 'DIFFERENTIAL DIAGNOSIS',
  '诊疗计划': 'TREATMENT PLAN',
  '主诉': 'CHIEF COMPLAINT',
  '现病史': 'HISTORY OF PRESENT ILLNESS',
  '既往史': 'PAST MEDICAL HISTORY',
  '个人史': 'PERSONAL HISTORY',
  '家族史': 'FAMILY HISTORY',
  '体格检查': 'PHYSICAL EXAMINATION',
  '辅助检查': 'AUXILIARY EXAMINATION',
  '诊断': 'DIAGNOSIS',
  '治疗意见': 'TREATMENT ADVICE',
  '基本信息': 'BASIC INFORMATION',
  '医护团队': 'MEDICAL TEAM',
  '住院须知': 'ADMISSION NOTICE',
  '安全告知': 'SAFETY NOTICE',
  '医疗告知': 'MEDICAL NOTICE',
  '费用告知': 'FEE NOTICE',
  '病例分型': 'CASE CLASSIFICATION',
};


/**
 * 从一行文本中提取纯中文标题名（去掉序号、方括号等前缀）。
 * 若该行不像标题，返回 null。
 */
export function extractSectionTitle(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // 【标题】形式
  const bracketMatch = trimmed.match(/^【(.+?)】\s*$/);
  if (bracketMatch) {
    const name = bracketMatch[1].trim();
    if (SECTION_EN_MAP[name]) return name;
    // 即使不在映射表，【】独占一行的也当成标题（只去括号不加英文）
    if (trimmed.startsWith('【') && trimmed.endsWith('】')) return name;
  }

  // 序号 + 标题：一、标题 / 1. 标题 / 1、标题
  const numMatch = trimmed.match(/^(?:[一二三四五六七八九十百]+、|\d+\. |\d+、)(.+)$/);
  if (numMatch) {
    const name = numMatch[1].trim();
    // 只有映射表里有的才当标题，避免把正文里的"1. xxx"列表项误判
    if (SECTION_EN_MAP[name]) return name;
  }

  return null;
}

/**
 * 把纯文本按行切分，识别标题行，生成带样式的 HTML 字符串。
 * 非标题行用 <p> 包裹（保留空白）。
 */
export function renderEmrSectionsHtml(text: string): string {
  if (!text) return '';
  const lines = text.split('\n');
  const parts: string[] = [];
  let paragraphBuf: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuf.length === 0) return;
    const content = paragraphBuf
      .map((l) => l || '&nbsp;')
      .join('<br/>');
    parts.push(`<p class="emr-paragraph">${content}</p>`);
    paragraphBuf = [];
  };

  for (const line of lines) {
    const title = extractSectionTitle(line);
    if (title) {
      flushParagraph();
      const en = SECTION_EN_MAP[title] || '';
      parts.push(
        `<div class="emr-section-title">` +
          `<div class="emr-section-title-cn">${escapeHtml(title)}</div>` +
          (en ? `<div class="emr-section-title-en">${escapeHtml(en)}</div>` : '') +
          `</div>`,
      );
    } else {
      paragraphBuf.push(escapeHtml(line));
    }
  }
  flushParagraph();
  return parts.join('\n');
}

/**
 * 病程文书二级标题 CSS（屏幕显示 + 打印通用）。
 * 用在打印模板里时请 embed 到 <style> 中；用在 React 组件里时请 import 并加进全局样式。
 */
export const EMR_SECTION_TITLE_CSS = `
  .emr-section-title {
    margin: 12px 0 6px;
    text-align: left;
  }
  .emr-section-title-cn {
    font-size: 15.4px;           /* 正文 14px 的 1.1 倍 */
    font-weight: bold;
    color: #1a202c;
    line-height: 1.4;
  }
  .emr-section-title-en {
    font-size: 11.5px;
    font-weight: 500;
    color: #475569;
    letter-spacing: 0.12em;       /* 撑开使宽度与中文大致等长 */
    line-height: 1.4;
    margin-top: 1px;
    text-transform: uppercase;
  }
  .emr-paragraph {
    margin: 0;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
    white-space: normal;
  }
`;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
