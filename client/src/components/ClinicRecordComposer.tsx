import React, { useState, useRef, useEffect, useMemo } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import type { CreateClinicRecordRequest, ClinicDiagnosisItem, ClinicPrescriptionItem } from '@shared/api.interface';
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import {
  Stethoscope,
  Plus,
  X,
  Save,
  Pencil,
  ChevronRight,
  ChevronDown,
  Check,
  Search,
  QrCode,
  FileText,
  Upload,
  Settings,
  Printer,
  Download,
  GripVertical,
  Brain,
  Stamp,
} from 'lucide-react';
import { medications, medicationCategories, type MedicationInfo } from '@client/src/data/medications';
import {
  GENERAL_MEDICATIONS,
  GENERAL_MED_CATEGORIES,
  GENERAL_MEDS_BY_CATEGORY,
  GENERAL_MEDS_BY_KEY,
  type GeneralMedication,
} from '@client/src/data/general-medications';
import {
  CONSCIOUSNESS_OPTIONS,
  ORIENTATION_OPTIONS,
  PERCEPTION_OPTIONS,
  THINKING_OPTIONS,
  EMOTION_OPTIONS,
  COGNITION_OPTIONS,
  BEHAVIOR_OPTIONS,
  DIAGNOSIS_COMBO_OPTIONS,
  saveRecord,
  createEmptyRecord,
  deleteRecord,
  getDiagnosisDisplay,
  getDiagnosisIcd10,
  getDiagnosisIcd11,
  getAllDiagnosesForSearch,
  getDiagnosisDepartmentsForBrowse,
  formatPrescriptionDisplay,
  formatTreatmentPlanDisplay,
  TREATMENT_PLAN_OPTIONS,
  extractScaleKeysFromText,
  getScaleKeyFromAuxExamKey,
  getPresetTimeSlots,
  TIME_SLOT_LABELS,
  migrateSimpleToFlexible,
  migrateFlexibleToSimple,
  migrateSpecialtyExamsToAuxiliary,
  type ClinicRecord,
  type DiagnosisItem,
  type PrescriptionItem,
  type AuxExamChecked,
  type TreatmentPlanItem,
  parseAuxExamText,
  encodeAuxExamScalesIntoText,
  decodeAuxExamScalesFromText,
  stripSelfClinicianSuffix,
  resolveComboKey,
} from '@client/src/data/clinic';
import {
  getClinicDepartmentDisplay as getDepartmentDisplay,
  isMultiConsult,
} from '@client/src/data/departments-extra';
import { searchIcd, type IcdEntry } from '@client/src/data/icd-search';
import { getDrugDisplayName as getDrugDisplayNameMap } from '@client/src/utils/drug-name-map';
import { formatAge } from '@client/src/utils/format-age';
import {
  DIAGNOSIS_CATEGORIES,
  type DiagnosisCombo,
} from '@client/src/data/diagnosis-combo';
import {
  AUXILIARY_EXAM_CATEGORIES,
  type AuxExamItem,
} from '@client/src/data/auxiliary-exam';
import {
  SURGERY_DEPARTMENTS,
  ANESTHESIA_TYPES,
  needsAnesthesia,
} from '@client/src/data/surgery-library';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { updateUser } from '@client/src/api/his';
import { USAGE_OPTIONS } from '@client/src/data/drug-database';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DoctorSelect } from '@client/src/components/selectors';
import { SearchableDeptSelect } from '@client/src/components/SearchableDeptSelect';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import HospitalCertificatePrint from '@client/src/components/HospitalCertificatePrint';
import type { HospitalCertificate } from '@shared/api.interface';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  MEDICATION_FORM_LABELS,
  FREQUENCY_OPTIONS,
  TIME_OPTIONS,
  ROUTE_OPTIONS,
  FREQUENCY_PRESETS,
  getMedicationForms,
  getMedicationSpecs,
  getDefaultForm,
  getDefaultSpecLabel,
  getDefaultManufacturer,
  getMedicationByManufacturer,
  DOSAGE_UNIT_OPTIONS,
  extractDoseUnitFromStrength,
} from '@client/src/data/prescription-meta';
import {
  saveCustomDiagnosis,
  searchCustomDiagnoses,
  type CustomDiagnosisItem,
} from '@client/src/utils/custom-diagnosis-store';
import {
  saveCustomExamItem,
  loadCustomExamItems,
  removeCustomExamItem,
  type CustomExamItem,
} from '@client/src/utils/custom-exam-store';
import {
  saveCustomClinicDrug,
  searchCustomClinicDrugs,
  type CustomClinicDrug,
} from '@client/src/utils/custom-clinic-drug-store';
import {
  SCALE_LIST_FOR_EXAM,
  SCALE_CATEGORIES,
  type ScaleForExam,
} from '@client/src/data/scales';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { QRCodeSVG } from 'qrcode.react';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { numberToChinese } from '@client/src/utils/ward-name';
import { getWardStatsByDepartment, getBedsByWard, type BedItem } from '@client/src/data/beds';
import { exportHospitalCertificateToDocx } from '@client/src/utils/export-hospital-certificate-docx';
import { createHospitalCertificate, listHospitalCertificatesByClinic } from '@client/src/api/clinic';

// ===== Props 接口 =====
export interface ClinicRecordComposerProps {
  /** 当前病历数据（受控），传 null 时显示加载中 */
  value: ClinicRecord | null;
  /** 数据变更回调 */
  onChange: (record: ClinicRecord) => void;
  /** 医生列表 */
  doctors: { id: string; name: string; department: string; title: string; signatureData?: string; hasSignature?: boolean }[];
  /** 当前登录医生姓名（用于默认签名等） */
  currentDoctorName?: string;
  /** 是否显示患者信息头部（name/gender/age/dept） */
  showPatientHeader?: boolean;
  /** 是否为编辑模式（编辑模式下患者信息可修改） */
  isEditMode?: boolean;
  /** 编辑记录 ID（住院证提交需要） */
  editId?: string;
  /** 保存按钮点击回调（不传则不显示保存按钮） */
  onSave?: () => Promise<void> | void;
  /** 保存中状态 */
  saving?: boolean;
  /** 底部操作栏自定义渲染（可选，不传则用默认的） */
  footerActions?: React.ReactNode;
  /** 类名 */
  className?: string;
}

