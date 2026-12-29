// OA 职位邀请函 —— 按职位目录为每个职位生成专属邀请函（红头文件版式，可盖章、可打印/导出）
import emblemPng from '@client/src/assets/hospital/nailong-emblem.png';
import { esc, HOSPITAL_NAME_CN, HOSPITAL_NAME_EN } from './contractTemplate';
import { findPosition, resolveAppointment, SERIES_LABELS } from './positionCatalog';

export interface OaInvitation {
  id: string;
  /** 文号，如 奶一医人字〔2026〕12号 */
  no: string;
  position: string;
  name: string;
  gender: string;
  phone: string;
  /** 拟聘科室 */
  dept: string;
  /** 拟聘职称 */
  title: string;
  startDate: string;
  endDate: string;
  probationMonths: string;
  payAmount: string;
  weeklyHours: string;
  /** 报到日期与地点 */
  checkInDate: string;
  checkInPlace: string;
  /** 回复期限（日） */
  replyDays: string;
  contact: string;
  contactPhone: string;
  issueDate: string;
  /** 补充说明（可空） */
  extra: string;
  /** 是否盖章（保留字段，默认不盖，打印后线下人工盖章） */
  withSeal: boolean;
  createdAt: string;
  updatedAt: string;
}

const FONT = "font-family:'宋体',SimSun,serif;";
const HEI = "font-family:'黑体',SimHei,sans-serif;";

function toCnDate(d: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || '').trim());
  if (!m) return String(d || '').replace(/-/g, '年').replace(/年(\d+)$/, '月$1日') || '＿＿＿＿年＿＿月＿＿日';
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

function honorific(gender: string): string {
  if (gender === '男') return '先生';
  if (gender === '女') return '女士';
  return '先生/女士';
}

/** 邀请函正文段落（按职位动态生成） */
export function inviteParagraphs(inv: OaInvitation): string[] {
  // 职称与职级以「拟聘职称」为准：主任护师＝正高级职称，不再按职位默认值显示成初级
  const appt = resolveAppointment(inv.position, inv.title);
  const posDef = findPosition(inv.position);
  const def = appt.def || posDef;
  const seriesLabel = SERIES_LABELS[appt.series];
  const dept = inv.dept || def?.dept || '＿＿＿＿';
  const duties = (def?.duties || []).slice(0, 4);
  const cert = def?.cert || '';
  const pay = String(inv.payAmount || '').trim();
  const hours = String(inv.weeklyHours || '').trim();
  const probation = String(inv.probationMonths || '').trim();
  const paras: string[] = [];

  paras.push(
    `经研究，我院拟聘用您担任${appt.name}（${seriesLabel}序列·${appt.levelLabel}）一职，工作部门为${dept}。现将有关事项函告如下，诚邀您加入我院。`,
  );

  if (duties.length) {
    paras.push(
      `一、岗位职责。该岗位的主要职责为：${duties.map((d, i) => `${i + 1}.${d.replace(/。$/, '')}`).join('；')}。详见《劳务合同》第二条。`,
    );
  } else {
    paras.push('一、岗位职责。具体职责以《劳务合同》第二条约定为准。');
  }

  const terms: string[] = [];
  if (inv.startDate || inv.endDate) {
    terms.push(`服务期限自${toCnDate(inv.startDate)}起至${toCnDate(inv.endDate)}止`);
  }
  if (probation) terms.push(`考察期${probation}个月`);
  if (pay) terms.push(`月劳务报酬奶币${pay}元`);
  if (hours) terms.push(`每周工时不超过${hours}小时`);
  paras.push(
    `二、聘用条件。${terms.length ? terms.join('，') + '。' : '具体报酬、工时与期限以双方签订的《劳务合同》为准。'}双方签订劳务合同，不建立劳动关系。`,
  );

  if (cert) {
    paras.push(`三、资质要求。应聘本岗位须具备：${cert}。请您于报到时提供原件核验。`);
  } else {
    paras.push('三、资质要求。请您于报到时提供学历、职称、资格证书原件核验。');
  }

  paras.push(
    `四、报到安排。请您于${toCnDate(inv.checkInDate)}到${inv.checkInPlace || '我院人事科'}报到，并携带以下材料：身份证原件及复印件、学历（学位）证书原件及复印件、职称证书与执业（专业）资格证书原件及复印件、近期体检报告、一寸免冠照片2张。`,
  );

  paras.push(
    `五、回复方式。请于收到本函之日起${inv.replyDays || '7'}日内予以书面回复，逾期未回复视为放弃。如有疑问，请联系${inv.contact || '我院人事科'}（电话：${inv.contactPhone || '＿＿＿＿＿＿'}）。`,
  );

  if (inv.extra && inv.extra.trim()) {
    paras.push(`六、其他。${esc(inv.extra.trim())}`);
  }

  paras.push('特此函告，期待您的加入。');
  return paras;
}

