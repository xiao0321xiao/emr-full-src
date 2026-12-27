import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Save,
  Printer,
  Edit3,
  Eye,
  User,
  Calendar,
  FileBadge,
  Image as ImageIcon,
  Pill,
  Stethoscope,
  PenLine,
  Check,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { DatePicker } from '@client/src/components/ui/date-picker';
import DrugSelect from '@client/src/components/DrugSelect';
import type { DrugSpecItem } from '@client/src/data/drugs';
import { FREQUENCY_OPTIONS, ROUTE_OPTIONS } from '@client/src/data/prescription-meta';
import { DiagnosisPicker } from '@client/src/components/DiagnosisPicker';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { formatAge } from '@shared/utils/age';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import {
  DOCUMENT_HEADER_CSS,
} from '@client/src/components/print/DocumentPrintHeader';
import { escapePrintHtml, printDocument } from './utils/print-utils';
import { useEmrPatientSafe } from './EmrPatientContext';
import hospitalSeal from '@client/src/assets/business-seal.gif';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getDeptSeal, currentDeptName, DEPT_SEALS, DEPT_SEAL_OPTIONS, getDeptSealKey } from '@client/src/utils/dept-seal';
import { loadDiagnosisData } from '@client/src/data/diagnosis-loader';
import { useRoleUsers } from '@client/src/hooks/useRoleUsers';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { getSignatureByName, splitSigningNames } from '@client/src/utils/signature-utils';

const STORAGE_KEY = 'emr_discharge_diagnosis';
const DEFAULT_HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const DEFAULT_ADVICE = '详见出院记录';
const NATIVE_PLACES = [
  '湖南省', '湖北省', '广东省', '广西壮族自治区', '江西省', '贵州省', '四川省', '重庆市',
  '云南省', '河南省', '河北省', '山东省', '江苏省', '浙江省', '安徽省', '福建省', '北京市',
  '上海市', '天津市', '陕西省', '甘肃省', '辽宁省', '吉林省', '黑龙江省', '内蒙古自治区',
  '新疆维吾尔自治区', '西藏自治区', '青海省', '宁夏回族自治区', '海南省', '山西省',
  '香港特别行政区', '澳门特别行政区', '台湾省', '国外',
];
const OCCUPATIONS = [
  '学生', '工人', '农民', '教师', '医务人员', '公务员', '职员', '自由职业',
  '个体经营', '退休', '无业', '其他',
];

function chineseDateToIso(value: string): string {
  const m = String(value || '').match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
}

