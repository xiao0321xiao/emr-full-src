// 知情同意书系列改造参考（其他页可同模式）：
import { formatAge } from '@shared/utils/age';
// - ConsentSpecialPage / ConsentNarcoticsPage / ConsentCriticalPage / ConsentSelfPayPage / ConsentInvoluntaryPage
//   1. 科室 Input → DepartmentSelect (selectors/)
//   2. 床号 Input → BedSelect (selectors/)
//   3. 主治医师选择 → DoctorSelect (selectors/) 联动职称
//   4. 患者选择如未用 selectors/PatientSelect 也一并替换
import { useState, useEffect, useMemo, useRef } from 'react';
import { getPatientNoLabel, formatPatientLine, resolvePatientDisplayNo } from '@client/src/utils/patient-info';
import { getPatientStayInfo, hydratePatientStayInfo } from '@client/src/utils/patient-stay-info';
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
  Image as ImageIcon,
  FileText,
  Edit3,
  Eye,
  X,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { saveDocRecord, listLocalDocRecords } from '@client/src/utils/doc-storage';
import { listDocRecords } from '@client/src/api/emr-docs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import DocumentPrintHeader from '@client/src/components/print/DocumentPrintHeader';
import { Input } from '@client/src/components/ui/input';
import { DatePicker } from '@client/src/components/ui/date-picker';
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
import { ConsentPatientInfoBar } from './components/ConsentPatientInfoBar';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import { printDocument } from './utils/print-utils';
import ConsentAiFillButton from './components/ConsentAiFillButton';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { DepartmentSelect, BedSelect } from '@client/src/components/selectors';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import SearchableSelect from '@client/src/components/SearchableSelect';
import SurgeryPicker from '@client/src/components/SurgeryPicker';
import { generateWardName } from '@client/src/utils/ward-name';
import { getIcd10Entries, loadIcd10, type IcdEntry, formatDiagnosisDualCode, lookupIcd11ByName } from '@client/src/data/icd-search';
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
const CONSENT_HISTORY_KEY = 'consent_surgery_history_v1';

type ConsentHistoryCacheItem = {
  id: string;
  savedAt: string;
  patientId: string;
  patientName: string;
  surgery: string;
  data: Record<string, any>;
};

