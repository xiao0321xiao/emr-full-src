import { useState, useEffect } from 'react';
import { formatPatientLine, deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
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
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Input } from '@client/src/components/ui/input';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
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
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatient } from './EmrPatientContext';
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

const INITIAL_RECORDS: RoundsRecord[] = [];

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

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
  const [editorContent, setEditorContent] = useState('');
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
      setEditorContent('');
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
        const sorted = [...localRecords].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );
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
          if (!cancelled) setRecords(roundsRecords);
        } catch (err) {
          logger.warn('从后端加载查房记录失败', err);
        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      }

      if (!cancelled) {
        setShowEditor(false);
        setEditorContent('');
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
    setEditorContent('');
    setEditorDoctor(signingDoctor || '');
    setEditorDate(new Date().toLocaleString('zh-CN', { hour12: false }));
    setShowEditor(true);
  };

  const handleOpenEditorEdit = (record: RoundsRecord) => {
    setEditingRecord(record);
    setEditorLevel(record.level);
    setEditorContent(record.content);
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
    if (!editorContent.trim()) {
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
    const sigTime = new Date().toLocaleString('zh-CN', { hour12: false });

    if (!editingRecord) {
      // 新增模式
      const newRecord: RoundsRecord = {
        id: `R-${Date.now()}`,
        date: editorDate,
        doctor: editorDoctor,
        level: editorLevel,
        content: editorContent,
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
            content: editorContent,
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
                content: editorContent,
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
            content: editorContent,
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
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);

    // 打印也按时间正序
    const sortedRecords = [...records].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const recordsHtml = sortedRecords.length === 0
      ? '<p class="print-empty">暂无查房记录</p>'
      : sortedRecords.map((record: RoundsRecord, idx: number) => {
          const sigUrl = getSignatureByName(record.doctor, 'doctor');
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 次</span>
                <span>${record.level}查房</span>
                <span>${record.date}</span>
              </div>
              <pre class="print-pre">${record.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              <div class="print-note-sign-block">
                <div class="print-note-sign-inner">
                  <div class="print-note-sign-row">
                    <span class="print-note-sign-name">${record.doctor}</span>
                    <span class="print-note-sign-img">
                      <img src="${sigUrl}" alt="医师签名" />
                    </span>
                  </div>
                  <div class="print-note-sign-time">${record.signatureTime || record.date}</div>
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
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { position: relative; padding-left: 38px; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1.5px solid #334155; min-height: 72px; }
  .print-vertical-hospital { position: absolute; left: 0; top: 0; height: 100%; display: flex; align-items: flex-start; gap: 4px; }
  .print-hospital-emblem { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; margin-top: 2px; }
  .print-hospital-vertical-text { display: flex; flex-direction: row; align-items: flex-start; gap: 3px; }
  .print-hv-cn { writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-family: "SimHei", "微软雅黑", sans-serif; font-size: 15px; font-weight: bold; color: #1a365d; letter-spacing: 3px; line-height: 1.2; text-orientation: upright; white-space: nowrap; }
  .print-hv-en { writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-family: Georgia, "Times New Roman", serif; font-size: 7px; color: #475569; letter-spacing: 1px; text-orientation: upright; line-height: 1.2; white-space: nowrap; }
  .print-title-main { text-align: center; font-family: "SimHei", "微软雅黑", sans-serif; font-size: 22px; font-weight: bold; color: #1e293b; letter-spacing: 6px; margin: 4px 0 6px 0; line-height: 1.3; }
  .print-patient-bar { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; color: #1e293b; padding: 4px 0; line-height: 1.6; }
  .print-patient-bar span { white-space: nowrap; }
  .print-page-no { position: absolute; top: 0; right: 0; font-size: 12px; color: #475569; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; padding-left: 38px; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: avoid; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  .print-note-sign-block { display: flex; justify-content: flex-end; margin-top: 10px; }
  .print-note-sign-inner { display: flex; flex-direction: column; align-items: flex-end; }
  .print-note-sign-row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; border-bottom: 1px solid #334155; padding-bottom: 2px; min-width: 150px; }
  .print-note-sign-name { font-size: 13px; color: #1a202c; font-family: "SimSun", "宋体", serif; white-space: nowrap; flex-shrink: 0; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 26px; overflow: hidden; flex-shrink: 0; }
  .print-note-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-note-sign-time { font-size: 12px; color: #64748b; text-align: right; margin-top: 2px; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-vertical-hospital">
      <img src="${emblemUrl}" class="print-hospital-emblem" alt="院徽" />
      <div class="print-hospital-vertical-text">
        <div class="print-hv-cn">${hName}</div>
        <div class="print-hv-en">${hEn}</div>
      </div>
    </div>
    <div class="print-page-no">第 1 页</div>
    <h1 class="print-title-main">上级医师查房记录</h1>
    <div class="print-patient-bar">
      <span>姓名：${patient?.name || ''}　性别：${patient?.gender || ''}　年龄：${patient?.age || ''}岁</span>
      <span>病区：${ward || ''}　床号：${bedNo || ''}　${patientNoLabel}：${patientNo || ''}</span>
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
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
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
            fileName: '查房记录',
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

      <Card>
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
                          {record.date}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="py-3 px-4">
                      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {record.content}
                      </p>
                      <div className="flex justify-end mt-3 pt-2 border-t border-slate-100">
                        <div className="flex flex-col items-end">
                          <div className="flex items-center gap-3 border-b border-slate-500 pb-0.5" style={{ minWidth: '180px' }}>
                            <span className="text-sm font-medium text-slate-700 flex-shrink-0">{record.doctor}</span>
                            <div className="overflow-hidden flex-shrink-0" style={{ width: '120px', height: '28px' }}>
                              <Image
                                src={getSignatureByName(record.doctor, 'doctor')}
                                alt="签名"
                                className="w-full h-full object-contain opacity-85"
                                style={{ backgroundColor: 'transparent' }}
                              />
                            </div>
                          </div>
                          <span className="text-xs text-slate-400 mt-0.5">{record.signatureTime || record.date}</span>
                        </div>
                       </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 编辑器对话框（新增 + 编辑共用） */}
      <Dialog open={showEditor} onOpenChange={(open) => !open && setShowEditor(false)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingRecord ? '编辑查房记录' : '新增查房记录'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 shrink-0">查房级别：</span>
              <div className="flex gap-2">
                {(['主任医师', '副主任医师', '主治医师'] as const).map((l) => (
                  <Button
                    key={l}
                    size="sm"
                    variant={editorLevel === l ? 'default' : 'outline'}
                    onClick={() => setEditorLevel(l)}
                    className="text-xs"
                  >
                    {l}
                  </Button>
                ))}
              </div>
            </div>
            <Textarea
              value={editorContent}
              onChange={(e) => setEditorContent(e.target.value)}
              className="min-h-[200px] text-sm whitespace-pre-wrap"
              placeholder="请输入查房记录内容..."
            />
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 shrink-0">签名医生：</span>
              <div className="w-48">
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
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 shrink-0 w-20">记录日期：</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-48 justify-start font-normal">
                    <Clock className="w-4 h-4 mr-2 text-slate-500" />
                    {editorDate || '选择日期'}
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
                type="text"
                value={editorDate}
                onChange={(e) => setEditorDate(e.target.value)}
                placeholder="YYYY/MM/DD HH:mm:ss"
                className="w-56 text-sm"
              />
            </div>
          </div>
          <DialogFooter>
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

      {/* A4 表头卡片 */}
      <Card className="print:hidden">
        <CardContent className="py-4">
          <div className="relative pl-12">
            <div className="absolute left-0 top-0 bottom-0 flex items-start gap-2">
              <Image
                src={nailongEmblem}
                alt="院徽"
                className="rounded-full object-cover"
                style={{ width: '32px', height: '32px' }}
              />
              <div className="flex items-start gap-1" style={{ height: '100%' }}>
                <span
                  style={{
                    writingMode: 'vertical-rl',
                    WebkitWritingMode: 'vertical-rl',
                    textOrientation: 'upright',
                    fontFamily: 'SimHei, 微软雅黑, sans-serif',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    color: '#1a365d',
                    letterSpacing: '3px',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {hospitalName || HOSPITAL_NAME}
                </span>
                <span
                  style={{
                    writingMode: 'vertical-rl',
                    WebkitWritingMode: 'vertical-rl',
                    textOrientation: 'upright',
                    fontFamily: 'Georgia, Times New Roman, serif',
                    fontSize: '7.5px',
                    color: '#475569',
                    letterSpacing: '1px',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {hospitalEnName || HOSPITAL_EN}
                </span>
              </div>
            </div>
            <div className="absolute right-0 top-0 text-xs text-slate-500">第 1 页</div>
            <h1 className="text-center text-2xl font-bold text-slate-800 tracking-[0.3em] mb-3" style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif' }}>
              上级医师查房记录
            </h1>
            <div className="flex justify-between text-sm text-slate-700 border-t border-b border-slate-400 py-1.5">
              <span>姓名：{patient?.name || '＿＿＿'}　性别：{patient?.gender || '＿＿＿'}　年龄：{patient?.age ? `${patient.age}岁` : '＿＿＿'}</span>
              <span>病区：{ward || '＿＿＿'}　床号：{bedNo || '＿＿＿'}　{patientNoLabel}：{patientNo || '＿＿＿'}</span>
            </div>
          </div>
        </CardContent>
      </Card>


    </div>
  );
}