// 防抖 QR 码组件：只有 value 变化时才重算 QR 矩阵
// （QRCodeSVG 每次渲染都会重新计算 QR 矩阵，CPU 密集，在列表中频繁重渲染会卡顿）
const MemoizedQRCode = React.memo(function MemoizedQRCode({
  value,
  size = 48,
}: {
  value: string;
  size?: number;
}) {
  return (
    <QRCodeSVG value={value} size={size} level="M" includeMargin={false} />
  );
});

const labelStyle: React.CSSProperties = {
  fontFamily: '"SimSun", "宋体", serif',
  color: '#1a202c',
};

const textareaClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm resize-y focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white overflow-hidden';

const inputClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white';

const selectClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white appearance-none cursor-pointer';

const chipClassBase =
  'px-2 py-0.5 text-xs border rounded-[2px] transition-colors';

const chipActive = 'bg-[#3182ce] text-white border-[#3182ce]';
const chipInactive = 'bg-white text-[#1a202c] border-[#cbd5e0] hover:border-[#3182ce]';

// 虚拟滚动行布局：按字符数估算 chip 宽度，将量表分配到行
// - chip 高度约 22px，行间距 6px → 行高 28px
// - 中文字符约 12px（text-xs），padding 左右各 8px，border 左右各 1px
const CHIP_HEIGHT = 22;
const ROW_GAP = 6;
const ROW_HEIGHT = CHIP_HEIGHT + ROW_GAP; // 28
const H_GAP = 6; // gap-1.5 = 6px
const PADDING_X = 8; // px-2 = 8px
const BORDER_X = 2; // 左右各 1px
const CHAR_WIDTH = 12; // text-xs 中文字宽约 12px

function layoutScalesIntoRows(
  scales: ScaleForExam[],
  containerWidth: number,
): { scales: ScaleForExam[]; height: number }[] {
  const rows: { scales: ScaleForExam[]; height: number }[] = [];
  let currentRow: ScaleForExam[] = [];
  let currentRowWidth = 0;

  for (const scale of scales) {
    const chipWidth =
      scale.name.length * CHAR_WIDTH + PADDING_X * 2 + BORDER_X;

    if (currentRow.length === 0) {
      currentRow.push(scale);
      currentRowWidth = chipWidth;
    } else if (currentRowWidth + H_GAP + chipWidth <= containerWidth) {
      currentRow.push(scale);
      currentRowWidth += H_GAP + chipWidth;
    } else {
      rows.push({ scales: currentRow, height: ROW_HEIGHT });
      currentRow = [scale];
      currentRowWidth = chipWidth;
    }
  }

  if (currentRow.length > 0) {
    rows.push({ scales: currentRow, height: ROW_HEIGHT });
  }

  return rows;
}

// 辅助检查结果预设值（下拉选项，支持自定义输入）
const AUX_EXAM_RESULT_PRESETS = [
  { value: '正常', label: '正常' },
  { value: '未见明显异常', label: '未见明显异常' },
  { value: '轻度异常', label: '轻度异常' },
  { value: '异常', label: '异常' },
  { value: '明显异常', label: '明显异常' },
  { value: '未见异常', label: '未见异常' },
  { value: '符合XX表现', label: '符合XX表现' },
];

type FieldKey =
  | 'chiefComplaint'
  | 'presentIllness'
  | 'pastHistory'
  | 'personalHistory'
  | 'familyHistory'
  | 'auxiliaryExam'
  | 'nonDrugTreatment'
  | 'healthEducation';

