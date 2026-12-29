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

/** 一味药：四行固定行高 7mm，行内绝对定位对齐样张；返回 HTML 与实际占高，供整页缩放 */
const buildDrugBlock = (drug: PrescriptionDrug, index: number): { html: string; heightMm: number } => {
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
  return { html: `<div class="rx-item" style="height:${height}mm">${lines.join('')}</div>`, heightMm: height };
};

// 「R：」字样直接取自湘雅二院样张截图，保证字形与原版 1:1
const RX_MARK_IMAGE =
  'data:image/png;base64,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';

export function buildPrescriptionSheetHtml(opts: PrescriptionSheetOptions): string {
  const hospitalName = (opts.hospitalName || '').trim() || '奶龙国奶蛙市第一人民医院';
  const prescriptionNo = (opts.prescriptionNo || '').trim() || buildPrescriptionNo();
  const typeTag = (opts.typeTag || '【普通】').trim();
  const printTime = (opts.printTime || '').trim() || formatNow();
  const takePlace = (opts.takePlace || '精卫楼药房').trim();
  const drugs = Array.isArray(opts.drugs) ? opts.drugs : [];
  const priceText =
    typeof opts.totalPrice === 'number' && Number.isFinite(opts.totalPrice) && opts.totalPrice > 0
      ? opts.totalPrice.toFixed(2)
      : '—';

  const drugBlocks: string[] = [];
  let drugsTotalMm = 0;
  drugs.forEach((drug, idx) => {
    const block = buildDrugBlock(drug, idx);
    drugBlocks.push(block.html);
    drugsTotalMm += block.heightMm + 1.6;
  });
  if (drugBlocks.length === 0) drugBlocks.push('<div class="rx-empty">（本病历尚未开具药品）</div>');
  // 药味多到一页放不下时，整块 R 区按比例缩放（字号/行距同步变小），保证始终一张 A4 内显示完整
  const RX_AVAIL_MM = 119;
  const rxScale = drugsTotalMm > RX_AVAIL_MM ? Math.max(0.45, RX_AVAIL_MM / drugsTotalMm) : 1;

  const doctorSig = signatureImage(
    opts.doctorSignature,
    opts.doctorName,
    'position:absolute;left:2mm;bottom:0.8mm;height:11mm;width:auto;max-width:40mm;object-fit:contain;',
  ) || `<span class="sign-name doctor-name">${escapeHtml(opts.doctorName || '')}</span>`;
  const dispenserSig = signatureImage(
    opts.dispenserSignature,
    opts.dispenserName || opts.doctorName,
    'height:7.6mm;width:auto;max-width:20mm;object-fit:contain;vertical-align:-1.4mm;margin-left:1.2mm;',
  ) || (opts.dispenserName ? `<span class="sign-name">${escapeHtml(opts.dispenserName)}</span>` : '');
  const checkerSig = signatureImage(
    opts.checkerSignature,
    opts.checkerName || opts.doctorName,
    'height:7.6mm;width:auto;max-width:20mm;object-fit:contain;vertical-align:-1.4mm;margin-left:1.2mm;',
  ) || (opts.checkerName ? `<span class="sign-name">${escapeHtml(opts.checkerName)}</span>` : '');

  const html: string[] = [];
  html.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>门诊处方笺</title>');
  html.push('<style>');
  html.push('@page { size: A4 portrait; margin: 20mm 10mm; }');
  html.push('* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }');
  html.push('html, body { margin: 0; background: #fff; }');
  // body 不再额外留白：留白由 @page margin 与 .sheet 尺寸控制。
  // 否则屏幕渲染多出 6mm 上下内边距，导出图片会按 A4 正文高度多切出一页。
  html.push('body { padding: 0; font-family: "SimSun", "宋体", "Noto Serif CJK SC", serif; color: #000; -webkit-font-smoothing: antialiased; }');
  html.push('@media print { body { padding: 0; } }');
  // 整张纸固定为 A4 正文区高度（297 - 20*2 = 257mm），与导出图片的 20mm 页边距一致，
  // 保证预览 / 打印 / 导出图片三态都是完整的一张 A4，不会拦腰分成两页
  // 尺寸统一用整数 px（1mm≈3.7795px），保证每条表格线都落在整像素边界上：
  // 否则 mm 换算出的边界落在半像素处，横线/竖线会时粗时细（打印预览里尤其明显）。
  html.push('.sheet { position: relative; width: 716px; height: 960px; margin: 0 auto; display: flex; flex-direction: column; font-size: 14pt; }');
  // 抬头（绝对定位，保证行位固定）
  html.push('.rx-head { position: relative; height: 126px; flex: 0 0 126px; }');
  html.push('.rx-head .hosp { position: absolute; top: 0; left: 0; right: 0; text-align: center; font-family: "SimSun", "宋体", serif; font-size: 21pt; font-weight: normal; line-height: 1.15; white-space: nowrap; letter-spacing: 1px; }');
  html.push('.rx-head .doc-title { position: absolute; top: 44px; left: 0; right: 0; text-align: center; font-family: "SimSun", "宋体", serif; font-size: 20pt; font-weight: normal; line-height: 1; letter-spacing: 1.2mm; white-space: nowrap; }');
  html.push('.rx-head .tag { position: absolute; top: 58px; right: 61px; font-family: "SimSun", "宋体", serif; font-size: 13pt; font-weight: bold; line-height: 1; white-space: nowrap; }');
  html.push('.rx-head .rx-no { position: absolute; top: 94px; left: 33px; font-size: 11pt; line-height: 1; white-space: nowrap; }');
  // 四行字段网格：列宽按样张像素换算
  // 用 border-collapse: separate + 只在单元格右下画 1px 线：
  // collapse 模式下 Chrome 会把边框宽度均摊到表格边界（出现 0.33/0.67px 的偏移），
  // 导致各条线落在不同的半像素相位上，打印预览里看起来粗细不一。
  html.push('table.rx-grid { width: 716px; border-collapse: separate; border-spacing: 0; table-layout: fixed; flex: 0 0 auto; }');
  html.push('table.rx-grid td { border: 0; border-right: 1px solid #000; border-bottom: 1px solid #000; padding: 0 2mm; vertical-align: middle; white-space: nowrap; overflow: hidden; font-size: 14pt; line-height: 1.2; }');
  html.push('table.rx-grid tr:first-child td { border-top: 1px solid #000; }');
  html.push('table.rx-grid td:first-child { border-left: 1px solid #000; }');
  html.push('table.rx-grid td.lbl { text-align: center; }');
  html.push('table.rx-grid td.val-name { font-family: "SimHei", "黑体", sans-serif; font-size: 20pt; font-weight: bold; letter-spacing: 1px; }');
  html.push('table.rx-grid td.val-mid { text-align: center; }');
  html.push('table.rx-grid td.dx { vertical-align: top; padding-top: 2.2mm; padding-bottom: 2.2mm; font-size: 14pt; white-space: normal; word-break: break-word; overflow: visible; line-height: 1.35; }');
  // 表格外框线：单元格设了 overflow:hidden 后，打印（Chrome 打印预览/PDF）会把最后一列的右边框连同裁剪盒一起裁掉，
  // 且 table 实际会比 .sheet 多出 1px（边框记宽），右框线正好落在可打印区边界被裁。
  // 这里用外层容器的伪元素单独把左右外框线画出来，不依赖单元格边框，打印必留。
  html.push('.rx-line-wrap { position: relative; flex: 0 0 auto; }');
  html.push('.rx-line-wrap::before, .rx-line-wrap::after { content: ""; position: absolute; top: 0; bottom: 0; width: 1px; background: #000; z-index: 2; }');
  html.push('.rx-line-wrap::before { left: 0; }');
  html.push('.rx-line-wrap::after { right: 0; }');
  // R 区：弹性填满，保证页脚贴底
  html.push('.rx-body { position: relative; flex: 1 1 auto; min-height: 453px; border: 1px solid #000; border-top: 0; border-bottom: 0; overflow: hidden; }');
  html.push('.rx-body .rx-mark { position: absolute; left: 4.4mm; top: 2.3mm; width: 8.75mm; height: 7.58mm; }');
  // R：独占一行，药品从下一行开始（与样张一致）
  // 药味超出单页可用高度时整体等比缩小（含字号与行距），保证打印机只剩一页且内容不被截断
  html.push(
    rxScale < 1
      ? `.rx-list { position: absolute; left: 0; top: 9.6mm; width: ${(100 / rxScale).toFixed(3)}%; transform: scale(${rxScale.toFixed(4)}); transform-origin: top left; }`
      : '.rx-list { position: absolute; left: 0; right: 0; top: 9.6mm; }',
  );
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
  // 页脚：三列 171 / 253 / 292px，两行 74 / 65px
  html.push('table.rx-foot { width: 716px; border-collapse: separate; border-spacing: 0; table-layout: fixed; flex: 0 0 auto; }');
  html.push('table.rx-foot td { border: 0; border-right: 1px solid #000; border-bottom: 1px solid #000; padding: 0; vertical-align: top; font-size: 14pt; line-height: 1.2; }');
  html.push('table.rx-foot tr:first-child td { border-top: 1px solid #000; }');
  html.push('table.rx-foot td:first-child { border-left: 1px solid #000; }');
  html.push('table.rx-foot td.c-doc { width: 171px; height: 74px; position: relative; padding: 1.8mm 2mm; }');
  html.push('table.rx-foot td.c-price { width: 253px; padding: 1.8mm 2mm; white-space: nowrap; }');
  html.push('table.rx-foot td.c-check { width: 292px; height: 74px; padding: 0; }');
  html.push('.check-line { position: relative; height: 36px; padding: 2.4mm 2mm 0 3mm; white-space: nowrap; }');
  html.push('.check-line + .check-line { border-top: 1px solid #000; }');
  html.push('table.rx-foot td.c-tip-title { height: 64px; padding: 7px 8px; white-space: nowrap; }');
  html.push('table.rx-foot td.c-tips { height: 64px; padding: 7px 8px; line-height: 24px; white-space: nowrap; overflow: hidden; }');
  html.push('.sign-name { font-family: "KaiTi", "楷体", serif; font-size: 13pt; }');
  html.push('.doctor-name { position: absolute; left: 2mm; bottom: 1.6mm; }');
  html.push('.print-time { flex: 0 0 auto; margin-top: 11px; text-align: right; font-size: 11pt; line-height: 15px; }');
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
  html.push('<div class="rx-line-wrap">');
  html.push('<table class="rx-grid">');
  html.push('<colgroup>');
  html.push('<col style="width:66px"><col style="width:172px"><col style="width:90px"><col style="width:66px">');
  html.push('<col style="width:52px"><col style="width:70px"><col style="width:114px"><col style="width:86px">');
  html.push('</colgroup>');
  html.push('<tbody>');
  html.push('<tr style="height:32px">');
  html.push(`<td class="lbl" rowspan="2">姓名</td><td class="val-name" rowspan="2">${escapeHtml(opts.patientName || '')}</td>`);
  html.push(`<td class="lbl">性别</td><td class="val-mid">${escapeHtml(opts.gender || '')}</td>`);
  html.push(`<td class="lbl">年龄</td><td class="val-mid">${escapeHtml(opts.age || '')}</td>`);
  html.push(`<td class="lbl">是否皮试</td><td class="val-mid">${escapeHtml(opts.skinTest || '')}</td>`);
  html.push('</tr>');
  html.push('<tr style="height:30px">');
  html.push(`<td class="lbl">取药地点</td><td class="val-mid" colspan="3">${escapeHtml(takePlace)}</td>`);
  html.push(`<td class="lbl">取药窗口</td><td class="val-mid">${escapeHtml(opts.takeWindow || '')}</td>`);
  html.push('</tr>');
  html.push('<tr style="height:32px">');
  html.push(`<td class="lbl">科室</td><td class="val-mid">${escapeHtml(opts.department || '')}</td>`);
  html.push(`<td class="lbl">登记号</td><td class="val-mid" colspan="3">${escapeHtml(opts.regNo || '')}</td>`);
  html.push(`<td class="lbl">医保号</td><td class="val-mid">${escapeHtml(opts.insuranceNo || '')}</td>`);
  html.push('</tr>');
  html.push('<tr style="height:60px">');
  html.push(`<td class="dx" colspan="8">诊断：${escapeHtml(opts.diagnosis || '')}</td>`);
  html.push('</tr>');
  html.push('</tbody></table>');
  html.push('</div>');

  // R 用药区
  html.push('<div class="rx-body">');
  html.push('<img class="rx-mark" src="' + RX_MARK_IMAGE + '" alt="" />');
  html.push(`<div class="rx-list">${drugBlocks.join('')}</div>`);
  html.push('</div>');

  // 页脚
  html.push('<div class="rx-line-wrap">');
  html.push('<table class="rx-foot"><tbody>');
  html.push('<tr style="height:74px">');
  html.push(`<td class="c-doc">医师签章${doctorSig}</td>`);
  html.push(`<td class="c-price">计价&nbsp;&nbsp;${escapeHtml(priceText)}元</td>`);
  html.push('<td class="c-check">');
  html.push(`<div class="check-line">审核\\调配人${dispenserSig}</div>`);
  html.push(`<div class="check-line">核对\\发药人${checkerSig}</div>`);
  html.push('</td>');
  html.push('</tr>');
  html.push('<tr style="height:64px">');
  html.push('<td class="c-tip-title">药师提示：</td>');
  html.push('<td class="c-tips" colspan="2">1、请阅读说明书或遵医嘱用药；&nbsp;2、请在窗口点清药品；<br />3、处方当日有效；&nbsp;4、药品一经发出概不退换</td>');
  html.push('</tr>');
  html.push('</tbody></table>');
  html.push('</div>');

  html.push(`<div class="print-time">打印时间：${escapeHtml(printTime)}</div>`);
  html.push('</div></body></html>');
  return html.join('');
}
