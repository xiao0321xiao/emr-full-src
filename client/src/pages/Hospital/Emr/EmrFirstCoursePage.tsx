import { useState, useEffect } from 'react';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  Stethoscope,
  Save,
  CheckCircle,
  Printer,
  Clock,
  Image as ImageIcon,
  Edit,
  Download,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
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
  extractSectionTitle,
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

interface CourseNote {
  id: string;
  date: string;
  doctor: string;
  type: string;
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



export default function EmrFirstCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [notes, setNotes] = useState<CourseNote[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');

  const [newContentHtml, setNewContentHtml] = useState('<p><br></p>');
  const [newNoteDoctor, setNewNoteDoctor] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [patient, setPatient] = useEmrPatient();

  const STORAGE_KEY = 'emr_first_course';

  // 切换患者时加载（优先 localStorage，空时从后端加载 first_progress）
  useEffect(() => {
    if (!patient) {
      setNotes([]);
      setSigningDoctor('');
      setNewContentHtml('<p><br></p>');
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      let localNotes: CourseNote[] = [];
      let localSigningDoctor = '';
      let localStatus: 'draft' | 'pending-review' | 'completed' = 'draft';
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
            localStatus = parsed.status || 'draft';
          }
        }
      } catch {
        localNotes = [];
        localSigningDoctor = '';
      }

      if (!cancelled) {
        const converted = localNotes.map((n: CourseNote) => ({
          ...n,
          content: isHtml(n.content) ? n.content : plainTextToHtml(n.content),
        }));
        setNotes(converted);
        setSigningDoctor(localSigningDoctor);
        setStatus(localStatus);
      }

      // localStorage 为空 → 优先从云端 doc_records 恢复，再降级到 HIS
      if (localNotes.length === 0) {
        let cloudRestored = false;
        try {
          const cloudRes = await listDocRecords({ patientId: patient.id, docId: 16 });
          const cloudItems = cloudRes.items || [];
          if (cloudItems.length > 0) {
            const fcNotes: CourseNote[] = cloudItems.map((item) => {
              const fd = item.formData || {};
              const richContent = fd.richContent;
              let content = '';
              if (richContent && typeof richContent === 'string' && richContent.trim()) {
                content = richContent;
              } else {
                // 从结构化字段拼接
                const parts: string[] = [];
                if (fd.caseSummary) parts.push(`病例特点：${fd.caseSummary}`);
                if (fd.diagnosisBasis) parts.push(`诊断依据：${fd.diagnosisBasis}`);
                if (fd.differentialDiagnosis) parts.push(`鉴别诊断：${fd.differentialDiagnosis}`);
                if (fd.treatmentPlan) parts.push(`诊疗计划：${fd.treatmentPlan}`);
                // 其他 textarea 字段
                for (const [k, v] of Object.entries(fd)) {
                  if (v && typeof v === 'string' && v.length > 20 &&
                    !['richContent', 'patientName', 'gender', 'age', 'inpatientNo',
                      'department', 'bedNo', 'recordDateTime', 'recorder',
                      'doctorSignature', 'caseSummary', 'diagnosisBasis',
                      'differentialDiagnosis', 'treatmentPlan'].includes(k)) {
                    parts.push(`${k}：${v}`);
                  }
                }
                content = parts.length > 0 ? parts.join('\n\n') : '';
              }
              const recordDateRaw = fd.recordDateTime || item.updatedAt || item.createdAt;
              const recordDate = Array.isArray(recordDateRaw) ? recordDateRaw[0] : recordDateRaw;
              const doctorRaw = item.doctorName || fd.recorder || '';
              const doctor = Array.isArray(doctorRaw) ? doctorRaw[0] : doctorRaw;
              return {
                id: item.id,
                date: recordDate,
                doctor,
                type: item.docName || '首次病程记录',
                content,
                signatureTime: item.updatedAt,
              };
            });
            fcNotes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            if (!cancelled && fcNotes.length > 0) {
              const converted = fcNotes.map((n: CourseNote) => ({
                ...n,
                content: isHtml(n.content) ? n.content : plainTextToHtml(n.content),
              }));
              setNotes(converted);
              setStatus('completed');
              cloudRestored = true;
              logger.debug(`从云端恢复首次病程记录 patientId=${patient.id} count=${fcNotes.length}`);
            }
          }
        } catch (cloudErr) {
          logger.warn('从云端 doc_records 恢复首次病程记录失败', cloudErr);
        }

        // 云端也没有，且是住院患者 → 从 HIS 后端加载
        if (!cloudRestored && patient.inpatientNo && patient.patientType !== '门诊') {
          setLoadingBackend(true);
          try {
            const allNotes = await hisApi.listProgressNotes(patient.id);
            const fcNotes: CourseNote[] = allNotes
              .filter((n) => n.noteType === 'first_progress')
              .map((n) => ({
                id: n.id,
                date: n.noteTime,
                doctor: n.doctorName || '',
                type: n.title || '首次病程记录',
                content: n.content,
                signatureTime: n.noteTime,
              }));
            fcNotes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            if (!cancelled) {
              const converted = fcNotes.map((n: CourseNote) => ({
                ...n,
                content: isHtml(n.content) ? n.content : plainTextToHtml(n.content),
              }));
              setNotes(converted);
              setStatus(fcNotes.length > 0 ? 'completed' : 'draft');
            }
          } catch (err) {
            logger.warn('从后端加载首次病程记录失败', err);
          } finally {
            if (!cancelled) setLoadingBackend(false);
          }
        }
      }

      if (!cancelled) {
        setShowEditDialog(false);
        setNewContentHtml('<p><br></p>');
        setNewNoteDoctor('');
      }
    };

