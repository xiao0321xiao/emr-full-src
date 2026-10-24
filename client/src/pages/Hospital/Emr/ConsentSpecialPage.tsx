import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Stethoscope,
  Save,
  Printer,
  Send,
  User,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { XCircle } from 'lucide-react';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

const SPECIAL_RISKS = [
  { id: 's1', name: '造影剂过敏反应（皮疹、瘙痒、过敏性休克等）' },
  { id: 's2', name: '造影剂肾病、肾功能损害' },
  { id: 's3', name: '出血、血肿形成' },
  { id: 's4', name: '感染（局部感染、败血症等）' },
  { id: 's5', name: '损伤周围组织、器官、神经血管' },
  { id: 's6', name: '心律失常、血压波动' },
  { id: 's7', name: '疼痛、恶心、呕吐等不适' },
  { id: 's8', name: '检查/治疗效果不理想，需重复或更换方案' },
  { id: 's9', name: '其他不可预见的并发症和意外' },
];

const TREATMENT_OPTIONS = [
  { value: '胃镜检查', label: '胃镜检查' },
  { value: '结肠镜检查', label: '结肠镜检查' },
  { value: '支气管镜检查', label: '支气管镜检查' },
  { value: '胸腔穿刺术', label: '胸腔穿刺术' },
  { value: '腹腔穿刺术', label: '腹腔穿刺术' },
  { value: '腰椎穿刺术', label: '腰椎穿刺术' },
  { value: '骨髓穿刺术', label: '骨髓穿刺术' },
  { value: '深静脉置管术', label: '深静脉置管术' },
  { value: '血液透析', label: '血液透析' },
  { value: '腹膜透析', label: '腹膜透析' },
  { value: '输血治疗', label: '输血治疗' },
  { value: '化疗', label: '化疗' },
  { value: '放疗', label: '放疗' },
  { value: '介入治疗', label: '介入治疗' },
  { value: 'MECT（无抽搐电休克治疗）', label: 'MECT（无抽搐电休克治疗）' },
  { value: 'rTMS（重复经颅磁刺激治疗）', label: 'rTMS（重复经颅磁刺激治疗）' },
  { value: 'CBT（认知行为治疗）', label: 'CBT（认知行为治疗）' },
  { value: '心理治疗', label: '心理治疗' },
  { value: '物理治疗', label: '物理治疗' },
  { value: '生物反馈治疗', label: '生物反馈治疗' },
  { value: '工娱治疗', label: '工娱治疗' },
  { value: '音乐治疗', label: '音乐治疗' },
];

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_special_data';

interface SpecialData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  bedNo: string;
  patientNo: string;
  diagnosis: string;
  itemName: string;
  itemType: string;
  selectedRisks: string[];
  otherRisks: string;
  consentOpinion: 'agree' | 'disagree' | 'refuse';
  refuseReason: string;
  patientRefusesTreatment: boolean;
  refusedTreatmentDetail: string;
  patientSignature: string;
  patientSigUrl: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
}

