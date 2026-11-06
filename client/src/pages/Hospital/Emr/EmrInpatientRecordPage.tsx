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
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import { DateTimePicker, getNowDateTime, formatDateTimeDisplay } from '@client/src/components/ui/date-time-picker';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import {
  EmrSignatureBlock,
  formatDateTime,
  getNowDateTimeString,
} from './components/EmrDocumentHeader';
import { useEmrPatient } from './EmrPatientContext';
import { logger } from '@lark-apaas/client-toolkit/logger';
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

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

export default function EmrInpatientRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [recordDate, setRecordDate] = useState('');
  const [patient, setPatient] = useEmrPatient();
  const [viewMode, setViewMode] = useState(false);

  const STORAGE_KEY = 'emr_inpatient_record';

  // 切换患者时从 localStorage 加载
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setIsEditing(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const data = JSON.parse(saved);
        setContent(data.content || BLANK_INPATIENT_RECORD_TEMPLATE);
        setSigningDoctor(data.signingDoctor || '');
        setRecordDate(data.recordDate || extractRecordDate(data.content) || getNowDateTime());
        setStatus(data.status || 'draft');
      } else {
        setContent(BLANK_INPATIENT_RECORD_TEMPLATE);
        setSigningDoctor('');
        setRecordDate(getNowDateTime());
        setStatus('draft');
      }
      setIsEditing(false);
    } catch {
      setContent(BLANK_INPATIENT_RECORD_TEMPLATE);
      setSigningDoctor('');
      setRecordDate('');
      setStatus('draft');
    }
  }, [patient]);

  const replaceRecordDateInContent = (content: string, date: string): string => {
    if (!date) return content;
    return content.replace(
      /^(记录日期：)(?:\s*年\s*月\s*日\s*时\s*分|\d{4}[-/]\d{1,2}[-/]\d{1,2}[\sT]*\d{0,2}:?\d{0,2}.*)$/m,
      (_, prefix) => `${prefix}${date}`,
    );
  };

  const extractRecordDate = (content: string): string => {
    if (!content) return '';
    const m = content.match(/^记录日期：\s*(\d{4}[-/]\d{1,2}[-/]\d{1,2}[\sT]+\d{1,2}:\d{2})/m);
    if (m) return formatDateTimeDisplay(m[1]);
    return '';
  };

  const handleRecordDateChange = (date: string): void => {
    setRecordDate(date);
    if (content) {
      setContent(replaceRecordDateInContent(content, date));
    }
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ content, signingDoctor, status, recordDate }));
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
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const sigUrl = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const today = formatDateTime(new Date().toISOString());
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const admitDateStr = patient?.admissionDate || '';
    const ward = patient?.ward || deriveWardFromDept(patient?.department || '');
    const esc = (s: string): string =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const contentHtml = content
      ? `<pre class="print-pre">${esc(content)}</pre>`
      : '<p class="print-empty">暂无住院病历内容</p>';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病历首页</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-letterhead { position: relative; margin-bottom: 4px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { font-size: 12.5px; color: #000; padding: 0 2px; margin-bottom: 12px; line-height: 1.7; }
  .print-patient-row { display: flex; justify-content: space-between; align-items: center; width: 100%; gap: 12px; }
  .print-patient-row span { white-space: nowrap; font-size: 12.5px; font-family: "SimSun", "宋体", serif; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  .print-signature-block { margin-top: 24px; display: flex; justify-content: flex-end; }
  .print-signature-inner { display: inline-flex; flex-direction: column; align-items: stretch; min-width: 280px; }
  .print-sign-row { display: flex; align-items: flex-end; gap: 4px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #1e293b; min-height: 28px; }
  .print-sign-label { width: 84px; flex-shrink: 0; white-space: nowrap; padding-bottom: 2px; }
  .print-sign-name { white-space: nowrap; flex-shrink: 0; margin-right: 6px; padding-bottom: 2px; }
  .print-sign-line { flex: 1; min-width: 120px; display: flex; align-items: flex-end; justify-content: center; gap: 6px; height: 28px; border-bottom: 1px solid #1e293b; padding-bottom: 2px; }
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
      cnFontSize: 22,
      enFontSize: 11,
      titleFontSize: 22,
      cnLetterSpacing: '2px',
      enLetterSpacing: '0.5px',
      titleLetterSpacing: '0.15em',
      hospitalBlockWidth: 380,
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
  <div class="print-body">${contentHtml}</div>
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

      {/* 住院病历内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            住 院 病 历
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content className={`max-w-4xl mx-auto bg-white rounded-lg p-8 print:border-0 print:shadow-none ${isEditing ? 'border border-slate-200' : 'border-2'}`} style={!isEditing ? { borderColor: '#2563eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' } : {}}>
            {/* 文书页眉（院徽+中英文院名+标题+横线，与打印态一致） */}
            <div style={{ position: 'relative', marginBottom: 12, width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}>
                <Image
                  src={nailongEmblem}
                  alt="院徽"
                  style={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center', width: 380, flexShrink: 0 }}>
                  <div
                    style={{
                      fontFamily: 'SimSun, 宋体, serif',
                      fontSize: 22,
                      fontWeight: 'bold',
                      color: '#000',
                      letterSpacing: '2px',
                      lineHeight: 1.25,
                      textAlign: 'justify',
                      textAlignLast: 'justify',
                      width: 380,
                      whiteSpace: 'nowrap',
                      height: 28,
                    }}
                  >
                    奶龙国第一人民医院
                  </div>
                  <div
                    style={{
                      fontFamily: "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
                      fontSize: 11,
                      fontStyle: 'italic',
                      color: '#000',
                      letterSpacing: '0.5px',
                      lineHeight: 1.25,
                      marginTop: 2,
                      textAlign: 'justify',
                      textAlignLast: 'justify',
                      textJustify: 'inter-word',
                      width: 380,
                      whiteSpace: 'nowrap',
                      height: 15,
                    }}
                  >
                    THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 'bold', letterSpacing: '0.15em', fontFamily: 'SimSun, 宋体, serif', color: '#000', lineHeight: 1.3 }}>
                  住院病历首页
                </span>
              </div>
              <div style={{ borderBottom: '1.5px solid #000', marginTop: 6, marginBottom: 10 }} />
            </div>

            {/* 患者信息栏（横线下方，两行横排分散对齐） */}
            <div
              className="mb-4"
              style={{
                width: '100%',
                fontSize: '12.5px',
                fontFamily: 'SimSun, 宋体, serif',
                color: '#000',
                padding: '0 2px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', flexWrap: 'nowrap' }}>
                <span style={{ whiteSpace: 'nowrap' }}>姓名：{patient?.name || '—'}</span>
                <span style={{ whiteSpace: 'nowrap' }}>性别：{patient?.gender || '—'}</span>
                <span style={{ whiteSpace: 'nowrap' }}>年龄：{patient?.age || ''}岁</span>
                <span style={{ whiteSpace: 'nowrap' }}>科别：{patient?.department || '—'}</span>
                <span style={{ whiteSpace: 'nowrap' }}>病区：{deriveWardFromDept(patient?.department || '') || '—'}</span>
                <span style={{ whiteSpace: 'nowrap' }}>床号：{patient?.bedNo || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', marginTop: '2px', flexWrap: 'nowrap' }}>
                <span style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '—'}</span>
                <span style={{ whiteSpace: 'nowrap' }}>入院日期：{formatDateTime(patient?.admissionDate) || '—'}</span>
              </div>
            </div>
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
              dateValue={getNowDateTimeString()}
              editable={!signingDoctor}
            />
          </div>
        </CardContent>
      </Card>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          {/* 医院抬头 */}
          <div className="print-header">
            <div className="flex items-center justify-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div className="text-center">
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">THE FIRST PEOPLE'S HOSPITAL OF NAILONG</div>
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
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>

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


      {/* 查看模式：全屏 A4 iframe */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm">
            <div className="text-sm text-slate-600">A4 文档预览</div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="default"
                onClick={() => setViewMode(false)}
                style={{ backgroundColor: '#2b6cb0' }}
              >
                <Edit3 className="w-4 h-4 mr-1" />
                重新编辑
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setViewMode(false)}
                aria-label="关闭查看"
              >
                <X className="w-4 h-4 mr-1" />
                关闭
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-auto flex justify-center py-6">
            <div style={{ width: '794px', minHeight: '1123px', border: '1px solid #2563eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', borderRadius: '2px', background: '#fff' }}>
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
