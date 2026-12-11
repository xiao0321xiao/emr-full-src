import { useState, useEffect, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { useNavigate } from 'react-router-dom';
import { formatPatientLine, deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { toast } from 'sonner';
import {
  Printer,
  Image as ImageIcon,
  ArrowLeft,
  BookOpen,
  Edit3,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@client/src/components/ui/select';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { type Patient } from '@client/src/data/patients';
import { useEmrPatient } from './EmrPatientContext';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument, getPrintSignBlockCss, buildPrintInfoBar } from './utils/print-utils';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';

// ============== 类型定义 ==============

interface UnifiedCourseNote {
  id: string;
  type:
    | 'first-course'
    | 'daily'
    | 'attending-rounds'
    | 'director-rounds'
    | 'postop'
    | 'preop'
    | 'discussion';
  typeLabel: string;
  datetime: string;
  content: string;
  firstCourseStructure?: {
    caseFeatures: string;
    preliminaryDiagnosis: string;
    diagnosticBasis: string;
    differentialDiagnosis: string;
    caseType: string;
    treatmentPlan: string;
  };
  signers: Array<{ name: string; title?: string }>;
  /** 该患者还没有首次病程记录时补一个空位，避免合并成册直接漏掉这一页 */
  missingFirst?: boolean;
}

interface FirstCourseNoteRaw {
  id: string;
  date: string;
  doctor: string;
  type: string;
  content: string;
  signatureTime?: string;
}

interface DailyCourseNoteRaw {
  id: string;
  date: string;
  doctor: string;
  type: '病程记录' | '主治医师查房' | '主任查房';
  content: string;
  signatureTime?: string;
}

interface RoundsRecordRaw {
  id: string;
  date: string;
  doctor: string;
  level: '主任医师' | '副主任医师' | '主治医师';
  content: string;
  signed: boolean;
  signatureTime?: string;
}

// ============== Hook：合并多源病程数据 ==============

/** 首次病程是每份合并成册的第一页。没有真实记录时保留一个空位并明确提示补录，
 *  不能直接把整页吞掉，否则打印出来就像这份病历从来没写过首次病程。 */
function ensureFirstCoursePage(
  notes: UnifiedCourseNote[],
  patient: Patient | null,
): UnifiedCourseNote[] {
  if (notes.some((n) => n.type === 'first-course')) return notes;
  return [
    {
      id: '__missing-first-course__',
      type: 'first-course',
      typeLabel: '首次病程记录',
      datetime: patient?.admissionDate || '',
      content: '',
      signers: [],
      missingFirst: true,
    },
    ...notes,
  ];
}

function useUnifiedCourseNotes(patientId: string | undefined, patient: Patient | null, refreshKey: number): UnifiedCourseNote[] {
  const [notes, setNotes] = useState<UnifiedCourseNote[]>([]);

  useEffect(() => {
    if (!patientId) {
      setNotes([]);
      return;
    }

    let cancelled = false;

    const loadLocal = (): UnifiedCourseNote[] => {
      const result: UnifiedCourseNote[] = [];

      // 1. 首次病程记录
      try {
        const fcKey = `emr_first_course_${patientId}`;
        const fcRaw = localStorage.getItem(fcKey);
        if (fcRaw) {
          const fcParsed = JSON.parse(fcRaw);
          const fcList: FirstCourseNoteRaw[] = Array.isArray(fcParsed)
            ? fcParsed
            : fcParsed.notes || [];
          for (const note of fcList) {
            result.push({
              id: note.id,
              type: 'first-course',
              typeLabel: '首次病程记录',
              datetime: note.date,
              content: note.content,
              signers: [{ name: note.doctor }],
            });
          }
        }
      } catch {
        // ignore
      }

      // 2. 日常病程记录
      try {
        const dcKey = `emr_daily_course_${patientId}`;
        const dcRaw = localStorage.getItem(dcKey);
        if (dcRaw) {
          const dcParsed = JSON.parse(dcRaw);
          const dcList: DailyCourseNoteRaw[] = Array.isArray(dcParsed)
            ? dcParsed
            : dcParsed.notes || [];
          for (const note of dcList) {
            let noteType: UnifiedCourseNote['type'] = 'daily';
            let noteLabel = '日常病程记录';
            if (note.type === '主任查房') {
              noteType = 'director-rounds';
              noteLabel = '主任查房记录';
            } else if (note.type === '主治医师查房') {
              noteType = 'attending-rounds';
              noteLabel = '主治医师查房记录';
            }
            result.push({
              id: note.id,
              type: noteType,
              typeLabel: noteLabel,
              datetime: note.date,
              content: note.content,
              signers: [{ name: note.doctor }],
            });
          }
        }
      } catch {
        // ignore
      }

      // 3. 查房记录
      try {
        const rdKey = `emr_rounds_${patientId}`;
        const rdRaw = localStorage.getItem(rdKey);
        if (rdRaw) {
          const rdParsed = JSON.parse(rdRaw);
          const rdList: RoundsRecordRaw[] = Array.isArray(rdParsed)
            ? rdParsed
            : rdParsed.records || [];
          for (const record of rdList) {
            let rdType: UnifiedCourseNote['type'] = 'attending-rounds';
            let rdLabel = '主治医师查房记录';
            if (record.level === '主任医师' || record.level === '副主任医师') {
              rdType = 'director-rounds';
              rdLabel = `${record.level}查房记录`;
            } else {
              rdLabel = `${record.level}查房记录`;
            }
            result.push({
              id: record.id,
              type: rdType,
              typeLabel: rdLabel,
              datetime: record.date,
              content: record.content,
              signers: [{ name: record.doctor, title: record.level }],
            });
          }
        }
      } catch {
        // ignore
      }

      return result;
    };

    const localNotes = loadLocal();

    // 按时间升序排列
    localNotes.sort((a, b) => {
      const ta = new Date(a.datetime.replace(/\//g, '-')).getTime();
      const tb = new Date(b.datetime.replace(/\//g, '-')).getTime();
      if (!Number.isNaN(ta) && !Number.isNaN(tb)) return ta - tb;
      return a.datetime.localeCompare(b.datetime);
    });

    setNotes(ensureFirstCoursePage(localNotes, patient));

    // 住院号/patientType 字段可能缺失（如黄昕柔），只要选了患者就拉后端，
    // 否则本地没有缓存时会错误显示“共 0 条”。
    if (patientId) {
      let cancelled2 = false;
      (async () => {
        try {
          const allNotes = await hisApi.listProgressNotes(patientId);
          if (cancelled2) return;
          const backendResult: UnifiedCourseNote[] = [];
          for (const n of allNotes) {
            let noteType: UnifiedCourseNote['type'] = 'daily';
            let noteLabel = '日常病程记录';
            if (n.noteType === 'first_progress') {
              noteType = 'first-course';
              noteLabel = '首次病程记录';
            } else if (n.noteType === 'senior_rounding') {
              noteType = 'director-rounds';
              noteLabel = '主任医师查房记录';
            } else if (n.noteType === 'admission') {
              continue;  // 入院记录单独页面展示
            }
            backendResult.push({
              id: n.id,
              type: noteType,
              typeLabel: noteLabel,
              datetime: n.noteTime || '',
              content: n.content || '',
              signers: n.doctorName ? [{ name: n.doctorName }] : [],
            });
          }
          backendResult.sort((a, b) => {
            const ta = new Date(a.datetime.replace(/\//g, '-')).getTime();
            const tb = new Date(b.datetime.replace(/\//g, '-')).getTime();
            if (!Number.isNaN(ta) && !Number.isNaN(tb)) return ta - tb;
            return a.datetime.localeCompare(b.datetime);
          });
          if (!cancelled2 && backendResult.length > 0) {
            // 后端记录为准，同时保留只存在本地的文书，避免本地有缓存时漏拉后端病程
            const backendIds = new Set(backendResult.map((n) => n.id));
            const merged = [
              ...backendResult,
              ...localNotes.filter(
                (n) => !backendIds.has(n.id) &&
                  !backendResult.some((b) => b.datetime === n.datetime && b.content === n.content),
              ),
            ];
            merged.sort((a, b) => {
              const ta = new Date(a.datetime.replace(/\//g, '-')).getTime();
              const tb = new Date(b.datetime.replace(/\//g, '-')).getTime();
              if (!Number.isNaN(ta) && !Number.isNaN(tb)) return ta - tb;
              return a.datetime.localeCompare(b.datetime);
            });
            setNotes(ensureFirstCoursePage(merged, patient));
          }
        } catch (err) {
          logger.warn('CourseRecord 从后端加载病程记录失败', err);
        }
      })();
      return () => { cancelled2 = true; };
    }

    return () => { cancelled = true; };
  }, [patientId, patient, refreshKey]);

  return notes;
}

// ============== HTML 构建工具 ==============

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatContentLines(content: string): string {
  if (!content) return '';
  return escapeHtml(content)
    .split('\n')
    .map((line) => `<p class="cr-paragraph">${line || '&nbsp;'}</p>`)
    .join('');
}

function buildFirstCourseStructureHtml(note: UnifiedCourseNote): string {
  if (!note.firstCourseStructure) {
    return formatContentLines(note.content);
  }
  const s = note.firstCourseStructure;
  const sections: Array<{ title: string; body: string }> = [
    { title: '一、病例特点', body: s.caseFeatures },
    { title: '二、初步诊断', body: s.preliminaryDiagnosis },
    { title: '三、诊断依据', body: s.diagnosticBasis },
    { title: '四、鉴别诊断', body: s.differentialDiagnosis },
    { title: '五、病例分型', body: s.caseType },
    { title: '六、诊疗计划', body: s.treatmentPlan },
  ];
  return sections
    .map(
      (sec) => `
        <p class="cr-section-title">${escapeHtml(sec.title)}</p>
        ${formatContentLines(sec.body)}
      `,
    )
    .join('');
}

function buildSignersHtml(signers: UnifiedCourseNote['signers'], datetime = ''): string {
  // 签名表里“乐恻”和“乐可”是同一份真迹的两个 OCR 变体，同时出现会打印成两条重复签名。
  const SIGNER_ALIASES: Record<string, string> = { 乐恻: '乐可' };
  const names = Array.from(
    new Set(
      (signers || [])
        .flatMap((s) => String(s.name || '').split(/[\/、,，]/))
        .map((s) => s.trim())
        .map((s) => SIGNER_ALIASES[s] || s)
        .filter(Boolean),
    ),
  );
  if (names.length === 0) return '';
  // 签名日期必须带时分秒，多个医师用 / 分隔，整体靠右
  const dateTime = formatCourseDateTime(datetime);
  // 每个医师都先出中文印刷体姓名，再紧跟本人手写签名；只签字不写名字无法核对是谁。
  const nameHtml = names
    .map((name) => {
      const img = getSignatureByName(name, 'doctor');
      const label = `<span class="print-sign-name">${escapeHtml(name)}</span>`;
      return img
        ? `<span class="print-sign-item">${label}<img class="print-sign-img" src="${img}" alt="${escapeHtml(name)}签名" title="${escapeHtml(name)}" /></span>`
        : `<span class="print-sign-item">${label}</span>`;
    })
    .join('<span class="print-sign-sep">/</span>');
  return `
    <div class="print-sign-block" style="width:fit-content !important;min-width:0 !important;margin-left:auto !important;">
      <div class="print-sign-row" style="width:fit-content !important;grid-template-columns:max-content max-content !important;">
        <span class="print-sign-label">医师签名：</span>
        <span class="print-sign-value print-sign-multi">${nameHtml}</span>
      </div>
      <div class="print-sign-row" style="width:fit-content !important;grid-template-columns:max-content max-content !important;">
        <span class="print-sign-label">日　　期：</span>
        <span class="print-sign-value">${escapeHtml(dateTime)}</span>
      </div>
    </div>
  `;
}

function formatCourseDateTime(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const p = (n: string | number) => String(n).padStart(2, '0');
  // 签名日期必须带时:分:秒；记录只存到分钟时补 00 秒。
  const direct = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (direct) {
    const [, y, m, d, hh, mm, ss] = direct;
    return `${y}年${p(m)}月${p(d)}日 ${p(hh || 0)}:${p(mm || 0)}:${p(ss || 0)}`;
  }
  const cn = s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2})时(\d{1,2})分(?::?(\d{1,2})秒)?)?/);
  if (cn) {
    const [, y, m, d, hh, mm, ss] = cn;
    return `${y}年${p(m)}月${p(d)}日 ${p(hh || 0)}:${p(mm || 0)}:${p(ss || 0)}`;
  }
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return s;
  return `${dt.getFullYear()}年${p(dt.getMonth() + 1)}月${p(dt.getDate())}日 ${p(dt.getHours())}:${p(dt.getMinutes())}:${p(dt.getSeconds())}`;
}

function buildNoteItemHtml(note: UnifiedCourseNote, index: number): string {
  const bodyHtml =
    note.missingFirst
      ? '<p class="cr-paragraph cr-missing-first">首次病程记录尚未录入，请先在「首次病程记录」页补录并保存后再打印。</p>'
      : note.type === 'first-course' && note.firstCourseStructure
        ? buildFirstCourseStructureHtml(note)
        : formatContentLines(note.content);

  return `
    <div class="cr-note-item" data-note-index="${index}">
      <div class="cr-note-heading">
        <span class="cr-note-datetime">${escapeHtml(formatCourseDateTime(note.datetime))}</span>
        <span class="cr-note-type">${escapeHtml(note.typeLabel)}</span>
      </div>
      <div class="cr-note-body">
        ${bodyHtml}
      </div>
      ${buildSignersHtml(note.signers, note.datetime)}
    </div>
  `;
}

// ============== 统一 HTML 构建函数（三态共用）==============

interface BuildCourseRecordHtmlParams {
  notes: UnifiedCourseNote[];
  patient: Patient | null;
  hospitalName: string;
  hospitalEnName: string;
  emblemUrl: string;
  pageNumber?: number;
  totalPages?: number;
}

const COURSE_RECORD_STYLES = `
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  .cr-view-container, .cr-view-container * { box-sizing: border-box; }
  /* 只作用于预览容器，不能写成 body —— 内联 <style> 会串到整个工作台，导致全站字体突变 */
  .cr-view-container {
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  @media print {
    body {
      font-family: "SimSun", "宋体", "Songti SC", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #1a202c;
      margin: 0;
      padding: 0;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  }
  .cr-page {
    position: relative;
    width: auto;
    min-height: 0;
    padding: 0;
    box-sizing: border-box;
    background: #fff;
  }
  /* 屏幕预览按 A4 页边距留白；打印时由 @page 承担，容器内边距归零 */
  @media screen {
    .cr-page { padding: 12mm 15mm 15mm 18mm !important; }
  }
  @media print {
    .cr-page { padding: 0 !important; }
  }
  .cr-view-container .cr-page { padding: 12mm 15mm 15mm 18mm; }
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  /* 签名区固定块宽靠右，标签列等宽左对齐，签名与日期值同一左起点 */
  .cr-page .print-sign-block { width: fit-content !important; min-width: 0 !important; margin-left: auto !important; margin-right: 0 !important; align-items: stretch !important; }
  .cr-page .print-sign-row { width: fit-content !important; max-width: 100%; display: grid !important; grid-template-columns: max-content max-content !important; justify-content: end !important; column-gap: 4px !important; }
  /* 屏幕上签名区与日常病程一致，直接贴到 A4 纸张右边缘（打印仍由 @page 右边距约束） */
  @media screen {
    .cr-page .print-sign-block { margin-right: -15mm !important; }
  }
  .print-sign-label { text-align: left !important; font-weight: 400 !important; line-height: 30px !important; }
  .print-sign-value { min-width: 0 !important; min-height: 34px !important; line-height: 30px !important; align-items: center !important; }
  .print-sign-row { min-height: 36px !important; align-items: center !important; }
  .print-sign-block { gap: 4px !important; }
  .print-sign-multi { white-space: nowrap !important; }
  .print-sign-item { display: inline-flex !important; align-items: center !important; gap: 8px !important; vertical-align: middle !important; }
  .print-sign-name { font-family: "SimSun", "宋体", serif !important; font-size: 14px !important; line-height: 30px !important; color: #000 !important; white-space: nowrap !important; }
  .print-sign-sep { margin: 0 10px; font-size: 14px; color: #000; }
  /* 签名图固定 38px 高，禁止被其它页面的全局图片规则放大 */
  .cr-view-container .print-sign-img,
  .print-sign-img {
    height: 30px !important;
    max-height: 30px !important;
    width: auto !important;
    max-width: 140px !important;
    object-fit: contain !important;
    display: inline-block !important;
    position: static !important;
    float: none !important;
    vertical-align: bottom !important;
    margin: 0 !important;
    background: transparent !important;
  }
  @media print { .cr-view-container .cr-page { padding: 0; } }

  /* ===== 页眉（湘雅二范本：左侧竖排院名+院徽，中间标题，右侧患者信息+页码） ===== */
  .cr-header {
    position: relative;
    padding-left: 38px;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1.5px solid #334155;
    min-height: 72px;
  }
  .cr-hospital-vertical {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    display: flex;
    align-items: flex-start;
    gap: 4px;
  }
  .cr-emblem {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    margin-top: 2px;
  }
  .cr-hospital-v-text {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 3px;
  }
  .cr-hv-cn {
    writing-mode: vertical-rl;
    -webkit-writing-mode: vertical-rl;
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 15px;
    font-weight: bold;
    color: #1a365d;
    letter-spacing: 3px;
    line-height: 1.1;
    text-orientation: upright;
  }
  .cr-hv-en {
    writing-mode: vertical-rl;
    -webkit-writing-mode: vertical-rl;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 7.5px;
    color: #475569;
    letter-spacing: 1.5px;
    text-orientation: upright;
    line-height: 1.2;
    white-space: nowrap;
  }
  .cr-doc-title {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 22px;
    font-weight: bold;
    color: #1e293b;
    text-align: center;
    letter-spacing: 0.15em;
    margin: 4px 0 6px 0;
    line-height: 1.3;
  }
  .cr-page-no {
    position: absolute;
    top: 0;
    right: 0;
    font-size: 12px;
    color: #475569;
    font-family: "SimSun", "宋体", serif;
  }
  .cr-patient-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    color: #1e293b;
    padding: 6px 8px;
    border-top: 1px solid #94a3b8;
    border-bottom: 1px solid #94a3b8;
    margin-top: 10px;
    line-height: 1.6;
  }
  .cr-patient-bar span { white-space: nowrap; }

  /* ===== 正文 ===== */
  .cr-body {
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a202c;
  }
  .cr-note-item {
    margin-bottom: 22px;
    page-break-inside: auto;
    break-inside: auto;
  }
  .cr-note-heading {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 14px;
    margin-bottom: 4px;
    line-height: 1.6;
  }
  .cr-note-datetime {
    font-weight: bold;
    color: #1e293b;
  }
  .cr-note-type {
    font-weight: bold;
    color: #1e293b;
    margin-left: 14px;
  }
  .cr-note-body {
    margin: 2px 0 10px 0;
    text-align: justify;
  }
  .cr-paragraph {
    margin: 0 0 6px 0;
    text-indent: 2em;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: "SimSun", "宋体", "Songti SC", serif;
    font-size: 14px;
    line-height: 1.8;
  }
  .cr-missing-first {
    color: #b45309;
    font-weight: 700;
  }
  .cr-section-title {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-weight: bold;
    margin: 10px 0 4px 0;
    text-indent: 0;
    color: #1a202c;
    font-size: 14px;
  }

  /* ===== 签名区 ===== */
  /* ===== 签名区（湘雅样式：姓名左+签名图右，并排，日期在下） ===== */
  .cr-signers-block {
    display: flex;
    justify-content: flex-end;
    margin-top: 10px;
  }
  .cr-signers-row {
    display: flex;
    align-items: flex-start;
    gap: 20px;
  }
  .cr-signer-item {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
  }
  .cr-signer-item > div:first-child {
    display: flex;
    align-items: center;
    gap: 8px;
    border-bottom: 1px solid #334155;
    padding-bottom: 2px;
    min-width: 150px;
  }
  .cr-signer-name-left {
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    color: #1a202c;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .cr-signer-sig-right {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 90px;
    height: 26px;
    overflow: hidden;
    flex-shrink: 0;
  }
  .cr-signer-sig-right img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: transparent;
  }

  /* ===== 页脚页码 ===== */
  .cr-footer {
    position: absolute;
    bottom: 10mm;
    left: 0;
    right: 0;
    text-align: center;
    font-family: "SimSun", "宋体", serif;
    font-size: 12px;
    color: #475569;
  }

  .cr-empty {
    text-align: center;
    color: #94a3b8;
    padding: 80px 0;
    font-size: 14px;
  }

  .cr-view-container img { max-width: 100%; }

  /* ===== 横排抬头（与日常病程记录一致） ===== */
  .cr-header {
    position: static !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: 0 !important;
    border-bottom: none !important;
    text-align: center;
  }
  .cr-hospital-vertical { display: none !important; }
  .cr-hospital-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
  }
  .cr-emblem {
    width: 52px !important;
    height: 52px !important;
    flex-shrink: 0;
  }
  .cr-hospital-names {
    text-align: left;
  }
  .cr-hospital-cn {
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 24px;
    font-weight: bold;
    color: #1a1a1a;
    line-height: 1.2;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .cr-hospital-en {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10px;
    color: #334155;
    line-height: 1.3;
    letter-spacing: 0.4px;
    white-space: nowrap;
  }
  .cr-doc-title {
    font-size: 22px !important;
    margin: 10px 0 12px !important;
    color: #1a1a1a !important;
  }
  .cr-patient-info {
    border-top: 1.5px solid #1a202c;
    padding: 8px 2px;
    margin-bottom: 14px;
  }
  .cr-patient-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0 26px;
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    line-height: 1.9;
    color: #1a202c;
    white-space: nowrap;
  }
  /* 本院病程记录实际使用的横排院名结构 */
  .cr-hospital-h {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
  }
  .cr-hospital-names { text-align: left; }
  .cr-hv-cn {
    writing-mode: horizontal-tb !important;
    -webkit-writing-mode: horizontal-tb !important;
    text-orientation: mixed !important;
    font-family: "SimHei", "微软雅黑", "Microsoft YaHei", sans-serif;
    font-size: 24px;
    font-weight: bold;
    color: #1a1a1a;
    line-height: 1.2;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .cr-hv-en {
    writing-mode: horizontal-tb !important;
    -webkit-writing-mode: horizontal-tb !important;
    text-orientation: mixed !important;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10px;
    color: #334155;
    line-height: 1.3;
    letter-spacing: .4px;
    white-space: nowrap;
  }
  .cr-patient-info {
    font-family: "SimSun", "宋体", serif;
    font-size: 13px;
    line-height: 1.9;
    color: #1a202c;
  }
  .cr-patient-info > div { white-space: normal; }
`;

/**
 * 构建病程记录 A4 文档 HTML 字符串
 * 查看 / 打印 / 导出图片 三态共用
 */
export function buildCourseRecordHtml(params: BuildCourseRecordHtmlParams): string {
  const { notes, patient, hospitalName, hospitalEnName, emblemUrl, pageNumber = 1 } = params;

  const stay = getPatientStayInfo(patient?.id);
  const ward = patient?.ward || (patient as any)?.wardName || (patient as any)?.currentWardName || stay.ward || (patient?.department ? deriveWardFromDept(patient.department) : '');
  const bedNo = patient?.bedNo || stay.bedNo || '';
  const patientNo = patient?.inpatientNo || patient?.patientNo || (patient as any)?.inpatientNos?.[0] || '';
  const dept = patient?.department || (patient as any)?.deptName || (patient as any)?.currentDeptName || (patient as any)?.admissionDeptName || stay.department || '';

  const notesHtml =
    notes.length === 0
      ? '<div class="cr-empty">暂无病程记录</div>'
      : notes.map((n, i) => buildNoteItemHtml(n, i)).join('');

  return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>病程记录</title>
<style>${EMR_HEADER_CSS}${COURSE_RECORD_STYLES}${getPrintSignBlockCss()}</style>
</head><body>
  <div class="cr-page">
    <!-- 表头直接复用「首次病程记录」的 print-letterhead + print-info-bar，保证与其它子目录完全一致 -->
    <div class="print-letterhead">
      ${buildPrintHeaderHtml({
        emblemUrl,
        hospitalName,
        hospitalEn: hospitalEnName,
        title: '病程记录',
        showDivider: true,
        cnFontSize: 22,
        enFontSize: 11,
        titleFontSize: 22,
        cnLetterSpacing: '2px',
        enLetterSpacing: '0.5px',
        titleLetterSpacing: '0.15em',
        nameBlockWidthRatio: 0.8,
      })}
      <div style="padding-bottom:4px;margin-bottom:8px;">
      ${buildPrintInfoBar([
        { label: '姓名', value: patient?.name || '' },
        { label: '性别', value: patient?.gender || '' },
        { label: '年龄', value: formatAge(patient?.age) },
        { label: '科别', value: dept },
        { label: '病区', value: ward || '' },
        { label: '床号', value: bedNo || '' },
        { label: getPatientNoLabel(patientNo), value: patientNo || '' },
        { label: '入院日期', value: formatCourseDateTime(String((patient as any)?.admissionDate || stay.admissionDate || '')) },
        { label: '出院日期', value: formatCourseDateTime(String((patient as any)?.dischargeDate || stay.dischargeDate || '')) },
      ], 5)}
      </div>
    </div>

    <!-- 正文 -->
    <div class="cr-body">
      ${notesHtml}
    </div>
  </div>
</body></html>
  `;
}

// ============== 页面组件 ==============

const HOSPITAL_NAME_DEFAULT = '奶龙国第一人民医院';
const HOSPITAL_EN_DEFAULT = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

export default function CourseRecordPage() {
  const navigate = useNavigate();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useEmrPatient();

  const [editOpen, setEditOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState('');
  const [editingContent, setEditingContent] = useState('');
  const [editingType, setEditingType] = useState<UnifiedCourseNote['type']>('daily');
  const [editingDatetime, setEditingDatetime] = useState('');
  const [editingDoctor, setEditingDoctor] = useState('');
  const [showNoteList] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const notes = useUnifiedCourseNotes(patient?.id, patient, refreshKey);

  const hName = hospitalName || HOSPITAL_NAME_DEFAULT;
  const hEn = hospitalEnName || HOSPITAL_EN_DEFAULT;

  const emblemUrl = useMemo(() => {
    if (typeof window === 'undefined') return nailongEmblem;
    return new URL(nailongEmblem, window.location.href).href;
  }, []);

  const [viewHeight, setViewHeight] = useState(1123);
  // 构建查看模式 HTML（同一套渲染函数）
  const viewHtml = useMemo(() => {
    return buildCourseRecordHtml({
      notes,
      patient,
      hospitalName: hName,
      hospitalEnName: hEn,
      emblemUrl,
      pageNumber: 1,
    });
  }, [notes, patient, hName, hEn, emblemUrl]);

  const handleEditNote = (note: UnifiedCourseNote) => {
    setEditingNoteId(note.id);
    setEditingContent(note.content || '');
    setEditingType(note.type);
    setEditingDatetime(note.datetime || '');
    setEditingDoctor(note.signers?.[0]?.name || '');
    setEditOpen(true);
  };

  const NOTE_TYPE_OPTIONS: Array<{ value: UnifiedCourseNote['type']; label: string }> = [
    { value: 'first-course', label: '首次病程记录' },
    { value: 'daily', label: '日常病程记录' },
    { value: 'attending-rounds', label: '主治医师查房记录' },
    { value: 'director-rounds', label: '主任医师查房记录' },
    { value: 'postop', label: '术后病程记录' },
    { value: 'preop', label: '术前小结' },
    { value: 'discussion', label: '疑难病例讨论' },
  ];

  // 打印
  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildCourseRecordHtml({
      notes,
      patient,
      hospitalName: hName,
      hospitalEnName: hEn,
      emblemUrl,
    });
    printDocument(html, '病程记录');
  };

  // 导出图片
  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildCourseRecordHtml({
      notes,
      patient,
      hospitalName: hName,
      hospitalEnName: hEn,
      emblemUrl,
    });
    const iframe = document.createElement('iframe');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '病程记录',
          });
        })
        .then(() => {
          document.body.removeChild(iframe);
        })
        .catch(() => {
          document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  return (
    <div className="space-y-4 p-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(-1)}
            aria-label="返回"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">病程记录（合并成册）</h2>
            <p className="text-sm text-slate-500">
              {patient
                ? <>患者：{patient.name} · 共 {notes.length} 条病程记录</>
                : '患者：未选择 · 请先选择患者后再查病程记录'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
              patientType="all"
            />
          </div>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
        </div>
      </div>

      {/* 病程记录列表（编辑模式） */}
      {showNoteList && notes.length > 0 && (
        <div className="max-w-4xl mx-auto space-y-3 print:hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <Edit3 className="w-4 h-4" />
              病程记录列表（点击编辑修改单条记录）
            </h3>
            <span className="text-xs text-slate-400">共 {notes.length} 条 · 按时间正序排列</span>
          </div>
          <div className="space-y-2">
            {notes.map((note, index) => (
              <div
                key={note.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors"
              >
                <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-medium text-blue-600 w-5 text-center">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-700">
                      {note.typeLabel}
                    </span>
                    <span className="text-xs text-slate-500">{note.datetime}</span>
                    {note.signers?.[0]?.name && (
                      <span className="text-xs text-slate-400">
                        · {note.signers[0].name}
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 shrink-0"
                    onClick={() => handleEditNote(note)}
                  >
                    <Edit3 className="w-3.5 h-3.5 mr-1" />
                    编辑
                  </Button>
                </div>
                <div className="px-4 py-3">
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-3">
                    {note.content || '（无内容）'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* A4 预览区 — 未选患者时不渲染空白文书，避免“共 0 条”误解 */}
      {patient ? (
        <div className="flex justify-center">
          <iframe
            title="病程记录预览"
            srcDoc={viewHtml}
            scrolling="no"
            onLoad={(e) => {
              const frame = e.currentTarget;
              const h = frame.contentDocument?.documentElement?.scrollHeight || 1123;
              setViewHeight(Math.max(1123, h));
            }}
            style={{
              width: '210mm',
              maxWidth: '100%',
              height: viewHeight,
              border: 0,
              boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
              background: '#fff',
              display: 'block',
            }}
          />
        </div>
      ) : (
        <div className="max-w-4xl mx-auto mt-10 rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <BookOpen className="w-10 h-10 mx-auto text-slate-300" />
          <p className="mt-3 text-base font-medium text-slate-600">请先选择患者</p>
          <p className="mt-1 text-sm text-slate-400">选择患者后自动汇总首次病程、日常病程和查房记录</p>
        </div>
      )}

      {/* 编辑病程记录对话框 */}
      <Dialog open={editOpen} onOpenChange={(o) => !o && setEditOpen(false)}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>编辑病程记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">记录类型</Label>
                <Select
                  value={editingType}
                  onValueChange={(v) =>
                    setEditingType(v as UnifiedCourseNote['type'])
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NOTE_TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">记录时间</Label>
                <Input
                  value={editingDatetime}
                  onChange={(e) => setEditingDatetime(e.target.value)}
                  className="h-9"
                  placeholder="例如 2024-01-15 08:30"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">医师姓名</Label>
              <Input
                value={editingDoctor}
                onChange={(e) => setEditingDoctor(e.target.value)}
                className="h-9"
                placeholder="请输入医师姓名"
              />
            </div>
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">记录内容</Label>
              <Textarea
                value={editingContent}
                onChange={(e) => setEditingContent(e.target.value)}
                rows={14}
                className="font-mono text-sm leading-relaxed"
                placeholder="请输入病程记录内容..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => {
                if (!patient?.id || !editingNoteId) return;
                const note = notes.find((n) => n.id === editingNoteId);
                if (!note) return;

                try {
                  // 根据原类型找到并删除原记录
                  const deleteFromStorage = (key: string) => {
                    const raw = localStorage.getItem(key);
                    if (!raw) return false;
                    const list: any[] = JSON.parse(raw);
                    const idx = list.findIndex((n) => n.id === editingNoteId);
                    if (idx >= 0) {
                      list.splice(idx, 1);
                      localStorage.setItem(key, JSON.stringify(list));
                      return true;
                    }
                    return false;
                  };

                  // 从原存储位置删除
                  if (note.type === 'first-course') {
                    deleteFromStorage(`emr_first_course_${patient.id}`);
                  } else if (
                    note.type === 'daily' ||
                    note.type === 'director-rounds' ||
                    note.type === 'attending-rounds'
                  ) {
                    deleteFromStorage(`emr_daily_course_${patient.id}`);
                  } else if (note.type === 'postop' || note.type === 'preop') {
                    deleteFromStorage(`emr_daily_course_${patient.id}`);
                  } else {
                    deleteFromStorage(`emr_daily_course_${patient.id}`);
                  }

                  // 确定新类型对应的数据结构和存储位置
                  const newTypeLabel =
                    NOTE_TYPE_OPTIONS.find((o) => o.value === editingType)?.label ||
                    '病程记录';

                  if (editingType === 'first-course') {
                    const key = `emr_first_course_${patient.id}`;
                    const raw = localStorage.getItem(key);
                    const list: any[] = raw ? JSON.parse(raw) : [];
                    list.push({
                      id: editingNoteId,
                      date: editingDatetime,
                      doctor: editingDoctor,
                      type: '首次病程记录',
                      content: editingContent,
                    });
                    localStorage.setItem(key, JSON.stringify(list));
                  } else {
                    // 日常/查房类统一存 emr_daily_course
                    const key = `emr_daily_course_${patient.id}`;
                    const raw = localStorage.getItem(key);
                    const list: any[] = raw ? JSON.parse(raw) : [];
                    let storageType = '病程记录';
                    if (editingType === 'director-rounds') storageType = '主任查房';
                    else if (editingType === 'attending-rounds')
                      storageType = '主治医师查房';
                    else if (editingType === 'postop') storageType = '术后病程';
                    else if (editingType === 'preop') storageType = '术前小结';
                    else if (editingType === 'discussion') storageType = '疑难病例讨论';
                    list.push({
                      id: editingNoteId,
                      date: editingDatetime,
                      doctor: editingDoctor,
                      type: storageType,
                      content: editingContent,
                    });
                    localStorage.setItem(key, JSON.stringify(list));
                  }

                  toast.success('病程记录已保存');
                  setEditOpen(false);
                  setRefreshKey((k) => k + 1);
                } catch {
                  toast.error('保存失败');
                }
              }}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AiDocWriterPanel
        docKey="course_record"
        docType="daily-course"
        docTitle="病程记录（合并成册）"
        patient={patient}
        currentText={editingContent}
        onApply={(text) => {
          if (!patient?.id) {
            toast.error('请先选择患者');
            return;
          }
          // AI 写入必须生成一条有效的新病程：之前只填 editingContent、不生成 editingNoteId，
          // 保存按钮会因 !editingNoteId 直接 return，表现为“AI 有结果但写不进病程记录”。
          const now = new Date();
          const pad = (n: number) => String(n).padStart(2, '0');
          const dt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
          const noteId = `ai_course_${Date.now()}`;
          const key = `emr_daily_course_${patient.id}`;
          try {
            const raw = localStorage.getItem(key);
            const list: any[] = raw ? JSON.parse(raw) : [];
            list.push({
              id: noteId,
              date: dt,
              doctor: '',
              type: '病程记录',
              content: text,
            });
            localStorage.setItem(key, JSON.stringify(list));
          } catch {
            toast.error('AI 内容写入失败');
            return;
          }
          setEditingNoteId(noteId);
          setEditingType('daily');
          setEditingDatetime(dt);
          setEditingContent(text);
          setEditOpen(true);
          setRefreshKey((k) => k + 1);
          toast.success('AI 内容已写入日常病程记录');
        }}
      />
    </div>
  );
}