export default function ConsentSpecialPage() {
  const initialState: SpecialData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '男',
    patientAge: '',
    department: '',
    bedNo: '',
    patientNo: '',
    diagnosis: '',
    itemName: '',
    itemType: '检查',
    selectedRisks: ['s1', 's2', 's9'],
    otherRisks: '',
    consentOpinion: 'agree',
    refuseReason: '',
    patientRefusesTreatment: false,
    refusedTreatmentDetail: '',
     patientSignature: '',
     patientSigUrl: '',
    doctorName: '乐可',
    doctorSigned: false,
    signatureDate: new Date().toLocaleDateString('zh-CN'),
  };

  const [form, setForm] = useState<SpecialData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...initialState, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return initialState;
  });

  const [treatmentSearch, setTreatmentSearch] = useState('');
  const [showTreatmentDropdown, setShowTreatmentDropdown] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

  const updateField = <K extends keyof SpecialData>(key: K, value: SpecialData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient | null) => {
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient?.id ?? '',
      patientName: patient?.name ?? '',
      patientGender: patient?.gender ?? '男',
      patientAge: patient ? String(patient.age) : '',
      department: patient?.department ?? '',
      bedNo: patient?.bedNo ?? '',
      patientNo: patient?.patientNo ?? '',
      diagnosis: patient?.diagnosis ?? '',
    }));
  };

  const toggleRisk = (riskId: string) => {
    setForm((prev) => ({
      ...prev,
      selectedRisks: prev.selectedRisks.includes(riskId)
        ? prev.selectedRisks.filter((r) => r !== riskId)
        : [...prev.selectedRisks, riskId],
    }));
  };

  const filteredTreatments = TREATMENT_OPTIONS.filter((t) =>
    t.label.toLowerCase().includes(treatmentSearch.toLowerCase())
  );

  const handlePrint = () => {
    const riskLabels = form.selectedRisks
      .map((id: string) => SPECIAL_RISKS.find((o) => o.id === id)?.name)
      .filter(Boolean)
      .join('、');
    const typeText = form.itemType === '检查' ? '特殊检查' : form.itemType === '治疗' ? '特殊治疗' : '特殊操作';
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>${typeText}知情同意书</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; }
        .print-header { text-align: center; margin-bottom: 20px; }
        .print-emblem { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; margin: 0 auto; display: block; }
        .print-title { font-size: 22px; font-weight: bold; margin: 10px 0 5px; letter-spacing: 4px; }
        .print-subtitle { font-size: 12px; color: #666; margin-bottom: 10px; }
        .print-divider { border-bottom: 2px solid #000; margin: 10px 0 20px; }
        .info-row { margin: 6px 0; }
        .info-label { font-weight: bold; }
        .section-title { font-weight: bold; font-size: 16px; margin: 16px 0 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
        .patient-info { border: 1px solid #ccc; padding: 12px; margin-bottom: 16px; background: #fafafa; }
        .patient-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
        .risk-list { margin: 8px 0; padding-left: 20px; }
        .risk-list li { margin: 4px 0; }
         .signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 20px; }
         .signature-col { flex: 1; }
         .signature-line-wrap { display: flex; align-items: baseline; gap: 6px; }
         .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
         .signature-line { flex: 1; border-bottom: 1px solid #000; display: inline-block; min-height: 32px; position: relative; }
         .signature-img { position: absolute; bottom: 2px; left: 0; height: 36px; object-fit: contain; transform: rotate(-6deg); }
      </style></head><body>
       <div class="print-header">
         <div style="display:inline-flex;align-items:center;gap:12px;">
           <img src="${nailongEmblem}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;flex-shrink:0;" alt="院徽" />
           <div style="text-align:left;">
              <div style="font-size:26px;font-weight:bold;letter-spacing:2px;">奶龙国第一人民医院</div>
             <div style="font-size:12px;color:#666;margin-top:2px;letter-spacing:0.22em;text-align:justify;text-align-last:justify;">Nailong First People&apos;s Hospital</div>
           </div>
         </div>
         <div class="print-title">特殊检查/治疗知情同意书</div>
         <div class="print-subtitle">Informed Consent for Special Examination/Treatment</div>
         <div class="print-divider"></div>
       </div>
      <div class="patient-info">
        <div class="info-label" style="margin-bottom:8px;">患者基本信息</div>
        <div class="patient-info-grid">
          <div>姓名：${form.patientName}</div>
          <div>性别：${form.patientGender}</div>
          <div>年龄：${form.patientAge}岁</div>
          <div>科室：${form.department}</div>
          <div>床号：${form.bedNo}</div>
          <div>住院号：${form.patientNo}</div>
        </div>
      </div>
      <div class="info-row"><span class="info-label">诊断：</span>${form.diagnosis || '—'}</div>
      <div class="info-row"><span class="info-label">${typeText}项目：</span>${form.itemName || form.itemType || '—'}</div>
      <div class="section-title">风险及可能发生的并发症</div>
      <ul class="risk-list">
        ${riskLabels ? riskLabels.split('、').map((r: string) => `<li>${r}</li>`).join('') : '<li>暂无</li>'}
        ${form.otherRisks ? `<li>${form.otherRisks}</li>` : ''}
      </ul>
      <div class="section-title">患者/家属意见</div>
      <div>${form.consentOpinion === 'agree' ? `我已详细阅读并理解以上内容，自愿同意进行本${typeText}。` : form.consentOpinion === 'disagree' ? `我已详细阅读并理解以上内容，不同意进行本${typeText}。` : '拒绝治疗。'}</div>
       <div class="signature-block">
         <div class="signature-col">
           <div class="signature-line-wrap">
              <span class="signature-label">患者/家属签名：</span>
              <span class="signature-line"></span>
           </div>
         </div>
         <div class="signature-col">
           <div class="signature-line-wrap">
             <span class="signature-label">经治医师签名：</span>
             <span class="signature-line">
               ${form.doctorSigned ? `<img src="${getDoctorSignature(form.doctorName)}" class="signature-img" alt="医师签名" />` : ''}
             </span>
           </div>
         </div>
       </div>
      <div style="text-align:right;margin-top:20px;">日期：${form.signatureDate || new Date().toLocaleDateString('zh-CN')}</div>
      <script>window.onload = function() { setTimeout(function() { window.print(); }, 200); }</script>
      </body></html>
    `);
    printWindow.document.close();
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      toast.success('同意书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => { toast.success('同意书已提交'); };

  const handleDoctorSelect = (doctor: { name: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: doctor.name,
      doctorSigned: true,
      signatureDate: new Date().toLocaleDateString('zh-CN'),
    }));
  };

  const typeText = form.itemType === '检查' ? '特殊检查' : form.itemType === '治疗' ? '特殊治疗' : '特殊操作';

  return (
    <div className="consent-special-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{typeText}知情同意书</h2>
            <p className="text-sm text-slate-500">患者：{form.patientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
            打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
          </div>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />打印
          </Button>
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />保存
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" />提交
          </Button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSelect
            value={form.selectedPatientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

       <div className="max-w-4xl mx-auto" data-print-content>
         <div className="print-header hidden flex-col items-center mb-4 pb-3 border-b-2 border-slate-700">
           <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院院徽"
               className="print-header-logo rounded-full object-cover"
               style={{ height: '52px', width: '52px' }}
             />
             <div>
                  <div className="text-3xl font-bold text-slate-800 tracking-wide">
                    奶龙国第一人民医院
                  </div>
               <div
                 className="text-xs text-slate-500 mt-0.5"
                 style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify' }}
               >
                 Nailong First People&apos;s Hospital
               </div>
             </div>
           </div>
           <div className="text-right text-xs text-slate-500 mt-2 w-full">
             <div>病案号：{form.patientNo}</div>
           </div>
         </div>

        <Card className="overflow-hidden">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">
              {typeText}知情同意书
            </h1>
            <p className="text-center text-slate-500 text-sm mb-6">
              Special Examination/Treatment Informed Consent
            </p>

            <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />患者基本信息
              </h3>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">姓名：</span>
                  <Input
                    value={form.patientName}
                    onChange={(e) => updateField('patientName', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">性别：</span>
                  <Input
                    value={form.patientGender}
                    onChange={(e) => updateField('patientGender', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">年龄：</span>
                  <Input
                    value={form.patientAge}
                    onChange={(e) => updateField('patientAge', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                  <span className="text-slate-500">岁</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">科室：</span>
                  <Input
                    value={form.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">床号：</span>
                  <Input
                    value={form.bedNo}
                    onChange={(e) => updateField('bedNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">病案号：</span>
                  <Input
                    value={form.patientNo}
                    onChange={(e) => updateField('patientNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block">临床诊断</label>
              <Textarea
                value={form.diagnosis}
                onChange={(e) => updateField('diagnosis', e.target.value)}
                className="min-h-[60px] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="relative">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  检查/治疗项目名称
                </label>
                <Input
                  value={form.itemName}
                  onChange={(e) => {
                    updateField('itemName', e.target.value);
                    setTreatmentSearch(e.target.value);
                  }}
                  onFocus={() => {
                    setTreatmentSearch(form.itemName);
                    setShowTreatmentDropdown(true);
                  }}
                  onBlur={() => setTimeout(() => setShowTreatmentDropdown(false), 200)}
                  placeholder="输入关键字搜索或直接输入"
                />
                {showTreatmentDropdown && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg max-h-52 overflow-y-auto shadow-lg">
                    {filteredTreatments.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-slate-400">
                        无匹配结果，可自定义输入
                      </div>
                    ) : (
                      filteredTreatments.map((t) => (
                        <div
                          key={t.value}
                          className="px-3 py-2 text-sm hover:bg-blue-50 cursor-pointer"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            updateField('itemName', t.value);
                            setShowTreatmentDropdown(false);
                          }}
                        >
                          {t.label}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 block">项目类型</label>
                <Select value={form.itemType} onValueChange={(v) => updateField('itemType', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="检查">特殊检查</SelectItem>
                    <SelectItem value="治疗">特殊治疗</SelectItem>
                    <SelectItem value="操作">特殊操作</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                可能存在的风险及并发症
              </label>
              <div className="border border-slate-200 rounded-lg p-4 bg-teal-50/20 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {SPECIAL_RISKS.map((risk) => (
                    <div key={risk.id} className="flex items-start gap-2">
                      <Checkbox
                        id={risk.id}
                        checked={form.selectedRisks.includes(risk.id)}
                        onCheckedChange={() => toggleRisk(risk.id)}
                        className="mt-0.5"
                      />
                      <label
                        htmlFor={risk.id}
                        className="text-sm text-slate-700 cursor-pointer leading-tight"
                      >
                        {risk.name}
                      </label>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-teal-200/50">
                  <label className="text-sm text-slate-600 mb-1 block">其他</label>
                  <Textarea
                    value={form.otherRisks}
                    onChange={(e) => updateField('otherRisks', e.target.value)}
                    className="min-h-[50px] text-sm bg-white"
                    placeholder="请补充..."
                  />
                </div>
              </div>
            </div>

            {form.patientRefusesTreatment && (
              <div className="mb-4 p-3 border border-red-300 rounded-lg bg-red-50">
                <p className="text-sm font-bold text-red-700 mb-1 flex items-center gap-2">
                  <XCircle className="w-4 h-4" />
                  患者拒绝治疗声明
                </p>
                <p className="text-sm text-red-700 leading-relaxed">
                  患者明确表示拒绝接受 <span className="font-bold">{form.itemName || '上述'}</span>{typeText}。
                  {form.refusedTreatmentDetail && (
                    <>拒绝原因/补充说明：<span className="font-medium">{form.refusedTreatmentDetail}</span></>
                  )}
                  医师已充分告知拒绝治疗可能导致的病情加重、并发症甚至危及生命等不良后果，
                  患者仍坚持拒绝，一切后果由患者本人/家属自行承担。
                </p>
              </div>
            )}

            <div className="mb-5">
              <div className="border border-slate-200 rounded-lg p-4 bg-blue-50/30">
                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                  医师已向我详细告知上述{typeText}的目的、过程、风险及替代方案。
                  我已充分了解并理解上述内容。
                </p>
                <RadioGroup
                  value={form.consentOpinion}
                  onValueChange={(v) => updateField('consentOpinion', v as SpecialData['consentOpinion'])}
                  className="flex flex-wrap gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="agree" id="sp-agree" />
                    <Label htmlFor="sp-agree" className="text-sm font-medium text-emerald-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />同意接受
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="disagree" id="sp-disagree" />
                    <Label htmlFor="sp-disagree" className="text-sm font-medium text-amber-600">
                      不同意接受
                    </Label>
                  </div>
                   <div className="flex items-center gap-2">
                     <RadioGroupItem value="refuse" id="sp-refuse" />
                     <Label htmlFor="sp-refuse" className="text-sm font-medium text-red-600">
                       不同意接受（家属/监护人拒绝）
                     </Label>
                   </div>
                 </RadioGroup>

                 <div className="mt-3 pt-3 border-t border-blue-200/60">
                   <div className="flex items-start gap-2">
                     <Checkbox
                       id="patient-refuse-cb"
                       checked={form.patientRefusesTreatment}
                       onCheckedChange={(checked) =>
                         updateField('patientRefusesTreatment', Boolean(checked))
                       }
                       className="mt-0.5"
                     />
                     <Label htmlFor="patient-refuse-cb" className="text-sm font-medium text-red-600 cursor-pointer">
                       患者拒绝手术/药物/其他治疗（患者本人明确表示拒绝）
                     </Label>
                   </div>
                   {form.patientRefusesTreatment && (
                     <div className="mt-2 ml-6">
                       <label className="text-xs text-slate-600 mb-1 block">
                         患者拒绝的具体治疗内容/原因
                       </label>
                       <Input
                         value={form.refusedTreatmentDetail}
                         onChange={(e) => updateField('refusedTreatmentDetail', e.target.value)}
                         className="text-sm"
                         placeholder="如：拒绝口服药物、拒绝输液治疗等"
                       />
                     </div>
                   )}
                 </div>
              </div>

              {form.consentOpinion === 'refuse' && (
                <div className="mt-3 p-3 border border-red-200 rounded-lg bg-red-50/50">
                  <label className="text-sm font-medium text-red-700 mb-1 block">
                    患者拒绝原因：
                  </label>
                  <Textarea
                    value={form.refuseReason}
                    onChange={(e) => updateField('refuseReason', e.target.value)}
                    className="min-h-[60px] text-sm bg-white"
                    placeholder="请记录患者拒绝治疗的原因..."
                  />
                </div>
              )}
            </div>

             <div className="border-t-2 border-slate-300 pt-4 mt-2">
               <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">签 字 区</h3>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <label className="text-sm text-slate-600 mb-1 block">患者/家属签名</label>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">患者/家属签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                  </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">
                     经治医师签名
                     <span className="text-xs text-blue-500 ml-2">（点击选择签名）</span>
                   </label>
                   <div className="flex items-center gap-2 flex-wrap">
                     <div className="flex items-baseline gap-2 flex-1 min-w-0">
                        <span className="flex-1 relative border-b border-slate-400 min-w-[80px] pb-0.5 inline-block h-9">
                          {form.doctorSigned ? (
                            <Image
                              src={getDoctorSignature(form.doctorName)}
                              alt="医师签名"
                              className="h-9 object-contain absolute bottom-0 left-0"
                              style={{ transform: 'rotate(-6deg)', backgroundColor: 'transparent' }}
                            />
                          ) : null}
                        </span>
                     </div>
                     <div className="flex-shrink-0">
                      <DoctorSignature
                        doctorName={form.doctorName}
                        showImage={form.doctorSigned}
                        editable
                        buttonMode
                        onSelect={handleDoctorSelect}
                        onRevoke={() => updateField('doctorSigned', false)}
                        label="点击签名"
                      />
                    </div>
                   </div>
                 </div>
               </div>
               <div className="text-right text-xs text-slate-500">
                 日期：{form.signatureDate}
               </div>
             </div>
          </CardContent>
        </Card>
      </div>

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-special-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
          }
          [data-print-content] .rounded-lg,
          [data-print-content] .rounded-md {
            border-radius: 0 !important;
          }
          [data-print-content] section,
          [data-print-content] .mb-4,
          [data-print-content] .mb-5 {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          [data-print-content] input,
          [data-print-content] textarea {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          [data-print-content] .border-b {
            border-bottom: 1px solid #94a3b8 !important;
          }
           .print-header {
             text-align: center !important;
             display: flex !important;
             flex-direction: column !important;
             align-items: center !important;
             justify-content: normal !important;
           }
          .print-header-logo {
            height: 52px !important;
            width: 52px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
           @page {
             size: A4 portrait;
             margin: 15mm;
           }
        }
      `}</style>
    </div>
  );
}
