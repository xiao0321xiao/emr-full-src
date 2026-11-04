import { useState, useEffect } from 'react';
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
  Stamp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import { formatDateTime } from './components/EmrDocumentHeader';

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
  const [showSeal, setShowSeal] = useState(false);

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
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('术后首次病程记录已提交审核，状态：待质控');
  };

  const buildPrintHtml = (): string => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const sealUrl = new URL(hospitalSeal, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const contentHtml = escapeHtml(content);

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>术后首次病程记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
.print-emblem-col { display: flex; align-items: center; gap: 12px; }
.print-emblem { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
.print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; text-align: justify; text-align-last: justify; }
.print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
.print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
.print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; position: relative; padding-right: 10mm; padding-bottom: 30mm; }
.print-signature-row { display: flex; align-items: flex-end; gap: 8px; position: relative; z-index: 1; }
.print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
.print-signature-img { min-width: 180px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; height: 44px; display: flex; justify-content: flex-end; align-items: flex-end; overflow: hidden; }
.print-signature-img img { width: 100%; height: 100%; object-fit: contain; }
.print-signature-value { min-width: 180px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; font-size: 14px; text-align: right; }
.print-seal-stamp { position: absolute; right: 0; bottom: 0; width: 50mm; height: 50mm; z-index: 0; opacity: 0.85; pointer-events: none; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  <div class="print-header">
    <div class="print-emblem-col">
      <img src="${emblemUrl}" class="print-emblem" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hospitalName}</div>
        <div class="print-hospital-en">${hospitalEnName}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${patient?.name || ''} &nbsp; 性别：${patient?.gender || ''} &nbsp; 年龄：${patient?.age || ''}岁</div>
      <div>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
    </div>
  </div>
  <h1 class="print-title">术后首次病程记录</h1>
  <div class="print-body">
    <pre class="print-pre">${contentHtml}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-row">
      <span class="print-signature-label">医师签名：</span>
      <span class="print-signature-img">${signImg ? `<img src="${signImg}" alt="医师签名" />` : ''}</span>
    </div>
    <div class="print-signature-row">
      <span class="print-signature-label">日期：</span>
      <span class="print-signature-value">${dateStr}</span>
      ${showSeal ? `<img src="${sealUrl}" class="print-seal-stamp" alt="医院公章" />` : ''}
    </div>
  </div>
</div>
</body></html>`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.open();
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    var tryPrint = function() {
      try { printWindow.focus(); printWindow.print(); } catch(e) {
        setTimeout(tryPrint, 100);
      }
    };
    if (printWindow.document.readyState === 'complete') {
      setTimeout(tryPrint, 100);
    } else {
      printWindow.onload = function() { setTimeout(tryPrint, 100); };
    }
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
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate)}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={showSeal ? 'default' : 'outline'}
                onClick={() => setShowSeal(!showSeal)}
                className={showSeal ? 'bg-red-600 hover:bg-red-700 text-white border-red-600' : 'border-red-300 text-red-600 hover:bg-red-50'}
                aria-label={showSeal ? '取消盖章' : '加盖院章'}
              >
                <Stamp className="w-4 h-4 mr-1" />
                {showSeal ? '已盖章' : '盖章'}
              </Button>
              <div className="w-px h-5 bg-slate-200" />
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
                      THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
                   </div>
                </div>
              </div>
                <div className="text-right text-xs text-slate-600">
                  <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
                  <div>{formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
                </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">术后首次病程记录</h2>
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
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="text-right relative">
                <SignatureSelect
                  role="doctor"
                  value={signingDoctor || undefined}
                  label="医师签名"
                  editable
                  variant="text"
                  onSelect={(doc) => {
                    setSigningDoctor(doc.name);
                    toast.success('医师签名成功');
                  }}
                  onRevoke={() => {
                    setSigningDoctor('');
                    toast.info('已撤销医师签名');
                  }}
                />
                <div className="text-sm text-slate-600 mt-2 relative z-10">2024-01-10 11:30</div>
                {showSeal && (
                  <Image
                    src={hospitalSeal}
                    alt="医院公章"
                    style={{
                      position: 'absolute',
                      right: '-20px',
                      bottom: '-30px',
                      width: '50mm',
                      height: '50mm',
                      zIndex: 0,
                      pointerEvents: 'none',
                      opacity: 0.85,
                    }}
                  />
                )}
              </div>
            </div>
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
          <h1 className="print-title">术后首次病程记录</h1>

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
              <div className="print-signature-label">日期：</div>
              <div className="print-signature-value print-seal-date-value">{printDate}</div>
              {showSeal && (
                <Image
                  src={hospitalSeal}
                  alt="医院公章"
                  className="print-seal-stamp"
                />
              )}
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
            padding-bottom: 12px !important;
            margin-bottom: 20px !important;
            border-bottom: 2px solid #334155 !important;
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
          .print-signature-block {
            margin-top: 40px !important;
            padding-top: 16px !important;
            display: flex !important;
            justify-content: flex-end !important;
            gap: 40px !important;
            padding-right: 10mm !important;
            padding-bottom: 30mm !important;
            position: relative !important;
          }
          .print-signature-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
            margin-bottom: 8px !important;
          }
          .print-signature-label {
            font-size: 14px !important;
            color: #475569 !important;
            white-space: nowrap !important;
          }
          .print-signature-img {
            min-width: 180px !important; border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important; display: flex !important; justify-content: flex-end !important;
            height: 44px !important; align-items: flex-end !important; overflow: hidden !important;
          }
          .print-signature-value {
            min-width: 180px !important;
            border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important;
            font-size: 14px !important;
            text-align: right !important;
          }
          .print-seal-row {
            position: relative !important;
            overflow: visible !important;
          }
          .print-seal-date-value {
            position: relative !important;
            z-index: 1 !important;
          }
          .print-seal-stamp {
            position: absolute !important;
            right: 0 !important;
            bottom: 0 !important;
            width: 50mm !important;
            height: 50mm !important;
            z-index: 0 !important;
            pointer-events: none !important;
            opacity: 1 !important;
          }
          .print-signature-block {
            padding-right: 10mm !important;
            padding-bottom: 30mm !important;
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
    </div>
  );
}
