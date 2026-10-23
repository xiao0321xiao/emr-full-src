import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Syringe,
  Save,
  Printer,
  Send,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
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
import { PatientSelector } from '@client/src/components/PatientSelector';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry } from '@client/src/data/icd-search';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { HandwrittenSignature } from '@client/src/components/HandwrittenSignature';
import {
  type Icd9SurgeryItem,
  searchIcd9Surgeries,
  ICD9_SURGERY_LIST,
} from '@client/src/data/surgery-icd9cm3';

const ANESTHESIA_RISKS = [
  { id: 'a1', name: '药物过敏反应、高敏反应、局麻药中毒' },
  { id: 'a2', name: '恶心、呕吐、反流误吸' },
  { id: 'a3', name: '呼吸道梗阻、喉痉挛、支气管痉挛' },
  { id: 'a4', name: '呼吸抑制、低氧血症' },
  { id: 'a5', name: '低血压、高血压、心律失常' },
  { id: 'a6', name: '心肌缺血、心肌梗死、心力衰竭' },
  { id: 'a7', name: '脑血管意外（脑梗塞、脑出血）' },
  { id: 'a8', name: '脊髓神经损伤（椎管内麻醉）' },
  { id: 'a9', name: '穿刺部位血肿、感染、疼痛' },
  { id: 'a10', name: '术后苏醒延迟、谵妄、认知功能障碍' },
  { id: 'a11', name: '恶性高热（罕见，但可危及生命）' },
  { id: 'a12', name: '其他不可预见的麻醉意外和并发症' },
];

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_anesthesia_data';

interface AnesthesiaData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  bedNo: string;
  patientNo: string;
  preDiagnosis: string;
  surgeryName: string;
  surgeryCode: string;
  anesthesia: string;
  selectedRisks: string[];
  otherRisks: string;
  consentOpinion: 'agree' | 'disagree';
  patientSignature: string;
  patientSigUrl: string;
  familySignature: string;
  familySigUrl: string;
  familyRelation: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
}

