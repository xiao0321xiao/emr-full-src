import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { formatPatientLine, deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  FileText,
  User,
  BedDouble,
  Calendar,
  Save,
  CheckCircle,
  Printer,
  Edit3,
  Eye,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument, buildPrintInfoBar, escapePrintHtml } from './utils/print-utils';
import { showConfirm } from '@lark-apaas/client-toolkit';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import { useEmrPatient } from './EmrPatientContext';
import {
  EmrDocumentHeader,
  EmrA4Container,
  EmrSignatureBlock,
  formatDateTime,
  formatDate,
  getTodayDateString,
} from './components/EmrDocumentHeader';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


const BLANK_ADMISSION_TEMPLATE = `【主诉】

【现病史】

【既往史】

【个人史】

【家族史】

【体格检查】

【辅助检查】

【初步诊断】

【诊断依据】

【鉴别诊断】

【诊疗计划】
`;

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrAdmissionNotePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [patient, setPatient] = useEmrPatient();

  const STORAGE_KEY = 'emr_admission_note';

  // 切换患者时从 localStorage 加载，为空时从后端加载 admission 类型
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setIsEditing(false);
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      let loadedContent = '';
      let loadedSigningDoctor = '';
      let loadedStatus: 'draft' | 'pending-review' | 'completed' = 'draft';
      let hasLocal = false;

      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const data = JSON.parse(saved);
          loadedContent = data.content || BLANK_ADMISSION_TEMPLATE;
          loadedSigningDoctor = data.signingDoctor || '';
          loadedStatus = data.status || 'draft';
          hasLocal = true;
        }
      } catch {
        loadedContent = BLANK_ADMISSION_TEMPLATE;
        loadedSigningDoctor = '';
        loadedStatus = 'draft';
      }

      if (!cancelled) {
        setContent(loadedContent);
        setSigningDoctor(loadedSigningDoctor);
        setStatus(loadedStatus);
        setIsEditing(false);
      }

      // localStorage 为空且是住院患者 → 从后端加载 admission 记录
      if (!hasLocal && patient.id) {
        setLoadingBackend(true);
        try {
          const allNotes = await hisApi.listProgressNotes(patient.id);
          const admissionNote = allNotes.find((n) => n.noteType === 'admission');
          if (admissionNote && !cancelled) {
            setContent(admissionNote.content);
            setSigningDoctor(admissionNote.doctorName || '乐可');
            setStatus('completed');
            setIsEditing(false);
          } else if (!cancelled) {
            // 后端还没有入院记录时，必须给出可填写的空白模板并直接进入编辑，
            // 否则页面只剩表头和签名区，医生会以为“入院记录打不开”。
            setContent(BLANK_ADMISSION_TEMPLATE);
            setSigningDoctor('');
            setStatus('draft');
            setIsEditing(true);
          }
        } catch (err) {
          logger.warn('从后端加载入院记录失败', err);

        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      } else if (!hasLocal) {
        // 无本地记录且后端无数据时，使用空白模板
        if (!cancelled) {
          setContent(BLANK_ADMISSION_TEMPLATE);
          setSigningDoctor('');
          setStatus('draft');
          setIsEditing(true);
        }
      }
    };

    loadData();
    return () => { cancelled = true; };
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
      toast.success('入院记录已保存');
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
      toast.success('入院记录已提交审核，状态：待质控');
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
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const admitDateStr = formatDateTime(patient?.admissionDate);

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>入院记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${EMR_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 12px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-info-row { display: flex; flex-wrap: wrap; align-items: center; }
  .print-info-row + .print-info-row { margin-top: 2px; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; margin-top: 0; padding-top: 0; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-sign-block { width: 320px; margin-left: auto; margin-top: 18px; display: flex; flex-direction: column; gap: 6px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
  .print-sign-row { display: flex; align-items: center; gap: 8px; min-height: 34px; }
  .print-sign-label { width: 120px; min-width: 120px; max-width: 120px; flex: none; text-align: left; white-space: nowrap; color: #000; line-height: 30px; }
  .print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 30px; min-height: 34px; white-space: nowrap; display: flex; align-items: center; color: #000; overflow: hidden; }
  .print-sign-value img { height: 30px; width: auto; max-width: 140px; object-fit: contain; vertical-align: bottom; display: inline-block; }
  .print-sign-row + .print-sign-row { margin-top: 10px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${buildPrintHeaderHtml({
      emblemUrl,
      hospitalName: hName,
      hospitalEn: hEn,
      title: '入院记录',
      showDivider: false,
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
      { label: '科别', value: patient?.department || '' },
      { label: '病区', value: ward || '' },
      { label: '床号', value: bedNo || '' },
      { label: patientNoLabel, value: patientNo || '' },
      { label: '入院日期', value: admitDateStr || '' },
      { label: '出院日期', value: formatDate(patient?.dischargeDate) || '' },
    ])}
  </div>
  <div class="print-body">
    <pre class="print-pre">${escapePrintHtml(content)}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${signImgUrl ? `<img src="${signImgUrl}" alt="${escapePrintHtml(signingDoctor || '')}" />` : escapePrintHtml(signingDoctor || '')}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　期：</span>
      <div class="print-sign-value">${today.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1年$2月$3日')}</div>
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
    printDocument(buildPrintHtml(), '入院记录');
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
            fileName: '入院记录',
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
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || '未选择'}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {formatAge(patient?.age)}</span>
                </div>
                <div className="text-sm text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="whitespace-nowrap"><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span className="whitespace-nowrap"><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate) || '-'}</span>
                  <span className="whitespace-nowrap">{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                  {loadingBackend && <span className="text-blue-500">（加载中...）</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                  patientType="inpatient"
                />
              </div>
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {isEditing ? '预览' : '编辑'}
              </Button>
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
                  {status === 'pending-review' ? '待质控中' : '提交审核'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 入院记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            入 院 记 录
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content>
            <EmrA4Container>
              <EmrDocumentHeader title="入院记录" patient={patient} />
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
                signatureImgSrc={signingDoctor ? getSignatureByName(signingDoctor, 'doctor') : undefined}
                dateValue={formatDate(new Date().toISOString())}
                editable
                onSelectDoctor={(name) => {
                  setSigningDoctor(name);
                  toast.success('医师签名成功');
                }}
                onRevoke={() => {
                  setSigningDoctor('');
                  toast.info('已撤销医师签名');
                }}
              />
            </EmrA4Container>
          </div>
        </CardContent>
      </Card>

      <AiDocWriterPanel
        docKey="admission"
        docTitle="入院记录"
        patient={patient}
        currentText={content}
        onApply={setContent}
      />
    </div>
  );
}


