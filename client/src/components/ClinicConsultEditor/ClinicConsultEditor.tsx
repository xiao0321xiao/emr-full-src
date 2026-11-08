import React, { useState, useRef, useMemo, useEffect } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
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
  Pencil,
  ChevronRight,
  ChevronDown,
  Check,
  Search,
  FileText,
  Upload,
  Brain,
  GripVertical,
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
  getDiagnosisDisplay,
  getDiagnosisIcd10,
  getDiagnosisIcd11,
  getAllDiagnosesForSearch,
  getDiagnosisDepartmentsForBrowse,
  formatPrescriptionDisplay,
  formatTreatmentPlanDisplay,
  TREATMENT_PLAN_OPTIONS,
  extractScaleKeysFromText,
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
  resolveComboKey,
} from '@client/src/data/clinic';
import { getGeneralDiagnosis } from '@client/src/data/general-diagnoses';
import { searchIcd, type IcdEntry } from '@client/src/data/icd-search';
import { getDrugDisplayName as getDrugDisplayNameMap } from '@client/src/utils/drug-name-map';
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
import { USAGE_OPTIONS } from '@client/src/data/drug-database';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DoctorSelect } from '@client/src/components/selectors';
import { SearchableDeptSelect } from '@client/src/components/SearchableDeptSelect';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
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
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';

export interface ClinicConsultEditorProps {
  value: ClinicRecord;
  onChange: (record: ClinicRecord) => void;
  patientName?: string;
  patientGender?: string;
  patientAge?: string;
  department?: string;
  visitDate?: string;
  recordNo?: string;
  doctorName?: string;
  showPatientHeader?: boolean;
  readOnly?: boolean;
  className?: string;
}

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
const CHIP_HEIGHT = 22;
const ROW_GAP = 6;
const ROW_HEIGHT = CHIP_HEIGHT + ROW_GAP;
const H_GAP = 6;
const PADDING_X = 8;
const BORDER_X = 2;
const CHAR_WIDTH = 12;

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

