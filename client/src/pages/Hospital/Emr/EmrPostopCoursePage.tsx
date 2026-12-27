import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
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
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import {
  printDocument,
  getPrintSignBlockCss,
  buildPrintSignatureBlock,
  buildPrintInfoBar,
  EMR_LETTERHEAD_CSS,
} from './utils/print-utils';
import { REPEAT_HEADER_CSS } from './utils/print-utils';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import { EmrDocumentHeader, EmrSignatureBlock, formatDateTime, getTodayDateString } from './components/EmrDocumentHeader';
import { buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';

const BLANK_POSTOP_COURSE_TEMPLATE = `【一般项目】
姓名：   性别：   年龄：   科别：   床号：
住院号：         手术名称：
手术日期：  年  月  日  时  分
记录时间：  年  月  日  时  分

【术前诊断】
1.
2.

【术中诊断】
1.
2.

【手术名称】

【麻醉方式】

【手术简要经过】
1. 手术体位：
2. 手术切口：
3. 手术步骤简要：
4. 术中出血情况：
5. 术中输血情况：
6. 术中补液：
7. 标本处理：
8. 引流管放置：
9. 手术是否顺利：

【术后处理措施】
1. 术后监测：
2. 抗感染：
3. 止血：
4. 补液：
5. 营养支持：
6. 镇痛：
7. 其他：

【术后应当特别注意观察的事项】
1. 生命体征观察：
2. 出血情况观察：
3. 引流管观察：
4. 切口观察：
5. 并发症预防：
6. 复查项目：
`;

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function EmrPostopCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();

  const STORAGE_KEY = 'emr_postop_course';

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
        setContent(data.content || BLANK_POSTOP_COURSE_TEMPLATE);
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
      } else {
        setContent(BLANK_POSTOP_COURSE_TEMPLATE);
        setSigningDoctor('');
        setStatus('draft');
      }
      setIsEditing(false);
    } catch {
      setContent(BLANK_POSTOP_COURSE_TEMPLATE);
      setSigningDoctor('');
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
      localStorage.setItem(key, JSON.stringify({ content, signingDoctor, status }));
      setIsEditing(false);
      toast.success('术后首次病程记录已保存');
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
      toast.success('术后首次病程记录已提交审核，状态：待质控');
    } catch {
      toast.error('提交失败，请重试');
    }
  };

  const buildPrintHtml = (): string => {
    const dateStr = getTodayDateString();
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const contentHtml = escapeHtml(content);

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>术后首次病程记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
${DOCUMENT_HEADER_CSS}${EMR_LETTERHEAD_CSS}
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
${getPrintSignBlockCss()}
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }

  ${REPEAT_HEADER_CSS}
</style></head><body><table class="print-repeat-table"><thead><tr><td class="print-repeat-head">
<div class="a4-page">
  ${buildDocumentHeaderHtml({ title: '术后首次病程记录', emblemUrl, hospitalName, hospitalEnName })}
  ${buildPrintInfoBar([
    { label: '姓名', value: patient?.name || '' },
    { label: '性别', value: patient?.gender || '' },
    { label: '年龄', value: formatAge(patient?.age) },
    { label: '科别', value: patient?.department || '' },
    { label: '病区', value: patient?.ward || '' },
    { label: '床号', value: patient?.bedNo || '' },
    { label: '住院号', value: patient?.patientNo || '' },
    { label: '入院日期', value: formatDateTime(patient?.admissionDate) },
  ])}
  </td></tr></thead><tbody><tr><td class="print-repeat-body"><div class="print-body">
    <pre class="print-pre">${contentHtml}</pre>
  </div>
  ${buildPrintSignatureBlock(signingDoctor, signImg, dateStr)}