export default function ConsentAnesthesiaPage() {
  const defaultPatient = PATIENT_LIST[0];
  const initialState: AnesthesiaData = {
    selectedPatientId: defaultPatient.id,
    patientName: defaultPatient.name,
    patientGender: defaultPatient.gender,
    patientAge: String(defaultPatient.age),
    department: defaultPatient.department,
    bedNo: defaultPatient.bedNo,
    patientNo: defaultPatient.patientNo,
    preDiagnosis: defaultPatient.diagnosis,
    surgeryName: '',
    surgeryCode: '',
    anesthesia: '全身麻醉',
    selectedRisks: ['a1', 'a4', 'a5', 'a12'],
    otherRisks: '',
    consentOpinion: 'agree',
     patientSignature: '',
     patientSigUrl: '',
     familySignature: '',
     familySigUrl: '',
    familyRelation: '',
    doctorName: '乐可',
    doctorSigned: false,
    signatureDate: new Date().toLocaleString('zh-CN', { hour12: false }),
  };

  const [form, setForm] = useState<AnesthesiaData>(() => {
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

  const [surgerySearch, setSurgerySearch] = useState('');
  const [surgeryDropdownOpen, setSurgeryDropdownOpen] = useState(false);

  // 术前诊断：ICD 搜索下拉
  interface DiagnosisOption {
    key: string;
    name: string;
    code: string;
  }

  const parseDiagnosisItems = (str: string): DiagnosisOption[] => {
    if (!str || !str.trim()) return [];
    const lines = str.split('\n').filter((line: string) => line.trim());
    return lines.map((line: string, i: number) => {
      const name = line.replace(/^\d+\.\s*/, '').trim();
      return { key: `init-${i}-${name}`, name, code: '' };
    });
  };

  const formatDiagnosisStr = (items: DiagnosisOption[]): string => {
    if (!items || items.length === 0) return '';
    return items.map((it: DiagnosisOption, i: number) => `${i + 1}. ${it.name}`).join('\n');
  };

  const [diagnosisItems, setDiagnosisItems] = useState<DiagnosisOption[]>(() =>
    parseDiagnosisItems(defaultPatient.diagnosis)
  );

  const allDiagnosisOptions: DiagnosisOption[] = getIcd10Entries().map(
    (entry: IcdEntry) => ({ key: entry.key, name: entry.name, code: entry.code })
  );

  // 拟行手术：ICD-9-CM-3 搜索下拉
  const filteredSurgeries: Icd9SurgeryItem[] = surgerySearch.trim()
    ? searchIcd9Surgeries(surgerySearch).slice(0, 50)
    : ICD9_SURGERY_LIST.slice(0, 50);

  const handleSelectSurgery = (item: Icd9SurgeryItem) => {
    setForm((prev) => ({ ...prev, surgeryName: item.name, surgeryCode: item.code }));
    setSurgeryDropdownOpen(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);


  const updateField = <K extends keyof AnesthesiaData>(key: K, value: AnesthesiaData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient) => {
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient.id,
      patientName: patient.name,
      patientGender: patient.gender,
      patientAge: String(patient.age),
      department: patient.department,
      bedNo: patient.bedNo,
      patientNo: patient.patientNo,
      preDiagnosis: patient.diagnosis,
    }));
    setDiagnosisItems(parseDiagnosisItems(patient.diagnosis));
  };

  const toggleRisk = (riskId: string) => {
    setForm((prev) => ({
      ...prev,
      selectedRisks: prev.selectedRisks.includes(riskId)
        ? prev.selectedRisks.filter((r) => r !== riskId)
        : [...prev.selectedRisks, riskId],
    }));
  };

  const handlePrint = () => {
    const riskLabels = form.selectedRisks
      .map((id: string) => ANESTHESIA_RISKS.find((o) => o.id === id)?.name)
      .filter(Boolean)
      .join('、');
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>麻醉知情同意书</title>
      <style>
        @page { size: A4; margin: 2cm; }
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
             <div style="font-size:16px;font-weight:bold;">奶龙国第一人民医院</div>
             <div style="font-size:12px;color:#666;margin-top:2px;letter-spacing:0.22em;text-align:justify;text-align-last:justify;">Nailong First People&apos;s Hospital</div>
           </div>
         </div>
         <div class="print-title">麻醉知情同意书</div>
         <div class="print-subtitle">Informed Consent for Anesthesia</div>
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
      <div class="info-row"><span class="info-label">术前诊断：</span>${form.preDiagnosis || '—'}</div>
      <div class="info-row"><span class="info-label">拟行手术：</span>${form.surgeryName || '—'}</div>
      <div class="info-row"><span class="info-label">拟施麻醉方式：</span>${form.anesthesia || '—'}</div>
      <div class="section-title">麻醉风险及可能发生的并发症</div>
      <ul class="risk-list">
        ${riskLabels ? riskLabels.split('、').map((r: string) => `<li>${r}</li>`).join('') : '<li>暂无</li>'}
        ${form.otherRisks ? `<li>${form.otherRisks}</li>` : ''}
      </ul>
      <div class="section-title">患者/家属意见</div>
      <div>${form.consentOpinion === 'agree' ? '我已详细阅读并理解以上内容，自愿同意麻醉。' : '我已详细阅读并理解以上内容，不同意麻醉。'}</div>
         <div class="signature-block">
           <div class="signature-col">
             <div class="signature-line-wrap">
               <span class="signature-label">患者签名：</span>
               <span class="signature-line">
                 ${form.patientSigUrl ? `<img src="${form.patientSigUrl}" class="signature-img" alt="患者签名" />` : ''}
               </span>
             </div>
           </div>
           <div class="signature-col">
             <div class="signature-line-wrap">
               <span class="signature-label">家属签名：</span>
               <span class="signature-line">
                 ${form.familySigUrl ? `<img src="${form.familySigUrl}" class="signature-img" alt="家属签名" />` : ''}
               </span>
             </div>
           </div>
           <div class="signature-col">
             <div class="signature-line-wrap">
               <span class="signature-label">麻醉医师签名：</span>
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
      toast.success('麻醉同意书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };
  const handleSubmit = () => { toast.success('麻醉同意书已提交'); };

  const handleDoctorSelect = (doctor: { name: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: doctor.name,
      doctorSigned: true,
      signatureDate: new Date().toLocaleString('zh-CN', { hour12: false }),
    }));
  };

  return (
    <div className="consent-anesthesia-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <Syringe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">麻醉知情同意书</h2>
            <p className="text-sm text-slate-500">患者：{form.patientName} · {form.patientGender} · {form.patientAge}岁</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
          <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
          <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />提交</Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden">
        <PatientSelector
          selectedPatientId={form.selectedPatientId}
          onSelect={handlePatientChange}
        />
      </div>

       <div className="max-w-4xl mx-auto" data-print-content>
         {/* 打印抬头 */}
         <div className="print-header hidden flex-col items-center mb-4 pb-3 border-b-2 border-slate-700">
           <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院logo"
               className="print-header-logo rounded-full object-cover"
               style={{ height: '44px', width: '44px' }}
             />
             <div>
               <div className="text-lg font-bold text-slate-800 tracking-wide">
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
           <div className="text-right text-xs text-slate-600 mt-2 w-full">
              <div>姓名：{form.patientName} &nbsp; 性别：{form.patientGender} &nbsp; 年龄：{form.patientAge}岁</div>
              <div>科室：{form.department} &nbsp; 床号：{form.bedNo} &nbsp; 病案号：{form.patientNo}</div>
           </div>
         </div>
        <Card>
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">麻醉知情同意书</h1>
            <p className="text-center text-slate-500 text-sm mb-6">Informed Consent for Anesthesia</p>

             <div className="border border-slate-300 rounded-lg p-4 mb-5 bg-slate-50">
               <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                 <User className="w-4 h-4" />患者基本信息
               </h3>
               <div className="grid grid-cols-3 gap-3 text-sm">
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">姓名：</span>
                   <Input value={form.patientName} onChange={(e) => updateField('patientName', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">性别：</span>
                   <Input value={form.patientGender} onChange={(e) => updateField('patientGender', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">年龄：</span>
                   <Input value={form.patientAge} onChange={(e) => updateField('patientAge', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                   <span className="text-slate-500">岁</span>
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">科室：</span>
                   <Input value={form.department} onChange={(e) => updateField('department', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">床号：</span>
                   <Input value={form.bedNo} onChange={(e) => updateField('bedNo', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                 </div>
                 <div className="flex items-center gap-1">
                   <span className="text-slate-500 flex-shrink-0">病案号：</span>
                   <Input value={form.patientNo} onChange={(e) => updateField('patientNo', e.target.value)}
                     className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500" />
                 </div>
               </div>
             </div>

              <div className="mb-4">
                <label className="text-sm font-bold text-slate-700 mb-2 block">术前诊断</label>
                <div className="print:hidden">
                  <SearchableSelect<DiagnosisOption>
                    items={allDiagnosisOptions}
                    value={diagnosisItems.map((it: DiagnosisOption) => it.key)}
                    onChange={(items) => {
                      const arr = Array.isArray(items) ? items : [items];
                      setDiagnosisItems(arr);
                      setForm((prev) => ({
                        ...prev,
                        preDiagnosis: formatDiagnosisStr(arr),
                      }));
                    }}
                    searchKeys={['name', 'code']}
                    labelKey="name"
                    valueKey="key"
                    subLabelKey="code"
                    placeholder="搜索诊断名称或ICD编码，如：高血压、I10"
                    multiple
                    allowCreate
                    onCreate={(kw: string) => {
                      const newItem: DiagnosisOption = {
                        key: `custom-${Date.now()}`,
                        name: kw,
                        code: '',
                      };
                      const newItems = [...diagnosisItems, newItem];
                      setDiagnosisItems(newItems);
                      setForm((prev) => ({
                        ...prev,
                        preDiagnosis: formatDiagnosisStr(newItems),
                      }));
                    }}
                    createText={(kw: string) => `添加自定义诊断："${kw}"`}
                  />
                </div>
                <div className="hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[60px] p-2 border-b border-slate-200">
                  {form.preDiagnosis || '__________'}
                </div>
              </div>

              <div className="mb-4">
                <label className="text-sm font-bold text-slate-700 mb-2 block">拟行手术</label>
                <div className="relative print:hidden">
                  <Input
                    value={form.surgeryName}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, surgeryName: e.target.value, surgeryCode: '' }));
                      setSurgerySearch(e.target.value);
                    }}
                    onFocus={() => {
                      setSurgeryDropdownOpen(true);
                      setSurgerySearch(form.surgeryName);
                    }}
                    onBlur={() => setTimeout(() => setSurgeryDropdownOpen(false), 200)}
                    placeholder="搜索手术名称或编码，可自定义输入"
                  />
                  {surgeryDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-md max-h-60 overflow-y-auto shadow-lg">
                      {filteredSurgeries.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-slate-400">无匹配结果，可自定义输入</div>
                      ) : (
                        filteredSurgeries.map((s: Icd9SurgeryItem) => (
                          <div
                            key={s.id}
                            className="px-3 py-2 text-sm hover:bg-blue-50 cursor-pointer"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleSelectSurgery(s)}
                          >
                            <span className="text-slate-700">{s.name}</span>
                            <span className="text-xs text-slate-400 ml-2">{s.code}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <div className="hidden print:block text-sm text-slate-800 p-2 border-b border-slate-200">
                  {form.surgeryName || '__________'}
                </div>
              </div>

             <div className="mb-4">
               <label className="text-sm font-bold text-slate-700 mb-2 block">拟行麻醉方式</label>
               <Select value={form.anesthesia} onValueChange={(v) => updateField('anesthesia', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="局部麻醉">局部麻醉</SelectItem>
                  <SelectItem value="全身麻醉">全身麻醉</SelectItem>
                  <SelectItem value="椎管内麻醉">椎管内麻醉</SelectItem>
                  <SelectItem value="腰麻">腰麻</SelectItem>
                  <SelectItem value="硬膜外麻醉">硬膜外麻醉</SelectItem>
                  <SelectItem value="神经阻滞麻醉">神经阻滞麻醉</SelectItem>
                  <SelectItem value="静脉麻醉">静脉麻醉</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                麻醉风险及并发症
              </label>
              <div className="border border-slate-200 rounded-lg p-4 bg-purple-50/20 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {ANESTHESIA_RISKS.map((risk) => (
                    <div key={risk.id} className="flex items-start gap-2">
                      <Checkbox
                        id={risk.id}
                        checked={form.selectedRisks.includes(risk.id)}
                        onCheckedChange={() => toggleRisk(risk.id)}
                        className="mt-0.5"
                      />
                      <label htmlFor={risk.id} className="text-sm text-slate-700 cursor-pointer leading-tight">
                        {risk.name}
                      </label>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-purple-200/50">
                  <label className="text-sm text-slate-600 mb-1 block">其他风险</label>
                  <Textarea
                   value={form.otherRisks}
                   onChange={(e) => updateField('otherRisks', e.target.value)}
                    className="min-h-[50px] text-sm bg-white"
                    placeholder="请补充..."
                  />
                </div>
              </div>
            </div>

            <div className="mb-5">
              <div className="border border-slate-200 rounded-lg p-4 bg-blue-50/30">
                <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                   麻醉医师已向我详细告知以上麻醉风险和注意事项。我理解麻醉过程中可能出现各种意外和并发症，
                   我<span className="font-bold text-blue-600">（同意 / 不同意）</span>接受上述麻醉方式。
                   我授权麻醉医师根据术中情况调整麻醉方案，并承担相应风险。
                 </p>
                 <RadioGroup
                   value={form.consentOpinion}
                   onValueChange={(v) => updateField('consentOpinion', v as 'agree' | 'disagree')}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="agree" id="an-agree" />
                    <Label htmlFor="an-agree" className="text-sm font-medium text-emerald-600">
                      <CheckCircle className="w-4 h-4 inline mr-1" />同意麻醉
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="disagree" id="an-disagree" />
                    <Label htmlFor="an-disagree" className="text-sm font-medium text-red-600">不同意麻醉</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

             <div className="border-t-2 border-slate-300 pt-4 mt-2">
               <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">签 字 区</h3>
               <div className="grid grid-cols-2 gap-4 mb-3">
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">患者签名</label>
                   <HandwrittenSignature
                     signatureUrl={form.patientSigUrl}
                     onSign={(url) => updateField('patientSigUrl', url)}
                     onRevoke={() => updateField('patientSigUrl', '')}
                     label="患者签名"
                     buttonLabel="患者签名"
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">家属签名 · 与患者关系</label>
                   <div className="flex gap-2 items-center flex-wrap">
                     <HandwrittenSignature
                       signatureUrl={form.familySigUrl}
                       onSign={(url) => updateField('familySigUrl', url)}
                       onRevoke={() => updateField('familySigUrl', '')}
                       label="家属签名"
                       buttonLabel="家属签名"
                     />
                     <div className="w-28">
                       <Select value={form.familyRelation} onValueChange={(v) => updateField('familyRelation', v)}>
                         <SelectTrigger className="h-9 text-sm">
                           <SelectValue placeholder="关系" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="本人">本人</SelectItem>
                           <SelectItem value="配偶">配偶</SelectItem>
                           <SelectItem value="父亲">父亲</SelectItem>
                           <SelectItem value="母亲">母亲</SelectItem>
                           <SelectItem value="儿子">儿子</SelectItem>
                           <SelectItem value="女儿">女儿</SelectItem>
                           <SelectItem value="兄弟姐妹">兄弟姐妹</SelectItem>
                           <SelectItem value="法定监护人">法定监护人</SelectItem>
                           <SelectItem value="其他">其他</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                   </div>
                 </div>
               </div>
               <div className="flex items-end justify-between pt-3 border-t border-dashed border-slate-300">
                 <div className="flex items-center gap-2 flex-wrap">
                   <div className="flex items-baseline gap-2 flex-1 min-w-0">
                     <span className="text-sm text-slate-600 whitespace-nowrap flex-shrink-0">麻醉医师签名：</span>
                     <span className="flex-1 border-b border-slate-400 min-w-[80px] pb-0.5 inline-block">
                       {form.doctorSigned ? (
                         <Image
                           src={getDoctorSignature(form.doctorName)}
                           alt="医师签名"
                           className="h-9 object-contain"
                           style={{ transform: 'rotate(-6deg)' }}
                         />
                       ) : null}
                     </span>
                   </div>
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
                 <div className="text-right">
                   <span className="text-xs text-slate-500">
                     <Calendar className="w-3.5 h-3.5 inline mr-1" />
                     {form.signatureDate}
                   </span>
                 </div>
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
          .consent-anesthesia-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: none !important;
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
            height: 44px !important;
            width: 44px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        }
      `}</style>
    </div>
  );
}
