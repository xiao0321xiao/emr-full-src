import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  ArrowLeft,
  FileText,
  Printer,
  Edit3,
  Eye,
  Image as ImageIcon,
  Save,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { printDocument } from './utils/print-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { useEmrPatient } from './EmrPatientContext';
import {
  EmrDocumentHeader,
  EmrA4Container,
  formatDateTime,
  formatDate,
} from './components/EmrDocumentHeader';
import { SignatureBlock } from '@client/src/components/SignatureBlock';
import * as hisApi from '@client/src/api/his';
import { listDocRecords } from '@client/src/api/emr-docs';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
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

function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text.split('\n').map((line: string) => `<p>${line || '&nbsp;'}</p>`).join('');
}

function isHtml(text: string): boolean {
  return /^<p[> ]/i.test(text.trim());
}

export default function EmrAdmissionNotePage() {
  const navigate = useNavigate();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [contentHtml, setContentHtml] = useState('<p><br></p>');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [patient, setPatient] = useEmrPatient();

  const STORAGE_KEY = 'emr_admission_note';

  // 切换患者时从 localStorage 加载，为空时从后端加载 admission 类型
  useEffect(() => {
    if (!patient) {
      setContentHtml('<p><br></p>');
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
          const rawContent = data.content || BLANK_ADMISSION_TEMPLATE;
          loadedContent = isHtml(rawContent) ? rawContent : plainTextToHtml(rawContent);
          loadedSigningDoctor = data.signingDoctor || '';
          loadedStatus = data.status || 'draft';
          hasLocal = true;
        }
      } catch {
        loadedContent = plainTextToHtml(BLANK_ADMISSION_TEMPLATE);
        loadedSigningDoctor = '';
        loadedStatus = 'draft';
      }

      if (!cancelled) {
        setContentHtml(loadedContent);
        setSigningDoctor(loadedSigningDoctor);
        setStatus(loadedStatus);
        setIsEditing(false);
      }

      // localStorage 为空 → 优先从云端 doc_records 恢复（文书中心数据），再降级到 HIS
      if (!hasLocal) {
        let cloudRestored = false;
        try {
          const cloudRes = await listDocRecords({ patientId: patient.id, docId: 12 });
          const cloudItems = cloudRes.items || [];
          if (cloudItems.length > 0) {
            // 取最新一条
            const latest = cloudItems.sort(
              (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            )[0];
            const fd = latest.formData || {};
            // 从 formData 拼接正文内容（优先用 richContent，否则拼接各字段）
            const richContent = fd.richContent;
            let contentText = '';
            if (richContent && typeof richContent === 'string' && richContent.trim()) {
              contentText = richContent;
            } else {
              // 从结构化字段拼接纯文本
              const sections: string[] = [];
              const chief = fd.chiefSymptom ? `【主诉】
${fd.chiefSymptom}${fd.symptomDuration ? `（${fd.symptomDuration}）` : ''}${fd.symptomCause ? `
诱因：${fd.symptomCause}` : ''}` : '';
              if (chief) sections.push(chief);
              const present = [fd.onsetSituation, fd.presentMainSymptom, fd.diseaseProgression, fd.associatedSymptoms, fd.treatmentHistory, fd.generalCondition]
                .filter(Boolean)
                .join('\n');
              if (present) sections.push(`【现病史】\n${present}`);
              const past = [fd.pastHealth && `平素健康状况：${fd.pastHealth}`, fd.pastDiseases && `疾病史：${fd.pastDiseases}`, fd.surgeryHistory && `手术外伤史：${fd.surgeryHistory}`, fd.transfusionHistory && `输血史：${fd.transfusionHistory}`, fd.allergyHistory && `过敏史：${fd.allergyHistory}`]
                .filter(Boolean)
                .join('\n');
              if (past) sections.push(`【既往史】\n${past}`);
              const personal = [fd.personalHistory, fd.maritalHistory, fd.menstrualHistory]
                .filter(Boolean)
                .join('\n');
              if (personal) sections.push(`【个人史】\n${personal}`);
              if (fd.familyHistory) sections.push(`【家族史】\n${fd.familyHistory}`);
              if (fd.physicalExam || fd.auxiliaryExam) {
                if (fd.physicalExam) sections.push(`【体格检查】\n${fd.physicalExam}`);
                if (fd.auxiliaryExam) sections.push(`【辅助检查】\n${fd.auxiliaryExam}`);
              }
              if (fd.preliminaryDiagnosis) sections.push(`【初步诊断】\n${fd.preliminaryDiagnosis}`);
              if (fd.diagnosisBasis) sections.push(`【诊断依据】\n${fd.diagnosisBasis}`);
              if (fd.differentialDiagnosis) sections.push(`【鉴别诊断】\n${fd.differentialDiagnosis}`);
              if (fd.treatmentPlan) sections.push(`【诊疗计划】\n${fd.treatmentPlan}`);
              contentText = sections.length > 0 ? sections.join('\n\n') : '';
            }
            if (contentText && !cancelled) {
              const html = isHtml(contentText) ? contentText : plainTextToHtml(contentText);
              setContentHtml(html);
              setSigningDoctor(latest.doctorName || '');
              setStatus(
                latest.status === 'pending_review' || latest.status === 'qc_pending'
                  ? 'pending-review'
                  : latest.status === 'qc_done' || latest.status === 'saved'
                    ? 'completed'
                    : 'draft'
              );
              setIsEditing(false);
              cloudRestored = true;
              logger.debug(`从云端恢复入院记录 patientId=${patient.id} recordId=${latest.id}`);
            }
          }
        } catch (cloudErr) {
          logger.warn('从云端 doc_records 恢复入院记录失败', cloudErr);
        }

        // 云端也没有，且是住院患者 → 从 HIS 后端加载 admission 记录
        if (!cloudRestored && patient.inpatientNo && patient.patientType !== '门诊') {
          setLoadingBackend(true);
          try {
            const allNotes = await hisApi.listProgressNotes(patient.id);
            const admissionNote = allNotes.find((n) => n.noteType === 'admission');
            if (admissionNote && !cancelled) {
              const raw = admissionNote.content || '';
              setContentHtml(isHtml(raw) ? raw : plainTextToHtml(raw));
              setSigningDoctor(admissionNote.doctorName || '乐可');
              setStatus('completed');
              setIsEditing(false);
            }
          } catch (err) {
            logger.warn('从后端加载入院记录失败', err);
          } finally {
            if (!cancelled) setLoadingBackend(false);
          }
        }

        // 云端和 HIS 都没有数据时，使用空白模板
        if (!cancelled && !hasLocal) {
          // 检查是否已经通过云端或 HIS 恢复了数据（contentHtml 不再是初始空值且有实际内容）
          // 这里只在完全没有恢复到任何数据时设置空白模板
          // 由于 setContentHtml 是异步的，我们通过 hasLocal/cloudRestored 标志判断
          if (!cloudRestored) {
            setContentHtml(plainTextToHtml(BLANK_ADMISSION_TEMPLATE));
            setSigningDoctor('');
            setStatus('draft');
          }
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
      localStorage.setItem(key, JSON.stringify({ content: contentHtml, signingDoctor, status }));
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
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;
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
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 20mm; box-sizing: border-box; }
  ${PRINT_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; border-bottom: 1.5px solid #334155; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; word-break: normal; overflow-wrap: normal; }
  .print-body p { margin: 0 0 0.5em 0; }
  ${EMR_SECTION_TITLE_CSS}
  .print-signature-block { margin-top: 28px; display: flex; justify-content: flex-end; }
  .print-signature-inner { display: inline-flex; flex-direction: column; gap: 14px; }
  .print-sign-row { display: flex; align-items: flex-end; }
  .print-sign-label { width: 80px; flex-shrink: 0; text-align: right; padding-right: 4px; font-family: "SimHei", "黑体", sans-serif; font-size: 14px; font-weight: bold; white-space: nowrap; line-height: 40px; color: #000; }
  .print-sign-value { width: 200px; flex-shrink: 0; height: 40px; position: relative; border-bottom: 1px solid #94a3b8; display: flex; align-items: center; justify-content: center; }
  .print-sign-value img { position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); max-width: 80%; max-height: 34px; width: auto; height: auto; object-fit: contain; background: transparent; pointer-events: none; }
  .print-sign-name-text { position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; white-space: nowrap; }
  .print-sign-date-text { position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); font-family: "SimSun", "宋体", serif; font-size: 13px; color: #000; white-space: nowrap; }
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
      titleLetterSpacing: '0.15em',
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
  <div class="print-body">${contentHtml}</div>
  <div class="print-signature-block">
    <div class="print-signature-inner">
      <div class="print-sign-row">
        <span class="print-sign-label">医师签名：</span>
        <span class="print-sign-value">
          ${signImgUrl
            ? `<img src="${signImgUrl}" alt="医师签名" />`
            : signingDoctor
              ? `<span class="print-sign-name-text">${signingDoctor}</span>`
              : ''}
        </span>
      </div>
      <div class="print-sign-row">
        <span class="print-sign-label">日　期：</span>
        <span class="print-sign-value">
          ${today ? `<span class="print-sign-date-text">${today}</span>` : ''}
        </span>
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



  const signImgUrl = signingDoctor
    ? getSignatureByName(signingDoctor, 'doctor')
    : '';
  const todayStr = formatDate(new Date().toISOString());

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white">
      {/* 顶部工具条 */}
      <div className="sticky top-0 z-10 bg-white border-b border-slate-200 print:hidden">
        <div className="max-w-[1200px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="返回">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-slate-800">入院记录</span>
              {status === 'pending-review' && (
                <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">待质控</span>
              )}
              {status === 'completed' && (
                <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">已完成</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-52 mr-2">
              <PatientSelect
                value={patient?.id}
                onChange={setPatient}
                placeholder="选择患者"
                patientType="inpatient"
              />
            </div>
            <Button variant="outline" size="sm" onClick={() => {}}>
              <Eye className="w-4 h-4 mr-1" />
              预览
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit3 className="w-4 h-4 mr-1" />
              编辑
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" />
              导出图片
            </Button>
            {status !== 'completed' && (
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
              >
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            )}
            {status !== 'completed' && (
              <Button
                variant="default"
                size="sm"
                onClick={handleSubmit}
                disabled={status === 'pending-review'}
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                {status === 'pending-review' ? '待质控中' : '提交审核'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 灰底画布 + 居中 A4 纸 */}
      <div className="py-6 px-4 print:p-0 print:bg-white">
        {loadingBackend && (
          <div className="text-center text-sm text-slate-500 mb-4 print:hidden">
            加载中...
          </div>
        )}
        <EmrA4Container
          className="print:hidden"
          pageHeader={<EmrDocumentHeader title="入院记录" patient={patient} centered />}
        >
          <div
            style={{
              fontFamily: 'SimSun, 宋体, serif',
              fontSize: '14px',
              lineHeight: 1.8,
              color: '#000',
              wordBreak: 'normal',
              overflowWrap: 'normal',
            }}
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />
          {/* 右下角签名 */}
          <div className="flex justify-end mt-8">
            {signingDoctor ? (
              <SignatureBlock
                label1="医师签名："
                label2="日　期："
                value1={signingDoctor}
                signatureUrl={signImgUrl}
                value2={todayStr}
                align="right"
                lineWidth={200}
                labelWidth={80}
              />
            ) : (
              <div
                onClick={() => {
                  setIsEditing(true);
                }}
                className="cursor-pointer"
              >
                <SignatureBlock
                  label1="医师签名："
                  label2="日　期："
                  value1=""
                  signatureUrl=""
                  value2=""
                  align="right"
                  lineWidth={200}
                  labelWidth={80}
                />
              </div>
            )}
          </div>
        </EmrA4Container>

        {/* 打印用内容（保持原有单纸模式） */}
        <div
          className="mx-auto bg-white shadow-lg print:shadow-none print:border-0 hidden print:block"
          style={{
            width: '794px',
            maxWidth: '100%',
            minHeight: '1123px',
            padding: '60px 70px',
            boxSizing: 'border-box',
          }}
          data-print-content
        >
          <EmrDocumentHeader title="入院记录" patient={patient} centered />
          <div
            style={{
              fontFamily: 'SimSun, 宋体, serif',
              fontSize: '14px',
              lineHeight: 1.8,
              color: '#000',
              wordBreak: 'normal',
              overflowWrap: 'normal',
            }}
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />
          {/* 右下角签名 */}
          <div className="flex justify-end mt-8">
            {signingDoctor ? (
              <SignatureBlock
                label1="医师签名："
                label2="日　期："
                value1={signingDoctor}
                signatureUrl={signImgUrl}
                value2={todayStr}
                align="right"
                lineWidth={200}
                labelWidth={80}
              />
            ) : (
              <SignatureBlock
                label1="医师签名："
                label2="日　期："
                value1=""
                signatureUrl=""
                value2=""
                align="right"
                lineWidth={200}
                labelWidth={80}
              />
            )}
          </div>
        </div>
      </div>

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        title="编辑入院记录"
        showToolbar={true}
        printTitle="入院记录"
        onSave={handleSave}
        paperPadding="20mm"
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
            <RichTextEditor
              value={contentHtml}
              onChange={setContentHtml}
              minHeight="520px"
              showTitleBar={false}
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
