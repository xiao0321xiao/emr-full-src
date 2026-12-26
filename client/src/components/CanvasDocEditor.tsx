import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  HOSPITAL_HEADER_SRC,
  EMBLEM_SRC,
  DOC_RULE_SRC,
  HOSPITAL_STAMP_SRC,
  normalizeHospitalAssetUrls,
} from '@client/src/utils/hospital-assets';
import Editor, {
  ControlType,
  EditorMode,
  getTextFromElementList,
  ElementType,
  ImageDisplay,
  ListType,
  PageLayout,
  PageMode,
  PaperDirection,
  RowFlex,
  TitleLevel,
} from '@hufe921/canvas-editor';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Columns3,
  Download,
  Expand,
  FileCode2,
  ImagePlus,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minus,
  Plus,
  Printer,
  Redo2,
  RemoveFormatting,
  Search,
  SeparatorHorizontal,
  Sigma,
  Stethoscope,
  Strikethrough,
  Subscript,
  Superscript,
  Table2,
  Type,
  Underline,
  Undo2,
  Wand2,
  X,
} from 'lucide-react';
import { cn } from '@client/src/lib/utils';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import { listUsers, listDepartments } from '@client/src/api/his';
import { loadDiagnosisData } from '@client/src/data/diagnosis-loader';
import { toast } from 'sonner';
import { DiagnosisPicker } from '@client/src/components/DiagnosisPicker';
import { CANVAS_FIELD_FIELDS, CANVAS_FIELD_BASE } from '@client/src/utils/doc-template-html';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatEmpNo } from '@client/src/utils/employee-no';
import './CanvasDocEditor.css';

/* 画布像素密度：内核按 window.devicePixelRatio 决定每页画布的物理像素。100% 缩放的显示器上只有 1x，
   汉字细笔画会被画布吃掉一半，屏幕和打印都比 WPS 淡、也糊。这里统一按至少 2x 出图：
   屏幕更锐利，打印/导出取图的分辨率也同步翻倍。 */
const ensureCrispCanvas = () => {
  try {
    const real = Number(window.devicePixelRatio) || 1;
    if (real < 2) {
      Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => 2 });
    }
  } catch {
    /* 改不了就按系统默认像素比 */
  }
};
ensureCrispCanvas();

/* 正文颜色统一压到纯黑：模板里的 rgb(31,34,41) 打印出来偏灰，浓度不如 WPS。
   只动“接近黑”的文字色，红色公章、蓝色链接等保持原样 */
