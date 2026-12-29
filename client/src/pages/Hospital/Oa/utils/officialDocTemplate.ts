// OA「医院公文生成器」——严格按《党政机关公文处理工作条例》（中办发〔2012〕14号）与
// GB/T 9704—2012《党政机关公文格式》排版：
//  · A4（210mm×297mm）；天头（上白边）37mm、订口（左白边）28mm；版心 156mm×225mm
//  · 每面 22 行、每行 28 字，正文 3 号仿宋（每个自然段左空二字，回行顶格）
//  · 版头：份号（6 位）、密级和保密期限、紧急程度、发文机关标志（红色，上边缘距版心上边缘 35mm）、
//    发文字号（标志下空二行）、签发人（上行文）、红色分隔线（发文字号之下 4mm，与版心等宽）
//  · 主体：标题 2 号小标宋；主送机关 3 号仿宋顶格；一级「一、」黑体、二级「（一）」楷体、
//    三级「1.」及以下仿宋；附件说明左空二字；发文机关署名、成文日期、印章；附注
//  · 版记：分记分隔线（首末 0.35mm 粗线、中间 0.25mm 细线）、抄送机关、印发机关和印发日期（4 号仿宋）
//  · 页码：4 号宋体，数字左右各一条一字线，上距版心下边缘 7mm，单页码居右空一字、双页码居左空一字
import stampPng from '@client/src/assets/hospital/hospital-stamp.png';
import healthCommissionStampPng from '@client/src/assets/hospital/health-commission-stamp.png';
import educationStampPng from '@client/src/assets/hospital/stamp-education.png';
import governmentStampPng from '@client/src/assets/hospital/stamp-government.png';
import policeStampPng from '@client/src/assets/hospital/stamp-police.png';
import financeStampPng from '@client/src/assets/hospital/stamp-finance.png';
import hrssStampPng from '@client/src/assets/hospital/stamp-hrss.png';
import healthcareStampPng from '@client/src/assets/hospital/stamp-healthcare.png';
import marketStampPng from '@client/src/assets/hospital/stamp-market.png';
import civilStampPng from '@client/src/assets/hospital/stamp-civil.png';
import agricultureStampPng from '@client/src/assets/hospital/stamp-agriculture.png';
import housingStampPng from '@client/src/assets/hospital/stamp-housing.png';
import courtStampPng from '@client/src/assets/hospital/stamp-court.png';
import procuratorateStampPng from '@client/src/assets/hospital/stamp-procuratorate.png';
import { esc, HOSPITAL_NAME_CN, HOSPITAL_NAME_EN } from './contractTemplate';

/** 公文数据模型 */
export interface OaOfficialDoc {
  id: string;
  /** 份号（涉密公文 6 位阿拉伯数字） */
  copyNo: string;
  /** 密级和保密期限，如：秘密★1年 */
  secrecy: string;
  /** 紧急程度：特急／加急（可空） */
  urgency: string;
  /** 发文机关标志，如：奶龙国奶蛙市第一人民医院文件 */
  issuerMark: string;
  /** 版头形式：doc=文件式（默认）；letter=信函式（GB/T 9704 §10.1 信函格式） */
  letterhead?: 'doc' | 'letter';
  /** 联合行文的其他发文机关（主办机关写在 signOrg） */
  coIssuers?: string[];
  /** 发文机关标志下方显示等长英文院名（医院对外文书习惯，可按需关闭） */
  headerEn?: boolean;
  /** 发文字号，如：奶一医〔2026〕15号 */
  docNo: string;
  /** 是否上行文（需标注签发人，发文字号居左空一字） */
  upward: boolean;
  /** 签发人姓名（上行文必填） */
  signer: string;
  /** 公文标题 */
  title: string;
  /** 主送机关，如：各科室、各病区： */
  mainTo: string;
  /** 正文（段落以换行分隔；「一、」黑体、「（一）」楷体、「1.」仿宋） */
  body: string;
  /** 附件说明，每行一个（如：1. 岗位设置一览表） */
  attachments: string;
  /** 附件正文（可空；首行为附件标题，其余为正文） */
  attachmentBody: string;
  /** 发文机关署名 */
  signOrg: string;
  /** 成文日期 YYYY-MM-DD */
  issueDate: string;
  /** 是否加盖发文机关印章 */
  withSeal: boolean;
  /** 是否加盖本院（第一人民医院）公章，独立于发文机关印章 */
  withHospitalSeal?: boolean;
  /** 附注（居左空二字加圆括号，如：联系人及电话） */
  note: string;
  /** 抄送机关 */
  cc: string;
  /** 印发机关 */
  printOrg: string;
  /** 印发日期 YYYY-MM-DD */
  printDate: string;
  createdAt: string;
  updatedAt: string;
}

/* ---------------- GB/T 9704—2012 版式常量（mm） ---------------- */
const PAGE_W = 210;
const PAGE_H = 297;
const TOP_MARGIN = 37; // 天头
const LEFT_MARGIN = 28; // 订口
const RIGHT_MARGIN = 26;
const TEXT_W = 156; // 版心宽
const TEXT_H = 225; // 版心高
const LINES = 22; // 每面 22 行
const LINE_H = TEXT_H / LINES; // 10.2273mm
const CHARS = 28; // 每行 28 字
const CHAR_W = TEXT_W / CHARS; // 5.5714mm
const TITLE_LINE_H = 11.6; // 2 号标题行高
const TITLE_CHARS = 20; // 2 号字每行约 20 字
const MARK_TOP = 35; // 发文机关标志上边缘距版心上边缘
const MARK_H = 13; // 发文机关标志行高
const SEAL_SIZE = 40; // 印章直径

/* 信函格式（GB/T 9704 §10.1）：标志上边缘至上页边 30mm，红色双线长 170mm 居中 */
const LETTER_MARK_TOP = 30; // 发文机关标志上边缘至上页边
const LETTER_RULE_W = 170; // 红色双线线长
const LETTER_RULE_H = 2; // 双线总高（含上下两条线）
const LETTER_BOTTOM_GAP = 20; // 第二条红线距下页边

/**
 * 联合行文／单一机关行文时自动匹配印章：
 * 先命中预置公章（卫健委、教育局、人民政府、公安局…），未命中但名称像机关（局／委／政府等）
 * 时按同一版式实时生成矢量章，保证「选哪个单位就盖哪个单位的章」。
 * stampResolver 由文档构建入口注入，用于 Word 导出时改写为绝对 URL。
 */
const SEAL_NUMBER = '2020012220241002';

const JOINT_STAMP_RULES: { match: RegExp; src: string }[] = [
  { match: /卫生(健康)?委员会|卫健委|卫生健康局/, src: healthCommissionStampPng },
  { match: /教育(局|委员会|体育局)/, src: educationStampPng },
  { match: /人民政府|政府办公室/, src: governmentStampPng },
  { match: /公安(局|厅|分局)/, src: policeStampPng },
  { match: /财政(局|厅|委员会)/, src: financeStampPng },
  { match: /人力资源|社会保障/, src: hrssStampPng },
  { match: /医疗保障局|医保局/, src: healthcareStampPng },
  { match: /市场监督管理|工商行政管理|食品药品监督/, src: marketStampPng },
  { match: /民政(局|厅|委员会)/, src: civilStampPng },
  { match: /农业农村|农业(局|厅|委员会)/, src: agricultureStampPng },
  { match: /住房和城乡建设|住建(局|厅)/, src: housingStampPng },
  { match: /人民检察院|检察院/, src: procuratorateStampPng },
  { match: /人民法院|法院/, src: courtStampPng },
  { match: /医院|卫生院|保健院|卫生服务中心/, src: stampPng },
];

