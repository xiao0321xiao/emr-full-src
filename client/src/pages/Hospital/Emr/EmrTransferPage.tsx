import { useState, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
import { formatPatientLine, resolveWard } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  ArrowRightLeft,
  Save,
  Printer,
  Plus,
  User,
  FileText,
  Image as ImageIcon,
  X,
  Eye,
  Edit3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DiagnosisSelect } from '@client/src/components/selectors/DiagnosisSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { EmrSignatureBlock, formatDateTime, getNowDateTimeString } from './components/EmrDocumentHeader';
import { printDocument } from './utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface TransferRecord {
  id: string;
  date: string;
  fromDept: string;
  toDept: string;
  fromDoctor: string;
  toDoctor: string;
  admissionDiagnosis: string;
  reason: string;
  conditionSummary: string;
  signed: boolean;
}

const INITIAL_RECORDS: TransferRecord[] = [];

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrTransferPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<TransferRecord[]>([]);
  const [signingFromDoctor, setSigningFromDoctor] = useState('');
  const [signingToDoctor, setSigningToDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [viewMode, setViewMode] = useState(false);
  const viewIframeRef = useRef<HTMLIFrameElement>(null);

  const STORAGE_KEY = 'emr_transfer';

  // 切换患者时加载对应转科记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setSigningFromDoctor('');
      setSigningToDoctor('');
      setShowNew(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecords(parsed);
          setSigningFromDoctor('');
          setSigningToDoctor('');
        } else {
          setRecords(parsed.records || []);
          setSigningFromDoctor(parsed.signingFromDoctor || '');
          setSigningToDoctor(parsed.signingToDoctor || '');
        }
      } else {
        setRecords([]);
        setSigningFromDoctor('');
        setSigningToDoctor('');
      }
      setShowNew(false);
    } catch {
      setRecords([]);
      setSigningFromDoctor('');
      setSigningToDoctor('');
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ records, signingFromDoctor, signingToDoctor }));
    } catch {
      // ignore
    }
  }, [records, signingFromDoctor, signingToDoctor, patient]);
  const [showNew, setShowNew] = useState(false);
  const [fromDept, setFromDept] = useState('');
  const [toDept, setToDept] = useState('');
  const [fromDoctor, setFromDoctor] = useState('');
  const [toDoctor, setToDoctor] = useState('');
  const [admissionDiagnosis, setAdmissionDiagnosis] = useState('');
  const [reason, setReason] = useState('');
  const [conditionSummary, setConditionSummary] = useState('');

  const handleSave = () => {
    if (!fromDept || !toDept) {
      toast.error('请填写转出和转入科室');
      return;
    }
    if (!conditionSummary.trim()) {
      toast.error('请输入病情摘要');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    const newRecord: TransferRecord = {
      id: `T-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      fromDept,
      toDept,
      fromDoctor: fromDoctor || '转出医师',
      toDoctor: toDoctor || '转入医师',
      admissionDiagnosis: admissionDiagnosis || patient?.diagnosis || '',
      reason,
      conditionSummary,
      signed: true,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setFromDept('');
    setToDept('');
    setFromDoctor('');
    setToDoctor('');
    setAdmissionDiagnosis('');
    setReason('');
    setConditionSummary('');
    toast.success('转科记录已保存');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const printDate = getNowDateTimeString();
    const fromSigUrl = getSignatureByName(signingFromDoctor, 'doctor');
    const toSigUrl = getSignatureByName(signingToDoctor, 'doctor');

    const recordsHtml = records.length === 0
      ? '<p class="print-empty">暂无转科记录</p>'
      : records.map((record: TransferRecord, idx: number) => {
          return `
            <div class="print-note-item">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>第 ${idx + 1} 次转科</div>
                <div>日期：${record.date}</div>
                <div>转出科室：${record.fromDept.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div>转入科室：${record.toDept.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div>转出医师：${record.fromDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div>转入医师：${record.toDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              </div>
              ${record.admissionDiagnosis ? `
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:4px;">入院诊断：</div>
                  <div>${record.admissionDiagnosis.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                </div>
              ` : ''}
              ${record.reason ? `
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:6px;">转科原因</div>
                  <pre class="print-pre">${record.reason.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
                </div>
              ` : ''}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <pre class="print-pre">${record.conditionSummary.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              </div>
              <div style="display:flex;justify-content:space-between;margin-top:14px;">
                <div style="font-size:13px;color:#64748b;">转出医师：${record.fromDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div style="font-size:13px;color:#64748b;">转入医师：${record.toDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>转科记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
.print-signature-block { margin-top: 18px; display: flex; justify-content: space-between; gap: 20px; }
.print-sign-group { width: auto; }
.print-sign-block { font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; width: 298px; }
.print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
.print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
.print-sign-value { width: 210px; flex: none; border-bottom: 1px solid #000; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
.print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
.print-sign-row + .print-sign-row { margin-top: 10px; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${patient?.name || ''}　性别：${patient?.gender || ''}　年龄：${formatAge(patient?.age)}　科别：${patient?.department || ''}　病区：${resolveWard(patient?.ward, patient?.department)}　床号：${patient?.bedNo || ''}</div>
      <div>${formatPatientLine({ patientNo: patient?.patientNo })}</div>
    </div>
  </div>
  <h1 class="print-title">转 科 记 录</h1>
  <div class="print-body">${recordsHtml}</div>
  <div class="print-signature-block">
    <div class="print-sign-group">
      <div class="print-sign-block">
        <div class="print-sign-row">
          <span class="print-sign-label">转出医师：</span>
          <div class="print-sign-value">${signingFromDoctor || ''}${fromSigUrl ? `<img src="${fromSigUrl}" alt="转出医师签名" />` : ''}</div>
        </div>
        <div class="print-sign-row">
          <span class="print-sign-label">日　　　期：</span>
          <div class="print-sign-value">${printDate}</div>
        </div>
      </div>
    </div>
    <div class="print-sign-group">
      <div class="print-sign-block">
        <div class="print-sign-row">
          <span class="print-sign-label">转入医师：</span>
          <div class="print-sign-value">${signingToDoctor || ''}${toSigUrl ? `<img src="${toSigUrl}" alt="转入医师签名" />` : ''}</div>
        </div>
        <div class="print-sign-row">
          <span class="print-sign-label">日　　　期：</span>
          <div class="print-sign-value">${printDate}</div>
        </div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '转科记录');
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
            fileName: '转科记录',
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

  useEffect(() => {
    if (!viewMode || !viewIframeRef.current) return;
    const iframe = viewIframeRef.current;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();
  }, [viewMode, records, patient, signingFromDoctor, signingToDoctor, hospitalName, hospitalEnName]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">转科记录</h2>
            <p className="text-sm text-slate-500">{patient?.name || ''} · 共 {records.length} 条转科记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
            />
          </div>
          <Button variant="outline" onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-1" />
            查看
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增转科
          </Button>
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增转科记录</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转出科室</label>
                <DepartmentSelect value={fromDept} onChange={(d) => setFromDept(d.name)} placeholder="搜索选择转出科室" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入科室</label>
                <DepartmentSelect value={toDept} onChange={(d) => setToDept(d.name)} placeholder="搜索选择转入科室" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转出医师</label>
                <DoctorSelect value={fromDoctor} onChange={(d) => setFromDoctor(d.name)} placeholder="搜索选择转出医师" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">转入医师</label>
                <DoctorSelect value={toDoctor} onChange={(d) => setToDoctor(d.name)} placeholder="搜索选择转入医师" allowCreate />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">入院诊断</label>
              <DiagnosisSelect
                value={admissionDiagnosis}
                onChange={(d) => setAdmissionDiagnosis(d.name)}
                placeholder="搜索或输入入院诊断"
                allowCreate
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">转科原因</label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="min-h-[60px] text-sm whitespace-pre-wrap"
                placeholder="请输入转科原因..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">病情摘要</label>
              <Textarea
                value={conditionSummary}
                onChange={(e) => setConditionSummary(e.target.value)}
                className="min-h-[150px] text-sm whitespace-pre-wrap"
                placeholder="请输入病情摘要..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {records.map((record) => (
        <Card key={record.id} className="overflow-hidden">
          <CardHeader className="py-3 px-4 bg-indigo-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-indigo-100 text-indigo-700 border-0">
                  转科
                </Badge>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="font-medium">{record.fromDept}</span>
                  <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">{record.toDept}</span>
                </div>
              </div>
              <span className="text-xs text-slate-400">{record.date}</span>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="max-w-4xl mx-auto space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">转出医师：</span>
                  <span className="font-medium">{record.fromDoctor}</span>
                </div>
                <div>
                  <span className="text-slate-500">转入医师：</span>
                  <span className="font-medium">{record.toDoctor}</span>
                </div>
              </div>
              {record.admissionDiagnosis && (
                <div className="text-sm">
                  <span className="text-slate-500">入院诊断：</span>
                  <span className="text-slate-700">{record.admissionDiagnosis}</span>
                </div>
              )}
              {record.reason && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-1">转科原因</h4>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-amber-50 p-3 rounded">
                    {record.reason}
                  </p>
                </div>
              )}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  病情摘要
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded">
                  {record.conditionSummary}
                </p>
              </div>
              <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
                <div className="text-xs text-slate-400">转出医师：{record.fromDoctor}</div>
                <div className="text-xs text-slate-400">转入医师：{record.toDoctor}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardContent className="py-4">
          <div className="flex justify-between items-start">
            <div className="flex-1 max-w-[45%]">
              <EmrSignatureBlock
                signingDoctor={signingFromDoctor}
                signatureImgSrc={signingFromDoctor ? getSignatureByName(signingFromDoctor, 'doctor') : undefined}
                dateValue={new Date().toISOString()}
                editable={!signingFromDoctor}
                signLabel="转出医师签名"
                onSelectDoctor={(name: string) => {
                  setSigningFromDoctor(name);
                  toast.success('转出医师签名成功');
                }}
                onRevoke={() => {
                  setSigningFromDoctor('');
                  toast.info('已撤销转出医师签名');
                }}
              />
            </div>
            <div className="flex-1 max-w-[45%]">
              <EmrSignatureBlock
                signingDoctor={signingToDoctor}
                signatureImgSrc={signingToDoctor ? getSignatureByName(signingToDoctor, 'doctor') : undefined}
                dateValue={new Date().toISOString()}
                editable={!signingToDoctor}
                signLabel="转入医师签名"
                onSelectDoctor={(name: string) => {
                  setSigningToDoctor(name);
                  toast.success('转入医师签名成功');
                }}
                onRevoke={() => {
                  setSigningToDoctor('');
                  toast.info('已撤销转入医师签名');
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 查看模式全屏 A4 文档 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto">
          <div className="relative w-full max-w-[840px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white text-lg font-medium">A4 文档预览</h3>
              <div className="flex items-center gap-2">
                <Button variant="default" size="sm" onClick={() => setViewMode(false)} style={{ backgroundColor: "#2b6cb0" }}>
                  <Edit3 className="w-4 h-4 mr-1" />
                  重新编辑
                </Button>
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-1" />
                  打印
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportImage}>
                  <ImageIcon className="w-4 h-4 mr-1" />
                  导出图片
                </Button>
                <Button variant="default" size="sm" onClick={() => setViewMode(false)}>
                  <X className="w-4 h-4 mr-1" />
                  关闭
                </Button>
              </div>
            </div>
            <div style={{ width: "794px", margin: "0 auto", border: "1px solid #2563eb", boxShadow: "0 4px 12px rgba(0,0,0,0.12)", background: "#fff" }}>
              <iframe
                ref={viewIframeRef}
                title="A4预览"
                style={{ width: '100%', minHeight: '1123px', border: 'none', display: 'block' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