/** 邀请函正文 HTML（A4 单页，红头文件版式） */
export function buildInviteLetterHtml(inv: OaInvitation, opt?: { forPrint?: boolean }): string {
  const forPrint = !!opt?.forPrint;
  const paras = inviteParagraphs(inv);
  const body = paras
    .map(
      (p) =>
        `<p style="margin:0 0 6pt;text-indent:2em;${FONT}font-size:12pt;line-height:1.85;color:#000;">${p}</p>`,
    )
    .join('');
  // 预览态可点字段（打印态不带）
  const editAttr = (key: string) =>
    forPrint
      ? ''
      : ` data-iv="${key}" style="cursor:pointer;border-bottom:1px dashed #b6b6ff;" title="点击修改"`;

  return (
    '<div class="iv-page" style="width:210mm;min-height:297mm;box-sizing:border-box;padding:16mm 22mm 10mm;background:#fff;position:relative;display:flex;flex-direction:column;">' +
    // 红头：院徽 + 中英院名（同一 SVG，英文与中文等宽且紧贴其下；院徽与中英院名整体光学居中）
    '<div style="display:flex;align-items:flex-start;justify-content:center;gap:4mm;">' +
    `<img src="${emblemPng}" alt="院徽" style="width:14mm;height:14mm;object-fit:contain;" />` +
    '<svg width="100mm" height="14mm" viewBox="0 0 100 14" xmlns="http://www.w3.org/2000/svg">' +
    '<text x="50" y="7.33" text-anchor="middle" font-family="SimHei,黑体,sans-serif" font-size="8.4" font-weight="bold" fill="#C8102E" textLength="100" lengthAdjust="spacing">' +
    HOSPITAL_NAME_CN +
    '</text>' +
    '<text x="50" y="12.73" text-anchor="middle" font-family="Georgia,Times New Roman,serif" font-size="3" fill="#C8102E" textLength="100" lengthAdjust="spacing">' +
    HOSPITAL_NAME_EN +
    '</text>' +
    '</svg>' +
    '</div>' +
    '<div style="height:2.2pt;background:#C8102E;margin-top:3.4mm;"></div>' +
    '<div style="height:0.6pt;background:#C8102E;margin-top:1.2mm;"></div>' +
    // 文号
    `<div style="text-align:right;margin-top:4mm;${FONT}font-size:11pt;color:#333;">` +
    `<span${editAttr('no')}>${esc(inv.no || '奶一医人字〔　　　〕第　　号')}</span></div>` +
    // 标题
    `<div style="text-align:center;margin:6mm 0 5mm;${HEI}font-size:22pt;font-weight:bold;letter-spacing:8px;color:#000;">聘用邀请函</div>` +
    // 称谓
    `<div style="margin-bottom:3mm;${FONT}font-size:12pt;line-height:1.9;color:#000;">${esc(inv.name || '＿＿＿＿')}${honorific(inv.gender)}：</div>` +
    body +
    // 落款（贴页底，整体靠右）：不内置公章，预留「（盖章）」位置供线下人工盖章
    '<div class="iv-sign" style="margin-top:auto;padding-top:6mm;display:flex;justify-content:flex-end;">' +
    '<div style="position:relative;text-align:center;min-width:76mm;padding-left:16mm;line-height:2.1;">' +
    `<div style="${FONT}font-size:12pt;line-height:1.9;color:#000;">${HOSPITAL_NAME_CN}</div>` +
    '<div class="iv-seal-anchor" style="position:relative;line-height:1.9;font-size:11pt;">' +
    `<span style="${FONT}font-size:11pt;color:#333;">（盖章）</span>` +
    '</div>' +
    `<div style="${FONT}font-size:11pt;line-height:1.9;color:#333;position:relative;z-index:3;">` +
    `<span${editAttr('issueDate')}>${toCnDate(inv.issueDate)}</span></div>` +
    '</div></div>' +
    // 页脚
    '<div style="margin-top:6mm;border-top:.5pt solid #bbb;padding-top:2mm;font-size:8pt;color:#666;font-family:\'宋体\',SimSun,serif;display:flex;justify-content:space-between;">' +
    `<span>${HOSPITAL_NAME_CN}　人事科</span>` +
    `<span>联系人：${esc(inv.contact || '＿＿＿')}　电话：${esc(inv.contactPhone || '＿＿＿＿＿＿')}</span>` +
    '</div>' +
    '</div>'
  );
}