const SEAL_MARK = /局|委员会|人民政府|政府|办公室|厅|中心|大学|学院|协会|公司/;

/** 按同一版式实时生成机关印章（无预置图时兜底），返回 data URI */
function sealSvgDataUri(name: string): string {
  const raw = String(name || '').trim();
  const chars = Array.from(raw);
  const n = chars.length;
  const S = 600;
  const cx = S / 2;
  const cy = S / 2;
  const RED = '#FE3838';
  const rCn = 180;
  const span = Math.min(250, 22 * Math.max(1, n - 1));
  const step = n > 1 ? span / (n - 1) : 0;
  const cnSize = Math.max(20, Math.min(56, (2 * Math.PI * rCn * (span / 360)) / Math.max(n, 1) * 0.92));
  const parts: string[] = [];
  parts.push(`<circle cx="${cx}" cy="${cy}" r="291" fill="none" stroke="${RED}" stroke-width="17"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="226" fill="none" stroke="${RED}" stroke-width="9"/>`);
  const star: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? 86 : 34;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    star.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  parts.push(`<polygon points="${star.join(' ')}" fill="${RED}"/>`);
  chars.forEach((ch, i) => {
    const ang = -span / 2 + i * step;
    parts.push(
      `<text x="${cx}" y="${cy - rCn}" transform="rotate(${ang.toFixed(2)} ${cx} ${cy})" ` +
        `font-family="SimSun,serif" font-size="${cnSize.toFixed(1)}" fill="${RED}" ` +
        `text-anchor="middle" dominant-baseline="central">${ch.replace(/[<&>]/g, '')}</text>`,
    );
  });
  const num = Array.from(SEAL_NUMBER);
  const numR = 260;
  const numSpan = 70;
  const numStep = numSpan / Math.max(1, num.length - 1);
  num.forEach((ch, i) => {
    const ang = 180 + numSpan / 2 - i * numStep;
    const rad = (ang * Math.PI) / 180;
    parts.push(
      `<text x="${cx}" y="${cy - numR}" transform="rotate(${(180 - ang).toFixed(2)} ${cx} ${cy})" ` +
        `font-family="SimSun,serif" font-size="23" fill="${RED}" text-anchor="middle" ` +
        `dominant-baseline="central">${ch}</text>`,
    );
  });
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">` +
    parts.join('') +
    '</svg>';
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** 未命中预置时：像机关就实时生成；否则回退 fallback（可为 null，避免盖错章） */
function stampForIssuer(name: string, fallback: string | null): string | null {
  const text = String(name || '').replace(/\s/g, '');
  const hit = JOINT_STAMP_RULES.find((r) => r.match.test(text));
  if (hit) return hit.src;
  if (SEAL_MARK.test(text)) return sealSvgDataUri(text);
  return fallback;
}
let stampResolver: ((name: string, fallback: string | null) => string | null) | null = null;

type LineKind = 'p' | 'h1' | 'h2' | 'h3' | 'blank';

interface DocLine {
  text: string;
  kind: LineKind;
}

/** 全角/半角字符宽度：汉字按 1 字，ASCII 按半字 */
function charUnits(ch: string): number {
  return /[\u0000-\u00ff]/.test(ch) ? 0.5 : 1;
}

/** 整串文字的字宽单位（汉字 1、半角 0.5） */
function textUnits(text: string): number {
  let n = 0;
  for (const ch of String(text || '')) n += charUnits(ch);
  return n;
}

/** 按「字」为单位折行，firstIndent 为首页左空字数（自然段左空二字） */
function wrapUnits(text: string, capacity: number, firstIndent = 0): string[] {
  const src = String(text || '').replace(/\r/g, '');
  if (!src) return [''];
  const out: string[] = [];
  let capacityNow = capacity - firstIndent;
  let cur = firstIndent > 0 ? '　'.repeat(firstIndent) : '';
  let used = firstIndent;
  Array.from(src).forEach((ch) => {
    const w = charUnits(ch);
    if (used + w > capacityNow + 1e-6) {
      out.push(cur);
      cur = '';
      used = 0;
      capacityNow = capacity;
    }
    cur += ch;
    used += w;
  });
  out.push(cur);
  // 标点禁则：行首不得出现句读、右括号等，把上一行末字一并移下
  const NO_LINE_START = /^[，。、；：？！）】》」』”’…—%.,;:!?)\]}]/;
  for (let i = 1; i < out.length; i += 1) {
    if (NO_LINE_START.test(out[i]) && out[i - 1].length > 0) {
      const prev = out[i - 1];
      out[i] = prev.slice(-1) + out[i];
      out[i - 1] = prev.slice(0, -1);
    }
  }
  // 孤字禁则：某行只剩一两个字（如「道。」）时，从上一行末移一字下来，避免孤字成行
  for (let i = 1; i < out.length; i += 1) {
    let guard = 0;
    while (textUnits(out[i]) <= 2 && textUnits(out[i - 1]) > 4 && guard < 2) {
      const prev = out[i - 1];
      out[i] = prev.slice(-1) + out[i];
      out[i - 1] = prev.slice(0, -1);
      guard += 1;
    }
  }
  return out;
}

function cnDate(iso: string): string {  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!m) return String(iso || '　　　　');
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

function bodyLines(body: string): DocLine[] {
  const lines: DocLine[] = [];
  const paras = String(body || '').replace(/\r/g, '').split('\n');
  paras.forEach((raw) => {
    const t = raw.replace(/\s+$/, '');
    const trimmed = t.trim();
    if (!trimmed) {
      lines.push({ text: '', kind: 'blank' });
      return;
    }
    let kind: LineKind = 'p';
    if (/^[一二三四五六七八九十百]+、/.test(trimmed)) kind = 'h1';
    else if (/^（[一二三四五六七八九十百]+）/.test(trimmed)) kind = 'h2';
    else if (/^\d+[.、]/.test(trimmed)) kind = 'h3';
    wrapUnits(trimmed, CHARS, 2).forEach((ln) => lines.push({ text: ln, kind }));
  });
  return lines;
}

function attachmentsLines(doc: OaOfficialDoc): string[] {
  const items = String(doc.attachments || '')
    .split('\n')
    .map((s) => s.trim().replace(/^附件\s*[：:]\s*/, ''))
    .filter(Boolean);
  if (!items.length) return [];
  const out: string[] = [];
  items.forEach((item, i) => {
    const prefix = i === 0 ? '附件：' : `${i + 1}. `;
    const bodyText = `${prefix}${item}`.replace(/。$/, '');
    wrapUnits(bodyText, CHARS, 2).forEach((ln, idx) => {
      // 回行与上一行附件名称首字对齐
      out.push(idx === 0 ? ln : `　　${ln.replace(/^[　]+/, '')}`);
    });
  });
  return out;
}

