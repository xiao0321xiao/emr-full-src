import { useState, useEffect } from 'react';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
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
  Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import { DateTimePicker } from '@client/src/components/ui/date-time-picker';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { useEmrPatient } from './EmrPatientContext';
import { printDocument, exportEmrPdf } from './utils/print-utils';
import {
  EMR_SECTION_TITLE_CSS,
  BilingualTitle,
  SECTION_EN_MAP,
  renderEmrSectionsHtml,
} from './utils/section-titles';
import {
  EmrDocumentHeader,
  EmrSignatureBlock,
  EmrA4Container,
  formatDateTime,
} from './components/EmrDocumentHeader';
import * as hisApi from '@client/src/api/his';
import { listDocRecords } from '@client/src/api/emr-docs';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface DailyCourseNote {
  id: string;
  date: string;
  doctor: string;
  type: '病程记录' | '主治医师查房' | '主任查房';
  content: string;
  signatureTime?: string;
}

function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text.split('\n').map((line: string) => `<p>${line || '&nbsp;'}</p>`).join('');
}

function isHtml(text: string): boolean {
  return /^<p[> ]/i.test(text.trim());
}

function htmlToPlainText(html: string): string {
  if (!html) return '';
  return html.replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
}

const INITIAL_NOTES: DailyCourseNote[] = [];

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

