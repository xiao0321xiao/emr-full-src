import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { toast } from 'sonner';
import { Save, Printer, Image as ImageIcon, FileText, Trash2, Eye, Edit3 } from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import PatientSelect from '@client/src/components/PatientSelect';
import { formatAge } from '@shared/utils/age';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { escapePrintHtml, printDocument, getPrintSignBlockCss } from './utils/print-utils';
import { useEmrPatientSafe } from './EmrPatientContext';
import * as hisApi from '@client/src/api/his';
import type { HisProgressNote, HisOrder } from '@shared/api.interface';
import hospitalEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { DiagnosisPicker } from '@client/src/components/DiagnosisPicker';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@client/src/components/ui/dialog';
import { useDoctors } from '@client/src/hooks/useDoctors';

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;
const NOTE_TYPE = 'pre_discharge';

type Fields = {
  admitDate: string;
  dischargeDate: string;
  stayDays: string;
  admitStatus: string;
  admitDiag: string;
  course: string;
  dischargeStatus: string;
  dischargeDiag: string;
  advice: string;
  doctor: string;
  signDate: string;
};

const EMPTY: Fields = {
  admitDate: '',
  dischargeDate: '',
  stayDays: '',
  admitStatus: '',
  admitDiag: '',
  course: '',
  dischargeStatus: '',
  dischargeDiag: '',
  advice: '',
  doctor: '',
  signDate: '',
};

function buildContent(f: Fields): string {
  const lines: string[] = [];
  lines.push(`入院日期：${f.admitDate || ''}`);
  lines.push(`出院日期：${f.dischargeDate || ''}`);
  lines.push(`住院天数：${f.stayDays || ''}天`);
  lines.push(`入院诊断：${f.admitDiag || ''}`);
  lines.push(`出院诊断：${f.dischargeDiag || ''}`);
  lines.push('');
  lines.push('入院情况：');
  lines.push(f.admitStatus || '');
  lines.push('');
  lines.push('诊疗经过：');
  lines.push(f.course || '');
  lines.push('');
  lines.push('出院情况：');
  lines.push(f.dischargeStatus || '');
  lines.push('');
  lines.push('出院医嘱：');
  lines.push(f.advice || '');
  lines.push('');
  lines.push(`签名日期：${f.signDate || ''}`);
  return lines.join('\n');
}

function parseContent(content: string): Fields {
  const f: Fields = { ...EMPTY };
  if (!content) return f;
  const get = (label: string) => {
    const m = content.match(new RegExp(`${label}：([^\\n]*)`));
    return m ? m[1].trim() : '';
  };
  f.admitDate = get('入院日期');
  f.dischargeDate = get('出院日期');
  f.stayDays = get('住院天数').replace(/天$/, '');
  f.admitDiag = get('入院诊断');
  f.dischargeDiag = get('出院诊断');
  const sec = (label: string, next?: string) => {
    const start = content.indexOf(`${label}：`);
    if (start < 0) return '';
    const from = start + label.length + 1;
    const end = next ? content.indexOf(`${next}：`, from) : -1;
    return content.slice(from, end > 0 ? end : undefined).trim();
  };
  f.admitStatus = sec('入院情况', '诊疗经过');
  f.course = sec('诊疗经过', '出院情况');
  f.dischargeStatus = sec('出院情况', '出院医嘱');
  f.advice = sec('出院医嘱', '签名日期');
  f.signDate = get('签名日期');
  return f;
}

