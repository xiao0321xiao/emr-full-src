const FILENAME_ILLEGAL_CHARS = /[\\/:*?"<>|]/g;

/**
 * 清理文件名中非法字符（Windows / macOS 通用非法字符）。
 * 过滤字符：\ / : * ? " < > |
 */
export function safeFileName(name: string): string {
  if (!name) return '';
  return name.replace(FILENAME_ILLEGAL_CHARS, '_').trim();
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface BuildExportFileNameOptions {
  patientName?: string;
  docName?: string;
  suffix?: string;
}

/**
 * 生成导出文件名。
 * 格式：{docName}_{patientName}_{YYYY-MM-DD}
 * - patientName 缺省用「患者」
 * - docName 缺省用「病历」
 * - suffix 可选后缀（如 '模板'、'打印'），会追加到日期后
 * - 所有段都经过 safeFileName 过滤非法字符
 *
 * @param patientName 患者姓名
 * @param docName 文档名称
 * @param suffix 可选后缀
 */
export function buildExportFileName(
  patientName?: string,
  docName?: string,
  suffix?: string,
): string {
  const safeDocName = safeFileName(docName || '病历') || '病历';
  const safePatient = safeFileName(patientName || '患者') || '患者';
  const dateStr = formatDate(new Date());

  const parts: string[] = [safeDocName, safePatient, dateStr];

  if (suffix) {
    const safeSuffix = safeFileName(suffix);
    if (safeSuffix) parts.push(safeSuffix);
  }

  return parts.join('_');
}
