/**
 * 门诊处方笺 HTML 生成（1:1 复刻纸质样张）
 *
 * 版式按纸质样张（1440×2087，6.857px/mm）逐像素换算成毫米绝对值排布：
 *   抬头：居中院名（一行写完，无条形码）→ 门诊处方笺 → 右上【普通】（距右线 16.2mm）
 *   处方编号（左缩进 8.6mm）
 *   四行字段网格：列宽 17.6/45.5/23.9/17.5/13.7/18.5/30.2/22.6mm，行高 8.5/7.9/8.6/15.9mm
 *   R 用药区：R：在左 5.1mm，药名 12.4mm、剂型中心 123.1mm、数量右端距右 19.5mm
 *   页脚：医师签章 45.2mm / 计价 66.9mm / 审核调配 77.3mm，两行高 19.3 / 17.4mm
 *
 * 查看 / 打印 / 导出图片三态共用同一份 HTML，避免三处版式跑偏。
 */

export interface PrescriptionDrug {
  /** 药品通用名（含盐基与剂型，如「草酸艾司西酞普兰片」） */
  name: string;
  /** 剂型中文，如「片剂」 */
  form?: string;
  /** 规格，如「10mg*28片」 */
  spec?: string;
  /** 商品名，如「来士普」 */
  brandName?: string;
  /** 生产厂家 */
  manufacturer?: string;
  /** 数量数字，如「3」 */
  quantity?: string;
  /** 数量单位，如「盒」 */
  unit?: string;
  /** 规格内装量，如「18片」 */
  specCount?: string;
  /** 给药途径，如「口服」 */
  route?: string;
  /** 单次剂量，如「25mg」 */
  dosageAmount?: string;
  /** 频次，如「每日3次」 */
  frequency?: string;
  /** 用药备注，如「过敏者禁用」 */
  note?: string;
}

export interface PrescriptionSheetOptions {
  hospitalName?: string;
  hospitalEnName?: string;
  /** 处方编号，不传按时间派生 */
  prescriptionNo?: string;
  /** 右上角处方类型角标，默认【普通】 */
  typeTag?: string;
  patientName: string;
  gender?: string;
  age?: string;
  department?: string;
  /** 登记号（门诊号/病案号） */
  regNo?: string;
  /** 医保号 */
  insuranceNo?: string;
  /** 是否皮试 */
  skinTest?: string;
  /** 取药地点，默认「门诊西药房」 */
  takePlace?: string;
  /** 取药窗口 */
  takeWindow?: string;
  /** 诊断 */
  diagnosis?: string;
  drugs: PrescriptionDrug[];
  /** 计价合计，为空显示「—」 */
  totalPrice?: number | null;
  doctorName?: string;
  /** 医师签名图（data URI / 相对路径），为空退化为姓名文字 */
  doctorSignature?: string;
  dispenserName?: string;
  dispenserSignature?: string;
  checkerName?: string;
  checkerSignature?: string;
  /** 打印时间，默认取当前时刻 */
  printTime?: string;
}

/** 剂型英文键 → 处方笺上的中文剂型 */
export const FORM_PRINT_LABELS: Record<string, string> = {
  tablet: '片剂',
  'sustained-release': '缓释片',
  'controlled-release': '控释片',
  capsule: '胶囊',
  injection: '注射液',
  'oral-solution': '口服液',
  sublingual: '舌下片',
  granule: '颗粒剂',
  suspension: '混悬液',
  'dry-suspension': '干混悬剂',
  syrup: '糖浆',
  suppository: '栓剂',
  'effervescent-tablet': '泡腾片',
  'enteric-tablet': '肠溶片',
  'enteric-capsule': '肠溶胶囊',
  chewable: '咀嚼片',
  'dispersible-tablet': '分散片',
  drop: '滴剂',
  'eye-drops': '滴眼液',
  'nasal-spray': '喷鼻剂',
  buccal: '含片',
  ointment: '软膏',
  cream: '乳膏',
  gel: '乳胶剂',
  lotion: '洗剂',
  'transdermal-patch': '贴片',
  'powder': '散剂',
  'soft-capsule': '软胶囊',
};