function noteLines(doc: OaOfficialDoc): string[] {
  const note = String(doc.note || '').trim();
  if (!note) return [];
  return wrapUnits(`（${note}）`, CHARS, 2);
}

/** 标题、主送机关与正文起始位置（文件式、信函式共用） */
function titleBodyBlock(doc: OaOfficialDoc, titleTop: number): { html: string; bodyTop: number } {
  const parts: string[] = [];
  const titleText = String(doc.title || '').trim() || '（标题）';
  const titleLines = wrapUnits(titleText, TITLE_CHARS, 0);
  titleLines.forEach((ln, i) => {
    parts.push(
      `<div class="gw-title" style="top:${(titleTop + i * TITLE_LINE_H).toFixed(2)}mm;height:${TITLE_LINE_H}mm;line-height:${TITLE_LINE_H}mm;">${esc(ln)}</div>`,
    );
  });
  // 主送机关：标题下空一行，居左顶格，最后一个机关名称后标全角冒号
  const mainTop = titleTop + titleLines.length * TITLE_LINE_H + LINE_H;
  const mainText = String(doc.mainTo || '').trim();
  const mainNorm = mainText && !/[：:]$/.test(mainText) ? `${mainText}：` : mainText;
  const mainLines = mainNorm ? wrapUnits(mainNorm, CHARS, 0) : [];
  mainLines.forEach((ln, i) => {
    parts.push(
      `<div class="gw-line" style="position:absolute;left:0;right:0;top:${(mainTop + i * LINE_H).toFixed(2)}mm;height:${LINE_H.toFixed(2)}mm;line-height:${LINE_H.toFixed(2)}mm;">${esc(ln)}</div>`,
    );
  });
  // 正文：主送机关下一行
  const bodyTop = mainTop + mainLines.length * LINE_H + LINE_H;
  return { html: parts.join(''), bodyTop };
}

/** 信函式版头（GB/T 9704—2012 §10.1）：标志距上页边 30mm、红色双线 170mm、首页不显示页码 */
function letterHeaderBlock(doc: OaOfficialDoc): { html: string; bodyTop: number; bottomLimit: number } {
  const parts: string[] = [];
  const markTop = LETTER_MARK_TOP - TOP_MARGIN; // 相对版心上边缘（负值＝伸入上白边）
  const mark = (doc.issuerMark || HOSPITAL_NAME_CN).trim().replace(/文件$/, '');
  const markUnits = Math.max(1, textUnits(mark));
  const markSize = Math.min(MARK_H * 0.95, (LETTER_RULE_W - 6) / markUnits);
  parts.push(
    `<div class="gw-mark" style="top:${markTop.toFixed(2)}mm;height:${MARK_H}mm;line-height:${MARK_H}mm;font-size:${markSize.toFixed(2)}mm;">${esc(mark)}</div>`,
  );
  const ruleLeft = (TEXT_W - LETTER_RULE_W) / 2;
  const ruleTop = markTop + MARK_H + 4; // 标志下 4mm：红色双线（上粗下细）
  parts.push(
    `<div class="gw-rule gw-rule-thick" style="left:${ruleLeft.toFixed(2)}mm;width:${LETTER_RULE_W}mm;top:${ruleTop.toFixed(2)}mm;"></div>`,
  );
  const bottomRuleTop = PAGE_H - LETTER_BOTTOM_GAP - TOP_MARGIN - LETTER_RULE_H;
  parts.push(
    `<div class="gw-rule gw-rule-thin" style="left:${ruleLeft.toFixed(2)}mm;width:${LETTER_RULE_W}mm;top:${bottomRuleTop.toFixed(2)}mm;"></div>`,
  );
  // 份号、密级和保密期限、紧急程度顶格居版心左边缘，距第一条红线 3 号汉字高度的 7/8；发文字号顶格居版心右边缘
  const belowTop = ruleTop + LETTER_RULE_H + 0.875 * CHAR_W;
  const heads: { text: string; hei: boolean }[] = [];
  if (doc.copyNo.trim()) heads.push({ text: doc.copyNo.trim(), hei: false });
  if (doc.secrecy.trim()) heads.push({ text: doc.secrecy.trim(), hei: true });
  if (doc.urgency.trim()) heads.push({ text: doc.urgency.trim(), hei: true });
  let lastBottom = belowTop;
  heads.forEach((h, i) => {
    parts.push(
      `<div class="gw-hd${h.hei ? ' gw-hd-hei' : ''}" style="top:${(belowTop + i * LINE_H).toFixed(2)}mm;">${esc(h.text)}</div>`,
    );
    lastBottom = belowTop + (i + 1) * LINE_H;
  });
  const noText = String(doc.docNo || '').trim();
  if (noText) {
    parts.push(`<div class="gw-no" style="top:${belowTop.toFixed(2)}mm;text-align:right;">${esc(noText)}</div>`);
    lastBottom = Math.max(lastBottom, belowTop + LINE_H);
  }
  const tb = titleBodyBlock(doc, lastBottom + 2 * LINE_H);
  return { html: parts.join('') + tb.html, bodyTop: tb.bodyTop, bottomLimit: bottomRuleTop - 3 };
}