    loadData();
    return () => { cancelled = true; };
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ notes, signingDoctor, status }));
    } catch {
      // ignore
    }
  }, [notes, signingDoctor, status, patient]);

  const openEditDialog = () => {
    if (notes.length > 0) {
      setNewContentHtml(isHtml(notes[0].content) ? notes[0].content : plainTextToHtml(notes[0].content));
      setNewNoteDoctor(notes[0].doctor || signingDoctor || '');
    } else {
      setNewContentHtml('<p><br></p>');
      setNewNoteDoctor(signingDoctor || '');
    }
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!htmlToPlainText(newContentHtml).trim()) {
      toast.error('请输入病程内容');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!newNoteDoctor.trim()) {
      toast.error('请选择签名医生');
      return;
    }
    const sigTime = formatDateTime(new Date().toISOString());
    if (notes.length > 0) {
      // 更新第一条病程记录
      setNotes((prev) => {
        const updated = [...prev];
        updated[0] = {
          ...updated[0],
          content: newContentHtml,
          doctor: newNoteDoctor,
          signatureTime: sigTime,
        };
        return updated;
      });
    } else {
      // 新增第一条病程记录
      const newNote: CourseNote = {
        id: `FC-${Date.now()}`,
        date: sigTime,
        doctor: newNoteDoctor,
        type: '首次病程记录',
        content: newContentHtml,
        signatureTime: sigTime,
      };
      setNotes([newNote]);
    }
    setSigningDoctor(newNoteDoctor);
    setShowEditDialog(false);
    toast.success('首次病程记录已保存');
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    toast.success('首次病程记录已提交审核');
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

    const notesHtml = notes.length === 0
      ? '<p class="print-empty">暂无病程记录</p>'
      : notes.map((note: CourseNote, idx: number) => {
          const sigUrl = getSignatureByName(note.doctor, 'doctor');
          const sigDate = note.signatureTime || note.date;
          const sigDateFormatted = formatDateTime(sigDate);
          const rawContent = note.content || '';
          // 首条记录：若首行是与文书同名的标题则跳过，避免与页眉重复
          const contentToRender = (() => {
            if (idx !== 0) return rawContent;
            const lines = rawContent.split('\n');
            if (lines.length === 0) return rawContent;
            const firstTitle = extractSectionTitle(lines[0]);
            if (firstTitle && firstTitle.replace(/^[一二三四五六七八九十]+、/, '').replace(/^\d+[.、]\s*/, '').trim() === '首次病程记录') {
              return lines.slice(1).join('\n');
            }
            return rawContent;
          })();
          const contentHtml = renderEmrSectionsHtml(contentToRender);
          const hasSignatureInContent = /医师签名|医生签名|签名：/.test(note.content || '');
          const signatureBlock = hasSignatureInContent
            ? ''
            : `
              <div class="print-note-sign-block">
                <div class="print-note-sign-inner">
                  <div class="print-note-sign-row">
                    <span class="print-note-sign-label">医师签名：</span>
                    <span class="print-note-sign-name">${note.doctor || '＿＿＿'}</span>
                    ${sigUrl ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="医师签名" /></span>` : ''}
                  </div>
                  <div class="print-note-sign-date-row">
                    <span class="print-note-date-label">日　　期：</span>
                    <span class="print-note-date-val">${sigDateFormatted}</span>
                  </div>
                </div>
              </div>`;
          // 首次病程记录：无序号、无 meta 行，正文直接衔接页眉
          return `
            <div class="print-note-item note-first-course">
              <div class="print-note-content">${contentHtml}</div>
              ${signatureBlock}
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>首次病程记录</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-letterhead { position: relative; margin-bottom: 0 !important; }
  /* 统一患者信息栏三段间距：横线→第一行 / 第一行→第二行 / 第二行→正文 均约 8px */
  .print-header { margin-bottom: 0 !important; }
  .print-header-divider { margin-bottom: 0 !important; }
  .emr-patient-bar { margin-top: 8px !important; margin-bottom: 8px !important; }
  .emr-patient-bar .emr-patient-row + .emr-patient-row { margin-top: 8px !important; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-note-content { font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-note-content p { margin: 0 0 0.5em 0; }
  ${EMR_SECTION_TITLE_CSS}
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: auto; }
  .print-note-item.note-first-course { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }
  .print-note-item.note-first-course .print-note-content { margin-top: 0; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  .print-note-sign-block { display: flex; justify-content: flex-end; margin-top: 14px; }
  .print-note-sign-inner { display: inline-flex; flex-direction: column; align-items: stretch; min-width: 220px; }
  .print-note-sign-row { display: flex; align-items: flex-end; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; min-height: 28px; }
  .print-note-sign-label { width: 72px; flex-shrink: 0; text-align: right; white-space: nowrap; padding-bottom: 2px; }
  .print-note-sign-name { white-space: nowrap; flex-shrink: 0; padding-left: 4px; padding-bottom: 2px; }
  .print-note-sign-img { flex: 1; min-width: 90px; display: flex; align-items: flex-end; justify-content: flex-end; height: 28px; border-bottom: 1px solid #1e293b; padding-right: 4px; }
  .print-note-sign-img img { max-width: 90px; max-height: 28px; width: auto; height: auto; object-fit: contain; background: transparent; }
  .print-note-sign-date-row { display: flex; align-items: flex-end; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; margin-top: 6px; }
  .print-note-date-label { width: 72px; flex-shrink: 0; text-align: right; white-space: nowrap; padding-bottom: 2px; }
  .print-note-date-val { flex: 1; min-width: 90px; border-bottom: 1px solid #1e293b; padding-left: 4px; padding-bottom: 2px; }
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
      title: '首次病程记录',
      titleEn: SECTION_EN_MAP['首次病程记录'],
      showDivider: true,
      dividerWidth: '1.5px',
      cnFontSize: 40,
      enFontSize: 17,
      titleFontSize: 22,
      cnLetterSpacing: '2px',
      enLetterSpacing: '0.5px',
      titleLetterSpacing: '0.15em',
      hospitalBlockWidth: 430,
    })}
  </div>
  <div class="emr-patient-bar">
    <div class="emr-patient-row">
      <span>姓名：${patient?.name || '—'}</span>
      <span>性别：${patient?.gender || '—'}</span>
      <span>年龄：${patient?.age || ''}岁</span>
      <span>科别：${patient?.department || '—'}</span>
      <span>病区：${ward || '—'}</span>
      <span>床号：${bedNo || '—'}</span>
    </div>
    <div class="emr-patient-row">
      <span>${patientNoLabel}：${patientNo || '—'}</span>
      <span>入院日期：${admitDateStr || '—'}</span>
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
    printDocument(buildPrintHtml(), '首次病程记录');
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
    const fileName = `${patient?.name || '患者'}_首次病程记录_${dateStr}`;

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
    const fileName = `${patient.name || '患者'}_${inpatientNo}_首次病程记录_${dateStr}`;
    await exportEmrPdf(html, fileName);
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
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <BilingualTitle level={1} cn="首次病程记录" />
            <p className="text-sm text-slate-500">
              患者：{patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} {patient?.bedNo || ''}床 · 共 {notes.length} 条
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
          <Button variant="outline" onClick={openEditDialog}>
            <Edit className="w-4 h-4 mr-1" />
            编辑
          </Button>
          {status !== 'completed' && (
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={status === 'pending-review'}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              {status === 'pending-review' ? '待质控' : '提交审核'}
            </Button>
          )}
        </div>
      </div>

      {/* A4 文档视图：表头 + 内容 + 签名 */}
      <EmrA4Container
        className="print:hidden"
        pageHeader={<EmrDocumentHeader title="首次病程记录" patient={patient} centered />}
      >
          {/* 正文内容区：紧接表头，无大片空白 */}
          <div className="text-sm text-slate-800" style={{ fontFamily: 'SimSun, 宋体, serif', lineHeight: 1.7 }}>
            {notes.length === 0 ? (
              <p className="text-center text-slate-400 py-4">暂无病程记录</p>
            ) : (
              <div className="space-y-2">
                {notes.map((note: CourseNote) => (
                  <div key={note.id} className="pb-2 border-b border-dashed border-slate-200 last:border-b-0 last:pb-0">
                    {/* 记录头部 */}
                    <div className="flex items-center gap-4 text-xs text-slate-500 mb-1 pb-0.5 border-b border-slate-100">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(note.date)}
                      </span>
                    </div>
                    {/* 记录正文 */}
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

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        title="编辑首次病程记录"
        showToolbar={true}
        printTitle="首次病程记录"
        onSave={handleSaveEdit}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSaveEdit}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </>
        }
      >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#000' }}>
          {/* 文书标题 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '18px', marginBottom: '20px' }}>
            首次病程记录
          </div>

          {/* 患者信息栏 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patient?.name || '＿＿＿'}</span>
              <span>性别：{patient?.gender || '＿＿＿'}</span>
              <span>年龄：{patient?.age ? patient.age + '岁' : '＿＿＿'}</span>
              <span>科别：{patient?.department || '＿＿＿'}</span>
              <span>床号：{patient?.bedNo || '＿＿＿'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '＿＿＿'}</span>
              <span>入院日期：{formatDateTime(patient?.admissionDate) || '＿＿＿'}</span>
            </div>
          </div>

          {/* 正文编辑区 */}
          <div style={{ marginTop: '8px' }}>
            <RichTextEditor
              value={newContentHtml}
              onChange={setNewContentHtml}
              minHeight="420px"
              showTitleBar={false}
            />
          </div>

          {/* 签名区 */}
          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>医师签名：</span>
                <div style={{ width: '180px' }}>
                  <SignatureSelect
                    role="doctor"
                    value={newNoteDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setNewNoteDoctor(doc.name)}
                    onRevoke={() => setNewNoteDoctor('')}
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
