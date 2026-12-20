import { useState, useEffect, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { splitDiagnosisNames, joinDiagnosisNames } from '@client/src/utils/diagnosis-split';
import { toast } from 'sonner';
import {
  FileText,
  User,
  Search,
  Calendar,
  BedDouble,
  Stethoscope,
  Scissors,
  LogOut,
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Save,
  FileCheck,
  Edit3,
  Printer,
  UserCog,
  ChevronDown,
  Check,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { SearchableInput } from '@client/src/components/SearchableInput';
import { ETHNIC_GROUPS } from '@client/src/data/ethnic-groups';
import { CHINA_ADDRESS_OPTIONS, CHINA_NATIVE_PLACE_OPTIONS } from '@client/src/data/china-regions';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import type { Patient } from '@client/src/data/patients';
import { listInpatients } from '@client/src/api/his';
import * as api from '@client/src/api';
import type { HisInpatient } from '@shared/api.interface';
import { useEmrPatientSafe } from './EmrPatientContext';
import { printFullHtml, buildPrintInfoBar } from './utils/print-utils';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { DEFAULT_DOCTORS, type Doctor } from '@client/src/data/doctors';
import { DiagnosisPicker } from '@client/src/components/DiagnosisPicker';
import type { DiagnosisEntry } from '@client/src/data/diagnosis-loader';import { logger } from '@lark-apaas/client-toolkit/logger';


// 住院文书标签：仅保留底部蓝色指示线，去掉浏览器默认的整圈选中边框
const inpatientTabClass =
  'inline-flex items-center gap-1.5 h-10 px-4 rounded-none border-0 border-b-2 border-b-transparent bg-transparent text-slate-500 shadow-none transition-colors hover:text-slate-800 focus-visible:outline-none focus-visible:ring-0 data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-blue-600 data-[state=active]:shadow-none';

interface InpatientRecord {
  id: string;
  name: string;
  patientId: string;
  gender: string;
  age: string;
  dept: string;
  ward: string;
  bedNo: string;
  admitDate: string;
  diagnosis: string;
  status: 'active' | 'pending-review' | 'completed' | 'draft';
  doctor: string;
  /** 患者主档 ID（住院记录里的 patientId 是主档 id，用于回写医师分工） */
  masterPatientId?: string;
  superiorDoctor?: string;
  attendingDoctor?: string;
  primaryDoctor?: string;
  dischargeDate?: string;
  outpatientDiagnosis?: string;
  admissionDiagnosis?: string;
  dischargeDiagnosis?: string;
  idCard?: string;
  birthDate?: string;
  nativePlace?: string;
  nationality?: string;
  maritalStatus?: string;
  occupation?: string;
  workUnit?: string;
  address?: string;
  phone?: string;
  contactName?: string;
  contactPhone?: string;
  contactRelation?: string;
  nursingGrade?: string;
  dietType?: string;
  admissionRoute?: string;
  dischargeOutcome?: string;
}

interface ProgressNote {
  date: string;
  doctor: string;
  type: string;
  content: string;
}

/**
 * 将后端住院患者转换为页面使用的 InpatientRecord
 */
function inpatientToRecord(p: HisInpatient): InpatientRecord {
  const dept = p.currentDeptName || p.admittingDeptName || '';
  return {
    id: p.id,
    name: p.patientName,
    patientId: p.inpatientNo,
    gender: p.gender || '',
    age: String(p.age ?? '').trim(),
    dept,
    ward: p.ward || deriveWardFromDept(dept),
    bedNo: p.bedNo || '',
    admitDate: p.admissionDate || '',
    diagnosis: p.diagnosis || '',
    status: p.status === 'discharged' ? 'completed' : 'active',
    doctor: '',
    masterPatientId: p.patientId || '',
    superiorDoctor: (p as unknown as { superiorDoctor?: string }).superiorDoctor || '',
    attendingDoctor: (p as unknown as { attendingDoctor?: string }).attendingDoctor || '',
    primaryDoctor: (p as unknown as { primaryDoctor?: string }).primaryDoctor || '',
    dischargeDate: (p as unknown as { dischargeDate?: string }).dischargeDate || '',
    outpatientDiagnosis: (p as unknown as { outpatientDiagnosis?: string }).outpatientDiagnosis || '',
    admissionDiagnosis:
      (p as unknown as { admissionDiagnosis?: string }).admissionDiagnosis || p.diagnosis || '',
    dischargeDiagnosis: (p as unknown as { dischargeDiagnosis?: string }).dischargeDiagnosis || '',
    idCard: p.idCard || '',
    birthDate: (p as unknown as { birthDate?: string }).birthDate || '',
    nativePlace: (p as unknown as { nativePlace?: string }).nativePlace || '',
    nationality: (p as unknown as { nationality?: string }).nationality || '',
    maritalStatus: (p as unknown as { maritalStatus?: string }).maritalStatus || '',
    occupation: (p as unknown as { occupation?: string }).occupation || '',
    workUnit: (p as unknown as { workUnit?: string }).workUnit || '',
    address: p.address || '',
    contactName: (p as unknown as { contactName?: string }).contactName || '',
    contactPhone: (p as unknown as { contactPhone?: string }).contactPhone || '',
    contactRelation: (p as unknown as { contactRelation?: string }).contactRelation || '',
    phone: p.phone || '',
    nursingGrade: (p as unknown as { nursingGrade?: string }).nursingGrade || '',
    dietType: (p as unknown as { dietType?: string }).dietType || '',
    admissionRoute: (p as unknown as { admissionRoute?: string }).admissionRoute || '',
    dischargeOutcome: (p as unknown as { dischargeOutcome?: string }).dischargeOutcome || '',
  };
}

const EMPTY_NOTE = '';

const EMPTY_PROGRESS_NOTES: ProgressNote[] = [];

/** 把后端的日期/ISO 统一转成 datetime-local 需要的 2026-12-16T20:30 */
function toDateTimeInput(value?: string): string {
  if (!value) return '';
  const m = String(value).match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return '';
  const hh = m[4] || '00';
  const mm = m[5] || '00';
  return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}T${String(hh).padStart(2, '0')}:${mm}`;
}

function nowDateTimeInput(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function dateTimeInputToText(value: string): string {
  return value ? value.replace('T', ' ') : '';
}

function dateTimeValue(value?: string): number {
  if (!value) return 0;
  const t = Date.parse(String(value).replace(' ', 'T'));
  return Number.isNaN(t) ? 0 : t;
}

/* 诊断选择器候选：常用诊断组合库全量键 */

const EMPTY_EXTRA_FORM = {
  idCard: '',
  birthDate: '',
  nativePlace: '',
  nationality: '',
  maritalStatus: '',
  occupation: '',
  workUnit: '',
  address: '',
  phone: '',
  contactName: '',
  contactPhone: '',
  contactRelation: '',
};

/** 常驻医师：医院账号库里可能没有，这里兜底补上并置顶 */
const SETTINGS_PINNED_DOCTORS = ['乐可', '奶蛙', '黄昕柔', '小乖'];

/** 医师分工选择器：存姓名，支持搜索姓名/科室/职称，含乐可、黄昕柔、小乖、奶蛙 */
function DoctorNamePicker({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (name: string) => void;
  placeholder: string;
}) {
  const { doctors } = useDoctors();
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');

  const people = useMemo(() => {
    const base: Array<{ name: string; title: string; department: string }> = doctors.map((d) => ({
      name: d.name,
      title: d.title || '',
      department: d.department || '',
    }));
    const names = new Set(base.map((p) => p.name));
    SETTINGS_PINNED_DOCTORS.forEach((name) => {
      if (names.has(name)) return;
      const d = DEFAULT_DOCTORS.find((x: Doctor) => x.name === name);
      if (d) {
        base.push({ name: d.name, title: d.title || '', department: d.department || '' });
        names.add(name);
      }
    });
    const rank = (name: string) => {
      const idx = SETTINGS_PINNED_DOCTORS.indexOf(name);
      return idx === -1 ? SETTINGS_PINNED_DOCTORS.length : idx;
    };
    return base.sort((a, b) => rank(a.name) - rank(b.name));
  }, [doctors]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return people;
    return people.filter((p) => [p.name, p.title, p.department].join(' ').toLowerCase().includes(kw));
  }, [people, keyword]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between font-normal h-9 px-3">
          <span className={`flex items-center gap-2 truncate ${value ? 'text-slate-800' : 'text-slate-400'}`}>
            <Stethoscope className="w-4 h-4 shrink-0" />
            {value || placeholder}
          </span>
          <ChevronDown className="w-4 h-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0 flex flex-col overflow-hidden" align="start" side="bottom" sideOffset={4}>
        <div className="relative p-2 flex-shrink-0 border-b border-slate-100">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="输入姓名/科室/职称搜索"
            className="pl-8 h-8 text-sm"
            autoFocus
          />
        </div>
        <div className="overflow-y-auto overflow-x-hidden flex-1 min-h-0 p-1" style={{ maxHeight: 300 }}>
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">未找到匹配的医生</div>
          ) : (
            filtered.map((p) => (
              <div
                key={p.name}
                onClick={() => {
                  onChange(p.name);
                  setOpen(false);
                  setKeyword('');
                }}
                className={`px-2 py-2 rounded-md cursor-pointer hover:bg-slate-100 ${value === p.name ? 'bg-blue-50' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">{p.name}</span>
                  {value === p.name ? <Check className="w-4 h-4 text-blue-600" /> : <span className="text-xs text-blue-600">{p.title}</span>}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">{p.department}</div>
              </div>
            ))
          )}
        </div>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setOpen(false);
            }}
            className="flex-shrink-0 border-t border-slate-100 py-2 text-xs text-slate-500 hover:bg-slate-50"
          >
            清除选择
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}

