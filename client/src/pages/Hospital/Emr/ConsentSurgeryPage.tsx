import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  FileCheck,
  Save,
  Printer,
  Send,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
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
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import {
  type Icd9SurgeryItem,
  searchIcd9Surgeries,
  ICD9_SURGERY_LIST,
} from '@client/src/data/surgery-icd9cm3';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry } from '@client/src/data/icd-search';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal.gif';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';

const SURGERY_RISKS = [
  { id: 'r1', name: '麻醉意外（药物过敏、呼吸心跳骤停等）' },
  { id: 'r2', name: '术中出血、大出血，必要时需输血' },
  { id: 'r3', name: '损伤周围组织、器官（血管、神经、脏器等）' },
  { id: 'r4', name: '术后感染（切口感染、肺部感染、败血症等）' },
  { id: 'r5', name: '心脑血管意外（心肌梗死、脑梗塞、脑出血等）' },
  { id: 'r6', name: '深静脉血栓形成、肺栓塞' },
  { id: 'r7', name: '手术失败、效果不理想，需二次手术' },
  { id: 'r8', name: '术后疼痛、恶心呕吐等不适反应' },
  { id: 'r9', name: '切口愈合不良、疤痕增生' },
  { id: 'r10', name: '重要脏器功能衰竭（心、肺、肝、肾等）' },
  { id: 'r11', name: '术中及术后病情突变，危及生命' },
  { id: 'r12', name: '其他不可预见的并发症和意外' },
];

function getGradeBadgeClass(grade: string): string {
  switch (grade) {
    case '一级':
      return 'bg-emerald-50 text-emerald-600 border-emerald-200';
    case '二级':
      return 'bg-blue-50 text-blue-600 border-blue-200';
    case '三级':
      return 'bg-amber-50 text-amber-600 border-amber-200';
    case '四级':
      return 'bg-red-50 text-red-600 border-red-200';
    default:
      return 'bg-slate-50 text-slate-600 border-slate-200';
  }
}

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

interface DiagnosisOption {
  key: string;
  name: string;
  code: string;
}

function parseDiagnosisString(str: string): DiagnosisOption[] {
  if (!str || !str.trim()) return [];
  const lines = str.split('\n').filter((line: string) => line.trim());
  return lines.map((line: string, i: number) => {
    const name = line.replace(/^\d+\.\s*/, '').trim();
    return {
      key: `init-custom-${i}-${name}`,
      name,
      code: '',
    };
  });
}

function formatDiagnosisString(items: DiagnosisOption[]): string {
  if (!items || items.length === 0) return '';
  return items.map((item: DiagnosisOption, i: number) => `${i + 1}. ${item.name}`).join('\n');
}