/* ============ 从入院记录 / 病程记录 / 医嘱自动汇总四段正文 ============ */
function htmlToPlain(input: string): string {
  let s = String(input || '');
  if (!/<\/?[a-zA-Z][^>]*>/.test(s)) return s.replace(/\r\n/g, '\n').trim();
  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  s = s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** 从【主 诉】【现病史】这类整数标题里取一段正文，取不到返回空串 */
function pickSection(text: string, labels: string[]): string {
  for (const label of labels) {
    const idx = text.indexOf(label);
    if (idx < 0) continue;
    const after = text.slice(idx + label.length).replace(/^[：:\s]+/, '');
    const next = after.search(/\n?【[^】\n]{1,12}】/);
    let body = (next >= 0 ? after.slice(0, next) : after).trim();
    body = body.replace(/^[（(]\s*(未填写|无)\s*[)）]$/, '').trim();
    if (body) return body;
  }
  return '';
}

function sentenceSlice(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const stop = cut.search(/[。！？；]/g);
  return stop > 12 ? cut.slice(0, stop + 1) : cut + '…';
}

function dateOfNote(n: HisProgressNote): string {
  const raw = String((n as unknown as { noteTime?: string; signatureTime?: string }).noteTime
    || (n as unknown as { signatureTime?: string }).signatureTime
    || '');
  const m = raw.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  return m ? `${Number(m[2])}月${Number(m[3])}日` : '';
}

interface AutoSummaryInput {
  admissionNote?: HisProgressNote;
  courseNotes: HisProgressNote[];
  orders: Array<{ orderType?: string; orderCategory?: string; content?: string; dosage?: string; frequency?: string; status?: string }>;
  dischargeDiag: string;
}

function buildAutoSummary(src: AutoSummaryInput): Partial<Fields> {
  const admitText = htmlToPlain(src.admissionNote?.content || '');
  const complain = pickSection(admitText, ['【主　诉】', '【主 诉】', '【主诉】', '主　诉', '主诉']);
  const nowIll = pickSection(admitText, ['【现病史】', '现病史']);
  const pastIll = pickSection(admitText, ['【既往史】', '既往史']);
  const special = pickSection(admitText, ['【专科情况】', '【体格检查】', '专科情况']);

  const admitParts: string[] = [];
  if (complain) admitParts.push(`患者因“${sentenceSlice(complain, 60).replace(/[。；;]$/, '')}”入院。`);
  if (nowIll) admitParts.push(`现病史：${sentenceSlice(nowIll, 220)}`);
  if (pastIll) admitParts.push(`既往史：${sentenceSlice(pastIll, 90)}`);
  if (!nowIll && special) admitParts.push(`入院查体：${sentenceSlice(special, 120)}`);

  const courseSorted = src.courseNotes
    .slice()
    .sort((a, b) => String(a.noteTime || '').localeCompare(String(b.noteTime || '')));
  const courseTrail: string[] = [];
  courseSorted.forEach((n) => {
    const text = htmlToPlain(n.content || '');
    const body = pickSection(text, ['【病程记录】', '【查房记录】']) || text;
    const one = sentenceSlice(body, 70);
    if (!one) return;
    const d = dateOfNote(n);
    courseTrail.push(`${d ? d + '：' : ''}${one}`);
  });

  const drugOrders = src.orders.filter((o) => o.orderCategory === 'drug' && o.content && o.status !== 'stopped' && o.status !== 'cancelled');
  const drugLine = drugOrders
    .slice(0, 6)
    .map((o) => `${o.content}${o.dosage ? ' ' + o.dosage : ''}${o.frequency ? ' ' + o.frequency : ''}`)
    .join('；');

  const courseParts: string[] = [];
  courseParts.push('入院后完善血常规、生化、心电图等常规检查，结合精神检查明确诊断。');
  if (drugLine) courseParts.push(`予${drugLine}等药物治疗`);
  if (courseTrail.length) courseParts.push(`病程记录摘要：${courseTrail.slice(-6).join('；')}。`);
  courseParts.push('经治疗病情较入院时改善，经上级医师同意办理出院。');
  const course = courseParts.join('，').replace(/，，/g, '，').replace(/。，/g, '。');

  const lastNote = courseSorted[courseSorted.length - 1];
  const lastText = lastNote ? htmlToPlain(lastNote.content || '') : '';
  const lastBody = pickSection(lastText, ['【病程记录】', '【查房记录】']) || lastText;
  const dischargeStatus = [
    lastBody ? `末次病程（${dateOfNote(lastNote!)}）：${sentenceSlice(lastBody, 160)}` : '',
    '出院时神志清楚，精神可，情绪较入院时平稳，饮食睡眠可，生活自理，无特殊不适。',
  ].filter(Boolean).join('\n');

  const adviceItems: string[] = [];
  if (drugLine) adviceItems.push(`继续按原方案服药：${drugLine}，不得自行停药或减量。`);
  adviceItems.push('规律作息，避免熬夜、劳累及情绪刺激，家属陪同服药并观察病情变化。');
  adviceItems.push('每周门诊复诊一次，如出现情绪明显波动、冲动或自伤观念随时就诊。');
  if (src.dischargeDiag) adviceItems.push(`出院诊断：${src.dischargeDiag}，出院后继续随访治疗。`);
  const advice = adviceItems.map((t, i) => `${i + 1}. ${t}`).join('\n');

  return {
    admitStatus: admitParts.join(''),
    course,
    dischargeStatus,
    advice,
  };
}

function calcDays(admit: string, discharge: string): string {
  if (!admit || !discharge) return '';
  const a = new Date(admit.replace(/-/g, '/'));
  const d = new Date(discharge.replace(/-/g, '/'));
  if (Number.isNaN(a.getTime()) || Number.isNaN(d.getTime())) return '';
  const diff = Math.round((d.getTime() - a.getTime()) / 86400000);
  return diff >= 0 ? String(diff) : '';
}

function cnDate(value: string): string {
  const m = String(value || '').match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}年${m[2]}月${m[3]}日` : (value || '');
}

const HOURS = ["00","01","02","03","04","05","06","07","08","09","10","11","12","13","14","15","16","17","18","19","20","21","22","23"];

function cnDateTime(value: string): string {
  const m = String(value || '').match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2})(?::\d{2})?)?/);
  if (!m) return String(value || '');
  const hh = (m[4] || '09').padStart(2, '0');
  return m[1] + '年' + m[2] + '月' + m[3] + '日 ' + hh + '时';
}

/* ============ 分页（按字数折行估算，屏幕预览 / 打印 / 导出图片共用同一套分页） ============ */
const A4_W = 794;
const A4_H = 1123;
const SHEET_PAD_X = 56;
const SHEET_PAD_Y = 46;
const TEXT_WIDTH = A4_W - SHEET_PAD_X * 2; // 682px
const FULL_CHARS = 45; // 15px 宋体：682 / 15 ≈ 45 个全角字，取 45 保守值
const LINE_H = 29.3; // 15px × 1.95
const FOOT_H = 26;
const HEAD_H = 118; // 院徽行 + 文书名
const BAR_H = 34; // 姓名/病区/床号/住院号
const INFO_H = 108; // 三行两列基本信息（2 列网格，3 行）
const SIGN_H = 96; // 签名区 + 留白

const FIRST_PAGE_LINES = Math.floor((A4_H - SHEET_PAD_Y * 2 - FOOT_H - HEAD_H - BAR_H - INFO_H) / LINE_H); // 25
const NEXT_PAGE_LINES = Math.floor((A4_H - SHEET_PAD_Y * 2 - FOOT_H - HEAD_H - BAR_H) / LINE_H); // 续页重复横线以上全部表头（院徽+院名+文书名+姓名病区床号住院号）
const LAST_PAGE_LINES = Math.floor((A4_H - SHEET_PAD_Y * 2 - FOOT_H - HEAD_H - BAR_H - SIGN_H) / LINE_H); // 末页重复上半表头 + 给签名区留位置

type Seg = { label?: string; text: string };

function charWidth(ch: string): number {
  return /[\x00-\xff]/.test(ch) ? 0.5 : 1;
}

function textWidthEm(text: string): number {
  let w = 0;
  for (const ch of text) w += charWidth(ch);
  return w;
}

function splitByEm(text: string, cap: number): { line: string; rest: string } {
  let w = 0;
  let i = 0;
  while (i < text.length) {
    const cw = charWidth(text[i]);
    if (w + cw > cap + 1e-6) break;
    w += cw;
    i += 1;
  }
  return { line: text.slice(0, i), rest: text.slice(i) };
}

/** 把一段（标题 + 正文）折成逐行片段，供分页使用 */
function wrapSection(title: string, text: string): Seg[] {
  const out: Seg[] = [];
  const raws = toParagraphs(text);
  if (raws.length === 0) {
    out.push({ label: title, text: '' });
    return out;
  }
  let first = true;
  raws.forEach((raw, idx) => {
    let rest = raw;
    let cap = FULL_CHARS - 2 - (idx === 0 ? textWidthEm(title) : 0); // 首行 2 字缩进（+ 标题）
    do {
      const { line, rest: next } = splitByEm(rest, Math.max(cap, 4));
      out.push({ label: first ? title : undefined, text: line });
      first = false;
      rest = next;
      cap = FULL_CHARS;
    } while (rest.length > 0);
  });
  return out;
}

function paginate(lines: Seg[]): Seg[][] {
  const pages: Seg[][] = [];
  let cur: Seg[] = [];
  let cap = FIRST_PAGE_LINES;
  for ( const ln of lines) {
    if (cur.length >= cap) {
      pages.push(cur);
      cur = [];
      cap = NEXT_PAGE_LINES;
    }
    cur.push(ln);
  }
  pages.push(cur);
  // 末页必须给签名区留位置
  const lastIdx = pages.length - 1;
  while (pages[lastIdx].length > LAST_PAGE_LINES) {
    const moved = pages[lastIdx].slice(LAST_PAGE_LINES);
    pages[lastIdx] = pages[lastIdx].slice(0, LAST_PAGE_LINES);
    pages.push(moved);
  }
  if (pages.length === 0) pages.push([]);
  return pages;
}

function buildPages(f: Fields): Seg[][] {
  const lines: Seg[] = [];
  const sections: Array<[string, keyof Fields]> = [
    ['入院情况：', 'admitStatus'],
    ['入院诊断：', 'admitDiag'],
    ['诊疗经过：', 'course'],
    ['出院情况：', 'dischargeStatus'],
    ['出院诊断：', 'dischargeDiag'],
    ['出院医嘱：', 'advice'],
  ];
  sections.forEach(([title, key]) => {
    wrapSection(title, String(f[key] || '')).forEach((s) => lines.push(s));
  });
  return paginate(lines);
}

function toParagraphs(text: string): string[] {
  const out: string[] = [];
  const raw = String(text || '').replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < raw.length; i++) {
    const line = raw[i].trim();
    if (line) out.push(line);
  }
  return out;
}

function paragraphsHtml(text: string): string {
  const parts: string[] = [];
  const paras = toParagraphs(text);
  for (let i = 0; i < paras.length; i++) {
    parts.push(`<div class="dr-text">${escapePrintHtml(paras[i])}</div>`);
  }
  if (parts.length === 0) parts.push('<div class="dr-text">&nbsp;</div>');
  return parts.join('');
}

function splitDiagnosisNames(text: string): string[] {
  if (!text) return [];
  const parts = String(text).split(/[\n；;]/);
  const out: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const name = parts[i].replace(/^\s*\d+\s*[.、,)]?\s*/, '').trim();
    if (name) out.push(name);
  }
  return out;
}

export default function EmrDischargeRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useEmrPatientSafe();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [notes, setNotes] = useState<HisProgressNote[]>([]);
  const [allNotes, setAllNotes] = useState<HisProgressNote[]>([]);
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(false);
  const [signPickerOpen, setSignPickerOpen] = useState(false);
  const [docKeyword, setDocKeyword] = useState('');
  const { doctors } = useDoctors();
  const [diagTarget, setDiagTarget] = useState<'admitDiag' | 'dischargeDiag' | null>(null);
  const [ipd, setIpd] = useState<Record<string, unknown> | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const pageEls = useRef<Array<HTMLDivElement | null>>([]);
  const [pageIdx, setPageIdx] = useState(0);

  const fetchInpatient = async (): Promise<Record<string, unknown> | null> => {
    const pid = patient?.id;
    if (!pid) return null;
    try {
      const res = await hisApi.listInpatients({ page: 1, pageSize: 100, keyword: patient?.name || '' });
      const rows = (res as unknown as { list?: Record<string, unknown>[]; items?: Record<string, unknown>[]; data?: Record<string, unknown>[] });
      const arr = rows.list || rows.items || rows.data || [];
      let hit = arr.find((r) => r.patientId === pid || r.patient_id === pid);
      if (!hit) {
        hit = arr.find((r) => (r.patientName || r.patient_name || r.name) === patient?.name);
      }
      if (!hit && patient?.inpatientNo) {
        hit = arr.find((r) => r.inpatientNo === (patient as unknown as { inpatientNo?: string }).inpatientNo);
      }
      return hit || null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (!patient?.id) {
      setFields(EMPTY);
      setNotes([]);
      setAllNotes([]);
      setOrders([]);
      setEditingId(null);
      return;
    }
    (async () => {
      setLoading(true);
      try {
        const row = await fetchInpatient();
        if (!cancelled) setIpd(row);
        const all = await hisApi.listProgressNotes(patient.id);
        if (cancelled) return;
        setAllNotes(all || []);
        const mine = (all || []).filter((n) => n.noteType === NOTE_TYPE);
        setNotes(mine);
        let ords: HisOrder[] = [];
        try {
          ords = await hisApi.listOrders({ inpatientId: patient.id });
        } catch {
          ords = [];
        }
        if (cancelled) return;
        setOrders(ords);
        const rowAny = row as unknown as {
          admissionDate?: string; dischargeDate?: string; diagnosis?: string; admissionDiagnosis?: string; dischargeDiagnosis?: string;
        } | null;
        const latest = mine[mine.length - 1];
        if (latest) {
          const parsedNow = parseContent(latest.content);
          const admitFix = parsedNow.admitDate || (rowAny?.admissionDate || '').slice(0, 10);
          const disFix = parsedNow.dischargeDate || (rowAny?.dischargeDate || '').slice(0, 10);
          const disDiagNow = parsedNow.dischargeDiag || rowAny?.dischargeDiagnosis || rowAny?.diagnosis || '';
          /* 已存但四段正文有空缺的，用入院记录 / 病程记录 / 医嘱自动补齐空缺段 */
          const autoFill = buildAutoSummary({
            admissionNote: (all || []).find((n) => n.noteType === 'admission'),
            courseNotes: (all || []).filter((n) =>
              ['first_progress', 'daily', 'senior_rounding', 'consultation'].includes(String(n.noteType || '')),
            ),
            orders: ords,
            dischargeDiag: disDiagNow,
          });
          setFields({
            ...parsedNow,
            admitStatus: parsedNow.admitStatus || autoFill.admitStatus || '',
            course: parsedNow.course || autoFill.course || '',
            dischargeStatus: parsedNow.dischargeStatus || autoFill.dischargeStatus || '',
            advice: parsedNow.advice || autoFill.advice || '',
            admitDate: admitFix,
            dischargeDate: disFix,
            stayDays: parsedNow.stayDays || calcDays(admitFix, disFix),
            admitDiag: parsedNow.admitDiag || rowAny?.diagnosis || '',
            dischargeDiag: disDiagNow,
            doctor: latest.doctorName || '',
            signDate: parsedNow.signDate || cnDateTime(disFix),
          });
          setEditingId(latest.id);
        } else {
          const admit = rowAny?.admissionDate || (patient as unknown as { admissionDate?: string }).admissionDate || '';
          const dischargeDate = rowAny?.dischargeDate || (patient as unknown as { dischargeDate?: string }).dischargeDate || '';
          const diag = rowAny?.diagnosis || (patient as unknown as { diagnosis?: string }).diagnosis || '';
          const dischargeDiag = rowAny?.dischargeDiagnosis || diag;
          /* 没有已存出院记录时：四段正文自动从入院记录 / 病程记录 / 医嘱汇总 */
          const auto = buildAutoSummary({
            admissionNote: (all || []).find((n) => n.noteType === 'admission'),
            courseNotes: (all || []).filter((n) =>
              ['first_progress', 'daily', 'senior_rounding', 'consultation'].includes(String(n.noteType || '')),
            ),
            orders: ords,
            dischargeDiag,
          });
          setFields({
            ...EMPTY,
            ...auto,
            admitDate: admit ? admit.slice(0, 10) : '',
            dischargeDate: dischargeDate ? dischargeDate.slice(0, 10) : '',
            stayDays: calcDays(admit, dischargeDate),
            admitDiag: rowAny?.admissionDiagnosis || diag,
            dischargeDiag,
            signDate: cnDateTime(dischargeDate),
          });
          setEditingId(null);
        }
      } catch {
        toast.error('读取出院记录失败');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [patient?.id]);

  const update = (key: keyof Fields, value: string) => {
    setFields((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'admitDate' || key === 'dischargeDate') {
        const days = calcDays(
          key === 'admitDate' ? value : prev.admitDate,
          key === 'dischargeDate' ? value : prev.dischargeDate,
        );
        if (days) next.stayDays = days;
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!patient?.id) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const content = buildContent(fields);
      const noteTime = `${fields.dischargeDate || new Date().toISOString().slice(0, 10)} 09:00`;
      if (editingId) {
        await hisApi.updateProgressNote(editingId, {
          title: '出院记录',
          content,
          doctorName: fields.doctor,
          noteTime,
        });
      } else {
        const { id } = await hisApi.createProgressNote({
          inpatientId: patient.id,
          noteType: NOTE_TYPE,
          title: '出院记录',
          content,
          doctorName: fields.doctor,
          noteTime,
        });
        setEditingId(id);
      }
      const all = await hisApi.listProgressNotes(patient.id);
      setNotes((all || []).filter((n) => n.noteType === NOTE_TYPE));
      toast.success('出院记录已保存');
    } catch {
      toast.error('保存失败，请重试');
    }
  };

  const handleAutoSummary = () => {
    if (!patient?.id) {
      toast.error('请先选择患者');
      return;
    }
    const auto = buildAutoSummary({
      admissionNote: allNotes.find((n) => n.noteType === 'admission'),
      courseNotes: allNotes.filter((n) =>
        ['first_progress', 'daily', 'senior_rounding', 'consultation'].includes(String(n.noteType || '')),
      ),
      orders,
      dischargeDiag: fields.dischargeDiag,
    });
    setFields((prev) => ({
      ...prev,
      admitStatus: prev.admitStatus || auto.admitStatus || '',
      course: prev.course || auto.course || '',
      dischargeStatus: prev.dischargeStatus || auto.dischargeStatus || '',
      advice: prev.advice || auto.advice || '',
    }));
    toast.success('已按入院记录、病程记录与医嘱汇总');
  };

  const handleDelete = async () => {
    if (!editingId) return;
    try {
      await hisApi.deleteProgressNote(editingId);
      setEditingId(null);
      setFields({ ...EMPTY });
      if (patient?.id) {
        const all = await hisApi.listProgressNotes(patient.id);
        setNotes((all || []).filter((n) => n.noteType === NOTE_TYPE));
      }
      toast.success('已删除该份出院记录');
    } catch {
      toast.error('删除失败');
    }
  };

  const pIpd = ipd as unknown as {
    ward?: string; currentDeptName?: string; department?: string;
    bedNo?: string; inpatientNo?: string; dischargeDate?: string; admissionDate?: string;
    diagnosis?: string; dischargeDiagnosis?: string;
  } | null;
  const pDept = pIpd?.currentDeptName || pIpd?.ward || pIpd?.department
    || (patient as unknown as { department?: string })?.department || '';
  const pBed = pIpd?.bedNo || (patient as unknown as { bedNo?: string })?.bedNo || '';
  const pNo = pIpd?.inpatientNo
    || (patient as unknown as { inpatientNo?: string })?.inpatientNo
    || (patient as unknown as { patientNo?: string })?.patientNo
    || '';
  const pAdmit = pIpd?.admissionDate || (patient as unknown as { admissionDate?: string })?.admissionDate || '';
  const pDischarge = pIpd?.dischargeDate || (patient as unknown as { dischargeDate?: string })?.dischargeDate || '';
  const defaultSignDate = (): string => fields.signDate || cnDateTime(fields.dischargeDate);
  const signIso = (): string => {
    const m = String(fields.signDate || '').match(/(\d{4})年(\d{2})月(\d{2})日/);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    const d = String(fields.dischargeDate || '').match(/(\d{4})-(\d{2})-(\d{2})/);
    return d ? d[1] + '-' + d[2] + '-' + d[3] : '';
  };
  const signHour = (): string => {
    const m = String(fields.signDate || '').match(/(\d{4})年\d{1,2}月\d{1,2}日\s*(\d{1,2})时/);
    if (m) return String(m[2]).padStart(2, '0');
    const t = String(fields.dischargeDate || '').match(/[T ](\d{1,2}):\d{2}/);
    return t ? String(t[1]).padStart(2, '0') : '09';
  };
  const setSignDateTime = (iso: string, hh: string) => {
    const m = String(iso || '').match(/(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return;
    update('signDate', m[1] + '年' + m[2] + '月' + m[3] + '日 ' + String(hh || '09').padStart(2, '0') + '时');
  };

  /* 打印 HTML：与页内文书同一版心、同一字号、同一间距 */
  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;

    const bar: string[] = [];
    bar.push('<div class="dr-bar">');
    bar.push(`<span>姓名：${escapePrintHtml(patient?.name || '')}</span>`);
    bar.push(`<span>病区：${escapePrintHtml(pDept)}</span>`);
    bar.push(`<span>床号：${escapePrintHtml(pBed)}</span>`);
    bar.push(`<span>住院号：${escapePrintHtml(pNo)}</span>`);
    bar.push('</div>');

    const head: string[] = [];
    head.push('<div class="dr-head">');
    head.push('<div class="dr-emblem-row">');
    head.push(`<img class="dr-emblem" src="${hospitalEmblem}" alt="" />`);
    head.push('<div class="dr-h-text">');
    head.push(`<div class="dr-h-name">${escapePrintHtml(hName)}</div>`);
    head.push(`<div class="dr-h-en">${escapePrintHtml(hEn)}</div>`);
    head.push('</div>');
    head.push('</div>');
    head.push('<div class="dr-title">出 院 记 录</div>');
    head.push('</div>');

    const info: string[] = [];
    info.push('<div class="dr-info-grid">');
    info.push(`<div class="dr-cell">姓名：${escapePrintHtml(patient?.name || '')}</div>`);
    info.push(`<div class="dr-cell">入院日期：${escapePrintHtml(cnDate(fields.admitDate))}</div>`);
    info.push(`<div class="dr-cell">性别：${escapePrintHtml(patient?.gender || '')}</div>`);
    info.push(`<div class="dr-cell">出院日期：${escapePrintHtml(cnDate(fields.dischargeDate))}</div>`);
    info.push(`<div class="dr-cell">年龄：${escapePrintHtml(patient?.age ?? '')}</div>`);
    info.push(`<div class="dr-cell">住院天数：${escapePrintHtml(fields.stayDays)}</div>`);
    info.push('</div>');

    const sign: string[] = [];
    sign.push('<div class="dr-sign"><div class="dr-sign-box">');
    sign.push('<div class="dr-sign-line dr-sign-line1"><span>医生签名：</span>');
    sign.push(`<span>${escapePrintHtml(fields.doctor || '　')}</span>`);
    sign.push('</div>');
    sign.push(`<div class="dr-sign-line dr-sign-line2">${escapePrintHtml(fields.signDate || cnDateTime(fields.dischargeDate))}</div>`);
    sign.push('</div></div>');

    const css: string[] = [];
    css.push('@page { size: A4 portrait; margin: 0; }');
    css.push('body{font-family:"SimSun","宋体",Georgia,serif;font-size:15px;line-height:1.85;color:#000;margin:0;padding:0;}');
    css.push(`.dr-sheet{width:${A4_W}px;height:${A4_H}px;padding:${SHEET_PAD_Y}px ${SHEET_PAD_X}px;box-sizing:border-box;position:relative;overflow:hidden;page-break-after:always;break-after:page;background:#fff;}`);
    css.push('.dr-sheet:last-child{page-break-after:auto;break-after:auto;}');
    css.push('.dr-foot{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:12px;color:#000;}');
    css.push('.dr-head{margin:0;}');
    css.push('.dr-emblem-row{display:flex;align-items:center;justify-content:center;gap:14px;}');
    css.push('.dr-emblem{width:64px;height:64px;border-radius:50%;object-fit:cover;flex:none;}');
    css.push('.dr-h-text{display:inline-block;}');
    css.push('.dr-h-name{font-size:32px;font-weight:700;letter-spacing:1px;font-family:"SimHei","黑体",sans-serif;text-align:left;white-space:nowrap;line-height:1.08;}');
    css.push('.dr-h-en{font-size:15px;margin-top:0;line-height:1.1;font-family:"Times New Roman",serif;text-align:justify;text-align-last:justify;width:100%;letter-spacing:.5px;}');
    css.push('.dr-title{text-align:center;font-size:21px;font-weight:700;letter-spacing:.1em;margin:10px 0 2mm;font-family:"SimHei","黑体",sans-serif;}');
    css.push('.dr-bar{font-size:15px;line-height:2;padding:0 0 1mm;border-bottom:1.5px solid #000;display:flex;justify-content:space-between;align-items:flex-end;gap:10mm;}');
    css.push('.dr-info-grid{margin:2mm 0;font-size:15px;line-height:2;display:grid;grid-template-columns:1fr 1fr;column-gap:10mm;}');
    css.push('.dr-cell{white-space:nowrap;}');
    css.push('.dr-info-row{display:flex;justify-content:space-between;gap:10mm;}');
    css.push(`.dr-line{text-indent:0;text-align:left;margin:0;font-size:15px;line-height:${LINE_H}px;white-space:nowrap;overflow:visible;}`);
    css.push('.dr-para-label{font-weight:700;}');
    css.push('.dr-sign{margin-top:6mm;padding-right:8%;text-align:right;font-size:15px;line-height:2;}');
    css.push('.dr-sign-box{display:inline-block;vertical-align:top;}');
    css.push('.dr-sign-line1{text-align:right;white-space:nowrap;}');
    css.push('.dr-sign-line2{text-align:center;white-space:nowrap;}');
    css.push('.dr-sign-img{height:24px;vertical-align:-5px;margin-left:0;}');
    css.push(getPrintSignBlockCss());
    css.push('body,*{-webkit-print-color-adjust:exact;print-color-adjust:exact;}');

    const pages = buildPages(fields);
    const linesHtml = (segs: Seg[]): string => {
      const parts: string[] = [];
      segs.forEach((s) => {
        parts.push('<div class="dr-line" style="text-indent:' + (s.label ? '2em' : '0') + '">');
        if (s.label) parts.push(`<span class="dr-para-label">${escapePrintHtml(s.label)}</span>`);
        parts.push(escapePrintHtml(s.text) + '</div>');
      });
      return parts.join('');
    };

    const html: string[] = [];
    html.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>出院记录</title>');
    html.push(`<style>${css.join('')}</style></head><body>`);
    pages.forEach((segs, i) => {
      html.push('<div class="dr-sheet">');
      html.push(head.join(''));
      html.push(bar.join(''));
      if (i === 0) html.push(info.join(''));
      html.push(linesHtml(segs));
      if (i === pages.length - 1) html.push(sign.join(''));
      html.push(`<div class="dr-foot">第 ${i + 1} 页　共 ${pages.length} 页</div>`);
      html.push('</div>');
    });
    html.push('</body></html>');
    return html.join('');
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '出院记录');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    if (!doc) { document.body.removeChild(iframe); return; }
    doc.open(); doc.write(html); doc.close();
    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => exportA4PagedImages(body, { fileName: '出院记录' }))
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };
    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  const grow = (e: FormEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget;
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight}px`;
  };

  const inputStyle: CSSProperties = {
    width: '100%',
    resize: 'none',
    overflow: 'hidden',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    padding: 0,
    margin: 0,
    fontFamily: '"SimSun","宋体",serif',
    fontSize: '15px',
    lineHeight: 1.85,
    color: '#000',
  };

  const secStyle: CSSProperties = {
    textIndent: '2em',
    textAlign: 'left',
    minHeight: '1.85em',
    margin: 0,
    fontSize: '15px',
    lineHeight: 1.85,
    whiteSpace: 'pre-wrap',
  };

  const renderText = (key: keyof Fields, placeholder: string) => {
    if (preview) return <div style={secStyle}>{fields[key] || '　'}</div>;
    return (
      <textarea
        value={fields[key]}
        onChange={(e) => update(key, e.target.value)}
        onInput={grow}
        rows={1}
        placeholder={placeholder}
        style={{ ...inputStyle, textIndent: '2em', textAlign: 'left' }}
      />
    );
  };

  /* 正文段落：标题与内容同一行紧贴，换行后不再缩进 */
  const para = (key: keyof Fields, title: string, placeholder: string) => {
    if (preview) {
      return (
        <div style={{ marginTop: '2px', fontSize: '15px', lineHeight: 1.95, textAlign: 'left', textIndent: '2em' }}>
          <span style={{ fontWeight: 700 }}>{title}</span>
          <span style={{ whiteSpace: 'pre-wrap' }}>{fields[key] || '　'}</span>
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', marginTop: '2px', marginLeft: '2em' }}>
        <span style={{ flex: '0 0 auto', fontWeight: 700, fontSize: '15px', lineHeight: 1.85, whiteSpace: 'nowrap' }}>{title}</span>
        <textarea
          value={fields[key]}
          onChange={(e) => update(key, e.target.value)}
          onInput={grow}
          rows={1}
          placeholder={placeholder}
          style={{ ...inputStyle, flex: '1 1 auto', textAlign: 'left' }}
        />
      </div>
    );
  };

  const label = (text: string) => (
    <div style={{ fontWeight: 700, fontSize: '15px', textIndent: '2em', lineHeight: 1.95, marginTop: '4px' }}>{text}</div>
  );

  const singleLine = (key: keyof Fields, placeholder: string) => {
    if (preview) return <span>{fields[key] || '　'}</span>;
    return (
      <textarea
        value={fields[key]}
        onChange={(e) => update(key, e.target.value)}
        onInput={grow}
        rows={1}
        placeholder={placeholder}
        style={{ ...inputStyle, display: 'inline-block', width: 'auto', minWidth: '10ch' }}
      />
    );
  };

  /* 载入已存记录 / 切换患者后，文本框要按内容重新撑开，否则长文被裁成一行看不见 */
  const autoGrowAll = () => {
    const root = sheetRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLTextAreaElement>('textarea').forEach((t) => {
      t.style.height = 'auto';
      t.style.height = `${t.scrollHeight}px`;
    });
  };

  useEffect(() => {
    if (preview) return;
    const id = window.setTimeout(autoGrowAll, 0);
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => autoGrowAll()).catch(() => undefined);
    }
    return () => window.clearTimeout(id);
  }, [fields, preview, patient?.id]);

  const pages = buildPages(fields);

  const goPage = (idx: number) => {
    const total = pages.length;
    const target = Math.min(Math.max(idx, 0), total - 1);
    setPageIdx(target);
    const box = previewRef.current;
    const el = pageEls.current[target];
    if (box && el) {
      box.scrollTop = el.offsetTop - 16;
    }
  };

  useEffect(() => {
    setPageIdx(0);
    if (previewRef.current) previewRef.current.scrollTop = 0;
  }, [preview, patient?.id, pages.length]);

  const sheetStyle: CSSProperties = {
    width: `${A4_W}px`,
    minWidth: `${A4_W}px`,
    maxWidth: `${A4_W}px`,
    minHeight: `${A4_H}px`,
    padding: `${SHEET_PAD_Y}px ${SHEET_PAD_X}px`,
    boxSizing: 'border-box',
    position: 'relative',
    fontFamily: '"SimSun","宋体",serif',
    color: '#000',
    fontSize: '15px',
    lineHeight: 1.85,
    background: '#fff',
  };

  const headJsx = (
    <div className="dr-screen-head" style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <img
          src={hospitalEmblem}
          alt="院徽"
          style={{ width: '64px', height: '64px', flex: '0 0 auto', borderRadius: '50%', objectFit: 'cover' }}
        />
        <div style={{ display: 'inline-block' }}>
          <div style={{ fontSize: '32px', fontWeight: 700, fontFamily: '"SimHei","黑体",sans-serif', letterSpacing: '1px', textAlign: 'left', whiteSpace: 'nowrap', lineHeight: 1.08 }}>
            {hospitalName || HOSPITAL_NAME}
          </div>
          <div style={{ fontSize: '15px', fontFamily: "Georgia,'Times New Roman',serif", width: '100%', textAlign: 'justify', textAlignLast: 'justify', marginTop: 0, lineHeight: 1.1 }}>
            {hospitalEnName || HOSPITAL_EN}
          </div>
        </div>
      </div>
      <div style={{ fontSize: '21px', fontWeight: 700, letterSpacing: '0.1em', marginTop: '10px', marginBottom: '8px', fontFamily: '"SimHei","黑体",sans-serif' }}>
        出 院 记 录
      </div>
    </div>
  );

  const barJsx = (
    <div style={{ borderBottom: '1.5px solid #000', paddingBottom: '4px', fontSize: '15px', lineHeight: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '10px' }}>
      <span>姓名：{patient?.name || '　'}</span>
      <span>病区：{pDept || '　'}</span>
      <span>床号：{pBed || '　'}</span>
      <span>住院号：{pNo || '　'}</span>
    </div>
  );

  const infoJsx = (
    <div style={{ marginTop: '8px', fontSize: '15px', lineHeight: 2 }}>
      <div style={{ display: 'flex' }}>
        <div style={{ flex: 1 }}>姓名：{patient?.name || '　'}</div>
        <div style={{ flex: 1 }}>入院日期：{cnDate(fields.admitDate) || '　'}</div>
      </div>
      <div style={{ display: 'flex' }}>
        <div style={{ flex: 1 }}>性别：{patient?.gender || '　'}</div>
        <div style={{ flex: 1 }}>出院日期：{cnDate(fields.dischargeDate) || '　'}</div>
      </div>
      <div style={{ display: 'flex' }}>
        <div style={{ flex: 1 }}>年龄：{patient?.age ?? '　'}</div>
        <div style={{ flex: 1 }}>住院天数：{fields.stayDays || '　'}</div>
      </div>
    </div>
  );

  const signJsx = (
    <div style={{ marginTop: '26px', textAlign: 'right', paddingRight: '8%', fontSize: '15px', lineHeight: 2 }}>
      <div style={{ display: 'inline-block', verticalAlign: 'top' }}>
        <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
          <span>医生签名：</span>
          {preview ? (
            <span>{fields.doctor || '　'}</span>
          ) : (
            <textarea
              value={fields.doctor}
              onChange={(e) => update('doctor', e.target.value)}
              onInput={grow}
              rows={1}
              placeholder="如：乐漂"
              style={{ ...inputStyle, display: 'inline-block', width: '6ch', textAlign: 'left', verticalAlign: 'bottom' }}
            />
          )}
        </div>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          {preview ? (
            <span>{fields.signDate || defaultSignDate() || '　'}</span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <input
                type="date"
                value={signIso()}
                onChange={(e) => setSignDateTime(e.target.value, signHour())}
                style={{ ...inputStyle, width: '13ch', textAlign: 'center' }}
              />
              <select
                value={signHour()}
                onChange={(e) => setSignDateTime(signIso(), e.target.value)}
                style={{ ...inputStyle, width: '5ch', textAlign: 'center' }}
              >
                {HOURS.map((h) => <option value={h} key={h}>{h}</option>)}
              </select>
              <span>时</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <Card>
        <CardContent className="py-3 px-4">
          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-sm">
                  出院记录
                  <Badge variant="outline" className="ml-2 bg-indigo-50 text-indigo-700 border-0">
                    本次住院 · 共 {notes.length} 份
                  </Badge>
                </div>
                <div className="text-xs text-slate-500">
                  {patient ? `${patient.name} · ${patient.gender || '-'} · ${formatAge(patient.age)} · ${pDept || '-'}` : '请先选择患者'}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-52">
                <PatientSelect value={patient?.id} onChange={(p: Patient | null) => setPatient(p)} placeholder="选择患者" />
              </div>
              <Button variant="outline" size="sm" onClick={() => setDiagTarget('admitDiag')} disabled={!patient}>
                选入院诊断
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDiagTarget('dischargeDiag')} disabled={!patient}>
                选出院诊断
              </Button>
              <Button variant="outline" size="sm" onClick={() => setSignPickerOpen(true)} disabled={!patient}>
                医师签名{fields.doctor ? `：${fields.doctor}` : ''}
              </Button>
              <Button variant="outline" size="sm" onClick={handleAutoSummary} disabled={!patient}>
                从病程汇总
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPreview((v) => !v)}>
                {preview ? <Edit3 className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                {preview ? '编辑' : '预览'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleSave} disabled={loading || !patient}>
                <Save className="w-4 h-4 mr-1" />保存
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint} disabled={!patient}>
                <Printer className="w-4 h-4 mr-1" />打印
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportImage} disabled={!patient}>
                <ImageIcon className="w-4 h-4 mr-1" />导出图片
              </Button>
              {editingId && (
                <Button variant="outline" size="sm" className="text-red-600" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-1" />删除
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {preview ? (
        <div className="rounded border border-slate-200 bg-slate-100 p-3">
          {pages.length > 1 && (
            <div className="flex items-center justify-end gap-2 pb-2 print:hidden">
              <Button size="sm" variant="outline" onClick={() => goPage(pageIdx - 1)} disabled={pageIdx <= 0}>
                上一页
              </Button>
              <span className="text-xs text-slate-600">第 {pageIdx + 1} / {pages.length} 页</span>
              <Button size="sm" variant="outline" onClick={() => goPage(pageIdx + 1)} disabled={pageIdx >= pages.length - 1}>
                下一页
              </Button>
            </div>
          )}
          <div
            ref={previewRef}
            className="overflow-y-auto overflow-x-auto"
            style={{ maxHeight: 'calc(100vh - 250px)' }}
          >
          <div className="flex flex-col items-center gap-4">
            {pages.map((segs, pi) => (
              <div
                key={pi}
                ref={(el) => { pageEls.current[pi] = el; }}
                className="bg-white shadow-sm"
                style={sheetStyle}
              >
                {headJsx}
                {barJsx}
                {pi === 0 ? infoJsx : null}
                <div>
                  {segs.map((s, si) => (
                    <div
                      key={si}
                      style={{
                        textIndent: s.label ? '2em' : 0,
                        fontSize: '15px',
                        lineHeight: `${LINE_H}px`,
                        whiteSpace: 'nowrap',
                        overflow: 'visible',
                        textAlign: 'left',
                      }}
                    >
                      {s.label ? <span style={{ fontWeight: 700 }}>{s.label}</span> : null}
                      <span>{s.text}</span>
                    </div>
                  ))}
                </div>
                {pi === pages.length - 1 ? signJsx : null}
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: '16px', textAlign: 'center', fontSize: '12px', color: '#000' }}>
                  第 {pi + 1} 页　共 {pages.length} 页
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>
      ) : (
      <div className="overflow-auto rounded border border-slate-200 bg-slate-100 p-3" style={{ maxHeight: 'calc(100vh - 250px)' }}>
        <div
          ref={sheetRef}
          className="flex flex-col bg-white shadow-sm"
          style={{
            width: '794px',
            minWidth: '794px',
            maxWidth: '794px',
            margin: '0 auto',
            flex: '0 0 auto',
            minHeight: '1123px',
            padding: '46px 56px 46px',
            boxSizing: 'border-box',
            position: 'relative',
            fontFamily: '"SimSun","宋体",serif',
            color: '#000',
            fontSize: '15px',
            lineHeight: 1.85,
          }}
        >
          {headJsx}

          {barJsx}
          {infoJsx}

          {/* 正文六段：标题与内容同行 */}
          {para('admitStatus', '入院情况：', '请输入入院情况（主诉、现病史、既往史、查体等）')}
          {para('admitDiag', '入院诊断：', '请输入入院诊断')}
          {para('course', '诊疗经过：', '请输入诊疗经过（检查结果、用药调整、治疗过程）')}
          {para('dischargeStatus', '出院情况：', '请输入出院情况（病情转归、精神检查、查体）')}
          {para('dischargeDiag', '出院诊断：', '请输入出院诊断')}
          {para('advice', '出院医嘱：', '请输入出院医嘱（带药、复诊、注意事项）')}

          {signJsx}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: '16px', textAlign: 'center', fontSize: '12px', color: '#000' }}>
            第 1 页　共 {pages.length} 页
          </div>
        </div>
      </div>
      )}

      {notes.length > 0 && (
        <Card>
          <CardContent className="py-2 px-4">
            <div className="text-xs text-slate-500 mb-1">该患者已保存的出院记录</div>
            <div className="divide-y divide-slate-100">
              {notes.map((n) => (
                <button
                  key={n.id}
                  className={`w-full text-left px-2 py-2 text-sm hover:bg-slate-50 rounded ${editingId === n.id ? 'bg-indigo-50/60' : ''}`}
                  onClick={() => {
                    setFields({ ...parseContent(n.content), doctor: n.doctorName || '' });
                    setEditingId(n.id);
                  }}
                >
                  <span className="text-slate-500 mr-3">{n.noteTime}</span>
                  <span className="font-medium text-slate-800">{n.title}</span>
                  <span className="text-slate-400 ml-3">{n.doctorName || ''}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      <Dialog open={signPickerOpen} onOpenChange={setSignPickerOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>选择医师签名</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                value={docKeyword}
                onChange={(e) => setDocKeyword(e.target.value)}
                placeholder="输入姓名或科室筛选"
                className="h-9 w-full rounded border border-slate-300 px-3 text-sm"
              />
              <Button variant="outline" size="sm" onClick={() => { update('doctor', ''); setSignPickerOpen(false); }}>
                清除签名
              </Button>
            </div>
            <div className="max-h-[52vh] overflow-y-auto divide-y divide-slate-100 rounded border border-slate-200">
              {doctors
                .filter((d) => {
                  const kw = docKeyword.trim();
                  if (!kw) return true;
                  const depts = d.departments?.length ? d.departments : [d.department || ''];
                  return d.name.includes(kw) || depts.some((dp) => (dp || '').includes(kw));
                })
                .map((d) => (
                  <button
                    key={d.id || d.name}
                    type="button"
                    onClick={() => { update('doctor', d.name); setSignPickerOpen(false); }}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50 ${fields.doctor === d.name ? 'bg-indigo-50' : ''}`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{d.name}</span>
                      <span className="text-xs text-slate-500">{[d.title, (d.departments?.length ? d.departments.join('、') : d.department)].filter(Boolean).join(' · ')}</span>
                    </span>
                    {d.signatureData ? <img src={d.signatureData} alt="" style={{ height: 22 }} /> : <span className="text-xs text-slate-400">无签名图</span>}
                  </button>
                ))}
              {doctors.length === 0 && <div className="px-3 py-6 text-center text-sm text-slate-500">医师库为空</div>}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <DiagnosisPicker
        open={diagTarget !== null}
        onClose={() => setDiagTarget(null)}
        mode="multiple"
        title={diagTarget === 'admitDiag' ? '选择入院诊断' : '选择出院诊断'}
        selectedNames={diagTarget ? splitDiagnosisNames(fields[diagTarget]) : []}
        onSelect={(items) => {
          const names = items.map((it) => it.name).filter(Boolean);
          if (diagTarget && names.length) {
            const lines: string[] = [];
            for (let i = 0; i < names.length; i++) {
              lines.push(`${i + 1}、${names[i]}`);
            }
            update(diagTarget, lines.join('\n'));
          }
          setDiagTarget(null);
        }}
      />
    </div>
  );
}