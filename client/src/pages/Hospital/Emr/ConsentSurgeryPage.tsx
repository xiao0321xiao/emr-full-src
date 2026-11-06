// 知情同意书系列改造参考（其他页可同模式）：
// - ConsentSpecialPage / ConsentNarcoticsPage / ConsentCriticalPage / ConsentSelfPayPage / ConsentInvoluntaryPage
//   1. 科室 Input → DepartmentSelect (selectors/)
//   2. 床号 Input → BedSelect (selectors/)
//   3. 主治医师选择 → DoctorSelect (selectors/) 联动职称
//   4. 患者选择如未用 selectors/PatientSelect 也一并替换
import { useState, useEffect, useMemo, useRef } from 'react';
import { getPatientNoLabel, formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  FileCheck,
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
import { Button } from '@client/src/components/ui/button';
import html2canvas from 'html2canvas';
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
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  xiangyaSignatureLineHtml,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { DepartmentSelect, BedSelect } from '@client/src/components/selectors';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import SearchableSelect from '@client/src/components/SearchableSelect';
import SurgeryPicker from '@client/src/components/SurgeryPicker';
import { generateWardName } from '@client/src/utils/ward-name';
import { getIcd10Entries, type IcdEntry, formatDiagnosisDualCode, lookupIcd11ByName } from '@client/src/data/icd-search';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';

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

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

interface DiagnosisOption {
  key: string;
  name: string;
  code: string;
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
        // 前条以"（"结尾且本条有"）"：把本条内容拼进括号，去掉本条首字的"（"如果有
        const inner = item.name.startsWith('（') ? item.name.slice(1) : item.name;
        mergedName = last.name + inner;
      } else if (last.name.includes('（') && last.name.endsWith('）')) {
        // 前条已有完整括号，在括号内追加
        const idx = last.name.lastIndexOf('）');
        mergedName = last.name.slice(0, idx) + '，' + item.name + last.name.slice(idx);
      } else {
        // 其他情况：在前条末尾加括号包裹
        mergedName = last.name + '（' + item.name + '）';
      }
      // code 合并：主诊断有code用主诊断的，否则用亚分类的
      const mergedCode = last.code || item.code;
      result[result.length - 1] = {
        key: last.key,
        name: mergedName,
        code: mergedCode,
      };
    } else {
      result.push({ ...item });
    }
  }
  return result;
}

function parseDiagnosisString(str: string): DiagnosisOption[] {
  if (!str || !str.trim()) return [];
  const lines = str.split('\n').filter((line: string) => line.trim());
  const raw = lines.map((line: string, i: number) => {
    const name = line.replace(/^\d+\.\s*/, '').trim();
    return {
      key: `init-custom-${i}-${name}`,
      name,
      code: '',
    };
  });
  return mergeDiagnosisSubcategories(raw);
}

function formatDiagnosisString(items: DiagnosisOption[]): string {
  if (!items || items.length === 0) return '';
  const merged = mergeDiagnosisSubcategories(items);
  return merged.map((item: DiagnosisOption, i: number) => `${i + 1}. ${item.name}`).join('\n');
}

