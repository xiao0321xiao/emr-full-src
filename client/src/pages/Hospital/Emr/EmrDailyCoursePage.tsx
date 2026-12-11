import { useState, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { toast } from 'sonner';
import {
  FileText,
  Plus,
  Clock,
  Save,
  Printer,
  CheckCircle,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import DCWriter from '@client/src/components/DCWriter';
import { useEmrPatient } from './EmrPatientContext';
import {
  printDocument,
  getPrintSignBlockCss,
  buildPrintInfoBar,
  escapePrintHtml,
} from './utils/print-utils';
import {
  EmrDocumentHeader,
  EmrSignatureBlock,
  EmrA4Container,
  formatDateTime,
} from './components/EmrDocumentHeader';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface DailyCourseNote {
  id: string;
  date: string;
  doctor: string;
  type: '病程记录' | '主治医师查房' | '主任查房';
  content: string;
  signatureTime?: string;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

const INITIAL_NOTES: DailyCourseNote[] = [];

function formatSignDate(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const p = (n: number | string) => String(n).padStart(2, '0');
  const cn = s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2})[：:时](\d{1,2})分?(?:[：:]?(\d{1,2})秒?)?)?/);
  if (cn) {
    const [, y, m, d, hh, mi, ss] = cn;
    const time = `${p(hh || 0)}:${p(mi || 0)}:${p(ss || 0)}`;
    return `${y}年${p(m)}月${p(d)}日 ${time}`;
  }
  const direct = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2})[：:](\d{1,2})(?:[：:](\d{1,2}))?)?/);
  if (direct) {
    const [, y, m, d, hh, mi, ss] = direct;
    const time = `${p(hh || 0)}:${p(mi || 0)}:${p(ss || 0)}`;
    return `${y}年${p(m)}月${p(d)}日 ${time}`;
  }
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return s;
  return `${dt.getFullYear()}年${p(dt.getMonth() + 1)}月${p(dt.getDate())}日 ${p(dt.getHours())}:${p(dt.getMinutes())}:${p(dt.getSeconds())}`;
}

function buildMultiSignBlock(doctorNames: string, signTime: string): string {
  const names = String(doctorNames || '')
    .split(/[\/、,，]/)
    .map((n) => n.trim())
    .filter(Boolean);
  if (names.length === 0) return '';
  const nameHtml = names
    .map((name) => {
      const img = getSignatureByName(name, 'doctor');
      return img
        ? `<img class="print-sign-img" src="${img}" alt="${escapePrintHtml(name)}签名" title="${escapePrintHtml(name)}" />`
        : `<span class="print-sign-name">${escapePrintHtml(name)}</span>`;
    })
    .join('<span class="print-sign-sep">/</span>');
  return `
    <div class="print-sign-block">
      <div class="print-sign-row">
        <span class="print-sign-label">医师签名：</span>
        <span class="print-sign-value print-sign-multi">${nameHtml}</span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">日　　期：</span>
        <span class="print-sign-value">${escapePrintHtml(formatSignDate(signTime))}</span>
      </div>
    </div>
  `;
}

function noteTypeFromTitle(title: string): DailyCourseNote['type'] | null {
  if (title.includes('主任查房')) return '主任查房';
  if (title.includes('主治医师查房')) return '主治医师查房';
  if (title.includes('病程记录')) return '病程记录';
  return null;
}

function noteTypeFromBackend(
  noteType: string,
  title: string
): DailyCourseNote['type'] | null {
  // 入院记录、知情同意书不出现在病程列表
  if (noteType === 'admission' || noteType === 'consent_admission') return null;
  // 首次病程记录有独立页面，不能混进日常病程列表；合并成册里再统一汇总。
  if (noteType === 'first_progress') return null;
  if (noteType === 'senior_rounding') {
    if (title.includes('主任')) return '主任查房';
    if (title.includes('主治')) return '主治医师查房';
    return '病程记录';
  }
  // first_progress / daily / 其他都当病程记录
  const fromTitle = noteTypeFromTitle(title);
  return fromTitle || '病程记录';
}

function mapNoteToBackend(
  type: DailyCourseNote['type']
): { noteType: 'daily' | 'senior_rounding'; title: string } {
  if (type === '主任查房') return { noteType: 'senior_rounding', title: '主任查房记录' };
  if (type === '主治医师查房') return { noteType: 'senior_rounding', title: '主治医师查房记录' };
  return { noteType: 'daily', title: '病程记录' };
}

