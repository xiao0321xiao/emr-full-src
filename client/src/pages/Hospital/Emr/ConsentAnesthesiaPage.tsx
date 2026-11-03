import { useState, useEffect, useMemo } from 'react';
import { getPatientNoLabel, formatPatientLine } from '@client/src/utils/patient-info';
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
  Image as ImageIcon,
  FileText,
  X,
  Plus,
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
import SignatureSelect from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { type Patient } from '@client/src/data/patients';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry, formatDiagnosisDualCode, lookupIcd11ByName } from '@client/src/data/icd-search';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';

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

interface DiagnosisOption {
  key: string;
  name: string;
  code: string;
}

interface AnesthesiaData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  bedNo: string;
  patientNo: string;
  preDiagnosis: string;
  preDiagnosisItems: DiagnosisOption[];
  surgeries: string[];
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
  familySignDate: string;
  doctorName: string;
  doctorSigned: boolean;
  signatureDate: string;
}

function isSubcategory(name: string): boolean {
  if (!name) return false;
  if (name.startsWith('伴') || name.startsWith('伴有') || name.startsWith('不伴')) return true;
  if (['轻度', '中度', '重度', '极重度'].includes(name)) return true;
  if (name.endsWith('起病')) return true;
  if (name.endsWith('指向')) return true;
  if (name.startsWith('以') && name.endsWith('为主')) return true;
  if (['发作性', '持续性', '间歇性', '慢性', '急性', '亚急性'].includes(name)) return true;
  return false;
}

function mergeDiagnosisSubcategories(items: DiagnosisOption[]): DiagnosisOption[] {
  if (!items || items.length === 0) return [];
  const result: DiagnosisOption[] = [];
  for (const item of items) {
    const last = result[result.length - 1];
    if (last && isSubcategory(item.name)) {
      let mergedName: string;
      const lastEndsWithOpenParen = last.name.endsWith('（');
      const itemHasCloseParen = item.name.includes('）');
      if (lastEndsWithOpenParen && itemHasCloseParen) {
        const inner = item.name.startsWith('（') ? item.name.slice(1) : item.name;
        mergedName = last.name + inner;
      } else if (last.name.includes('（') && last.name.endsWith('）')) {
        const idx = last.name.lastIndexOf('）');
        mergedName = last.name.slice(0, idx) + '，' + item.name + last.name.slice(idx);
      } else {
        mergedName = last.name + '（' + item.name + '）';
      }
      const mergedCode = last.code || item.code;
      result[result.length - 1] = { key: last.key, name: mergedName, code: mergedCode };
    } else {
      result.push({ ...item });
    }
  }
  return result;
}

function parseDiagnosisString(str: string): DiagnosisOption[] {
  if (!str || !str.trim()) return [];
  const lines = str.split('\n').filter((line: string) => line.trim());
  return lines.map((line: string, i: number) => {
    const name = line.replace(/^\d+\.\s*/, '').trim();
    return { key: `init-${i}-${name}`, name, code: '' };
  });
}

function formatDiagnosisString(items: DiagnosisOption[]): string {
  if (!items || items.length === 0) return '';
  const merged = mergeDiagnosisSubcategories(items);
  return merged
    .map((item: DiagnosisOption, i: number) => `${i + 1}. ${item.name}`)
    .join('\n');
}

