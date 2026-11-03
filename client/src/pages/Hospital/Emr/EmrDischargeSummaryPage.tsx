import { useState, useEffect } from 'react';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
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
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';

const MOCK_DISCHARGE_SUMMARY = `患者李仁杰，男，58岁，因"反复胸痛3年，加重3天"于2024年01月10日入院，于2024年01月20日出院，住院10天。

【入院诊断】
1. 冠心病 不稳定型心绞痛
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【出院诊断】
1. 冠心病 三支病变 PCI术后
   - 前降支近段狭窄90%（已植入支架1枚）
   - 回旋支中段狭窄75%（药物治疗）
   - 右冠状动脉中远段狭窄80%（药物治疗）
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【入院情况】
患者3年前劳累后出现心前区压榨样疼痛，休息后可缓解，诊断为"冠心病 心绞痛"。3天前劳累后胸痛加重，持续时间延长，含服硝酸甘油可缓解。入院查体：BP 155/95mmHg，心率78次/分，律齐，心尖部可闻及2/6级收缩期吹风样杂音。心电图示V4-V6导联ST段压低0.1mV，T波倒置。心肌酶轻度升高。

【诊疗经过】
入院后完善相关检查，予抗血小板、调脂、扩冠、降压、降糖等治疗。2024年01月16日行冠脉造影+PCI术，于前降支近段植入药物洗脱支架1枚，手术顺利，术后恢复良好。术后继续双抗治疗，监测生命体征平稳，无胸痛发作。住院期间调整降压、降糖方案，血压、血糖控制达标。

患者目前一般情况良好，无胸痛、胸闷，无呼吸困难。查体：BP 130/80mmHg，心率68次/分，律齐，各瓣膜听诊区未闻及病理性杂音。双肺呼吸音清。腹软，无压痛。双下肢无水肿。

【出院情况】
患者一般情况良好，症状缓解，病情稳定。
BP 130/80mmHg，HR 68次/分。
心电图：窦性心律，ST-T改变较前减轻。
心肌酶谱正常。

【出院医嘱】
1. 出院用药：
   - 阿司匹林肠溶片 100mg qd 长期服用
   - 替格瑞洛片 90mg bid 服用12个月
   - 阿托伐他汀钙片 40mg qn 长期服用
   - 单硝酸异山梨酯缓释片 60mg qd
   - 硝苯地平控释片 30mg qd
   - 贝那普利片 10mg qd
   - 二甲双胍缓释片 0.5g bid
   - 格列美脲片 2mg qd

2. 饮食：低盐低脂糖尿病饮食，戒烟限酒。

3. 运动：适当运动，避免剧烈活动及情绪激动。

4. 注意事项：
   - 定期监测血压、血糖；
   - 观察有无胸痛发作，如有不适及时就诊；
   - 注意有无出血倾向（牙龈出血、黑便等）；
   - 术后1个月、3个月、6个月、12个月门诊复查；
   - 1年后复查冠脉造影。

5. 复诊时间：2024年02月20日 心内科门诊。
`;

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "Nailong First People's Hospital";

export default function EmrDischargeSummaryPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);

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
        setContent(data.content || '');
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
      } else {
        setContent('');
        setSigningDoctor('');
        setStatus('draft');
      }
      setIsEditing(false);
    } catch {
      setContent('');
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
      toast.success('出院小结已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('出院小结已提交审核');
  };

  const buildPrintHtml = (): string => {
    const today = new Date().toLocaleDateString('zh-CN');
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const signImgUrl = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>出院小结</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 8px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 100px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-img img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; background: transparent; }
  .print-signature-value { min-width: 120px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; font-size: 14px; text-align: right; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${patient?.name || ''} &nbsp; 性别：${patient?.gender || ''} &nbsp; 年龄：${patient?.age || ''}岁</div>
      <div>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
    </div>
  </div>
  <h1 class="print-title">出 院 小 结</h1>
  <div class="print-body">
    <pre class="print-pre">${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
  </div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">医师签名：</div>
        <div class="print-signature-img">${signImgUrl ? `<img src="${signImgUrl}" alt="医师签名" />` : ''}</div>
      </div>
      <div class="print-signature-row">
        <div class="print-signature-label">日期：</div>
        <div class="print-signature-value">${today}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                <LogOut className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || '未选择'}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：2024-01-10</span>
                  <span><LogOut className="w-3 h-3 inline mr-1" />出院：2024-01-20</span>
                  <span>住院天数：10天</span>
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
                  <div>科室：{patient?.department || ''} &nbsp; 入院：{patient?.admissionDate || '-'} &nbsp; 出院：-</div>
                  <div>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || ''} &nbsp; 住院天数：-天</div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">出 院 小 结</h2>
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
              <div className="text-right">
                <SignatureSelect
                  role="doctor"
                  value={signingDoctor || undefined}
                  label="医师签名"
                  editable
                  variant="text"
                  onSelect={(doc) => {
                    setSigningDoctor(doc.name);
                    toast.success('签名成功');
                  }}
                  onRevoke={() => {
                    setSigningDoctor('');
                    toast.info('已撤销签名');
                  }}
                />
                <div className="text-sm text-slate-600 mt-2">2024-01-20 10:00</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