/** 版头 HTML 与正文起始位置（文件式 / 信函式） */
function headerBlock(doc: OaOfficialDoc): { html: string; bodyTop: number; bottomLimit: number } {
  if (doc.letterhead === 'letter') return letterHeaderBlock(doc);
  const parts: string[] = [];
  let line = 0;
  if (doc.copyNo.trim()) {
    parts.push(
      `<div class="gw-hd" style="top:${(line * LINE_H).toFixed(2)}mm;">${esc(doc.copyNo.trim())}</div>`,
    );
    line += 1;
  }
  if (doc.secrecy.trim()) {
    parts.push(
      `<div class="gw-hd gw-hd-hei" style="top:${(line * LINE_H).toFixed(2)}mm;">${esc(doc.secrecy.trim())}</div>`,
    );
    line += 1;
  }
  if (doc.urgency.trim()) {
    parts.push(
      `<div class="gw-hd gw-hd-hei" style="top:${(line * LINE_H).toFixed(2)}mm;">${esc(doc.urgency.trim())}</div>`,
    );
    line += 1;
  }
  // 发文机关标志（红色小标宋，上边缘距版心上边缘 35mm；字号按机关名称长度自适应，整体不超版心宽）
  const mark = (doc.issuerMark || `${HOSPITAL_NAME_CN}文件`).trim();
  const markUnits = Math.max(1, textUnits(mark));
  const markSize = Math.min(MARK_H * 0.92, (TEXT_W - 4) / markUnits);
  parts.push(
    `<div class="gw-mark" style="top:${MARK_TOP}mm;height:${MARK_H}mm;line-height:${MARK_H}mm;font-size:${markSize.toFixed(2)}mm;">${esc(mark)}</div>`,
  );
  // 医院英文院名：排在红色机关标志正下方，与中文名同宽（字距拉满版心）
  const headerEn = doc.headerEn !== false;
  const enH = headerEn ? 6 : 0;
  if (headerEn) {
    const enText = HOSPITAL_NAME_EN;
    const enChars = enText.length || 1;
    const enSize = 3.1;
    const rawW = enChars * enSize * 0.55;
    const enSpace = Math.min(2.2, Math.max(0.05, (TEXT_W - 3 - rawW) / Math.max(1, enChars - 1)));
    parts.push(
      `<div class="gw-mark-en" style="top:${(MARK_TOP + MARK_H - 0.2).toFixed(2)}mm;font-size:${enSize}mm;letter-spacing:${enSpace.toFixed(2)}mm;">${esc(enText)}</div>`,
    );
  }
  // 发文字号：（上行文居左空一字，与签发人同处一行）
  const noTop = MARK_TOP + MARK_H + enH + 2 * LINE_H;
  const noText = (doc.docNo || '　').trim();
  if (doc.upward) {
    parts.push(
      `<div class="gw-no gw-no-left" style="top:${noTop.toFixed(2)}mm;">${esc(noText)}</div>`,
    );
    if (doc.signer.trim()) {
      parts.push(
        `<div class="gw-signer" style="top:${noTop.toFixed(2)}mm;">签发人：<span class="gw-signer-name">${esc(doc.signer.trim())}</span></div>`,
      );
    }
  } else {
    parts.push(`<div class="gw-no" style="top:${noTop.toFixed(2)}mm;">${esc(noText)}</div>`);
  }
  // 红色分隔线：发文字号之下 4mm，与版心等宽
  const noGlyphBottom = noTop + LINE_H / 2 + 5.5738 / 2;
  const ruleTop = noGlyphBottom + 4;
  parts.push(
    `<div class="gw-rule" style="top:${ruleTop.toFixed(2)}mm;"></div>`,
  );
  // 标题：红色分隔线下空二行（标题、主送机关、正文见 titleBodyBlock）
  const tb = titleBodyBlock(doc, ruleTop + 0.35 + 2 * LINE_H);
  return { html: parts.join('') + tb.html, bodyTop: tb.bodyTop, bottomLimit: TEXT_H };
}

/** 落款（附件说明 + 发文机关署名 + 成文日期 + 印章 + 附注）
 *  返回可能跨页的多块：首块接在正文末页，其余每块单独成页。
 *  印章直径随联合机关数量收缩，行距按印章直径推导，保证署名不被相邻印章压住。 */
