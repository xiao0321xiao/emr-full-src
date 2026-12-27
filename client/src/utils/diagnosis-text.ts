/**
 * 诊断文本工具：多个疾病统一用「1. 2. 3.」序号分行，不再用顿号串在一行。
 * 括号内的顿号不算分隔符（如「抑郁发作（中度、重度）」保持整体）。
 */
const SEPARATORS = '、；;，,';

function stripLeadingNumber(text: string): string {
  return text.replace(/^\s*\d+\s*[.、)．]\s*/, '').trim();
}

/** 拆分：按换行 + 顿号/分号/逗号拆成独立疾病条目，自动去掉已有序号 */
export function splitDiagnosisEntries(value?: string | null): string[] {
  const text = String(value ?? '').replace(/\r\n?/g, '\n').trim();
  if (!text) return [];
  const result: string[] = [];
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    let depth = 0;
    let buf = '';
    for (const ch of line) {
      if ('（(【['.indexOf(ch) >= 0) depth += 1;
      else if ('）)】]'.indexOf(ch) >= 0) depth = Math.max(0, depth - 1);
      if (depth === 0 && SEPARATORS.indexOf(ch) >= 0) {
        const piece = stripLeadingNumber(buf);
        if (piece) result.push(piece);
        buf = '';
      } else {
        buf += ch;
      }
    }
    const tail = stripLeadingNumber(buf);
    if (tail) result.push(tail);
  }
  return result;
}

/** 输出带序号的多行文本：1. 甲\n2. 乙 */
export function formatDiagnosisNumbered(value?: string | null): string {
  const entries = splitDiagnosisEntries(value);
  return entries.map((item, index) => `${index + 1}. ${item}`).join('\n');
}
