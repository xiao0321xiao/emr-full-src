/* 住院证统一规格与登记号口径（网页预览 / 打印 / 导出图片 / 导出 Word 共用）。
   医院要求业务专用章直径 6cm，改这里即四端同步，避免各处硬编码漂移。 */
export const CERT_STAMP_SIZE_MM = 60;

/** 登记号：后端未存时与门诊/HIS 列表同口径派生（ZZ + 记录 id 后 8 位），保证四端不出现空登记号 */
export function resolveCertificateRegNo(data: { registrationNo?: string; id?: string }): string {
  if (data.registrationNo) return data.registrationNo;
  if (data.id) return `ZZ${data.id.slice(-8).toUpperCase()}`;
  return '';
}

/** 科室/病区只保留末级名称：历史数据存成「精神病学科·精神病学科·…·精神科一病区」，打印只印「精神科一病区」 */
export function stripDeptHierarchyPrefix(raw?: string): string {
  const text = String(raw || '').trim();
  if (!text) return '';
  const segments = text.split(/[·・]/).map((s) => s.trim()).filter(Boolean);
  if (segments.length <= 1) return text;
  return segments[segments.length - 1];
}

/** 病区名：历史数据只存了裸「一病区」时用科室全称（科室本身是病区名）补全，避免打印成「一病区」 */
export function resolveWardName(ward?: string, dept?: string): string {
  const w = stripDeptHierarchyPrefix(ward);
  const d = stripDeptHierarchyPrefix(dept);
  if (w && !/^[一二三四五六七八九十百0-9]*病区$/.test(w)) return w;
  if (d && /病区$/.test(d)) return d;
  return w;
}
