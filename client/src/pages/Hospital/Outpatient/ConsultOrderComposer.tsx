import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Plus, Trash2, Pill, ClipboardList, Activity, Scissors, FlaskConical, BedDouble, ClipboardCheck, Search, Send } from 'lucide-react';
import { DrugSelect } from '@client/src/components/selectors/DrugSelect';
import { ExamItemSelect } from '@client/src/components/selectors/ExamItemSelect';
import { SurgerySelect } from '@client/src/components/selectors/SurgerySelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DiagnosisSelect, type DiagnosisItem } from '@client/src/components/selectors/DiagnosisSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { TREATMENT_ITEMS, TREATMENT_CATEGORIES } from '@client/src/data/treatment-items';
import { ANESTHESIA_OPTIONS } from '@client/src/data/anesthesia-options';
import { SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import { getWardsByDepartment } from '@client/src/data/beds';
import { listBeds } from '@client/src/api/his';
import type { DrugSpecItem } from '@client/src/data/drugs';
import type { ExamItem } from '@client/src/data/exam-items';
import type { SurgeryItem } from '@client/src/data/surgery-catalog';

export type OrderKind = 'drug' | 'advice' | 'treat' | 'surgery' | 'exam' | 'scale' | 'cert';

export interface ComposerPatient {
  name?: string;
  patientNo?: string;
  dept?: string;
  doctorName?: string;
  phone?: string;
  gender?: string;
  age?: string;
}

const KINDS: { key: OrderKind; label: string; icon: React.ReactNode }[] = [
  { key: 'drug', label: '开药', icon: <Pill size={15} /> },
  { key: 'advice', label: '开医嘱', icon: <ClipboardList size={15} /> },
  { key: 'treat', label: '开治疗', icon: <Activity size={15} /> },
  { key: 'surgery', label: '开手术', icon: <Scissors size={15} /> },
  { key: 'exam', label: '开检查', icon: <FlaskConical size={15} /> },
  { key: 'scale', label: '开量表', icon: <ClipboardCheck size={15} /> },
  { key: 'cert', label: '开住院证', icon: <BedDouble size={15} /> },
];

const FREQ_OPTIONS = ['每日1次', '每日2次', '每日3次', '每日4次', '隔日1次', '每周1次', '每晚1次', '必要时'];
const ROUTE_OPTIONS = ['口服', '舌下含服', '静脉滴注', '静脉注射', '肌内注射', '皮下注射', '外用', '吸入', '直肠给药'];
const ADVICE_TYPES = ['长期医嘱', '临时医嘱'] as const;
const CONDITIONS = [
  { value: 'normal', label: '一般' },
  { value: 'urgent', label: '急诊' },
  { value: 'critical', label: '危重' },
] as const;

interface DrugRow {
  key: string;
  drug: DrugSpecItem | null;
  /** 自定义药品名称（未从规格库选中时使用） */
  customName: string;
  doseValue: string;
  doseUnit: string;
  freq: string;
  route: string;
  days: string;
  qty: string;
  qtyUnit: string;
  note: string;
  /** 单价（元）：医生可按本院实际收费自行填写，留空取药品规格库价格 */
  price: string;
}

const emptyDrugRow = (): DrugRow => ({
  key: `r_${Math.random().toString(36).slice(2, 9)}`,
  drug: null,
  customName: '',
  doseValue: '',
  doseUnit: 'mg',
  freq: '',
  route: '',
  days: '7',
  qty: '',
  qtyUnit: '盒',
  note: '',
  price: '',
});

/** 单次剂量可选单位 */
const DOSE_UNITS = ['mg', 'g', 'ml', 'μg', 'IU', '片', '粒', '袋', '支', '滴', '喷'];
/** 数量可选单位 */
const QTY_UNITS = ['盒', '瓶', '支', '袋', '板', '包'];

/** 频次 → 每日折算次数（隔日=0.5，每周=1/7，必要时不折算） */
const FREQ_DAILY: Record<string, number> = {
  每日1次: 1,
  每日2次: 2,
  每日3次: 3,
  每日4次: 4,
  每晚1次: 1,
  隔日1次: 0.5,
  每周1次: 1 / 7,
  必要时: 0,
};

/** 从规格里解析单制剂含量与每盒可分割单位数：如「10mg*14片」→ 强度10mg、每盒14片 */
function parseDrugStrength(spec?: string, packageSpec?: string) {
  const text = `${spec || ''} ${packageSpec || ''}`;
  let strength = 0;
  let strengthUnit = 'mg';
  const sm = text.match(/([\d.]+)\s*(mg|g|μg|ug|ml|mL|IU|单位)/i);
  if (sm) {
    strength = Number(sm[1]) || 0;
    const u = sm[2].toLowerCase();
    strengthUnit = u === 'g' ? 'mg' : u === 'ug' || u === 'μg' ? 'μg' : u === 'ml' ? 'ml' : u === 'iu' || u === '单位' ? 'IU' : 'mg';
    if (u === 'g') strength *= 1000;
  }
  let perBox = 0;
  let perUnit = '片';
  const pm = text.match(/(\d+)\s*(片|粒|袋|支|ml|mL|丸|贴|喷|枚|包|瓶)/);
  if (pm) {
    perBox = Number(pm[1]) || 0;
    perUnit = pm[2];
  }
  return { strength, strengthUnit, perBox, perUnit };
}

/** 选中药品后，按规格给出默认单次剂量数值与单位（如 0.25g/片 → 250 + mg） */
function defaultDoseFromDrug(drug: DrugSpecItem | null): { value: string; unit: string } {
  const { strength, strengthUnit } = parseDrugStrength(drug?.spec, drug?.packageSpec);
  if (strength > 0) {
    const rounded = Number(strength.toFixed(3));
    return { value: String(rounded), unit: strengthUnit === 'μg' ? 'μg' : strengthUnit };
  }
  return { value: '', unit: 'mg' };
}

/** 把药品库里的「每日2次(BID)」「TID」「qn」等频次统一成下拉框的标准值，保证剂量换算能命中 */
function normalizeFrequency(freq?: string): string {
  const text = String(freq || '').trim();
  if (!text) return '';
  if ((FREQ_OPTIONS as string[]).includes(text)) return text;
  const compact = text.replace(/\s+/g, '');
  const daily = compact.match(/每日([1-4])次/);
  if (daily) return `每日${daily[1]}次`;
  const everyNight = compact.match(/每晚([1-2])?次?/);
  if (everyNight) return '每晚1次';
  if (/隔日|QOD/i.test(compact)) return '隔日1次';
  if (/每周|QW/i.test(compact)) return '每周1次';
  if (/必要时|PRN|SOS/i.test(compact)) return '必要时';
  if (/QID/i.test(compact)) return '每日4次';
  if (/TID/i.test(compact)) return '每日3次';
  if (/BID/i.test(compact)) return '每日2次';
  if (/QN|睡前/i.test(compact)) return '每晚1次';
  if (/QD/i.test(compact)) return '每日1次';
  return text;
}

/** 按 单次剂量 × 频次 × 疗程 ÷ 每盒数量 折算盒数（向上取整，至少 1 盒） */
function calcBoxQty(dose: string, freq: string, days: string, drug: DrugSpecItem | null): string {
  const perDay = FREQ_DAILY[normalizeFrequency(freq)] ?? 0;
  const dayCount = Number(days) || 0;
  const { strength, perBox } = parseDrugStrength(drug?.spec, drug?.packageSpec);
  if (!drug || perDay <= 0 || dayCount <= 0) return '';
  /* 单次剂量：解析出「含量」或「片数」 */
  const dm = String(dose || '').match(/([\d.]+)\s*(mg|g|μg|ug|ml|mL|IU|片|粒|袋|支|丸|贴|包|瓶)?/i);
  if (!dm) return '';
  const doseNum = Number(dm[1]) || 0;
  if (doseNum <= 0) return '';
  let pieces = doseNum; // 默认把剂量当「片/粒」数
  const unit = (dm[2] || '').toLowerCase();
  if (unit && !['片', '粒', '袋', '支', '丸', '贴', '包', '瓶', '喷', '枚'].includes(unit)) {
    const doseMg = unit === 'g' ? doseNum * 1000 : doseNum;
    if (strength <= 0) return '';
    pieces = doseMg / strength;
  }
  if (perBox <= 0) return '';
  const boxes = Math.ceil((pieces * perDay * dayCount) / perBox - 1e-9);
  return String(Math.max(boxes, 1));
}

interface AdviceRow {
  key: string;
  text: string;
  freq: string;
}

const emptyAdviceRow = (): AdviceRow => ({ key: `a_${Math.random().toString(36).slice(2, 9)}`, text: '', freq: '' });

interface TreatRow {
  key: string;
  itemId: string;
  name: string;
  times: string;
  freq: string;
  note: string;
}

export interface ConsultOrderComposerProps {
  open: boolean;
  kind: OrderKind;
  patient: ComposerPatient;
  submitting?: boolean;
  onClose: () => void;
  onKindChange: (kind: OrderKind) => void;
  onSubmit: (text: string, payload: Record<string, unknown>) => void;
}

const fieldCls = 'w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-[13px] outline-none focus:border-teal-500';
const labelCls = 'mb-1 block text-[12px] text-slate-500';

/**
 * 图文咨询开单面板：开药 / 开医嘱 / 开治疗 / 开手术 / 开检查 / 开住院证
 * 字段与「模拟门诊（ClinicConsultPage）」保持一致，复用同一套药品库、检查项目库、手术目录、治疗项目字典。
 */
export default function ConsultOrderComposer({
  open,
  kind,
  patient,
  submitting = false,
  onClose,
  onKindChange,
  onSubmit,
}: ConsultOrderComposerProps) {
  /* 开药 */
  const [drugs, setDrugs] = useState<DrugRow[]>([emptyDrugRow()]);
  const [drugNote, setDrugNote] = useState('');
  /* 医嘱 */
  const [adviceType, setAdviceType] = useState<(typeof ADVICE_TYPES)[number]>('长期医嘱');
  const [advices, setAdvices] = useState<AdviceRow[]>([emptyAdviceRow()]);
  /* 治疗 */
  const [treatCat, setTreatCat] = useState<string>('');
  const [treatKw, setTreatKw] = useState('');
  const [treats, setTreats] = useState<TreatRow[]>([]);
  const [treatNote, setTreatNote] = useState('');
  /* 手术 */
  const [surgeryName, setSurgeryName] = useState('');
  const [surgeryPrice, setSurgeryPrice] = useState('');
  const [surgeryDate, setSurgeryDate] = useState('');
  const [anesthesia, setAnesthesia] = useState('');
  const [surgeon, setSurgeon] = useState('');
  const [anesthetist, setAnesthetist] = useState('');
  const [surgeryNote, setSurgeryNote] = useState('');
  /* 检查 */
  const [examIds, setExamIds] = useState<string[]>([]);
  const [examItems, setExamItems] = useState<ExamItem[]>([]);
  const [examPart, setExamPart] = useState('');
  const [examDiagnosis, setExamDiagnosis] = useState('');
  const [examUrgent, setExamUrgent] = useState(false);
  const [examNote, setExamNote] = useState('');
  /** 检查项目单价覆盖：项目库没定价（0 元）时，医生可按本院收费自行填写 */
  const [examPriceMap, setExamPriceMap] = useState<Record<string, string>>({});
  /* 量表 */
  const [scaleKeys, setScaleKeys] = useState<string[]>([]);
  const [scaleKw, setScaleKw] = useState('');
  /* 量表评定角色筛选：all 全部 / self 自评 / informant 知情者 / doctor 医师 / nurse 护士 */
  const [scaleRole, setScaleRole] = useState<'all' | 'self' | 'informant' | 'doctor' | 'nurse'>('all');
  const [scaleNote, setScaleNote] = useState('');
  /* 住院证 */
  const [certName, setCertName] = useState(patient.name || '');
  const [certGender, setCertGender] = useState(patient.gender || '');
  const [certAge, setCertAge] = useState(patient.age || '');
  const [certPhone, setCertPhone] = useState(patient.phone || '');
  const [certDept, setCertDept] = useState(patient.dept || '精神病学科');
  const [certWard, setCertWard] = useState('');
  const [certBed, setCertBed] = useState('');
  /* 初步诊断支持多选：住院证上按「、」并列 */
  const [certDiagnosisItems, setCertDiagnosisItems] = useState<DiagnosisItem[]>([]);
  const certDiagnosis = useMemo(() => certDiagnosisItems.map((item) => item.name).join('、'), [certDiagnosisItems]);
  const [certCondition, setCertCondition] = useState<'normal' | 'urgent' | 'critical'>('normal');
  const [certDaycare, setCertDaycare] = useState(false);
  const [certDeposit, setCertDeposit] = useState('2000');
  const [certDoctor, setCertDoctor] = useState(patient.doctorName || '');
  const [certVisitDate, setCertVisitDate] = useState('');
  const [certNote, setCertNote] = useState('');
  /* 住院证：病区 / 床位下拉（按入院科室实时取床位） */
  const [wardOptions, setWardOptions] = useState<{ name: string; available: number }[]>([]);
  const [wardLoading, setWardLoading] = useState(false);
  const [bedOptions, setBedOptions] = useState<string[]>([]);

  const wardNamesFor = (deptName: string): string[] => {
    if (!deptName) return [];
    const target = /精神|心理/.test(deptName) ? '精神病学科' : deptName;
    return getWardsByDepartment(target);
  };

  const loadWards = async (deptName: string) => {
    const names = wardNamesFor(deptName);
    if (names.length === 0) {
      setWardOptions([]);
      return;
    }
    setWardLoading(true);
    try {
      const stats = await Promise.all(
        names.map(async (name) => {
          try {
            const res = await listBeds({ page: 1, pageSize: 1, ward: name, status: 'empty' });
            return { name, available: Number(res?.total) || 0 };
          } catch {
            return { name, available: 0 };
          }
        }),
      );
      setWardOptions(stats);
    } catch {
      setWardOptions(names.map((name) => ({ name, available: 0 })));
    } finally {
      setWardLoading(false);
    }
  };

  const loadBeds = async (ward: string) => {
    if (!ward) {
      setBedOptions([]);
      return;
    }
    try {
      const res = await listBeds({ page: 1, pageSize: 200, ward, status: 'empty' });
      setBedOptions((res?.items || []).map((bed) => bed.bedNo).filter(Boolean));
    } catch {
      setBedOptions([]);
    }
  };

  /* 病区请求去重：同一患者重复打开面板时不再重复请求，避免请求堆积导致页面无响应 */
  const wardLoadRef = useRef('');
  /* 患者标识：切换图文会话即换患者，所有开单表单必须整体重置，
     否则上一个患者的姓名、诊断、病区床位、门诊日期会残留并被原样开给下一个患者 */
  const patientKey = `${patient.patientNo || ''}|${patient.name || ''}|${patient.dept || ''}`;

  useEffect(() => {
    if (!open) return;
    /* 每次打开或换患者：清空全部单据草稿，再按当前患者重新预填 */
    setDrugs([emptyDrugRow()]);
    setDrugNote('');
    setAdviceType('长期医嘱');
    setAdvices([emptyAdviceRow()]);
    setTreatCat('');
    setTreatKw('');
    setTreats([]);
    setTreatNote('');
    setSurgeryName('');
    setSurgeryDate('');
    setAnesthesia('');
    setSurgeon('');
    setSurgeryNote('');
    setExamIds([]);
    setExamItems([]);
    setExamPriceMap({});
    setExamPart('');
    setExamDiagnosis('');
    setExamUrgent(false);
    setExamNote('');
    setScaleKeys([]);
    setScaleKw('');
    setScaleNote('');
    setCertName(patient.name || '');
    setCertGender(patient.gender || '');
    setCertAge(patient.age || '');
    setCertPhone(patient.phone || '');
    setCertDept(patient.dept || '精神病学科');
    setCertWard('');
    setCertBed('');
    setCertDiagnosisItems([]);
    setCertCondition('normal');
    setCertDaycare(false);
    setCertDeposit('2000');
    setCertDoctor(patient.doctorName || '');
    setCertVisitDate('');
    setCertNote('');
    setWardOptions([]);
    setBedOptions([]);
    const wardKey = `${patientKey}|${patient.dept || '精神病学科'}`;
    if (wardLoadRef.current !== wardKey) {
      wardLoadRef.current = wardKey;
      void loadWards(patient.dept || '精神病学科');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, patientKey]);

  /* 弹窗可用 Esc 关闭，避免遮罩/按钮被卡住时无法退出 */
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const nowText = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const treatList = useMemo(() => {
    const kw = treatKw.trim();
    return TREATMENT_ITEMS.filter((item) => {
      if (treatCat && item.category !== treatCat) return false;
      if (!kw) return true;
      return `${item.name}${item.key}${item.code}${item.category}`.toLowerCase().includes(kw.toLowerCase());
    }).slice(0, 30);
  }, [treatCat, treatKw]);

  const scaleList = useMemo(() => {
    const kw = scaleKw.trim().toLowerCase();
    return SCALE_LIST_FOR_EXAM.filter((item) => {
      if (scaleRole !== 'all' && (item.assessor || 'self') !== scaleRole) return false;
      if (!kw) return true;
      return `${item.name}${item.key}${item.category || ''}`.toLowerCase().includes(kw);
    });
  }, [scaleKw, scaleRole]);

  const buildText = (): string => {
    const head = [
      `就诊人：${patient.name || '—'}`,
      patient.patientNo ? `就诊号：${patient.patientNo}` : '',
      `科室：${patient.dept || '精神病学科'}`,
    ].filter(Boolean);

    if (kind === 'drug') {
      const lines = drugs
        .filter((row) => row.drug || row.customName.trim() || row.doseValue || row.note)
        .map((row, index) => {
          const d = row.drug;
          const title = d ? `${d.genericName}${d.dose === d.genericName ? '' : ''}（${d.brandName}） ${d.spec}×${d.packageSpec}` : (row.customName.trim() || '自定义用药');
          const doseText = row.doseValue ? `${row.doseValue}${row.doseUnit}` : '';
          const usage = [row.route, doseText, row.freq, row.days ? `共${row.days}天` : '', row.qty ? `数量${row.qty}${row.qtyUnit || d?.unit || ''}` : '']
            .filter(Boolean)
            .join(' / ');
          return `${index + 1}. ${title}${usage ? `\n   用法：${usage}` : ''}${row.note ? `\n   备注：${row.note}` : ''}`;
        });
      if (lines.length === 0) return '';
      return [
        '【电子处方】奶龙国奶蛙市第一人民医院 · 互联网医院',
        ...head,
        `开方医师：${patient.doctorName || '医生'}`,
        '————————————',
        ...lines,
        drugNote.trim() ? `\n用药提示：${drugNote.trim()}` : '',
        `开方时间：${nowText()}`,
        '请凭此处方到院取药，或按提示在线支付后配送。',
      ]
        .filter(Boolean)
        .join('\n');
    }

    if (kind === 'advice') {
      const rows = advices.filter((row) => row.text.trim());
      if (rows.length === 0) return '';
      return [
        '【医嘱】奶龙国奶蛙市第一人民医院 · 互联网医院',
        ...head,
        `医嘱类型：${adviceType}`,
        `开具医师：${patient.doctorName || '医生'}`,
        '————————————',
        ...rows.map((row, index) => `${index + 1}. ${row.text.trim()}${row.freq ? `（${row.freq}）` : ''}`),
        `开具时间：${nowText()}`,
      ].join('\n');
    }

    if (kind === 'treat') {
      if (treats.length === 0) return '';
      return [
        '【治疗单】奶龙国奶蛙市第一人民医院 · 互联网医院',
        ...head,
        `开单医师：${patient.doctorName || '医生'}`,
        '————————————',
        ...treats.map(
          (row, index) =>
            `${index + 1}. ${row.name}${row.freq ? ` ${row.freq}` : ''}${row.times ? ` 共${row.times}次` : ''}${row.note ? `\n   备注：${row.note}` : ''}`,
        ),
        treatNote.trim() ? `治疗提示：${treatNote.trim()}` : '',
        `开单时间：${nowText()}`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    if (kind === 'surgery') {
      if (!surgeryName.trim()) return '';
      return [
        '【手术/操作申请单】奶龙国奶蛙市第一人民医院 · 互联网医院',
        ...head,
        '————————————',
        `拟施手术/操作：${surgeryName.trim()}`,
        surgeryPrice.trim() ? `参考价格：¥${Number(surgeryPrice).toFixed(2)}` : '',
        surgeryDate ? `拟手术日期：${surgeryDate}` : '',
        anesthesia ? `麻醉方式：${anesthesia}` : '',
        surgeon.trim() ? `术者：${surgeon.trim()}` : '',
        anesthetist.trim() ? `麻醉医师：${anesthetist.trim()}` : '',
        surgeryNote.trim() ? `备注：${surgeryNote.trim()}` : '',
        `申请医师：${patient.doctorName || '医生'}`,
        `申请时间：${nowText()}`,
        '请到院完成术前评估、签署手术知情同意书后实施。',
      ]
        .filter(Boolean)
        .join('\n');
    }

    if (kind === 'exam') {
      if (examItems.length === 0) return '';
      return [
        '【检查/检验申请单】奶龙国奶蛙市第一人民医院 · 互联网医院',
        ...head,
        examDiagnosis.trim() ? `临床诊断：${examDiagnosis.trim()}` : '',
        examPart.trim() ? `检查部位：${examPart.trim()}` : '',
        examUrgent ? '加急：是' : '',
        '————————————',
        ...examItems.map((item, index) => `${index + 1}. ${item.name}${item.category ? `（${item.category}）` : ''}`),
        examNote.trim() ? `\n检查提示：${examNote.trim()}` : '',
        `申请医师：${patient.doctorName || '医生'}`,
        `申请时间：${nowText()}`,
        '请到院完成检查，报告出具后可在「报告查询」中查看。',
      ]
        .filter(Boolean)
        .join('\n');
    }

    /* 量表检查：随消息下发，患者点「开始作答」即可直接在手机端作答 */
    if (kind === 'scale') {
      const picked = SCALE_LIST_FOR_EXAM.filter((item) => scaleKeys.includes(item.key));
      if (picked.length === 0) return '';
      /* 自评/知情者量表下发患者作答；医师、护士评定量表只通知患者，由医护在病历里录入评定结果 */
      const selfPicked = picked.filter((item) => item.assessor !== 'doctor' && item.assessor !== 'nurse');
      const staffPicked = picked.filter((item) => item.assessor === 'doctor' || item.assessor === 'nurse');
      const roleLabel = (assessor?: string) => (assessor === 'doctor' ? '医师评定' : '护士评定');
      return [
        '【量表检查单】奶龙国奶蛙市第一人民医院 · 互联网医院',
        ...head,
        '————————————',
        ...picked.map((item, index) => {
          const who = item.assessor === 'doctor' || item.assessor === 'nurse' ? `〔${roleLabel(item.assessor as string)}〕` : '';
          return `${index + 1}. ${item.name}${who}${item.category ? `（${item.category}）` : ''}`;
        }),
        scaleNote.trim() ? `\n测评提示：${scaleNote.trim()}` : '',
        `开单医师：${patient.doctorName || '医生'}`,
        `开单时间：${nowText()}`,
        staffPicked.length > 0
          ? `其中 ${staffPicked.map((item) => item.name).join('、')} 需由${staffPicked.some((item) => item.assessor === 'doctor') ? '医师' : '护士'}面谈评定，无需您作答，评定结果由医护录入。`
          : '',
        selfPicked.length > 0 ? '请点击下方「开始作答」，按实际情况逐题作答；提交后可在「报告查询」中查看报告。' : '本次量表均由医护人员面谈评定，请在候诊区等候通知。',
        selfPicked.length > 0 ? `[[scales:${selfPicked.map((item) => item.key).join(',')}]]` : '',
      ]
        .filter(Boolean)
        .join('\n');
    }

    /* 住院证 */
    if (!certDiagnosis.trim()) return '';
    return [
      '【电子住院证】已为您开具，可在就诊记录 → 电子住院证中查看',
      ...head,
      certGender ? `性别：${certGender}` : '',
      certAge ? `年龄：${certAge}` : '',
      certPhone ? `联系电话：${certPhone}` : '',
      `初步诊断：${certDiagnosis.trim()}`,
      `入院科室：${certDept || '—'}${certWard ? ` / ${certWard}` : ''}`,
      certBed ? `床位：${certBed}` : '',
      `病情：${CONDITIONS.find((item) => item.value === certCondition)?.label || '一般'}`,
      `日间手术：${certDaycare ? '是' : '否'}`,
      certVisitDate ? `门诊日期：${certVisitDate}` : '',
      `预交金：¥ ${(Number(certDeposit) || 0).toFixed(2)}`,
      certNote.trim() ? `备注：${certNote.trim()}` : '',
      `开证医师：${certDoctor || patient.doctorName || '医生'}`,
      `开证时间：${nowText()}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const submit = () => {
    const text = buildText();
    if (!text) return;
    onSubmit(text, {
      kind,
      adviseType: kind === 'advice' ? adviceType : undefined,
      drugs:
        kind === 'drug'
          ? drugs
              .filter((row) => row.drug || row.customName.trim())
              .map((row) => ({
                ...row,
                drug: row.drug
                  ? {
                      id: row.drug.id,
                      name: row.drug.genericName,
                      genericName: row.drug.genericName,
                      brandName: row.drug.brandName,
                      spec: row.drug.spec,
                      packageSpec: row.drug.packageSpec,
                      manufacturer: row.drug.manufacturer,
                      unit: row.drug.unit,
                      price: row.price.trim() ? Number(row.price) : row.drug.price,
                    }
                  : row.customName.trim()
                    ? {
                        id: `custom_${row.key}`,
                        name: row.customName.trim(),
                        genericName: row.customName.trim(),
                        brandName: '',
                        spec: '',
                        packageSpec: '',
                        manufacturer: '',
                        unit: row.qtyUnit || '盒',
                        price: Number(row.price) || 0,
                      }
                    : null,
              }))
          : undefined,
      exams: kind === 'exam'
        ? examItems.map((item) => {
            const typed = examPriceMap[item.id];
            const price = typed !== undefined && String(typed).trim() !== ''
              ? Number(typed)
              : (item as { price?: number }).price;
            return { id: item.id, name: item.name, price };
          })
        : undefined,
      scales:
        kind === 'scale'
          ? SCALE_LIST_FOR_EXAM.filter((item) => scaleKeys.includes(item.key)).map((item) => ({
              key: item.key,
              name: item.name,
              category: item.category,
              price: item.price,
            }))
          : undefined,
      examPart: kind === 'exam' ? examPart : undefined,
      examDiagnosis: kind === 'exam' ? examDiagnosis : undefined,
      examUrgent: kind === 'exam' ? examUrgent : undefined,
      treats:
        kind === 'treat'
          ? treats.map((row) => {
              const hit = TREATMENT_ITEMS.find((item) => item.id === row.itemId || item.code === row.itemId);
              return { id: row.itemId, name: row.name, times: row.times, freq: row.freq, note: row.note, price: hit?.price, unit: hit?.unit };
            })
          : undefined,
      surgery: kind === 'surgery' ? { name: surgeryName, price: surgeryPrice.trim() ? Number(surgeryPrice) : undefined, date: surgeryDate, anesthesia, surgeon, anesthetist, note: surgeryNote } : undefined,
      cert:
        kind === 'cert'
          ? {
              name: certName,
              gender: certGender,
              age: certAge,
              phone: certPhone,
              dept: certDept,
              ward: certWard,
              bed: certBed,
              diagnosis: certDiagnosis,
              condition: certCondition,
              daycare: certDaycare,
              deposit: Number(certDeposit) || 0,
              doctor: certDoctor,
              visitDate: certVisitDate,
              note: certNote,
            }
          : undefined,
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 px-4 py-6"
      style={{ zIndex: 9999 }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex max-h-full w-full max-w-[760px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-semibold text-slate-800">开单</span>
            <span className="text-[12.5px] text-slate-500">{patient.name || '患者'}{patient.patientNo ? ` · ${patient.patientNo}` : ''}</span>
          </div>
          <button type="button" onClick={onClose} className="relative z-10 text-slate-400 hover:text-slate-600" aria-label="关闭">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 px-4 py-2">
          {KINDS.map((item) => {
            const active = item.key === kind;
            return (
              <button
                key={item.key}
                onClick={() => onKindChange(item.key)}
                className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[12.5px]"
                style={
                  active
                    ? { borderColor: '#0d9488', background: '#e6f7f4', color: '#0f766e' }
                    : { borderColor: '#e2e8f0', background: '#fff', color: '#475569' }
                }
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="min-h-[240px] flex-1 overflow-y-auto px-4 py-3">
          {kind === 'drug' && (
            <div className="space-y-3">
              {drugs.map((row, index) => (
                <div key={row.key} className="rounded-xl border border-slate-200 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[13px] font-medium text-slate-700">用药 {index + 1}</span>
                    {drugs.length > 1 && (
                      <button
                        onClick={() => setDrugs((prev) => prev.filter((item) => item.key !== row.key))}
                        className="flex items-center gap-1 text-[12px] text-rose-500"
                      >
                        <Trash2 size={13} />删除
                      </button>
                    )}
                  </div>
                  <DrugSelect
                    value={row.drug?.id || ''}
                    onChange={(drug) =>
                      setDrugs((prev) =>
                        prev.map((item) => {
                          if (item.key !== row.key) return item;
                          const preset = defaultDoseFromDrug(drug);
                          const doseValue = item.doseValue || preset.value;
                          const doseUnit = item.doseValue ? item.doseUnit : preset.unit;
                          const freq = normalizeFrequency(item.freq || drug.defaultFrequency || '');
                          const route = item.route || drug.defaultUsage || '';
                          const qty = calcBoxQty(`${doseValue}${doseUnit}`, freq, item.days, drug) || item.qty || '1';
                          const qtyUnit = item.qtyUnit || drug.unit || '盒';
                          const price = item.price || (Number(drug.price) > 0 ? String(drug.price) : '');
                          return { ...item, drug, doseValue, doseUnit, freq, route, qty, qtyUnit, price };
                        }),
                      )
                    }
                  />
                  <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-2">
                    <label className="col-span-2 min-w-0">
                      <span className={labelCls}>每次剂量</span>
                      <div className="flex min-w-0 items-stretch gap-1">
                        <input
                          className={`${fieldCls} min-w-0 flex-1`}
                          inputMode="decimal"
                          value={row.doseValue}
                          placeholder="数值"
                          onChange={(e) => {
                            const doseValue = e.target.value.replace(/[^\d.]/g, '');
                            setDrugs((prev) => prev.map((it) => (it.key === row.key
                              ? { ...it, doseValue, qty: calcBoxQty(`${doseValue}${it.doseUnit}`, it.freq, it.days, it.drug) || it.qty }
                              : it)));
                          }}
                        />
                        <select
                          className="h-[32px] w-[64px] shrink-0 rounded-lg border border-slate-200 px-1 text-[12px] outline-none focus:border-teal-500"
                          value={row.doseUnit}
                          onChange={(e) => {
                            const doseUnit = e.target.value;
                            setDrugs((prev) => prev.map((it) => (it.key === row.key
                              ? { ...it, doseUnit, qty: calcBoxQty(`${it.doseValue}${doseUnit}`, it.freq, it.days, it.drug) || it.qty }
                              : it)));
                          }}
                        >
                          {DOSE_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </div>
                    </label>
                    <label className="min-w-0">
                      <span className={labelCls}>频次</span>
                      <select
                        className={fieldCls}
                        value={row.freq}
                        onChange={(e) => {
                          const freq = e.target.value;
                          setDrugs((prev) => prev.map((it) => (it.key === row.key
                            ? { ...it, freq, qty: calcBoxQty(`${it.doseValue}${it.doseUnit}`, freq, it.days, it.drug) || it.qty }
                            : it)));
                        }}
                      >
                        <option value="">请选择</option>
                        {FREQ_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </label>
                    <label className="min-w-0">
                      <span className={labelCls}>给药途径</span>
                      <select className={fieldCls} value={row.route} onChange={(e) => setDrugs((prev) => prev.map((it) => (it.key === row.key ? { ...it, route: e.target.value } : it)))}>
                        <option value="">请选择</option>
                        {ROUTE_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </label>
                    <label className="min-w-0">
                      <span className={labelCls}>疗程（天）</span>
                      <input
                        className={fieldCls}
                        inputMode="numeric"
                        value={row.days}
                        onChange={(e) => {
                          const days = e.target.value.replace(/[^\d]/g, '');
                          setDrugs((prev) => prev.map((it) => (it.key === row.key
                            ? { ...it, days, qty: calcBoxQty(`${it.doseValue}${it.doseUnit}`, it.freq, days, it.drug) || it.qty }
                            : it)));
                        }}
                      />
                    </label>
                    <label className="min-w-0">
                      <span className={labelCls}>数量</span>
                      <div className="flex min-w-0 items-stretch gap-1">
                        <input
                          className={`${fieldCls} min-w-0 flex-1`}
                          inputMode="numeric"
                          value={row.qty}
                          onChange={(e) => setDrugs((prev) => prev.map((it) => (it.key === row.key ? { ...it, qty: e.target.value.replace(/[^\d]/g, '') } : it)))}
                        />
                        <select
                          className="h-[32px] w-[64px] shrink-0 rounded-lg border border-slate-200 px-1 text-[12px] outline-none focus:border-teal-500"
                          value={row.qtyUnit}
                          onChange={(e) => setDrugs((prev) => prev.map((it) => (it.key === row.key ? { ...it, qtyUnit: e.target.value } : it)))}
                        >
                          {QTY_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </div>
                      <span className="mt-0.5 block text-[10.5px] text-slate-400">按 每次剂量×频次×疗程 自动折算</span>
                    </label>
                  </div>
                  {!row.drug && (
                    <label className="mt-2 block">
                      <span className={labelCls}>自定义药品名称<span className="ml-0.5 text-rose-500">*</span></span>
                      <input
                        className={fieldCls}
                        value={row.customName}
                        onChange={(e) => setDrugs((prev) => prev.map((it) => (it.key === row.key ? { ...it, customName: e.target.value } : it)))}
                        placeholder="如 阿立哌唑口崩片 5mg（不在规格库的药品在此填写名称）"
                      />
                    </label>
                  )}
                  <label className="mt-2 block">
                    <span className={labelCls}>该药备注</span>
                    <input className={fieldCls} value={row.note} onChange={(e) => setDrugs((prev) => prev.map((it) => (it.key === row.key ? { ...it, note: e.target.value } : it)))} placeholder="如 饭后服 / 监测血药浓度" />
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="min-w-0">
                      <span className={labelCls}>单价（元）<span className="ml-0.5 text-rose-500">*</span></span>
                      <input
                        className={fieldCls}
                        inputMode="decimal"
                        value={row.price}
                        onChange={(e) => setDrugs((prev) => prev.map((it) => (it.key === row.key ? { ...it, price: e.target.value.replace(/[^\d.]/g, '') } : it)))}
                        placeholder={row.drug ? `默认 ${row.drug.price}` : '填写单价'}
                      />
                    </label>
                    <div className="flex items-end">
                      <span className="text-[11.5px] leading-[1.6] text-slate-400">
                        小计 ¥{((Number(row.price) || Number(row.drug?.price) || 0) * (Number(row.qty) || 0)).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  {row.drug && (
                    <div className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11.5px] leading-[1.7] text-slate-500">
                      规格：{row.drug.spec} · {row.drug.packageSpec} · {row.drug.manufacturer} · 单价 ¥{row.drug.price}
                    </div>
                  )}
                </div>
              ))}
              <button onClick={() => setDrugs((prev) => [...prev, emptyDrugRow()])} className="flex items-center gap-1 rounded-lg border border-dashed border-teal-300 px-3 py-1.5 text-[12.5px] text-teal-600">
                <Plus size={14} />继续加药
              </button>
              <label className="block">
                <span className={labelCls}>用药提示（选填）</span>
                <textarea className={`${fieldCls} resize-none`} rows={2} value={drugNote} onChange={(e) => setDrugNote(e.target.value)} placeholder="服药注意事项、复诊/查血药浓度时间等" />
              </label>
            </div>
          )}

          {kind === 'advice' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] text-slate-500">医嘱类型</span>
                <select className={`${fieldCls} w-[160px]`} value={adviceType} onChange={(e) => setAdviceType(e.target.value as (typeof ADVICE_TYPES)[number])}>
                  {ADVICE_TYPES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              {advices.map((row, index) => (
                <div key={row.key} className="flex items-end gap-2">
                  <label className="flex-1">
                    <span className={labelCls}>医嘱内容 {index + 1}</span>
                    <input className={fieldCls} value={row.text} onChange={(e) => setAdvices((prev) => prev.map((it) => (it.key === row.key ? { ...it, text: e.target.value } : it)))} placeholder="如 精神科护理常规 / 防跌倒防自杀风险评估 / 血常规+肝肾功能" />
                  </label>
                  <label className="w-[130px]">
                    <span className={labelCls}>频次</span>
                    <input className={fieldCls} value={row.freq} onChange={(e) => setAdvices((prev) => prev.map((it) => (it.key === row.key ? { ...it, freq: e.target.value } : it)))} placeholder="如 每日1次" />
                  </label>
                  <button onClick={() => setAdvices((prev) => prev.filter((it) => it.key !== row.key))} className="mb-1 text-rose-500" aria-label="删除">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button onClick={() => setAdvices((prev) => [...prev, emptyAdviceRow()])} className="flex items-center gap-1 rounded-lg border border-dashed border-teal-300 px-3 py-1.5 text-[12.5px] text-teal-600">
                <Plus size={14} />添加医嘱
              </button>
            </div>
          )}

          {kind === 'treat' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select className={fieldCls} value={treatCat} onChange={(e) => setTreatCat(e.target.value)}>
                  <option value="">全部治疗类别</option>
                  {TREATMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input className={fieldCls} value={treatKw} onChange={(e) => setTreatKw(e.target.value)} placeholder="搜索治疗项目（如 CBT / rTMS / MECT）" />
              </div>
              <div className="max-h-[190px] overflow-y-auto rounded-lg border border-slate-200">
                {treatList.map((item) => {
                  const picked = treats.some((row) => row.itemId === item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() =>
                        setTreats((prev) =>
                          picked ? prev.filter((row) => row.itemId !== item.id) : [...prev, { key: `t_${item.id}`, itemId: item.id, name: item.name, times: '8', freq: '每周1次', note: '' }],
                        )
                      }
                      className="flex w-full items-center justify-between border-b border-slate-100 px-3 py-1.5 text-left text-[12.5px] last:border-0"
                      style={picked ? { background: '#e6f7f4', color: '#0f766e' } : undefined}
                    >
                      <span>{item.name}</span>
                      <span className="ml-2 shrink-0 text-[11.5px] text-slate-400">{item.category} · ¥{item.price}</span>
                    </button>
                  );
                })}
                {treatList.length === 0 && <div className="px-3 py-6 text-center text-[12.5px] text-slate-400">未找到治疗项目</div>}
              </div>
              {treats.map((row) => (
                <div key={row.key} className="grid grid-cols-[1fr_90px_110px_1fr_28px] items-end gap-2">
                  <div className="truncate text-[12.5px] text-slate-700">{row.name}</div>
                  <label>
                    <span className={labelCls}>次数</span>
                    <input className={fieldCls} value={row.times} onChange={(e) => setTreats((prev) => prev.map((it) => (it.key === row.key ? { ...it, times: e.target.value } : it)))} />
                  </label>
                  <label>
                    <span className={labelCls}>频次</span>
                    <input className={fieldCls} value={row.freq} onChange={(e) => setTreats((prev) => prev.map((it) => (it.key === row.key ? { ...it, freq: e.target.value } : it)))} />
                  </label>
                  <label>
                    <span className={labelCls}>备注</span>
                    <input className={fieldCls} value={row.note} onChange={(e) => setTreats((prev) => prev.map((it) => (it.key === row.key ? { ...it, note: e.target.value } : it)))} />
                  </label>
                  <button onClick={() => setTreats((prev) => prev.filter((it) => it.key !== row.key))} className="mb-1.5 text-rose-500" aria-label="删除">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <label className="block">
                <span className={labelCls}>治疗提示（选填）</span>
                <textarea className={`${fieldCls} resize-none`} rows={2} value={treatNote} onChange={(e) => setTreatNote(e.target.value)} />
              </label>
            </div>
          )}

          {kind === 'surgery' && (
            <div className="space-y-2.5">
              <label className="block">
                <span className={labelCls}>拟施手术/操作<span className="ml-0.5 text-rose-500">*</span></span>
                <SurgerySelect
                  value={surgeryName}
                  onChange={(item) => {
                    const picked = item as SurgeryItem;
                    setSurgeryName(picked?.name || '');
                    setSurgeryPrice(typeof picked?.price === 'number' && picked.price > 0 ? String(picked.price) : '');
                  }}
                  enableModal
                  allowCreate
                />
                {surgeryName && (
                  <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11.5px] text-slate-500">
                    <span className="shrink-0">参考价格</span>
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[12px] text-slate-400">¥</span>
                      <input
                        className="w-full rounded-md border border-slate-200 bg-white py-1 pl-5 pr-2 text-right text-[13px] font-medium text-teal-700 outline-none focus:border-teal-400"
                        inputMode="decimal"
                        value={surgeryPrice}
                        onChange={(e) => setSurgeryPrice(e.target.value.replace(/[^\d.]/g, ''))}
                        placeholder="未定价，可手填"
                      />
                    </div>
                  </div>
                )}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label>
                  <span className={labelCls}>拟手术日期</span>
                  <input type="date" className={fieldCls} value={surgeryDate} onChange={(e) => setSurgeryDate(e.target.value)} />
                </label>
                <label>
                  <span className={labelCls}>麻醉方式</span>
                  <select className={fieldCls} value={anesthesia} onChange={(e) => setAnesthesia(e.target.value)}>
                    <option value="">请选择</option>
                    {ANESTHESIA_OPTIONS.map((opt) => <option key={opt.code} value={opt.name}>{opt.category} / {opt.name}</option>)}
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label>
                  <span className={labelCls}>术者</span>
                  <DoctorSelect value={surgeon} onChange={(doctor) => setSurgeon(doctor?.name || '')} placeholder="选择主刀医师" />
                </label>
                <label>
                  <span className={labelCls}>麻醉医师</span>
                  <DoctorSelect value={anesthetist} onChange={(doctor) => setAnesthetist(doctor?.name || '')} preferredDept="麻醉科" placeholder="选择麻醉医师" />
                </label>
              </div>
              <label className="block">
                <span className={labelCls}>备注</span>
                <textarea className={`${fieldCls} resize-none`} rows={2} value={surgeryNote} onChange={(e) => setSurgeryNote(e.target.value)} placeholder="术前评估要求、禁食禁饮时间等" />
              </label>
            </div>
          )}

          {kind === 'exam' && (
            <div className="space-y-2.5">
              <label className="block">
                <span className={labelCls}>检查/检验项目<span className="ml-0.5 text-rose-500">*</span></span>
                <ExamItemSelect
                  value={examIds}
                  onChange={(items) => {
                    setExamItems(items);
                    setExamIds(items.map((item) => item.id));
                  }}
                  enableModal
                  allowCreate
                />
              </label>
              {examItems.length > 0 && (
                <div className="rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11.5px] text-slate-500">
                    <span>收费单价（元）· 患者缴费按此金额</span>
                    <span>小计 ¥{examItems.reduce((sum, item) => {
                      const typed = examPriceMap[item.id];
                      const price = typed !== undefined && String(typed).trim() !== '' ? Number(typed) || 0 : Number((item as { price?: number }).price) || 0;
                      return sum + price;
                    }, 0).toFixed(2)}</span>
                  </div>
                  {examItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 border-b border-slate-100 px-2.5 py-1.5 last:border-b-0">
                      <span className="min-w-0 flex-1 truncate text-[12.5px] text-slate-700">{item.name}</span>
                      <input
                        className="h-[28px] w-[86px] shrink-0 rounded border border-slate-200 px-1.5 text-[12px] outline-none focus:border-teal-500"
                        inputMode="decimal"
                        value={examPriceMap[item.id] ?? (Number((item as { price?: number }).price) > 0 ? String((item as { price?: number }).price) : '')}
                        onChange={(e) => {
                          const next = e.target.value.replace(/[^\d.]/g, '');
                          setExamPriceMap((prev) => ({ ...prev, [item.id]: next }));
                        }}
                        placeholder="填写单价"
                      />
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <label>
                  <span className={labelCls}>检查部位</span>
                  <input className={fieldCls} value={examPart} onChange={(e) => setExamPart(e.target.value)} placeholder="如 头颅 / 胸部" />
                </label>
                <label>
                  <span className={labelCls}>临床诊断</span>
                  <input className={fieldCls} value={examDiagnosis} onChange={(e) => setExamDiagnosis(e.target.value)} />
                </label>
              </div>
              <label className="flex items-center gap-2 text-[12.5px] text-slate-600">
                <input type="checkbox" checked={examUrgent} onChange={(e) => setExamUrgent(e.target.checked)} />加急
              </label>
              <label className="block">
                <span className={labelCls}>检查提示（选填）</span>
                <textarea className={`${fieldCls} resize-none`} rows={2} value={examNote} onChange={(e) => setExamNote(e.target.value)} />
              </label>
            </div>
          )}

          {kind === 'scale' && (
            <div className="space-y-2.5">
              <div className="relative">
                <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className={`${fieldCls} pl-8`}
                  value={scaleKw}
                  onChange={(e) => setScaleKw(e.target.value)}
                  placeholder="搜索量表名称 / 缩写（如 SDS、焦虑、睡眠）"
                />
              </div>
              <div className="flex items-center justify-between text-[12px] text-slate-500">
                <span>共匹配 {scaleList.length} 个量表 · 已选 {scaleKeys.length} 个</span>
                {scaleKeys.length > 0 && (
                  <button type="button" onClick={() => setScaleKeys([])} className="text-teal-600">清空</button>
                )}
              </div>
              <div className="max-h-[260px] overflow-y-auto rounded-lg border border-slate-200">
                {scaleList.map((item) => {
                  const active = scaleKeys.includes(item.key);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setScaleKeys((prev) => (prev.includes(item.key) ? prev.filter((k) => k !== item.key) : [...prev, item.key]))
                      }
                      className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 text-left last:border-b-0"
                      style={active ? { background: '#e6f7f4' } : undefined}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] text-slate-800">{item.name}</span>
                        <span className="block truncate text-[11.5px] text-slate-400">{item.key}{item.category ? ` · ${item.category}` : ''}</span>
                      </span>
                      <span
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border text-[10px] text-white"
                        style={active ? { background: '#0d9488', borderColor: '#0d9488' } : { borderColor: '#cbd5e1' }}
                      >
                        {active ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
                {scaleList.length === 0 && <div className="px-3 py-6 text-center text-[12.5px] text-slate-400">没有匹配的量表</div>}
              </div>
              <label className="block">
                <span className={labelCls}>测评提示（选填，随消息一起发给患者）</span>
                <textarea className={`${fieldCls} resize-none`} rows={2} value={scaleNote} onChange={(e) => setScaleNote(e.target.value)} placeholder="如：按最近一周的真实情况作答" />
              </label>
            </div>
          )}

          {kind === 'cert' && (
            <div className="grid grid-cols-2 gap-2.5">
              <label>
                <span className={labelCls}>姓名</span>
                <input className={fieldCls} value={certName} onChange={(e) => setCertName(e.target.value)} placeholder="请输入住院人姓名" />
              </label>
              <label>
                <span className={labelCls}>登记号</span>
                <input className={`${fieldCls} bg-slate-50`} value={patient.patientNo || ''} readOnly />
              </label>
              <label>
                <span className={labelCls}>性别</span>
                <select className={fieldCls} value={certGender} onChange={(e) => setCertGender(e.target.value)}>
                  <option value="">请选择</option>
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </label>
              <label>
                <span className={labelCls}>年龄</span>
                <input className={fieldCls} value={certAge} onChange={(e) => setCertAge(e.target.value)} />
              </label>
              <label>
                <span className={labelCls}>联系电话</span>
                <input className={fieldCls} value={certPhone} onChange={(e) => setCertPhone(e.target.value)} />
              </label>
              <label>
                <span className={labelCls}>门诊日期</span>
                <input type="date" className={fieldCls} value={certVisitDate} onChange={(e) => setCertVisitDate(e.target.value)} />
              </label>
              <div className="col-span-2">
                <span className={labelCls}>初步诊断<span className="ml-0.5 text-rose-500">*</span></span>
                <DiagnosisSelect
                  multiple
                  value={certDiagnosisItems.map((item) => item.id)}
                  selected={certDiagnosisItems}
                  onChange={(items) => setCertDiagnosisItems(items)}
                  placeholder="可多选：搜索诊断 / ICD 编码，也可直接新建自定义诊断"
                  allowCreate
                />
              </div>
              <label>
                <span className={labelCls}>入院科室</span>
                <DepartmentSelect
                  value={certDept}
                  onChange={(dept) => {
                    setCertDept(dept.name);
                    setCertWard('');
                    setCertBed('');
                    setBedOptions([]);
                    void loadWards(dept.name);
                  }}
                  includeWards
                />
              </label>
              <label>
                <span className={labelCls}>预约病区{wardLoading ? '（加载中…）' : ''}</span>
                <select
                  className={fieldCls}
                  value={certWard}
                  onChange={(e) => {
                    setCertWard(e.target.value);
                    setCertBed('');
                    void loadBeds(e.target.value);
                  }}
                >
                  <option value="">请选择病区</option>
                  {wardOptions.map((ward) => (
                    <option key={ward.name} value={ward.name}>
                      {ward.name}{ward.available > 0 ? `（空床 ${ward.available}）` : '（暂无空床）'}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={labelCls}>床位</span>
                <select className={fieldCls} value={certBed} onChange={(e) => setCertBed(e.target.value)}>
                  <option value="">请选择床位</option>
                  {bedOptions.map((bed) => (
                    <option key={bed} value={bed}>{bed}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className={labelCls}>预交金（元）</span>
                <input className={fieldCls} value={certDeposit} onChange={(e) => setCertDeposit(e.target.value)} />
              </label>
              <label>
                <span className={labelCls}>病情</span>
                <select className={fieldCls} value={certCondition} onChange={(e) => setCertCondition(e.target.value as 'normal' | 'urgent' | 'critical')}>
                  {CONDITIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              <label>
                <span className={labelCls}>开证医师</span>
                <DoctorSelect
                  value={certDoctor}
                  onChange={(doctor) => setCertDoctor(doctor?.name || '')}
                  preferredDept={certDept}
                  placeholder="选择开证医师"
                />
              </label>
              <label className="col-span-2 flex items-center gap-2 text-[12.5px] text-slate-600">
                <input type="checkbox" checked={certDaycare} onChange={(e) => setCertDaycare(e.target.checked)} />日间手术
              </label>
              <label className="col-span-2">
                <span className={labelCls}>备注（选填）</span>
                <textarea className={`${fieldCls} resize-none`} rows={2} value={certNote} onChange={(e) => setCertNote(e.target.value)} />
              </label>
              <div className="col-span-2 rounded-lg bg-slate-50 px-3 py-2 text-[11.5px] leading-[1.8] text-slate-500">
                住院证开具后写入住院证库，患者端「就诊记录 → 电子住院证」可查看并导出 PDF。
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
          <span className="text-[11.5px] text-slate-400">内容与模拟门诊一致，开具后以消息形式发送到患者端</span>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-1.5 text-[13px] text-slate-600">取消</button>
            <button
              onClick={submit}
              disabled={submitting}
              className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-1.5 text-[13.5px] text-white hover:bg-teal-700 disabled:opacity-60"
            >
              <Send size={14} />开具并发送
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