export const ClinicConsultEditor: React.FC<ClinicConsultEditorProps> = ({
  value: record,
  onChange,
  patientName,
  patientGender,
  patientAge,
  department,
  visitDate,
  recordNo,
  doctorName,
  showPatientHeader = false,
  readOnly = false,
  className = '',
}) => {
  const setRecord = (updater: ClinicRecord | ((prev: ClinicRecord) => ClinicRecord)) => {
    if (typeof updater === 'function') {
      onChange((updater as (prev: ClinicRecord) => ClinicRecord)(record));
    } else {
      onChange(updater);
    }
  };

  // 文本框自动撑高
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

  // 诊断选择弹窗
  const [diagnosisDialogOpen, setDiagnosisDialogOpen] = useState(false);
  const [diagnosisDialogTab, setDiagnosisDialogTab] = useState<'psych' | 'general'>('psych');
  const [diagnosisQuery, setDiagnosisQuery] = useState('');
  const [expandedDiagnosisCatKey, setExpandedDiagnosisCatKey] = useState<string | null>(null);

  // 诊断组合二级弹层
  const [comboModalOpen, setComboModalOpen] = useState(false);
  const [comboDraft, setComboDraft] = useState<DiagnosisItem | null>(null);
  const [comboEditIndex, setComboEditIndex] = useState<number | null>(null);

  // 诊断拖拽排序
  const [dragDiagnosisIndex, setDragDiagnosisIndex] = useState<number | null>(null);
  const [dragOverDiagnosisIndex, setDragOverDiagnosisIndex] = useState<number | null>(null);

  // 辅助检查
  const [auxExamChecked, setAuxExamChecked] = useState<AuxExamChecked>({});
  const [auxExamOther, setAuxExamOther] = useState('');
  const [customExamNames, setCustomExamNames] = useState<Record<string, string>>({});
  const auxExamRestoredRef = useRef(false);

  // 初始化：从 auxiliaryExam 文本解析 + 量表迁移
  useEffect(() => {
    auxExamRestoredRef.current = false;
  }, [record.id]);

  useEffect(() => {
    if (auxExamRestoredRef.current) return;
    auxExamRestoredRef.current = true;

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

    // 兼容迁移：旧病历中心理测评在 treatmentPlan / auxiliaryExamScales 里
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

    if (needsTreatmentPlanCleanup) {
      const newTreatmentPlan = record.treatmentPlan.filter(
        (t) => t.key !== 'psychological-assessment',
      );
      onChange({
        ...record,
        treatmentPlan: newTreatmentPlan,
        auxiliaryExamScales: scaleKeysToMigrate,
      });
    }
  }, [record, onChange]);

  const [auxPrescribeDialogOpen, setAuxPrescribeDialogOpen] = useState(false);
  const [auxExamDraft, setAuxExamDraft] = useState<AuxExamChecked>({});
  const [auxExamDraftCustomNames, setAuxExamDraftCustomNames] = useState<Record<string, string>>({});
  const [auxExamSearch, setAuxExamSearch] = useState('');

  // 药物选择弹窗
  const [drugDialogOpen, setDrugDialogOpen] = useState(false);
  const [drugDialogTab, setDrugDialogTab] = useState<'psych' | 'general'>('psych');
  const [drugQuery, setDrugQuery] = useState('');
  const [expandedDrugCatKey, setExpandedDrugCatKey] = useState<string | null>(null);
  const [expandedPsychDrugCatKey, setExpandedPsychDrugCatKey] = useState<string | null>(null);

  // 厂家规格选择弹窗
  const [manufacturerSelectOpen, setManufacturerSelectOpen] = useState(false);
  const [manufacturerSelectDrugKey, setManufacturerSelectDrugKey] = useState<string | null>(null);
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('');
  const [manufacturerSelectEditIndex, setManufacturerSelectEditIndex] = useState<number | null>(null);

  // 自定义诊断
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

  // 辅助检查自定义项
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

  // 搜索防抖
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedAssessmentSearch(assessmentSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [assessmentSearch]);

  // 弹窗打开或切换分类时，重置滚动位置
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

  const [recordStamped, setRecordStamped] = useState(false);
  const auxSyncDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const icdBlurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 组件卸载时清理定时器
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

  // ===== 字段更新函数 =====
  const updateField = (field: FieldKey, value: string) => {
    setRecord((prev) => ({ ...prev, [field]: value }));
  };

  const updatePhysicalExam = (field: PhysicalExamStringField, value: string) => {
    setRecord((prev) => ({
      ...prev,
      physicalExam: { ...prev.physicalExam, [field]: value },
    }));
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

  const toggleNeuroPsychOption = (field: NeuroPsychField, opt: string) => {
    setRecord((prev) => {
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
    setRecord((prev) => ({
      ...prev,
      physicalExam: {
        ...prev.physicalExam,
        customSpecialtyExams: (prev.physicalExam.customSpecialtyExams || []).map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      },
    }));
  };

  const [specialtyDepartment, setSpecialtyDepartment] = useState('肛肠科');
  const [specialtyResult, setSpecialtyResult] = useState('');

  const removeCustomSpecialtyExam = (id: string) => {
    setRecord((prev) => ({
      ...prev,
      physicalExam: {
        ...prev.physicalExam,
        customSpecialtyExams: (prev.physicalExam.customSpecialtyExams || []).filter((item) => item.id !== id),
      },
    }));
  };

  const addSpecialtyExam = () => {
    if (!specialtyDepartment.trim()) return;
    setRecord((prev) => {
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

  // ===== 诊断相关 =====
  const allSearchableDiagnoses = useMemo(
    () => getAllDiagnosesForSearch(),
    [],
  );

  const generalDepartments = useMemo(
    () => getDiagnosisDepartmentsForBrowse(),
    [],
  );

  const diseaseResults = useMemo(() => {
    if (!diagnosisQuery.trim()) return [];
    const q = diagnosisQuery.toLowerCase();
    const selectedKeys = new Set(
      record.diagnoses.map((di: DiagnosisItem) => di.diseaseKey) ?? [],
    );
    const selectedCustomNames = new Set(
      record.diagnoses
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
        if (!nameMatch && !icd10Match && !icd11Match && !aliasMatch && !extraMatch) continue;
        comboCount++;
      } else {
        if (!nameMatch && !icd10Match && !icd11Match && !aliasMatch) continue;
      }
      const isCustomSelected =
        (d.source as 'combo' | 'general' | 'custom') === 'custom' &&
        selectedCustomNames.has(d.name.toLowerCase());
      results.push({
        key: d.key,
        baseName: d.name,
        icd10: d.icd10,
        icd11: d.icd11,
        source: d.source as 'combo' | 'general' | 'custom',
        combo: d.source === 'combo' ? DIAGNOSIS_COMBO_OPTIONS[d.key] : undefined,
        selected: selected || isCustomSelected,
        isCustom: (d.source as 'combo' | 'general' | 'custom') === 'custom',
      });
    }
    // ICD-10 直接搜索（最多 10 条）
    const icdResults = searchIcd(q, { limit: 10 });
    for (const icd of icdResults) {
      const code = icd.code.toUpperCase();
      const name = icd.name;
      const alreadyHas = results.some((r) => r.icd10 === code || r.icd11 === code);
      if (alreadyHas) continue;
      results.push({
        key: `icd10-${code}`,
        baseName: name,
        icd10: code,
        source: 'icd10',
        selected: false,
        icdVersion: 'ICD-10',
        icdCode: code,
      });
    }
    return results;
  }, [diagnosisQuery, record.diagnoses, allSearchableDiagnoses]);

  const openDiagnosisDialog = () => {
    setDiagnosisQuery('');
    setExpandedDiagnosisCatKey(null);
    setCustomDiagnosisName('');
    setCustomDiagnosisIcd10('');
    setDiagnosisDialogOpen(true);
  };

  const addDiagnosis = (key: string, source: string, baseName?: string) => {
    if (source === 'combo') {
      const combo = DIAGNOSIS_COMBO_OPTIONS[key];
      if (combo) {
        const item: DiagnosisItem = {
          diseaseKey: key,
          displayName: baseName || combo.baseName,
          customName: '',
          episodeType: combo.episodeTypes?.length === 1 ? combo.episodeTypes[0] : undefined,
          severity: combo.severity?.length === 1 ? combo.severity[0] : undefined,
          subtype: combo.subtypes?.length === 1 ? combo.subtypes[0] : undefined,
          course: combo.courses?.length === 1 ? combo.courses[0] : undefined,
          specifiers: [],
          isSuspected: false,
        };
        // 如果只有一种可选组合，直接添加；否则打开组合弹窗
        const hasChoices =
          (combo.episodeTypes && combo.episodeTypes.length > 1) ||
          (combo.severity && combo.severity.length > 1) ||
          (combo.subtypes && combo.subtypes.length > 1) ||
          (combo.courses && combo.courses.length > 1) ||
          (combo.specifiers && combo.specifiers.length > 0);
        if (hasChoices) {
          setComboDraft({ ...item });
          setComboEditIndex(null);
          setComboModalOpen(true);
        } else {
          setRecord((prev) => ({
            ...prev,
            diagnoses: [...prev.diagnoses, item],
          }));
        }
      }
      setDiagnosisDialogOpen(false);
      return;
    }

    if (source === 'general') {
      const item: DiagnosisItem = {
        diseaseKey: key,
        displayName: baseName || key,
        customName: '',
        episodeType: undefined,
        severity: undefined,
        subtype: undefined,
        course: undefined,
        specifiers: [],
        isSuspected: false,
      };
      setRecord((prev) => ({
        ...prev,
        diagnoses: [...prev.diagnoses, item],
      }));
      setDiagnosisDialogOpen(false);
      return;
    }

    if (source === 'icd10') {
      const item: DiagnosisItem = {
        diseaseKey: key,
        displayName: baseName || key,
        customName: '',
        episodeType: undefined,
        severity: undefined,
        subtype: undefined,
        course: undefined,
        specifiers: [],
        isSuspected: false,
      };
      setRecord((prev) => ({
        ...prev,
        diagnoses: [...prev.diagnoses, item],
      }));
      setDiagnosisDialogOpen(false);
      return;
    }

    if (source === 'custom') {
      const item: DiagnosisItem = {
        diseaseKey: key,
        displayName: baseName || key,
        customName: baseName || key,
        episodeType: undefined,
        severity: undefined,
        subtype: undefined,
        course: undefined,
        specifiers: [],
        isSuspected: false,
      };
      setRecord((prev) => ({
        ...prev,
        diagnoses: [...prev.diagnoses, item],
      }));
      setDiagnosisDialogOpen(false);
      return;
    }
  };

  const removeDiagnosis = (index: number) => {
    setRecord((prev) => {
      const newDiagnoses = [...prev.diagnoses];
      newDiagnoses.splice(index, 1);
      return { ...prev, diagnoses: newDiagnoses };
    });
  };

  const moveDiagnosis = (fromIndex: number, toIndex: number) => {
    setRecord((prev) => {
      const newDiagnoses = [...prev.diagnoses];
      if (fromIndex < 0 || fromIndex >= newDiagnoses.length) return prev;
      if (toIndex < 0 || toIndex >= newDiagnoses.length) return prev;
      const [removed] = newDiagnoses.splice(fromIndex, 1);
      newDiagnoses.splice(toIndex, 0, removed);
      return { ...prev, diagnoses: newDiagnoses };
    });
  };

  const toggleSuspected = (index: number) => {
    setRecord((prev) => {
      const newDiagnoses = [...prev.diagnoses];
      const item = { ...newDiagnoses[index] };
      item.isSuspected = !item.isSuspected;
      newDiagnoses[index] = item;
      return { ...prev, diagnoses: newDiagnoses };
    });
  };

  const openComboForEdit = (index: number) => {
    const item = record.diagnoses[index];
    if (!item) return;
    setComboDraft({ ...item });
    setComboEditIndex(index);
    setComboModalOpen(true);
  };

  const toggleDraftSpecifier = (sp: string) => {
    setComboDraft((prev) => {
      if (!prev) return prev;
      const current = prev.specifiers ?? [];
      const next = current.includes(sp)
        ? current.filter((s) => s !== sp)
        : [...current, sp];
      return { ...prev, specifiers: next };
    });
  };

  const cancelCombo = () => {
    setComboModalOpen(false);
    setComboDraft(null);
    setComboEditIndex(null);
  };

  const confirmCombo = () => {
    if (!comboDraft) return;
    setRecord((prev) => {
      const newDiagnoses = [...prev.diagnoses];
      if (comboEditIndex !== null) {
        newDiagnoses[comboEditIndex] = comboDraft;
      } else {
        newDiagnoses.push(comboDraft);
      }
      return { ...prev, diagnoses: newDiagnoses };
    });
    setComboModalOpen(false);
    setComboDraft(null);
    setComboEditIndex(null);
  };

  const currentCombo = useMemo(() => {
    if (!comboDraft) return null;
    const key = comboDraft.diseaseKey;
    return DIAGNOSIS_COMBO_OPTIONS[key] || null;
  }, [comboDraft]);

  // 自定义诊断添加
  const addCustomDiagnosis = () => {
    if (!customDiagnosisName.trim()) return;
    const rand = Math.random().toString(36).slice(2, 8);
    const key = `custom-user-${rand}`;
    const item: DiagnosisItem = {
      diseaseKey: key,
      displayName: customDiagnosisName.trim(),
      customName: customDiagnosisName.trim(),
      episodeType: undefined,
      severity: undefined,
      subtype: undefined,
      course: undefined,
      specifiers: [],
      isSuspected: false,
    };
    setRecord((prev) => ({
      ...prev,
      diagnoses: [...prev.diagnoses, item],
    }));
    saveCustomDiagnosis({
      key,
      name: customDiagnosisName.trim(),
      icd10: customDiagnosisIcd10.trim(),
    });
    setCustomDiagnosisName('');
    setCustomDiagnosisIcd10('');
    setDiagnosisDialogOpen(false);
  };

  // ===== 辅助检查 =====
  const openAuxExamDialog = () => {
    setAuxExamDraft({});
    setAuxExamDraftCustomNames({});
    setAuxExamSearch('');
    setAuxExamCustomName('');
    setAuxPrescribeDialogOpen(true);
  };

  const toggleAuxExamItem = (key: string) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      if (next[key]?.checked) {
        delete next[key];
      } else {
        next[key] = {
          checked: true,
          result: '',
          examSite: '',
          clinicalPurpose: '',
          clinicalDiagnosis: '',
        };
      }
      return next;
    });
  };

  const addCustomExamItemToDraft = () => {
    const name = auxExamCustomName.trim();
    if (!name) return;
    const customKey = `custom-exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setAuxExamDraft((prev) => ({
      ...prev,
      [customKey]: {
        checked: true,
        result: '',
        examSite: '',
        clinicalPurpose: '',
        clinicalDiagnosis: '',
      },
    }));
    setAuxExamDraftCustomNames((prev) => ({
      ...prev,
      [customKey]: name,
    }));
    setAuxExamCustomName('');
  };

  const removeCustomExamDraftItem = (key: string) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAuxExamDraftCustomNames((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const confirmAuxExamDialog = () => {
    const lines: string[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        if (auxExamDraft[item.key]?.checked) {
          lines.push(`【待查】${item.name}`);
        }
      }
    }
    for (const name of Object.values(auxExamDraftCustomNames)) {
      lines.push(`其他：${name}`);
    }
    if (lines.length > 0) {
      const newText = lines.join('\n');
      setRecord((prev) => ({
        ...prev,
        auxiliaryExam: prev.auxiliaryExam
          ? prev.auxiliaryExam + (prev.auxiliaryExam.endsWith('\n') ? '' : '\n') + newText
          : newText,
      }));
    }
    setAuxPrescribeDialogOpen(false);
  };

  const openAssessmentDialog = () => {
    setAssessmentDraft([]);
    setAssessmentSearch('');
    setAssessmentCategory('all');
    setAssessmentDialogOpen(true);
  };

  const toggleAssessmentScale = (key: string) => {
    setAssessmentDraft((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const confirmAssessmentDialog = () => {
    if (assessmentDraft.length === 0) {
      setAssessmentDialogOpen(false);
      return;
    }
    const lines = assessmentDraft.map((key) => {
      const scale = SCALE_LIST_FOR_EXAM.find((s) => s.key === key);
      const name = scale?.name || key;
      return `【待查】${name}`;
    });
    const newText = lines.join('\n');
    setRecord((prev) => ({
      ...prev,
      auxiliaryExam: prev.auxiliaryExam
        ? prev.auxiliaryExam + (prev.auxiliaryExam.endsWith('\n') ? '' : '\n') + newText
        : newText,
      auxiliaryExamScales: [...new Set([...(prev.auxiliaryExamScales || []), ...assessmentDraft])],
    }));
    setAssessmentDialogOpen(false);
  };

  // ===== 处方相关 =====
  const getDrugDisplayName = (drugKey: string, customName?: string): string => {
    if (customName) return customName;
    const psych = medications[drugKey];
    if (psych) return psych.genericName;
    const gen = GENERAL_MEDS_BY_KEY[drugKey];
    if (gen) return gen.name;
    return getDrugDisplayNameMap(drugKey);
  };

  const getDrugCategoryName = (drugKey: string): string => {
    const psych = medications[drugKey];
    if (psych) return psych.categoryName;
    const gen = GENERAL_MEDS_BY_KEY[drugKey];
    if (gen) return gen.category;
    return '';
  };

  const addPrescription = (drugKey: string) => {
    if (record.prescriptions.some((p: PrescriptionItem) => p.drugKey === drugKey)) {
      return;
    }
    const byManufacturer = getMedicationByManufacturer(drugKey);
    if (byManufacturer.length === 0) {
      addPrescriptionImmediate(drugKey);
      return;
    }
    setManufacturerSelectDrugKey(drugKey);
    setSelectedManufacturer(byManufacturer[0].manufacturer);
    setManufacturerSelectEditIndex(null);
    setManufacturerSelectOpen(true);
    setDrugDialogOpen(false);
  };

  const openChangeManufacturer = (index: number) => {
    const p = record.prescriptions[index];
    if (!p) return;
    const byManufacturer = getMedicationByManufacturer(p.drugKey);
    if (byManufacturer.length === 0) return;
    setManufacturerSelectDrugKey(p.drugKey);
    setSelectedManufacturer(p.manufacturer || byManufacturer[0].manufacturer);
    setManufacturerSelectEditIndex(index);
    setManufacturerSelectOpen(true);
  };

  const confirmAddPrescription = (manufacturer: string, specLabel: string) => {
    if (!manufacturerSelectDrugKey) return;
    const drugKey = manufacturerSelectDrugKey;
    const byManufacturer = getMedicationByManufacturer(drugKey);
    const manuGroup = byManufacturer.find((g) => g.manufacturer === manufacturer);
    const spec = manuGroup?.specs.find((s) => s.label === specLabel);
    const form = spec?.form || getDefaultForm(drugKey);
    const strength = spec?.strength || '';
    const dosageUnit = extractDoseUnitFromStrength(strength);

    if (manufacturerSelectEditIndex !== null) {
      const newPrescriptions = [...record.prescriptions];
      const item = { ...newPrescriptions[manufacturerSelectEditIndex] } as PrescriptionItem;
      item.manufacturer = manufacturer;
      item.specLabel = specLabel;
      item.form = form;
      item.dosageAmount = strength;
      item.dosageUnit = dosageUnit;
      recomputePrescriptionLegacy(item);
      newPrescriptions[manufacturerSelectEditIndex] = item;
      onChange({ ...record, prescriptions: newPrescriptions });
    } else {
      const item: PrescriptionItem = {
        drugKey,
        form,
        specLabel,
        manufacturer,
        dosageAmount: strength,
        dosageUnit,
        frequency: FREQUENCY_OPTIONS[0],
        timing: '',
        route: '',
        usage: USAGE_OPTIONS[0],
        durationDays: '',
        quantity: '1',
        dosage: '',
        duration: '',
        dosageMode: 'simple',
        morningDosage: '',
        noonDosage: '',
        eveningDosage: '',
        bedtimeDosage: '',
        frequencyPreset: FREQUENCY_PRESETS[0] || '每日1次（早上）',
        remark: '',
      };
      recomputePrescriptionLegacy(item);
      onChange({
        ...record,
        prescriptions: [...record.prescriptions, item],
      });
    }

    setManufacturerSelectOpen(false);
    setManufacturerSelectDrugKey(null);
    setSelectedManufacturer('');
    setManufacturerSelectEditIndex(null);
    setDrugQuery('');
  };

  const addPrescriptionImmediate = (drugKey: string) => {
    if (record.prescriptions.some((p: PrescriptionItem) => p.drugKey === drugKey)) {
      return;
    }
    const defaultForm = getDefaultForm(drugKey);
    const defaultSpecLabel = getDefaultSpecLabel(drugKey);
    const defaultManufacturer = getDefaultManufacturer(drugKey);
    const specs = getMedicationSpecs(drugKey, defaultForm);
    const defaultStrength = specs[0]?.strength || '';
    const dosageUnit = extractDoseUnitFromStrength(defaultStrength);
    const item: PrescriptionItem = {
      drugKey,
      form: defaultForm,
      specLabel: defaultSpecLabel,
      manufacturer: defaultManufacturer,
      dosageAmount: defaultStrength,
      dosageUnit,
      frequency: FREQUENCY_OPTIONS[0],
      timing: '',
      route: '',
      usage: USAGE_OPTIONS[0],
      durationDays: '',
      quantity: '1',
      dosage: '',
      duration: '',
      dosageMode: 'simple',
      morningDosage: '',
      noonDosage: '',
      eveningDosage: '',
      bedtimeDosage: '',
      frequencyPreset: FREQUENCY_PRESETS[0] || '每日1次（早上）',
    };
    recomputePrescriptionLegacy(item);
    onChange({
      ...record,
      prescriptions: [...record.prescriptions, item],
    });
    setDrugQuery('');
  };

  const recomputePrescriptionLegacy = (item: PrescriptionItem): void => {
    const parts: string[] = [];
    if (item.usage) parts.push(item.usage);
    if (item.dosageAmount) parts.push(item.dosageAmount);
    if (item.frequency) parts.push(item.frequency);
    if (item.timing) parts.push(item.timing);
    if (item.route && item.route !== item.usage) parts.push(item.route);
    item.dosage = parts.join(' ').trim();
    item.duration = item.durationDays ? `${item.durationDays}天` : '';
  };

  const removePrescription = (index: number) => {
    const newPrescriptions = [...record.prescriptions];
    newPrescriptions.splice(index, 1);
    onChange({ ...record, prescriptions: newPrescriptions });
  };

  const updatePrescriptionField = (
    index: number,
    field: keyof PrescriptionItem,
    value: string,
  ) => {
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index], [field]: value } as PrescriptionItem;

    if (field === 'form') {
      const specs = getMedicationSpecs(item.drugKey, value);
      if (specs.length > 0) {
        item.specLabel = specs[0].label;
        item.manufacturer = specs[0].manufacturers[0] || '';
        item.dosageAmount = specs[0].strength;
      } else {
        item.specLabel = '';
        item.manufacturer = '';
      }
    }

    if (field === 'specLabel') {
      const forms = getMedicationForms(item.drugKey);
      for (const form of forms) {
        const specs = getMedicationSpecs(item.drugKey, form);
        const found = specs.find((s) => s.label === value);
        if (found) {
          item.manufacturer = found.manufacturers[0] || '';
          item.dosageAmount = found.strength;
          break;
        }
      }
    }

    recomputePrescriptionLegacy(item);
    newPrescriptions[index] = item;
    onChange({ ...record, prescriptions: newPrescriptions });
  };

  const togglePrescriptionMode = (index: number, mode: 'simple' | 'flexible') => {
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index] } as PrescriptionItem;

    if (mode === 'flexible' && item.dosageMode !== 'flexible') {
      const migrated = migrateSimpleToFlexible(item);
      Object.assign(item, migrated);
    } else if (mode === 'simple' && item.dosageMode !== 'simple') {
      const migrated = migrateFlexibleToSimple(item);
      Object.assign(item, migrated);
    } else {
      item.dosageMode = mode;
    }

    if (mode === 'simple') {
      recomputePrescriptionLegacy(item);
    }

    newPrescriptions[index] = item;
    onChange({ ...record, prescriptions: newPrescriptions });
  };

  const handleFrequencyPresetChange = (index: number, preset: string) => {
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index] } as PrescriptionItem;
    item.frequencyPreset = preset;

    if (preset === '自定义') {
      // 自定义：保留当前各时段值
    } else {
      const baseDose = item.dosageAmount || item.morningDosage || item.noonDosage || item.eveningDosage || item.bedtimeDosage || '';
      const slots = getPresetTimeSlots(preset);
      item.morningDosage = '';
      item.noonDosage = '';
      item.eveningDosage = '';
      item.bedtimeDosage = '';
      for (const slot of slots) {
        if (slot === 'morning') item.morningDosage = baseDose;
        else if (slot === 'noon') item.noonDosage = baseDose;
        else if (slot === 'evening') item.eveningDosage = baseDose;
        else if (slot === 'bedtime') item.bedtimeDosage = baseDose;
      }
    }

    newPrescriptions[index] = item;
    onChange({ ...record, prescriptions: newPrescriptions });
  };

  const updateTimingFromPreset = (index: number, preset: string) => {
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index] } as PrescriptionItem;
    item.frequencyPreset = preset;
    if (preset === '自定义') {
      // 不改变当前时段值
    } else {
      const slots = getPresetTimeSlots(preset);
      const slotLabels: Record<string, string> = {
        morning: '晨起',
        noon: '中午',
        evening: '晚上',
        bedtime: '睡前',
      };
      item.timing = slots.map((s) => slotLabels[s] || s).join('、');
    }
    newPrescriptions[index] = item;
    onChange({ ...record, prescriptions: newPrescriptions });
  };

  // 自定义药物添加
  const addCustomDrug = () => {
    if (!customDrugName.trim()) return;
    const rand = Math.random().toString(36).slice(2, 8);
    const saved: CustomClinicDrug = {
      key: `custom-drug-${rand}`,
      name: customDrugName.trim(),
      manufacturer: customDrugManufacturer.trim(),
      form: customDrugForm,
      specLabel: customDrugSpec.trim(),
      defaultDosage: customDrugDosage.trim(),
      defaultFrequency: customDrugFrequency,
      defaultUsage: customDrugUsage,
      defaultRoute: customDrugRoute,
      createdAt: Date.now(),
    };
    saveCustomClinicDrug(saved);

    const newKey = saved.key;
    const item: PrescriptionItem = {
      drugKey: newKey,
      customName: saved.name,
      form: saved.form || '片剂',
      specLabel: saved.specLabel,
      manufacturer: saved.manufacturer,
      dosageAmount: saved.defaultDosage || '',
      dosageUnit: extractDoseUnitFromStrength(saved.defaultDosage || ''),
      frequency: saved.defaultFrequency || FREQUENCY_OPTIONS[0],
      timing: '',
      route: saved.defaultRoute || '',
      usage: saved.defaultUsage || USAGE_OPTIONS[0],
      durationDays: '',
      quantity: '1',
      dosage: '',
      duration: '',
      dosageMode: 'simple',
      morningDosage: '',
      noonDosage: '',
      eveningDosage: '',
      bedtimeDosage: '',
      frequencyPreset: FREQUENCY_PRESETS[0] || '每日1次（早上）',
    };
    recomputePrescriptionLegacy(item);
    onChange({
      ...record,
      prescriptions: [...record.prescriptions, item],
    });
    setCustomDrugFormOpen(false);
    setCustomDrugName('');
    setCustomDrugManufacturer('');
    setCustomDrugFormState('tablet');
    setCustomDrugSpec('');
    setCustomDrugDosage('');
    setCustomDrugFrequency('每日1次(QD)');
    setCustomDrugUsage('口服');
    setCustomDrugRoute('');
    setCustomDrugDuration('');
    setCustomDrugQuantity('1');
  };

  // ===== 治疗方案 / 手术 =====
  const openSurgeryDialog = () => {
    setSurgeryDraft({
      name: '',
      code: '',
      surgeryDate: '',
      anesthesia: '',
      surgeon: '',
      departments: [],
    });
    setSurgeryDialogOpen(true);
  };

  const updateSurgeryDraftField = (field: keyof typeof surgeryDraft, value: string | string[]) => {
    setSurgeryDraft((prev) => ({ ...prev, [field]: value }));
  };

  const addSurgeryDepartment = (dept: string) => {
    if (!dept.trim()) return;
    setSurgeryDraft((prev) => ({
      ...prev,
      departments: [...prev.departments, dept.trim()],
    }));
  };

  const removeSurgeryDepartment = (dept: string) => {
    setSurgeryDraft((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d !== dept),
    }));
  };

  const handleSurgeryPickerSelect = (items: SurgeryEntry[]) => {
    if (items.length === 0) return;
    const item = items[0];
    setSurgeryDraft((prev) => ({
      ...prev,
      name: item.name,
      code: item.code || '',
    }));
    setSurgeryPickerOpen(false);
  };

  const confirmSurgeryDialog = () => {
    if (!surgeryDraft.name.trim()) {
      toast.error('请选择手术名称');
      return;
    }
    const key = `surgery-${Date.now()}`;
    const newItem: TreatmentPlanItem = {
      key,
      name: surgeryDraft.name,
      type: 'surgery',
      details: '',
      surgeryDate: surgeryDraft.surgeryDate,
      anesthesia: surgeryDraft.anesthesia,
      surgeon: surgeryDraft.surgeon,
      surgeryCode: surgeryDraft.code,
      department: surgeryDraft.departments.join('、'),
      refused: false,
    };
    onChange({
      ...record,
      treatmentPlan: [...record.treatmentPlan, newItem],
    });
    setSurgeryDialogOpen(false);
  };

  const removeTreatmentPlanItem = (key: string) => {
    onChange({
      ...record,
      treatmentPlan: record.treatmentPlan.filter((t) => t.key !== key),
    });
  };

  const toggleTreatmentRefused = (key: string) => {
    onChange({
      ...record,
      treatmentPlan: record.treatmentPlan.map((t) =>
        t.key === key ? { ...t, refused: !t.refused } : t,
      ),
    });
  };

  const displayPatientName = patientName || record.patientName || '';
  const displayPatientGender = patientGender || record.gender || '';
  const displayPatientAge = patientAge || record.age || '';
  const displayDepartment = department || record.department || '';
  const displayVisitDate = visitDate || record.visitDate || '';
  const displayRecordNo = recordNo || record.recordNo || '';

  return (
    <div ref={pageRef} className={`min-h-screen ${className}`}>
      {showPatientHeader && (
        <div className="px-6 pt-4 pb-2 border-b border-[#bee3f8]">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-4 text-sm">
              <span style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                姓名：<strong>{displayPatientName}</strong>
              </span>
              <span style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                性别：{displayPatientGender}
              </span>
              <span style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                年龄：{displayPatientAge}
              </span>
              <span style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                科室：{displayDepartment}
              </span>
            </div>
            <div className="text-sm text-[#4a5568]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
              {displayRecordNo && `病历号：${displayRecordNo}`}
              {displayVisitDate && `　就诊时间：${displayVisitDate}`}
            </div>
          </div>
        </div>
      )}

      <div
        className="bg-white border border-[#bee3f8] rounded-[2px] overflow-hidden"
        style={{
          fontFamily: '"SimSun", "宋体", serif',
          color: '#1a202c',
          lineHeight: '1.8',
          fontSize: '14px',
        }}
      >
        {/* 主诉 */}
        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1" style={labelStyle}>
              主&#12288;&#12288;诉：
            </span>
            <textarea
              value={record.chiefComplaint}
              onChange={(e) => updateField('chiefComplaint', e.target.value)}
              rows={1}
              className={textareaClass + ' flex-1'}
              placeholder="请填写主诉，如：情绪低落3个月，加重1周"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 现病史 */}
        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1" style={labelStyle}>
              现&#12288;病&#12288;史：
            </span>
            <textarea
              value={record.presentIllness}
              onChange={(e) => updateField('presentIllness', e.target.value)}
              rows={4}
              className={textareaClass + ' flex-1'}
              placeholder="请详细描述发病时间、诱因、主要症状、诊治经过等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 既往史 */}
        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1" style={labelStyle}>
              既&#12288;往&#12288;史：
            </span>
            <textarea
              value={record.pastHistory}
              onChange={(e) => updateField('pastHistory', e.target.value)}
              rows={2}
              className={textareaClass + ' flex-1'}
              placeholder="既往疾病史、手术史、外伤史、输血史、过敏史、预防接种史等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 个人史 */}
        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1" style={labelStyle}>
              个&#12288;人&#12288;史：
            </span>
            <textarea
              value={record.personalHistory}
              onChange={(e) => updateField('personalHistory', e.target.value)}
              rows={2}
              className={textareaClass + ' flex-1'}
              placeholder="出生地、长期居住地、职业、生活习惯、烟酒嗜好、婚姻史、月经生育史（女性）等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 家族史 */}
        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1" style={labelStyle}>
              家&#12288;族&#12288;史：
            </span>
            <textarea
              value={record.familyHistory}
              onChange={(e) => updateField('familyHistory', e.target.value)}
              rows={2}
              className={textareaClass + ' flex-1'}
              placeholder="父母、兄弟姐妹健康状况，有无遗传病史、精神疾病史等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 体格检查 */}
        <div className="mt-1 mb-2 -mx-4 md:-mx-5 px-4 md:px-5 py-1 bg-[#ebf8ff] border-y border-[#bee3f8]">
          <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            体格检查
          </h3>
        </div>

        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
              一般情况：
            </span>
            <textarea
              value={record.physicalExam.general}
              onChange={(e) => updatePhysicalExam('general', e.target.value)}
              rows={2}
              className={textareaClass + ' flex-1'}
              placeholder="发育、营养、神志、体位、查体合作度等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 精神检查 - 神经心理各维度 */}
        <div className="mb-2 space-y-1.5">
          {/* 意识状态 */}
          <div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
                意识状态：
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {CONSCIOUSNESS_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeuroPsychOption('consciousness', opt)}
                      className={`${chipClassBase} ${
                        record.physicalExam.consciousness.includes(opt) ? chipActive : chipInactive
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      disabled={readOnly}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={record.physicalExam.consciousnessNotes}
                  onChange={(e) => updatePhysicalExam('consciousnessNotes', e.target.value)}
                  placeholder="补充说明（可选）"
                  className={inputClass + ' mt-1.5'}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            </div>
          </div>

          {/* 定向力 */}
          <div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
                定向力：
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {ORIENTATION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeuroPsychOption('orientation', opt)}
                      className={`${chipClassBase} ${
                        record.physicalExam.orientation.includes(opt) ? chipActive : chipInactive
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      disabled={readOnly}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={record.physicalExam.orientationNotes}
                  onChange={(e) => updatePhysicalExam('orientationNotes', e.target.value)}
                  placeholder="补充说明（可选）"
                  className={inputClass + ' mt-1.5'}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            </div>
          </div>

          {/* 感知觉 */}
          <div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
                感知觉：
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {PERCEPTION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeuroPsychOption('perception', opt)}
                      className={`${chipClassBase} ${
                        record.physicalExam.perception.includes(opt) ? chipActive : chipInactive
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      disabled={readOnly}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={record.physicalExam.perceptionNotes}
                  onChange={(e) => updatePhysicalExam('perceptionNotes', e.target.value)}
                  placeholder="补充说明（可选）"
                  className={inputClass + ' mt-1.5'}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            </div>
          </div>

          {/* 思维 */}
          <div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
                思维：
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {THINKING_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeuroPsychOption('thinking', opt)}
                      className={`${chipClassBase} ${
                        record.physicalExam.thinking.includes(opt) ? chipActive : chipInactive
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      disabled={readOnly}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={record.physicalExam.thinkingNotes}
                  onChange={(e) => updatePhysicalExam('thinkingNotes', e.target.value)}
                  placeholder="补充说明（可选）"
                  className={inputClass + ' mt-1.5'}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            </div>
          </div>

          {/* 注意力和记忆力 */}
          <div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
                认知活动：
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {COGNITION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeuroPsychOption('cognition', opt)}
                      className={`${chipClassBase} ${
                        record.physicalExam.cognition.includes(opt) ? chipActive : chipInactive
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      disabled={readOnly}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={record.physicalExam.cognitionNotes}
                  onChange={(e) => updatePhysicalExam('cognitionNotes', e.target.value)}
                  placeholder="补充说明（可选）"
                  className={inputClass + ' mt-1.5'}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            </div>
          </div>

          {/* 情绪 */}
          <div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
                情绪情感：
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {EMOTION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeuroPsychOption('emotion', opt)}
                      className={`${chipClassBase} ${
                        record.physicalExam.emotion.includes(opt) ? chipActive : chipInactive
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      disabled={readOnly}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={record.physicalExam.emotionNotes}
                  onChange={(e) => updatePhysicalExam('emotionNotes', e.target.value)}
                  placeholder="补充说明（可选）"
                  className={inputClass + ' mt-1.5'}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            </div>
          </div>

          {/* 意志行为 */}
          <div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
                意志行为：
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  {BEHAVIOR_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleNeuroPsychOption('behavior', opt)}
                      className={`${chipClassBase} ${
                        record.physicalExam.behavior.includes(opt) ? chipActive : chipInactive
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      disabled={readOnly}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={record.physicalExam.behaviorNotes}
                  onChange={(e) => updatePhysicalExam('behaviorNotes', e.target.value)}
                  placeholder="补充说明（可选）"
                  className={inputClass + ' mt-1.5'}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 其他体格检查说明 */}
        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1 w-20 text-right" style={labelStyle}>
              其他体征：
            </span>
            <textarea
              value={record.physicalExam.notes}
              onChange={(e) => updatePhysicalExam('notes', e.target.value)}
              rows={2}
              className={textareaClass + ' flex-1'}
              placeholder="其他体格检查发现、神经系统检查等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 专科检查 */}
        <div className="mt-1 mb-2 -mx-4 md:-mx-5 px-4 md:px-5 py-1 bg-[#ebf8ff] border-y border-[#bee3f8]">
          <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            专科检查
          </h3>
        </div>

        {/* 自定义专科检查项列表 */}
        {record.physicalExam.customSpecialtyExams && record.physicalExam.customSpecialtyExams.length > 0 && (
          <div className="mb-2 space-y-2">
            {record.physicalExam.customSpecialtyExams.map((exam) => (
              <div key={exam.id} className="border border-[#e2e8f0] rounded-[2px] p-2">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="text-xs text-[#4a5568] flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      {exam.category}
                    </span>
                    <input
                      type="text"
                      value={exam.name}
                      onChange={(e) => updateCustomSpecialtyExam(exam.id, { name: e.target.value })}
                      className={inputClass + ' flex-1 text-xs'}
                      placeholder="检查项目名称"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      readOnly={readOnly}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustomSpecialtyExam(exam.id)}
                    className="p-1 text-[#a0aec0] hover:text-[#c53030] flex-shrink-0"
                    aria-label="删除专科检查"
                    disabled={readOnly}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  value={exam.result}
                  onChange={(e) => updateCustomSpecialtyExam(exam.id, { result: e.target.value })}
                  rows={2}
                  className={textareaClass + ' text-xs w-full'}
                  placeholder="检查结果..."
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  readOnly={readOnly}
                />
              </div>
            ))}
          </div>
        )}

        {/* 添加专科检查 */}
        {!readOnly && (
          <div className="mb-2">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  专科类别
                </label>
                <ComboboxSelect
                  value={specialtyDepartment}
                  onChange={setSpecialtyDepartment}
                  options={specialtyDeptOptions}
                  placeholder="选择科室"
                  searchPlaceholder="搜索科室..."
                  allowCustom={true}
                  size="sm"
                  className="w-full"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  检查结果
                </label>
                <input
                  type="text"
                  value={specialtyResult}
                  onChange={(e) => setSpecialtyResult(e.target.value)}
                  className={inputClass}
                  placeholder="简要描述检查结果"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>
              <button
                type="button"
                onClick={addSpecialtyExam}
                className="px-3 py-1.5 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] flex-shrink-0"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <Plus className="w-4 h-4 inline mr-1" />
                添加
              </button>
            </div>
          </div>
        )}

        {/* 辅助检查 */}
        <div className="mt-1 mb-2 -mx-4 md:-mx-5 px-4 md:px-5 py-1 bg-[#ebf8ff] border-y border-[#bee3f8]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
              辅助检查
            </h3>
            {!readOnly && (
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={openAssessmentDialog}
                  className="px-2 py-1 text-xs border border-[#bee3f8] bg-white text-[#2c5282] rounded-[2px] hover:bg-[#ebf8ff] flex items-center gap-1"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  <Brain className="w-3.5 h-3.5" />
                  心理测评
                </button>
                <button
                  type="button"
                  onClick={openAuxExamDialog}
                  className="px-2 py-1 text-xs border border-[#bee3f8] bg-white text-[#2c5282] rounded-[2px] hover:bg-[#ebf8ff] flex items-center gap-1"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  开具检查
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mb-2">
          <textarea
            value={record.auxiliaryExam}
            onChange={(e) => updateField('auxiliaryExam', e.target.value)}
            rows={3}
            className={textareaClass + ' w-full'}
            placeholder="辅助检查结果，如：血常规正常、心电图示窦性心律... 点击右上方按钮快速添加检查项目"
            style={{ fontFamily: '"SimSun", "宋体", serif' }}
            readOnly={readOnly}
          />
        </div>

        {/* 初步印象 / 诊断 */}
        <div className="mt-1 mb-2 -mx-4 md:-mx-5 px-4 md:px-5 py-1 bg-[#ebf8ff] border-y border-[#bee3f8]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
              初步印象 / 诊断
            </h3>
            {!readOnly && (
              <button
                type="button"
                onClick={openDiagnosisDialog}
                className="px-2 py-1 text-xs border border-[#bee3f8] bg-white text-[#2c5282] rounded-[2px] hover:bg-[#ebf8ff] flex items-center gap-1"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <Plus className="w-3.5 h-3.5" />
                添加诊断
              </button>
            )}
          </div>
        </div>

        <div className="mb-2">
          {record.diagnoses.length === 0 ? (
            <div className="text-sm text-[#a0aec0] text-center py-3" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
              尚未添加诊断，点击上方按钮添加
            </div>
          ) : (
            <div className="space-y-1.5">
              {record.diagnoses.map((diag: DiagnosisItem, index: number) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-2 border border-[#e2e8f0] rounded-[2px] bg-[#f7fafc]"
                  draggable={!readOnly}
                  onDragStart={() => !readOnly && setDragDiagnosisIndex(index)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!readOnly) setDragOverDiagnosisIndex(index);
                  }}
                  onDragLeave={() => !readOnly && setDragOverDiagnosisIndex(null)}
                  onDrop={() => {
                    if (readOnly) return;
                    if (dragDiagnosisIndex !== null && dragDiagnosisIndex !== index) {
                      moveDiagnosis(dragDiagnosisIndex, index);
                    }
                    setDragDiagnosisIndex(null);
                    setDragOverDiagnosisIndex(null);
                  }}
                  style={{
                    borderStyle: dragOverDiagnosisIndex === index ? 'dashed' : 'solid',
                    borderColor: dragOverDiagnosisIndex === index ? '#3182ce' : undefined,
                    fontFamily: '"SimSun", "宋体", serif',
                  }}
                >
                  <GripVertical className="w-4 h-4 text-[#cbd5e0] cursor-move flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#1a202c]">
                      {index + 1}. {getDiagnosisDisplay(diag)}
                      {diag.isSuspected && (
                        <span className="ml-1 text-xs text-[#dd6b20]">（待查）</span>
                      )}
                    </div>
                    {(diag.diseaseKey.startsWith('combo-') || DIAGNOSIS_COMBO_OPTIONS[diag.diseaseKey]) && (
                      <button
                        type="button"
                        onClick={() => openComboForEdit(index)}
                        className="text-xs text-[#3182ce] hover:text-[#2c5282] mt-0.5"
                        disabled={readOnly}
                      >
                        编辑分型/严重程度 →
                      </button>
                    )}
                  </div>
                  {!readOnly && (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSuspected(index)}
                        className={`px-2 py-0.5 text-xs border rounded-[2px] transition-colors ${
                          diag.isSuspected
                            ? 'bg-[#fffaf0] text-[#dd6b20] border-[#feebc8]'
                            : 'bg-white text-[#718096] border-[#cbd5e0] hover:border-[#dd6b20]'
                        }`}
                        aria-label={diag.isSuspected ? '取消待查' : '标记为待查'}
                      >
                        {diag.isSuspected ? '待查' : '确诊'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDiagnosis(index)}
                        className="p-1 text-[#a0aec0] hover:text-[#c53030]"
                        aria-label="删除诊断"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 诊疗意见 & 处方 */}
        <div className="mt-1 mb-2 -mx-4 md:-mx-5 px-4 md:px-5 py-1 bg-[#ebf8ff] border-y border-[#bee3f8]">
          <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            诊疗意见
          </h3>
        </div>

        {/* 治疗方案列表（手术等） */}
        {record.treatmentPlan.length > 0 && (
          <div className="mb-2 space-y-1.5">
            {record.treatmentPlan.map((item: TreatmentPlanItem, index: number) => (
              <div
                key={item.key}
                className="flex items-start gap-2 p-2 border border-[#e2e8f0] rounded-[2px] bg-[#f7fafc]"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-1.5 py-0.5 bg-[#ebf8ff] text-[#2c5282] rounded">
                      {item.type === 'surgery' ? '手术' : item.type === 'assessment' ? '评估' : '其他'}
                    </span>
                    <span className="text-sm font-medium text-[#1a202c]">{item.name}</span>
                    {item.refused && (
                      <span className="text-xs text-[#c53030]">（拒绝）</span>
                    )}
                  </div>
                  {item.details && (
                    <div className="text-xs text-[#4a5568] mt-0.5">{item.details}</div>
                  )}
                  {(item.surgeryDate || item.anesthesia || item.surgeon) && (
                    <div className="text-xs text-[#718096] mt-0.5 flex flex-wrap gap-x-3">
                      {item.surgeryDate && <span>日期：{item.surgeryDate}</span>}
                      {item.anesthesia && <span>麻醉：{item.anesthesia}</span>}
                      {item.surgeon && <span>术者：{item.surgeon}</span>}
                    </div>
                  )}
                </div>
                {!readOnly && (
                  <div className="flex flex-col gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleTreatmentRefused(item.key)}
                      className="text-xs text-[#718096] hover:text-[#dd6b20]"
                    >
                      {item.refused ? '恢复' : '拒绝'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTreatmentPlanItem(item.key)}
                      className="text-xs text-[#a0aec0] hover:text-[#c53030]"
                    >
                      删除
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 添加治疗按钮组 */}
        {!readOnly && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={openSurgeryDialog}
              className="px-2 py-1 text-xs border border-dashed border-[#cbd5e0] text-[#718096] rounded-[2px] hover:border-[#3182ce] hover:text-[#3182ce] flex items-center gap-1"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              <Plus className="w-3.5 h-3.5" />
              添加手术/操作
            </button>
          </div>
        )}

        {/* 处方 */}
        {!readOnly && (
          <div className="mb-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-[#2c5282]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                处方（{record.prescriptions.length}）
              </span>
              <button
                type="button"
                onClick={() => setDrugDialogOpen(true)}
                className="px-2 py-1 text-xs border border-[#bee3f8] bg-white text-[#2c5282] rounded-[2px] hover:bg-[#ebf8ff] flex items-center gap-1"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <Plus className="w-3.5 h-3.5" />
                添加药物
              </button>
            </div>

            {record.prescriptions.length === 0 ? (
              <div className="text-sm text-[#a0aec0] text-center py-3 border border-dashed border-[#e2e8f0] rounded-[2px]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                暂未开具处方
              </div>
            ) : (
              <div className="space-y-2">
                {record.prescriptions.map((presc: PrescriptionItem, index: number) => (
                  <div
                    key={index}
                    className="border border-[#e2e8f0] rounded-[2px] p-2 bg-[#f7fafc]"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-[#1a202c] flex items-center gap-1.5">
                          <span className="text-[#718096] text-xs">{index + 1}.</span>
                          {getDrugDisplayName(presc.drugKey, presc.customName)}
                          <span className="text-[10px] text-[#718096] bg-[#e2e8f0] px-1 rounded">
                            {getDrugCategoryName(presc.drugKey) || '其他'}
                          </span>
                        </div>
                        {presc.manufacturer && (
                          <div className="text-xs text-[#a0aec0]">{presc.manufacturer}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => togglePrescriptionMode(index, presc.dosageMode === 'simple' ? 'flexible' : 'simple')}
                          className="text-xs text-[#3182ce] hover:text-[#2c5282]"
                        >
                          {presc.dosageMode === 'simple' ? '详细' : '简易'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removePrescription(index)}
                          className="p-1 text-[#a0aec0] hover:text-[#c53030]"
                          aria-label="删除药物"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {presc.dosageMode === 'simple' ? (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">剂型</label>
                          <select
                            value={presc.form}
                            onChange={(e) => updatePrescriptionField(index, 'form', e.target.value)}
                            className={selectClass + ' text-xs'}
                          >
                            {Object.entries(MEDICATION_FORM_LABELS).map(([key, label]) => (
                              <option key={key} value={key}>{label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">规格</label>
                          <button
                            type="button"
                            onClick={() => openChangeManufacturer(index)}
                            className={`w-full text-left text-xs px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] bg-white hover:border-[#3182ce] ${inputClass} ${'text-xs py-1.5'}`}
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {presc.specLabel || '选择规格'}
                          </button>
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">用法</label>
                          <select
                            value={presc.usage}
                            onChange={(e) => updatePrescriptionField(index, 'usage', e.target.value)}
                            className={selectClass + ' text-xs'}
                          >
                            {USAGE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">剂量</label>
                          <input
                            type="text"
                            value={presc.dosageAmount || ''}
                            onChange={(e) => updatePrescriptionField(index, 'dosageAmount', e.target.value)}
                            className={inputClass + ' text-xs'}
                            placeholder="如 5mg"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">频次</label>
                          <select
                            value={presc.frequency}
                            onChange={(e) => updatePrescriptionField(index, 'frequency', e.target.value)}
                            className={selectClass + ' text-xs'}
                          >
                            {FREQUENCY_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">用药时间</label>
                          <select
                            value={presc.frequencyPreset || ''}
                            onChange={(e) => updateTimingFromPreset(index, e.target.value)}
                            className={selectClass + ' text-xs'}
                          >
                            {FREQUENCY_PRESETS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">疗程</label>
                          <input
                            type="text"
                            value={presc.durationDays || ''}
                            onChange={(e) => updatePrescriptionField(index, 'durationDays', e.target.value)}
                            className={inputClass + ' text-xs'}
                            placeholder="天数"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">数量</label>
                          <input
                            type="text"
                            value={presc.quantity || ''}
                            onChange={(e) => updatePrescriptionField(index, 'quantity', e.target.value)}
                            className={inputClass + ' text-xs'}
                            placeholder="盒/片"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-[#718096] block mb-0.5">剂型</label>
                            <select
                              value={presc.form}
                              onChange={(e) => updatePrescriptionField(index, 'form', e.target.value)}
                              className={selectClass + ' text-xs'}
                            >
                              {Object.entries(MEDICATION_FORM_LABELS).map(([key, label]) => (
                                <option key={key} value={key}>{label}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs text-[#718096] block mb-0.5">规格</label>
                            <button
                              type="button"
                              onClick={() => openChangeManufacturer(index)}
                              className={`w-full text-left text-xs px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] bg-white hover:border-[#3182ce]`}
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            >
                              {presc.specLabel || '选择规格'}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">时段剂量</label>
                          <div className="grid grid-cols-4 gap-1.5">
                            <div>
                              <div className="text-[10px] text-[#a0aec0] text-center mb-0.5">早晨</div>
                              <input
                                type="text"
                                value={presc.morningDosage || ''}
                                onChange={(e) => updatePrescriptionField(index, 'morningDosage', e.target.value)}
                                className={inputClass + ' text-xs text-center'}
                                placeholder="-"
                              />
                            </div>
                            <div>
                              <div className="text-[10px] text-[#a0aec0] text-center mb-0.5">中午</div>
                              <input
                                type="text"
                                value={presc.noonDosage || ''}
                                onChange={(e) => updatePrescriptionField(index, 'noonDosage', e.target.value)}
                                className={inputClass + ' text-xs text-center'}
                                placeholder="-"
                              />
                            </div>
                            <div>
                              <div className="text-[10px] text-[#a0aec0] text-center mb-0.5">晚上</div>
                              <input
                                type="text"
                                value={presc.eveningDosage || ''}
                                onChange={(e) => updatePrescriptionField(index, 'eveningDosage', e.target.value)}
                                className={inputClass + ' text-xs text-center'}
                                placeholder="-"
                              />
                            </div>
                            <div>
                              <div className="text-[10px] text-[#a0aec0] text-center mb-0.5">睡前</div>
                              <input
                                type="text"
                                value={presc.bedtimeDosage || ''}
                                onChange={(e) => updatePrescriptionField(index, 'bedtimeDosage', e.target.value)}
                                className={inputClass + ' text-xs text-center'}
                                placeholder="-"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-[#718096] block mb-0.5">用药途径</label>
                            <select
                              value={presc.route}
                              onChange={(e) => updatePrescriptionField(index, 'route', e.target.value)}
                              className={selectClass + ' text-xs'}
                            >
                              <option value="">- 选择 -</option>
                              {ROUTE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs text-[#718096] block mb-0.5">疗程</label>
                            <input
                              type="text"
                              value={presc.durationDays || ''}
                              onChange={(e) => updatePrescriptionField(index, 'durationDays', e.target.value)}
                              className={inputClass + ' text-xs'}
                              placeholder="天数"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-[#718096] block mb-0.5">备注</label>
                          <input
                            type="text"
                            value={presc.remark || ''}
                            onChange={(e) => updatePrescriptionField(index, 'remark', e.target.value)}
                            className={inputClass + ' text-xs'}
                            placeholder="如：餐后服用、首剂加倍等"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 非药物治疗 & 健康宣教 */}
        <div>
          <div>
            <label className="block text-xs text-[#4a5568] mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
              非药物治疗/其他建议
            </label>
            <textarea
              value={record.nonDrugTreatment}
              onChange={(e) =>
                updateField('nonDrugTreatment', e.target.value)
              }
              rows={2}
              className={textareaClass}
              placeholder="如心理治疗、休息建议、生活方式调整等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>

        {/* 健康宣教 */}
        <div className="mt-1 mb-2 -mx-4 md:-mx-5 px-4 md:px-5 py-1 bg-[#ebf8ff] border-y border-[#bee3f8]">
          <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            其他
          </h3>
        </div>
        <div className="mb-2">
          <div className="flex items-start gap-2">
            <span className="flex-shrink-0 pt-1" style={labelStyle}>
              健康宣教：
            </span>
            <textarea
              value={record.healthEducation}
              onChange={(e) => updateField('healthEducation', e.target.value)}
              rows={2}
              className={textareaClass + ' flex-1'}
              placeholder="用药注意事项、生活建议、复诊时间等..."
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              readOnly={readOnly}
            />
          </div>
        </div>
      </div>

      {/* 厂家规格选择弹窗 */}
      <Dialog
        open={manufacturerSelectOpen && !!manufacturerSelectDrugKey}
        onOpenChange={(open) => {
          if (!open) {
            setManufacturerSelectOpen(false);
            setManufacturerSelectDrugKey(null);
            setSelectedManufacturer('');
            setManufacturerSelectEditIndex(null);
          }
        }}
      >
        <DialogContent
          className="max-w-2xl w-[90vw] max-h-[75vh] flex flex-col p-0 overflow-hidden"
          showCloseButton
        >
          <DialogHeader className="px-4 py-3 border-b border-[#e2e8f0] bg-[#f7fafc]">
            <DialogTitle
              className="text-base font-medium text-[#1a202c]"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              {manufacturerSelectEditIndex !== null ? '更换厂家规格' : '选择厂家与规格'}
            </DialogTitle>
          </DialogHeader>
          {manufacturerSelectDrugKey && (
            <div className="flex flex-1 overflow-hidden">
              {/* 左侧厂家列表 */}
              <div className="w-1/2 border-r border-[#e2e8f0] overflow-y-auto">
                {getMedicationByManufacturer(manufacturerSelectDrugKey).map((group) => (
                  <button
                    key={group.manufacturer}
                    type="button"
                    onClick={() => setSelectedManufacturer(group.manufacturer)}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors border-b border-[#f0f4f8] ${selectedManufacturer === group.manufacturer ? 'bg-[#ebf8ff] text-[#2c5282] font-medium' : 'text-[#1a202c] hover:bg-[#f7fafc]'}`}
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    {group.manufacturer}
                    <span className="text-xs text-[#a0aec0] ml-2">
                      {group.specs.length}个规格
                    </span>
                  </button>
                ))}
              </div>
              {/* 右侧规格列表 */}
              <div className="w-1/2 overflow-y-auto">
                {getMedicationByManufacturer(manufacturerSelectDrugKey)
                  .find((g) => g.manufacturer === selectedManufacturer)
                  ?.specs.map((spec) => (
                    <button
                      key={spec.label}
                      type="button"
                      onClick={() => confirmAddPrescription(selectedManufacturer, spec.label)}
                      className="w-full text-left px-4 py-2.5 text-sm border-b border-[#f0f4f8] hover:bg-[#ebf8ff] transition-colors"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      <div className="text-[#1a202c]">{spec.label}</div>
                      {spec.strength && (
                        <div className="text-xs text-[#718096]">含量：{spec.strength}</div>
                      )}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 诊断选择弹窗 */}
      <Dialog open={diagnosisDialogOpen} onOpenChange={setDiagnosisDialogOpen}>
        <DialogContent
          className="max-w-2xl w-[90vw] max-h-[80vh] flex flex-col p-0 overflow-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white">
            <DialogTitle
              className="text-base text-white"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              选择诊断
            </DialogTitle>
          </DialogHeader>

          <Tabs value={diagnosisDialogTab} onValueChange={(v) => setDiagnosisDialogTab(v as 'psych' | 'general')}>
            <TabsList className="px-5 py-1 border-b border-[#e2e8f0] bg-[#f7fafc]">
              <TabsTrigger value="psych">精神科</TabsTrigger>
              <TabsTrigger value="general">综合科</TabsTrigger>
              <TabsTrigger value="custom">自定义</TabsTrigger>
            </TabsList>

            <TabsContent value="psych" className="flex-1 overflow-hidden flex flex-col m-0 p-0">
              {/* 搜索框 */}
              <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                  <input
                    type="text"
                    value={diagnosisQuery}
                    onChange={(e) => setDiagnosisQuery(e.target.value)}
                    onWheel={(e) => { e.stopPropagation(); }}
                    placeholder="搜索疾病名称 / ICD编码 / 症状..."
                    className="w-full pl-8 pr-3 py-1.5 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
              </div>

              {/* 搜索结果 or 分类浏览 */}
              <div className="flex-1 overflow-y-auto">
                {diagnosisQuery.trim() ? (
                  <div className="px-5 py-3 space-y-1">
                    {diseaseResults.length === 0 ? (
                      <p className="text-center text-[#718096] text-sm py-8" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        未找到匹配的诊断
                      </p>
                    ) : (
                      diseaseResults.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => addDiagnosis(item.key, item.source, item.baseName)}
                          disabled={item.selected}
                          className={`w-full text-left px-3 py-2 rounded-[2px] text-sm transition-colors ${
                            item.selected
                              ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                              : 'hover:bg-[#f7fafc] text-[#1a202c]'
                          }`}
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          <div className="font-medium">{item.baseName}</div>
                          {(item.icd10 || item.icd11) && (
                            <div className="text-xs text-[#718096]">
                              {item.icd10 && `ICD-10: ${item.icd10}`}
                              {item.icd10 && item.icd11 && ' | '}
                              {item.icd11 && `ICD-11: ${item.icd11}`}
                              {item.source === 'custom' && <span className="text-[#dd6b20] ml-1">（自定义）</span>}
                            </div>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-[#f0f4f8]">
                    {DIAGNOSIS_CATEGORIES.map((cat) => {
                      const isExpanded = expandedDiagnosisCatKey === cat.key;
                      const comboOptions = cat.diseaseKeys
                        .map((k) => DIAGNOSIS_COMBO_OPTIONS[k])
                        .filter(Boolean);
                      return (
                        <div key={cat.key}>
                          <button
                            type="button"
                            onClick={() => setExpandedDiagnosisCatKey(isExpanded ? null : cat.key)}
                            className="w-full flex items-center justify-between px-5 py-2.5 text-sm font-medium text-[#1a202c] hover:bg-[#f7fafc] transition-colors"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            <span>{cat.name}（{comboOptions.length}）</span>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-[#a0aec0]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#a0aec0]" />
                            )}
                          </button>
                          {isExpanded && (
                            <div className="bg-[#f7fafc] border-t border-[#e2e8f0] px-5 py-2 space-y-1">
                              {cat.diseaseKeys.map((comboKey) => {
                                const combo = DIAGNOSIS_COMBO_OPTIONS[comboKey];
                                if (!combo) return null;
                                const selected = record.diagnoses.some(
                                  (d: DiagnosisItem) => d.diseaseKey === comboKey,
                                );
                                return (
                                  <button
                                    key={comboKey}
                                    type="button"
                                    onClick={() => addDiagnosis(comboKey, 'combo', combo.baseName)}
                                    disabled={selected}
                                    className={`w-full text-left px-3 py-1.5 text-sm rounded-[2px] transition-colors ${
                                      selected
                                        ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                                        : 'hover:bg-white text-[#1a202c]'
                                    }`}
                                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                  >
                                    <div className="font-medium">{combo.baseName}</div>
                                    {combo.icd10 && (
                                      <div className="text-xs text-[#718096]">ICD-10: {combo.icd10}</div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="general" className="flex-1 overflow-hidden flex flex-col m-0 p-0">
              <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                  <input
                    type="text"
                    value={diagnosisQuery}
                    onChange={(e) => setDiagnosisQuery(e.target.value)}
                    onWheel={(e) => { e.stopPropagation(); }}
                    placeholder="搜索疾病名称 / ICD编码..."
                    className="w-full pl-8 pr-3 py-1.5 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {diagnosisQuery.trim() ? (
                  <div className="px-5 py-3 space-y-1">
                    {diseaseResults
                      .filter((r) => r.source === 'general' || r.source === 'icd10' || r.source === 'custom')
                      .length === 0 ? (
                      <p className="text-center text-[#718096] text-sm py-8" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        未找到匹配的诊断
                      </p>
                    ) : (
                      diseaseResults
                        .filter((r) => r.source === 'general' || r.source === 'icd10' || r.source === 'custom')
                        .map((item) => (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => addDiagnosis(item.key, item.source, item.baseName)}
                            disabled={item.selected}
                            className={`w-full text-left px-3 py-2 rounded-[2px] text-sm transition-colors ${
                              item.selected
                                ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                                : 'hover:bg-[#f7fafc] text-[#1a202c]'
                            }`}
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            <div className="font-medium">{item.baseName}</div>
                            {(item.icd10 || item.icd11) && (
                              <div className="text-xs text-[#718096]">
                                {item.icd10 && `ICD-10: ${item.icd10}`}
                                {item.icd10 && item.icd11 && ' | '}
                                {item.icd11 && `ICD-11: ${item.icd11}`}
                              </div>
                            )}
                          </button>
                        ))
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-[#f0f4f8]">
                    {generalDepartments.map((dept) => {
                      const isExpanded = expandedDiagnosisCatKey === `gen-${dept.key}`;
                      return (
                        <div key={dept.key}>
                          <button
                            type="button"
                            onClick={() => setExpandedDiagnosisCatKey(isExpanded ? null : `gen-${dept.key}`)}
                            className="w-full flex items-center justify-between px-5 py-2.5 text-sm font-medium text-[#1a202c] hover:bg-[#f7fafc] transition-colors"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            <span>{dept.name}（{dept.diseaseKeys?.length || 0}）</span>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-[#a0aec0]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#a0aec0]" />
                            )}
                          </button>
                          {isExpanded && dept.diseaseKeys && (
                            <div className="bg-[#f7fafc] border-t border-[#e2e8f0] px-5 py-2 space-y-1">
                              {dept.diseaseKeys.map((diseaseKey) => {
                                const selected = record.diagnoses.some(
                                  (d: DiagnosisItem) => d.diseaseKey === diseaseKey,
                                );
                                return (
                                  <button
                                    key={diseaseKey}
                                    type="button"
                                    onClick={() => addDiagnosis(diseaseKey, 'general', getGeneralDiagnosis(diseaseKey)?.name || diseaseKey)}
                                    disabled={selected}
                                    className={`w-full text-left px-3 py-1.5 text-sm rounded-[2px] transition-colors ${
                                      selected
                                        ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                                        : 'hover:bg-white text-[#1a202c]'
                                    }`}
                                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                  >
                                    <div className="font-medium">{getGeneralDiagnosis(diseaseKey)?.name || diseaseKey}</div>
                                    {getGeneralDiagnosis(diseaseKey)?.icd10 && (
                                      <div className="text-xs text-[#718096]">ICD-10: {getGeneralDiagnosis(diseaseKey)?.icd10}</div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="custom" className="flex-1 overflow-hidden flex flex-col m-0 p-0">
              <div className="p-5 space-y-3 flex-1 overflow-y-auto">
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    疾病名称 <span className="text-[#c53030]">*</span>
                  </label>
                  <input
                    type="text"
                    value={customDiagnosisName}
                    onChange={(e) => setCustomDiagnosisName(e.target.value)}
                    className={inputClass}
                    placeholder="请输入疾病名称"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    ICD-10 编码（可选）
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={customDiagnosisIcd10}
                      onChange={(e) => {
                        setCustomDiagnosisIcd10(e.target.value);
                        setCustomIcdDropdownOpen(true);
                      }}
                      onFocus={() => setCustomIcdDropdownOpen(true)}
                      onBlur={() => {
                        setTimeout(() => setCustomIcdDropdownOpen(false), 200);
                      }}
                      className={inputClass}
                      placeholder="输入编码或名称搜索"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                    {customIcdDropdownOpen && customIcdResults.length > 0 && (
                      <div className="absolute z-10 left-0 right-0 top-full mt-1 bg-white border border-[#e2e8f0] rounded-[2px] shadow-lg max-h-48 overflow-y-auto">
                        {customIcdResults.map((icd) => (
                          <button
                            key={icd.code}
                            type="button"
                            onClick={() => handlePickCustomIcd(icd)}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-[#f7fafc] border-b border-[#f0f4f8] last:border-0"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            <div className="font-medium text-[#1a202c]">{icd.name}</div>
                            <div className="text-xs text-[#718096]">{icd.code}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addCustomDiagnosis}
                  disabled={!customDiagnosisName.trim()}
                  className="w-full px-4 py-2 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] disabled:bg-[#a0aec0] disabled:cursor-not-allowed transition-colors"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  添加自定义诊断
                </button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* 辅助检查选择弹窗 */}
      <Dialog open={auxPrescribeDialogOpen} onOpenChange={setAuxPrescribeDialogOpen}>
        <DialogContent
          className="max-w-3xl max-h-[80vh] flex flex-col p-0 overflow-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white">
            <DialogTitle
              className="text-base text-white"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              开具辅助检查
            </DialogTitle>
          </DialogHeader>

          {/* 搜索框 */}
          <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
              <input
                type="text"
                value={auxExamSearch}
                onChange={(e) => setAuxExamSearch(e.target.value)}
                onWheel={(e) => { e.stopPropagation(); }}
                placeholder="搜索检查项目..."
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 已选计数 */}
          <div className="px-5 py-1.5 bg-[#ebf8ff] border-b border-[#bee3f8] text-xs text-[#2c5282] flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            已选 {Object.keys(auxExamDraft).filter((k) => auxExamDraft[k]?.checked).length} 项
          </div>

          {/* 分类检查项目列表 */}
          <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
            {AUXILIARY_EXAM_CATEGORIES.map((cat) => {
              const filteredItems = cat.items.filter((item) =>
                item.name.toLowerCase().includes(auxExamSearch.toLowerCase()),
              );
              if (filteredItems.length === 0) return null;
              return (
                <div key={cat.key}>
                  <div
                    className="text-xs font-bold text-[#2c5282] mb-1.5 pb-0.5 border-b border-dashed border-[#bee3f8]"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    {cat.name}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {filteredItems.map((item) => {
                      const active = !!auxExamDraft[item.key]?.checked;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => toggleAuxExamItem(item.key)}
                          className={`${chipClassBase} ${active ? chipActive : chipInactive}`}
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* 自定义检查项 */}
            <div>
              <div
                className="text-xs font-bold text-[#2c5282] mb-1.5 pb-0.5 border-b border-dashed border-[#bee3f8]"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                自定义检查项
              </div>
              {Object.keys(auxExamDraftCustomNames).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {Object.entries(auxExamDraftCustomNames).map(([key, name]) => (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-[#ebf4ff] border border-[#bee3f8] text-[#2c5282] rounded-[2px]"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      {name}
                      <button
                        type="button"
                        onClick={() => removeCustomExamDraftItem(key)}
                        className="text-[#718096] hover:text-[#c53030]"
                        aria-label={`删除${name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={auxExamCustomName}
                  onChange={(e) => setAuxExamCustomName(e.target.value)}
                  className={inputClass + ' flex-1 text-xs'}
                  placeholder="输入自定义检查项目名称"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomExamItemToDraft();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addCustomExamItemToDraft}
                  className="px-3 py-1.5 text-xs bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] flex-shrink-0"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  添加
                </button>
              </div>
            </div>
          </div>

          <DialogFooter className="px-5 py-3 border-t border-[#bee3f8] bg-[#f7fafc]">
            <button
              type="button"
              onClick={() => setAuxPrescribeDialogOpen(false)}
              className="px-4 py-1.5 text-sm border border-[#cbd5e0] text-[#4a5568] bg-white rounded-[2px] hover:bg-[#f7fafc] transition-colors"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              取消
            </button>
            <button
              type="button"
              onClick={confirmAuxExamDialog}
              className="px-4 py-1.5 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] transition-colors"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              确定
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 药物选择弹窗 */}
      <Dialog open={drugDialogOpen} onOpenChange={setDrugDialogOpen}>
        <DialogContent
          className="max-w-2xl w-[90vw] max-h-[80vh] flex flex-col p-0 overflow-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white">
            <DialogTitle
              className="text-base text-white"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              选择药物
            </DialogTitle>
          </DialogHeader>

          <Tabs value={drugDialogTab} onValueChange={(v) => setDrugDialogTab(v as 'psych' | 'general')}>
            <TabsList className="px-5 py-1 border-b border-[#e2e8f0] bg-[#f7fafc]">
              <TabsTrigger value="psych">精神科用药</TabsTrigger>
              <TabsTrigger value="general">全科用药</TabsTrigger>
              <TabsTrigger value="custom">自定义</TabsTrigger>
            </TabsList>

            <TabsContent value="psych" className="flex-1 overflow-hidden flex flex-col m-0 p-0">
              <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                  <input
                    type="text"
                    value={drugQuery}
                    onChange={(e) => setDrugQuery(e.target.value)}
                    onWheel={(e) => { e.stopPropagation(); }}
                    placeholder="搜索药品名称 / 分类..."
                    className="w-full pl-8 pr-3 py-1.5 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {drugQuery.trim() ? (
                  <div className="px-5 py-3 space-y-1">
                    {Object.entries(medications)
                      .filter(([key, med]) => {
                        const q = drugQuery.toLowerCase();
                        return (
                          med.genericName.toLowerCase().includes(q) ||
                          key.toLowerCase().includes(q) ||
                          med.categoryName.toLowerCase().includes(q)
                        );
                      })
                      .map(([key, med]) => {
                        const selected = record.prescriptions.some(
                          (p: PrescriptionItem) => p.drugKey === key,
                        );
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => addPrescription(key)}
                            disabled={selected}
                            className={`w-full text-left px-3 py-2 rounded-[2px] text-sm transition-colors ${
                              selected
                                ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                                : 'hover:bg-[#f7fafc] text-[#1a202c]'
                            }`}
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            <div className="font-medium">{med.genericName}</div>
                            <div className="text-xs text-[#718096]">{med.categoryName}</div>
                          </button>
                        );
                      })}
                  </div>
                ) : (
                  <div className="divide-y divide-[#f0f4f8]">
                    {medicationCategories.map((cat) => {
                      const isExpanded = expandedPsychDrugCatKey === cat.key;
                      const catMeds = Object.entries(medications).filter(
                        ([, m]) => m.categoryName === cat.name,
                      );
                      return (
                        <div key={cat.key}>
                          <button
                            type="button"
                            onClick={() => setExpandedPsychDrugCatKey(isExpanded ? null : cat.key)}
                            className="w-full flex items-center justify-between px-5 py-2.5 text-sm font-medium text-[#1a202c] hover:bg-[#f7fafc] transition-colors"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            <span>{cat.name}（{catMeds.length}）</span>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-[#a0aec0]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#a0aec0]" />
                            )}
                          </button>
                          {isExpanded && (
                            <div className="bg-[#f7fafc] border-t border-[#e2e8f0] px-5 py-2 space-y-1">
                              {catMeds.map(([key, med]) => {
                                const selected = record.prescriptions.some(
                                  (p: PrescriptionItem) => p.drugKey === key,
                                );
                                return (
                                  <button
                                    key={key}
                                    type="button"
                                    onClick={() => addPrescription(key)}
                                    disabled={selected}
                                    className={`w-full text-left px-3 py-1.5 text-sm rounded-[2px] transition-colors ${
                                      selected
                                        ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                                        : 'hover:bg-white text-[#1a202c]'
                                    }`}
                                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                  >
                                    <div className="font-medium">{med.genericName}</div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="general" className="flex-1 overflow-hidden flex flex-col m-0 p-0">
              <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                  <input
                    type="text"
                    value={drugQuery}
                    onChange={(e) => setDrugQuery(e.target.value)}
                    onWheel={(e) => { e.stopPropagation(); }}
                    placeholder="搜索药品名称 / 分类..."
                    className="w-full pl-8 pr-3 py-1.5 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {drugQuery.trim() ? (
                  <div className="px-5 py-3 space-y-1">
                    {GENERAL_MEDICATIONS.filter((m) => {
                      const q = drugQuery.toLowerCase();
                      return (
                        m.name.toLowerCase().includes(q) ||
                        m.category.toLowerCase().includes(q)
                      );
                    }).map((med) => {
                      const selected = record.prescriptions.some(
                        (p: PrescriptionItem) => p.drugKey === med.key,
                      );
                      return (
                        <button
                          key={med.key}
                          type="button"
                          onClick={() => addPrescription(med.key)}
                          disabled={selected}
                          className={`w-full text-left px-3 py-2 rounded-[2px] text-sm transition-colors ${
                            selected
                              ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                              : 'hover:bg-[#f7fafc] text-[#1a202c]'
                          }`}
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          <div className="font-medium">{med.name}</div>
                          <div className="text-xs text-[#718096]">{med.category}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="divide-y divide-[#f0f4f8]">
                    {GENERAL_MED_CATEGORIES.map((cat: string) => {
                      const isExpanded = expandedDrugCatKey === cat;
                      const catMeds = GENERAL_MEDS_BY_CATEGORY[cat] || [];
                      return (
                        <div key={cat}>
                          <button
                            type="button"
                            onClick={() => setExpandedDrugCatKey(isExpanded ? null : cat)}
                            className="w-full flex items-center justify-between px-5 py-2.5 text-sm font-medium text-[#1a202c] hover:bg-[#f7fafc] transition-colors"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            <span>{cat}（{catMeds.length}）</span>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-[#a0aec0]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#a0aec0]" />
                            )}
                          </button>
                          {isExpanded && (
                            <div className="bg-[#f7fafc] border-t border-[#e2e8f0] px-5 py-2 space-y-1">
                              {catMeds.map((med) => {
                                const selected = record.prescriptions.some(
                                  (p: PrescriptionItem) => p.drugKey === med.key,
                                );
                                return (
                                  <button
                                    key={med.key}
                                    type="button"
                                    onClick={() => addPrescription(med.key)}
                                    disabled={selected}
                                    className={`w-full text-left px-3 py-1.5 text-sm rounded-[2px] transition-colors ${
                                      selected
                                        ? 'bg-[#ebf8ff] text-[#3182ce] cursor-default'
                                        : 'hover:bg-white text-[#1a202c]'
                                    }`}
                                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                  >
                                    <div className="font-medium">{med.name}</div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="custom" className="flex-1 overflow-hidden flex flex-col m-0 p-0">
              <div className="p-5 space-y-3 flex-1 overflow-y-auto">
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    药品名称 <span className="text-[#c53030]">*</span>
                  </label>
                  <input
                    type="text"
                    value={customDrugName}
                    onChange={(e) => setCustomDrugName(e.target.value)}
                    className={inputClass}
                    placeholder="请输入药品名称"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      厂家
                    </label>
                    <input
                      type="text"
                      value={customDrugManufacturer}
                      onChange={(e) => setCustomDrugManufacturer(e.target.value)}
                      className={inputClass}
                      placeholder="生产厂家"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      剂型
                    </label>
                    <select
                      value={customDrugForm}
                      onChange={(e) => setCustomDrugFormState(e.target.value)}
                      className={selectClass}
                    >
                      {Object.entries(MEDICATION_FORM_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      规格
                    </label>
                    <input
                      type="text"
                      value={customDrugSpec}
                      onChange={(e) => setCustomDrugSpec(e.target.value)}
                      className={inputClass}
                      placeholder="如 5mg*20片"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      常用剂量
                    </label>
                    <input
                      type="text"
                      value={customDrugDosage}
                      onChange={(e) => setCustomDrugDosage(e.target.value)}
                      className={inputClass}
                      placeholder="如 5mg"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      用法
                    </label>
                    <select
                      value={customDrugUsage}
                      onChange={(e) => setCustomDrugUsage(e.target.value)}
                      className={selectClass}
                    >
                      {USAGE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      频次
                    </label>
                    <select
                      value={customDrugFrequency}
                      onChange={(e) => setCustomDrugFrequency(e.target.value)}
                      className={selectClass}
                    >
                      {FREQUENCY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addCustomDrug}
                  disabled={!customDrugName.trim()}
                  className="w-full px-4 py-2 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] disabled:bg-[#a0aec0] disabled:cursor-not-allowed transition-colors"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  添加自定义药物
                </button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* 诊断组合弹窗 */}
      <Dialog open={comboModalOpen} onOpenChange={(open) => { if (!open) cancelCombo(); }}>
        <DialogContent
          className="max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden"
          showCloseButton={false}
        >
          {currentCombo && comboDraft && (
            <>
              <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white flex items-center justify-between">
                <DialogTitle
                  className="text-base text-white flex-1"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  诊断详情 - {currentCombo.baseName}
                  {currentCombo.icd10 && (
                    <span className="text-xs text-[#a0aec0] ml-2 font-normal">
                      ICD-10: {currentCombo.icd10}
                    </span>
                  )}
                </DialogTitle>
                <button
                  type="button"
                  onClick={cancelCombo}
                  className="p-0.5 text-[#718096] hover:text-[#c53030]"
                  aria-label="关闭"
                >
                  <X className="w-4 h-4" />
                </button>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {currentCombo.episodeTypes && currentCombo.episodeTypes.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    发作类型
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {currentCombo.episodeTypes.map((ep) => (
                      <button
                        key={ep}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, episodeType: ep })
                        }
                        className={`${chipClassBase} ${comboDraft.episodeType === ep ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {ep}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {currentCombo.severity && currentCombo.severity.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    严重程度
                  </label>
                  <div className="flex flex-wrap gap-1">
                    <button
                      key="__none__"
                      type="button"
                      onClick={() =>
                        setComboDraft({ ...comboDraft, severity: undefined })
                      }
                      className={`${chipClassBase} ${!comboDraft.severity ? chipActive : chipInactive}`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      不选
                    </button>
                    {currentCombo.severity.map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, severity: sev })
                        }
                        className={`${chipClassBase} ${comboDraft.severity === sev ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {currentCombo.subtypes && currentCombo.subtypes.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    亚型
                  </label>
                  <div className="flex flex-wrap gap-1">
                    <button
                      key="__none__"
                      type="button"
                      onClick={() =>
                        setComboDraft({ ...comboDraft, subtype: undefined })
                      }
                      className={`${chipClassBase} ${!comboDraft.subtype ? chipActive : chipInactive}`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      不选
                    </button>
                    {currentCombo.subtypes.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, subtype: st })
                        }
                        className={`${chipClassBase} ${comboDraft.subtype === st ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {currentCombo.courses && currentCombo.courses.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    病程
                  </label>
                  <div className="flex flex-wrap gap-1">
                    <button
                      key="__none__"
                      type="button"
                      onClick={() =>
                        setComboDraft({ ...comboDraft, course: undefined })
                      }
                      className={`${chipClassBase} ${!comboDraft.course ? chipActive : chipInactive}`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      不选
                    </button>
                    {currentCombo.courses.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, course: c })
                        }
                        className={`${chipClassBase} ${comboDraft.course === c ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
                {currentCombo.specifiers && currentCombo.specifiers.length > 0 && (
                  <div>
                    <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      附加标注（可多选）
                    </label>
                    <div className="flex flex-wrap gap-1">
                      <button
                        key="__none__"
                        type="button"
                        onClick={() => setComboDraft({ ...comboDraft, specifiers: [] })}
                        className={`${chipClassBase} ${(comboDraft.specifiers ?? []).length === 0 ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        无
                      </button>
                      {currentCombo.specifiers.map((sp) => {
                        const active = (
                          comboDraft.specifiers ?? []
                        ).includes(sp);
                        return (
                          <button
                            key={sp}
                            type="button"
                            onClick={() => toggleDraftSpecifier(sp)}
                            className={`${chipClassBase} ${active ? chipActive : chipInactive}`}
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {sp}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="pt-2 border-t border-dashed border-[#cbd5e0]">
                  <p className="text-xs text-[#718096] mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    诊断名称预览：
                  </p>
                  <p className="text-sm text-[#1a202c]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    {getDiagnosisDisplay(comboDraft, currentCombo.baseName)}
                  </p>
                </div>
              </div>
              <DialogFooter className="px-3 py-2 border-t border-[#bee3f8] flex justify-end gap-2 bg-[#f7fafc] flex-row">
                <button
                  type="button"
                  onClick={cancelCombo}
                  className="px-3 py-1 text-xs border border-[#cbd5e0] rounded-[2px] text-[#4a5568] hover:bg-white"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={confirmCombo}
                  className="px-3 py-1 text-xs bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282]"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  确认添加
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* 心理测评量表选择弹窗 */}
      <Dialog open={assessmentDialogOpen} onOpenChange={setAssessmentDialogOpen}>
        <DialogContent
          className="max-w-lg max-h-[70vh] flex flex-col p-0 overflow-hidden overflow-x-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white">
            <DialogTitle
              className="text-base text-white"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              选择心理测评量表
            </DialogTitle>
          </DialogHeader>
          {/* 搜索框 */}
          <div className="px-5 py-3 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
              <input
                type="text"
                value={assessmentSearch}
                onChange={(e) => setAssessmentSearch(e.target.value)}
                onWheel={(e) => { e.stopPropagation(); }}
                placeholder="搜索量表名称 / 英文缩写 / 分类..."
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 已选计数 */}
          <div className="px-5 py-1.5 bg-[#ebf8ff] border-b border-[#bee3f8] text-xs text-[#2c5282] flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            已选 {assessmentDraft.length} 项
          </div>

          {/* 量表列表（分类 tabs + 搜索） */}
          <div className="flex-1 overflow-y-auto flex flex-col">
            {(() => {
              const q = debouncedAssessmentSearch.trim().toLowerCase();

              let filtered: ScaleForExam[] = SCALE_LIST_FOR_EXAM;
              if (q) {
                const categoryKeyMap = new Map<string, string>();
                for (const cat of SCALE_CATEGORIES) {
                  categoryKeyMap.set(cat.key, cat.name);
                }
                filtered = SCALE_LIST_FOR_EXAM.filter((s) => {
                  const nameLower = s.name.toLowerCase();
                  const keyLower = s.key.toLowerCase();
                  const catName = categoryKeyMap.get(s.category) ?? '';
                  const catLower = catName.toLowerCase();

                  const nameHit = nameLower.includes(q);
                  const keyHit = keyLower.includes(q);
                  const catHit = catLower.includes(q);

                  const isAbbrKeyword = /^[a-z][a-z0-9-]{1,8}$/.test(q);
                  if (isAbbrKeyword) {
                    const bracketMatch = s.name.match(/[（(]([A-Za-z0-9\-]+)[)）]/);
                    if (bracketMatch && bracketMatch[1].toLowerCase() === q) {
                      return true;
                    }
                    if (nameHit || keyHit) return true;
                    return false;
                  }

                  return nameHit || keyHit || catHit;
                });
              } else if (assessmentCategory !== 'all') {
                filtered = SCALE_LIST_FOR_EXAM.filter(
                  (s) => s.category === assessmentCategory,
                );
              }

              if (filtered.length === 0) {
                return (
                  <p className="text-center text-[#718096] text-xs py-8" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    未找到匹配的量表
                  </p>
                );
              }

              // 搜索模式：按分类分组展示
              if (q) {
                const SEARCH_MAX = 200;
                const truncated = filtered.slice(0, SEARCH_MAX);
                const grouped = new Map<string, ScaleForExam[]>();
                for (const cat of SCALE_CATEGORIES) {
                  const items = truncated.filter((s) => s.category === cat.key);
                  if (items.length > 0) grouped.set(cat.name, items);
                }
                return (
                  <div className="px-5 py-3 space-y-3">
                    {filtered.length > SEARCH_MAX && (
                      <div
                        className="text-xs text-[#dd6b20] bg-[#fffaf0] border border-[#feebc8] rounded-[2px] px-2 py-1.5"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        搜索结果较多（共 {filtered.length} 条），仅显示前 {SEARCH_MAX} 条，请输入更精确的关键词
                      </div>
                    )}
                    {Array.from(grouped.entries()).map(([catName, items]) => (
                      <div key={catName}>
                        <div
                          className="text-xs font-bold text-[#2c5282] mb-1.5 pb-0.5 border-b border-dashed border-[#bee3f8]"
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          {catName}（{items.length}）
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map((scale) => {
                            const active = assessmentDraft.includes(scale.key);
                            return (
                              <button
                                key={scale.key}
                                type="button"
                                onClick={() => toggleAssessmentScale(scale.key)}
                                className={`${chipClassBase} ${active ? chipActive : chipInactive}`}
                                style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                title={scale.name}
                              >
                                {scale.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }

              // 浏览模式：分类 tab + 虚拟滚动
              const containerWidth = 432;
              const rows = layoutScalesIntoRows(filtered, containerWidth);
              const totalHeight = rows.length * ROW_HEIGHT;
              const OVERSCAN = 5;

              const startIndex = Math.max(
                0,
                Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN,
              );
              const endIndex = Math.min(
                rows.length,
                Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + OVERSCAN,
              );
              const visibleRows = rows.slice(startIndex, endIndex);
              const topOffset = startIndex * ROW_HEIGHT;

              return (
                <>
                  <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0 flex gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setAssessmentCategory('all')}
                      className={`px-2 py-0.5 text-xs rounded-[2px] border transition-colors ${
                        assessmentCategory === 'all'
                          ? 'bg-[#3182ce] text-white border-[#3182ce]'
                          : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:border-[#3182ce]'
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      全部（{SCALE_LIST_FOR_EXAM.length}）
                    </button>
                    {SCALE_CATEGORIES.map((cat) => {
                      const count = SCALE_LIST_FOR_EXAM.filter(
                        (s) => s.category === cat.key,
                      ).length;
                      if (count === 0) return null;
                      const active = assessmentCategory === cat.key;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => setAssessmentCategory(cat.key)}
                          className={`px-2 py-0.5 text-xs rounded-[2px] border transition-colors ${
                            active
                              ? 'bg-[#3182ce] text-white border-[#3182ce]'
                              : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:border-[#3182ce]'
                          }`}
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          {cat.name}（{count}）
                        </button>
                      );
                    })}
                  </div>
                  <div
                    ref={virtualScrollRef}
                    className="flex-1 overflow-y-auto px-5 py-3"
                    onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
                  >
                    <div style={{ height: totalHeight, position: 'relative' }}>
                      <div
                        style={{
                          position: 'absolute',
                          top: topOffset,
                          left: 0,
                          right: 0,
                        }}
                      >
                        {visibleRows.map((row, rowIdx) => (
                          <div
                            key={startIndex + rowIdx}
                            className="flex flex-wrap gap-1.5"
                            style={{ height: ROW_HEIGHT - ROW_GAP }}
                          >
                            {row.scales.map((scale) => {
                              const active = assessmentDraft.includes(scale.key);
                              return (
                                <button
                                  key={scale.key}
                                  type="button"
                                  onClick={() => toggleAssessmentScale(scale.key)}
                                  className={`${chipClassBase} ${active ? chipActive : chipInactive}`}
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                  title={scale.name}
                                >
                                  {scale.name}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
          <DialogFooter className="px-5 py-3 border-t border-[#bee3f8] bg-[#f7fafc]">
            <button
              type="button"
              onClick={() => setAssessmentDialogOpen(false)}
              className="px-4 py-1.5 text-sm border border-[#cbd5e0] text-[#4a5568] bg-white rounded-[2px] hover:bg-[#f7fafc] transition-colors"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              取消
            </button>
            <button
              type="button"
              onClick={confirmAssessmentDialog}
              className="px-4 py-1.5 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] transition-colors"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              确定
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 手术选择弹窗 */}
       <Dialog open={surgeryDialogOpen} onOpenChange={setSurgeryDialogOpen}>
         <DialogContent
           className="max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden overflow-x-hidden"
           showCloseButton={false}
         >
           <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white flex-shrink-0">
             <DialogTitle
               className="text-base text-white"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               添加手术/操作项目
             </DialogTitle>
           </DialogHeader>

           {/* 表单内容 */}
           <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
             {/* 手术名称选择 */}
             <div>
               <label className="text-xs text-[#4a5568] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                 手术名称 <span className="text-[#c53030]">*</span>
               </label>
               <button
                 type="button"
                 onClick={() => setSurgeryPickerOpen(true)}
                 className={`w-full px-3 py-2 text-left text-sm border rounded-[2px] transition-colors ${
                   surgeryDraft.name
                     ? 'border-[#cbd5e0] text-[#1a202c] bg-white hover:border-[#3182ce]'
                     : 'border-dashed border-[#cbd5e0] text-[#a0aec0] bg-white hover:border-[#3182ce] hover:text-[#3182ce]'
                 }`}
                 style={{ fontFamily: '"SimSun", "宋体", serif' }}
               >
                 {surgeryDraft.name ? (
                   <div className="flex items-center justify-between gap-2">
                     <span className="truncate">{surgeryDraft.name}</span>
                     {surgeryDraft.code && (
                       <span className="text-[10px] text-[#718096] flex-shrink-0 bg-[#f7fafc] px-1.5 py-0.5 rounded">
                         {surgeryDraft.code}
                       </span>
                     )}
                   </div>
                 ) : (
                   <span>点击选择手术项目...</span>
                 )}
               </button>
             </div>

             {/* 手术科室 */}
             <div>
               <label className="text-xs text-[#4a5568] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                 手术科室（可多选）
               </label>
               <ComboboxSelect
                 value={''}
                 onChange={(val: string) => addSurgeryDepartment(val)}
                 options={SURGERY_DEPARTMENTS
                   .filter((dept) => !surgeryDraft.departments.includes(dept))
                   .map((dept) => ({ value: dept, label: dept }))}
                 placeholder="选择或输入科室后添加"
                 searchPlaceholder="搜索科室..."
                 allowCustom={true}
                 size="sm"
                 className="w-full"
               />
               {surgeryDraft.departments.length > 0 && (
                 <div className="flex flex-wrap gap-1.5 mt-2">
                   {surgeryDraft.departments.map((dept) => (
                     <span
                       key={dept}
                       className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] bg-[#ebf4ff] border border-[#bee3f8] text-[#2c5282] rounded-[2px]"
                       style={{ fontFamily: '"SimSun", "宋体", serif' }}
                     >
                       {dept}
                       <button
                         type="button"
                         onClick={() => removeSurgeryDepartment(dept)}
                         className="text-[#718096] hover:text-[#c53030]"
                         aria-label={`删除${dept}`}
                       >
                         <X className="w-3 h-3" />
                       </button>
                     </span>
                   ))}
                 </div>
               )}
             </div>

             {/* 手术日期 & 术者 */}
             <div className="grid grid-cols-2 gap-3">
               <div>
                 <label className="text-xs text-[#4a5568] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                   手术日期
                 </label>
                 <input
                   type="date"
                   value={surgeryDraft.surgeryDate}
                   onChange={(e) => updateSurgeryDraftField('surgeryDate', e.target.value)}
                   className="w-full px-2 py-1.5 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                 />
               </div>
               <div>
                 <label className="text-xs text-[#4a5568] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                   术者
                 </label>
                 <DoctorSelect
                   value={surgeryDraft.surgeon || ''}
                   onChange={(doc) => updateSurgeryDraftField('surgeon', doc.name)}
                   placeholder="选择术者"
                 />
               </div>
             </div>

             {/* 麻醉方式 */}
             {needsAnesthesia(surgeryDraft.name) && (
               <div>
                 <label className="text-xs text-[#4a5568] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                   麻醉方式
                 </label>
                 <ComboboxSelect
                   value={surgeryDraft.anesthesia}
                   onChange={(val: string) => updateSurgeryDraftField('anesthesia', val)}
                   options={[
                     { value: '', label: '无需麻醉' },
                     ...ANESTHESIA_TYPES.map((a) => ({ value: a, label: a })),
                   ]}
                   placeholder="请选择麻醉方式"
                   searchPlaceholder="搜索麻醉方式..."
                   allowCustom={true}
                   size="sm"
                   className="w-full"
                 />
               </div>
             )}
           </div>

           <DialogFooter className="px-5 py-2.5 border-t border-[#bee3f8] bg-[#f7fafc] flex-shrink-0">
             <button
               type="button"
               onClick={() => setSurgeryDialogOpen(false)}
               className="px-4 py-1.5 text-sm border border-[#cbd5e0] text-[#4a5568] bg-white rounded-[2px] hover:bg-[#f7fafc] transition-colors"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               取消
             </button>
             <button
               type="button"
               onClick={confirmSurgeryDialog}
               className="px-4 py-1.5 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] transition-colors"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               确定添加
             </button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

      {/* SurgeryPicker 手术选择器 */}
      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={handleSurgeryPickerSelect}
      />
    </div>
  );
};

export default ClinicConsultEditor;