function tailBlocks(
  doc: OaOfficialDoc,
  stampUrl: string,
  reserveLast: number = 0,
  firstMax: number = Number.POSITIVE_INFINITY,
): { html: string; heightMm: number }[] {
  const preParts: string[] = [];
  let preH = 0;
  const attach = attachmentsLines(doc);
  if (attach.length) {
    preH += LINE_H; // 正文下空一行
    preParts.push(`<div style="height:${LINE_H.toFixed(2)}mm;"></div>`);
    attach.forEach((ln) => {
      preH += LINE_H;
      preParts.push(
        `<div class="gw-line" style="height:${LINE_H.toFixed(2)}mm;line-height:${LINE_H.toFixed(2)}mm;">${esc(ln)}</div>`,
      );
    });
  }

  const dateText = cnDate(doc.issueDate);
  const signOrg = String(doc.signOrg || '').trim() || HOSPITAL_NAME_CN;
  const issuers = [signOrg, ...(doc.coIssuers || []).map((s) => String(s || '').trim()).filter(Boolean)]
    .filter((v, i, arr) => !!v && arr.indexOf(v) === i);
  const dateUnits = textUnits(dateText);
  const dateLeft = TEXT_W - 4 * CHAR_W - dateUnits * CHAR_W;
  const dateCenter = dateLeft + (dateUnits * CHAR_W) / 2;

  // 印章一律 40mm×40mm，与医院原章同尺寸；不再按机关数缩小
  const sealMm = doc.withSeal ? SEAL_SIZE : 0;
  // 印章中心正对机关名中心（章压在名字中间），行距至少一枚印章高，避免印章互相压盖
  const rowStep = sealMm ? SEAL_SIZE : LINE_H * 1.8;
  const sealOverName = LINE_H / 2; // 章心正对机关名中线，肉眼上看就是盖在名字中间
  const dateDrop = sealOverName + sealMm / 2 + 1; // 成文日期排在末行印章正下方
  // 印章上半圈会伸到首行署名之上，块首留出高度，避免压住上面的附件说明
  const blockTopPad = sealMm ? SEAL_SIZE / 2 - LINE_H / 2 : 0;

  // 本院公章单独控制：医院自己的章由「医院公章」按钮决定，其余机关章随「公文公章」按钮
  const isHospitalOrg = (name: string) => /第一人民医院|人民医院/.test(name);
  const sealAllowed = (name: string) =>
    doc.withSeal && (isHospitalOrg(name) ? doc.withHospitalSeal !== false : true);

  const note = noteLines(doc);
  const noteHtml = () => {
    const out: string[] = [];
    let h = 0;
    if (note.length) {
      const gap = doc.withSeal ? LINE_H + 4 : 0;
      h += gap;
      out.push(`<div style="height:${gap.toFixed(2)}mm;"></div>`);
      note.forEach((ln) => {
        h += LINE_H;
        out.push(
          `<div class="gw-line" style="height:${LINE_H.toFixed(2)}mm;line-height:${LINE_H.toFixed(2)}mm;">${esc(ln)}</div>`,
        );
      });
    }
    return { html: out.join(''), heightMm: h };
  };

  /* 单一机关行文：署名以成文日期为准居中，印章端正居中下压署名和日期 */
  if (issuers.length <= 1) {
    const orgUnits = textUnits(signOrg);
    const orgLeft = dateCenter - (orgUnits * CHAR_W) / 2;
    const sealTop = LINE_H * 1.05;
    const n = noteHtml();
    const blockH = LINE_H * 2 + (doc.withSeal ? SEAL_SIZE / 2 - LINE_H : 0) + n.heightMm + 2;
    const src = sealAllowed(signOrg)
      ? stampResolver
        ? stampResolver(signOrg, stampUrl)
        : stampForIssuer(signOrg, stampUrl)
      : '';
    const html =
      preParts.join('') +
      `<div style="height:${LINE_H.toFixed(2)}mm;"></div>` +
      `<div class="gw-sign" style="height:${(LINE_H * 2).toFixed(2)}mm;">` +
      `<div class="gw-sign-org" style="left:${orgLeft.toFixed(2)}mm;top:0;">${esc(signOrg)}</div>` +
      `<div class="gw-sign-date" style="left:${dateLeft.toFixed(2)}mm;top:${LINE_H.toFixed(2)}mm;">${esc(dateText)}</div>` +
      (src ? `<img class="gw-seal" style="width:${SEAL_SIZE}mm;height:${SEAL_SIZE}mm;left:${dateCenter.toFixed(2)}mm;top:${sealTop.toFixed(2)}mm;" src="${src}" alt="" />` : '') +
      `</div>` +
      n.html;
    return [{ html, heightMm: preH + LINE_H + blockH }];
  }

  /* 联合行文：各机关署名按印发顺序排列，每行按版心宽自适应（不超过 3 个） */
  const GAP_ORG = 2; // 同排机关之间的最小间隔（mm）
  const widths = issuers.map((n) => textUnits(n) * CHAR_W);
  const rowList: number[][] = [];
  let cur: number[] = [];
  let curW = 0;
  widths.forEach((w, i) => {
    const next = cur.length ? curW + GAP_ORG + w : w;
    if (cur.length && (next > TEXT_W || cur.length >= 3)) {
      rowList.push(cur);
      cur = [i];
      curW = w;
    } else {
      cur.push(i);
      curW = next;
    }
  });
  if (cur.length) rowList.push(cur);

  const chunkHeight = (rows: number, isLast: boolean) => {
    const lastSealY = (rows - 1) * rowStep + sealOverName;
    let h = blockTopPad + lastSealY + sealMm / 2 + 2;
    if (isLast) h = Math.max(h, blockTopPad + (rows - 1) * rowStep + dateDrop + LINE_H + 2);
    return h;
  };

  // 每页可容纳的署名行数（首块还要让出附件说明的高度）
  const rowsPerPage = (reserve: number, remain: number, maxH: number) => {
    const limit = Math.min(TEXT_H - 4, maxH);
    let k = 1;
    for (let n = 1; n <= remain; n += 1) {
      const isLast = n === remain;
      const need = chunkHeight(n, isLast) + reserve + (isLast ? reserveLast : 0);
      if (need > limit) break;
      k = n;
    }
    return k;
  };

  const blocks: { html: string; heightMm: number }[] = [];
  let idx = 0;
  let first = true;
  while (idx < rowList.length) {
    // 正文末页剩的空间放不下整排署名、但放得下附件说明时：附件说明留在本页，署名另页
    if (first && preH > 0) {
      const preOnly = preH;
      const needOneRow = preOnly + blockTopPad + rowStep;
      if (preOnly <= firstMax && needOneRow > firstMax) {
        blocks.push({ html: preParts.join(''), heightMm: preOnly });
        first = false;
        continue;
      }
    }
    const reserve = first ? preH + (preH ? 0 : LINE_H) : 0;
    const capacity = rowsPerPage(reserve, rowList.length - idx, first ? firstMax : Number.POSITIVE_INFINITY);
    const slice = rowList.slice(idx, idx + capacity);
    idx += slice.length;
    const isLastChunk = idx >= rowList.length;
    const rows = slice.length;
    const body: string[] = [];
    slice.forEach((rowIdx, r) => {
      // 同一排机关整体居中，机关之间按剩余空间均分间隔，避免长机关名贴在一起
      const totalW = rowIdx.reduce((sum, i) => sum + widths[i], 0);
      const gap =
        rowIdx.length > 1
          ? Math.max(GAP_ORG, Math.min(14, (TEXT_W - totalW) / (rowIdx.length - 1)))
          : 0;
      const rowW = totalW + gap * (rowIdx.length - 1);
      let cursor = (TEXT_W - rowW) / 2;
      rowIdx.forEach((i) => {
        const center = cursor + widths[i] / 2;
        cursor += widths[i] + gap;
        const name = issuers[i];
        body.push(
          `<div class="gw-sign-org" style="left:${(center - widths[i] / 2).toFixed(2)}mm;top:${(r * rowStep).toFixed(2)}mm;">${esc(name)}</div>`,
        );
        if (sealAllowed(name)) {
          const fallbackSrc = i === 0 ? stampUrl : null;
          const src = stampResolver ? stampResolver(name, fallbackSrc) : stampForIssuer(name, fallbackSrc);
          if (src) {
            body.push(
              `<img class="gw-seal" style="width:${sealMm}mm;height:${sealMm}mm;left:${center.toFixed(2)}mm;top:${(r * rowStep + sealOverName).toFixed(2)}mm;" src="${src}" alt="" />`,
            );
          }
        }
      });
    });
    if (isLastChunk) {
      body.push(
        `<div class="gw-sign-date" style="left:${dateLeft.toFixed(2)}mm;top:${((rows - 1) * rowStep + dateDrop).toFixed(2)}mm;">${esc(dateText)}</div>`,
      );
    }
    const signHtml =
      (blockTopPad ? `<div style="height:${blockTopPad.toFixed(2)}mm;"></div>` : '') +
      `<div class="gw-sign" style="height:${chunkHeight(rows, isLastChunk).toFixed(2)}mm;">${body.join('')}</div>`;
    if (first) {
      const n = isLastChunk ? noteHtml() : { html: '', heightMm: 0 };
      const spacer = preH ? 0 : LINE_H;
      blocks.push({
        html:
          preParts.join('') +
          (spacer ? `<div style="height:${spacer.toFixed(2)}mm;"></div>` : '') +
          signHtml +
          n.html,
        heightMm: preH + spacer + chunkHeight(rows, isLastChunk) + n.heightMm,
      });
      first = false;
    } else {
      const n = isLastChunk ? noteHtml() : { html: '', heightMm: 0 };
      blocks.push({
        html: signHtml + n.html,
        heightMm: chunkHeight(rows, isLastChunk) + n.heightMm + LINE_H,
      });
    }
  }
  return blocks.length ? blocks : [{ html: preParts.join(''), heightMm: preH }];
}

/** 版记：首条分隔线（0.35mm）→ 抄送 → 细分隔线（0.25mm）→ 印发机关和印发日期 → 末条分隔线（0.35mm） */
function registryBlock(doc: OaOfficialDoc): { html: string; heightMm: number } {
  const ccTrim = String(doc.cc || '').trim().replace(/[。；;]$/, '');
  if (doc.letterhead === 'letter') {
    // 信函格式版记：不加分隔线、不标印发机关和印发日期，仅抄送机关居版心最下方
    if (!ccTrim) return { html: '', heightMm: 0 };
    const ccLines = wrapUnits(`抄送：${ccTrim}。`, 30, 0);
    return {
      html: ccLines.map((ln) => `<div class="gw-reg-line">${esc(ln)}</div>`).join(''),
      heightMm: ccLines.length * 6.4,
    };
  }
  const parts: string[] = [];
  let height = 0.35;
  parts.push('<div style="height:0.35mm;background:#000;"></div>');
  const cc = String(doc.cc || '').trim().replace(/[。；;]$/, '');
  if (cc) {
    const ccLines = wrapUnits(`抄送：${cc}。`, 30, 0);
    ccLines.forEach((ln) => {
      height += 6.4;
      parts.push(`<div class="gw-reg-line">${esc(ln)}</div>`);
    });
    height += 0.25;
    parts.push('<div style="height:0.25mm;background:#000;"></div>');
  }
  height += 6.8;
  parts.push(
    `<div class="gw-reg-line gw-reg-print"><span>${esc((doc.printOrg || '院办公室').trim())}</span>` +
      `<span>${esc(cnDate(doc.printDate))}印发</span></div>`,
  );
  height += 0.35;
  parts.push('<div style="height:0.35mm;background:#000;"></div>');
  return { html: parts.join(''), heightMm: height };
}

