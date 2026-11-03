import { useState, useEffect } from 'react';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  Syringe,
  Save,
  Printer,
  CheckCircle,
  Edit3,
  Eye,
  Heart,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import SignatureSelect from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';

const MOCK_ANESTHESIA_NOTE = `患者李仁杰，男，58岁，诊断"冠心病 不稳定型心绞痛"，拟行"冠脉造影+PCI术"，于2024年01月16日行局部麻醉。

【患者一般情况】
患者神志清楚，精神可。术前访视：ASA II级。体重68kg，身高170cm。

【术前评估】
1. 心血管系统：冠心病 不稳定型心绞痛，高血压病3级，目前血压控制在140/90mmHg左右；
2. 呼吸系统：无明显呼吸系统疾病，肺功能正常；
3. 内分泌系统：2型糖尿病，目前口服二甲双胍治疗，空腹血糖8.2mmol/L；
4. 其他：肝肾功能基本正常，凝血功能正常；
5. 气道评估：Mallampati I级，张口度正常，颈部活动正常。

【麻醉方式】
局部麻醉（1%利多卡因局部浸润）

【麻醉经过】
13:45 患者入室，常规监测ECG、SpO2、无创血压。入室BP 145/90mmHg，HR 78次/分，SpO2 98%。
13:50 建立右侧上肢静脉通路，输注乳酸林格液。
13:55 右侧桡动脉穿刺区常规消毒，予1%利多卡因5ml局部浸润麻醉。
14:00 手术开始，行右侧桡动脉穿刺置管，置入6F动脉鞘管。患者无明显不适，BP 138/85mmHg，HR 72次/分。
14:10 冠脉造影开始，造影过程顺利，患者生命体征平稳。
14:40 前降支球囊扩张时患者诉轻度胸闷，予硝酸甘油200μg冠脉内注射后缓解。BP 130/80mmHg，HR 70次/分。
15:10 前降支支架植入成功，患者无不适主诉。
15:30 复查造影示支架贴壁良好，无残余狭窄。
16:00 手术结束，术中患者生命体征平稳，无明显不适。
16:15 患者安返病房，BP 135/85mmHg，HR 75次/分，SpO2 98%。

【术中用药】
1. 1%利多卡因 5ml（局部浸润麻醉）
2. 硝酸甘油 200μg（冠脉内注射）
3. 肝素 3000U（全身肝素化）

【麻醉效果评价】
麻醉效果满意，患者术中无明显疼痛，生命体征平稳，手术顺利完成。

【术后注意事项】
1. 常规监测生命体征；
2. 观察穿刺部位有无出血、血肿；
3. 继续抗血小板治疗；
4. 如有不适及时处理。
`;

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function EmrAnesthesiaNotePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [content, setContent] = useState('');
  const [surgeries, setSurgeries] = useState<string[]>(['']);
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);

  const STORAGE_KEY = 'emr_anesthesia_note';

  const parseSurgeriesFromContent = (text: string): string[] => {
    const match = text.match(/拟行[「""]([^」""]+)[「""]/);
    if (!match || !match[1].trim()) return [''];
    const parts = match[1].trim().split(/[、+，,\+]/).map((s: string) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : [''];
  };

  const surgeryDisplayText = surgeries.filter((s: string) => s.trim()).join('、');

  const handleSurgeriesChange = (items: SurgeryEntry[]) => {
    const names = items.map((it: SurgeryEntry) => it.name).filter(Boolean);
    setSurgeries(names.length > 0 ? names : ['']);
  };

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
        setContent(data.content || '');
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
        if (data.surgeries && Array.isArray(data.surgeries)) {
          setSurgeries(data.surgeries.length > 0 ? data.surgeries : ['']);
        } else if (data.surgeryName) {
          setSurgeries([data.surgeryName]);
        } else if (data.content) {
          setSurgeries(parseSurgeriesFromContent(data.content));
        } else {
          setSurgeries(['']);
        }
      } else {
        setContent('');
        setSigningDoctor('');
        setStatus('draft');
        setSurgeries(['']);
      }
      setIsEditing(false);
    } catch {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setSurgeries(['']);
    }
  }, [patient]);

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ content, surgeries, signingDoctor, status }));
      setIsEditing(false);
      toast.success('麻醉记录已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('麻醉记录已提交审核');
  };

  const buildPrintHtml = (): string => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'anesthesia')
      : '';
    const contentHtml = escapeHtml(content);

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>麻醉记录</title>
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
.print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.print-signature-row { display: flex; align-items: flex-end; gap: 8px; }
.print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
.print-signature-img { min-width: 120px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; height: 44px; display: flex; justify-content: flex-end; align-items: flex-end; overflow: hidden; }
.print-signature-img img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
.print-signature-value { min-width: 120px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; font-size: 14px; text-align: right; }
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
      <div>科室：${patient?.department || ''} &nbsp; 手术：${escapeHtml(surgeryDisplayText || '-')} &nbsp; ${getPatientNoLabel(patient?.patientNo || '')}：${patient?.patientNo || ''}</div>
    </div>
  </div>
  <h1 class="print-title">麻 醉 记 录</h1>
  <div class="print-body">
    <pre class="print-pre">${contentHtml}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-row">
      <span class="print-signature-label">麻醉医师：</span>
      <span class="print-signature-img">${signImg ? `<img src="${signImg}" alt="麻醉医师签名" />` : ''}</span>
    </div>
    <div class="print-signature-row">
      <span class="print-signature-label">日期：</span>
      <span class="print-signature-value">${dateStr}</span>
    </div>
  </div>