export default function InpatientEmrPage({ settingsMode = false }: { settingsMode?: boolean } = {}) {
  const [selectedId, setSelectedId] = useState('');
  const [activeTab, setActiveTab] = useState('admission');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'admitted' | 'discharged'>('admitted');
  const [inpatients, setInpatients] = useState<InpatientRecord[]>([]);
  const [inpatientsLoading, setInpatientsLoading] = useState(true);
  const [admissionSigned, setAdmissionSigned] = useState(false);
  const [operationSigned, setOperationSigned] = useState(false);
  const [dischargeSigned, setDischargeSigned] = useState(false);
  const [isAdmissionEditing, setIsAdmissionEditing] = useState(false);
  /* 医师分工设置：上级医师/主治医师/管床医师，保存到患者主档，住院病案首页自动带出 */
  const [doctorDialogOpen, setDoctorDialogOpen] = useState(false);
  const [superiorDoctor, setSuperiorDoctor] = useState('');
  const [attendingDoctor, setAttendingDoctor] = useState('');
  const [primaryDoctor, setPrimaryDoctor] = useState('');
  const [doctorSaving, setDoctorSaving] = useState(false);
  /* 住院设置：诊断 / 起止时间 / 在院出院状态 */
  const [admissionDateInput, setAdmissionDateInput] = useState('');
  const [dischargeDateInput, setDischargeDateInput] = useState('');
  const [outpatientDiagnosisInput, setOutpatientDiagnosisInput] = useState('');
  const [admissionDiagnosisInput, setAdmissionDiagnosisInput] = useState('');
  const [dischargeDiagnosisInput, setDischargeDiagnosisInput] = useState('');
  const [inHospitalInput, setInHospitalInput] = useState(true);
  const [nursingGradeInput, setNursingGradeInput] = useState('');
  const [dietTypeInput, setDietTypeInput] = useState('');
  const [admissionRouteInput, setAdmissionRouteInput] = useState('');
  const [dischargeOutcomeInput, setDischargeOutcomeInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [diagnosisPickTarget, setDiagnosisPickTarget] = useState<'outpatient' | 'admission' | 'discharge' | null>(null);
  const [diagnosisDraft, setDiagnosisDraft] = useState<Record<'outpatient' | 'admission' | 'discharge', string>>({
    outpatient: '',
    admission: '',
    discharge: '',
  });
  const diagnosisValueOf = (target: 'outpatient' | 'admission' | 'discharge'): string =>
    target === 'outpatient' ? outpatientDiagnosisInput : target === 'admission' ? admissionDiagnosisInput : dischargeDiagnosisInput;
  const setDiagnosisValueOf = (target: 'outpatient' | 'admission' | 'discharge', value: string): void => {
    if (target === 'outpatient') setOutpatientDiagnosisInput(value);
    else if (target === 'admission') setAdmissionDiagnosisInput(value);
    else setDischargeDiagnosisInput(value);
  };
  const diagnosisTags = (value: string): string[] => splitDiagnosisNames(value);
  const appendDiagnosis = (target: 'outpatient' | 'admission' | 'discharge', name: string): void => {
    /* 诊断全名里的中文逗号必须保留，只清理系统使用的顿号/分号分隔符 */
    const clean = name.trim().replace(/[、；;\n]/g, '');
    if (!clean) return;
    const tags = diagnosisTags(diagnosisValueOf(target));
    if (tags.includes(clean)) return;
    setDiagnosisValueOf(target, joinDiagnosisNames(splitDiagnosisNames(joinDiagnosisNames([...tags, clean]))));
  };
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [extraForm, setExtraForm] = useState({ ...EMPTY_EXTRA_FORM });
  const [admissionNote, setAdmissionNote] = useState(EMPTY_NOTE);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [, setEmrPatient] = useEmrPatientSafe();

  // 住院患者列表直接读取后端，不再使用本地示例患者
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setInpatientsLoading(true);
      try {
        const data = await listInpatients({ page: 1, pageSize: 500 });
        if (!cancelled) setInpatients((data.items || []).map(inpatientToRecord));
      } catch (err) {
        if (!cancelled) {
          setInpatients([]);
          toast.error(err instanceof Error ? err.message : '住院患者加载失败');
        }
      } finally {
        if (!cancelled) setInpatientsLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, []);

  // 初始加载：URL 有 patientId 则选中对应患者，否则默认选中第一个
  useEffect(() => {
    if (inpatients.length === 0) return;
    if (selectedId) return; // 已有选中项不覆盖

    const urlPatientId = searchParams.get('patientId');
    let targetId = '';

    if (urlPatientId) {
      const found = inpatients.find(
        (p) => p.id === urlPatientId || p.patientId === urlPatientId,
      );
      if (found) {
        targetId = found.id;
        if (found.status === 'completed') setStatusFilter('discharged');
      }
    }

    if (!targetId) {
      const admitted = inpatients
        .filter((p) => p.status !== 'completed')
        .sort((a, b) => dateTimeValue(b.admitDate) - dateTimeValue(a.admitDate));
      targetId = (admitted[0] || inpatients[0]).id;
    }

    if (targetId) {
      setSelectedId(targetId);
      // 同步加载入院记录内容
      try {
        const saved = localStorage.getItem(`emr_admission_note_${targetId}`);
        setAdmissionNote(saved || EMPTY_NOTE);
      } catch {
        setAdmissionNote(EMPTY_NOTE);
      }
    }
  }, [inpatients, searchParams, selectedId]);

  // 选中患者变化时，同步到 EMR 全局 Context（供其他子页面使用）
  useEffect(() => {
    const selected = inpatients.find((p) => p.id === selectedId);
    if (!selected) {
      setEmrPatient(null);
      return;
    }
    // 转换回 Patient 格式供 Context 使用
    const patient: Patient = {
      id: selected.id,
      patientNo: selected.patientId,
      inpatientNo: selected.patientId,
      name: selected.name,
      gender: selected.gender,
      age: selected.age,
      phone: selected.phone || '',
      idCard: selected.idCard || '',
      address: selected.address || '',
      birthDate: selected.birthDate || '',
      nativePlace: selected.nativePlace || '',
      nationality: selected.nationality || '',
      maritalStatus: selected.maritalStatus || '',
      occupation: selected.occupation || '',
      workUnit: selected.workUnit || '',
      contactName: selected.contactName || '',
      contactPhone: selected.contactPhone || '',
      contactRelation: selected.contactRelation || '',
      department: selected.dept,
      bedNo: selected.bedNo,
      patientType: '住院',
      admissionDate: selected.admitDate,
      diagnosis: selected.diagnosis,
      outpatientDiagnosis: selected.outpatientDiagnosis,
      admissionDiagnosis: selected.admissionDiagnosis,
      dischargeDiagnosis: selected.dischargeDiagnosis,
      status: selected.status,
    };
    setEmrPatient(patient);
  }, [selectedId, inpatients, setEmrPatient]);

  // URL patientId 变化时同步选中态（从其他页面跳转过来时）
  useEffect(() => {
    const urlPatientId = searchParams.get('patientId');
    if (!urlPatientId || inpatients.length === 0) return;
    const found = inpatients.find(
      (p) => p.id === urlPatientId || p.patientId === urlPatientId,
    );
    if (found && found.id !== selectedId) {
      setSelectedId(found.id);
      try {
        const saved = localStorage.getItem(`emr_admission_note_${found.id}`);
        setAdmissionNote(saved || EMPTY_NOTE);
      } catch {
        setAdmissionNote(EMPTY_NOTE);
      }
      setIsAdmissionEditing(false);
    }
  }, [searchParams, inpatients, selectedId]);

  const handleSign = async (key: 'admission' | 'operation' | 'discharge', label: string) => {
    if (await showConfirm(`确认签署${label}吗？`)) {
      if (key === 'admission') setAdmissionSigned(true);
      if (key === 'operation') setOperationSigned(true);
      if (key === 'discharge') setDischargeSigned(true);
      toast.success('签名成功');
    }
  };

  const handleRevoke = async (key: 'admission' | 'operation' | 'discharge') => {
    if (await showConfirm('确认撤销签名吗？')) {
      if (key === 'admission') setAdmissionSigned(false);
      if (key === 'operation') setOperationSigned(false);
      if (key === 'discharge') setDischargeSigned(false);
      toast.info('已撤销签名');
    }
  };

  const filteredPatients = inpatients
    .filter((p) => {
      if (statusFilter === 'admitted') return p.status === 'active' || p.status === 'pending-review' || p.status === 'draft';
      return p.status === 'completed';
    })
    .filter(
      (p) =>
        p.name.includes(searchKeyword) ||
        p.patientId.includes(searchKeyword) ||
        p.diagnosis.includes(searchKeyword)
    )
    /* 入院最晚的排最上面 */
    .sort((a, b) => dateTimeValue(b.admitDate) - dateTimeValue(a.admitDate));

  const admittedCount = inpatients.filter(
    (p) => p.status === 'active' || p.status === 'pending-review' || p.status === 'draft'
  ).length;
  const dischargedCount = inpatients.filter((p) => p.status === 'completed').length;

  /* 实际住院天数：按当前表单里的入院/出院时间实时算 */
  const hospitalDays = (() => {
    const start = dateTimeValue(admissionDateInput);
    const end = dateTimeValue(dischargeDateInput) || (inHospitalInput ? Date.now() : 0);
    if (!start || !end) return '';
    return String(Math.max(1, Math.ceil((end - start) / 86400000)));
  })();

  const selectedPatient = inpatients.find((p) => p.id === selectedId);

  const openDoctorDialog = () => {
    if (!selectedPatient) return;
    setSuperiorDoctor(selectedPatient.superiorDoctor || '');
    setAttendingDoctor(selectedPatient.attendingDoctor || '');
    setPrimaryDoctor(selectedPatient.primaryDoctor || '');
    setDoctorDialogOpen(true);
  };

  /* 切换患者时把住院设置表单回填成该患者当前值 */
  useEffect(() => {
    const p = inpatients.find((item) => item.id === selectedId);
    if (!p) return;
    setSuperiorDoctor(p.superiorDoctor || '');
    setAttendingDoctor(p.attendingDoctor || '');
    setPrimaryDoctor(p.primaryDoctor || '');
    setAdmissionDateInput(toDateTimeInput(p.admitDate) || nowDateTimeInput());
    setDischargeDateInput(toDateTimeInput(p.dischargeDate));
    setOutpatientDiagnosisInput(joinDiagnosisNames(splitDiagnosisNames(p.outpatientDiagnosis || '')));
    setAdmissionDiagnosisInput(joinDiagnosisNames(splitDiagnosisNames(p.admissionDiagnosis || p.diagnosis || '')));
    setDischargeDiagnosisInput(joinDiagnosisNames(splitDiagnosisNames(p.dischargeDiagnosis || '')));
    setDiagnosisDraft({ outpatient: '', admission: '', discharge: '' });
    setInHospitalInput(p.status !== 'completed');
    setNursingGradeInput(p.nursingGrade || '');
    setDietTypeInput(p.dietType || '');
    setAdmissionRouteInput(p.admissionRoute || '');
    setDischargeOutcomeInput(p.dischargeOutcome || '');
    setPhoneInput(p.phone || '');
    setExtraForm({
      idCard: p.idCard || '',
      birthDate: p.birthDate || '',
      nativePlace: p.nativePlace || '',
      nationality: p.nationality || '',
      maritalStatus: p.maritalStatus || '',
      occupation: p.occupation || '',
      workUnit: p.workUnit || '',
      address: p.address || '',
      phone: p.phone || '',
      contactName: p.contactName || '',
      contactPhone: p.contactPhone || '',
      contactRelation: p.contactRelation || '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const handleSaveSettings = async () => {
    if (!selectedPatient) return;
    const masterId = selectedPatient.masterPatientId;
    if (!masterId) {
      toast.error('该患者缺少患者主档 ID，无法保存住院设置');
      return;
    }
    setSettingsSaving(true);
    try {
      const dischargeDate = inHospitalInput
        ? dateTimeInputToText(dischargeDateInput)
        : (dateTimeInputToText(dischargeDateInput) || dateTimeInputToText(nowDateTimeInput()));
      /* 保存时把旧数据里的诊断碎片合并成完整 ICD 名称，避免下次仍显示成两条 */
      const outpatientDiag = joinDiagnosisNames(splitDiagnosisNames(outpatientDiagnosisInput));
      const admissionDiag = joinDiagnosisNames(splitDiagnosisNames(admissionDiagnosisInput));
      const dischargeDiag = joinDiagnosisNames(splitDiagnosisNames(dischargeDiagnosisInput));
      await api.his.updateInpatientSettings(selectedPatient.id, {
        admissionDate: dateTimeInputToText(admissionDateInput),
        dischargeDate,
        outpatientDiagnosis: outpatientDiag,
        admissionDiagnosis: admissionDiag,
        dischargeDiagnosis: dischargeDiag,
        diagnosis: admissionDiag,
        status: inHospitalInput ? 'admitted' : 'discharged',
        superiorDoctor: superiorDoctor.trim(),
        attendingDoctor: attendingDoctor.trim(),
        primaryDoctor: primaryDoctor.trim(),
        nursingGrade: nursingGradeInput,
        dietType: dietTypeInput,
        admissionRoute: admissionRouteInput,
        dischargeOutcome: dischargeOutcomeInput,
        phone: phoneInput.trim(),
        ...extraForm,
      } as never);
      setInpatients((prev) =>
        prev.map((p) =>
          p.id === selectedPatient.id
            ? {
                ...p,
                status: inHospitalInput ? ('active' as const) : ('completed' as const),
                admitDate: dateTimeInputToText(admissionDateInput),
                dischargeDate,
                diagnosis: admissionDiag,
                admissionDiagnosis: admissionDiag,
                outpatientDiagnosis: outpatientDiag,
                dischargeDiagnosis: dischargeDiag,
                superiorDoctor: superiorDoctor.trim(),
                attendingDoctor: attendingDoctor.trim(),
                primaryDoctor: primaryDoctor.trim(),
                doctor: attendingDoctor.trim(),
                nursingGrade: nursingGradeInput,
                dietType: dietTypeInput,
                admissionRoute: admissionRouteInput,
                dischargeOutcome: dischargeOutcomeInput,
                phone: phoneInput.trim(),
                ...extraForm,
              }
            : p,
        ),
      );
      setOutpatientDiagnosisInput(outpatientDiag);
      setAdmissionDiagnosisInput(admissionDiag);
      setDischargeDiagnosisInput(dischargeDiag);
      toast.success('住院设置已保存，住院病案首页会自动回填');
    } catch (err) {
      logger.error('保存住院设置失败', String(err));
      toast.error('保存住院设置失败，请重试');
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleSaveDoctors = async () => {
    if (!selectedPatient) return;
    const masterId = selectedPatient.masterPatientId;
    if (!masterId) {
      toast.error('该患者缺少患者主档 ID，无法保存医师设置');
      return;
    }
    setDoctorSaving(true);
    try {
      await api.his.updatePatient(masterId, {
        superiorDoctor: superiorDoctor.trim() || undefined,
        attendingDoctor: attendingDoctor.trim() || undefined,
        primaryDoctor: primaryDoctor.trim() || undefined,
      } as never);
      setInpatients((prev) =>
        prev.map((p) =>
          p.id === selectedPatient.id
            ? {
                ...p,
                superiorDoctor: superiorDoctor.trim(),
                attendingDoctor: attendingDoctor.trim(),
                primaryDoctor: primaryDoctor.trim(),
              }
            : p,
        ),
      );
      toast.success('医师设置已保存，住院病案首页会自动带出');
      setDoctorDialogOpen(false);
    } catch (err) {
      logger.error('保存医师设置失败', String(err));
      toast.error('保存医师设置失败，请重试');
    } finally {
      setDoctorSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-emerald-500 text-xs">住院中</Badge>;
      case 'pending-review':
        return <Badge variant="default" className="bg-amber-500 text-xs">待质控</Badge>;
      case 'completed':
        return <Badge variant="outline" className="text-xs text-slate-600">已出院</Badge>;
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      default:
        return null;
    }
  };

  const handleSubmitReview = () => {
    if (!selectedId) return;
    setInpatients((prev) =>
      prev.map((p) =>
        p.id === selectedId && (p.status === 'draft' || p.status === 'active')
          ? { ...p, status: 'pending-review' as const }
          : p
      )
    );
    toast.success('病历已提交审核，状态：待质控');
  };

  const handleSave = () => {
    toast.success('病历已保存');
  };

  const getNowDateTimeString = (): string => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const buildPrintHtml = (): string => {
    if (!selectedPatient) return '';
    const today = getNowDateTimeString();
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const ward = deriveWardFromDept(selectedPatient.dept);
    const bedNo = selectedPatient.bedNo || '';
    const patientNo = selectedPatient.patientId || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const signImgUrl = getSignatureByName('乐可', 'doctor');

    let title = '';
    let bodyContent = '';

    if (activeTab === 'admission') {
      title = '入院记录';
      const safeContent = admissionNote
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      bodyContent = `
        <pre style="white-space: pre-wrap; word-wrap: break-word; font-family: 'SimSun', '宋体', 'SimHei', Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0;">${safeContent || '暂无入院记录'}</pre>
      `;
    } else if (activeTab === 'operation') {
      title = '手术记录';
      const safeContent = (EMPTY_NOTE || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      bodyContent = `
        <pre style="white-space: pre-wrap; word-wrap: break-word; font-family: 'SimSun', '宋体', 'SimHei', Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0;">${safeContent || '暂无手术记录'}</pre>
      `;
    } else {
      title = '出院小结';
      const safeContent = (EMPTY_NOTE || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      bodyContent = `
        <pre style="white-space: pre-wrap; word-wrap: break-word; font-family: 'SimSun', '宋体', 'SimHei', Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0;">${safeContent || '暂无出院小结'}</pre>
      `;
    }

    const showSign = (activeTab === 'admission' && admissionSigned)
      || (activeTab === 'operation' && operationSigned)
      || (activeTab === 'discharge' && dischargeSigned);

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${title}</title>
<style>
  @page { size: A4 portrait; margin: 20mm; }
  @page { @bottom-center { content: "第 " counter(page) " 页 共 " counter(pages) " 页"; font-size: 9pt; color: #666; } }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${EMR_HEADER_CSS}
  .print-letterhead { position: relative; padding-bottom: 4px; margin-bottom: 12px; }
  .print-patient-bar { display: block; font-size: 13px; color: #000; padding: 4px 0; line-height: 1.8; font-family: "SimSun", "宋体", serif; }
  .print-patient-bar .print-info-item { display: inline-flex; align-items: center; white-space: nowrap; margin-right: 16px; font-size: 13px; line-height: 1.8; box-sizing: border-box; }
  .print-patient-bar .print-info-label { font-weight: 700; margin-right: 2px; }
  .print-patient-bar .print-info-value { flex: none; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; margin-top: 0; padding-top: 0; }
  .print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
  .print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
  .print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
  .print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
  .print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
  .print-sign-row + .print-sign-row { margin-top: 10px; }
  body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-letterhead">
    ${buildPrintHeaderHtml({
      emblemUrl,
      title,
      showDivider: false,
    })}
    ${buildPrintInfoBar([
      { label: '姓名', value: selectedPatient.name },
      { label: '性别', value: selectedPatient.gender },
      { label: '年龄', value: formatAge(selectedPatient.age) },
      { label: '科别', value: selectedPatient.dept },
      { label: '病区', value: ward },
      { label: '床号', value: bedNo },
      { label: patientNoLabel, value: patientNo },
      { label: '入院日期', value: selectedPatient.admitDate },
    ])}
  </div>
  <div class="print-body">${bodyContent}</div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">医师签名：</span>
      <div class="print-sign-value">${showSign ? '乐可' : ''}${showSign && signImgUrl ? `<img src="${signImgUrl}" alt="医师签名" />` : ''}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　期：</span>
      <div class="print-sign-value">${today}</div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    const titleMap: Record<string, string> = {
      admission: '入院记录',
      operation: '手术记录',
      discharge: '出院小结',
    };
    printFullHtml(buildPrintHtml(), titleMap[activeTab] || '住院病历');
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4">
      {/* 左侧患者列表 */}
      <Card className="w-full lg:w-72 flex-shrink-0 flex flex-col overflow-hidden print:hidden max-h-64 lg:max-h-none">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-blue-600" />
            在院患者列表
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者"
              className="pl-8 text-sm"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <div className="inline-flex w-full rounded-lg border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setStatusFilter('admitted')}
              className={`flex-1 h-8 text-xs transition-colors ${statusFilter === 'admitted' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              在院 {admittedCount}
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('discharged')}
              className={`flex-1 h-8 text-xs border-l border-slate-200 transition-colors ${statusFilter === 'discharged' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              已出院 {dischargedCount}
            </button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
          <div className="divide-y divide-slate-100">
            {inpatientsLoading ? (
              <div className="p-6 text-center text-sm text-slate-400">正在加载住院患者…</div>
            ) : filteredPatients.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-400">
                {inpatients.length === 0 ? '后端暂无在院患者，请先在住院管理中办理入院' : '没有匹配的患者'}
              </div>
            ) : filteredPatients.map((patient) => (
              <div
                key={patient.id}
                onClick={() => {
                  setSelectedId(patient.id);
                  // 同步 URL 参数，便于刷新/分享时恢复选中态
                  setSearchParams({ patientId: patient.id }, { replace: true });
                  // 从 localStorage 加载入院记录
                  try {
                    const saved = localStorage.getItem(`emr_admission_note_${patient.id}`);
                    setAdmissionNote(saved || EMPTY_NOTE);
                  } catch {
                    setAdmissionNote(EMPTY_NOTE);
                  }
                  setIsAdmissionEditing(false);
                }}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedId === patient.id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : 'hover:bg-slate-50 border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium text-sm text-slate-800">{patient.name}</span>{patient.status === 'completed' && (<span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">已出院</span>)}
                  <Badge variant="outline" className="text-xs ml-auto">{patient.bedNo}床</Badge>
                </div>
                <div className="text-xs text-slate-500 ml-9">
                  {patient.gender} · {formatAge(patient.age)} · {patient.dept}
                </div>
                <div className="text-xs text-slate-400 ml-9 mt-1 truncate">
                  {patient.diagnosis}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 右侧病历区 */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 顶部患者信息 */}
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">
                      {selectedPatient.name}
                      <span className="text-sm font-normal text-slate-500 ml-2">
                        {selectedPatient.gender} · {formatAge(selectedPatient.age)}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span><BedDouble className="w-3 h-3 inline mr-1" />{selectedPatient.ward} {selectedPatient.bedNo}床</span>
                      <span><Calendar className="w-3 h-3 inline mr-1" />入院：{selectedPatient.admitDate}</span>
                      <span>上级医师：{selectedPatient.superiorDoctor || '—'}</span>
                      <span>主治医师：{selectedPatient.attendingDoctor || '—'}</span>
                      <span>管床医师：{selectedPatient.primaryDoctor || '—'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!settingsMode && (
                    <Button size="sm" variant="outline" onClick={openDoctorDialog} className="gap-1 h-8">
                      <UserCog className="w-3.5 h-3.5" />
                      医师设置
                    </Button>
                  )}
                  {settingsMode && (
                    <Button size="sm" onClick={handleSaveSettings} disabled={settingsSaving} className="gap-1 h-8 bg-[#2b6cb0] hover:bg-[#2c5282]">
                      <Save className="w-3.5 h-3.5" />
                      {settingsSaving ? '保存中…' : '保存设置'}
                    </Button>
                  )}
                  {getStatusBadge(selectedPatient.status)}
                </div>
              </div>
            </CardHeader>

            {!settingsMode && (
              <>
            {/* 标签页 */}
            <div className="border-b border-slate-200 bg-white overflow-x-auto">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="px-4 bg-transparent gap-1 h-auto py-0 print:hidden min-w-max">
                  <TabsTrigger
                    value="admission"
                    className={inpatientTabClass}
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    入院记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="progress"
                    className={inpatientTabClass}
                  >
                    <Stethoscope className="w-4 h-4 mr-1" />
                    病程记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="operation"
                    className={inpatientTabClass}
                  >
                    <Scissors className="w-4 h-4 mr-1" />
                    手术记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="discharge"
                    className={inpatientTabClass}
                  >
                    <LogOut className="w-4 h-4 mr-1" />
                    出院小结
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* 内容区 */}
            <CardContent className="flex-1 overflow-y-auto p-4" data-print-content>
              {/* 打印抬头 */}
              <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800">
                <div className="flex items-center gap-3">
                  <Image src={nailongEmblem} alt="医院院徽" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <div className="text-3xl font-bold text-slate-900">奶龙国奶蛙市第一人民医院</div>
                    <div
                      className="text-xs text-slate-600 mt-0.5"
                      style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify', width: 'fit-content' }}
                    >
                       NAILONGGUO NAIWA CITY FIRST PEOPLE&apos;S HOSPITAL
                    </div>
                  </div>
                </div>
                {selectedPatient && (
                  <div className="text-right text-xs text-slate-600">
                    <div>姓名：{selectedPatient.name} &nbsp; 性别：{selectedPatient.gender} &nbsp; 年龄：{formatAge(selectedPatient.age)}</div>
                    <div>科室：{selectedPatient.dept} &nbsp; 病区：{selectedPatient.ward} &nbsp; 床号：{selectedPatient.bedNo}</div>
                    <div>{getPatientNoLabel(selectedPatient.patientId)}：{selectedPatient.patientId} &nbsp; 入院日期：{selectedPatient.admitDate}</div>
                  </div>
                )}
              </div>
              {activeTab === 'admission' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">入 院 记 录</h2>
                    <div className="flex justify-end mb-3">
                      {isAdmissionEditing ? (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIsAdmissionEditing(false);
                              try {
                                const saved = localStorage.getItem(`emr_admission_note_${selectedPatient.id}`);
                                setAdmissionNote(saved || EMPTY_NOTE);
                              } catch {
                                setAdmissionNote(EMPTY_NOTE);
                              }
                            }}
                          >
                            取消
                          </Button>
                          <Button
                            size="sm"
                            className="bg-[#2b6cb0] hover:bg-[#2c5282]"
                            onClick={() => {
                              try {
                                localStorage.setItem(
                                  `emr_admission_note_${selectedPatient.id}`,
                                  admissionNote,
                                );
                                toast.success('入院记录已保存');
                                setIsAdmissionEditing(false);
                              } catch {
                                toast.error('保存失败');
                              }
                            }}
                          >
                            <Save className="w-3.5 h-3.5 mr-1" /> 保存
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setIsAdmissionEditing(true)}
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" /> 编辑
                        </Button>
                      )}
                    </div>
                    {isAdmissionEditing ? (
                      <Textarea
                        value={admissionNote}
                        onChange={(e) => setAdmissionNote(e.target.value)}
                        rows={24}
                        className="text-sm leading-relaxed font-sans whitespace-pre-wrap"
                        placeholder="请输入入院记录内容..."
                      />
                    ) : (
                      <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans min-h-[200px]">
                        {admissionNote || '暂无入院记录'}
                      </pre>
                    )}
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <div className="text-right">
                        {admissionSigned ? (
                          <div className="inline-flex flex-col items-end">
                            <DoctorSignature doctorName="乐可" showImage />
                            <button
                              type="button"
                              onClick={() => handleRevoke('admission')}
                              className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                            >
                              取消签名
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSign('admission', '入院记录')}
                            className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2"
                          >
                            点击签名
                          </button>
                        )}
                        <div className="text-sm text-slate-600 mt-2">{new Date().toLocaleDateString('zh-CN')}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 print:hidden flex-wrap">
                    <Button variant="outline" size="sm" onClick={handlePrint}>
                      <Printer className="w-4 h-4 mr-1" />
                      打印记录
                    </Button>
                    <Button variant="outline" size="sm">
                      <FileCheck className="w-4 h-4 mr-1" />
                      查看质控
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleSave}>
                      <Save className="w-4 h-4 mr-1" />
                      保存
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleSubmitReview}
                      disabled={selectedPatient?.status === 'pending-review' || selectedPatient?.status === 'completed'}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      提交审核
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'progress' && (
                <div className="max-w-4xl mx-auto">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                    <h3 className="font-medium text-slate-700">病程记录（{EMPTY_PROGRESS_NOTES.length}条）</h3>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedPatient) {
                            try {
                              sessionStorage.setItem(
                                'course_record_patient',
                                JSON.stringify(selectedPatient),
                              );
                            } catch {
                              // ignore
                            }
                          }
                          navigate('/hospital/emr/inpatient/course-record');
                        }}
                      >
                        <FileText className="w-4 h-4 mr-1" />
                        查看完整病程记录
                      </Button>
                      <Button size="sm">
                        <Plus className="w-4 h-4 mr-1" />
                        新增病程
                      </Button>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-200" />
                    <div className="space-y-4">
                      {EMPTY_PROGRESS_NOTES.map((note, index) => (
                        <div key={index} className="relative pl-10">
                          <div className="absolute left-2 top-2 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
                          <Card className="overflow-hidden">
                            <CardHeader className="py-2 px-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">{note.type}</Badge>
                                <span className="text-sm font-medium text-slate-700">{note.doctor}</span>
                              </div>
                              <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {note.date}
                              </span>
                            </CardHeader>
                            <CardContent className="py-3 px-4">
                              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                                {note.content}
                              </p>
                            </CardContent>
                          </Card>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'operation' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">手 术 记 录</h2>
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                      {EMPTY_NOTE}
                    </pre>
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <div className="text-right">
                        {operationSigned ? (
                          <div className="inline-flex flex-col items-end">
                            <DoctorSignature doctorName="乐可" showImage />
                            <button
                              type="button"
                              onClick={() => handleRevoke('operation')}
                              className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                            >
                              取消签名
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSign('operation', '手术记录')}
                            className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2"
                          >
                            点击签名
                          </button>
                        )}
                        <div className="text-sm text-slate-600 mt-2">{new Date().toLocaleDateString('zh-CN')}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 print:hidden flex-wrap">
                    <Button variant="outline" size="sm" onClick={handlePrint}>
                      <Printer className="w-4 h-4 mr-1" />
                      打印记录
                    </Button>
                    <Button variant="default" size="sm">
                      <Save className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'discharge' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    <span className="text-sm text-amber-700">患者出院日期未定，请及时完成出院小结</span>
                  </div>
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">出 院 小 结</h2>
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                      {EMPTY_NOTE}
                    </pre>
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <div className="text-right">
                        {dischargeSigned ? (
                          <div className="inline-flex flex-col items-end">
                            <DoctorSignature doctorName="乐可" showImage />
                            <button
                              type="button"
                              onClick={() => handleRevoke('discharge')}
                              className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                            >
                              取消签名
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSign('discharge', '出院小结')}
                            className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2"
                          >
                            点击签名
                          </button>
                        )}
                        <div className="text-sm text-slate-600 mt-2">{new Date().toLocaleDateString('zh-CN')}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 print:hidden flex-wrap">
                    <Button variant="outline" size="sm" onClick={handlePrint}>
                      <Printer className="w-4 h-4 mr-1" />
                      预览打印
                    </Button>
                    <Button variant="default" size="sm">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      审核签发
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
              </>
            )}

            {settingsMode && (
              <>
              <CardContent key={selectedId} className="flex-1 overflow-y-auto p-4 bg-slate-50/60">
                <div className="w-full">
                  <div className="mb-2 flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] text-blue-800">
                    <span>当前设置患者：<b className="text-sm">{selectedPatient.name}</b> · {selectedPatient.ward} {selectedPatient.bedNo}床 · 住院号 {selectedPatient.patientId || '—'}</span>
                    <span className="shrink-0">{selectedPatient.status === 'completed' ? '已出院' : '在院'}</span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
                  <div className="space-y-3 min-w-0">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-[13px] font-semibold text-slate-800 mb-2 flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      患者基本信息（住院病案首页预设）
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-xs">
                      <div className="flex"><span className="w-[4.5rem] shrink-0 text-slate-500">住院号</span><span className="text-slate-800 truncate">{selectedPatient.patientId || '—'}</span></div>
                      <div className="flex"><span className="w-[4.5rem] shrink-0 text-slate-500">姓名</span><span className="text-slate-800">{selectedPatient.name}</span></div>
                      <div className="flex"><span className="w-[4.5rem] shrink-0 text-slate-500">性别 / 年龄</span><span className="text-slate-800">{selectedPatient.gender || '—'} · {formatAge(selectedPatient.age)}</span></div>
                      <div className="flex"><span className="w-[4.5rem] shrink-0 text-slate-500">科室 / 病区</span><span className="text-slate-800 truncate">{selectedPatient.dept || '—'}</span></div>
                      <div className="flex"><span className="w-[4.5rem] shrink-0 text-slate-500">床号</span><span className="text-slate-800">{selectedPatient.bedNo || '—'}</span></div>
                      <div className="flex"><span className="w-[4.5rem] shrink-0 text-slate-500">实际住院天数</span><span className="text-slate-800">{hospitalDays ? `${hospitalDays} 天` : '—'}</span></div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">身份证号</label>
                        <Input value={extraForm.idCard} onChange={(e) => setExtraForm({ ...extraForm, idCard: e.target.value })} placeholder="18 位身份证号" className="h-9" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">出生日期</label>
                        <Input type="date" value={extraForm.birthDate} onChange={(e) => setExtraForm({ ...extraForm, birthDate: e.target.value })} className="h-9" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">籍贯</label>
                        <SearchableInput
                          value={extraForm.nativePlace}
                          onChange={(v) => setExtraForm({ ...extraForm, nativePlace: v })}
                          options={CHINA_NATIVE_PLACE_OPTIONS}
                          placeholder="搜索省 / 市 / 区县"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">民族</label>
                        <SearchableInput
                          value={extraForm.nationality}
                          onChange={(v) => setExtraForm({ ...extraForm, nationality: v })}
                          options={ETHNIC_GROUPS}
                          placeholder="搜索或选择民族"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">婚姻状况</label>
                        <select
                          value={extraForm.maritalStatus}
                          onChange={(e) => setExtraForm({ ...extraForm, maritalStatus: e.target.value })}
                          className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-blue-500"
                        >
                          <option value="">请选择</option>
                          {['未婚', '已婚', '离异', '丧偶'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                          {extraForm.maritalStatus && !['未婚', '已婚', '离异', '丧偶'].includes(extraForm.maritalStatus) && (
                            <option value={extraForm.maritalStatus}>{extraForm.maritalStatus}</option>
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">职业</label>
                        <Input value={extraForm.occupation} onChange={(e) => setExtraForm({ ...extraForm, occupation: e.target.value })} placeholder="如：学生 / 职员 / 农民" className="h-9" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">工作单位及地址</label>
                        <SearchableInput
                          value={extraForm.workUnit}
                          onChange={(v) => setExtraForm({ ...extraForm, workUnit: v })}
                          options={CHINA_ADDRESS_OPTIONS}
                          placeholder="单位名称 + 地址，可搜索地址"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">现住址</label>
                        <SearchableInput
                          value={extraForm.address}
                          onChange={(v) => setExtraForm({ ...extraForm, address: v })}
                          options={CHINA_ADDRESS_OPTIONS}
                          placeholder="搜索省 / 市 / 区县 / 街道"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">联系电话</label>
                        <Input value={extraForm.phone} onChange={(e) => setExtraForm({ ...extraForm, phone: e.target.value })} placeholder="患者本人手机号" className="h-9" />
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">联系人姓名</label>
                        <Input value={extraForm.contactName} onChange={(e) => setExtraForm({ ...extraForm, contactName: e.target.value })} className="h-9" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">联系人电话</label>
                        <Input value={extraForm.contactPhone} onChange={(e) => setExtraForm({ ...extraForm, contactPhone: e.target.value })} className="h-9" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">与联系人关系</label>
                        <select
                          value={extraForm.contactRelation}
                          onChange={(e) => setExtraForm({ ...extraForm, contactRelation: e.target.value })}
                          className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-blue-500"
                        >
                          <option value="">请选择</option>
                          {['本人', '配偶', '父母', '子女', '兄弟姐妹', '其他亲属', '朋友', '同事'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                          {extraForm.contactRelation && !['本人', '配偶', '父母', '子女', '兄弟姐妹', '其他亲属', '朋友', '同事'].includes(extraForm.contactRelation) && (
                            <option value={extraForm.contactRelation}>{extraForm.contactRelation}</option>
                          )}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-[13px] font-semibold text-slate-800 mb-2 flex items-center gap-2">
                      <UserCog className="w-4 h-4 text-blue-600" />
                      医师分工
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">上级医师（科主任／主任医师）</label>
                        <DoctorNamePicker value={superiorDoctor} onChange={setSuperiorDoctor} placeholder="请选择上级医师" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">主治医师</label>
                        <DoctorNamePicker value={attendingDoctor} onChange={setAttendingDoctor} placeholder="请选择主治医师" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">管床医师（住院医师）</label>
                        <DoctorNamePicker value={primaryDoctor} onChange={setPrimaryDoctor} placeholder="请选择管床医师" />
                      </div>
                    </div>
                  </div>

                  </div>
                  <div className="space-y-3 min-w-0">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-[13px] font-semibold text-slate-800 mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      诊断信息
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { label: '门诊诊断', value: outpatientDiagnosisInput, target: 'outpatient' as const },
                        { label: '入院诊断', value: admissionDiagnosisInput, target: 'admission' as const },
                        { label: '出院诊断', value: dischargeDiagnosisInput, target: 'discharge' as const },
                      ].map((f) => (
                        <div key={f.target}>
                          <label className="mb-1 flex items-center justify-between text-xs text-slate-600">
                            <span>{f.label}</span>
                            <span className="text-[10px] text-slate-400">第1条为主要诊断 · 可多选</span>
                          </label>
                          <div className="flex min-h-9 flex-wrap items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-1 focus-within:border-blue-500">
                            {diagnosisTags(f.value).map((tag, idx) => (
                              <span key={tag} className={`inline-flex max-w-full items-center gap-0.5 rounded-full border py-0.5 pl-1.5 pr-1 text-[11px] ${idx === 0 ? 'border-orange-300 bg-orange-50 text-orange-800' : 'border-blue-200 bg-blue-50 text-blue-700'}`}>
                                {idx === 0 ? (
                                  <span className="rounded bg-orange-500 px-1 text-[9px] font-medium text-white">主</span>
                                ) : (
                                  <button
                                    type="button"
                                    title="设为主要诊断"
                                    onClick={() => {
                                      const tags = diagnosisTags(f.value);
                                      setDiagnosisValueOf(f.target, [tag, ...tags.filter((t) => t !== tag)].join('、'));
                                    }}
                                    className="rounded px-0.5 text-[9px] text-slate-400 hover:bg-blue-100 hover:text-blue-700"
                                  >
                                    ☆
                                  </button>
                                )}
                                <span className="truncate">{tag}</span>
                                <button
                                  type="button"
                                  title={`移除 ${tag}`}
                                  onClick={() => setDiagnosisValueOf(f.target, diagnosisTags(f.value).filter((t) => t !== tag).join('、'))}
                                  className="rounded-full p-0.5 text-blue-500 hover:bg-blue-100 hover:text-blue-800"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                            <input
                              value={diagnosisDraft[f.target]}
                              onChange={(e) => setDiagnosisDraft({ ...diagnosisDraft, [f.target]: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  appendDiagnosis(f.target, diagnosisDraft[f.target]);
                                  setDiagnosisDraft({ ...diagnosisDraft, [f.target]: '' });
                                }
                              }}
                              placeholder={f.value ? '自定义诊断，回车添加' : '输入自定义诊断，或点下方诊断库'}
                              className="h-7 min-w-[7rem] flex-1 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
                            />
                          </div>
                          <div className="mt-1 flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (diagnosisDraft[f.target].trim()) {
                                  appendDiagnosis(f.target, diagnosisDraft[f.target]);
                                  setDiagnosisDraft({ ...diagnosisDraft, [f.target]: '' });
                                }
                                setDiagnosisPickTarget(f.target);
                              }}
                              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 text-[11px] text-slate-600 hover:border-blue-400 hover:text-blue-600"
                            >
                              <Search className="h-3.5 w-3.5" />
                              诊断库多选
                            </button>
                            {f.value && (
                              <button
                                type="button"
                                onClick={() => setDiagnosisValueOf(f.target, '')}
                                className="inline-flex h-7 items-center rounded-md border border-slate-200 px-2 text-[11px] text-slate-400 hover:text-red-500"
                              >
                                清空
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      <div className="text-[11px] text-slate-400 sm:col-span-2">诊断可多选、可手动输入自定义疾病，回车即添加；选中项点 × 可单独移除。</div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-[13px] font-semibold text-slate-800 mb-2 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-blue-600" />
                      住院信息
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">护理等级</label>
                        <select
                          value={nursingGradeInput}
                          onChange={(e) => setNursingGradeInput(e.target.value)}
                          className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                        >
                          <option value="">请选择</option>
                          {['特级护理', '一级护理', '二级护理', '三级护理'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">饮食类型</label>
                        <select
                          value={dietTypeInput}
                          onChange={(e) => setDietTypeInput(e.target.value)}
                          className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                        >
                          <option value="">请选择</option>
                          {['普食', '软食', '半流质', '流质', '糖尿病饮食', '低盐低脂饮食', '禁食'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">入院途径</label>
                        <select
                          value={admissionRouteInput}
                          onChange={(e) => setAdmissionRouteInput(e.target.value)}
                          className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                        >
                          <option value="">请选择</option>
                          {['急诊', '门诊', '其他医疗机构转入', '其他'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">出院转归</label>
                        <select
                          value={dischargeOutcomeInput}
                          onChange={(e) => setDischargeOutcomeInput(e.target.value)}
                          className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                        >
                          <option value="">请选择</option>
                          {['治愈', '好转', '未愈', '自动出院', '死亡'].map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">实际住院天数</label>
                        <div className="h-9 flex items-center px-3 rounded-md bg-slate-50 border border-slate-200 text-sm text-slate-700">
                          {hospitalDays ? `${hospitalDays} 天` : '按入院／出院时间自动计算'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-[13px] font-semibold text-slate-800 mb-2 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      住院时间与状态
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">入院时间</label>
                        <Input type="datetime-local" value={admissionDateInput} onChange={(e) => setAdmissionDateInput(e.target.value)} className="h-9" />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-600">出院时间</label>
                        <Input type="datetime-local" value={dischargeDateInput} onChange={(e) => setDischargeDateInput(e.target.value)} className="h-9" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs text-slate-600">住院状态：</span>
                      <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setInHospitalInput(true)}
                          className={`px-4 h-8 text-xs transition-colors ${inHospitalInput ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                        >
                          在院
                        </button>
                        <button
                          type="button"
                          onClick={() => setInHospitalInput(false)}
                          className={`px-4 h-8 text-xs border-l border-slate-200 transition-colors ${!inHospitalInput ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                        >
                          已出院
                        </button>
                      </div>
                    </div>
                  </div>

                  </div>
                  </div>

                  <DiagnosisPicker
                    open={diagnosisPickTarget !== null}
                    onClose={() => setDiagnosisPickTarget(null)}
                    mode="multiple"
                    title={
                      diagnosisPickTarget === 'outpatient'
                        ? '选择门诊诊断'
                        : diagnosisPickTarget === 'admission'
                          ? '选择入院诊断'
                          : '选择出院诊断'
                    }
                    selectedNames={(
                      diagnosisPickTarget === 'outpatient'
                        ? outpatientDiagnosisInput
                        : diagnosisPickTarget === 'admission'
                          ? admissionDiagnosisInput
                          : dischargeDiagnosisInput
                    ).split(/、|；|;|\r?\n/).map((s) => s.trim()).filter(Boolean)}
                    onSelect={(items) => {
                      const name = joinDiagnosisNames(
                        splitDiagnosisNames(joinDiagnosisNames(items.map((i) => i.name).filter(Boolean))),
                      );
                      if (diagnosisPickTarget === 'outpatient') setOutpatientDiagnosisInput(name);
                      else if (diagnosisPickTarget === 'admission') setAdmissionDiagnosisInput(name);
                      else if (diagnosisPickTarget === 'discharge') setDischargeDiagnosisInput(name);
                      setDiagnosisPickTarget(null);
                    }}
                  />

                </div>
              </CardContent>
              <div className="flex-none border-t border-slate-200 bg-white px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500 truncate">保存后自动回填住院病案首页对应栏目</span>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const p = selectedPatient;
                      setSuperiorDoctor(p.superiorDoctor || '');
                      setAttendingDoctor(p.attendingDoctor || '');
                      setPrimaryDoctor(p.primaryDoctor || '');
                      setAdmissionDateInput(toDateTimeInput(p.admitDate) || nowDateTimeInput());
                      setDischargeDateInput(toDateTimeInput(p.dischargeDate));
                      setOutpatientDiagnosisInput(p.outpatientDiagnosis || '');
                      setAdmissionDiagnosisInput(p.admissionDiagnosis || p.diagnosis || '');
                      setDischargeDiagnosisInput(p.dischargeDiagnosis || '');
                      setInHospitalInput(p.status !== 'completed');
                      setNursingGradeInput(p.nursingGrade || '');
                      setDietTypeInput(p.dietType || '');
                      setAdmissionRouteInput(p.admissionRoute || '');
                      setDischargeOutcomeInput(p.dischargeOutcome || '');
                      setExtraForm({
                        idCard: p.idCard || '',
                        birthDate: p.birthDate || '',
                        nativePlace: p.nativePlace || '',
                        nationality: p.nationality || '',
                        maritalStatus: p.maritalStatus || '',
                        occupation: p.occupation || '',
                        workUnit: p.workUnit || '',
                        address: p.address || '',
                        phone: p.phone || '',
                        contactName: p.contactName || '',
                        contactPhone: p.contactPhone || '',
                        contactRelation: p.contactRelation || '',
                      });
                    }}
                  >
                    撤销修改
                  </Button>
                  <Button size="sm" onClick={handleSaveSettings} disabled={settingsSaving} className="bg-[#2b6cb0] hover:bg-[#2c5282]">
                    <Save className="w-4 h-4 mr-1" />
                    {settingsSaving ? '保存中…' : '保存住院设置'}
                  </Button>
                </div>
              </div>
              </>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <p>请选择患者</p>
          </div>
        )}
      </Card>

      {/* 医师分工设置弹窗 */}
      {doctorDialogOpen && selectedPatient && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDoctorDialogOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-base font-semibold text-slate-800">医师分工设置</div>
            <div className="mt-1 text-xs text-slate-500">
              {selectedPatient.name}（{selectedPatient.ward} {selectedPatient.bedNo}床）· 保存后住院病案首页的
              科主任／主任（副主任）医师／主治医师／住院医师栏会自动带出。
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-slate-600">上级医师（科主任／主任医师）</label>
                <Input
                  value={superiorDoctor}
                  onChange={(e) => setSuperiorDoctor(e.target.value)}
                  placeholder="如：乐可"
                  className="h-9"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600">主治医师</label>
                <Input
                  value={attendingDoctor}
                  onChange={(e) => setAttendingDoctor(e.target.value)}
                  placeholder="如：黄昕柔"
                  className="h-9"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600">管床医师（住院医师）</label>
                <Input
                  value={primaryDoctor}
                  onChange={(e) => setPrimaryDoctor(e.target.value)}
                  placeholder="如：奶蛙"
                  className="h-9"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setDoctorDialogOpen(false)}>
                取消
              </Button>
              <Button size="sm" onClick={handleSaveDoctors} disabled={doctorSaving}>
                {doctorSaving ? '保存中…' : '保存'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          [data-print-content] {
            display: block !important;
            visibility: visible !important;
            overflow: visible !important;
          }
          [data-print-content] * {
            visibility: visible !important;
          }
          [data-print-content] img {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body { overflow: visible !important; }
          .overflow-hidden, .card { overflow: visible !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 12mm 15mm 18mm 18mm; size: A4 portrait; }
          @page { @bottom-center { content: "第 " counter(page) " 页 / 共 " counter(pages) " 页"; font-size: 9pt; color: #666; } }
          @page :first { margin-top: 12mm; }
          section { break-inside: avoid; page-break-inside: auto; }
        }
      `}</style>
    </div>
  );
}