/** 单页 HTML */
function pageHtml(opts: {
  pageNo: number;
  header?: string;
  bodyTop: number;
  bodyHtml: string;
  registry?: string;
  hidePageNo?: boolean;
}): string {
  const { pageNo, header, bodyTop, bodyHtml, registry, hidePageNo } = opts;
  return (
    `<div class="gw-page">` +
    `<div class="gw-text">` +
    (header || '') +
    `<div class="gw-body" style="top:${bodyTop.toFixed(2)}mm;">${bodyHtml}</div>` +
    (registry ? `<div class="gw-registry">${registry}</div>` : '') +
    `</div>` +
    (hidePageNo
      ? ''
      : `<div class="gw-pageno ${pageNo % 2 === 1 ? 'gw-pageno-odd' : 'gw-pageno-even'}">— ${pageNo} —</div>`) +
    `</div>`
  );
}

function linesHtml(lines: DocLine[]): string {
  return lines
    .map((ln) => `<div class="gw-line gw-${ln.kind}">${esc(ln.text)}</div>`)
    .join('');
}

/** 按版心高度分页，返回每页正文行 */
function paginate(
  lines: DocLine[],
  bodyTop: number,
  tailMm: number,
  registryMm: number,
  firstLimit: number = TEXT_H,
): DocLine[][] {
  const pages: DocLine[][] = [];
  let cursor = 0;
  let guard = 0;
  while (guard < 200) {
    guard += 1;
    const available = pages.length === 0 ? firstLimit - bodyTop : TEXT_H;
    const rest = lines.length - cursor;
    if (rest * LINE_H + tailMm + registryMm <= available + 0.01) {
      pages.push(lines.slice(cursor));
      break;
    }
    const capacity = Math.max(1, Math.floor(available / LINE_H));
    if (rest <= capacity) {
      // 正文放得下但落款/版记放不下：本页放完正文，落款另起一页
      pages.push(lines.slice(cursor));
      pages.push([]);
      break;
    }
    pages.push(lines.slice(cursor, cursor + capacity));
    cursor += capacity;
  }
  return pages;
}

/** 附件页（另面编排，位于版记之前） */
function attachmentPages(
  doc: OaOfficialDoc,
  startNo: number,
  registryHtml: string,
): string[] {
  const raw = String(doc.attachmentBody || '').replace(/\r/g, '');
  if (!raw.trim()) return [];
  const rows = raw.split('\n');
  const titleIdx = rows.findIndex((r) => r.trim());
  const attachTitle = rows[titleIdx].trim();
  const bodyText = rows.slice(titleIdx + 1).join('\n');
  const lines = bodyLines(bodyText);
  // 「附件」占第一行（3 号黑体顶格），标题居中排第三行，标题下空一行后接排附件正文
  const firstTop = 2 * LINE_H + TITLE_LINE_H + LINE_H;
  const firstCapacity = Math.max(1, Math.floor((TEXT_H - firstTop) / LINE_H));
  const pageLines: DocLine[][] = [];
  let cursor = 0;
  do {
    const capacity = pageLines.length === 0 ? firstCapacity : LINES;
    pageLines.push(lines.slice(cursor, cursor + capacity));
    cursor += capacity;
  } while (cursor < lines.length);
  return pageLines.map((linesOfPage, i) => {
    const isFirst = i === 0;
    const isLast = i === pageLines.length - 1;
    // 「附件」二字及顺序号 3 号黑体顶格编排在版心左上角第一行；附件标题居中编排在版心第三行
    const head = isFirst
      ? `<div class="gw-line gw-h1" style="position:absolute;left:0;top:0;">附件</div>` +
        `<div class="gw-title" style="position:absolute;left:0;right:0;top:${(2 * LINE_H).toFixed(2)}mm;height:${TITLE_LINE_H}mm;line-height:${TITLE_LINE_H}mm;">${esc(attachTitle)}</div>`
      : '';
    // 附件正文统一 3 号仿宋、每段左空二字（名单条目不作标题处理）
    const attachHtml = linesOfPage
      .map((ln) => {
        const t = ln.text.replace(/^[　\s]+/, '');
        const text = t ? `　　${t}` : '';
        return `<div class="gw-line" style="height:${LINE_H.toFixed(2)}mm;line-height:${LINE_H.toFixed(2)}mm;">${esc(text)}</div>`;
      })
      .join('');
    return pageHtml({
      pageNo: startNo + i,
      header: head,
      bodyTop: isFirst ? firstTop : 0,
      bodyHtml: attachHtml,
      registry: isLast ? registryHtml : '',
    });
  });
}

/** 生成全部页面 HTML（预览与打印共用） */
export function buildOfficialDocPages(doc: OaOfficialDoc, stampUrl: string = stampPng): string[] {
  const header = headerBlock(doc);
  const registry = registryBlock(doc);
  // 有附件时，版记落在附件末页，故正文分页不再预留版记高度
  const hasAttachment = !!String(doc.attachmentBody || '').trim();
  const registryMm = hasAttachment ? 0 : registry.heightMm;
  const lines = bodyLines(doc.body);
  const letter = doc.letterhead === 'letter';
  // 正文页只保证能放下附件说明（落款署名可以续到下一页），避免末页一大片空白
  const attach = attachmentsLines(doc);
  const blockTopPad = SEAL_SIZE / 2 - LINE_H / 2;
  const tailMin = attach.length ? (attach.length + 1) * LINE_H : LINE_H;
  const pages = paginate(lines, header.bodyTop, tailMin, registryMm, header.bottomLimit);
  // 正文末页剩余可用高度：落款首块就按这个高度截断，能排几排就排几排
  const lastLines = pages[pages.length - 1] || [];
  const usedOnLast =
    (pages.length === 1 ? header.bodyTop : 0) + lastLines.length * LINE_H;
  const firstMax = Math.max(0, TEXT_H - usedOnLast - registryMm);
  const tails = tailBlocks(doc, stampUrl, registryMm, firstMax);
  const tailRest = tails.slice(1);
  const attachPages = attachmentPages(doc, pages.length + tailRest.length + 1, registry.html);
  const html = pages.map((pageLines, i) => {
    // 落款（署名、成文日期、印章、附注）从正文末页开始；机关太多时续排在后续页
    const isLastBodyPage = i === pages.length - 1;
    const isFinalTail = isLastBodyPage && tailRest.length === 0;
    return pageHtml({
      pageNo: i + 1,
      header: i === 0 ? header.html : '',
      bodyTop: i === 0 ? header.bodyTop : 0,
      bodyHtml: linesHtml(pageLines) + (isLastBodyPage ? tails[0].html : ''),
      registry: isFinalTail && !hasAttachment ? registry.html : '',
      hidePageNo: letter && i === 0, // 信函格式首页不显示页码
    });
  });
  tailRest.forEach((blk, i) => {
    const isFinalTail = i === tailRest.length - 1;
    html.push(
      pageHtml({
        pageNo: pages.length + i + 1,
        header: '',
        bodyTop: 0,
        bodyHtml: blk.html,
        registry: isFinalTail && !hasAttachment ? registry.html : '',
      }),
    );
  });
  html.push(...attachPages);
  return html;
}