/** 剂型转中文；已是中文直接返回，未知英文不落到纸面上 */
export const toChineseForm = (form?: string): string => {
  const raw = String(form || '').trim();
  if (!raw) return '';
  if (/[\u4e00-\u9fa5]/.test(raw)) return raw;
  const key = raw.toLowerCase();
  if (FORM_PRINT_LABELS[key]) return FORM_PRINT_LABELS[key];
  const compact = key.replace(/[-_\s]/g, '');
  const hit = Object.keys(FORM_PRINT_LABELS).find((k) => k.replace(/[-_\s]/g, '') === compact);
  return hit ? FORM_PRINT_LABELS[hit] : '';
};

/** 频次去英文缩写：每日1次(QD) → 每日1次 */
export const toChineseFrequency = (frequency?: string): string => {
  return String(frequency || '')
    .replace(/[（(]\s*[A-Za-z/]{1,6}\s*[)）]/g, '')
    .replace(/\s+/g, '')
    .trim();
};

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const pad2 = (n: number): string => String(n).padStart(2, '0');

const formatNow = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes(),
  )}:${pad2(d.getSeconds())}`;
};

/** 处方编号：yyyyMMddHHmmss（13 位数字，不带字母） */
const buildPrescriptionNo = (): string => {
  const d = new Date();
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}${pad2(d.getHours())}${pad2(
    d.getMinutes(),
  )}${pad2(d.getSeconds())}`.slice(-13).padStart(13, '0');
};

/** 签章图：底部左侧贴格，无签名图时不占位 */
const signatureImage = (
  signature: string | undefined,
  name: string | undefined,
  style: string,
): string => {
  const sig = String(signature || '').trim();
  if (!sig) return '';
  return `<img src="${escapeHtml(sig)}" alt="${escapeHtml(name || '签章')} 签名" style="${style}" />`;
};

/** 一味药：四行固定行高 7mm，行内绝对定位对齐样张 */
const buildDrugBlock = (drug: PrescriptionDrug, index: number): string => {
  const qtyText = drug.quantity
    ? `${drug.quantity}${drug.unit || ''}${drug.specCount ? `[${drug.specCount}]` : ''}`
    : '';
  const brandSpec: string[] = [];
  if (drug.brandName) brandSpec.push(`[${drug.brandName}]`);
  if (drug.spec) brandSpec.push(`[${drug.spec}]`);

  const formText = toChineseForm(drug.form);
  const usageParts: string[] = [];
  if (drug.route) usageParts.push(`<span class="u1">用法：</span><span class="u2">${escapeHtml(drug.route)}</span>`);
  if (drug.dosageAmount) usageParts.push(`<span class="u3">每次${escapeHtml(drug.dosageAmount)}</span>`);
  const freqText = toChineseFrequency(drug.frequency);
  if (freqText) usageParts.push(`<span class="u4">${escapeHtml(freqText)}</span>`);

  const lines: string[] = [];
  lines.push(
    `<div class="rx-l1"><span class="idx">${index + 1}、</span><span class="nm">${escapeHtml(
      drug.name,
    )}</span><span class="fm">${escapeHtml(formText)}</span><span class="qt">${escapeHtml(qtyText)}</span></div>`,
  );
  if (brandSpec.length) lines.push(`<div class="rx-l2">${escapeHtml(brandSpec.join(''))}</div>`);
  if (usageParts.length) lines.push(`<div class="rx-l3">${usageParts.join('')}</div>`);
  if (drug.note) {
    lines.push(`<div class="rx-l4"><span class="n1">注：</span><span class="n2">${escapeHtml(drug.note)}</span></div>`);
  }
  const height = lines.length * 7;
  return `<div class="rx-item" style="height:${height}mm">${lines.join('')}</div>`;
};

