import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  LogOut,
  Save,
  Printer,
  CheckCircle,
  Edit3,
  Eye,
  User,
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
import {
  printDocument,
  getPrintSignBlockCss,
  buildPrintSignatureBlock,
  buildPrintInfoBar,
  escapePrintHtml,
} from './utils/print-utils';
import { showConfirm } from '@lark-apaas/client-toolkit';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  EmrSignatureBlock,
  EmrDocumentHeader,
  formatDateTime,
  getNowDateTimeString,
  getTodayDateString,
} from './components/EmrDocumentHeader';

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;
const BLANK_DISCHARGE_TEMPLATE = `【出院日期】

【住院天数】

【入院情况】

【诊疗经过】

【出院诊断】

【出院情况】

【出院医嘱】
`;

export default function EmrDischargeSummaryPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();

  const admissionDateSource = patient?.admissionDate ? new Date(patient.admissionDate) : null;
  const dischargeDateSource = (patient as any)?.dischargeDate ? new Date((patient as any).dischargeDate) : null;
  const hasAdmissionDate = Boolean(admissionDateSource && !Number.isNaN(admissionDateSource.getTime()));
  const hasDischargeDate = Boolean(dischargeDateSource && !Number.isNaN(dischargeDateSource.getTime()));
  const hospitalDays =
    hasAdmissionDate && hasDischargeDate && dischargeDateSource && admissionDateSource
      ? Math.max(1, Math.ceil((dischargeDateSource.getTime() - admissionDateSource.getTime()) / 86400000))
      : null;

  const STORAGE_KEY = 'emr_discharge_summary';

  // 切换患者时加载对应数据
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setIsEditing(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const data = JSON.parse(saved);
        setContent(data.content || BLANK_DISCHARGE_TEMPLATE);
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
        setIsEditing(false);
      } else {
        setContent(BLANK_DISCHARGE_TEMPLATE);
        setSigningDoctor('');
        setStatus('draft');
        setIsEditing(true);
      }
    } catch {
      setContent(BLANK_DISCHARGE_TEMPLATE);
      setSigningDoctor('');
      setStatus('draft');
      setIsEditing(true);
    }
  }, [patient]);

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ content, signingDoctor, status }));
      setIsEditing(false);
      toast.success('出院小结已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(
        key,
        JSON.stringify({ content, signingDoctor, status: 'pending-review' }),
      );
      setStatus('pending-review');
      setIsEditing(false);
      toast.success('出院小结已提交审核');
    } catch {
      toast.error('提交失败，请重试');
    }
  };

  const buildPrintHtml = (): string => {
    const today = getTodayDateString();
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const signImgUrl = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const ward = patient?.ward || deriveWardFromDept(patient?.department || '');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>出院小结</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${DOCUMENT_HEADER_CSS}
  .print-patient-info { text-align: left; font-size: 12px; color: #1a202c; line-height: 1.8; margin-bottom: 16px; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  ${getPrintSignBlockCss()}
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${buildDocumentHeaderHtml({ title: '出院小结', titleEn: 'DISCHARGE SUMMARY', emblemUrl })}
  ${buildPrintInfoBar([
    { label: '姓名', value: patient?.name || '' },
    { label: '性别', value: patient?.gender || '' },
    { label: '年龄', value: formatAge(patient?.age) },
    { label: '科别', value: patient?.department || '' },
    { label: '病区', value: ward || '' },
    { label: '床号', value: patient?.bedNo || '' },
    { label: getPatientNoLabel(patient?.patientNo || ''), value: patient?.patientNo || '' },
    { label: '入院日期', value: formatDateTime(patient?.admissionDate) || '' },
    { label: '出院日期', value: formatDateTime((patient as any)?.dischargeDate) || '' },
  ], 6)}
  <div class="print-body">
    <pre class="print-pre">${escapePrintHtml(content)}</pre>
  </div>
  ${buildPrintSignatureBlock(signingDoctor, signImgUrl, today.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1年$2月$3日'))}
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '出院记录');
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
            fileName: '出院小结',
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
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                <LogOut className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">· {patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="whitespace-nowrap"><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate)}</span>
                  {hasDischargeDate ? (
                    <span className="whitespace-nowrap"><LogOut className="w-3 h-3 inline mr-1" />出院：{formatDateTime((patient as any)?.dischargeDate)}</span>
                  ) : (
                    <span className="whitespace-nowrap"><LogOut className="w-3 h-3 inline mr-1" />未办理出院</span>
                  )}
                  {hospitalDays !== null && <span className="whitespace-nowrap">住院天数：{hospitalDays}天</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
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
                  label="医师签名"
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
              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-0">
                出院小结
              </Badge>
              {status !== 'completed' && (
                <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                  {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                  {isEditing ? '预览' : '编辑'}
                </Button>
              )}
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

      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            出 院 小 结
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            <EmrDocumentHeader title="出院小结" patient={patient} />
            {isEditing ? (
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
              />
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
              dateValue={getNowDateTimeString()}
              editable
              onSelectDoctor={(name: string) => setSigningDoctor(name)}
              onRevoke={() => setSigningDoctor('')}
            />
          </div>
        </CardContent>
      </Card>

      <AiDocWriterPanel
        docKey="discharge_summary"
        docType="discharge-summary"
        docTitle="出院小结"
        patient={patient}
        currentText={content}
        onApply={setContent}
      />
    </div>
  );
}

