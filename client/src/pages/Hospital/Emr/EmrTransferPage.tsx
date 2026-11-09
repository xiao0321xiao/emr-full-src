import { useState, useEffect } from 'react';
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
  Eye,
  Edit3,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';
import { type Patient } from '@client/src/data/patients';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DiagnosisSelect } from '@client/src/components/selectors/DiagnosisSelect';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { printDocument } from './utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';
import { EmrDocumentHeader, EmrA4Container } from './components/EmrDocumentHeader';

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



export default function EmrTransferPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<TransferRecord[]>([]);
  const [signingFromDoctor, setSigningFromDoctor] = useState('');
  const [signingToDoctor, setSigningToDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [viewMode, setViewMode] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const patientInfoToPatient = (info: PatientInfo): Patient => ({
    id: info.id,
    patientNo: info.inpatientNo || info.outpatientNo || info.id,
    inpatientNo: info.inpatientNo,
    outpatientNo: info.outpatientNo,
    name: info.name,
    gender: info.gender || '男',
    age: info.age ? info.age.replace(' 岁', '').replace('岁', '') : '',
    phone: info.phone || '',
    idCard: info.idCardNo || '',
    address: '',
    department: info.department || info.clinicDept || '',
    ward: info.ward,
    bedNo: info.bedNo,
    patientType: info.type === 'inpatient' ? '住院' : '门诊',
    admissionDate: info.admissionDate,
    diagnosis: info.diagnosis || '',
    status: info.status,
  });

  const patientInfo: PatientInfo | null = patient
    ? {
        id: patient.id,
        name: patient.name,
        gender: patient.gender || '-',
        age: patient.age ? `${patient.age} 岁` : '-',
        type: patient.patientType === '住院' || patient.patientType === 'inpatient' ? 'inpatient' : 'outpatient',
        inpatientNo: patient.inpatientNo,
        outpatientNo: patient.outpatientNo,
        department: patient.department,
        ward: patient.ward,
        bedNo: patient.bedNo,
        admissionDate: patient.admissionDate,
        diagnosis: patient.diagnosis,
      }
    : null;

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
          setRecords(parsed.map(migrateRecordToHtml));
          setSigningFromDoctor('');
          setSigningToDoctor('');
        } else {
          setRecords((parsed.records || []).map(migrateRecordToHtml));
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

  // 打开新增转科时，从上下文患者自动带出转出科室
  useEffect(() => {
    if (showNew && !fromDept && patient?.department) {
      setFromDept(patient.department);
    }
  }, [showNew, fromDept, patient]);
  const [fromDoctor, setFromDoctor] = useState('');
  const [toDoctor, setToDoctor] = useState('');
  const [admissionDiagnosis, setAdmissionDiagnosis] = useState('');
  const [reason, setReason] = useState('');
  const [conditionSummary, setConditionSummary] = useState('');

  // 纯文本与 HTML 互转（富文本编辑器兼容）
  const plainTextToHtml = (text: string): string => {
    if (!text) return '<p><br></p>';
    return text.split('\n').map((line) => `<p>${line || '&nbsp;'}</p>`).join('');
  };
  const isHtml = (text: string): boolean => {
    return /^<p[> ]/i.test(text?.trim() || '');
  };
  const htmlToPlainText = (html: string): string => {
    if (!html) return '';
    return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  };
  // 将旧数据（纯文本）转换为富文本 HTML
  const migrateRecordToHtml = (record: TransferRecord): TransferRecord => ({
    ...record,
    reason: isHtml(record.reason) ? record.reason : plainTextToHtml(record.reason),
    conditionSummary: isHtml(record.conditionSummary) ? record.conditionSummary : plainTextToHtml(record.conditionSummary),
  });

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
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;
    const printDate = new Date().toLocaleDateString('zh-CN');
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
              ${record.reason && record.reason !== '<p><br></p>' ? `
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:6px;">转科原因</div>
                  <div class="print-content-html">${record.reason}</div>
                </div>
              ` : ''}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <div class="print-content-html">${record.conditionSummary}</div>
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
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  ${EMR_SECTION_TITLE_CSS}
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-content-html { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; word-break: break-word; }
  .print-content-html p { margin: 0 0 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; flex-wrap: wrap; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 100px; border-bottom: none; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-value { min-width: 120px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${buildPrintHeaderHtml({
    emblemUrl,
    hospitalName: hName,
    hospitalEn: hEn,
    title: '转科记录',
    titleEn: SECTION_EN_MAP['转科记录'],
    showDivider: true,
    dividerWidth: '2px',
    titleLetterSpacing: '0.15em',
  })}
  <div class="emr-patient-bar" style="margin-bottom: 16px;">
    <div class="emr-patient-row">
      <span>姓名：${patient?.name || ''}</span>
      <span>性别：${patient?.gender || ''}</span>
      <span>年龄：${patient?.age || ''}岁</span>
      <span>科别：${patient?.department || ''}</span>
      <span>病区：${resolveWard(patient?.ward, patient?.department)}</span>
      <span>床号：${patient?.bedNo || ''}</span>
    </div>
    <div class="emr-patient-row">
      <span>${formatPatientLine({ patientNo: patient?.patientNo })}</span>
    </div>
  </div>
  <div class="print-body">${recordsHtml}</div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">转出医师签名：</div>
        <div class="print-signature-img">
          ${signingFromDoctor ? `<img src="${fromSigUrl}" alt="转出医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />` : ''}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">转入医师签名：</div>
        <div class="print-signature-img">
          ${signingToDoctor ? `<img src="${toSigUrl}" alt="转入医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />` : ''}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">日　　期：</div>
        <div class="print-signature-value">${printDate}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const viewedRecords = selectedRecordId
    ? records.filter((r) => r.id === selectedRecordId)
    : records;

  const handleViewAll = () => {
    setSelectedRecordId(null);
    setViewMode(true);
  };

  const handleViewRecord = (recordId: string) => {
    setSelectedRecordId(recordId);
    setViewMode(true);
  };

  const handleBackToList = () => {
    setViewMode(false);
    setSelectedRecordId(null);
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <BilingualTitle level={1} cn="转科记录" align="left" />
            <p className="text-sm text-slate-500">{patient?.name || ''} · 共 {records.length} 条转科记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSearchBar
              patient={patientInfo}
              onSelect={(p) => setPatient(patientInfoToPatient(p))}
              placeholder="选择患者"
            />
          </div>
          <Button variant="outline" onClick={handleViewAll}>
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

      {/* 新增转科弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={showNew}
        onOpenChange={(open: boolean) => { if (!open) setShowNew(false); }}
        title="新增转科记录"
        showToolbar={true}
        printTitle="转科记录"
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setShowNew(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </>
        }
      >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#000' }}>
          {/* 文书标题 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '18px', marginBottom: '20px' }}>
            转科记录
          </div>

          {/* 患者信息 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patient?.name || '＿＿＿'}</span>
              <span>性别：{patient?.gender || '＿＿＿'}</span>
              <span>年龄：{patient?.age ? patient.age + '岁' : '＿＿＿'}</span>
              <span>科室：{patient?.department || '＿＿＿'}</span>
              <span>床号：{patient?.bedNo || '＿＿＿'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>住院号：{patient?.inpatientNo || patient?.patientNo || '＿＿＿'}</span>
              <span>入院日期：{patient?.admissionDate || '＿＿＿'}</span>
            </div>
          </div>

          {/* 基础信息 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 20px', marginBottom: '16px', fontSize: '13px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>转出科室</label>
              <DepartmentSelect value={fromDept} onChange={(d) => setFromDept(d.name)} placeholder="搜索选择转出科室" allowCreate />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>转入科室</label>
              <DepartmentSelect value={toDept} onChange={(d) => setToDept(d.name)} placeholder="搜索选择转入科室" allowCreate />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>转出医师</label>
              <DoctorSelect value={fromDoctor} onChange={(d) => setFromDoctor(d.name)} placeholder="搜索选择转出医师" allowCreate />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>转入医师</label>
              <DoctorSelect value={toDoctor} onChange={(d) => setToDoctor(d.name)} placeholder="搜索选择转入医师" allowCreate />
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>入院诊断</div>
            <DiagnosisSelect
              value={admissionDiagnosis}
              onChange={(d) => setAdmissionDiagnosis(d.name)}
              placeholder="搜索或输入入院诊断"
              allowCreate
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>转科原因</div>
            <RichTextEditor
              value={reason}
              onChange={setReason}
              minHeight="80px"
              showTitleBar={false}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>病情摘要</div>
            <RichTextEditor
              value={conditionSummary}
              onChange={setConditionSummary}
              minHeight="160px"
              showTitleBar={false}
            />
          </div>
        </div>
      </A4DocumentDialog>

      {!viewMode && (
        <>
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
              {record.reason && record.reason !== '<p><br></p>' && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-1">转科原因</h4>
                  <div
                    className="text-sm text-slate-600 leading-relaxed bg-amber-50 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: record.reason }}
                  />
                </div>
              )}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  病情摘要
                </h4>
                <div
                  className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: record.conditionSummary }}
                />
              </div>
              <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleViewRecord(record.id)}>
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    查看
                  </Button>
                </div>
                <div className="flex gap-6">
                  <div className="text-xs text-slate-400">转出医师：{record.fromDoctor}</div>
                  <div className="text-xs text-slate-400">转入医师：{record.toDoctor}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* 签名区 */}
      <Card>
        <CardContent className="py-4 flex justify-between">
          <SignatureSelect
            role="doctor"
            value={signingFromDoctor || undefined}
            label="转出医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setSigningFromDoctor(doc.name);
              toast.success('转出医师签名成功');
            }}
            onRevoke={() => {
              setSigningFromDoctor('');
              toast.info('已撤销转出医师签名');
            }}
          />
          <SignatureSelect
            role="doctor"
            value={signingToDoctor || undefined}
            label="转入医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setSigningToDoctor(doc.name);
              toast.success('转入医师签名成功');
            }}
            onRevoke={() => {
              setSigningToDoctor('');
              toast.info('已撤销转入医师签名');
            }}
          />
        </CardContent>
      </Card>
        </>
      )}

      {/* 查看模式：A4 分页堆叠 */}
      {viewMode && (
        <div className="space-y-4">
          {/* 顶部操作栏 */}
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleBackToList}>
                <ArrowLeft className="w-4 h-4 mr-1" />
                返回列表
              </Button>
              <span className="text-sm text-slate-600">
                转科记录 · {selectedRecordId ? '单条查看' : `共 ${viewedRecords.length} 条`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
            </div>
          </div>

          {/* A4 分页堆叠内容 */}
          <EmrA4Container
            pageHeader={<EmrDocumentHeader title="转科记录" patient={patient} />}
          >
            <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c' }}>
              {viewedRecords.length === 0 ? (
                <div className="min-h-[300px] flex items-center justify-center text-slate-400 text-sm">
                  暂无转科记录
                </div>
              ) : (
                viewedRecords.map((record: TransferRecord, idx: number) => {
                  const isLast = idx === viewedRecords.length - 1;
                  return (
                    <div
                      key={record.id}
                      style={{
                        marginBottom: isLast ? '0' : '28px',
                        paddingBottom: isLast ? '0' : '20px',
                        borderBottom: isLast ? 'none' : '1px dashed #cbd5e1',
                      }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                        <div>第 {idx + 1} 次转科</div>
                        <div>日期：{record.date}</div>
                        <div>转出科室：{record.fromDept}</div>
                        <div>转入科室：{record.toDept}</div>
                        <div>转出医师：{record.fromDoctor}</div>
                        <div>转入医师：{record.toDoctor}</div>
                      </div>
                      {record.admissionDiagnosis && (
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>入院诊断：</div>
                          <div>{record.admissionDiagnosis}</div>
                        </div>
                      )}
                      {record.reason && record.reason !== '<p><br></p>' && (
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>转科原因</div>
                          <div
                            style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: '8px 0', wordBreak: 'break-word' }}
                            dangerouslySetInnerHTML={{ __html: record.reason }}
                          />
                        </div>
                      )}
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>病情摘要</div>
                        <div
                          style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: '8px 0', wordBreak: 'break-word' }}
                          dangerouslySetInnerHTML={{ __html: record.conditionSummary }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px', fontSize: '13px', color: '#64748b' }}>
                        <div>转出医师：{record.fromDoctor}</div>
                        <div>转入医师：{record.toDoctor}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </EmrA4Container>
        </div>
      )}
    </div>
  );
}
