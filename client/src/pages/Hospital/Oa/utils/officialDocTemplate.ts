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
  return out;
}

function cnDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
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
    .map((s) => s.trim())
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

/** 版头 HTML 与正文起始位置 */
function headerBlock(doc: OaOfficialDoc): { html: string; bodyTop: number } {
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
  // 标题：红色分隔线下空二行
  const titleTop = ruleTop + 0.35 + 2 * LINE_H;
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
  const bodyTop = mainTop + Math.max(mainLines.length, 0) * LINE_H + LINE_H;
  return { html: parts.join(''), bodyTop };
}

/** 落款（附件说明 + 发文机关署名 + 成文日期 + 印章 + 附注）与占用高度 */
function tailBlock(doc: OaOfficialDoc, stampUrl: string): { html: string; heightMm: number } {
  const parts: string[] = [];
  let height = 0;
  const attach = attachmentsLines(doc);
  if (attach.length) {
    height += LINE_H; // 正文下空一行
    parts.push(`<div style="height:${LINE_H.toFixed(2)}mm;"></div>`);
    attach.forEach((ln) => {
      height += LINE_H;
      parts.push(
        `<div class="gw-line" style="height:${LINE_H.toFixed(2)}mm;line-height:${LINE_H.toFixed(2)}mm;">${esc(ln)}</div>`,
      );
    });
  }
  const dateText = cnDate(doc.issueDate);
  const signOrg = String(doc.signOrg || '').trim() || HOSPITAL_NAME_CN;
  // 单一机关行文：成文日期右空四字；发文机关署名以成文日期为准居中；印章端正居中下压署名和日期
  const dateUnits = textUnits(dateText);
  const orgUnits = textUnits(signOrg);
  const dateLeft = TEXT_W - 4 * CHAR_W - dateUnits * CHAR_W;
  const dateCenter = dateLeft + (dateUnits * CHAR_W) / 2;
  const orgLeft = dateCenter - (orgUnits * CHAR_W) / 2;
  const sealTop = LINE_H * 1.05;
  height += LINE_H; // 与正文（或附件说明）空一行，印章顶端上距正文一行之内
  parts.push(`<div style="height:${LINE_H.toFixed(2)}mm;"></div>`);
  height += LINE_H * 2;
  parts.push(
    `<div class="gw-sign">` +
      `<div class="gw-sign-org" style="left:${orgLeft.toFixed(2)}mm;top:0;">${esc(signOrg)}</div>` +
      `<div class="gw-sign-date" style="left:${dateLeft.toFixed(2)}mm;top:${LINE_H.toFixed(2)}mm;">${esc(dateText)}</div>` +
      (doc.withSeal
        ? `<img class="gw-seal" style="left:${dateCenter.toFixed(2)}mm;top:${sealTop.toFixed(2)}mm;" src="${stampUrl}" alt="" />`
        : '') +
      `</div>`,
  );
  if (doc.withSeal) height += SEAL_SIZE / 2 - LINE_H; // 印章下半部分压过日期
  const note = noteLines(doc);
  if (note.length && doc.withSeal) {
    // 附注在成文日期下一行；加盖印章时避开印章下缘（再留 4mm 间隙），保证印章不压附注
    height += LINE_H + 4;
    parts.push(`<div style="height:${(LINE_H + 4).toFixed(2)}mm;"></div>`);
  }
  note.forEach((ln) => {
    height += LINE_H;
    parts.push(
      `<div class="gw-line" style="height:${LINE_H.toFixed(2)}mm;line-height:${LINE_H.toFixed(2)}mm;">${esc(ln)}</div>`,
    );
  });
  return { html: parts.join(''), heightMm: height };
}