export default function ConsentSurgeryPage() {
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [patientName, setPatientName] = useState('');
  const [patientGender, setPatientGender] = useState<string>('');
  const [patientAge, setPatientAge] = useState('');
  const [department, setDepartment] = useState('');
  const [bedNo, setBedNo] = useState('');
  const [patientNo, setPatientNo] = useState('');

  const [preDiagnosisItems, setPreDiagnosisItems] = useState<DiagnosisOption[]>([]);
  const [customDiagnoses, setCustomDiagnoses] = useState<DiagnosisOption[]>([]);

  const allDiagnosisOptions = useMemo(() => {
    const icdItems: DiagnosisOption[] = getIcd10Entries().map((entry: IcdEntry) => ({
      key: entry.key,
      name: entry.name,
      code: entry.code,
    }));
    // 自定义诊断放在前面，确保选中时能从 items 中找到
    const customMap = new Map<string, DiagnosisOption>();
    for (const c of customDiagnoses) customMap.set(c.key, c);
    for (const it of icdItems) {
      if (!customMap.has(it.key)) customMap.set(it.key, it);
    }
    return Array.from(customMap.values());
  }, [customDiagnoses]);
  const [surgeryName, setSurgeryName] = useState('');
  const [surgerySearch, setSurgerySearch] = useState('');
  const [surgeryGrade, setSurgeryGrade] = useState('');
  const [surgeryIcd9, setSurgeryIcd9] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('');
  const [surgeryPage, setSurgeryPage] = useState(1);
  const PAGE_SIZE = 50;

  const filteredSurgeries: Icd9SurgeryItem[] = useMemo(() => {
    const hasSearch = surgerySearch.trim().length > 0;
    const hasGrade = gradeFilter.length > 0;
    if (!hasSearch && !hasGrade) return [];
    const base = hasSearch ? searchIcd9Surgeries(surgerySearch) : ICD9_SURGERY_LIST;
    if (hasGrade) return base.filter((s: Icd9SurgeryItem) => s.grade === gradeFilter);
    return base;
  }, [surgerySearch, gradeFilter]);

  const hasSurgeryQuery = surgerySearch.trim().length > 0 || gradeFilter.length > 0;
  const totalSurgeryCount = filteredSurgeries.length;
  const visibleSurgeries: Icd9SurgeryItem[] = filteredSurgeries.slice(0, surgeryPage * PAGE_SIZE);
  const hasMoreSurgeries = visibleSurgeries.length < totalSurgeryCount;
  const [anesthesia, setAnesthesia] = useState('局部麻醉');
  const [selectedRisks, setSelectedRisks] = useState<string[]>(['r1', 'r2', 'r5', 'r7', 'r12']);
  const [otherRisks, setOtherRisks] = useState('');
  const [alternative, setAlternative] = useState('');
  const [consentOpinion, setConsentOpinion] = useState<'agree' | 'disagree'>('agree');
  const [patientSignature, setPatientSignature] = useState('');
  const [patientSigUrl, setPatientSigUrl] = useState('');
  const [familySignature, setFamilySignature] = useState('');
  const [familySigUrl, setFamilySigUrl] = useState('');
  const [familyRelation, setFamilyRelation] = useState('本人');
  const [consentDate, setConsentDate] = useState('');
  const [surgeonName, setSurgeonName] = useState('乐可');
  const [doctorSigned, setDoctorSigned] = useState(false);
  const [seniorDoctorName, setSeniorDoctorName] = useState('张主任');
  const [seniorDoctorSigned, setSeniorDoctorSigned] = useState(false);

  const SIGNATURE_RELATIONS = ['本人', '配偶', '父母', '子女', '兄弟姐妹', '监护人', '其他'];

  // localStorage 持久化
  useEffect(() => {
    const data = {
      selectedPatientId,
      patientName,
      patientGender,
      patientAge,
      department,
      bedNo,
      patientNo,
      surgeryName,
      surgeryGrade,
      surgeryIcd9,
      anesthesia,
      selectedRisks,
      otherRisks,
      alternative,
       consentOpinion,
       patientSignature,
       patientSigUrl,
       familySignature,
       familySigUrl,
       familyRelation,
       consentDate,
      surgeonName,
      doctorSigned,
      seniorDoctorName,
      seniorDoctorSigned,
      preDiagnosisItems,
      customDiagnoses,
    };
    try {
      localStorage.setItem('consent_surgery_data', JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [
    selectedPatientId, patientName, patientGender, patientAge, department, bedNo, patientNo,
    surgeryName, surgeryGrade, surgeryIcd9, anesthesia, selectedRisks, otherRisks,
    alternative, consentOpinion, patientSignature, familySignature, familyRelation,
    consentDate, surgeonName, doctorSigned, seniorDoctorName, seniorDoctorSigned,
    preDiagnosisItems, customDiagnoses,
  ]);

  useEffect(() => {
    setSurgeryPage(1);
  }, [surgerySearch, gradeFilter]);

  const handlePatientChange = (patient: Patient | null) => {
    if (!patient) {
      setSelectedPatientId('');
      setPatientName('');
      setPatientGender('男');
      setPatientAge('');
      setDepartment('');
      setBedNo('');
      setPatientNo('');
      setPreDiagnosisItems([]);
      setCustomDiagnoses([]);
      return;
    }
    setSelectedPatientId(patient.id);
    setPatientName(patient.name);
    setPatientGender(patient.gender);
    setPatientAge(String(patient.age));
    setDepartment(patient.department);
    setBedNo(patient.bedNo);
    setPatientNo(patient.patientNo);
    const parsed = parseDiagnosisString(patient.diagnosis);
    setPreDiagnosisItems(parsed);
    setCustomDiagnoses(parsed);
    setSurgeryName('');
    setSurgerySearch('');
    setSurgeryGrade('');
    setSurgeryIcd9('');
    setGradeFilter('');
    setSurgeryPage(1);
    setAnesthesia('局部麻醉');
    setSelectedRisks(['r1', 'r2', 'r5', 'r7', 'r12']);
    setOtherRisks('');
    setAlternative('');
     setConsentOpinion('agree');
     setPatientSignature('');
     setPatientSigUrl('');
     setFamilySignature('');
     setFamilySigUrl('');
     setFamilyRelation('');
    setConsentDate('');
    setSurgeonName('乐可');
    setDoctorSigned(false);
  };

  useEffect(() => {
    const today = new Date();
    const dateStr = today.toLocaleString('zh-CN', { hour12: false });
    setConsentDate(dateStr);
  }, [selectedPatientId]);

  const toggleRisk = (riskId: string) => {
    setSelectedRisks((prev) =>
      prev.includes(riskId) ? prev.filter((r) => r !== riskId) : [...prev, riskId]
    );
  };

  const handlePatientSign = (dataUrl: string) => {
    setPatientSigUrl(dataUrl);
    setPatientSignature('手写签名');
  };

  const handleFamilySign = (dataUrl: string) => {
    setFamilySigUrl(dataUrl);
    setFamilySignature('手写签名');
  };

  const handleSubmit = () => {
    if (!patientSigUrl && !patientSignature.trim()) {
      toast.error('请填写患者签名');
      return;
    }
    toast.success('手术同意书已提交');
  };

  const handlePrint = () => {
    const riskLabels = selectedRisks
      .map((id: string) => SURGERY_RISKS.find((o) => o.id === id)?.name)
      .filter(Boolean)
      .join('、');
    const diagnosisStr = preDiagnosisItems
      .map((d: DiagnosisOption, i: number) => `${i + 1}. ${d.name}${d.code ? `（${d.code}）` : ''}`)
      .join('\n');
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>手术知情同意书</title>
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
         .seal-stamp { position: absolute; right: 20px; top: 50%; transform: translateY(-50%); width: 158px; height: 158px; z-index: 0; pointer-events: none; opacity: 1; }
      </style></head><body>
      <div class="print-header">
        <img src="${nailongEmblem}" class="print-emblem" alt="院徽" />
        <div style="font-size:26px;font-weight:bold;margin-top:8px;letter-spacing:2px;">奶龙国第一人民医院</div>
        <div style="font-size:10px;color:#666;margin-top:2px;letter-spacing:0.22em;text-align:justify;text-align-last:justify;font-family:Georgia,serif;width:100%;">Nailong First People&apos;s Hospital</div>
        <div class="print-title">手术知情同意书</div>
        <div class="print-subtitle">Informed Consent for Surgery</div>
        <div class="print-divider"></div>
      </div>
      <div class="patient-info">
        <div class="info-label" style="margin-bottom:8px;">患者基本信息</div>
        <div class="patient-info-grid">
          <div>姓名：${patientName}</div>
          <div>性别：${patientGender}</div>
          <div>年龄：${patientAge}岁</div>
          <div>科室：${department}</div>
          <div>床号：${bedNo}</div>
          <div>住院号：${patientNo}</div>
        </div>
      </div>
      <div class="info-row"><span class="info-label">术前诊断：</span></div>
      <div style="white-space:pre-wrap;margin-bottom:12px;">${diagnosisStr || customDiagnoses || '—'}</div>
      <div class="info-row"><span class="info-label">拟行手术：</span>${surgeryName || '—'}</div>
      <div class="info-row"><span class="info-label">手术分级：</span>${surgeryGrade || '—'}</div>
      <div class="info-row"><span class="info-label">麻醉方式：</span>${anesthesia || '—'}</div>
      <div class="section-title">手术风险及可能发生的并发症</div>
      <ul class="risk-list">
        ${riskLabels ? riskLabels.split('、').map((r: string) => `<li>${r}</li>`).join('') : '<li>暂无</li>'}
        ${otherRisks ? `<li>${otherRisks}</li>` : ''}
      </ul>
      <div class="section-title">替代治疗方案</div>
      <div style="white-space:pre-wrap;">${alternative || '药物保守治疗、介入治疗等，具体根据病情选择'}</div>
      <div class="section-title">患者/家属意见</div>
      <div>${consentOpinion === 'agree' ? '我已详细阅读并理解以上内容，自愿同意手术。' : '我已详细阅读并理解以上内容，不同意手术。'}</div>
       <div class="signature-block">
         <div class="signature-col">
           <div class="signature-line-wrap">
              <span class="signature-label">患者签名：</span>
              <span class="signature-line"></span>
           </div>
         </div>
         <div class="signature-col">
           <div class="signature-line-wrap">
              <span class="signature-label">家属签名：</span>
              <span class="signature-line"></span>
           </div>
           <div style="font-size:12px;margin-top:4px;">与患者关系：${familyRelation || '______'}</div>
         </div>
         <div class="signature-col">
           <div class="signature-line-wrap">
             <span class="signature-label">手术医师签名：</span>
             <span class="signature-line">
               ${doctorSigned ? `<img src="${getDoctorSignature(surgeonName)}" class="signature-img" alt="医师签名" />` : ''}
             </span>
           </div>
         </div>
       </div>
        <div class="seal-date-block" style="min-height:180px;position:relative;display:flex;align-items:flex-end;justify-content:flex-end;break-inside:avoid;page-break-inside:avoid;">
          <img src="${hospitalSeal}" class="seal-stamp" alt="医院公章" style="position:absolute;left:50%;top:0;transform:translateX(-50%);width:158px;height:158px;z-index:0;pointer-events:none;opacity:1;" />
          <div style="position:relative;z-index:1;width:100%;text-align:right;">日期：${consentDate || new Date().toLocaleDateString('zh-CN')}</div>
        </div>
      <script>window.onload = function() { setTimeout(function() { window.print(); }, 200); }</script>
      </body></html>
    `);
    printWindow.document.close();
  };

  const handleDoctorSelect = (doctor: { name: string }) => {
    setSurgeonName(doctor.name);
    setDoctorSigned(true);
  };

  const handleSeniorDoctorSelect = (doctor: { name: string }) => {
    setSeniorDoctorName(doctor.name);
    setSeniorDoctorSigned(true);
  };

  const handleSave = () => {
    try {
      const data = {
        selectedPatientId, patientName, patientGender, patientAge, department, bedNo, patientNo,
        surgeryName, surgeryGrade, surgeryIcd9, anesthesia, selectedRisks, otherRisks,
        alternative, consentOpinion, patientSignature, patientSigUrl, familySignature, familySigUrl, familyRelation,
        consentDate, surgeonName, doctorSigned, seniorDoctorName, seniorDoctorSigned,
        preDiagnosisItems, customDiagnoses,
      };
      localStorage.setItem('consent_surgery_data', JSON.stringify(data));
      toast.success('手术同意书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };

  return (
    <div className="space-y-4 pb-8 consent-surgery-page">
      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-surgery-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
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
          [data-print-content] .mb-5,
          [data-print-content] .mb-6 {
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
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
           .print-header {
             text-align: center !important;
             margin-bottom: 16px !important;
             padding-bottom: 12px !important;
             border-bottom: 2px solid #334155 !important;
             display: block !important;
             justify-content: normal !important;
           }
           .print-header-left {
             display: inline-flex !important;
             align-items: center;
             gap: 12px;
           }
           .print-header-logo {
             height: 44px !important;
             width: 44px !important;
             border-radius: 50% !important;
             object-fit: cover !important;
           }
            .print-header-hospital {
              font-size: 26px !important;
              font-weight: bold !important;
              color: #1a365d !important;
              line-height: 1.2 !important;
            }
           .print-header-en {
             font-size: 10px !important;
             color: #64748b !important;
             letter-spacing: 0.22em !important;
             font-family: Georgia, serif !important;
             margin-top: 2px !important;
             text-align: justify !important;
             text-align-last: justify !important;
           }
           .print-header-right {
             display: none !important;
           }
        }
      `}</style>

      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <FileCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">手术知情同意书</h2>
            <p className="text-sm text-slate-500">
              患者：{patientName} · {patientGender} · {patientAge}岁
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            保存
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" />
            提交
          </Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSelect
            value={selectedPatientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

      {/* 同意书主体 */}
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
          <div className="print-header-right text-right mt-2 w-full">
            <div
              className="print-header-qr inline-flex items-center justify-center border border-slate-300"
              style={{ width: '44px', height: '44px', fontSize: '9px', color: '#94a3b8' }}
            >
              二维码
            </div>
            <div className="print-header-qr-text text-[8px] text-slate-400 mt-1">
              扫码查看病历
            </div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="bg-white p-8">
               <div className="flex flex-col items-center mb-6">
                 <div className="flex items-center gap-3">
                   <Image
                     src={nailongEmblem}
                     alt="院徽"
                     className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                   />
                   <div className="text-left">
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
               </div>
              {/* 标题 */}
              <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">手术知情同意书</h1>
              <p className="text-center text-slate-500 text-sm mb-6">
                Informed Consent for Surgery
              </p>

              {/* 患者信息 */}
              <div className="border border-slate-300 rounded-lg p-4 mb-6 bg-slate-50">
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  患者基本信息
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">姓名：</span>
                    <Input
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="h-7 text-sm font-medium text-slate-800 border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">性别：</span>
                    <Input
                      value={patientGender}
                      onChange={(e) => setPatientGender(e.target.value)}
                      className="h-7 text-sm font-medium text-slate-800 border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">年龄：</span>
                    <Input
                      value={patientAge}
                      onChange={(e) => setPatientAge(e.target.value)}
                      className="h-7 text-sm font-medium text-slate-800 border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    />
                    <span className="text-slate-500">岁</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">科室：</span>
                    <Input
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="h-7 text-sm font-medium text-slate-800 border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">床号：</span>
                    <Input
                      value={bedNo}
                      onChange={(e) => setBedNo(e.target.value)}
                      className="h-7 text-sm font-medium text-slate-800 border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">住院号：</span>
                    <Input
                      value={patientNo}
                      onChange={(e) => setPatientNo(e.target.value)}
                      className="h-7 text-sm font-medium text-slate-800 border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 术前诊断 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  术前诊断
                </label>
                <div className="print:hidden">
                  <SearchableSelect<DiagnosisOption>
                    items={allDiagnosisOptions}
                    value={preDiagnosisItems.map((it: DiagnosisOption) => it.key)}
                    onChange={(items: DiagnosisOption | DiagnosisOption[]) => {
                      setPreDiagnosisItems(Array.isArray(items) ? items : [items]);
                    }}
                    searchKeys={['name', 'code']}
                    labelKey="name"
                    valueKey="key"
                    subLabelKey="code"
                    placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                    multiple
                    showChips
                    allowCreate
                    onCreate={(keyword: string) => {
                      const newItem: DiagnosisOption = {
                        key: `custom-${Date.now()}-${keyword}`,
                        name: keyword,
                        code: '',
                      };
                      setCustomDiagnoses((prev: DiagnosisOption[]) => [...prev, newItem]);
                      setPreDiagnosisItems((prev: DiagnosisOption[]) => [...prev, newItem]);
                    }}
                    renderItem={(item: DiagnosisOption, selected: boolean) => (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-slate-800 truncate">
                          {item.name}
                        </span>
                        {item.code && (
                          <span className="text-xs text-slate-500 flex-shrink-0 font-mono">
                            {item.code}
                          </span>
                        )}
                      </div>
                    )}
                  />
                </div>
                <div className="hidden print:block text-sm text-slate-800 min-h-[24px] whitespace-pre-wrap leading-relaxed">
                  {formatDiagnosisString(preDiagnosisItems) || FULL_WIDTH_SPACES}
                </div>
              </div>

              {/* 拟施手术 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  拟施手术名称
                </label>
                <div className="relative">
                  <Input
                    value={surgeryName}
                    onChange={(e) => {
                      setSurgeryName(e.target.value);
                      setSurgerySearch(e.target.value);
                    }}
                    onFocus={() => setSurgerySearch(surgeryName)}
                    className="text-sm"
                    placeholder="输入或选择手术名称"
                  />
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <span className="text-xs text-slate-500 flex-shrink-0">分级筛选：</span>
                    {(['一级', '二级', '三级', '四级'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                         onClick={() => {
                           setGradeFilter(gradeFilter === g ? '' : g);
                         }}
                        className={`text-[11px] px-2 py-0.5 rounded border transition-colors ${
                          gradeFilter === g
                            ? getGradeBadgeClass(g)
                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                    {gradeFilter && (
                      <button
                        type="button"
                        onClick={() => { setGradeFilter(''); setSurgerySearch(surgeryName); }}
                        className="text-[11px] text-blue-600 hover:text-blue-700"
                      >
                        清除
                      </button>
                    )}
                  </div>
                  {hasSurgeryQuery && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg max-h-80 overflow-y-auto shadow-lg">
                      {totalSurgeryCount > 0 && (
                        <div className="px-3 py-1.5 text-xs text-slate-400 border-b border-slate-100 sticky top-0 bg-white">
                          共 {totalSurgeryCount} 条，显示 {Math.min(visibleSurgeries.length, totalSurgeryCount)} 条
                        </div>
                      )}
                      {visibleSurgeries.map((surgery: Icd9SurgeryItem) => (
                        <div
                          key={surgery.id}
                          className="px-3 py-2 text-sm hover:bg-blue-50 cursor-pointer"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setSurgeryName(surgery.name);
                            setSurgeryGrade(surgery.grade);
                            setSurgeryIcd9(surgery.code);
                            setSurgerySearch('');
                            setGradeFilter('');
                            setSurgeryPage(1);
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-slate-800 truncate">{surgery.name}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border flex-shrink-0 ${getGradeBadgeClass(surgery.grade)}`}>
                              {surgery.grade}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                            <span>ICD-9: {surgery.code}</span>
                            <span>·</span>
                            <span className="truncate">{surgery.chapter}</span>
                          </div>
                        </div>
                      ))}
                      {hasMoreSurgeries && (
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setSurgeryPage((p) => p + 1)}
                          className="w-full py-2 text-sm text-blue-600 hover:bg-blue-50 text-center border-t border-slate-100"
                        >
                          加载更多
                        </button>
                      )}
                      {totalSurgeryCount === 0 && (
                        <div className="px-3 py-2 text-sm text-slate-400">无匹配结果，可直接输入自定义手术名称</div>
                      )}
                    </div>
                  )}
                  {!hasSurgeryQuery && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg">
                      <div className="px-3 py-3 text-sm text-slate-400 text-center">
                        请输入关键词搜索（共 {ICD9_SURGERY_LIST.length} 条手术数据）
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 麻醉方式 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  麻醉方式
                </label>
                <Select value={anesthesia} onValueChange={setAnesthesia}>
                  <SelectTrigger className="text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="全身麻醉">全身麻醉</SelectItem>
                    <SelectItem value="椎管内麻醉">椎管内麻醉</SelectItem>
                    <SelectItem value="神经阻滞麻醉">神经阻滞麻醉</SelectItem>
                    <SelectItem value="局部麻醉">局部麻醉</SelectItem>
                    <SelectItem value="MAC 麻醉">MAC 麻醉</SelectItem>
                    <SelectItem value="腰麻">腰麻</SelectItem>
                    <SelectItem value="硬膜外麻醉">硬膜外麻醉</SelectItem>
                    <SelectItem value="腰硬联合麻醉">腰硬联合麻醉</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 手术风险 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  手术风险及可能发生的并发症
                </label>
                <p className="text-xs text-slate-500 mb-3">
                  医生已向我详细告知以下手术风险，我已充分理解：
                </p>
                <div className="border border-slate-200 rounded-lg p-4 bg-amber-50/30 space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {SURGERY_RISKS.map((risk) => (
                      <div key={risk.id} className="flex items-start gap-2">
                        <Checkbox
                          id={risk.id}
                          checked={selectedRisks.includes(risk.id)}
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
                  <div className="pt-2 border-t border-amber-200/50">
                    <label className="text-sm text-slate-600 mb-1 block">其他风险（请补充）</label>
                    <Textarea
                      value={otherRisks}
                      onChange={(e) => setOtherRisks(e.target.value)}
                      className="min-h-[60px] text-sm bg-white"
                      placeholder="请补充其他风险..."
                    />
                  </div>
                </div>
              </div>

              {/* 替代治疗方案 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  替代治疗方案
                </label>
                <Textarea
                  value={alternative}
                  onChange={(e) => setAlternative(e.target.value)}
                  className="min-h-[80px] text-sm whitespace-pre-wrap"
                  placeholder="请输入替代治疗方案..."
                />
              </div>

              {/* 患者/家属意见 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  患者/家属意见
                </label>
                <div className="border border-slate-200 rounded-lg p-4 bg-blue-50/30">
                  <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                    我已详细了解上述病情、手术方案、麻醉方式、手术风险及替代治疗方案。
                    经慎重考虑，我<span className="font-bold text-blue-600">（同意 / 不同意）</span>接受手术治疗。
                    我理解手术过程中可能出现各种情况，如遇紧急情况或术前未预料到的情况，
                    我授权医生根据具体情况调整手术方案。我愿意承担相应的风险和后果。
                  </p>
                  <RadioGroup
                    value={consentOpinion}
                    onValueChange={(v) => setConsentOpinion(v as typeof consentOpinion)}
                    className="flex gap-6"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="agree" id="agree" />
                      <Label htmlFor="agree" className="text-sm font-medium text-emerald-600 cursor-pointer">
                        <CheckCircle className="w-4 h-4 inline mr-1" />
                        同意手术
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="disagree" id="disagree" />
                      <Label htmlFor="disagree" className="text-sm font-medium text-red-600 cursor-pointer">
                        不同意手术
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

               {/* 签字区 */}
               <div className="border-t-2 border-slate-300 pt-4 mt-2">
                 <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">
                   签 字 区
                 </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 患者签字 */}
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">患者签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </div>
                    {/* 家属签字 */}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-baseline gap-2 flex-1 min-w-0">
                          <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">家属签名：</span>
                          <span className="flex-1 border-b border-slate-400 min-w-[100px] h-5 inline-block" />
                        </span>
                        <div className="w-28">
                         <Select value={familyRelation} onValueChange={setFamilyRelation}>
                           <SelectTrigger className="h-8 text-sm">
                             <SelectValue placeholder="关系" />
                           </SelectTrigger>
                           <SelectContent>
                             {SIGNATURE_RELATIONS.map((rel) => (
                               <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                             ))}
                           </SelectContent>
                         </Select>
                       </div>
                     </div>
                   </div>
                 </div>

                 {/* 医师签名 */}
                 <div className="mt-4 pt-3 border-t border-dashed border-slate-300">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="flex items-center justify-between gap-2 flex-wrap">
                       <div className="flex items-baseline gap-2 flex-1 min-w-0">
                         <span className="text-sm text-slate-600 whitespace-nowrap flex-shrink-0">经治医师签名：</span>
                         <span className="flex-1 border-b border-slate-400 min-w-[80px] pb-0.5 inline-block">
                           {doctorSigned ? (
                             <Image
                               src={getDoctorSignature(surgeonName)}
                               alt="医师签名"
                               className="h-9 object-contain"
                               style={{ transform: 'rotate(-6deg)' }}
                             />
                           ) : null}
                         </span>
                       </div>
                       <div className="flex-shrink-0">
                         <DoctorSignature
                           doctorName={surgeonName}
                           showImage={doctorSigned}
                           editable
                           buttonMode
                           onSelect={handleDoctorSelect}
                           onRevoke={() => setDoctorSigned(false)}
                           label="点击签名"
                         />
                       </div>
                     </div>
                     <div className="flex items-center justify-between gap-2 flex-wrap">
                       <div className="flex items-baseline gap-2 flex-1 min-w-0">
                         <span className="text-sm text-slate-600 whitespace-nowrap flex-shrink-0">上级医师签名：</span>
                         <span className="flex-1 border-b border-slate-400 min-w-[80px] pb-0.5 inline-block">
                           {seniorDoctorSigned ? (
                             <Image
                               src={getDoctorSignature(seniorDoctorName)}
                               alt="上级医师签名"
                               className="h-9 object-contain"
                               style={{ transform: 'rotate(-6deg)' }}
                             />
                           ) : null}
                         </span>
                       </div>
                       <div className="flex-shrink-0">
                         <DoctorSignature
                           doctorName={seniorDoctorName}
                           showImage={seniorDoctorSigned}
                           editable
                           buttonMode
                           onSelect={handleSeniorDoctorSelect}
                           onRevoke={() => setSeniorDoctorSigned(false)}
                           label="点击签名"
                         />
                       </div>
                     </div>
                   </div>
                    <div 
                      className="text-right mt-3 relative min-h-[180px] flex items-end justify-end"
                      style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
                    >
                      <Image
                        src={hospitalSeal}
                        alt="医院公章"
                        className="absolute left-1/2 -translate-x-1/2 top-0 w-[158px] h-[158px] opacity-100 -z-0 pointer-events-none print:opacity-100"
                      />
                      <div className="relative z-10 w-full">
                        <label className="text-sm text-slate-600 mb-1 block">
                          <Calendar className="w-3.5 h-3.5 inline mr-1" />
                          日期时间
                        </label>
                        <Input
                          value={consentDate}
                          onChange={(e) => setConsentDate(e.target.value)}
                          className="text-sm w-44 ml-auto"
                        />
                      </div>
                    </div>
                 </div>
               </div>

              {/* 底部说明 */}
              <div className="mt-6 pt-4 border-t border-slate-200">
                <p className="text-xs text-slate-400 leading-relaxed">
                  注：本知情同意书一式两份，患者及医院各执一份。医生已就以上问题向我做了充分的说明，
                  我已认真阅读并理解全部内容，自主做出以上决定。如有疑问，我已得到满意解答。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