export function buildPrescriptionSheetHtml(opts: PrescriptionSheetOptions): string {
  const hospitalName = (opts.hospitalName || '').trim() || '奶龙国奶蛙市第一人民医院';
  const prescriptionNo = (opts.prescriptionNo || '').trim() || buildPrescriptionNo();
  const typeTag = (opts.typeTag || '【普通】').trim();
  const printTime = (opts.printTime || '').trim() || formatNow();
  const takePlace = (opts.takePlace || '门诊西药房').trim();
  const drugs = Array.isArray(opts.drugs) ? opts.drugs : [];
  const priceText =
    typeof opts.totalPrice === 'number' && Number.isFinite(opts.totalPrice) && opts.totalPrice > 0
      ? opts.totalPrice.toFixed(2)
      : '—';

  const drugBlocks: string[] = [];
  drugs.forEach((drug, idx) => {
    drugBlocks.push(buildDrugBlock(drug, idx));
  });
  if (drugBlocks.length === 0) drugBlocks.push('<div class="rx-empty">（本病历尚未开具药品）</div>');

  const doctorSig = signatureImage(
    opts.doctorSignature,
    opts.doctorName,
    'position:absolute;left:2mm;bottom:0.8mm;height:11mm;width:auto;max-width:40mm;object-fit:contain;',
  ) || `<span class="sign-name doctor-name">${escapeHtml(opts.doctorName || '')}</span>`;
  const dispenserSig = signatureImage(
    opts.dispenserSignature,
    opts.dispenserName || opts.doctorName,
    'position:absolute;right:3mm;top:0.6mm;height:8mm;width:auto;max-width:18mm;object-fit:contain;',
  ) || (opts.dispenserName ? `<span class="sign-name">${escapeHtml(opts.dispenserName)}</span>` : '');
  const checkerSig = signatureImage(
    opts.checkerSignature,
    opts.checkerName || opts.doctorName,
    'position:absolute;right:3mm;top:0.6mm;height:8mm;width:auto;max-width:18mm;object-fit:contain;',
  ) || (opts.checkerName ? `<span class="sign-name">${escapeHtml(opts.checkerName)}</span>` : '');

  const html: string[] = [];
  html.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>门诊处方笺</title>');
  html.push('<style>');
  html.push('@page { size: A4 portrait; margin: 6mm 10mm; }');
  html.push('* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }');
  html.push('html, body { margin: 0; background: #fff; }');
  html.push('body { padding: 6mm 10mm; font-family: "SimSun", "宋体", "Noto Serif CJK SC", serif; color: #000; -webkit-font-smoothing: antialiased; }');
  html.push('@media print { body { padding: 0; } }');
  // 整张纸固定 A4 可用高度，R 区弹性格子吸收剩余高度 → 页脚永远贴在最下方
  html.push('.sheet { position: relative; width: 189.5mm; height: 284mm; margin: 0 auto; display: flex; flex-direction: column; font-size: 14pt; }');
  // 抬头（绝对定位，保证行位固定）
  html.push('.rx-head { position: relative; height: 33mm; flex: 0 0 33mm; }');
  html.push('.rx-head .hosp { position: absolute; top: 0; left: 0; right: 0; text-align: center; font-family: "SimHei", "黑体", sans-serif; font-size: 21pt; font-weight: 900; -webkit-text-stroke: 0.4px currentColor; line-height: 1.15; white-space: nowrap; letter-spacing: 1px; }');
  html.push('.rx-head .doc-title { position: absolute; top: 11.6mm; left: 0; right: 0; text-align: center; font-family: "SimHei", "黑体", sans-serif; font-size: 20pt; font-weight: 900; -webkit-text-stroke: 0.4px currentColor; line-height: 1; letter-spacing: 1.2mm; white-space: nowrap; }');
  html.push('.rx-head .tag { position: absolute; top: 15.4mm; right: 16.2mm; font-family: "SimHei", "黑体", sans-serif; font-size: 13pt; font-weight: 900; -webkit-text-stroke: 0.4px currentColor; line-height: 1; white-space: nowrap; }');
  html.push('.rx-head .rx-no { position: absolute; top: 24.8mm; left: 8.6mm; font-size: 11pt; line-height: 1; white-space: nowrap; }');
  // 四行字段网格：列宽按样张像素换算
  html.push('table.rx-grid { width: 189.5mm; border-collapse: collapse; table-layout: fixed; flex: 0 0 auto; }');
  html.push('table.rx-grid td { border: 1px solid #000; padding: 0 2mm; vertical-align: middle; white-space: nowrap; overflow: hidden; font-size: 14pt; line-height: 1.2; }');
  html.push('table.rx-grid td.lbl { text-align: center; }');
  html.push('table.rx-grid td.val-name { font-family: "SimHei", "黑体", sans-serif; font-size: 20pt; font-weight: 900; -webkit-text-stroke: 0.4px currentColor; letter-spacing: 1px; }');
  html.push('table.rx-grid td.val-mid { text-align: center; }');
  html.push('table.rx-grid td.dx { vertical-align: top; padding-top: 2.2mm; font-size: 14pt; }');
  // R 区：弹性填满，保证页脚贴底
  html.push('.rx-body { position: relative; flex: 1 1 auto; min-height: 120mm; border: 1px solid #000; border-top: 0; overflow: hidden; }');
  html.push('.rx-body .rx-mark { position: absolute; left: 5.1mm; top: 2.4mm; font-family: "SimHei", "黑体", sans-serif; font-size: 16pt; font-weight: 900; -webkit-text-stroke: 0.4px currentColor; line-height: 1; letter-spacing: 1px; }');
  // R：独占一行，药品从下一行开始（与样张一致）
  html.push('.rx-list { position: absolute; left: 0; right: 0; top: 9.6mm; }');
  html.push('.rx-item { position: relative; margin-bottom: 1.6mm; }');
  html.push('.rx-item > div { position: absolute; left: 0; right: 0; height: 7mm; line-height: 7mm; font-size: 13.5pt; }');
  html.push('.rx-l1 { top: 0; }');
  html.push('.rx-l2 { top: 7mm; left: 20mm !important; right: auto !important; white-space: nowrap; }');
  html.push('.rx-l3 { top: 14mm; }');
  html.push('.rx-l4 { top: 21mm; }');
  html.push('.rx-l1 .idx { position: absolute; left: 4.5mm; }');
  html.push('.rx-l1 .nm { position: absolute; left: 12.4mm; white-space: nowrap; }');
  html.push('.rx-l1 .fm { position: absolute; left: 113mm; width: 20mm; text-align: center; white-space: nowrap; }');
  html.push('.rx-l1 .qt { position: absolute; right: 19.5mm; white-space: nowrap; }');
  html.push('.rx-l3 span { position: absolute; white-space: nowrap; }');
  html.push('.rx-l3 .u1 { left: 13.6mm; }');
  html.push('.rx-l3 .u2 { left: 29mm; }');
  html.push('.rx-l3 .u3 { left: 55.4mm; }');
  html.push('.rx-l3 .u4 { left: 88.7mm; }');
  html.push('.rx-l4 span { position: absolute; white-space: nowrap; }');
  html.push('.rx-l4 .n1 { left: 17.1mm; }');
  html.push('.rx-l4 .n2 { left: 24.9mm; }');
  html.push('.rx-empty { padding: 4mm 0 0 12.4mm; color: #000; }');
  // 页脚：三列 45.2 / 66.9 / 77.3mm，两行 19.3 / 17.4mm
  html.push('table.rx-foot { width: 189.5mm; border-collapse: collapse; table-layout: fixed; flex: 0 0 auto; }');
  html.push('table.rx-foot td { border: 1px solid #000; padding: 0; vertical-align: top; font-size: 14pt; line-height: 1.2; }');
  html.push('table.rx-foot td.c-doc { width: 45.2mm; height: 19.3mm; position: relative; padding: 1.8mm 2mm; }');
  html.push('table.rx-foot td.c-price { width: 66.9mm; padding: 1.8mm 2mm; white-space: nowrap; }');
  html.push('table.rx-foot td.c-check { width: 77.3mm; padding: 0; }');
  html.push('.check-line { position: relative; height: 9.65mm; padding: 2.4mm 2mm 0 3mm; white-space: nowrap; }');
  html.push('.check-line + .check-line { border-top: 1px solid #000; }');
  html.push('table.rx-foot td.c-tip-title { height: 17.4mm; padding: 1.8mm 2mm; white-space: nowrap; }');
  html.push('table.rx-foot td.c-tips { height: 17.4mm; padding: 1.8mm 2mm; line-height: 6.6mm; white-space: nowrap; }');
  html.push('.sign-name { font-family: "KaiTi", "楷体", serif; font-size: 13pt; }');
  html.push('.doctor-name { position: absolute; left: 2mm; bottom: 1.6mm; }');
  html.push('.print-time { flex: 0 0 auto; margin-top: 3mm; text-align: right; font-size: 11pt; line-height: 1; }');
  html.push('</style></head><body>');
  html.push('<div class="sheet">');

  // 抬头
  html.push('<div class="rx-head">');
  html.push(`<div class="hosp">${escapeHtml(hospitalName)}</div>`);
  html.push('<div class="doc-title">门诊处方笺</div>');
  html.push(`<div class="tag">${escapeHtml(typeTag)}</div>`);
  html.push(`<div class="rx-no">处方编号&nbsp;&nbsp;${escapeHtml(prescriptionNo)}</div>`);
  html.push('</div>');

  // 四行网格
  html.push('<table class="rx-grid">');
  html.push('<colgroup>');
  html.push('<col style="width:17.6mm"><col style="width:45.5mm"><col style="width:23.9mm"><col style="width:17.5mm">');
  html.push('<col style="width:13.7mm"><col style="width:18.5mm"><col style="width:30.2mm"><col style="width:22.6mm">');
  html.push('</colgroup>');
  html.push('<tbody>');
  html.push('<tr style="height:8.5mm">');
  html.push(`<td class="lbl" rowspan="2">姓名</td><td class="val-name" rowspan="2">${escapeHtml(opts.patientName || '')}</td>`);
  html.push(`<td class="lbl">性别</td><td class="val-mid">${escapeHtml(opts.gender || '')}</td>`);
  html.push(`<td class="lbl">年龄</td><td class="val-mid">${escapeHtml(opts.age || '')}</td>`);
  html.push(`<td class="lbl">是否皮试</td><td class="val-mid">${escapeHtml(opts.skinTest || '')}</td>`);
  html.push('</tr>');
  html.push('<tr style="height:7.9mm">');
  html.push(`<td class="lbl">取药地点</td><td class="val-mid" colspan="3">${escapeHtml(takePlace)}</td>`);
  html.push(`<td class="lbl">取药窗口</td><td class="val-mid">${escapeHtml(opts.takeWindow || '')}</td>`);
  html.push('</tr>');
  html.push('<tr style="height:8.6mm">');
  html.push(`<td class="lbl">科室</td><td class="val-mid">${escapeHtml(opts.department || '')}</td>`);
  html.push(`<td class="lbl">登记号</td><td class="val-mid" colspan="3">${escapeHtml(opts.regNo || '')}</td>`);
  html.push(`<td class="lbl">医保号</td><td class="val-mid">${escapeHtml(opts.insuranceNo || '')}</td>`);
  html.push('</tr>');
  html.push('<tr style="height:15.9mm">');
  html.push(`<td class="dx" colspan="8">诊断：${escapeHtml(opts.diagnosis || '')}</td>`);
  html.push('</tr>');
  html.push('</tbody></table>');

  // R 用药区
  html.push('<div class="rx-body">');
  html.push('<div class="rx-mark">R：</div>');
  html.push(`<div class="rx-list">${drugBlocks.join('')}</div>`);
  html.push('</div>');

  // 页脚
  html.push('<table class="rx-foot"><tbody>');
  html.push('<tr style="height:19.3mm">');
  html.push(`<td class="c-doc">医师签章${doctorSig}</td>`);
  html.push(`<td class="c-price">计价&nbsp;&nbsp;${escapeHtml(priceText)}元</td>`);
  html.push('<td class="c-check">');
  html.push(`<div class="check-line">审核\\调配人${dispenserSig}</div>`);
  html.push(`<div class="check-line">核对\\发药人${checkerSig}</div>`);
  html.push('</td>');
  html.push('</tr>');
  html.push('<tr style="height:17.4mm">');
  html.push('<td class="c-tip-title">药师提示：</td>');
  html.push('<td class="c-tips" colspan="2">1、请阅读说明书或遵医嘱用药；&nbsp;2、请在窗口点清药品；<br />3、处方当日有效；&nbsp;4、药品一经发出概不退换</td>');
  html.push('</tr>');
  html.push('</tbody></table>');

  html.push(`<div class="print-time">打印时间：${escapeHtml(printTime)}</div>`);
  html.push('</div></body></html>');
  return html.join('');
}
