import { useState, useEffect, useCallback, Component, type ReactNode } from 'react';
import { formatPatientLine, deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  User,
  BedDouble,
  Calendar,
  Save,
  CheckCircle,
  Printer,
  Edit3,
  Eye,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import { DateTimePicker, getNowDateTime, formatDateTimeDisplay } from '@client/src/components/ui/date-time-picker';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { printDocument } from './utils/print-utils';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import {
  EmrSignatureBlock,
  formatDateTime,
  getNowDateTimeString,
  EmrDocumentHeader,
  EmrA4Container,
} from './components/EmrDocumentHeader';
import { useEmrPatient } from './EmrPatientContext';
import { listDocRecords } from '@client/src/api/emr-docs';
import { logger } from '@lark-apaas/client-toolkit/logger';
import A4Stack from '@client/src/components/A4Stack';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { SECTION_EN_MAP } from './utils/section-titles';

const BLANK_INPATIENT_RECORD_TEMPLATE = `【一般情况】
姓名：    性别：   年龄：   民族：   婚况：
职业：    籍贯/现住址：
入院日期：  年  月  日  时  分
记录日期：  年  月  日  时  分
病史陈述者：            可靠程度：

【主 诉】

【现病史】

【既往史】
平素健康状况：
疾病史：
手术外伤史：
输血史：
过敏史：
预防接种史：

【个人史】
出生地及长期居住地：
生活习惯：
职业及工作环境：
婚育史：
月经史（女性）：

【家族史】
父母健康状况：
兄弟姐妹健康状况：
家族中有无遗传病史、传染病史：

【体格检查】
一般情况：体温  ℃ 脉搏  次/分 呼吸  次/分 血压  /  mmHg
一般状况：
皮肤黏膜：
淋巴结：

头部及其器官：
头颅：
眼睑结膜：
巩膜：
瞳孔：
耳鼻咽喉：

胸部：
胸廓：
肺脏：
心脏：

腹部：
视诊：
触诊：
叩诊：
听诊：

肛门直肠及外生殖器：

脊柱四肢：

神经系统：
生理反射：
病理反射：
脑膜刺激征：

【专科情况】

【辅助检查】

【初步诊断】
1.
2.

【诊断依据】

【鉴别诊断】

【诊疗计划】
1.
2.
3.
`;



class RecordPageErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidCatch(error: unknown): void {
    logger.error('住院病历页面渲染错误', error);
  }
  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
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

export default function EmrInpatientRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [contentHtml, setContentHtml] = useState('<p><br></p>');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [recordDate, setRecordDate] = useState('');
  const [patient, setPatient] = useEmrPatient();
  const [viewMode, setViewMode] = useState(false);

  const STORAGE_KEY = 'emr_inpatient_record';

  // 切换患者时从 localStorage 加载，为空时从云端 doc_records 恢复
  useEffect(() => {
    if (!patient) {
      setContentHtml('<p><br></p>');
      setSigningDoctor('');
      setIsEditing(false);
      return;
    }

    let cancelled = false;
    let hasLocal = false;

    const loadData = async () => {
      // 1. 先从 localStorage 读取
      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const data = JSON.parse(saved);
          const raw = data.content || BLANK_INPATIENT_RECORD_TEMPLATE;
          const html = isHtml(raw) ? raw : plainTextToHtml(raw);
          if (!cancelled) {
            setContentHtml(html);
            setSigningDoctor(data.signingDoctor || '');
            setRecordDate(data.recordDate || extractRecordDate(htmlToPlainText(html)) || getNowDateTime());
            setStatus(data.status || 'draft');
          }
          hasLocal = true;
        }
      } catch {
        hasLocal = false;
      }

      if (!cancelled) setIsEditing(false);

      // 2. localStorage 为空 → 从云端 doc_records 恢复（文书中心数据）
      if (!hasLocal && !cancelled) {
        try {
          const cloudRes = await listDocRecords({ patientId: patient.id, docId: 11 });
          const cloudItems = cloudRes.items || [];
          if (cloudItems.length > 0) {
            const latest = cloudItems.sort(
              (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            )[0];
            const fd = latest.formData || {};
            const richContent = fd.richContent;
            let contentText = '';
            if (richContent && typeof richContent === 'string' && richContent.trim()) {
              contentText = richContent;
            } else {
              // 从结构化字段拼接（住院病案首页字段较多，优先用 richContent）
              const parts: string[] = [];
              // 基本信息
              const basicInfo = [
                fd.patientName && `姓名：${fd.patientName}`,
                fd.gender && `性别：${fd.gender}`,
                fd.age && `年龄：${fd.age}岁`,
                fd.inpatientNo && `住院号：${fd.inpatientNo}`,
                fd.department && `科室：${fd.department}`,
                fd.bedNo && `床号：${fd.bedNo}`,
              ].filter(Boolean);
              if (basicInfo.length > 0) parts.push(`【基本信息】\n${basicInfo.join('\n')}`);
              // 诊断
              if (fd.mainDiagnosis) parts.push(`【主要诊断】\n${fd.mainDiagnosis}`);
              if (fd.secondaryDiagnosis) parts.push(`【其他诊断】\n${fd.secondaryDiagnosis}`);
              // 其他字段直接展开
              const otherFields = Object.entries(fd)
                .filter(([k, v]) =>
                  v && typeof v === 'string' && v.trim() &&
                  !['richContent', 'patientName', 'gender', 'age', 'inpatientNo',
                    'department', 'bedNo', 'mainDiagnosis', 'secondaryDiagnosis',
                    'doctorName', 'doctorSignature', 'patientId'].includes(k)
                )
                .map(([k, v]) => `${k}：${v}`)
                .join('\n');
              if (otherFields) parts.push(`【其他】\n${otherFields}`);
              contentText = parts.length > 0 ? parts.join('\n\n') : '';
            }
            if (contentText && !cancelled) {
              const html = isHtml(contentText) ? contentText : plainTextToHtml(contentText);
              setContentHtml(html);
              setSigningDoctor(latest.doctorName || '');
              setRecordDate(extractRecordDate(htmlToPlainText(html)) || latest.updatedAt || getNowDateTime());
              setStatus(
                latest.status === 'pending_review' || latest.status === 'qc_pending'
                  ? 'pending-review'
                  : latest.status === 'qc_done' || latest.status === 'saved'
                    ? 'completed'
                    : 'draft'
              );
              setIsEditing(false);
              logger.debug(`从云端恢复住院病历 patientId=${patient.id} recordId=${latest.id}`);
              hasLocal = true;
            }
          }
        } catch (cloudErr) {
          logger.warn('从云端 doc_records 恢复住院病历失败', cloudErr);
        }
      }

      // 3. 仍无数据时使用空白模板
      if (!hasLocal && !cancelled) {
        setContentHtml(plainTextToHtml(BLANK_INPATIENT_RECORD_TEMPLATE));
        setSigningDoctor('');
        setRecordDate(getNowDateTime());
        setStatus('draft');
      }
    };

    loadData();
    return () => { cancelled = true; };
  }, [patient]);

  const replaceRecordDateInContent = (html: string, date: string): string => {
    if (!date) return html;
    const plain = htmlToPlainText(html);
    const replaced = plain.replace(
      /^(记录日期：)(?:\s*年\s*月\s*日\s*时\s*分|\d{4}[-/]\d{1,2}[-/]\d{1,2}[\sT]*\d{0,2}:?\d{0,2}.*)$/m,
      (_, prefix) => `${prefix}${date}`,
    );
    return plainTextToHtml(replaced);
  };

  const extractRecordDate = (content: string): string => {
    if (!content) return '';
    const m = content.match(/^记录日期：\s*(\d{4}[-/]\d{1,2}[-/]\d{1,2}[\sT]+\d{1,2}:\d{2})/m);
    if (m) return formatDateTimeDisplay(m[1]);
    return '';
  };

  const handleRecordDateChange = (date: string): void => {
    setRecordDate(date);
    if (contentHtml) {
      setContentHtml(replaceRecordDateInContent(contentHtml, date));
    }
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ content: contentHtml, signingDoctor, status, recordDate }));
      setIsEditing(false);
      toast.success('住院病历已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('住院病历已提交审核，状态：待质控');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;
    const sigUrl = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const today = formatDateTime(new Date().toISOString());
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const admitDateStr = patient?.admissionDate || '';
    const ward = patient?.ward || deriveWardFromDept(patient?.department || '');

    const printContent = contentHtml
      ? `<div class="print-body">${contentHtml}</div>`
      : '<p class="print-empty">暂无住院病历内容</p>';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病历首页</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 20mm; box-sizing: border-box; }
  ${PRINT_HEADER_CSS}
  .print-letterhead { position: relative; margin-bottom: 4px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { font-size: 12.5px; color: #000; padding: 0 2px; margin-bottom: 12px; line-height: 1.7; }
  .print-patient-row { display: flex; justify-content: space-between; align-items: center; width: 100%; gap: 12px; }
  .print-patient-row span { white-space: nowrap; font-size: 12.5px; font-family: "SimSun", "宋体", serif; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-body p { margin: 0 0 0.5em 0; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  .print-signature-block { margin-top: 24px; display: flex; justify-content: flex-end; }
  .print-signature-inner { display: inline-flex; flex-direction: column; align-items: stretch; min-width: 280px; }
  .print-sign-row { display: flex; align-items: flex-end; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; min-height: 28px; }
  .print-sign-label { width: 84px; flex-shrink: 0; white-space: nowrap; padding-bottom: 2px; }
  .print-sign-name { white-space: nowrap; flex-shrink: 0; margin-right: 6px; padding-bottom: 2px; }
  .print-sign-line { flex: 1; min-width: 120px; display: flex; align-items: flex-end; justify-content: center; gap: 6px; height: 28px; padding-bottom: 2px; }
  .print-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 28px; overflow: hidden; flex-shrink: 0; }
  .print-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-sign-date-row { display: flex; align-items: flex-end; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; margin-top: 6px; }
  .print-date-label { width: 84px; flex-shrink: 0; white-space: nowrap; padding-bottom: 2px; }
  .print-date-val { flex: 1; min-width: 120px; border-bottom: 1px solid #1e293b; padding: 0 4px; padding-bottom: 2px; text-align: center; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${buildPrintHeaderHtml({
      emblemUrl,
      hospitalName: hName,
      hospitalEn: hEn,
      title: '住院病历首页',
      titleEn: SECTION_EN_MAP['住院病历首页'],
      showDivider: true,
      dividerWidth: '1.5px',
      titleLetterSpacing: '0.15em',
    })}
  </div>
  <div class="print-patient-bar">
    <div class="print-patient-row">
      <span>姓名：${patient?.name || '—'}</span>
      <span>性别：${patient?.gender || '—'}</span>
      <span>年龄：${patient?.age || ''}岁</span>
      <span>科别：${patient?.department || '—'}</span>
      <span>病区：${ward || '—'}</span>
      <span>床号：${bedNo || '—'}</span>
    </div>
    <div class="print-patient-row" style="margin-top: 2px;">
      <span>${patientNoLabel}：${patientNo || '—'}</span>
      <span>入院日期：${admitDateStr || '—'}</span>
    </div>
  </div>
  ${printContent}
  <div class="print-signature-block">
    <div class="print-signature-inner">
      <div class="print-sign-row">
        <span class="print-sign-label">医师签名：</span>
        <span class="print-sign-line">
          <span class="print-sign-name">${signingDoctor || '＿＿＿'}</span>
          ${sigUrl ? `<span class="print-sign-img"><img src="${sigUrl}" alt="医师签名" /></span>` : ''}
        </span>
      </div>
      <div class="print-sign-date-row">
        <span class="print-date-label">日　　期：</span>
        <span class="print-date-val">${today}</span>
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
    printDocument(buildPrintHtml(), '住院记录');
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
    const fileName = `${patient?.name || '患者'}_住院病历_${dateStr}`;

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
          toast.error('导出图片失败，请稍后重试');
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

  const printDate = new Date().toLocaleDateString('zh-CN');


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
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{patient?.admissionDate || '-'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-44">
                <SignatureSelect
                  role="doctor"
                  value={signingDoctor || undefined}
                  label="医师签名"
                  editable
                  variant="button"
                  onSelect={(doc) => {
                    setSigningDoctor(doc.name);
                    toast.success('医师签名成功');
                  }}
                  onRevoke={() => {
                    setSigningDoctor('');
                    toast.info('已撤销医师签名');
                  }}
                />
              </div>
              <div className="w-px h-5 bg-slate-200" />
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                />
              </div>
              {status === 'draft' && (
                <Button variant="default" onClick={() => setIsEditing(!isEditing)} style={{ backgroundColor: isEditing ? '#2b6cb0' : '#2b6cb0' }}>
                  {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                  {isEditing ? '预览' : '重新编辑'}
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
              <Button variant="outline" onClick={() => setViewMode(true)}>
                <Eye className="w-4 h-4 mr-1" />
                查看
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

      {/* 住院病历内容（A4 分页堆叠） */}
      <RecordPageErrorBoundary
        fallback={
          <div className="a4-canvas">
            <div className="a4-paper mx-auto flex flex-col items-center justify-center" style={{ width: '794px', minHeight: '500px', padding: '40px' }}>
              <div className="text-red-500 text-lg font-medium mb-2">加载失败</div>
              <div className="text-slate-500 text-sm text-center mb-4">住院病历内容加载失败，请刷新页面重试或选择其他患者。</div>
              <PatientSelect value={patient?.id} onChange={setPatient} placeholder="选择患者" />
            </div>
          </div>
        }
      >
        {!patient ? (
          <div className="a4-canvas">
            <div className="a4-paper mx-auto flex flex-col items-center justify-center" style={{ width: '794px', minHeight: '500px', padding: '40px' }}>
              <div className="text-slate-400 text-lg mb-2">暂无患者</div>
              <div className="text-slate-400 text-sm mb-4">请先选择一位患者，然后开始书写住院病历</div>
              <PatientSelect value={patient?.id} onChange={setPatient} placeholder="选择患者" />
            </div>
          </div>
        ) : (
          <EmrA4Container
            pageHeader={<EmrDocumentHeader title="住院病历首页" patient={patient} />}
          >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c' }}>
            {isEditing ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm text-slate-600 shrink-0 font-medium">记录日期：</span>
                  <DateTimePicker
                    value={recordDate}
                    onChange={handleRecordDateChange}
                    placeholder="选择记录日期时间"
                    className="w-56"
                  />
                  <span className="text-xs text-slate-400">选择后自动同步到正文「记录日期」行</span>
                </div>
              <RichTextEditor
                value={contentHtml}
                onChange={setContentHtml}
                minHeight="600px"
                showTitleBar={false}
              />
              </div>
            ) : (
              <div
                style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: 0 }}
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />
            )}
            <EmrSignatureBlock
              signingDoctor={signingDoctor}
              signatureImgSrc={
                signingDoctor
                  ? getSignatureByName(signingDoctor, 'doctor')
                  : undefined
              }
              dateValue={getNowDateTimeString()}
              editable={!signingDoctor}
            />
        </div>
          </EmrA4Container>
        )}
      </RecordPageErrorBoundary>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          {/* 医院抬头 */}
          <div className="print-header">
            <div className="flex items-center justify-center gap-3">
              <Image src={hospitalEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div className="text-center">
                 <div className="print-hospital-name">{HOSPITAL_CN_NAME}</div>
                 <div className="print-hospital-en">{HOSPITAL_EN_NAME}</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
              <div>{formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
            </div>
          </div>

          {/* 文书标题 */}
          <h1 className="print-title">住 院 病 历</h1>

          {/* 正文内容 */}
          <div className="print-body" dangerouslySetInnerHTML={{ __html: contentHtml }} />

          {/* 签名区 */}
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">医师签名：</div>
              <div className="print-signature-img">
                {signingDoctor && (
                  <Image
                    src={getSignatureByName(signingDoctor, 'doctor')}
                    alt="医师签名"
                    style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                  />
                )}
              </div>
            </div>
            <div className="print-signature-row print-seal-row">
              <div className="print-signature-label">日　　期：</div>
              <div className="print-signature-value print-seal-date-value">{printDate}</div>
            </div>
          </div>
        </div>
      </div>


      {/* 查看模式 - A4DocumentDialog 统一容器 */}
      <A4DocumentDialog
        open={viewMode}
        onOpenChange={setViewMode}
        title="住院记录首页"
        showToolbar={true}
        iframeA4Mode={true}
        paperPadding="20mm"
        printTitle="住院记录首页"
        onPrint={handlePrint}
        onExportImage={handleExportImage}
        showCloseButton={true}
        footerActions={
          <Button
            size="sm"
            onClick={() => setViewMode(false)}
            className="gap-1 h-8 text-xs"
            style={{ backgroundColor: '#2b6cb0' }}
          >
            <Edit3 className="w-3.5 h-3.5" />
            重新编辑
          </Button>
        }
      >
        <iframe
          title="住院病历预览"
          srcDoc={buildPrintHtml()}
          style={{
            width: '100%',
            height: '1123px',
            border: 'none',
            background: '#fff',
            display: 'block',
          }}
        />
      </A4DocumentDialog>
    </div>
  );
}