function isoToChineseDate(value: string): string {
  const m = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${Number(m[1])}年${Number(m[2])}月${Number(m[3])}日` : value;
}

interface DiagnosisData {
  receiptNo: string;
  name: string;
  gender: string;
  age: string;
  nativePlace: string;
  occupation: string;
  registrationNo: string;
  inpatientNo: string;
  admissionAt: string;
  dischargeAt: string;
  diagnosis: string;
  advice: string;
  doctorName: string;
  issueDate: string;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

function formatIssueDate(d = new Date()): string {
  return `${d.getFullYear()}年${pad2(d.getMonth() + 1)}月${pad2(d.getDate())}日`;
}

function dateOnlyCn(value?: string): string {
  const m = String(value || '').match(/\\d{4}年\\d{1,2}月\\d{1,2}日/);
  return m ? m[0] : String(value || '');
}

function formatDxDateTime(value?: string): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return `${d.getFullYear()}年${pad2(d.getMonth() + 1)}月${pad2(d.getDate())}日 ${pad2(d.getHours())}时${pad2(d.getMinutes())}分${pad2(d.getSeconds())}秒`;
}

function toLocalInput(value?: string): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function peekReceiptNo(): string {
  const year = new Date().getFullYear();
  const key = `${STORAGE_KEY}_seq5_${year}`;
  let seq = 0;
  try {
    seq = Number(localStorage.getItem(key) || '0');
  } catch {
    seq = 0;
  }
  // 只在保存时占用号；未保存反复打开不会白白消耗流水号。
  const next = Number.isFinite(seq) && seq > 0 ? seq + 1 : 1;
  return `${String(year).slice(-2)}${String(next).padStart(3, '0')}`;
}

function commitReceiptNo(no: string): void {
  const m = String(no || '').match(/^\d{2}(\d{3})$/);
  if (!m) return;
  const year = new Date().getFullYear();
  const key = `${STORAGE_KEY}_seq5_${year}`;
  const n = Number(m[1]);
  if (n < 1) return;
  try {
    const cur = Number(localStorage.getItem(key) || '0');
    if (n > cur) localStorage.setItem(key, String(n));
  } catch {
    /* ignore */
  }
}

function splitDiagnosisNames(text: string): string[] {
  return String(text || '')
    .split(/[；;\n]+/)
    .map((s) => s.replace(/^\s*\d+[.、]\s*/, '').trim())
    .filter(Boolean);
}

function buildEmpty(patient: Patient | null): DiagnosisData {
  const ext = (patient || {}) as Patient & { nativePlace?: string; birthPlace?: string; occupation?: string };
  return {
    receiptNo: '',
    name: patient?.name || '',
    gender: patient?.gender || '',
    age: patient ? formatAge(patient.age) : '',
    nativePlace: ext.nativePlace || ext.birthPlace || '',
    occupation: ext.occupation || '',
    registrationNo: patient?.patientNo || '',
    inpatientNo: patient?.inpatientNo || '',
    admissionAt: patient?.admissionDate || '',
    dischargeAt: patient?.dischargeDate || '',
    diagnosis: patient?.diagnosis || '',
    advice: DEFAULT_ADVICE,
    doctorName: '',
    issueDate: formatIssueDate(),
  };
}

function cleanDxText(value?: string): string {
  return String(value || '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/[;；]\s*[;；]/g, '；')
    .replace(/；{2,}/g, '；')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** 把整段文本拆成条目行：换行、分号都算一条，去掉已有的旧序号。 */
function splitDxLines(value?: string): string[] {
  return cleanDxText(value)
    .split(/[\n；]/)
    .map((line) => line.replace(/^\s*\d+\s*[.、)]\s*/, '').trim())
    .filter(Boolean);
}

/** 出院诊断、出院医嘱逐行加「1. 2. 3.」序号；已有旧序号先去掉，避免重复。 */
function withSerialNumbers(value?: string): string {
  return splitDxLines(value)
    .map((line, i) => `${i + 1}. ${line}`)
    .join('\n');
}

/** 出院医嘱按原样输出：不自动分条、不加序号，只统一换行符，保留医生自己敲的排版 */
function adviceAsTyped(value?: string): string {
  return String(value ?? '').replace(/\r\n?/g, '\n').replace(/^\n+/, '').replace(/\s+$/, '');
}

/** 诊断文本与 ICD 字典匹配结果缓存，避免每帧重复全表扫描 */
const icdLookupCache = new Map<string, string | undefined>();

/**
 * 宽松匹配诊断编码：整条命中 → 逗号分段命中 → 包含/前缀命中最长词。
 * 临床上出院诊断常带限定语（“目前为伴有精神病性症状的重度抑郁发作”），
 * 整条精确匹配永远命中不了，所以逐级退化。
 */
function lookupIcd(codes: Map<string, string>, line: string): string | undefined {
  if (!codes.size) return undefined;
  const cached = icdLookupCache.get(line);
  if (cached !== undefined || icdLookupCache.has(line)) return cached;
  const raw = String(line || '')
    .replace(/[\s　]/g, '')
    .replace(/^\d+\s*[.、)）]?/, '')
    .replace(/[。；;]$/, '');
  let result = raw ? codes.get(raw) : undefined;
  if (!result && raw) {
    const segments = raw.split(/[，,、；;。:：()（）]/).filter((s) => s.length >= 2);
    for (const seg of segments) {
      const hit = codes.get(seg);
      if (hit) { result = hit; break; }
    }
  }
  if (!result && raw) {
    let bestLen = 0;
    codes.forEach((code, name) => {
      if (name.length < 3 || name.length <= bestLen) return;
      if (raw.startsWith(name) || raw.includes(name)) {
        bestLen = name.length;
        result = code;
      }
    });
  }
  icdLookupCache.set(line, result);
  return result;
}

/**
 * 出院诊断逐条编号，withIcd 为真时在每条诊断后用括号带出疾病 ICD 编码，
 * 例如「1. 抑郁障碍（F32.900）」。预览、打印、导出图片共用同一份文本。
 */
function withSerialNumbersAndIcd(
  value: string | undefined,
  codes: Map<string, string>,
  withIcd: boolean,
): string {
  return splitDxLines(value)
    .map((line, i) => {
      const code = withIcd ? lookupIcd(codes, line) : undefined;
      return `${i + 1}. ${attachIcdCode(line, code)}`;
    })
    .join('\n');
}

/**
 * 疾病代码紧跟在诊断名后面，放在句尾标点之前：
 * 「双相情感障碍……重度抑郁发作（F31.5）；」而不是「……发作；（F31.5）」。
 */
function attachIcdCode(line: string, code?: string): string {
  if (!code) return line;
  const matched = line.match(/[。；;，,、\s　]+$/);
  const tail = matched ? matched[0] : '';
  const head = tail ? line.slice(0, line.length - tail.length) : line;
  if (!head) return `${line}（${code}）`;
  return `${head}（${code}）${tail}`;
}

export default function EmrDischargeDiagnosisPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const currentDoctorName = '乐可';
  const [contextPatient, setContextPatient] = useEmrPatientSafe();
  // 住院工作站存在旧页面实例时，全局患者上下文可能来自另一个实例，
  // 顶部选择器改了患者但本页上下文没变；这里保留本页自己的选择，保证
  // 姓名/住院号/文号都跟着顶部选择器走。
  const [localPatient, setLocalPatient] = useState<Patient | null>(contextPatient);
  useEffect(() => {
    if (contextPatient) setLocalPatient(contextPatient);
  }, [contextPatient?.id]);
  const patient = localPatient || contextPatient;
  const setPatient = (p: Patient | null) => {
    setLocalPatient(p);
    setContextPatient(p);
  };
  const [form, setForm] = useState<DiagnosisData>(() => buildEmpty(null));
  const [preview, setPreview] = useState(true);
  const [sealOn, setSealOn] = useState(true);
  const [deptSealOn, setDeptSealOn] = useState(true);
  /* 科室章可手动切换：默认按当前登录科室自动选，下拉可改成 6 枚中的任意一枚 */
  const [sealKey, setSealKey] = useState<string>(() => String(getDeptSealKey(currentDeptName())));
  /* 医师电子签名：是否在名字右侧盖签名、以及选医师的弹窗 */
  const [sigOn, setSigOn] = useState(true);
  const [signPickerOpen, setSignPickerOpen] = useState(false);
  const [signSearch, setSignSearch] = useState('');
  const { users: doctorUsers } = useRoleUsers({ role: 'doctor' });
  /* 置顶签名医师：乐可 / 黄昕柔 / 小乖 / 奶蛙 —— 即使账号库里没有也要能选（奶蛙没有登录账号，只有签名图） */
  const signDoctorList = useMemo(() => {
    const PINNED = ['乐可', '黄昕柔', '小乖', '奶蛙'];
    const list: Array<{ id: string; name: string; title: string; department: string }> = [];
    const seen = new Set<string>();
    PINNED.forEach((name) => {
      const d = DEFAULT_DOCTORS.find((x) => x.name === name);
      list.push({
        id: d ? d.id : `pinned-${name}`,
        name,
        title: d?.title || '医师',
        department: d?.department || '精神心理科',
      });
      seen.add(name);
    });
    doctorUsers.forEach((u) => {
      if (!u.name || seen.has(u.name)) return;
      seen.add(u.name);
      list.push({ id: u.id, name: u.name, title: u.title || '', department: u.department || '' });
    });
    return list;
  }, [doctorUsers]);
  /* 出院诊断后是否用括号带出疾病 ICD 编码（字典按需加载，首次打开才拉取，避免拖慢进页面） */
  const [showIcd, setShowIcd] = useState(false);
  const [icdEntries, setIcdEntries] = useState<Array<{ code: string; name: string }>>([]);
  const icdLoadingRef = useRef(false);
  const ensureIcdLoaded = () => {
    if (icdLoadingRef.current || icdEntries.length) return;
    icdLoadingRef.current = true;
    loadDiagnosisData()
      .then((list) => {
        setIcdEntries(
          list
            .filter((d) => d && d.code && d.name)
            .map((d) => ({ code: String(d.code), name: String(d.name) })),
        );
      })
      .catch(() => {
        icdLoadingRef.current = false;
      });
  };
  /* 诊断名称 → ICD 编码 */
  const icdCodeMap = useMemo(() => {
    const map = new Map<string, string>();
    icdEntries.forEach((d) => {
      const name = d.name.replace(/\s+/g, '');
      if (name && d.code && !map.has(name)) map.set(name, d.code);
    });
    return map;
  }, [icdEntries]);
  /* 医生签名处盖科室章（下拉可切换，默认按登录科室自动选） */
  const deptSealImg = (DEPT_SEALS as Record<string, string>)[sealKey] || getDeptSeal(currentDeptName());
  /* 当前医师的手写签名图（没有真实签名时为空串，不伪造） */
  /* 当前医师（可多签）的签名：按 / 拆开，逐个取真实签名图，没有签名图的不伪造 */
  const doctorSignList = splitSigningNames(form.doctorName).map((name) => ({
    name,
    sig: sigOn ? getSignatureByName(name, 'doctor') : '',
  }));
  /* 医师签名弹窗：已选名单（多选）、搜索过滤、点选切换 */
  const signingNames = splitSigningNames(form.doctorName);
  const signKeyword = signSearch.trim().toLowerCase();
  const filteredDoctors = signKeyword
    ? signDoctorList.filter((u) =>
        `${u.name}${u.title || ''}${u.department || ''}`
          .toLowerCase()
          .includes(signKeyword),
      )
    : signDoctorList;
  const toggleSigningName = (name: string) => {
    const next = signingNames.includes(name)
      ? signingNames.filter((n) => n !== name)
      : [...signingNames, name];
    update('doctorName', next.join('/'));
  };
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeAdm, setRangeAdm] = useState('');
  const [rangeDis, setRangeDis] = useState('');
  const [diagnosisPickerOpen, setDiagnosisPickerOpen] = useState(false);
  const [drugPickerOpen, setDrugPickerOpen] = useState(false);
  const [drugDraft, setDrugDraft] = useState<{
    drug?: DrugSpecItem;
    name: string;
    manufacturer: string;
    dosageForm: string;
    spec: string;
    dose: string;
    unit: string;
    frequency: string;
    route: string;
    timing: string;
    days: string;
    qty: string;
    qtyUnit: string;
    note: string;
  } | null>(null);
  const hydratedRef = useRef(false);
  /* 当前 form 已按哪个患者完成回填：切换患者时旧 form 还留在 state 里，
     若此时自动落盘会把上一位患者的内容写到新患者名下 */
  const hydratedPatientRef = useRef('');

  useEffect(() => {
    let active = patient;
    if (!active) {
      // 直接打开疾病诊断书时，全局患者上下文可能还没恢复；
      // 先按本地已选患者回填，避免整页姓名/住院号/诊断全空。
      try {
        const raw = localStorage.getItem('emr_selected_patient');
        if (raw) {
          const saved = JSON.parse(raw) as Patient;
          if (saved && saved.name) {
            active = saved;
            setPatient(saved);
          }
        }
      } catch {
        /* ignore */
      }
    }
    if (!active) {
      setForm(buildEmpty(null));
      hydratedRef.current = true;
      hydratedPatientRef.current = '';
      return;
    }
    const base = buildEmpty(active);
    base.doctorName = currentDoctorName;
    let savedRaw: Partial<DiagnosisData> & { content?: string } = {};
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}_${active.id}`);
      if (raw) savedRaw = JSON.parse(raw) as Partial<DiagnosisData> & { content?: string };
    } catch {
      savedRaw = {};
    }
    // 切换患者后如果存档里的姓名与当前患者不一致，说明是别的患者串过来的旧数据，
    // 整份丢弃，避免姓名、住院号、文号都不跟着换。
    const savedName = String(savedRaw.name || '').trim();
    if (savedName && active.name && savedName !== active.name) {
      savedRaw = {};
    }
    const pickSaved = (key: keyof DiagnosisData): string => {
      const v = savedRaw[key];
      return typeof v === 'string' && v.trim() ? v : String(base[key] || '');
    };
    if (Object.keys(savedRaw).length > 0) {
      setForm({
        receiptNo: /^\d{5}$/.test(pickSaved('receiptNo')) ? pickSaved('receiptNo') : peekReceiptNo(),
        name: pickSaved('name'),
        gender: pickSaved('gender'),
        age: pickSaved('age'),
        nativePlace: pickSaved('nativePlace'),
        occupation: pickSaved('occupation'),
        registrationNo: pickSaved('registrationNo'),
        inpatientNo: pickSaved('inpatientNo'),
        admissionAt: pickSaved('admissionAt'),
        dischargeAt: pickSaved('dischargeAt'),
        diagnosis:
          (typeof savedRaw.diagnosis === 'string' && savedRaw.diagnosis.trim()) ||
          (typeof savedRaw.content === 'string' && savedRaw.content.trim()) ||
          base.diagnosis,
        advice: pickSaved('advice') || base.advice,
        doctorName: pickSaved('doctorName') || currentDoctorName,
        issueDate: pickSaved('issueDate') || base.issueDate,
      });
      setPreview(true);
      hydratedRef.current = true;
      hydratedPatientRef.current = active.id;
      return;
    }
    setForm({ ...base, receiptNo: peekReceiptNo() });
    setPreview(true);
    hydratedRef.current = true;
    hydratedPatientRef.current = active.id;
  }, [patient?.id, patient?.name, patient?.patientNo, patient?.inpatientNo, patient?.admissionDate, patient?.dischargeDate, patient?.diagnosis]);

  // 编辑即落盘：避免只改内容未点“保存”或因整页刷新丢失；按钮保存仍保留提示。
  useEffect(() => {
    if (!hydratedRef.current) return;
    let sp = patient;
    if (!sp) {
      try {
        const raw = localStorage.getItem('emr_selected_patient');
        if (raw) sp = JSON.parse(raw) as Patient;
      } catch {
        /* ignore */
      }
    }
    if (!sp?.id) return;
    /* 还没按这个患者完成回填时不要落盘，否则会把上一位患者的内容写到新患者名下 */
    if (hydratedPatientRef.current !== sp.id) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_${sp.id}`, JSON.stringify(form));
      commitReceiptNo(form.receiptNo);
    } catch {
      /* ignore */
    }
  }, [form]);

  const update = <K extends keyof DiagnosisData>(key: K, value: DiagnosisData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const save = () => {
    let sp = patient;
    if (!sp) {
      try {
        const raw = localStorage.getItem('emr_selected_patient');
        if (raw) sp = JSON.parse(raw) as Patient;
      } catch {
        /* ignore */
      }
    }
    if (!sp) {
      toast.info('请先选择患者');
      return;
    }
    try {
      localStorage.setItem(`${STORAGE_KEY}_${sp.id}`, JSON.stringify(form));
      commitReceiptNo(form.receiptNo);
      toast.success(`已保存到患者 ${sp.name} 的疾病诊断书`);
      setPreview(true);
    } catch {
      toast.error('保存失败');
    }
  };

  const buildPrintHtml = (): string => {
    const name = hospitalName || DEFAULT_HOSPITAL_NAME;
    const enName = hospitalEnName || DEFAULT_HOSPITAL_EN;
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const sealUrl = new URL(hospitalSeal, window.location.href).href;
    const deptSealUrl = new URL(deptSealImg, window.location.href).href;
    /* 医师姓名 + 其本人手写签名（可多人联签，逐个并排） */
    const doctorSigHtml = doctorSignList
      .map((d) => {
        const img = d.sig
          ? `<img src="${d.sig.startsWith('data:') ? d.sig : new URL(d.sig, window.location.href).href}" alt="医师签名" style="height:9mm;max-width:30mm;object-fit:contain;margin:0 3mm 0 2mm;vertical-align:middle;" />`
          : '';
        return `<span style="display:inline-flex;align-items:center;margin-right:4mm;"><span class="dx-doctor-text">${escapePrintHtml(d.name)}</span>${img}</span>`;
      })
      .join('');
    /* 表头：院徽与院名/英文名作为一个整体居中，院徽不再单独绝对定位 */
    const headerHtml = `
<div class="dx-head">
  <div class="dx-head-group">
    <div class="dx-head-emblem"><img src="${emblemUrl}" alt="院徽" /></div>
    <div class="dx-head-text">
      <div class="dx-head-name">${escapePrintHtml(name)}</div>
      <div class="dx-head-en">${escapePrintHtml(enName)}</div>
    </div>
  </div>
  <div class="dx-head-title">疾病诊断书</div>
</div>`;
    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>疾病诊断书</title>
<style>
  @page { size: A4 portrait; margin: 13mm 15mm 10mm 15mm; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "SimSun", "宋体", serif; color: #000; font-size: 15px; line-height: 1.55; }
  ${DOCUMENT_HEADER_CSS}
  .dx-head { text-align: center; padding: 0 0 1.5mm; }
  .dx-head-group { display: flex; align-items: center; justify-content: center; gap: 4mm; }
  .dx-head-emblem { width: 20mm; height: 20mm; flex: 0 0 auto; }
  .dx-head-emblem img { width: 20mm; height: 20mm; object-fit: contain; display: block; }
  .dx-head-text { text-align: center; }
  .dx-head-name { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 26px; font-weight: 700; line-height: 1.25; white-space: nowrap; text-align: center; }
  .dx-head-en { font-family: Georgia, "Times New Roman", serif; font-size: 9pt; margin-top: 1.5mm; white-space: nowrap; text-align: center; }
  .dx-head-title { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 20px; font-weight: 700; letter-spacing: 0.12em; margin-top: 3mm; text-align: center; }
  .dx-sheet { width: 100%; margin: 0 auto; min-height: 270mm; display: flex; flex-direction: column; }
  .dx-receipt { text-align: right; font-size: 15px; letter-spacing: 0.08em; margin: 3mm 0 2mm; }
  .dx-table { width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.5px solid #000; }
  .dx-table td { border: 1.5px solid #000; padding: 1mm 1.2mm; vertical-align: middle; word-break: normal; overflow-wrap: anywhere; background: #fff; line-height: 1.25; box-sizing: border-box; }
  .dx-title-cell { text-align: center; font-size: 18px; font-weight: bold; letter-spacing: 0.03em; padding: 1mm 2mm !important; height: 40px; }
  .dx-label { text-align: center !important; white-space: nowrap; padding: 1mm 0.5mm; font-size: 14px; }
  .dx-value { text-align: left !important; white-space: normal; word-break: break-word; padding: 1mm 1mm 1mm 1.5mm; }
  .dx-admit-cell { text-align: center !important; vertical-align: middle; white-space: nowrap; height: 40px; font-size: 14px; line-height: 1.4; padding: 0 0.6mm !important; letter-spacing: -0.1px; }
  .dx-body-cell { vertical-align: top !important; height: auto; min-height: 20mm; padding: 3mm 3mm 3mm 2mm !important; line-height: 1.75; }
  .dx-line { white-space: pre-wrap; padding-right: 0; font-size: 15px; }
  .dx-sign-row td { padding: 0; vertical-align: middle !important; }
  .dx-sign-row { height: auto; }
  .dx-info-row td { height: 41.5px; }
  .dx-time-row { height: auto; }
  .dx-time-row td, .dx-sign-row td { font-size: 14px; line-height: 1.55; }
  .dx-doctor-cell { position: relative; text-align: left !important; padding-left: 3mm !important; }
  .dx-issue-cell { position: relative; overflow: visible; white-space: nowrap; text-align: center !important; padding-left: 2mm !important; }
  .dx-issue-inner { position: relative; z-index: 2; display: inline-block; }
  .dx-doctor-sign { position: relative; z-index: 2; display: flex; align-items: center; width: 100%; }
  .dx-doctor-text { position: relative; z-index: 2; }
  .dx-seal { position: absolute; width: 40mm !important; height: 40mm !important; max-width: none !important; max-height: none !important; left: 50%; right: auto; top: 50%; bottom: auto; transform: translate(-50%, -50%); opacity: 0.92; pointer-events: none; object-fit: contain; z-index: 1; }
  .dx-dept-seal { position: absolute; width: 40mm !important; height: 30mm !important; max-width: none !important; max-height: none !important; left: 50%; right: auto; top: 50%; bottom: auto; transform: translate(-50%, -50%) rotate(-8deg); opacity: 0.92; pointer-events: none; object-fit: contain; z-index: 3; }
  .dx-foot { margin-top: auto; padding-top: 6mm; text-align: center; font-size: 12px; color: #333; letter-spacing: 0.25em; }
</style></head><body>
<div class="dx-sheet">
  ${headerHtml}
  <div class="dx-receipt">交病人收执　　第${escapePrintHtml(form.receiptNo) || '　　'}号</div>
  <table class="dx-table">
    <colgroup>
      <col style="width:8%"><col style="width:11%"><col style="width:7%"><col style="width:10%"><col style="width:7%">
      <col style="width:7%"><col style="width:8%"><col style="width:12%"><col style="width:7%"><col style="width:23%">
    </colgroup>
    <tr><td colspan="10" class="dx-title-cell">${escapePrintHtml(name)}住院病人疾病诊断书</td></tr>
    <tr class="dx-info-row">
      <td class="dx-label">姓名</td><td class="dx-value">${escapePrintHtml(form.name)}</td>
      <td class="dx-label">性别</td><td class="dx-value">${escapePrintHtml(form.gender)}</td>
      <td class="dx-label">年龄</td><td class="dx-value">${escapePrintHtml(form.age)}</td>
      <td class="dx-label">籍贯</td><td class="dx-value">${escapePrintHtml(form.nativePlace)}</td>
      <td class="dx-label">职业</td><td class="dx-value">${escapePrintHtml(form.occupation)}</td>
    </tr>
    <tr class="dx-info-row">
      <td class="dx-label">登记号</td><td colspan="5" class="dx-value">${escapePrintHtml(form.registrationNo)}</td>
      <td class="dx-label">住院号</td><td colspan="3" class="dx-value">${escapePrintHtml(form.inpatientNo)}</td>
    </tr>
    <tr class="dx-time-row">
      <td colspan="6" class="dx-admit-cell">${escapePrintHtml(formatDxDateTime(form.admissionAt).replace(/\s+/g, ''))}入院</td>
      <td colspan="4" class="dx-admit-cell">${escapePrintHtml(formatDxDateTime(form.dischargeAt).replace(/\s+/g, ''))}出院</td>
    </tr>
    <tr>
      <td colspan="10" class="dx-body-cell">
        <div class="dx-line">出院诊断：${escapePrintHtml(withSerialNumbersAndIcd(form.diagnosis, icdCodeMap, showIcd))}</div>
        <div class="dx-line" style="margin-top:1.2mm;">出院医嘱：${escapePrintHtml(adviceAsTyped(form.advice))}</div>
      </td>
    </tr>
    <tr class="dx-sign-row">
      <td colspan="10" style="padding:0;position:relative;">
        <div style="position:relative;z-index:2;display:grid;grid-template-columns:20% 30% 20% 30%;min-height:36px;line-height:1.55;">
          <div style="border-right:1.5px solid #000;display:flex;align-items:center;justify-content:center;padding:2.35mm 2mm;">科医生</div>
          <div class="dx-doctor-cell" style="border-right:1.5px solid #000;display:flex;align-items:center;padding:2.35mm 3mm;position:relative;">${deptSealOn ? `<img class="dx-dept-seal" src="${deptSealUrl}" alt="科室章" />` : ''}<span class="dx-doctor-sign">${doctorSigHtml}</span></div>
          <div style="border-right:1.5px solid #000;display:flex;align-items:center;justify-content:center;padding:2.35mm 2mm;">签发日期</div>
          <div class="dx-issue-cell" style="display:flex;align-items:center;justify-content:center;padding:2.35mm 2mm;position:relative;">${sealOn ? `<img class="dx-seal" src="${sealUrl}" alt="业务专用章" />` : ''}<span class="dx-issue-inner">${escapePrintHtml(dateOnlyCn(form.issueDate))}</span></div>
        </div>
      </td>
    </tr>
  </table>
  <div class="dx-foot">第 1 页</div>
</div>
</body></html>`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '疾病诊断书');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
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
        .then(({ exportA4PagedImages }) => exportA4PagedImages(body, { fileName: '疾病诊断书' }))
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); toast.error('导出失败'); });
    };
    if (iframe.contentDocument?.readyState === 'complete') {
      setTimeout(doExport, 300);
    } else {
      iframe.onload = () => setTimeout(doExport, 300);
    }
  };

  const cellLabel = 'border border-black px-1 py-[9px] text-center whitespace-nowrap align-middle';
  const cellValue = 'border border-black px-1 py-[9px] align-middle';
  const inputCls = 'w-full bg-transparent text-[14px] text-black outline-none';
  /* 姓名/籍贯/职业这类可能很长的字段：单行 input 会截断，改用自动增高的多行输入框 */
  const autoCls = 'w-full resize-none overflow-hidden bg-transparent px-0 text-[14px] leading-[1.35] text-black outline-none';
  const autoStyle = { fieldSizing: 'content', width: '100%', maxWidth: '100%', minWidth: 0 } as React.CSSProperties;
  const title = hospitalName || DEFAULT_HOSPITAL_NAME;
  const sheetW = 794;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-slate-600">当前患者：</span>
              <div className="w-72">
                <PatientSelect value={patient?.id} onChange={setPatient} placeholder="选择患者" />
              </div>
              {patient && (
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1"><User className="w-3.5 h-3.5" />{patient.name} · {patient.gender} · {formatAge(patient.age)}</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />入院：{formatDxDateTime(patient.admissionDate) || '-'}</span>
                  <span className="inline-flex items-center gap-1"><FileBadge className="w-3.5 h-3.5" />住院号：{patient.inpatientNo || patient.patientNo || '-'}</span>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-0">疾病诊断书</Badge>
              <Button variant="outline" size="sm" onClick={() => setPreview((v) => !v)}>
                {preview ? <Edit3 className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                {preview ? '编辑' : '预览'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSealOn((v) => !v)}
                className={sealOn ? 'border-rose-300 text-rose-600' : 'text-slate-500'}
                title="控制预览和打印时是否加盖业务专用章"
              >
                {sealOn ? '盖章：开' : '盖章：关'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeptSealOn((v) => !v)}
                className={deptSealOn ? 'border-rose-300 text-rose-600' : 'text-slate-500'}
                title="控制预览、打印和导出图片时是否加盖科室公章"
              >
                {deptSealOn ? '科室章：开' : '科室章：关'}
              </Button>
              <select
                value={sealKey}
                onChange={(e) => setSealKey(e.target.value)}
                title="选择要盖在医师签名处的科室章（6 枚可选）"
                className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              >
                {DEPT_SEAL_OPTIONS.map((o) => (
                  <option key={o.key} value={String(o.key)}>{o.label}</option>
                ))}
              </select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowIcd((v) => !v);
                  ensureIcdLoaded();
                }}
                className={showIcd ? 'border-rose-300 text-rose-600' : 'text-slate-500'}
                title="打开后每条出院诊断后面用括号显示对应疾病 ICD 编码"
              >
                {showIcd ? '疾病代码：显示' : '疾病代码：隐藏'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSignPickerOpen(true)}
                title="选择签发本诊断书的医师，可在名字右侧盖电子签名"
              >
                <PenLine className="w-4 h-4 mr-1" />医师签名
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSigOn((v) => !v)}
                className={sigOn ? 'border-rose-300 text-rose-600' : 'text-slate-500'}
                title="控制医师名字右侧是否显示电子签名"
              >
                {sigOn ? '电子签名：开' : '电子签名：关'}
              </Button>
              <Button variant="outline" size="sm" onClick={save}>
                <Save className="w-4 h-4 mr-1" />保存
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />打印
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />导出图片
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-auto rounded border border-slate-200 bg-slate-100 p-3">
        <div
          className="flex flex-col bg-white shadow-sm"
          style={{
            width: `${sheetW}px`,
            minWidth: `${sheetW}px`,
            maxWidth: sheetW,
            margin: '0 auto',
            flex: '0 0 auto',
            minHeight: 1123,
            padding: 'clamp(20px, 4vw, 50px) clamp(18px, 4vw, 56px) 30px',
            boxSizing: 'border-box',
            fontFamily: '"SimSun","宋体",serif',
            color: '#000',
            fontWeight: 400,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
              <img
                src={nailongEmblem}
                alt="院徽"
                style={{ width: '64px', height: '64px', flex: '0 0 auto', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', lineHeight: 1.2, color: '#000', textAlign: 'center' }}>{hospitalName}</div>
                <div style={{ fontSize: '15px', letterSpacing: '0px', color: '#000', marginTop: '4px', textAlign: 'center', fontFamily: "Georgia, 'Times New Roman', serif" }}>
                  {hospitalEnName}
                </div>
              </div>
            </div>
            <div style={{ fontSize: '21px', fontWeight: 'bold', letterSpacing: '0.1em', marginTop: '10px', color: '#000', textAlign: 'center' }}>疾病诊断书</div>
          </div>

          <style>{`
            .dx-screen-table, .dx-screen-table td { border: 1.5px solid #000 !important; border-color: #000 !important; background: #fff !important; }
            .dx-screen-table { border-collapse: collapse !important; }
            .dx-screen-table .dx-half-divider { border-right: 1.5px solid #000 !important; }
            .dx-screen-table .dx-sign-divider { border-right: 1.5px solid #000 !important; }
            .dx-screen-table .dx-info-row td { padding: 2px 6px; font-size: 15px; line-height: 1.4; word-break: break-word; overflow-wrap: anywhere; }
            .dx-cell { display: flex; align-items: center; justify-content: center; min-height: 40px; padding: 2px 4px; font-size: 15px; line-height: 1.4; box-sizing: border-box; text-align: center; white-space: normal; word-break: break-word; overflow-wrap: anywhere; overflow: visible; border-right: 1.5px solid #000; }
            .dx-cell:last-child { border-right: 0 !important; }
            .dx-label-cell { white-space: nowrap; }
            .dx-person-second { border-top: 1.5px solid #000 !important; }
            .dx-person-second .dx-cell { min-height: 40px; }
            .dx-time-cell { height: 40px; display: flex; align-items: center; justify-content: center; padding: 0 8px; box-sizing: border-box; }
            .dx-sign-grid > div:not(:last-child) { border-right: 1.5px solid #000 !important; border-color: #000 !important; }
          `}</style>

          <div className="mt-[10px] text-right text-[15px]">
            交病人收执　　第
            {preview ? (
              <span className="inline-block min-w-[3.2em] text-center px-1">{form.receiptNo || '　　'}</span>
            ) : (
              <input
                value={form.receiptNo}
                onChange={(e) => update('receiptNo', e.target.value)}
                className="mx-1 inline-block border-0 border-b border-dotted border-slate-400 bg-transparent px-0 text-center text-[15px] outline-none focus:bg-amber-50/60"
                style={{ width: `${Math.max(4, (form.receiptNo || '').length + 1)}ch` }}
              />
            )}
            号
          </div>

          <div className="relative">
          <table className="dx-screen-table mt-[8px] w-full table-fixed border-collapse border-[1.5px] border-black text-[15px]">
            <colgroup>
              {/* 十列合计 100%，前六列正好 50%：与下面“入院/出院”中线同轴，一根竖线贯到底 */}
              <col style={{ width: '8%' }} /><col style={{ width: '11%' }} /><col style={{ width: '7%' }} /><col style={{ width: '10%' }} /><col style={{ width: '7%' }} />
              <col style={{ width: '7%' }} /><col style={{ width: '8%' }} /><col style={{ width: '12%' }} /><col style={{ width: '7%' }} /><col style={{ width: '23%' }} />
            </colgroup>
            <tbody>
              <tr>
                <td colSpan={10} className="border border-black px-2 text-center text-[18px] font-bold tracking-[0.03em]" style={{ height: 40, paddingTop: 0, paddingBottom: 0 }}>{title}住院病人疾病诊断书</td>
              </tr>
              <tr className="dx-info-row" style={{ height: 40 }}>
                <td className="dx-label-cell text-center align-middle">姓名</td>
                <td className="text-center align-middle">{preview ? <span className="whitespace-pre-wrap break-words">{form.name}</span> : <textarea rows={1} value={form.name} onChange={(e) => update('name', e.target.value)} className={autoCls} style={autoStyle} />}</td>
                <td className="dx-label-cell text-center align-middle">性别</td>
                <td className="text-center align-middle">{preview ? <span>{form.gender}</span> : <input value={form.gender} onChange={(e) => update('gender', e.target.value)} className={inputCls} />}</td>
                <td className="dx-label-cell text-center align-middle">年龄</td>
                <td className="text-center align-middle" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{preview ? <span className="whitespace-pre-wrap break-words">{form.age}</span> : <textarea rows={1} value={form.age} onChange={(e) => update('age', e.target.value)} className={autoCls} style={autoStyle} />}</td>
                <td className="dx-label-cell text-center align-middle">籍贯</td>
                <td className="text-left align-middle">{preview ? <span className="whitespace-pre-wrap break-words">{form.nativePlace}</span> : <textarea rows={1} list="dx-native-place-options" value={form.nativePlace} onChange={(e) => update('nativePlace', e.target.value)} className={autoCls} style={autoStyle} />}</td>
                <td className="dx-label-cell text-center align-middle">职业</td>
                <td className="text-left align-middle">{preview ? <span className="whitespace-pre-wrap break-words">{form.occupation}</span> : <textarea rows={1} value={form.occupation} onChange={(e) => update('occupation', e.target.value)} className={autoCls} style={autoStyle} placeholder="可直接输入" />}</td>
              </tr>
              <tr className="dx-info-row" style={{ height: 40 }}>
                <td className="dx-label-cell text-center align-middle">登记号</td>
                <td colSpan={5} className="text-left align-middle">{preview ? <span>{form.registrationNo}</span> : <input value={form.registrationNo} onChange={(e) => update('registrationNo', e.target.value)} className={inputCls} />}</td>
                <td className="dx-label-cell text-center align-middle">住院号</td>
                <td colSpan={3} className="text-left align-middle">{preview ? <span>{form.inpatientNo}</span> : <input value={form.inpatientNo} onChange={(e) => update('inpatientNo', e.target.value)} className={inputCls} />}</td>
              </tr>
              <tr className="dx-time-row">
                {/* 入院/出院也做成表格单元格：分割线就是第 6 列边界，和上面“17岁”“住院号”那条竖线同一条 */}
                <td colSpan={6} className="text-center align-middle whitespace-nowrap" style={{ height: 40, padding: '0 8px', fontSize: 15, lineHeight: 1.55 }}>
                  {preview ? (
                    <span>{formatDxDateTime(form.admissionAt)}入院</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setRangeAdm(toLocalInput(form.admissionAt).slice(0, 16));
                        setRangeDis(toLocalInput(form.dischargeAt).slice(0, 16));
                        setRangeOpen(true);
                      }}
                      className="inline-flex max-w-full items-center justify-center gap-1 whitespace-nowrap border-b border-dotted border-slate-400 px-1 py-0.5 hover:bg-amber-50/60"
                      title="一次设置入院与出院时间"
                    >
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      {toLocalInput(form.admissionAt).slice(0, 16).replace('T', ' ') || '设置入院时间'}
                      <span className="shrink-0">入院</span>
                    </button>
                  )}
                </td>
                <td colSpan={4} className="text-center align-middle whitespace-nowrap" style={{ height: 40, padding: '0 8px', fontSize: 15, lineHeight: 1.55 }}>
                  {preview ? (
                    <span>{formatDxDateTime(form.dischargeAt)}出院</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setRangeAdm(toLocalInput(form.admissionAt).slice(0, 16));
                        setRangeDis(toLocalInput(form.dischargeAt).slice(0, 16));
                        setRangeOpen(true);
                      }}
                      className="inline-flex max-w-full items-center justify-center gap-1 whitespace-nowrap border-b border-dotted border-slate-400 px-1 py-0.5 hover:bg-amber-50/60"
                      title="一次设置入院与出院时间"
                    >
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      {toLocalInput(form.dischargeAt).slice(0, 16).replace('T', ' ') || '设置出院时间'}
                      <span className="shrink-0">出院</span>
                    </button>
                  )}
                </td>
              </tr>
              <tr>
                <td colSpan={10} className="border border-black px-4 py-[12px] align-top" style={{ minHeight: '20mm' }}>
                  <div className="leading-[2]">
                    <div className="flex items-start gap-0">
                      <div className="shrink-0 pt-[1px]">出院诊断：</div>
                      {preview ? (
                        <span className="min-w-0 flex-1 whitespace-pre-wrap">{withSerialNumbersAndIcd(form.diagnosis, icdCodeMap, showIcd)}</span>
                      ) : (
                        <>
                          <textarea value={form.diagnosis} onChange={(e) => update('diagnosis', e.target.value)} rows={1} placeholder="在冒号后直接输入，或点右侧“选诊断”" onInput={(e) => { const t = e.currentTarget; t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; }} className="min-h-[26px] min-w-0 flex-1 resize-none overflow-hidden bg-transparent px-1 text-[14px] leading-[1.9] outline-none" />
                          <button type="button" onClick={() => setDiagnosisPickerOpen(true)} className="ml-1 mt-[2px] inline-flex shrink-0 items-center gap-1 rounded border border-slate-300 bg-white px-2 py-[3px] text-[12px] text-slate-600 hover:border-slate-400 hover:text-slate-900">
                            <Stethoscope className="h-3.5 w-3.5" /> 选诊断
                          </button>
                        </>
                      )}
                    </div>
                    <div className="mt-[4px] flex items-start gap-0">
                      <span className="shrink-0 pt-[1px]">出院医嘱：</span>
                      {preview ? (
                        <span className="min-w-0 flex-1 whitespace-pre-wrap">{adviceAsTyped(form.advice)}</span>
                      ) : (
                        <>
                          <textarea value={form.advice} onChange={(e) => update('advice', e.target.value)} rows={1} onInput={(e) => { const t = e.currentTarget; t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; }} className="min-h-[26px] min-w-0 flex-1 resize-none overflow-hidden bg-transparent px-1 text-[14px] leading-[1.9] outline-none" />
                          <button type="button" onClick={() => setDrugPickerOpen((v) => !v)} className="ml-1 mt-[2px] inline-flex shrink-0 items-center gap-1 rounded border border-slate-300 bg-white px-2 py-[3px] text-[12px] text-slate-600 hover:border-slate-400 hover:text-slate-900">
                            <Pill className="h-3.5 w-3.5" /> 开药
                          </button>
                        </>
                      )}
                    </div>
                    {!preview && drugPickerOpen && (
                      <div className="mt-2 max-w-[760px] space-y-2">
                        <div className="flex items-center gap-2">
                          <DrugSelect
                            placeholder=""
                            onChange={(drug) => {
                              if (!drug) return;
                              const m = String(drug.spec || '').match(/(\d+(?:\.\d+)?)\s*(mg|g|ml|μg|ug|片|粒|袋|支)/i);
                              setDrugDraft({
                                drug,
                                name: drug.genericName,
                                manufacturer: drug.manufacturer || '',
                                dosageForm: drug.dosageForm || '普通片',
                                spec: drug.spec || '',
                                dose: m ? m[1] : '',
                                unit: m ? m[2].replace('ug', 'μg') : 'mg',
                                frequency: drug.defaultFrequency || FREQUENCY_OPTIONS[0],
                                route: ROUTE_OPTIONS[0],
                                timing: '早晚分服',
                                days: '',
                                qty: '1',
                                qtyUnit: '盒',
                                note: '',
                              });
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setDrugDraft({
                              name: '', manufacturer: '', dosageForm: '普通片', spec: '',
                              dose: '', unit: 'mg', frequency: FREQUENCY_OPTIONS[0],
                              route: ROUTE_OPTIONS[0], timing: '早晚分服', days: '',
                              qty: '1', qtyUnit: '盒', note: '',
                            })}
                            className="shrink-0 rounded border border-dashed border-emerald-500 px-3 py-1.5 text-[12px] text-emerald-700 hover:bg-emerald-50"
                          >
                            + 自定义药物
                          </button>
                        </div>
                        {drugDraft && (
                          <div className="rounded-md border border-emerald-300 bg-emerald-50/40 p-3">
                            <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-slate-700">
                              <span>{drugDraft.drug ? '已选药物，可继续修改' : '自定义药物'}</span>
                              <button type="button" onClick={() => setDrugDraft(null)} className="text-slate-400 hover:text-rose-500">×</button>
                            </div>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                              <label className="block text-[11px] text-slate-600">药名 *
                                <input value={drugDraft.name} onChange={(e) => setDrugDraft((p) => (p ? { ...p, name: e.target.value } : p))} placeholder="药品名称" className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none focus:border-emerald-400" />
                              </label>
                              <label className="block text-[11px] text-slate-600">厂家
                                <input value={drugDraft.manufacturer} onChange={(e) => setDrugDraft((p) => (p ? { ...p, manufacturer: e.target.value } : p))} placeholder="生产厂家" className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none focus:border-emerald-400" />
                              </label>
                              <label className="block text-[11px] text-slate-600">剂型
                                <select value={drugDraft.dosageForm} onChange={(e) => setDrugDraft((p) => (p ? { ...p, dosageForm: e.target.value } : p))} className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none">
                                  {['普通片', '薄膜衣片', '缓释片', '胶囊', '口服液', '颗粒', '注射液', '其他'].map((f) => <option key={f} value={f}>{f}</option>)}
                                </select>
                              </label>
                              <label className="block text-[11px] text-slate-600">规格
                                <input value={drugDraft.spec} onChange={(e) => setDrugDraft((p) => (p ? { ...p, spec: e.target.value } : p))} placeholder="如 50mg*7片" className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none focus:border-emerald-400" />
                              </label>
                              <label className="block text-[11px] text-slate-600">每次剂量
                                <div className="mt-0.5 flex gap-1">
                                  <input value={drugDraft.dose} onChange={(e) => setDrugDraft((p) => (p ? { ...p, dose: e.target.value } : p))} placeholder="如 50" className="h-8 min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 text-[12px] outline-none focus:border-emerald-400" />
                                  <select value={drugDraft.unit} onChange={(e) => setDrugDraft((p) => (p ? { ...p, unit: e.target.value } : p))} className="h-8 w-16 rounded border border-slate-300 bg-white px-1 text-[12px] outline-none">
                                    {['mg', 'g', 'ml', 'μg', '片', '粒', '袋', '支'].map((u) => <option key={u} value={u}>{u}</option>)}
                                  </select>
                                </div>
                              </label>
                              <label className="block text-[11px] text-slate-600">频次
                                <select value={drugDraft.frequency} onChange={(e) => setDrugDraft((p) => (p ? { ...p, frequency: e.target.value } : p))} className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none">
                                  {FREQUENCY_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                                </select>
                              </label>
                              <label className="block text-[11px] text-slate-600">用法
                                <select value={drugDraft.route} onChange={(e) => setDrugDraft((p) => (p ? { ...p, route: e.target.value } : p))} className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none">
                                  {ROUTE_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                                </select>
                              </label>
                              <label className="block text-[11px] text-slate-600">服用时间
                                <select value={drugDraft.timing} onChange={(e) => setDrugDraft((p) => (p ? { ...p, timing: e.target.value } : p))} className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none">
                                  {['不分', '早晚分服', '早中晚分服', '早上', '中午', '晚上', '睡前', '空腹', '饭后', '必要时'].map((t) => <option key={t} value={t}>{t}</option>)}
                                </select>
                              </label>
                              <label className="block text-[11px] text-slate-600">疗程（天）
                                <input value={drugDraft.days} onChange={(e) => setDrugDraft((p) => (p ? { ...p, days: e.target.value } : p))} placeholder="如 28" className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none" />
                              </label>
                              <label className="block text-[11px] text-slate-600">数量
                                <div className="mt-0.5 flex gap-1">
                                  <input value={drugDraft.qty} onChange={(e) => setDrugDraft((p) => (p ? { ...p, qty: e.target.value } : p))} className="h-8 min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 text-[12px] outline-none" />
                                  <select value={drugDraft.qtyUnit} onChange={(e) => setDrugDraft((p) => (p ? { ...p, qtyUnit: e.target.value } : p))} className="h-8 w-16 rounded border border-slate-300 bg-white px-1 text-[12px] outline-none">
                                    {['盒', '瓶', '支', '袋'].map((u) => <option key={u} value={u}>{u}</option>)}
                                  </select>
                                </div>
                              </label>
                            </div>
                            <label className="mt-2 block text-[11px] text-slate-600">备注（作用/用途）
                              <input value={drugDraft.note} onChange={(e) => setDrugDraft((p) => (p ? { ...p, note: e.target.value } : p))} placeholder="如 稳定心境、控制思维奔逸" className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px] outline-none" />
                            </label>
                            <div className="mt-2 border-t border-emerald-200 pt-2 text-[11px] text-slate-500">
                              处方预览：{drugDraft.name || '药品名称'}{drugDraft.manufacturer ? `[${drugDraft.manufacturer}]` : ''}{drugDraft.spec ? `[${drugDraft.spec}]` : ''} × {drugDraft.qty || '1'}{drugDraft.qtyUnit}
                              ；{drugDraft.route}，每次{drugDraft.dose || '—'}{drugDraft.unit}，{drugDraft.frequency.replace(/[（(].*?[)）]/g, '')}{drugDraft.timing !== '不分' ? `，${drugDraft.timing}` : ''}{drugDraft.days ? `，疗程${drugDraft.days}天` : ''}
                            </div>
                            <div className="mt-2 flex justify-end gap-2">
                              <button type="button" onClick={() => setDrugDraft(null)} className="rounded border border-slate-300 bg-white px-3 py-1 text-[11px] text-slate-600">取消</button>
                              <button
                                type="button"
                                onClick={() => {
                                  const name = drugDraft.name.trim();
                                  if (!name) { toast.error('请先填写药名'); return; }
                                  const freq = drugDraft.frequency.replace(/[（(].*?[)）]/g, '');
                                  const dose = drugDraft.dose.trim();
                                  const nextNo = form.advice.split('\n').filter((l) => /^\s*\d+\./.test(l)).length + 1;
                                  const head = `${nextNo}. ${name}${drugDraft.manufacturer.trim() ? `[${drugDraft.manufacturer.trim()}]` : ''}${drugDraft.spec.trim() ? `[${drugDraft.spec.trim()}]` : ''} × ${drugDraft.qty.trim() || '1'}${drugDraft.qtyUnit}`;
                                  const body = `${drugDraft.route}，每次${dose ? `${dose}${drugDraft.unit}` : '按说明书'}，${freq}${drugDraft.timing !== '不分' ? `，${drugDraft.timing}` : ''}${drugDraft.days.trim() ? `，疗程${drugDraft.days.trim()}天` : ''}${drugDraft.note.trim() ? `；备注：${drugDraft.note.trim()}` : ''}`;
                                  const line = `${head}；${body}`;
                                  setForm((prev) => ({ ...prev, advice: prev.advice ? `${prev.advice}\n${line}` : line }));
                                  setDrugDraft(null);
                                }}
                                className="rounded bg-emerald-600 px-3 py-1 text-[11px] font-medium text-white hover:bg-emerald-700"
                              >添加到处方</button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </td>
              </tr>
              <tr className="dx-sign-row">
                {/* 签名行也按列切：第 6 列结束处就是中线，和上面三根竖线同一条 */}
                <td colSpan={2} className="text-center align-middle" style={{ height: 40, padding: '2px 6px', fontSize: 15 }}>科医生</td>
                <td colSpan={4} className="relative text-left align-middle" style={{ height: 40, padding: '2px 12px', fontSize: 15 }}>
                  {deptSealOn && (
                    <img
                      src={deptSealImg}
                      alt="科室章"
                      className="pointer-events-none absolute opacity-90"
                      style={{
                        width: '40mm',
                        height: '30mm',
                        maxWidth: 'none',
                        maxHeight: 'none',
                        objectFit: 'contain',
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%) rotate(-8deg)',
                        zIndex: 2,
                      }}
                    />
                  )}
                  {preview ? (
                    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                      {doctorSignList.map((d, i) => (
                        <span key={`${d.name}-${i}`} className="inline-flex items-center gap-2 whitespace-nowrap">
                          <span>{d.name}</span>
                          {d.sig && (
                            <img
                              src={d.sig}
                              alt={`${d.name}签名`}
                              className="pointer-events-none select-none"
                              style={{ height: 34, maxWidth: 110, objectFit: 'contain' }}
                            />
                          )}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <SignatureSelect
                      role="doctor"
                      value={form.doctorName || undefined}
                      editable
                      hideLabel
                      variant="button"
                      width={180}
                      onSelect={(doc) => update('doctorName', doc.name)}
                      onRevoke={() => update('doctorName', '')}
                    />
                  )}
                </td>
                <td colSpan={2} className="text-center align-middle" style={{ height: 40, padding: '2px 6px', fontSize: 15 }}>签发日期</td>
                <td colSpan={2} className="relative text-center align-middle" style={{ height: 40, padding: '2px 6px', fontSize: 15, overflow: 'visible' }}>
                  {sealOn && (
                    <img
                      src={hospitalSeal}
                      alt="业务专用章"
                      className="pointer-events-none absolute opacity-90"
                      style={{
                        width: '40mm',
                        height: '40mm',
                        maxWidth: 'none',
                        maxHeight: 'none',
                        objectFit: 'contain',
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 1,
                      }}
                    />
                  )}
                  <span className="relative z-10 inline-block w-full">
                    {preview ? (
                      <span className="whitespace-nowrap">{dateOnlyCn(form.issueDate)}</span>
                    ) : (
                      <DatePicker
                        value={chineseDateToIso(dateOnlyCn(form.issueDate))}
                        onChange={(v) => update('issueDate', isoToChineseDate(v))}
                        placeholder="请选择签发日期"
                        className="h-8 border-0 bg-transparent px-0 text-center text-[13px] shadow-none hover:bg-transparent"
                      />
                    )}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          {/* 印章已挂到签名行对应单元格内定位：科室章压“科医生+医生姓名”，业务专用章压“签发日期” */}
          </div>
          <div className="mt-auto pt-4 text-center text-[12px] tracking-[0.25em] text-slate-700">第 1 页</div>
        </div>
      </div>

      <div className="text-xs text-slate-400">
        当前为{preview ? '预览' : '填写'}模式；点击“预览”查看最终版式，点击“打印”按当前填写内容出纸。
      </div>

      <Dialog open={rangeOpen} onOpenChange={setRangeOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">设置入院与出院时间</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">入院时间</label>
              <input
                type="datetime-local"
                step="1"
                value={rangeAdm}
                onChange={(e) => setRangeAdm(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">出院时间</label>
              <input
                type="datetime-local"
                step="1"
                value={rangeDis}
                onChange={(e) => setRangeDis(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRangeOpen(false)}>取消</Button>
            <Button
              type="button"
              onClick={() => {
                update('admissionAt', rangeAdm ? `${rangeAdm}:00`.slice(0, 19) : '');
                update('dischargeAt', rangeDis ? `${rangeDis}:00`.slice(0, 19) : '');
                setRangeOpen(false);
              }}
            >
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={signPickerOpen} onOpenChange={setSignPickerOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>选择签发医师（可多选，可搜索）</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <input
              value={signSearch}
              onChange={(e) => setSignSearch(e.target.value)}
              placeholder="搜索医师姓名 / 职称 / 科室"
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-rose-400"
            />
            <div className="flex min-h-[26px] flex-wrap items-center gap-1.5">
              {signingNames.length === 0 && (
                <span className="text-xs text-slate-400">未选择医师（点下方姓名可勾选，可多选）</span>
              )}
              {signingNames.map((n) => (
                <span
                  key={n}
                  className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-xs text-rose-700"
                >
                  {n}
                  <button
                    type="button"
                    onClick={() => toggleSigningName(n)}
                    className="text-rose-400 hover:text-rose-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="max-h-[46vh] divide-y overflow-auto rounded border border-slate-200">
              {filteredDoctors.length === 0 && (
                <div className="px-3 py-6 text-center text-xs text-slate-400">没有匹配的医师</div>
              )}
              {filteredDoctors.map((d) => {
                const sig = getSignatureByName(d.name, 'doctor');
                const active = signingNames.includes(d.name);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleSigningName(d.name)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50 ${active ? 'bg-rose-50' : ''}`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${active ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-300 bg-white'}`}
                    >
                      {active && <Check className="h-3 w-3" />}
                    </span>
                    <span className="w-20 shrink-0 text-[13px] font-medium text-slate-800">{d.name}</span>
                    <span className="min-w-0 flex-1 truncate text-[11px] text-slate-400">
                      {[d.title, d.department].filter(Boolean).join(' · ')}
                    </span>
                    {sig ? (
                      <img src={sig} alt="签名" style={{ height: 26, maxWidth: 84, objectFit: 'contain' }} />
                    ) : (
                      <span className="text-[11px] text-slate-300">暂无签名</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                update('doctorName', '');
                setSignPickerOpen(false);
              }}
            >
              清空
            </Button>
            <Button onClick={() => setSignPickerOpen(false)}>完成</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DiagnosisPicker
        open={diagnosisPickerOpen}
        onClose={() => setDiagnosisPickerOpen(false)}
        mode="multiple"
        title="选择出院诊断"
        selectedNames={splitDiagnosisNames(form.diagnosis)}
        onSelect={(items) => {
          const names = items.map((it) => it.name).filter(Boolean);
          if (names.length) {
            setForm((prev) => ({
              ...prev,
              diagnosis: names.map((n, i) => `${i + 1}. ${n}`).join('；'),
            }));
          }
          setDiagnosisPickerOpen(false);
        }}
      />

      <datalist id="dx-native-place-options">
        {NATIVE_PLACES.map((v) => <option value={v} key={v} />)}
      </datalist>
      <datalist id="dx-occupation-options">
        {OCCUPATIONS.map((v) => <option value={v} key={v} />)}
      </datalist>
    </div>
  );
}