// ---------------------------------------------------------------------------
// 工具：剥离 HTML 标签后判断内容是否为空
// ---------------------------------------------------------------------------
function isHtmlEmpty(html: string): boolean {
  if (!html) return true;
  const stripped = html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, '')
    .trim();
  return stripped.length === 0;
}

// 工具：从 HTML 中提取纯文本（用于 trim 校验）
function htmlTextLength(html: string): number {
  if (!html) return 0;
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, '')
    .trim().length;
}

export default function EmrDailyCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [notes, setNotes] = useState<DailyCourseNote[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [viewMode, setViewMode] = useState<'a4' | 'timeline'>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('emr_daily_course_view_mode') : null;
    return (saved === 'timeline' ? 'timeline' : 'a4');
  });
  // 统一编辑器状态（新增 + 编辑共用）
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState<DailyCourseNote | null>(null);
  const [editorType, setEditorType] = useState<DailyCourseNote['type']>('病程记录');
  const [editorContent, setEditorContent] = useState('');
  const [editorDoctor, setEditorDoctor] = useState('');
  const [editorDate, setEditorDate] = useState('');
  const [patient, setPatient] = useEmrPatient();
  // 就地编辑：当前正在编辑的病程 ID（null = 全部只读）
  const [editingInlineId, setEditingInlineId] = useState<string | null>(null);
  // 就地编辑的本地草稿（编辑态下实时变化，失焦时保存）
  const [inlineDraft, setInlineDraft] = useState<string>('');
  /** 当前 notes 实际所属患者，防止切换患者时旧数据被写进新患者缓存 */
  const notesPatientIdRef = useRef<string>('');
  /** 保存进行中标记，避免连续点击“保存”把同一条病程重复写入后端 */
  const savingRef = useRef(false);

  const STORAGE_KEY = 'emr_daily_course';

  useEffect(() => {
    localStorage.setItem('emr_daily_course_view_mode', viewMode);
  }, [viewMode]);

  // 切换患者时加载对应病程记录（优先 localStorage，空时从后端加载）
  useEffect(() => {
    if (!patient) {
      setNotes([]);
      setShowEditor(false);
      setEditingNote(null);
      setEditorContent('');
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      // 1. 先从 localStorage 读取
      let localNotes: DailyCourseNote[] = [];
      let localSigningDoctor = '';
      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            localNotes = parsed;
          } else {
            localNotes = parsed.notes || [];
            localSigningDoctor = parsed.signingDoctor || '';
          }
        }
      } catch {
        localNotes = [];
        localSigningDoctor = '';
      }

      if (!cancelled) {
        // 按时间正序排列（最早在上）
        const sorted = [...localNotes].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        notesPatientIdRef.current = patient.id;
        setNotes(
          sorted.map((n) => ({ ...n, content: hisApi.stripProgressNotePlaceholders(n.content) }))
        );
        setSigningDoctor(localSigningDoctor);
      }

      // 2. 住院患者始终拉取后端记录，再与本地缓存合并
      // 只读本地会漏掉其他设备/其他班次写入的病程，也会让“明明保存了却查不到”反复出现
      if (patient.id) {
        setLoadingBackend(true);
        try {
          const allNotes = await hisApi.listProgressNotes(patient.id);
          const dailyNotes: DailyCourseNote[] = allNotes
            .filter((n) => {
              // 入院记录、知情同意书、首次病程记录不显示在日常病程列表
              return n.noteType !== 'admission'
                && n.noteType !== 'consent_admission'
                && n.noteType !== 'first_progress';
            })
            .map((n) => {
              const type = noteTypeFromBackend(n.noteType, n.title) || '病程记录';
              return {
                id: n.id,
                date: n.noteTime,
                doctor: n.doctorName || '',
                type,
                content: n.content,
                signatureTime: n.noteTime,
              };
            });
          const normKey = (n: DailyCourseNote) =>
            `${String(n.date || '').replace(/\s+/g, '')}|${String(n.doctor || '').trim()}|${String(n.content || '').replace(/<[^>]*>/g, '').replace(/\s+/g, '').slice(0, 80)}`;
          const seen = new Set(dailyNotes.map(normKey));
          const localOnly = localNotes.filter((n) => !seen.has(normKey(n)));
          const merged = [...dailyNotes, ...localOnly].map((n) => ({
            ...n,
            content: hisApi.stripProgressNotePlaceholders(n.content),
          }));
          merged.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          if (!cancelled) {
            notesPatientIdRef.current = patient.id;
            setNotes(merged);
          }
        } catch (err) {
          logger.warn('从后端加载日常病程记录失败', err);
        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      }

      if (!cancelled) {
        setShowEditor(false);
        setEditingNote(null);
        setEditorContent('');
        setEditorDoctor('');
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [patient]);

  // 保存到 localStorage（仅用户新增的本地病程）
  useEffect(() => {
    if (!patient) return;
    // 患者切换后的首轮渲染里 notes 还是上一位患者的，绝不能写进新患者缓存
    if (notesPatientIdRef.current !== patient.id) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ notes, signingDoctor }));
    } catch {
      // ignore
    }
  }, [notes, signingDoctor, patient]);

  const handleOpenEditorNew = () => {
    setEditingNote(null);
    setEditorType('病程记录');
    setEditorContent('');
    setEditorDoctor(signingDoctor || '');
    setEditorDate(formatDateTime(new Date().toISOString()));
    setShowEditor(true);
  };

  const handleOpenEditorEdit = (note: DailyCourseNote) => {
    setEditingNote(note);
    setEditorType(note.type);
    setEditorContent(note.content);
    setEditorDoctor(note.doctor);
    setEditorDate(note.date);
    setShowEditor(true);
  };

  const handleDeleteNote = async (note: DailyCourseNote) => {
    const ok = window.confirm(`确定删除这条「${note.type}」吗？删除后不可恢复。`);
    if (!ok) return;
    try {
      if (!note.id.startsWith('FC-') && !note.id.startsWith('local-')) {
        await hisApi.deleteProgressNote(note.id);
      }
      if (patient) {
        // 本地缓存同步删除，否则刷新后这条记录会从 localStorage 再次冒出来。
        const key = `${STORAGE_KEY}_${patient.id}`;
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            const list = Array.isArray(parsed) ? parsed : parsed.notes || [];
            const next = (list as Array<{ id?: string }>).filter((n) => n.id !== note.id);
            localStorage.setItem(key, JSON.stringify({ ...(Array.isArray(parsed) ? {} : parsed), notes: next }));
          } catch { /* ignore */ }
        }
        // 首次病程若被从本页删除，也清掉它自己的缓存，避免两处状态不一致。
        const fcKey = `emr_first_course_${patient.id}`;
        const fcRaw = localStorage.getItem(fcKey);
        if (fcRaw) {
          try {
            const parsed = JSON.parse(fcRaw);
            const list = Array.isArray(parsed) ? parsed : parsed.notes || [];
            const next = (list as Array<{ id?: string }>).filter((n) => n.id !== note.id);
            localStorage.setItem(fcKey, JSON.stringify({ ...(Array.isArray(parsed) ? {} : parsed), notes: next }));
          } catch { /* ignore */ }
        }
      }
      setNotes((prev) => prev.filter((n) => n.id !== note.id));
      toast.success('病程记录已删除');
    } catch (err) {
      logger.warn('删除病程记录失败', err);
      toast.error('删除失败，请稍后重试');
    }
  };

  const getEditorDateObj = (): Date | undefined => {
    const d = new Date(editorDate.replace(/\//g, '-'));
    return Number.isNaN(d.getTime()) ? undefined : d;
  };

  const handlePickDate = (date: Date | undefined) => {
    if (!date) return;
    // 保留原时间部分，只替换日期（兼容 时/分 与 冒号 两种写法）
    const timeMatch = editorDate.match(/(\d{1,2})[:时](\d{1,2})/);
    const hh = timeMatch ? String(timeMatch[1]).padStart(2, '0') : '09';
    const mm = timeMatch ? String(timeMatch[2]).padStart(2, '0') : '00';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    setEditorDate(`${y}/${m}/${d} ${hh}:${mm}:00`);
  };

  /* 记录时间：单独取 HH:mm，改时间时保留原日期 */
  const editorTimeValue = (): string => {
    const timeMatch = editorDate.match(/(\d{1,2})[:时](\d{1,2})/);
    if (!timeMatch) return '09:00';
    return `${String(timeMatch[1]).padStart(2, '0')}:${String(timeMatch[2]).padStart(2, '0')}`;
  };

  const handlePickTime = (value: string) => {
    if (!value) return;
    const dm = editorDate.match(/(\d{4})[\/\-年](\d{1,2})[\/\-月](\d{1,2})/);
    const now = new Date();
    const y = dm ? dm[1] : String(now.getFullYear());
    const m = dm ? String(dm[2]).padStart(2, '0') : String(now.getMonth() + 1).padStart(2, '0');
    const d = dm ? String(dm[3]).padStart(2, '0') : String(now.getDate()).padStart(2, '0');
    setEditorDate(`${y}/${m}/${d} ${value}:00`);
  };

  const handleSaveEditor = () => {
    if (savingRef.current) return;
    if (isHtmlEmpty(editorContent)) {
      toast.error('请输入病程内容');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!editorDoctor.trim()) {
      toast.error('请选择签名医生');
      return;
    }
    if (!editorDate.trim()) {
      toast.error('请填写日期时间');
      return;
    }
    const sigTime = new Date().toISOString();
    savingRef.current = true;
    window.setTimeout(() => {
      savingRef.current = false;
    }, 900);

    if (!editingNote) {
      // 新增模式
      const newNote: DailyCourseNote = {
        id: `DC-${Date.now()}`,
        date: editorDate,
        doctor: editorDoctor,
        type: editorType,
        content: editorContent,
        signatureTime: sigTime,
      };
      setNotes((prev) => {
        const updated = [...prev, newNote];
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      if (patient) {
        const { noteType: backendType, title } = mapNoteToBackend(editorType);
        hisApi
          .createProgressNote({
            inpatientId: patient.id,
            noteType: backendType,
            title,
            content: editorContent,
            doctorName: editorDoctor,
            noteTime: editorDate,
          })
          .then((res) => {
            /* 临时 DC- id 只用于本地即时显示；后端成功后换成真实 id，
               否则下次合并时同一条记录会被当成“本地独有 + 后端记录”显示两遍。 */
            if (res && res.id) {
              setNotes((prev) =>
                prev.map((n) => (n.id === newNote.id ? { ...n, id: res.id } : n))
              );
            }
          })
          .catch((err) => logger.warn('保存病程到后端失败', err));
      }
      toast.success('病程记录已保存');
    } else {
      // 编辑模式
      setNotes((prev) => {
        const updated = prev.map((n) =>
          n.id === editingNote.id
            ? {
                ...n,
                type: editorType,
                content: editorContent,
                doctor: editorDoctor,
                date: editorDate,
                signatureTime: sigTime,
              }
            : n
        );
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      // 本地新增记录走新增接口；后端已有记录走更新接口，避免编辑后刷新丢失
      if (patient) {
        const { noteType: backendType, title } = mapNoteToBackend(editorType);
        if (editingNote.id.startsWith('DC-')) {
          hisApi
            .createProgressNote({
              inpatientId: patient.id,
              noteType: backendType,
              title,
              content: editorContent,
              doctorName: editorDoctor,
              noteTime: editorDate,
            })
            .catch((err) => logger.warn('更新病程到后端失败', err));
        } else {
          hisApi
            .updateProgressNote(editingNote.id, {
              title,
              content: editorContent,
              doctorName: editorDoctor,
              noteTime: editorDate,
            })
            .catch((err) => logger.warn('同步病程修改到后端失败', err));
        }
      }
      toast.success('病程记录已更新');
    }

    if (!signingDoctor && editorDoctor) {
      setSigningDoctor(editorDoctor);
    }
    setShowEditor(false);
    setEditingNote(null);
  };

  const handleInlineSaveContent = (noteId: string, newContent: string) => {
    if (isHtmlEmpty(newContent)) {
      toast.error('病程内容不能为空');
      return;
    }
    const sigTime = new Date().toISOString();
    // 先更新本地状态，保证 UI 响应
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === noteId
          ? { ...n, content: newContent, signatureTime: sigTime }
          : n
      );
      updated.sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      return updated;
    });

    // 后端已有记录且有更新接口时，同步到后端
    if (patient?.inpatientNo && !noteId.startsWith('DC-')) {
      hisApi
        .updateProgressNote(noteId, { content: newContent })
        .catch((err) => {
          logger.warn('就地编辑同步到后端失败', err);
          // 不回滚本地，避免用户看到已保存的内容丢失
        });
    }

    toast.success('已保存');
    setEditingInlineId(null);
  };

  const handleInlineStartEdit = (note: DailyCourseNote) => {
    setEditingInlineId(note.id);
    setInlineDraft(note.content);
  };

  const handleInlineBlur = (noteId: string) => {
    handleInlineSaveContent(noteId, inlineDraft);
  };

  /* A4 视图里直接点签名区可多选医师；改完立即回写本条病程，避免只改显示不改数据 */
  const handleNoteSign = (noteId: string, names: string[]) => {
    const doctor = names.filter(Boolean).join('/');
    const signTime = new Date().toISOString();
    setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, doctor, signatureTime: signTime } : n)));
    if (!noteId.startsWith('DC-')) {
      updateProgressNote(noteId, { doctorName: doctor, noteTime: signTime }).catch(() => {});
    }
  };



  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const stay = getPatientStayInfo(patient?.id);
    const dept = stay.department || (patient as any)?.currentDeptName || patient?.department || '';
    const ward = stay.ward || (patient as any)?.currentWardName || patient?.ward || deriveWardFromDept(dept);
    const bedNo = patient?.bedNo || stay.bedNo || '';
    const patientNo = patient?.inpatientNo || patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const admitDateStr = formatDateTime(patient?.admissionDate || stay.admissionDate);
    const dischargeDateStr = formatDateTime(patient?.dischargeDate || stay.dischargeDate);

    // 打印也按时间正序
    const sortedNotes = [...notes].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const notesHtml = sortedNotes.length === 0
      ? '<p class="print-empty">暂无病程记录</p>'
      : sortedNotes.map((note: DailyCourseNote, idx: number) => {
          const sigDate = note.signatureTime || note.date;
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 条</span>
                <span>${note.type}</span>
                <span>${formatDateTime(note.date)}</span>
              </div>
              <div class="print-content">${escapePrintHtml(note.content)}</div>
              ${buildMultiSignBlock(note.doctor, sigDate)}
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>日常病程记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${EMR_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-content { font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-content p { margin: 0.4em 0; }
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: auto; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  ${getPrintSignBlockCss()}
  .print-note-item .print-sign-block { margin-top: 18px; }
  .print-sign-block { width: 320px !important; margin-left: auto !important; align-items: stretch !important; gap: 6px !important; }
  .print-sign-row { width: 100% !important; max-width: 100% !important; min-height: 36px !important; }
  .print-sign-label { text-align: left !important; line-height: 30px !important; }
  .print-sign-value { min-width: 0 !important; min-height: 34px !important; align-items: center !important; line-height: 30px !important; }
  .print-sign-multi { white-space: nowrap !important; }
  .print-sign-sep { margin: 0 6px; font-size: 14px; color: #000; }
  .print-sign-img { height: 30px !important; max-height: 30px !important; max-width: 140px !important; width: auto !important; object-fit: contain !important; display: inline-block !important; margin-left: 2px !important; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${buildPrintHeaderHtml({
      emblemUrl,
      hospitalName: hName,
      hospitalEn: hEn,
      title: '日常病程记录',
      showDivider: true,
      cnFontSize: 22,
      enFontSize: 11,
      titleFontSize: 22,
      cnLetterSpacing: '2px',
      enLetterSpacing: '0.5px',
      titleLetterSpacing: '0.15em',
      nameBlockWidthRatio: 0.8,
    })}
    ${buildPrintInfoBar([
      { label: '姓名', value: patient?.name || '' },
      { label: '性别', value: patient?.gender || '' },
      { label: '年龄', value: formatAge(patient?.age) },
      { label: '科别', value: dept || '' },
      { label: '病区', value: ward || '' },
      { label: '床号', value: bedNo || '' },
      { label: patientNoLabel, value: patientNo || '' },
      { label: '入院日期', value: admitDateStr || '' },
      { label: '出院日期', value: dischargeDateStr || '' },
    ])}
  </div>
  <div class="print-body">${notesHtml}</div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '日常病程记录');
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
            fileName: '日常病程记录',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const typeColor: Record<DailyCourseNote['type'], string> = {
    '病程记录': 'bg-slate-100 text-slate-700',
    '主治医师查房': 'bg-blue-100 text-blue-700',
    '主任查房': 'bg-purple-100 text-purple-700',
  };

  const stay = getPatientStayInfo(patient?.id);
  const dept = stay.department || (patient as any)?.currentDeptName || patient?.department || '';
  const ward = stay.ward || (patient as any)?.currentWardName || patient?.ward || deriveWardFromDept(dept);
  const bedNo = stay.bedNo || patient?.bedNo || '';
  const patientNo = patient?.inpatientNo || patient?.patientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">日常病程记录</h2>
            <p className="text-sm text-slate-500">
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {formatAge(patient?.age)} · {dept || '-'} · {ward || '-'} · 床 {bedNo || '-'} · 共 {notes.length} 条
              {loadingBackend && <span className="ml-2 text-blue-500">（加载中...）</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
              patientType="inpatient"
            />
          </div>
          <div className="flex items-center bg-slate-100 rounded-md p-0.5 mr-2">
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 text-xs px-3 rounded ${viewMode === 'a4' ? 'bg-white shadow-sm text-blue-600 font-medium' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setViewMode('a4')}
            >
              A4 视图
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 text-xs px-3 rounded ${viewMode === 'timeline' ? 'bg-white shadow-sm text-blue-600 font-medium' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setViewMode('timeline')}
            >
              <Clock className="w-3.5 h-3.5 mr-1" />
              时间线
            </Button>
          </div>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button variant="default" onClick={handleOpenEditorNew}>
            <Plus className="w-4 h-4 mr-1" />
            新增病程
          </Button>
        </div>
      </div>

      {/* A4 文档视图：表头 + 内容 */}
      {viewMode === 'a4' && (
      <EmrA4Container className="print:hidden">
        <EmrDocumentHeader title="日常病程记录" patient={patient} />
        <div className="text-sm text-slate-800" style={{ fontFamily: 'SimSun, 宋体, serif', lineHeight: 1.7 }}>
          {notes.length === 0 ? (
            <p className="text-center text-slate-400 py-4">暂无病程记录</p>
          ) : (
            <div className="space-y-3">
              {notes.map((note: DailyCourseNote) => (
                <div key={note.id} className="pb-2 border-b border-dashed border-slate-200 last:border-b-0 last:pb-0 relative group">
                  <div className="flex items-center gap-4 text-xs text-slate-500 mb-1 pb-0.5 border-b border-slate-100">
                    <Badge variant="outline" className={`text-xs border-0 ${typeColor[note.type]}`}>
                      {note.type}
                    </Badge>
                    <span className="font-medium text-slate-600">{note.doctor}</span>
                    <span className="flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" />
                      {formatDateTime(note.date)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs px-2 text-slate-500 hover:text-blue-600 print:hidden"
                      onClick={() => handleOpenEditorEdit(note)}
                      aria-label={`重新编辑${note.type}`}
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      重新编辑
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs px-2 text-slate-500 hover:text-red-600 print:hidden"
                      onClick={() => handleDeleteNote(note)}
                      aria-label={`删除${note.type}`}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      删除
                    </Button>
                  </div>
                  <div
                    className="cursor-text"
                    onClick={() => {
                      if (editingInlineId !== note.id) handleInlineStartEdit(note);
                    }}
                  >
                    <DCWriter
                      value={editingInlineId === note.id ? inlineDraft : note.content}
                      onChange={setInlineDraft}
                      onBlur={() => handleInlineBlur(note.id)}
                      readOnly={editingInlineId !== note.id}
                      placeholder="点击编辑病程内容..."
                      minHeight="48px"
                      className="text-sm"
                    />
                  </div>
                  <EmrSignatureBlock
                    signingDoctor={note.doctor}
                    signatureImgSrc={getSignatureByName(note.doctor, 'doctor')}
                    dateValue={note.signatureTime || note.date}
                    showTime
                    editable
                    multiple
                    role="doctor"
                    onSelectDoctors={(names) => handleNoteSign(note.id, names)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </EmrA4Container>
      )}

      {/* 病程时间线（编辑视图） */}
      {viewMode === 'timeline' && (
      <Card className="print:hidden">
        <CardContent className="py-5">
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-1 bottom-1 w-0.5 bg-slate-200" />
            <div className="space-y-4">
              {notes.map((note) => (
                <div key={note.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
                  <Card className="overflow-hidden hover:shadow-sm transition-shadow">
                    <CardHeader className="py-2 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border-0 ${typeColor[note.type]}`}>
                          {note.type}
                        </Badge>
                        <span className="text-sm font-medium text-slate-700">{note.doctor}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs px-2 text-slate-500 hover:text-slate-700"
                          onClick={() => handleOpenEditorEdit(note)}
                          aria-label={`编辑${note.type}`}
                        >
                          <Pencil className="w-3 h-3 mr-1" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs px-2 text-slate-400 hover:text-red-600"
                          onClick={() => handleDeleteNote(note)}
                          aria-label={`删除${note.type}`}
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          删除
                        </Button>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(note.date)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="py-3 px-4">
                      <div
                        className="cursor-text"
                        onClick={() => {
                          if (editingInlineId !== note.id) handleInlineStartEdit(note);
                        }}
                      >
                        <DCWriter
                          value={editingInlineId === note.id ? inlineDraft : note.content}
                          onChange={setInlineDraft}
                          onBlur={() => handleInlineBlur(note.id)}
                          readOnly={editingInlineId !== note.id}
                          placeholder="点击编辑病程内容..."
                          minHeight="48px"
                        />
                      </div>
                      <EmrSignatureBlock
                        signingDoctor={note.doctor}
                        signatureImgSrc={getSignatureByName(note.doctor, 'doctor')}
                        dateValue={note.signatureTime || note.date}
                        showTime
                      />
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
           </div>
         </CardContent>
       </Card>
      )}

      {/* 编辑器对话框（新增 + 编辑共用） */}
      <Dialog open={showEditor} onOpenChange={(open) => !open && setShowEditor(false)}>
        <DialogContent className="max-w-2xl max-h-[calc(100vh-48px)] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle>{editingNote ? '编辑病程记录' : '新增病程记录'}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
            <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 shrink-0">记录类型：</span>
              <div className="flex gap-2">
                {(['病程记录', '主治医师查房', '主任查房'] as const).map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={editorType === t ? 'default' : 'outline'}
                    onClick={() => setEditorType(t)}
                    className="text-xs"
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
            <DCWriter
              value={editorContent}
              onChange={setEditorContent}
              placeholder="请输入病程记录内容..."
              minHeight="260px"
            />
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 shrink-0">签名医生：</span>
              <div className="min-w-[180px]">
                <SignatureSelect
                  role="doctor"
                  multiple
                  values={editorDoctor ? editorDoctor.split('/').filter(Boolean) : []}
                  label={editorDoctor ? '' : '选择签名医师（可多选）'}
                  editable
                  variant="button"
                  onChange={(names) => setEditorDoctor(names.join('/'))}
                  onRevoke={() => setEditorDoctor('')}
                />
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-slate-600 shrink-0 w-20">记录日期：</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-48 justify-start font-normal">
                    <Clock className="w-4 h-4 mr-2 text-slate-500" />
                    {editorDate.split(' ')[0] || '选择日期'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={getEditorDateObj()}
                    onSelect={handlePickDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Input
                type="time"
                value={editorTimeValue()}
                onChange={(e) => handlePickTime(e.target.value)}
                className="w-32 text-sm"
              />
              <Input
                type="text"
                value={editorDate}
                onChange={(e) => setEditorDate(e.target.value)}
                placeholder="YYYY/MM/DD HH:mm:ss"
                className="w-56 text-sm"
              />
            </div>
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setShowEditor(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSaveEditor}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AiDocWriterPanel
        docKey="daily_course"
        docType="daily-course"
        docTitle="日常病程记录"
        patient={patient}
        currentText={editorContent}
        onApply={(text) => {
          /* AI 写好的病程正文要落进“新增/编辑病程记录”弹窗，由医师选签名医生和时间后保存 */
          if (!showEditor) handleOpenEditorNew();
          setEditorContent(text);
        }}
      />
    </div>
  );
}
