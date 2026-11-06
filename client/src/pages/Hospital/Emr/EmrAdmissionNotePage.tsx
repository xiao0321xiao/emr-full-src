import { useState, useEffect } from 'react';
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
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { showConfirm } from '@lark-apaas/client-toolkit';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { useEmrPatient } from './EmrPatientContext';
import {
  EmrDocumentHeader,
  EmrA4Container,
  EmrSignatureBlock,
  formatDateTime,
  formatDate,
} from './components/EmrDocumentHeader';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  renderEmrSectionsHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';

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
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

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
      if (!hasLocal && patient.inpatientNo && patient.patientType !== '门诊') {
        setLoadingBackend(true);
        try {
          const allNotes = await hisApi.listProgressNotes(patient.id);
          const admissionNote = allNotes.find((n) => n.noteType === 'admission');
          if (admissionNote && !cancelled) {
            setContent(admissionNote.content);
            setSigningDoctor(admissionNote.doctorName || '乐可');
            setStatus('completed');
            setIsEditing(false);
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
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('入院记录已提交审核，状态：待质控');
  };

  const buildPrintHtml = (): string => {
    const today = formatDate(new Date().toISOString());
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
  ${PRINT_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; border-bottom: 1.5px solid #334155; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  ${EMR_SECTION_TITLE_CSS}
  .print-signature-block { margin-top: 24px; display: flex; justify-content: flex-end; }
  .print-signature-inner { position: relative; display: inline-flex; flex-direction: column; align-items: flex-start; }
  .print-sign-row { display: flex; align-items: center; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; min-height: 28px; }
  .print-sign-name { white-space: nowrap; flex-shrink: 0; margin-right: 6px; }
  .print-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 28px; overflow: hidden; flex-shrink: 0; margin-left: 4px; }
  .print-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-sign-date-row { width: 100%; display: flex; justify-content: space-between; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; margin-top: 2px; }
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
      titleEn: SECTION_EN_MAP['入院记录'],
      showDivider: false,
      cnFontSize: 22,
      enFontSize: 11,
      titleFontSize: 22,
      cnLetterSpacing: '2px',
      enLetterSpacing: '0.5px',
      titleLetterSpacing: '0.15em',
      hospitalBlockWidth: 380,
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
  <div class="print-body">
    <div class="print-pre">${renderEmrSectionsHtml(content)}</div>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-inner">
      <div class="print-sign-row">
        <span>医师签名：</span>
        <span class="print-sign-name">${signingDoctor || '＿＿＿'}</span>
        ${signImgUrl ? `<span class="print-sign-img"><img src="${signImgUrl}" alt="医师签名" /></span>` : ''}
      </div>
      <div class="print-sign-date-row">
        <span>日　　期</span>
        <span>${today}</span>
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
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate) || '-'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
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
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit3 className="w-4 h-4 mr-1" />
                编辑
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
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
              <div
                className="text-sm text-slate-700 leading-relaxed font-sans"
                style={{ fontFamily: 'SimSun, 宋体, serif' }}
                dangerouslySetInnerHTML={{ __html: renderEmrSectionsHtml(content) }}
              />
              <EmrSignatureBlock
                signingDoctor={signingDoctor}
                signatureImgSrc={signingDoctor ? getSignatureByName(signingDoctor, 'doctor') : undefined}
                dateValue={formatDate(new Date().toISOString())}
                editable={!signingDoctor}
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

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        title="编辑入院记录"
        showToolbar={true}
        onSave={handleSave}
        onPrint={handlePrint}
        onExportImage={handleExportImage}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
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
            入院记录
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
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请输入入院记录内容..."
              style={{
                width: '100%',
                minHeight: '520px',
                fontFamily: 'SimSun, 宋体, serif',
                fontSize: '14px',
                lineHeight: 1.8,
                color: '#000',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '8px 10px',
                resize: 'vertical',
                background: '#fff',
                whiteSpace: 'pre-wrap',
                boxSizing: 'border-box',
              }}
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
                    value={signingDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => {
                      setSigningDoctor(doc.name);
                      toast.success('医师签名成功');
                    }}
                    onRevoke={() => setSigningDoctor('')}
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