/** 版记：首条分隔线（0.35mm）→ 抄送 → 细分隔线（0.25mm）→ 印发机关和印发日期 → 末条分隔线（0.35mm） */
function registryBlock(doc: OaOfficialDoc): { html: string; heightMm: number } {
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
}): string {
  const { pageNo, header, bodyTop, bodyHtml, registry } = opts;
  return (
    `<div class="gw-page">` +
    `<div class="gw-text">` +
    (header || '') +
    `<div class="gw-body" style="top:${bodyTop.toFixed(2)}mm;">${bodyHtml}</div>` +
    (registry ? `<div class="gw-registry">${registry}</div>` : '') +
    `</div>` +
    `<div class="gw-pageno ${pageNo % 2 === 1 ? 'gw-pageno-odd' : 'gw-pageno-even'}">— ${pageNo} —</div>` +
    `</div>`
  );
}

function linesHtml(lines: DocLine[]): string {
  return lines
    .map((ln) => `<div class="gw-line gw-${ln.kind}">${esc(ln.text)}</div>`)
    .join('');
}

/** 按版心高度分页，返回每页正文行 */
function paginate(lines: DocLine[], bodyTop: number, tailMm: number, registryMm: number): DocLine[][] {
  const pages: DocLine[][] = [];
  let cursor = 0;
  let guard = 0;
  while (guard < 200) {
    guard += 1;
    const available = pages.length === 0 ? TEXT_H - bodyTop : TEXT_H;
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
  const tail = tailBlock(doc, stampUrl);
  const registry = registryBlock(doc);
  const lines = bodyLines(doc.body);
  // 有附件时，版记落在附件末页，故正文分页不再预留版记高度
  const hasAttachment = !!String(doc.attachmentBody || '').trim();
  const pages = paginate(lines, header.bodyTop, tail.heightMm, hasAttachment ? 0 : registry.heightMm);
  const attachPages = attachmentPages(doc, pages.length + 1, registry.html);
  const html = pages.map((pageLines, i) => {
    // 落款（署名、成文日期、印章、附注）固定在正文末页；版记在最后一页（有附件时为附件末页）
    const isLastBodyPage = i === pages.length - 1;
    return pageHtml({
      pageNo: i + 1,
      header: i === 0 ? header.html : '',
      bodyTop: i === 0 ? header.bodyTop : 0,
      bodyHtml: linesHtml(pageLines) + (isLastBodyPage ? tail.html : ''),
      registry: isLastBodyPage && !hasAttachment ? registry.html : '',
    });
  });
  html.push(...attachPages);
  return html;
}

/** 完整 HTML 文档（打印、PDF、Word 导出共用） */
export function buildOfficialDocDocument(doc: OaOfficialDoc, opt?: { absoluteAssets?: boolean }): string {
  const stampUrl = opt?.absoluteAssets
    ? new URL(stampPng, typeof window !== 'undefined' ? window.location.href : 'http://localhost/').href
    : stampPng;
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
  .gw-title{position:absolute;left:0;right:0;text-align:center;font-family:"方正小标宋简体","FZXiaoBiaoSong-B05S","宋体",SimSun,serif;font-size:22pt;white-space:nowrap;color:#000;}
  .gw-body{position:absolute;left:0;width:${TEXT_W}mm;}
  .gw-line{height:${LINE_H.toFixed(4)}mm;line-height:${LINE_H.toFixed(4)}mm;font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:15.8pt;white-space:pre;overflow:hidden;color:#000;}
  .gw-h1{font-family:"黑体","SimHei",sans-serif;}
  .gw-h2{font-family:"楷体_GB2312","KaiTi","楷体",serif;}
  .gw-h3{font-family:"仿宋_GB2312","FangSong","仿宋",serif;}
  .gw-sign{position:relative;height:${(LINE_H * 2).toFixed(2)}mm;}
  .gw-sign-org,.gw-sign-date{position:absolute;font-family:"仿宋_GB2312","FangSong","仿宋",serif;font-size:15.8pt;line-height:${LINE_H.toFixed(2)}mm;white-space:nowrap;}
  .gw-seal{position:absolute;width:${SEAL_SIZE}mm;height:${SEAL_SIZE}mm;transform:translate(-50%,-50%);opacity:.82;}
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
    note: '联系人：院办公室，电话：0735-XXXXXXX',
    cc: '护理部、人事科',
    printOrg: '院办公室',
    printDate: iso,
  };
}