/** 统一按本机时区显示保存时间，避免 UTC 串直接截断导致少 8 小时。 */
function formatConsentTime(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 19).replace('T', ' ');
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 取本机当天日期（YYYY-MM-DD）。不能用 toISOString，凌晨会退回前一天。 */
function todayLocalDate(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 读取本机同意书历史快照。云端/本地 API 都失败时，这里仍能保证“保存过就一定看得到”。 */
function readConsentHistoryCache(): ConsentHistoryCacheItem[] {
  try {
    const raw = localStorage.getItem(CONSENT_HISTORY_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((it) => it && it.data) : [];
  } catch {
    return [];
  }
}

function writeConsentHistoryCache(items: ConsentHistoryCacheItem[]): void {
  try {
    localStorage.setItem(CONSENT_HISTORY_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {
    // localStorage 满时忽略，不影响保存主流程
  }
}

function pushConsentHistoryCache(data: Record<string, any>, savedAt: string): ConsentHistoryCacheItem {
  const item: ConsentHistoryCacheItem = {
    id: `consent_cache_${Date.now()}`,
    savedAt,
    patientId: String(data.selectedPatientId || ''),
    patientName: String(data.patientName || ''),
    surgery: (Array.isArray(data.surgeries) ? data.surgeries : []).filter(Boolean).join('、'),
    data,
  };
  const all = readConsentHistoryCache();
  // 同一患者同一手术反复保存时，只有“正文完全一样”的那一份才覆盖（更新保存时间），
  // 不能按天覆盖：同一天改内容再保存多次，旧版本必须留在历史里，否则用户会觉得记录丢了。
  const bodyKey = JSON.stringify(data).slice(0, 160);
  const rest = all.filter(
    (it) =>
      `${it.patientId}|${it.surgery}|${JSON.stringify(it.data || {}).slice(0, 160)}` !==
      `${item.patientId}|${item.surgery}|${bodyKey}`,
  );
  writeConsentHistoryCache([item, ...rest]);
  return item;
}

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
  const [editOpen, setEditOpen] = useState(true);
  const [viewOpen, setViewOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<Array<{ id: string; savedAt: string; patientId: string; patientName: string; surgery: string; data: Record<string, any> }>>([]);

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
  // ICD-10 为懒加载：mount 时预加载，完成后重算诊断选项，否则下拉库为空
  const [icd10Loaded, setIcd10Loaded] = useState(false);

  useEffect(() => {
    loadIcd10()
      .then(() => setIcd10Loaded(true))
      .catch(() => setIcd10Loaded(true));
  }, []);

  const allDiagnosisOptions = useMemo(() => {
    // ICD 库里同一诊断名可能有多个编码/重复条目，下拉只保留一个，
    // 否则选一次会冒出两个同名标签，删一个又会把同 key 的全部删掉。
    const nameKey = (name: string) => String(name || '').replace(/\s+/g, '').trim();
    const byName = new Map<string, DiagnosisOption>();
    for (const c of customDiagnoses) {
      const nk = nameKey(c.name);
      if (nk && !byName.has(nk)) byName.set(nk, c);
    }
    for (const entry of getIcd10Entries() as IcdEntry[]) {
      const nk = nameKey(entry.name);
      if (!nk || byName.has(nk)) continue;
      byName.set(nk, { key: entry.key, name: entry.name, code: entry.code });
    }
    return Array.from(byName.values());
  }, [customDiagnoses, icd10Loaded]);
  const [surgeries, setSurgeries] = useState<string[]>(['']);
  const [surgeryGrade, setSurgeryGrade] = useState('');
  const [surgeryIcd9, setSurgeryIcd9] = useState('');
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryPickerTargetIndex, setSurgeryPickerTargetIndex] = useState<number>(0);
  const [anesthesia, setAnesthesia] = useState('');
  const [selectedRisks, setSelectedRisks] = useState<string[]>([]);
  const [otherRisks, setOtherRisks] = useState('');
  const [alternative, setAlternative] = useState('');
  const [consentOpinion, setConsentOpinion] = useState<string>('');
  const [patientSignature, setPatientSignature] = useState('');
  const [patientSigUrl, setPatientSigUrl] = useState('');
  const [familySignature, setFamilySignature] = useState('');
  const [familySigUrl, setFamilySigUrl] = useState('');
  const [familyRelation, setFamilyRelation] = useState('');
  const [familySignDate, setFamilySignDate] = useState('');
  const [consentDate, setConsentDate] = useState('');
  const [surgeonName, setSurgeonName] = useState('乐可');
  const [doctorSigned, setDoctorSigned] = useState(false);
  const [seniorDoctorName, setSeniorDoctorName] = useState('');
  const [seniorDoctorSigned, setSeniorDoctorSigned] = useState(false);
  const hydratedRef = useRef(false);
  const patientReqRef = useRef(0);

  const SIGNATURE_RELATIONS = [
    '本人', '配偶', '父母', '子女', '兄弟姐妹',
    '祖父母', '外祖父母', '孙辈', '其他亲属',
    '法定代理人', '监护人', '代办人', '其他',
  ];

  useEffect(() => {
    try {
      const saved = localStorage.getItem('consent_surgery_data');
      if (!saved) return;
      const data = JSON.parse(saved);
      if (!data.selectedPatientId) {
        localStorage.removeItem('consent_surgery_data');
        return;
      }
      setSelectedPatientId(data.selectedPatientId ?? '');
      setSelectedDeptId(data.selectedDeptId ?? '');
      setSelectedBedId(data.selectedBedId ?? '');
      if (Array.isArray(data.wardOptions)) setWardOptions(data.wardOptions);
      setPatientName(data.patientName ?? '');
      setPatientGender(data.patientGender ?? '');
      setPatientAge(data.patientAge ?? '');
      setDepartment(data.department ?? '');
      setWard(data.ward ?? '');
      setBedNo(data.bedNo ?? '');
      setPatientNo(data.patientNo ?? '');
      if (Array.isArray(data.surgeries) && data.surgeries.length) {
        setSurgeries(data.surgeries);
      } else if (data.surgeryName) {
        setSurgeries([data.surgeryName]);
      }
      setSurgeryGrade(data.surgeryGrade ?? '');
      setSurgeryIcd9(data.surgeryIcd9 ?? '');
      setAnesthesia(data.anesthesia ?? '');
      if (Array.isArray(data.selectedRisks)) setSelectedRisks(data.selectedRisks);
      setOtherRisks(data.otherRisks ?? '');
      setAlternative(data.alternative ?? '');
      setConsentOpinion(data.consentOpinion ?? '');
      setPatientSignature(data.patientSignature ?? '');
      setPatientSigUrl(data.patientSigUrl ?? '');
      setFamilySignature(data.familySignature ?? '');
      setFamilySigUrl(data.familySigUrl ?? '');
      setFamilyRelation(data.familyRelation ?? '');
      setFamilySignDate(data.familySignDate ?? '');
      setConsentDate(data.consentDate ?? '');
      setSurgeonName(data.surgeonName ?? '');
      setDoctorSigned(Boolean(data.doctorSigned));
      setSeniorDoctorName(data.seniorDoctorName ?? '');
      setSeniorDoctorSigned(Boolean(data.seniorDoctorSigned));
      if (Array.isArray(data.preDiagnosisItems)) {
        const seen = new Set<string>();
        const unique = (data.preDiagnosisItems as DiagnosisOption[]).filter((it) => {
          const nk = String(it?.name || '').replace(/\s+/g, '').trim();
          if (!nk || seen.has(nk)) return false;
          seen.add(nk);
          return true;
        });
        setPreDiagnosisItems(unique);
      }
      if (Array.isArray(data.customDiagnoses)) setCustomDiagnoses(data.customDiagnoses);
    } catch {
      // ignore
    }
  }, []);

  // localStorage 持久化
  useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      return;
    }
    const data = {
      selectedPatientId,
      selectedDeptId,
      selectedBedId,
      wardOptions,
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
    selectedPatientId, selectedDeptId, selectedBedId, wardOptions, patientName, patientGender, patientAge, department, ward, bedNo, patientNo,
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
    const requestId = ++patientReqRef.current;
    if (!patient) {
      setSelectedPatientId('');
      setSelectedDeptId('');
      setSelectedBedId('');
      setWardOptions([]);
      setPatientName('');
      setPatientGender('');
      setPatientAge('');
      setDepartment('');
      setWard('');
      setBedNo('');
      setPatientNo('');
      setPreDiagnosisItems([]);
      setCustomDiagnoses([]);
      setSurgeries(['']);
      setSurgeryGrade('');
      setSurgeryIcd9('');
      setAnesthesia('');
      setSelectedRisks([]);
      setOtherRisks('');
      setAlternative('');
      setConsentOpinion('');
      setPatientSignature('');
      setPatientSigUrl('');
      setFamilySignature('');
      setFamilySigUrl('');
      setFamilyRelation('');
      setFamilySignDate('');
      setConsentDate('');
      setSurgeonName('');
      setDoctorSigned(false);
      setSeniorDoctorName('');
      setSeniorDoctorSigned(false);
      return;
    }
    const stay = getPatientStayInfo(patient.id);
    const rawDept = String(patient.department || stay.department || '').trim();
    const matchedDept = rawDept
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.id === rawDept ||
            d.name === rawDept ||
            d.name.includes(rawDept) ||
            rawDept.includes(d.name),
        )
      : null;
    const deptName = matchedDept?.name || stay.department || (rawDept.startsWith('dept') ? '' : rawDept);
    const wardName = patient.ward || stay.ward || '';
    const bedNoValue = patient.bedNo || stay.bedNo || '';
    setSelectedPatientId(patient.id);
    setPatientName(patient.name);
    setPatientGender(patient.gender);
    setPatientAge(String(patient.age));
    setDepartment(deptName);
    setWard(wardName);
    setBedNo(bedNoValue);
    setPatientNo(resolvePatientDisplayNo(patient));
    // 尝试匹配科室 ID（用于 DepartmentSelect 回显）
    setSelectedDeptId(matchedDept?.id || '');
    // 生成对应病区列表
    if (deptName) {
      const wards: { id: string; name: string }[] = [];
      for (let i = 1; i <= 5; i++) {
        const wardNameItem = generateWardName(deptName, i);
        wards.push({ id: `${deptName}-${i}`, name: wardNameItem });
      }
      setWardOptions(wards);
    } else {
      setWardOptions([]);
    }
    setSelectedBedId('');
    /* 有些患者主档只有姓名/性别/住院号（黄昕柔就是），科室/病区/床号只存在
       his_inpatients 住院记录里。缺任何一项时按患者 ID 反查并补齐，
       否则会看到“性别正确、科室病区床号全空”。 */
    if (!deptName || !wardName || !bedNoValue) {
      void hydratePatientStayInfo(patient.id).then((full) => {
        if (patientReqRef.current !== requestId) return;
        if (!deptName && full.department) {
          const hit = EXTRA_DEPARTMENTS.find(
            (d) => d.id === full.department || d.name === full.department,
          );
          setDepartment(full.department);
          setSelectedDeptId(hit?.id || '');
          const wards: { id: string; name: string }[] = [];
          for (let i = 1; i <= 5; i++) {
            const name = generateWardName(full.department, i);
            wards.push({ id: `${full.department}-${i}`, name });
          }
          setWardOptions(wards);
        }
        if (!wardName && full.ward) setWard(full.ward);
        if (!bedNoValue && full.bedNo) setBedNo(full.bedNo);
      });
    }
    const parsed = parseDiagnosisString(patient.diagnosis);
    setPreDiagnosisItems(parsed);
    setCustomDiagnoses(parsed);
    setSurgeries(['']);
    setSurgeryGrade('');
    setSurgeryIcd9('');
    setAnesthesia('');
    setSelectedRisks([]);
    setOtherRisks('');
    setAlternative('');
     setConsentOpinion('');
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
    if (!selectedPatientId) {
      setConsentDate('');
      return;
    }
    const dateStr = todayLocalDate();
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
    void handleSave();
    toast.success('手术同意书已提交');
  };

  const handleExportImage = () => {
    exportXiangyaImage(buildPrintHtml(), '手术知情同意书')
      .then(() => toast.success('导出图片成功'))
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
      consentOpinion: '',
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
      consentDate: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData), '手术知情同意书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch(() => { /* 错误已由 exportA4PagedImages 统一 toast */ });
  };

  interface SurgeryPrintData {
    selectedPatientId?: string;
    patientName: string;
    patientGender: string;
    patientAge: string;
    department: string;
    bedNo: string;
    patientNo: string;
    diagnosisItems: DiagnosisOption[];
    surgeryDisplayText: string;
    surgeryGrade: string;
    anesthesia: string;
    selectedRisks: string[];
    otherRisks: string;
    alternative: string;
    consentOpinion: string;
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
      selectedPatientId,
      patientName,
      patientGender,
      patientAge,
      department,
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
    const familyDateParts = d.familySignDate ? d.familySignDate.split('-') : [];
    const familyDateText = d.familySignDate
      ? `${familyDateParts[0] || '____'} 年 ${familyDateParts[1] || '__'} 月 ${familyDateParts[2] || '__'} 日`
      : '____年__月__日';
    const dateParts = d.consentDate ? d.consentDate.split('-') : [];
    const doctorDateText = d.consentDate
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
      /* 签名区与公章同页：公章绝对定位盖在医师签名右侧，避免公章把整块挤到第二页 */
      .xy-signature-block.print-signature-block {
        position: relative;
        margin-top: 4px;
        padding-right: 46mm;
        min-height: 0;
        page-break-inside: auto;
        break-inside: auto;
      }
      .xy-signature-row.print-signature-row {
        margin-bottom: 4px;
        page-break-inside: auto;
        break-inside: auto;
      }
      .xy-seal-wrap {
        position: absolute;
        right: 2mm;
        bottom: 2mm;
        display: block;
        width: 42mm;
        min-width: 42mm;
        text-align: center;
        padding: 0;
        break-inside: avoid;
        page-break-inside: avoid;
        overflow: visible;
      }
      .xy-seal-img {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 42mm;
        height: 42mm;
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
      /* 同意书签名区：压成紧凑的两列网格，避免整块被 40px 行高和空白列撑到第二页 */
      .consent-sign-grid {
        display: flex;
        gap: 20px;
        margin: 0 0 3px;
      }
      .consent-sign-cell {
        flex: 1;
        display: flex;
        align-items: baseline;
        min-width: 0;
      }
      .consent-sign-line {
        flex: 1;
        min-width: 0;
        min-height: 26px;
        margin-left: 4px;
        border-bottom: 1px solid #000;
        display: flex;
        align-items: center;
      }
      .consent-doctor-row {
        display: flex;
        gap: 20px;
        margin-top: 3mm;
        position: relative;
        z-index: 1;
      }
      .consent-doctor-cell {
        flex: 1;
        display: flex;
        align-items: baseline;
        min-width: 0;
        position: relative;
        z-index: 2;
      }
      /* 医师签名与日期共用同一标签列，签名名与日期值从同一左起点开始，整体在一个方框内分散对齐 */
      .consent-doctor-row .xy-signature-label {
        flex: 0 0 7.4em;
        white-space: nowrap;
        text-align: left;
      }
      .consent-date-row .consent-sign-line {
        flex: 1;
        min-width: 0;
      }
      .consent-sign-divider {
        border-top: 1px dashed #999;
        margin: 2mm 0 0;
      }
      .consent-date-line {
        margin-top: 2mm;
        text-align: right;
        font-size: 14px;
        line-height: 1.4;
        font-family: 'SimSun', '宋体', serif;
      }
      .consent-seal-float {
        position: absolute;
        left: auto;
        right: 0mm;
        bottom: -4mm;
        width: 40mm;
        height: 40mm;
        z-index: 0;
        opacity: 0.8;
        pointer-events: none;
        object-fit: contain;
      }
    `;

    const stay = getPatientStayInfo(d.selectedPatientId);
    // 旧记录可能没存性别；同一患者时用当前表单回填，避免“性别：其他”打印为空
    const samePatient = !!d.selectedPatientId && d.selectedPatientId === selectedPatientId;
    const genderText =
      d.patientGender ||
      (d as any).gender ||
      (samePatient || !d.selectedPatientId ? patientGender : '');
    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, '手术知情同意书', 'SURGICAL CONSENT FORM')}
      ${xiangyaPatientInfoHtml({
        name: d.patientName || (samePatient ? patientName : ''),
        gender: genderText,
        age: d.patientAge,
        patientNo: d.patientNo,
        patientNoLabel: getPatientNoLabel(d.patientNo),
        department: d.department || stay.department,
        ward: d.ward || stay.ward,
        bedNo: d.bedNo || stay.bedNo,
        admissionDate: stay.admissionDate,
        dischargeDate: stay.dischargeDate,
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
        ${d.alternative || '—'}
      </div>

      <div class="xy-section-title">患者/家属意见</div>
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${d.consentOpinion === 'agree' ? '我已详细阅读并理解以上内容，自愿同意手术。' : d.consentOpinion === 'disagree' ? '我已详细阅读并理解以上内容，不同意手术。' : ''}
      </div>

      <div class="xy-signature-block print-signature-block">
        <div class="consent-sign-grid">
          <div class="consent-sign-cell">
            <span class="xy-signature-label print-signature-label">患者签名：</span>
            <span class="consent-sign-line">${patientSigHtml}</span>
          </div>
          ${showFamily ? `
          <div class="consent-sign-cell">
            <span class="xy-signature-label print-signature-label">家属签名：</span>
            <span class="consent-sign-line">${familySigHtml}</span>
          </div>
          ` : ''}
        </div>
        ${showFamily ? `
        <div class="consent-sign-grid">
          <div class="consent-sign-cell">
            <span class="xy-signature-label print-signature-label">与患者关系：</span>
            <span class="consent-sign-line"><span class="xy-date-inline print-date-inline">${d.familyRelation || ''}</span></span>
          </div>
          <div class="consent-sign-cell">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="consent-sign-line"><span class="xy-date-inline print-date-inline">${familyDateText}</span></span>
          </div>
        </div>
        ` : ''}
        <div class="consent-sign-divider"></div>
        <div class="consent-doctor-row">
          <div class="consent-doctor-cell">
            <span class="xy-signature-label print-signature-label">经治医师签名：</span>
            <span class="consent-sign-line">${surgeonSigUrl ? `<img src="${surgeonSigUrl}" class="xy-signature-img print-signature-img" alt="经治医师签名" style="max-height:32px;" />` : ''}</span>
          </div>
          <div class="consent-doctor-cell">
            <span class="xy-signature-label print-signature-label">上级医师签名：</span>
            <span class="consent-sign-line">${seniorSigUrl ? `<img src="${seniorSigUrl}" class="xy-signature-img print-signature-img" alt="上级医师签名" style="max-height:32px;" />` : ''}</span>
          </div>
        </div>
        <div class="consent-doctor-row consent-date-row">
          <div class="consent-doctor-cell">
            <span class="xy-signature-label print-signature-label">日　　期：</span>
            <span class="consent-sign-line"><span class="xy-date-inline print-date-inline">${doctorDateText}</span></span>
          </div>
        </div>
        <img src="${stampUrl}" class="consent-seal-float" alt="医院业务专用章" />
      </div>
    `;

    return xiangyaWrapHtml('手术知情同意书', extraStyles, body);
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '手术知情同意书');
  };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setSurgeonName(person.name);
    setDoctorSigned(true);
  };

  const handleSeniorDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setSeniorDoctorName(person.name);
    setSeniorDoctorSigned(true);
  };

  const [historyLoading, setHistoryLoading] = useState(false);

  const handleSave = async () => {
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
      const now = new Date().toISOString();
      // 本机历史快照先落盘：即使云端接口超时/断网，历史弹窗也一定有一条刚保存的记录。
      pushConsentHistoryCache(data, now);
      // 云端只做异步补写，不能反过来阻断“保存成功”和“打开历史”。
      // 之前这里 await saveDocRecord 一旦超时/报错就整段进 catch，历史弹窗不会打开，
      // 表现就是“明明点了保存，历史记录里什么都没有”。
      let cloudOk = true;
      try {
        // 云端补写设上限：接口卡住时不能把“保存”一直挂起，否则历史弹窗永远打不开。
        const saveTask = saveDocRecord({
          id: `doc_consent_surgery_${selectedPatientId}_${Date.now()}`,
          docId: 'consent_surgery',
          docName: '手术知情同意书',
          patientId: selectedPatientId,
          patientName,
          formData: { snapshot: JSON.stringify(data) },
          richHtml: buildPrintHtml(),
          doctorName: surgeonName,
          doctorSigned,
          status: 'saved',
          createdAt: now,
          updatedAt: now,
        });
        const timeoutTask = new Promise<'timeout'>((resolve) => {
          setTimeout(() => resolve('timeout'), 6000);
        });
        const saveResult = await Promise.race([saveTask, timeoutTask]);
        if (saveResult === 'timeout') {
          cloudOk = false;
          console.warn('手术同意书云端同步超时，本机历史已保留');
        }
      } catch (err) {
        cloudOk = false;
        console.warn('手术同意书云端同步失败，本机历史已保留', err);
      }
      toast.success(cloudOk ? '手术同意书已保存，已同步云端；正在打开历史记录供查看和打印' : '手术同意书已保存到本机；云端未同步，历史记录仍可查看和打印');
      // 无论云端是否成功，都打开历史，确保刚保存的这份一定看得到
      await openHistory();
    } catch {
      toast.error('保存失败');
      // 即使保存主流程异常，只要本机历史快照已写入，也要把历史弹窗打开，
      // 避免用户点过保存却完全看不到任何记录。
      await openHistory();
    }
  };

  const openHistory = async () => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    // 先用本机历史快照把弹窗内容撑起来，云端请求慢也不会出现“空白/没有历史”。
    // 只展示当前患者（以及未绑定患者的历史记录），不能把别的患者同意书混进来。
    const cached = readConsentHistoryCache();
    const belongsToCurrent = (it: ConsentHistoryCacheItem) => {
      // 患者 ID 是唯一可靠的归属。同名患者可能存在于两条主档，按姓名匹配会把别人的同意书混进来。
      if (selectedPatientId) return it.patientId === selectedPatientId;
      if (patientName) return it.patientName === patientName;
      return !it.patientId && !it.patientName;
    };
    if (cached.length > 0) {
      const sortedCache = cached
        .filter(belongsToCurrent)
        .sort((a, b) => String(b.savedAt || '').localeCompare(String(a.savedAt || '')));
      setHistoryItems(sortedCache);
    }
    try {
      // 不再要求先选患者：即便 patientId 为空或与历史记录里的 ID 不一致，也要能打开历史。
      const localItems = listLocalDocRecords({ docId: 'consent_surgery' });
      let cloudItems: any[] = [];
      try {
        // 不按 patientId 过滤，先取回全部手术同意书，再在前端按患者 ID/姓名匹配，
        // 避免患者主档 ID 与文书落库 ID 不一致时历史永远为空。
        // 云端列表设上限，接口卡住时本机快照已在上方渲染，不能让弹窗一直转圈。
        const listTask = listDocRecords({});
        const listTimeout = new Promise<null>((resolve) => {
          setTimeout(() => resolve(null), 6000);
        });
        const res = await Promise.race([listTask, listTimeout]);
        const rawItems = Array.isArray(res) ? res : (res?.items || []);
        cloudItems = rawItems.filter((it: any) => String(it?.docId || it?.doc_id || '') === 'consent_surgery');
      } catch {
        cloudItems = [];
      }
      const merged = new Map<string, ConsentHistoryCacheItem>();
      for (const it of cached) merged.set(`cache:${it.id}`, it);
      for (const it of [...cloudItems, ...localItems]) {
        let snapshot: Record<string, any> = {};
        try {
          const raw = it.formData?.snapshot;
          snapshot = raw ? JSON.parse(String(raw)) : {};
        } catch {
          snapshot = {};
        }
        const id = String(it.id || '');
        if (!id) continue;
        merged.set(id, {
          id,
          savedAt: it.updatedAt || it.createdAt || '',
          patientId: String(it.patientId || it.patient_id || ''),
          patientName: String(it.patientName || it.patient_name || ''),
          surgery: (Array.isArray(snapshot.surgeries) ? snapshot.surgeries : []).filter(Boolean).join('、'),
          data: snapshot,
        });
      }
      let items = Array.from(merged.values());
      // 同一次保存会同时产生“本机快照”和“本机文书记录”，两条内容一致但 id 不同；
      // 按 患者+手术+保存分钟 合并，避免历史里一次保存出现两条一模一样的记录。
      const deduped = new Map<string, ConsentHistoryCacheItem>();
      for (const it of items) {
        // 同一分钟内可能连续保存两次，不能只按分钟合并，否则历史里会少一次。
      // 改成「患者 + 手术 + 表单正文指纹」，只有同一次保存的本机/云端两份才合并。
      const bodyKey = JSON.stringify(it.data || {}).slice(0, 160);
      const key = bodyKey
        ? `${it.patientId}|${it.surgery}|${bodyKey}`
        : `${it.patientId}|${it.surgery}|${String(it.savedAt || '').slice(0, 16)}`;
        const prev = deduped.get(key);
        if (!prev || String(prev.id).startsWith('consent_cache_')) deduped.set(key, it);
      }
      items = Array.from(deduped.values());
      if (selectedPatientId) {
        const matched = items.filter((it) => it.patientId === selectedPatientId);
        // 没有匹配时只保留“未绑定患者”的记录，绝不按姓名回退，避免同名患者互相串记录。
        items = matched.length > 0
          ? matched
          : items.filter((it) => !it.patientId);
      } else if (patientName) {
        const matched = items.filter((it) => it.patientName === patientName);
        items = matched.length > 0
          ? matched
          : items.filter((it) => !it.patientId && !it.patientName);
      }
      items.sort((a, b) => String(b.savedAt || '').localeCompare(String(a.savedAt || '')));
      setHistoryItems(items);
    } catch {
      // 云端异常时保留本机快照，不清空弹窗
    } finally {
      setHistoryLoading(false);
    }
  };

  const applyHistoryRecord = (item: { data: Record<string, any> }) => {
    const d = item.data || {};
    const samePatient = !!d.selectedPatientId && d.selectedPatientId === selectedPatientId;
    setSelectedPatientId(d.selectedPatientId || '');
    setPatientName(d.patientName || '');
    setPatientGender(d.patientGender || d.gender || (samePatient || !d.selectedPatientId ? patientGender : ''));
    setPatientAge(d.patientAge || (samePatient ? patientAge : ''));
    setDepartment(d.department || (samePatient ? department : ''));
    setWard(d.ward || (samePatient ? ward : ''));
    setBedNo(d.bedNo || (samePatient ? bedNo : ''));
    setPatientNo(d.patientNo || '');
    setSurgeries(Array.isArray(d.surgeries) && d.surgeries.length ? d.surgeries : ['']);
    setSurgeryGrade(d.surgeryGrade || '');
    setSurgeryIcd9(d.surgeryIcd9 || '');
    setAnesthesia(d.anesthesia || '');
    setSelectedRisks(d.selectedRisks || []);
    setOtherRisks(d.otherRisks || '');
    setAlternative(d.alternative || '');
    setConsentOpinion(d.consentOpinion || '');
    setPatientSignature(d.patientSignature || '');
    setPatientSigUrl(d.patientSigUrl || '');
    setFamilySignature(d.familySignature || '');
    setFamilySigUrl(d.familySigUrl || '');
    setFamilyRelation(d.familyRelation || '');
    setFamilySignDate(d.familySignDate || '');
    setConsentDate(d.consentDate || '');
    setSurgeonName(d.surgeonName || '乐可');
    setDoctorSigned(Boolean(d.doctorSigned));
    setSeniorDoctorName(d.seniorDoctorName || '');
    setSeniorDoctorSigned(Boolean(d.seniorDoctorSigned));
    setPreDiagnosisItems(d.preDiagnosisItems || []);
    setCustomDiagnoses(d.customDiagnoses || []);
    setHistoryOpen(false);
    setEditOpen(false);
    setViewOpen(true);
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
            /* 大段正文不能被当成不可分割块：否则整页内容会被顶到第 2 页，
               出现第 1 页大片空白、签名和公章全在第 2 页。只让签名/公章小块避分页。 */
            break-inside: auto;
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
             margin: 12mm 15mm 15mm 18mm;
           }
           [data-seal-area],
           .seal-area,
           [data-print-content] .seal-date-wrap {
             break-inside: avoid;
             page-break-inside: avoid;
             overflow: visible !important;
           }
           [data-print-content] .card,
           [data-print-content] .card-content,
           [data-print-content] .overflow-hidden {
             overflow: visible !important;
           }
            .print-header {
             text-align: center !important;
             margin-bottom: 12px !important;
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
            .print-header-right {
             display: none !important;
           }
        }
      `}</style>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center flex-shrink-0">
            <FileCheck className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-800 whitespace-nowrap">手术知情同意书</h2>
            <p className="text-sm text-slate-500 truncate">
              患者：{patientName || '未选择'}
              {patientGender && patientGender !== '-' && patientGender !== '—' ? ` · ${patientGender}` : ''}
              {formatAge(patientAge) && formatAge(patientAge) !== '-' && formatAge(patientAge) !== '—' ? ` · ${formatAge(patientAge)}` : ''}
            </p>
            <p className="text-[11px] leading-tight text-slate-400">
              打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
            </p>
          </div>
        </div>
         <div className="flex items-center gap-1.5 flex-wrap justify-end [&_button]:h-8 [&_button]:px-2.5 [&_button]:text-xs [&_svg]:w-3.5 [&_svg]:h-3.5">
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
          <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
            <Eye className="w-4 h-4 mr-1" /> 预览
          </Button>
          <Button variant="outline" onClick={openHistory}>
            <FileText className="w-4 h-4 mr-1" /> 历史记录
          </Button>
          <ConsentAiFillButton
            docTitle="手术知情同意书"
            context={`患者${patientName}，${patientGender}，${patientAge}岁，科室${department}，床号${bedNo}，术前诊断${preDiagnosisItems.map((item) => item.name).join('；')}，拟行手术${surgeries.filter(Boolean).join('、')}，麻醉方式${anesthesia}`}
            fields={[
              { key: 'otherRisks', label: '其他风险与并发症', hint: '除已勾选风险外需补充的风险，分条书写' },
              { key: 'alternative', label: '可替代治疗方案', hint: '说明药物、物理、心理等保守治疗替代方案及其利弊' },
              { key: 'consentOpinion', label: '患方理解与意见', hint: '患方对手术必要性、风险及配合事项的理解与同意表述' },
            ]}
            onFill={(data) => {
              if (data.otherRisks) setOtherRisks(data.otherRisks);
              if (data.alternative) setAlternative(data.alternative);
              if (data.consentOpinion) setConsentOpinion(data.consentOpinion);
            }}
          />
          <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
            <Edit3 className="w-4 h-4 mr-1" /> 编辑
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

      {/* 编辑弹窗 */}
      <A4DocumentDialog inline
        open={editOpen}
        onOpenChange={setEditOpen}
        title="手术知情同意书"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
              <Eye className="w-4 h-4 mr-1" /> 预览
            </Button>
            <Button variant="outline" onClick={() => { handleSave(); setEditOpen(false); }}>
              <Save className="w-4 h-4 mr-1" /> 保存
            </Button>
            <Button onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-1" /> 提交
            </Button>
          </>
        }
      >
        <div className="w-full" data-print-content>
          <div className="print-header hidden flex-col items-center mb-3">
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
               <ConsentPatientInfoBar
                 patientId={selectedPatientId}
                 name={patientName}
                 gender={patientGender}
                 age={patientAge}
                 department={department}
                 ward={ward}
                 bedNo={bedNo}
                 patientNo={patientNo}
               />
             </div>
            <div className="print-header-qr-text text-[8px] text-slate-400 mt-1">
              扫码查看病历
            </div>
          </div>
          <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-4" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

        <Card>
          <CardContent className="p-0">
            <div className="bg-white p-4 sm:p-8 max-w-full">
               <div className="flex flex-col items-center mb-6">
                 <div className="flex items-center gap-3 max-w-full">
                   <Image
                     src={nailongEmblem}
                     alt="院徽"
                     className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                   />
                   <div style={{ textAlign: 'center', minWidth: 0, flex: 1 }}>
                      <div className="text-2xl sm:text-3xl font-bold text-slate-800 whitespace-nowrap" style={{ letterSpacing: '2px', textAlign: 'center' }}>
                        {hospitalName}
                      </div>
                      <div className="text-slate-500 whitespace-nowrap" style={{ fontSize: '11px', letterSpacing: '1px', marginTop: '4px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                        {hospitalEnName}
                      </div>
                    </div>
                  </div>
                </div>
               {/* 标题：弹窗标题已显示同一名称，屏幕上不再重复；打印时保留 */}
               <h1 className="hidden print:block text-2xl font-bold text-center text-slate-800 mb-6">手术知情同意书</h1>

              {/* 患者信息（屏幕编辑用；打印由顶部图2信息栏输出） */}
              <div className="border border-slate-300 rounded-lg p-4 mb-6 bg-slate-50 print:hidden">
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  患者基本信息
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm [&>div]:min-w-0">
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
                      onFocus={(e) => e.currentTarget.select()}
                      list="consent-gender-options"
                      placeholder="男 / 女 / 其他（可自定义）"
                      className="h-7 flex-1 min-w-[120px] text-sm font-medium text-slate-800 border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                    />
                    <datalist id="consent-gender-options">
                      <option value="男" />
                      <option value="女" />
                      <option value="其他" />
                    </datalist>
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
                        value={department || selectedDeptId}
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
                        value={bedNo || selectedBedId}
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
                      const arr = Array.isArray(items) ? items : [items];
                      // 按诊断名去重，避免同一诊断因多个 ICD 条目被重复选中
                      const seen = new Set<string>();
                      const deduped = arr.filter((it) => {
                        const nk = String(it.name || '').replace(/\s+/g, '').trim();
                        if (!nk || seen.has(nk)) return false;
                        seen.add(nk);
                        return true;
                      });
                      setPreDiagnosisItems(deduped);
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
                      <span className="text-sm font-medium text-slate-800 truncate">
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
                    <SelectValue placeholder="请选择麻醉方式" />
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
                             <DatePicker
                               value={familySignDate}
                               onChange={setFamilySignDate}
                               placeholder="请选择签字日期"
                               className="text-sm w-40 h-9"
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
                           onChange={(names) => setSurgeonName(names[0] || '')}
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
                           onChange={(names) => setSeniorDoctorName(names[0] || '')}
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
                          <DatePicker
                            value={consentDate}
                            onChange={setConsentDate}
                            placeholder="请选择日期"
                            className="relative z-10 text-sm w-44 h-9"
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
      </A4DocumentDialog>

      {/* 历史知情同意书 */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>历史手术知情同意书</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-2">
            {historyLoading && historyItems.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">正在读取云端历史记录…</div>
            ) : historyItems.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">该患者暂无已保存的手术知情同意书</div>
            ) : (
              historyItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 border border-slate-200 rounded-lg px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-800">
                      {item.patientName || patientName} · {item.surgery || '未填手术名称'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      保存时间：{formatConsentTime(item.savedAt)}
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => applyHistoryRecord(item)}>
                    <Eye className="w-3.5 h-3.5 mr-1" /> 查看
                  </Button>
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHistoryOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看/预览弹窗 */}
      <A4DocumentDialog inline
        open={viewOpen}
        onOpenChange={setViewOpen}
        title="手术知情同意书"
        paperPadding="0"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
              <Edit3 className="w-4 h-4 mr-1" /> 编辑
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        <iframe
          key={JSON.stringify({
            name: patientName,
            gender: patientGender,
            age: patientAge,
            dept: department,
            bed: bedNo,
            no: patientNo,
            diagLen: preDiagnosisItems.length,
            surg: surgeryDisplayText,
            grade: surgeryGrade,
            anes: anesthesia,
            risks: selectedRisks.join(','),
            other: otherRisks,
            alt: alternative,
            opinion: consentOpinion,
            famRel: familyRelation,
            famDate: familySignDate,
            surgeon: surgeonName,
            surgeonSigned: doctorSigned,
            senior: seniorDoctorName,
            seniorSigned: seniorDoctorSigned,
            date: consentDate,
          })}
          srcDoc={buildPrintHtml()}
          title="手术知情同意书预览"
          style={{
            width: '100%',
            minHeight: '297mm',
            border: 'none',
            display: 'block',
          }}
          onLoad={(e) => {
            const iframe = e.currentTarget;
            try {
              const doc = iframe.contentDocument;
              if (doc && doc.body) {
                const height = doc.body.scrollHeight + 40;
                iframe.style.height = `${height}px`;
              }
            } catch { /* ignore */ }
          }}
        />
      </A4DocumentDialog>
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
          padding: '12mm 15mm 15mm 18mm',
          boxSizing: 'border-box',
        }}
      >
        {/* 抬头 */}
        <DocumentPrintHeader
          hospitalName={hospitalName}
          hospitalEnName={hospitalEnName}
          title="手术知情同意书"
          titleEn="SURGICAL CONSENT FORM"
          showDivider={true}
        />

        <ConsentPatientInfoBar
          patientId={selectedPatientId}
          name={patientName}
          gender={patientGender}
          age={patientAge}
          department={department}
          ward={ward}
          bedNo={bedNo}
          patientNo={patientNo}
        />

        {/* 患者信息（屏幕编辑用；打印由上方图2信息栏输出） */}
        <div
          className="print:hidden"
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
            <div>年龄：{formatAge(patientAge)}</div>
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
            : consentOpinion === 'disagree'
              ? '我已详细阅读并理解以上内容，不同意手术。'
              : '请选择“同意手术”或“不同意手术”，未选择时此处保持空白。'}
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
              padding: '12mm 15mm 15mm 18mm',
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
              日期：{consentDate || new Date().toLocaleDateString('zh-CN')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




