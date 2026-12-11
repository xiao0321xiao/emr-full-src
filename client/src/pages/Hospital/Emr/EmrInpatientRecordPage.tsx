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
  X,
  Scissors,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { DatePicker } from '@client/src/components/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@client/src/components/ui/select';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument, buildPrintInfoBar } from './utils/print-utils';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import {
  EmrSignatureBlock,
  formatDateTime,
  formatIsoDate,
  getTodayDateString,
} from './components/EmrDocumentHeader';
import { useEmrPatient } from './EmrPatientContext';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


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
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrInpatientRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [signDate, setSignDate] = useState(getTodayDateString());
  const [patient, setPatient] = useEmrPatient();
  const [viewMode, setViewMode] = useState(false);

  const STORAGE_KEY = 'emr_inpatient_record';

  // 切换患者时从 localStorage 加载
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setSignDate(getTodayDateString());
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
        setSignDate(data.signDate || getTodayDateString());
        setStatus(data.status || 'draft');
      } else {
        setContent(BLANK_INPATIENT_RECORD_TEMPLATE);
        setSigningDoctor('');
        setSignDate(getTodayDateString());
        setStatus('draft');
      }
      setIsEditing(false);
    } catch {
      setContent(BLANK_INPATIENT_RECORD_TEMPLATE);
      setSigningDoctor('');
      setSignDate(getTodayDateString());
      setStatus('draft');
    }
  }, [patient]);

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ content, signingDoctor, signDate, status }));
      setIsEditing(false);
      toast.success('住院病历已保存');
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
        JSON.stringify({ content, signingDoctor, signDate, status: 'pending-review' }),
      );
      setStatus('pending-review');
      setIsEditing(false);
      toast.success('住院病历已提交审核，状态：待质控');
    } catch {
      toast.error('提交失败，请重试');
    }
  };

  const SECTION_OPTIONS = [
    '一般情况',
    '主诉',
    '现病史',
    '既往史',
    '个人史',
    '家族史',
    '体格检查',
    '专科情况',
    '辅助检查',
    '初步诊断',
    '诊断依据',
    '鉴别诊断',
    '诊疗计划',
  ];

  const insertSection = (section: string) => {
    const el = document.getElementById('inpatient-record-content') as HTMLTextAreaElement | null;
    const snippet = `\n【${section}】\n`;
    const start = el?.selectionStart ?? content.length;
    const end = el?.selectionEnd ?? content.length;
    const next = content.slice(0, start) + snippet + content.slice(end);
    setContent(next.slice(0, 5000));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const caret = Math.min(start + snippet.length, 5000);
      el.setSelectionRange(caret, caret);
    });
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
    const signDateText = formatIsoDate(signDate || getTodayDateString());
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
  ${EMR_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 14px; }
  .print-title { color: #1e293b; }
  .print-patient-bar { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; color: #1e293b; padding: 2px 0; line-height: 1.6; }
  .print-patient-bar span { white-space: nowrap; font-size: 12px; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  .print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
  .print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
  .print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
  .print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
  .print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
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
      title: '住院病历首页',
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
      { label: patientNoLabel, value: patientNo },
      { label: '入院日期', value: admitDateStr },
      { label: '出院日期', value: formatDateTime(patient?.dischargeDate) },
    ], 6)}
  </div>
  <div class="print-body">${contentHtml}</div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${esc(signingDoctor || '')}${sigUrl ? `<img src="${sigUrl}" alt="医师签名" />` : ''}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${signDateText}</div>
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

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '住院病历',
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

  const printDateText = formatIsoDate(signDate || getTodayDateString());


  return (
    <div className="space-y-4">
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-slate-800 text-lg whitespace-nowrap">
                  {patient?.name || '未选择'}
                  {patient && <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {formatAge(patient?.age)}</span>}
                </div>
                {patient && (
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{patient?.admissionDate || '-'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                </div>
                )}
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
              <div className="w-40">
                <DatePicker
                  value={signDate}
                  onChange={setSignDate}
                  placeholder="签名日期"
                  className="h-9 text-sm"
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
                      {HOSPITAL_EN}
                   </div>
                </div>
              </div>
                <div className="text-right text-xs text-slate-600">
                  <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{formatAge(patient?.age)}</div>
                  <div>{formatPatientLine({ department: patient?.department, ward: patient?.ward, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
                </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">住 院 病 历</h2>
            {isEditing ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 print:hidden">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Scissors className="w-3.5 h-3.5" />
                      分节插入
                    </span>
                    <Select onValueChange={insertSection}>
                      <SelectTrigger className="h-8 w-40 text-xs">
                        <SelectValue placeholder="选择要插入的章节" />
                      </SelectTrigger>
                      <SelectContent>
                        {SECTION_OPTIONS.map((section) => (
                          <SelectItem key={section} value={section} className="text-xs">
                            {section}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <span
                    className={`text-xs tabular-nums ${
                      content.length >= 5000 ? 'text-red-500 font-medium' : 'text-slate-500'
                    }`}
                  >
                    {content.length}/5000 字
                  </span>
                </div>
                <Textarea
                  id="inpatient-record-content"
                  value={content}
                  maxLength={5000}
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
              dateValue={signDate}
              editable
              onSelectDoctor={(name: string) => {
                setSigningDoctor(name);
                toast.success('医师签名成功');
              }}
              onRevoke={() => setSigningDoctor('')}
            />
          </div>
        </CardContent>
      </Card>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          {/* 医院抬头 */}
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">{HOSPITAL_EN}</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{formatAge(patient?.age)}</div>
              <div>{formatPatientLine({ department: patient?.department, ward: patient?.ward, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
            </div>
          </div>

          {/* 文书标题 */}
          <h1 className="print-title">住 院 病 历</h1>

          {/* 正文内容 */}
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>

          {/* 签名区 */}
          <div className="print-sign-block">
            <div className="print-sign-row">
              <span className="print-sign-label">医师签名：</span>
              <div className="print-sign-value">
                {signingDoctor}
                {signingDoctor && (
                  <Image
                    src={getSignatureByName(signingDoctor, 'doctor')}
                    alt="医师签名"
                    style={{ height: '38px', width: 'auto', objectFit: 'contain', verticalAlign: 'bottom', display: 'inline-block', backgroundColor: 'transparent' }}
                  />
                )}
              </div>
            </div>
            <div className="print-sign-row">
              <span className="print-sign-label">日　　　期：</span>
              <div className="print-sign-value">{printDateText}</div>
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

      <AiDocWriterPanel
        docKey="inpatient_record"
        docType="inpatient-record"
        docTitle="住院病历（大病历）"
        patient={patient}
        currentText={content}
        onApply={setContent}
      />
    </div>
  );
}

