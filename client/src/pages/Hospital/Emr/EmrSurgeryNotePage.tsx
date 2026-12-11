import { getLocalDateString } from '@client/src/utils/format-cn-datetime';
import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  getSurgeryRecordsByPatient,
  saveSurgeryRecord,
  type SharedSurgeryRecord,
} from '@client/src/data/shared-surgery-records';
import {
  Scissors,
  Save,
  Printer,
  CheckCircle,
  Clock,
  Edit3,
  Eye,
  Calendar,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  EmrSignatureBlock,
  formatDateTime,
  getNowDateTimeString,
} from './components/EmrDocumentHeader';

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function EmrSurgeryNotePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  // 当前选中的手术记录 ID（从共享存储中匹配到的第一条，或新建）
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [content, setContent] = useState('');
  const [surgeries, setSurgeries] = useState<string[]>(['']);
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  // 该患者的所有手术记录列表（从共享存储读取）
  const [patientRecords, setPatientRecords] = useState<Array<{ id: string; surgeries: string[]; date: string; status: string; surgeon: string }>>([]);

  const parseSurgeriesFromContent = (text: string): string[] => {
    const match = text.match(/【手术名称】\n([\s\S]*?)(?=\n【|$)/);
    if (!match || !match[1].trim()) return [''];
    const line = match[1].trim();
    const parts = line.split(/[、+，,\n]/).map((s: string) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : [''];
  };

  const surgeryDisplayText = surgeries.filter((s: string) => s.trim()).join('、');

  // 从共享数据层加载该患者的手术记录列表
  const loadPatientRecords = (patientId: string, patientName: string) => {
    const matched = getSurgeryRecordsByPatient(patientId, patientName);
    return matched.map((r) => ({
      id: r.id,
      surgeries: r.surgeries,
      date: r.date,
      status: r.status,
      surgeon: r.surgeon,
    }));
  };

  // 切换患者时加载对应数据（从共享存储 shared_surgery_records 读取）
  // 与 OR 手术麻醉系统共用同一份手术记录数据
  // TODO: 后续接入后端 his_surgery_requests API 实现真正跨系统共享
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setIsEditing(false);
      setCurrentRecordId(null);
      setPatientRecords([]);
      return;
    }
    const records = loadPatientRecords(patient.id, patient.name);
    setPatientRecords(records);

    if (records.length > 0) {
      // 默认加载第一条记录的详情（从共享数据层读取）
      const first = records[0];
      setCurrentRecordId(first.id);
      const allShared = getSurgeryRecordsByPatient(patient.id, patient.name);
      const found = allShared.find((r) => r.id === first.id);
      if (found) {
        // 优先用 process 字段，其次用 content 字段（EMR 旧格式兼容）
        const text = found.process || found.content || '';
        setContent(text);
        setSigningDoctor(found.signingDoctor || found.surgeonSign || '');
        const s = (found.status || 'draft') as
          | 'draft'
          | 'pending-review'
          | 'completed';
        setStatus(s);
        if (found.surgeries && found.surgeries.length > 0) {
          setSurgeries(found.surgeries);
        } else if (text) {
          setSurgeries(parseSurgeriesFromContent(text));
        } else {
          setSurgeries(['']);
        }
        setIsEditing(false);
        return;
      }
    }

    // 没有匹配记录：尝试从旧的 emr_surgery_note 迁移
    try {
      const oldKey = `emr_surgery_note_${patient.id}`;
      const oldRaw = window.localStorage.getItem(oldKey);
      if (oldRaw) {
        const data = JSON.parse(oldRaw);
        setContent(data.content || '');
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
        if (data.surgeries && Array.isArray(data.surgeries)) {
          setSurgeries(
            data.surgeries.length > 0 ? data.surgeries : [''],
          );
        } else if (data.surgeryName) {
          setSurgeries([data.surgeryName]);
        } else if (data.content) {
          setSurgeries(parseSurgeriesFromContent(data.content));
        } else {
          setSurgeries(['']);
        }
      } else {
        setContent('');
        setSigningDoctor('');
        setStatus('draft');
        setSurgeries(['']);
      }
    } catch {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setSurgeries(['']);
    }
    setIsEditing(false);
    setCurrentRecordId(null);
  }, [patient]);

  const handleSurgeriesChange = (items: SurgeryEntry[]) => {
    const names = items.map((it: SurgeryEntry) => it.name).filter(Boolean);
    setSurgeries(names.length > 0 ? names : ['']);
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      // 写入共享数据层，与 HIS 手术麻醉系统共用
      const existingRecords = getSurgeryRecordsByPatient(patient.id, patient.name);
      const existing = currentRecordId
        ? existingRecords.find((r) => r.id === currentRecordId)
        : null;

      const recordData: SharedSurgeryRecord = {
        id: currentRecordId || `emr_${Date.now()}`,
        patientId: patient.id,
        patient: patient.name,
        gender: patient.gender,
        age: patient.age,
        depts: patient.department ? [patient.department] : [],
        ward: existing?.ward || '',
        bedNo: patient.bedNo || '',
        patientNo: patient.patientNo || '',
        surgeries: surgeries.filter((s: string) => s.trim()),
        surgeon: signingDoctor || '',
        anesthetist: existing?.anesthetist || '',
        room: existing?.room || '',
        date: existing?.date || getLocalDateString(),
        duration: existing?.duration || '',
        status,
        anesthesiaType: existing?.anesthesiaType || '',
        process: content,
        preDiagnosis: existing?.preDiagnosis || [],
        postDiagnosis: existing?.postDiagnosis || [],
        surgeonSign: signingDoctor || '',
        anesthetistSign: existing?.anesthetistSign || '',
        scrubNurseSign: existing?.scrubNurseSign || '',
        content,
        signingDoctor,
        requestId: existing?.requestId,
        requestNo: existing?.requestNo,
      };

      saveSurgeryRecord(recordData);
      if (!currentRecordId) {
        setCurrentRecordId(recordData.id);
      }
      // 刷新列表
      setPatientRecords(loadPatientRecords(patient.id, patient.name));
      setIsEditing(false);
      toast.success('手术记录已保存（已同步至共享数据，HIS 系统可见）');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    // 同步保存到共享数据层
    if (patient && currentRecordId) {
      try {
        const allShared = getSurgeryRecordsByPatient(patient.id, patient.name);
        const found = allShared.find((r) => r.id === currentRecordId);
        if (found) {
          saveSurgeryRecord({
            ...found,
            status: 'pending-review',
            process: content,
            content,
            signingDoctor,
            surgeonSign: signingDoctor,
            surgeries: surgeries.filter((s: string) => s.trim()),
          });
          setPatientRecords(loadPatientRecords(patient.id, patient.name));
        }
      } catch {
        // 忽略保存失败
      }
    }
    toast.success('手术记录已提交审核');
  };

  const buildPrintHtml = (): string => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const contentHtml = escapeHtml(content);

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>手术记录</title>
<style>
@page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
img { max-width: 100%; }
.print-header { position: relative; margin-bottom: 12px; }
.print-header-row {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  width: 100%;
}
.print-emblem {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: contain;
  flex-shrink: 0;
  display: block;
  background: transparent;
}
.hospital-block {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  flex-shrink: 0;
  width: 340px;
  min-width: 340px;
}
.hospital-cn {
  font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
  font-size: 24pt;
  font-weight: bold;
  color: #000;
  letter-spacing: normal;
  line-height: 1.2;
  text-align: left;
  width: auto;
  display: block;
  white-space: nowrap !important;
  flex-shrink: 0;
}
.hospital-en {
  font-family: Georgia, serif;
  font-size: 11pt;
  font-weight: normal;
  color: #000;
  font-style: normal;
  letter-spacing: normal;
  word-spacing: normal;
  line-height: 1.2;
  margin-top: 4px;
  text-align: left;
  width: auto;
  display: block;
  white-space: nowrap !important;
  overflow: visible !important;
  flex-shrink: 0;
}
.print-patient-info {
  position: absolute;
  right: 0;
  bottom: 4px;
  font-size: 13px;
  color: #000;
  text-align: right;
  line-height: 1.8;
  font-family: "SimSun", "宋体", serif;
}
.print-title {
  font-size: 16pt;
  font-weight: bold;
  text-align: center;
  letter-spacing: normal;
  font-family: "SimHei", "黑体", "STHeiti", sans-serif;
  color: #000;
  margin-top: 6px;
  margin-bottom: 6px;
  line-height: 1.3;
}
.print-header-divider {
  height: 2px;
  background: #1f2937;
  margin-bottom: 12px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.print-body { font-size: 14px; line-height: 1.8; color: #000; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; }
.print-signature-block { margin-top: 40px; display: flex; justify-content: flex-end; gap: 20px; page-break-inside: avoid; }
.print-signature-col { min-width: 240px; }
.print-sig-row { display: flex; align-items: flex-end; gap: 4px; }
.print-sig-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; color: #000; }
.print-sig-line { flex: 1; display: flex; align-items: flex-end; gap: 6px; min-height: 40px; border-bottom: 1px solid #000; padding-bottom: 2px; overflow: visible; }
.print-sig-name { display: inline-block; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; padding-left: 4px; line-height: 1.3; flex-shrink: 0; white-space: nowrap; }
.print-sig-img { max-width: 140px; max-height: 40px; width: auto; height: auto; object-fit: contain; opacity: 0.9; background: transparent; flex-shrink: 0; }
.print-date-row { display: flex; align-items: flex-end; gap: 4px; margin-top: 6px; }
.print-date-placeholder { white-space: nowrap; flex-shrink: 0; visibility: hidden; font-size: 14px; color: #000; }
.print-date-inner { flex: 1; display: flex; align-items: flex-end; gap: 4px; }
.print-date-label { white-space: nowrap; flex-shrink: 0; font-size: 14px; color: #000; }
.print-date-value { flex: 1; border-bottom: 1px solid #000; padding: 0 4px; font-size: 14px; min-height: 22px; }
</style></head><body>
<div class="a4-page">
  <div class="print-header">
    <div class="print-header-row">
      <img src="${emblemUrl}" class="print-emblem" alt="院徽" />
      <div class="hospital-block">
        <div class="hospital-cn">${hospitalName}</div>
        <div class="hospital-en">${hospitalEnName}</div>
      </div>
      <div class="print-patient-info">
        <div>姓名：${escapeHtml(patient?.name || '')} &nbsp; 性别：${escapeHtml(patient?.gender || '')} &nbsp; 年龄：${formatAge(patient?.age)} &nbsp;</div>
        <div>科室：${escapeHtml(patient?.department || '')} &nbsp; 手术：${escapeHtml(surgeryDisplayText || '-')} &nbsp; ${getPatientNoLabel(patient?.patientNo || '')}：${escapeHtml(patient?.patientNo || '')} &nbsp; 入院：${formatDateTime(patient?.admissionDate)} &nbsp; 出院：${formatDateTime(patient?.dischargeDate) || '未出院'}</div>
      </div>
    </div>
    <div class="print-title">手 术 记 录</div>
    <div class="print-header-divider"></div>
  </div>
  <div class="print-body">
    <pre class="print-pre">${contentHtml}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-col">
      <div class="print-sig-row">
        <span class="print-sig-label">术者签名：</span>
        <span class="print-sig-line">
          ${signingDoctor ? `<span class="print-sig-name">${signingDoctor}</span>` : ''}
          ${signImg ? `<img src="${signImg}" class="print-sig-img" alt="术者签名" />` : ''}
        </span>
      </div>
      <div class="print-date-row">
        <span class="print-date-placeholder">术者签名：</span>
        <span class="print-date-inner">
          <span class="print-date-label">日　　期：</span>
          <span class="print-date-value">${dateStr}</span>
        </span>
      </div>
    </div>
  </div>
</div>
</body></html>`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '手术记录');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const dateStr = getLocalDateString();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    iframe.onload = () => {
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open();
      doc.write(buildPrintHtml());
      doc.close();
      setTimeout(() => {
        const body = doc.body;
        import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
          exportA4PagedImages(body, {
            fileName: `手术记录_${dateStr}`,
          }).finally(() => {
            if (iframe.parentNode) document.body.removeChild(iframe);
          });
        }).catch(() => {
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
      }, 300);
    };
    document.body.appendChild(iframe);
  };

  const printDate = new Date().toLocaleDateString('zh-CN');



  return (
    <>
      <div className="space-y-4">
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <Scissors className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><FileText className="w-3 h-3 inline mr-1" />手术记录</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />手术：{surgeryDisplayText || '未填写'}</span>
                  <span>入院：{formatDateTime(patient?.admissionDate)}</span>
                  <span>出院：{formatDateTime(patient?.dischargeDate) || '未出院'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                />
              </div>
              <div className="w-44">
                <SignatureSelect
                  role="doctor"
                  value={signingDoctor || undefined}
                  label="术者签名"
                  editable
                  variant="button"
                  onSelect={(doc) => {
                    setSigningDoctor(doc.name);
                    toast.success('签名成功');
                  }}
                  onRevoke={() => {
                    setSigningDoctor('');
                    toast.info('已撤销签名');
                  }}
                />
              </div>
              <Badge variant="default" className="bg-emerald-500">
                手术完成
              </Badge>
              <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'edit' ? 'view' : 'edit')}>
                {viewMode === 'edit' ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {viewMode === 'edit' ? '查看' : '编辑'}
              </Button>
              {status === 'completed' || status === 'draft' ? (
                <Button variant="outline" onClick={() => setIsEditing(!isEditing)} disabled={viewMode === 'view'}>
                  {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                  {isEditing ? '预览' : '编辑'}
                </Button>
              ) : null}
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
              {isEditing && (
                <Button variant="outline" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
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
        </CardHeader>
      </Card>

      {/* 手术记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <Scissors className="w-4 h-4 text-red-600" />
            手 术 记 录
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === 'view' ? (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8" style={{ minHeight: '800px' }}>
              <div dangerouslySetInnerHTML={{ __html: buildPrintHtml().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/, '').replace(/<\/body><\/html>$/, '') }} />
            </div>
          ) : (
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* 打印抬头 */}
            <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800">
              <div className="flex items-center gap-3">
                <Image src={nailongEmblem} alt="医院院徽" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                   <div className="text-3xl font-bold text-slate-900">奶龙国第一人民医院</div>
                   <div
                     className="text-xs text-slate-600 mt-0.5"
                     style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify', width: 'fit-content' }}
                   >
                      NAILONGGUO FIRST PEOPLE&apos;S HOSPITAL
                   </div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-600">
                <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{formatAge(patient?.age)}</div>
                <div>科室：{patient?.department || ''} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || ''}</div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">手 术 记 录</h2>
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-2 block">手术名称</label>
                  <button
                    type="button"
                    onClick={() => setSurgeryPickerOpen(true)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 text-slate-400 flex-shrink-0"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                    {surgeries.filter((s: string) => s.trim()).length > 0 ? (
                      <div className="flex flex-wrap gap-1 flex-1 min-w-0">
                        {surgeries.filter((s: string) => s.trim()).map((s: string, i: number) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded-md"
                          >
                            {s}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const next = surgeries.filter((item: string) => item !== s);
                                setSurgeries(next.length > 0 ? next : ['']);
                              }}
                              className="hover:text-red-600"
                              aria-label={`删除${s}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">点击选择手术名称</span>
                    )}
                  </button>
                </div>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
                />
              </div>
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                {content}
              </pre>
            )}
            <EmrSignatureBlock
              signingDoctor={signingDoctor}
              signatureImgSrc={
                signingDoctor
                  ? getSignatureByName(signingDoctor, 'doctor')
                  : undefined
              }
              signLabel="术者签名"
              dateValue={getNowDateTimeString()}
              editable
              onSelectDoctor={(name: string) => setSigningDoctor(name)}
              onRevoke={() => setSigningDoctor('')}
            />
          </div>
          )}
        </CardContent>
      </Card>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div className="print-header">
            <div className="print-header-row">
              <Image src={nailongEmblem} alt="医院院徽" className="print-emblem" />
              <div className="print-hospital-block">
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">NAILONGGUO FIRST PEOPLE'S HOSPITAL</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || '-'} &nbsp; 年龄：{formatAge(patient?.age)}</div>
              <div>科室：{patient?.department || '-'} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'} &nbsp; 入院：{formatDateTime(patient?.admissionDate)} &nbsp; 出院：{formatDateTime(patient?.dischargeDate) || '未出院'}</div>
            </div>
          </div>
          <h1 className="print-title">手 术 记 录</h1>
          <div className="print-header-divider"></div>
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>
          <div className="print-signature-block">
            <div className="print-signature-col">
              <div className="print-sig-row">
                <span className="print-sig-label">术者签名：</span>
                <span className="print-sig-line">
                  {signingDoctor && <span className="print-sig-name">{signingDoctor}</span>}
                  {signingDoctor && (
                    <Image
                      src={getSignatureByName(signingDoctor, 'doctor')}
                      alt="术者签名"
                      className="print-sig-img"
                    />
                  )}
                </span>
              </div>
              <div className="print-date-row">
                <span className="print-date-placeholder">术者签名：</span>
                <span className="print-date-inner">
                  <span className="print-date-label">日　　期：</span>
                  <span className="print-date-value">{printDate}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-content,
          #print-content * {
            visibility: visible !important;
          }
          #print-content {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-page {
            width: 100%;
            min-height: 100vh;
            background: #fff !important;
            padding: 12mm 15mm 15mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            position: relative !important;
            display: block !important;
            padding-bottom: 0 !important;
            margin-bottom: 12px !important;
            border-bottom: none !important;
          }
          .print-header-row {
            position: relative !important;
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 6px !important;
            width: 100% !important;
          }
          .print-emblem {
            width: 67px !important;
            height: 67px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
            flex-shrink: 0 !important;
            display: block !important;
            background: transparent !important;
          }
          .print-hospital-block {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            justify-content: center !important;
            flex-shrink: 0 !important;
            width: 340px !important;
            min-width: 340px !important;
          }
           .print-hospital-name {
             font-family: "SimHei", "微软雅黑", "黑体", sans-serif !important;
             font-size: 24px !important;
             font-weight: bold !important;
             color: #000 !important;
             letter-spacing: 3px !important;
             line-height: 1.25 !important;
             text-align: justify !important;
             text-align-last: justify !important;
             width: 100% !important;
             height: 30px !important;
             white-space: nowrap !important;
             flex-shrink: 0 !important;
           }
           .print-hospital-en {
             font-family: "Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", cursive !important;
             font-size: 13px !important;
             font-weight: 600 !important;
             color: #000 !important;
             font-style: italic !important;
             letter-spacing: 1.5px !important;
             word-spacing: 0.18em !important;
             line-height: 1.25 !important;
             margin-top: 2px !important;
             text-align: justify !important;
             text-align-last: justify !important;
             text-justify: inter-word !important;
             width: 100% !important;
             height: 18px !important;
             white-space: nowrap !important;
             overflow: visible !important;
             flex-shrink: 0 !important;
           }
          .print-patient-info {
            position: absolute !important;
            right: 0 !important;
            bottom: 4px !important;
            text-align: right !important;
            font-size: 13px !important;
            color: #000 !important;
            line-height: 1.8 !important;
            font-family: "SimSun", "宋体", serif !important;
          }
          .print-title {
            text-align: center !important;
            font-size: 22px !important;
            font-weight: bold !important;
            color: #000 !important;
            margin-top: 3px !important;
            margin-bottom: 6px !important;
            letter-spacing: 0.15em !important;
            font-family: "SimHei", "微软雅黑", "黑体", sans-serif !important;
          }
          .print-header-divider {
            height: 2px !important;
            background: #1f2937 !important;
            border-bottom: none !important;
            margin-bottom: 12px !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-body {
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
          }
          .print-pre {
            white-space: pre-wrap !important;
            word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
            margin: 0 !important;
          }
          .print-signature-block {
            margin-top: 40px !important;
            display: flex !important;
            justify-content: flex-end !important;
            gap: 20px !important;
          }
          .print-signature-col {
            min-width: 240px !important;
          }
          .print-sig-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 4px !important;
          }
          .print-sig-label {
            font-size: 14px !important;
            color: #000 !important;
            white-space: nowrap !important;
            flex-shrink: 0 !important;
          }
          .print-sig-line {
            flex: 1 !important;
            display: flex !important;
            align-items: flex-end !important;
            gap: 6px !important;
            min-height: 40px !important;
            border-bottom: 1px solid #000 !important;
            padding-bottom: 2px !important;
            overflow: visible !important;
          }
          .print-sig-name {
            display: inline-block !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
            padding-left: 4px !important;
            line-height: 1.3 !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
          }
          .print-sig-img {
            max-width: 140px !important;
            max-height: 40px !important;
            width: auto !important;
            height: auto !important;
            object-fit: contain !important;
            opacity: 0.9 !important;
            background: transparent !important;
            flex-shrink: 0 !important;
          }
          .print-date-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 4px !important;
            margin-top: 6px !important;
          }
          .print-date-placeholder {
            white-space: nowrap !important;
            flex-shrink: 0 !important;
            visibility: hidden !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-date-inner {
            flex: 1 !important;
            display: flex !important;
            align-items: flex-end !important;
            gap: 4px !important;
          }
          .print-date-label {
            white-space: nowrap !important;
            flex-shrink: 0 !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-date-value {
            flex: 1 !important;
            border-bottom: 1px solid #000 !important;
            padding: 0 4px !important;
            font-size: 14px !important;
            min-height: 22px !important;
            text-align: left !important;
          }
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait !important;
            margin: 0 !important;
          }
          img {
            max-width: 100% !important;
          }
        }
      `}</style>
      </div>

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={handleSurgeriesChange}
        title="选择手术"
        mode="multiple"
        defaultSystem="icd9cm3"
      />

      <AiDocWriterPanel
        docKey="surgery_note"
        docTitle="手术记录"
        patient={patient}
        currentText={content}
        onApply={setContent}
      />
    </>
  );
}