const INVITE_CSS = [
  '.iv-page{width:210mm;min-height:297mm;box-sizing:border-box;background:#fff;position:relative;}',
  '.iv-page p{margin:0;}',
].join('');

/** 打印用整页 HTML */
export function buildInvitePrintDocument(inv: OaInvitation): string {
  return [
    '<!DOCTYPE html><html><head><meta charset="UTF-8">',
    `<title>聘用邀请函-${esc(inv.name || '')}</title>`,
    '<style>',
    '@page { size: A4; margin: 0; }',
    'html,body{margin:0;padding:0;background:#fff;}',
    'body{font-family:"宋体",SimSun,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
    'img{max-width:100%;}',
    INVITE_CSS,
    '</style></head><body>',
    buildInviteLetterHtml(inv, { forPrint: true }),
    '</body></html>',
  ].join('');
}

/** 批量打印：多份邀请函合成一个打印文档，每份独立一页 */
export function buildInviteBatchPrintDocument(items: OaInvitation[]): string {
  const pages = items.map(
    (inv) => `<div class="iv-batch-page">${buildInviteLetterHtml(inv, { forPrint: true })}</div>`,
  );
  return [
    '<!DOCTYPE html><html><head><meta charset="UTF-8">',
    `<title>聘用邀请函-批量${items.length}份</title>`,
    '<style>',
    '@page { size: A4; margin: 0; }',
    'html,body{margin:0;padding:0;background:#fff;}',
    'body{font-family:"宋体",SimSun,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
    'img{max-width:100%;}',
    INVITE_CSS,
    '.iv-batch-page{page-break-after:always;break-after:page;}',
    '.iv-batch-page:last-child{page-break-after:auto;break-after:auto;}',
    '</style></head><body>',
    pages.join(''),
    '</body></html>',
  ].join('');
}

/** 导出 Word(.doc) 用 HTML */
export function buildInviteWordDocument(inv: OaInvitation): string {
  const paras = inviteParagraphs(inv)
    .map(
      (p) =>
        `<p style="margin:0 0 8pt;text-indent:24pt;font-family:'宋体';font-size:12pt;line-height:1.85;">${p}</p>`,
    )
    .join('');
  return [
    '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" ',
    'xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">',
    '<head><meta charset="utf-8">',
    `<title>聘用邀请函-${esc(inv.name || '')}</title>`,
    '<style>@page WordSection1{size:21.0cm 29.7cm;margin:2.2cm 2.2cm;}div.WordSection1{page:WordSection1;}</style>',
    '</head><body><div class="WordSection1">',
    `<p style="text-align:center;font-family:'黑体';font-size:24pt;font-weight:bold;color:#C8102E;">${HOSPITAL_NAME_CN}</p>`,
    `<p style="text-align:center;font-family:'Georgia';font-size:8pt;color:#C8102E;letter-spacing:1px;">${HOSPITAL_NAME_EN}</p>`,
    `<p style="text-align:right;font-family:'宋体';font-size:11pt;margin-top:10pt;">${esc(inv.no || '')}</p>`,
    `<p style="text-align:center;font-family:'黑体';font-size:20pt;font-weight:bold;letter-spacing:6pt;margin:18pt 0;">聘用邀请函</p>`,
    `<p style="font-family:'宋体';font-size:12pt;">${esc(inv.name || '')}${honorific(inv.gender)}：</p>`,
    paras,
    `<p style="text-align:right;font-family:'宋体';font-size:12pt;margin-top:24pt;">${HOSPITAL_NAME_CN}（盖章）</p>`,
    `<p style="text-align:right;font-family:'宋体';font-size:12pt;">${toCnDate(inv.issueDate)}</p>`,
    '</div></body></html>',
  ].join('');
}

export function emptyInvitation(): OaInvitation {
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return {
    id: '',
    no: '',
    position: '',
    name: '',
    gender: '',
    phone: '',
    dept: '',
    title: '',
    startDate: iso,
    endDate: '',
    probationMonths: '1',
    payAmount: '',
    weeklyHours: '40',
    checkInDate: iso,
    checkInPlace: '人事科',
    replyDays: '7',
    contact: '',
    contactPhone: '',
    issueDate: iso,
    extra: '',
    withSeal: false,
    createdAt: '',
    updatedAt: '',
  };
}