</div>
</body></html>`;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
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
            fileName: `麻醉记录_${dateStr}`,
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
    <>
      <div className="space-y-4">
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <Syringe className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || '未选择'}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500">
                  手术：{surgeryDisplayText || '未填写'} · 麻醉方式：局部麻醉 · 2024-01-16
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                />
              </div>
              <Badge variant="outline" className="bg-purple-100 text-purple-700 border-0">
                麻醉完成
              </Badge>
              <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'edit' ? 'view' : 'edit')}>
                {viewMode === 'edit' ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {viewMode === 'edit' ? '查看' : '编辑'}
              </Button>
              {status === 'completed' || status === 'draft' ? (
                <Button variant="outline" onClick={() => setIsEditing(!isEditing)} disabled={viewMode === 'view'}>
                  {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                  {isEditing ? '预览' : '编辑'}
                </Button>
              ) : null}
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
            <Syringe className="w-4 h-4 text-purple-600" />
            麻 醉 记 录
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
                    Nailong First People&apos;s Hospital
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-600">
                <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
                <div>科室：{patient?.department || ''} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || ''}</div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">麻 醉 记 录</h2>
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-2 block">手术名称</label>
                  <button
                    type="button"
                    onClick={() => setSurgeryPickerOpen(true)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 text-slate-400 flex-shrink-0"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                    {surgeries.filter((s: string) => s.trim()).length > 0 ? (
                      <div className="flex flex-wrap gap-1 flex-1 min-w-0">
                        {surgeries.filter((s: string) => s.trim()).map((s: string, i: number) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded-md"
                          >
                            {s}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const next = surgeries.filter((item: string) => item !== s);
                                setSurgeries(next.length > 0 ? next : ['']);
                              }}
                              className="hover:text-red-600"
                              aria-label={`删除${s}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">点击选择手术名称</span>
                    )}
                  </button>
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
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="text-right">
                <SignatureSelect
                  value={signingDoctor || undefined}
                  label="麻醉医师签名"
                  role="anesthesia"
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
                <div className="text-sm text-slate-600 mt-2">2024-01-16 16:15</div>
              </div>
            </div>
          </div>
          )}
        </CardContent>
      </Card>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">Nailong First People's Hospital</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || '未选择'} &nbsp; 性别：{patient?.gender || '-'} &nbsp; 年龄：{patient?.age || '-'}岁</div>
              <div>科室：{patient?.department || '-'} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</div>
            </div>
          </div>
          <h1 className="print-title">麻 醉 记 录</h1>
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">麻醉医师：</div>
              <div className="print-signature-img">
               {signingDoctor && (
                 <Image
                   src={getSignatureByName(signingDoctor, 'anesthesia')}
                   alt="麻醉医师签名"
                   style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                 />
               )}
              </div>
            </div>
            <div className="print-signature-row">
              <div className="print-signature-label">日期：</div>
              <div className="print-signature-value">{printDate}</div>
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
            min-width: 100px !important;
            border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important;
            display: flex !important;
            justify-content: flex-end !important;
            height: 44px !important;
            align-items: flex-end !important;
            overflow: hidden !important;
          }
          .print-signature-value {
            min-width: 120px !important;
            border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important;
            font-size: 14px !important;
            text-align: right !important;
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

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={handleSurgeriesChange}
        title="选择手术"
        mode="multiple"
        defaultSystem="icd9cm3"
      />
    </>
  );
}
