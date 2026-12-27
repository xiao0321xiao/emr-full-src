import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import {deriveWardFromDept, getPatientNoLabel, normalizeDepartmentName } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  Stethoscope,
  Save,
  CheckCircle,
  Printer,
  Clock,
  Image as ImageIcon,
  Edit,
  Trash2,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';
import { useEmrPatient } from './EmrPatientContext';
import {
  printDocument,
  getPrintSignBlockCss,
  buildPrintSignatureBlock,
  buildPrintInfoBar,
  escapePrintHtml,
  REPEAT_HEADER_CSS,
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
import { formatCnDateTimeFull } from '@client/src/utils/format-cn-datetime';


interface CourseNote {
  id: string;
  date: string;
  doctor: string;
  /** 协同签名医师（可多个），doctor 为第一签名医师 */
  coDoctors?: string[];
  type: string;
  content: string;
  signatureTime?: string;
}

/** 签名医师串：主签名 + 协同签名，统一用 / 分隔交给签名区拆分 */
function joinNoteDoctors(note: CourseNote): string {
  const list = [note.doctor, ...(note.coDoctors || [])]
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  return Array.from(new Set(list)).join('/');
}

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrFirstCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [notes, setNotes] = useState<CourseNote[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');

  const [newContent, setNewContent] = useState('');
  const [newNoteDoctor, setNewNoteDoctor] = useState('');
  const [newNoteCoDoctors, setNewNoteCoDoctors] = useState<string[]>([]);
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
      setNewContent('');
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
        setNotes(localNotes);
        setSigningDoctor(localSigningDoctor);
        setStatus(localStatus);
      }

      // localStorage 为空且是住院患者 → 从后端加载
      if (localNotes.length === 0 && patient.inpatientNo && patient.patientType !== '门诊') {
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
            setNotes(fcNotes);
            setStatus(fcNotes.length > 0 ? 'completed' : 'draft');
          }
        } catch (err) {
          logger.warn('从后端加载首次病程记录失败', err);
        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      }

      if (!cancelled) {
        setShowEditDialog(false);
        setNewContent('');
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
      setNewContent(notes[0].content);
      setNewNoteDoctor(notes[0].doctor || signingDoctor || '');
      setNewNoteCoDoctors(notes[0].coDoctors || []);
    } else {
      setNewContent('');
      setNewNoteDoctor(signingDoctor || '');
      setNewNoteCoDoctors([]);
    }
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!newContent.trim()) {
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
    const sigTime = new Date().toISOString();
    if (notes.length > 0) {
      // 更新第一条病程记录
      setNotes((prev) => {
        const updated = [...prev];
        updated[0] = {
          ...updated[0],
          content: newContent,
          doctor: newNoteDoctor,
          coDoctors: newNoteCoDoctors,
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
        coDoctors: newNoteCoDoctors,
        type: '首次病程记录',
        content: newContent,
        signatureTime: sigTime,
      };
      setNotes([newNote]);
    }
    setSigningDoctor([newNoteDoctor, ...newNoteCoDoctors].filter(Boolean).join('/'));
    setShowEditDialog(false);
    toast.success('首次病程记录已保存');
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    toast.success('首次病程记录已提交审核');
  };

  /* 单条删除：首次病程记录可逐条删除 */
  const handleDeleteNote = (note: CourseNote) => {
    if (!window.confirm(`确定删除这条首次病程记录（${formatCnDateTimeFull(note.date)}）吗？删除后不可恢复。`)) return;
    setNotes((prev) => prev.filter((n) => n.id !== note.id));
    if (!note.id.startsWith('FC-') && patient?.inpatientNo) {
      hisApi.deleteProgressNote(note.id).catch((err) => {
        logger.warn('删除后端首次病程记录失败，仅本地已移除', err);
      });
    }
    toast.success('已删除该条首次病程记录');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = NAILONG_EMBLEM_DATA_URL;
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
          const sigDateFormatted = formatCnDateTimeFull(sigDate);
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 次</span>
                <span>${formatCnDateTimeFull(note.date)}</span>
              </div>
              <pre class="print-pre">${escapePrintHtml(note.content)}</pre>
              ${buildPrintSignatureBlock(joinNoteDoctors(note), sigUrl, sigDateFormatted)}
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>首次病程记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${EMR_HEADER_CSS}
  ${REPEAT_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: auto; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  ${getPrintSignBlockCss()}
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <table class="print-repeat-table"><thead><tr><td class="print-repeat-head">
  <div class="print-letterhead">
    ${buildPrintHeaderHtml({
      emblemUrl,
      hospitalName: hName,
      hospitalEn: hEn,
      title: '首次病程记录',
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
      { label: '科别', value: normalizeDepartmentName(patient?.department) },
      { label: '病区', value: ward || '' },
      { label: '床号', value: bedNo || '' },
      { label: patientNoLabel, value: patientNo || '' },
      { label: '入院日期', value: admitDateStr || '' },
    ])}
  </div>
  </td></tr></thead><tbody><tr><td class="print-repeat-body">
  <div class="print-body">${notesHtml}</div>
  </td></tr></tbody></table>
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

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '首次病程记录',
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

  const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
  const bedNo = patient?.bedNo || '';
  const patientNo = patient?.patientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">首次病程记录</h2>
            <p className="text-sm text-slate-500">
              患者：{patient?.name || '未选择'} · {patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'} {patient?.bedNo || ''}床 · 共 {notes.length} 条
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
      <EmrA4Container className="print:hidden">
          <EmrDocumentHeader title="首次病程记录" patient={patient} />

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
                        {formatCnDateTimeFull(note.date)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs px-2 ml-auto text-slate-500 hover:text-red-600 print:hidden"
                        onClick={() => handleDeleteNote(note)}
                        aria-label="删除首次病程记录"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        删除
                      </Button>
                    </div>
                    {/* 记录正文 */}
                    <pre
                      className="whitespace-pre-wrap m-0 my-1"
                      style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '13px', lineHeight: 1.7, color: '#1a202c' }}
                    >
                      {note.content}
                    </pre>
                    <EmrSignatureBlock
                      signingDoctor={joinNoteDoctors(note)}
                      signatureImgSrc={getSignatureByName(note.doctor, 'doctor')}
                      dateValue={note.signatureTime || note.date}
                      showTime
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
      </EmrA4Container>

      {/* 编辑弹窗 */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-[1400px] max-h-[calc(100vh-48px)] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">编辑首次病程记录</DialogTitle>
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 whitespace-nowrap">病程内容：</label>
                <Textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="min-h-[300px] text-sm whitespace-pre-wrap font-[SimSun,宋体,serif]"
                  placeholder="请输入首次病程记录内容..."
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600 whitespace-nowrap">签名医生：</span>
                <div className="w-48">
                  <SignatureSelect
                    role="doctor"
                    multiple
                    values={[newNoteDoctor, ...newNoteCoDoctors].filter(Boolean)}
                    label=""
                    editable
                    variant="button"
                    onChange={(names) => {
                      setNewNoteDoctor(names[0] || '');
                      setNewNoteCoDoctors(names.slice(1));
                    }}
                    onRevoke={() => {
                      setNewNoteDoctor('');
                      setNewNoteCoDoctors([]);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={handleSaveEdit}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AiDocWriterPanel
        docKey="first_course"
        docType="first-course"
        docTitle="首次病程记录"
        patient={patient}
        currentText={newContent}
        onApply={(text) => {
          setNewContent(text);
          setNewNoteDoctor((prev) => prev || notes[0]?.doctor || '');
          setNewNoteCoDoctors((prev) => (prev.length > 0 ? prev : notes[0]?.coDoctors || []));
          setShowEditDialog(true);
        }}
      />
    </div>
  );
}