export default function ConsentAnesthesiaPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: AnesthesiaData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '男',
    patientAge: '',
    department: '',
    bedNo: '',
    patientNo: '',
    preDiagnosis: '',
    preDiagnosisItems: [],
    surgeries: [''],
    surgeryCode: '',
    anesthesia: '全身麻醉',
    selectedRisks: ['a1', 'a4', 'a5', 'a12'],
    otherRisks: '',
    consentOpinion: 'agree',
     patientSignature: '',
     patientSigUrl: '',
     familySignature: '',
     familySigUrl: '',
    familyRelation: '本人',
    familySignDate: '',
    doctorName: '',
    doctorSigned: false,
    signatureDate: new Date().toLocaleString('zh-CN', { hour12: false }),
  };

  const [form, setForm] = useState<AnesthesiaData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.surgeries === undefined && parsed.surgeryName !== undefined) {
          parsed.surgeries = parsed.surgeryName ? [parsed.surgeryName] : [''];
          delete parsed.surgeryName;
        }
        return { ...initialState, ...parsed };
      }
    } catch {
      // ignore
    }
    return initialState;
  });

  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryPickerTargetIndex, setSurgeryPickerTargetIndex] = useState<number>(0);

  const [customDiagnoses, setCustomDiagnoses] = useState<DiagnosisOption[]>([]);

  const allDiagnosisOptions = useMemo(() => {
    const icdItems: DiagnosisOption[] = getIcd10Entries().map((entry: IcdEntry) => ({
      key: entry.key,
      name: entry.name,
      code: entry.code,
    }));
    const customMap = new Map<string, DiagnosisOption>();
    for (const c of customDiagnoses) customMap.set(c.key, c);
    for (const it of icdItems) {
      if (!customMap.has(it.key)) customMap.set(it.key, it);
    }
    return Array.from(customMap.values());
  }, [customDiagnoses]);

  const handleSelectSurgery = (items: SurgeryEntry[]) => {
    if (items.length > 0) {
      const item = items[0];
      setForm((prev) => {
        const next = [...prev.surgeries];
        next[surgeryPickerTargetIndex] = item.name;
        return { ...prev, surgeries: next, surgeryCode: item.code };
      });
    }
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

  const handlePatientChange = (patient: Patient | null) => {
    const diagItems = patient ? parseDiagnosisString(patient.diagnosis) : [];
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient?.id ?? '',
      patientName: patient?.name ?? '',
      patientGender: patient?.gender ?? '男',
      patientAge: patient ? String(patient.age) : '',
      department: patient?.department ?? '',
      bedNo: patient?.bedNo ?? '',
      patientNo: patient?.patientNo ?? '',
      preDiagnosis: formatDiagnosisString(diagItems),
      preDiagnosisItems: diagItems,
    }));
    setCustomDiagnoses(diagItems);
  };

  const toggleRisk = (riskId: string) => {
    setForm((prev) => ({
      ...prev,
      selectedRisks: prev.selectedRisks.includes(riskId)
        ? prev.selectedRisks.filter((r) => r !== riskId)
        : [...prev.selectedRisks, riskId],
    }));
  };

  const handleExportImage = () => {
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 755px;
      background: #fff;
      padding: 50px 55px;
      box-sizing: border-box;
      font-family: "SimSun", "宋体", serif;
      visibility: hidden;
      pointer-events: none;
    `;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width: 100%; border: none;';
    container.appendChild(iframe);
    document.body.appendChild(container);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(container);
      return;
    }
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '麻醉知情同意书',
          });
        })
        .then(() => { document.body.removeChild(container); })
        .catch(() => { document.body.removeChild(container); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const buildPrintHtml = (data?: AnesthesiaData): string => {
    const d = data ?? form;
    const selectedRiskNames = d.selectedRisks
      .map((id: string) => ANESTHESIA_RISKS.find((o) => o.id === id)?.name)
      .filter(Boolean) as string[];
    const mergedDiagnosis = mergeDiagnosisSubcategories(d.preDiagnosisItems);
    const diagnosisHtml = mergedDiagnosis.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:4px 24px;line-height:1.8;">${mergedDiagnosis.map((d: DiagnosisOption, i: number) => `<div style="flex:1 1 calc(50% - 12px);min-width:0;">${i + 1}. ${formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}</div>`).join('')}</div>`
      : '';
    const familyDateParts = d.familySignDate ? d.familySignDate.split('-') : [];
    const familyDateText = d.familySignDate
      ? `${familyDateParts[0] || '____'} 年 ${familyDateParts[1] || '__'} 月 ${familyDateParts[2] || '__'} 日`
      : '____年__月__日';
    return `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>麻醉知情同意书</title>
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
        .risk-list { margin: 8px 0; padding-left: 20px; column-count: 2; column-gap: 24px; }
        .risk-list li { margin: 4px 0; break-inside: avoid; }
         .signature-block { margin-top: 30px; display: flex; justify-content: space-between; gap: 20px; }
         .signature-col { flex: 1; }
         .signature-line-wrap { display: flex; align-items: baseline; gap: 6px; }
         .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
         .signature-line { flex: 1; border-bottom: 1px solid #000; display: inline-block; min-height: 44px; position: relative; overflow: visible; }
         .signature-img { position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); max-width: 100%; max-height: 36px; width: auto; height: auto; object-fit: contain; }
         .date-inline { font-size: 13px; position: absolute; bottom: 2px; left: 4px; }
         .family-col-${d.familyRelation} { display: none; }
      </style></head><body>
       <div class="print-header">
         <div style="display:inline-flex;align-items:center;gap:12px;">
           <img src="${new URL(nailongEmblem, window.location.href).href}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;flex-shrink:0;" alt="院徽" />
           <div style="text-align:center;min-width:340px;">
               <div style="font-size:26px;font-weight:bold;letter-spacing:3px;text-align:center;line-height:1.2;">${hospitalName}</div>
               <div style="font-size:11px;letter-spacing:2px;color:#555;margin-top:5px;text-align:center;font-family:Georgia,'Times New Roman',serif;">${hospitalEnName}</div>
           </div>
         </div>
         <div class="print-title">麻醉知情同意书</div>
         <div class="print-divider"></div>
       </div>
      <div class="patient-info">
        <div class="info-label" style="margin-bottom:8px;">患者基本信息</div>
        <div class="patient-info-grid">
           <div>姓名：${d.patientName}</div>
          <div>性别：${d.patientGender}</div>
          <div>年龄：${d.patientAge}岁</div>
          <div>科室：${d.department}</div>
          <div>床号：${d.bedNo}</div>
          <div>${getPatientNoLabel(d.patientNo)}：${d.patientNo}</div>
        </div>
      </div>
      <div class="info-row"><span class="info-label">术前诊断：</span></div>
      <div style="margin-bottom:12px;">${diagnosisHtml || '—'}</div>
      <div class="info-row"><span class="info-label">拟行手术：</span>${formatSurgeriesList(d.surgeries) || '—'}</div>
      <div class="info-row"><span class="info-label">拟施麻醉方式：</span>${d.anesthesia || '—'}</div>
      <div class="section-title">麻醉风险及可能发生的并发症</div>
      <ul class="risk-list">
        ${selectedRiskNames.length > 0 ? selectedRiskNames.map((r: string) => `<li>${r}</li>`).join('') : '<li>暂无</li>'}
        ${d.otherRisks ? `<li>${d.otherRisks}</li>` : ''}
      </ul>
      <div class="section-title">患者/家属意见</div>
      <div>${d.consentOpinion === 'agree' ? '我已详细阅读并理解以上内容，自愿同意麻醉。' : '我已详细阅读并理解以上内容，不同意麻醉。'}</div>
         <div class="signature-block" style="${d.familyRelation === '本人' ? 'justify-content:space-between;' : ''}">
           <div class="signature-col">
              <div class="signature-line-wrap">
                <span class="signature-label">患者签名：</span>
                <span class="signature-line"></span>
             </div>
           </div>
            ${d.familyRelation !== '本人' ? `
           <div class="signature-col">
             <div class="signature-line-wrap">
                <span class="signature-label">家属签名：</span>
                <span class="signature-line"></span>
              </div>
             <div style="font-size:12px;margin-top:6px;line-height:1.4;margin-left:72px;">与患者关系：${d.familyRelation || '______'}</div>
             <div style="font-size:12px;margin-top:4px;line-height:1.4;margin-left:72px;">签字日期：${familyDateText}</div>
           </div>
           ` : ''}
           <div class="signature-col">
                <div class="signature-line-wrap">
                <span class="signature-label">麻醉医师签名：</span>
                <span class="signature-line">
                   ${d.doctorSigned ? `<img src="${getSignatureByName(d.doctorName, 'doctor')}" class="signature-img" alt="麻醉医师签名" />` : ''}
                 </span>
               </div>
           </div>
         </div>
         <div style="text-align:right;margin-top:20px;">日期：${d.signatureDate || ''}</div>
      </body></html>
    `;
  };

  const handleExportTemplate = () => {
    const emptyData: AnesthesiaData = {
      selectedPatientId: '',
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      preDiagnosis: '',
      preDiagnosisItems: [],
      surgeries: [''],
      surgeryCode: '',
      anesthesia: '',
      selectedRisks: [],
      otherRisks: '',
      consentOpinion: 'agree',
      patientSignature: '',
      patientSigUrl: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '家属',
      familySignDate: '',
      doctorName: '',
      doctorSigned: false,
      signatureDate: '',
    };
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 755px;
      background: #fff;
      padding: 50px 55px;
      box-sizing: border-box;
      font-family: "SimSun", "宋体", serif;
      visibility: hidden;
      pointer-events: none;
    `;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width: 100%; border: none;';
    container.appendChild(iframe);
    document.body.appendChild(container);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(container);
      return;
    }
    doc.open();
    doc.write(buildPrintHtml(emptyData));
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '麻醉知情同意书-模板' });
        })
        .then(() => { document.body.removeChild(container); })
        .catch(() => { document.body.removeChild(container); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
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
  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      toast.success('麻醉同意书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };
  const handleSubmit = () => { toast.success('麻醉同意书已提交'); };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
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
           <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
             打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
           </div>
           <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" />打印</Button>
           <Button variant="outline" onClick={handleExportImage}><ImageIcon className="w-4 h-4 mr-1" />导出图片</Button>
           <Button variant="outline" onClick={handleExportTemplate}><FileText className="w-4 h-4 mr-1" />导出模板</Button>
          <Button variant="outline" onClick={handleSave}><Save className="w-4 h-4 mr-1" />保存</Button>
          <Button variant="default" onClick={handleSubmit}><Send className="w-4 h-4 mr-1" />提交</Button>
        </div>
      </div>

      {/* 患者选择栏 */}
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
         {/* 打印抬头 */}
         <div className="print-header hidden flex-col items-center mb-4 pb-3 border-b-2 border-slate-700">
           <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院logo"
               className="print-header-logo rounded-full object-cover"
               style={{ height: '44px', width: '44px' }}
             />
             <div style={{ textAlign: 'center', minWidth: '340px' }}>
                <div className="text-3xl font-bold text-slate-800" style={{ letterSpacing: '3px', textAlign: 'center' }}>
                  {hospitalName}
                </div>
                <div className="text-slate-500" style={{ fontSize: '11px', letterSpacing: '2px', marginTop: '5px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                  {hospitalEnName}
                </div>
              </div>
            </div>
            <div className="text-right text-xs text-slate-600 mt-2 w-full">
              <div>姓名：{form.patientName} &nbsp; 性别：{form.patientGender} &nbsp; 年龄：{form.patientAge}岁</div>
              <div>{formatPatientLine({ department: form.department, bedNo: form.bedNo, patientNo: form.patientNo })}</div>
           </div>
         </div>
        <Card>
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center text-slate-800 mb-6">麻醉知情同意书</h1>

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
                    value={form.preDiagnosisItems.map((it: DiagnosisOption) => it.key)}
                    onChange={(items) => {
                      const arr = Array.isArray(items) ? items : [items];
                      setForm((prev) => ({
                        ...prev,
                        preDiagnosisItems: arr,
                        preDiagnosis: formatDiagnosisString(arr),
                      }));
                    }}
                    searchKeys={['name', 'code']}
                    labelKey="name"
                    valueKey="key"
                    subLabelKey="code"
                    placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                    multiple
                    showChips
                    allowCreate
                    onCreate={(kw: string) => {
                      const newItem: DiagnosisOption = {
                        key: `custom-${Date.now()}-${kw}`,
                        name: kw,
                        code: '',
                      };
                      setCustomDiagnoses((prev: DiagnosisOption[]) => [...prev, newItem]);
                      setForm((prev) => {
                        const newItems = [...prev.preDiagnosisItems, newItem];
                        return {
                          ...prev,
                          preDiagnosisItems: newItems,
                          preDiagnosis: formatDiagnosisString(newItems),
                        };
                      });
                    }}
                    renderItem={(item: DiagnosisOption, _selected: boolean) => (
                      <span className="text-sm font-medium text-slate-800 truncate">
                        {item.name}
                      </span>
                    )}
                  />
                </div>
                <div className="hidden print:block text-sm text-slate-800 min-h-[24px] leading-relaxed p-2 border-b border-slate-200">
                  {form.preDiagnosisItems.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', lineHeight: 1.8 }}>
                      {mergeDiagnosisSubcategories(form.preDiagnosisItems).map((d: DiagnosisOption, i: number) => (
                        <div key={d.key} style={{ flex: '1 1 calc(50% - 12px)', minWidth: 0 }}>
                          {i + 1}. {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    '__________'
                  )}
                </div>

              <div className="mb-4">
                <label className="text-sm font-bold text-slate-700 mb-2 block">拟行手术</label>
                <div className="print:hidden space-y-2">
                  {form.surgeries.map((surgery: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 w-full h-9 px-3 border border-slate-300 rounded-md bg-white hover:border-blue-400 cursor-pointer transition-colors"
                      onClick={() => {
                        setSurgeryPickerTargetIndex(index);
                        setSurgeryPickerOpen(true);
                      }}
                    >
                      {surgery ? (
                        <span className="text-sm text-slate-800 flex-1 truncate">{surgery}</span>
                      ) : (
                        <span className="text-sm text-slate-400 flex-1">点击选择手术</span>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (form.surgeries.length <= 1) return;
                          setForm((prev) => ({
                            ...prev,
                            surgeries: prev.surgeries.filter((_, i: number) => i !== index),
                          }));
                        }}
                        disabled={form.surgeries.length <= 1}
                        className="h-7 w-7 flex-shrink-0 -mr-2"
                        aria-label="删除手术"
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        surgeries: [...prev.surgeries, ''],
                      }));
                    }}
                    className="text-xs"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    添加手术
                  </Button>
                </div>
                <div className="hidden print:block text-sm text-slate-800 p-2 border-b border-slate-200">
                  {form.surgeries.filter((s: string) => s.trim()).join('、') || '__________'}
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
                 <div className={`grid gap-4 mb-3 ${form.familyRelation === '本人' ? 'grid-cols-1 md:grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                  <div>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">患者签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                  </div>
                  {form.familyRelation !== '本人' && (
                  <div>
                    <div className="flex gap-2 items-center flex-wrap">
                      <span className="inline-flex items-baseline gap-2 flex-1 min-w-0">
                        <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">家属签名：</span>
                        <span className="flex-1 border-b border-slate-400 min-w-[80px] h-5 inline-block" />
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap ml-24 mt-1">
                      <div className="w-28">
                       <Select value={form.familyRelation} onValueChange={(v) => updateField('familyRelation', v)}>
                         <SelectTrigger className="h-9 text-sm">
                           <SelectValue placeholder="关系" />
                         </SelectTrigger>
                         <SelectContent>
                           {[
                             '本人', '配偶', '父母', '子女', '兄弟姐妹',
                             '祖父母', '外祖父母', '孙辈', '其他亲属',
                             '法定代理人', '监护人', '代办人', '其他',
                           ].map((opt) => (
                             <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                           ))}
                         </SelectContent>
                       </Select>
                     </div>
                     <span className="text-xs text-slate-600">与患者关系</span>
                   </div>
                   {form.familyRelation !== '本人' && (
                     <div className="ml-24 mt-2">
                       <label className="text-xs text-slate-600 mb-1 block">签字日期</label>
                       <Input
                         type="date"
                         value={form.familySignDate}
                         onChange={(e) => updateField('familySignDate', e.target.value)}
                         className="text-sm w-40"
                       />
                     </div>
                   )}
                  </div>
                  )}
                 </div>
               </div>
               <div className="flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2">
                  <SignatureSelect
                    role="doctor"
                    value={form.doctorName}
                    editable
                    variant="text"
                    onSelect={handleDoctorSelect}
                    onRevoke={() => updateField('doctorSigned', false)}
                    label="麻醉医师签名"
                    width={140}
                  />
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
             margin: 15mm;
           }
        }
      `}</style>
      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={handleSelectSurgery}
        title="选择手术"
        mode="single"
        defaultSystem="icd9cm3"
      />

      {/* 离屏 A4 正式文书预览区（用于导出图片） */}
      <div
        id="anesthesia-consent-print-area"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          zIndex: -1,
          pointerEvents: 'none',
          width: '210mm',
          background: '#fff',
          fontFamily: '"SimSun", "宋体", serif',
          fontSize: '14px',
          lineHeight: 1.8,
          color: '#000',
          padding: '17mm 18mm 15mm',
          boxSizing: 'border-box',
        }}
      >
        {/* 抬头 */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
            <Image
              src={nailongEmblem}
              alt="院徽"
              style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
            <div style={{ textAlign: 'center', minWidth: '340px' }}>
              <div style={{ fontSize: '26px', fontWeight: 'bold', letterSpacing: '3px', textAlign: 'center', lineHeight: 1.2 }}>
                {hospitalName}
              </div>
              <div style={{ fontSize: '11px', letterSpacing: '2px', color: '#555', marginTop: '5px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                {hospitalEnName}
              </div>
            </div>
          </div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', margin: '10px 0 5px', letterSpacing: '4px' }}>
            麻醉知情同意书
          </div>
          <div style={{ borderBottom: '2px solid #000', margin: '10px 0 20px' }} />
        </div>

        {/* 患者信息 */}
        <div
          style={{
            border: '1px solid #ccc',
            padding: '12px',
            marginBottom: '16px',
            background: '#fafafa',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>患者基本信息</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            <div>姓名：{form.patientName}</div>
            <div>性别：{form.patientGender}</div>
            <div>年龄：{form.patientAge}岁</div>
            <div>科室：{form.department}</div>
            <div>床号：{form.bedNo}</div>
            <div>{getPatientNoLabel(form.patientNo)}：{form.patientNo}</div>
          </div>
        </div>

        {/* 术前诊断 */}
        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>术前诊断：</span>
        </div>
        {mergeDiagnosisSubcategories(form.preDiagnosisItems).length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', lineHeight: 1.8, marginBottom: '12px' }}>
            {mergeDiagnosisSubcategories(form.preDiagnosisItems).map((d: DiagnosisOption, i: number) => (
              <div key={d.key} style={{ flex: '1 1 calc(50% - 12px)', minWidth: 0 }}>
                {i + 1}. {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ marginBottom: '12px' }}>—</div>
        )}

        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>拟行手术：</span>
          {formatSurgeriesList(form.surgeries) || '—'}
        </div>
        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>拟施麻醉方式：</span>
          {form.anesthesia || '—'}
        </div>

        {/* 风险 */}
        <div
          style={{
            fontWeight: 'bold',
            fontSize: '16px',
            margin: '16px 0 8px',
            borderBottom: '1px solid #ccc',
            paddingBottom: '4px',
          }}
        >
          麻醉风险及可能发生的并发症
        </div>
        <ul
          style={{
            margin: '8px 0',
            paddingLeft: '20px',
            columnCount: 2,
            columnGap: '24px',
          }}
        >
          {form.selectedRisks.length > 0
            ? form.selectedRisks.map((id: string) => {
                const risk = ANESTHESIA_RISKS.find((o) => o.id === id);
                return risk ? (
                  <li key={id} style={{ margin: '4px 0', breakInside: 'avoid' }}>
                    {risk.name}
                  </li>
                ) : null;
              })
            : null}
          {form.otherRisks && (
            <li style={{ margin: '4px 0', breakInside: 'avoid' }}>{form.otherRisks}</li>
          )}
        </ul>

        {/* 意见 */}
        <div
          style={{
            fontWeight: 'bold',
            fontSize: '16px',
            margin: '16px 0 8px',
            borderBottom: '1px solid #ccc',
            paddingBottom: '4px',
          }}
        >
          患者/家属意见
        </div>
        <div>
          {form.consentOpinion === 'agree'
            ? '我已详细阅读并理解以上内容，自愿同意麻醉。'
            : '我已详细阅读并理解以上内容，不同意麻醉。'}
        </div>

        {/* 签字区 */}
        <div
          style={{
            marginTop: '30px',
            display: 'flex',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0 }}>患者签名：</span>
              <span
                style={{
                  flex: 1,
                  borderBottom: '1px solid #000',
                  display: 'inline-block',
                  minHeight: '44px',
                  position: 'relative',
                  overflow: 'visible',
                }}
              />
            </div>
          </div>
          {form.familyRelation !== '本人' && (
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0 }}>家属签名：</span>
                <span
                  style={{
                    flex: 1,
                    borderBottom: '1px solid #000',
                    display: 'inline-block',
                    minHeight: '44px',
                    position: 'relative',
                    overflow: 'visible',
                  }}
                />
              </div>
              <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.4, marginLeft: '72px' }}>
                与患者关系：{form.familyRelation || '______'}
              </div>
            </div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0 }}>麻醉医师签名：</span>
              <span
                style={{
                  flex: 1,
                  borderBottom: '1px solid #000',
                  display: 'inline-block',
                  minHeight: '44px',
                  position: 'relative',
                  overflow: 'visible',
                }}
              >
                {form.doctorSigned && (
                  <Image
                    src={getSignatureByName(form.doctorName, 'doctor')}
                    alt="麻醉医师签名"
                    style={{
                      position: 'absolute',
                      bottom: '2px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      maxWidth: '100%',
                      maxHeight: '36px',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                )}
              </span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          日期：{form.signatureDate || new Date().toLocaleDateString('zh-CN')}
        </div>
      </div>
    </div>
  );
}
