import { useState, useEffect } from 'react';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  UserCheck,
  FileText,
  Plus,
  Save,
  Printer,
  CheckCircle,
  Clock,
  Image as ImageIcon,
  Pencil,
  Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import { Input } from '@client/src/components/ui/input';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import { DateTimePicker } from '@client/src/components/ui/date-time-picker';
import PatientSelect from '@client/src/components/PatientSelect';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Calendar } from '@client/src/components/ui/calendar';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { useEmrPatient } from './EmrPatientContext';
import { printDocument, exportEmrPdf } from './utils/print-utils';
import {
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';
import {
  EmrDocumentHeader,
  EmrSignatureBlock,
  EmrA4Container,
  formatDateTime,
} from './components/EmrDocumentHeader';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface RoundsRecord {
  id: string;
  date: string;
  doctor: string;
  level: '主任医师' | '副主任医师' | '主治医师';
  content: string;
  signed: boolean;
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

const INITIAL_RECORDS: RoundsRecord[] = [];

function levelFromTitle(title: string): RoundsRecord['level'] {
  if (title.includes('主任医师')) return '主任医师';
  if (title.includes('副主任医师')) return '副主任医师';
  if (title.includes('主治医师')) return '主治医师';
  return '主治医师';
}

function levelFromBackend(
  noteType: string,
  title: string
): RoundsRecord['level'] | null {
  if (noteType !== 'senior_rounding') return null;
  return levelFromTitle(title);
}

function mapLevelToBackend(
  level: RoundsRecord['level']
): { noteType: 'senior_rounding'; title: string } {
  return { noteType: 'senior_rounding', title: `${level}查房记录` };
}
 
export default function EmrRoundsPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<RoundsRecord[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  // 统一编辑器状态（新增 + 编辑共用）
  const [showEditor, setShowEditor] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RoundsRecord | null>(null);
  const [editorLevel, setEditorLevel] = useState<RoundsRecord['level']>('主治医师');
  const [editorContentHtml, setEditorContentHtml] = useState('<p><br></p>');
  const [editorDoctor, setEditorDoctor] = useState('');
  const [editorDate, setEditorDate] = useState('');
  const [patient, setPatient] = useEmrPatient();
  const STORAGE_KEY = 'emr_rounds';

  // 切换患者时加载（优先 localStorage，空时从后端加载 senior_rounding）
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setSigningDoctor('');
      setShowEditor(false);
      setEditingRecord(null);
      setEditorContentHtml('<p><br></p>');
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      let localRecords: RoundsRecord[] = [];
      let localSigningDoctor = '';
      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            localRecords = parsed;
          } else {
            localRecords = parsed.records || [];
            localSigningDoctor = parsed.signingDoctor || '';
          }
        }
      } catch {
        localRecords = [];
        localSigningDoctor = '';
      }

      if (!cancelled) {
        // 按时间正序排列（最早在上）
        const sorted = [...localRecords]
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .map((r: RoundsRecord) => ({
            ...r,
            content: isHtml(r.content) ? r.content : plainTextToHtml(r.content),
          }));
        setRecords(sorted);
        setSigningDoctor(localSigningDoctor);
      }

      if (localRecords.length === 0 && patient.inpatientNo && patient.patientType !== '门诊') {
        setLoadingBackend(true);
        try {
          const allNotes = await hisApi.listProgressNotes(patient.id);
          const roundsRecords: RoundsRecord[] = allNotes
            .filter((n) => n.noteType === 'senior_rounding')
            .map((n) => ({
              id: n.id,
              date: n.noteTime,
              doctor: n.doctorName || '',
              level: levelFromTitle(n.title),
              content: n.content,
              signed: true,
              signatureTime: n.noteTime,
            }));
          // 按时间正序展示（最早在前）
          roundsRecords.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          if (!cancelled) {
            const converted = roundsRecords.map((r: RoundsRecord) => ({
              ...r,
              content: isHtml(r.content) ? r.content : plainTextToHtml(r.content),
            }));
            setRecords(converted);
          }
        } catch (err) {
          logger.warn('从后端加载查房记录失败', err);
        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      }

      if (!cancelled) {
        setShowEditor(false);
        setEditorContentHtml('<p><br></p>');
        setEditorDoctor('');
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
      localStorage.setItem(key, JSON.stringify({ records, signingDoctor }));
    } catch {
      // ignore
    }
  }, [records, signingDoctor, patient]);

  const handleOpenEditorNew = () => {
    setEditingRecord(null);
    setEditorLevel('主治医师');
    setEditorContentHtml('<p><br></p>');
    setEditorDoctor(signingDoctor || '');
    setEditorDate(formatDateTime(new Date().toISOString()));
    setShowEditor(true);
  };

  const handleOpenEditorEdit = (record: RoundsRecord) => {
    setEditingRecord(record);
    setEditorLevel(record.level);
    setEditorContentHtml(record.content);
    setEditorDoctor(record.doctor);
    setEditorDate(record.date);
    setShowEditor(true);
  };

  const getEditorDateObj = (): Date | undefined => {
    const d = new Date(editorDate.replace(/\//g, '-'));
    return Number.isNaN(d.getTime()) ? undefined : d;
  };

  const handlePickDate = (date: Date | undefined) => {
    if (!date) return;
    const timeMatch = editorDate.match(/(\d{1,2}:\d{2}(:\d{2})?)/);
    const timePart = timeMatch ? timeMatch[1] : '09:00:00';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    setEditorDate(`${y}/${m}/${d} ${timePart}`);
  };

  const handleSaveEditor = () => {
    if (!htmlToPlainText(editorContentHtml).trim()) {
      toast.error('请输入查房记录内容');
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

    if (!editingRecord) {
      // 新增模式
      const newRecord: RoundsRecord = {
        id: `R-${Date.now()}`,
        date: editorDate,
        doctor: editorDoctor,
        level: editorLevel,
        content: editorContentHtml,
        signed: true,
        signatureTime: sigTime,
      };
      setRecords((prev) => {
        const updated = [...prev, newRecord];
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      if (patient?.inpatientNo) {
        const { noteType: backendType, title } = mapLevelToBackend(editorLevel);
        hisApi
          .createProgressNote({
            inpatientId: patient.id,
            noteType: backendType,
            title,
            content: editorContentHtml,
            doctorName: editorDoctor,
            noteTime: editorDate,
          })
          .catch((err) => logger.warn('保存查房记录到后端失败', err));
      }
      toast.success('查房记录已保存');
    } else {
      // 编辑模式
      setRecords((prev) => {
        const updated = prev.map((r) =>
          r.id === editingRecord.id
            ? {
                ...r,
                level: editorLevel,
                content: editorContentHtml,
                doctor: editorDoctor,
                date: editorDate,
                signatureTime: sigTime,
              }
            : r
        );
        updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return updated;
      });
      if (patient?.inpatientNo && editingRecord.id.startsWith('R-')) {
        const { noteType: backendType, title } = mapLevelToBackend(editorLevel);
        hisApi
          .createProgressNote({
            inpatientId: patient.id,
            noteType: backendType,
            title,
            content: editorContentHtml,
            doctorName: editorDoctor,
            noteTime: editorDate,
          })
          .catch((err) => logger.warn('更新查房记录到后端失败', err));
      }
      toast.success('查房记录已更新');
    }

    if (!signingDoctor && editorDoctor) {
      setSigningDoctor(editorDoctor);
    }
    setShowEditor(false);
    setEditingRecord(null);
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
    const sortedRecords = [...records].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const recordsHtml = sortedRecords.length === 0
      ? '<p class="print-empty">暂无查房记录</p>'
      : sortedRecords.map((record: RoundsRecord, idx: number) => {
          const sigUrl = getSignatureByName(record.doctor, 'doctor');
          const sigDate = record.signatureTime || record.date;
          const sigDateFormatted = formatDateTime(sigDate);
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 次</span>
                <span>${record.level}查房</span>
                <span>${formatDateTime(record.date)}</span>
              </div>
              <div class="print-note-content">${record.content}</div>
              <div class="print-note-sign-block">
                <div class="print-note-sign-inner">
                  <div class="print-note-sign-row">
                    <span class="print-note-sign-label">医师签名：</span>
                    <span class="print-note-sign-line">
                      <span class="print-note-sign-name">${record.doctor || '＿＿＿'}</span>
                      ${sigUrl ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="医师签名" /></span>` : ''}
                    </span>
                  </div>
                  <div class="print-note-sign-date-row">
                    <span class="print-note-date-label">日　　期：</span>
                    <span class="print-note-date-val">${sigDateFormatted}</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>上级医师查房记录</title>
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
      title: '上级医师查房记录',
      titleEn: SECTION_EN_MAP['上级医师查房记录'],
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
  <div class="print-body">${recordsHtml}</div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '查房记录');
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
    const fileName = `${patient?.name || '患者'}_查房记录_${dateStr}`;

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
          const msg = err instanceof Error ? err.message : String(err);
          toast.error('导出图片失败：' + (msg || '未知错误'));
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
    const fileName = `${patient.name || '患者'}_${inpatientNo}_上级医师查房记录_${dateStr}`;
    await exportEmrPdf(html, fileName);
  };

  const handleSubmit = () => {
    toast.success('查房记录已提交审核');
  };



  const levelColor: Record<RoundsRecord['level'], string> = {
    '主任医师': 'bg-purple-100 text-purple-700',
    '副主任医师': 'bg-blue-100 text-blue-700',
    '主治医师': 'bg-emerald-100 text-emerald-700',
  };

  const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
  const bedNo = patient?.bedNo || '';
  const patientNo = patient?.patientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">上级医师查房记录</h2>
            <p className="text-sm text-slate-500">{patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} · 共 {records.length} 条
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
          <Button variant="outline" onClick={handleSubmit}>
            <CheckCircle className="w-4 h-4 mr-1" />
            提交审核
          </Button>
          <Button variant="default" onClick={handleOpenEditorNew}>
            <Plus className="w-4 h-4 mr-1" />
            新增查房
          </Button>
        </div>
      </div>

      {/* A4 文档视图：表头 + 内容 */}
      <EmrA4Container
        className="print:hidden"
        pageHeader={<EmrDocumentHeader title="上级医师查房记录" patient={patient} centered />}
      >
        <div className="text-sm text-slate-800" style={{ fontFamily: 'SimSun, 宋体, serif', lineHeight: 1.7 }}>
          {records.length === 0 ? (
            <p className="text-center text-slate-400 py-4">暂无查房记录</p>
          ) : (
            <div className="space-y-3">
              {records.map((record: RoundsRecord) => (
                <div key={record.id} className="pb-2 border-b border-dashed border-slate-200 last:border-b-0 last:pb-0 relative group">
                  <div className="flex items-center gap-4 text-xs text-slate-500 mb-1 pb-0.5 border-b border-slate-100">
                    <Badge variant="outline" className={`text-xs border-0 ${levelColor[record.level]}`}>
                      {record.level}查房
                    </Badge>
                    <span className="font-medium text-slate-600">{record.doctor}</span>
                    <span className="flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" />
                      {formatDateTime(record.date)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs px-2 text-slate-500 hover:text-purple-600 print:hidden"
                      onClick={() => handleOpenEditorEdit(record)}
                      aria-label={`重新编辑${record.level}查房记录`}
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      重新编辑
                    </Button>
                  </div>
                  <div
                    className="m-0 my-1"
                    style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '13px', lineHeight: 1.7, color: '#1a202c' }}
                    dangerouslySetInnerHTML={{ __html: record.content }}
                  />
                  <EmrSignatureBlock
                    signingDoctor={record.doctor}
                    signatureImgSrc={getSignatureByName(record.doctor, 'doctor')}
                    dateValue={formatDateTime(record.signatureTime || record.date).slice(0, 10)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </EmrA4Container>

      <Card className="print:hidden">
        <CardContent className="py-5">
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-1 bottom-1 w-0.5 bg-purple-200" />
            <div className="space-y-4">
              {records.map((record) => (
                <div key={record.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-purple-500 border-2 border-white" />
                  <Card className="overflow-hidden">
                    <CardHeader className="py-2 px-4 bg-purple-50/50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border-0 ${levelColor[record.level]}`}>
                          {record.level}查房
                        </Badge>
                        <span className="text-sm font-medium text-slate-700">{record.doctor}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs px-2 text-slate-500 hover:text-slate-700"
                          onClick={() => handleOpenEditorEdit(record)}
                          aria-label={`编辑${record.level}查房记录`}
                        >
                          <Pencil className="w-3 h-3 mr-1" />
                          编辑
                        </Button>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(record.date)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="py-3 px-4">
                      <div
                        className="text-sm text-slate-600 leading-relaxed"
                        style={{ fontFamily: 'SimSun, 宋体, serif' }}
                        dangerouslySetInnerHTML={{ __html: record.content }}
                      />
                      <EmrSignatureBlock
                        signingDoctor={record.doctor}
                        signatureImgSrc={getSignatureByName(record.doctor, 'doctor')}
                        dateValue={formatDateTime(record.signatureTime || record.date).slice(0, 10)}
                      />
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 编辑器对话框（新增 + 编辑共用，A4 纸张样式） */}
      <A4DocumentDialog
        open={showEditor}
        onOpenChange={(open) => !open && setShowEditor(false)}
        title={editingRecord ? '编辑查房记录' : '新增查房记录'}
        showToolbar={true}
        printTitle={`${editorLevel}查房记录`}
        onSave={handleSaveEditor}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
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
          {/* 查房级别选择 */}
          <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>查房级别：</span>
            <div className="flex gap-2" style={{ gap: '8px' }}>
              {(['主任医师', '副主任医师', '主治医师'] as const).map((l) => (
                <Button
                  key={l}
                  size="sm"
                  variant={editorLevel === l ? 'default' : 'outline'}
                  onClick={() => setEditorLevel(l)}
                  className="text-xs h-7"
                >
                  {l}
                </Button>
              ))}
            </div>
          </div>

          {/* 文书标题 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '16px', marginBottom: '16px', marginTop: '8px' }}>
            {editorLevel}查房记录
          </div>

          {/* 患者信息 + 日期 */}
          <div style={{ fontSize: '13px', marginBottom: '12px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patient?.name || '＿＿＿'}</span>
              <span>性别：{patient?.gender || '＿＿＿'}</span>
              <span>年龄：{patient?.age ? patient.age + '岁' : '＿＿＿'}</span>
              <span>科别：{patient?.department || '＿＿＿'}</span>
              <span>床号：{patient?.bedNo || '＿＿＿'}</span>
              <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '＿＿＿'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>入院日期：{formatDateTime(patient?.admissionDate) || '＿＿＿'}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>记录日期：</span>
                <DateTimePicker
                  value={editorDate}
                  onChange={setEditorDate}
                  placeholder="选择日期时间"
                  className="w-56"
                  size="sm"
                />
              </span>
            </div>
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