export default function ConsentSurgeryPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [patientName, setPatientName] = useState('');
  const [patientGender, setPatientGender] = useState<string>('');
  const [patientAge, setPatientAge] = useState('');
  const [department, setDepartment] = useState('');
  const [ward, setWard] = useState('');
  const [bedNo, setBedNo] = useState('');
  const [patientNo, setPatientNo] = useState('');
  const printContentRef = useRef<HTMLDivElement>(null);

  // 科室/床位选择 ID（用于下拉回显）
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedBedId, setSelectedBedId] = useState('');
  const [wardOptions, setWardOptions] = useState<{ id: string; name: string }[]>([]);

  const handleDepartmentChange = (dept: { id: string; name: string }) => {
    setSelectedDeptId(dept.id);
    setDepartment(dept.name);
    setWard('');
    setBedNo('');
    setSelectedBedId('');
    // 生成对应病区列表（每科室 5 个病区）
    if (dept.name) {
      const wards: { id: string; name: string }[] = [];
      for (let i = 1; i <= 5; i++) {
        const wardName = generateWardName(dept.name, i);
        wards.push({ id: `${dept.name}-${i}`, name: wardName });
      }
      setWardOptions(wards);
    } else {
      setWardOptions([]);
    }
  };

  const handleWardChange = (value: string) => {
    setWard(value);
    setBedNo('');
    setSelectedBedId('');
  };

  const handleBedChange = (bed: { id: string; bedNo: string }) => {
    setSelectedBedId(bed.id);
    setBedNo(bed.bedNo);
  };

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
  const [surgeries, setSurgeries] = useState<string[]>(['']);
  const [surgeryGrade, setSurgeryGrade] = useState('');
  const [surgeryIcd9, setSurgeryIcd9] = useState('');
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryPickerTargetIndex, setSurgeryPickerTargetIndex] = useState<number>(0);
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
  const [familySignDate, setFamilySignDate] = useState('');
  const [consentDate, setConsentDate] = useState('');
  const [surgeonName, setSurgeonName] = useState('乐可');
  const [doctorSigned, setDoctorSigned] = useState(false);
  const [seniorDoctorName, setSeniorDoctorName] = useState('乐清');
  const [seniorDoctorSigned, setSeniorDoctorSigned] = useState(false);

  const SIGNATURE_RELATIONS = [
    '本人', '配偶', '父母', '子女', '兄弟姐妹',
    '祖父母', '外祖父母', '孙辈', '其他亲属',
    '法定代理人', '监护人', '代办人', '其他',
  ];

  useEffect(() => {
    try {
      const saved = localStorage.getItem('consent_surgery_data');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.surgeries === undefined && data.surgeryName !== undefined) {
          setSurgeries(data.surgeryName ? [data.surgeryName] : ['']);
        }
      }
    } catch {
      // ignore
    }

    // 默认患者：雷琪媛
    try {
      const savedPatient = localStorage.getItem('emr_selected_patient');
      if (savedPatient) {
        const p = JSON.parse(savedPatient) as Patient;
        handlePatientChange(p);
      } else {
        handlePatientChange({
          id: 'default-leiqiyuan',
          name: '雷琪媛',
          gender: '女',
          age: 17,
          department: '精神心理科',
          bedNo: '006',
          patientNo: 'ZY2206104954',
          diagnosis: '',
          ward: '精神心理科一病区',
        } as Patient);
        // 手动补病区（handlePatientChange 里 ward 被设为 ''，需要重新设置）
        setWard('精神心理科一病区');
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // localStorage 持久化
  useEffect(() => {
    const data = {
      selectedPatientId,
      patientName,
      patientGender,
      patientAge,
      department,
      ward,
      bedNo,
      patientNo,
      surgeries,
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
        familySignDate,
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
    selectedPatientId, patientName, patientGender, patientAge, department, ward, bedNo, patientNo,
    surgeries, surgeryGrade, surgeryIcd9, anesthesia, selectedRisks, otherRisks,
    alternative, consentOpinion, patientSignature, familySignature, familyRelation,
    familySignDate, consentDate, surgeonName, doctorSigned, seniorDoctorName, seniorDoctorSigned,
    preDiagnosisItems, customDiagnoses,
  ]);

  const surgeryDisplayText = formatSurgeriesList(surgeries);

  const handleSurgeryChange = (index: number, value: string) => {
    setSurgeries((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleAddSurgery = () => {
    setSurgeries((prev) => [...prev, '']);
  };

  const handleRemoveSurgery = (index: number) => {
    if (surgeries.length <= 1) return;
    setSurgeries((prev) => prev.filter((_, i: number) => i !== index));
  };

  const handlePatientChange = (patient: Patient | null) => {
    if (!patient) {
      setSelectedPatientId('');
      setPatientName('');
      setPatientGender('男');
      setPatientAge('');
      setDepartment('');
      setWard('');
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
    // 尝试匹配科室 ID（用于 DepartmentSelect 回显）
    const matchedDept = patient.department
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.name === patient.department ||
            d.name.includes(patient.department!) ||
            patient.department!.includes(d.name),
        )
      : null;
    setSelectedDeptId(matchedDept?.id || '');
    // 生成对应病区列表
    let matchedWardId = '';
    let matchedBedId = '';
    if (patient.department) {
      const wards: { id: string; name: string }[] = [];
      for (let i = 1; i <= 5; i++) {
        const wardName = generateWardName(patient.department, i);
        const wardId = `${patient.department}-${i}`;
        wards.push({ id: wardId, name: wardName });
        if (patient.ward && patient.ward === wardName) {
          matchedWardId = wardId;
        }
      }
      setWardOptions(wards);
    } else {
      setWardOptions([]);
    }
    setWard(patient.ward || '');
    setSelectedBedId(patient.bedNo ? `bed-${patient.bedNo}` : '');
    const parsed = parseDiagnosisString(patient.diagnosis);
    setPreDiagnosisItems(parsed);
    setCustomDiagnoses(parsed);
    setSurgeries(['']);
    setSurgeryGrade('');
    setSurgeryIcd9('');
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
     setFamilySignDate('');
    setConsentDate('');
    setSurgeonName('乐可');
    setDoctorSigned(false);
  };

  useEffect(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const h = String(today.getHours()).padStart(2, '0');
    const mi = String(today.getMinutes()).padStart(2, '0');
    setConsentDate(`${y}-${m}-${d} ${h}:${mi}`);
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

  const handleExportImage = () => {
    const el = printContentRef.current;
    if (!el) {
      toast.error('导出失败：内容未就绪');
      return;
    }
    html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: el.scrollWidth,
    })
      .then((canvas) => {
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = '手术知情同意书.png';
        a.click();
        toast.success('导出图片成功');
      })
      .catch(() => toast.error('导出图片失败'));
  };

  const handleExportTemplate = () => {
    // 导出空白模板：传入空数据构造打印HTML
    const emptyData = {
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      diagnosisItems: [] as DiagnosisOption[],
      surgeryDisplayText: '',
      surgeryGrade: '',
      anesthesia: '',
      selectedRisks: [] as string[],
      otherRisks: '',
      alternative: '',
      consentOpinion: 'agree' as const,
      patientSigUrl: '',
      patientSignature: '',
      familySigUrl: '',
      familySignature: '',
      familyRelation: '家属',
      familySignDate: '',
      doctorSigned: false,
      surgeonName: '',
      seniorDoctorSigned: false,
      seniorDoctorName: '',
      ward: '',
      consentDate: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData), '手术知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch(() => toast.error('导出失败'));
  };

  interface SurgeryPrintData {
    patientName: string;
    patientGender: string;
    patientAge: string;
    department: string;
    ward: string;
    bedNo: string;
    patientNo: string;
    diagnosisItems: DiagnosisOption[];
    surgeryDisplayText: string;
    surgeryGrade: string;
    anesthesia: string;
    selectedRisks: string[];
    otherRisks: string;
    alternative: string;
    consentOpinion: 'agree' | 'disagree';
    patientSigUrl: string;
    patientSignature: string;
    familySigUrl: string;
    familySignature: string;
    familyRelation: string;
    familySignDate: string;
    doctorSigned: boolean;
    surgeonName: string;
    seniorDoctorSigned: boolean;
    seniorDoctorName: string;
    consentDate: string;
  }

  const buildPrintHtml = (data?: SurgeryPrintData): string => {
    const d: SurgeryPrintData = data ?? {
      patientName,
      patientGender,
      patientAge,
      department,
      ward,
      bedNo,
      patientNo,
      diagnosisItems: preDiagnosisItems,
      surgeryDisplayText,
      surgeryGrade,
      anesthesia,
      selectedRisks,
      otherRisks,
      alternative,
      consentOpinion,
      patientSigUrl,
      patientSignature,
      familySigUrl,
      familySignature,
      familyRelation,
      familySignDate,
      doctorSigned,
      surgeonName,
      seniorDoctorSigned,
      seniorDoctorName,
      consentDate,
    };
    const selectedRiskNames = d.selectedRisks
      .map((id: string) => SURGERY_RISKS.find((o) => o.id === id)?.name)
      .filter(Boolean) as string[];
    const mergedDiagnosis = mergeDiagnosisSubcategories(d.diagnosisItems);
    const diagnosisHtml = mergedDiagnosis.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:4px 24px;line-height:1.8;">${mergedDiagnosis.map((d: DiagnosisOption, i: number) => `<div style="flex:1 1 calc(50% - 12px);min-width:0;">${i + 1}. ${formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}</div>`).join('')}</div>`
      : '';
    const familyDateStr = d.familySignDate ? d.familySignDate.split(' ')[0] : '';
    const familyDateParts = familyDateStr ? familyDateStr.split('-') : [];
    const familyDateText = familyDateStr
      ? `${familyDateParts[0] || '____'} 年 ${familyDateParts[1] || '__'} 月 ${familyDateParts[2] || '__'} 日`
      : '____年__月__日';
    const doctorDateStr = d.consentDate ? d.consentDate.split(' ')[0] : '';
    const dateParts = doctorDateStr ? doctorDateStr.split('-') : [];
    const doctorDateText = doctorDateStr
      ? `${dateParts[0] || '____'} 年 ${dateParts[1] || '__'} 月 ${dateParts[2] || '__'} 日`
      : '____年__月__日';
    const stampUrl = new URL(hospitalStampImg, window.location.href).href;
    const surgeonSigUrl = d.doctorSigned ? getSignatureByName(d.surgeonName, 'doctor') : '';
    const seniorSigUrl = d.seniorDoctorSigned ? getSignatureByName(d.seniorDoctorName, 'doctor') : '';
    const diagnosisItemsHtml = mergedDiagnosis.length > 0
      ? mergedDiagnosis.map((di: DiagnosisOption, i: number) =>
          `<div style="flex:1 1 calc(50% - 12px);min-width:0;font-family:'SimSun','宋体',serif;line-height:1.9;">${i + 1}. ${formatDiagnosisDualCode(di.name, di.code, lookupIcd11ByName(di.name))}</div>`
        ).join('')
      : '<div style="font-family:\'SimSun\',\'宋体\',serif;">—</div>';
    const riskItemsHtml = selectedRiskNames.length > 0
      ? selectedRiskNames.map((r: string) => `<li style="margin:4px 0;break-inside:avoid;">${r}</li>`).join('')
      : '<li>暂无</li>';
    const otherRiskHtml = d.otherRisks
      ? `<li style="margin:4px 0;break-inside:avoid;">${d.otherRisks}</li>`
      : '';

    const patientSigHtml = d.patientSigUrl
      ? `<img src="${d.patientSigUrl}" class="xy-signature-img print-signature-img" alt="患者签名" />`
      : d.patientSignature
      ? `<span class="xy-signature-name print-signature-name">${d.patientSignature}</span>`
      : '';
    const familySigHtml = d.familySigUrl
      ? `<img src="${d.familySigUrl}" class="xy-signature-img print-signature-img" alt="家属签名" />`
      : d.familySignature
      ? `<span class="xy-signature-name print-signature-name">${d.familySignature}</span>`
      : '';

    const showFamily = d.familyRelation && d.familyRelation !== '本人';

    const extraStyles = `
      .xy-seal-wrap {
        position: relative;
        display: inline-block;
        min-width: 60mm;
        text-align: center;
        padding: 8mm 4mm 6mm;
        break-inside: avoid;
        page-break-inside: auto;
        overflow: visible;
      }
      .xy-seal-img {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 50mm;
        height: 50mm;
        z-index: 0;
        opacity: 0.9;
        pointer-events: none;
        object-fit: contain;
      }
      .xy-seal-text {
        position: relative;
        z-index: 1;
        font-size: 14px;
        line-height: 1.4;
      }
    `;

    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, '手术知情同意书', 'SURGICAL CONSENT FORM')}
      <div style="border-bottom: 2px solid #1a365d; margin-bottom: 12px;"></div>
      ${xiangyaPatientInfoHtml({
        name: d.patientName,
        gender: d.patientGender,
        age: d.patientAge,
        patientNo: d.patientNo,
        patientNoLabel: getPatientNoLabel(d.patientNo),
        department: d.department,
        bedNo: d.bedNo,
      })}

      <div style="margin:6px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">术前诊断：</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:4px 24px;margin-bottom:8px;">${diagnosisItemsHtml}</div>

      <div style="margin:6px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">拟行手术：</span>${d.surgeryDisplayText || '—'}
      </div>
      <div style="margin:6px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">手术分级：</span>${d.surgeryGrade || '—'}
      </div>
      <div style="margin:6px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">麻醉方式：</span>${d.anesthesia || '—'}
      </div>

      <div class="xy-section-title">手术风险及可能发生的并发症</div>
      <ul style="margin:8px 0;padding-left:20px;column-count:2;column-gap:24px;font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${riskItemsHtml}
        ${otherRiskHtml}
      </ul>

      <div class="xy-section-title">替代治疗方案</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${d.alternative || '药物保守治疗、介入治疗等，具体根据病情选择'}
      </div>

      <div class="xy-section-title">患者/家属意见</div>
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${d.consentOpinion === 'agree' ? '我已详细阅读并理解以上内容，自愿同意手术。' : '我已详细阅读并理解以上内容，不同意手术。'}
      </div>

      <div class="xy-signature-block print-signature-block">
        <div class="xy-signature-row print-signature-row">
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">患者签名：</span>
            <span class="xy-signature-line print-signature-line">${patientSigHtml}</span>
          </div>
          ${showFamily ? `
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">家属签名：</span>
            <span class="xy-signature-line print-signature-line">${familySigHtml}</span>
          </div>
          ` : ''}
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">${showFamily ? '' : ' '}</span>
            <span style="flex:1;border-bottom:1px solid transparent;min-height:40px;display:inline-block;margin-left:6px;"></span>
          </div>
        </div>
        ${showFamily ? `
        <div class="xy-signature-row print-signature-row">
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">&nbsp;</span>
            <span class="xy-signature-line print-signature-line"></span>
          </div>
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">与患者关系：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${d.familyRelation || ''}</span></span>
          </div>
          <div class="xy-signature-col print-signature-col">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="xy-signature-line print-signature-line"><span class="xy-date-inline print-date-inline">${familyDateText}</span></span>
          </div>
        </div>
        ` : ''}
        <div style="border-top:1px dashed #999;margin:16px 0;"></div>
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('经治医师签名', surgeonSigUrl || undefined)}
          ${xiangyaSignatureLineHtml('上级医师签名', seniorSigUrl || undefined)}
        </div>
        <div style="margin-top:20px;display:flex;justify-content:flex-end;break-inside:avoid;page-break-inside:avoid;">
          <div class="xy-seal-wrap">
            <img src="${stampUrl}" class="xy-seal-img" alt="医院业务专用章" />
            <div class="xy-seal-text">日　　期：${doctorDateText}</div>
          </div>
        </div>
      </div>
    `;

    return xiangyaWrapHtml('手术知情同意书', extraStyles, body);
  };

  const handlePrint = () => {
    // 给 body 加打印模式 class，用于隐藏外层 Layout 的侧边栏/顶部栏
    document.body.classList.add('consent-print-mode');
    const cleanup = (): void => {
      document.body.classList.remove('consent-print-mode');
    };
    // 等待字体加载后打印
    const fontReady = document.fonts?.ready ?? Promise.resolve();
    fontReady
      .catch(() => undefined)
      .finally(() => {
        requestAnimationFrame(() => {
          try {
            window.print();
          } catch (err: unknown) {
            logger.error('知情同意书打印失败', err);
          }
          const handleAfterPrint = (): void => {
            window.removeEventListener('afterprint', handleAfterPrint);
            cleanup();
          };
          window.addEventListener('afterprint', handleAfterPrint);
          setTimeout(() => {
            window.removeEventListener('afterprint', handleAfterPrint);
            cleanup();
          }, 1500);
        });
      });
  };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setSurgeonName(person.name);
    setDoctorSigned(true);
  };

  const handleSeniorDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setSeniorDoctorName(person.name);
    setSeniorDoctorSigned(true);
  };

  const handleSave = () => {
    try {
      const data = {
        selectedPatientId, patientName, patientGender, patientAge, department, ward, bedNo, patientNo,
        surgeries, surgeryGrade, surgeryIcd9, anesthesia, selectedRisks, otherRisks,
        alternative, consentOpinion, patientSignature, patientSigUrl, familySignature, familySigUrl, familyRelation,
        familySignDate,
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
          @page { size: A4 portrait; margin: 15mm; }
          html, body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* 打印模式下：隐藏 Hospital Layout 的侧边栏 */
          body.consent-print-mode .hospital-layout > aside {
            display: none !important;
          }
          /* 隐藏主内容区的顶部栏（保留 Outlet 内容） */
          body.consent-print-mode .hospital-layout > .flex-1 > header,
          body.consent-print-mode .hospital-layout > .flex-1 > .h-14,
          body.consent-print-mode .hospital-layout > .flex-1 > div:first-of-type {
            display: none !important;
          }
          /* 主内容区撑满、去掉滚动和背景 */
          body.consent-print-mode .hospital-layout {
            display: block !important;
            height: auto !important;
            overflow: visible !important;
            background: #fff !important;
          }
          body.consent-print-mode .hospital-layout > .flex-1 {
            display: block !important;
            overflow: visible !important;
            height: auto !important;
          }
          body.consent-print-mode .hospital-layout > .flex-1 > main,
          body.consent-print-mode .hospital-layout > .flex-1 > .overflow-auto {
            overflow: visible !important;
            height: auto !important;
            padding: 0 !important;
          }
          /* 页面内非打印内容隐藏 */
          .consent-surgery-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 auto !important;
            box-shadow: none !important;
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
            page-break-inside: auto;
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
             margin: 15mm;
           }
           [data-seal-area],
           .seal-area,
           [data-print-content] .seal-date-wrap {
             break-inside: avoid;
             page-break-inside: auto;
             overflow: visible !important;
           }
           [data-print-content] .card,
           [data-print-content] .card-content,
           [data-print-content] .overflow-hidden {
             overflow: visible !important;
           }
            .print-header {
             text-align: center !important;
             margin-bottom: 16px !important;
             padding-bottom: 12px !important;
             border-bottom: 2px solid #334155 !important;
           }
        }
      `}</style>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0 print:hidden">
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
         <div className="flex items-center gap-2 flex-wrap justify-end">
           <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight w-full md:w-auto md:max-w-[200px]">
              打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
           </div>
           <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
           <Button variant="outline" onClick={handleExportImage}>
             <ImageIcon className="w-4 h-4 mr-1" />
             导出图片
           </Button>
           <Button variant="outline" onClick={handleExportTemplate}>
             <FileText className="w-4 h-4 mr-1" />
             导出模板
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
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <span className="text-sm font-medium text-slate-600 flex-shrink-0">当前患者：</span>
        <div className="w-full sm:w-72 flex-1 max-w-md">
          <PatientSelect
            value={selectedPatientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

      {/* A4 纸张：手术知情同意书 */}
      <div
        ref={printContentRef}
        className="mx-auto bg-white border border-slate-300 shadow-sm print:border-0 print:shadow-none"
        data-print-content
        style={{
          width: '210mm',
          maxWidth: '100%',
          minHeight: '297mm',
          padding: '15mm 18mm',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        {/* 页眉：院徽 + 中英文院名 + 主标题 + 横线 + 患者信息（右上） */}
        <div className="print-header relative mb-4 pb-3 border-b-2 border-slate-700">
          <div className="flex items-center justify-center gap-[6px] w-full relative">
            <Image
              src={nailongEmblem}
              alt="院徽"
              className="rounded-full object-cover flex-shrink-0 block"
              style={{ width: '67px', height: '67px', minWidth: '67px', minHeight: '67px' }}
            />
            <div
              className="flex flex-col items-stretch justify-center flex-shrink-0"
              style={{ width: `${Math.max(280, hospitalName.length * 24 + 24)}px`, minWidth: `${Math.max(280, hospitalName.length * 24 + 24)}px` }}
            >
              <div
                className="font-bold text-black"
                style={{
                  fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
                  fontSize: '24px',
                  letterSpacing: '2px',
                  lineHeight: 1.25,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  height: '30px',
                }}
              >
                {hospitalName}
              </div>
              <div
                className="text-black"
                style={{
                  fontFamily: "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
                  fontSize: '13px',
                  fontWeight: 600,
                  fontStyle: 'italic',
                  letterSpacing: '1.5px',
                  wordSpacing: '0.18em',
                  lineHeight: 1.25,
                  marginTop: '1px',
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  textJustify: 'inter-word',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  height: '18px',
                }}
              >
                {hospitalEnName}
              </div>
            </div>
          </div>
          {/* 主标题：中英文院名下方、横线上方 */}
          <div className="text-center mt-2">
            <h1
              className="font-bold text-black inline-block"
              style={{
                fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
                fontSize: '20px',
                letterSpacing: '4px',
                lineHeight: 1.3,
              }}
            >
              手术知情同意书
            </h1>
          </div>
        </div>

        {/* 患者信息栏（横线下方，两行横排分散对齐） */}
        <div
          className="mb-4"
          style={{
            width: '100%',
            fontSize: '12.5px',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', flexWrap: 'nowrap' }}>
            <span style={{ whiteSpace: 'nowrap' }}>姓名：{patientName || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>性别：{patientGender || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>年龄：{patientAge ? `${patientAge}岁` : '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>科室：{department || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>病区：{ward || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>床号：{bedNo || '—'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', marginTop: '2px', flexWrap: 'nowrap' }}>
            <span style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(patientNo)}：{patientNo || '—'}</span>
            <span style={{ whiteSpace: 'nowrap', flex: 1, textAlign: 'right' }}>术前诊断：{preDiagnosisItems.length > 0 ? preDiagnosisItems.map((d: DiagnosisOption) => d.name).join('、') : '—'}</span>
          </div>
        </div>

        {/* 患者基本信息（编辑区，仅页内编辑时显示，打印/导出时隐藏） */}
              <div className="border border-slate-300 rounded-lg p-4 mb-6 bg-slate-50 print:hidden">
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
                    <div className="flex-1 min-w-0">
                      <DepartmentSelect
                        value={selectedDeptId}
                        onChange={handleDepartmentChange}
                        placeholder="请选择科室"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">病区：</span>
                    <div className="flex-1 min-w-0">
                      <SearchableSelect<{ id: string; name: string }>
                        items={wardOptions}
                        value={ward}
                        onChange={(item) => {
                          const w = item as { id: string; name: string } | null;
                          handleWardChange(w?.name || '');
                        }}
                        searchKeys={['name']}
                        labelKey="name"
                        valueKey="name"
                        placeholder={department ? '请选择病区' : '请先选择科室'}
                        allowCreate
                        onCreate={(kw) => {
                          handleWardChange(kw);
                        }}
                        disabled={!department}
                        width="100%"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">床号：</span>
                    <div className="flex-1 min-w-0">
                      <BedSelect
                        value={selectedBedId}
                        onChange={handleBedChange}
                        department={department || undefined}
                        ward={ward || undefined}
                        placeholder={ward ? '请选择床位' : '请先选择病区'}
                        disabled={!ward}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500 flex-shrink-0">{getPatientNoLabel(patientNo)}：</span>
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
                    renderItem={(item: DiagnosisOption, _selected: boolean) => (
                      <span className="text-sm font-medium text-slate-800 line-clamp-2 leading-snug">
                        {item.name}
                      </span>
                    )}
                  />
                </div>
                <div className="hidden print:block text-sm text-slate-800 min-h-[24px] leading-relaxed">
                  {preDiagnosisItems.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', lineHeight: '1.8' }}>
                      {mergeDiagnosisSubcategories(preDiagnosisItems).map((d: DiagnosisOption, i: number) => (
                        <div key={d.key} style={{ flex: '1 1 calc(50% - 12px)', minWidth: 0 }}>
                          {i + 1}. {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    FULL_WIDTH_SPACES
                  )}
                </div>
              </div>

              {/* 拟施手术 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  拟施手术名称
                </label>
                <div className="space-y-2">
                  {surgeries.map((surgery: string, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={surgery}
                        onChange={(e) => handleSurgeryChange(index, e.target.value)}
                        onFocus={() => {
                          setSurgeryPickerTargetIndex(index);
                          setSurgeryPickerOpen(true);
                        }}
                        onClick={() => {
                          setSurgeryPickerTargetIndex(index);
                          setSurgeryPickerOpen(true);
                        }}
                        className="text-sm cursor-pointer flex-1"
                        placeholder="点击选择手术名称"
                        readOnly
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveSurgery(index)}
                        disabled={surgeries.length <= 1}
                        className="h-9 w-9 flex-shrink-0"
                        aria-label="删除手术"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddSurgery}
                  className="mt-2 text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  添加手术
                </Button>

              </div>
              <div className="hidden print:block text-sm text-slate-800 p-2 border-b border-slate-200 mb-5">
                {surgeryDisplayText || '__________'}
              </div>

              {/* 手术分级 */}
              <div className="mb-5">
                <label className="text-sm font-bold text-slate-700 mb-2 block">
                  手术分级
                </label>
                <Select value={surgeryGrade} onValueChange={setSurgeryGrade}>
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder="请选择手术分级" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="一级手术">一级手术</SelectItem>
                    <SelectItem value="二级手术">二级手术</SelectItem>
                    <SelectItem value="三级手术">三级手术</SelectItem>
                    <SelectItem value="四级手术">四级手术</SelectItem>
                  </SelectContent>
                </Select>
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
                <p className="text-xs text-slate-500 mb-3 text-left">
                  医生已向我详细告知以下手术风险，我已充分理解：
                </p>
                <div className="border border-slate-200 rounded-lg p-4 bg-amber-50/30 space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                  <p className="text-sm text-slate-700 mb-3 leading-relaxed text-left">
                    我已详细了解上述病情、手术方案、麻醉方式、手术风险及替代治疗方案。
                    经慎重考虑，我<span className="font-bold text-blue-600">（同意 / 不同意）</span>接受手术治疗。
                    我理解手术过程中可能出现各种情况，如遇紧急情况或术前未预料到的情况，
                    我授权医生根据具体情况调整手术方案。我愿意承担相应的风险和后果。
                  </p>
                  <RadioGroup
                    value={consentOpinion}
                    onValueChange={(v) => setConsentOpinion(v as typeof consentOpinion)}
                    className="flex gap-4 sm:gap-6 flex-wrap"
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
                   <div className={`grid grid-cols-1 gap-4 ${familyRelation === '本人' ? 'md:grid-cols-1' : 'md:grid-cols-2'}`}>
                     {/* 患者签字 */}
                     <div className="flex flex-col">
                       <div className="flex items-end gap-2">
                         <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">患者签名：</span>
                         <Input
                           value={patientSignature}
                           onChange={(e) => setPatientSignature(e.target.value)}
                           className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                           placeholder="请输入患者签名"
                         />
                       </div>
                     </div>
                     {/* 家属签字 */}
                     {familyRelation !== '本人' && (
                       <div className="flex flex-col">
                         <div className="flex items-end gap-2">
                           <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0 w-20 text-right pb-0.5">家属签名：</span>
                           <Input
                             value={familySignature}
                             onChange={(e) => setFamilySignature(e.target.value)}
                             className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                             placeholder="请输入家属签名"
                           />
                         </div>
                         <div className="flex items-center gap-2 flex-wrap ml-24 mt-1">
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
                           <span className="text-xs text-slate-600">与患者关系</span>
                         </div>
                         {familyRelation !== '本人' && (
                           <div className="ml-24 mt-2">
                             <label className="text-xs text-slate-600 mb-1 block">签字日期</label>
                             <input
                               type="datetime-local"
                               value={familySignDate ? familySignDate.replace(' ', 'T') : ''}
                               onChange={(e) => {
                                 const v = e.target.value;
                                 if (v) {
                                   const mt = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
                                   if (mt) setFamilySignDate(`${mt[1]}-${mt[2]}-${mt[3]} ${mt[4]}:${mt[5]}`);
                                 } else {
                                   setFamilySignDate('');
                                 }
                               }}
                               className="text-sm w-44 h-8 px-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500"
                             />
                           </div>
                         )}
                       </div>
                     )}
                   </div>

                  {/* 医师签名 */}
                  <div className="mt-4 pt-3 border-t border-dashed border-slate-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                         <SignatureSelect
                           role="doctor"
                           value={surgeonName}
                           editable
                           variant="text"
                           onSelect={handleDoctorSelect}
                           onRevoke={() => setDoctorSigned(false)}
                           label="经治医师签名"
                           width={140}
                         />
                       </div>
                       <div>
                         <SignatureSelect
                           role="doctor"
                           value={seniorDoctorName}
                           editable
                           variant="text"
                           onSelect={handleSeniorDoctorSelect}
                           onRevoke={() => setSeniorDoctorSigned(false)}
                           label="上级医师签名"
                           width={140}
                         />
                       </div>
                    </div>
                      <div 
                        className="text-right mt-2 flex items-end justify-end"
                        style={{ breakInside: 'avoid', pageBreakInside: 'avoid', overflow: 'visible' }}
                      >
                         <div className="relative inline-block px-4 text-center" style={{ minWidth: '240px', padding: '4mm 0', breakInside: 'avoid', pageBreakInside: 'avoid', overflow: 'visible' }}>
                          <label className="relative z-10 text-sm text-slate-600 mb-1 block text-left">
                            <Calendar className="w-3.5 h-3.5 inline mr-1" />
                            日期时间
                          </label>
                          <input
                            type="datetime-local"
                            value={consentDate ? consentDate.replace(' ', 'T') : ''}
                            onChange={(e) => {
                              const v = e.target.value;
                              if (v) {
                                const mt = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
                                if (mt) setConsentDate(`${mt[1]}-${mt[2]}-${mt[3]} ${mt[4]}:${mt[5]}`);
                              } else {
                                setConsentDate('');
                              }
                            }}
                            className="relative z-10 text-sm w-44 h-8 px-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500"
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
      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={(items: SurgeryEntry[]) => {
          if (items.length > 0) {
            // 追加到 surgeries 数组末尾，去重
            setSurgeries((prev) => {
              const existing = new Set(prev.filter((s: string) => s.trim()));
              const toAdd = items
                .map((it: SurgeryEntry) => it.name)
                .filter((n: string) => !existing.has(n));
              // 保留原有的空行结构，追加新项到末尾，空行放最后
              const nonEmpty = prev.filter((s: string) => s.trim());
              const hasEmpty = prev.some((s: string) => !s.trim());
              return [...nonEmpty, ...toAdd, ...(hasEmpty ? [''] : [])];
            });
            // ICD-9 编码取第一个选中手术的编码
            const firstItem = items[0];
            if (firstItem?.code) {
              setSurgeryIcd9(firstItem.code);
            }
            setSurgeryGrade('');
          }
        }}
        title="选择手术"
        mode="multiple"
        defaultSystem="icd9cm3"
      />

      {/* 离屏 A4 正式文书预览区（用于导出图片） */}
      <div
        id="surgery-consent-print-area"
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
            手术知情同意书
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
            <div>姓名：{patientName}</div>
            <div>性别：{patientGender}</div>
            <div>年龄：{patientAge}岁</div>
            <div>科室：{department}</div>
            <div>床号：{bedNo}</div>
            <div>{getPatientNoLabel(patientNo)}：{patientNo}</div>
          </div>
        </div>

        {/* 术前诊断 */}
        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>术前诊断：</span>
        </div>
        {mergeDiagnosisSubcategories(preDiagnosisItems).length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', lineHeight: 1.8, marginBottom: '12px' }}>
            {mergeDiagnosisSubcategories(preDiagnosisItems).map((d: DiagnosisOption, i: number) => (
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
          {surgeryDisplayText || '—'}
        </div>
        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>手术分级：</span>
          {surgeryGrade || '—'}
        </div>
        <div style={{ margin: '6px 0' }}>
          <span style={{ fontWeight: 'bold' }}>麻醉方式：</span>
          {anesthesia || '—'}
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
          手术风险及可能发生的并发症
        </div>
        <ul
          style={{
            margin: '8px 0',
            paddingLeft: '20px',
            columnCount: 2,
            columnGap: '24px',
            textAlign: 'left',
          }}
        >
          {selectedRisks.length > 0
            ? selectedRisks.map((id: string) => {
                const risk = SURGERY_RISKS.find((o) => o.id === id);
                return risk ? (
                  <li key={id} style={{ margin: '4px 0', breakInside: 'avoid' }}>
                    {risk.name}
                  </li>
                ) : null;
              })
            : null}
          {otherRisks && (
            <li style={{ margin: '4px 0', breakInside: 'avoid' }}>{otherRisks}</li>
          )}
        </ul>

        {/* 替代方案 */}
        <div
          style={{
            fontWeight: 'bold',
            fontSize: '16px',
            margin: '16px 0 8px',
            borderBottom: '1px solid #ccc',
            paddingBottom: '4px',
          }}
        >
          替代治疗方案
        </div>
        <div style={{ whiteSpace: 'pre-wrap', textAlign: 'left' }}>
          {alternative || '药物保守治疗、介入治疗等，具体根据病情选择'}
        </div>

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
        <div style={{ textAlign: 'left' }}>
          {consentOpinion === 'agree'
            ? '我已详细阅读并理解以上内容，自愿同意手术。'
            : '我已详细阅读并理解以上内容，不同意手术。'}
        </div>

        {/* 签字区 */}
        <div
          style={{
            marginTop: '30px',
            display: 'flex',
            justifyContent: familyRelation === '本人' ? 'center' : 'space-between',
            gap: '40px',
          }}
        >
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', width: '100%' }}>
              <div style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0, paddingBottom: '2px', lineHeight: 1 }}>
                患者签名：
              </div>
              <div
                style={{
                  width: '150px',
                  flexShrink: 0,
                  borderBottom: '1px solid #000',
                  minHeight: '44px',
                  position: 'relative',
                  overflow: 'visible',
                }}
              >
                {patientSigUrl ? (
                  <Image
                    src={patientSigUrl}
                    alt="患者签名"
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
                ) : patientSignature ? (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '2px',
                      left: '8px',
                      fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                      fontSize: '20px',
                      color: '#000',
                    }}
                  >
                    {patientSignature}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {familyRelation !== '本人' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', width: '100%' }}>
                <div style={{ fontSize: '14px', whiteSpace: 'nowrap', flexShrink: 0, paddingBottom: '2px', lineHeight: 1 }}>
                  家属签名：
                </div>
                <div
                  style={{
                    width: '150px',
                    flexShrink: 0,
                    borderBottom: '1px solid #000',
                    minHeight: '44px',
                    position: 'relative',
                    overflow: 'visible',
                  }}
                >
                  {familySigUrl ? (
                    <Image
                      src={familySigUrl}
                      alt="家属签名"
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
                ) : familySignature ? (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '2px',
                        left: '8px',
                        fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                        fontSize: '20px',
                        color: '#000',
                      }}
                    >
                      {familySignature}
                    </span>
                  ) : null}
                </div>
              </div>
              <div style={{ fontSize: '12px', marginTop: '6px', lineHeight: 1.4, marginLeft: '72px' }}>
                与患者关系：{familyRelation || '______'}
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            marginTop: '16px',
            borderTop: '1px dashed #ccc',
            paddingTop: '16px',
            display: 'flex',
            gap: '40px',
          }}
        >
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '14px', marginBottom: '4px', lineHeight: 1.4 }}>经治医师签名：</div>
            <div
              style={{
                width: '150px',
                flexShrink: 0,
                borderBottom: '1px solid #000',
                minHeight: '44px',
                position: 'relative',
                overflow: 'visible',
              }}
            >
              {doctorSigned && (
                <Image
                  src={getSignatureByName(surgeonName, 'doctor')}
                  alt="经治医师签名"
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
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '14px', marginBottom: '4px', lineHeight: 1.4 }}>上级医师签名：</div>
            <div
              style={{
                width: '150px',
                flexShrink: 0,
                borderBottom: '1px solid #000',
                minHeight: '44px',
                position: 'relative',
                overflow: 'visible',
              }}
            >
              {seniorDoctorSigned && (
                <Image
                  src={getSignatureByName(seniorDoctorName, 'doctor')}
                  alt="上级医师签名"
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
            </div>
          </div>
        </div>

        {/* 公章+日期 */}
        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'flex-end',
            breakInside: 'avoid',
            pageBreakInside: 'avoid',
            overflow: 'visible',
            position: 'relative',
          }}
          data-seal-area="true"
        >
          <div
            style={{
              position: 'relative',
              display: 'inline-block',
              minWidth: '60mm',
              textAlign: 'center',
              padding: '8mm 4mm 6mm',
              breakInside: 'avoid',
              pageBreakInside: 'avoid',
              overflow: 'visible',
            }}
          >
            <Image
              src={hospitalStampImg}
              alt="医院业务专用章"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: '50mm',
                height: '50mm',
                zIndex: 0,
                opacity: 0.9,
                pointerEvents: 'none',
                objectFit: 'contain',
              }}
            />
            <div style={{ position: 'relative', zIndex: 1, fontSize: '14px', lineHeight: 1.4 }}>
              日　　期：{consentDate || new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