const ClinicRecordComposer: React.FC<ClinicRecordComposerProps> = ({
  value,
  onChange,
  doctors,
  currentDoctorName = '',
  showPatientHeader = true,
  isEditMode = false,
  editId,
  onSave,
  saving = false,
  footerActions,
  className = '',
}) => {
  const record = value;

  // setRecord 的受控包装：内部所有 setRecord 改为调用 onChange
  const setRecord = React.useCallback(
    (updater: React.SetStateAction<ClinicRecord | null>) => {
      if (typeof updater === 'function') {
        const updaterFn = updater as (prev: ClinicRecord | null) => ClinicRecord | null;
        const next = updaterFn(value);
        if (next) onChange(next);
      } else {
        if (updater) onChange(updater);
      }
    },
    [value, onChange],
  );

  // 文本框自动撑高：内容有多少框就多高，不出现滚动条；同时允许用户手动垂直拖拽拉大
  const pageRef = useRef<HTMLDivElement>(null);
  const userResizedTextareas = useRef<WeakSet<HTMLTextAreaElement>>(new WeakSet());
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const autoResize = (ta: HTMLTextAreaElement) => {
      if (userResizedTextareas.current.has(ta)) {
        const minH = parseFloat(ta.style.minHeight || '0');
        ta.style.height = 'auto';
        const sh = ta.scrollHeight;
        ta.style.height = `${Math.max(sh, minH)}px`;
      } else {
        ta.style.height = 'auto';
        ta.style.height = `${ta.scrollHeight}px`;
      }
    };
    const resizeAll = () => {
      const textareas = root.querySelectorAll<HTMLTextAreaElement>('textarea');
      textareas.forEach((ta) => { autoResize(ta); });
    };

    const handleInput = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA') {
        autoResize(target as HTMLTextAreaElement);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA') {
        const ta = target as HTMLTextAreaElement;
        const h = ta.offsetHeight;
        ta.style.height = 'auto';
        const sh = ta.scrollHeight;
        if (h > sh + 2) {
          userResizedTextareas.current.add(ta);
          ta.style.minHeight = `${h}px`;
          ta.style.height = `${h}px`;
        } else {
          ta.style.height = `${sh}px`;
        }
      }
    };

    root.addEventListener('input', handleInput);
    root.addEventListener('mouseup', handleMouseUp);
    resizeAll();
    const timer1 = window.setTimeout(resizeAll, 100);
    const timer2 = window.setTimeout(resizeAll, 500);
    return () => {
      root.removeEventListener('input', handleInput);
      root.removeEventListener('mouseup', handleMouseUp);
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, [record]);

  // 诊断选择弹窗：控制显隐、当前 Tab（精神科/全科）、搜索关键词、展开的分类
  const [diagnosisDialogOpen, setDiagnosisDialogOpen] = useState(false);
  const [diagnosisDialogTab, setDiagnosisDialogTab] = useState<'psych' | 'general'>('psych');
  const [diagnosisQuery, setDiagnosisQuery] = useState('');
  const [expandedDiagnosisCatKey, setExpandedDiagnosisCatKey] = useState<string | null>(null);

  // 诊断组合二级弹层：精神科诊断选择具体分型/严重程度/病程等细分选项
  // comboDraft 为正在编辑的诊断草稿，comboEditIndex 为其在诊断列表中的位置（null 表示新增）
  const [comboModalOpen, setComboModalOpen] = useState(false);
  const [comboDraft, setComboDraft] = useState<DiagnosisItem | null>(null);
  const [comboEditIndex, setComboEditIndex] = useState<number | null>(null);

  // 诊断拖拽排序：当前拖拽的条目索引与悬停目标索引
  const [dragDiagnosisIndex, setDragDiagnosisIndex] = useState<number | null>(null);
  const [dragOverDiagnosisIndex, setDragOverDiagnosisIndex] = useState<number | null>(null);

  // 辅助检查：已勾选项目 + 其他文本 + 开具检查弹窗 + 弹窗内草稿
  // 采用 draft 模式是为了支持"取消"操作不污染已保存数据
  const [auxExamChecked, setAuxExamChecked] = useState<AuxExamChecked>({});
  const [auxExamOther, setAuxExamOther] = useState('');
  // 自定义检查项名称映射（必须在回显 useEffect 之前声明）
  const [customExamNames, setCustomExamNames] = useState<Record<string, string>>({});
  const auxExamRestoredRef = useRef(false);

  // 初始化：一次性完成「文本解析 + 量表迁移」，避免两个 useEffect 状态竞争导致检查项丢失
  useEffect(() => {
    if (!record || auxExamRestoredRef.current) return;
    auxExamRestoredRef.current = true;

    // 1. 从 auxiliaryExam 文本解析已勾选检查项
    const text = record.auxiliaryExam || '';
    let nextChecked: AuxExamChecked = {};
    let nextCustomNames: Record<string, string> = {};
    let nextOther = '';
    if (text.trim()) {
      const parsed = parseAuxExamText(text, AUXILIARY_EXAM_CATEGORIES);
      nextChecked = { ...parsed.checked };
      nextCustomNames = { ...parsed.customNames };
      nextOther = parsed.other;
    }

    // 2. 兼容迁移：旧病历中心理测评在 treatmentPlan / auxiliaryExamScales 里，迁移到辅助检查系统
    const scaleKeysToMigrate: string[] = [];
    let needsTreatmentPlanCleanup = false;

    const psychItem = record.treatmentPlan.find(
      (t) => t.key === 'psychological-assessment',
    );
    if (psychItem?.details) {
      const keys = extractScaleKeysFromText(psychItem.details);
      if (keys.length === 0) {
        const parts = psychItem.details
          .replace(/（扫码测评）/g, '')
          .split(/[、,，]/)
          .map((s) => s.trim())
          .filter(Boolean);
        scaleKeysToMigrate.push(...parts);
      } else {
        scaleKeysToMigrate.push(...keys);
      }
      needsTreatmentPlanCleanup = true;
    }

    if (record.auxiliaryExamScales && record.auxiliaryExamScales.length > 0) {
      for (const sk of record.auxiliaryExamScales) {
        if (!scaleKeysToMigrate.includes(sk)) {
          scaleKeysToMigrate.push(sk);
        }
      }
    }

    for (const scaleKey of scaleKeysToMigrate) {
      const itemKey = `scale-${scaleKey}`;
      if (!nextChecked[itemKey]?.checked) {
        nextChecked[itemKey] = {
          checked: true,
          result: '',
          examSite: '',
          clinicalPurpose: '',
          clinicalDiagnosis: '',
        };
      }
    }

    setAuxExamChecked(nextChecked);
    setCustomExamNames(nextCustomNames);
    setAuxExamOther(nextOther);

    // 从 treatmentPlan 中移除 psychological-assessment 项（已迁移到辅助检查系统）
    if (needsTreatmentPlanCleanup) {
      const newTreatmentPlan = record.treatmentPlan.filter(
        (t) => t.key !== 'psychological-assessment',
      );
      setRecord({
        ...record,
        treatmentPlan: newTreatmentPlan,
        auxiliaryExamScales: scaleKeysToMigrate,
      });
    }
  }, [record]);

  const [auxPrescribeDialogOpen, setAuxPrescribeDialogOpen] = useState(false);
  // 开具检查弹窗草稿：勾选的项目 + 自定义名称
  const [auxExamDraft, setAuxExamDraft] = useState<AuxExamChecked>({});
  const [auxExamDraftCustomNames, setAuxExamDraftCustomNames] = useState<Record<string, string>>({});
  const [auxExamSearch, setAuxExamSearch] = useState('');

  // 药物选择弹窗：控制显隐、当前 Tab（精神科/全科）、搜索关键词、展开的分类
  const [drugDialogOpen, setDrugDialogOpen] = useState(false);
  const [drugDialogTab, setDrugDialogTab] = useState<'psych' | 'general'>('psych');
  const [drugQuery, setDrugQuery] = useState('');
  const [expandedDrugCatKey, setExpandedDrugCatKey] = useState<string | null>(null);
  const [expandedPsychDrugCatKey, setExpandedPsychDrugCatKey] = useState<string | null>(null);

  // 厂家规格选择弹窗：选完药后弹出，先选厂家再选规格
  const [manufacturerSelectOpen, setManufacturerSelectOpen] = useState(false);
  const [manufacturerSelectDrugKey, setManufacturerSelectDrugKey] = useState<string | null>(null);
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('');
  const [manufacturerSelectEditIndex, setManufacturerSelectEditIndex] = useState<number | null>(null);

  // 自定义诊断：用户手动输入疾病名称和 ICD-10 编码时的临时状态
  const [customDiagnosisName, setCustomDiagnosisName] = useState('');
  const [customDiagnosisIcd10, setCustomDiagnosisIcd10] = useState('');
  const [customIcdDropdownOpen, setCustomIcdDropdownOpen] = useState(false);
  const customIcdResults = useMemo(() => {
    if (!customDiagnosisIcd10.trim() || !customIcdDropdownOpen) return [];
    return searchIcd(customDiagnosisIcd10.trim(), { limit: 8 });
  }, [customDiagnosisIcd10, customIcdDropdownOpen]);
  const handlePickCustomIcd = (entry: IcdEntry) => {
    setCustomDiagnosisIcd10(entry.code);
    if (!customDiagnosisName.trim()) {
      setCustomDiagnosisName(entry.name);
    }
    setCustomIcdDropdownOpen(false);
  };

  // 自定义药物
  const [customDrugFormOpen, setCustomDrugFormOpen] = useState(false);
  const [customDrugName, setCustomDrugName] = useState('');
  const [customDrugManufacturer, setCustomDrugManufacturer] = useState('');
  const [customDrugForm, setCustomDrugFormState] = useState('tablet');
  const [customDrugSpec, setCustomDrugSpec] = useState('');
  const [customDrugDosage, setCustomDrugDosage] = useState('');
  const [customDrugFrequency, setCustomDrugFrequency] = useState('每日1次(QD)');
  const [customDrugUsage, setCustomDrugUsage] = useState('口服');
  const [customDrugRoute, setCustomDrugRoute] = useState('');
  const [customDrugDuration, setCustomDrugDuration] = useState('');
  const [customDrugQuantity, setCustomDrugQuantity] = useState('1');

  // 辅助检查自定义项（开具弹窗用）
  const [auxExamCustomName, setAuxExamCustomName] = useState('');

  // 心理测评二级弹窗
  const [assessmentDialogOpen, setAssessmentDialogOpen] = useState(false);
  const [assessmentDraft, setAssessmentDraft] = useState<string[]>([]);
  const [assessmentSearch, setAssessmentSearch] = useState('');
  const [debouncedAssessmentSearch, setDebouncedAssessmentSearch] = useState('');
  const [assessmentCategory, setAssessmentCategory] = useState<string>('all');
  const virtualScrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(300);

  // 搜索防抖：300ms 延迟更新 debouncedAssessmentSearch
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedAssessmentSearch(assessmentSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [assessmentSearch]);

  // 弹窗打开或切换分类时，重置滚动位置并测量视口高度
  useEffect(() => {
    if (assessmentDialogOpen) {
      setScrollTop(0);
      if (virtualScrollRef.current) {
        setViewportHeight(virtualScrollRef.current.clientHeight);
      }
    }
  }, [assessmentDialogOpen, assessmentCategory]);

  // 手术选择弹窗
  const [surgeryDialogOpen, setSurgeryDialogOpen] = useState(false);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [surgeryDraft, setSurgeryDraft] = useState<{
    name: string;
    code: string;
    surgeryDate: string;
    anesthesia: string;
    surgeon: string;
    departments: string[];
  }>({
    name: '',
    code: '',
    surgeryDate: '',
    anesthesia: '',
    surgeon: '',
    departments: [],
  });

  // 住院证弹窗
  const [hospitalCertOpen, setHospitalCertOpen] = useState(false);
  const [hospitalCertSubmitting, setHospitalCertSubmitting] = useState(false);
  // 病区选项：从科室列表派生
  const [wardOptions, setWardOptions] = useState<{ id: string; name: string; totalBeds: number; availableBeds: number }[]>([]);
  // 床位选择弹窗
  const [bedPickerOpen, setBedPickerOpen] = useState(false);
  const [hospitalCertForm, setHospitalCertForm] = useState<{
    patientName: string;
    patientGender: string;
    patientAge: string;
    contactPhone: string;
    contactPerson: string;
    contactPersonPhone: string;
    preliminaryDiagnosis: string;
    appointmentDepartment: string;
    appointmentWard: string;
    appointmentBed: string;
    outpatientDate: string;
    condition: 'normal' | 'urgent';
    isDaycare: boolean;
    depositAmount: string;
    applyDepartment: string;
    prescribingDoctorName: string;
    prescribingDoctorId: string;
  }>({
    patientName: '',
    patientGender: '',
    patientAge: '',
    contactPhone: '',
    contactPerson: '',
    contactPersonPhone: '',
    preliminaryDiagnosis: '',
    appointmentDepartment: '',
      appointmentWard: '',
      appointmentBed: '',
      outpatientDate: '',
      condition: 'normal',
      isDaycare: false,
      depositAmount: '0',
      applyDepartment: '',
      prescribingDoctorName: '',
      prescribingDoctorId: '',
    });

  // 住院证打印弹窗
  const [hospitalCertPrintOpen, setHospitalCertPrintOpen] = useState(false);
  const [lastHospitalCert, setLastHospitalCert] = useState<HospitalCertificate | null>(null);
  const [certStamped, setCertStamped] = useState(false);
  const [recordStamped, setRecordStamped] = useState(false);
  const [certHistory, setCertHistory] = useState<HospitalCertificate[]>([]);
  const [certHistoryLoading, setCertHistoryLoading] = useState(false);
  const [certHistoryOpen, setCertHistoryOpen] = useState(false);
  const [viewingCert, setViewingCert] = useState<HospitalCertificate | null>(null);
  const [certExporting, setCertExporting] = useState(false);
  const [isHistoryCertView, setIsHistoryCertView] = useState(false);
  const certPrintRef = useRef<HTMLDivElement>(null);

  // 住院证导出图片：基于 html-to-image 生成高清 A4 图片并下载
  const handleExportCertImage = async (): Promise<void> => {
    const node = certPrintRef.current;
    if (!node) return;
    setCertExporting(true);

    try {
      const regNo = lastHospitalCert?.registrationNo || '';
      const baseName = regNo ? `住院证_${regNo}` : '住院证';
      await exportA4PagedImages(node, { fileName: baseName });
      toast.success('图片已导出');
    } catch (e: unknown) {
      logger.error('住院证导出图片失败', e);
      toast.error('导出图片失败，请稍后重试');
    } finally {
      setCertExporting(false);
    }
  };

  const handleExportCertDocx = async (): Promise<void> => {
    if (!lastHospitalCert) return;
    try {
      await exportHospitalCertificateToDocx(lastHospitalCert);
      toast.success('DOCX 导出成功');
    } catch (e: unknown) {
      logger.error('住院证导出DOCX失败', e);
      toast.error('导出DOCX失败，请稍后重试');
    }
  };

  // 新窗口打印住院证
  const handlePrintCert = async (): Promise<void> => {
    if (!lastHospitalCert) return;
    try {
      const HospitalCertificatePrintMod = await import('@client/src/components/HospitalCertificatePrint');
      const { renderToStaticMarkup } = await import('react-dom/server');
      // 将签名 URL 转为绝对路径（about:blank 新窗口中相对路径无法加载）
      const printData: HospitalCertificate = { ...lastHospitalCert };
      if (printData.doctorSignature && !printData.doctorSignature.startsWith('data:') && !printData.doctorSignature.startsWith('http')) {
        printData.doctorSignature = new URL(printData.doctorSignature, window.location.href).href;
      }
      const html = renderToStaticMarkup(
        <html>
          <head>
            <meta charSet="UTF-8" />
            <title>住院证 - {lastHospitalCert.registrationNo}</title>
            <style>{`
              @page { size: A4; margin: 0; }
              body { margin: 0; padding: 0; }
              * { box-sizing: border-box; }
            `}</style>
          </head>
          <body>
            <HospitalCertificatePrintMod.default data={printData} stamped={certStamped} />
          </body>
        </html>
      );
      const printWin = window.open('', '_blank', 'width=900,height=700');
      if (printWin) {
        printWin.document.open();
        printWin.document.write(`<!DOCTYPE html>${html}`);
        printWin.document.close();

        let hasPrinted = false;
        const tryPrint = (): void => {
          if (printWin.closed || hasPrinted) return;
          try {
            if (!printWin.document.body) return;
          } catch (_e) {
            return;
          }
          try {
            printWin.focus();
            printWin.print();
            hasPrinted = true;
          } catch (e) {
            logger.warn('住院证打印窗口打印失败', e);
          }
        };

        // 等所有图片加载完成再打印，避免签名图未加载就打印
        const waitForImagesAndPrint = (): void => {
          try {
            const imgs = printWin.document.querySelectorAll('img');
            let pending = imgs.length;
            if (pending === 0) {
              tryPrint();
              return;
            }
            const done = (): void => {
              pending -= 1;
              if (pending <= 0) tryPrint();
            };
            imgs.forEach((img: HTMLImageElement) => {
              if (img.complete) {
                done();
              } else {
                img.addEventListener('load', done);
                img.addEventListener('error', done);
              }
            });
          } catch (_e) {
            tryPrint();
          }
        };

        printWin.onload = () => {
          // 先等 100ms 让 CSS 排版稳定，再等图片
          setTimeout(waitForImagesAndPrint, 100);
        };
        // 兜底：2 秒后强制打印
        setTimeout(tryPrint, 2000);
      } else {
        toast.error('请允许弹出窗口以打印住院证');
      }
    } catch (err: unknown) {
      logger.error('打印住院证失败', err);
      toast.error('打印住院证失败');
    }
  };

  // 住院证预约科室ID（SearchableDeptSelect 选中时保存，用于科室名称回显）
  const [appointmentDeptId, setAppointmentDeptId] = useState('');
  const [applyDeptId, setApplyDeptId] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // 医生签名显示状态（默认有签名则显示）
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [draggingDoctorIndex, setDraggingDoctorIndex] = useState<number | null>(null);
  const [dragOverDoctorIndex, setDragOverDoctorIndex] = useState<number | null>(null);

  // 当前参与的医生列表（从 doctorName 字段解析，逗号分隔支持多医生）
  const displayDoctors = useMemo<string[]>(() => {
    if (!record) return [];
    const names = (record.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    return names.length > 0 ? names : [currentDoctorName || '乐可'];
  }, [record?.doctorName, currentDoctorName]);

  const addSignDoctor = (name: string) => {
    if (!name.trim()) return;
    setRecord((r) => {
      if (!r) return r;
      const current = (r.doctorName || '')
        .split(/[,，、]/)
        .filter((n) => n && n !== '未设置');
      if (current.includes(name.trim())) return r;
      const next = [...current, name.trim()];
      return { ...r, doctorName: next.join(',') };
    });
  };

  const removeSignDoctor = (name: string) => {
    setRecord((r) => {
      if (!r) return r;
      const current = (r.doctorName || '')
        .split(/[,，、]/)
        .filter((n) => n && n !== '未设置' && n !== name);
      if (current.length === 0) {
        return { ...r, doctorName: currentDoctorName || '乐可' };
      }
      return { ...r, doctorName: current.join(',') };
    });
    setSignatureVisible((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const moveSignDoctor = (fromIndex: number, toIndex: number) => {
    setRecord((r) => {
      if (!r) return r;
      const current = (r.doctorName || '')
        .split(/[,，、]/)
        .filter((n) => n && n !== '未设置');
      if (fromIndex < 0 || fromIndex >= current.length) return r;
      if (toIndex < 0 || toIndex >= current.length) return r;
      const next = [...current];
      const [removed] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, removed);
      return { ...r, doctorName: next.join(',') };
    });
  };

  // 初始化签名显示状态（从record.signatureHidden读取持久化状态）
  useEffect(() => {
    const hidden = new Set(record?.signatureHidden ?? []);
    const initial: Record<string, boolean> = {};
    for (const name of displayDoctors) {
      initial[name] = hasDoctorSignature(name) && !hidden.has(name);
    }
    setSignatureVisible(initial);
  }, [displayDoctors, record?.signatureHidden]);

  const toggleSignature = (name: string): void => {
     setSignatureVisible((prev) => {
       const next = !prev[name];
       const newState = { ...prev, [name]: next };
       setRecord((r) => {
         if (!r) return r;
         const hidden = new Set(r.signatureHidden ?? []);
         if (next) {
           hidden.delete(name);
         } else {
           hidden.add(name);
         }
         return { ...r, signatureHidden: Array.from(hidden) };
       });
       return newState;
     });
   };

   const [sigUploadOpen, setSigUploadOpen] = useState(false);
   const [sigUploadName, setSigUploadName] = useState('');
   const [sigUploadPreview, setSigUploadPreview] = useState('');
   const [sigUploading, setSigUploading] = useState(false);
   const sigFileInputRef = useRef<HTMLInputElement>(null);
   const [addDoctorOpen, setAddDoctorOpen] = useState(false);
   const [addDoctorSearch, setAddDoctorSearch] = useState('');

   const openSigUpload = (name: string, e?: React.MouseEvent) => {
     if (e) {
       e.stopPropagation();
       e.preventDefault();
     }
     const doctor = doctors.find((d) => d.name === name);
     setSigUploadName(name);
     setSigUploadPreview(doctor?.signatureData || getDoctorSignature(name));
     setSigUploadOpen(true);
   };

   const handleSigFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
     if (!file) return;
     if (file.size > 2 * 1024 * 1024) {
       toast.error('图片大小不能超过 2MB');
       return;
     }
     const reader = new FileReader();
     reader.onload = () => {
       setSigUploadPreview(reader.result as string);
     };
     reader.readAsDataURL(file);
   };

   const handleSigSave = async () => {
     if (!sigUploadName || !sigUploadPreview) return;
     const doctor = doctors.find((d) => d.name === sigUploadName);
     if (!doctor) {
       toast.error('未找到该医生信息');
       return;
     }
     setSigUploading(true);
     try {
       await updateUser(doctor.id, { signatureUrl: sigUploadPreview });
       toast.success(`${sigUploadName} 的电子签名已保存`);
       setSigUploadOpen(false);
       // 注意：刷新医生列表由外部调用方负责（通过 refreshDoctors）
       // 这里只提示成功，外部会通过 props.doctors 更新
     } catch {
       toast.error('保存失败，请重试');
     } finally {
       setSigUploading(false);
     }
   };

  // 组件卸载时清理所有定时器，防止内存泄漏和 setState on unmounted
  useEffect(() => {
    return () => {
      if (auxSyncDebounceRef.current) {
        clearTimeout(auxSyncDebounceRef.current);
        auxSyncDebounceRef.current = null;
      }
      if (icdBlurTimerRef.current) {
        clearTimeout(icdBlurTimerRef.current);
        icdBlurTimerRef.current = null;
      }
    };
  }, []);

  const updateField = (field: FieldKey, value: string) => {
    setRecord((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const updatePatientField = (
    field:
      | 'patientName'
      | 'gender'
      | 'age'
      | 'phone'
      | 'visitMethod'
      | 'cooperation'
      | 'occupation'
      | 'education'
      | 'ethnicity'
      | 'nativePlace'
      | 'address',
    value: string,
  ) => {
    setRecord((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  type NeuroPsychField =
    | 'consciousness'
    | 'orientation'
    | 'perception'
    | 'thinking'
    | 'emotion'
    | 'cognition'
    | 'behavior';
  type PhysicalExamStringField =
    | 'general'
    | 'notes'
    | 'consciousnessNotes'
    | 'orientationNotes'
    | 'perceptionNotes'
    | 'thinkingNotes'
    | 'emotionNotes'
    | 'cognitionNotes'
    | 'behaviorNotes';

  const updatePhysicalExam = (field: PhysicalExamStringField, value: string) => {
    if (!record) return;
    setRecord({
      ...record,
      physicalExam: { ...record.physicalExam, [field]: value },
    });
  };

  const toggleNeuroPsychOption = (field: NeuroPsychField, opt: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      const current = prev.physicalExam[field];
      const next = current.includes(opt)
        ? current.filter((v) => v !== opt)
        : [...current, opt];
      return {
        ...prev,
        physicalExam: { ...prev.physicalExam, [field]: next },
      };
    });
  };

  const specialtyDeptOptions = EXTRA_DEPARTMENTS.map((d) => ({
    value: d.name,
    label: d.name,
  }));

  const addCustomSpecialtyExam = (category: string, name: string, result: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      const newItem = {
        id: `custom-se-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        category: category || '其他',
        name: name.trim(),
        result: result.trim(),
      };
      if (!newItem.name) return prev;
      return {
        ...prev,
        physicalExam: {
          ...prev.physicalExam,
          customSpecialtyExams: [...(prev.physicalExam.customSpecialtyExams || []), newItem],
        },
      };
    });
  };

  const updateCustomSpecialtyExam = (id: string, patch: Partial<{ category: string; name: string; result: string }>) => {
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        physicalExam: {
          ...prev.physicalExam,
          customSpecialtyExams: (prev.physicalExam.customSpecialtyExams || []).map((item) =>
            item.id === id ? { ...item, ...patch } : item,
          ),
        },
      };
    });
  };

  const removeCustomSpecialtyExam = (id: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        physicalExam: {
          ...prev.physicalExam,
          customSpecialtyExams: (prev.physicalExam.customSpecialtyExams || []).filter((item) => item.id !== id),
        },
      };
    });
  };

  const [specialtyDepartment, setSpecialtyDepartment] = useState('肛肠科');
  const [specialtyResult, setSpecialtyResult] = useState('');

  const addSpecialtyExam = () => {
    if (!specialtyDepartment.trim()) return;
    setRecord((prev) => {
      if (!prev) return prev;
      const newItem = {
        id: `custom-se-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        category: specialtyDepartment.trim(),
        name: `${specialtyDepartment.trim()}专科检查`,
        result: specialtyResult.trim(),
      };
      return {
        ...prev,
        physicalExam: {
          ...prev.physicalExam,
          customSpecialtyExams: [...(prev.physicalExam.customSpecialtyExams || []), newItem],
        },
      };
    });
    setSpecialtyResult('');
  };

  // 所有可搜索的诊断（精神科组合 + 全科疾病）
  const allSearchableDiagnoses = useMemo(
    () => getAllDiagnosesForSearch(),
    [],
  );

  // 全科按科室浏览分类
  const generalDepartments = useMemo(
    () => getDiagnosisDepartmentsForBrowse(),
    [],
  );

  // 搜索疾病（精神科诊断组合 + 全科疾病 + ICD-10/ICD-11 编码库）
  const diseaseResults = useMemo(() => {
    if (!diagnosisQuery.trim()) return [];
    const q = diagnosisQuery.toLowerCase();
     const selectedKeys = new Set(
       record?.diagnoses.map((di: DiagnosisItem) => di.diseaseKey) ?? [],
      );
     // 自定义诊断按名称去重（因为每次添加都会生成新 key）
     const selectedCustomNames = new Set(
       record?.diagnoses
         .filter((di: DiagnosisItem) => di.diseaseKey.startsWith('custom-user-'))
         .map((di: DiagnosisItem) => (di.customName || '').toLowerCase()) ?? [],
     );
    type ResultItem = {
      key: string;
      baseName: string;
      icd10?: string;
      icd11?: string;
      source: 'combo' | 'general' | 'icd10' | 'icd11' | 'custom';
       combo?: DiagnosisCombo;
       selected: boolean;
       icdVersion?: 'ICD-10' | 'ICD-11';
       icdCode?: string;
       isCustom?: boolean;
    };
    const results: ResultItem[] = [];
    let comboCount = 0;
    for (const d of allSearchableDiagnoses) {
      if (comboCount >= 8) break;
      const selected = selectedKeys.has(d.key);
      const nameMatch = d.name.toLowerCase().includes(q);
      const icd10Match = d.icd10?.toLowerCase().includes(q) ?? false;
      const icd11Match = d.icd11?.toLowerCase().includes(q) ?? false;
      const aliasMatch =
        d.aliases?.some((a: string) => a.toLowerCase().includes(q)) ??
        false;
      // 精神科组合额外字段搜索
      let extraMatch = false;
      if (d.source === 'combo') {
        const combo = DIAGNOSIS_COMBO_OPTIONS[d.key];
        if (combo) {
          extraMatch =
            (combo.subtypes?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.episodeTypes?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.severity?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.specifiers?.some((s: string) => s.toLowerCase().includes(q)) ?? false) ||
            (combo.courses?.some((s: string) => s.toLowerCase().includes(q)) ?? false);
        }
      }
      if (nameMatch || icd10Match || icd11Match || aliasMatch || extraMatch) {
        results.push({
          key: d.key,
          baseName: d.name,
          icd10: d.icd10,
          icd11: d.icd11,
          source: d.source,
          combo: d.source === 'combo' ? DIAGNOSIS_COMBO_OPTIONS[d.key] : undefined,
          selected,
        });
        comboCount++;
      }
    }
    // ICD 编码库搜索（最多 20 条，总结果上限 30）
    const icdLimit = Math.max(0, 30 - results.length);
    if (icdLimit > 0) {
      const icdHits = searchIcd(diagnosisQuery.trim(), { limit: icdLimit + 10 });
      for (const entry of icdHits) {
        if (results.length >= 30) break;
        // 避免与已有结果重复（按编码近似判断）
        const dup =
          entry.version === 'ICD-10'
            ? results.some((r) => r.icd10 === entry.code)
            : results.some((r) => r.icd11 === entry.code);
        if (dup) continue;
        const selected = selectedKeys.has(entry.key);
        results.push({
          key: entry.key,
          baseName: entry.name,
          icd10: entry.version === 'ICD-10' ? entry.code : undefined,
          icd11: entry.version === 'ICD-11' ? entry.code : undefined,
          source: entry.version === 'ICD-10' ? 'icd10' : 'icd11',
          selected,
          icdVersion: entry.version,
          icdCode: entry.code,
        });
       }
     }
     // 自定义诊断（排在官方数据之后）
     const customHits = searchCustomDiagnoses(diagnosisQuery.trim());
     for (const cd of customHits) {
       if (results.length >= 30) break;
       const selected = selectedKeys.has(cd.key) || selectedCustomNames.has(cd.name.toLowerCase());
       // 避免与 ICD 结果重复（按 ICD-10 编码）
       if (cd.icd10 && results.some((r) => r.icd10 === cd.icd10)) continue;
       results.push({
         key: cd.key,
          baseName: cd.name,
         icd10: cd.icd10,
         source: 'custom',
         selected,
         isCustom: true,
       });
     }
     return results;
   }, [diagnosisQuery, record?.diagnoses, allSearchableDiagnoses]);

  const hasComboOptions = (combo: DiagnosisCombo | undefined): boolean => {
    if (!combo) return false;
    return (
      (combo.episodeTypes?.length ?? 0) > 0 ||
      (combo.severity?.length ?? 0) > 0 ||
      (combo.subtypes?.length ?? 0) > 0 ||
      (combo.courses?.length ?? 0) > 0 ||
      (combo.specifiers?.length ?? 0) > 0
    );
  };

  const openComboModal = (diseaseKey: string, existingItem?: DiagnosisItem, editIndex?: number) => {
    const combo = DIAGNOSIS_COMBO_OPTIONS[diseaseKey];
    const draft: DiagnosisItem = existingItem
      ? { ...existingItem }
      : { diseaseKey };
    if (combo && !existingItem) {
      if (combo.episodeTypes?.length) {
        draft.episodeType = combo.episodeTypes[0];
      }
      // severity/subtype/course 默认不选，用户手动选择
      if (combo.specifiers?.length) {
        draft.specifiers = [];
      }
    }
    setComboDraft(draft);
    setComboEditIndex(editIndex ?? null);
    setComboModalOpen(true);
  };

  // 诊断添加/取消：点击已存在的诊断则移除（toggle），否则添加
  // 业务规则：1) 已存在则移除（支持取消勾选）；2) 若为精神科诊断组合（含亚型/严重程度等选项），先打开组合编辑弹窗
  const addDiagnosis = (diseaseKey: string) => {
    if (!record) return;
    const existingIndex = record.diagnoses.findIndex(
      (d: DiagnosisItem) => d.diseaseKey === diseaseKey,
    );
    if (existingIndex >= 0) {
      removeDiagnosis(existingIndex);
      return;
    }
    const resolvedKey = resolveComboKey(diseaseKey) ?? diseaseKey;
    const combo = DIAGNOSIS_COMBO_OPTIONS[resolvedKey];
    if (combo && hasComboOptions(combo)) {
      openComboModal(resolvedKey);
    } else {
      const item: DiagnosisItem = { diseaseKey: resolvedKey };
      setRecord({
        ...record,
        diagnoses: [...record.diagnoses, item],
      });
    }
  };

  // 从 ICD 编码库直接添加诊断（ICD-10 或 ICD-11）
  // ICD-10 编码存入 customIcd10；ICD-11 编码暂存到 subtype 字段（复用现有类型结构）
  const addIcdDiagnosis = (entry: IcdEntry) => {
    if (!record) return;
    const existingIndex = record.diagnoses.findIndex(
      (d: DiagnosisItem) => d.diseaseKey === entry.key,
    );
    if (existingIndex >= 0) {
      removeDiagnosis(existingIndex);
      return;
    }
    const item: DiagnosisItem = {
      diseaseKey: entry.key,
      customName: entry.name,
      customIcd10: entry.version === 'ICD-10' ? entry.code : undefined,
    };
    // 把 ICD-11 编码也捎带存：利用 subtype 字段暂存 icd11 编码（避免扩展类型）
    if (entry.version === 'ICD-11') {
      item.subtype = entry.code;
    }
    setRecord({
      ...record,
      diagnoses: [...record.diagnoses, item],
    });
  };

  const confirmCombo = () => {
    if (!record || !comboDraft) return;
    if (comboEditIndex !== null) {
      const newDiagnoses = [...record.diagnoses];
      newDiagnoses[comboEditIndex] = comboDraft;
      setRecord({ ...record, diagnoses: newDiagnoses });
    } else {
      // 去重：已存在则不添加
      if (record.diagnoses.some((d: DiagnosisItem) => d.diseaseKey === comboDraft.diseaseKey)) {
        setComboModalOpen(false);
        setComboDraft(null);
        setComboEditIndex(null);
        return;
      }
      setRecord({
        ...record,
        diagnoses: [...record.diagnoses, comboDraft],
      });
    }
    setComboModalOpen(false);
    setComboDraft(null);
    setComboEditIndex(null);
  };

  const cancelCombo = () => {
    setComboModalOpen(false);
    setComboDraft(null);
    setComboEditIndex(null);
  };

  const toggleDraftSpecifier = (spec: string) => {
    if (!comboDraft) return;
    const current = comboDraft.specifiers ?? [];
    const next = current.includes(spec)
      ? current.filter((s) => s !== spec)
      : [...current, spec];
    setComboDraft({ ...comboDraft, specifiers: next });
  };

  // 删除指定位置的诊断条目（按数组下标删除）
  const removeDiagnosis = (index: number) => {
    if (!record) return;
    const newDiagnoses = [...record.diagnoses];
    newDiagnoses.splice(index, 1);
    setRecord({ ...record, diagnoses: newDiagnoses });
  };

  // 切换诊断的"疑似"标记：用于表示该诊断为疑似诊断而非确诊
  const toggleDiagnosisSuspected = (index: number) => {
    if (!record) return;
    const newDiagnoses = [...record.diagnoses];
    const item = { ...newDiagnoses[index] };
    item.isSuspected = !item.isSuspected;
    newDiagnoses[index] = item;
    setRecord({ ...record, diagnoses: newDiagnoses });
  };

  const moveDiagnosis = (index: number, direction: 'up' | 'down') => {
    if (!record) return;
    const newDiagnoses = [...record.diagnoses];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= newDiagnoses.length) return;
    [newDiagnoses[index], newDiagnoses[target]] = [
      newDiagnoses[target],
      newDiagnoses[index],
    ];
    setRecord({ ...record, diagnoses: newDiagnoses });
  };

  const handleDiagnosisDragStart = (e: React.DragEvent<HTMLSpanElement>, index: number) => {
    setDragDiagnosisIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDiagnosisDragOver = (e: React.DragEvent<HTMLSpanElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverDiagnosisIndex !== index) {
      setDragOverDiagnosisIndex(index);
    }
  };

  const handleDiagnosisDragLeave = () => {
    setDragOverDiagnosisIndex(null);
  };

  const handleDiagnosisDrop = (e: React.DragEvent<HTMLSpanElement>, dropIndex: number) => {
    e.preventDefault();
    if (!record || dragDiagnosisIndex === null) return;
    const dragIndex = dragDiagnosisIndex;
    if (dragIndex === dropIndex) {
      setDragDiagnosisIndex(null);
      setDragOverDiagnosisIndex(null);
      return;
    }
    const newDiagnoses = [...record.diagnoses];
    const [movedItem] = newDiagnoses.splice(dragIndex, 1);
    newDiagnoses.splice(dropIndex, 0, movedItem);
    const updatedRecord = { ...record, diagnoses: newDiagnoses };
    setRecord(updatedRecord);
    // 拖拽排序后持久化到本地存储
    saveRecord(updatedRecord);
    setDragDiagnosisIndex(null);
    setDragOverDiagnosisIndex(null);
  };

  const handleDiagnosisDragEnd = () => {
    setDragDiagnosisIndex(null);
    setDragOverDiagnosisIndex(null);
  };

  const editDiagnosis = (index: number) => {
    if (!record) return;
    const item = record.diagnoses[index];
    openComboModal(item.diseaseKey, item, index);
  };
