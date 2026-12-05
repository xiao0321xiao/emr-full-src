/* 住院证统一规格与登记号口径（网页预览 / 打印 / 导出图片 / 导出 Word 共用）。
   医院要求业务专用章直径 6cm，改这里即四端同步，避免各处硬编码漂移。 */
export const CERT_STAMP_SIZE_MM = 60;

/** 登记号：后端未存时与门诊/HIS 列表同口径派生（ZZ + 记录 id 后 8 位），保证四端不出现空登记号 */
export function resolveCertificateRegNo(data: { registrationNo?: string; id?: string }): string {
  if (data.registrationNo) return data.registrationNo;
  if (data.id) return `ZZ${data.id.slice(-8).toUpperCase()}`;
  return '';
}