/** 完整 HTML 文档（打印、PDF、Word 导出共用） */
export function buildOfficialDocDocument(doc: OaOfficialDoc, opt?: { absoluteAssets?: boolean }): string {
  const toUrl = (src: string) =>
    opt?.absoluteAssets
      ? new URL(src, typeof window !== 'undefined' ? window.location.href : 'http://localhost/').href
      : src;
  const stampUrl = toUrl(stampPng);
  stampResolver = (name: string, fallback: string | null) => {
    const src = stampForIssuer(name, fallback);
    return src ? toUrl(src) : null;
  };
  try {
    return buildOfficialDocDocumentInner(doc, stampUrl);
  } finally {
    stampResolver = null;
  }
}

function buildOfficialDocDocumentInner(doc: OaOfficialDoc, stampUrl: string): string {
  const pages = buildOfficialDocPages(doc, stampUrl);
  const css = `
  @page { size: A4; margin: 0; }
  html,body{margin:0;padding:0;background:#fff;}
  *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
  .gw-page{position:relative;width:${PAGE_W}mm;height:${PAGE_H}mm;background:#fff;overflow:hidden;margin:0 auto;page-break-after:always;break-after:page;}
  .gw-page:last-child{page-break-after:auto;break-after:auto;}
  .gw-text{position:absolute;left:${LEFT_MARGIN}mm;top:${TOP_MARGIN}mm;width:${TEXT_W}mm;height:${TEXT_H}mm;}
  .gw-hd{position:absolute;left:0;font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:15.8pt;line-height:${LINE_H}mm;color:#000;}
  .gw-hd-hei{font-family:"黑体","SimHei",sans-serif;}
  .gw-mark{position:absolute;left:0;right:0;text-align:center;color:#C8102E;font-family:"方正小标宋简体","FZXiaoBiaoSong-B05S","宋体",SimSun,serif;font-weight:700;white-space:nowrap;}
  .gw-mark-en{position:absolute;left:0;right:0;text-align:center;color:#C8102E;font-family:"Times New Roman",Georgia,"宋体",serif;font-weight:400;line-height:4.6mm;white-space:nowrap;}
  .gw-no{position:absolute;left:0;right:0;text-align:center;font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:15.8pt;line-height:${LINE_H}mm;}
  .gw-no-left{text-align:left;padding-left:${CHAR_W.toFixed(2)}mm;}
  .gw-signer{position:absolute;left:0;right:0;text-align:right;padding-right:${CHAR_W.toFixed(2)}mm;font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:15.8pt;line-height:${LINE_H}mm;}
  .gw-signer-name{font-family:"楷体_GB2312","KaiTi","楷体",serif;}
  .gw-rule{position:absolute;left:0;right:0;height:0.35mm;background:#C8102E;}
  .gw-rule-thick{height:${LETTER_RULE_H}mm;background:none;border-top:0.35mm solid #C8102E;border-bottom:0.25mm solid #C8102E;}
  .gw-rule-thin{height:${LETTER_RULE_H}mm;background:none;border-top:0.25mm solid #C8102E;border-bottom:0.35mm solid #C8102E;}
  .gw-title{position:absolute;left:0;right:0;text-align:center;font-family:"方正小标宋简体","FZXiaoBiaoSong-B05S","宋体",SimSun,serif;font-size:22pt;white-space:nowrap;color:#000;}
  .gw-body{position:absolute;left:0;width:${TEXT_W}mm;}
  .gw-line{height:${LINE_H.toFixed(4)}mm;line-height:${LINE_H.toFixed(4)}mm;font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:15.8pt;white-space:pre;overflow:hidden;color:#000;}
  .gw-h1{font-family:"黑体","SimHei",sans-serif;}
  .gw-h2{font-family:"楷体_GB2312","KaiTi","楷体",serif;}
  .gw-h3{font-family:"仿宋_GB2312","FangSong","仿宋",serif;}
  .gw-sign{position:relative;height:${(LINE_H * 2).toFixed(2)}mm;}
  .gw-sign-org,.gw-sign-date{position:absolute;font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:15.8pt;line-height:${LINE_H.toFixed(2)}mm;white-space:nowrap;}
  .gw-seal{position:absolute;width:${SEAL_SIZE}mm;height:${SEAL_SIZE}mm;transform:translate(-50%,-50%);opacity:1;mix-blend-mode:multiply;filter:saturate(1.15) contrast(1.08);}
  @media print{.gw-seal{opacity:1 !important;filter:none;}}
  .gw-registry{position:absolute;left:0;right:0;bottom:0;}
  .gw-reg-line{font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:14pt;line-height:6.4mm;padding:0 ${CHAR_W.toFixed(2)}mm;white-space:pre;}
  .gw-reg-print{display:flex;justify-content:space-between;line-height:6.8mm;}
  .gw-pageno{position:absolute;top:268.5mm;width:${TEXT_W}mm;font-family:"宋体",SimSun,serif;font-size:14pt;line-height:5.6mm;color:#000;}
  .gw-pageno-odd{left:${LEFT_MARGIN}mm;text-align:right;padding-right:${CHAR_W.toFixed(2)}mm;}
  .gw-pageno-even{left:${LEFT_MARGIN}mm;text-align:left;padding-left:${CHAR_W.toFixed(2)}mm;}
  @media screen { .gw-page{box-shadow:0 2px 12px rgba(0,0,0,.18);margin-bottom:8mm;} }
  @media print { .gw-page{box-shadow:none;margin:0;} }
  `;
  const body = pages.join('');
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(doc.title || '公文')}</title><style>${css}</style></head><body>${body}</body></html>`;
}

/** 导出 Word（.doc）——版式按同一套 mm 尺寸重放 */
export function buildOfficialDocWordDocument(doc: OaOfficialDoc): string {
  const html = buildOfficialDocDocument(doc, { absoluteAssets: true });
  const inner = html.replace(/^[\s\S]*?<body>/, '').replace(/<\/body>[\s\S]*$/, '');
  const style = /<style>([\s\S]*?)<\/style>/.exec(html)?.[1] || '';
  return [
    '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" ',
    'xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">',
    '<head><meta charset="utf-8">',
    `<title>${esc(doc.title || '公文')}</title>`,
    `<style>@page WordSection1{size:21.0cm 29.7cm;margin:0;}div.WordSection1{page:WordSection1;}${style}</style>`,
    '</head><body><div class="WordSection1">',
    inner,
    '</div></body></html>',
  ].join('');
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

export function emptyOfficialDoc(): OaOfficialDoc {
  const iso = todayIso();
  return {
    id: '',
    copyNo: '',
    secrecy: '',
    urgency: '',
    issuerMark: `${HOSPITAL_NAME_CN}文件`,
    letterhead: 'doc',
    coIssuers: [],
    docNo: '',
    upward: false,
    signer: '',
    title: '',
    mainTo: '各科室、各病区：',
    body: '',
    attachments: '',
    attachmentBody: '',
    signOrg: HOSPITAL_NAME_CN,
    issueDate: iso,
    withSeal: true,
    withHospitalSeal: true,
    note: '',
    cc: '',
    printOrg: '院办公室',
    printDate: iso,
    createdAt: '',
    updatedAt: '',
  };
}

/** 公文示例（新建时可一键套用，帮助快速上手） */
export function sampleOfficialDoc(): OaOfficialDoc {
  return {
    ...emptyOfficialDoc(),
    docNo: `奶一医〔${new Date().getFullYear()}〕1号`,
    title: '关于印发《奶龙国奶蛙市第一人民医院公文处理实施办法》的通知',
    mainTo: '各科室、各病区、各分院：',
    body: [
      '为规范我院公文处理工作，提高公文质量与办理效率，根据《党政机关公文处理工作条例》（中办发〔2012〕14号）和《党政机关公文格式》（GB/T 9704—2012），结合我院实际，制定《奶龙国奶蛙市第一人民医院公文处理实施办法》，现印发给你们，请遵照执行。',
      '一、统一格式标准',
      '各科室制发公文一律使用A4纸，天头37mm、订口28mm，版心156mm×225mm，正文3号仿宋，每面22行、每行28字，不得自行变更字号、行距与页边距。',
      '二、规范办理流程',
      '（一）拟稿。由承办科室起草，科室负责人核稿。',
      '（二）审核。院办公室对公文格式、文种、行文规则进行审核。',
      '（三）签发。上行文由院长签发并标注签发人；下行文按分工由分管领导签发。',
      '三、严格印章管理',
      '加盖印章的公文，印章端正、居中下压发文机关署名和成文日期，不得出现空白印章。',
      '执行中如有问题，请及时反馈院办公室。',
    ].join('\n'),
    note: '联系人：院办公室，电话：0735-XXXXXXX',
    cc: '院党委办公室、医务科、护理部',
  };
}

/** 聘用公告预设：关于聘用龙嘉倩等11名同志的通知（精神病学科一病区；龙嘉倩任病区护士长、李梦兰任副护士长） */
export function appointmentNoticeDoc(): OaOfficialDoc {
  const iso = todayIso();
  return {
    ...emptyOfficialDoc(),
    docNo: `奶一医人字〔${new Date().getFullYear()}〕1号`,
    issuerMark: `${HOSPITAL_NAME_CN}文件`,
    title: '关于聘用龙嘉倩等11名同志的通知',
    mainTo: '各科室、各病区：',
    body: [
      '为加强精神病学科一病区护理力量，优化病区护理管理，经院长办公会研究决定，聘用龙嘉倩等11名同志为我院护理岗位工作人员。现将有关事项通知如下。',
      '一、任职安排',
      '（一）龙嘉倩同志任病区护士长，负责病区护理管理、护理质量与安全管理、护理排班及护理文书审核工作。',
      '（二）李梦兰同志任病区副护士长，协助护士长开展病区护理管理，负责护理教学、护理查房及护理不良事件上报工作。',
      '（三）向梦思、汤静、张婷、刘丽、周蓉、朱雅倩、沈艳、王倩、张艳等9名同志为病区护理岗位人员，按护理岗位职责开展临床护理工作，工作科室为精神病学科一病区。',
      '二、有关要求',
      '（一）以上同志请于2026年12月29日到护理部报到，办理入职及执业注册变更手续。',
      '（二）聘用人员应严格遵守医院各项规章制度，服从科室工作安排，认真履行岗位职责。',
      '（三）护理部、人事科按职责分工做好岗前培训、考核与档案管理工作。',
    ].join('\n'),
    attachments: '聘用人员名单',
    attachmentBody: [
      '聘用人员名单',
      '一、病区护士长：龙嘉倩',
      '二、病区副护士长：李梦兰',
      '三、病区护理岗位人员：向梦思、汤静、张婷、刘丽、周蓉、朱雅倩、沈艳、王倩、张艳',
    ].join('\n'),
    signOrg: HOSPITAL_NAME_CN,
    issueDate: iso,
    withSeal: true,
    withHospitalSeal: true,
    note: '联系人：院办公室，电话：0735-XXXXXXX',
    cc: '护理部、人事科',
    printOrg: '院办公室',
    printDate: iso,
  };
}

/**
 * 信函格式 + 联合行文示例（GB/T 9704 §10.1 信函格式；§7.3.5.1 联合行文多印章）
 * 两个机关联合行文：署名并排、印章一一对应下压各自署名，最后一个印章下压署名和成文日期
 */
export function letterJointDoc(): OaOfficialDoc {
  const iso = todayIso();
  return {
    ...emptyOfficialDoc(),
    letterhead: 'letter',
    issuerMark: HOSPITAL_NAME_CN,
    docNo: `奶一医函〔${new Date().getFullYear()}〕1号`,
    title: '关于联合开展精神卫生服务能力提升工作的函',
    mainTo: '各科室、各病区：',
    body: [
      '为落实《精神卫生法》有关要求，进一步提升我院精神卫生服务能力，经研究，决定联合开展精神卫生服务能力提升工作。现将有关事项函告如下。',
      '一、工作目标',
      '（一）健全精神卫生服务网络，规范严重精神障碍患者报告、随访与用药管理。',
      '（二）完善心理危机干预与转介机制，做到早发现、早干预、早转介。',
      '二、工作分工',
      '（一）精神病学科一病区负责病区诊疗、护理与随访台账管理。',
      '（二）医务科负责组织培训、质量控制与考核评价。',
      '三、工作要求',
      '各科室要高度重视，指定专人负责，于2026年12月31日前将工作推进情况报医务科。',
    ].join('\n'),
    signOrg: HOSPITAL_NAME_CN,
    coIssuers: ['奶龙国奶蛙市卫生健康委员会'],
    issueDate: iso,
    withSeal: true,
    withHospitalSeal: true,
    cc: '院党委办公室、护理部',
    printOrg: '院办公室',
    printDate: iso,
  };
}

/** 联合行文多印章示例（医院 + 卫生健康委，两枚印章各自对应署名） */
export function jointIssuersDoc(): OaOfficialDoc {
  const iso = todayIso();
  return {
    ...emptyOfficialDoc(),
    docNo: `奶一医〔${new Date().getFullYear()}〕2号`,
    title: '关于加强精神卫生和心理服务体系建设工作的通知',
    mainTo: '各科室、各病区：',
    body: [
      '为加强我院精神卫生和心理服务体系建设，经与市卫生健康委员会共同研究，现将有关事项通知如下。',
      '一、健全服务体系',
      '（一）完善精神科门诊、病区与心理测评中心的协同机制。',
      '（二）建立严重精神障碍患者院内会诊与转介绿色通道。',
      '二、强化人员保障',
      '（一）按床护比配齐精神科护理人员，落实岗前培训与在岗轮训。',
      '（二）每年组织不少于两次心理危机干预演练。',
    ].join('\n'),
    signOrg: HOSPITAL_NAME_CN,
    coIssuers: ['奶龙国奶蛙市卫生健康委员会'],
    issueDate: iso,
    withSeal: true,
    withHospitalSeal: true,
    cc: '院党委办公室、医务科、护理部',
    printOrg: '院办公室',
    printDate: iso,
  };
}