</div>
</td></tr></tbody></table></body></html>`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '术后病程记录');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const dateStr = new Date().toISOString().slice(0, 10);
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
            fileName: `术后首次病程记录_${dateStr}`,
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

  const printDate = getTodayDateString();

  return (
    <div className="space-y-4">
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {formatAge(patient?.age)}</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate)}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                />
              </div>
              {status === 'draft' && (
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
              <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'edit' ? 'view' : 'edit')}>
                {viewMode === 'edit' ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {viewMode === 'edit' ? '查看' : '编辑'}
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

      {/* 术后首次病程记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            术后首次病程记录
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === 'view' ? (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8" style={{ minHeight: '800px' }}>
              <div dangerouslySetInnerHTML={{ __html: buildPrintHtml().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/, '').replace(/<\/body><\/html>$/, '') }} />
            </div>
          ) : (
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            <EmrDocumentHeader title="术后首次病程记录" patient={patient} />
            {/* 打印抬头 */}
            <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800">
              <div className="flex items-center gap-3">
                <Image src={nailongEmblem} alt="医院院徽" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
              <div className="text-3xl font-bold text-slate-900">奶龙国奶蛙市第一人民医院</div>
                   <div
                     className="text-xs text-slate-600 mt-0.5"
                     style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify', width: 'fit-content' }}
                   >
                      NAILONGGUO NAIWA CITY FIRST PEOPLE&apos;S HOSPITAL
                   </div>
                </div>
              </div>
                <div className="text-right text-xs text-slate-600">
                  <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{formatAge(patient?.age)}</div>
                  <div>{formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
                </div>
            </div>
            <h2 className="hidden print:block text-2xl font-bold text-center text-slate-800 mb-6">术后首次病程记录</h2>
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
              dateValue={printDate}
              editable
              onSelectDoctor={(name: string) => {
                setSigningDoctor(name);
                toast.success('医师签名成功');
              }}
              onRevoke={() => {
                setSigningDoctor('');
                toast.info('已撤销医师签名');
              }}
            />
          </div>
          )}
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
                 <div className="print-hospital-name">奶龙国奶蛙市第一人民医院</div>
                 <div className="print-hospital-en">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{formatAge(patient?.age)}</div>
              <div>{formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
            </div>
          </div>

          <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-5" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

          {/* 文书标题 */}
          <h1 className="print-title">术后首次病程记录</h1>

          {/* 正文内容 */}
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>

          {/* 签名区 */}
          <div className="print-sign-block">
            <div className="print-sign-row">
              <span className="print-sign-label">医师签名：</span>
              <div className="print-sign-value">
                <span className="print-sign-name">{signingDoctor}</span>
                {signingDoctor && (
                  <Image
                    src={getSignatureByName(signingDoctor, 'doctor')}
                    alt="医师签名"
                    className="print-sign-img"
                    style={{ height: '38px', width: 'auto', objectFit: 'contain', verticalAlign: 'bottom', display: 'inline-block', backgroundColor: 'transparent', marginLeft: '5px' }}
                  />
                )}
              </div>
            </div>
            <div className="print-sign-row">
              <span className="print-sign-label">日　　期：</span>
              <div className="print-sign-value">{printDate}</div>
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
            padding: 20mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            margin-bottom: 12px !important;
          }
          .print-logo {
            width: 48px !important;
            height: 48px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
           .print-hospital-name {
             font-size: 26px !important;
             font-weight: bold !important;
             color: #1a365d !important;
             line-height: 1.2 !important;
           }
           .print-hospital-en {
              font-size: 10px !important;
             color: #64748b !important;
             letter-spacing: 0.22em !important;
             margin-top: 2px !important;
             font-family: Georgia, serif !important;
             text-align: justify !important;
             text-align-last: justify !important;
           }
          .print-patient-info {
            text-align: right !important;
            font-size: 12px !important;
            color: #475569 !important;
            line-height: 1.8 !important;
          }
           .print-title {
             text-align: center !important;
             font-size: 22px !important;
            font-weight: bold !important;
            color: #1e293b !important;
            margin: 10px 0 24px 0 !important;
            letter-spacing: 0.2em !important;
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
          .print-sign-block {
            width: 298px !important;
            margin-left: auto !important;
            margin-right: 0 !important;
            margin-top: 18px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 7px !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-sign-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
            color: #000 !important;
          }
          .print-sign-label {
            width: 80px !important;
            min-width: 80px !important;
            max-width: 80px !important;
            flex: none !important;
            text-align: right !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            line-height: 28px !important;
            font-family: "SimSun", "宋体", serif !important;
          }
          .print-sign-value {
            width: 210px !important;
            min-width: 210px !important;
            max-width: 210px !important;
            flex: none !important;
            border-bottom: 1px solid #000 !important;
            padding: 0 4px 2px 4px !important;
            text-align: left !important;
            line-height: 28px !important;
            min-height: 30px !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            display: flex !important;
            align-items: flex-end !important;
            overflow: visible !important;
            font-family: "SimSun", "宋体", serif !important;
            box-sizing: border-box !important;
          }
          .print-sign-name {
            white-space: nowrap !important;
            color: #000 !important;
            font-size: 14px !important;
            line-height: 28px !important;
          }
          .print-sign-img {
            height: 38px !important;
            width: auto !important;
            max-width: none !important;
            object-fit: contain !important;
            vertical-align: bottom !important;
            display: inline-block !important;
            background: transparent !important;
            margin-left: 5px !important;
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

      <AiDocWriterPanel
        docKey="postop_course"
        docTitle="术后首次病程"
        patient={patient}
        currentText={content}
        onApply={setContent}
      />
    </div>
  );
}