const nearBlack = (color: string) => {
  const c = String(color || '').trim().toLowerCase();
  let r = 0;
  let g = 0;
  let b = 0;
  const hex = c.match(/^#([0-9a-f]{6})$/);
  const rgb = c.match(/^rgb\(\s*(\d+)\s*,?\s*(\d+)\s*,?\s*(\d+)\s*\)$/);
  if (hex) {
    r = parseInt(hex[1].slice(0, 2), 16);
    g = parseInt(hex[1].slice(2, 4), 16);
    b = parseInt(hex[1].slice(4, 6), 16);
  } else if (rgb) {
    r = Number(rgb[1]);
    g = Number(rgb[2]);
    b = Number(rgb[3]);
  } else {
    return false;
  }
  return r * 0.299 + g * 0.587 + b * 0.114 < 80;
};

const darkenInk = (list: any[]): boolean => {
  let changed = false;
  const walk = (rows: any) => {
    if (!Array.isArray(rows)) return;
    for (const el of rows) {
      if (!el || typeof el !== 'object') continue;
      if (typeof el.color === 'string' && el.color.toLowerCase() !== '#000000' && nearBlack(el.color)) {
        el.color = '#000000';
        changed = true;
      }
      if (Array.isArray(el.value)) walk(el.value);
    }
  };
  walk(list);
  return changed;
};

/* 旧模板/旧存盘把表头图片写成 400×69，重开时会被画布按这个尺寸拉伸变扁。
   加载前统一按原图 689×85 的比例改成 520×64 并居中，旧文书也一并纠正 */
const HEADER_IMAGE_WIDTH = 520;
const HEADER_IMAGE_HEIGHT = 64;

/* 表头以外还有院徽、标题下的分隔横线、公章，也都是院内图。它们同样会被存进文书正文，
   老文书里写的是 /doc-rule.png 这类根路径，子路径部署下取不到，画布只能画一个虚线占位框
   —— 这就是“横线全变成虚线”的来由。这里按文件名把老地址全部换成内联图。 */
const ASSET_SOURCE_RULES: Array<{ pattern: RegExp; src: string }> = [
  { pattern: /emblem/i, src: EMBLEM_SRC },
  { pattern: /doc-rule/i, src: DOC_RULE_SRC },
  { pattern: /hospital-stamp/i, src: HOSPITAL_STAMP_SRC },
];

const resolveAssetSource = (value: string): string | null => {
  if (!value || value.startsWith('data:')) return null;
  for (const rule of ASSET_SOURCE_RULES) {
    if (rule.pattern.test(value)) return rule.src;
  }
  return null;
};

const normalizeHeaderImage = (list: any[]): boolean => {
  let changed = false;
  const walk = (rows: any) => {
    if (!Array.isArray(rows)) return;
    for (const el of rows) {
      if (!el || typeof el !== 'object') continue;
      if (el.type === 'image' && typeof el.value === 'string') {
        if (el.value.includes('hospital-header')) {
          if (el.value !== HOSPITAL_HEADER_SRC) {
            el.value = HOSPITAL_HEADER_SRC;
            changed = true;
          }
          if (el.width !== HEADER_IMAGE_WIDTH || el.height !== HEADER_IMAGE_HEIGHT) {
            el.width = HEADER_IMAGE_WIDTH;
            el.height = HEADER_IMAGE_HEIGHT;
            changed = true;
          }
          if (el.rowFlex !== 'center') {
            el.rowFlex = 'center';
            changed = true;
          }
        } else {
          const src = resolveAssetSource(el.value);
          if (src && src !== el.value) {
            el.value = src;
            changed = true;
          }
        }
      }
      if (Array.isArray(el.value)) walk(el.value);
    }
  };
  walk(list);
  return changed;
};

/* 内核在 document 上监听 mousedown，点工具栏按钮会先把选区塌陷成光标，导致选中的字改不动。
   这里在 window 捕获阶段（比 document 更早）抢先吞掉“增大/减小字号”的按下事件 */
let __cdeStepFn: ((dir: 1 | -1) => void) | null = null;
let __cdeSizeMenuFn: (() => void) | null = null;
let __cdeSizePickFn: ((v: string) => void) | null = null;
if (typeof window !== 'undefined') {
  const handle = (e: MouseEvent, run: boolean) => {
    const t = e.target as HTMLElement | null;
    if (!t?.closest) return false;
    const stepEl = t.closest('[data-cde-step]') as HTMLElement | null;
    const menuEl = t.closest('[data-cde-sizemenu]') as HTMLElement | null;
    const pickEl = t.closest('[data-cde-sizepick]') as HTMLElement | null;
    if (!stepEl && !menuEl && !pickEl) {
      if (t.closest('.cde-size-panel')) {
        e.stopPropagation();
        return true;
      }
      return false;
    }
    /* 按下、抬起、点击全部拦住：内核既收不到 mousedown 也收不到 mouseup，
       选区不会被它按指针位置重算成光标 */
    e.preventDefault();
    e.stopPropagation();
    if (!run) return true;
    if (stepEl) {
      __cdeStepFn?.(stepEl.getAttribute('data-cde-step') === 'inc' ? 1 : -1);
    } else if (menuEl) {
      __cdeSizeMenuFn?.();
    } else if (pickEl) {
      const v = pickEl.getAttribute('data-cde-sizepick') || '';
      if (v) __cdeSizePickFn?.(v);
    }
    return true;
  };
  window.addEventListener('mousedown', (e: MouseEvent) => handle(e, true), true);
  window.addEventListener('mouseup', (e: MouseEvent) => handle(e, false), true);
  window.addEventListener('click', (e: MouseEvent) => handle(e, false), true);
}

/* ---------- 内核调用修正 ---------- */
type AnyRange = {
  startIndex?: number;
  endIndex?: number;
  tableId?: string;
  startTdIndex?: number;
  endTdIndex?: number;
  startTrIndex?: number;
  endTrIndex?: number;
};

/* 内核的 executeSetRange 是数值签名 (startIndex, endIndex, tableId, ...)，
   不是“塞一个 getRange() 对象”。以前整个对象塞进去，startIndex 被写成对象、
   endIndex 变 undefined，内核既改不动选中的字，也把选区状态弄丢，
   于是出现“选了字号没反应、点完选区框就消失” */
export function applyRange(c: any, r: AnyRange | null | undefined): boolean {
  if (!c || !r) return false;
  const s = Number(r.startIndex);
  const e = Number(r.endIndex);
  if (!Number.isFinite(s) || !Number.isFinite(e) || s < 0 || e < 0 || e < s) return false;
  try {
    c.executeSetRange?.(s, e, r.tableId, r.startTdIndex, r.endTdIndex, r.startTrIndex, r.endTrIndex);
    return true;
  } catch {
    return false;
  }
}

/* 首行缩进不在内核的 HTML 导出里（getHTML 只写 font/size，不写 indentFirstLine），
   存成 HTML 再打开必然丢。这里把“第几段缩进多少”写成一条 HTML 注释随正文存盘，
   重新载入时按段号写回内核数据，屏幕和打印都与保存前一致 */
/* 内核按行反查段落元素，会把上一段结尾的换行元素（整段只有 \n）一并标记，渲染时那段（例如居中的标题）
   也跟着缩进。同时另一种情况会让缩进“点了没反应”：内核把换行放在元素开头（"\n以上内容，作为监护人…"），
   缩进只作用于元素开头那一行（也就是那个换行），文字那一行反而没缩进。这里统一收拾：
   1）纯换行/空元素上的缩进一律清掉；
   2）开头带换行、后面还有可见文字的元素，把开头连续的换行拆成独立元素，缩进留在文字元素上。 */
export function normalizeIndents(data: any[]): number {
  let n = 0;
  for (const el of data || []) {
    if (!el || !Number((el as any).indentFirstLine || 0)) continue;
    const chars = String((el as any).value ?? '');
    if (chars.startsWith('\n') || !chars.replace(/[\n\u200b]/g, '')) {
      (el as any).indentFirstLine = 0;
      n++;
    }
  }
  return n;
}

/* 首行缩进/取消首行缩进按钮用：先让内核按行标记，再把“开头带换行”的元素拆开，使缩进真正落在文字那一行。
   返回 { changed, flat }，flat 为处理后的元素数组（需要 executeSetValue 写回） */
export function fixIndentElements(data: any[]): { changed: number; flat: any[] } {
  const flat: any[] = [];
  let changed = 0;
  for (const el of data || []) {
    const ind = Number((el as any)?.indentFirstLine || 0);
    const chars = String((el as any)?.value ?? '');
    const visible = chars.replace(/[\n\u200b]/g, '');
    if (!ind) {
      flat.push(el);
      continue;
    }
    if (!visible) {
      (el as any).indentFirstLine = 0;
      flat.push(el);
      changed++;
      continue;
    }
    const lead = chars.length - chars.replace(/^\n+/, '').length;
    if (lead > 0) {
      for (let i = 0; i < lead; i++) flat.push({ ...(el as any), value: '\n', indentFirstLine: 0 });
      flat.push({ ...(el as any), value: chars.slice(lead), indentFirstLine: ind });
      changed++;
      continue;
    }
    flat.push(el);
  }
  return { changed, flat };
}

/* 存盘时记“第几段缩进多少 px”。段号 = 该元素之前出现过多少个换行；只认“段落第一个元素”（以可见字符
   开头、且不是跨行元素的尾巴）上的缩进，与导入时 applyIndentMarker 的段号算法严格一致 */
export function collectIndentMap(data: any[]): Record<string, { p: number; t: string }> | null {
  const map: Record<string, { p: number; t: string }> = {};
  let p = 0;
  let started = false;
  let any = false;
  for (const el of data || []) {
    /* 内核把首行缩进记在“元素顶层属性 indentFirstLine”（不是 style 里），值是 px */
    const ind = Number((el as any)?.indentFirstLine ?? el?.style?.indentFirstLine ?? 0);
    const chars = String((el as any)?.value ?? '');
    const nl = (chars.match(/\n/g) || []).length;
    const lead = chars.length - chars.replace(/^\n+/, '').length;
    const visible = !!chars.replace(/[\n\u200b]/g, '');
    if (visible && lead === 0 && !started) {
      if (ind > 0) {
        /* 同时记下这一段的开头文字：重开时 HTML 折行会变、段号会串，
           按“文字锚点”找段落比按段号找稳得多（段号仅作兜底） */
        map[String(p)] = { p: ind, t: chars.replace(/[\n\u200b]/g, '').slice(0, 12) };
        any = true;
      }
      started = true;
    }
    p += nl;
    if (nl) started = false;
  }
  return any ? map : null;
}

export function stampIndentMarker(html: string, data: any[]): string {
  const src = String(html || '');
  const base = src.replace(/\s*<!--CDEIND:[^>]*-->/g, '');
  const map = collectIndentMap(data);
  if (!map) return src;
  return `${base}<!--CDEIND:${JSON.stringify(map)}-->`;
}

/* 保存保真：HTML 只能近似还原版式，内核自己的数据结构才是“保存时一模一样”。
   存盘时把内核数据整份塞进 HTML 开头的注释（CDEJSON，base64 保护引号/中文），
   重新打开优先按这份数据还原；老记录没有这个注释就退回按 HTML 导入。 */
const CDE_JSON_RE = /<!--CDEJSON:([A-Za-z0-9+/=]+)-->/;

export function readCdeJson(html: string): { main?: unknown[] } | null {
  const m = String(html || '').match(CDE_JSON_RE);
  if (!m) return null;
  try {
    const json = decodeURIComponent(atob(m[1]));
    const data = JSON.parse(json);
    return data && Array.isArray(data.main) && data.main.length ? data : null;
  } catch {
    return null;
  }
}

export function stripCdeJson(html: string): string {
  return String(html || '').replace(CDE_JSON_RE, '');
}

export function stampCdeJson(data: { main?: unknown[] } | null | undefined): string {
  if (!data || !Array.isArray(data.main) || !data.main.length) return '';
  try {
    const b64 = btoa(encodeURIComponent(JSON.stringify(data)));
    return `<!--CDEJSON:${b64}-->`;
  } catch {
    return '';
  }
}

/* 患者信息栏按“标签：空白”写在正文文本里，快照（CDEJSON）优先后 HTML 填充就失效了，
   这里直接改快照里的文字元素：把“姓名：      ”这类空白按原宽度换成患者值，无空白则补在行尾 */
const PATIENT_LABELS: Array<[string, string]> = [
  ['姓名', 'name'],
  ['性别', 'gender'],
  ['年龄', 'age'],
  ['住院号', 'inpatientNo'],
  ['病区', 'ward'],
  ['科室', 'dept'],
  ['科别', 'dept'],
  ['床号', 'bedNo'],
  /* 病案首页/记录类文书的医师栏：从患者主档的上级/主治/管床医师自动带出 */
  ['科主任', 'superiorDoctor'],
  ['主任（副主任）医师', 'superiorDoctor'],
  ['上级医师', 'superiorDoctor'],
  ['主治医师', 'attendingDoctor'],
  ['管床医师', 'primaryDoctor'],
  ['住院医师', 'primaryDoctor'],
  /* 诊断与住院时间：在院患者页保存后自动带出 */
  ['门诊诊断', 'outpatientDiagnosis'],
  ['入院诊断', 'admissionDiagnosis'],
  ['出院诊断', 'dischargeDiagnosis'],
  ['主要诊断', 'primaryDiagnosis'],
  ['其他诊断', 'otherDiagnoses'],
  ['入院时间', 'admissionDate'],
  ['入院日期', 'admissionDate'],
  ['出院时间', 'dischargeDate'],
  ['出院日期', 'dischargeDate'],
  ['实际住院', 'hospitalDays'],
  /* 人口学与联系人：在院患者页预设后回填首页 */
  ['身份证号', 'idCard'],
  ['出生日期', 'birthDate'],
  ['籍贯', 'nativePlace'],
  ['民族', 'nationality'],
  ['婚姻', 'maritalStatus'],
  ['职业', 'occupation'],
  ['工作单位及地址', 'workUnit'],
  ['现住址', 'address'],
  ['联系人姓名', 'contactName'],
  ['联系人电话', 'contactPhone'],
  ['联系人关系', 'contactRelation'],
];

function textUnits(s: string): number {
  let n = 0;
  for (const ch of s) n += /[\x00-\xff]/.test(ch) ? 1 : 2;
  return n;
}

function padToWidth(val: string, width: number): string {
  let out = val;
  let units = textUnits(val);
  while (units < width) {
    const gap = width - units;
    if (gap >= 2) {
      out += '\u3000';
      units += 2;
    } else {
      out += ' ';
      units += 1;
    }
  }
  return out;
}

function fillPatientLine(text: string, values: Record<string, string>): string {
  /* 联系人姓名单独填，再连同“监护人/委托代理人姓名”一起打掩码，
     否则“姓名”规则会把患者本人姓名填进监护人、联系人栏 */
  const contact = (values.contactName || '').trim();
  let out = text;
  if (contact) {
    out = out.replace(/(联系人姓名\s*[：:])([ \u3000\u00a0]{2,})/, (_m, head: string, blanks: string) => head + padToWidth(contact, textUnits(blanks)));
  }
  const MASK = '\u0001';
  out = out
    .replace(/委托代理人姓名/g, `委托代理人姓${MASK}`)
    .replace(/监护人姓名/g, `监护人姓${MASK}`)
    .replace(/联系人姓名/g, `联系人姓${MASK}`);
  for (const [label, key] of PATIENT_LABELS) {
    const val = (values[key] || '').trim();
    if (!val) continue;
    /* 只处理“标签 + 冒号 + 两个以上空白”的信息栏写法，避免误改正文里的普通叙述 */
    const wide = new RegExp(`(${label}\\s*[：:])([ \\u3000\\u00a0]{2,})`);
    out = out.replace(wide, (_m, head: string, blanks: string) => head + padToWidth(val, textUnits(blanks)));
    /* 标签后没有留白（本行到此结束）时，把值补在行尾 */
    const tail = new RegExp(`(${label}\\s*[：:])(?=\\n|$)`);
    out = out.replace(tail, (_m, head: string) => head + val);
  }
  return out.split(MASK).join('名');
}

/* 固定版式文书（如住院病案首页）没有 canvas-editor 快照，正文是 Word 导出的 HTML：
   标签后跟一段带下划线的 &nbsp; 空白。这里直接把这串空白换成患者/医师姓名，
   剩余宽度用 &nbsp; 补齐，保证原有下划线长度和排版不变。 */
const BARE_PAGE_LABELS: Array<[string, string]> = [
  ['姓名', 'name'],
  ['住院号', 'inpatientNo'],
  ['科主任', 'superiorDoctor'],
  ['主任（副主任）医师', 'superiorDoctor'],
  ['上级医师', 'superiorDoctor'],
  ['主治医师', 'attendingDoctor'],
  ['管床医师', 'primaryDoctor'],
  ['住院医师', 'primaryDoctor'],
  ['门诊诊断', 'outpatientDiagnosis'],
  ['入院诊断', 'admissionDiagnosis'],
  ['出院诊断', 'dischargeDiagnosis'],
  ['主要诊断', 'primaryDiagnosis'],
  ['其他诊断', 'otherDiagnoses'],
  ['入院时间', 'admissionDate'],
  ['入院日期', 'admissionDate'],
  ['出院时间', 'dischargeDate'],
  ['出院日期', 'dischargeDate'],
  ['实际住院', 'hospitalDays'],
  ['身份证号', 'idCard'],
  ['出生日期', 'birthDate'],
  ['籍贯', 'nativePlace'],
  ['民族', 'nationality'],
  ['婚姻', 'maritalStatus'],
  ['职业', 'occupation'],
  ['工作单位及地址', 'workUnit'],
  ['现住址', 'address'],
  ['联系人姓名', 'contactName'],
  ['联系人电话', 'contactPhone'],
  ['联系人关系', 'contactRelation'],
];

function escapeHtmlText(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function fillBarePageHtml(html: string, values: Record<string, string>): string {
  let out = html;
  for (const [label, key] of BARE_PAGE_LABELS) {
    const val = (values[key] || '').trim();
    if (!val) continue;
    let from = 0;
    while (true) {
      const at = out.indexOf(label, from);
      if (at < 0) break;
      const windowEnd = Math.min(out.length, at + label.length + 500);
      const seg = out.slice(at + label.length, windowEnd);
      const m = seg.match(/(?:&nbsp;){2,}/);
      if (!m || m.index === undefined || m[0].indexOf('&nbsp;') < 0) {
        from = at + label.length;
        continue;
      }
      const blanks = m[0];
      const total = blanks.length / 6; // 每个 &nbsp; 占 1 个字符宽
      const used = textUnits(val);
      const keep = Math.max(0, total - used);
      const replacement = escapeHtmlText(val) + '&nbsp;'.repeat(keep);
      const start = at + label.length + m.index;
      out = out.slice(0, start) + replacement + out.slice(start + blanks.length);
      from = start + replacement.length;
    }
  }
  return out;
}

export function fillPatientInSnapshot(html: string, values: Record<string, string>): string {
  const data = readCdeJson(html);
  if (!data) return fillBarePageHtml(html, values);
  let touched = false;
  const walk = (els: unknown[]) => {
    for (const el of els) {
      if (!el || typeof el !== 'object') continue;
      const node = el as any;
      if (typeof node.value === 'string') {
        const filled = fillPatientLine(node.value, values);
        if (filled !== node.value) {
          node.value = filled;
          touched = true;
        }
      } else if (Array.isArray(node.value)) {
        walk(node.value);
      }
    }
  };
  walk(data.main as unknown[]);
  if (!touched) return html;
  const stamp = stampCdeJson(data as { main?: unknown[] });
  if (!stamp) return html;
  return html.replace(CDE_JSON_RE, stamp);
}

export function readIndentMarker(html: string): Record<string, number | { p: number; t: string }> | null {
  const m = String(html || '').match(/<!--CDEIND:([^>]*?)-->/);
  if (!m) return null;
  try {
    const v = JSON.parse(m[1]);
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
}

/* 同意书正文里被误输入的两句：只在渲染/打开时清掉，不改动其它任何文字 */
const cleanAccidentalText = (input: string): string => String(input || '')
  .replace(/经慎重考虑，\s*我不同意/g, '经慎重考虑，')
  .replace(/人体废弃物\s*由医院处置/g, '人体废弃物');

/** 递归清理内核原生数据里的误输入文字 */
function cleanAccidentalElements(list: any[]): boolean {
  let changed = false;
  for (const el of list || []) {
    if (!el) continue;
    if (Array.isArray(el.trList)) {
      for (const tr of el.trList) {
        for (const td of tr.tdList || []) {
          if (Array.isArray(td.value) && cleanAccidentalElements(td.value)) changed = true;
          if (Array.isArray(td.valueList) && cleanAccidentalElements(td.valueList)) changed = true;
        }
      }
      continue;
    }
    if (Array.isArray(el.valueList) && cleanAccidentalElements(el.valueList)) changed = true;
    if (typeof el.value === 'string' && el.value) {
      const next = cleanAccidentalText(el.value);
      if (next !== el.value) { el.value = next; changed = true; }
    }
  }
  return changed;
}

export function applyIndentMarker(cmd: any, html: string): void {
  const map = readIndentMarker(html);
  if (!map || !cmd) return;
  try {
    const data: any[] = cmd.getValue?.()?.data?.main || [];
    if (!data.length) return;
    /* 内核导入 HTML 时会把连着好几段并进同一个元素（中间用 \n 分隔），也会把换行放在元素开头
       （"\n住院申请书"）。缩进只作用于元素开头那一行，所以先把元素切成“一段一个”：开头连续的
       换行各自独立，其余按行尾换行切开，段号才能对得上 */
    const flat: any[] = [];
    for (const el of data) {
      const chars = String((el as any)?.value ?? '');
      const visible = chars.replace(/[\n\u200b]/g, '');
      if ((el as any)?.type || !chars.includes('\n') || !visible) {
        flat.push(el);
        continue;
      }
      let rest = chars;
      while (rest.startsWith('\n')) {
        flat.push({ ...(el as any), value: '\n' });
        rest = rest.slice(1);
      }
      while (rest.length > 0) {
        const idx = rest.indexOf('\n');
        if (idx < 0) {
          flat.push({ ...(el as any), value: rest });
          rest = '';
        } else {
          flat.push({ ...(el as any), value: rest.slice(0, idx + 1) });
          rest = rest.slice(idx + 1);
        }
      }
    }
    /* 先列出“每一段的第一个可见元素”，记段号与开头文字 */
    let p = 0;
    let started = false;
    const starts: Array<{ p: number; el: any; text: string }> = [];
    for (const el of flat) {
      const chars = String((el as any)?.value ?? '');
      const nl = (chars.match(/\n/g) || []).length;
      const visible = !!chars.replace(/[\n\u200b]/g, '');
      if (visible && !started) {
        starts.push({ p, el, text: chars.replace(/[\n\u200b]/g, '').slice(0, 12) });
        started = true;
      }
      p += nl;
      if (nl) started = false;
    }
    /* 优先按“开头文字”对号入座：HTML 折行变了、段号串了也照样认对段落 */
    const entries = Object.values(map);
    const used = new Set<number>();
    let changed = false;
    for (const raw of entries) {
      const item = typeof raw === 'number' ? { p: raw, t: '' } : raw;
      if (!item) continue;
      const want = Number(item.p || 0);
      if (want <= 0) continue;
      let target: any = null;
      if (item.t) {
        const hit = starts.find((s) => !used.has(s.p) && s.text.startsWith(item.t));
        if (hit) { target = hit.el; used.add(hit.p); }
      }
      if (!target) {
        const byIndex = starts.find((s) => s.p === Number(item.p));
        if (byIndex) { target = byIndex.el; used.add(byIndex.p); }
      }
      if (target && Number(target.indentFirstLine || 0) !== want) {
        target.indentFirstLine = want;
        changed = true;
      }
    }
    const hitAny = starts.some((s) => Number(s.el?.indentFirstLine || 0) > 0);
    if (changed || hitAny) cmd.executeSetValue?.({ main: flat });
  } catch {
    /* 数据形状不认识时保持原样 */
  }
}

/* 模板/记录里可以附一条“按文字锚点记缩进”的注释（CDEINDT），换行改动、改版都不会串行：
   <!--CDEINDT:[{"t":"病人入院后…","p":30}]--> */
export function readAnchorMarker(html: string): Array<{ anchor: string; px: number }> | null {
  const m = String(html || '').match(/<!--CDEINDT:([\s\S]*?)-->/);
  if (!m) return null;
  try {
    const arr = JSON.parse(m[1]);
    if (!Array.isArray(arr)) return null;
    return arr
      .map((it: any) => ({ anchor: String(it?.t ?? ''), px: Number(it?.p ?? 30) }))
      .filter((it) => it.anchor.length >= 2);
  } catch {
    return null;
  }
}

/* 新开模板时按“锚点句”给某一段加默认首行缩进（模板 HTML 里的 text-indent 内核不认，
   只能落到元素属性上）；只在新建文书时调用，已保存记录仍以存盘的 CDEIND 标记为准 */
export function applyAnchorIndents(cmd: any, anchors?: Array<{ anchor: string; px?: number }>): void {
  if (!cmd || !anchors || !anchors.length) return;
  try {
    const data: any[] = cmd.getValue?.()?.data?.main || [];
    if (!data.length) return;
    let changed = false;
    for (const a of anchors) {
      const px = Number(a.px ?? 30);
      for (const el of data) {
        const chars = String((el as any)?.value ?? '');
        if (!chars.includes(a.anchor)) continue;
        if (Number((el as any).indentFirstLine || 0) === px) continue;
        (el as any).indentFirstLine = px;
        changed = true;
      }
    }
    if (!changed) return;
    const res = fixIndentElements(data);
    cmd.executeSetValue?.({ main: res.flat });
  } catch {
    /* 数据形状不认识时保持原样 */
  }
}

type Props = {
  value: string;
  onChange: (html: string) => void;
  docName?: string;
  patientName?: string;
  onClose?: () => void;
  onSave?: () => void;
  onPrint?: () => void;
  savedAt?: string;
  /** 纯图片整册：直接按这些整页图打印/预览，绕开画布取图（保证与扫描件逐页一致） */
  printImagePages?: string[];
  /** 新开模板时的默认首行缩进：按句中锚点找到那一段再设缩进（已保存的记录不传，尊重用户取消） */
  defaultIndents?: Array<{ anchor: string; px?: number }>;
};

const FONT_FAMILIES = [
  ['SimSun', '宋体'],
  ['SimHei', '黑体'],
  ['KaiTi', '楷体'],
  ['FangSong', '仿宋'],
  ['Microsoft YaHei', '微软雅黑'],
  ['STSong', '华文宋体'],
  ['STKaiti', '华文楷体'],
  ['Arial', 'Arial'],
];

const FONT_SIZES = [
  [56, '初号'],
  [48, '小初'],
  [34, '一号'],
  [32, '小一'],
  [29, '二号'],
  [24, '小二'],
  [21, '三号'],
  [20, '小三'],
  [18, '四号'],
  [16, '小四'],
  [15, '15'],
  [14, '五号'],
  [12, '小五'],
  [10, '六号'],
];

/** 编辑器内的医师/科室/诊断候选全部来自医院后端，数据只加载一次 */
const hospitalControlCache: {
  doctors: Array<{ name: string; title: string; empNo: string }>;
  departments: string[];
  diagnoses: string[];
} = { doctors: [], departments: [], diagnoses: [] };
let hospitalControlPromise: Promise<void> | null = null;

function ensureHospitalControlData(): Promise<void> {
  if (hospitalControlPromise) return hospitalControlPromise;
  hospitalControlPromise = (async () => {
    const [usersRes, depsRes, dxRes] = await Promise.allSettled([
      listUsers(),
      listDepartments(),
      loadDiagnosisData(),
    ]);
    if (usersRes.status === 'fulfilled') {
      hospitalControlCache.doctors = (usersRes.value.items || [])
        .filter((u) => u.isActive !== false)
        .filter((u) => {
          const roles = Array.isArray(u.roles) ? u.roles : [];
          return roles.includes('doctor') || /医师/.test(String(u.title || ''));
        })
        .map((u) => ({
          name: String(u.realName || u.username || '').trim(),
          title: String(u.title || '').trim(),
          empNo: formatEmpNo(String(u.realName || u.username || '').trim(), String(u.employeeNo || '').trim(), 'doctor'),
        }))
        .filter((u) => u.name);
    }
    if (depsRes.status === 'fulfilled') {
      hospitalControlCache.departments = (depsRes.value || [])
        .map((d: any) => String(d.name || d.deptName || d.departmentName || '').trim())
        .filter(Boolean);
    }
    if (dxRes.status === 'fulfilled') {
      hospitalControlCache.diagnoses = (dxRes.value || [])
        .filter((d) => d.chapter?.startsWith('F') || d.chapter === '医院自建诊断' || /精神|心理|情感|焦虑|抑郁|睡眠|妄想|强迫|成瘾|应激|人格/.test(d.name))
        .map((d) => d.name)
        .filter(Boolean);
    }
  })().catch(() => undefined);
  return hospitalControlPromise;
}

const MEDICAL_FORMULAS: Array<{ name: string; formula: string; note: string }> = [
  { name: '体质指数 BMI', formula: 'BMI=体重(kg)/身高(m)²', note: '成人营养与肥胖评估' },
  { name: '体表面积 BSA（Mosteller）', formula: 'BSA(m²)=√[身高(cm)×体重(kg)/3600]', note: '化疗给药、心指数计算' },
  { name: '理想体重 IBW', formula: 'IBW(kg)=身高(cm)-105', note: '成人标准体重粗算' },
  { name: '平均动脉压 MAP', formula: 'MAP(mmHg)=(收缩压+2×舒张压)/3', note: '循环灌注评估' },
  { name: '休克指数', formula: '休克指数=心率/收缩压', note: '>1.0 提示休克风险' },
  { name: '肌酐清除率（Cockcroft-Gault）', formula: 'Ccr(ml/min)=(140-年龄)×体重(kg)/(72×血肌酐mg/dl)，女性×0.85', note: '肾功能与药物剂量调整' },
  { name: '估算肾小球滤过率 eGFR（CKD-EPI 2009）', formula: 'eGFR=141×min(Scr/κ,1)^α×max(Scr/κ,1)^-1.209×0.993^年龄×1.018(女性)', note: 'κ：女0.7、男0.9；α：女-0.329、男-0.411' },
  { name: '校正 QT 间期 QTc（Bazett）', formula: 'QTc(ms)=QT(ms)/√RR(s)', note: '心电图 QT 间期校正' },
  { name: '血浆渗透压', formula: '渗透压(mOsm/kg)=2×血钠+血糖(mg/dl)/18+尿素氮(mg/dl)/2.8', note: '水电解质紊乱评估' },
  { name: '阴离子间隙 AG', formula: 'AG=血钠-(血氯+碳酸氢根)', note: '代谢性酸中毒分型' },
  { name: '校正钙', formula: '校正钙(mg/dl)=实测钙+0.8×(4.0-白蛋白g/dl)', note: '低白蛋白血症时校正' },
  { name: '儿童剂量（按体重）', formula: '儿童剂量=成人剂量×儿童体重(kg)/60', note: '仅作初算，须按说明书核对' },
  { name: '输液滴速', formula: '滴速(滴/分)=输液总量(ml)×滴系数/(输液时间h×60)', note: '常用滴系数 15/20 滴/ml' },
  { name: '酒精摄入量', formula: '乙醇(g)=饮酒量(ml)×酒精度(%)×0.8', note: '饮酒史量化' },
];

/** canvas-editor 原生控件：把 @@HEIGHT@@ 等占位符换成可填写控件，BMI 自动计算、超标显示干预建议
 *  按官方 demo 的写法：不传 border（默认无框），只保留 prefix/postfix 花括号；占位符带宽高单位 */
function replaceControlTokens(instance: Editor) {
  const controlMap: Record<string, any> = {
    '@@HEIGHT@@': {
      controlId: 'c_height',
      control: { conceptId: 'height', type: 'number', value: null, placeholder: '请输入', size: 15, underline: false, postText: 'cm', prefix: '', postfix: '' },
    },
    '@@WEIGHT@@': {
      controlId: 'c_weight',
      control: { conceptId: 'weight', type: 'number', value: null, placeholder: '请输入', size: 15, underline: false, postText: 'kg', prefix: '', postfix: '' },
    },
    '@@BMI@@': {
      controlId: 'c_bmi',
      control: {
        conceptId: 'bmi', type: 'number', value: null, placeholder: '自动计算',
        size: 15, disabled: true, underline: false, prefix: '', postfix: '',
        compute: "round(getValue('weight') / ((getValue('height') / 100) * (getValue('height') / 100)), 1)",
        cascade: [{ expression: "getValue(@self) > 28", actions: [{ conceptId: 'obesityAdvice', targetType: 'control', effects: { hide: false } }], elseEffects: { hide: true } }],
      },
    },
    '@@ADVICE@@': {
      controlId: 'c_advice',
      control: { conceptId: 'obesityAdvice', type: 'text', value: null, placeholder: '肥胖干预建议：请输入', size: 15, hide: true, underline: false },
    },
    /* 证明书落款：医师信息一个下拉，选中即把「姓名 职称 工号」整段替换；日期一个日期框 */
    '†': {
      controlId: 'c_docsig',
      control: {
        conceptId: 'docSignature', type: 'select', value: null, code: null, placeholder: '选择医师', size: 15,
        valueSets: hospitalControlCache.doctors.map((d, i) => ({
          code: `doc_${i + 1}`,
          value: `${d.name}　${d.title || ''}　工号：${d.empNo || ''}`.replace('　工号：', d.empNo ? '　工号：' : ''),
        })),
      },
    },
    '‡': {
      controlId: 'c_docdate',
      control: {
        conceptId: 'docSignDate', type: 'date', value: new Date().toISOString().slice(0, 10), size: 15,
        placeholder: '选择日期',
      },
    },
    '§': {
      controlId: 'c_dept',
      control: {
        conceptId: 'department', type: 'select', value: '\u200B', code: null, placeholder: '科室',
        valueSets: hospitalControlCache.departments
          .slice(0, 200)
          .map((name, i) => ({ code: `dept_${i + 1}`, value: String(name) })),
      },
    },
    '¤': {
      controlId: 'c_dx',
      control: {
        conceptId: 'diagnosis', type: 'select', value: '\u200B', code: null, placeholder: '诊断',
        /* 医院诊断库（ICD-10 + 院内自建），筛出精神心理相关条目 */
        valueSets: hospitalControlCache.diagnoses
          .slice(0, 300)
          .map((name, i) => ({ code: `dx_${i + 1}`, value: String(name) })),
      },
    },
  };

  /* 309 份文书的通用字段：按注册表把私用区单字符还原成原生元素框 */
  CANVAS_FIELD_FIELDS.forEach((meta, idx) => {
    const token = String.fromCharCode(CANVAS_FIELD_BASE + idx);
    const base = (meta.type || 'text').toLowerCase();
    const controlType = base === 'select' ? 'select'
      : base === 'date' ? 'date'
        : base === 'number' ? 'number'
          : 'text';
    const control: any = {
      conceptId: `f_${idx}`,
      type: controlType,
      /* 空值用零宽字符占位：canvas-editor 只在 value 为空时画 {占位符}，
         打印会把花括号一起印出来；给个不可见字符即不画括号、打印干净。 */
      value: meta.value || '\u200B',
      placeholder: meta.label,
      size: 15,
      underline: false,
    };
    if (controlType === 'select') {
      control.code = null;
      control.valueSets = (meta.options || []).map((name, i) => ({ code: `o${i + 1}`, value: name }));
    }
    controlMap[token] = { controlId: `c_field_${idx}`, control };
  });

  /* 文书里的 □无　□偶尔　□经常 这类纸质勾选框，统一换成编辑器原生复选框控件：
     控件按 valueSets 画出可点击的方框，点一下出现勾号，打印也带勾。 */
  let checkboxSeq = 0;
  const CHECKBOX_RUN = /□[^□\s；;，、：:]{1,8}(?:[\s\u3000]*[；;、]?[\s\u3000]*□[^□\s；;，、：:]{1,8})+/;

  const processArray = (list: any[]): boolean => {
    let changed = false;
    for (let i = 0; i < list.length; i += 1) {
      const el: any = list[i];
      if (!el) continue;
      /* 可编辑整册的分页标记：文字里夹着 PBMARKX，一律拆成分页符，前后文字各自成段 */
      if (el.type !== ElementType.IMAGE && el.type !== ElementType.TABLE && String(el.value || '').includes('PBMARKX')) {
        const parts = String(el.value).split('PBMARKX');
        const repl: any[] = [];
        parts.forEach((part, idx) => {
          if (idx > 0) repl.push({ type: ElementType.PAGE_BREAK, value: '' });
          if (part) repl.push({ ...el, value: part });
        });
        list.splice(i, 1, ...repl);
        changed = true;
        i -= 1;
        continue;
      }
      /* 表格单元格 / 标题 / 列表的正文在 valueList 里，必须递归 */
      if (Array.isArray(el.trList)) {
        for (const tr of el.trList) {
          for (const td of tr.tdList || []) {
            if (Array.isArray(td.valueList) && processArray(td.valueList)) changed = true;
          }
        }
        continue;
      }
      if (Array.isArray(el.valueList) && processArray(el.valueList)) changed = true;
      /* 整册同意书页面图：HTML 导入按原图 1364×1928 取宽，会超出 A4 版心。
         统一压到版心 682×964（A4 比例），一页一张图，靠自然分页换页。 */
      if (el.type === ElementType.IMAGE && String(el.src || '').includes('/consent/')) {
        el.width = 682;
        el.height = 964;
        changed = true;
        continue;
      }
      if (el.type === ElementType.CONTROL) {
        /* 老文书里的单位类控件 value 为空时，内核会把它渲染成 {undefinedcm}；
           统一补零宽字符，回到“空白元素框 + 单位”的初始状态 */
        if (el.control) {
          const raw = el.control.value;
          const empty = raw === null || raw === undefined || raw === ''
            || (Array.isArray(raw) && raw.length === 0);
          if (empty) {
            el.control.value = '\u200B';
            changed = true;
          }
        }
        continue;
      }
      /* 行宽不足时 canvas 会把一段文字在换行处拆成两个元素，占位符可能被拦腰截断
         （例如一行结尾只剩 "@@DEPT@"，下一行开头是 "@"）。先把被拆开的相邻文本合并再匹配。 */
      let text = String(el.value || '');
      const tailLooksCut = (t: string) =>
        Object.keys(controlMap).some((tk) => {
          for (let k = tk.length - 1; k >= 1; k -= 1) {
            if (t.endsWith(tk.slice(0, k)) && !t.includes(tk)) return true;
          }
          return false;
        });
      let guard = 0;
      while (tailLooksCut(text) && guard < 6) {
        const next: any = list[i + 1];
        if (!next || next.type === ElementType.CONTROL || Array.isArray(next.trList)) break;
        text += String(next.value || '');
        list.splice(i + 1, 1);
        guard += 1;
      }
      el.value = text;
      /* 先处理 □ 勾选框组合：一组（至少两个）合并成一个原生复选框控件 */
      const cbMatch = CHECKBOX_RUN.exec(text);
      if (cbMatch && cbMatch.index >= 0) {
        const run = cbMatch[0];
        const labels = Array.from(run.matchAll(/□([^□\s；;，、：:]{1,8})/g))
          .map((m) => m[1].trim())
          .filter(Boolean);
        if (labels.length >= 2) {
          const before = text.slice(0, cbMatch.index);
          const after = text.slice(cbMatch.index + run.length);
          const replacement: any[] = [];
          if (before) replacement.push({ ...el, value: before });
          const cid = `c_cb_${checkboxSeq}`;
          checkboxSeq += 1;
          replacement.push({
            value: '',
            type: ElementType.CONTROL,
            controlId: cid,
            control: {
              conceptId: `cb_${cid}`,
              type: 'checkbox',
              value: null,
              size: 15,
              checkbox: {
                code: null,
                flexDirection: 'row',
                valueSets: labels.map((name, i) => ({ code: `cb${i + 1}`, value: name })),
              },
            },
          });
          if (after) replacement.push({ ...el, value: after });
          list.splice(i, 1, ...replacement);
          changed = true;
          continue;
        }
      }
      const token = Object.keys(controlMap).find((t) => text.includes(t));
      if (token) {
        const at = text.indexOf(token);
        const before = text.slice(0, at);
        const after = text.slice(at + token.length);
        const replacement: any[] = [];
        if (before) replacement.push({ ...el, value: before });
        const conf: any = controlMap[token];
        /* 空控件补零宽字符，避免打印时带出 {占位符} 花括号 */
        if (conf.control && !conf.control.value) conf.control = { ...conf.control, value: '\u200B' };
        /* 只插入控件本体：编辑器会按 control.placeholder / 默认前缀自动补 { } 与灰色占位，
           自己再塞前缀/占位元素会重复渲染成 {{选择科室}选择科室}。 */
        replacement.push({ value: '', type: ElementType.CONTROL, ...conf });
        if (after) replacement.push({ ...el, value: after });
        list.splice(i, 1, ...replacement);
        changed = true;
        /* 不调整 i：continue 后 i++ 会落到控件本身（跳过），再下一轮处理剩余文本，
           这样一行里的身高/体重/BMI 三个占位符都能被替换。 */
      }
    }
    return changed;
  };

  const data = instance.command.getValue().data;
  const changed = processArray(data.main || []);
  if (changed) instance.command.executeSetValue({ main: data.main });
  return changed;
}

/** 文书里剩下的单个空心方框（□ / ☐ / ▢）统一换成编辑器原生复选框：
    点击即打勾、再点取消，打印和导出图片都带勾，与工具栏「插入复选框」完全同一种元素。 */
function convertSquaresToCheckbox(instance: Editor): boolean {
  let changed = false;
  const data = instance.command.getValue().data;
  const walk = (list: any[]) => {
    for (let i = 0; i < list.length; i += 1) {
      const el: any = list[i];
      if (!el) continue;
      if (Array.isArray(el.trList)) {
        for (const tr of el.trList) {
          for (const td of tr.tdList || []) {
            if (Array.isArray(td.valueList)) walk(td.valueList);
          }
        }
        continue;
      }
      if (Array.isArray(el.valueList)) {
        walk(el.valueList);
        continue;
      }
      /* 只处理纯文本元素，控件/图片/表格/已有复选框一律跳过 */
      if (el.type && el.type !== ElementType.TEXT) continue;
      const text = String(el.value || '');
      if (!/[□☐▢]/.test(text)) continue;
      const parts = text.split(/([□☐▢])/);
      const repl: any[] = [];
      for (const part of parts) {
        if (!part) continue;
        if (/^[□☐▢]$/.test(part)) {
          repl.push({ value: '', type: ElementType.CHECKBOX, checkbox: { value: false } });
        } else {
          repl.push({ ...el, value: part });
        }
      }
      if (!repl.length) continue;
      list.splice(i, 1, ...repl);
      i += repl.length - 1;
      changed = true;
    }
  };
  walk(data.main || []);
  if (changed) instance.command.executeSetValue({ main: data.main });
  return changed;
}

/** 诊断证明公章：canvas-editor 不支持 HTML 绝对定位，改用图片浮动到日期文字中心。 */
function floatHospitalStamp(instance: Editor) {
  let tries = 0;
  const run = () => {
    tries += 1;
    try {
      let changed = false;
      const data = instance.command.getValue().data;
      const walk = (list: any[]) => {
        for (const el of list) {
          if (!el) continue;
          if (el.type === ElementType.IMAGE && String(el.value || '').includes('hospital-stamp')) {
            if (el.imgDisplay !== ImageDisplay.FLOAT_TOP) {
              el.imgDisplay = ImageDisplay.FLOAT_TOP;
              el.imgFloatPosition = { x: 520, y: 430, pageNo: 1 };
              changed = true;
            }
          }
          if (Array.isArray(el.valueList)) walk(el.valueList);
        }
      };
      walk(data.main || []);
      if (changed) instance.command.executeSetValue({ main: data.main });
      if (!changed && tries < 12) window.setTimeout(run, 120);
    } catch (err) {
      if (tries < 12) window.setTimeout(run, 150);
    }
  };
  window.setTimeout(run, 80);
}

function injectMeasureControls(instance: Editor) {
  /* HTML 导入/分页渲染是异步的，导入后立即取 main 可能还是空数组；
     这里做短轮询，只有真正替换到占位符才停止，避免页面残留 @@HEIGHT@@。 */
  let tries = 0;
  const run = () => {
    tries += 1;
    try {
      const changed = replaceControlTokens(instance);
      /* 单个 □ / ☐ 小方框同样换成原生可勾选复选框（点一下打勾，再点取消） */
      convertSquaresToCheckbox(instance);
      if (!changed && tries < 12) window.setTimeout(run, 120);
    } catch (err) {
      if (tries < 12) window.setTimeout(run, 150);
    }
  };
  window.setTimeout(run, 60);
}

/** 把 canvas-editor 输出的正文包回统一文书外壳，保存/预览仍按 A4 文书渲染 */
function buildSavableHtml(main: string, docName?: string) {
  const title = docName || '医疗文书';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{box-sizing:border-box}
    html,body{margin:0;padding:0;background:#fff}
    body{font-family:"SimSun","宋体",serif;font-size:15px;line-height:1.9;color:#000}
    .doc-full-document{width:794px;min-height:1123px;padding:42px 48px;margin:0 auto;background:#fff}
    .doc-header{text-align:center;margin-bottom:10px}
    .doc-hospital-name{font-size:22pt;letter-spacing:2px;font-weight:700}
    .doc-title{font-size:18pt;letter-spacing:1px;font-weight:700;margin:4px 0 6px}
    .doc-subtitle{font-size:10pt;color:#000}
    .doc-section-title{font-size:15px;font-weight:700;margin:12px 0 4px;text-align:left}
    .doc-field-label{font-weight:700}
    table{border-collapse:collapse;width:100%;table-layout:fixed}
    th,td{border:1px solid #000;padding:4px 6px;font-size:14px;vertical-align:middle;word-break:break-word}
    th{text-align:center;font-weight:700}
    p{margin:0 0 6px;text-indent:2em}
    img{max-width:100%}
  </style></head><body><div class="doc-full-document" data-doc-name="${title.replace(/"/g, '&quot;')}">${main}</div></body></html>`;
}

/** 把当前画布逐页导出成图片，常驻一份 #cde-print-pages。
    浏览器自带打印（右键→打印、Ctrl+P）不走我们的按钮逻辑，只在 @media print 里
    按这条规则排版，所以必须常备，否则自带打印永远是空白页。 */
function syncPrintPages(host: HTMLElement | null) {
  if (!host) return;
  const canvases = (Array.from(host.querySelectorAll('canvas')) as HTMLCanvasElement[]).filter(
    (c) => c.width >= 300 && c.height >= 300,
  );
  if (!canvases.length) return;
  let box = document.getElementById('cde-print-pages');
  if (!box) {
    box = document.createElement('div');
    box.id = 'cde-print-pages';
    document.body.appendChild(box);
  }
  box.innerHTML = '';
  canvases.forEach((c) => {
    const img = document.createElement('img');
    img.src = c.toDataURL('image/jpeg', 0.95);
    box!.appendChild(img);
  });
}

function ensurePrintStyle() {
  if (document.getElementById('cde-print-style-global')) return;
  const style = document.createElement('style');
  style.id = 'cde-print-style-global';
  style.textContent =
    /* 屏幕上一律隐藏打印图：这份图只给浏览器自带打印用，常驻在 body 尾部，
       若不隐藏会以“同一页又出现一遍”的形式堆在编辑器下方 */
    '#cde-print-pages{display:none!important}' +
    '@media print{body>*{display:none!important}' +
    '#cde-print-pages{display:block!important;visibility:visible!important}' +
    '#cde-print-pages img{display:block!important;visibility:visible!important;width:100%;height:auto;margin:0;page-break-after:always}' +
    '#cde-print-pages img:last-child{page-break-after:auto}' +
    '@page{size:A4 portrait;margin:0}}';
  document.head.appendChild(style);
}

const CanvasDocEditor: React.FC<Props> = ({ value, onChange, docName, patientName, onClose, onSave, onPrint, savedAt, printImagePages, defaultIndents }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  /* 内核用 options.scrollContainerSelector 找滚动容器来算“哪几页可见、要不要重绘”，
     默认是 document；本编辑器把滚动放在 .cde-canvas-scroll 里，滚动事件不冒泡到 document，
     内核就永远认为只有第 1 页可见——于是第 2 页以后既不重绘（打印出来是空白/黑页），
     页码也不跟着变。这里给外层容器一个唯一 id 并交给内核当滚动容器 */
  const scrollIdRef = useRef(`cde-scroll-${Math.random().toString(36).slice(2, 9)}`);
  const containerRef = scrollRef as React.MutableRefObject<HTMLDivElement | null>;
  const editorRef = useRef<Editor | null>(null);
  const lastHtmlRef = useRef('');
  const changeTimerRef = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);
  const docNameRef = useRef(docName);
  onChangeRef.current = onChange;
  docNameRef.current = docName;
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(100);
  const zoomRef = useRef(100);
  const [wordCount, setWordCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageTotal, setPageTotal] = useState(1);
  const pageTotalRef = useRef(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [active, setActive] = useState({ bold: false, italic: false, underline: false, strikeout: false });

  useEffect(() => {
    if (!wrapRef.current || editorRef.current) return;
    const container = wrapRef.current;

    const instance = new Editor(container, { main: [] }, {
      mode: EditorMode.EDIT,
      pageMode: PageMode.PAGING,
      pageLayout: PageLayout.SINGLE,
      paperDirection: PaperDirection.VERTICAL,
      width: 794,
      height: 1123,
      margins: [64, 56, 56, 56],
      defaultFont: 'SimSun',
      defaultSize: 15,
      defaultColor: '#000000',
      pageGap: 18,
      pageNumber: { disabled: true },
      scrollContainerSelector: `#${scrollIdRef.current}`,
      /* 页面四个角的浅灰 “⌐” 是内核的“页边距角标”（frame/Margin.ts，仅编辑态绘制、打印态不画），
         把它设为透明，编辑区与打印稿完全一致，不再出现四角裁切线 */
      marginIndicatorColor: 'transparent',
      marginIndicatorSize: 0,
      watermark: { data: '', opacity: 0 },
      table: { defaultBorderColor: '#000000' },
      header: { disabled: true },
      footer: { disabled: true },
      pageBreak: { disabled: false },
      historyMaxRecordCount: 100,
      /* 打印时保留元素框及其花括号：默认 PRINT 模式会把空控件整体过滤掉，
         于是打印稿里 {  } 消失。这里关闭空控件过滤，未填值的框也照样打印。 */
      modeRule: {
        /* 打印稿不要元素框的括号和灰色占位字：空控件在 PRINT 模式下直接过滤掉 */
        [EditorMode.PRINT]: {
          filterEmptyControl: true,
        },
      },
    });
    editorRef.current = instance;
    (document.body as any).__cde = instance;
    (window as any).__emrCde = instance;
    /* 编辑器内核自带的 executePrint 会另起一份 PRINT 排版数据（重复页码/多页/空白），
       任何内置入口（工具栏图标、快捷键、右键菜单）都改走本组件的逐页取图打印 */
    (instance.command as any).executePrint = () => {
      window.dispatchEvent(new CustomEvent('emr:canvas-print'));
    };
    /* 内核 HTML 导出不含首行缩进。这里包一层：导出时把“第几段缩进多少”写成注释随正文存盘，
       打印/导出看到的仍是正常 HTML（注释不显示），重新打开由 applyIndentMarker 写回内核 */
    const rawGetHTML = instance.command.getHTML.bind(instance.command);
    (instance.command as any).getHTML = () => {
      const out = rawGetHTML();
      try {
        const mainData = instance.command.getValue?.()?.data || { main: [] };
        /* 先挂内核原生数据快照（CDEJSON）：重开时按它逐元素还原，保存什么样打开就什么样。
           缩进、空行、字号、控件都不再依赖 HTML 折行的近似还原 */
        const snapshot = stampCdeJson(mainData);
        const main = stampIndentMarker(
          String(out?.main || ''),
          (mainData?.main || []) as any[],
        );
        return { ...out, main: `${snapshot}${main}` };
      } catch {
        return out;
      }
    };

    instance.listener.contentChange = () => {
      if (changeTimerRef.current) window.clearTimeout(changeTimerRef.current);
      changeTimerRef.current = window.setTimeout(() => {
        const main = instance.command.getHTML().main || '';
        if (!main) return;
        lastHtmlRef.current = main;
        onChangeRef.current(main);
        syncPrintPages(containerRef.current);
        void instance.command.getWordCount().then(setWordCount).catch(() => undefined);
      }, 260);
    };
    instance.listener.rangeStyleChange = payload => {
      /* 内核回调直接传 IRangeStyle（部分版本包在 rangeStyle 里），两种都兼容 */
      const s: any = (payload as any)?.rangeStyle ?? payload ?? {};
      setActive({
        bold: !!s.bold,
        italic: !!s.italic,
        underline: !!s.underline,
        strikeout: !!s.strikeout,
      });
      /* 光标/选区变化时回显当前文字的字体与字号，避免工具栏永远停在 15；
         刚用 +/- 手动改过字号时跳过，防止旧值把新值顶回去 */
      if (Date.now() - lastSizeSetRef.current > 800) {
        const size = Number(s.size);
        if (Number.isFinite(size) && size > 0) setSizeValue(String(Math.round(size * 10) / 10));
      }
      const font = String(s.font || '');
      if (font) setFontValue(font);
      /* 首行缩进状态跟着内核回显，不再只读本地点击状态（否则移到未缩进行仍亮着） */
      if (s.indentFirstLine !== undefined) setIndentOn(Number(s.indentFirstLine) > 0);
    };
    instance.listener.visiblePageNoListChange = payload => {
      const list = payload?.visiblePageNoList || [];
      if (list.length) setPageNo(Math.min(...list) + 1);
    };
    instance.listener.pageSizeChange = payload => {
      const total = typeof payload === 'number' ? payload : (payload as { pageSize?: number })?.pageSize || 1;
      setPageTotal(Math.max(1, total));
    };

    /* 页码跟随滚动：内核只监听它自己的滚动容器，外层滚动不会派发 visiblePageNoListChange，
       所以这里按画布实际位置算出“当前看到的是第几页”，同时用画布张数校正总页数。
       注意：内核在容器末尾还会挂一个 120x120 的辅助画布（不是页面），必须按纸宽过滤，
       否则总页数会永远多算一页（“实际 3 页却提示 4 页”就是这个原因） */
    let pageRaf = 0;
    const realPageCanvases = () => {
      const wrap = wrapRef.current;
      if (!wrap) return [] as HTMLCanvasElement[];
      return Array.from(wrap.querySelectorAll('canvas')).filter(c => c.width >= 400);
    };
    const syncPageFromScroll = () => {
      const sc = scrollRef.current;
      const wrap = wrapRef.current;
      if (!sc || !wrap) return;
      const pages = realPageCanvases();
      if (!pages.length) return;
      if (pages.length !== pageTotalRef.current) {
        pageTotalRef.current = pages.length;
        setPageTotal(pages.length);
      }
      /* 取“可视区靠上位置”作为探针，落在哪一页就把页码算成哪一页 */
      const box = sc.getBoundingClientRect();
      const probeY = box.top + Math.min(Math.max(box.height * 0.3, 80), 260);
      let idx = 0;
      for (let i = 0; i < pages.length; i += 1) {
        const r = pages[i].getBoundingClientRect();
        if (r.top <= probeY) idx = i;
        else break;
      }
      const next = Math.min(idx + 1, pages.length);
      setPageNo(prev => (prev === next ? prev : next));
    };
    const onAnyScroll = () => {
      if (pageRaf) return;
      pageRaf = window.requestAnimationFrame(() => {
        pageRaf = 0;
        syncPageFromScroll();
      });
    };
    document.addEventListener('scroll', onAnyScroll, true);
    window.addEventListener('wheel', onAnyScroll, { passive: true });
    window.addEventListener('resize', onAnyScroll);
    /* 兜底轮询：即使滚动发生在内核内部的非常规容器、事件没送到这里，页码也不会停在第 1 页 */
    const pageTimer = window.setInterval(syncPageFromScroll, 250);

    /* 光标移动/点选后同步工具栏字号与字体：内核只在部分场景派发 rangeStyleChange，
       这里在画布容器上补一次主动读取，保证点到不同字号的文字时上方数值跟着变 */
    /* 内核在自己处理完 mouseup 后才更新选区，所以延后一拍再读，否则读到的永远是塌陷值 */
    const recordRange = () => {
      window.setTimeout(() => {
        try {
          const r: any = instance.command.getRange?.();
          if (r && r.startIndex > -1 && r.endIndex > -1) {
            caretRef.current = r;
            lastRangeRef.current = r.startIndex !== r.endIndex ? r : null;
          }
        } catch {
          /* ignore */
        }
      }, 0);
    };
    const syncFromCaret = () => {
      recordRange();
      try {
        const st: any = instance.command.getRangeContext?.()?.startElement?.style;
        const r: any = instance.command.getRange?.();
        if (r && r.startIndex > -1 && r.endIndex > -1) {
          caretRef.current = r;
          lastRangeRef.current = r.startIndex !== r.endIndex ? r : null;
        }
        if (!st) return;
        const size = Number(st.size);
        /* 有选区时 startElement 往往是无关元素，字号交给 rangeStyleChange 回显，别用这里的值顶掉 */
        if (size > 0 && Date.now() - lastSizeSetRef.current > 800) {
          const rc: any = instance.command.getRange?.();
          if (!rc || rc.startIndex === rc.endIndex) setSizeValue(String(Math.round(size * 10) / 10));
        }
        if (st.font) setFontValue(String(st.font));
        /* 首行缩进按钮跟随光标所在段落：内核字段为 indentFirstLine */
        const ind = Number((st as any).indentFirstLine ?? (st as any).textIndent ?? (st as any).indent ?? 0);
        setIndentOn(ind > 0);
      } catch {
        /* 内核尚未就绪时忽略 */
      }
    };
    /* 事件挂到 document：画布是 canvas 绘制，点选不一定冒泡到本组件容器 */
    document.addEventListener('mouseup', syncFromCaret);
    document.addEventListener('keyup', syncFromCaret);

    setReady(true);
    ensurePrintStyle();
    return () => {
      if (changeTimerRef.current) window.clearTimeout(changeTimerRef.current);
      if (document) {
        document.removeEventListener('mouseup', syncFromCaret);
        document.removeEventListener('keyup', syncFromCaret);
        document.removeEventListener('scroll', onAnyScroll, true);
      }
      window.removeEventListener('resize', onAnyScroll);
      window.removeEventListener('wheel', onAnyScroll);
      window.clearInterval(pageTimer);
      editorRef.current = null;
    };
  }, []);

  /* 文书切换：用 canvas-editor 原生 HTML 导入，自动按 A4 分页 */
  useEffect(() => {
    const instance = editorRef.current;
    if (!instance || !ready || !value) return;
    if (value === lastHtmlRef.current) return;
    lastHtmlRef.current = value;
    const htmlValue = cleanAccidentalText(value);
    /* 最高优先：存盘时附带的内核原生数据（CDEJSON）。按它还原是逐元素的，缩进、空行、
       字号、控件全部原样，不再经过“HTML 导出→重新折行→按段号补缩进”这一步近似还原。 */
    const snapshot = readCdeJson(htmlValue);
    if (snapshot) {
      let ok = false;
      try {
        const main = snapshot.main as any[];
        darkenInk(main);
        normalizeHeaderImage(main);
        if (cleanAccidentalElements(main)) {
          instance.command.executeSetValue({ main });
        }
        instance.command.executePageMode(PageMode.PAGING);
        if (htmlValue.includes('hospital-stamp')) floatHospitalStamp(instance);
        ok = true;
      } catch (err) {
        console.error('按内核原生数据还原文书失败，退回 HTML 导入', err);
      }
      if (ok) {
        void instance.command.getWordCount().then(setWordCount).catch(() => undefined);
        [300, 900, 1800].forEach((delay) =>
          window.setTimeout(() => syncPrintPages(containerRef.current), delay),
        );
        return;
      }
    }
    try {
      instance.command.executeSetHTML({ main: stripCdeJson(normalizeHospitalAssetUrls(htmlValue)) });
      instance.command.executePageMode(PageMode.PAGING);
      /* 老记录/模板走 HTML 导入时，同样把接近黑的文字压成纯黑，浓度对齐 WPS */
      try {
        const data: any = instance.command.getValue().data;
        const rows: any[] = Array.isArray(data?.main) ? data.main : [];
        const inkChanged = darkenInk(rows);
        const headerChanged = normalizeHeaderImage(rows);
        if (inkChanged || headerChanged) instance.command.executeSetValue({ main: rows });
      } catch {
        /* 改色失败不影响正文 */
      }
      /* 整册分页：导入后强制扫描 PBMARKX 并插入原生分页符，保证每份文书独立一页 */
      if (value.includes('PBMARKX')) {
        const data = instance.command.getValue().data;
        const rows: any[] = data.main || [];
        let touched = false;
        for (let i = 0; i < rows.length; i += 1) {
          const row: any = rows[i];
          const text = String(row?.value || '');
          if (!text.includes('PBMARKX')) continue;
          const parts = text.split('PBMARKX');
          const repl: any[] = [];
          parts.forEach((part, idx) => {
            if (idx > 0) repl.push({ type: ElementType.PAGE_BREAK, value: '' });
            if (part) repl.push({ ...row, value: part });
          });
          rows.splice(i, 1, ...repl);
          i -= 1;
          touched = true;
        }
        if (touched) instance.command.executeSetValue({ main: rows });
      }
      /* 存盘时附带的“首行缩进”注释：导入后按段号写回内核数据，缩进才不会丢 */
      applyIndentMarker(instance.command, htmlValue);
      /* 新开模板的默认首行缩进：模板里的 CDEINDT 锚点优先，其次按文书内置锚点（住院申请书正文段等） */
      applyAnchorIndents(instance.command, [...(readAnchorMarker(htmlValue) || []), ...(defaultIndents || [])]);
      if (value.includes('@@HEIGHT@@') || value.includes('@@BMI@@') || value.includes('§') || value.includes('¤')
        || value.includes('†') || value.includes('‡')
        || /[\ue300-\ue5ff]/.test(value)) {
        void ensureHospitalControlData().then(() => {
          if (editorRef.current === instance) injectMeasureControls(instance);
        });
      }
      if (value.includes('hospital-stamp')) {
        floatHospitalStamp(instance);
      }
      /* 文书里的空心方框（□/☐/▢）一律换成编辑器原生复选框：点一下打勾、再点取消，
         打印和导出图片都带勾。之前只在含身高体重占位符的文书里顺带转换，
         病史提供者、知情同意书这类纯文字模板进编辑器后仍显示打不了勾的字符方框 */
      if (/[□☐▢]/.test(value)) {
        let squareTries = 0;
        const runSquares = () => {
          squareTries += 1;
          try {
            const done = convertSquaresToCheckbox(instance);
            if (!done && squareTries < 12) window.setTimeout(runSquares, 120);
          } catch {
            if (squareTries < 12) window.setTimeout(runSquares, 150);
          }
        };
        window.setTimeout(runSquares, 60);
      }
      /* 正文最后若只剩下空段落/纯换行，内核仍会把它排进新的一页，打印出来就是一整页空白。
         这里把尾部这些空元素剪掉，只剪“纯空白”且不是控件/分页符的元素，不影响正文 */
      try {
        const rows: any[] = instance.command.getValue()?.data?.main || [];
        let cut = 0;
        while (rows.length - cut > 1) {
          const last: any = rows[rows.length - 1 - cut];
          if (last?.type || String(last?.value ?? '').replace(/[\s\u3000\u200b]/g, '') !== '') break;
          cut += 1;
        }
        if (cut > 0) {
          rows.splice(rows.length - cut, cut);
          instance.command.executeSetValue({ main: rows });
        }
      } catch {
        /* 清理失败不影响正文显示 */
      }
      /* 已保存文书里的下拉控件 value 为 null 时，canvas-editor 会画出 {undefined}；
         统一补一个零宽字符，既不留占位花括号也不影响打印。 */
      try {
        const data: any = instance.command.getValue().data;
        const rows: any[] = Array.isArray(data?.main) ? data.main : [];
        let sanitized = false;
        const fillNullControls = (node: any) => {
          if (!node || typeof node !== 'object') return;
          if (Array.isArray(node)) {
            node.forEach(fillNullControls);
            return;
          }
          if (node.conceptId && (node.value === null || node.value === undefined) && node.type) {
            node.value = '\u200B';
            sanitized = true;
          }
          /* 缺 placeholder 的控件，canvas-editor 会画成 {undefined}，补成空串；
             旧文书里 placeholder 被存成字符串 "undefined" 的，同样要清掉 */
          if (node.conceptId && node.type && (node.placeholder === undefined || node.placeholder === null
            || node.placeholder === 'undefined' || node.placeholder === '{undefined}')) {
            node.placeholder = '';
            sanitized = true;
          }
          /* 旧文书里已经存成纯文本的 {undefined} 占位，直接清掉 */
          Object.keys(node).forEach((k) => fillNullControls((node as any)[k]));
        };
        rows.forEach(fillNullControls);
        const clearUndefinedText = (list: any[]) => {
          list.forEach((row: any) => {
            if (!row) return;
            if (typeof row.value === 'string' && row.value.includes('{undefined}')) {
              row.value = row.value.replace(/\{undefined\}/g, '');
              sanitized = true;
            } else if (Array.isArray(row.value)) {
              clearUndefinedText(row.value);
            }
          });
        };
        clearUndefinedText(rows);
        if (sanitized) instance.command.executeSetValue({ main: rows });
      } catch {
        /* 清洗失败不影响正常编辑 */
      }
      void instance.command.getWordCount().then(setWordCount).catch(() => undefined);
      /* 首屏装完也要同步一遍打印层：用户可能直接右键/Ctrl+P，不走我们的按钮，
         没有这份图，浏览器自带打印就是白纸 */
      [300, 900, 1800].forEach((delay) =>
        window.setTimeout(() => syncPrintPages(containerRef.current), delay),
      );
    } catch (err) {
      console.error('canvas-editor 装载文书失败', err);
    }
  }, [value, ready]);

  /* 画布容器较窄时自动缩放到适合宽度，保证整张 A4 可见 */
  useEffect(() => {
    if (!ready) return;
    const fit = () => {
      const inst = editorRef.current;
      const scroll = scrollRef.current;
      if (!inst || !scroll) return;
      /* 双页模式下“适合宽度”要按两页 A4 算，否则一缩放就被 ResizeObserver 拉回单页比例，
         双页并排永远排不出来 */
      const isDouble = (document.body.dataset.cdeLayout || 'single') === 'double';
      const usable = scroll.clientWidth - (isDouble ? 16 : 48);
      if (usable <= 0) return;
      const scale = isDouble
        ? Math.min(100, Math.max(25, Math.floor((usable / (794 * 2)) * 100)))
        : Math.min(100, Math.max(40, Math.round((usable / 794) * 100)));
      inst.command.executePageScale(scale / 100);
      zoomRef.current = scale;
      setZoom(scale);
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (scrollRef.current) ro.observe(scrollRef.current);
    return () => ro.disconnect();
  }, [ready]);

  /* 窗口态（非全屏）画布比 A4 窄时，内核把缩放后的纸面贴在滚动区左侧。
     按“可视宽度 − 纸面实际宽度”动态补左右内边距，让纸张始终落在编辑区正中。 */
  useEffect(() => {
    if (!ready) return;
    const sc = scrollRef.current;
    if (!sc) return;
    const centerPaper = () => {
      const pageWidth = 794 * (zoomRef.current / 100);
      const free = sc.clientWidth - pageWidth - 16;
      const gap = free > 0 ? Math.floor(free / 2) : 0;
      sc.style.paddingLeft = `${gap + 8}px`;
      sc.style.paddingRight = `${gap + 8}px`;
    };
    centerPaper();
    const ro = new ResizeObserver(centerPaper);
    ro.observe(sc);
    return () => ro.disconnect();
  }, [ready, zoom]);

  useEffect(() => {
    if (!ready) return;
    const onPrint = async () => {
      if (printImagePages && printImagePages.length) { printImages(printImagePages); return; }
      const inst = editorRef.current;
      if (!inst) return;
      /* 逐页取画布位图再打印：不依赖 DOM 布局和缩放状态，避免打印空白 */
      const prev = zoomRef.current;
      const host = containerRef.current;
      if (!host) return;
      try {
        if (prev !== 100) {
          inst.command.executePageScaleRecovery();
          zoomRef.current = 100;
          setZoom(100);
          await new Promise((r) => setTimeout(r, 500));
        }
        /* 切到 PRINT 渲染再取图：EDIT 态的元素框、灰占位文字和选中框都会画进位图，
           打印出来就是“框和提示字全在”，PDF/纸上不该出现这些编辑标记 */
        try {
          inst.command.executeMode(EditorMode.PRINT);
          await new Promise((r) => setTimeout(r, 360));
        } catch {
          /* 内核不支持切模式时按编辑态照打 */
        }
        const pick = (minW: number) =>
          Array.from(host.querySelectorAll('canvas')).filter((c) => c.width >= minW && c.height >= minW * 1.2) as HTMLCanvasElement[];
        let pages = pick(600);
        if (!pages.length) pages = pick(300);
        if (!pages.length) pages = Array.from(host.querySelectorAll('canvas')) as HTMLCanvasElement[];
        /* 跳过空白页时必须按原分辨率判色：缩样平均会把文字冲淡成白色，
           误判成空白页并整页丢失（表现为打印全白） */
        const isBlankPage = (c: HTMLCanvasElement) => {
          try {
            const ctx = c.getContext('2d');
            if (!ctx) return false;
            const data = ctx.getImageData(0, 0, c.width, c.height).data;
            const step = 4 * 3;
            for (let i = 0; i < data.length; i += step) {
              /* 全透明像素也算空白：内核画布底色是透明的，未上墨的地方 alpha=0，
                 RGB 也是 0，不排除掉就会被当成“黑字”而永远判不出空白页 */
              if (data[i + 3] === 0) continue;
              if (data[i] < 200 || data[i + 1] < 200 || data[i + 2] < 200) return false;
            }
            return true;
          } catch {
            return false;
          }
        };
        /* 内核画布底色是透明的，直接 toDataURL('image/jpeg') 会把透明区域压成纯黑
           （打印预览里整页黑白块就是这么来的）。先铺一层白底再取图 */
        const toPrintImage = (c: HTMLCanvasElement) => {
          try {
            const cv = document.createElement('canvas');
            cv.width = c.width;
            cv.height = c.height;
            const ctx = cv.getContext('2d');
            if (!ctx) return c.toDataURL('image/jpeg', 0.95);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, cv.width, cv.height);
            ctx.drawImage(c, 0, 0);
            return cv.toDataURL('image/jpeg', 0.95);
          } catch {
            return c.toDataURL('image/jpeg', 0.95);
          }
        };
        /* 内核在 PRINT/EDIT 态都只绘制“视口内”的页，离屏页画布是全透明的，
           直接取图会得到一张纯黑（透明转 JPEG）或空白页——打印预览里整页黑块就是这么来的。
           逐页滚到视口里、等它真正画出来再取图，最后还原滚动位置 */
        const scroll = scrollRef.current;
        const prevScrollTop = scroll ? scroll.scrollTop : 0;
        const images: string[] = [];
        for (const c of pages) {
          if (scroll) {
            const rect = c.getBoundingClientRect();
            const srect = scroll.getBoundingClientRect();
            scroll.scrollTop = Math.max(0, scroll.scrollTop + (rect.top - srect.top) - 8);
            await new Promise((r) => setTimeout(r, 260));
          }
          if (c.width > 0 && c.height > 0 && !isBlankPage(c)) images.push(toPrintImage(c));
        }
        if (scroll) {
          scroll.scrollTop = prevScrollTop;
          await new Promise((r) => setTimeout(r, 140));
        }
        /* 取完图立刻回到编辑态，避免用户继续打字时发现文档变成只读排版 */
        try {
          inst.command.executeMode(EditorMode.EDIT);
        } catch {
          /* ignore */
        }
        if (images.length) {
          /* 在独立 iframe 里排版打印：工作台有多条 @media print 规则（body *{visibility:hidden}、
             .emr-native-canvas 定位等），在主文档里打印会被这些规则剪成空白或错页。
             iframe 的打印只作用于它自己的文档，天然隔离。 */
          const frame = document.createElement('iframe');
          frame.id = 'cde-print-frame';
          frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:210mm;height:297mm;border:0;';
          document.body.appendChild(frame);
          const fd = frame.contentDocument;
          if (fd) {
            fd.open();
            fd.write(
              '<html><head><meta charset="utf-8"><style>' +
                '@page{size:A4 portrait;margin:0}' +
                'html,body{margin:0;padding:0}' +
                'img{display:block;width:100%;height:auto;margin:0;page-break-after:always}' +
                'img.lb{page-break-after:auto}' +
                '</style></head><body>' +
                images
                  .map((src, idx) => `<img src="${src}"${idx === images.length - 1 ? ' class="lb"' : ''}>`)
                  .join('') +
                '</body></html>',
            );
            fd.close();
            await new Promise((r) => setTimeout(r, 400)); /* 等 iframe 内的图片解码完成 */
            /* 打印预览有时比图片解码更早，等到每张图 decode 完成再呼出打印 */
            try {
              await Promise.all(
                Array.from(fd.images || []).map((img) =>
                  img.complete ? Promise.resolve() : new Promise<void>((res) => { img.onload = () => res(); img.onerror = () => res(); }),
                ),
              );
              await new Promise((r) => setTimeout(r, 120));
            } catch {
              /* ignore */
            }
            try {
              frame.contentWindow?.focus();
              frame.contentWindow?.print();
            } catch (e) {
              console.warn('iframe 打印失败，回退主文档打印', e);
              window.print();
            }
            window.setTimeout(() => frame.remove(), 30000);
          } else {
            window.print();
          }
        } else {
          window.print();
        }
      } finally {
        if (prev !== 100) {
          window.setTimeout(() => {
            inst.command.executePageScale(prev / 100);
            setZoom(prev);
            zoomRef.current = prev;
          }, 600);
        }
      }
    };
    /* Ctrl/Cmd+P 也接管：走同一套 100% 取图打印，避免缩放态下打印模糊或空白 */
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'p') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('emr:canvas-print'));
      }
    };
    window.addEventListener('emr:canvas-print', onPrint);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('emr:canvas-print', onPrint);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [ready]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const cmd = () => editorRef.current?.command;

  /* 记住最后一次有效选区：点工具栏会让画布丢选区，改字体/字号前先把它还原。
     只要记着一段非塌陷选区，就无条件重设一次——不依赖内核当前的 getRange 判断，
     否则内核把选区变成光标后 getRange 也返回塌陷值，还原逻辑会被跳过 */
  const lastRangeRef = useRef<any>(null);
  /* 最近一次画布里的光标（含塌陷光标）：点工具栏按钮会让画布失焦、getRange 变 -1，
     所以点击前把光标持续记下来，插签名/插图前再还原 */
  const caretRef = useRef<any>(null);
  /* 点击画布内图片时记住图片 src：图片选区很容易在点工具栏时被清掉，
     用 src 作为兜底定位，比依赖实时 range 稳定 */
  const lastClickedImageRef = useRef<string>('');
  const lastCaretRef = caretRef;
  const restoreSelectionIfLost = () => {
    const c = cmd();
    const saved = lastRangeRef.current;
    if (!saved) return;
    try {
      applyRange(c, saved);
    } catch {
      /* ignore */
    }
  };

  /* 点工具栏后画布失焦、getRange 变 -1/-1，内核里所有“按选区生效”的命令（字号、首行缩进等）
     都会直接 return。这里统一取一个能用的区间：优先拖选区间，其次最后一次光标，最后才问内核 */
  const bestRange = (c: any) => {
    const saved: any = lastRangeRef.current;
    if (saved && Number(saved.startIndex) > -1 && Number(saved.endIndex) > Number(saved.startIndex)) {
      return saved;
    }
    const caret: any = caretRef.current;
    if (caret && Number(caret.startIndex) > -1 && Number(caret.endIndex) > -1) {
      return { ...caret, startIndex: caret.endIndex, endIndex: caret.endIndex };
    }
    return c?.getRange?.();
  };

  /* 应用格式（字体/字号）后把滚动位置还原：大段选区重排会让画布自己滚到最底部 */
  const keepScrollWhile = (fn: () => void) => {
    const sc = scrollRef.current;
    const top = sc ? sc.scrollTop : 0;
    const left = sc ? sc.scrollLeft : 0;
    fn();
    window.setTimeout(() => {
      if (sc) { sc.scrollTop = top; sc.scrollLeft = left; }
    }, 0);
    window.setTimeout(() => {
      if (sc) { sc.scrollTop = top; sc.scrollLeft = left; }
    }, 180);
  };

  /* 选区/光标写回内核后补一次重绘：forceUpdate 会先 clearRange 再渲染，正好把选区打掉，
     所以这里只走内核 draw 按现有排版重绘一帧（draw 拿不到就什么都不做——绝不能退回
     forceUpdate，那会把刚设回的选区清掉，表现就是"只能点一次、选区自动消失"）。
     字号这条链路上 executeSize 内部已经带着选区渲染过一帧，这里拿到 draw 才是额外补帧。 */
  const repaintKeepingRange = (c: any) => {
    try {
      const d = (c as any)?.draw;
      if (d?.render) d.render({ isCompute: false });
    } catch {
      /* draw 不可达：保持现有画面不动，选区仍在内核里，下一次点击照样生效 */
    }
  };

  /* 增大/减小字号：按字号阶梯直接设定并同步回显，避免点了按钮后数值不刷新 */
  const lastSizeSetRef = useRef(0);
  const stepRef = useRef<((dir: 1 | -1) => void) | null>(null);
  const stepFontSize = (dir: 1 | -1) => {
    const ladder = FONT_SIZES.map(([v]) => Number(v)).slice().sort((a, b) => a - b);
    let cur = Number(sizeValue) || 15;
    try {
      const live: any = cmd()?.getRangeContext?.()?.startElement?.style;
      const liveSize = Number(live?.size);
      if (liveSize > 0) cur = dir > 0 ? Math.max(liveSize, cur) : Math.min(liveSize, cur);
    } catch {
      /* 取不到实时字号时退回工具栏当前值 */
    }
    const target = dir > 0
      ? (ladder.find(v => v > cur) ?? ladder[ladder.length - 1])
      : ([...ladder].reverse().find(v => v < cur) ?? ladder[0]);
    lastSizeSetRef.current = Date.now();
    setSizeValue(String(target));
    /* 改字号：把记下的拖选区间按数值签名重新设回内核，再写字号；
       内核 executeSize 内部会重绘一帧，此时选区还在，高亮不会消失；
       之后只重设一次区间，不能再走 forceUpdate（它会先清选区） */
    keepScrollWhile(() => {
      const c = cmd();
      if (!c) return;
      const targetRange = bestRange(c);
      const restored = applyRange(c, targetRange);
      c.executeSize?.(target);
      if (restored) applyRange(c, targetRange);
      repaintKeepingRange(c);
    });
  };

  __cdeStepFn = stepFontSize;

  /* 从自绘字号面板里点具体字号：同样先还原选区再写字号，选区不会被打掉 */
  const applySizeValue = (v: string) => {
    if (!v) return;
    setSizeOpen(false);
    setSizeValue(v);
    lastSizeSetRef.current = Date.now();
    keepScrollWhile(() => {
      const c = cmd();
      if (!c) return;
      const targetRange = bestRange(c);
      const restored = applyRange(c, targetRange);
      c.executeSize?.(Number(v));
      if (restored) applyRange(c, targetRange);
      repaintKeepingRange(c);
    });
  };
  __cdeSizeMenuFn = () => setSizeOpen(o => !o);
  __cdeSizePickFn = applySizeValue;

  /* 打印预览：先按 PRINT 模式取整页位图，让用户看到“纸上到底长什么样”，再决定是否打印 */
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>([]);

  const makePrintImages = async (): Promise<string[]> => {
    const inst = editorRef.current;
    const host = containerRef.current;
    if (!inst || !host) return [];
    const prev = zoomRef.current;
    try {
      if (prev !== 100) {
        inst.command.executePageScaleRecovery();
        zoomRef.current = 100;
        setZoom(100);
        await new Promise((r) => setTimeout(r, 400));
      }
      try {
        inst.command.executeMode(EditorMode.PRINT);
        await new Promise((r) => setTimeout(r, 360));
      } catch { /* ignore */ }
      const pick = (minW: number) =>
        Array.from(host.querySelectorAll('canvas')).filter((c) => c.width >= minW && c.height >= minW * 1.2) as HTMLCanvasElement[];
      let pages = pick(600);
      if (!pages.length) pages = pick(300);
      if (!pages.length) pages = Array.from(host.querySelectorAll('canvas')) as HTMLCanvasElement[];
      const isBlankPage = (c: HTMLCanvasElement) => {
        try {
          const ctx = c.getContext('2d');
          if (!ctx) return false;
          const data = ctx.getImageData(0, 0, c.width, c.height).data;
          for (let i = 0; i < data.length; i += 12) {
            if (data[i + 3] === 0) continue;
            if (data[i] < 200 || data[i + 1] < 200 || data[i + 2] < 200) return false;
          }
          return true;
        } catch {
          return false;
        }
      };
      /* 打印模式下内核只绘制视口内的页，离屏页还停在白底上，
         直接 toDataURL 会把第 2 页及以后导成空白页（正文尾巴丢失）。
         逐页滚动到位、等该页真正画出来再取图，最后还原滚动位置。 */
      const scroll = scrollRef.current;
      const prevScroll = scroll ? scroll.scrollTop : 0;
      const shots: string[] = [];
      for (const c of pages) {
        if (scroll) {
          const rect = c.getBoundingClientRect();
          const srect = scroll.getBoundingClientRect();
          scroll.scrollTop = Math.max(0, scroll.scrollTop + (rect.top - srect.top) - 8);
          await new Promise((r) => setTimeout(r, 240));
        }
        if (c.width > 0 && c.height > 0 && !isBlankPage(c)) {
          /* 画布底色透明，直接转 JPEG 会压成纯黑，先铺白底 */
          const cv = document.createElement('canvas');
          cv.width = c.width;
          cv.height = c.height;
          const ctx2 = cv.getContext('2d');
          if (ctx2) {
            ctx2.fillStyle = '#ffffff';
            ctx2.fillRect(0, 0, cv.width, cv.height);
            ctx2.drawImage(c, 0, 0);
            shots.push(cv.toDataURL('image/jpeg', 0.95));
          } else {
            shots.push(c.toDataURL('image/jpeg', 0.95));
          }
        }
      }
      if (scroll) {
        scroll.scrollTop = prevScroll;
        await new Promise((r) => setTimeout(r, 120));
      }
      return shots;
    } finally {
      try { inst.command.executeMode(EditorMode.EDIT); } catch { /* ignore */ }
      if (prev !== 100) {
        window.setTimeout(() => {
          inst.command.executePageScale(prev / 100);
          setZoom(prev);
          zoomRef.current = prev;
        }, 300);
      }
    }
  };

  const printImages = (images: string[]) => {
    if (!images.length) return;
    const frame = document.createElement('iframe');
    frame.id = 'cde-print-frame';
    frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:210mm;height:297mm;border:0;';
    document.body.appendChild(frame);
    const fd = frame.contentDocument;
    if (!fd) return;
    fd.open();
    fd.write(
      '<html><head><meta charset="utf-8"><style>' +
        '@page{size:A4 portrait;margin:0}' +
        'html,body{margin:0;padding:0}' +
        'img{display:block;width:100%;height:auto;margin:0;page-break-after:always}' +
        'img.lb{page-break-after:auto}' +
        '</style></head><body>' +
        images.map((src, idx) => `<img src="${src}"${idx === images.length - 1 ? ' class="lb"' : ''}>`).join('') +
        '</body></html>',
    );
    fd.close();
    window.setTimeout(() => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        window.print();
      }
      window.setTimeout(() => frame.remove(), 30000);
    }, 450);
  };

  const openPrintPreview = async () => {
    if (printImagePages && printImagePages.length) {
      setPreviewImages(printImagePages);
      setPreviewOpen(true);
      return;
    }
    const images = await makePrintImages();
    if (!images.length) {
      window.dispatchEvent(new CustomEvent('emr:canvas-print'));
      return;
    }
    setPreviewImages(images);
    setPreviewOpen(true);
  };

  /* 右键菜单里补一项“设置图片大小（厘米）”：内核菜单渲染完成后追加，
     这样不依赖内核 i18n 字典，也不影响原有菜单项 */
  useEffect(() => {
    if (!ready) return;
    const onContextMenu = (e: MouseEvent) => {
      if (!wrapRef.current || !wrapRef.current.contains(e.target as Node)) return;
      if (!pickSelectedImage() && !lastClickedImageRef.current) return;
      window.setTimeout(() => {
        const content = document.querySelector('[class*="contextmenu-content"]') as HTMLElement | null;
        if (!content || content.querySelector('[data-cde-imgsize]')) return;
        const item = document.createElement('div');
        item.className = 'ce-contextmenu-item';
        item.setAttribute('data-cde-imgsize', '1');
        item.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;';
        item.textContent = '设置图片大小（厘米）';
        item.addEventListener('mousedown', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const box = content.closest('[class*="contextmenu-container"]') as HTMLElement | null;
          if (box) box.style.display = 'none';
          openImageSize();
        });
        content.appendChild(item);
      }, 30);
    };
    document.addEventListener('contextmenu', onContextMenu, true);
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !wrapRef.current || !wrapRef.current.contains(target)) return;
      const img = target.closest('img') as HTMLImageElement | null;
      const src = img?.getAttribute('src') || img?.currentSrc || '';
      if (src) lastClickedImageRef.current = src;
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    const onExport = () => { void openPrintPreview(); };
    window.addEventListener('emr:canvas-export-images', onExport);
    return () => {
      document.removeEventListener('contextmenu', onContextMenu, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('emr:canvas-export-images', onExport);
    };
  }, [ready]);

  const fitWidth = () => {
    const inst = editorRef.current;
    const scroll = scrollRef.current;
    if (!inst || !scroll) return;
    const usable = scroll.clientWidth - 48;
    if (usable <= 0) return;
    const scale = Math.min(100, Math.max(40, Math.round((usable / 794) * 100)));
    inst.command.executePageScale(scale / 100);
    zoomRef.current = scale;
    setZoom(scale);
  };

  const applyZoom = (next: number) => {
    const bounded = Math.min(200, Math.max(50, next));
    zoomRef.current = bounded;
    setZoom(bounded);
    if (bounded === 100) cmd()?.executePageScaleRecovery();
    else cmd()?.executePageScale(bounded / 100);
  };

  const insertImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const src = String(reader.result || '');
        const img = new Image();
        img.onload = () => {
          /* 原图直接塞 dataURL 会把文书撑到几 MB，localStorage 写不下、服务端也吃力；
             插入前先按最大 1400px 重采样成 JPEG，画质够用、体积极小 */
          const MAX = 1400;
          const ratio = img.width > MAX ? MAX / img.width : 1;
          const targetW = Math.round(img.width * ratio);
          const targetH = Math.round(img.height * ratio);
          let finalSrc = src;
          try {
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#fff';
              ctx.fillRect(0, 0, targetW, targetH);
              ctx.drawImage(img, 0, 0, targetW, targetH);
              finalSrc = canvas.toDataURL('image/jpeg', 0.82);
            }
          } catch {
            finalSrc = src;
          }
          const width = Math.min(420, targetW);
          const height = Math.round((targetH / targetW) * width);
          cmd()?.executeImage({ width, height, value: finalSrc });
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const insertLink = () => {
    const text = window.prompt('链接文字');
    if (!text) return;
    const url = window.prompt('链接地址', 'https://');
    if (!url) return;
    cmd()?.executeHyperlink({ type: ElementType.HYPERLINK, value: text, url, valueList: [{ value: text }] });
  };

  const doFind = () => {
    const key = window.prompt('查找内容');
    if (!key) return;
    cmd()?.executeSearch(key);
  };

  /* 证明书换落款医师：只改写落款两行的文字（姓名/职称/工号 + 日期补空格），
     不重新生成整篇，正文里已经写好的内容不会丢 */
  const replaceCertificateSigner = (personName: string) => {
    const inst = editorRef.current;
    if (!inst) return false;
    const person = DEFAULT_DOCTORS.find((d) => d.name === personName);
    if (!person) return false;
    const sig = `医生签名：${person.name}　${person.title || ''}　工号：${person.empNo || ''}`;
    const unit = (t: string) => {
      let w = 0;
      for (const ch of t) w += ch.charCodeAt(0) < 128 ? 7.5 : 15;
      return w;
    };
    const targetWidth = unit(sig);
    const data = inst.command.getValue().data;
    let changed = false;
    let dateEl: any = null;
    const walk = (list: any[]) => {
      for (const el of list) {
        if (!el) continue;
        if (Array.isArray(el.valueList)) walk(el.valueList);
        const text = String(el.value || '');
        if (el.type !== ElementType.CONTROL && /医生签名|医师签名/.test(text) && text.length < 40) {
          el.value = sig;
          changed = true;
        } else if (el.type !== ElementType.CONTROL && /日\s*期/.test(text) && /\d{4}/.test(text)) {
          dateEl = el;
        }
      }
    };
    walk(data.main || []);
    if (dateEl) {
      const m = String(dateEl.value).match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
      if (m) {
        const label = '日　　期：';
        const base = `${m[1]}年${m[2]}月${m[3]}日`;
        const need = targetWidth - unit(label + base);
        const full = Math.max(0, Math.floor(need / 15));
        let half = need - full * 15 >= 7.5 ? 1 : 0;
        const per = Math.floor(full / 3);
        const rest = full - per * 3;
        const id = '　';
        dateEl.value =
          label +
          `${m[1]}${id.repeat(per + (rest > 0 ? 1 : 0))}${half && rest === 0 ? ' ' : ''}年` +
          `${m[2]}${id.repeat(per + (rest > 1 ? 1 : 0))}月` +
          `${m[3]}${id.repeat(per)}日`;
        changed = true;
      }
    }
    if (changed) inst.command.executeSetValue({ main: data.main });
    return changed;
  };

  const [signOpen, setSignOpen] = useState(false);
  const signCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const signDrawingRef = useRef(false);

  /* 手写签名/印章画板：鼠标或压感笔在画布上写字，确认后转 dataURL 作为图片插入正文 */
  const signPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = signCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const signStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = signCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    signDrawingRef.current = true;
    const { x, y } = signPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const signMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!signDrawingRef.current) return;
    const ctx = signCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = signPos(e);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#111827';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const signEnd = () => {
    signDrawingRef.current = false;
  };

  const signClear = () => {
    const canvas = signCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const signConfirm = () => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    cmd()?.executeImage({ width: 220, height: 70, value: dataUrl });
    setSignOpen(false);
  };

  /* 打开签名弹层前先记住画布光标（含塌陷光标）。点按钮会让画布失焦，
     此后 getRange() 就是 -1，再 executeImage 就“插不进去” */
  const captureCaret = () => {
    try {
      const r: any = cmd()?.getRange?.();
      if (r && r.startIndex > -1 && r.endIndex > -1) caretRef.current = r;
    } catch {
      /* ignore */
    }
  };
  const restoreCaret = (c: any) => {
    const caret = caretRef.current || lastRangeRef.current;
    if (!caret || !c) return false;
    try {
      return applyRange(c, caret);
    } catch {
      return false;
    }
  };
  /* 插图后核验：正文里真的多了一张与签名一致的图片，才算插入成功 */
  const imageCountWith = (c: any, src: string): number => {
    try {
      const data: any = c.getValue?.()?.data?.main || [];
      let n = 0;
      const walk = (list: any[]) => {
        for (const el of list) {
          if (!el) continue;
          if (Array.isArray(el.valueList)) walk(el.valueList);
          if (Array.isArray(el.trList)) el.trList.forEach((tr: any) => walk(tr.tdList || []));
          if (String(el.value || '') === src) n += 1;
        }
      };
      walk(data);
      return n;
    } catch {
      return 0;
    }
  };

  /* 插图/插字前先让画布重新拿到焦点，再把记住的光标设回去：
     缺了焦点时内核会认为“没有编辑位置”，executeInsertElementList 直接抛错 */
  const focusAndRestore = (c: any) => {
    return restoreCaret(c);
  };

  /* 签名原图常带大片留白且比例不一（乐可真迹近 1:1），
     直接按 132×40 硬塞会把签名压成一条“扁”图。
     这里先按透明通道裁掉四周留白，再按目标高度等比缩放，保证签名不变形。 */
  const fitSignatureElement = (src: string, targetH = 56, maxW = 220) =>
    new Promise<{ value: string; width: number; height: number }>((resolve) => {
      const done = (value: string, width: number, height: number) => resolve({ value, width, height });
      const img = new Image();
      img.onload = () => {
        try {
          const w0 = img.naturalWidth;
          const h0 = img.naturalHeight;
          if (!w0 || !h0) throw new Error('empty');
          const cv = document.createElement('canvas');
          cv.width = w0;
          cv.height = h0;
          const ctx = cv.getContext('2d');
          if (!ctx) throw new Error('no ctx');
          ctx.drawImage(img, 0, 0);
          const data = ctx.getImageData(0, 0, w0, h0).data;
          let minX = w0;
          let minY = h0;
          let maxX = -1;
          let maxY = -1;
          for (let y = 0; y < h0; y += 1) {
            for (let x = 0; x < w0; x += 1) {
              const alpha = data[(y * w0 + x) * 4 + 3];
              const rgb = data[(y * w0 + x) * 4];
              /* 透明底或纯白底都视作留白 */
              if (alpha > 20 && rgb < 235) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          if (maxX < 0 || maxY < 0) throw new Error('blank');
          const pad = 3;
          minX = Math.max(0, minX - pad);
          minY = Math.max(0, minY - pad);
          maxX = Math.min(w0 - 1, maxX + pad);
          maxY = Math.min(h0 - 1, maxY + pad);
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;
          const out = document.createElement('canvas');
          out.width = cw;
          out.height = ch;
          out.getContext('2d')?.drawImage(cv, minX, minY, cw, ch, 0, 0, cw, ch);
          let h = targetH;
          let w = Math.round((h * cw) / ch);
          if (w > maxW) {
            w = maxW;
            h = Math.round((w * ch) / cw);
          }
          done(out.toDataURL('image/png'), w, h);
        } catch {
          const w0 = img.naturalWidth || 132;
          const h0 = img.naturalHeight || 40;
          const h = Math.min(120, Math.max(30, Math.round((132 * h0) / Math.max(1, w0))));
          done(src, 132, h);
        }
      };
      img.onerror = () => done(src, 132, 40);
      img.src = src;
    });

  const insertDoctorSignature = async (name: string) => {
    const c = cmd();
    if (!c) {
      toast.error('编辑器还没准备好，请稍后再点');
      return;
    }
    const signature = getSignatureByName(name, 'doctor');
    const fitted = signature ? await fitSignatureElement(signature) : null;
    const imgEl = fitted
      ? [{ type: ElementType.IMAGE, value: fitted.value, width: fitted.width, height: fitted.height, imgDisplay: 'inline' } as any]
      : null;
    const attempts: Array<() => void> = [];
    if (imgEl) attempts.push(() => c.executeInsertElementList(imgEl));
    if (fitted) attempts.push(() => c.executeImage({ width: fitted.width, height: fitted.height, value: fitted.value }));
    attempts.push(() => c.executeInsertElementList([{ value: name }]));
    /* 先用画布当前的实时选区直接插（点按钮时选区已被 preventDefault 保住）；
       只有插入抛错时才退回用记住的光标还原后重试，最后兜底插姓名 */
    for (let i = 0; i < attempts.length; i += 1) {
      try {
        attempts[i]();
      } catch {
        try {
          focusAndRestore(c);
          attempts[i]();
        } catch {
          continue;
        }
      }
      if (signature && i <= 1) {
        toast.success(`已插入${name}的医师签名`);
      } else {
        toast.warning(`签名图片未能插入，已先插入${name}的姓名`);
      }
      return;
    }
    toast.error('签名插入失败，请把光标点到落款位置后再试');
  };

  const insertDiagnoses = (names: string[]) => {
    /* 按模拟门诊的书写规范逐条编号：1. 诊断一；2. 诊断二 */
    const list = names.filter(Boolean).map((name, idx) => `${idx + 1}. ${name}`);
    if (!list.length) return;
    cmd()?.executeInsertElementList(list.map((value, idx) => (idx === 0 ? { value } : { value: `\n${value}` })));
  };

  const btn = (opts: { title: string; onClick?: () => void; onPressIn?: () => void; active?: boolean; children: React.ReactNode; className?: string; step?: 'inc' | 'dec' }) => (
    <button
      type="button"
      title={opts.title}
      data-cde-step={opts.step}
      onClick={opts.onClick}
      onMouseDown={e => {
        /* 既阻止焦点转移到按钮，也阻止内核的 document mousedown 把选区打成光标 */
        e.preventDefault();
        e.stopPropagation();
        opts.onPressIn?.();
      }}
      className={cn('cde-btn', opts.active && 'is-active', opts.className)}
    >
      {opts.children}
    </button>
  );

  const select = (opts: {
    value: string;
    onChange: (v: string) => void;
    title: string;
    options: Array<{ value: string; label: string; style?: React.CSSProperties }>;
    width?: number;
  }) => (
    <label className="cde-select" title={opts.title} style={{ width: opts.width }} onMouseDown={e => e.stopPropagation()}>
      <select value={opts.value} onChange={e => opts.onChange(e.target.value)}>
        {opts.options.map(o => (
          <option key={o.value} value={o.value} style={o.style}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={12} />
    </label>
  );

  const titleOptions = useMemo(
    () => [
      { value: '', label: '正文' },
      { value: '1', label: '标题 1' },
      { value: '2', label: '标题 2' },
      { value: '3', label: '标题 3' },
      { value: '4', label: '标题 4' },
    ],
    [],
  );
  const [titleValue, setTitleValue] = useState('');
  const [fontValue, setFontValue] = useState('SimSun');
  const [sizeValue, setSizeValue] = useState('15');
  const [sizeOpen, setSizeOpen] = useState(false);
  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [paperSize, setPaperSize] = useState('A4');
  const [paperDirection, setPaperDirection] = useState<'vertical' | 'horizontal'>('vertical');
  const [paperMargin, setPaperMargin] = useState('normal');
  const [layout, setLayout] = useState<'single' | 'double' | 'continuity'>('single');
  const [wmOpen, setWmOpen] = useState(false);
  const [fnOpen, setFnOpen] = useState(false);
  const [fnQuery, setFnQuery] = useState('');
  const [fnCustom, setFnCustom] = useState('');
  const visibleFormulas = useMemo(() => {
    const kw = fnQuery.trim().toLowerCase();
    if (!kw) return MEDICAL_FORMULAS;
    return MEDICAL_FORMULAS.filter((f) => [f.name, f.formula, f.note].join(' ').toLowerCase().includes(kw));
  }, [fnQuery]);
  const [wmText, setWmText] = useState('奶龙国奶蛙市第一人民医院');
  const [ddOpen, setDdOpen] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [findWord, setFindWord] = useState('');
  const [replWord, setReplWord] = useState('');
  const [findInfo, setFindInfo] = useState('');
  const [indentOn, setIndentOn] = useState(false);
  const [ddText, setDdText] = useState('选项一\n选项二');
  const [catOpen, setCatOpen] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [imgSizeOpen, setImgSizeOpen] = useState(false);
  const [imgSizeCm, setImgSizeCm] = useState({ w: 10, h: 5 });
  /* 打开弹窗后焦点会移到输入框，编辑器里的图片选区随即丢失；
     这里记住点“尺寸cm”时命中的图片，应用时按 src + 下标找回，不再依赖实时选区。 */
  const imgSizeTargetRef = useRef<{ src: string; index: number } | null>(null);
  const [cropValue, setCropValue] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [ctlOpen, setCtlOpen] = useState(false);
  const [ctlList, setCtlList] = useState<Array<{ id: string; value: string; options: string[] }>>([]);
  const [ctlIndex, setCtlIndex] = useState(0);
  const [ctlText, setCtlText] = useState('');

  const rotateImage90 = () => {
    const inst = editorRef.current as any;
    const draw = inst?.draw;
    if (!draw) return;
    const range = draw.getRange?.();
    if (!range) return;
    const list = draw.getElementList?.() || [];
    for (let i = range.startIndex; i < list.length; i++) {
      const el = list[i];
      if (el?.type === ElementType.IMAGE) {
        el.imgRotation = ((Number(el.imgRotation) || 0) + 90) % 360;
        draw.render({ isSubmitHistory: true });
        return;
      }
    }
  };

  /* 1cm = 37.8px（A4 宽 794px≈21cm） */
  const CM_PX = 37.8;
  const pickSelectedImage = (): { el: any; index: number; list: any[] } | null => {
    const inst = editorRef.current as any;
    /* 1.4.0 的 Editor 实例不一定暴露 draw，元素列表改为从 command 取（与 getHTML 同一份 main 数据） */
    const draw = inst?.draw;
    let list: any[] = [];
    try { list = draw?.getElementList?.() || []; } catch { list = []; }
    if (!list.length) {
      try { list = inst?.command?.getValue?.()?.data?.main || []; } catch { list = []; }
    }
    if (!list.length) return null;
    const findNear = (r: any): { el: any; index: number; list: any[] } | null => {
      if (!r) return null;
      const s = Number(r.startIndex);
      const e = Number(r.endIndex);
      if (!Number.isFinite(s) || s < 0) return null;
      const from = Math.max(0, s - 1);
      const to = Math.min(list.length - 1, (Number.isFinite(e) ? e : s) + 1);
      for (let i = from; i <= to; i++) {
        const el = list[i];
        if (el?.type === ElementType.IMAGE) return { el, index: i, list };
      }
      return null;
    };
    const ranges: any[] = [];
    try { const r = draw?.getRange?.(); if (r) ranges.push(r); } catch { /* 忽略 */ }
    try { const r = inst?.command?.getRange?.(); if (r) ranges.push(r); } catch { /* 忽略 */ }
    if (caretRef.current) ranges.push(caretRef.current);
    if (lastRangeRef.current) ranges.push(lastRangeRef.current);
    /* 点图片后光标常停在图片前/后一格，且点工具栏时选区可能已塌陷，
       依次用实时选区、内核选区、最近光标、最近选区四种来源找，避免明明点了图还提示“先点图片” */
    for (const r of ranges) {
      const hit = findNear(r);
      if (hit) return hit;
    }
    return null;
  };
  const openImageSize = () => {
    let hit = pickSelectedImage();
    let targetSrc = String(hit?.el?.value || hit?.el?.src || '');
    let targetIndex = hit?.index ?? -1;
    if (!hit && lastClickedImageRef.current) {
      targetSrc = lastClickedImageRef.current;
      let rows: any[] = [];
      try { rows = inst?.command?.getValue?.()?.data?.main || []; } catch { rows = []; }
      const found = rows.findIndex(
        (row: any) => row?.type === ElementType.IMAGE && String(row?.value || row?.src || '') === targetSrc,
      );
      if (found >= 0) {
        hit = { el: rows[found], index: found, list: rows };
        targetIndex = found;
      }
    }
    if (!hit && !targetSrc) {
      toast.warning('请先点选正文里的图片，再设置大小');
      return;
    }
    setImgSizeCm({
      w: Number((Number(hit?.el?.width || 0) / CM_PX).toFixed(2)) || 10,
      h: Number((Number(hit?.el?.height || 0) / CM_PX).toFixed(2)) || 5,
    });
    imgSizeTargetRef.current = {
      src: targetSrc,
      index: targetIndex,
    };
    setImgSizeOpen(true);
  };
  const applyImageSizeCm = () => {
    const saved = imgSizeTargetRef.current;
    const inst = editorRef.current as any;
    const width = Math.max(24, Math.round(imgSizeCm.w * CM_PX));
    const height = Math.max(12, Math.round(imgSizeCm.h * CM_PX));
    /* getValue 每次返回的是数据副本，改副本上那个对象画布不会变；
       必须按元素下标改完，再用 executeSetValue 整份写回内核才会重排重绘 */
    let rows: any[] = [];
    try {
      const data = inst?.command?.getValue?.()?.data;
      if (Array.isArray(data?.main) && data.main.length) rows = data.main;
    } catch { rows = []; }
    if (!rows.length) {
      toast.warning('正文还没准备好，请稍后再试');
      return;
    }
    let index = saved?.index ?? -1;
    if (saved?.src) {
      if (rows[index]?.type !== ElementType.IMAGE || String(rows[index]?.value || rows[index]?.src || '') !== saved.src) {
        const same = rows.findIndex(
          (row: any) => row?.type === ElementType.IMAGE && String(row?.value || row?.src || '') === saved.src,
        );
        index = same;
      }
    }
    const target = index >= 0 ? rows[index] : null;
    if (!target || target.type !== ElementType.IMAGE) {
      toast.warning('图片位置已变化，请重新点选图片');
      return;
    }
    target.width = width;
    target.height = height;
    /* 手动设定尺寸后清掉自动缩放记录，重新分页时不再被“还原” */
    delete target.originalWidth;
    delete target.originalHeight;
    /* 夹在文字流里的图片按 block 显示，改尺寸后才能独占行、不被原自动宽度顶回去 */
    if (!target.imgDisplay) target.imgDisplay = 'inline';
    try {
      inst.command.executeSetValue({ main: rows });
      inst.command.executePageMode?.(PAGING);
    } catch (err) {
      logger.error('[EMR] 设置图片尺寸失败', { err });
      toast.error('设置图片大小失败，请重试');
      return;
    }
    setImgSizeOpen(false);
    imgSizeTargetRef.current = null;
    toast.success(`图片大小已设为 ${imgSizeCm.w} × ${imgSizeCm.h} 厘米`);
  };

  const [spellOpen, setSpellOpen] = useState(false);  const [spellItems, setSpellItems] = useState<Array<{ label: string; hint: string; count: number; term: string }>>([]);

  /* 拼写/文字检查：只做确定性规则（重复虚词、连续标点、连续空格），不碰分词，避免误标 */
  const runSpellcheck = () => {
    const inst = editorRef.current as any;
    const list = inst?.draw?.getElementList?.() || [];
    let text = '';
    try {
      text = getTextFromElementList(list as any) || '';
    } catch {
      text = '';
    }
    const rules: Array<{ label: string; hint: string; re: RegExp }> = [
      { label: '重复虚词', hint: '如「的的」「了了」，通常是叠打', re: /的的|了了|是是|在在|和和|与与/g },
      { label: '连续标点', hint: '如「，，」「。。」「、、」，多打了一个', re: /，，|。。|、、|；；|：：/g },
      { label: '连续顿号/逗号混用', hint: '如「、，」这类混排', re: /、，|，、|。，|，。/g },
      { label: '连续空格', hint: '两个以上空格，正文里应改成一个', re: /[ \u3000]{2,}/g },
    ];
    const found = rules
      .map(rule => {
        const matches = text.match(rule.re) || [];
        return { label: rule.label, hint: rule.hint, count: matches.length, term: matches[0] || '' };
      })
      .filter(item => item.count > 0);
    setSpellItems(found);
    setSpellOpen(true);
  };

  const openControlEditor = () => {
    const inst = editorRef.current;
    if (!inst) return;
    const list = (inst.command as any).getControlList?.() || [];
    const selects = list
      .filter((el: any) => el?.control?.type === 'select')
      .map((el: any) => ({
        id: String(el.control.id || el.id || ''),
        value: String(el.control.value?.[0]?.value ?? el.value ?? ''),
        options: (el.control.valueSets || []).map((s: any) => String(s.value ?? s)),
      }));
    setCtlList(selects);
    setCtlIndex(0);
    setCtlText(selects[0]?.options?.join('\n') || '选项一\n选项二');
    setCtlOpen(true);
  };
  const [catItems, setCatItems] = useState<Array<{ id: string; name: string; level: number; pageNo?: number }>>([]);

  /* 单页/双页/连续：画布容器宽度必须跟着变，否则双页被 794px 容器裁住，看起来“没反应” */
  const switchLayout = (mode: 'single' | 'double' | 'continuity') => {
    setLayout(mode);
    document.body.dataset.cdeLayout = mode;
    /* 内核里只有 PageLayout.SINGLE / MULTIPLE 两种排版：
       MULTIPLE 会按容器可用宽度贪心并排（够宽即两页一行），CONTINUITY 是连续流式不分页。
       之前传 PageLayout.DOUBLE / CONTINUITY 是 undefined，所以点了完全没反应。 */
    const c = cmd();
    if (!c) return;
    const scroll = scrollRef.current;
    const wrap = wrapRef.current;
    try {
      if (mode === 'double') {
        /* 双页：容器宽度跟可视区一致，再把缩放降到能放下两页 A4，
           否则两页会被 1600+ 的容器宽度推到屏幕外，看起来像白屏。
           顺序必须是「先缩放到两页宽 → 再按新页宽排版」，
           因为 MULTIPLE 是按当前页面像素宽度贪心装行的，先排版后缩放会算成一行一页。 */
        const usable = (scroll?.clientWidth || 794) - 16;
        const twoPageScale = Math.min(100, Math.max(25, Math.floor((usable / (794 * 2)) * 100)));
        if (wrap) {
          wrap.style.width = `${scroll?.clientWidth || 794}px`;
          wrap.setAttribute('data-layout', mode);
        }
        c.executePageMode(PageMode.PAGING);
        c.executePageLayout(PageLayout.SINGLE);
        zoomRef.current = twoPageScale;
        setZoom(twoPageScale);
        c.executePageScale(twoPageScale / 100);
        window.setTimeout(() => {
          try {
            cmd()?.executePageLayout(PageLayout.MULTIPLE);
            const w = wrapRef.current?.querySelector('canvas');
            document.body.dataset.cdeDbg = JSON.stringify({
              usable,
              twoPageScale,
              canvasCss: w ? w.style.width : '-',
            });
          } catch (err: any) {
            document.body.dataset.cdeErr = String(err && err.stack ? err.stack : err);
          }
        }, 420);
      } else {
        if (wrap) {
          wrap.style.width = '794px';
          wrap.setAttribute('data-layout', mode);
        }
        if (mode === 'continuity') {
          c.executePageLayout(PageLayout.SINGLE);
          c.executePageMode(PageMode.CONTINUITY);
        } else {
          c.executePageMode(PageMode.PAGING);
          c.executePageLayout(PageLayout.SINGLE);
        }
        if (zoomRef.current < 40) applyZoom(60);
      }
    } catch (e: any) {
      document.body.dataset.cdeErr = String(e && e.stack ? e.stack : e);
    }
    if (scroll) scroll.scrollTo({ top: 0, left: 0 });
  };

  /* 控件插入依赖正文光标；用户没在正文点过时 range 是 (0,0)，
     内核 insertControl 找不到锚点会静默丢弃。这里把光标落到最后一个文字元素上，
     返回 true 表示是兜底落到文末的（插完要把视图滚下去，让用户看到控件在哪）。 */
  const ensureCaret = (): boolean => {
    const c = (editorRef.current as any)?.command;
    if (!c) return false;
    try {
      /* 点工具栏时焦点已离开正文，内核 isMainActive 为 false，脚注/控件会被静默丢弃；
         先把编辑区重新激活，再落光标 */
      c.executeFocus?.();
      const r = c.getRange?.();
      if (r && (r.startIndex !== 0 || r.endIndex !== 0)) return false;
      const main = c.getValue?.()?.data?.main || [];
      for (let i = main.length - 1; i >= 0; i--) {
        const el = main[i];
        if (typeof el?.value === 'string' && el.value !== '\n' && el.type !== 'control') {
          c.executeSetRange(i, i);
          return true;
        }
      }
    } catch {
      /* 定位失败不阻断插入 */
    }
    return false;
  };

  const scrollToBottom = () => {
    window.setTimeout(() => {
      const sc = scrollRef.current;
      if (sc) sc.scrollTop = sc.scrollHeight;
    }, 260);
  };

  const insertTextControl = () => {
    const atEnd = ensureCaret();
    cmd()?.executeInsertControl({ type: ElementType.CONTROL, value: '', control: { type: ControlType.TEXT, value: null, placeholder: '请输入' } } as any);
    if (atEnd) scrollToBottom();
  };

  const openCatalog = async () => {
    const inst = editorRef.current;
    if (!inst) return;
    try {
      const catalog = await (inst.command as any).getCatalog();
      /* 内核 getCatalog() 直接返回 ICatalogItem[]，层级字段是 subCatalog（不是 children），
         之前按 catalog.data / catalog.catalog 取，永远拿到空数组，所以目录看起来“没用” */
      const roots: any[] = Array.isArray(catalog)
        ? catalog
        : (catalog?.data || catalog?.catalog || catalog?.items || []);
      const flat: Array<{ id: string; name: string; level: number; pageNo?: number }> = [];
      const walk = (items: any[], level: number) => {
        (items || []).forEach(item => {
          flat.push({
            id: String(item.id || ''),
            name: String(item.name || '').trim() || '（空标题）',
            level,
            pageNo: typeof item.pageNo === 'number' ? item.pageNo : undefined,
          });
          const subs = item.subCatalog || item.children || [];
          if (subs.length) walk(subs, level + 1);
        });
      };
      walk(roots, 1);
      /* 兜底：这份 EMR 模板的正文段落样式基本都是「正文」，不是「标题 N」，
         内核目录只认标题样式，所以永远空。这里按「一、」「（一）」「1.」「第X章」这类
         段首编号扫一遍元素列表，自己生成目录，保证点「目录」一定能看到章节。 */
      if (!flat.length) {
        const value: any = (inst.command as any).getValue?.();
        const els: any[] = (value?.data?.main || []).filter((el: any) => !el.isDeleted);
        let text = '';
        let startPage = 1;
        const pushLine = () => {
          const t = text.replace(/\s+/g, ' ').trim();
          const m = t.match(/^(\S{1,20}?)(?:、|\.|．|:|：)/);
          if (m && (/^(第[一二三四五六七八九十百]+[章节]|[一二三四五六七八九十百]+|（[一二三四五六七八九十]+）|[0-9]+)/.test(m[1] || '') || /^[一二三四五六七八九十百]+、/.test(t))) {
            const level = /^（/.test(t) ? 2 : /^[0-9]/.test(t) ? 3 : 1;
            flat.push({ id: `fb:${flat.length}`, name: t.slice(0, 40), level, pageNo: startPage });
          }
          text = '';
        };
        els.forEach((el: any) => {
          if (!text && typeof el.pageNo === 'number') startPage = el.pageNo;
          if ((el.value as string) === '\n') {
            pushLine();
          } else if (typeof el.value === 'string') {
            text += el.value;
          }
        });
        if (text) pushLine();
      }
      setCatItems(flat);
      setCatOpen(true);
    } catch {
      setCatItems([]);
      setCatOpen(true);
    }
  };

  return (
    <div className={cn('cde-root', fullscreen && 'is-fullscreen')}>
      <div className="cde-toolbar">
        <div className="cde-toolbar-row">
          <div className="cde-sign-slot" onMouseDownCapture={captureCaret}>
            <SignatureSelect
              role="doctor"
              label="医师签名"
              variant="button"
              editable
              hideLabel
              width={96}
              onSelect={person => {
                const isCertificate = /诊断证明|疾病诊断/.test(String(docName || ''));
                if (isCertificate && replaceCertificateSigner(person.name)) {
                  toast.success(`落款医师已改为：${person.name}`);
                  return;
                }
                insertDoctorSignature(person.name);
              }}
            />
          </div>
          {btn({ title: '选择诊断并插入正文', className: 'cde-btn-text', onClick: () => setDiagnosisOpen(true), children: <><Stethoscope size={15} /><span>诊断</span></> })}
          {btn({ title: '查找替换', className: 'cde-btn-text', onClick: () => setFindOpen(true), children: <><Search size={15} /><span>替换</span></> })}
          {btn({ title: '手写签名 / 印章', className: 'cde-btn-text', onClick: () => setSignOpen(true), children: <><span className="cde-glyph">✍</span><span>手写签名</span></> })}
          <span className="cde-divider" />
          {btn({ title: '撤销 (Ctrl+Z)', onClick: () => cmd()?.executeUndo(), children: <Undo2 size={16} /> })}
          {btn({ title: '重做 (Ctrl+Y)', onClick: () => cmd()?.executeRedo(), children: <Redo2 size={16} /> })}
          {btn({ title: '格式刷', onClick: () => cmd()?.executePainter({ isDblclick: false }), children: <Wand2 size={16} /> })}
          {btn({ title: '清除格式', onClick: () => cmd()?.executeFormat(), children: <RemoveFormatting size={16} /> })}
          <span className="cde-divider" />
          {select({
            value: fontValue,
            title: '字体',
            width: 104,
            onChange: v => {
              setFontValue(v);
              keepScrollWhile(() => {
                cmd()?.executeFont(v);
              });
            },
            options: FONT_FAMILIES.map(([v, label]) => ({ value: v, label })),
          })}
          <div className="cde-size-picker" style={{ position: 'relative', width: 78, display: 'inline-block' }}>
            <div
              data-cde-sizemenu="1"
              title="字号"
              style={{
                width: 78, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 6px', border: '1px solid #dcdfe6', borderRadius: 4, background: '#fff',
                cursor: 'pointer', fontSize: 12, boxSizing: 'border-box',
              }}
            >
              <span>{(FONT_SIZES.find(([v]) => String(v) === sizeValue) || [null, sizeValue])[1] as string}</span>
              <ChevronDown size={12} />
            </div>
            {sizeOpen && (
              <div
                className="cde-size-panel"
                style={{
                  position: 'absolute', top: 30, left: 0, width: 78, maxHeight: 260, overflowY: 'auto',
                  background: '#fff', border: '1px solid #dcdfe6', borderRadius: 4,
                  boxShadow: '0 6px 16px rgba(0,0,0,.12)', zIndex: 900,
                }}
              >
                {FONT_SIZES.map(([v, label]) => (
                  <div
                    key={v}
                    data-cde-sizepick={v}
                    style={{
                      padding: '5px 8px', fontSize: 12, cursor: 'pointer',
                      background: String(v) === sizeValue ? '#eef4ff' : '#fff',
                    }}
                  >
                    {label}
                  </div>
                ))}
              </div>
            )}
          </div>
          {btn({ title: '增大字号', step: 'inc', onPressIn: () => stepFontSize(1), children: <Plus size={14} /> })}
          {btn({ title: '减小字号', step: 'dec', onPressIn: () => stepFontSize(-1), children: <Minus size={14} /> })}
          <span className="cde-divider" />
          {btn({ title: '加粗', onClick: () => cmd()?.executeBold(), active: active.bold, children: <Bold size={16} /> })}
          {btn({ title: '斜体', onClick: () => cmd()?.executeItalic(), active: active.italic, children: <Italic size={16} /> })}
          {btn({ title: '下划线', onClick: () => cmd()?.executeUnderline(), active: active.underline, children: <Underline size={16} /> })}
          {btn({ title: '删除线', onClick: () => cmd()?.executeStrikeout(), active: active.strikeout, children: <Strikethrough size={16} /> })}
          {btn({ title: '上标', onClick: () => cmd()?.executeSuperscript(), children: <Superscript size={16} /> })}
          {btn({ title: '下标', onClick: () => cmd()?.executeSubscript(), children: <Subscript size={16} /> })}
          <span className="cde-divider" />
          <label className="cde-color" title="文字颜色">
            <Type size={16} />
            <input type="color" defaultValue="#000000" onChange={e => cmd()?.executeColor(e.target.value)} />
          </label>
          <label className="cde-color cde-color--bg" title="背景高亮">
            <span />
            <input type="color" defaultValue="#fff2a8" onChange={e => cmd()?.executeHighlight(e.target.value)} />
          </label>
          <span className="cde-divider" />
          {select({
            value: titleValue,
            title: '段落样式',
            width: 96,
            onChange: v => {
              setTitleValue(v);
              cmd()?.executeTitle(v ? (Number(v) as TitleLevel) : null);
            },
            options: titleOptions,
          })}
          {btn({ title: '左对齐', onClick: () => cmd()?.executeRowFlex(RowFlex.LEFT), children: <AlignLeft size={16} /> })}
          {btn({ title: '居中', onClick: () => cmd()?.executeRowFlex(RowFlex.CENTER), children: <AlignCenter size={16} /> })}
          {btn({ title: '右对齐', onClick: () => cmd()?.executeRowFlex(RowFlex.RIGHT), children: <AlignRight size={16} /> })}
          {btn({ title: '两端对齐', onClick: () => cmd()?.executeRowFlex(RowFlex.JUSTIFY), children: <AlignJustify size={16} /> })}
          {btn({ title: '减少缩进', onClick: () => cmd()?.executeIndentLeft(-2), children: <IndentDecrease size={16} /> })}
          {btn({ title: '增加缩进', onClick: () => cmd()?.executeIndentLeft(2), children: <IndentIncrease size={16} /> })}
          {btn({ title: '行距', onClick: () => cmd()?.executeRowMargin(1.8), children: <Columns3 size={16} /> })}
          {btn({ title: '有序列表', onClick: () => cmd()?.executeList(ListType.OL), children: <ListOrdered size={16} /> })}
          {btn({ title: '无序列表', onClick: () => cmd()?.executeList(ListType.UL), children: <List size={16} /> })}
          <span className="cde-divider" />
          {btn({ title: '插入表格', onClick: () => cmd()?.executeInsertTable(4, 4), children: <Table2 size={16} /> })}
          {btn({ title: '插入图片', onClick: insertImage, children: <ImagePlus size={16} /> })}
          {btn({ title: '插入链接', onClick: insertLink, children: <Link2 size={16} /> })}
          {btn({ title: '插入分隔线', onClick: () => cmd()?.executeSeparator([4, 4]), children: <SeparatorHorizontal size={16} /> })}
          {btn({ title: '插入分页符', onClick: () => cmd()?.executePageBreak(), children: <FileCode2 size={16} /> })}
          {btn({ title: '插入医学公式/函数（可搜索、可选自定义）', onClick: () => { setFnQuery(''); setFnOpen(true); }, children: <Sigma size={16} /> })}
          {btn({ title: '插入复选框', onClick: () => cmd()?.executeInsertElementList([{ type: ElementType.CHECKBOX, checkbox: { value: false }, value: '' }]), children: <span className="cde-glyph">☑</span> })}
          {btn({ title: '插入当前日期', onClick: () => { const d = new Date(); const p = (n: number) => String(n).padStart(2, '0'); cmd()?.executeInsertElementList([{ value: ` ${d.getFullYear()}年${p(d.getMonth() + 1)}月${p(d.getDate())}日 ` }]); }, children: <span className="cde-glyph">▤</span> })}
          {btn({ title: '插入常用符号', onClick: () => cmd()?.executeInsertElementList([{ value: ' ℃ ' }]), children: <span className="cde-glyph">℃</span> })}
          {btn({ title: '插入度数符号', onClick: () => cmd()?.executeInsertElementList([{ value: ' ° ' }]), children: <span className="cde-glyph">°</span> })}
          {btn({ title: '查找', onClick: doFind, children: <Search size={16} /> })}
          {btn({ title: '拼写/文字检查', onClick: runSpellcheck, children: <span className="cde-glyph">✓</span> })}
          <span className="cde-divider" />
          {onSave && btn({ title: '保存', onClick: onSave, children: <Download size={16} /> })}
        </div>

        {/* 第二排：官方 demo 工具栏里的标尺、纸张、表格工具、控件、水印等，全部平铺出来，不隐藏 */}
        <div className="cde-toolbar-row cde-toolbar-row--more">
          {select({
            value: paperSize,
            title: '纸张大小',
            width: 92,
            onChange: v => {
              setPaperSize(v);
              const map: Record<string, [number, number]> = { A4: [794, 1123], A3: [1123, 1587], A5: [559, 794], B5: [665, 945] };
              const [w, h] = map[v] || map.A4;
              cmd()?.executePaperSize(w, h);
            },
            options: [
              { value: 'A4', label: 'A4' },
              { value: 'A3', label: 'A3' },
              { value: 'A5', label: 'A5' },
              { value: 'B5', label: 'B5' },
            ],
          })}
          {select({
            value: paperDirection,
            title: '纸张方向',
            width: 92,
            onChange: v => {
              setPaperDirection(v);
              cmd()?.executePaperDirection(v as any);
            },
            options: [
              { value: 'vertical', label: '纵向' },
              { value: 'horizontal', label: '横向' },
            ],
          })}
          {select({
            value: paperMargin,
            title: '页边距',
            width: 96,
            onChange: v => {
              setPaperMargin(v);
              const map: Record<string, { top: number; right: number; bottom: number; left: number }> = {
                normal: { top: 56, right: 56, bottom: 56, left: 56 },
                narrow: { top: 28, right: 28, bottom: 28, left: 28 },
                wide: { top: 84, right: 84, bottom: 84, left: 84 },
              };
              cmd()?.executeSetPaperMargin(map[v] || map.normal);
            },
            options: [
              { value: 'normal', label: '常规' },
              { value: 'narrow', label: '窄' },
              { value: 'wide', label: '宽' },
            ],
          })}
          <span className="cde-divider" />
          {btn({ title: '在表格上方插入行', onClick: () => cmd()?.executeInsertTableTopRow(), children: <span className="cde-layout-label">＋行</span> })}
          {btn({ title: '在表格左侧插入列', onClick: () => cmd()?.executeInsertTableLeftCol(), children: <span className="cde-layout-label">＋列</span> })}
          {btn({ title: '删除当前行', onClick: () => cmd()?.executeDeleteTableRow(), children: <span className="cde-layout-label">－行</span> })}
          {btn({ title: '删除当前列', onClick: () => cmd()?.executeDeleteTableCol(), children: <span className="cde-layout-label">－列</span> })}
          {btn({ title: '合并单元格', onClick: () => cmd()?.executeMergeTableCell(), children: <span className="cde-layout-label">合并</span> })}
          {btn({ title: '取消合并', onClick: () => cmd()?.executeCancelMergeTableCell(), children: <span className="cde-layout-label">拆合</span> })}
          {btn({ title: '表格自动适应页面', onClick: () => cmd()?.executeTableAutoFitToPage(), children: <span className="cde-layout-label">表宽</span> })}
          {btn({ title: '删除整个表格', onClick: () => cmd()?.executeDeleteTable(), children: <span className="cde-layout-label">删表</span> })}
          <span className="cde-divider" />
          {btn({ title: '插入单选框', onClick: () => cmd()?.executeInsertElementList([{ type: ElementType.RADIO, radio: { value: false } as any, value: '' }]), children: <span className="cde-layout-label">单选</span> })}
          {btn({ title: '插入下拉控件（先设选项）', onClick: () => setDdOpen(true), children: <span className="cde-layout-label">下拉</span> })}
          {btn({ title: '修改已插入下拉控件的选项', onClick: openControlEditor, children: <span className="cde-layout-label">改选项</span> })}
          {btn({ title: '插入文本控件', onClick: insertTextControl, children: <span className="cde-layout-label">文本</span> })}
          {btn({ title: '插入日期控件', onClick: () => cmd()?.executeInsertElementList([{ type: ElementType.DATE, value: '', dateFormat: 'yyyy-MM-dd', valueList: [{ value: new Date().toISOString().slice(0, 10) }] } as any]), children: <span className="cde-layout-label">日期</span> })}
          <span className="cde-divider" />
          {btn({ title: '全选', onClick: () => cmd()?.executeSelectAll(), children: <span className="cde-layout-label">全选</span> })}
          {btn({ title: '目录（按标题层级跳转）', onClick: openCatalog, children: <span className="cde-layout-label">目录</span> })}
          {btn({ title: '添加水印（可自定义文字）', onClick: () => setWmOpen(true), children: <span className="cde-layout-label">水印</span> })}
          {btn({ title: '删除水印', onClick: () => cmd()?.executeDeleteWatermark(), children: <span className="cde-layout-label">去水印</span> })}
          <span className="cde-divider" />
          {btn({ title: '插入矩形形状', onClick: () => cmd()?.executeInsertShape({ type: 'rect', width: 120, height: 80 } as any), children: <span className="cde-layout-label">矩形</span> })}
          {btn({ title: '插入直线形状', onClick: () => cmd()?.executeInsertShape({ type: 'line', width: 160, height: 2 } as any), children: <span className="cde-layout-label">直线</span> })}
          {btn({ title: '插入文本框', onClick: () => cmd()?.executeInsertTextBox({ width: 200, height: 100 } as any), children: <span className="cde-layout-label">文本框</span> })}
          {btn({
        title: '插入脚注',
        onClick: () => {
          const atEnd = ensureCaret();
          /* 内核 IInsertFootnoteOption.value 是 IElement[]，之前传字符串会被 isElementList 校验直接丢弃；
             另外必须先把光标落到正文（range 0/0 时内核静默 return） */
          cmd()?.executeInsertFootnote({ value: [{ value: '脚注' }] } as any);
          if (atEnd) scrollToBottom();
          toast.success('已在光标处插入脚注，内容在页脚下方');
        },
        children: <span className="cde-layout-label">脚注</span>
      })}
          {btn({ title: '正文分两栏', onClick: () => cmd()?.executeSetColumns({ count: 2, gap: 20, separator: true } as any), children: <span className="cde-layout-label">两栏</span> })}
          {btn({ title: '取消分栏', onClick: () => cmd()?.executeSetColumns(null as any), children: <span className="cde-layout-label">单栏</span> })}
          {btn({ title: indentOn ? '取消首行缩进（再点一次）' : '首行缩进 2 字符（再点一次可取消）', active: indentOn, onClick: () => { const next = !indentOn; setIndentOn(next); const c = cmd(); if (!c) return; keepScrollWhile(() => { const r = bestRange(c); const restored = applyRange(c, r); c.executeIndentFirstLine?.(next ? 30 : 0); /* 内核按行反查段落元素：会把上一段结尾的换行元素一并标记（标题跟着缩进），也会把换行放在元素开头导致本段“点了没反应”。这里先清掉错位缩进，再把开头换行拆出去，让缩进落在文字那一行 */ try { const data: any[] = c.getValue?.()?.data?.main || []; const res = fixIndentElements(data); if (res.changed) c.executeSetValue?.({ main: res.flat }); } catch { /* 数据形状不认识时保持原样 */ } if (restored) applyRange(c, r); repaintKeepingRange(c); }); }, children: <span className="cde-layout-label">首行缩进</span> })}
          {btn({ title: '右边距缩进 2 字符', onClick: () => cmd()?.executeIndentRight(30), children: <span className="cde-layout-label">右缩进</span> })}
          {btn({ title: '表格全边框', onClick: () => cmd()?.executeTableBorderType('all' as any), children: <span className="cde-layout-label">全框</span> })}
          {btn({ title: '单元格垂直居中', onClick: () => cmd()?.executeTableTdVerticalAlign('middle' as any), children: <span className="cde-layout-label">居中</span> })}
          {btn({ title: '裁剪选中图片（按像素设置裁剪框）', onClick: () => setCropOpen(true), children: <span className="cde-layout-label">裁剪</span> })}
          {btn({ title: '按厘米设置选中图片的宽高', onClick: openImageSize, children: <span className="cde-layout-label">尺寸cm</span> })}
          {btn({ title: '取消图片裁剪，还原原图', onClick: () => cmd()?.executeSetImageCrop(null as any), children: <span className="cde-layout-label">原图</span> })}
          {btn({ title: '选中图片顺时针旋转 90°', onClick: rotateImage90, children: <span className="cde-layout-label">旋转</span> })}
          {btn({ title: '插入代码块', onClick: () => cmd()?.executeInsertElementList([{
            type: ElementType.BLOCK,
            value: '',
            height: 140,
            block: {
              type: 'iframe',
              iframeBlock: {
                srcdoc: `<html><head><meta charset="utf-8"><style>
                  body{margin:0;padding:8px 10px;background:#f6f8fa;font:12px/1.6 Consolas,"Courier New",monospace;color:#24292f;}
                  pre{margin:0;white-space:pre-wrap;outline:none;}
                </style></head><body><pre contenteditable="true" spellcheck="false">// 在此输入代码</pre></body></html>`,
              },
            },
          } as any]), children: <span className="cde-layout-label">代码块</span> })}
          {btn({ title: '修订痕迹开关', onClick: () => cmd()?.executeToggleTrace(), children: <span className="cde-layout-label">修订</span> })}
        </div>
      </div>

      <div className="cde-body">
        <div
          className="cde-canvas-scroll"
          id={scrollIdRef.current}
          ref={scrollRef}
        >
          <div className="cde-editor-canvas emr-native-canvas" ref={wrapRef} />
        </div>
      </div>

      <DiagnosisPicker
        open={diagnosisOpen}
        onClose={() => setDiagnosisOpen(false)}
        onSelect={items => {
          insertDiagnoses(items.map(item => item.name));
          setDiagnosisOpen(false);
        }}
        title="选择诊断"
        mode="multiple"
      />

      {/* 打印预览 */}
      {previewOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 85, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#f8fafc', borderRadius: 10, width: '78vw', maxWidth: 980, height: '82vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>打印预览 · 共 {previewImages.length} 页</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => {
                  previewImages.forEach((src, idx) => {
                    const a = document.createElement('a');
                    a.href = src;
                    a.download = `${(docName || '文书').replace(/[\\/:*?"<>|]/g, '_')}_第${idx + 1}页.jpg`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                  });
                }} style={{ height: 28, padding: '0 12px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer', fontSize: 12 }}>下载全部图片</button>
                <button type="button" onClick={() => setPreviewOpen(false)} style={{ height: 28, padding: '0 12px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer', fontSize: 12 }}>关闭</button>
                <button type="button" onClick={() => { printImages(previewImages); setPreviewOpen(false); }} style={{ height: 28, padding: '0 14px', borderRadius: 6, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', cursor: 'pointer', fontSize: 12 }}>打印</button>
              </div>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              {previewImages.map((src, idx) => (
                <div key={idx} style={{ background: '#fff', boxShadow: '0 4px 14px rgba(15,23,42,0.12)', width: 560 }}>
                  <img src={src} alt={`第${idx + 1}页`} style={{ display: 'block', width: '100%' }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* 拼写/文字检查结果 */}
      {spellOpen ? (
        <div style={{ position: 'fixed', top: 60, right: 16, zIndex: 79, width: 300, maxHeight: '60vh', overflow: 'auto', background: '#fff', border: '1px solid #dfe4ec', borderRadius: 8, boxShadow: '0 10px 30px rgba(15,23,42,0.18)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderBottom: '1px solid #f1f5f9' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>文字检查结果</span>
            <button type="button" onClick={() => setSpellOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 12, color: '#909399' }}>关闭</button>
          </div>
          {spellItems.length === 0 ? (
            <div style={{ padding: '12px 10px', fontSize: 12, color: '#15803d' }}>没发现重复虚词、连续标点、连续空格。</div>
          ) : (
            spellItems.map(item => (
              <div key={item.label} style={{ padding: '8px 10px', borderBottom: '1px solid #f8fafc' }}>
                <div style={{ fontSize: 12, color: '#b45309', fontWeight: 600 }}>{item.label} · {item.count} 处</div>
                <div style={{ fontSize: 11, color: '#909399', marginTop: 2 }}>{item.hint}</div>
                <button
                  type="button"
                  onClick={() => {
                    cmd()?.executeSearch(item.term);
                    setSpellOpen(false);
                  }}
                  style={{ marginTop: 4, padding: 0, border: 'none', background: 'none', color: '#1d4ed8', fontSize: 11, cursor: 'pointer' }}
                >定位到第一处</button>
              </div>
            ))
          )}
        </div>
      ) : null}

      {/* 已插入下拉控件：改选项 */}
      {ctlOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 16, width: 440, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>修改下拉选项</div>
            {ctlList.length === 0 ? (
              <div style={{ fontSize: 12, color: '#909399', lineHeight: 1.8 }}>正文里还没有下拉控件。先用「下拉」插入一个，再回来改选项。</div>
            ) : (
              <>
                <select
                  value={ctlIndex}
                  onChange={e => {
                    const idx = Number(e.target.value);
                    setCtlIndex(idx);
                    setCtlText(ctlList[idx]?.options?.join('\n') || '');
                  }}
                  style={{ width: '100%', height: 32, border: '1px solid #d5dce8', borderRadius: 6, padding: '0 8px', fontSize: 13, marginBottom: 8 }}
                >
                  {ctlList.map((c, i) => (
                    <option key={c.id || i} value={i}>
                      {`第 ${i + 1} 个下拉（当前值：${c.value || '空'}）`}
                    </option>
                  ))}
                </select>
                <textarea
                  value={ctlText}
                  onChange={e => setCtlText(e.target.value)}
                  rows={6}
                  style={{ width: '100%', border: '1px solid #d5dce8', borderRadius: 6, padding: 8, fontSize: 13, fontFamily: 'inherit' }}
                />
                <div style={{ fontSize: 11, color: '#909399', marginTop: 6 }}>一行一个选项，改完点「应用」，正文里这个下拉的候选项立即更新。</div>
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => setCtlOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>取消</button>
              <button
                type="button"
                disabled={ctlList.length === 0}
                onClick={() => {
                  const target = ctlList[ctlIndex];
                  if (!target?.id) return;
                  const valueSets = ctlText.split('\n').map(s => s.trim()).filter(Boolean).map(v => ({ value: v }));
                  cmd()?.executeSetControlProperties({ id: target.id, properties: { valueSets } } as any);
                  setCtlOpen(false);
                }}
                style={{ height: 30, padding: '0 16px', borderRadius: 6, border: '1px solid #1d4ed8', background: ctlList.length ? '#1d4ed8' : '#c7d2fe', color: '#fff', cursor: ctlList.length ? 'pointer' : 'not-allowed' }}
              >应用</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 图片裁剪：按像素填裁剪框 */}
      {cropOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 16, width: 380, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>裁剪选中图片</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(['x', 'y', 'width', 'height'] as const).map(key => (
                <label key={key} style={{ fontSize: 12, color: '#475467' }}>
                  {{ x: '左边距 X', y: '上边距 Y', width: '裁剪宽', height: '裁剪高' }[key]}
                  <input
                    type="number"
                    value={cropValue[key]}
                    onChange={e => setCropValue(v => ({ ...v, [key]: Number(e.target.value) || 0 }))}
                    style={{ width: '100%', height: 30, border: '1px solid #d5dce8', borderRadius: 6, padding: '0 8px', marginTop: 4 }}
                  />
                </label>
              ))}
            </div>
            <div style={{ fontSize: 11, color: '#909399', marginTop: 8, lineHeight: 1.6 }}>按图片原始像素填写。先点选正文里的图片，再执行裁剪；填 0 表示从该方向裁到边缘。</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => setCropOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>取消</button>
              <button
                type="button"
                onClick={() => {
                  cmd()?.executeSetImageCrop({ ...cropValue } as any);
                  setCropOpen(false);
                }}
                style={{ height: 30, padding: '0 16px', borderRadius: 6, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', cursor: 'pointer' }}
              >裁剪</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 图片大小：按厘米设置宽高（右键菜单也可进入） */}
      {imgSizeOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 16, width: 360, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>设置图片大小（厘米）</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 12, color: '#475467' }}>
                宽（cm）
                <input
                  type="number"
                  step="0.1"
                  value={imgSizeCm.w}
                  onChange={e => setImgSizeCm(v => ({ ...v, w: Number(e.target.value) || 0 }))}
                  style={{ width: '100%', height: 30, border: '1px solid #d5dce8', borderRadius: 6, padding: '0 8px', marginTop: 4 }}
                />
              </label>
              <label style={{ fontSize: 12, color: '#475467' }}>
                高（cm）
                <input
                  type="number"
                  step="0.1"
                  value={imgSizeCm.h}
                  onChange={e => setImgSizeCm(v => ({ ...v, h: Number(e.target.value) || 0 }))}
                  style={{ width: '100%', height: 30, border: '1px solid #d5dce8', borderRadius: 6, padding: '0 8px', marginTop: 4 }}
                />
              </label>
            </div>
            <div style={{ fontSize: 11, color: '#909399', marginTop: 8, lineHeight: 1.6 }}>A4 正文宽约 18cm、高约 24cm。先点选正文里的图片，再设置宽高。</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => setImgSizeOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>取消</button>
              <button type="button" onClick={applyImageSizeCm} style={{ height: 30, padding: '0 16px', borderRadius: 6, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', cursor: 'pointer' }}>应用</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 医学函数选择器：可搜索、可选内置公式、可自定义 */}
      {fnOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, width: 520, maxWidth: '94vw', maxHeight: '86vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid #e5eaf2' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 8 }}>医学公式 / 函数</div>
              <input
                value={fnQuery}
                onChange={(e) => setFnQuery(e.target.value)}
                placeholder="搜索：BMI、体表面积、eGFR、QTc、滴速…"
                style={{ width: '100%', height: 32, border: '1px solid #d5dce8', borderRadius: 6, padding: '0 8px', fontSize: 13 }}
              />
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px', minHeight: 180 }}>
              {visibleFormulas.length === 0 ? (
                <div style={{ padding: 18, textAlign: 'center', color: '#94a3b8', fontSize: 12 }}>没有匹配的内置函数，可在下方自定义</div>
              ) : visibleFormulas.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  onClick={() => {
                    const atEnd = ensureCaret();
                    cmd()?.executeInsertElementList([{ value: ` ${f.formula} ` }] as any);
                    if (atEnd) scrollToBottom();
                    setFnOpen(false);
                    toast.success(`已插入「${f.name}」`);
                  }}
                  style={{ display: 'block', width: '100%', textAlign: 'left', border: '1px solid #e8edf5', background: '#fff', borderRadius: 6, padding: '8px 10px', marginBottom: 6, cursor: 'pointer' }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{f.name}</div>
                  <div style={{ fontSize: 12, color: '#334155', marginTop: 2 }}>{f.formula}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{f.note}</div>
                </button>
              ))}
            </div>
            <div style={{ padding: '10px 16px 14px', borderTop: '1px solid #e5eaf2' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={fnCustom}
                  onChange={(e) => setFnCustom(e.target.value)}
                  placeholder="自定义函数/公式，例如：校正QTc=QT/√RR"
                  style={{ flex: 1, height: 32, border: '1px solid #d5dce8', borderRadius: 6, padding: '0 8px', fontSize: 12 }}
                />
                <button
                  type="button"
                  disabled={!fnCustom.trim()}
                  onClick={() => {
                    const text = fnCustom.trim();
                    if (!text) return;
                    const atEnd = ensureCaret();
                    cmd()?.executeInsertElementList([{ value: ` ${text} ` }] as any);
                    if (atEnd) scrollToBottom();
                    setFnCustom('');
                    setFnOpen(false);
                    toast.success('已插入自定义函数');
                  }}
                  style={{ height: 32, padding: '0 14px', borderRadius: 6, border: '1px solid #1d4ed8', background: fnCustom.trim() ? '#1d4ed8' : '#cbd5e1', color: '#fff', cursor: fnCustom.trim() ? 'pointer' : 'not-allowed' }}
                >插入自定义</button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setFnOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>关闭</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* 水印文字设置 */}
      {wmOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 16, width: 360, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>设置水印文字</div>
            <input
              value={wmText}
              onChange={e => setWmText(e.target.value)}
              placeholder="例如：奶龙国奶蛙市第一人民医院 / 仅供医疗使用"
              style={{ width: '100%', height: 32, border: '1px solid #d5dce8', borderRadius: 6, padding: '0 8px', fontSize: 13 }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => setWmOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>取消</button>
              <button
                type="button"
                onClick={() => {
                  /* 字号按文字长度自动缩放，居中斜排一整条，保证整句水印在一页内完整显示 */
                  const wmData = wmText.trim() || '奶龙国奶蛙市第一人民医院';
                  const wmSize = Math.max(20, Math.min(56, Math.floor((794 * 0.85) / Math.max(1, wmData.length))));
                  cmd()?.executeAddWatermark({ data: wmData, size: wmSize, repeat: false, gap: [24, 24], opacity: 0.3 } as any);
                  setWmOpen(false);
                }}
                style={{ height: 30, padding: '0 16px', borderRadius: 6, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', cursor: 'pointer' }}
              >应用</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 下拉控件选项设置：一行一个选项，可任意增减 */}
      {ddOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 16, width: 420, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>下拉选项（一行一个）</div>
            <div style={{ fontSize: 12, color: '#98a2b3', marginBottom: 8, lineHeight: 1.6 }}>
              插入到当前光标处；请先在正文里点一下要放下拉的位置。增删选项直接改下面每行文字即可。
            </div>
            <textarea
              value={ddText}
              onChange={e => setDdText(e.target.value)}
              rows={6}
              style={{ width: '100%', border: '1px solid #d5dce8', borderRadius: 6, padding: 8, fontSize: 13, fontFamily: 'inherit' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => setDdOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>取消</button>
              <button
                type="button"
                onClick={() => {
                  const inst = editorRef.current as any;
                  const c = inst?.command;
                  const options = ddText
                    .split('\n')
                    .map(s => s.trim())
                    .filter(Boolean)
                    .map((v, i) => ({ value: v, code: String(i + 1) }));
                  if (!c) return;
                  const atEnd = ensureCaret();
                  const controlId = `CD${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
                  const payload = {
                    type: ElementType.CONTROL,
                    value: '',
                    controlId,
                    control: { type: ControlType.SELECT, value: null, placeholder: '请选择', code: '', valueSets: options },
                  } as any;
                  c.executeInsertControl(payload);
                  /* 兜底：万一 insertControl 因锚点类型被拒，再用 insertElementList 直插 */
                  window.setTimeout(() => {
                    try {
                      const list = c.getControlList?.() || [];
                      const ok = list.some((el: any) => el?.controlId === controlId);
                      if (!ok) c.executeInsertElementList?.([payload]);
                    } catch {
                      /* 忽略兜底异常 */
                    }
                  }, 120);
                  if (atEnd) scrollToBottom();
                  setDdOpen(false);
                }}
                style={{ height: 30, padding: '0 16px', borderRadius: 6, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', cursor: 'pointer' }}
              >插入下拉</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 查找替换 */}
      {findOpen ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 16, width: 400, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>查找替换</div>
            <input
              value={findWord}
              onChange={e => setFindWord(e.target.value)}
              placeholder="查找内容"
              style={{ width: '100%', border: '1px solid #d5dce8', borderRadius: 6, padding: '6px 8px', fontSize: 13, marginBottom: 8 }}
            />
            <input
              value={replWord}
              onChange={e => setReplWord(e.target.value)}
              placeholder="替换为（留空表示删除）"
              style={{ width: '100%', border: '1px solid #d5dce8', borderRadius: 6, padding: '6px 8px', fontSize: 13 }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => setFindOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>关闭</button>
              <button
                type="button"
                onClick={() => { const c = editorRef.current?.command; if (!c || !findWord) return; c.executeSearch(findWord); }}
                style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}
              >查找</button>
              <button
                type="button"
                onClick={() => {
                  const c = editorRef.current?.command;
                  if (!c || !findWord) return;
                  /* 搜索是异步的：先建立匹配，等渲染后再替换当前一处 */
                  c.executeSearch(findWord);
                  window.setTimeout(() => { try { c.executeReplace(replWord); } catch { /* 忽略 */ } }, 360);
                }}
                style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', cursor: 'pointer' }}
              >替换当前</button>
              <button
                type="button"
                onClick={() => {
                  const c = editorRef.current?.command;
                  if (!c || !findWord) return;
                  let round = 0;
                  const step = () => {
                    c.executeSearch(findWord);
                    window.setTimeout(() => {
                      let matches: unknown[] = [];
                      try { matches = c.getSearchMatchList?.() || []; } catch { /* 忽略 */ }
                      if (!matches.length || round >= 60) { setFindOpen(false); return; }
                      round += 1;
                      try { c.executeReplace(replWord); } catch { /* 忽略 */ }
                      window.setTimeout(step, 260);
                    }, 320);
                  };
                  step();
                }}
                style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #b91c1c', background: '#b91c1c', color: '#fff', cursor: 'pointer' }}
              >全部替换</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 目录面板：列出所有标题层级，点击跳到该标题 */}
      {catOpen ? (
        <div style={{ position: 'fixed', top: 60, right: 16, zIndex: 79, width: 260, maxHeight: '60vh', overflow: 'auto', background: '#fff', border: '1px solid #dfe4ec', borderRadius: 8, boxShadow: '0 10px 30px rgba(15,23,42,0.18)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderBottom: '1px solid #f1f5f9' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>目录</span>
            <button type="button" onClick={() => setCatOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 12, color: '#909399' }}>关闭</button>
          </div>
          {catItems.length === 0 ? (
            <div style={{ padding: '12px 10px', fontSize: 12, color: '#909399', lineHeight: 1.7 }}>
              文书里还没有标题。先把段落样式设成「标题 1/2/3」，目录会自动生成。
            </div>
          ) : (
            catItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id.startsWith('fb:')) {
                    /* 兜底目录没有 titleId：直接找第 N 页的页面容器，滚到它的顶部 */
                    const sc = scrollRef.current;
                    if (sc) {
                      const pages = sc.querySelectorAll('.ce-page-container');
                      const target = pages[(item.pageNo || 1) - 1] as HTMLElement | undefined;
                      sc.scrollTop = target ? Math.max(0, target.offsetTop - 18) : 0;
                    }
                  } else {
                    cmd()?.executeLocationCatalog(item.id);
                  }
                  setCatOpen(false);
                }}
                style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: 8, textAlign: 'left', padding: `6px 10px 6px ${10 + (item.level - 1) * 14}px`, border: 'none', borderBottom: '1px solid #f8fafc', background: 'none', cursor: 'pointer', fontSize: 12, color: '#344054' }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                {item.pageNo ? <span style={{ flex: '0 0 auto', fontSize: 11, color: '#98a2b3' }}>第 {item.pageNo} 页</span> : null}
              </button>
            ))
          )}
        </div>
      ) : null}

      {/* 手写签名画板 */}
      {signOpen ? (
        <div
          className="cde-sign-mask"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(15,23,42,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onMouseDown={e => {
            if (e.target === e.currentTarget) setSignOpen(false);
          }}
        >
          <div style={{ background: '#fff', borderRadius: 10, padding: 16, width: 700, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 8 }}>手写签名 / 印章</div>
            <canvas
              ref={signCanvasRef}
              width={660}
              height={220}
              style={{ width: '100%', height: 220, border: '1px dashed #cbd5e1', borderRadius: 8, background: '#fff', touchAction: 'none', cursor: 'crosshair' }}
              onPointerDown={signStart}
              onPointerMove={signMove}
              onPointerUp={signEnd}
              onPointerLeave={signEnd}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={signClear} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>清除</button>
              <button type="button" onClick={() => setSignOpen(false)} style={{ height: 30, padding: '0 14px', borderRadius: 6, border: '1px solid #d5dce8', background: '#fff', cursor: 'pointer' }}>取消</button>
              <button type="button" onClick={signConfirm} style={{ height: 30, padding: '0 16px', borderRadius: 6, border: '1px solid #1d4ed8', background: '#1d4ed8', color: '#fff', cursor: 'pointer' }}>插入正文</button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="cde-statusbar">
        <div className="cde-statusbar__left">
          {select({
            value: String(pageNo),
            title: '可见页码',
            width: 76,
            onChange: v => {
              const idx = Number(v) - 1;
              const canvases = wrapRef.current?.querySelectorAll('canvas');
              const target = canvases && canvases[idx] as HTMLCanvasElement | undefined;
              if (target && scrollRef.current) {
                scrollRef.current.scrollTo({ top: target.offsetTop - 24, behavior: 'smooth' });
                setPageNo(Number(v));
              }
            },
            options: Array.from({ length: Math.max(pageTotal, 1) }, (_, i) => ({ value: String(i + 1), label: `第 ${i + 1} 页` })),
          })}
          <span>页码：{pageNo} / {pageTotal}</span>
          <span>字数：{wordCount}</span>
          {btn({ title: '标尺（显示/隐藏）', onClick: () => cmd()?.executeToggleRuler(), children: <span className="cde-layout-label">标尺</span> })}
          <span>{docName || '未命名文书'}</span>
          {savedAt ? <span style={{ color: '#98a2b3' }}>上次保存 {savedAt}</span> : null}
        </div>
        <div className="cde-statusbar__right">
          {/* 官方状态栏的三档页面布局，原样补回 */}
          {btn({ title: '单页', onClick: () => switchLayout('single'), active: layout === 'single', children: <span className="cde-layout-label">单页</span> })}
          {btn({ title: '双页', onClick: () => switchLayout('double'), active: layout === 'double', children: <span className="cde-layout-label">双页</span> })}
          {btn({ title: '连续', onClick: () => switchLayout('continuity'), active: layout === 'continuity', children: <span className="cde-layout-label">连续</span> })}
          <span className="cde-divider" />
          {btn({ title: '缩小', onClick: () => applyZoom(zoom - 10), children: <Minus size={14} /> })}
          <span className="cde-zoom">{zoom}%</span>
          {btn({ title: '放大', onClick: () => applyZoom(zoom + 10), children: <Plus size={14} /> })}
          {btn({ title: '适合宽度', onClick: fitWidth, children: <Expand size={14} /> })}
          {btn({ title: '全屏', onClick: () => setFullscreen(v => !v), children: <Maximize2 size={14} /> })}
          {btn({ title: '打印预览', onClick: openPrintPreview, children: <span className="cde-layout-label">预览</span> })}
          {btn({
            title: '打印',
            onClick: () => {
              if (printImagePages && printImagePages.length) { printImages(printImagePages); return; }
              if (onPrint) { onPrint(); return; }
              window.dispatchEvent(new CustomEvent('emr:canvas-print'));
            },
            children: <Printer size={14} />,
          })}
          {onClose ? btn({ title: '关闭', onClick: onClose, children: <X size={14} /> }) : null}
        </div>
      </div>
    </div>
  );
};

export default CanvasDocEditor;