export default function EmrDailyCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [notes, setNotes] = useState<DailyCourseNote[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [viewMode, setViewMode] = useState<'a4' | 'timeline'>('a4');
  // 统一编辑器状态（新增 + 编辑共用）
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState<DailyCourseNote | null>(null);
  const [editorType, setEditorType] = useState<DailyCourseNote['type']>('病程记录');
  const [editorContentHtml, setEditorContentHtml] = useState('<p><br></p>');
  const [editorDoctor, setEditorDoctor] = useState('');
  const [editorDate, setEditorDate] = useState('');
  const [patient, setPatient] = useEmrPatient();

  const STORAGE_KEY = 'emr_daily_course';

  // 切换患者时加载对应病程记录（优先 localStorage，空时从后端加载）
  useEffect(() => {
    if (!patient) {
      setNotes([]);
      setShowEditor(false);
      setEditingNote(null);
      setEditorContentHtml('<p><br></p>');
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
        const sorted = [...localNotes]
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .map((n: DailyCourseNote) => ({
            ...n,
            content: isHtml(n.content) ? n.content : plainTextToHtml(n.content),
          }));
        setNotes(sorted);
        setSigningDoctor(localSigningDoctor);
      }

      // 2. 如果 localStorage 为空，优先从云端 doc_records 恢复，再降级到 HIS
      if (localNotes.length === 0) {
        let cloudRestored = false;
        try {
          const cloudRes = await listDocRecords({ patientId: patient.id, docId: 17 });
          const cloudItems = cloudRes.items || [];
          if (cloudItems.length > 0) {
            const dailyNotes: DailyCourseNote[] = cloudItems.map((item) => {
              const fd = item.formData || {};
              const richContent = fd.richContent;
              let content = '';
              if (richContent && typeof richContent === 'string' && richContent.trim()) {
                content = richContent;
              } else {
                // 从结构化字段拼接
                const parts: string[] = [];
                if (fd.conditionChange) parts.push(`病情变化：${fd.conditionChange}`);
                if (fd.symptomSignChange) parts.push(`症状体征变化：${fd.symptomSignChange}`);
                if (fd.auxiliaryResults) parts.push(`辅助检查结果：${fd.auxiliaryResults}`);
                if (fd.superiorDoctorOpinion) parts.push(`上级医师意见：${fd.superiorDoctorOpinion}`);
                if (fd.treatmentOperation) parts.push(`诊疗操作：${fd.treatmentOperation}`);
                if (fd.treatmentAdjustment) parts.push(`治疗调整：${fd.treatmentAdjustment}`);
                if (fd.diagnosisThought) parts.push(`诊断思路：${fd.diagnosisThought}`);
                if (fd.nextStep) parts.push(`下一步计划：${fd.nextStep}`);
                // 其他长文本字段
                for (const [k, v] of Object.entries(fd)) {
                  if (v && typeof v === 'string' && v.length > 15 &&
                    !['richContent', 'patientName', 'gender', 'age', 'inpatientNo',
                      'department', 'bedNo', 'recordDateTime', 'recorder',
                      'doctorSignature', 'conditionChange', 'symptomSignChange',
                      'auxiliaryResults', 'superiorDoctorOpinion',
                      'treatmentOperation', 'treatmentAdjustment',
                      'diagnosisThought', 'nextStep'].includes(k)) {
                    parts.push(`${k}：${v}`);
                  }
                }
                content = parts.length > 0 ? parts.join('\n\n') : '';
              }
              const dateRaw = fd.recordDateTime || item.updatedAt || item.createdAt;
              const noteDate = Array.isArray(dateRaw) ? dateRaw[0] : dateRaw;
              const doctorRaw = item.doctorName || fd.recorder || '';
              const doctor = Array.isArray(doctorRaw) ? doctorRaw[0] : doctorRaw;
              const noteType = noteTypeFromTitle(item.docName || '病程记录') || '病程记录';
              return {
                id: item.id,
                date: noteDate,
                doctor,
                type: noteType,
                content,
                signatureTime: item.updatedAt,
              };
            });
            dailyNotes.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            if (!cancelled && dailyNotes.length > 0) {
              const converted = dailyNotes.map((n: DailyCourseNote) => ({
                ...n,
                content: isHtml(n.content) ? n.content : plainTextToHtml(n.content),
              }));
              setNotes(converted);
              cloudRestored = true;
              logger.debug(`从云端恢复日常病程记录 patientId=${patient.id} count=${dailyNotes.length}`);
            }
          }
        } catch (cloudErr) {
          logger.warn('从云端 doc_records 恢复日常病程记录失败', cloudErr);
        }

        // 云端也没有，且是住院患者 → 从 HIS 后端加载
        if (!cloudRestored && patient.inpatientNo && patient.patientType !== '门诊') {
          setLoadingBackend(true);
          try {
            const allNotes = await hisApi.listProgressNotes(patient.id);
            const dailyNotes: DailyCourseNote[] = allNotes
              .filter((n) => {
                // 入院记录、知情同意书不显示在病程列表
                return n.noteType !== 'admission' && n.noteType !== 'consent_admission';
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
            // 按时间正序展示（最早在前）
            dailyNotes.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            if (!cancelled) {
              const converted = dailyNotes.map((n: DailyCourseNote) => ({
                ...n,
                content: isHtml(n.content) ? n.content : plainTextToHtml(n.content),
              }));
              setNotes(converted);
            }
          } catch (err) {
            logger.warn('从后端加载日常病程记录失败', err);
          } finally {
            if (!cancelled) setLoadingBackend(false);
          }
        }
      }

      if (!cancelled) {
        setShowEditor(false);
        setEditingNote(null);
        setEditorContentHtml('<p><br></p>');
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
    setEditorContentHtml('<p><br></p>');
    setEditorDoctor(signingDoctor || '');
    setEditorDate(formatDateTime(new Date().toISOString()));
    setShowEditor(true);
  };

  const handleOpenEditorEdit = (note: DailyCourseNote) => {
    setEditingNote(note);
    setEditorType(note.type);
    setEditorContentHtml(isHtml(note.content) ? note.content : plainTextToHtml(note.content));
    setEditorDoctor(note.doctor);
    setEditorDate(note.date);
    setShowEditor(true);
  };

  const getEditorDateObj = (): Date | undefined => {
    const d = new Date(editorDate.replace(/\//g, '-'));
    return Number.isNaN(d.getTime()) ? undefined : d;
  };

  const handlePickDate = (date: Date | undefined) => {
    if (!date) return;
    // 保留原时间部分，只替换日期
    const timeMatch = editorDate.match(/(\d{1,2}:\d{2}(:\d{2})?)/);
    const timePart = timeMatch ? timeMatch[1] : '09:00:00';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    setEditorDate(`${y}/${m}/${d} ${timePart}`);
  };

  const handleSaveEditor = () => {
    if (!htmlToPlainText(editorContentHtml).trim()) {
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
    const sigTime = formatDateTime(new Date().toISOString());

    if (!editingNote) {
      // 新增模式
      const newNote: DailyCourseNote = {
        id: `DC-${Date.now()}`,
        date: editorDate,
        doctor: editorDoctor,
        type: editorType,
        content: editorContentHtml,
        signatureTime: sigTime,
      };
      setNotes((prev) => {
        const updated = [...prev, newNote];
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      if (patient?.inpatientNo) {
        const { noteType: backendType, title } = mapNoteToBackend(editorType);
        hisApi
          .createProgressNote({
            inpatientId: patient.id,
            noteType: backendType,
            title,
            content: editorContentHtml,
            doctorName: editorDoctor,
            noteTime: editorDate,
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
                content: editorContentHtml,
                doctor: editorDoctor,
                date: editorDate,
                signatureTime: sigTime,
              }
            : n
        );
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      // 本地新增的记录同步到后端；后端已有记录的编辑暂不同步（无更新接口）
      if (patient?.inpatientNo && editingNote.id.startsWith('DC-')) {
        const { noteType: backendType, title } = mapNoteToBackend(editorType);
        hisApi
          .createProgressNote({
            inpatientId: patient.id,
            noteType: backendType,
            title,
            content: editorContentHtml,
            doctorName: editorDoctor,
            noteTime: editorDate,
          })
          .catch((err) => logger.warn('更新病程到后端失败', err));
      }
      toast.success('病程记录已更新');
    }

    if (!signingDoctor && editorDoctor) {
      setSigningDoctor(editorDoctor);
    }
    setShowEditor(false);
    setEditingNote(null);
  };



  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;
    const ward = patient?.ward || deriveWardFromDept(patient?.department || '');
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const admitDateStr = formatDateTime(patient?.admissionDate);

    // 打印也按时间正序
    const sortedNotes = [...notes].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const notesHtml = sortedNotes.length === 0
      ? '<p class="print-empty">暂无病程记录</p>'
      : sortedNotes.map((note: DailyCourseNote) => {
          const sigUrl = getSignatureByName(note.doctor, 'doctor');
          const sigDate = note.signatureTime || note.date;
          const sigDateFormatted = formatDateTime(sigDate);
          const noteDate = formatDateTime(note.date);
          const contentHtml = renderEmrSectionsHtml(note.content || '');
          const hasSignatureInContent = /医师签名|医生签名|签名：/.test(note.content || '');
          const signatureBlock = hasSignatureInContent
            ? ''
            : `
              <div class="print-note-sign-block">
                <div class="print-note-sign-inner">
                  <div class="print-note-sign-row">
                    <span class="print-note-sign-label">医师签名：</span>
                    <span class="print-note-sign-line">
                      <span class="print-note-sign-name">${note.doctor || '＿＿＿'}</span>
                      ${sigUrl ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="医师签名" /></span>` : ''}
                    </span>
                  </div>
                  <div class="print-note-sign-date-row">
                    <span class="print-note-date-label">日　　期：</span>
                    <span class="print-note-date-val">${sigDateFormatted}</span>
                  </div>
                </div>
              </div>`;
          return `
            <div class="print-note-item note-daily-course">
              <div class="print-note-date">${noteDate}</div>
              <div class="print-note-content">${contentHtml}</div>
              ${signatureBlock}
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>日常病程记录</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-letterhead {
    position: relative;
    padding-bottom: 0 !important;
    margin-bottom: 0 !important;
    border-bottom: 1.5px solid #334155;
  }
  /* 统一患者信息栏三段间距：横线→第一行 / 第一行→第二行 / 第二行→正文 均约 8px */
  .emr-patient-bar { margin-top: 8px !important; margin-bottom: 8px !important; }
  .emr-patient-bar .emr-patient-row + .emr-patient-row { margin-top: 8px !important; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-note-content { font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-note-content p { margin: 0 0 0.5em 0; }
  ${EMR_SECTION_TITLE_CSS}
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: auto; }
  .print-note-item.note-daily-course { margin-bottom: 18px; padding-bottom: 12px; }
  .print-note-item.note-daily-course:last-child { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }
  .print-note-date { font-size: 14px; font-weight: 600; color: #1a202c; font-family: "SimSun", "宋体", "Songti SC", serif; margin-bottom: 6px; line-height: 1.6; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  .print-note-sign-block { display: flex; justify-content: flex-end; margin-top: 14px; }
  .print-note-sign-inner { display: inline-flex; flex-direction: column; align-items: stretch; min-width: 260px; }
  .print-note-sign-row { display: flex; align-items: flex-end; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; min-height: 28px; }
  .print-note-sign-label { width: 84px; flex-shrink: 0; text-align: left; white-space: nowrap; padding-bottom: 2px; }
  .print-note-sign-name { white-space: nowrap; flex-shrink: 0; padding-left: 4px; padding-bottom: 2px; }
  .print-note-sign-line { flex: 1; min-width: 120px; display: flex; align-items: flex-end; justify-content: center; gap: 6px; height: 28px; border-bottom: 1px solid #1e293b; padding-bottom: 2px; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 28px; overflow: hidden; flex-shrink: 0; }
  .print-note-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-note-sign-date-row { display: flex; align-items: flex-end; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; margin-top: 6px; }
  .print-note-date-label { width: 84px; flex-shrink: 0; text-align: left; white-space: nowrap; padding-bottom: 2px; }
  .print-note-date-val { flex: 1; min-width: 120px; border-bottom: 1px solid #1e293b; padding: 0 4px; padding-bottom: 2px; text-align: center; }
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
      titleEn: SECTION_EN_MAP['日常病程记录'],
      showDivider: false,
      cnFontSize: 40,
      enFontSize: 17,
      titleFontSize: 22,
      cnLetterSpacing: '2px',
      enLetterSpacing: '0.5px',
      titleLetterSpacing: '0.15em',
      hospitalBlockWidth: 430,
    })}
    <div class="emr-patient-bar">
      <div class="emr-patient-row">
        <span>姓名：${patient?.name || ''}</span>
        <span>性别：${patient?.gender || ''}</span>
        <span>年龄：${patient?.age || ''}岁</span>
        <span>科别：${patient?.department || ''}</span>
        <span>病区：${ward || ''}</span>
        <span>床号：${bedNo || ''}</span>
      </div>
      <div class="emr-patient-row">
        <span>${patientNoLabel}：${patientNo || ''}</span>
        <span>入院日期：${admitDateStr || ''}</span>
      </div>
    </div>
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

    const dateStr = new Date().toISOString().slice(0, 10);
    const fileName = `${patient?.name || '患者'}_日常病程记录_${dateStr}`;

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch((err: unknown) => {
          logger.error('导出图片失败', err);
          toast.error('导出图片失败，请稍后重试');
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const handleExportPdf = async () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
    const dateStr = new Date().toISOString().slice(0, 10);
    const inpatientNo = patient.inpatientNo || patient.patientNo || '';
    const fileName = `${patient.name || '患者'}_${inpatientNo}_日常病程记录_${dateStr}`;
    await exportEmrPdf(html, fileName);
  };

  const typeColor: Record<DailyCourseNote['type'], string> = {
    '病程记录': 'bg-slate-100 text-slate-700',
    '主治医师查房': 'bg-blue-100 text-blue-700',
    '主任查房': 'bg-purple-100 text-purple-700',
  };

  const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
  const bedNo = patient?.bedNo || '';
  const patientNo = patient?.patientNo || '';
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
            <BilingualTitle level={1} cn="日常病程记录" />
            <p className="text-sm text-slate-500">
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} · 共 {notes.length} 条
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
          <Button variant="outline" onClick={handleExportPdf}>
            <Download className="w-4 h-4 mr-1" />
            导出 PDF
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
      <EmrA4Container
        className="print:hidden"
        pageHeader={<EmrDocumentHeader title="日常病程记录" patient={patient} centered />}
      >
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
                  </div>
                  <div
                    className="m-0 my-1"
                    style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '13px', lineHeight: 1.7, color: '#1a202c' }}
                    dangerouslySetInnerHTML={{ __html: note.content }}
                  />
                  <EmrSignatureBlock
                    signingDoctor={note.doctor}
                    signatureImgSrc={getSignatureByName(note.doctor, 'doctor')}
                    dateValue={formatDateTime(note.signatureTime || note.date).slice(0, 10)}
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
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(note.date)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="py-3 px-4">
                      <div
                        className="text-sm text-slate-600 leading-relaxed"
                        style={{ fontFamily: 'SimSun, 宋体, serif' }}
                        dangerouslySetInnerHTML={{ __html: note.content }}
                      />
                      <EmrSignatureBlock
                        signingDoctor={note.doctor}
                        signatureImgSrc={getSignatureByName(note.doctor, 'doctor')}
                        dateValue={formatDateTime(note.signatureTime || note.date).slice(0, 10)}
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

      {/* 编辑器对话框（新增 + 编辑共用，A4 纸张样式） */}
      <A4DocumentDialog
        open={showEditor}
        onOpenChange={(open) => !open && setShowEditor(false)}
        title={editingNote ? '编辑病程记录' : '新增病程记录'}
        showToolbar={true}
        printTitle={editorType}
        onSave={handleSaveEditor}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setShowEditor(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSaveEditor}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </>
        }
      >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#000' }}>
          {/* 记录类型 */}
          <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>记录类型：</span>
            <div className="flex gap-2" style={{ gap: '8px' }}>
              {(['病程记录', '主治医师查房', '主任查房'] as const).map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={editorType === t ? 'default' : 'outline'}
                  onClick={() => setEditorType(t)}
                  className="text-xs h-7"
                >
                  {t}
                </Button>
              ))}
            </div>
          </div>

          {/* 标题行 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '16px', marginBottom: '16px', marginTop: '8px' }}>
            {editorType}
          </div>

          {/* 日期 */}
          <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ whiteSpace: 'nowrap' }}>记录日期：</span>
            <DateTimePicker
              value={editorDate}
              onChange={setEditorDate}
              placeholder="选择日期时间"
              className="w-56"
              size="sm"
            />
          </div>

          {/* 正文编辑区 */}
          <div style={{ marginTop: '8px' }}>
            <RichTextEditor
              value={editorContentHtml}
              onChange={setEditorContentHtml}
              minHeight="420px"
              showTitleBar={false}
            />
          </div>

          {/* 签名区 */}
          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>签名医生：</span>
                <div style={{ width: '180px' }}>
                  <SignatureSelect
                    role="doctor"
                    value={editorDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setEditorDoctor(doc.name)}
                    onRevoke={() => setEditorDoctor('')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </A4DocumentDialog>
    </div>
  );
}
