import { useState, useEffect } from 'react';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  Stethoscope,
  Plus,
  Save,
  CheckCircle,
  Printer,
  Clock,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useEmrPatient } from './EmrPatientContext';
import {
  EmrDocumentHeader,
  EmrSignatureBlock,
  EmrA4Container,
  formatDateTime,
} from './components/EmrDocumentHeader';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface CourseNote {
  id: string;
  date: string;
  doctor: string;
  type: string;
  content: string;
  signatureTime?: string;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

const INITIAL_NOTES: CourseNote[] = [];

export default function EmrFirstCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [notes, setNotes] = useState<CourseNote[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newNoteDoctor, setNewNoteDoctor] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [patient, setPatient] = useEmrPatient();

  const STORAGE_KEY = 'emr_first_course';

  // 切换患者时加载（优先 localStorage，空时从后端加载 first_progress）
  useEffect(() => {
    if (!patient) {
      setNotes([]);
      setSigningDoctor('');
      setShowNew(false);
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
        setShowNew(false);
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

  const handleAddNote = () => {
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
    const sigTime = formatDateTime(new Date().toISOString());
    const newNote: CourseNote = {
      id: `FC-${Date.now()}`,
      date: sigTime,
      doctor: newNoteDoctor,
      type: '病程记录',
      content: newContent,
      signatureTime: sigTime,
    };
    setNotes((prev) => [newNote, ...prev]);
    setNewContent('');
    setNewNoteDoctor('');
    setShowNew(false);
    toast.success('首次病程记录已保存');
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    toast.success('首次病程记录已提交审核');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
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
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 次</span>
                <span>${note.type}</span>
                <span>${formatDateTime(note.date)}</span>
              </div>
              <pre class="print-pre">${note.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              <div class="print-note-sign-block">
                <div class="print-note-sign-inner">
                  <div class="print-note-sign-row">
                    <span class="print-note-sign-label">医师签名：</span>
                    <span class="print-note-sign-name">${note.doctor || '＿＿＿'}</span>
                    ${sigUrl ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="医师签名" /></span>` : ''}
                  </div>
                  <div class="print-note-sign-date-row">
                    <span>日　　期</span>
                    <span>${sigDateFormatted}</span>
                  </div>
                </div>
              </div>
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
  .print-header { position: relative; padding-bottom: 4px; margin-bottom: 14px; border-bottom: 1.5px solid #334155; }
  .print-hospital-row { display: flex; align-items: center; justify-content: center; gap: 0; margin-bottom: 4px; }
  .print-hospital-emblem { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-text { text-align: center; display: flex; flex-direction: column; align-items: center; }
  .print-hospital-cn, .print-hospital-en { display: inline-block; width: 420px; text-align: center; }
  .print-hospital-cn { font-family: "SimHei", "微软雅黑", sans-serif; font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.3; letter-spacing: 0.55em; }
  .print-hospital-en { font-family: Georgia, "Times New Roman", serif; font-size: 11px; color: #475569; letter-spacing: 0.3em; line-height: 1.3; margin-top: 3px; }
  .print-title-main {
    text-align: center;
    font-family: "SimHei", "微软雅黑", sans-serif;
    font-size: 22px; font-weight: bold; color: #1e293b;
    letter-spacing: 6px; margin: 6px 0 8px 0; line-height: 1.3;
  }
  .print-patient-bar {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 12.5px; color: #1e293b;
    padding: 2px 0; line-height: 1.6;
  }
  .print-patient-bar span { white-space: nowrap; font-size: 12px; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: auto; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  .print-note-sign-block { display: flex; justify-content: flex-end; margin-top: 14px; }
  .print-note-sign-inner { display: inline-flex; flex-direction: column; align-items: flex-start; }
  .print-note-sign-row { display: flex; align-items: center; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; }
  .print-note-sign-label { white-space: nowrap; flex-shrink: 0; }
  .print-note-sign-name { white-space: nowrap; flex-shrink: 0; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 24px; overflow: hidden; flex-shrink: 0; margin-left: 4px; }
  .print-note-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-note-sign-date-row { width: 100%; display: flex; justify-content: space-between; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; margin-top: 2px; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-hospital-row">
      <img src="${emblemUrl}" class="print-hospital-emblem" alt="院徽" />
      <div class="print-hospital-text">
        <div class="print-hospital-cn">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <h1 class="print-title-main">首 次 病 程 记 录</h1>
    <div class="print-patient-bar">
      <span>姓名：${patient?.name || ''}　性别：${patient?.gender || ''}　年龄：${patient?.age || ''}岁　科别：${patient?.department || ''}</span>
      <span>床号：${bedNo || ''}　${patientNoLabel}：${patientNo || ''}　入院日期：${admitDateStr || ''}</span>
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
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.open();
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    var tryPrint = function() {
      try { printWindow.focus(); printWindow.print(); } catch(e) {
        setTimeout(tryPrint, 100);
      }
    };
    if (printWindow.document.readyState === 'complete') {
      setTimeout(tryPrint, 100);
    } else {
      printWindow.onload = function() { setTimeout(tryPrint, 100); };
    }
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
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">首次病程记录</h2>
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
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          {status === 'draft' && (
            <Button variant="outline" onClick={() => {
              setNewNoteDoctor(signingDoctor || '');
              setShowNew(!showNew);
            }}>
              <Plus className="w-4 h-4 mr-1" />
              编辑病程
            </Button>
          )}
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

      {/* 新增病程 */}
      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">编辑首次病程记录</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={newContent || notes[0]?.content}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[300px] text-sm whitespace-pre-wrap"
              placeholder="请输入首次病程记录内容..."
            />
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">签名医生：</span>
                <div className="w-48">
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
              <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleAddNote}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* A4 文档视图：表头 + 内容 + 签名 */}
      <EmrA4Container className="print:hidden">
          <EmrDocumentHeader title="首 次 病 程 记 录" patient={patient} />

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
                      <span className="font-medium text-slate-600">{note.type}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(note.date)}
                      </span>
                    </div>
                    {/* 记录正文 */}
                    <pre
                      className="whitespace-pre-wrap m-0 my-1"
                      style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '13px', lineHeight: 1.7, color: '#1a202c' }}
                    >
                      {note.content}
                    </pre>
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

    </div>
  );
}
