import React, { useState, useEffect, useRef, useMemo, useCallback, useDeferredValue } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

import { createClinicRecord, updateClinicRecord, getClinicRecord, createHospitalCertificate, listHospitalCertificatesByClinic } from '@client/src/api/clinic';
import { createPrescription, createExamRequest, listExamRequests, listPrescriptions, sendPrescriptionsToPayment } from '@client/src/api/his';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { getAssessmentsByClinicRecordId, linkAssessmentToClinicRecord } from '@client/src/api';
import type { CreateClinicRecordRequest, ClinicDiagnosisItem, ClinicPrescriptionItem, ClinicAssessmentResult } from '@shared/api.interface';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';
import { getCurrentDoctorName } from '@client/src/utils/current-doctor';
import hospitalStampImg from '@client/src/assets/hospital-stamp.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { DatePicker } from '@client/src/components/ui/date-picker';
import { openPrintWindow } from '@client/src/utils/print-window';
import { enrichAuxExamScaleLines, stripAuxScaleAnnotations } from '@client/src/utils/clinic-print';
import {
  getPatientEmailByKey,
  sendScaleOrderEmail,
  upsertPatientEmail,
} from '@client/src/api/email';
import {
  buildScaleOrderHtml as buildScaleOrderHtmlShared,
  buildScaleOrderMailHtml as buildScaleOrderMailHtmlShared,
  buildClinicSummary,
  buildDiagnosisText,
  getScaleOrderAssessmentUrl,
} from '@client/src/utils/scale-order-print';
  import {
   Stethoscope,
    Plus,
   X,
   Save,
   Pencil,
   Trash2,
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
    Eye,
    GripVertical,
    Brain,
    Stamp,
    ClipboardList,
    AlertTriangle,
    Mail,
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
  getPendingRegistration,
  clearPendingRegistration,
  saveRecord,
  createEmptyRecord,
  deleteRecord,
  getRecordById,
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
  SPECIALTY_PURPOSE_PRESETS,
  SPECIALTY_SITE_PRESETS,
  specialtyHasExamSite,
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
  readScaleSelfKeys,
  applyScaleSelfKeys,
} from '@client/src/data/clinic';
import {
  getClinicDepartmentDisplay as getDepartmentDisplay,
  isMultiConsult,
} from '@client/src/data/departments-extra';
import { searchIcdGrouped, formatDiagnosisDualCode } from '@client/src/data/icd-search';
import { getDrugDisplayName as getDrugDisplayNameMap } from '@client/src/utils/drug-name-map';
import { formatAge } from '@client/src/utils/format-age';
import { getAiHealth, aiChat } from '@client/src/api/ai';
import { generateDocText, sanitizeNarrativeIdentity } from '@client/src/utils/ai-doc-writer';
import { stripThink } from '@client/src/utils/ai-parse';
import {
  normalizeGeneralConditionText,
  normalizeUncollectedHistory,
} from '@client/src/utils/clinic-field-normalize';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PENDING_ASSESSMENT_LINK_KEY = 'emr_pending_assessment_link';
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
import { loadSurgeryData, searchSurgeries } from '@client/src/data/surgery-loader';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { updateUser, listBeds } from '@client/src/api/his';
import type { HisBed } from '@shared/api.interface';
import { USAGE_OPTIONS, DRUG_LIST } from '@client/src/data/drug-database';
import type { DrugItem } from '@client/src/data/drug-database';
import { EXTRA_DEPARTMENTS, getDeptIconName } from '@client/src/data/departments-extra';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DeptIcon } from '@client/src/components/ui/dept-icon';
import { DoctorSelect } from '@client/src/components/selectors';
import { SearchableDeptSelect } from '@client/src/components/SearchableDeptSelect';
import DCWriter from '@client/src/components/DCWriter';
import AiFloatingPanel from '@client/src/components/AiFloatingPanel';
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
import { pickSpecByDose } from '@client/src/utils/ai-order-normalize';
import DiagnosisQuickSearch, { type QuickDiagnosisResult } from './DiagnosisQuickSearch';
import { getTreatmentDefaultPrice } from '@client/src/data/treatment-prices';
import { EXAM_ITEMS } from '@client/src/data/exam-items';
import {
  useCustomDiagnoses,
  useCustomDiagnosisActions,
  customDiagnosisIdToKey,
} from '@client/src/hooks/use-custom-diagnoses';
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
  getScaleAssessor,
  type ScaleForExam,
} from '@client/src/data/scales';
import { getWardsByDepartment } from '@client/src/data/beds';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { resolveShareUrl } from '@client/src/utils/share-url';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';
import { getDiagnosisDisplayName, isCustomDiagnosisKey, resolveDiagnosisItemName } from '@client/src/utils/icd-diagnosis-map';
import { numberToChinese } from '@client/src/utils/ward-name';
import { exportHospitalCertificateToDocx } from '@client/src/utils/export-hospital-certificate-docx';
import { resolveCertificateRegNo } from '@client/src/utils/certificate-constants';
import {
  syncPatientFromClinicRecord,
  notifyPatientStoreChanged,
} from '@client/src/utils/patient-store';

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

// 门诊病历内置常用模板：一键填充主诉/现病史/体格检查/初步印象，不落库、可再编辑
const BUILTIN_CONSULT_TEMPLATES: Array<{
  key: string;
  name: string;
  description: string;
  fill: {
    chiefComplaint: string;
    presentIllness: string;
    preliminaryDiagnosisName: string;
  };
}> = [
  {
    key: 'psych-assessment-visit',
    name: '心理测评门诊病历',
    description: '需行心理量表检查时套用：主诉/现病史已按规范润色，体格检查整段待查，初步印象“心理检查”。',
    fill: {
      chiefComplaint: '需行心理量表检查',
      presentIllness:
        '患者因需行心理量表检查来诊，为评估其心理状态，拟完善相关心理测评量表检查；病程中患者无其他特殊不适主诉。',
      preliminaryDiagnosisName: '心理检查',
    },
  },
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

type AiWriteTarget =
  | { kind: 'field'; key: FieldKey }
  | { kind: 'physical'; key: string };

// AI 处方推荐返回的单药用法草稿（勾选插入时回填到处方行）
type AiDrugDoseDraft = {
  dose?: string;
  doseUnit?: string;
  frequency?: string;
  frequencyPreset?: string;
  usage?: string;
  days?: string;
  quantity?: string;
  /** AI 按剂量匹配出的在库规格（勾选加入时直接带出，不再弹窗问厂家） */
  specification?: string;
  /** 与上述规格对应的厂家 */
  manufacturer?: string;
  /** 用药备注（AI 按药给出的提示，勾选加入时写入处方行备注） */
  remark?: string;
};

// 把 AI 给的频次文本（每日2次 / BID / qn / 必要时…）归一到本地频次选项
const normalizeAiFrequency = (raw?: string): { frequency?: string; timing?: string; preset?: string } => {
  const s = String(raw || '').trim();
  if (!s) return {};
  const lower = s.toLowerCase();
  const timing = /饭前/.test(s) ? '饭前'
    : /饭后/.test(s) ? '饭后'
      : /餐中|随餐/.test(s) ? '餐中'
        : /睡前|临睡/.test(s) ? '睡前'
          : /空腹/.test(s) ? '空腹' : '';
  const byHours = s.match(/每\s*(\d+)\s*小时/);
  if (byHours) {
    const h = Number(byHours[1]);
    return { frequency: FREQUENCY_OPTIONS.find((o) => o.includes(`每${h}小时`)) || '', timing };
  }
  if (/prn|必要时|按需/.test(lower)) return { frequency: FREQUENCY_OPTIONS.find((o) => o.includes('必要时')) || '', timing };
  if (/qod|隔日/.test(lower)) return { frequency: '', timing };
  if (/每周|qw/.test(lower)) return { frequency: FREQUENCY_OPTIONS.find((o) => o.includes('每周')) || '', timing };
  if (/qn|每晚|睡前/.test(lower)) return { frequency: FREQUENCY_OPTIONS.find((o) => o.includes('每晚')) || '', timing };
  const cn = s.match(/每日\s*([1-4一二三四])\s*次/);
  const cnMap: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4 };
  const times = cn ? (cnMap[cn[1]] || Number(cn[1])) : (/bid/.test(lower) ? 2 : /tid/.test(lower) ? 3 : /qid/.test(lower) ? 4 : /qd/.test(lower) ? 1 : 0);
  if (times >= 1 && times <= 4) {
    const frequency = FREQUENCY_OPTIONS.find((o) => o.startsWith(`每日${times}次`)) || '';
    const presetPool = FREQUENCY_PRESETS.filter((p) => p.startsWith(`每日${times}次`));
    const preset = presetPool.find((p) => (timing && p.includes(timing)) || (timing === '睡前' && p.includes('睡前')))
      || presetPool.find((p) => p !== '自定义')
      || '';
    return { frequency, timing, preset };
  }
  return { timing };
};

// 用法归一：口服 / 舌下含服 / 皮下注射 …
const normalizeAiUsage = (raw?: string): string | undefined => {
  const s = String(raw || '').trim();
  if (!s) return undefined;
  // AI 常用简写/拉丁缩写先归一，再匹配本地用法选项；否则「静滴」会落空成“请选择途径”
  const aliases: Record<string, string> = {
    静滴: '静脉滴注',
    静点: '静脉滴注',
    静脉点滴: '静脉滴注',
    静推: '静脉注射',
    肌注: '肌内注射',
    皮下: '皮下注射',
    po: '口服',
    'p.o': '口服',
    iv: '静脉注射',
    'i.v': '静脉注射',
    ivgtt: '静脉滴注',
    im: '肌内注射',
    'i.m': '肌内注射',
    sc: '皮下注射',
  };
  const normalized = aliases[s.toLowerCase()] || aliases[s] || s;
  return USAGE_OPTIONS.find((o) => normalized.includes(o) || o.includes(normalized)) || undefined;
};

// 剂量拆分：'50mg' → { amount: '50', unit: 'mg' }；'每次1片' → { amount: '1', unit: '片' }
const parseAiDose = (raw?: string): { amount?: string; unit?: string } => {
  const s = String(raw || '').replace(/每次|每日|起始|首剂|顿服/g, '').trim();
  if (!s) return {};
  const m = s.match(/(\d+(?:\.\d+)?)\s*(mg|μg|ug|g|ml|mL|片|粒|袋|支|滴|喷|单位|IU)/i);
  if (m) return { amount: m[1], unit: m[2] === 'ug' ? 'μg' : m[2] };
  const n = s.match(/(\d+(?:\.\d+)?)/);
  return n ? { amount: n[1] } : {};
};

// 由疗程+频次+单次剂量+规格估算领用盒数（仅片/粒/袋/支等可数剂型，拿不准就返回 undefined）
const aiComputeQuantity = (
  days: string | undefined,
  frequency: string | undefined,
  specLabel?: string,
  dosage?: string,
): string | undefined => {
  const dayNum = Number(String(days || '').replace(/[^\d.]/g, ''));
  if (!dayNum || dayNum <= 0) return undefined;
  const spec = String(specLabel || '');
  // 规格里「28片 / 20粒 / 10袋」为每盒数量；「10mg*28片」同样取 28；
  // 也兼容「50mg*7」「50mg×7」这类只写乘号后数量的写法
  let perPack = 0;
  const pack = spec.match(/(\d+)\s*(片|粒|袋|支|贴|枚)/);
  if (pack) perPack = Number(pack[1]) || 0;
  if (!perPack) {
    const timesPack = spec.match(/[*×xX]\s*(\d+)/);
    if (timesPack) perPack = Number(timesPack[1]) || 0;
  }
  if (!perPack) return undefined;
  const freq = String(frequency || '');
  const dose = String(dosage || '');
  // 每日给药次数
  let perDay = 1;
  const t = freq.match(/每日\s*([1-4])\s*次/);
  if (t) perDay = Number(t[1]);
  else if (/每\s*12\s*小时/.test(freq)) perDay = 2;
  else if (/每\s*8\s*小时/.test(freq)) perDay = 3;
  else if (/每\s*6\s*小时/.test(freq)) perDay = 4;
  else if (/每晚|睡前|每日一次|\bq\.?n\b/i.test(freq)) perDay = 1;
  else if (/\bqid\b|\bq6h\b/i.test(freq)) perDay = 4;
  else if (/\btid\b|\bq8h\b/i.test(freq)) perDay = 3;
  else if (/\bbid\b|\bq12h\b/i.test(freq)) perDay = 2;
  else if (/\bqd\b|\bq\.d\./i.test(freq)) perDay = 1;
  else if (/prn|必要时|按需/i.test(freq)) perDay = 0.5;
  else if (/每周/.test(freq)) perDay = 1 / 7;
  // 单次服几片/粒：剂量写成「2片」「1.5粒」时按片数算；
  // 写成 mg/g 时用规格里的单体制剂含量换算（如 200mg ÷ 25mg/片 = 8 片）
  let perDose = 1;
  const doseUnit = dose.match(/(\d+(?:\.\d+)?)\s*(片|粒|袋|支|贴|枚)/);
  const doseTimes = dose.match(/[*×xX]\s*(\d+(?:\.\d+)?)\s*$/);
  if (doseUnit) {
    perDose = Number(doseUnit[1]) || 1;
  } else if (doseTimes) {
    /* 「50mg×2」表示每次 2 片 */
    perDose = Number(doseTimes[1]) || 1;
  } else {
    const toMg = (v: number, u: string) => {
      const unit = u.toLowerCase();
      if (unit === 'g') return v * 1000;
      if (unit === 'μg' || unit === 'ug') return v / 1000;
      return v;
    };
    const doseMass = dose.match(/(\d+(?:\.\d+)?)\s*(mg|g|μg|ug)\b/i);
    const specMass = spec.match(/(\d+(?:\.\d+)?)\s*(mg|g|μg|ug)\b/i);
    if (doseMass && specMass) {
      const doseMg = toMg(Number(doseMass[1]), doseMass[2]);
      const strengthMg = toMg(Number(specMass[1]), specMass[2]);
      if (doseMg > 0 && strengthMg > 0) {
        const tablets = doseMg / strengthMg;
        if (tablets >= 0.5 && tablets <= 40) perDose = tablets;
      }
    }
  }
  const needUnits = dayNum * perDay * perDose;
  const packs = Math.ceil(needUnits / perPack);
  return packs > 0 ? String(packs) : undefined;
};

/** 取处方行用于盒数折算的单次剂量：简易模式要拼上单位，灵活模式取实际时段剂量 */
const prescriptionDoseForCalc = (item: PrescriptionItem): string => {
  const unit = String(item.dosageUnit || '').trim();
  const amount = String(item.dosageAmount || '').trim();
  if (amount) return `${amount}${unit || 'mg'}`;
  const slotDose = String(
    item.morningDosage || item.noonDosage || item.eveningDosage || item.bedtimeDosage || '',
  ).trim();
  if (slotDose) return `${slotDose}${unit || 'mg'}`;
  return String(item.dosage || '');
};

/** 按当前行剂量/频次/疗程/规格重算盒数，写回 quantity；片、ml 等按单位开的不折算 */
const recalcPrescriptionQty = (item: PrescriptionItem): void => {
  const unit = String(item.quantityUnit || '盒');
  if (unit === '片' || unit === 'ml') return;
  const autoQty = aiComputeQuantity(
    item.durationDays,
    item.frequency || item.frequencyPreset,
    item.specLabel,
    prescriptionDoseForCalc(item),
  );
  if (autoQty) {
    item.quantity = autoQty;
    if (!item.quantityUnit) item.quantityUnit = '盒';
  }
};

// 本地药品库的默认用法/频次/剂量：AI 只给药名或漏项时兜底
const DRUG_DEFAULT_INDEX = DRUG_LIST.map((d) => ({
  key: `${d.genericName}`.toLowerCase().replace(/[\s\-_/（）()、:：]/g, ''),
  brand: `${d.brandName}`.toLowerCase().replace(/[\s\-_/（）()、:：]/g, ''),
  usage: d.defaultUsage,
  frequency: d.defaultFrequency,
  dosage: d.defaultDosage,
}));
const findDrugDefaults = (
  names: Array<string | undefined>,
): { usage?: string; frequency?: string; dosage?: string } | null => {
  for (const n of names) {
    const key = `${n || ''}`.toLowerCase().replace(/[\s\-_/（）()、:：]/g, '');
    if (key.length < 2) continue;
    const hit = DRUG_DEFAULT_INDEX.find((d) => d.key === key || d.brand === key)
      || DRUG_DEFAULT_INDEX.find((d) => key.length >= 3 && (d.key.startsWith(key) || key.startsWith(d.key)));
    if (hit) return { usage: hit.usage, frequency: hit.frequency, dosage: hit.dosage };
  }
  return null;
};

// 注入量表 AI 面板的本地候选清单：精简名 + 首缩写，约束模型只能从库内挑选、减少复述与编造
const SCALE_CANDIDATE_NAMES = SCALE_LIST_FOR_EXAM.filter((s) => !s.noQuestions).map((s) => {
  const clean = s.name.replace(/[（(].*$/, '').trim();
  const abbr = (s.aliases || [])[0];
  return abbr ? `${clean}（${abbr}）` : clean;
}).join('、');

// 本地量表库展示用索引：key → 中文名 / 归一化别名集合
const SCALE_DISPLAY_LIBRARY = SCALE_LIST_FOR_EXAM.filter((sc) => !sc.noQuestions).map((sc) => ({
  key: sc.key,
  label: sc.name,
  names: [sc.name, ...(sc.aliases || [])]
    .filter(Boolean)
    .map((n) => String(n).toLowerCase().replace(/[\s\-_/（）().、:：]/g, '')),
}));

const SCALE_ROLE_TAG: Record<string, string> = { doctor: '医师', nurse: '护士', informant: '知情者' };
function scaleRoleTag(scale: ScaleForExam): string {
  const assessor = scale.assessor ?? getScaleAssessor(scale.name);
  return SCALE_ROLE_TAG[assessor] ?? '';
}

/**
 * 专科检查名称/结果归一：历史数据与 AI 生成内容会把科室名、「专科检查」重复写进正文，
 * 渲染与打印时统一剥掉，避免出现「精神病学科：精神病学科专科检查：意识清醒……」的重复前缀。
 */
function normalizeSpecialtyExamEntry(item: { category?: string; name?: string; result?: string }): {
  label: string;
  result: string;
} {
  const dept = String(item.category || '').trim();
  const stripLead = (text: string) => {
    let out = String(text || '').trim();
    for (let i = 0; i < 4; i += 1) {
      const before = out;
      out = out.replace(/^[；;、,，.。:：\s]+/, '');
      if (dept && out.startsWith(dept)) {
        out = out.slice(dept.length);
        continue;
      }
      if (out.startsWith('专科检查')) {
        out = out.replace(/^专科检查/, '');
        continue;
      }
      if (out.startsWith('专科查体')) {
        out = out.replace(/^专科查体/, '');
        continue;
      }
      if (out === before) break;
    }
    return out.replace(/^[；;、,，.。:：\s]+/, '').trim();
  };
  let label = stripLead(String(item.name || ''));
  if (!label) label = '专科检查';
  const result = stripLead(String(item.result || ''));
  return { label, result };
}

const normScaleText = (s: string) =>
  String(s || '').toLowerCase().replace(/[\s\-_/（）().、:：]/g, '');

const scaleNameHit = (names: string[], w: string): boolean => {
  if (/^\d+$/.test(w)) return false;
  const hasCn = /[\u4e00-\u9fa5]/.test(w);
  return names.some((n) => {
    if (n === w) return true;
    if (hasCn) return false;
    if (!n.includes(w)) return false;
    const i = n.indexOf(w);
    const after = n[i + w.length];
    return after === undefined || !/[a-z0-9]/.test(after);
  });
};

// 统一匹配：AI 回复词元 + 整段兜底，命中本地量表库的 key 列表。
// 气泡展示与候选弹窗共用本函数，保证两边命中集严格一致。
const matchScaleKeysCore = (tokens: string[], haystack?: string): string[] => {
  const cleanToken = (raw: string) =>
    normScaleText(
      raw
        .replace(/[（(].*$/, '')
        .trim()
        .replace(/^\s*\d+\s*[.、)）]\s*/, '')
        .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''),
    );
  const out: string[] = [];
  for (const sc of SCALE_DISPLAY_LIBRARY) {
    let hit = false;
    for (const raw of tokens) {
      const tok = cleanToken(raw);
      if (tok.length < 2 || /^\d+$/.test(tok)) continue;
      const words = [tok];
      const m = tok.match(/^[a-z0-9]+/);
      if (m && m[0].length >= 2 && m[0] !== tok) words.push(m[0]);
      if (words.some((w) => scaleNameHit(sc.names, w))) { hit = true; break; }
    }
    if (!hit && haystack) {
      const hay = normScaleText(haystack);
      const formal = sc.names[0];
      if (formal) {
        if (/^[a-z0-9]+$/.test(formal)) {
          const i = hay.indexOf(formal);
          hit = i >= 0 && (hay[i + formal.length] === undefined || !/[a-z0-9]/.test(hay[i + formal.length]));
        } else {
          hit = formal.length >= 3 && hay.includes(formal);
        }
      }
    }
    if (hit) out.push(sc.key);
  }
  return [...new Set(out)];
};

// 解析 AI 回复为候选词元（JSON scales 数组优先，否则按分隔符拆分；括号缩写补充）
const parseScaleTokens = (raw: string): string[] => {
  const cleaned = stripThink(raw).replace(/```json|```/g, '').trim();
  let tokens: string[] = [];
  try {
    const obj = JSON.parse(cleaned) as { scales?: unknown };
    tokens = Array.isArray(obj?.scales) ? obj.scales.map(String) : [];
  } catch {
    tokens = cleaned
      .split(/[,，、;；\n]|\s+/)
      .map((s) => s.replace(/["“”\[\]{}\s]/g, '').trim())
      .filter((s) => s.length >= 2 && s.length <= 20);
  }
  for (const m of cleaned.matchAll(/[（(]([A-Za-z0-9][A-Za-z0-9\-/ ]{1,20})[）)]/g)) {
    if (m[1]) tokens.push(m[1]);
  }
  return tokens;
};

const SCALE_LABEL_BY_KEY = new Map(SCALE_DISPLAY_LIBRARY.map((s) => [s.key, s.label]));

// 量表面板气泡展示归一化（仅展示，不影响回填）：命中库内量表按编号一行一个换行列出，
// 库外编造项不上气泡；命中集与候选勾选弹窗共用 matchScaleKeysCore，数量一致。
const normalizeScaleReply = (raw: string): string => {
  if (!raw || !raw.trim()) return raw;
  const tokens = parseScaleTokens(raw);
  const keys = matchScaleKeysCore(tokens, raw);
  if (keys.length === 0) return raw; // 无库内命中时保留原始叙述，不破坏正常文本
  const lines = keys.map((k, i) => `${i + 1}. ${SCALE_LABEL_BY_KEY.get(k)}`);
  return `推荐量表：\n${lines.join('\n')}`;
};

/* 诊断搜索输入框：本地即时回显用户输入，只把输入结果防抖回写给外层。
   外层是上万行的门诊页，每敲一个字都 setState 会整页重渲染，这是"选诊断很卡"的主因之一。 */
const DiagnosisSearchInput = ({
  value,
  onCommit,
  placeholder,
  className,
  style,
}: {
  value: string;
  onCommit: (v: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
}) => {
  const [text, setText] = useState(value);
  // 外部清空/回填时同步本地显示
  useEffect(() => {
    setText((prev) => (prev === value ? prev : value));
  }, [value]);
  useEffect(() => {
    if (text === value) return;
    const timer = setTimeout(() => onCommit(text), 150);
    return () => clearTimeout(timer);
  }, [text, value, onCommit]);
  return (
    <input
      type="text"
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder={placeholder}
      className={className}
      style={style}
    />
  );
};

const ClinicConsultPage = () => {
  const { doctors, refresh: refreshDoctors } = useDoctors();
  const navigate = useNavigate();
  const { profile } = useDoctorProfile();
  // 当前病历主数据：从挂号信息初始化，包含主诉/诊断/处方等全部字段
  const [record, setRecord] = useState<ClinicRecord | null>(null);
  // 编辑入口加载失败时留在当前页提示，避免被静默重定向到挂号页
  const [loadError, setLoadError] = useState<string | null>(null);
  // 本单已关联的测评结果：用于把辅助检查里的量表行改写成【已查】+分数，和病历页打印口径一致
  const [printAssessResults, setPrintAssessResults] = useState<ClinicAssessmentResult[]>([]);

  // AI 撰写：网关未配置时隐藏入口；aiBusyField 标记正在生成的字段，避免重复点击
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiBusyField, setAiBusyField] = useState<string | null>(null);
  // 悬浮 AI 对话面板：当前写回目标字段
  const [aiPanel, setAiPanel] = useState<{ open: boolean; target: AiWriteTarget; label: string }>({
    open: false,
    target: { kind: 'field', key: 'chiefComplaint' },
    label: '主诉',
  });
  // 常用模板面板展开状态
  const [templatePanelOpen, setTemplatePanelOpen] = useState(false);
  /* 常用模板下拉在窄屏会被右对齐顶出屏幕左侧，打开时按按钮右边界算一次可用宽度 */
  const [templateMenuWidth, setTemplateMenuWidth] = useState(320);
  const templateAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let alive = true;
    getAiHealth()
      .then((h) => { if (alive) setAiEnabled(Boolean(h?.enabled)); })
      .catch(() => { if (alive) setAiEnabled(false); });
    return () => { alive = false; };
  }, []);

  // 文本框自动撑高：内容有多少框就多高，不出现滚动条；同时允许用户手动垂直拖拽拉大
  const pageRef = useRef<HTMLDivElement>(null);
  const userResizedTextareas = useRef<WeakSet<HTMLTextAreaElement>>(new WeakSet());

  // 底部操作栏是 fixed 的，按钮折行后高度随视口变化（320 宽可达 280px+），
  // 正文底部留白必须按实测高度给，否则最后几行会被操作栏永久遮住。
  // 用回调 ref 而不是固定 ref：操作栏要等病历加载完才渲染，挂载时再取高度。
  const toolbarObserverRef = useRef<ResizeObserver | null>(null);
  const [toolbarHeight, setToolbarHeight] = useState(0);
  const setToolbarEl = useCallback((el: HTMLDivElement | null) => {
    toolbarObserverRef.current?.disconnect();
    if (!el) { setToolbarHeight(0); return; }
    const sync = () => setToolbarHeight(Math.round(el.getBoundingClientRect().height));
    sync();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    toolbarObserverRef.current = ro;
  }, []);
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
  const [expandedDiagnosisCatKey, setExpandedDiagnosisCatKey] = useState<string | null>(null);
  // 诊断弹窗目标：'preliminary'=加到初步印象，'final'=加到诊断
  const [diagnosisTarget, setDiagnosisTarget] = useState<'preliminary' | 'final'>('final');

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
  // 已完成测评结果缓存：用于把分数回填到辅助检查的对应量表项
  const assessmentBackfillRef = useRef<Array<{ scaleKey?: string; totalScore?: number; resultLevel?: string }>>([]);
  // 已回填过的量表项：用户手动清除后不再自动覆盖
  const assessmentFilledRef = useRef<Set<string>>(new Set());
  // AI 处方推荐的剂量/频次/用法/疗程草稿：勾选插入时按药名回填到处方行
  const aiDrugDoseRef = useRef<Record<string, AiDrugDoseDraft>>({});
  // AI 原文药名（如“碘解磷定”）：本地库无记录时随处方一起保存，避免病历/打印回退成英文 key
  const aiDrugLabelRef = useRef<Record<string, string>>({});
  // 治疗计划 AI 回复里若同时写了具体用药（含剂量），治疗项目写入后自动接着走「药品候选」开处方
  const pendingTreatmentDrugRef = useRef<string | null>(null);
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
  // AI 批量推荐时待选厂家规格的药品队列：逐个弹窗确认，避免后药覆盖先药
  const [prescriptionQueue, setPrescriptionQueue] = useState<string[]>([]);

  // 自定义诊断：后端 API 存储
  const { data: customDiagnosisList } = useCustomDiagnoses();
  const customDiagActions = useCustomDiagnosisActions();
  const [customDiagnosisName, setCustomDiagnosisName] = useState('');
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);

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
  const [customDrugUnit, setCustomDrugUnit] = useState('盒');
  /** 药名→药库条目索引：自定义药输入药名时自动带出规格/厂家，避免处方上只印药名、没有规格 */
  const drugNameIndex = useMemo(() => {
    const idx = new Map<string, DrugItem>();
    for (const d of DRUG_LIST) {
      if (d.genericName && !idx.has(d.genericName)) idx.set(d.genericName, d);
      if (d.brandName && !idx.has(d.brandName)) idx.set(d.brandName, d);
      const bare = d.genericName.replace(
        /(分散片|缓释片|控释片|咀嚼片|肠溶片|薄膜衣片|片|胶囊|软胶囊|颗粒|口服液|糖浆|滴剂|喷雾剂|贴剂|栓|乳膏|凝胶|注射液|注射剂)$/,
        '',
      );
      if (bare && bare !== d.genericName && !idx.has(bare)) idx.set(bare, d);
    }
    return idx;
  }, []);
  const fillCustomDrugFromLibrary = (name: string) => {
    const key = name.trim();
    if (key.length < 2) return;
    const hit = drugNameIndex.get(key);
    if (!hit) return;
    if (!customDrugSpec.trim()) setCustomDrugSpec(hit.spec || '');
    if (!customDrugManufacturer.trim()) setCustomDrugManufacturer(hit.manufacturer || '');
  };
  /** 诊疗意见里自定义治疗/处理，写入 treatmentPlan，打印时随方案一起输出 */
  const [customTreatmentName, setCustomTreatmentName] = useState('');
  // 患者扩展信息默认收起，减少首屏表单密度
  const [patientMoreOpen, setPatientMoreOpen] = useState(false);

  // 辅助检查自定义项（开具弹窗用）
  const [auxExamCustomName, setAuxExamCustomName] = useState('');

  // 心理测评二级弹窗
  const [assessmentDialogOpen, setAssessmentDialogOpen] = useState(false);
  const [scaleAiPanelOpen, setScaleAiPanelOpen] = useState(false);
  const [drugAiPanelOpen, setDrugAiPanelOpen] = useState(false);
  const [diagnosisAiPanelOpen, setDiagnosisAiPanelOpen] = useState(false);
  const [examAiPanelOpen, setExamAiPanelOpen] = useState(false);
  const [neuroAiPanelOpen, setNeuroAiPanelOpen] = useState(false);
  const [historyGroupAiPanelOpen, setHistoryGroupAiPanelOpen] = useState(false);
  const [physicalGroupAiPanelOpen, setPhysicalGroupAiPanelOpen] = useState(false);
  const [assessmentDraft, setAssessmentDraft] = useState<string[]>([]);
  // AI 选项目候选确认层：先在本地库命中候选项，医生勾选确认后再插入，避免直加/纯文字
  const [aiCandidates, setAiCandidates] = useState<{
    kind: 'scale' | 'drug' | 'diagnosis' | 'surgery' | 'exam' | 'treatment';
    title: string;
    items: { key: string; label: string; meta?: string; payload?: unknown }[];
    checked: Record<string, boolean>;
  } | null>(null);
  const openAiCandidates = (
    kind: NonNullable<typeof aiCandidates>['kind'],
    title: string,
    items: { key: string; label: string; meta?: string; payload?: unknown }[],
  ) => {
    if (items.length === 0) return;
    const checked: Record<string, boolean> = {};
    for (const it of items) checked[it.key] = true;
    setAiCandidates({ kind, title, items, checked });
  };
  const toggleAiCandidate = (key: string) =>
    setAiCandidates((prev) =>
      prev ? { ...prev, checked: { ...prev.checked, [key]: !prev.checked[key] } } : prev,
    );
  const toggleAllAiCandidates = (on: boolean) =>
    setAiCandidates((prev) => {
      if (!prev) return prev;
      const checked: Record<string, boolean> = {};
      for (const it of prev.items) checked[it.key] = on;
      return { ...prev, checked };
    });
  const aiCandidateSelectedCount = aiCandidates
    ? aiCandidates.items.filter((it) => aiCandidates.checked[it.key]).length
    : 0;
  const aiCandidateKindLabel = aiCandidates
    ? ({ scale: '量表', drug: '药品', diagnosis: '诊断', surgery: '手术', exam: '检查', treatment: '治疗' } as Record<string, string>)[
        aiCandidates.kind
      ] ?? '项目'
    : '项目';
  const [assessmentSearch, setAssessmentSearch] = useState('');
  const [debouncedAssessmentSearch, setDebouncedAssessmentSearch] = useState('');
  const [assessmentCategory, setAssessmentCategory] = useState<string>('all');
  const [assessmentRoleFilter, setAssessmentRoleFilter] = useState<'all' | 'self' | 'staff'>('all');
  // 本次开单里被医生手工改成「患者作答」的量表 key（原本是他评的也可以转）
  const [assessmentSelfKeys, setAssessmentSelfKeys] = useState<string[]>([]);
  // 本单已有测评报告（key → “76分 重度抑郁”），用于辅助检查里显示已完成而不是“待查”
  const [scaleReportText, setScaleReportText] = useState<Record<string, string>>({});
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
  const [surgeryAiPanelOpen, setSurgeryAiPanelOpen] = useState(false);
  const [treatmentAiPanelOpen, setTreatmentAiPanelOpen] = useState(false);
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
  /* 医师选择面板展开时临时放开弹窗的 overflow，让列表能溢出弹窗显示，
     不再被弹窗内部滚动条截断。 */
  const [certDoctorPickerOpen, setCertDoctorPickerOpen] = useState(false);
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

  // 按科室从后端床位实时汇总病区床位；后端无床位数据时回退到静态病区结构派生，保证病区可选
  const loadWardOptions = async (departmentName: string) => {
    if (!departmentName) {
      setWardOptions([]);
      return;
    }
    // 精神病学科：病区固定为下设 6 个，禁止混入内科/外科等其它科室病区
    if (/精神|心理/.test(departmentName)) {
      const fixedWards = getWardsByDepartment('精神病学科');
      // 每个病区分别取总数与空床数（不能拉全量再本地统计：全院床位上万条会被分页截断，可用数会假性少于 100）
      const stats = await Promise.all(fixedWards.map(async (name) => {
        try {
          const [all, empty] = await Promise.all([
            listBeds({ page: 1, pageSize: 1, ward: name }),
            listBeds({ page: 1, pageSize: 1, ward: name, status: 'empty' }),
          ]);
          return { name, total: Number(all.total || 0), available: Number(empty.total || 0) };
        } catch (err) {
          logger.warn(`病区床位统计失败：${name}`, err);
          return { name, total: 0, available: 0 };
        }
      }));
      setWardOptions(stats.map((s) => ({ id: s.name, name: s.name, totalBeds: s.total, availableBeds: s.available })));
      return;
    }
    let bedItems: Array<{ ward?: string; status?: string }> = [];
    try {
      const res = await listBeds({ page: 1, pageSize: 500, deptId: departmentName });
      bedItems = res.items || [];
    } catch (err) {
      logger.warn('加载病区床位统计失败', err);
      bedItems = [];
    }
    const wardMap = new Map<string, { total: number; available: number }>();
    for (const bed of bedItems) {
      const ward = bed.ward || '';
      if (!ward) continue;
      const current = wardMap.get(ward) ?? { total: 0, available: 0 };
      current.total += 1;
      if (bed.status === 'empty') current.available += 1;
      wardMap.set(ward, current);
    }
    let options = Array.from(wardMap.entries())
      .sort(([a], [b]) => a.localeCompare(b, 'zh-CN'))
      .map(([name, stats]) => ({
        id: name,
        name,
        totalBeds: stats.total,
        availableBeds: stats.available,
      }));
    // 后端床位汇总为空：按科室静态派生病区名称兜底，床位统计记 0，避免下拉“无匹配结果”
    if (options.length === 0) {
      options = getWardsByDepartment(departmentName).map((name) => ({
        id: name,
        name,
        totalBeds: 0,
        availableBeds: 0,
      }));
    }
    setWardOptions(options);
  };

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
      const regNo = lastHospitalCert ? resolveCertificateRegNo(lastHospitalCert) : '';
      const baseName = regNo ? `住院证_${regNo}` : '住院证';
      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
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
      await exportHospitalCertificateToDocx(lastHospitalCert, { stamped: certStamped });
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
            <title>住院证 - {resolveCertificateRegNo(lastHospitalCert)}</title>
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
      const fullHtml = `<!DOCTYPE html>${html}`;
      openPrintWindow(fullHtml, `住院证 - ${resolveCertificateRegNo(lastHospitalCert)}`);
    } catch (err: unknown) {
      logger.error('打印住院证失败', err);
      toast.error('打印住院证失败');
    }
  };
  // 查看模式（全屏 A4 文档预览）
  const [viewMode, setViewMode] = useState(false);
  const viewIframeRef = useRef<HTMLIFrameElement>(null);

  // 心理量表检查单预览弹窗
  const [scaleOrderOpen, setScaleOrderOpen] = useState(false);
  const [scaleOrderHtml, setScaleOrderHtml] = useState('');
  // 量表检查单发送邮箱
  const [scaleMailOpen, setScaleMailOpen] = useState(false);
  const [scaleMailTo, setScaleMailTo] = useState('');
  const [scaleMailBusy, setScaleMailBusy] = useState(false);
  const [scaleMailQrUrl, setScaleMailQrUrl] = useState('');
  const scaleMailQrRef = useRef<HTMLCanvasElement | null>(null);

  const { hospitalName, hospitalEnName } = useHospitalName();
  const HOSPITAL_NAME = hospitalName;
  const HOSPITAL_EN = hospitalEnName;

  // HTML 转义
  const escapeHtml = (str: string): string => {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  // 生成 A4 门诊咨询记录打印 HTML
  const buildPrintHtml = (opts?: { stamped?: boolean }): string => {
    if (!record) return '';
    const stamped = opts?.stamped ?? recordStamped;
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = NAILONG_EMBLEM_DATA_URL;
    const stampUrl = typeof window !== 'undefined'
      ? new URL(hospitalStampImg, window.location.href).href
      : hospitalStampImg;

    const psychDeptIds = ['psychology', 'psychiatry', 'psychotherapy-clinic', 'psycho-psychology'];
    const isPsychology = psychDeptIds.includes(record.department) ||
      (record.departments && record.departments.some((d: string) => psychDeptIds.includes(d)));
    const docTitle = isPsychology ? '心理咨询记录' : '门诊咨询记录';

    const deptName = getDepartmentDisplay(record.department, record.departments);

    // 诊断列表
    // 诊断列表：正式诊断为空时用初步印象兜底——门诊病历 A4 印的就是初步印象，
    // 同一份就诊若咨询记录只印「暂无」会与病历不一致
    const diagnosisSource: DiagnosisItem[] =
      record.diagnoses && record.diagnoses.length > 0
        ? record.diagnoses
        : ((record as unknown as { preliminaryImpressions?: DiagnosisItem[] }).preliminaryImpressions || []);
    const diagnosisHtml = diagnosisSource.length > 0
      ? diagnosisSource.map((d: DiagnosisItem, i: number) => {
          const name = getDiagnosisDisplay(
            d,
            (d as unknown as { diseaseName?: string }).diseaseName,
          );
          const icd = getDiagnosisIcd10(d.diseaseKey);
          return `<div style="margin-bottom:4px;">${i + 1}. ${escapeHtml(name)}${icd ? ` <span style="color:#64748b;font-size:12px;">(${escapeHtml(icd)})</span>` : ''}</div>`;
        }).join('')
      : '<div style="color:#94a3b8;">暂无</div>';

    // 治疗方案
    const planText = formatTreatmentPlanDisplay(record.treatmentPlan || []);
    const planHtml = planText
      ? `<pre class="print-pre">${escapeHtml(planText)}</pre>`
      : '<div style="color:#94a3b8;">暂无</div>';

    // 处方
    const prescriptionHtml = record.prescriptions && record.prescriptions.length > 0
      ? `<div style="margin-top:6px;font-size:13px;line-height:1.6;">
          <div style="font-family:Georgia,serif;font-weight:bold;font-size:15px;margin-bottom:4px;">Rⅹ</div>
          ${record.prescriptions.map((p: PrescriptionItem, i: number) => {
              const psychMed = medications[p.drugKey];
              const genMed = GENERAL_MEDS_BY_KEY[p.drugKey];
              const drugName = getDrugDisplayNameMap(p.customName || psychMed?.genericName || genMed?.name || p.drugKey);
              const spec = p.specLabel || '';
              const manufacturer = p.manufacturer || '';
              const qty = p.quantity || '';
              const qtyUnit = p.quantityUnit || (qty ? '盒' : '');
              const display = formatPrescriptionDisplay(p);
              const usageLine = display.usageLineTwoSpaces;
              const firstLine =
                `${drugName}` +
                `${manufacturer ? ` [${manufacturer}]` : ''}` +
                `${spec ? `[${spec}]` : ''}` +
                `${qty ? ` X ${qty}${qtyUnit}` : ''}`;
              return `
                <div style="margin-bottom:4px;page-break-inside:avoid;">
                  <div style="display:flex;align-items:flex-start;">
                    <span style="flex:0 0 auto;width:2.2em;white-space:nowrap;">${i + 1}.</span>
                    <span style="flex:1 1 auto;min-width:0;word-break:break-all;">${escapeHtml(firstLine)}</span>
                  </div>
                  ${usageLine ? `<div style="padding-left:2.2em;">用法：${escapeHtml(usageLine)}</div>` : ''}
                </div>`;
            }).join('')}
        </div>`
      : '<div style="color:#94a3b8;">暂无处方</div>';

    // 辅助检查（心理测评量表等）
    // 已结构化到体格检查「专科检查」的条目从辅助检查文本中剔除，避免同一条目两处重复显示。
    const specialtyNameSet = new Set<string>(
      [...(record.auxiliaryExamSpecialtyExams ?? []), ...(record.physicalExam?.customSpecialtyExams ?? [])]
        .map((e) => e?.name)
        .filter((n): n is string => Boolean(n)),
    );
    let auxExamContent = (record.auxiliaryExam || '')
      .split(/\n+/)
      .filter((line) => {
        const t = line.trim();
        if (!t) return false;
        const idx = t.indexOf('：');
        const name = idx > 0 ? t.slice(0, idx).trim() : t;
        return !specialtyNameSet.has(name);
      })
      .join('\n')
      .trim();
    if (record.auxiliaryExamScales && record.auxiliaryExamScales.length > 0) {
      const scalesText = record.auxiliaryExamScales.join('、');
      if (auxExamContent) {
        auxExamContent = auxExamContent + '\n心理测评量表：' + scalesText;
      } else {
        auxExamContent = '心理测评量表：' + scalesText;
      }
    }
    // 已出结果的自评量表：把【待查】行改写成【已查】+分数/等级，与病历页打印保持一致
    auxExamContent = enrichAuxExamScaleLines(auxExamContent, printAssessResults)
      .split('\n')
      .map((l) => stripAuxScaleAnnotations(l))
      .join('\n');

    // 体格检查（与公共门诊病历打印口径一致：一般情况 + 神经精神检查 + 补充说明 + 专科检查）
    const physExam = record.physicalExam;
    const neuroFieldDefs = [
      { label: '意识', items: physExam?.consciousness ?? [], notes: physExam?.consciousnessNotes ?? '' },
      { label: '定向力', items: physExam?.orientation ?? [], notes: physExam?.orientationNotes ?? '' },
      { label: '感知觉', items: physExam?.perception ?? [], notes: physExam?.perceptionNotes ?? '' },
      { label: '思维', items: physExam?.thinking ?? [], notes: physExam?.thinkingNotes ?? '' },
      { label: '情感', items: physExam?.emotion ?? [], notes: physExam?.emotionNotes ?? '' },
      { label: '认知功能', items: physExam?.cognition ?? [], notes: physExam?.cognitionNotes ?? '' },
      { label: '意志行为', items: physExam?.behavior ?? [], notes: physExam?.behaviorNotes ?? '' },
    ];
    const neuroRows: string[] = [];
    neuroFieldDefs.forEach((f) => {
      const validItems = (f.items || []).filter((s: string) => s && s.trim().length > 0);
      const mainContent = validItems.join('、');
      const noteText = (f.notes || '').trim();
      const fullContent = noteText
        ? (mainContent ? `${mainContent}，${noteText}` : noteText)
        : mainContent;
      if (fullContent) neuroRows.push(`<div>${f.label}：${escapeHtml(fullContent)}</div>`);
    });
    const physNotesText = (physExam?.notes || '').trim();
    if (physNotesText) neuroRows.push(`<div>补充说明：${escapeHtml(physNotesText)}</div>`);
    const generalText = (physExam?.general || '').trim();

    const specialtyRows: string[] = [];
    const seenSpecialtyNames = new Set<string>();
    const auxSpecialtyList = record.auxiliaryExamSpecialtyExams ?? [];
    const oldSpecialtyList = physExam?.customSpecialtyExams ?? [];
    [...auxSpecialtyList, ...oldSpecialtyList].forEach((item) => {
      if (!item) return;
      /* 历史数据与 AI 生成会把科室名、「专科检查」重复写进名称/正文，先归一再去重 */
      const normalized = normalizeSpecialtyExamEntry(item);
      if (!normalized.label || seenSpecialtyNames.has(normalized.label)) return;
      seenSpecialtyNames.add(normalized.label);
      const subParts: string[] = [];
      if (item.examSite) subParts.push(`部位：${escapeHtml(item.examSite)}`);
      if (item.examPurpose) subParts.push(`目的：${escapeHtml(item.examPurpose)}`);
      if (item.clinicalDiagnosis) subParts.push(`诊断：${escapeHtml(item.clinicalDiagnosis)}`);
      const subInfo = subParts.length > 0 ? `（${subParts.join('；')}）` : '';
      const categoryLabel = item.category ? `${escapeHtml(item.category)}：` : '';
      specialtyRows.push(`<div>${categoryLabel}${escapeHtml(normalized.label)}：${escapeHtml(normalized.result || '待查')}${subInfo}</div>`);
    });

    const hasPhysicalExamContent = generalText || neuroRows.length > 0 || specialtyRows.length > 0;
    const physicalExamHtml = hasPhysicalExamContent
      ? `<div class="print-section">
      <div class="print-section-title">体 格 检 查</div>
      <div class="print-section-body">
        ${generalText ? `<div class="print-rich">一般情况：${generalText.replace(/\r\n|\r|\n/g, '<br>')}</div>` : ''}
        ${neuroRows.length > 0 ? `<div style="margin-top:4px;">神经精神检查：</div><div class="print-section-body">${neuroRows.join('')}</div>` : ''}
        ${specialtyRows.length > 0 ? `<div style="margin-top:4px;">专科检查：</div><div class="print-section-body">${specialtyRows.join('')}</div>` : ''}
      </div>
    </div>`
      : '';

    // 签名
    const doctorNames = (record.doctorName || '').split(/[,，、]/).filter((n: string) => n && n !== '未设置');
    const doctorsHtml = doctorNames.length > 0
      ? doctorNames.map((name: string) => {
          const sigUrl = getSignatureByName(name, 'doctor');
          return `<div class="print-sign-doctor">
            <span>${escapeHtml(name)}</span>
            <img src="${sigUrl}" alt="${escapeHtml(name)}签名" onerror="var fb='${escapeHtml(getDoctorSignature('乐可'))}';if(this.src!==fb&&!this.dataset.fb){this.dataset.fb='1';this.src=fb;}" />
          </div>`;
        }).join('')
      : '';

    const visitDateStr = record.visitDate || new Date().toLocaleDateString('zh-CN');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${docTitle}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 15mm;
    @bottom-center {
      content: "第 " counter(page) " 页 共 " counter(pages) " 页";
      font-family: "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif;
      font-size: 10px;
      color: #94a3b8;
    }
  }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 16mm 15mm; }
  .print-header { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .print-logo-wrap { display: flex; align-items: center; justify-content: center; gap: 6px; }
  .print-logo { width: 64px; height: 64px; flex: 0 0 auto; border-radius: 50%; object-fit: cover; }
  .print-hospital-text { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; width: auto; min-width: 0; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1a365d; line-height: 1.2; white-space: nowrap; text-align: left; letter-spacing: 1px; }
  .print-hospital-en { font-size: 10px; color: #64748b; margin-top: 2px; font-family: Georgia, serif; white-space: nowrap; text-align: left; letter-spacing: 0.12em; width: 100%; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-section { margin-bottom: 16px; }
  .print-section-title { font-weight: bold; color: #1e293b; margin-bottom: 6px; font-size: 15px; border-left: 3px solid #2b6cb0; padding-left: 8px; }
  .print-section-body { padding-left: 11px; font-size: 14px; line-height: 1.8; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 4px 0; }
  .print-rich { font-size: 14px; line-height: 1.8; color: #1a202c; margin: 4px 0; word-wrap: break-word; }
  .print-rich p { margin: 0 0 6px 0; }
  .print-rich p:last-child { margin-bottom: 0; }
  .print-rich ul, .print-rich ol { margin: 6px 0; padding-left: 24px; }
  .print-rich li { margin: 2px 0; }
  .print-rich-inline { display: inline; }
  .print-rich-inline p { display: inline; margin: 0; }
  .print-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px 16px; font-size: 13px; }
  .print-info-item { display: flex; }
  .print-info-label { color: #64748b; flex-shrink: 0; }
  .print-info-value { color: #1a202c; flex: 1; }
  .print-sign-area { margin-top: 36px; position: relative; }
  .print-sign-label { font-size: 14px; color: #1a202c; flex: 0 0 auto; margin-right: 12px; }
  .print-sign-block { display: flex; align-items: center; justify-content: flex-end; position: relative; }
  .print-sign-doctors { display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; gap: 18px; flex: 0 0 auto; min-height: 60px; }
  .print-sign-doctor { display: inline-flex; flex-direction: row; align-items: center; gap: 8px; }
  .print-sign-doctor span { font-size: 13px; color: #1a202c; }
  .print-sign-doctor img { height: 42px; width: auto; object-fit: contain; background: transparent; image-rendering: auto; filter: contrast(1.15) brightness(0.95); }
  .print-stamp { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 60mm; height: 60mm; max-width: none !important; z-index: 0; opacity: 0.82; mix-blend-mode: multiply; pointer-events: none; object-fit: contain; }
  .print-date { text-align: right; font-size: 13px; color: #475569; margin-top: 8px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }
  table { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div class="print-hospital-text">
        <div class="print-hospital-name">${hName.split('').map((c: string) => `<span>${escapeHtml(c)}</span>`).join('')}</div>
        <div class="print-hospital-en">${hEn.split('').map((c: string) => c === ' ' ? '<span>&nbsp;</span>' : `<span>${escapeHtml(c)}</span>`).join('')}</div>
      </div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;print-color-adjust:exact;-webkit-print-color-adjust:exact;"></div>
  <h1 class="print-title">${docTitle}</h1>

  <div class="print-section">
    <div class="print-section-title">患者基本信息</div>
    <div class="print-section-body">
      <div class="print-info-grid">
        <div class="print-info-item"><span class="print-info-label">姓&#12288;&#12288;名：</span><span class="print-info-value">${escapeHtml(record.patientName || '')}</span></div>
        <div class="print-info-item"><span class="print-info-label">性&#12288;&#12288;别：</span><span class="print-info-value">${escapeHtml(record.gender || '')}</span></div>
        <div class="print-info-item"><span class="print-info-label">年&#12288;&#12288;龄：</span><span class="print-info-value">${escapeHtml(record.age || '')}岁</span></div>
        <div class="print-info-item"><span class="print-info-label">民&#12288;&#12288;族：</span><span class="print-info-value">${escapeHtml(record.ethnicity || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">文化程度：</span><span class="print-info-value">${escapeHtml(record.education || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">职&#12288;&#12288;业：</span><span class="print-info-value">${escapeHtml(record.occupation || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">就诊方式：</span><span class="print-info-value">${escapeHtml(record.visitMethod || '-')}</span></div>
        <div class="print-info-item"><span class="print-info-label">科&#12288;&#12288;室：</span><span class="print-info-value">${escapeHtml(deptName)}</span></div>
        <div class="print-info-item"><span class="print-info-label">病&#12288;历&#12288;号：</span><span class="print-info-value">${escapeHtml(record.recordNo || '')}</span></div>
      </div>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">主&#12288;&#12288;诉</div>
    <div class="print-section-body">
      <div class="print-rich">${record.chiefComplaint || '<span style="color:#94a3b8;">暂无</span>'}</div>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">咨询问题 / 现病史</div>
    <div class="print-section-body">
      <div class="print-rich">${record.presentIllness || '<span style="color:#94a3b8;">暂无</span>'}</div>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">既往史</div>
    <div class="print-section-body">
      <div class="print-rich">${record.pastHistory || '<span style="color:#94a3b8;">暂无</span>'}</div>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">个人史 / 家族史</div>
    <div class="print-section-body">
      <div style="margin-bottom:8px;"><strong>个人史：</strong><span class="print-rich-inline">${record.personalHistory || '<span style="color:#94a3b8;">暂无</span>'}</span></div>
      <div><strong>家族史：</strong><span class="print-rich-inline">${record.familyHistory || '<span style="color:#94a3b8;">暂无</span>'}</span></div>
    </div>
  </div>

  ${physicalExamHtml}

  <div class="print-section">
    <div class="print-section-title">辅助检查 / 评估结果</div>
    <div class="print-section-body">
      <pre class="print-pre">${escapeHtml(auxExamContent || '暂无')}</pre>
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">初步诊断</div>
    <div class="print-section-body">
      ${diagnosisHtml}
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">建议方案</div>
    <div class="print-section-body">
      ${planHtml}
      ${record.nonDrugTreatment ? `<div style="margin-top:8px;"><span class="print-rich-inline">${record.nonDrugTreatment}</span></div>` : ''}
      ${record.healthEducation ? `<div style="margin-top:6px;"><strong>健康教育：</strong><span class="print-rich-inline">${record.healthEducation}</span></div>` : ''}
    </div>
  </div>

  <div class="print-section">
    <div class="print-section-title">处方明细</div>
    <div class="print-section-body">
      ${prescriptionHtml}
    </div>
  </div>

  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">医师签名：</div>
      <div class="print-sign-doctors">
        ${doctorsHtml}
      </div>
      ${stamped ? `<img src="${stampUrl}" class="print-stamp" alt="医院业务专用章"/>` : ''}
    </div>
  </div>
  <div class="print-date">咨询时间：${escapeHtml(visitDateStr)}</div>
<script>
</script>
</body></html>
    `;
  };

  // 打印
  const handlePrint = (): void => {
    openPrintWindow(buildPrintHtml(), '咨询记录');
  };

  // 导出图片
  const handleExportImage = (): void => {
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

    const doExport = (): void => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '咨询记录' });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  // ===== 心理量表检查单：单独打印 / 导出图片 =====
  const scaleNameMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const s of SCALE_LIST_FOR_EXAM) m.set(s.key, s.name);
    return m;
  }, []);

  const collectScaleOrderItems = (results: ClinicAssessmentResult[] = []) => {
    const items: Array<{ key: string; name: string; done: boolean; external: boolean; self: boolean; converted?: boolean }> = [];
    // 与病历页同源：转患者作答的标记不只写在 scaleSelfKeys，也可能在 signatureHidden 的 scale-self:* 里
    const overrides = new Set(readScaleSelfKeys(record as { scaleSelfKeys?: string[]; signatureHidden?: string[] } | null));
    for (const [key, state] of Object.entries(auxExamChecked)) {
      if (!key.startsWith('scale-')) continue;
      if (!state?.checked) continue;
      const scaleKey = key.slice('scale-'.length);
      const name = SCALE_LIST_FOR_EXAM.find((s) => s.key === scaleKey)?.name
        || scaleNameMap.get(scaleKey) || scaleKey;
      // 已完成：本单辅助检查里写了结果，或该病历已有真实测评报告（避免已做过的量表又提示待测评）
      const hasResultText = Boolean(String(state.result || '').trim());
      const hasReport = results.some(
        (r) =>
          (r.scaleKey || '').toLowerCase() === scaleKey.toLowerCase() ||
          (r.scaleName || '').trim() === name.trim(),
      );
      const meta = SCALE_LIST_FOR_EXAM.find((s) => s.key === scaleKey);
      items.push({
        key: scaleKey,
        name,
        done: hasResultText || hasReport,
        external: Boolean(meta?.noQuestions),
        self: overrides.has(scaleKey) || getScaleAssessor(name) === 'self',
        converted: overrides.has(scaleKey) && getScaleAssessor(name) !== 'self',
      });
    }
    return items;
  };

  const buildScaleOrderOptions = async (): Promise<Parameters<typeof buildScaleOrderHtmlShared>[0] | null> => {
    if (!record) return null;
    // 页面里的 record 可能是旧快照（诊断刚改过但还没刷新），打印前先拉一次最新病历
    let base = record;
    try {
      const fresh = await getClinicRecord(record.id);
      // 诊断等用最新，但签名医师以本地已选为准，避免被服务端旧值覆盖导致签名不跟着换
      if (fresh) base = { ...fresh, doctorName: record.doctorName || fresh.doctorName };
    } catch {
      /* 拉取失败就用当前页面数据 */
    }
    let orderResults: ClinicAssessmentResult[] = [];
    if (editId && UUID_REGEX.test(editId)) {
      try {
        orderResults = await getAssessmentsByClinicRecordId(editId, true);
      } catch {
        orderResults = [];
      }
    }
    const items = collectScaleOrderItems(orderResults);
    return {
      rows: items,
      patientName: base.patientName || '',
      gender: base.gender || '',
      age: String(base.age ?? ''),
      department: getDepartmentDisplay(base.department, base.departments),
      recordNo: base.recordNo || '',
      visitDate: base.visitDate || new Date().toLocaleDateString('zh-CN'),
      clinicRecordId: editId && UUID_REGEX.test(editId) ? editId : base.id,
      diagnosis: buildDiagnosisText(base.diagnoses) || buildDiagnosisText(base.preliminaryImpressions),
      summary: buildClinicSummary(base),
      exam: stripAuxScaleAnnotations(base.auxiliaryExam || ''),
      doctorNames: (base.doctorName || '').split(/[,，、]/).filter((n: string) => n && n !== '未设置'),
      signatureFor: (name: string) => getSignatureByName(name, 'doctor'),
    };
  };

  const buildScaleOrderHtml = async (): Promise<string> => {
    const opts = await buildScaleOrderOptions();
    return opts ? buildScaleOrderHtmlShared(opts) : '';
  };

  // 打印量表检查单
  const handlePrintScaleOrder = async (): Promise<void> => {
    try {
      const html = await buildScaleOrderHtml();
      if (!html) return;
      openPrintWindow(html, '心理量表检查单');
    } catch (err: unknown) {
      logger.error('打印量表检查单失败', err);
      toast.error('打印量表检查单失败');
    }
  };

  // 导出量表检查单图片
  const handleExportScaleOrderImage = (): void => {
    let iframe: HTMLIFrameElement | null = null;
    const doExport = (html: string) => {
      iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
      document.body.appendChild(iframe);
      const doc = iframe.contentDocument;
      if (!doc) { if (iframe) document.body.removeChild(iframe); return; }
      doc.open();
      doc.write(html);
      doc.close();
      const run = () => {
        if (!iframe || !iframe.contentDocument?.body) return;
        import('@client/src/utils/export-a4-image')
          .then(({ exportA4PagedImages }) => exportA4PagedImages(iframe!.contentDocument!.body, { fileName: '心理量表检查单' }))
          .then(() => { if (iframe) document.body.removeChild(iframe); })
          .catch(() => { if (iframe) document.body.removeChild(iframe); });
      };
      iframe.onload = () => setTimeout(run, 300);
      setTimeout(() => { if (iframe?.contentDocument?.body) run(); }, 1000);
    };
    buildScaleOrderHtml()
      .then((html) => { if (html) doExport(html); })
      .catch((err: unknown) => { logger.error('导出量表检查单失败', err); toast.error('导出图片失败，请稍后重试'); });
  };

  // 打开「发送给患者邮箱」：先读取该患者已记忆的邮箱
  const openScaleMailDialog = async (): Promise<void> => {
    if (!record) return;
    const key = record.outpatientNo || record.recordNo || record.id;
    setScaleMailTo('');
    setScaleMailQrUrl('');
    setScaleMailOpen(true);
    try {
      const opts = await buildScaleOrderOptions();
      if (opts) setScaleMailQrUrl(getScaleOrderAssessmentUrl(opts));
    } catch {
      /* 无待作答量表时不出二维码 */
    }
    try {
      const saved = await getPatientEmailByKey(key);
      if (saved) setScaleMailTo(saved);
    } catch {
      /* 未记忆邮箱时留空，由医生输入 */
    }
  };

  const buildScaleOrderMailHtml = async (): Promise<string> => {
    const opts = await buildScaleOrderOptions();
    if (!opts) return '';
    const assessmentUrl = getScaleOrderAssessmentUrl(opts);
    let qrDataUrl = '';
    try {
      qrDataUrl = scaleMailQrRef.current?.toDataURL('image/png') || '';
    } catch {
      qrDataUrl = '';
    }
    return buildScaleOrderMailHtmlShared({
      ...opts,
      qrDataUrl,
      assessmentUrl,
      hospitalName,
      hospitalEnName,
    });
  };
  const handleSendScaleOrderMail = async (): Promise<void> => {
    if (!record) return;
    const to = scaleMailTo.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      toast.error('请输入正确的患者邮箱');
      return;
    }
    setScaleMailBusy(true);
    try {
      const html = await buildScaleOrderMailHtml();
      if (!html) {
        toast.error('暂无可发送的量表检查单');
        return;
      }
      const key = record.outpatientNo || record.recordNo || record.id;
      const result = await sendScaleOrderEmail({
        recipientEmail: to,
        subject: `【${hospitalName || HOSPITAL_NAME}】您的检查单已开具（心理量表） - ${record.patientName || '患者'}`.trim(),
        html,
        patientKey: key,
        patientName: record.patientName,
        gender: record.gender,
        age: String(record.age ?? ''),
        phone: record.phone,
      });
      if (result.success) {
        toast.success(`已发送至 ${to}`);
        setScaleMailOpen(false);
      } else {
        toast.error(result.error || '发送失败，请检查邮箱服务配置');
      }
    } catch (err: unknown) {
      logger.error('发送量表检查单邮件失败', err);
      toast.error('发送失败，请稍后重试');
    } finally {
      setScaleMailBusy(false);
    }
  };

  const openScaleOrderDialog = async (): Promise<void> => {
    try {
      const html = await buildScaleOrderHtml();
      if (!html) { toast.error('暂无可打印的量表检查单'); return; }
      setScaleOrderHtml(html);
      setScaleOrderOpen(true);
    } catch (err: unknown) {
      logger.error('打开量表检查单失败', err);
      toast.error('打开量表检查单失败');
    }
  };

  // 查看模式切换
  const toggleViewMode = (): void => {
    setViewMode((prev) => !prev);
  };

  // 住院证预约科室ID（SearchableDeptSelect 选中时保存，用于科室名称回显）
  const [appointmentDeptId, setAppointmentDeptId] = useState('');
  const [applyDeptId, setApplyDeptId] = useState('');
  // 床位选择弹窗的真实床位列表（从 /api/his/beds 获取）
  const [wardBeds, setWardBeds] = useState<HisBed[]>([]);
  const [wardBedsLoading, setWardBedsLoading] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // 医生签名显示状态（默认有签名则显示）
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [draggingDoctorIndex, setDraggingDoctorIndex] = useState<number | null>(null);
  const [dragOverDoctorIndex, setDragOverDoctorIndex] = useState<number | null>(null);

  const { editId } = useParams<{ editId: string }>();
  const isEditMode = !!editId;

  // 拉取本单已关联的测评结果，供咨询记录/病历打印把量表行显示成【已查】；切回页面时刷新，避免患者刚答完还显示待查
  useEffect(() => {
    if (!editId || !UUID_REGEX.test(String(editId))) {
      setPrintAssessResults([]);
      return;
    }
    let alive = true;
    const load = (): void => {
      getAssessmentsByClinicRecordId(editId, true)
        .then((rs) => { if (alive) setPrintAssessResults(rs ?? []); })
        .catch(() => { if (alive) setPrintAssessResults([]); });
    };
    load();
    const onVisible = (): void => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', load);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', load);
    };
  }, [editId]);

  // 当前参与的医生列表（从 doctorName 字段解析，逗号分隔支持多医生）
  const displayDoctors = useMemo<string[]>(() => {
    if (!record) return [];
    const names = (record.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    return names.length > 0 ? names : [profile.name || '乐可'];
  }, [record?.doctorName, profile.name]);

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
        return { ...r, doctorName: profile.name || getCurrentDoctorName('乐可') };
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
     const localSig = getDoctorSignature(name);
     setSigUploadPreview(localSig || doctor?.signatureData || '');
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
       void refreshDoctors();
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
    };
  }, []);

  // 初始化：有 editId 时加载已有记录进入编辑模式；否则从待接诊信息创建新病历
  // 加载顺序：本地 localStorage → 服务端 API（仅 UUID）→ 待接诊信息 → 跳转回列表
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      setLoadError(null);
      if (editId) {
        const existing = getRecordById(editId);

        // 1. UUID 记录：优先以服务端为准，避免本地缓存滞后导致测评结果、辅助检查缺项
        if (UUID_REGEX.test(editId)) {
          try {
            const serverRecord = await getClinicRecord(editId);
            if (serverRecord && !cancelled) {
              const localRecord: ClinicRecord = {
                id: serverRecord.id,
                recordNo: serverRecord.recordNo,
                visitDate: serverRecord.visitDate,
                department: serverRecord.department,
                departments: serverRecord.departments && serverRecord.departments.length > 0
                  ? serverRecord.departments
                  : serverRecord.department
                    ? [serverRecord.department]
                    : [],
                patientName: serverRecord.patientName,
                gender: serverRecord.gender,
                age: serverRecord.age,
                phone: serverRecord.phone,
                visitMethod: serverRecord.visitMethod || '',
                cooperation: serverRecord.cooperation || '',
                doctorName: (serverRecord as { doctorName?: string }).doctorName || getCurrentDoctorName('乐可'),
                occupation: serverRecord.occupation || '',
                education: serverRecord.education || '',
                ethnicity: serverRecord.ethnicity || '',
                nativePlace: serverRecord.nativePlace || '',
                address: serverRecord.address || '',
                chiefComplaint: serverRecord.chiefComplaint,
                presentIllness: serverRecord.presentIllness,
                pastHistory: serverRecord.pastHistory,
                personalHistory: serverRecord.personalHistory,
                familyHistory: serverRecord.familyHistory,
                physicalExam: {
                  consciousness: serverRecord.physicalExam?.consciousness ?? [],
                  consciousnessNotes: serverRecord.physicalExam?.consciousnessNotes ?? '',
                  orientation: serverRecord.physicalExam?.orientation ?? [],
                  orientationNotes: serverRecord.physicalExam?.orientationNotes ?? '',
                  perception: serverRecord.physicalExam?.perception ?? [],
                  perceptionNotes: serverRecord.physicalExam?.perceptionNotes ?? '',
                  thinking: serverRecord.physicalExam?.thinking ?? [],
                  thinkingNotes: serverRecord.physicalExam?.thinkingNotes ?? '',
                  emotion: serverRecord.physicalExam?.emotion ?? [],
                  emotionNotes: serverRecord.physicalExam?.emotionNotes ?? '',
                  cognition: serverRecord.physicalExam?.cognition ?? [],
                  cognitionNotes: serverRecord.physicalExam?.cognitionNotes ?? '',
                  behavior: serverRecord.physicalExam?.behavior ?? [],
                  behaviorNotes: serverRecord.physicalExam?.behaviorNotes ?? '',
                  general: serverRecord.physicalExam?.general ?? '',
                  notes: serverRecord.physicalExam?.notes ?? '',
                  customSpecialtyExams: Array.isArray((serverRecord.physicalExam as { customSpecialtyExams?: unknown })?.customSpecialtyExams)
                    ? ((serverRecord.physicalExam as { customSpecialtyExams: { id?: string; category?: string; name?: string; result?: string; examSite?: string; examPurpose?: string; clinicalDiagnosis?: string }[] }).customSpecialtyExams)
                        .filter((e) => e && e.name)
                        .map((e) => ({
                          id: e.id ?? `custom-se-${Math.random().toString(36).slice(2, 9)}`,
                          category: e.category ?? '',
                          name: e.name ?? '',
                          result: e.result ?? '',
                          examSite: e.examSite ?? '',
                          examPurpose: e.examPurpose ?? '',
                          clinicalDiagnosis: e.clinicalDiagnosis ?? '',
                        }))
                    : [],
                },
                auxiliaryExam: serverRecord.auxiliaryExam || '',
                auxiliaryExamScales: (serverRecord as { auxiliaryExamScales?: string[] })?.auxiliaryExamScales ?? [],
                scaleSelfKeys: readScaleSelfKeys(serverRecord as { scaleSelfKeys?: string[]; signatureHidden?: string[] }),
                auxiliaryExamSpecialtyExams: Array.isArray((serverRecord as { auxiliaryExamSpecialtyExams?: unknown })?.auxiliaryExamSpecialtyExams)
                  ? ((serverRecord as { auxiliaryExamSpecialtyExams: { id?: string; category?: string; name?: string; result?: string; examSite?: string; examPurpose?: string; clinicalDiagnosis?: string }[] }).auxiliaryExamSpecialtyExams)
                      .filter((e) => e && e.name)
                      .map((e) => ({
                        id: e.id ?? `aux-se-${Math.random().toString(36).slice(2, 9)}`,
                        category: e.category ?? '',
                        name: e.name ?? '',
                        result: e.result ?? '',
                        examSite: e.examSite ?? '',
                        examPurpose: e.examPurpose ?? '',
                        clinicalDiagnosis: e.clinicalDiagnosis ?? '',
                      }))
                  : [],
                diagnoses: (serverRecord.diagnoses || []).map((d) => ({
                  diseaseKey: d.diseaseKey,
                  episodeType: d.episodeType,
                  severity: d.severity,
                  subtype: d.subtype,
                  course: d.course,
                  specifiers: d.specifiers,
                  customName: d.customName || d.displayName,
                  customIcd10: d.customIcd10 ?? d.icd10,
                  isSuspected: d.isSuspected,
                })),
                prescriptions: (serverRecord.prescriptions || []).map((p) => ({
                  drugKey: p.drugKey,
                  customName: p.drugName,
                  form: p.form,
                  specLabel: p.specLabel,
                  manufacturer: p.manufacturer,
                  dosage: p.dosage || '',
                  dosageAmount: p.dosage,
                  frequency: p.frequency,
                  timing: p.timeOfDay,
                  route: p.route,
                  usage: p.usage,
                  durationDays: p.durationDays != null ? String(p.durationDays) : undefined,
                  quantity: p.quantity != null ? String(p.quantity) : undefined,
                  dosageMode: p.dosageMode,
                  morningDosage: p.morningDosage,
                  noonDosage: p.noonDosage,
                  eveningDosage: p.eveningDosage,
                  bedtimeDosage: p.bedtimeDosage,
                   frequencyPreset: p.frequencyPreset,
                   remark: p.remark || '',
                   duration: '',
                })),
                treatmentPlan: (serverRecord.treatmentPlan || []).map((t) => {
                  // 兜底推导 type：确保手术项正确识别
                  let itemType: TreatmentPlanItem['type'] = 'general';
                  if (t.type === 'surgery' || t.type === 'general' || t.type === 'assessment') {
                    itemType = t.type as TreatmentPlanItem['type'];
                  } else if (t.key && t.key.startsWith('surgery-')) {
                    itemType = 'surgery';
                  } else if (t.key === 'psychological-assessment') {
                    itemType = 'assessment';
                  }
                  const extra = t as { refused?: boolean; surgeryCode?: string; department?: string };
                  return {
                    key: t.key ?? '',
                    name: t.name ?? '',
                    details: t.details ?? '',
                    type: itemType,
                    surgeryDate: t.surgeryDate ?? '',
                    anesthesia: t.anesthesia ?? '',
                    surgeon: t.surgeon ?? '',
                    refused: Boolean(extra.refused),
                    surgeryCode: extra.surgeryCode ?? '',
                    department: extra.department ?? '',
                  };
                }),
                preliminaryDiagnoses: (serverRecord.preliminaryImpressions || []).map((p) => {
                  const dKey = p.diseaseKey || `cust:${crypto.randomUUID()}`;
                  const custom = isCustomDiagnosisKey(dKey);
                  return {
                    diseaseKey: dKey,
                    customName: custom ? (p.diseaseName || '') : undefined,
                    displayName: custom ? undefined : (p.diseaseName && p.diseaseName !== dKey ? p.diseaseName : undefined),
                    episodeType: p.episodeType,
                    severity: p.severity,
                    subtype: p.subtype,
                    course: p.course,
                    specifiers: Array.isArray(p.specifiers) ? p.specifiers : undefined,
                    customIcd10: p.customIcd10 ?? p.icd10,
                    isSuspected: p.suspected ?? false,
                  };
                }),
                 preliminaryImpressions: (serverRecord.preliminaryImpressions || []).map((p) => ({
                   diseaseKey: p.diseaseKey,
                   diseaseName: p.diseaseName || p.diseaseKey,
                   suspected: p.suspected ?? true,
                  })),
                 nonDrugTreatment: serverRecord.nonDrugTreatment || '',
                 healthEducation: serverRecord.healthEducation || '',
                 signatureHidden: serverRecord.signatureHidden || [],
                 createdAt: new Date(serverRecord.createdAt).getTime(),
              };
              // 从 auxiliaryExam 文本中解码心理测评量表（兼容后端无 auxiliaryExamScales 字段）
              if (localRecord.auxiliaryExamScales.length === 0 && localRecord.auxiliaryExam) {
                const decoded = decodeAuxExamScalesFromText(localRecord.auxiliaryExam);
                if (decoded.scaleKeys.length > 0) {
                  localRecord.auxiliaryExamScales = decoded.scaleKeys;
                  localRecord.auxiliaryExam = decoded.cleanedText;
                }
              }
              // 兼容迁移：旧病历中心理测评在 treatmentPlan 里，迁移到 auxiliaryExamScales
              if (localRecord.auxiliaryExamScales.length === 0) {
                const psychItem = localRecord.treatmentPlan.find(
                  (t) => t.key === 'psychological-assessment',
                );
                if (psychItem?.details) {
                  const keys = extractScaleKeysFromText(psychItem.details);
                  if (keys.length > 0) {
                    localRecord.auxiliaryExamScales = keys;
                  } else {
                    const parts = psychItem.details
                      .replace(/（扫码测评）/g, '')
                      .split(/[、,，]/)
                      .map((s) => s.trim())
                      .filter(Boolean);
                    localRecord.auxiliaryExamScales = parts;
                  }
                  localRecord.treatmentPlan = localRecord.treatmentPlan.filter(
                    (t) => t.key !== 'psychological-assessment',
                  );
                }
              }
              // 迁移：将旧 customSpecialtyExams 数据合并到辅助检查并清空
              const specMigrated = migrateSpecialtyExamsToAuxiliary(localRecord);
              localRecord.physicalExam = specMigrated.physicalExam;
              localRecord.auxiliaryExam = specMigrated.auxiliaryExam;
              localRecord.auxiliaryExamSpecialtyExams = specMigrated.auxiliaryExamSpecialtyExams;
              // 缓存到本地，方便后续离线查看
              saveRecord(localRecord);
              setRecord(localRecord);
              return;
            }
          } catch (err: unknown) {
            logger.error('从服务端加载病历失败', err);
          }
        }

        // 2. 服务端不可用或非 UUID：回落到本地缓存
        if (existing) {
          // 从 auxiliaryExam 文本中解码心理测评量表（兼容旧本地记录）
          if ((!existing.auxiliaryExamScales || existing.auxiliaryExamScales.length === 0) && existing.auxiliaryExam) {
            const decoded = decodeAuxExamScalesFromText(existing.auxiliaryExam);
            if (decoded.scaleKeys.length > 0) {
              existing.auxiliaryExamScales = decoded.scaleKeys;
              existing.auxiliaryExam = decoded.cleanedText;
            }
          }
          if (!cancelled) setRecord(existing);
          return;
        }
      }

      // 3. 没有可编辑记录，从待接诊信息创建新病历
      const pending = getPendingRegistration();
      if (!pending) {
        // 兜底：列表页/病历页点「重新编辑」时写入的会话快照。
        // 服务端详情接口临时不可用或本地缓存被清理时，仍能进入对应病历，
        // 绝不能静默跳回挂号页让用户误以为点错入口。
        if (editId) {
          try {
            const snapshotKey = `clinic:edit-snapshot:${editId}`;
            const snapshotRaw = window.sessionStorage.getItem(snapshotKey);
            if (snapshotRaw) {
              const snapshot = JSON.parse(snapshotRaw) as ClinicRecord;
              if (snapshot && snapshot.id) {
                window.sessionStorage.removeItem(snapshotKey);
                if (!cancelled) setRecord(snapshot);
                return;
              }
            }
          } catch {
            /* 快照解析失败时继续走错误提示 */
          }
        }
        if (!cancelled) {
          setLoadError('未能加载该病历：记录可能已被删除，或服务端暂时不可用。请返回病历列表重试。');
        }
        return;
      }
      if (!cancelled) {
        setRecord(createEmptyRecord(pending));
        clearPendingRegistration();
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [navigate, editId]);

  // 测评结果回填：编辑已有病历（UUID）时拉取已完成量表结果，写回辅助检查结果并隐藏扫码入口
  useEffect(() => {
    if (!editId || !UUID_REGEX.test(editId)) return;
    let cancelled = false;

    const fillResults = () => {
      const results = assessmentBackfillRef.current;
      if (cancelled || results.length === 0) return;
      setAuxExamChecked((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const r of results) {
          const sk = String(r.scaleKey || '').toLowerCase();
          if (!sk) continue;
          const itemKey = Object.keys(next).find((k) => k.toLowerCase() === `scale-${sk}`);
          if (!itemKey) continue;
          if (assessmentFilledRef.current.has(itemKey)) continue;
          const cur = next[itemKey];
          if (!cur?.checked) continue;
          if (String(cur.result || '').trim()) continue;
          const parts: string[] = [];
          if (r.totalScore !== undefined && r.totalScore !== null) parts.push(`${r.totalScore}分`);
          if (r.resultLevel) parts.push(r.resultLevel);
          const text = parts.join(' ');
          if (text) {
            next[itemKey] = { ...cur, result: text };
            assessmentFilledRef.current.add(itemKey);
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    };

    const load = () => {
      getAssessmentsByClinicRecordId(editId, true)
        .then((res) => {
          if (cancelled) return;
          assessmentBackfillRef.current = (res || []) as typeof assessmentBackfillRef.current;
          const reportMap: Record<string, string> = {};
          for (const r of res || []) {
            const parts: string[] = [];
            if (r.totalScore !== undefined && r.totalScore !== null) parts.push(`${r.totalScore}分`);
            if (r.resultLevel) parts.push(r.resultLevel);
            const text = parts.join(' ');
            if (!text) continue;
            if (r.scaleKey) reportMap[r.scaleKey.toLowerCase()] = text;
            if (r.scaleName) reportMap[r.scaleName.trim()] = text;
          }
          setScaleReportText(reportMap);
          fillResults();
        })
        .catch(() => undefined);
    };

    load();
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', load);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', load);
    };
  }, [editId]);

  // 辅助检查项加载完成后，把已拉到的测评结果再回填一次（避免时序竞争）
  useEffect(() => {
    if (assessmentBackfillRef.current.length === 0) return;
    setAuxExamChecked((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const r of assessmentBackfillRef.current) {
        const sk = String(r.scaleKey || '').toLowerCase();
        if (!sk) continue;
        const itemKey = Object.keys(next).find((k) => k.toLowerCase() === `scale-${sk}`);
        if (!itemKey) continue;
        if (assessmentFilledRef.current.has(itemKey)) continue;
        const cur = next[itemKey];
        if (!cur?.checked) continue;
        if (String(cur.result || '').trim()) continue;
        const parts: string[] = [];
        if (r.totalScore !== undefined && r.totalScore !== null) parts.push(`${r.totalScore}分`);
        if (r.resultLevel) parts.push(r.resultLevel);
        const text = parts.join(' ');
        if (text) {
          next[itemKey] = { ...cur, result: text };
          assessmentFilledRef.current.add(itemKey);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [auxExamChecked]);

  const updateField = (field: FieldKey, value: string) => {
    setRecord((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  // 字段级 AI 撰写按钮：网关未配置时不渲染；点击打开悬浮对话面板
  const aiFillButton = (field: FieldKey, label: string) => {
    if (!aiEnabled) return null;
    return (
      <button
        type="button"
        onClick={() => openAiPanel({ kind: 'field', key: field }, label)}
        title={`AI 对话撰写「${label}」`}
        className="flex-shrink-0 mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#1f4e79] bg-[#ebf8ff] border border-[#90cdf4] rounded-full hover:bg-[#dbeafe] hover:border-[#3182ce] transition-colors"
        style={{ lineHeight: 1.25 }}
      >
        <Brain size={11} />
        AI 撰写
      </button>
    );
  };

  // 体格检查嵌套字段的 AI 撰写按钮
  const physicalAiButton = (key: PhysicalExamStringField, label: string) => {
    if (!aiEnabled) return null;
    return (
      <button
        type="button"
        onClick={() => openAiPanel({ kind: 'physical', key }, label)}
        title={`AI 对话撰写「${label}」`}
        className="flex-shrink-0 mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#1f4e79] bg-[#ebf8ff] border border-[#90cdf4] rounded-full hover:bg-[#dbeafe] hover:border-[#3182ce] transition-colors"
        style={{ lineHeight: 1.25 }}
      >
        <Brain size={11} />
        AI 撰写
      </button>
    );
  };

  const openAiPanel = (target: AiWriteTarget, label: string) => {
    setAiPanel({ open: true, target, label });
  };

  // 悬浮面板病情上下文（仅供理解背景，禁止复述进正文）
  const aiPanelContext = (): string => {
    if (!record) return '';
    const lines = [
      `患者：${record.patientName || ''} ${record.gender || ''}${record.age != null ? ` ${record.age}岁` : ''} 科别：${record.department || ''}`,
      `主诉：${record.chiefComplaint || ''}`,
      `现病史：${record.presentIllness || ''}`,
      `既往史：${record.pastHistory || ''}`,
      `个人史：${record.personalHistory || ''}`,
      `家族史：${record.familyHistory || ''}`,
    ];
    return lines.filter((l) => !/：\s*$/.test(l)).join('\n');
  };

  // 各病历字段的定向撰写口径：避免 AI 把某字段写成其他章节或测评评估说明
  const FIELD_GUIDE: Record<string, string> = {
    chiefComplaint:
      '本字段为「主诉」：用一两句简明写出患者本次就诊最主要的症状或问题及其持续时间（20 字左右），不展开病史经过，不写诊治经过与伴随症状。',
    presentIllness:
      '本字段为「现病史」：必须把主诉展开成规范病程叙述，严禁照抄或同义改写主诉原句。按顺序写：①起病时间与起病形式（急性/亚急性/隐匿起病）；②诱因；③主要症状的具体表现（频次、强度、持续时间、昼夜变化）及演变过程；④伴随症状（睡眠、饮食、体重、情绪、兴趣、精力、注意力、行为、躯体不适等）；⑤严重程度及对社会功能（学习、工作、人际）的影响；⑥院外诊治经过（就诊机构、检查、用药名称与剂量、疗效与不良反应）；⑦发病以来一般情况。不少于 150 字，时间线清楚，与主诉不得出现完全相同的句子。',
    pastHistory:
      '本字段为「既往史」：只记录患者本次明确提供的既往躯体疾病、手术外伤、药物/食物过敏、传染病史及烟酒嗜好。未提供相关信息时写“未提供”，不得默认写“否认”，不得编造任何既往病史。',
    personalHistory:
      '本字段为「个人史」：只记录患者明确提供的生活作息、学习/工作、人际交往、性格特征、烟酒嗜好及月经史。未提供相关信息时写“未提供”，不得默认套用“否认”或通用模板。',
    familyHistory:
      '本字段为「家族史」：只记录患者明确提供的直系亲属精神疾病、重大躯体疾病或遗传病史。未提供相关信息时写“未提供”，不得默认写“否认”，不得编造家族史。',
    auxiliaryExam:
      '本字段为「辅助检查」：只记录已完成的化验、影像、量表等检查结果；尚未完成的检查不得编造结果或结论。',
    nonDrugTreatment:
      '本字段为「非药物治疗/其他建议」：只写非药物干预措施，如心理治疗/心理咨询、认知行为治疗、放松训练、规律作息、运动、生活方式调整、家庭与社会支持等；不要写成心理测评的评估流程、环境安排、家长沟通步骤或评估注意事项。',
    healthEducation:
      '本字段为「健康宣教」：只写面向患者及家属的健康指导，如用药注意事项、情绪与压力管理、作息饮食、复诊指征与随访安排；不要复述诊断结论或检查结果。',
    general:
      '本字段为「体格检查·一般情况」：只记录生命体征与一般状态，按“体温：待查；脉搏：待查；呼吸：待查；血压：待查；神志：待查；精神、营养、发育、体型及查体合作情况：待查”的格式书写。没有实测的体温、脉搏、呼吸、血压一律写“待查”，不得编造数值；严禁把主诉、现病史、症状、情绪、睡眠、饮食、既往史等病史内容写进本字段。',
    notes:
      '本字段为「体格检查·补充说明」：只补充查体阳性发现或需说明的查体情况，不写主诉、现病史、症状经过、诊断或治疗建议。',
  };

  // “一般情况”与三项“未采集”病史的口径归一化见 utils/clinic-field-normalize

  // 体格检查各分组“补充说明”字段：只允许记录该组查体所见
  const physicalNotesGuide = (key: string): string => {
    if (key === 'general') return FIELD_GUIDE.general;
    if (key === 'notes') return FIELD_GUIDE.notes;
    if (key.endsWith('Notes')) {
      return '本字段为体格检查某一分组的「补充说明」：只写该分组查体所见（如意识、定向力、感知、思维、情感、认知、行为的具体表现），不写主诉、现病史、症状经过、诊断或治疗建议；未查及阳性体征时写“未见明显异常”。';
    }
    return '';
  };

  const currentFieldKey =
    aiPanel.target.kind === 'field' ? aiPanel.target.key : '';
  const fieldGuide = currentFieldKey
    ? (aiPanel.target.kind === 'physical'
        ? physicalNotesGuide(currentFieldKey)
        : FIELD_GUIDE[currentFieldKey] ?? '')
    : '';
  const aiPanelSystem =
    '你是精神科门诊病历书写助理。只围绕当前指定的那一个字段撰写病历正文，不要分节，不要输出“会诊意见、病情摘要、会诊目的、会诊所见、建议与处理意见”等其他章节或字段标题；用规范、简洁的病历书面语，信息不足处留简短占位，不得编造具体检查数值、既往病史或诊断；叙事只用“患者”指代，不要写出姓名、性别、年龄、床号、科室、编号或诊断全称。生成依据仅限本轮对话内容与系统提供的历史病历；患者未主动提及的检查项目（如心理量表检查）、用药、诊断或检查结论，一律不得自行添加。' +
    '排版用纯文本分行：不要使用 Markdown（#、**、`、表格），每行开头不要加“-”“*”“•”“·”等列表符号，需要分条时用“1. 2. 3.”或“目标：/措施：”这类中文小标题另起一行。' +
    '严禁把上下文里已有的“主诉”原句整句搬进当前字段：写现病史时须扩写为起病—演变—伴随症状—诊治经过—目前状况的完整病程（不少于 150 字），写其他字段时也不得重复主诉或现病史原句；医师只给了一句主诉时，要按精神科病历书写规范补全病程结构，只补结构不编造具体检查数值。' +
    (fieldGuide ? `\n${fieldGuide}` : '') +
    `\n当前只撰写「${aiPanel.label}」这一字段，不要涉及其他字段内容。`;

  const insertAiPanelReply = (text: string) => {
    if (!record) return;
    let masked = sanitizeNarrativeIdentity(text, {
      name: record.patientName,
      gender: record.gender,
      age: record.age,
      department: record.department,
    });
    if (aiPanel.target.kind === 'physical') {
      let nextText = masked;
      // “一般情况”只允许生命体征与一般状态。模型若把主诉/症状写进来，先按句剔除
      // 病史句；剩下不足两项生命体征时整体回退标准待查模板，绝不把病史混入查体。
      if (aiPanel.target.key === 'general') {
        const general = normalizeGeneralConditionText(nextText);
        nextText = general.text;
        if (general.fellBack) {
          toast.info('一般情况已按生命体征模板回填，请补测体温、脉搏、呼吸、血压');
        } else if (general.droppedHistory) {
          toast.info('已剔除“一般情况”中混入的症状描述，仅保留生命体征');
        }
      }
      updatePhysicalExam(aiPanel.target.key as PhysicalExamStringField, nextText);
    } else {
      // 既往史/个人史/家族史没有采集到信息时，模型常偷懒写“否认/无/未提及”。
      // 这种默认结论不是患者提供的病史，统一改成“未提供”，避免三个字段都变成否认。
      const historyFieldKeys = ['pastHistory', 'personalHistory', 'familyHistory'];
      // 字段级 AI 也必须严格分栏：即使模型把五段病史整段返回，也只把当前字段那一段写入
      const HISTORY_FIELD_LABELS: Record<string, string[]> = {
        chiefComplaint: ['主诉'],
        presentIllness: ['现病史'],
        pastHistory: ['既往史', '既往病史'],
        personalHistory: ['个人史'],
        familyHistory: ['家族史'],
      };
      const currentLabels = HISTORY_FIELD_LABELS[aiPanel.target.key];
      if (currentLabels) {
        const allLabels = '主诉|现病史|既往史|既往病史|个人史|家族史|总结|建议|处理意见|注意事项|隐私保护|健康宣教|诊疗建议';
        const sectionRe = new RegExp(`^[ \\t]*(?:[0-9]+[.、)）]\\s*)?(${allLabels})\\s*[:：][ \\t]*(.*)$`, 'gm');
        const matches = [...masked.matchAll(sectionRe)];
        const hit = matches.find((m) => currentLabels.includes(m[1]));
        if (hit) {
          const start = (hit.index ?? 0) + hit[0].length;
          const next = matches.find((m) => (m.index ?? 0) > (hit.index ?? 0));
          const body = `${hit[2] || ''}\n${masked.slice(start, next?.index ?? masked.length)}`.trim();
          masked = body || (hit[2] || '').trim();
        } else {
          masked = masked
            .replace(new RegExp(`^\\s*(?:[0-9]+[.、)）]\\s*)?(${currentLabels.join('|')})\\s*[:：]\\s*`), '')
            .trim();
        }
        const cutRe = new RegExp(`(?:^|\\r?\\n|[。；;])\\s*(?:[0-9]+[.、)）]\\s*)?(${allLabels})\\s*[:：]`);
        const cut = cutRe.exec(masked);
        if (cut) {
          const delimiter = cut[0][0];
          masked = masked.slice(0, cut.index + (/[。；;]/.test(delimiter) ? 1 : 0)).trim();
        }
        if (aiPanel.target.key === 'chiefComplaint') {
          masked = masked.split(/\r?\n/)[0].trim();
          const end = masked.search(/[。！？!?]/);
          if (end >= 0) masked = masked.slice(0, end + 1).trim();
        }
      }
      // 分栏之后再判“只写了阴性结论”：未采集到的病史不落“否认/未提及”，统一“未提供”
      if (historyFieldKeys.includes(aiPanel.target.key)) {
        masked = normalizeUncollectedHistory(masked);
      }
      // 现病史照抄主诉的拦截提示：只提示不拦截，避免把医师已写内容吞掉
      if (aiPanel.target.key === 'presentIllness') {
        const squeeze = (v: string) => v.replace(/[。；;、，,\s]/g, '');
        const chief = squeeze(String(record.chiefComplaint || ''));
        const cur = squeeze(masked);
        if (chief && cur && (cur === chief || (cur.includes(chief) && cur.length < chief.length + 25))) {
          toast.warning('AI 返回的现病史几乎照抄主诉，已保留内容，请补充起病—演变—诊治经过');
        }
      }
      updateField(aiPanel.target.key, masked);
    }
  };
  const handleAiFill = async (field: FieldKey, label: string) => {
    if (!record || aiBusyField) return;
    setAiBusyField(field);
    try {
      const draft = String(record[field] ?? '');
      const text = await generateDocText({
        docType: 'clinic-field',
        docTitle: '门诊病历',
        patient: {
          name: record.patientName,
          gender: record.gender,
          age: record.age,
          department: record.department,
        } as never,
        draft,
        fieldLabel: label,
        instruction: `请只撰写「${label}」这一字段的门诊病历内容，不要撰写主诉/现病史/既往史等其他字段，不要输出章节标题或会诊意见式结构。${field === 'presentIllness' ? '现病史必须扩写为起病时间与形式、诱因、症状表现与演变、伴随症状、严重程度与功能影响、院外诊治经过、发病以来一般情况的完整病程，不少于150字，严禁照抄主诉原句。' : ''}`,
      });
      if (text && text.trim()) {
        updateField(field, text);
      } else {
        toast.error('AI 未返回内容');
      }
    } catch (err) {
      logger.error('AI 撰写失败', err);
      toast.error(err instanceof Error ? err.message : 'AI 生成失败，请检查本地模型是否启动');
    } finally {
      setAiBusyField(null);
    }
  };

  // 本地量表库按中文名/别名/缩写匹配 key：AI 只返名称，命中才勾选，未命中不写入。
  // 与气泡展示共用 matchScaleKeysCore，保证候选弹窗与气泡命中集一致。
  const matchScaleKeys = (tokens: string[], haystack?: string): string[] =>
    matchScaleKeysCore(tokens, haystack);

  // 把匹配到的量表 key 合并进已勾选清单（保留既有结果/用途填写）
  const applyMatchedScales = (keys: string[]) => {
    const existing = Object.entries(auxExamChecked)
      .filter(([k, v]) => k.startsWith('scale-') && v?.checked)
      .map(([k]) => k.slice('scale-'.length));
    const merged = [...new Set([...existing, ...keys])];
    const nextChecked = { ...auxExamChecked };
    for (const k of Object.keys(nextChecked)) {
      if (k.startsWith('scale-')) delete nextChecked[k];
    }
    for (const scaleKey of merged) {
      const old = auxExamChecked[`scale-${scaleKey}`];
      nextChecked[`scale-${scaleKey}`] = {
        checked: true,
        result: old?.result || '',
        examSite: old?.examSite || '',
        clinicalPurpose: old?.clinicalPurpose || '',
        clinicalDiagnosis: old?.clinicalDiagnosis || '',
      };
    }
    setAuxExamChecked(nextChecked);
    debouncedSyncAuxToRecord(nextChecked, auxExamOther, customExamNames);
    setAssessmentDraft(merged);
  };

  // 量表 AI 对话面板：把 AI 回复解析为量表并加入已选清单
  const handleScaleAiInsert = (text: string) => {
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let tokens: string[] = [];
    try {
      const obj = JSON.parse(cleaned) as { scales?: unknown };
      tokens = Array.isArray(obj?.scales) ? obj.scales.map(String) : [];
    } catch {
      tokens = cleaned
        .split(/[,，、;；\n]|\s+/)
        .map((s) => s.replace(/["“”\[\]{}\s]/g, '').trim())
        .filter((s) => s.length >= 2 && s.length <= 20);
    }
    // 括号内的拉丁缩写（如 "（WISC-V）"）作为补充 token，避免被括号剥离规则丢掉
    for (const m of cleaned.matchAll(/[（(]([A-Za-z0-9][A-Za-z0-9\-/ ]{1,20})[）)]/g)) {
      if (m[1]) tokens.push(m[1]);
    }
    const keys = matchScaleKeys(tokens, cleaned);
    if (keys.length === 0) {
      toast.info('AI 回复未在本地量表库匹配到量表，请在列表中勾选');
      openAssessmentDialog();
      return;
    }
    const items = keys.map((k) => {
      const sc = SCALE_LIST_FOR_EXAM.find((s) => s.key === k);
      return { key: k, label: sc?.name || k, meta: (sc?.aliases || [])[0] };
    });
    // 统计未能在本地库命中的推荐项，明确提示已忽略，避免与弹窗勾选数量产生误解
    const normT = (s: string) => String(s || '').toLowerCase().replace(/[\s\-_/（）().、:：]/g, '');
    const matchedNames = new Set(
      keys.flatMap((k) => {
        const sc = SCALE_LIST_FOR_EXAM.find((x) => x.key === k);
        return [sc?.name, ...(sc?.aliases || [])].filter(Boolean).map(normT);
      }),
    );
    const unmatchedCount = [...new Set(tokens.map(normT).filter(Boolean))].filter((t) => !matchedNames.has(t)).length;
    if (unmatchedCount > 0) toast.info(`已忽略 ${unmatchedCount} 个不在本地量表库的推荐项`);
    openAiCandidates('scale', 'AI 推荐量表（勾选后插入）', items);
  };

  // 药物 AI 对话：把回复中的药物名匹配到本地药物库 key（在整段文本上做药名子串包含）
  const matchDrugKeys = (text: string): string[] => {
    const hay = text.toLowerCase();
    if (!hay) return [];
    const keys: string[] = [];
    for (const m of Object.values(medications)) {
      const names = [m.genericName, m.englishName, ...m.brandNames].map((s) =>
        String(s || '').toLowerCase(),
      );
      if (names.some((n) => n && hay.includes(n))) keys.push(m.key);
    }
    for (const g of GENERAL_MEDICATIONS) {
      const names = [g.name, ...(g.aliases ?? [])].map((s) => String(s || '').toLowerCase());
      if (names.some((n) => n && hay.includes(n))) keys.push(g.key);
    }
    return [...new Set(keys)];
  };

  // 药物 AI 对话面板：把 AI 回复解析为药物（含剂量/频次/用法/疗程）并加入处方（走既有规格确认/直加链路）
  const handleDrugAiInsert = (text: string) => {
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    // 1) 优先解析结构化输出：{"drugs":[{"name":"舍曲林","dose":"50mg","frequency":"每日1次","usage":"口服","days":14}]}
    const parsed: Array<{ name: string; draft: AiDrugDoseDraft }> = [];
    const pushDraft = (name: unknown, raw: Record<string, unknown>) => {
      const n = String(name ?? '').trim();
      if (!n) return;
      const pick = (...keys: string[]) => {
        for (const k of keys) {
          const v = raw[k];
          if (typeof v === 'string' || typeof v === 'number') {
            const t = String(v).trim();
            if (t) return t;
          }
        }
        return undefined;
      };
      parsed.push({
        name: n,
        draft: {
          dose: pick('dose', 'dosage', 'doseText', 'singleDose', '剂量', '单次剂量', '用法用量'),
          frequency: pick('frequency', 'freq', 'frequencyText', 'frequencyPreset', '频次', '给药频次', '服药频次'),
          usage: pick('usage', 'route', 'administration', '用法', '给药途径', '途径'),
          days: pick('days', 'duration', 'durationDays', 'course', '疗程', '天数', '用药天数'),
          quantity: pick('quantity', 'amount', 'count', '数量', '盒数'),
          remark: pick('remark', 'note', 'notes', 'precaution', 'caution', 'attention', '备注', '用药备注', '注意事项', '用药说明'),
        },
      });
    };
    try {
      const obj = JSON.parse(cleaned) as unknown;
      const list = Array.isArray(obj)
        ? obj
        : obj && typeof obj === 'object'
          ? ((obj as Record<string, unknown>).drugs
            ?? (obj as Record<string, unknown>).medications
            ?? (obj as Record<string, unknown>).药物)
          : null;
      const arr = Array.isArray(list) ? list : list && typeof list === 'object' ? [list] : [];
      for (const it of arr) {
        if (typeof it === 'string') pushDraft(it, {});
        else if (it && typeof it === 'object') {
          const o = it as Record<string, unknown>;
          pushDraft(o.name ?? o.drugName ?? o.genericName ?? o.药物 ?? o.药品名称, o);
        }
      }
    } catch {
      /* 非 JSON，走纯文本匹配 */
    }

    // 2) 逐个药名匹配本地药物库；纯文本回复则整段匹配
    const medMap = new Map(Object.entries(medications));
    const genMap = new Map(GENERAL_MEDICATIONS.map((g) => [g.key, g]));
    const resolved: Array<{ key: string; draft: AiDrugDoseDraft; displayName?: string }> = [];
    const seen = new Set<string>();
    const takeKeys = (name: string, draft: AiDrugDoseDraft) => {
      for (const k of matchDrugKeys(name)) {
        if (seen.has(k)) continue;
        seen.add(k);
        resolved.push({ key: k, draft, displayName: name });
      }
    };
    if (parsed.length > 0) {
      for (const p of parsed) takeKeys(p.name, p.draft);
    } else {
      const keys = matchDrugKeys(cleaned);
      if (keys.length === 0) {
        try {
          const obj = JSON.parse(cleaned) as { drugs?: unknown };
          const tokens = Array.isArray(obj?.drugs) ? obj.drugs.map(String) : [];
          for (const k of matchDrugKeys(tokens.join(' '))) {
            if (!seen.has(k)) { seen.add(k); resolved.push({ key: k, draft: {} }); }
          }
        } catch {
          /* 忽略 */
        }
      } else {
        for (const k of keys) resolved.push({ key: k, draft: {} });
      }
    }
    if (resolved.length === 0) {
      toast.info('AI 回复未在本地药物库匹配到药物');
      return;
    }

    // 2.5) 兜底：AI 把备注写成整段“用药备注：1. …；2. …”时，按药名把每句挂到对应药物，随勾选写入处方备注
    const remarkMatch = cleaned.match(/(?:用药备注|用药说明|注意事项|备注)\s*[:：]\s*([\s\S]+)$/);
    if (remarkMatch) {
      const segments = remarkMatch[1]
        .split(/\n|(?=\d+\s*[.、)）])|；|;/)
        .map((s) => s.replace(/^\s*\d+\s*[.、)）]\s*/, '').replace(/[；;，,\s]+$/, '').trim())
        .filter((s) => s.length >= 2);
      for (const seg of segments) {
        const hitKeys = matchDrugKeys(seg);
        const targets = hitKeys.length > 0
          ? resolved.filter((r) => hitKeys.includes(r.key))
          : resolved.length === 1 ? resolved : [];
        for (const t of targets) {
          if (!t.draft.remark) t.draft.remark = seg;
        }
      }
    }

    // 3) 记下每味药的用法草稿，待勾选加入处方时回填；同时按剂量选好规格与厂家
    const nextDose: Record<string, AiDrugDoseDraft> = {};
    const nextLabels: Record<string, string> = {};
    const items = resolved.map(({ key: k, draft, displayName }) => {
      const m = medMap.get(k);
      const g = genMap.get(k);
      // 优先中文通用名；本地库无记录时回退 AI 原文药名，最后才用内部 key，避免候选只显示英文 ID
      const label = m?.genericName || g?.name || displayName || k;
      nextLabels[k] = label;
      const libDef = findDrugDefaults([label, k]);
      const specChoices = getMedicationForms(k).flatMap((form) => getMedicationSpecs(k, form));
      const doseText = draft.dose || libDef?.dosage || '';
      const chosen = pickSpecByDose(specChoices, doseText);
      if (chosen) {
        draft.specification = chosen.label;
        draft.manufacturer = chosen.manufacturers[0] || '';
      }
      nextDose[label] = draft;
      nextDose[k] = draft;
      const usageBits = [draft.dose || libDef?.dosage, draft.frequency || libDef?.frequency, draft.usage || libDef?.usage, draft.days ? `${draft.days}天` : '']
        .filter(Boolean)
        .join(' · ');
      const specBits = [chosen?.label ? `规格：${chosen.label}` : '', chosen?.manufacturers[0] ? `厂家：${chosen.manufacturers[0]}` : '']
        .filter(Boolean)
        .join(' ｜ ');
      return {
        key: k,
        label,
        meta: [specBits, usageBits].filter(Boolean).join(' ｜ ') || undefined,
      };
    });
    aiDrugDoseRef.current = nextDose;
    aiDrugLabelRef.current = nextLabels;
    openAiCandidates('drug', 'AI 推荐药物（勾选后加入处方，剂量频次自动带出）', items);
  };

  // 诊断 AI 对话：从回复中提取诊断短语，匹配本地诊断库（精神科组合 + 全科 + ICD 编码库）
  const extractDiagTokens = (text: string): string[] => {
    let raw: string[] = [];
    try {
      const o = JSON.parse(text) as { diagnoses?: unknown };
      if (Array.isArray(o?.diagnoses)) raw = o.diagnoses.map(String);
    } catch {
      /* 非 JSON 忽略 */
    }
    if (raw.length === 0) {
      raw = text
        .split(/[,，、;；\n（）()]/)
        .map((s) => s.replace(/["“”\[\]{}\s。，、；;：:？?！!·]/g, '').trim());
    }
    // 去掉括号内中文注释（如"PHQ-9（抑郁筛查）"→"PHQ-9"）
    raw = raw.map((s) =>
      s
        .replace(/[（(][^）)]*[）)]/g, '')
        .replace(/^\s*\d+\s*[.、)）]\s*/, '') // 去掉列表编号，如 "1. 抑郁发作"
        .trim(),
    );
    return raw.map((s) => s.toLowerCase()).filter((s) => s.length >= 2 && s.length <= 15);
  };

  const matchDiagnosisEntries = (text: string) => {
    const tokens = extractDiagTokens(text);
    type Hit = { kind: 'combo' | 'icd'; key: string; name: string; icd10?: string; icd11?: string };
    const exact: Hit[] = [];
    const loose: Hit[] = [];
    const seen = new Set<string>();
    const push = (bucket: Hit[], kind: Hit['kind'], key: string, name: string, icd10?: string, icd11?: string) => {
      if (seen.has(key)) return;
      seen.add(key);
      bucket.push({ kind, key, name, icd10, icd11 });
    };
    // 归一化：小写并去除空格/标点/括号/横杠等，避免“双相 I 型障碍”与“双相I型障碍”因空格漏匹配
    const norm = (s: string) =>
      s.toLowerCase().replace(/[\s\-_/()（）\[\]{}.,，、;；:：?？!！·'"“”]/g, '');
    const normTokens = tokens.map(norm).filter(Boolean);
    const normHay = norm(text);
    for (const d of allSearchableDiagnoses) {
      const names = [d.name, ...(d.aliases ?? [])].map((s) => norm(String(s || '')));
      let score = 0;
      for (const t of normTokens) {
        if (!t) continue;
        const shortCn = /^[\u4e00-\u9fa5]{1,2}$/.test(t);
        for (const n of names) {
          if (!n) continue;
          if (n === t) score = Math.max(score, 3);
          // 短中文碎片（如"男性"）只做精确匹配，避免被诊断名宽泛包含而误命中
          else if (!shortCn && (n.includes(t) || t.includes(n))) score = Math.max(score, 1);
        }
      }
      // 整段叙述兜底：AI 回复未按标点拆成独立诊断短语时，长中文诊断名在整段文本中出现即纳入候选；
      // 短名/纯拉丁名仍只走 token 精确路径，防止宽泛误命中。候选先经弹窗勾选，不直接回填。
      if (score === 0) {
        for (const n of names) {
          if (!n || n.length < 3 || !/[\u4e00-\u9fa5]/.test(n)) continue;
          if (normHay.includes(n)) {
            score = Math.max(score, 1);
            break;
          }
        }
      }
      if (score === 3) push(exact, 'combo', d.key, d.name, d.icd10, d.icd11);
      else if (score === 1) push(loose, 'combo', d.key, d.name, d.icd10, d.icd11);
    }
    const comboHits = exact.length > 0 ? exact : loose;
    const icdHits = searchIcdGrouped(text.trim(), { limit: 20, version: 'all' });
    for (const e of icdHits) {
      const dup = comboHits.some(
        (h) => h.name === e.name || (e.icd10Code && h.icd10 === e.icd10Code),
      );
      if (dup) continue;
      push(comboHits, 'icd', e.key, e.name, e.icd10Code, e.icd11Code);
    }
    return comboHits.slice(0, 3);
  };

  // 诊断 AI 对话面板：把 AI 回复解析为诊断并加入（combo 走分型弹窗，ICD 走双码直加）
  const handleDiagnosisAiInsert = (text: string) => {
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let hits = matchDiagnosisEntries(cleaned);
    if (hits.length === 0) {
      try {
        const obj = JSON.parse(cleaned) as { diagnoses?: unknown };
        const tokens = Array.isArray(obj?.diagnoses) ? obj.diagnoses.map(String) : [];
        hits = matchDiagnosisEntries(tokens.join(' '));
      } catch {
        /* 非 JSON 忽略 */
      }
    }
    if (hits.length === 0) {
      toast.info('AI 回复未在本地诊断库匹配到诊断');
      return;
    }
    const items = hits.map((h) => ({
      key: h.key,
      label: h.name,
      meta: h.icd10 || h.icd11 || (h.kind === 'icd' ? 'ICD' : '组合诊断'),
      payload: h,
    }));
    openAiCandidates('diagnosis', 'AI 推荐诊断（勾选后加入）', items);
  };

  // 手术/操作 AI 对话面板：解析回复中的手术项目，匹配本地手术库后加入治疗计划
  const handleSurgeryAiInsert = async (text: string) => {
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let tokens: string[] = [];
    let parsedJson = false;
    try {
      const obj = JSON.parse(cleaned) as { surgeries?: unknown };
      if (Array.isArray(obj?.surgeries)) {
        tokens = obj.surgeries.map(String);
        parsedJson = true;
      }
    } catch {
      /* 非严格 JSON 按列表文本解析 */
    }
    if (tokens.length === 0 && !parsedJson) {
      const body = cleaned
        .replace(/^\s*[{\[]?\s*["']?surgeries["']?\s*[:：]?/i, '')
        .replace(/[}\]"']/g, '')
        .trim();
      tokens = body
        .split(/[、,，;；\n]+/)
        .map((s) =>
          s
            .replace(/^[\s\d.\-*•)）]+/, '')
            .replace(/^[a-z]+[\s:：]+/i, '')
            .replace(/[。.]$/, '')
            .trim(),
        )
        .filter((s) => s.length >= 2 && s.length <= 30);
    }
    if (tokens.length === 0 && !parsedJson) tokens = extractDiagTokens(cleaned);
    const NON_SURGICAL_TOKEN =
      /(血常规|尿常规|便常规|生化|化验|检验|抽血|采血|血液检查|尿液检查|心电图|超声|B超|彩超|CT|MRI|磁共振|X线|胸片|摄片|量表|测评|问卷|药品|药物|口服|静脉滴注|静滴|肌注|皮下注射|护理|宣教|治疗|心理|疏导|矫正|康复|咨询|教育|支持|干预|随访|管理|评估|住院|保健|调养)/i;
    const SURGICAL_HINT =
      /(术|镜|操作|切除|吻合|引流|置管|穿刺|移植|修复|重建|造口|减压|解压|固定|缝合|清创|探查|离断|结扎|植入|取出|拔除|扩张|成形|造影|消融|电休克|rTMS|MECT)/i;
    tokens = tokens.filter((t) => {
      const s = String(t || '').trim();
      if (!s) return false;
      // 纯英文键名/占位词（surgeries、items 等）不能当术式名
      if (/^[a-z][a-z0-9_\s-]*$/i.test(s) && !/^(MECT|rTMS|ECT|TMS|DBS|VNS)$/i.test(s)) return false;
      return !(NON_SURGICAL_TOKEN.test(s) && !SURGICAL_HINT.test(s));
    });
    if (tokens.length === 0) {
      toast.info('AI 回复里没有可加入的手术/操作项目');
      return;
    }
    if (tokens.length === 0 || !record) return;
    try {
      const data = await loadSurgeryData('icd9cm3');
      const hits: SurgeryEntry[] = [];
      const genericHits: SurgeryEntry[] = [];
      const seen = new Set<string>();
      const seenNames = new Set<string>();
      const MAX_PER_TOKEN = 2;
      let genericSeq = 0;
      for (const t of tokens) {
        // 常见口语简称补一层同义扩展，避免“脊髓刺激”匹配不到“脊髓神经刺激器”
        const variants = [t];
        if (/脊髓.*刺激/.test(t)) variants.push('脊髓神经刺激');
        if (/脑.*刺激/.test(t)) variants.push('脑深部刺激');
        let tokenHitCount = 0;
        for (const q of variants) {
          const found = searchSurgeries(data, q, 8);
          for (const f of found) {
            if (tokenHitCount >= MAX_PER_TOKEN) break;
            const nameKey = (f.name || '').replace(/\[[^\]]*\]|\([^)]*\)/g, '').trim();
            // “脊髓刺激”等推荐不应把“去除刺激器”一并带出；只有医生明确要求去除时才保留
            if (!/去除|移除|取出|拔除|拆除/.test(t) && /^去除|^移除|^取出|^拔除|^拆除/.test(nameKey)) continue;
            if (seen.has(f.code) || (nameKey && seenNames.has(nameKey))) continue;
            seen.add(f.code);
            if (nameKey) seenNames.add(nameKey);
            hits.push(f);
            tokenHitCount += 1;
          }
          if (tokenHitCount >= MAX_PER_TOKEN) break;
        }
        // 每个 AI 生成的术式至少保留一个可勾选条目：本地库无精确命中时，保留医生原文作为通用术式
        if (tokenHitCount === 0 && t.length >= 2) {
          genericSeq += 1;
          const genericName = t
            .replace(/^(?:手术|操作)\s*[:：]\s*/, '')
            .replace(/[。；;]+$/, '')
            .trim();
          const code = `GEN-SURG-${genericSeq}`;
          if (!seen.has(code) && genericName) {
            seen.add(code);
            genericHits.push({
              code,
              name: genericName,
              system: 'icd9cm3',
              category: '通用术式',
            });
          }
        }
      }
      // 兜底：回复为整段叙述时，按库名是否出现在文本中匹配
      if (hits.length === 0 && genericHits.length === 0) {
        const hay = cleaned.toLowerCase();
        for (const item of data) {
          if (item.name && hay.includes(item.name.toLowerCase())) {
            hits.push(item);
            if (hits.length >= 6) break;
          }
        }
      }
      // 剔除 ICD 兜底类目（名称为“其他/未特指”等泛称），避免短 token 宽泛带出无关残项
      const GENERIC_SURGERY = /^(其他|其他部位|其他的|未特指|其他手术|其他操作|其他内镜|其他诊断性)/;
      const filtered = hits.filter((h) => {
        const n = (h.name || '').trim();
        if (n.length <= 4 && GENERIC_SURGERY.test(n)) return false;
        return true;
      });
      const allHits = [...filtered, ...genericHits];
      if (allHits.length === 0) {
        toast.info('AI 回复未解析到可加入的手术/操作项目');
        return;
      }
      const items = allHits.map((h) => ({
        key: h.code,
        label: h.name,
        meta: h.category === '通用术式' ? '通用术式' : h.code,
        payload: h,
      }));
      openAiCandidates('surgery', 'AI 推荐手术/操作（勾选后加入）', items);
    } catch (err) {
      logger.warn('AI 手术推荐回填失败', err);
      toast.error('手术项目加载失败，请稍后再试');
    }
  };

  // 治疗计划 AI 对话：只允许命中固定治疗项目清单，先弹候选勾选再写入
  const handleTreatmentAiInsert = (text: string) => {    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let tokens: string[] = [];
    let parsedJson = false;
    try {
      const obj = JSON.parse(cleaned) as { treatments?: unknown };
      if (Array.isArray(obj?.treatments)) {
        tokens = obj.treatments.map(String);
        parsedJson = true;
      }
    } catch {
      /* 非 JSON 时走整段文本兜底 */
    }
    if (tokens.length === 0 && !parsedJson) tokens = extractDiagTokens(cleaned);
    /* AI 回复里带了具体药品（如“富马酸喹硫平片 200mg qn”）时，药品行不能当治疗项目落项：
       药品抽出去走「药品候选」开处方，剩余项目才进治疗计划。 */
    const looksLikeDrug = (raw: string) =>
      matchDrugKeys(raw).length > 0 || /\d+(?:\.\d+)?\s*(?:mg|g|ml|μg|ug|片|粒|支)\b/i.test(raw);
    const norm = (s: string) =>
      String(s || '')
        .toLowerCase()
        .replace(/[\s\-_/（）().、:：+]/g, '');
    const tokenNorms = tokens.map(norm).filter(Boolean);
    const options = TREATMENT_PLAN_OPTIONS.filter((opt) => opt.key !== 'psychological-assessment');
    const hit = options.filter((opt) => {
      const n = norm(opt.name);
      const k = norm(opt.key);
      return tokenNorms.some(
        (t) => t === n || t === k || (t.length >= 4 && (n.includes(t) || t.includes(n))),
      );
    });
    // 固定清单外的推荐项（如“康复训练”“危机干预”）按自定义治疗/处理自动落项，不再整条丢弃
    const matchedNorms = new Set<string>();
    for (const opt of hit) {
      matchedNorms.add(norm(opt.name));
      matchedNorms.add(norm(opt.key));
    }
    const customNames: string[] = [];
    for (const raw of tokens) {
      if (looksLikeDrug(String(raw || ''))) continue;
      const name = String(raw || '')
        .replace(/^[\s\d.\-*•)）]+/, '')
        .replace(/^(?:治疗计划|处理方案|治疗方案)\s*[:：]\s*/, '')
        .replace(/[。；;，,、]+$/, '')
        .trim();
      const n = norm(name);
      if (!n || name.length < 2 || name.length > 30) continue;
      if (/^[a-z][a-z0-9_\s-]*$/i.test(name)) continue;
      if (
        [...matchedNorms].some(
          (m) => m === n || (n.length >= 4 && (m.includes(n) || n.includes(m))),
        )
      )
        continue;
      if (customNames.some((c) => norm(c) === n)) continue;
      customNames.push(name);
    }
    const items = [
      ...hit.map((opt) => ({ key: opt.key, label: opt.name, payload: opt })),
      ...customNames.map((name, i) => ({
        key: `custom-treatment-ai-${i}-${norm(name).slice(0, 12)}`,
        label: name,
        meta: '自定义',
        payload: { customName: name },
      })),
    ];
    if (items.length === 0) {
      /* 回复内容全是药品：直接进药品候选（规格/厂家/剂量自动带出），不再要求勾治疗项目 */
      if (matchDrugKeys(cleaned).length > 0) {
        handleDrugAiInsert(cleaned);
        return;
      }
      toast.info('AI 回复未解析到可加入的治疗项目');
      return;
    }
    /* 治疗计划里若写了具体药品（如“富马酸喹硫平片 200mg po qn”），写入治疗项目后自动接着弹出药品候选，
       规格与厂家由本地药品库按剂量带出，避免医师再手动逐个选厂家 */
    pendingTreatmentDrugRef.current = matchDrugKeys(cleaned).length > 0 ? cleaned : null;
    openAiCandidates('treatment', 'AI 推荐治疗计划（勾选后加入）', items);
  };

  // 辅助检查 AI 对话：把回复中的检验/检查项目匹配到本地项目库（跳过心理量表，量表走量表面板）
  const matchExamKeys = (tokens: string[], haystack?: string): string[] => {
    const norm = (s: string) =>
      String(s || '')
        .toLowerCase()
        .replace(/[\s\-_/（）().、:：+]/g, '');
    // token 命中名称/别名：精确相等优先；拉丁缩写 ≥3 字母按词边界；中文不做子串包含，交给整段兜底
    const nameHitByToken = (names: string[], w: string): boolean => {
      if (!w) return false;
      if (names.includes(w)) return true;
      if (/^[a-z0-9]+$/.test(w)) {
        // 2 字母拉丁只精确匹配，避免 tp/ph/ast 之类子串误中别名或库名
        if (w.length < 3) return false;
        return names.some((n) => {
          const i = n.indexOf(w);
          if (i < 0) return false;
          const after = n[i + w.length];
          return after === undefined || !/[a-z0-9]/.test(after);
        });
      }
      return false;
    };
    const keys: string[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        if (item.isScale) continue;
        const names = [item.name, ...(item.aliases ?? [])].map(norm).filter(Boolean);
        let hit = false;
        for (const raw of tokens) {
          const tok = norm(raw);
          if (tok.length < 2) continue;
          const words = [tok];
          const m = tok.match(/^[a-z0-9]+/);
          if (m && m[0].length >= 2 && m[0] !== tok) words.push(m[0]);
          if (words.some((w) => nameHitByToken(names, w))) {
            hit = true;
            break;
          }
        }
        // 整段叙述兜底：库名在整段回复中出现；拉丁 ≥3 词边界；正式名 ≥3 字、别名 ≥4 字才允许包含
        if (!hit && haystack) {
          const hay = norm(haystack);
          hit = names.some((n, idx) => {
            if (!n) return false;
            if (/^[a-z0-9]+$/.test(n)) {
              if (n.length < 3) return false;
              const i = hay.indexOf(n);
              if (i < 0) return false;
              const after = hay[i + n.length];
              return after === undefined || !/[a-z0-9]/.test(after);
            }
            return n.length >= (idx === 0 ? 3 : 4) && hay.includes(n);
          });
        }
        if (hit) keys.push(item.key);
      }
    }
    return [...new Set(keys)];
  };

  // 把勾选的检查 key 写入弹窗草稿（候选确认层确认后调用；确认开具时才落 auxExamChecked）
  const applyExamKeys = (keys: string[]) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      for (const k of keys) {
        const old = prev[k];
        next[k] = {
          checked: true,
          result: old?.result || '',
          examSite: old?.examSite || '',
          clinicalPurpose: old?.clinicalPurpose || '',
          clinicalDiagnosis: old?.clinicalDiagnosis || '',
        };
      }
      return next;
    });
  };

  // 候选确认层：医生勾选确认后，按类别走既有写入链路
  const confirmAiCandidates = () => {
    if (!aiCandidates) return;
    const picked = aiCandidates.items.filter((it) => aiCandidates.checked[it.key]);
    if (picked.length === 0) {
      toast.info('未勾选任何项目');
      return;
    }
    const { kind } = aiCandidates;
    if (kind === 'scale') {
      applyMatchedScales(picked.map((p) => p.key));
    } else if (kind === 'exam') {
      applyExamKeys(picked.map((p) => p.key));
    } else if (kind === 'drug') {
      if (!record) return;
      enqueuePrescriptions(picked.map((p) => p.key));
    } else if (kind === 'diagnosis') {
      if (!record) return;
      // 批量一次性写入：原先逐条调用 addDiagnosis/addIcdDiagnosis 都基于同一份旧 record 快照，
      // 循环里后一条会覆盖前一条，导致勾选多个却只落一个、弹窗随即关闭。
      const targetList =
        diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
      const additions: DiagnosisItem[] = [];
      const needSubtype: string[] = [];
      for (const p of picked) {
        const h = p.payload as {
          kind: string;
          key: string;
          name: string;
          icd10?: string;
          icd11?: string;
        };
        if (!h?.key) continue;
        const dup =
          targetList.some(
            (d: DiagnosisItem) => d.diseaseKey === h.key || d.customName === h.name,
          ) || additions.some((d: DiagnosisItem) => d.diseaseKey === h.key || d.customName === h.name);
        if (dup) continue;
        if (h.kind === 'icd') {
          const icdItem: DiagnosisItem = {
            diseaseKey: h.key,
            customName: h.name,
            displayName: h.name,
            customIcd10: h.icd10,
          };
          if (h.icd11) icdItem.subtype = h.icd11;
          additions.push(icdItem);
          continue;
        }
        const resolvedKey = resolveComboKey(h.key) ?? h.key;
        const combo = DIAGNOSIS_COMBO_OPTIONS[resolvedKey];
        if (combo && hasComboOptions(combo)) {
          // 有亚型组合的诊断必须由医生逐条选亚型，批量时跳过并提示，避免静默丢弃
          needSubtype.push(h.name || resolvedKey);
          continue;
        }
        additions.push({ diseaseKey: resolvedKey });
      }
      if (additions.length > 0) {
        setRecord((prev) => {
          if (!prev) return prev;
          return diagnosisTarget === 'preliminary'
            ? { ...prev, preliminaryDiagnoses: [...prev.preliminaryDiagnoses, ...additions] }
            : { ...prev, diagnoses: [...prev.diagnoses, ...additions] };
        });
      }
      if (needSubtype.length > 0) {
        toast.info(`${needSubtype.join('、')} 需选择亚型，请单独点选后确认`);
      }
    } else if (kind === 'surgery') {
      if (!record) return;
      const today = new Date().toISOString().slice(0, 10);
      const existing = new Set(record.treatmentPlan.map((tp) => tp.key));
      const newItems: TreatmentPlanItem[] = picked.map((p) => {
        const h = p.payload as SurgeryEntry;
        return {
          key: `surgery-${h.code}`,
          name: h.name,
          type: 'surgery',
          surgeryDate: today,
          departments: [],
          surgeryCode: h.category === '通用术式' ? '' : h.code,
        };
      });
      const toAdd = newItems.filter((i) => !existing.has(i.key));
      if (toAdd.length > 0) {
        setRecord((prev) =>
          prev ? { ...prev, treatmentPlan: [...prev.treatmentPlan, ...toAdd] } : prev,
        );
      }
      setSurgeryDialogOpen(false);
    } else if (kind === 'treatment') {
      if (!record) return;
      const normName = (s: string) =>
        String(s || '')
          .toLowerCase()
          .replace(/[\s\-_/（）().、:：+]/g, '');
      const existing = new Set(record.treatmentPlan.map((tp) => tp.key));
      const existingNames = new Set(record.treatmentPlan.map((tp) => normName(tp.name)));
      const toAdd: TreatmentPlanItem[] = [];
      for (const p of picked) {
        const custom = (p.payload as { customName?: string } | undefined)?.customName;
        if (custom) {
          const n = normName(custom);
          if (!n || existingNames.has(n)) continue;
          existingNames.add(n);
          toAdd.push({
            key: `custom-treatment-${Date.now()}-${toAdd.length}`,
            name: custom,
            type: 'general',
          });
          continue;
        }
        if (existing.has(p.key)) continue;
        toAdd.push({ key: p.key, name: p.label, type: 'general' });
      }
      if (toAdd.length > 0) {
        setRecord((prev) =>
          prev ? { ...prev, treatmentPlan: [...prev.treatmentPlan, ...toAdd] } : prev,
        );
      }
    }
    toast.success(`已加入 ${picked.length} 项`);
    setAiCandidates(null);
    if (pendingTreatmentDrugRef.current) {
      const drugText = pendingTreatmentDrugRef.current;
      pendingTreatmentDrugRef.current = null;
      setTimeout(() => handleDrugAiInsert(drugText), 350);
    }
  };

  // 辅助检查 AI 对话面板：把回复解析为检验/检查项目，先弹本地库候选供勾选
  const handleExamAiInsert = (text: string) => {
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let tokens: string[] = [];
    try {
      const obj = JSON.parse(cleaned) as { exams?: unknown };
      tokens = Array.isArray(obj?.exams) ? obj.exams.map(String) : [];
    } catch {
      /* 非 JSON 忽略 */
    }
    if (tokens.length === 0) tokens = extractDiagTokens(cleaned);
    const keys = matchExamKeys(tokens, cleaned);
    if (keys.length === 0) {
      toast.info('AI 回复未在本地检查项目库匹配到项目');
      return;
    }
    const examByName = new Map<string, { name: string; aliases?: string[] }>();
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) examByName.set(item.key, item);
    }
    const items = keys.map((k) => {
      const it = examByName.get(k);
      return { key: k, label: it?.name || k, meta: (it?.aliases || [])[0] };
    });
    openAiCandidates('exam', 'AI 推荐检查项目（勾选后插入）', items);
  };

  // 神经精神检查 AI 对话：按回复勾选 7 组固定选项（意识/定向/感知/思维/情感/认知/行为）
  const NEURO_GROUPS: { field: NeuroPsychField; label: string; options: string[] }[] = [
    { field: 'consciousness', label: '意识', options: CONSCIOUSNESS_OPTIONS },
    { field: 'orientation', label: '定向力', options: ORIENTATION_OPTIONS },
    { field: 'perception', label: '感知觉', options: PERCEPTION_OPTIONS },
    { field: 'thinking', label: '思维', options: THINKING_OPTIONS },
    { field: 'emotion', label: '情感', options: EMOTION_OPTIONS },
    { field: 'cognition', label: '认知功能', options: COGNITION_OPTIONS },
    { field: 'behavior', label: '意志行为', options: BEHAVIOR_OPTIONS },
  ];

  // 口语/近义表述 → 规范选项原文（AI 常用词与固定选项名不一致时映射）
  const NEURO_ALIAS: Record<string, string> = {
    '情绪低落': '情感低落',
    '情绪高涨': '情感高涨',
    '情绪不稳': '情感不稳',
    '情绪烦躁': '易激惹',
    '易怒': '易激惹',
    '烦躁': '易激惹',
    '紧张担心': '焦虑',
    '过分担心': '焦虑',
    '害怕': '恐惧',
    '注意不集中': '注意涣散',
    '注意力不集中': '注意涣散',
    '注意力涣散': '注意涣散',
    '注意力差': '注意涣散',
    '记忆力下降': '记忆减退',
    '记忆力减退': '记忆减退',
    '记忆差': '记忆减退',
    '反应迟钝': '思维迟缓',
    '思考缓慢': '思维迟缓',
    '言语减少': '缄默',
    '不愿活动': '意志减退',
    '动力不足': '意志减退',
    '悲观厌世': '情感低落',
    '情绪悲观': '情感低落',
    '意识清楚': '清醒',
    '神志清楚': '清醒',
    '意识清晰': '清醒',
    '神志清晰': '清醒',
  };
  const NEURO_NEG = ['无', '未', '没', '否'];
  // 分组英文键 → 模型可能写出的中文字段名
  const NEURO_LABEL: Record<NeuroPsychField, string[]> = {
    consciousness: ['意识状态', '意识水平', '意识', '神志'],
    orientation: ['定向力', '定向'],
    perception: ['感知觉', '感知'],
    thinking: ['思维内容', '思维活动', '思维'],
    emotion: ['情绪功能', '情绪状态', '情感', '情绪'],
    cognition: ['认知功能', '认知状况', '认知'],
    behavior: ['意志行为', '意志活动', '行为', '意志'],
  };
  // 该组“正常”时对应的固定选项（定向力没有“正常”，用“完整”）
  const NEURO_NORMAL_OPTION: Record<NeuroPsychField, string> = {
    consciousness: '清醒',
    orientation: '完整',
    perception: '正常',
    thinking: '正常',
    emotion: '正常',
    cognition: '正常',
    behavior: '正常',
  };
  const NEURO_NEG_PREFIX = /^(无|未|否认|不|没有)/;

  // 模型输出归一：数组 / 字符串（含顿号、逗号、分号分隔）/ 嵌套对象 都摊平成选项候选词
  const toTokens = (v: unknown): string[] => {
    if (v === null || v === undefined) return [];
    if (Array.isArray(v)) return v.flatMap((x) => toTokens(x));
    if (typeof v === 'string') {
      const t = v.trim();
      if (!t) return [];
      return t.split(/[、，,；;\/\n]+/).map((s) => s.trim()).filter(Boolean);
    }
    if (typeof v === 'object') return Object.values(v as Record<string, unknown>).flatMap((x) => toTokens(x));
    return [];
  };

  // 候选词 → 组内规范选项（精确或包含匹配，否定表述跳过）
  const pickNeuroOptions = (options: string[], tokens: string[], allowNormal = false): string[] => {
    const picked = new Set<string>();
    for (const token of tokens) {
      const t = String(token).replace(/^[（(【\[]+|[）)】\]]+$/g, '').trim();
      if (!t || NEURO_NEG_PREFIX.test(t)) continue;
      const alias = NEURO_ALIAS[t] || t;
      for (const opt of options) {
        if (opt === '正常' && !allowNormal) continue;
        if (opt === '完整' && /正常|正常范围|完整/.test(t)) {
          picked.add(opt);
          continue;
        }
        if (alias === opt || t === opt || t.includes(opt) || alias.includes(opt)) picked.add(opt);
      }
      for (const [from, to] of Object.entries(NEURO_ALIAS)) {
        if (options.includes(to) && t.includes(from)) picked.add(to);
      }
    }
    return [...picked];
  };

  // 选项每次出现的前 4 字窗口内是否被否定词修饰；全部出现均被否定才算否定
  const negatedNearby = (text: string, opt: string): boolean => {
    let idx = text.indexOf(opt);
    while (idx >= 0) {
      const win = text.slice(Math.max(0, idx - 4), idx);
      if (!NEURO_NEG.some((n) => win.includes(n))) return false;
      idx = text.indexOf(opt, idx + 1);
    }
    return true;
  };

  // 从 AI 叙述中截取某个分组标签后的内容，避免“正常/异常”串到其他组
  const neuroSection = (rawText: string, labels: string[]): string => {
    const allLabels = [
      '意识状态', '意识水平', '意识', '神志',
      '定向力', '定向',
      '感知觉', '感知',
      '思维内容', '思维活动', '思维',
      '情绪功能', '情绪状态', '情感', '情绪',
      '认知功能', '认知状况', '认知',
      '意志行为', '意志活动', '行为', '意志',
      '一般情况', '补充说明', '神经精神检查',
    ];
    const re = new RegExp(`(${allLabels.join('|')})\\s*[:：]`, 'g');
    const matches = [...rawText.matchAll(re)];
    for (let i = 0; i < matches.length; i += 1) {
      if (!labels.includes(matches[i][1])) continue;
      const start = (matches[i].index ?? 0) + matches[i][0].length;
      const end = i + 1 < matches.length ? (matches[i + 1].index ?? rawText.length) : rawText.length;
      return rawText.slice(start, end).trim();
    }
    return '';
  };

  // JSON 已解析时按字段取值勾选；字段名中英文都认，未解析时才退回全文关键词扫描
  const resolveNeuroPicks = (
    cleaned: string,
    parsed: Record<string, unknown>,
  ): Partial<Record<NeuroPsychField, string[]>> => {
    const jsonOk = Object.keys(parsed).length > 0;
    // 扁平兜底只取数组型取值，避免把 general/notes 这类自由文本里的“嗜睡”等词误当勾选依据
    const flatTokens = jsonOk
      ? Object.values(parsed)
          .filter((v) => Array.isArray(v))
          .flatMap((v) => toTokens(v))
      : [];
    const result: Partial<Record<NeuroPsychField, string[]>> = {};
    // 意识组显式给出的候选词（用于判断模型是否已明确意识状态）
    const consciousnessTokens = jsonOk
      ? [
          ...toTokens(parsed.consciousness),
          ...NEURO_LABEL.consciousness.flatMap((lab) => toTokens(parsed[lab])),
        ]
      : [];
    for (const g of NEURO_GROUPS) {
      if (jsonOk) {
        const groupTokens = [
          ...toTokens(parsed[g.field]),
          ...NEURO_LABEL[g.field].flatMap((lab) => toTokens(parsed[lab])),
        ];
        const picked = new Set(pickNeuroOptions(g.options, groupTokens, true));
        // 模型把多组合并进一个数组时，用扁平候选词补齐（仍限定在本组选项内）
        pickNeuroOptions(g.options, flatTokens).forEach((o) => picked.add(o));
        result[g.field] = [...picked];
      } else {
        // 先按“分组标签：内容”截取本组片段，避免其他组的“正常/异常”串组
        const scoped = neuroSection(cleaned, NEURO_LABEL[g.field]);
        const picked = new Set(pickNeuroOptions(g.options, toTokens(scoped), true));
        if (scoped) {
          if (picked.size === 0 && /正常|正常范围|无异常|未见异常|无明显异常/.test(scoped)) {
            picked.add(NEURO_NORMAL_OPTION[g.field]);
          }
        } else {
          for (const opt of g.options) {
            if (opt === '正常') continue;
            if (cleaned.includes(opt) && !negatedNearby(cleaned, opt)) picked.add(opt);
          }
          for (const [alias, canonical] of Object.entries(NEURO_ALIAS)) {
            if (g.options.includes(canonical) && cleaned.includes(alias)) picked.add(canonical);
          }
        }
        result[g.field] = [...picked];
      }
    }
    // 意识默认清醒：模型没给意识项、也没明确写出异常意识（嗜睡/昏睡/昏迷/谵妄）时，按惯例勾选“清醒”
    if ((result.consciousness ?? []).length === 0) {
      const abnormal = CONSCIOUSNESS_OPTIONS.filter(
        (o) => o !== '清醒' && consciousnessTokens.some((t) => t.includes(o)),
      );
      if (abnormal.length === 0) result.consciousness = ['清醒'];
    }
    return result;
  };

  const handleNeuroAiInsert = (text: string) => {
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let json: Record<string, unknown> = {};
    try {
      const parsed = JSON.parse(cleaned) as Record<string, unknown>;
      json = parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      /* 非 JSON 忽略 */
    }
    if (!record) return;
    const nextExam = { ...record.physicalExam };
    const picks = resolveNeuroPicks(cleaned, json);
    let matched = 0;
    for (const g of NEURO_GROUPS) {
      const picked = new Set(nextExam[g.field]);
      (picks[g.field] ?? []).forEach((o) => picked.add(o));
      nextExam[g.field] = [...picked];
      if (nextExam[g.field].length > 0) matched += 1;
    }
    setRecord((prev) => (prev ? { ...prev, physicalExam: nextExam } : prev));
    toast.success(`已勾选 ${matched} 组神经精神检查项`);
  };

  // 病史整块 AI：一次回填五部分，严格按字段/标题切分，禁止把整段分析塞进主诉
  const handleHistoryGroupInsert = (text: string) => {
    if (!record) return;
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let parsed: Record<string, unknown> = {};
    try {
      let raw = cleaned;
      try {
        const direct = JSON.parse(raw) as Record<string, unknown>;
        if (direct && typeof direct === 'object') raw = JSON.stringify(direct);
      } catch {
        // 模型在 JSON 外包了解释文字时，截取第一个 { 到最后一个 } 再解析
        const start = cleaned.indexOf('{');
        const end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) raw = cleaned.slice(start, end + 1);
      }
      const obj = JSON.parse(raw) as Record<string, unknown>;
      const root = (obj.history ?? obj.data ?? obj.record ?? obj) as Record<string, unknown>;
      parsed = root && typeof root === 'object' ? root : {};
    } catch {
      /* 非 JSON 走分段兜底 */
    }
    const fromJson = (...keys: string[]) => {
      for (const k of keys) {
        const v = parsed[k];
        if (typeof v === 'string') return v;
        if (Array.isArray(v)) return v.map(String).join('；');
        if (v && typeof v === 'object' && typeof (v as { text?: unknown }).text === 'string') {
          return String((v as { text: string }).text);
        }
      }
      return '';
    };
    const cleanJsonVal = (v: string) =>
      v.trim().replace(/^["'：:，,{[:space:]]+/, '').replace(/["'，,}[:space:]]+$/, '').trim();
    const HISTORY_LABELS = ['主诉', '现病史', '既往史', '既往病史', '个人史', '家族史'];
    const EXTRA_LABELS = ['总结', '建议', '处理意见', '注意事项', '隐私保护', '健康宣教', '诊疗建议'];
    const stripFieldLabel = (v: string, label: string) =>
      v.replace(new RegExp(`^\\s*(?:[0-9]+[.、)]\\s*)?${label}\\s*[:：]\\s*`), '');
    // 字段值里若混入下一段标题，或末尾跟了总结/建议，一律在标题处截断
    const cutAtNextSection = (v: string) => {
      const re = new RegExp(
        `(?:\\r?\\n|[。；;])\\s*(?:[0-9]+[.、)]\\s*)?(${[...HISTORY_LABELS, ...EXTRA_LABELS].join('|')})\\s*[:：]`,
      );
      const m = re.exec(v);
      if (!m || m.index < 0) return v;
      // 句号/分号紧接下一段标题时保留这个句末标点，主诉仍是一句完整话
      return /[。；;]/.test(v[m.index] || '') ? v.slice(0, m.index + 1) : v.slice(0, m.index);
    };
    const normalizeField = (value: string, label: string, oneSentence = false) => {
      let s = cleanJsonVal(value);
      s = stripFieldLabel(s, label);
      s = cutAtNextSection(s);
      if (oneSentence) {
        s = s.split(/\r?\n/)[0].trim();
        const p = s.search(/[。！？!?]/);
        if (p >= 0) s = s.slice(0, p + 1).trim();
      }
      return s.trim();
    };
    // 把“1. 主诉：……”这类按标题分段的文本拆成字段，遇到总结/隐私保护等非病史标题即停止
    const splitSections = (): Record<string, string> => {
      const re = new RegExp(
        `^[ \\t]*(?:[0-9]+[.、)]\\s*)?(${[...HISTORY_LABELS, ...EXTRA_LABELS].join('|')})\\s*[:：][ \\t]*(.*)$`,
        'gm',
      );
      const matches = [...cleaned.matchAll(re)];
      const out: Record<string, string> = {};
      for (let i = 0; i < matches.length; i += 1) {
        const label = matches[i][1] === '既往病史' ? '既往史' : matches[i][1];
        if (!HISTORY_LABELS.includes(matches[i][1]) && label !== '既往史') continue;
        if (out[label]) continue;
        const start = (matches[i].index ?? 0) + matches[i][0].length;
        const end = matches[i + 1]?.index ?? cleaned.length;
        const body = `${matches[i][2] || ''}\n${cleaned.slice(start, end)}`.trim();
        if (body) out[label] = body;
      }
      return out;
    };
    const sections = splitSections();
    const chief = normalizeField(fromJson('chiefComplaint', '主诉') || sections['主诉'] || '', '主诉', true);
    const present = normalizeField(fromJson('presentIllness', '现病史') || sections['现病史'] || '', '现病史');
    const past = normalizeField(fromJson('pastHistory', '既往史', '既往病史') || sections['既往史'] || '', '既往史');
    const personal = normalizeField(fromJson('personalHistory', '个人史') || sections['个人史'] || '', '个人史');
    const family = normalizeField(fromJson('familyHistory', '家族史') || sections['家族史'] || '', '家族史');
    const mask = (v: string) =>
      sanitizeNarrativeIdentity(v, {
        name: record.patientName,
        gender: record.gender,
        age: record.age,
        department: record.department,
      });
    const withoutBlanketDenial = (v: string) => {
      const t = mask(v);
      return normalizeUncollectedHistory(t);
    };
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        chiefComplaint: mask(chief) || prev.chiefComplaint,
        presentIllness: mask(present) || prev.presentIllness,
        pastHistory: withoutBlanketDenial(past) || prev.pastHistory,
        personalHistory: withoutBlanketDenial(personal) || prev.personalHistory,
        familyHistory: withoutBlanketDenial(family) || prev.familyHistory,
      };
    });
    const filled = [chief, present, past, personal, family].filter((v) => v.trim()).length;
    if (filled === 0) {
      toast.info('AI 返回的是说明文字，未包含主诉/现病史等病史段落，已停止回填');
      return;
    }
    toast.success(`已回填 ${filled}/5 项病史（主诉/现病史/既往史/个人史/家族史）`);
  };

  // 体格检查整块 AI：一次勾选神经精神分组并回填一般情况/补充说明；空文本不覆盖已有内容
  const handlePhysicalGroupInsert = (text: string) => {
    if (!record) return;
    const cleaned = stripThink(text).replace(/```json|```/g, '').trim();
    let parsed: Record<string, unknown> = {};
    try {
      const obj = JSON.parse(cleaned) as Record<string, unknown>;
      parsed = obj && typeof obj === 'object' ? obj : {};
    } catch {
      /* 非 JSON 走文本兜底 */
    }
    const nextExam = { ...record.physicalExam };
    const picks = resolveNeuroPicks(cleaned, parsed);
    let matched = 0;
    for (const g of NEURO_GROUPS) {
      const picked = picks[g.field] ?? [];
      // 整块填写以 AI 结果为准；模型未提及的分组按“正常/完整/清醒”回填，避免只勾中意识一组
      nextExam[g.field] = picked.length > 0 ? [...picked] : [NEURO_NORMAL_OPTION[g.field]];
      if (nextExam[g.field].length > 0) matched += 1;
    }
    const splitSection = (labels: string[]): string => {
      for (const lab of labels) {
        const re = new RegExp(`${lab}\\s*[:：]?([\\s\\S]*?)(?=(一般情况|补充说明|神经精神检查)\\s*[:：]|$)`);
        const m = cleaned.match(re);
        if (m) return m[1].trim();
      }
      return '';
    };
    const cleanJsonVal = (v: string) =>
      v.trim().replace(/^["'：:，,{[:space:]]+/, '').replace(/["'，,}[:space:]]+$/, '').trim();
    // 一般情况/补充说明：兼容模型给字符串或字符串数组
    const asText = (v: unknown): string =>
      Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean).join('；') : typeof v === 'string' ? v : '';
    const rawGeneral =
      asText(parsed.general) || asText(parsed['一般情况']) || splitSection(['一般情况']);
    const rawNotes =
      asText(parsed.notes) || asText(parsed['补充说明']) || splitSection(['补充说明', '体格检查补充说明']);
    const general = cleanJsonVal(rawGeneral);
    const notes = cleanJsonVal(rawNotes);
    const mask = (v: string) =>
      sanitizeNarrativeIdentity(v, {
        name: record.patientName,
        gender: record.gender,
        age: record.age,
        department: record.department,
      });
    if (general.trim()) {
      const normalized = normalizeGeneralConditionText(general);
      nextExam.general = mask(normalized.text);
      if (normalized.fellBack) {
        toast.info('“一般情况”缺少生命体征，已按待查模板回填，请补测后修改');
      } else if (normalized.droppedHistory) {
        toast.info('已剔除“一般情况”中混入的症状描述，仅保留生命体征');
      }
    }
    if (notes.trim()) nextExam.notes = mask(notes);
    setRecord((prev) => (prev ? { ...prev, physicalExam: nextExam } : prev));
    toast.success(`已回填体格检查：${matched} 组神经精神项 + 一般情况/补充说明`);
  };

  // AI 依据病情推荐心理量表：复用既有辅助检查勾选链路，不弹窗、不自造版式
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

  const updatePhysicalExam = (field: PhysicalExamStringField, value: string) => {
    // 函数式更新：AI 面板回调可能持有旧 record 快照，直接展开旧对象会把
    // 期间写好的主诉/现病史等字段覆盖回空值。
    setRecord((prev) => (
      prev
        ? { ...prev, physicalExam: { ...prev.physicalExam, [field]: value } }
        : prev
    ));
  };

  // 套用内置常用模板：填充主诉/现病史/体格检查（整段待查）/初步印象，不覆盖患者身份与处方
  const applyBuiltinTemplate = (tplKey: string) => {
    const tpl = BUILTIN_CONSULT_TEMPLATES.find((t) => t.key === tplKey);
    if (!tpl || !record) return;
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        chiefComplaint: tpl.fill.chiefComplaint,
        presentIllness: tpl.fill.presentIllness,
        physicalExam: {
          ...prev.physicalExam,
          general: '待查',
          notes: '待查',
          consciousness: [],
          orientation: [],
          perception: [],
          thinking: [],
          emotion: [],
          cognition: [],
          behavior: [],
          consciousnessNotes: '待查',
          orientationNotes: '待查',
          perceptionNotes: '待查',
          thinkingNotes: '待查',
          emotionNotes: '待查',
          cognitionNotes: '待查',
          behaviorNotes: '待查',
        },
        preliminaryDiagnoses: [
          {
            diseaseKey: `cust:${tpl.key}`,
            customName: tpl.fill.preliminaryDiagnosisName,
            isSuspected: false,
          },
        ],
      };
    });
    setTemplatePanelOpen(false);
    toast.success(`已套用模板：${tpl.name}`);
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

  const specialtyDeptOptions = EXTRA_DEPARTMENTS.map((d) => {
    const { icon, color } = getDeptIconName(d.name);
    return {
      value: d.name,
      label: d.name,
      icon: <DeptIcon iconName={icon} color={color} />,
    };
  });

  // 辅助检查区-专科检查
  const [auxSpecialtyDepartment, setAuxSpecialtyDepartment] = useState('泌尿外科');

  const addAuxSpecialtyExam = () => {
    if (!auxSpecialtyDepartment.trim()) return;
    setRecord((prev) => {
      if (!prev) return prev;
      const newItem = {
        id: `aux-se-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        category: auxSpecialtyDepartment.trim(),
        name: '专科检查',
        result: '',
        examSite: '',
        examPurpose: '',
        clinicalDiagnosis: '',
      };
      return {
        ...prev,
        auxiliaryExamSpecialtyExams: [...(prev.auxiliaryExamSpecialtyExams || []), newItem],
      };
    });
  };

  const removeAuxSpecialtyExam = (id: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        auxiliaryExamSpecialtyExams: (prev.auxiliaryExamSpecialtyExams || []).filter((item) => item.id !== id),
      };
    });
  };

  const updateAuxSpecialtyExam = (id: string, patch: Partial<{ category: string; name: string; result: string; examSite: string; examPurpose: string; clinicalDiagnosis: string }>) => {
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        auxiliaryExamSpecialtyExams: (prev.auxiliaryExamSpecialtyExams || []).map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      };
    });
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

  /* 诊断搜索框与结果列表已拆成独立组件 DiagnosisQuickSearch：
     原来搜索词挂在门诊页上，每敲一个字都会重渲染这张上万行的页面（实测单次约 720ms 长任务）。
     这里只保留"已选"集合，交给子组件判断高亮。 */
  const targetDiagnosisList = useMemo(
    () => (diagnosisTarget === 'preliminary' ? (record?.preliminaryDiagnoses ?? []) : (record?.diagnoses ?? [])),
    [diagnosisTarget, record?.preliminaryDiagnoses, record?.diagnoses],
  );
  const selectedDiagnosisKeys = useMemo(
    () => targetDiagnosisList.map((di: DiagnosisItem) => di.diseaseKey),
    [targetDiagnosisList],
  );
  const selectedCustomDiagnosisNames = useMemo(
    () => targetDiagnosisList
      .filter((di: DiagnosisItem) => di.diseaseKey.startsWith('cust:') || di.diseaseKey.startsWith('custom:') || di.diseaseKey.startsWith('custom-user-'))
      .map((di: DiagnosisItem) => (di.customName || '').toLowerCase()),
    [targetDiagnosisList],
  );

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
    const targetArr = diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
    const existingIndex = targetArr.findIndex(
      (d: DiagnosisItem) => d.diseaseKey === diseaseKey,
    );
    if (existingIndex >= 0) {
      if (diagnosisTarget === 'preliminary') {
        removePreliminaryDiagnosis(existingIndex);
      } else {
        removeDiagnosis(existingIndex);
      }
      return;
    }
    const resolvedKey = resolveComboKey(diseaseKey) ?? diseaseKey;
    const combo = DIAGNOSIS_COMBO_OPTIONS[resolvedKey];
    if (combo && hasComboOptions(combo)) {
      openComboModal(resolvedKey);
    } else {
      const item: DiagnosisItem = { diseaseKey: resolvedKey };
      if (diagnosisTarget === 'preliminary') {
        setRecord({
          ...record,
          preliminaryDiagnoses: [...record.preliminaryDiagnoses, item],
        });
      } else {
        setRecord({
          ...record,
          diagnoses: [...record.diagnoses, item],
        });
      }
    }
  };

  // 从 ICD 编码库直接添加诊断（支持双码：ICD-10 + ICD-11）
  // ICD-10 编码存入 customIcd10；ICD-11 编码暂存到 subtype 字段（复用现有类型结构）
  const addIcdDiagnosis = (entry: {
    key: string;
    name: string;
    icd10Code?: string;
    icd11Code?: string;
  }) => {
    if (!record) return;
    const targetArr = diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
    const existingIndex = targetArr.findIndex(
      (d: DiagnosisItem) => d.diseaseKey === entry.key || (!!entry.name && d.customName === entry.name),
    );
    if (existingIndex >= 0) {
      if (diagnosisTarget === 'preliminary') {
        removePreliminaryDiagnosis(existingIndex);
      } else {
        removeDiagnosis(existingIndex);
      }
      return;
    }
    const item: DiagnosisItem = {
      diseaseKey: entry.key,
      customName: entry.name,
      // 名称随记录一起落库，换机器/换端也能显示真实名称，避免回退成"自定义诊断"
      displayName: entry.name,
      customIcd10: entry.icd10Code,
    };
    // 把 ICD-11 编码也捎带存：利用 subtype 字段暂存 icd11 编码（避免扩展类型）
    if (entry.icd11Code) {
      item.subtype = entry.icd11Code;
    }
    if (diagnosisTarget === 'preliminary') {
      setRecord({
        ...record,
        preliminaryDiagnoses: [...record.preliminaryDiagnoses, item],
      });
    } else {
      setRecord({
        ...record,
        diagnoses: [...record.diagnoses, item],
      });
    }
  };

  const confirmCombo = () => {
    if (!record || !comboDraft) return;
    if (comboEditIndex !== null) {
      if (diagnosisTarget === 'preliminary') {
        const newArr = [...record.preliminaryDiagnoses];
        newArr[comboEditIndex] = comboDraft;
        setRecord({ ...record, preliminaryDiagnoses: newArr });
      } else {
        const newDiagnoses = [...record.diagnoses];
        newDiagnoses[comboEditIndex] = comboDraft;
        setRecord({ ...record, diagnoses: newDiagnoses });
      }
    } else {
      const targetArr = diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
      // 去重：已存在则不添加
      if (targetArr.some((d: DiagnosisItem) => d.diseaseKey === comboDraft.diseaseKey)) {
        setComboModalOpen(false);
        setComboDraft(null);
        setComboEditIndex(null);
        return;
      }
      if (diagnosisTarget === 'preliminary') {
        setRecord({
          ...record,
          preliminaryDiagnoses: [...record.preliminaryDiagnoses, comboDraft],
        });
      } else {
        setRecord({
          ...record,
          diagnoses: [...record.diagnoses, comboDraft],
        });
      }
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

  // 删除指定位置的初步印象条目
  const removePreliminaryDiagnosis = (index: number) => {
    if (!record) return;
    const newArr = [...record.preliminaryDiagnoses];
    newArr.splice(index, 1);
    setRecord({ ...record, preliminaryDiagnoses: newArr });
  };

  // 选择诊断（来自 DiagnosisQuickSearch 的搜索结果）
  const handlePickDisease = (d: QuickDiagnosisResult) => {
    if (!record) return;
    if (d.source === 'custom') {
      // 自定义诊断统一使用 cust:<id> 作为 diseaseKey；兼容旧数据的 custom:<id> 写法
      const customKey = d.key.startsWith('custom:')
        ? `cust:${d.key.slice('custom:'.length)}`
        : d.key;
      const targetArr = diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
      const existingIndex = targetArr.findIndex(
        (diag: DiagnosisItem) => diag.diseaseKey === customKey || diag.customName === d.baseName,
      );
      if (existingIndex >= 0) {
        if (diagnosisTarget === 'preliminary') {
          removePreliminaryDiagnosis(existingIndex);
        } else {
          removeDiagnosis(existingIndex);
        }
        toast.info(`已取消诊断：${d.baseName}`);
        return;
      }
      const item: DiagnosisItem = {
        diseaseKey: customKey,
        customName: d.baseName,
        customIcd10: d.icd10,
      };
      if (diagnosisTarget === 'preliminary') {
        setRecord({
          ...record,
          preliminaryDiagnoses: [...record.preliminaryDiagnoses, item],
        });
      } else {
        setRecord({
          ...record,
          diagnoses: [...record.diagnoses, item],
        });
      }
      toast.success(`已添加诊断：${d.baseName}`);
      return;
    }
    if (d.source === 'icd10' || d.source === 'icd11') {
      addIcdDiagnosis({
        key: d.key,
        name: d.baseName,
        icd10Code: d.icd10,
        icd11Code: d.icd11,
      });
      return;
    }
    addDiagnosis(d.key);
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

  // 切换初步印象的"疑似"标记
  const togglePreliminarySuspected = (index: number) => {
    if (!record) return;
    const newArr = [...record.preliminaryDiagnoses];
    const item = { ...newArr[index] };
    item.isSuspected = !item.isSuspected;
    newArr[index] = item;
    setRecord({ ...record, preliminaryDiagnoses: newArr });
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

  // 辅助检查 —— 开具检查弹窗
  const openAuxPrescribeDialog = () => {
    setAuxExamDraft({ ...auxExamChecked });
    setAuxExamDraftCustomNames({ ...customExamNames });
    setAuxExamCustomName('');
    setAuxExamSearch('');
    setAuxPrescribeDialogOpen(true);
  };

  const toggleDraftAuxExamItem = (itemKey: string) => {
    setAuxExamDraft((prev) => {
      const existing = prev[itemKey];
      const next = { ...prev };
      if (existing?.checked) {
        next[itemKey] = {
          checked: false,
          result: existing.result,
          examSite: existing.examSite ?? '',
          clinicalPurpose: existing.clinicalPurpose ?? '',
          clinicalDiagnosis: existing.clinicalDiagnosis ?? '',
        };
      } else {
        next[itemKey] = {
          checked: true,
          result: existing?.result ?? '',
          examSite: existing?.examSite ?? '',
          clinicalPurpose: existing?.clinicalPurpose ?? '',
          clinicalDiagnosis:
            existing?.clinicalDiagnosis ??
            (record?.diagnoses[0]?.diseaseKey
              ? formatDiagnosisDualCode(
                  getDiagnosisDisplay(record.diagnoses[0]),
                  record.diagnoses[0].customIcd10 || getDiagnosisIcd10(record.diagnoses[0].diseaseKey),
                  record.diagnoses[0].diseaseKey.startsWith('icd11:')
                    ? (record.diagnoses[0].subtype || record.diagnoses[0].diseaseKey.slice(6))
                    : getDiagnosisIcd11(record.diagnoses[0].diseaseKey),
                )
              : ''),
        };
      }
      return next;
    });
  };

  const updateDraftAuxExamPreset = (itemKey: string, preset: string) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      const existing = prev[itemKey];
      next[itemKey] = {
        checked: existing?.checked ?? false,
        result: preset,
        examSite: existing?.examSite ?? '',
        clinicalPurpose: existing?.clinicalPurpose ?? '',
        clinicalDiagnosis: existing?.clinicalDiagnosis ?? '',
      };
      return next;
    });
  };

  const updateDraftAuxExamResult = (itemKey: string, result: string) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      const existing = prev[itemKey];
      next[itemKey] = {
        checked: existing?.checked ?? false,
        result,
        examSite: existing?.examSite ?? '',
        clinicalPurpose: existing?.clinicalPurpose ?? '',
        clinicalDiagnosis: existing?.clinicalDiagnosis ?? '',
      };
      return next;
    });
  };

  const updateDraftAuxExamField = (
    itemKey: string,
    field: 'examSite' | 'clinicalPurpose' | 'clinicalDiagnosis',
    value: string,
  ) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      const existing = prev[itemKey];
      next[itemKey] = {
        checked: existing?.checked ?? true,
        result: existing?.result ?? '',
        examSite: field === 'examSite' ? value : existing?.examSite ?? '',
        clinicalPurpose:
          field === 'clinicalPurpose'
            ? value
            : existing?.clinicalPurpose ?? '',
        clinicalDiagnosis:
          field === 'clinicalDiagnosis'
            ? value
            : existing?.clinicalDiagnosis ?? '',
      };
      return next;
    });
  };

  const confirmAuxPrescribeDialog = () => {
    setAuxExamChecked(auxExamDraft);
    setCustomExamNames(auxExamDraftCustomNames);
    // 开具后同步：新勾选项 result 为空 → 显示为【待查】
    syncAuxExamToRecordWithCustom(auxExamDraft, auxExamOther, auxExamDraftCustomNames);
    setAuxPrescribeDialogOpen(false);
  };

  const removeAuxExamItem = (key: string) => {
    const next = { ...auxExamChecked };
    delete next[key];
    setAuxExamChecked(next);
    if (key.startsWith('custom-exam-')) {
      const nextNames = { ...customExamNames };
      delete nextNames[key];
      setCustomExamNames(nextNames);
      syncAuxExamToRecordWithCustom(next, auxExamOther, nextNames);
    } else {
      syncAuxExamToRecordWithCustom(next, auxExamOther, customExamNames);
    }
  };

  const removeAuxExamOther = () => {
    setAuxExamOther('');
    syncAuxExamToRecordWithCustom(auxExamChecked, '', customExamNames);
  };

  // 已选检查项（用于 chip 展示）
  const selectedAuxExamItems = useMemo(() => {
    const items: { key: string; name: string; result: string }[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        const state = auxExamChecked[item.key];
        if (state?.checked) {
          const result = state.result.trim() || '待查';
          items.push({ key: item.key, name: item.name, result });
        }
      }
    }
    return items;
  }, [auxExamChecked]);

  const selectedAuxDraftItems = useMemo(() => {
    const items: { key: string; name: string; result: string }[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        const state = auxExamDraft[item.key];
        if (state?.checked) {
          const result = state.result.trim() || '待查';
          items.push({ key: item.key, name: item.name, result });
        }
      }
    }
    return items;
  }, [auxExamDraft]);

  // 统一药物搜索结果项类型
  type DrugSearchResult = {
    key: string;
    name: string;
    categoryName: string;
    englishName?: string;
    isPsychiatric: boolean;
    isCustom?: boolean;
  };

  // 搜索药物（精神科 + 全科）—— 含已选，用于弹窗内展示选中状态
  const drugResults = useMemo<(DrugSearchResult & { selected: boolean })[]>(() => {
    if (!drugQuery.trim()) return [];
    const q = drugQuery.toLowerCase();
    const selectedKeys = new Set(
      record?.prescriptions.map((p: PrescriptionItem) => p.drugKey) ?? [],
    );
    // 自定义药物按名称去重（每次添加生成新 key）
    const selectedCustomDrugNames = new Set(
      record?.prescriptions
        .filter((p: PrescriptionItem) => p.drugKey.startsWith('custom-drug-'))
        .map((p: PrescriptionItem) => (p.customName || '').toLowerCase()) ?? [],
    );
    const results: (DrugSearchResult & { selected: boolean })[] = [];

    // 精神科药物
    for (const m of Object.values(medications)) {
      const selected = selectedKeys.has(m.key);
      const nameMatch = m.genericName.toLowerCase().includes(q);
      const engMatch = m.englishName.toLowerCase().includes(q);
      const brandMatch = m.brandNames.some((b: string) =>
        b.toLowerCase().includes(q),
      );
      if (nameMatch || engMatch || brandMatch) {
        results.push({
          key: m.key,
          name: m.genericName,
          categoryName: m.categoryName,
          englishName: m.englishName,
          isPsychiatric: true,
          selected,
        });
      }
    }

    // 全科药物
    for (const g of GENERAL_MEDICATIONS) {
      const selected = selectedKeys.has(g.key);
      const nameMatch = g.name.toLowerCase().includes(q);
      const aliasMatch = g.aliases?.some((a: string) =>
        a.toLowerCase().includes(q),
      ) ?? false;
      if (nameMatch || aliasMatch) {
        results.push({
          key: g.key,
          name: g.name,
          categoryName: g.category,
          isPsychiatric: false,
          selected,
        });
      }
    }

    // 自定义药物（排在官方数据之后）
    const customDrugs = searchCustomClinicDrugs(drugQuery.trim());
    for (const cd of customDrugs) {
      if (results.length >= 15) break;
      const selected = selectedKeys.has(cd.key) || selectedCustomDrugNames.has(cd.name.toLowerCase());
      // 避免与官方结果重名
      if (results.some((r) => r.name === cd.name)) continue;
      results.push({
        key: cd.key,
        name: cd.name,
        categoryName: '自定义',
        isPsychiatric: false,
        isCustom: true,
        selected,
      });
    }

    return results.slice(0, 15);
  }, [drugQuery, record?.prescriptions]);

  // 从搜索结果添加药物（官方走 addPrescription，自定义走直接创建处方）
  const handleAddDrugFromSearch = (drugKey: string, isCustom: boolean) => {
    if (!record) return;
    if (!isCustom) {
      addPrescription(drugKey);
      return;
    }
    // 自定义药物：从 localStorage 读取保存的默认值，直接创建处方
    if (record.prescriptions.some((p: PrescriptionItem) => p.drugKey === drugKey)) return;
    const customDrugs = searchCustomClinicDrugs('');
    const saved = customDrugs.find((d) => d.key === drugKey);
    if (!saved) return;
    const rand = Math.random().toString(36).slice(2, 8);
    const newKey = `custom-drug-${rand}`;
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
    setRecord({
      ...record,
      prescriptions: [...record.prescriptions, item],
    });
    // 同步更新 localStorage 中的 key（用新生成的 key 替换旧 key，保持名称一致）
    // 这里不做 key 替换，因为搜索用名称匹配，名称一致即可复用
  };

  // 获取药物显示名（精神科 + 全科通用，优先本地数据，兜底走统一映射表）
  const getDrugDisplayName = (drugKey: string, customName?: string): string => {
    if (customName) return customName;
    const psych = medications[drugKey];
    if (psych) return psych.genericName;
    const gen = GENERAL_MEDS_BY_KEY[drugKey];
    if (gen) return gen.name;
    return getDrugDisplayNameMap(drugKey);
  };

  // 获取药物类别名
  const getDrugCategoryName = (drugKey: string): string => {
    const psych = medications[drugKey];
    if (psych) return psych.categoryName;
    const gen = GENERAL_MEDS_BY_KEY[drugKey];
    if (gen) return gen.category;
    return '';
  };

  // 处方添加：选药后打开厂家规格选择弹窗（不再直接添加）
  const addPrescription = (drugKey: string) => {
    if (!record) return;
    // 手动单药入口不属于 AI 批量队列，清空可能残留的待确认队列
    setPrescriptionQueue([]);
    // 去重：已存在则不添加
    if (record.prescriptions.some((p: PrescriptionItem) => p.drugKey === drugKey)) {
      return;
    }
    const byManufacturer = getMedicationByManufacturer(drugKey);
    if (byManufacturer.length === 0) {
      // 没有规格数据（如自定义药物分类），直接用默认值添加
      addPrescriptionImmediate(drugKey);
      return;
    }
    setManufacturerSelectDrugKey(drugKey);
    setSelectedManufacturer(byManufacturer[0].manufacturer);
    setManufacturerSelectEditIndex(null);
    setManufacturerSelectOpen(true);
    setDrugDialogOpen(false);
  };

  // 打开更换厂家规格弹窗（编辑已有处方）
  const openChangeManufacturer = (index: number) => {
    if (!record) return;
    const p = record.prescriptions[index];
    if (!p) return;
    const byManufacturer = getMedicationByManufacturer(p.drugKey);
    if (byManufacturer.length === 0) return;
    setManufacturerSelectDrugKey(p.drugKey);
    setSelectedManufacturer(p.manufacturer || byManufacturer[0].manufacturer);
    setManufacturerSelectEditIndex(index);
    setManufacturerSelectOpen(true);
  };

  // 把 AI 处方草稿（剂量/频次/用法/疗程/数量）回填到新建的处方行；AI 漏给时用本地药品库默认用法用量兜底
  const applyAiDrugDose = (item: PrescriptionItem): void => {
    const draft = aiDrugDoseRef.current[item.customName || ''] || aiDrugDoseRef.current[item.drugName || ''] || aiDrugDoseRef.current[item.drugKey] || {};
    const libDefaults = findDrugDefaults([
      item.drugName,
      item.customName,
      medications[item.drugKey]?.genericName,
      item.drugKey,
    ]);
    if (!draft.dose && !draft.frequency && !draft.usage && !libDefaults && !draft.specification && !draft.remark) return;
    // AI 已按剂量选好规格与厂家：直接落到处方行，避免再弹一次厂家规格窗
    if (draft.specification) {
      const allSpecs = getMedicationForms(item.drugKey).flatMap((form) => getMedicationSpecs(item.drugKey, form));
      const found = allSpecs.find((sp) => sp.label === draft.specification);
      item.specLabel = draft.specification;
      if (found) {
        item.form = found.form;
        item.dosageAmount = found.strength;
        item.dosageUnit = extractDoseUnitFromStrength(found.strength);
      }
      if (draft.manufacturer) item.manufacturer = draft.manufacturer;
    }
    const dose = parseAiDose(draft.dose || libDefaults?.dosage);
    if (dose.amount) {
      item.dosageAmount = dose.unit ? `${dose.amount}${dose.unit}` : dose.amount;
      if (dose.unit) item.dosageUnit = dose.unit;
    }
    const freq = normalizeAiFrequency(draft.frequency || libDefaults?.frequency);
    if (freq.frequency) item.frequency = freq.frequency;
    if (freq.preset) item.frequencyPreset = freq.preset;
    if (freq.timing) item.timing = freq.timing;
    const usage = normalizeAiUsage(draft.usage || libDefaults?.usage);
    if (usage) {
      item.usage = usage;
      item.route = usage;
    }
    const days = String(draft.days || '').replace(/[^\d.]/g, '');
    if (days) item.durationDays = days;
    if (draft.remark) item.remark = draft.remark;
    const aiQty = String(draft.quantity || '').replace(/[^\d]/g, '');
    // 盒数按「疗程天数 × 每日次数 × 单次片数 ÷ 每盒片数」向上取整，医师可在处方行手改
    const qty = aiComputeQuantity(days, item.frequency, item.specLabel, item.dosage) || aiQty;
    if (qty) {
      item.quantity = qty;
      if (!item.quantityUnit) item.quantityUnit = '盒';
    }
    // 用后即清，避免同药在后续门诊被旧草稿误套
    delete aiDrugDoseRef.current[item.drugKey];
    if (item.drugName) delete aiDrugDoseRef.current[item.drugName];
    if (item.customName) {
      delete aiDrugDoseRef.current[item.customName];
      delete aiDrugLabelRef.current[item.drugKey];
    }
  };

  // 确认添加/更换处方：用选好的厂家和规格创建处方条目
  const confirmAddPrescription = (manufacturer: string, specLabel: string) => {
    if (!record || !manufacturerSelectDrugKey) return;
    const drugKey = manufacturerSelectDrugKey;
    const byManufacturer = getMedicationByManufacturer(drugKey);
    const manuGroup = byManufacturer.find((g) => g.manufacturer === manufacturer);
    const spec = manuGroup?.specs.find((s) => s.label === specLabel);
    const form = spec?.form || getDefaultForm(drugKey);
    const strength = spec?.strength || '';
    const dosageUnit = extractDoseUnitFromStrength(strength);

    if (manufacturerSelectEditIndex !== null) {
      // 编辑模式：更新已有处方的厂家/规格/剂型/剂量
      const newPrescriptions = [...record.prescriptions];
      const item = { ...newPrescriptions[manufacturerSelectEditIndex] } as PrescriptionItem;
      item.manufacturer = manufacturer;
      item.specLabel = specLabel;
      item.form = form;
      item.dosageAmount = strength;
      item.dosageUnit = dosageUnit;
      recomputePrescriptionLegacy(item);
      newPrescriptions[manufacturerSelectEditIndex] = item;
      setRecord({ ...record, prescriptions: newPrescriptions });
      closeManufacturerSelect();
    } else {
      // 新增模式
      const item: PrescriptionItem = {
        drugKey,
        customName: aiDrugLabelRef.current[drugKey],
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
      applyAiDrugDose(item);
      recomputePrescriptionLegacy(item);
      setRecord((prev) => {
        if (!prev) return prev;
        if (prev.prescriptions.some((p: PrescriptionItem) => p.drugKey === drugKey)) return prev;
        return { ...prev, prescriptions: [...prev.prescriptions, item] };
      });
      // 出队当前项，继续弹出下一个待选规格药品；队列空则关窗
      const rest = prescriptionQueue.slice(1);
      setPrescriptionQueue(rest);
      if (rest.length === 0) closeManufacturerSelect();
      else openQueuedPrescription(rest);
    }

    setDrugQuery('');
  };

  // 直接添加处方（保留内部用：自定义药物、无规格数据的药物、AI 已选好规格的药物）
  const addPrescriptionWithSpec = (drugKey: string, specOverride?: string, manufacturerOverride?: string) => {
    if (!record) return;
    if (record.prescriptions.some((p: PrescriptionItem) => p.drugKey === drugKey)) {
      return;
    }
    // 读取默认剂型/规格/厂家，以及对应规格的剂量强度；AI 指定规格时以其为准
    const found = specOverride
      ? getMedicationForms(drugKey)
          .flatMap((form) => getMedicationSpecs(drugKey, form))
          .find((sp) => sp.label === specOverride)
      : undefined;
    const defaultForm = found?.form || getDefaultForm(drugKey);
    const defaultSpecLabel = specOverride || getDefaultSpecLabel(drugKey);
    const defaultManufacturer = manufacturerOverride || found?.manufacturers[0] || getDefaultManufacturer(drugKey);
    const specs = getMedicationSpecs(drugKey, defaultForm);
    const defaultStrength = found?.strength || specs[0]?.strength || '';
    const dosageUnit = extractDoseUnitFromStrength(defaultStrength);
    const item: PrescriptionItem = {
      drugKey,
      customName: aiDrugLabelRef.current[drugKey],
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
    // 同步计算 legacy 字段（dosage / duration 文本描述），保持新旧字段一致
    applyAiDrugDose(item);
    recomputePrescriptionLegacy(item);
    // 用函数式更新追加，避免 AI 一次勾选多药时闭包里的 record 互相覆盖，导致只落最后一味
    setRecord((prev) => {
      if (!prev) return prev;
      if (prev.prescriptions.some((p: PrescriptionItem) => p.drugKey === drugKey)) return prev;
      return { ...prev, prescriptions: [...prev.prescriptions, item] };
    });
    setDrugQuery('');
    // AI 从“添加药物”弹窗进入对话选药时，写入后要收回底层选药弹窗，避免药已落库但弹窗还盖在病历上
    setDrugDialogOpen(false);
  };

  const addPrescriptionImmediate = (drugKey: string) => addPrescriptionWithSpec(drugKey);

  // 关闭厂家规格弹窗并重置
  const closeManufacturerSelect = () => {
    setManufacturerSelectOpen(false);
    setManufacturerSelectDrugKey(null);
    setSelectedManufacturer('');
    setManufacturerSelectEditIndex(null);
  };

  // 弹出队列队首药品；队列空则关窗
  const openQueuedPrescription = (queue: string[]) => {
    const next = queue[0];
    if (!next) {
      closeManufacturerSelect();
      return;
    }
    const by = getMedicationByManufacturer(next);
    setManufacturerSelectDrugKey(next);
    setSelectedManufacturer(by[0]?.manufacturer || '');
    setManufacturerSelectEditIndex(null);
    setManufacturerSelectOpen(true);
    setDrugDialogOpen(false);
  };

  // AI 批量推荐：无规格药直接加入，有规格药入队逐个弹窗确认，避免后药覆盖先药
  const enqueuePrescriptions = (keys: string[]) => {
    if (!record) return;
    const pending: string[] = [];
    for (const k of keys) {
      if (record.prescriptions.some((x: PrescriptionItem) => x.drugKey === k)) continue;
      const draft = aiDrugDoseRef.current[k] || {};
      if (getMedicationByManufacturer(k).length === 0) addPrescriptionImmediate(k);
      else if (draft.specification) addPrescriptionWithSpec(k, draft.specification, draft.manufacturer);
      else pending.push(k);
    }
    if (pending.length === 0) return;
    const merged = [...prescriptionQueue, ...pending];
    setPrescriptionQueue(merged);
    if (!manufacturerSelectOpen) openQueuedPrescription(merged);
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

  // 删除指定位置的处方条目
  const removePrescription = (index: number) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    newPrescriptions.splice(index, 1);
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  // 更新处方单条字段（剂型、规格、用法用量等）
  // 级联逻辑：改变剂型时自动重置规格/厂家/剂量；改变规格时重置厂家/剂量
  const updatePrescriptionField = (
    index: number,
    field: keyof PrescriptionItem,
    value: string,
  ) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index], [field]: value } as PrescriptionItem;

    // 剂型变更：同步重置规格、厂家和剂量到新剂型的默认值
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

    // 规格变更：同步重置厂家和剂量到该规格的默认值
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

    // 疗程/频次/单次剂量/规格变动时，按规格自动换算应开几盒（医师仍可手动改盒数）
    const qtyFields: Array<keyof PrescriptionItem> = [
      'durationDays', 'frequency', 'frequencyPreset', 'dosage', 'dosageAmount', 'dosageUnit',
      'timing', 'form', 'specLabel',
    ];
    if (qtyFields.includes(field)) {
      recalcPrescriptionQty(item);
    }

    recomputePrescriptionLegacy(item);
    newPrescriptions[index] = item;
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  const togglePrescriptionMode = (index: number, mode: 'simple' | 'flexible') => {
    if (!record) return;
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
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  const handleFrequencyPresetChange = (index: number, preset: string) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index] } as PrescriptionItem;
    item.frequencyPreset = preset;

    if (preset === '自定义') {
      // 自定义：保留当前各时段值，不自动填充
    } else {
      // 根据模板把当前每次剂量（或第一个非空时段剂量）填到对应时段
      const baseDose = item.dosageAmount || item.morningDosage || item.noonDosage || item.eveningDosage || item.bedtimeDosage || '';
      const slots = getPresetTimeSlots(preset);
      // 先清空所有时段
      item.morningDosage = '';
      item.noonDosage = '';
      item.eveningDosage = '';
      item.bedtimeDosage = '';
      // 再填入选定时段
      for (const slot of slots) {
        if (slot === 'morning') item.morningDosage = baseDose;
        else if (slot === 'noon') item.noonDosage = baseDose;
        else if (slot === 'evening') item.eveningDosage = baseDose;
        else if (slot === 'bedtime') item.bedtimeDosage = baseDose;
      }
    }

    recalcPrescriptionQty(item);
    newPrescriptions[index] = item;
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  const updatePrescriptionTimeSlot = (
    index: number,
    slot: 'morningDosage' | 'noonDosage' | 'eveningDosage' | 'bedtimeDosage',
    value: string,
  ) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index], [slot]: value } as PrescriptionItem;
    recalcPrescriptionQty(item);
    newPrescriptions[index] = item;
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  // ===== 自定义诊断 =====
  const addCustomDiagnosis = () => {
    if (!record || !customDiagnosisName.trim()) return;
    const name = customDiagnosisName.trim();

    // 编辑模式：更新已有自定义诊断
    if (editingCustomId) {
      const id = editingCustomId;
      const diseaseKey = customDiagnosisIdToKey(id);
      customDiagActions.update.mutate(
        { id, name },
        {
          onSuccess: () => {
            // 同步更新已选诊断/初步印象中的名称
            const updateItem = (arr: DiagnosisItem[]): DiagnosisItem[] =>
              arr.map((d: DiagnosisItem) =>
                d.diseaseKey === diseaseKey
                  ? { ...d, customName: name }
                  : d,
              );
            setRecord({
              ...record,
              diagnoses: updateItem(record.diagnoses),
              preliminaryDiagnoses: updateItem(record.preliminaryDiagnoses),
            });
            setEditingCustomId(null);
            setCustomDiagnosisName('');
          },
          onError: (err) => {
            toast.error('更新失败：' + (err as Error).message);
          },
        },
      );
      return;
    }

    // 新增模式
    customDiagActions.create.mutate(
      { name },
      {
        onSuccess: (newDiag) => {
          const diseaseKey = customDiagnosisIdToKey(newDiag.id);
          const item: DiagnosisItem = {
            diseaseKey,
            customName: name,
          };
          const targetArr = diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
          if (targetArr.some((d: DiagnosisItem) => d.diseaseKey === diseaseKey)) {
            return;
          }
          if (diagnosisTarget === 'preliminary') {
            setRecord({
              ...record,
              preliminaryDiagnoses: [...record.preliminaryDiagnoses, item],
            });
          } else {
            setRecord({
              ...record,
              diagnoses: [...record.diagnoses, item],
            });
          }
          setCustomDiagnosisName('');
        },
        onError: (err) => {
          toast.error('添加失败：' + (err as Error).message);
        },
      },
    );
  };

  const handleEditCustomDiagnosis = (id: string): void => {
    const found = customDiagnosisList?.find((d) => d.id === id);
    if (!found) return;
    setEditingCustomId(id);
    setCustomDiagnosisName(found.name);
  };

  const handleDeleteCustomDiagnosis = (id: string): void => {
    if (!record) return;
    const diseaseKey = customDiagnosisIdToKey(id);
    customDiagActions.remove.mutate(id, {
      onSuccess: () => {
        // 同步从已选诊断/初步印象中移除
        setRecord({
          ...record,
          preliminaryDiagnoses: record.preliminaryDiagnoses.filter(
            (d: DiagnosisItem) => d.diseaseKey !== diseaseKey,
          ),
          diagnoses: record.diagnoses.filter(
            (d: DiagnosisItem) => d.diseaseKey !== diseaseKey,
          ),
        });
        if (editingCustomId === id) {
          setEditingCustomId(null);
          setCustomDiagnosisName('');
        }
      },
      onError: (err) => {
        toast.error('删除失败：' + (err as Error).message);
      },
    });
  };

  const cancelEditCustomDiagnosis = (): void => {
    setEditingCustomId(null);
    setCustomDiagnosisName('');
  };

  // ===== 自定义药物 =====
  // 自定义药：规格/剂量/频次/疗程任一变化，都按与库内药同一套规则自动换算应开盒数（医生仍可手改）
  const syncCustomDrugQuantity = (patch: {
    spec?: string;
    dosage?: string;
    freq?: string;
    days?: string;
  } = {}) => {
    const unit = customDrugUnit || '盒';
    if (unit === '片' || unit === 'ml') return;
    const auto = aiComputeQuantity(
      patch.days ?? customDrugDuration,
      patch.freq ?? customDrugFrequency,
      patch.spec ?? customDrugSpec,
      patch.dosage ?? customDrugDosage,
    );
    if (auto) setCustomDrugQuantity(auto);
  };

  const addCustomDrug = () => {
    if (!record || !customDrugName.trim()) return;
    const rand = Math.random().toString(36).slice(2, 8);
    const customKey = `custom-drug-${rand}`;
    const name = customDrugName.trim();
    // 数量还是默认「1」时按规格×剂量×频次×疗程自动折算，医生手改过的值保留
    const autoQtyForCustom = aiComputeQuantity(
      customDrugDuration.trim(),
      customDrugFrequency,
      customDrugSpec.trim(),
      customDrugDosage.trim(),
    );
    const rawQty = customDrugQuantity.trim();
    const finalQty = (!rawQty || rawQty === '1') && autoQtyForCustom ? autoQtyForCustom : rawQty || '1';
     const item: PrescriptionItem = {
       drugKey: customKey,
       customName: name,
       form: customDrugForm,
       specLabel: customDrugSpec.trim(),
       manufacturer: customDrugManufacturer.trim(),
        dosageAmount: customDrugDosage.trim(),
        dosageUnit: extractDoseUnitFromStrength(customDrugDosage.trim()),
        frequency: customDrugFrequency,
        timing: '',
        route: customDrugRoute,
        usage: customDrugUsage,
       durationDays: customDrugDuration.trim(),
       quantity: finalQty,
       quantityUnit: customDrugUnit || '盒',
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
     setRecord({
       ...record,
       prescriptions: [...record.prescriptions, item],
     });
     // 持久化到 localStorage，供下次搜索复用
     saveCustomClinicDrug({
       key: customKey,
       name,
       manufacturer: customDrugManufacturer.trim(),
       form: customDrugForm,
       specLabel: customDrugSpec.trim(),
       defaultDosage: customDrugDosage.trim(),
       defaultFrequency: customDrugFrequency,
       defaultUsage: customDrugUsage,
       defaultRoute: customDrugRoute,
     });
     // 重置表单
     setCustomDrugName('');
     setCustomDrugManufacturer('');
     setCustomDrugFormState('片剂');
     setCustomDrugSpec('');
     setCustomDrugDosage('');
     setCustomDrugFrequency(FREQUENCY_OPTIONS[0]);
     setCustomDrugRoute('');
     setCustomDrugDuration('');
     setCustomDrugQuantity('1');
     setCustomDrugFormOpen(false);
   };

  // ===== 自定义辅助检查项 =====
  const addCustomExamItem = () => {
    if (!auxExamCustomName.trim()) return;
    const rand = Math.random().toString(36).slice(2, 8);
    const customKey = `custom-exam-${rand}`;
    const customName = auxExamCustomName.trim();
    setAuxExamDraft((prev) => ({
      ...prev,
      [customKey]: {
        checked: true,
        result: '',
        examSite: '',
        clinicalPurpose: '',
        clinicalDiagnosis:
          record?.diagnoses[0]?.diseaseKey
            ? formatDiagnosisDualCode(
                getDiagnosisDisplay(record.diagnoses[0]),
                record.diagnoses[0].customIcd10 || getDiagnosisIcd10(record.diagnoses[0].diseaseKey),
                record.diagnoses[0].diseaseKey.startsWith('icd11:')
                  ? (record.diagnoses[0].subtype || record.diagnoses[0].diseaseKey.slice(6))
                  : getDiagnosisIcd11(record.diagnoses[0].diseaseKey),
              )
            : '',
      },
    }));
    setAuxExamDraftCustomNames((prev) => ({
      ...prev,
      [customKey]: customName,
    }));
    // 持久化到 localStorage，供下次复用
    saveCustomExamItem({ key: customKey, name: customName });
    setAuxExamCustomName('');
  };

  // 防抖定时器：辅助检查字段编辑时，避免每次按键都同步到 record
  // （每次同步都触发 setRecord → 整页重渲染 + QR 码重算）
  const auxSyncDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncAuxExamToRecordWithCustom = (
    checked: AuxExamChecked,
    other: string,
    customNames: Record<string, string>,
  ) => {
    const parts: string[] = [];
    /* 同一个检查项可能同时挂在“专科检查”和别的分类下，按名称去重，避免文书里出现两遍 */
    const emitted = new Set<string>();
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        const state = checked[item.key];
        if (state?.checked) {
          const dedupName = String(item.name || '').trim();
          if (dedupName && emitted.has(dedupName)) continue;
          if (dedupName) emitted.add(dedupName);
          const result = state.result.trim();
          let line: string;
          if (result) {
            line = `${item.name}：${result}`;
          } else {
            line = `【待查】${item.name}`;
          }
          const appParts: string[] = [];
          if (state.examSite?.trim()) appParts.push(`申请部位：${state.examSite.trim()}`);
          if (state.clinicalPurpose?.trim()) appParts.push(`目的：${state.clinicalPurpose.trim()}`);
          if (appParts.length > 0) {
            line += `\n[${appParts.join(' | ')}]`;
          }
          // 心理测评量表附加扫码测评提示
          // 心理测评量表：只有还没出结果时才提示“扫码测评”，已查过的不要再挂这个字样
          if (item.isScale && !result) {
            line += '（扫码测评）';
          }
          parts.push(line);
        }
      }
    }
    // 自定义检查项
    for (const [key, state] of Object.entries(checked)) {
      if (key.startsWith('custom-exam-') && state.checked) {
        const name = customNames[key] || '自定义检查';
        const result = state.result.trim();
        let line: string;
        if (result) {
          line = `${name}：${result}`;
        } else {
          line = `【待查】${name}`;
        }
        const appParts: string[] = [];
        if (state.examSite?.trim()) appParts.push(`申请部位：${state.examSite.trim()}`);
        if (state.clinicalPurpose?.trim()) appParts.push(`目的：${state.clinicalPurpose.trim()}`);
        if (appParts.length > 0) {
          line += `\n[${appParts.join(' | ')}]`;
        }
        parts.push(line);
      }
    }
    if (other.trim()) {
      parts.push(`其他：${other.trim()}`);
    }
    updateField('auxiliaryExam', parts.join('\n'));
  };

  // 辅助检查已选列表里展示自定义项（合并普通项和自定义项）
  const selectedAuxExamItemsWithCustom = useMemo(() => {
    const items: { key: string; name: string; result: string; examSite: string; clinicalPurpose: string; clinicalDiagnosis: string; isScale: boolean }[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        const state = auxExamChecked[item.key];
        if (state?.checked) {
          const result = state.result.trim() || '待查';
          items.push({
            key: item.key,
            name: item.name,
            result,
            examSite: state.examSite ?? '',
            clinicalPurpose: state.clinicalPurpose ?? '',
            clinicalDiagnosis: state.clinicalDiagnosis ?? '',
            isScale: !!item.isScale,
          });
        }
      }
    }
    // 自定义项
    for (const [key, state] of Object.entries(auxExamChecked)) {
      if (key.startsWith('custom-exam-') && state.checked) {
        const name = customExamNames[key] || '自定义检查';
        const result = state.result.trim() || '未填写';
        items.push({
          key,
          name,
          result,
          examSite: state.examSite ?? '',
          clinicalPurpose: state.clinicalPurpose ?? '',
          clinicalDiagnosis: state.clinicalDiagnosis ?? '',
          isScale: false,
        });
      }
    }
    return items;
  }, [auxExamChecked, customExamNames]);

  // ===== 治疗计划 =====
  const toggleTreatmentPlan = (key: string, name: string) => {
    if (!record) return;
    const exists = record.treatmentPlan.some((t) => t.key === key);
    let next: TreatmentPlanItem[];
    if (exists) {
      next = record.treatmentPlan.filter((t) => t.key !== key);
    } else {
      next = [...record.treatmentPlan, { key, name, type: 'general' }];
    }
    setRecord({ ...record, treatmentPlan: next });
  };

  const removeTreatmentPlan = (key: string) => {
    if (!record) return;
    setRecord({
      ...record,
      treatmentPlan: record.treatmentPlan.filter((t) => t.key !== key),
    });
  };

  // 自定义治疗/处理：不受固定 chip 限制，可直接写入自由文本
  const addCustomTreatmentPlan = () => {
    const name = customTreatmentName.trim();
    if (!record || !name) return;
    const key = `custom-treatment-${Date.now()}`;
    setRecord({
      ...record,
      treatmentPlan: [...record.treatmentPlan, { key, name, type: 'general' }],
    });
    setCustomTreatmentName('');
  };

  const updateTreatmentPlanName = (key: string, name: string) => {
    setRecord((prev) =>
      prev
        ? {
            ...prev,
            treatmentPlan: prev.treatmentPlan.map((t) => (t.key === key ? { ...t, name } : t)),
          }
        : prev,
    );
  };

  const updateSurgeryItemField = (
    key: string,
    field: 'surgeryDate' | 'anesthesia' | 'surgeon',
    value: string,
  ) => {
    if (!record) return;
    setRecord({
      ...record,
      treatmentPlan: record.treatmentPlan.map((t) => {
        if (t.key !== key) return t;
        return { ...t, [field]: value };
      }),
    });
  };

  const toggleRefuseTreatment = (key: string) => {
    if (!record) return;
    setRecord({
      ...record,
      treatmentPlan: record.treatmentPlan.map((t) => {
        if (t.key !== key) return t;
        return { ...t, refused: !t.refused };
      }),
    });
  };

  // 防抖同步辅助检查到 record（避免每次按键都触发整页重渲染）
  const debouncedSyncAuxToRecord = useCallback(
    (nextChecked: AuxExamChecked, other: string, names: Record<string, string>) => {
      if (auxSyncDebounceRef.current) {
        clearTimeout(auxSyncDebounceRef.current);
      }
      auxSyncDebounceRef.current = setTimeout(() => {
        syncAuxExamToRecordWithCustom(nextChecked, other, names);
      }, 200);
    },
    [],
  );

  // 主页面直接编辑辅助检查结果
  const updateExamResult = (key: string, result: string) => {
    const next = { ...auxExamChecked };
    const existing = next[key];
    next[key] = {
      checked: existing?.checked ?? true,
      result,
      examSite: existing?.examSite ?? '',
      clinicalPurpose: existing?.clinicalPurpose ?? '',
      clinicalDiagnosis: existing?.clinicalDiagnosis ?? '',
    };
    setAuxExamChecked(next);
    debouncedSyncAuxToRecord(next, auxExamOther, customExamNames);
  };

  const updateExamField = (
    key: string,
    field: 'examSite' | 'clinicalPurpose' | 'clinicalDiagnosis',
    value: string,
  ) => {
    const next = { ...auxExamChecked };
    const existing = next[key];
    next[key] = {
      checked: existing?.checked ?? true,
      result: existing?.result ?? '',
      examSite: field === 'examSite' ? value : existing?.examSite ?? '',
      clinicalPurpose:
        field === 'clinicalPurpose' ? value : existing?.clinicalPurpose ?? '',
      clinicalDiagnosis:
        field === 'clinicalDiagnosis'
          ? value
          : existing?.clinicalDiagnosis ?? '',
    };
    setAuxExamChecked(next);
    debouncedSyncAuxToRecord(next, auxExamOther, customExamNames);
  };

  const openAssessmentDialog = () => {
    // 从辅助检查系统（auxExamChecked）中读取已选量表
    const existingScales: string[] = [];
    for (const [key, state] of Object.entries(auxExamChecked)) {
      if (state?.checked && key.startsWith('scale-')) {
        existingScales.push(key.slice('scale-'.length));
      }
    }
    setAssessmentDraft(existingScales);
    setAssessmentSelfKeys(record.scaleSelfKeys ?? []);
    setAssessmentSearch('');
    setAssessmentCategory('all');
    setAssessmentRoleFilter('all');
    setAssessmentDialogOpen(true);
  };

  const toggleAssessmentScale = (scaleKey: string) => {
    setAssessmentDraft((prev) =>
      prev.includes(scaleKey)
        ? prev.filter((s) => s !== scaleKey)
        : [...prev, scaleKey],
    );
  };

  const confirmAssessmentDialog = () => {
    if (!record) return;
    // 将量表选择同步到辅助检查系统（auxExamChecked）
    const nextChecked = { ...auxExamChecked };
    // 先移除所有现有的 scale- 项
    for (const key of Object.keys(nextChecked)) {
      if (key.startsWith('scale-')) {
        delete nextChecked[key];
      }
    }
    // 添加新选择的量表
    for (const scaleKey of assessmentDraft) {
      const itemKey = `scale-${scaleKey}`;
      nextChecked[itemKey] = {
        checked: true,
        result: '',
        examSite: '',
        clinicalPurpose: '',
        clinicalDiagnosis: '',
      };
    }
    setAuxExamChecked(nextChecked);
    // 落库「转患者作答」的判定，查看页/打印二维码据此分流，不再把他评量表塞回医师评定
    setRecord((prev) =>
      prev
        ? { ...prev, scaleSelfKeys: assessmentSelfKeys.filter((k) => assessmentDraft.includes(k)) }
        : prev,
    );
    debouncedSyncAuxToRecord(nextChecked, auxExamOther, customExamNames);
    setAssessmentDialogOpen(false);
  };

  // 已保存到服务端的病历：点「转患者作答」立即落库，避免只改草稿、刷新后回退
  // 只落库「已在病历辅助检查里」的量表，避免弹窗里新选又取消时留下游离标记
  const persistScaleSelfKeysIfSaved = async (keys: string[]) => {
    if (!record || !UUID_REGEX.test(record.id)) return;
    const savedKeys = new Set<string>();
    try {
      for (const k of decodeAuxExamScalesFromText(record.auxiliaryExam).scaleKeys) savedKeys.add(k);
      for (const k of extractScaleKeysFromText(record.auxiliaryExam)) savedKeys.add(k);
    } catch {
      /* 解析失败就当作没有已保存量表，交给保存时统一写 */
    }
    const persistable = keys.filter((k) => savedKeys.has(k));
    const currentFlags = record.scaleSelfKeys ?? [];
    const effective = Array.from(new Set([...currentFlags.filter((k) => savedKeys.has(k)), ...persistable]));
    if (effective.length === 0 && currentFlags.length === 0) return;
    try {
      const hidden = applyScaleSelfKeys({ ...record, scaleSelfKeys: effective }, effective).signatureHidden;
      const before = JSON.stringify(record.signatureHidden ?? []);
      if (JSON.stringify(hidden) === before) return;
      await updateClinicRecord(record.id, { signatureHidden: hidden });
      setRecord((prev) => (prev ? { ...prev, scaleSelfKeys: effective, signatureHidden: hidden } : prev));
    } catch (err) {
      logger.warn('「转患者作答」即时落库失败', err);
      toast.error('「转患者作答」未能即时保存，请点「生成病历单」后再试');
    }
  };

  // ===== 手术选择弹窗 =====
  const openSurgeryDialog = () => {
    if (!record) return;
    // 新增单个手术：重置草稿，默认手术日期为今天
    setSurgeryDraft({
      name: '',
      code: '',
      surgeryDate: new Date().toISOString().slice(0, 10),
      anesthesia: '',
      surgeon: '',
      departments: [],
    });
    setSurgeryDialogOpen(true);
  };

  const updateSurgeryDraftField = (
    field: 'surgeryDate' | 'anesthesia' | 'surgeon',
    value: string,
  ) => {
    setSurgeryDraft((prev) => ({ ...prev, [field]: value }));
  };

  const addSurgeryDepartment = (dept: string) => {
    if (!dept.trim()) return;
    setSurgeryDraft((prev) => {
      if (prev.departments.includes(dept)) return prev;
      return { ...prev, departments: [...prev.departments, dept] };
    });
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
      code: item.code,
    }));
  };

  const confirmSurgeryDialog = () => {
    if (!record) return;
    if (!surgeryDraft.name.trim() || !surgeryDraft.code.trim()) {
      toast.error('请先选择手术项目');
      return;
    }
    const newItem: TreatmentPlanItem = {
      key: `surgery-${surgeryDraft.code}`,
      name: surgeryDraft.name,
      type: 'surgery',
      surgeryDate: surgeryDraft.surgeryDate,
      anesthesia: surgeryDraft.anesthesia,
      surgeon: surgeryDraft.surgeon,
      departments: surgeryDraft.departments,
      surgeryCode: surgeryDraft.code,
    };
    setRecord({
      ...record,
      treatmentPlan: [...record.treatmentPlan, newItem],
    });
    setSurgeryDialogOpen(false);
  };

  const buildApiPayload = (): CreateClinicRecordRequest => {
    if (!record) throw new Error('record is null');

    // 映射诊断：本地 DiagnosisItem → API ClinicDiagnosisItem
    const apiDiagnoses: ClinicDiagnosisItem[] = record.diagnoses.map(
      (di) => {
        const isCustom = di.diseaseKey.startsWith('cust:') || di.diseaseKey.startsWith('custom-user-');
        const isIcd10 = di.diseaseKey.startsWith('icd10:');
        const isIcd11 = di.diseaseKey.startsWith('icd11:');
        let displayName = '';
        if (isCustom && di.customName) {
          displayName = formatDiagnosisDualCode(
            di.customName,
            di.customIcd10,
            undefined,
          );
        } else if (isIcd10 || isIcd11) {
          const name = di.customName || di.diseaseKey;
          displayName = formatDiagnosisDualCode(
            name,
            isIcd10 ? (di.customIcd10 || di.diseaseKey.slice(6)) : undefined,
            isIcd11 ? (di.subtype || di.diseaseKey.slice(6)) : undefined,
          );
        } else {
          const baseName = getDiagnosisDisplay(di);
          const icd10 = di.customIcd10 ?? getDiagnosisIcd10(di.diseaseKey);
          const icd11 = getDiagnosisIcd11(di.diseaseKey);
          displayName = formatDiagnosisDualCode(baseName, icd10, icd11);
        }
        let icd10: string | undefined;
        let icd11: string | undefined;
        if (isIcd10) {
          icd10 = di.customIcd10 || di.diseaseKey.slice(6);
        } else if (isIcd11) {
          icd11 = di.subtype || di.diseaseKey.slice(6);
        } else {
          icd10 = di.customIcd10 ?? (getDiagnosisIcd10(di.diseaseKey) ?? undefined);
          icd11 = getDiagnosisIcd11(di.diseaseKey) ?? undefined;
        }
        return {
          diseaseKey: di.diseaseKey,
          displayName,
          customName: di.customName,
          episodeType: di.episodeType,
          severity: di.severity,
          subtype: di.subtype,
          course: di.course,
          specifiers: di.specifiers,
          icd10,
          icd11,
          isSuspected: di.isSuspected,
        };
      },
    );

      // 处方字段映射：本地 PrescriptionItem → API ClinicPrescriptionItem
      // 本地字段更丰富（含早/中/晚/睡前剂量等），API 字段扁平化输出
    const apiPrescriptions: ClinicPrescriptionItem[] =
      record.prescriptions.map((p) => {
        const psychMed = medications[p.drugKey];
        const genMed = GENERAL_MEDS_BY_KEY[p.drugKey];
        const drugName = p.customName || psychMed?.genericName || genMed?.name || p.drugKey;
        let durationDaysNum: number | undefined;
        if (p.durationDays) {
          const n = Number(p.durationDays);
          if (!isNaN(n)) durationDaysNum = n;
        }
        let quantityNum: number | undefined;
        if (p.quantity) {
          const n = Number(p.quantity);
          if (!isNaN(n)) quantityNum = n;
        }
        return {
          drugKey: p.drugKey,
          drugName,
          form: p.form,
          specLabel: p.specLabel,
          manufacturer: p.manufacturer,
          dosage: p.dosageAmount || p.dosage || undefined,
           frequency: p.frequency,
           timeOfDay: p.timing,
           route: p.route,
           usage: p.usage,
          durationDays: durationDaysNum,
          quantity: quantityNum,
          quantityUnit: p.quantityUnit || '盒',
          dosageMode: p.dosageMode,
          morningDosage: p.morningDosage,
          noonDosage: p.noonDosage,
          eveningDosage: p.eveningDosage,
          bedtimeDosage: p.bedtimeDosage,
           frequencyPreset: p.frequencyPreset,
           remark: p.remark,
         };
      });

    return {
      id: UUID_REGEX.test(record.id) ? record.id : undefined,
      recordNo: record.recordNo,
      patientName: record.patientName,
      gender: record.gender,
      age: record.age,
      phone: record.phone,
      visitMethod: record.visitMethod,
      cooperation: record.cooperation,
      occupation: record.occupation,
      education: record.education,
      ethnicity: record.ethnicity,
      nativePlace: record.nativePlace,
      address: record.address,
      department: record.department,
      departments: record.departments,
      visitDate: record.visitDate,
      chiefComplaint: record.chiefComplaint,
      presentIllness: record.presentIllness,
      pastHistory: record.pastHistory,
      personalHistory: record.personalHistory,
      familyHistory: record.familyHistory,
      physicalExam: record.physicalExam,
      auxiliaryExam: encodeAuxExamScalesIntoText(record.auxiliaryExam, record.auxiliaryExamScales),
      scaleSelfKeys: record.scaleSelfKeys ?? [],
      auxiliaryExamSpecialtyExams: record.auxiliaryExamSpecialtyExams,
      preliminaryImpressions: (record.preliminaryDiagnoses ?? []).map((d) => ({
        diseaseKey: d.diseaseKey,
        diseaseName: resolveDiagnosisItemName({
          diseaseKey: d.diseaseKey,
          // 选中 ICD 诊断时 displayName 才是用户看到的全名，必须优先落库，
          // 否则查看态会退回字典短名，与编辑态不一致
          diseaseName: d.displayName || d.customName,
          displayName: d.displayName,
          customName: d.customName,
        }) || d.customName || '',
        customName: d.customName,
        episodeType: d.episodeType,
        severity: d.severity,
        subtype: d.subtype,
        course: d.course,
        specifiers: d.specifiers,
        customIcd10: d.customIcd10,
        suspected: d.isSuspected ?? false,
        isSuspected: d.isSuspected ?? false,
      })),
      diagnoses: apiDiagnoses,
      treatmentPlan: record.treatmentPlan,
      nonDrugTreatment: record.nonDrugTreatment,
      healthEducation: record.healthEducation,
      prescriptions: apiPrescriptions,
      doctorName: displayDoctors.length > 0 ? displayDoctors.join(',') : (profile.name || getCurrentDoctorName('未设置')),
      // 「转患者作答」标记随 signatureHidden 一起落库（病历表无独立列，见 data/clinic.ts）
      signatureHidden: applyScaleSelfKeys(record, record.scaleSelfKeys ?? []).signatureHidden,
    };
  };

  // 打开住院证弹窗，自动填充患者信息
  const openHospitalCertDialog = (): void => {
    if (!record) return;
    const diagnosisText = record.diagnoses
      .map((d: DiagnosisItem) => {
        const name = getDiagnosisDisplay(d) || '';
        if (!name) return '';
        const icd10 = d.customIcd10 || getDiagnosisIcd10(d.diseaseKey);
        const isIcd11 = d.diseaseKey.startsWith('icd11:');
        const icd11 = isIcd11 ? (d.subtype || d.diseaseKey.slice(6)) : getDiagnosisIcd11(d.diseaseKey);
        return formatDiagnosisDualCode(name, icd10, icd11);
      })
      .filter(Boolean)
      .join('；');
    const primaryDoctorName = displayDoctors[0] || profile.name || '';
    const matchedDoctor = doctors.find((d) => d.name === primaryDoctorName);
    setHospitalCertForm({
      patientName: record.patientName || '',
      patientGender: record.gender || '',
      patientAge: record.age || '',
      contactPhone: record.phone || '',
      contactPerson: '',
      contactPersonPhone: '',
      preliminaryDiagnosis: diagnosisText || record.chiefComplaint || '',
      appointmentDepartment: String(record.department || '').split('·').filter(Boolean).pop() || '',
      appointmentWard: '',
      appointmentBed: '',
      outpatientDate: record.visitDate ? record.visitDate.split(' ')[0] : new Date().toISOString().split('T')[0],
      condition: 'normal',
      isDaycare: false,
      depositAmount: '2000',
      applyDepartment: String(record.department || '').split('·').filter(Boolean).pop() || '',
      prescribingDoctorName: primaryDoctorName,
      prescribingDoctorId: matchedDoctor?.id || '',
    });
    setAppointmentDeptId('');
    setApplyDeptId('');
    // 初始化病区选项：从后端床位实时汇总
    const initDept = record.department || '';
    void loadWardOptions(initDept);
    setHospitalCertOpen(true);

    if (record?.id) {
      setCertHistoryLoading(true);
      listHospitalCertificatesByClinic(record.id)
        .then((res) => {
          /* 双保险：即便后端忽略 clinicRecordId，也只保留本病历或同一患者的住院证，
             避免把别人的住院证串进当前患者的历史列表 */
          const items = (res.items || []).filter((c) => {
            const cid = String((c as { clinicRecordId?: string; clinic_record_id?: string }).clinicRecordId
              || (c as { clinicRecordId?: string; clinic_record_id?: string }).clinic_record_id
              || '');
            if (cid) return cid === String(record.id);
            const samePatient = String(c.patientName || '').trim() === String(record.patientName || '').trim()
              && String(c.patientGender || '').trim() === String(record.gender || '').trim();
            return samePatient;
          });
          setCertHistory(items);
        })
        .catch((err) => {
          logger.warn('加载历史住院证失败', err);
          setCertHistory([]);
        })
        .finally(() => {
          setCertHistoryLoading(false);
        });
    }
  };

  /* 从病历记录页点「开住院证」跳转过来（?cert=1）时，进入页面自动打开住院证弹窗并预填患者信息 */
  const certAutoOpenRef = useRef(false);
  useEffect(() => {
    if (certAutoOpenRef.current) return;
    if (!record?.id) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('cert') !== '1') return;
      certAutoOpenRef.current = true;
      openHospitalCertDialog();
      params.delete('cert');
      const search = params.toString();
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`,
      );
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record?.id]);

  // 提交住院证
  const handleHospitalCertSubmit = async (): Promise<void> => {
    if (!record || hospitalCertSubmitting) return;
    const requiredFields: Array<[keyof typeof hospitalCertForm, string]> = [
      ['patientName', '患者姓名'],
      ['patientGender', '患者性别'],
      ['patientAge', '患者年龄'],
      ['appointmentDepartment', '预约科室'],
      ['appointmentWard', '预约病区'],
      ['preliminaryDiagnosis', '初步诊断'],
      ['prescribingDoctorName', '开证医师'],
    ];
    const emptyFields: string[] = requiredFields
      .filter(([key, label]) => !String(hospitalCertForm[key] || '').trim())
      .map(([, label]) => label);
    if (emptyFields.length > 0) {
      toast.error(`请填写必填项：${emptyFields.join('、')}`);
      return;
    }
    setHospitalCertSubmitting(true);
    // 科室/病区名若带层级分隔符（如“精神病学科·…·临床心理二病区”），只保留末级名称入库
    const pickLeaf = (v?: string): string => String(v || '').split('·').filter(Boolean).pop() || '';
    try {
      const primaryDoctor = hospitalCertForm.prescribingDoctorName || displayDoctors[0] || profile.name || '';
      const result = await createHospitalCertificate({
        clinicRecordId: editId || (UUID_REGEX.test(String(record.id || '')) ? record.id : undefined),
        patientName: hospitalCertForm.patientName,
        patientGender: hospitalCertForm.patientGender || undefined,
        patientAge: hospitalCertForm.patientAge || undefined,
        contactPhone: hospitalCertForm.contactPhone || undefined,
        contactPerson: hospitalCertForm.contactPerson || undefined,
        contactPersonPhone: hospitalCertForm.contactPersonPhone || undefined,
        preliminaryDiagnosis: hospitalCertForm.preliminaryDiagnosis || undefined,
        appointmentDepartment: pickLeaf(hospitalCertForm.appointmentDepartment) || undefined,
         appointmentWard: pickLeaf(hospitalCertForm.appointmentWard) || undefined,
        appointmentBed: hospitalCertForm.appointmentBed || undefined,
        outpatientDate: hospitalCertForm.outpatientDate || undefined,
        condition: hospitalCertForm.condition,
        isDaycare: hospitalCertForm.isDaycare,
        depositAmount: Number(hospitalCertForm.depositAmount) || 0,
        applyDepartment: hospitalCertForm.applyDepartment || undefined,
        prescribingDoctorName: primaryDoctor || undefined,
        prescribingDoctorId: hospitalCertForm.prescribingDoctorId || undefined,
        /* 不随请求体提交电子签名：乐可真迹约 180KB，base64 后 240KB+，
           会把请求撑到网关上限而返回 Bad Request（用户看到的“开具住院证失败”）。
           签名不影响开证，预览/打印/导出图片/导出 Word 时按开证医师姓名从本地签名库取。 */
        doctorSignature: undefined,
      });
      // 后端未返回登记号时，用记录 id 后 8 位派生兜底（与入院登记页口径一致），保证住院证登记号不空
      const regNo = result.registrationNo || `ZZ${(result.id || '').slice(-8).toUpperCase()}`;
      const displayCert: typeof result = { ...result, registrationNo: regNo };
      toast.success(`住院证已开具成功\n登记号：${regNo}`);

      // 将住院证写入 localStorage，供入院登记页面读取
      try {
        const STORAGE_KEY = 'his_admission_certificates';
        const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const cert = {
          id: result.id,
          patientId: record.id,
          patientName: result.patientName,
          gender: result.patientGender || '',
          age: result.patientAge ? Number(result.patientAge) : 0,
          diagnosis: result.preliminaryDiagnosis || '',
          targetDepartment: result.appointmentDepartment || '',
          targetDeptId: appointmentDeptId || undefined,
          admissionDate: result.outpatientDate || result.createdAt,
          doctorName: result.prescribingDoctorName || '',
          doctorId: result.prescribingDoctorId || undefined,
          createdAt: result.createdAt,
          status: 'pending' as const,
          admissionReason: hospitalCertForm.preliminaryDiagnosis || '',
        };
        all.push(cert);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      } catch (e) {
        logger.error('写入住院证本地存储失败', e);
      }

      setLastHospitalCert(displayCert);
      setHospitalCertOpen(false);
      setIsHistoryCertView(false);
      setHospitalCertPrintOpen(true);
    } catch (err: unknown) {
      logger.error('开具住院证失败', err);
      const errData = (err as { response?: { data?: { error?: { message?: string; fieldErrors?: Record<string, string[]>; code?: string } } } })?.response?.data?.error;
      const msg = errData?.message;
      const fieldErrors = errData?.fieldErrors;
      let detail = '';
      if (fieldErrors && Object.keys(fieldErrors).length > 0) {
        detail = Object.entries(fieldErrors)
          .map(([field, errs]) => `${field}：${(errs || []).join('，')}`)
          .join('；');
      }
      toast.error(detail
        ? `开具住院证失败（${msg || '参数错误'}）：${detail}`
        : (msg ? `开具住院证失败：${msg}` : '开具住院证失败，请重试'));
    } finally {
      setHospitalCertSubmitting(false);
    }
  };

  // 保存后回读校验：服务端若把正文吞掉（旧版 PATCH 快照覆盖、网关截断），
  // 这里再补一次 upsert，仍为空就明确报错，避免“页面看起来保存了、打开却全空”。
  const verifyClinicalFieldsPersisted = async (
    id: string,
    expected: CreateClinicRecordRequest,
  ): Promise<boolean> => {
    const hasExpected = [
      expected.chiefComplaint,
      expected.presentIllness,
      expected.pastHistory,
      expected.personalHistory,
      expected.familyHistory,
      expected.physicalExam?.general,
    ].some((v) => String(v || '').trim());
    if (!hasExpected) return true;
    const persisted = await getClinicRecord(id);
    if (!persisted) return false;
    return [
      persisted.chiefComplaint,
      persisted.presentIllness,
      persisted.pastHistory,
      persisted.personalHistory,
      persisted.familyHistory,
      persisted.physicalExam?.general,
    ].some((v) => String(v || '').trim());
  };

  // 保存病历并跳转到预览页
  // 保存策略：先写本地，点“生成病历单”后门诊病历列表立即可见；
  // 再同步云端，同步失败保留本地记录并明确提示。
  // 编辑模式（有 editId）：走更新接口，保持原 id 不变

  /* 门诊开出的辅助检查：按项目名反查检查价目；同时推断 HIS 检查申请类型 */
  const lookupExamPrice = (name: string): number => {
    const nm = String(name || '').trim();
    if (!nm) return 0;
    const exact = EXAM_ITEMS.find((it) => it.name === nm);
    if (exact && typeof exact.price === 'number') return exact.price;
    const fuzzy = EXAM_ITEMS.find((it) => nm.includes(it.name) || it.name.includes(nm));
    return fuzzy && typeof fuzzy.price === 'number' ? fuzzy.price : 0;
  };
  const clinicExamRequestType = (category: string, name: string): 'lab' | 'radiology' | 'ultrasound' | 'ecg' | 'endoscopy' | 'pathology' => {
    const text = `${category || ''}${name || ''}`;
    if (/病理/.test(text)) return 'pathology';
    if (/内镜|胃镜|肠镜|支气管镜/.test(text)) return 'endoscopy';
    if (/心电|脑电|肌电|电图/.test(text)) return 'ecg';
    if (/超声|彩超|B超/.test(text)) return 'ultrasound';
    if (/放射|CT|MRI|磁共振|X线|DR|造影|核医学/.test(text)) return 'radiology';
    return 'lab';
  };

  /* 模拟门诊开出的药品/治疗/手术同步落到 HIS 收费：生成一条门诊处方并送入收费中心，
     患者端「门诊缴费」才能看到并缴费。
     关键点：
     ① 与 HIS 里这张病历已存在的收费条目比对，只推「本次新增」的——编辑病历时补开的药也能推上去；
     ② 重复保存不会重复开单（按药名/项目名去重）；
     ③ 治疗、手术带默认单价（见 data/treatment-prices.ts），不再是 0 元。 */
  const pushClinicOrdersToBilling = async (
    target: ClinicRecord,
    recordId: string,
    examItems?: Array<{ name: string; category?: string; indication?: string }>,
  ) => {
    try {
      const entries: Array<{ name: string; item: Record<string, unknown> }> = [];
      (target.prescriptions || []).forEach((p) => {
        const spec = DRUG_SPEC_LIST.find((d) => d.id === p.drugKey);
        const name = p.drugName || p.customName || spec?.genericName || '';
        if (!name) return;
        const unitPrice = Number(spec?.price || 0);
        const qty = Math.max(1, Number(p.quantity || 1) || 1);
        entries.push({
          name,
          item: {
            drugKey: p.drugKey,
            drugName: name,
            specLabel: [p.specLabel || spec?.spec, p.manufacturer || spec?.manufacturer].filter(Boolean).join(' · '),
            dosage: p.dosage || p.dosageAmount || spec?.defaultDosage,
            frequency: p.frequency || spec?.defaultFrequency,
            route: p.route || p.usage || spec?.defaultUsage,
            quantity: qty,
            unit: p.quantityUnit || spec?.unit || '盒',
            unitPrice,
            subtotal: Number((qty * unitPrice).toFixed(2)),
            durationDays: Number(String(p.duration || '').replace(/[^\d]/g, '')) || undefined,
            remark: p.remark,
          },
        });
      });
      (target.treatmentPlan || []).forEach((t) => {
        if (!t || !t.name) return;
        const isSurgery = t.type === 'surgery';
        const priced = getTreatmentDefaultPrice(t.name, t.type);
        const unitPrice = Number(t.price ?? priced.price ?? 0);
        const label = `${isSurgery ? '【手术】' : '【治疗】'}${t.name}`;
        entries.push({
          name: label,
          item: {
            drugName: label,
            quantity: 1,
            unit: isSurgery ? '例' : (priced.unit || '次'),
            unitPrice,
            subtotal: Number(unitPrice.toFixed(2)),
            remark: [t.surgeryDate, t.anesthesia, t.surgeon, t.details].filter(Boolean).join(' · ') || undefined,
          },
        });
      });
      (examItems || []).forEach((ex) => {
        if (!ex || !ex.name) return;
        const label = `【检查】${ex.name}`;
        const price = lookupExamPrice(ex.name);
        entries.push({
          name: label,
          item: {
            drugName: label,
            quantity: 1,
            unit: '项',
            unitPrice: price,
            subtotal: Number(price.toFixed(2)),
            remark: ex.category || undefined,
          },
        });
      });
      if (!entries.length) return;

      /* 查这张病历在 HIS 里已经开过的条目（按 patientName 拉取后按 clinicRecordId 过滤） */
      const billedNames = new Set<string>();
      try {
        const existing = await listPrescriptions({
          page: 1,
          pageSize: 100,
          patientName: target.patientName || undefined,
        });
        (existing.items || [])
          .filter((p) => String((p as { clinicRecordId?: string }).clinicRecordId || '') === recordId)
          .forEach((p) => {
            (p.items || []).forEach((it) => {
              const nm = String((it as { drugName?: string }).drugName || '');
              if (nm) billedNames.add(nm);
            });
          });
      } catch {
        /* 查不到就按全量推送（宁可多一次提示，也不漏收费） */
      }

      const fresh = entries.filter((e) => !billedNames.has(e.name));
      if (!fresh.length) return;

      const created = await createPrescription({
        prescriptionType: 'outpatient',
        patientName: target.patientName,
        patientNo: target.outpatientNo || undefined,
        department: target.department,
        diagnosis: (target.diagnoses || []).map((d) => d.displayName || d.diseaseKey).filter(Boolean).join('、') || undefined,
        prescribingDoctor: target.doctorName || '医生',
        clinicRecordId: recordId,
        items: fresh.map((e) => e.item),
      });
      if (created && created.id) await sendPrescriptionsToPayment([created.id]);
    } catch {
      /* 收费推送失败不影响病历保存，医生可在收费窗口补录 */
    }

    /* 辅助检查推 HIS 检查申请：检查/检验科室工作站才能看到这张申请单 */
    if (examItems && examItems.length) {
      try {
        const doneExams = new Set<string>();
        try {
          const allExams = await listExamRequests({});
          (allExams || []).forEach((e) => {
            if (String((e as { clinicRecordId?: string }).clinicRecordId || '') !== recordId) return;
            const nm = String((e as { examItem?: string }).examItem || '');
            if (nm) doneExams.add(nm);
          });
        } catch {
          /* 拉不到已有申请就按全量推 */
        }
        for (const ex of examItems) {
          if (!ex || !ex.name || doneExams.has(ex.name)) continue;
          try {
            await createExamRequest({
              requestType: clinicExamRequestType(ex.category || '', ex.name),
              clinicRecordId: recordId,
              examItem: ex.name,
              examCategory: ex.category || '辅助检查',
              clinicalIndication: ex.indication || '',
              orderingDoctor: target.doctorName || undefined,
              departmentTo: target.department || undefined,
            });
          } catch {
            /* 单条失败不影响其它检查 */
          }
        }
      } catch {
        /* 检查申请推送失败不影响病历保存 */
      }
    }
  };

  const handleGenerate = async () => {
    if (!record || isSubmitting) return;

    if (!String(record.patientName || '').trim()) {
      toast.error('请先填写患者姓名后再保存病历');
      return;
    }

    const isEditMode = !!editId;

    /* 本次病历里的辅助检查（排除量表）：保存时一并推 HIS 检查申请 + 计费 */
    const examPushList = selectedAuxExamItemsWithCustom
      .filter((it) => !it.isScale)
      .map((it) => {
        const cat = AUXILIARY_EXAM_CATEGORIES.find((c) => c.items.some((x) => x.key === it.key));
        return { name: it.name, category: cat?.name || '辅助检查', indication: it.clinicalPurpose || '' };
      });

    setIsSubmitting(true);
    try {
      const payload = buildApiPayload();
      // 先落本地，确保点“生成病历单”后门诊病历列表立即可见；随后再同步云端。
      saveRecord(record);
      if (isEditMode && UUID_REGEX.test(record.id)) {
        await updateClinicRecord(record.id, payload);
        let effectiveId = record.id;
        let persisted = await verifyClinicalFieldsPersisted(effectiveId, payload);
        if (!persisted) {
          // 部分旧接口会忽略 PATCH 正文，改用 upsert 再补一次
          const upserted = await createClinicRecord(payload);
          effectiveId = upserted.id || effectiveId;
          persisted = await verifyClinicalFieldsPersisted(effectiveId, payload);
        }
        if (!persisted) {
          /* 服务端已接受保存，仅回读校验未命中字段时不要报“保存失败”，
             否则会把已经落库的病历当成失败稿，医生重复点保存还会产生重复病历 */
          logger.warn('病历已提交，但回读校验未命中全部字段', effectiveId);
        }
        const savedRecord = effectiveId === record.id ? record : { ...record, id: effectiveId };
        saveRecord(savedRecord);
        // 同步患者到全局存储
        try {
          syncPatientFromClinicRecord(savedRecord);
          notifyPatientStoreChanged();
        } catch (err) {
          logger.warn('同步患者到全局存储失败', err);
        }
        logger.info('病历已更新到后端', effectiveId);
        /* 编辑病历时补开的药品 / 治疗 / 手术同样要推收费，否则患者端缴费看不到 */
        await pushClinicOrdersToBilling(savedRecord, effectiveId, examPushList);
        toast.success('保存成功，病历已更新');
        setRecord(savedRecord);
        navigate(`/clinic/record/${effectiveId}`, {
          state: { serverSaved: true, localId: effectiveId, isEdit: isEditMode, stamped: recordStamped },
        });
      } else {
        const result = await createClinicRecord(payload);
        let persisted = await verifyClinicalFieldsPersisted(result.id, payload);
        if (!persisted) {
          /* 不要再用 create 重试：第一次已经创建成功，重试只会多出一份重复病历 */
          await updateClinicRecord(result.id, payload);
          persisted = await verifyClinicalFieldsPersisted(result.id, payload);
        }
        if (!persisted) {
          logger.warn('病历已创建，但回读校验未命中全部字段', result.id);
        }
        const oldLocalId = record.id;
        const updatedRecord: ClinicRecord = {
          ...record,
          id: result.id,
          recordNo: result.recordNo || record.recordNo,
          outpatientNo: result.outpatientNo || record.outpatientNo,
        };
        saveRecord(updatedRecord);
        // 同步患者到全局存储
        try {
          syncPatientFromClinicRecord(updatedRecord);
          notifyPatientStoreChanged();
        } catch (err) {
          logger.warn('同步患者到全局存储失败', err);
        }
        if (oldLocalId && oldLocalId !== result.id) {
          deleteRecord(oldLocalId);
        }
        await pushClinicOrdersToBilling(updatedRecord, result.id, examPushList);
        logger.info('病历已保存到后端', result.id);
        let fromPendingLink = false;
        try {
          const raw = sessionStorage.getItem(PENDING_ASSESSMENT_LINK_KEY);
          if (raw) {
            fromPendingLink = true;
            const pending = JSON.parse(raw) as { id?: string; userName?: string; requestedAt?: number };
            sessionStorage.removeItem(PENDING_ASSESSMENT_LINK_KEY);
            const requestedAt = Number(pending.requestedAt || 0);
            const fresh = requestedAt > 0 && Date.now() - requestedAt < 30 * 60 * 1000;
            if (
              pending.id &&
              fresh &&
              String(pending.userName || '').trim() === String(updatedRecord.patientName || '').trim()
            ) {
              const linked = await linkAssessmentToClinicRecord(pending.id, result.id, updatedRecord.patientName);
              if (linked) toast.success('历史测评报告已关联到本病历');
              else toast.warning('病历已保存，但历史报告未能自动关联，请到待关联页手动处理');
            }
          }
        } catch (linkErr) {
          logger.warn('新建病历后自动关联历史报告失败', linkErr);
          toast.warning('病历已保存，但历史报告自动关联失败，请到待关联页手动处理');
        }
        toast.success('保存成功，已存入门诊病历');
        setRecord(updatedRecord);
        navigate(`/clinic/record/${result.id}`, {
          state: { serverSaved: true, localId: oldLocalId, isEdit: isEditMode, stamped: recordStamped, fromPendingLink },
        });
      }
    } catch (err: unknown) {
      logger.error('保存病历到云端失败，转入本地保存', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '网络或云端服务不可用';
      try {
        saveRecord(record);
        syncPatientFromClinicRecord(record);
        notifyPatientStoreChanged();
      } catch (localErr) {
        logger.error('本地保存病历也失败', localErr);
      }
      toast.warning(`已保存到本地门诊病历，云端同步失败：${msg}`);
      setRecord(record);
      navigate(`/clinic/record/${record.id}`, {
        state: { serverSaved: false, isEdit: isEditMode, stamped: recordStamped },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!record) {
    if (loadError) {
      return (
        <div className="min-h-screen bg-[#fafbfc] flex flex-col items-center justify-center gap-4 px-6">
          <p className="text-[#4a5568] text-sm leading-relaxed text-center max-w-lg">{loadError}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLoadError(null);
                window.location.reload();
              }}
              className="px-4 py-2 rounded bg-[#2b6cb0] text-white text-sm hover:bg-[#23527c]"
            >
              重试
            </button>
            <button
              type="button"
              onClick={() => navigate('/clinic/my-records')}
              className="px-4 py-2 rounded border border-[#cbd5e0] bg-white text-[#4a5568] text-sm hover:bg-[#f7fafc]"
            >
              返回病历列表
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#fafbfc] flex items-center justify-center">
        <p className="text-[#718096]">加载中...</p>
      </div>
    );
  }

  const currentCombo = comboDraft
    ? DIAGNOSIS_COMBO_OPTIONS[comboDraft.diseaseKey]
    : null;

  return (
    <div ref={pageRef} className="min-h-screen" style={{ backgroundColor: '#e9f1f9' }}>
      <style>{`
        .clinic-field-textarea {
          border: 1px solid #d9e7f4 !important;
          background: #f8fbfe !important;
          border-radius: 3px;
          box-shadow: none !important;
          padding: 7px 10px !important;
          font-family: "SimSun", "宋体", serif;
          font-size: 13px;
          line-height: 1.75;
          color: #2d3748;
          resize: vertical;
          transition: border-color .15s, background .15s, box-shadow .15s;
        }
        .clinic-field-textarea::placeholder { color: #a8b6c5; }
        .clinic-field-textarea:hover { border-color: #c8dcf0 !important; }
        .clinic-field-textarea:focus {
          border-color: #90cdf4 !important;
          background: #fff !important;
          outline: none !important;
          box-shadow: 0 0 0 3px rgba(49,130,206,.08) !important;
        }
        .clinic-header-input {
          background: transparent;
          color: #fff;
          border: 0;
          border-bottom: 1px solid rgba(255,255,255,.28);
          border-radius: 0;
          padding: 1px 4px;
          font-size: 13px;
          text-align: center;
          outline: none;
          transition: border-color .15s, background .15s;
        }
        .clinic-header-input:focus {
          border-bottom-color: rgba(255,255,255,.8);
          background: rgba(255,255,255,.08);
        }
        .clinic-header-input::placeholder { color: rgba(255,255,255,.45); }
        .clinic-section-bar {
          min-height: 38px;
          background: linear-gradient(90deg, #e4f1fd 0%, #f4faff 70%, #ffffff 100%) !important;
          border-top: 1px solid #cfe3f4 !important;
          border-bottom: 1px solid #cfe3f4 !important;
          box-shadow: inset 3px 0 0 #2b6cb0;
          padding-top: 6px !important;
          padding-bottom: 6px !important;
          scroll-margin-top: 112px;
        }
        .clinic-section-bar h3 {
          border-left: 0 !important;
          padding-left: 6px !important;
          font-size: 14px !important;
          letter-spacing: .3px;
          color: #1b496f !important;
        }
        .clinic-patient-extra { animation: clinicReveal .18s ease-out; }
        @keyframes clinicReveal {
          from { opacity: 0; transform: translateY(-3px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      {/* 顶部患者信息栏 */}
      <div className="text-white sticky top-0 z-10 shadow-sm" style={{ background: 'linear-gradient(90deg, #173f63 0%, #1f4e79 60%, #2b6cb0 100%)' }}>
        <div className="mx-auto px-4 md:px-6 py-3" style={{ maxWidth: 1180 }}>
          <div className="flex items-center gap-2 text-sm text-white/90 flex-wrap">
            <Link to="/clinic" className="text-white/80 hover:text-white flex items-center gap-1 mr-2 whitespace-nowrap">← 返回挂号</Link>
            <span className="h-5 w-px bg-white/25" />
            <div className="w-8 h-8 rounded-[2px] bg-white/10 border border-white/25 flex items-center justify-center">
              <Stethoscope className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-bold whitespace-nowrap">门诊病历</h1>
            <span className="px-1.5 py-0.5 bg-white/15 border border-white/30 rounded-[2px] text-[10px] whitespace-nowrap">
              {isEditMode ? '编辑中' : '新建'}
            </span>
            <span className="h-5 w-px bg-white/25" />
            {isEditMode ? (
              <>
                <input
                  type="text"
                  value={record.patientName}
                  onChange={(e) => updatePatientField('patientName', e.target.value)}
                  className="clinic-header-input"
                  style={{ width: 88 }}
                  placeholder="姓名"
                />
                <span className="text-white/40">/</span>
                <input
                  type="text"
                  value={record.gender}
                  onChange={(e) => updatePatientField('gender', e.target.value)}
                  list="gender-options"
                  className="clinic-header-input"
                  style={{ width: 42 }}
                  placeholder="性别"
                />
                <datalist id="gender-options">
                  <option value="男" />
                  <option value="女" />
                </datalist>
                <span className="text-white/40">/</span>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={record.age}
                    onChange={(e) => updatePatientField('age', e.target.value)}
                    className="clinic-header-input"
                    style={{ width: 38 }}
                    placeholder="年龄"
                  />
                  <span className="text-white/70" style={{ fontSize: 12 }}>岁</span>
                </div>
              </>
            ) : (
              <>
                <span className="font-medium text-white">
                  {record.patientName}
                </span>
                <span className="text-white/40">|</span>
                 <span>{record.gender}</span>
                 <span className="text-white/40">|</span>
                 <span>{formatAge(record.age, '')}</span>
              </>
            )}
             <span className="text-white/40">|</span>
             <span>{getDepartmentDisplay(record.department, record.departments)}</span>
             {isMultiConsult(record.department, record.departments) && (
               <span className="px-1.5 py-0.5 bg-white/15 text-white border border-white/30 rounded-[2px] text-[10px] font-medium">
                 多科会诊
               </span>
             )}
             <span className="text-white/40">|</span>
             <span className="text-white/70">病历号：{record.recordNo}</span>
          </div>
          </div>
        </div>
       {/* 患者扩展信息卡片 */}
        <div className="mx-auto px-4 md:px-6 pt-4" style={{ maxWidth: 1180 }}>
          <section className="bg-white border border-[#bee3f8] rounded-[3px]" style={{ boxShadow: '0 6px 20px rgba(31,78,121,.07)' }}>
            <div className="flex items-center justify-between gap-3 px-5 py-2.5 border-b border-[#edf2f7] bg-[#f7fbff]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-1 h-4 bg-[#2b6cb0] rounded-sm" />
                <h2 className="text-sm font-bold text-[#1f4e79] whitespace-nowrap" style={{ fontFamily: '"SimSun", "宋体", serif' }}>患者信息</h2>
                <span className="text-[11px] text-[#718096] whitespace-nowrap">用于病历抬头，可随时修改</span>
              </div>
              <button
                type="button"
                onClick={() => setPatientMoreOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] text-[#2b6cb0] hover:text-[#1f4e79] whitespace-nowrap"
              >
                {patientMoreOpen ? '收起扩展信息' : '更多信息（4）'}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${patientMoreOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
            <div className="px-5 py-3">
            <div className="grid gap-x-4 gap-y-2.5 text-xs" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
               <div>
                  <label className="text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>就诊方式</label>
                  <ComboboxSelect
                    value={record.visitMethod}
                    onChange={(val) => updatePatientField('visitMethod', val)}
                    options={[
                      { value: '家属陪同就诊', label: '家属陪同就诊' },
                      { value: '独自就诊', label: '独自就诊' },
                      { value: '120送入', label: '120送入' },
                      { value: '门诊步行入院', label: '门诊步行入院' },
                    ]}
                    placeholder="请选择"
                    searchPlaceholder="搜索或输入..."
                    allowCustom={true}
                    size="sm"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>查体合作度</label>
                  <ComboboxSelect
                    value={record.cooperation}
                    onChange={(val) => updatePatientField('cooperation', val)}
                    options={[
                      { value: '合作', label: '合作' },
                      { value: '不合作', label: '不合作' },
                      { value: '无法查', label: '无法查' },
                    ]}
                    placeholder="请选择"
                    searchPlaceholder="搜索或选择..."
                    size="sm"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>文化程度</label>
                  <ComboboxSelect
                    value={record.education}
                    onChange={(val) => updatePatientField('education', val)}
                    options={[
                      { value: '小学', label: '小学' },
                      { value: '初中', label: '初中' },
                      { value: '高中', label: '高中' },
                      { value: '中专', label: '中专' },
                      { value: '大专', label: '大专' },
                      { value: '本科', label: '本科' },
                      { value: '硕士', label: '硕士' },
                      { value: '博士', label: '博士' },
                      { value: '文盲', label: '文盲' },
                      { value: '其他', label: '其他' },
                    ]}
                    placeholder="请选择"
                    searchPlaceholder="搜索或输入..."
                    allowCustom={true}
                    size="sm"
                    className="w-full"
                  />
                </div>
               {patientMoreOpen && (
                 <>
               <div>
                  <label className="text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>民族</label>
                  <ComboboxSelect
                    value={record.ethnicity}
                    onChange={(val) => updatePatientField('ethnicity', val)}
                    options={[
                      { value: '汉族', label: '汉族' },
                      { value: '蒙古族', label: '蒙古族' },
                      { value: '回族', label: '回族' },
                      { value: '藏族', label: '藏族' },
                      { value: '维吾尔族', label: '维吾尔族' },
                      { value: '壮族', label: '壮族' },
                      { value: '满族', label: '满族' },
                      { value: '苗族', label: '苗族' },
                      { value: '彝族', label: '彝族' },
                      { value: '土家族', label: '土家族' },
                    ]}
                    placeholder="请选择"
                    searchPlaceholder="搜索或输入..."
                    allowCustom={true}
                    size="sm"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>籍贯</label>
                  <ComboboxSelect
                    value={record.nativePlace}
                    onChange={(val) => updatePatientField('nativePlace', val)}
                    options={[
                      { value: '北京', label: '北京' },
                      { value: '上海', label: '上海' },
                      { value: '广东', label: '广东' },
                      { value: '浙江', label: '浙江' },
                      { value: '江苏', label: '江苏' },
                      { value: '山东', label: '山东' },
                      { value: '河南', label: '河南' },
                      { value: '四川', label: '四川' },
                      { value: '湖北', label: '湖北' },
                      { value: '湖南', label: '湖南' },
                    ]}
                    placeholder="请选择"
                    searchPlaceholder="搜索或输入..."
                    allowCustom={true}
                    size="sm"
                    className="w-full"
                  />
                </div>
                 <div>
                   <label className="text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>职业</label>
                   <ComboboxSelect
                     value={record.occupation}
                     onChange={(val) => updatePatientField('occupation', val)}
                     options={[
                       { value: '医生', label: '医生' },
                       { value: '教师', label: '教师' },
                       { value: '学生', label: '学生' },
                       { value: '工人', label: '工人' },
                       { value: '农民', label: '农民' },
                       { value: '公务员', label: '公务员' },
                       { value: '职员', label: '职员' },
                       { value: '自由职业', label: '自由职业' },
                       { value: '退休', label: '退休' },
                       { value: '无业', label: '无业' },
                     ]}
                     placeholder="请选择"
                     searchPlaceholder="搜索或输入..."
                     allowCustom={true}
                     size="sm"
                     className="w-full"
                   />
                 </div>
               <div style={{ gridColumn: '1 / -1' }}>
                 <label className="text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>住址</label>
                 <input
                   type="text"
                   value={record.address}
                   onChange={(e) => updatePatientField('address', e.target.value)}
                   placeholder="请输入住址"
                   className={inputClass}
                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                 />
               </div>
                 </>
               )}
            </div>
            </div>
          </section>
        </div>

       <main className="mx-auto px-4 md:px-6 py-4" style={{ maxWidth: 1180, paddingBottom: toolbarHeight ? toolbarHeight + 16 : 96 }}>
         <div
           className="bg-white border border-[#bee3f8] rounded-[3px]"
           style={{
             fontFamily: '"SimSun", "宋体", serif',
             color: '#1a202c',
             lineHeight: '1.8',
             fontSize: '14px',
             overflowX: 'clip',
             boxShadow: '0 8px 26px rgba(31,78,121,.07)',
           }}
         >
          {/* 病历卡头 */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-2.5 border-b border-[#edf2f7] bg-[#f7fbff]">
            <div className="flex min-w-0 items-center gap-2">
              <span className="w-1 h-4 bg-[#2b6cb0] rounded-sm flex-shrink-0" />
              <h2 className="text-sm font-bold text-[#1f4e79] whitespace-nowrap">门诊病历正文</h2>
              <span className="hidden text-[11px] text-[#718096] sm:inline">按科室模板填写，生成后自动存入门诊病历</span>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="text-[11px] text-[#a0aec0] whitespace-nowrap">病历号 {record.recordNo || '—'}</span>
              <div className="relative" ref={templateAnchorRef}>
                <button
                  type="button"
                  onClick={() => {
                    const next = !templatePanelOpen;
                    if (next) {
                      const right = templateAnchorRef.current?.getBoundingClientRect().right ?? window.innerWidth - 16;
                      setTemplateMenuWidth(Math.max(240, Math.min(320, Math.round(right - 8))));
                    }
                    setTemplatePanelOpen(next);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-sm border border-[#805ad5] text-[#805ad5] bg-white rounded-[2px] hover:bg-[#faf5ff] transition-colors"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  常用模板
                  <ChevronDown className="w-3 h-3" />
                </button>
                {templatePanelOpen && (
                  <div
                    className="absolute right-0 top-full z-30 mt-1 w-80 bg-white border border-[#bee3f8] rounded-[2px] shadow-lg p-3"
                    style={{ width: templateMenuWidth }}
                  >
                    {BUILTIN_CONSULT_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.key}
                        type="button"
                        onClick={() => applyBuiltinTemplate(tpl.key)}
                        className="w-full text-left rounded-[2px] px-3 py-2 hover:bg-[#f7fafc] transition-colors"
                      >
                        <div className="text-sm font-medium text-[#2c5282]">{tpl.name}</div>
                        <div className="text-xs text-[#718096] mt-0.5 leading-relaxed">{tpl.description}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 病史整块 AI 填录入口：一次回填主诉/现病史/既往史/个人史/家族史 */}
          <div id="consult-history" className="mt-1 mb-2 px-4 md:px-5 py-1 clinic-section-bar">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                病史
              </h3>
              {aiEnabled && (
                <button
                  type="button"
                  onClick={() => setHistoryGroupAiPanelOpen(true)}
                  title="AI 对话一次性填写主诉、现病史、既往史、个人史、家族史"
                  className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#1f4e79] bg-[#ebf8ff] border border-[#90cdf4] rounded-full hover:bg-[#dbeafe] hover:border-[#3182ce] transition-colors"
                >
                  <Brain size={12} />
                  AI 整块填写病史
                </button>
              )}
            </div>
          </div>

          {/* 主诉 */}
           <div className="mb-2">
             <div className="flex items-center justify-between gap-2 mb-1">
               <span style={labelStyle}>
                 主&#12288;&#12288;诉：
               </span>
               {aiFillButton('chiefComplaint', '主诉')}
             </div>
             <DCWriter
               value={record.chiefComplaint}
               onChange={(v) => updateField('chiefComplaint', v)}
               placeholder="请填写主诉，如：情绪低落3个月，加重1周"
               minHeight="56px"
               className="w-full clinic-field-textarea"
               toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
             />
             </div>

          {/* 现病史 */}
           <div className="mb-2">
             <div className="flex items-center justify-between gap-2 mb-1">
               <p className="mb-0" style={labelStyle}>
                 现&#12288;病&#12288;史：
               </p>
               {aiFillButton('presentIllness', '现病史')}
             </div>
             <div>
               <DCWriter
                 value={record.presentIllness}
                 onChange={(v) => updateField('presentIllness', v)}
                 placeholder={`起病时间：
诱因：
主要症状特点：
加重/缓解因素：
伴随症状：`}
                 minHeight="130px"
                 className="clinic-field-textarea"
                 toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
               />
              </div>
           </div>

          {/* 既往史 */}
           <div className="mb-2">
             <div className="flex items-center justify-between gap-2 mb-1">
               <span style={labelStyle}>
                 既&#12288;往&#12288;史：
               </span>
               {aiFillButton('pastHistory', '既往史')}
             </div>
             <div>
               <DCWriter
                 value={record.pastHistory}
                 onChange={(v) => updateField('pastHistory', v)}
                 placeholder="既往疾病史、手术外伤史、过敏史、预防接种史..."
                 minHeight="72px"
                 className="clinic-field-textarea"
                 toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
               />
             </div>
           </div>

           {/* 个人史 */}
           <div className="mb-2">
             <div className="flex items-center justify-between gap-2 mb-1">
               <span style={labelStyle}>
                 个&#12288;人&#12288;史：
               </span>
               {aiFillButton('personalHistory', '个人史')}
             </div>
             <div>
               <DCWriter
                 value={record.personalHistory}
                 onChange={(v) => updateField('personalHistory', v)}
                 placeholder="生活习惯、烟酒嗜好、月经史（女）、婚姻生育史、学习/工作情况..."
                 minHeight="72px"
                 className="clinic-field-textarea"
                 toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
               />
             </div>
           </div>

          {/* 家族史 */}
           <div className="mb-2">
             <div className="flex items-center justify-between gap-2 mb-1">
               <span style={labelStyle}>
                 家&#12288;族&#12288;史：
               </span>
               {aiFillButton('familyHistory', '家族史')}
             </div>
             <div>
               <DCWriter
                 value={record.familyHistory}
                 onChange={(v) => updateField('familyHistory', v)}
                 placeholder="家族中有无精神疾病史、遗传病史、近亲婚配史..."
                 minHeight="72px"
                 className="clinic-field-textarea"
                 toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
               />
             </div>
           </div>

          {/* 体格检查 */}
           <div id="consult-physical" className="mt-1 mb-2 px-4 md:px-5 py-1 clinic-section-bar">
             <div className="flex items-center justify-between gap-2">
               <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                 体格检查
               </h3>
               {aiEnabled && (
                 <button
                   type="button"
                   onClick={() => setPhysicalGroupAiPanelOpen(true)}
                   title="AI 对话一次性回填一般情况、神经精神检查与补充说明"
                   className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#1f4e79] bg-[#ebf8ff] border border-[#90cdf4] rounded-full hover:bg-[#dbeafe] hover:border-[#3182ce] transition-colors"
                 >
                   <Brain size={12} />
                   AI 整块填写体格检查
                 </button>
               )}
             </div>
           </div>
           <div className="mb-2">
            <p className="mb-1" style={labelStyle}>
              体 格 检 查：
            </p>
             <div className="pl-10 space-y-1">
                 <div className="flex items-start gap-2">
                 <span className="flex-shrink-0 pt-0.5 text-sm" style={labelStyle}>
                   一般情况：
                 </span>
                 {physicalAiButton('general', '一般情况')}
                 <DCWriter
                   value={record.physicalExam.general}
                   onChange={(v) => updatePhysicalExam('general', v)}
                   placeholder="体温、脉搏、呼吸、血压、神志..."
                   minHeight="60px"
                   className="flex-1 clinic-field-textarea"
                   toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
                 />
               </div>

               <div>
                 <p className="text-sm mb-1 flex items-center gap-2" style={labelStyle}>
                   神经精神检查：
                   {aiEnabled && (
                     <button
                       type="button"
                       onClick={() => setNeuroAiPanelOpen(true)}
                       title="AI 对话勾选神经精神检查"
                       className="flex-shrink-0 mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 text-xs text-[#2563eb] border border-[#bee3f8] rounded-[2px] hover:bg-[#ebf8ff]"
                     >
                       <Brain size={12} />
                       AI
                     </button>
                   )}
                 </p>
                 <div className="space-y-1">
                  {[
                    {
                      label: '意识',
                      field: 'consciousness' as const,
                      options: CONSCIOUSNESS_OPTIONS,
                    },
                    {
                      label: '定向力',
                      field: 'orientation' as const,
                      options: ORIENTATION_OPTIONS,
                    },
                    {
                      label: '感知觉',
                      field: 'perception' as const,
                      options: PERCEPTION_OPTIONS,
                    },
                    {
                      label: '思维',
                      field: 'thinking' as const,
                      options: THINKING_OPTIONS,
                    },
                    {
                      label: '情感',
                      field: 'emotion' as const,
                      options: EMOTION_OPTIONS,
                    },
                    {
                      label: '认知功能',
                      field: 'cognition' as const,
                      options: COGNITION_OPTIONS,
                    },
                    {
                      label: '意志行为',
                      field: 'behavior' as const,
                      options: BEHAVIOR_OPTIONS,
                    },
                  ].map((item) => (
                     <div key={item.field} className="space-y-1">
                       <div className="flex items-start gap-2">
                        <label className="text-xs text-[#4a5568] w-16 flex-shrink-0 pt-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                          {item.label}：
                        </label>
                       <div className="flex flex-wrap gap-1 flex-1">
                         {item.options.map((opt) => (
                           <button
                             key={opt}
                             type="button"
                             onClick={() =>
                               toggleNeuroPsychOption(item.field, opt)
                             }
                             className={`${chipClassBase} ${
                               record.physicalExam[item.field].includes(opt)
                                 ? chipActive
                                 : chipInactive
                             }`}
                             style={{ fontFamily: '"SimSun", "宋体", serif' }}
                           >
                             {opt}
                           </button>
                         ))}
                       </div>
                     </div>
                     <div className="flex items-start gap-2 pl-20">
                       <label className="text-xs text-[#718096] w-16 flex-shrink-0 pt-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                         补充说明：
                       </label>
                       <textarea
                         rows={1}
                         value={record.physicalExam[`${item.field}Notes` as PhysicalExamStringField]}
                         onChange={(e) =>
                           updatePhysicalExam(`${item.field}Notes` as PhysicalExamStringField, e.target.value)
                         }
                         placeholder="补充说明..."
                         className={`${textareaClass} flex-1 text-xs`}
                         style={{ fontFamily: '"SimSun", "宋体", serif', minHeight: 34, height: 'auto' }}
                       />
                     </div>
                   </div>
                  ))}

                   <div className="flex items-start gap-2">
                     <label className="text-xs text-[#4a5568] w-16 flex-shrink-0 pt-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                       补充说明：
                     </label>
                     {physicalAiButton('notes', '体格检查补充说明')}
                     <DCWriter
                       value={record.physicalExam.notes}
                       onChange={(v) => updatePhysicalExam('notes', v)}
                       placeholder="其他体格检查发现或补充说明..."
                       minHeight="60px"
                       className="flex-1 clinic-field-textarea"
                       toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
                     />
                   </div>
                </div>
              </div>
               {/* 专科检查：科室选择 + 添加按钮 */}
               <div className="flex flex-wrap items-center gap-2">
                 <span className="flex-shrink-0 text-sm" style={labelStyle}>
                   专科检查：
                 </span>
                 <div className="flex-1 flex" style={{ minWidth: 90, maxWidth: 200 }}>
                   <ComboboxSelect
                     value={auxSpecialtyDepartment}
                     onChange={(val) => setAuxSpecialtyDepartment(val || '')}
                     options={specialtyDeptOptions}
                     placeholder="选择科室"
                     searchPlaceholder="输入科室名搜索..."
                     allowCustom={true}
                     size="sm"
                     className="w-full"
                   />
                 </div>
                 <button
                   type="button"
                   onClick={addAuxSpecialtyExam}
                   disabled={!auxSpecialtyDepartment.trim()}
                   className="px-2.5 py-1 text-xs bg-[#38a169] text-white rounded-[2px] hover:bg-[#2f855a] transition-colors flex-shrink-0 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                 >
                   + 添加专科检查
                 </button>
               </div>
               {/* 专科检查列表 */}
               {(record.auxiliaryExamSpecialtyExams || []).length > 0 && (
                 <div className="space-y-1.5">
                   {(record.auxiliaryExamSpecialtyExams || []).map((item) => (
                     <div
                       key={item.id}
                       className="px-2 py-1.5 bg-[#ebf4ff] border border-[#bee3f8] rounded-[2px] space-y-1.5"
                     >
                       <div className="flex items-center justify-between gap-2">
                         <span className="text-xs text-[#3182ce] font-medium" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                           {normalizeSpecialtyExamEntry(item).label}
                         </span>
                         <button
                           type="button"
                           onClick={() => removeAuxSpecialtyExam(item.id)}
                           className="text-[#3182ce]/60 hover:text-[#c53030] flex-shrink-0"
                           aria-label={`删除${item.name}`}
                         >
                           <X className="w-3 h-3" />
                         </button>
                       </div>
                       <textarea
                         rows={1}
                         value={normalizeSpecialtyExamEntry(item).result}
                         onChange={(e) => updateAuxSpecialtyExam(item.id, { result: e.target.value })}
                         placeholder="请输入专科检查内容/结果"
                         className={`${textareaClass} text-xs`}
                         style={{ fontFamily: '"SimSun", "宋体", serif' }}
                       />
                       <div className="grid grid-cols-3 gap-1.5">
                         {specialtyHasExamSite(item.category) && (
                           <div>
                             <label className="text-[10px] text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                               检查部位
                             </label>
                             <ComboboxSelect
                               value={item.examSite || ''}
                               onChange={(val) => updateAuxSpecialtyExam(item.id, { examSite: val })}
                               options={(SPECIALTY_SITE_PRESETS[item.category] || []).map((s) => ({ value: s, label: s }))}
                               placeholder="请选择"
                               searchPlaceholder="输入或搜索..."
                               allowCustom={true}
                               size="sm"
                             />
                           </div>
                         )}
                         <div>
                           <label className="text-[10px] text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                             检查目的
                           </label>
                           <ComboboxSelect
                             value={item.examPurpose || ''}
                             onChange={(val) => updateAuxSpecialtyExam(item.id, { examPurpose: val })}
                             options={(SPECIALTY_PURPOSE_PRESETS[item.category] || []).map((s) => ({ value: s, label: s }))}
                             placeholder="请选择"
                             searchPlaceholder="输入或搜索..."
                             allowCustom={true}
                             size="sm"
                           />
                         </div>
                         <div>
                           <label className="text-[10px] text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                             临床诊断
                           </label>
                           <ComboboxSelect
                             value={item.clinicalDiagnosis || ''}
                             onChange={(val) => updateAuxSpecialtyExam(item.id, { clinicalDiagnosis: val })}
                             options={allSearchableDiagnoses.map((d) => ({ value: d.name, label: d.name }))}
                             placeholder="请选择"
                             searchPlaceholder="输入诊断名搜索..."
                             allowCustom={true}
                             size="sm"
                           />
                         </div>
                       </div>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          </div>

          {/* 辅助检查 */}
           <div id="consult-aux" className="mt-1 mb-2 px-4 md:px-5 py-1 clinic-section-bar">
             <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
               辅助检查
             </h3>
           </div>
           <div className="mb-2">
            <p className="mb-1" style={labelStyle}>
              辅 助 检 查：
            </p>
             <div className="pl-10 space-y-2">
               <div className="flex gap-2">
                 <button
                   type="button"
                   onClick={openAuxPrescribeDialog}
                   className="px-3 py-1.5 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] transition-colors"
                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                 >
                   开具检查
                 </button>
                 <button
                   type="button"
                   onClick={openAssessmentDialog}
                   className="px-3 py-1.5 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] transition-colors inline-flex items-center gap-1"
                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                 >
                   <Brain className="w-3.5 h-3.5" />
                   选择心理测评
                 </button>
                 {aiEnabled && (
                   <button
                     type="button"
                     onClick={() => setScaleAiPanelOpen(true)}
                     title="与 AI 对话，按病情和要求推荐心理量表"
                     className="px-3 py-1.5 text-sm border border-[#3182ce] text-[#3182ce] bg-white rounded-[2px] hover:bg-[#ebf4ff] transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                     style={{ fontFamily: '"SimSun", "宋体", serif' }}
                   >
                     <Brain className="w-3.5 h-3.5" />
                     AI 对话选量表
                   </button>
                 )}
               </div>

               {(selectedAuxExamItemsWithCustom.length > 0 || auxExamOther.trim()) && (
                 <div className="space-y-1.5">
                   {selectedAuxExamItemsWithCustom.map((item) => {
                     const hasAppInfo = item.examSite.trim() || item.clinicalPurpose.trim();
                     // 有测评报告时，结果栏直接回落报告分数，避免“已做过还显示待查”
                     const itemScaleKey = item.isScale ? getScaleKeyFromAuxExamKey(item.key) : null;
                     const fallbackReport = itemScaleKey
                       ? (scaleReportText[itemScaleKey.toLowerCase()] || scaleReportText[item.name.trim()] || '')
                       : '';
                     return (
                      <div
                        key={item.key}
                        className="px-2 py-1.5 bg-[#ebf4ff] border border-[#bee3f8] rounded-[2px]"
                      >
                        <div className="flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-[#3182ce] font-medium" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                {item.isScale ? stripSelfClinicianSuffix(item.name) : item.name}
                              </span>
                            </div>
                             <ComboboxSelect
                               value={auxExamChecked[item.key]?.result || fallbackReport || ''}
                               onChange={(val) => updateExamResult(item.key, val)}
                               options={AUX_EXAM_RESULT_PRESETS}
                               placeholder="待查"
                               searchPlaceholder="搜索或输入结果..."
                               allowCustom={true}
                               allowClear={true}
                               clearLabel="清除（恢复待查）"
                               size="sm"
                               className="w-full mt-1"
                               ariaLabel={`${item.name}检查结果`}
                             />
                            {hasAppInfo && (
                              <div className="mt-1 text-[10px] text-[#4a5568]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                申请：
                                {[item.examSite.trim() && `部位：${item.examSite.trim()}`, item.clinicalPurpose.trim() && `目的：${item.clinicalPurpose.trim()}`].filter(Boolean).join(' | ')}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAuxExamItem(item.key);
                            }}
                            className="text-[#3182ce]/60 hover:text-[#c53030] flex-shrink-0 mt-0.5"
                            aria-label="删除"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        {/* 心理测评量表：显示扫码测评二维码 */}
                         {(() => {
                           const scaleKey = getScaleKeyFromAuxExamKey(item.key);
                           if (!scaleKey) return null;
                           // 他评量表不出患者扫码入口，由医师/护士在病历页评定
                           const scaleName = SCALE_LIST_FOR_EXAM.find((s) => s.key === scaleKey)?.name || item.name;
                           const declaredAssessor = getScaleAssessor(scaleName);
                           // 他评量表默认不出患者扫码入口；但医生已手工「转患者作答」的要按自评处理，
                           // 否则门诊页提示「医师/护士评定」，病历页却写着「待患者作答」，两页互相打架。
                           const convertedToPatient =
                             declaredAssessor !== 'self'
                             && readScaleSelfKeys(
                               record as { scaleSelfKeys?: string[]; signatureHidden?: string[] } | null,
                             ).includes(scaleKey);
                           if (declaredAssessor !== 'self' && !convertedToPatient) {
                             return (
                               <div className="mt-2 pt-2 border-t border-[#bee3f8]/60 text-[11px] text-amber-700" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                 医师/护士评定量表，保存病历后在记录页「医师/护士评定」入口完成
                               </div>
                             );
                           }
                           /* 报告已经出来（result 有内容）就不再显示“扫码测评”二维码，
                              否则会出现“已查”却还挂着扫码入口的情况。 */
                           const st0 = auxExamChecked[item.key];
                           if ((st0 && String(st0.result || '').trim()) || fallbackReport) return null;
                           const scaleParams = new URLSearchParams();
                           /* 二维码带「本次全部待作答量表」，与量表检查单一致：
                              只带单项时患者答完这一项就会看到「本次检查已完成」，
                              其余几项永远漏答。 */
                           const pendingKeysAll = selectedAuxExamItemsWithCustom
                             .filter((it) => {
                               if (!it.isScale) return false;
                               const k = getScaleKeyFromAuxExamKey(it.key);
                               if (!k) return false;
                               const st = auxExamChecked[it.key];
                               if ((st && String(st.result || '').trim())
                                 || scaleReportText[k.toLowerCase()]
                                 || scaleReportText[it.name.trim()]) return false;
                               const n = SCALE_LIST_FOR_EXAM.find((s) => s.key === k)?.name || it.name;
                               const who = getScaleAssessor(n);
                               const conv = who !== 'self'
                                 && readScaleSelfKeys(
                                   record as { scaleSelfKeys?: string[]; signatureHidden?: string[] } | null,
                                 ).includes(k);
                               return who === 'self' || conv;
                             })
                             .map((it) => getScaleKeyFromAuxExamKey(it.key))
                             .filter((k): k is string => Boolean(k));
                           scaleParams.set(
                             'scales',
                             (pendingKeysAll.length > 0 ? pendingKeysAll : [scaleKey]).join(','),
                           );
                           if (editId && UUID_REGEX.test(editId)) scaleParams.set('clinicRecordId', editId);
                           if (record.patientName) scaleParams.set('name', record.patientName);
                           if (record.gender) scaleParams.set('gender', record.gender);
                           if (record.age) scaleParams.set('age', String(record.age));
                           if (record.department) scaleParams.set('department', record.department);
                           // 未登录患者读不到病历详情（403），把「转患者作答」标记直接带进链接
                           const selfKeysForQr = readScaleSelfKeys(
                             record as { scaleSelfKeys?: string[]; signatureHidden?: string[] } | null,
                           );
                           if (selfKeysForQr.length > 0) scaleParams.set('self', selfKeysForQr.join(','));
                           const scaleUrl = resolveShareUrl(`/clinic/assessment-task?${scaleParams.toString()}`);
                           return (
                             <div className="mt-2 pt-2 border-t border-[#bee3f8]/60 flex items-center gap-2">
                               <MemoizedQRCode value={scaleUrl} size={56} />
                               <div className="flex-1 min-w-0">
                                 <div className="text-[11px] text-[#2c5282] font-medium" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                   扫码测评
                                 </div>
                                 {convertedToPatient && (
                                   <div className="text-[10px] text-amber-700" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                     原他评量表，已转由患者扫码作答
                                   </div>
                                 )}
                                 <UniversalLink
                                   to={scaleUrl}
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   className="text-[10px] text-[#3182ce] hover:underline block truncate"
                                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                 >
                                   点击进入测评页
                                 </UniversalLink>
                               </div>
                               <QrCode className="w-4 h-4 text-[#3182ce]/40 flex-shrink-0" />
                             </div>
                          );
                        })()}
                        {!item.isScale && (
                        <div className="mt-1.5 pt-1.5 border-t border-[#bee3f8]/60 grid grid-cols-3 gap-1.5">
                          <div>
                            <label className="text-[10px] text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                              检查部位
                            </label>
                            <input
                              type="text"
                              value={auxExamChecked[item.key]?.examSite ?? ''}
                              onChange={(e) => updateExamField(item.key, 'examSite', e.target.value)}
                              placeholder="如：胸部"
                              className="w-full px-1.5 py-0.5 text-[10px] border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                              检查目的
                            </label>
                            <input
                              type="text"
                              value={auxExamChecked[item.key]?.clinicalPurpose ?? ''}
                              onChange={(e) => updateExamField(item.key, 'clinicalPurpose', e.target.value)}
                              placeholder="如：排查感染"
                              className="w-full px-1.5 py-0.5 text-[10px] border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-[#718096] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                              临床诊断
                            </label>
                            <input
                              type="text"
                              value={auxExamChecked[item.key]?.clinicalDiagnosis ?? ''}
                              onChange={(e) => updateExamField(item.key, 'clinicalDiagnosis', e.target.value)}
                              placeholder="临床诊断"
                              className="w-full px-1.5 py-0.5 text-[10px] border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] bg-white"
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            />
                          </div>
                        </div>
                        )}
                      </div>
                      );
                    })} 
                   {auxExamOther.trim() && (
                     <span
                       className="px-2 py-0.5 text-xs bg-[#f0fff4] text-[#38a169] border border-[#c6f6d5] rounded-[2px] inline-flex items-center gap-1 w-full"
                       style={{ fontFamily: '"SimSun", "宋体", serif' }}
                       title={`其他：${auxExamOther.trim()}`}
                     >
                       <span>其他：{auxExamOther.trim().length > 20 ? auxExamOther.trim().slice(0, 20) + '…' : auxExamOther.trim()}</span>
                       <button
                         type="button"
                         onClick={(e) => {
                           e.stopPropagation();
                           removeAuxExamOther();
                         }}
                         className="text-[#38a169]/60 hover:text-[#c53030] flex-shrink-0 ml-auto"
                         aria-label="删除"
                       >
                         <X className="w-3 h-3" />
                       </button>
                     </span>
                   )}
                 </div>
               )}

            </div>
          </div>

          {/* 开具检查弹窗 */}
           <Dialog open={auxPrescribeDialogOpen} onOpenChange={setAuxPrescribeDialogOpen}>
             <DialogContent
               className="max-w-3xl max-h-[88vh] flex flex-col p-0 overflow-hidden overflow-x-hidden"
               showCloseButton={false}
             >
                <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white flex items-center justify-between">
                  <DialogTitle
                    className="text-base text-white"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    开具辅助检查
                  </DialogTitle>
                  <button
                    type="button"
                    onClick={() => setExamAiPanelOpen(true)}
                    title="与 AI 对话，按病情和要求推荐检验/检查项目"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white/15 text-white rounded-[2px] hover:bg-white/25 transition-colors"
                  >
                    <Brain size={13} />
                    AI 对话选检查
                  </button>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto px-5 py-3 flex flex-col">
                  {/* 搜索框 */}
                  <div className="mb-3 flex-shrink-0">
                    <input
                      type="text"
                      value={auxExamSearch}
                      onChange={(e) => setAuxExamSearch(e.target.value)}
                      placeholder="搜索检查项目（如血常规、心电图、头颅MRI）"
                      className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:outline-none focus:border-[#3182ce]"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  </div>

                  {/* 已选项目固定显示 */}
                  {selectedAuxDraftItems.length > 0 && (
                    <div className="mb-3 px-3 py-2 bg-[#ebf8ff] border border-[#bee3f8] rounded text-xs flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      <span className="text-[#2c5282] font-medium">已选：</span>
                      <span className="text-[#1a202c]">
                        {selectedAuxDraftItems.map((s) => s.name).join('、')}
                      </span>
                    </div>
                  )}

                  {auxExamSearch.trim() ? (
                    // 搜索模式：跨大类平铺结果
                    <div className="flex-1 overflow-y-auto -mx-1 px-1">
                      {(() => {
                         const q = auxExamSearch.trim().toLowerCase();
                         const matches: { item: AuxExamItem; categoryName: string }[] = [];
                         for (const cat of AUXILIARY_EXAM_CATEGORIES) {
                           for (const item of cat.items) {
                             const matchName = item.name.toLowerCase().includes(q);
                             const matchKey = item.key.toLowerCase().includes(q);
                             const matchCat = cat.name.toLowerCase().includes(q);
                             const matchAlias = (item.aliases || []).some((alias) =>
                               alias.toLowerCase().includes(q),
                             );
                             if (matchName || matchKey || matchCat || matchAlias) {
                               matches.push({ item, categoryName: cat.name });
                             }
                           }
                         }
                        if (matches.length === 0) {
                          return (
                            <p className="text-center text-[#718096] text-xs py-6" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                              未找到匹配的检查项目
                            </p>
                          );
                        }
                        return (
                          <div className="space-y-1.5">
                            {matches.map(({ item, categoryName }) => {
                              const state = auxExamDraft[item.key];
                              const checked = state?.checked ?? false;
                              return (
                                <div
                                  key={item.key}
                                  className="flex items-center gap-2 px-2 py-1.5 border border-[#edf2f7] rounded-[2px] hover:bg-[#f7fafc]"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleDraftAuxExamItem(item.key)}
                                    className="w-4 h-4 accent-[#3182ce] flex-shrink-0 cursor-pointer"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="text-xs text-[#1a202c] truncate" style={{ fontFamily: '"SimSun", "宋体", serif' }} title={item.name}>
                                      {item.name}
                                    </div>
                                    <div className="text-[10px] text-[#a0aec0]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                      {categoryName}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    // 普通模式：分类 tab
                    <Tabs defaultValue={AUXILIARY_EXAM_CATEGORIES[0]?.key ?? 'lab'} className="flex-1 flex flex-col">
                      <TabsList className="mb-3 bg-[#f7fafc] p-0 rounded-[2px] border border-[#e2e8f0] flex-shrink-0">
                        {AUXILIARY_EXAM_CATEGORIES.map((cat) => (
                          <TabsTrigger
                            key={cat.key}
                            value={cat.key}
                            className="data-[state=active]:bg-[#3182ce] data-[state=active]:text-white data-[state=active]:border-[#3182ce] px-3 py-1 text-xs rounded-none border-0"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {cat.name}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      <div className="flex-1 overflow-y-auto">
                        {AUXILIARY_EXAM_CATEGORIES.map((cat) => (
                          <TabsContent key={cat.key} value={cat.key} className="mt-0 h-full">
                           <div className="space-y-1.5">
                              {cat.items.map((item: AuxExamItem) => {
                                const state = auxExamDraft[item.key];
                                const checked = state?.checked ?? false;
                                return (
                                  <div
                                    key={item.key}
                                    className={`px-2 py-1.5 border border-[#edf2f7] rounded-[2px] hover:bg-[#f7fafc] ${checked ? 'bg-[#f7fafc]' : ''}`}
                                  >
                                    <div className="flex items-center gap-2">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleDraftAuxExamItem(item.key)}
                                      className="w-4 h-4 accent-[#3182ce] flex-shrink-0 cursor-pointer"
                                    />
                                    <span
                                      className={`text-xs flex-shrink-0 w-32 truncate ${checked ? 'text-[#1a202c]' : 'text-[#a0aec0]'}`}
                                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                      title={item.name}
                                    >
                                      {item.name}
                                    </span>
                                    <div className="flex-1 text-[10px] text-[#a0aec0]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                      {item.defaultResult ? `默认结果：${item.defaultResult}` : ' '}
                                    </div>
                                    </div>
                                  </div>
                                );
                              })}
                           </div>
                          </TabsContent>
                        ))}
                      </div>
                    </Tabs>
                  )}

                 {/* 自定义检查项 */}
                 <div className="mt-4 border-t border-dashed border-[#e2e8f0] pt-3">
                   <label className="text-xs text-[#4a5568] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                     自定义检查项：
                   </label>
                   <div className="flex gap-2">
                     <input
                       type="text"
                       value={auxExamCustomName}
                       onChange={(e) => setAuxExamCustomName(e.target.value)}
                       placeholder="检查项目名 *"
                       className={`${inputClass} w-48 flex-shrink-0 px-3 py-2`}
                       style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                     />
                     <button
                       type="button"
                       onClick={addCustomExamItem}
                       className="px-4 py-2 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] transition-colors flex-shrink-0"
                       style={{ fontFamily: '"SimSun", "宋体", serif' }}
                     >
                       添加
                     </button>
                   </div>
                   {/* 历史自定义项（从 localStorage 读取，点击可快速添加） */}
                   {loadCustomExamItems().length > 0 && (
                     <div className="mt-2">
                       <label className="text-[11px] text-[#718096] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                         历史自定义：
                       </label>
                       <div className="flex flex-wrap gap-1">
                         {loadCustomExamItems()
                           .filter((saved) =>
                             !Object.entries(auxExamDraft).some(
                               ([k, v]) => k.startsWith('custom-exam-') && v?.checked && auxExamDraftCustomNames[k] === saved.name
                             )
                           )
                           .slice(0, 15)
                           .map((saved) => (
                             <button
                               key={saved.key}
                               type="button"
                               onClick={() => {
                                 const rand = Math.random().toString(36).slice(2, 8);
                                 const customKey = `custom-exam-${rand}`;
                                 setAuxExamDraft((prev) => ({
                                   ...prev,
                                   [customKey]: {
                                     checked: true,
                                     result: '',
                                     examSite: '',
                                     clinicalPurpose: '',
                                     clinicalDiagnosis:
                                       record?.diagnoses[0]?.diseaseKey
                                         ? formatDiagnosisDualCode(
                                             getDiagnosisDisplay(record.diagnoses[0]),
                                             record.diagnoses[0].customIcd10 || getDiagnosisIcd10(record.diagnoses[0].diseaseKey),
                                             record.diagnoses[0].diseaseKey.startsWith('icd11:')
                                               ? (record.diagnoses[0].subtype || record.diagnoses[0].diseaseKey.slice(6))
                                               : getDiagnosisIcd11(record.diagnoses[0].diseaseKey),
                                           )
                                         : '',
                                   },
                                 }));
                                 setAuxExamDraftCustomNames((prev) => ({
                                   ...prev,
                                   [customKey]: saved.name,
                                 }));
                               }}
                               className="px-2 py-0.5 text-xs bg-white text-[#4a5568] border border-dashed border-[#cbd5e0] rounded-[2px] hover:bg-[#f0fff4] hover:border-[#38a169] hover:text-[#38a169] transition-colors"
                               style={{ fontFamily: '"SimSun", "宋体", serif' }}
                             >
                               + {saved.name}
                             </button>
                           ))}
                       </div>
                     </div>
                   )}
                    {/* 已添加的自定义项 */}
                   {Object.entries(auxExamDraft).filter(([k]) => k.startsWith('custom-exam-')).length > 0 && (
                     <div className="flex flex-wrap gap-1 mt-2">
                       {Object.entries(auxExamDraft)
                         .filter(([k]) => k.startsWith('custom-exam-') && auxExamDraft[k]?.checked)
                         .map(([key]) => (
                           <span
                             key={key}
                             className="px-2 py-0.5 text-xs bg-[#f0fff4] text-[#38a169] border border-[#c6f6d5] rounded-[2px] inline-flex items-center gap-1"
                             style={{ fontFamily: '"SimSun", "宋体", serif' }}
                           >
                             <span>
                               【待查】{auxExamDraftCustomNames[key] || '自定义检查'}
                             </span>
                             <button
                               type="button"
                               onClick={() => {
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
                               }}
                               className="text-[#38a169]/60 hover:text-[#c53030] flex-shrink-0"
                               aria-label="删除自定义检查项"
                             >
                               <X className="w-3 h-3" />
                             </button>
                           </span>
                         ))}
                    </div>
                  )}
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
                  onClick={confirmAuxPrescribeDialog}
                  className="px-4 py-1.5 text-sm bg-[#3182ce] text-white rounded-[2px] hover:bg-[#2c5282] transition-colors"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  确认开具
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* 初步印象 */}
           <div className="mt-1 mb-2 -mx-4 md:-mx-5 px-4 md:px-5 py-1 bg-[#fffaf0] border-y border-[#feebc8]">
             <h3 className="text-sm font-bold text-[#c05621] pl-2 border-l-2 border-[#dd6b20]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
               初步印象
             </h3>
           </div>
           <div className="mb-2">
            <p className="mb-1" style={labelStyle}>
              初步印象：
            </p>
            <div className="pl-10 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setDiagnosisTarget('preliminary');
                  setDiagnosisDialogOpen(true);
                }}
                className="px-3 py-1.5 text-sm border border-[#dd6b20] text-[#dd6b20] bg-white rounded-[2px] hover:bg-[#fffaf0] transition-colors inline-flex items-center gap-1"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <Plus className="w-3.5 h-3.5" />
                添加初步印象
              </button>

                      {/* 已选初步印象 chip 列表 */}
              {record.preliminaryDiagnoses.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {record.preliminaryDiagnoses.map((item, index) => {
                    const name = getDiagnosisDisplay(item);
                    const icd10 = item.customIcd10 || getDiagnosisIcd10(item.diseaseKey);
                    const isIcd11 = item.diseaseKey.startsWith('icd11:');
                    const icd11 = isIcd11 ? (item.subtype || item.diseaseKey.slice(6)) : getDiagnosisIcd11(item.diseaseKey);
                    const displayName = formatDiagnosisDualCode(name, icd10, icd11);
                    const isPrimary = index === 0;
                    return (
                        <span
                          key={item.diseaseKey}
                          className={`px-2 py-1 text-xs border rounded-[2px] inline-flex items-center gap-1 max-w-full transition-all duration-150 select-none ${
                            isPrimary
                              ? 'bg-[#dd6b20] text-white border-[#dd6b20]'
                              : 'bg-[#fffaf0] text-[#c05621] border-[#feebc8]'
                          }`}
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                        <span className="min-w-0 max-w-full break-words whitespace-normal leading-snug" title={displayName}>
                          {displayName}
                        </span>
                        <label className="inline-flex items-center gap-0.5 ml-0.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={item.isSuspected ?? false}
                            onChange={() => togglePreliminarySuspected(index)}
                            className={`w-3 h-3 cursor-pointer ${isPrimary ? 'accent-white' : 'accent-[#dd6b20]'}`}
                            aria-label="疑似"
                          />
                          <span className={`text-[10px] ${isPrimary ? 'text-orange-100' : 'text-[#7c2d12]'}`}>
                            疑似？
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => removePreliminaryDiagnosis(index)}
                          className={`flex-shrink-0 ${isPrimary ? 'text-white/80 hover:text-white' : 'text-[#c05621]/60 hover:text-[#c53030]'}`}
                          aria-label="删除初步印象"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}


            </div>
          </div>

          {/* 诊断 */}
           <div id="consult-diagnosis" className="mt-1 mb-2 px-4 md:px-5 py-1 clinic-section-bar">
             <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
               诊断
             </h3>
           </div>
           <div className="mb-2">
            <p className="mb-1" style={labelStyle}>
              诊&#12288;&#12288;断：
            </p>
            <div className="pl-10 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setDiagnosisTarget('final');
                  setDiagnosisDialogOpen(true);
                }}
                className="px-3 py-1.5 text-sm border border-[#3182ce] text-[#3182ce] bg-white rounded-[2px] hover:bg-[#ebf4ff] transition-colors inline-flex items-center gap-1"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <Plus className="w-3.5 h-3.5" />
                添加诊断
              </button>

                      {/* 已选诊断 chip 列表 */}
              {record.diagnoses.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {record.diagnoses.length > 1 && (
                    <span className="text-[10px] text-slate-400 w-full flex items-center gap-1">
                      <GripVertical className="w-3 h-3" />
                      拖拽调整诊断顺序
                    </span>
                  )}
                  {record.diagnoses.map((item, index) => {
                    const combo = DIAGNOSIS_COMBO_OPTIONS[item.diseaseKey];
                    const name = getDiagnosisDisplay(item);
                    const icd10 = item.customIcd10 || getDiagnosisIcd10(item.diseaseKey);
                    const isIcd11 = item.diseaseKey.startsWith('icd11:');
                    const icd11 = isIcd11 ? (item.subtype || item.diseaseKey.slice(6)) : getDiagnosisIcd11(item.diseaseKey);
                    const displayName = formatDiagnosisDualCode(name, icd10, icd11);
                    const isPrimary = index === 0;
                    return (
                        <span
                          key={item.diseaseKey}
                          draggable={true}
                          onDragStart={(e) => handleDiagnosisDragStart(e, index)}
                          onDragOver={(e) => handleDiagnosisDragOver(e, index)}
                          onDragLeave={handleDiagnosisDragLeave}
                          onDrop={(e) => handleDiagnosisDrop(e, index)}
                          onDragEnd={handleDiagnosisDragEnd}
                          className={`px-2 py-1 text-xs border rounded-[2px] inline-flex items-center gap-1 max-w-full transition-all duration-150 select-none ${
                            isPrimary
                              ? 'bg-[#3182ce] text-white border-[#3182ce]'
                              : 'bg-[#ebf8ff] text-[#3182ce] border-[#90cdf4]'
                          } ${
                            dragDiagnosisIndex === index ? 'opacity-40 cursor-grabbing scale-95' : 'cursor-grab'
                          } ${
                            dragOverDiagnosisIndex === index && dragDiagnosisIndex !== index
                              ? 'ring-2 ring-[#3182ce] ring-offset-1 scale-105'
                              : ''
                          }`}
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          <GripVertical className={`w-3 h-3 flex-shrink-0 ${isPrimary ? 'text-blue-200' : 'text-blue-300'}`} />
                        <span className="min-w-0 max-w-full break-words whitespace-normal leading-snug" title={displayName}>
                          {displayName}
                        </span>
                        <label className="inline-flex items-center gap-0.5 ml-0.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={item.isSuspected ?? false}
                            onChange={() => toggleDiagnosisSuspected(index)}
                            className={`w-3 h-3 cursor-pointer ${isPrimary ? 'accent-white' : 'accent-[#3182ce]'}`}
                            aria-label="疑似"
                          />
                          <span className={`text-[10px] ${isPrimary ? 'text-blue-100' : 'text-[#4a5568]'}`}>
                            疑似？
                          </span>
                        </label>
                        {combo && hasComboOptions(combo) && (
                          <button
                            type="button"
                            onClick={() => editDiagnosis(index)}
                            className={`hover:opacity-80 flex-shrink-0 ${isPrimary ? 'text-white' : 'text-[#3182ce]'}`}
                            aria-label="编辑诊断组合"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeDiagnosis(index)}
                          className={`flex-shrink-0 ${isPrimary ? 'text-white/80 hover:text-white' : 'text-[#3182ce]/60 hover:text-[#c53030]'}`}
                          aria-label="删除诊断"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

              {record.diagnoses.length === 0 && (
                <p className="text-xs text-[#a0aec0]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  尚未添加诊断
                </p>
              )}
            </div>
          </div>

          {/* 诊断选择弹窗 */}
          <Dialog open={diagnosisDialogOpen} onOpenChange={setDiagnosisDialogOpen}>
            <DialogContent
              className="max-w-2xl max-h-[88vh] flex flex-col p-0 overflow-hidden overflow-x-hidden"
              showCloseButton={false}
            >
              <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white flex items-center justify-between">
                <DialogTitle
                  className="text-base text-white"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  选择诊断
                </DialogTitle>
                <button
                  type="button"
                  onClick={() => setDiagnosisAiPanelOpen(true)}
                  title="与 AI 对话，按病情和要求推荐诊断"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white/15 text-white rounded-[2px] hover:bg-white/25 transition-colors"
                >
                  <Brain size={13} />
                  AI 对话选诊断
                </button>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
                <DiagnosisQuickSearch
                  diagnoses={allSearchableDiagnoses}
                  selectedKeys={selectedDiagnosisKeys}
                  selectedCustomNames={selectedCustomDiagnosisNames}
                  customDiagnoses={customDiagnosisList}
                  inputClass={inputClass}
                  onPick={handlePickDisease}
                >
                  <Tabs value={diagnosisDialogTab} onValueChange={(v) => setDiagnosisDialogTab(v as 'psych' | 'general')}>
                    <TabsList className="mb-3 bg-[#f7fafc] p-0 rounded-[2px] border border-[#e2e8f0]">
                      <TabsTrigger
                        value="psych"
                        className="data-[state=active]:bg-[#3182ce] data-[state=active]:text-white data-[state=active]:border-[#3182ce] px-3 py-1 text-xs rounded-none border-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        精神科
                      </TabsTrigger>
                      <TabsTrigger
                        value="general"
                        className="data-[state=active]:bg-[#3182ce] data-[state=active]:text-white data-[state=active]:border-[#3182ce] px-3 py-1 text-xs rounded-none border-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        全科
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="psych" className="mt-0 max-h-[58vh] overflow-y-auto">
                      <div className="space-y-0.5">
                        {DIAGNOSIS_CATEGORIES.map((cat) => {
                          const isExpanded = expandedDiagnosisCatKey === cat.key;
                          return (
                            <div key={cat.key} className="border border-[#e2e8f0] rounded-[2px] overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedDiagnosisCatKey(isExpanded ? null : cat.key)
                                }
                                className="w-full px-2 py-1.5 flex items-center gap-2 bg-[#f7fafc] hover:bg-[#edf2f7] text-left"
                              >
                                <ChevronRight
                                  className={`w-3 h-3 text-[#718096] flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                                />
                                <span className="text-xs text-[#4a5568] flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  {cat.name}
                                  <span className="text-[#a0aec0] ml-1">
                                    ({cat.diseaseKeys.length})
                                  </span>
                                </span>
                              </button>
                              {isExpanded && (
                                <div className="px-2 py-1.5 flex flex-wrap gap-1 border-t border-[#e2e8f0]">
                                  {cat.diseaseKeys.map((dk) => {
                                    const combo = DIAGNOSIS_COMBO_OPTIONS[dk];
                                    const targetArr = diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
                                    const selected = targetArr.some(
                                      (di) => di.diseaseKey === dk,
                                    );
                                    if (!combo) return null;
                                    return (
                                      <button
                                        key={dk}
                                        type="button"
                                        onClick={() => addDiagnosis(dk)}
                                        className={`px-1.5 py-0.5 text-xs border-2 rounded-[2px] transition-colors flex items-center gap-1 ${
                                          selected
                                            ? 'bg-[#eff6ff] text-[#2563eb] border-[#2563eb]'
                                            : 'bg-white text-[#1a202c] border-[#cbd5e0] hover:border-[#2563eb] hover:text-[#2563eb]'
                                        }`}
                                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                      >
                                        {selected && <Check className="w-3 h-3 text-[#2563eb]" />}
                                        <span>{combo.baseName}</span>

                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>

                    <TabsContent value="general" className="mt-0 max-h-[58vh] overflow-y-auto">
                      <div className="space-y-0.5">
                        {generalDepartments.map((dept) => {
                          const isExpanded = expandedDiagnosisCatKey === dept.key;
                          return (
                            <div key={dept.key} className="border border-[#e2e8f0] rounded-[2px] overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedDiagnosisCatKey(isExpanded ? null : dept.key)
                                }
                                className="w-full px-2 py-1.5 flex items-center gap-2 bg-[#f7fafc] hover:bg-[#edf2f7] text-left"
                              >
                                <ChevronRight
                                  className={`w-3 h-3 text-[#718096] flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                                />
                                <span className="text-xs text-[#4a5568] flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  {dept.name}
                                  <span className="text-[#a0aec0] ml-1">
                                    ({dept.diseaseKeys.length})
                                  </span>
                                </span>
                              </button>
                              {isExpanded && (
                                <div className="px-2 py-1.5 flex flex-wrap gap-1 border-t border-[#e2e8f0]">
                                  {dept.diseaseKeys.map((dk) => {
                                    const gen = allSearchableDiagnoses.find((dd) => dd.key === dk);
                                    const targetArr = diagnosisTarget === 'preliminary' ? record.preliminaryDiagnoses : record.diagnoses;
                                    const selected = targetArr.some(
                                      (di) => di.diseaseKey === dk,
                                    );
                                    if (!gen) return null;
                                    return (
                                      <button
                                        key={dk}
                                        type="button"
                                        onClick={() => addDiagnosis(dk)}
                                        className={`px-1.5 py-0.5 text-xs border-2 rounded-[2px] transition-colors flex items-center gap-1 ${
                                          selected
                                            ? 'bg-[#eff6ff] text-[#2563eb] border-[#2563eb]'
                                            : 'bg-white text-[#1a202c] border-[#cbd5e0] hover:border-[#2563eb] hover:text-[#2563eb]'
                                        }`}
                                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                      >
                                        {selected && <Check className="w-3 h-3 text-[#2563eb]" />}
                                        <span>{gen.name}</span>

                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>
                  </Tabs>
                </DiagnosisQuickSearch>
              </div>
              {/* 自定义诊断输入区 */}
              <div className="px-5 py-3 border-t border-dashed border-[#e2e8f0]">
                <label className="text-xs text-[#4a5568] block mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  自定义诊断：
                </label>
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    value={customDiagnosisName}
                    onChange={(e) => setCustomDiagnosisName(e.target.value)}
                    placeholder="疾病名称 *"
                    className={`${inputClass} w-full px-3 py-2`}
                    style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '14px' }}
                  />
                  <div className="flex gap-2 items-start">
                    <button
                      type="button"
                      onClick={addCustomDiagnosis}
                      disabled={!customDiagnosisName.trim() || customDiagActions.create.isPending || customDiagActions.update.isPending}
                      className="px-4 py-1.5 text-sm bg-[#3182ce] text-white rounded-sm hover:bg-[#2c5282] transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    >
                      {customDiagActions.create.isPending || customDiagActions.update.isPending
                        ? '保存中...'
                        : editingCustomId ? '更新' : '添加'}
                    </button>
                  </div>

                  {(customDiagnosisList?.length ?? 0) > 0 && (
                    <div className="mt-3 pt-3 border-t border-dashed border-[#e2e8f0]">
                      <div className="text-xs text-[#4a5568] mb-2 flex items-center justify-between">
                        <span>已保存的自定义诊断（{customDiagnosisList!.length}）</span>
                        {editingCustomId && (
                          <button
                            type="button"
                            onClick={cancelEditCustomDiagnosis}
                            className="text-[11px] text-[#3182ce] hover:underline"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            取消编辑
                          </button>
                        )}
                      </div>
                      <div
                        className="text-[11px] text-[#718096] mb-2"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        点击诊断名称可直接选择或取消，无需重新输入
                      </div>
                      <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                        {customDiagnosisList!.map((item) => {
                          const savedKey = customDiagnosisIdToKey(item.id);
                          const selected = (diagnosisTarget === 'preliminary'
                            ? record?.preliminaryDiagnoses
                            : record?.diagnoses)?.some(
                            (d: DiagnosisItem) =>
                              d.diseaseKey === savedKey || d.customName === item.name,
                          );
                          return (
                            <div
                              key={item.id}
                              className={`flex items-center gap-2 px-2 py-1.5 rounded-sm text-xs transition-colors ${
                                editingCustomId === item.id
                                  ? 'bg-[#eff6ff] border border-[#3182ce]'
                                  : selected
                                    ? 'bg-[#eff6ff] border border-[#3182ce]'
                                    : 'hover:bg-[#f7fafc] border border-transparent'
                              }`}
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  addIcdDiagnosis({ key: savedKey, name: item.name })
                                }
                                className="flex-1 min-w-0 flex items-center gap-2 text-left"
                                aria-label={`${selected ? '取消选择' : '选择'} ${item.name}`}
                              >
                                <span
                                  style={{
                                    flexShrink: 0,
                                    width: 14,
                                    height: 14,
                                    borderRadius: 2,
                                    border: `1px solid ${selected ? '#2563eb' : '#cbd5e0'}`,
                                    background: selected ? '#2563eb' : '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <svg
                                    width="10"
                                    height="10"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke={selected ? '#ffffff' : 'transparent'}
                                    strokeWidth={4}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                </span>
                                <span
                                  className={`flex-1 truncate ${
                                    selected ? 'text-[#2563eb]' : 'text-[#1a202c]'
                                  }`}
                                >
                                  {item.name}
                                </span>
                              </button>
                              <span className="text-[10px] px-1 py-0.5 rounded-sm bg-[#fef3c7] text-[#92400e] flex-shrink-0">
                                自定义
                              </span>
                              <button
                                type="button"
                                onClick={() => handleEditCustomDiagnosis(item.id)}
                                className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-[#4a5568] hover:text-[#3182ce] hover:bg-[#ebf8ff] rounded-sm"
                                aria-label={`编辑 ${item.name}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomDiagnosis(item.id)}
                                disabled={customDiagActions.remove.isPending}
                                className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-[#718096] hover:text-[#c53030] hover:bg-[#fff5f5] rounded-sm disabled:opacity-50"
                                aria-label={`删除 ${item.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="px-5 py-3 border-t border-[#bee3f8] bg-[#f7fafc]">
                <button
                  type="button"
                  onClick={() => {
                    if (customDiagnosisName.trim()) {
                      addCustomDiagnosis();
                    }
                    setEditingCustomId(null);
                    setDiagnosisDialogOpen(false);
                  }}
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
              className="max-w-2xl max-h-[88vh] flex flex-col p-0 overflow-hidden overflow-x-hidden"
              showCloseButton={false}
            >
              <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white flex items-center justify-between">
                <DialogTitle
                  className="text-base text-white"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  选择药物
                </DialogTitle>
                <button
                  type="button"
                  onClick={() => setDrugAiPanelOpen(true)}
                  title="与 AI 对话，按病情和要求推荐处方药物"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white/15 text-white rounded-[2px] hover:bg-white/25 transition-colors"
                >
                  <Brain size={13} />
                  AI 对话选药
                </button>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
                <input
                  type="text"
                  value={drugQuery}
                  onChange={(e) => setDrugQuery(e.target.value)}
                  placeholder="搜索药物名称、别名..."
                  className={inputClass}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />

                {drugQuery.trim() && drugResults.length > 0 ? (
                  <div className="space-y-1 max-h-[58vh] overflow-y-auto border border-[#e2e8f0] rounded-[2px]">
                    {drugResults.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => handleAddDrugFromSearch(m.key, !!m.isCustom)}
                        disabled={m.selected}
                        className={`w-full px-2 py-1.5 text-left text-sm flex items-start gap-2 border-b border-[#e2e8f0] last:border-b-0 transition-colors ${
                          m.selected
                            ? 'bg-[#f7fafc] text-[#a0aec0] cursor-not-allowed'
                            : 'hover:bg-[#ebf8ff] text-[#1a202c]'
                        }`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {m.selected ? (
                          <Check className="w-3.5 h-3.5 text-[#38a169] flex-shrink-0 mt-0.5" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 text-[#3182ce] flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="flex items-center gap-1.5">
                             <span>{m.name}</span>
                             {m.isCustom ? (
                               <span className="text-[10px] px-1 py-0.5 bg-[#fef3c7] text-[#92400e] rounded-[2px] flex-shrink-0">
                                 自定义
                               </span>
                             ) : m.isPsychiatric ? (
                               <span className="text-[10px] px-1 py-0.5 bg-[#ebf8ff] text-[#3182ce] rounded-[2px] flex-shrink-0">
                                 精神科
                               </span>
                             ) : (
                               <span className="text-[10px] px-1 py-0.5 bg-[#f0fff4] text-[#38a169] rounded-[2px] flex-shrink-0">
                                 全科
                               </span>
                             )}
                           </p>
                          <p className="text-xs text-[#718096] truncate">
                            {m.englishName}
                            {m.categoryName && ` · ${m.categoryName}`}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <Tabs value={drugDialogTab} onValueChange={(v) => setDrugDialogTab(v as 'psych' | 'general')}>
                    <TabsList className="mb-3 bg-[#f7fafc] p-0 rounded-[2px] border border-[#e2e8f0]">
                      <TabsTrigger
                        value="psych"
                        className="data-[state=active]:bg-[#3182ce] data-[state=active]:text-white data-[state=active]:border-[#3182ce] px-3 py-1 text-xs rounded-none border-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        精神科
                      </TabsTrigger>
                      <TabsTrigger
                        value="general"
                        className="data-[state=active]:bg-[#3182ce] data-[state=active]:text-white data-[state=active]:border-[#3182ce] px-3 py-1 text-xs rounded-none border-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        全科
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="psych" className="mt-0 max-h-[58vh] overflow-y-auto">
                      <div className="space-y-0.5">
                        {medicationCategories.map((cat) => {
                          const isExpanded = expandedPsychDrugCatKey === cat.key;
                          return (
                            <div key={cat.key} className="border border-[#e2e8f0] rounded-[2px] overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedPsychDrugCatKey(
                                    isExpanded ? null : cat.key,
                                  )
                                }
                                className="w-full px-2 py-1.5 flex items-center gap-2 bg-[#f7fafc] hover:bg-[#edf2f7] text-left"
                              >
                                <ChevronRight
                                  className={`w-3 h-3 text-[#718096] flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                                />
                                <span className="text-xs text-[#4a5568] flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  {cat.chapterNum}、{cat.name}
                                  <span className="text-[#a0aec0] ml-1">
                                    ({cat.medications.length})
                                  </span>
                                </span>
                              </button>
                              {isExpanded && (
                                <div className="px-2 py-1.5 flex flex-wrap gap-1 border-t border-[#e2e8f0]">
                                  {cat.medications.map((mk: string) => {
                                    const m = medications[mk];
                                    const selected = record.prescriptions.some(
                                      (p: PrescriptionItem) => p.drugKey === mk,
                                    );
                                    if (!m) return null;
                                    return (
                                      <button
                                        key={mk}
                                        type="button"
                                        onClick={() => addPrescription(mk)}
                                        disabled={selected}
                                        className={`px-1.5 py-0.5 text-xs border rounded-[2px] transition-colors ${
                                          selected
                                            ? 'bg-[#edf2f7] text-[#a0aec0] border-[#e2e8f0] cursor-not-allowed'
                                            : 'bg-white text-[#1a202c] border-[#cbd5e0] hover:border-[#3182ce] hover:text-[#3182ce]'
                                        }`}
                                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                      >
                                        {selected && <Check className="w-3 h-3 text-[#38a169] inline mr-0.5" />}
                                        {m.genericName}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>

                    <TabsContent value="general" className="mt-0 max-h-[58vh] overflow-y-auto">
                      <div className="space-y-0.5">
                        {GENERAL_MED_CATEGORIES.map((catName) => {
                          const catMeds = GENERAL_MEDS_BY_CATEGORY[catName] ?? [];
                          const isExpanded = expandedDrugCatKey === catName;
                          return (
                            <div key={catName} className="border border-[#e2e8f0] rounded-[2px] overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedDrugCatKey(
                                    isExpanded ? null : catName,
                                  )
                                }
                                className="w-full px-2 py-1.5 flex items-center gap-2 bg-[#f7fafc] hover:bg-[#edf2f7] text-left"
                              >
                                <ChevronRight
                                  className={`w-3 h-3 text-[#718096] flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                                />
                                <span className="text-xs text-[#4a5568] flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  {catName}
                                  <span className="text-[#a0aec0] ml-1">
                                    ({catMeds.length})
                                  </span>
                                </span>
                              </button>
                              {isExpanded && (
                                <div className="px-2 py-1.5 flex flex-wrap gap-1 border-t border-[#e2e8f0]">
                                  {catMeds.map((gm: GeneralMedication) => {
                                    const selected = record.prescriptions.some(
                                      (p: PrescriptionItem) => p.drugKey === gm.key,
                                    );
                                    return (
                                      <button
                                        key={gm.key}
                                        type="button"
                                        onClick={() => addPrescription(gm.key)}
                                        disabled={selected}
                                        className={`px-1.5 py-0.5 text-xs border rounded-[2px] transition-colors ${
                                          selected
                                            ? 'bg-[#edf2f7] text-[#a0aec0] border-[#e2e8f0] cursor-not-allowed'
                                            : 'bg-white text-[#1a202c] border-[#cbd5e0] hover:border-[#38a169] hover:text-[#38a169]'
                                        }`}
                                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                      >
                                        {selected && <Check className="w-3 h-3 text-[#38a169] inline mr-0.5" />}
                                        {gm.name}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>
                  </Tabs>
                )}
              </div>
              <DialogFooter className="px-5 py-3 border-t border-[#bee3f8] bg-[#f7fafc]">
                <button
                  type="button"
                  onClick={() => setDrugDialogOpen(false)}
                  className="px-4 py-1.5 text-sm border border-[#cbd5e0] text-[#4a5568] bg-white rounded-[2px] hover:bg-[#f7fafc] transition-colors"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  确定
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* 诊疗意见 */}
           <div id="consult-treatment" className="mt-1 mb-2 px-4 md:px-5 py-1 clinic-section-bar">
             <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
               诊疗意见 & 处方
             </h3>
           </div>
           <div className="mb-2">
            <p className="mb-1" style={labelStyle}>
              诊 疗 意 见：
            </p>
            <div className="pl-10 space-y-2">
              {/* 治疗计划/处理 */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <label className="block text-xs text-[#4a5568]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    治疗计划/处理：
                  </label>
                  {aiEnabled && (
                    <button
                      type="button"
                      onClick={() => setTreatmentAiPanelOpen(true)}
                      title="AI 从固定治疗项目清单推荐，勾选后加入"
                      className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#1f4e79] bg-[#ebf8ff] border border-[#90cdf4] rounded-full hover:bg-[#dbeafe] hover:border-[#3182ce] transition-colors"
                    >
                      <Brain size={11} />
                      AI 推荐
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                   {TREATMENT_PLAN_OPTIONS.filter(
                     (opt) =>
                       opt.key !== 'psychological-assessment' &&
                       !record.treatmentPlan.some((t) => t.key === opt.key),
                   ).map((opt) => {
                     return (
                       <button
                         key={opt.key}
                         type="button"
                         onClick={() => {
                           toggleTreatmentPlan(opt.key, opt.name);
                         }}
                         className={`${chipClassBase} ${chipInactive}`}
                         style={{ fontFamily: '"SimSun", "宋体", serif' }}
                       >
                         {opt.name}
                       </button>
                     );
                   })}
                   <button
                     type="button"
                     onClick={openSurgeryDialog}
                     className={`${chipClassBase} ${
                       record.treatmentPlan.some((t) => t.key.startsWith('surgery-'))
                         ? chipActive
                         : chipInactive
                     }`}
                     style={{ fontFamily: '"SimSun", "宋体", serif' }}
                   >
                     🔪 手术/操作
                   </button>
                 </div>
                 {/* 自定义治疗：固定选项之外的文字可直接写入方案 */}
                 <div className="flex items-stretch gap-1.5 mt-2">
                   <input
                     type="text"
                     value={customTreatmentName}
                     onChange={(e) => setCustomTreatmentName(e.target.value)}
                     onKeyDown={(e) => {
                       if (e.key === 'Enter') {
                         e.preventDefault();
                         addCustomTreatmentPlan();
                       }
                     }}
                     placeholder="自定义治疗/处理，如：经颅磁刺激治疗、家庭心理教育…"
                     className="flex-1 min-w-0 h-8 px-2 text-xs border border-dashed border-[#93c5fd] rounded-[2px] bg-white focus:outline-none focus:border-[#3182ce]"
                     style={{ fontFamily: '"SimSun", "宋体", serif' }}
                   />
                   <button
                     type="button"
                     onClick={addCustomTreatmentPlan}
                     disabled={!customTreatmentName.trim()}
                     className="px-2.5 h-8 text-xs border border-[#3182ce] text-[#3182ce] bg-white rounded-[2px] hover:bg-[#ebf4ff] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 flex-shrink-0"
                     style={{ fontFamily: '"SimSun", "宋体", serif' }}
                   >
                     <Plus className="w-3 h-3" />
                     添加
                   </button>
                 </div>
                {record.treatmentPlan.filter((t) => t.key !== 'psychological-assessment').length > 0 && (
                   <div className="flex flex-wrap items-start gap-1.5 mt-2">
                     {record.treatmentPlan.filter((t) => t.key !== 'psychological-assessment').map((item) => (
                       item.type === 'surgery' ? (
                         <div
                           key={item.key}
                           className="w-full px-2 py-1.5 bg-[#ebf4ff] text-[#3182ce] border border-[#bee3f8] rounded-[2px]"
                           style={{ fontFamily: '"SimSun", "宋体", serif' }}
                         >
                            <div className="flex items-center gap-1">
                               <span className="text-xs font-medium">
                                 🔪 {item.name}
                                 {item.refused && '（患者拒绝）'}
                               </span>
                              <button
                                type="button"
                                onClick={() => toggleRefuseTreatment(item.key)}
                                className={`text-[10px] px-1 py-0.5 rounded-[2px] border flex-shrink-0 ${
                                  item.refused
                                    ? 'border-[#c53030] text-[#c53030] bg-[#fff5f5] hover:bg-[#fed7d7]'
                                    : 'border-[#cbd5e0] text-[#718096] hover:border-[#c53030] hover:text-[#c53030]'
                                }`}
                                aria-label={item.refused ? '取消拒绝' : '标记拒绝'}
                              >
                                {item.refused ? '取消拒绝' : '拒'}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTreatmentPlan(item.key)}
                                className="text-[#3182ce]/60 hover:text-[#c53030] flex-shrink-0 ml-auto"
                                aria-label="删除手术项"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                              <div className="mt-1 grid grid-cols-3 gap-1.5">
                              <div>
                                <label className="text-[10px] text-[#718096] block mb-0.5">
                                  手术日期
                                </label>
                                <DatePicker
                                  value={item.surgeryDate ?? ''}
                                  onChange={(val) =>
                                    updateSurgeryItemField(item.key, 'surgeryDate', val)
                                  }
                                  placeholder="请选择手术日期"
                                  className="h-7 text-[11px]"
                                />
                              </div>
                              {needsAnesthesia(item.name) && (
                                <div>
                                  <label className="text-[10px] text-[#718096] block mb-0.5">
                                    麻醉
                                  </label>
                                  <ComboboxSelect
                                    value={item.anesthesia ?? ''}
                                    onChange={(val) =>
                                      updateSurgeryItemField(item.key, 'anesthesia', val)
                                    }
                                     options={[
                                       { value: '', label: '无需麻醉' },
                                       ...ANESTHESIA_TYPES.map((a) => ({ value: a, label: a })),
                                     ]}
                                     placeholder="请选择"
                                     searchPlaceholder="搜索麻醉方式..."
                                     allowCustom={true}
                                     size="sm"
                                     className="w-full h-7"
                                   />
                                 </div>
                               )}
                               <div>
                                 <label className="text-[10px] text-[#718096] block mb-0.5">
                                   术者
                                </label>
                                <DoctorSelect
                                  value={item.surgeon || ''}
                                  onChange={(doc) =>
                                    updateSurgeryItemField(item.key, 'surgeon', doc.name)
                                  }
                                  placeholder="选择术者"
                                />
                              </div>
                            </div>
                          </div>
                       ) : item.key.startsWith('custom-treatment-') ? (
                         <div
                           key={item.key}
                           className="w-full flex items-center gap-1.5 px-2 py-1.5 bg-white border border-dashed border-[#93c5fd] rounded-[2px]"
                         >
                           <span className="text-[10px] text-[#3182ce] flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                             自定义
                           </span>
                           <input
                             type="text"
                             value={item.name}
                             onChange={(e) => updateTreatmentPlanName(item.key, e.target.value)}
                             className="flex-1 min-w-0 h-7 px-1.5 text-xs border-0 border-b border-[#bee3f8] bg-transparent focus:outline-none focus:border-[#3182ce]"
                             style={{ fontFamily: '"SimSun", "宋体", serif' }}
                           />
                           <button
                             type="button"
                             onClick={(e) => {
                               e.stopPropagation();
                               toggleRefuseTreatment(item.key);
                             }}
                             className={`text-[10px] px-1 rounded-[2px] border flex-shrink-0 ${
                               item.refused
                                 ? 'border-[#c53030] text-[#c53030] bg-[#fff5f5]'
                                 : 'border-[#cbd5e0] text-[#718096] hover:border-[#c53030] hover:text-[#c53030]'
                             }`}
                           >
                             {item.refused ? '取消拒绝' : '拒'}
                           </button>
                           <button
                             type="button"
                             onClick={() => removeTreatmentPlan(item.key)}
                             className="text-[#3182ce]/60 hover:text-[#c53030] flex-shrink-0"
                             aria-label="删除自定义治疗项"
                           >
                             <X className="w-3 h-3" />
                           </button>
                         </div>
                       ) : (
                         <span
                           key={item.key}
                           className={`px-2 py-0.5 text-xs border rounded-[2px] inline-flex items-center gap-1 w-fit ${
                             item.refused
                               ? 'bg-slate-100 text-slate-600 border-slate-200'
                               : 'bg-[#ebf4ff] text-[#3182ce] border-[#bee3f8]'
                           }`}
                           style={{ fontFamily: '"SimSun", "宋体", serif' }}
                           title={item.details || item.name}
                         >
                           <span>
                             {item.name}
                             {item.refused && '（拒绝）'}
                           </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleRefuseTreatment(item.key);
                            }}
                            className={`text-[10px] px-1 rounded border-none flex-shrink-0 ${
                              item.refused
                                ? 'text-[#c53030] hover:text-[#9b2c2c]'
                                : 'text-[#3182ce]/70 hover:text-[#c53030]'
                            }`}
                            aria-label={item.refused ? '取消拒绝' : '标记拒绝'}
                          >
                            {item.refused ? '取消' : '拒'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeTreatmentPlan(item.key)}
                            className="text-[#3182ce]/60 hover:text-[#c53030] flex-shrink-0"
                            aria-label="删除治疗项"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                       )
                     ))}
                   </div>
                 )}
              </div>

              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setDrugDialogOpen(true)}
                  className="px-3 py-1.5 text-sm border border-[#3182ce] text-[#3182ce] bg-white rounded-[2px] hover:bg-[#ebf4ff] transition-colors inline-flex items-center gap-1"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  添加药物
                </button>
                <button
                  type="button"
                  onClick={() => setCustomDrugFormOpen(!customDrugFormOpen)}
                  className="px-3 py-1.5 text-sm border border-[#38a169] text-[#38a169] bg-white rounded-[2px] hover:bg-[#f0fff4] transition-colors inline-flex items-center gap-1"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  自定义药物
                </button>
              </div>

              {/* 自定义药物表单 */}
              {customDrugFormOpen && (
                <div className="p-2 border-2 border-dashed border-[#38a169] rounded-[2px] bg-[#f0fff4]/30 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#38a169] font-medium" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      自定义药物
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomDrugFormOpen(false)}
                      className="p-0.5 text-[#c53030] hover:bg-[#fed7d7] rounded-[2px] ml-auto"
                      aria-label="取消自定义"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        药名 *
                      </label>
                      <input
                        type="text"
                        value={customDrugName}
                        onChange={(e) => {
                          setCustomDrugName(e.target.value);
                          fillCustomDrugFromLibrary(e.target.value);
                        }}
                        placeholder="药品名称（可在药库自动带出规格/厂家）"
                        className={inputClass}
                        style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        厂家
                      </label>
                      <input
                        type="text"
                        value={customDrugManufacturer}
                        onChange={(e) => setCustomDrugManufacturer(e.target.value)}
                        placeholder="生产厂家"
                        className={inputClass}
                        style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        剂型
                      </label>
                       <ComboboxSelect
                         value={customDrugForm}
                         onChange={(val) => setCustomDrugFormState(val)}
                         options={Object.entries(MEDICATION_FORM_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                         placeholder="请选择"
                         searchPlaceholder="搜索剂型..."
                         allowCustom={false}
                         size="default"
                         className="w-full"
                       />
                    </div>
                    <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        规格
                      </label>
                      <input
                        type="text"
                        value={customDrugSpec}
                        onChange={(e) => {
                          const v = e.target.value;
                          setCustomDrugSpec(v);
                          syncCustomDrugQuantity({ spec: v });
                        }}
                        placeholder="如 50mg*7片"
                        className={inputClass}
                        style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        每次剂量
                      </label>
                      <input
                        type="text"
                        value={customDrugDosage}
                        onChange={(e) => {
                          const v = e.target.value;
                          setCustomDrugDosage(v);
                          syncCustomDrugQuantity({ dosage: v });
                        }}
                        placeholder="如 50mg"
                        className={inputClass}
                        style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                      />
                    </div>
                     <div>
                       <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                         频次
                       </label>
                       <ComboboxSelect
                         value={customDrugFrequency}
                         onChange={(val) => {
                           setCustomDrugFrequency(val);
                           syncCustomDrugQuantity({ freq: val });
                         }}
                         options={FREQUENCY_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                         placeholder="请选择"
                         searchPlaceholder="搜索频次..."
                         allowCustom={true}
                         size="default"
                         className="w-full"
                       />
                     </div>
                     <div>
                       <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                         用法
                       </label>
                       <ComboboxSelect
                         value={customDrugUsage}
                         onChange={(val) => setCustomDrugUsage(val)}
                         options={USAGE_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                         placeholder="请选择"
                         searchPlaceholder="搜索用法..."
                         allowCustom={true}
                         size="default"
                         className="w-full"
                       />
                     </div>
                     <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        途径
                      </label>
                       <ComboboxSelect
                         value={customDrugRoute}
                         onChange={(val) => setCustomDrugRoute(val)}
                         options={ROUTE_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                         placeholder="请选择"
                         searchPlaceholder="搜索给药途径..."
                         allowCustom={true}
                         size="default"
                         className="w-full"
                       />
                    </div>
                    <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        疗程天数
                      </label>
                      <input
                        type="text"
                        value={customDrugDuration}
                        onChange={(e) => {
                          const v = e.target.value;
                          setCustomDrugDuration(v);
                          syncCustomDrugQuantity({ days: v });
                        }}
                        placeholder="如 28"
                        className={inputClass}
                        style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        数量
                      </label>
                      <div className="flex items-center gap-2 flex-nowrap overflow-visible" style={{ minWidth: 0 }}>
                        <input
                          type="text"
                          value={customDrugQuantity}
                          onChange={(e) => setCustomDrugQuantity(e.target.value)}
                          placeholder="如 2"
                          className={inputClass + ' text-center flex-shrink-0'}
                          style={{ width: '96px', minWidth: '88px', fontFamily: '"SimSun", "宋体", serif', fontSize: '14px' }}
                        />
                        <div className="relative flex-shrink-0" style={{ width: '84px', minWidth: '84px' }}>
                          <select
                            value={customDrugUnit}
                            onChange={(e) => setCustomDrugUnit(e.target.value)}
                            className={inputClass + ' appearance-none cursor-pointer'}
                            style={{ width: '84px', minWidth: '84px', paddingRight: '24px', fontFamily: '"SimSun", "宋体", serif', fontSize: '14px' }}
                          >
                            <option value="瓶">瓶</option>
                            <option value="盒">盒</option>
                            <option value="支">支</option>
                            <option value="片">片</option>
                            <option value="袋">袋</option>
                            <option value="ml">ml</option>
                          </select>
                          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs" aria-hidden="true">▾</span>
                        </div>
                      </div>
                      {(() => {
                        /* 折算不出来的原因摆在数量下面，避免填完看不出为什么还是 1 */
                        const unit = customDrugUnit || '盒';
                        if (unit === '片' || unit === 'ml') return null;
                        if (!String(customDrugDuration || '').replace(/[^\d.]/g, '')) return null;
                        const autoQty = aiComputeQuantity(
                          customDrugDuration,
                          customDrugFrequency,
                          customDrugSpec,
                          customDrugDosage,
                        );
                        if (autoQty) return null;
                        const text = String(customDrugSpec || '').trim()
                          ? '规格里要有每盒数量（如 50mg*20片）才能折算盒数'
                          : '填了规格才能自动折算盒数，例如「50mg*20片」';
                        return (
                          <p
                            className="text-[11px] leading-[1.4] mt-1"
                            style={{ color: '#c0392b', fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {text}
                          </p>
                        );
                      })()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addCustomDrug}
                    disabled={!customDrugName.trim()}
                    className="w-full px-3 py-1.5 text-sm bg-[#38a169] text-white rounded-[2px] hover:bg-[#2f855a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    添加到处方
                  </button>
                </div>
              )}

              {/* 处方列表（卡片式，保留用法表单） */}
              {record.prescriptions.length > 0 && (
                <div className="space-y-2">
                  {record.prescriptions.map((p, index) => {
                     const med = medications[p.drugKey];
                     const genMed = GENERAL_MEDS_BY_KEY[p.drugKey];
                     const hasNewFields = p.form !== undefined;
                     const display = formatPrescriptionDisplay(p, med);
                     const drugDisplayName = getDrugDisplayName(p.drugKey, p.customName);

                    return (
                      <div
                        key={p.drugKey || `rx-${index}`}
                        className="p-2 border border-[#cbd5e0] rounded-[2px] bg-white space-y-2"
                      >
                        <div className="flex items-center gap-2">
                           <span className="text-xs text-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                             {index + 1}.
                           </span>
                           <div className="flex-1 min-w-0">
                             <span className="text-sm text-[#1a202c] block" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                               {drugDisplayName}{p.quantity ? ` × ${p.quantity}${p.quantityUnit || '盒'}` : ''}
                             </span>
                             {(p.manufacturer || p.specLabel || hasNewFields) && (
                               <div className="flex items-center gap-2 min-w-0">
                                 <span className="text-xs text-[#718096] block truncate flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                   {p.manufacturer || ''}{p.manufacturer && p.specLabel ? ' | ' : ''}{p.specLabel || ''}
                                 </span>
                                 {hasNewFields && (
                                   <button
                                     type="button"
                                     onClick={() => openChangeManufacturer(index)}
                                     className="text-[11px] text-[#3182ce] hover:underline flex-shrink-0"
                                     style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                   >
                                     更换厂家规格
                                   </button>
                                 )}
                               </div>
                             )}
                           </div>
                          <button
                            type="button"
                            onClick={() => removePrescription(index)}
                            className="p-1 text-[#c53030] hover:bg-[#fed7d7] rounded-[2px]"
                            aria-label="删除"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {hasNewFields ? (
                          <>
                             {/* 用法模式切换 */}
                             <div className="flex items-center gap-2">
                               <span className="text-xs text-[#4a5568] flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                 用法模式：
                               </span>
                               <div className="inline-flex border border-[#cbd5e0] rounded-[2px] overflow-hidden">
                                 <button
                                   type="button"
                                   onClick={() => togglePrescriptionMode(index, 'simple')}
                                   className={`px-3 py-1 text-xs transition-colors ${
                                     p.dosageMode !== 'flexible'
                                       ? 'bg-[#3182ce] text-white'
                                       : 'bg-white text-[#4a5568] hover:bg-[#f7fafc]'
                                   }`}
                                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                 >
                                   简易模式
                                 </button>
                                 <button
                                   type="button"
                                   onClick={() => togglePrescriptionMode(index, 'flexible')}
                                   className={`px-3 py-1 text-xs border-l border-[#cbd5e0] transition-colors ${
                                     p.dosageMode === 'flexible'
                                       ? 'bg-[#3182ce] text-white'
                                       : 'bg-white text-[#4a5568] hover:bg-[#f7fafc]'
                                   }`}
                                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                 >
                                   分时段模式
                                 </button>
                               </div>
                             </div>

                              {p.dosageMode === 'flexible' ? (
                                <>
                                  {/* 分时段剂量输入 */}
                                  <div className="grid grid-cols-2 gap-2">
                                    {[
                                      { key: 'morningDosage' as const, label: '早上' },
                                      { key: 'noonDosage' as const, label: '中午' },
                                      { key: 'eveningDosage' as const, label: '晚上' },
                                      { key: 'bedtimeDosage' as const, label: '睡前' },
                                    ].map((slot) => (
                                      <div key={slot.key}>
                                        <label className="text-xs text-[#4a5568] block mb-0.5 text-center" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                          {slot.label}
                                        </label>
                                        <div className="grid grid-cols-2 gap-1">
                                          <input
                                            type="text"
                                            value={p[slot.key] || ''}
                                            onChange={(e) =>
                                              updatePrescriptionTimeSlot(
                                                index,
                                                slot.key,
                                                e.target.value,
                                              )
                                            }
                                            placeholder="剂量"
                                            className={`${inputClass} text-center`}
                                            style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                                          />
                                           <ComboboxSelect
                                             value={p.dosageUnit || 'mg'}
                                             onChange={(val) =>
                                               updatePrescriptionField(
                                                 index,
                                                 'dosageUnit',
                                                 val,
                                               )
                                             }
                                             options={DOSAGE_UNIT_OPTIONS.map((u) => ({ value: u, label: u }))}
                                             placeholder="单位"
                                             searchPlaceholder="搜索单位..."
                                             allowCustom={true}
                                             size="default"
                                             className="w-full"
                                           />
                                        </div>
                                      </div>
                                    ))}
                                  </div>

                                 {/* 频次模板下拉 */}
                                 <div>
                                   <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                     频次模板
                                   </label>
                                   <ComboboxSelect
                                     value={p.frequencyPreset || ''}
                                     onChange={(val) =>
                                       handleFrequencyPresetChange(
                                         index,
                                         val,
                                       )
                                     }
                                     options={FREQUENCY_PRESETS.map((opt) => ({ value: opt, label: opt }))}
                                     placeholder="请选择频次模板"
                                     searchPlaceholder="搜索频次..."
                                     allowCustom={true}
                                     size="default"
                                     className="w-full"
                                   />
                                 </div>
                               </>
                             ) : (
                                /* 简易模式：剂量独占一行，频次/时间两列 */
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="col-span-2">
                                    <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                      每次剂量
                                    </label>
                                    <div className="grid gap-1" style={{ gridTemplateColumns: 'minmax(0,1fr) 84px' }}>
                                      <input
                                        type="text"
                                        value={p.dosageAmount || ''}
                                        onChange={(e) =>
                                          updatePrescriptionField(
                                            index,
                                            'dosageAmount',
                                            e.target.value,
                                          )
                                        }
                                        placeholder="剂量"
                                        className={inputClass}
                                        style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '13px' }}
                                      />
                                       <ComboboxSelect
                                         value={p.dosageUnit || 'mg'}
                                         onChange={(val) =>
                                           updatePrescriptionField(
                                             index,
                                             'dosageUnit',
                                             val,
                                           )
                                         }
                                         options={DOSAGE_UNIT_OPTIONS.map((u) => ({ value: u, label: u }))}
                                         placeholder="单位"
                                         searchPlaceholder="搜索单位..."
                                         allowCustom={true}
                                         size="default"
                                         className="w-full"
                                       />
                                     </div>
                                   </div>
                                  <div>
                                    <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                      频次
                                    </label>
                                    <ComboboxSelect
                                      value={p.frequency || ''}
                                      onChange={(val) =>
                                        updatePrescriptionField(
                                          index,
                                          'frequency',
                                          val,
                                        )
                                      }
                                      options={FREQUENCY_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                                      placeholder="请选择频次"
                                      searchPlaceholder="搜索频次..."
                                      allowCustom={true}
                                      size="default"
                                      className="w-full"
                                    />
                                 </div>
                                 <div>
                                   <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                     时间
                                   </label>
                                    <ComboboxSelect
                                      value={p.timing || ''}
                                      onChange={(val) =>
                                        updatePrescriptionField(
                                          index,
                                          'timing',
                                          val,
                                        )
                                      }
                                      options={[
                                        { value: '', label: '不限' },
                                        ...TIME_OPTIONS.map((opt) => ({ value: opt, label: opt })),
                                      ]}
                                      placeholder="不限"
                                      searchPlaceholder="搜索用药时机..."
                                      allowCustom={true}
                                      size="default"
                                      className="w-full"
                                    />
                                 </div>
                               </div>
                             )}

                              {/* 用法 / 途径 / 疗程 / 盒数 */}
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                    用法
                                  </label>
                                   <ComboboxSelect
                                     value={p.usage || ''}
                                     onChange={(val) =>
                                       updatePrescriptionField(
                                         index,
                                         'usage',
                                         val,
                                       )
                                     }
                                     options={USAGE_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                                     placeholder="请选择用法"
                                     searchPlaceholder="搜索用法..."
                                     allowCustom={true}
                                     size="default"
                                     className="w-full"
                                   />
                                 </div>
                                 <div>
                                   <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                     途径
                                   </label>
                                   <ComboboxSelect
                                     value={p.route || ''}
                                     onChange={(val) =>
                                       updatePrescriptionField(
                                         index,
                                         'route',
                                         val,
                                       )
                                     }
                                     options={ROUTE_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                                     placeholder="请选择途径"
                                     searchPlaceholder="搜索给药途径..."
                                     allowCustom={true}
                                     size="default"
                                     className="w-full"
                                   />
                                </div>
                               <div>
                                 <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                   疗程（天）
                                 </label>
                                 <input
                                   type="text"
                                   value={p.durationDays || ''}
                                   onChange={(e) =>
                                     updatePrescriptionField(
                                       index,
                                       'durationDays',
                                       e.target.value,
                                     )
                                   }
                                   placeholder="如 28"
                                   className={inputClass}
                                   style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                 />
                               </div>
                               <div>
                                 <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                   数量
                                 </label>
                                <div className="flex items-center gap-1.5 min-w-0">
                                   <input
                                     type="text"
                                     value={p.quantity || ''}
                                     onChange={(e) =>
                                       updatePrescriptionField(
                                         index,
                                         'quantity',
                                         e.target.value,
                                       )
                                     }
                                     placeholder="如 2"
                                     className={inputClass + ' text-center flex-1 min-w-0'}
                                     style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '14px' }}
                                   />
                                   <div className="relative shrink-0" style={{ width: '72px' }}>
                                     <select
                                       value={p.quantityUnit || '盒'}
                                       onChange={(e) =>
                                         updatePrescriptionField(
                                           index,
                                           'quantityUnit',
                                           e.target.value,
                                         )
                                       }
                                       className={inputClass + ' appearance-none cursor-pointer'}
                                       style={{ width: '72px', paddingRight: '20px', fontFamily: '"SimSun", "宋体", serif', fontSize: '14px' }}
                                     >
                                       <option value="瓶">瓶</option>
                                       <option value="盒">盒</option>
                                       <option value="支">支</option>
                                       <option value="片">片</option>
                                       <option value="袋">袋</option>
                                       <option value="ml">ml</option>
                                     </select>
                                     <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs" aria-hidden="true">▾</span>
                                   </div>
                                 </div>
                               </div>
                              </div>

                              {/* 备注 */}
                             <div>
                               <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                 备注（作用/用途）
                               </label>
                               <textarea
                                 value={p.remark || ''}
                                 onChange={(e) =>
                                   updatePrescriptionField(
                                     index,
                                     'remark',
                                     e.target.value,
                                   )
                                 }
                                 placeholder="如：稳定心境、控制思维奔逸"
                                 rows={1}
                                 className={inputClass}
                                 style={{ fontFamily: '"SimSun", "宋体", serif' }}
                               />
                             </div>

                             {/* 处方预览 */}
                            <div className="pt-1 border-t border-dashed border-[#e2e8f0]">
                              <p className="text-xs text-[#718096] mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                处方预览：
                              </p>
                               <p className="text-xs text-[#1a202c]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                 {drugDisplayName}
                                 {p.manufacturer ? `[${p.manufacturer}]` : ''}
                                 {p.specLabel ? `[${p.specLabel}]` : ''} X {p.quantity || '1'}{p.quantityUnit || (p.specLabel && p.specLabel.includes('瓶') ? '瓶' : p.specLabel && p.specLabel.includes('支') ? '支' : p.specLabel && p.specLabel.includes('板') ? '板' : p.specLabel && p.specLabel.includes('袋') ? '袋' : '盒')}
                               </p>
                              <p className="text-xs text-[#4a5568]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                {display.usageLine}
                              </p>
                            </div>
                          </>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                用法用量
                              </label>
                              <input
                                type="text"
                                value={p.dosage}
                                onChange={(e) =>
                                  updatePrescriptionField(
                                    index,
                                    'dosage',
                                    e.target.value,
                                  )
                                }
                                placeholder="如 5mg qd 早餐后"
                                className={inputClass}
                                style={{ fontFamily: '"SimSun", "宋体", serif' }}
                              />
                            </div>
                            <div>
                              <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                疗程
                              </label>
                              <input
                                type="text"
                                value={p.duration}
                                onChange={(e) =>
                                  updatePrescriptionField(
                                    index,
                                    'duration',
                                    e.target.value,
                                  )
                                }
                                placeholder="如 4周"
                                className={inputClass}
                                style={{ fontFamily: '"SimSun", "宋体", serif' }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

               {/* 非药物治疗 */}
               <div>
                 <div className="flex items-center justify-between mb-0.5">
                   <label className="block text-xs text-[#4a5568]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                     非药物治疗/其他建议
                   </label>
                   {aiFillButton('nonDrugTreatment', '非药物治疗')}
                 </div>
                 <DCWriter
                   value={record.nonDrugTreatment}
                   onChange={(v) => updateField('nonDrugTreatment', v)}
                   placeholder="如心理治疗、休息建议、生活方式调整等..."
                   minHeight="80px"
                   className="clinic-field-textarea"
                   toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
                 />
               </div>
            </div>
          </div>

          {/* 健康宣教 */}
           <div id="consult-education" className="mt-1 mb-2 px-4 md:px-5 py-1 clinic-section-bar">
             <h3 className="text-sm font-bold text-[#2c5282] pl-2 border-l-2 border-[#3182ce]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
               其他
             </h3>
           </div>
           <div className="mb-2">
             <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1" style={labelStyle}>
                健康宣教：
              </span>
               {aiFillButton('healthEducation', '健康宣教')}
               <DCWriter
                 value={record.healthEducation}
                 onChange={(v) => updateField('healthEducation', v)}
                 placeholder="用药注意事项、生活建议、复诊时间等..."
                 minHeight="80px"
                 className="flex-1 clinic-field-textarea"
                 toolbarItems={['bold', 'italic', 'underline', 'list', 'history']}
               />
            </div>
          </div>
        </div>
      </main>

      {/* 厂家规格选择弹窗 */}
      <Dialog
        open={manufacturerSelectOpen && !!manufacturerSelectDrugKey}
        onOpenChange={(open) => {
          if (!open) {
            if (manufacturerSelectEditIndex === null) {
              // 新增/AI 队列：丢弃当前待确认项，推进下一个；队列空则关窗
              const rest = prescriptionQueue.slice(1);
              setPrescriptionQueue(rest);
              if (rest.length === 0) closeManufacturerSelect();
              else openQueuedPrescription(rest);
            } else {
              closeManufacturerSelect();
            }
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
                {(() => {
                  const group = getMedicationByManufacturer(manufacturerSelectDrugKey)
                    .find((g) => g.manufacturer === selectedManufacturer);
                  return group ? (
                    <div className="py-1">
                      {group.specs.map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          onClick={() => confirmAddPrescription(selectedManufacturer, s.label)}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#ebf8ff] transition-colors border-b border-[#f0f4f8] flex items-center gap-2"
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          <Check className="w-4 h-4 text-[#38a169] flex-shrink-0" />
                          <div>
                            <div className="text-[#1a202c]">{s.label}</div>
                            <div className="text-xs text-[#a0aec0]">
                              {MEDICATION_FORM_LABELS[s.form] || s.form} · {s.strength} · {s.packageSize}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm text-[#a0aec0]">
                      请选择左侧厂家
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
          <DialogFooter className="px-4 py-2 border-t border-[#e2e8f0] bg-[#f7fafc] text-xs text-[#a0aec0]">
            点击右侧规格即可确认选择
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 诊断组合弹层 */}
      <Dialog open={comboModalOpen && !!comboDraft && !!currentCombo} onOpenChange={(open) => { if (!open) cancelCombo(); }}>
        <DialogContent
          className="max-w-md max-h-[80vh] flex flex-col p-0 overflow-hidden overflow-x-hidden"
          showCloseButton={false}
        >
          {currentCombo && comboDraft && (
            <>
              <DialogHeader className="px-3 py-2 border-b border-[#bee3f8] bg-[#ebf8ff] flex-row items-center gap-2">
                <DialogTitle
                  className="text-sm font-medium text-[#1a202c] flex-1"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  {currentCombo.baseName}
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
                    {formatDiagnosisDualCode(
                      getDiagnosisDisplay(comboDraft, currentCombo.baseName),
                      getDiagnosisIcd10(comboDraft.diseaseKey),
                      getDiagnosisIcd11(comboDraft.diseaseKey),
                    )}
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
          <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white flex items-center justify-between">
            <DialogTitle
              className="text-base text-white"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              选择心理测评量表
            </DialogTitle>
            <button
              type="button"
              onClick={() => setScaleAiPanelOpen(true)}
              title="根据病情与对话推荐心理量表"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white/15 text-white rounded-[2px] hover:bg-white/25 transition-colors"
            >
              <Brain size={13} />
              AI 对话推荐
            </button>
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

          {/* 评定方式过滤：自评 → 患者扫码作答（结果进测评报告）；他评 → 记录页「医师/护士评定」 */}
          <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#f7fafc] flex-shrink-0 flex items-center gap-1 flex-wrap">
            <span className="text-xs text-[#4a5568] mr-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>评定方式</span>
            {([
              { key: 'all', label: '全部' },
              { key: 'self', label: '患者自评' },
              { key: 'staff', label: '医护/知情者他评' },
            ] as const).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setAssessmentRoleFilter(opt.key)}
                className={`px-2 py-0.5 text-xs rounded-[2px] border transition-colors ${
                  assessmentRoleFilter === opt.key
                    ? 'bg-[#2f855a] text-white border-[#2f855a]'
                    : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:border-[#2f855a]'
                }`}
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* 已选他评量表：可一键转成患者作答（转后从医师/护士评定移到测评报告待自评） */}
          {(() => {
            const selectedStaff = assessmentDraft
              .map((k) => SCALE_LIST_FOR_EXAM.find((s) => s.key === k))
              .filter((s): s is ScaleForExam => Boolean(s))
              .filter((s) => getScaleAssessor(s.name) !== 'self');
            if (selectedStaff.length === 0) return null;
            return (
              <div className="px-5 py-2 border-b border-[#e2e8f0] bg-[#fffaf0] flex-shrink-0">
                <div className="text-xs text-[#7b341e] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  已选他评量表（默认由医护评定，可点右侧按钮转给患者作答）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStaff.map((scale) => {
                    const toPatient = assessmentSelfKeys.includes(scale.key);
                    return (
                      <button
                        key={scale.key}
                        type="button"
                        onClick={() => {
                          const nextKeys = toPatient
                            ? assessmentSelfKeys.filter((k) => k !== scale.key)
                            : [...assessmentSelfKeys, scale.key];
                          setAssessmentSelfKeys(nextKeys);
                          void persistScaleSelfKeysIfSaved(nextKeys);
                        }}
                        className={`px-2 py-1 text-xs rounded-[2px] border transition-colors ${
                          toPatient
                            ? 'bg-[#2f855a] text-white border-[#2f855a]'
                            : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:border-[#2f855a]'
                        }`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        title={toPatient ? '点击改回医护评定' : '点击转给患者扫码作答'}
                      >
                        {scale.name.replace(/（他评）$/, '')} · {toPatient ? '患者作答 ✓' : '转患者作答'}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* 量表列表（分类 tabs + 搜索） */}
          <div className="flex-1 overflow-y-auto flex flex-col">
            {(() => {
              const q = debouncedAssessmentSearch.trim().toLowerCase();

              // 1. 搜索过滤：名称 / key / 分类名
              let filtered: ScaleForExam[] = SCALE_LIST_FOR_EXAM;
              if (q) {
                const categoryKeyMap = new Map<string, string>(); // catKey → catName
                for (const cat of SCALE_CATEGORIES) {
                  categoryKeyMap.set(cat.key, cat.name);
                }
                filtered = SCALE_LIST_FOR_EXAM.filter((s) => {
                  const nameLower = s.name.toLowerCase();
                  const keyLower = s.key.toLowerCase();
                  const catName = categoryKeyMap.get(s.category) ?? '';
                  const catLower = catName.toLowerCase();
                  const aliasHit = (s.aliases || []).some((a) =>
                    String(a || '').toLowerCase().includes(q),
                  );

                  const nameHit = nameLower.includes(q);
                  const keyHit = keyLower.includes(q);
                  const catHit = catLower.includes(q);

                  // 缩写关键词时，额外检查括号内缩写精确匹配
                  const isAbbrKeyword = /^[a-z][a-z0-9-]{1,8}$/.test(q);
                  if (isAbbrKeyword) {
                    const bracketMatch = s.name.match(/[（(]([A-Za-z0-9\-]+)[)）]/);
                    if (bracketMatch && bracketMatch[1].toLowerCase() === q) {
                      return true; // 括号内缩写精确匹配，命中
                    }
                    // 缩写搜索时，name/key/别名中的匹配需要是独立缩写
                    if (nameHit || keyHit || aliasHit) return true;
                    return false;
                  }

                  return nameHit || keyHit || catHit || aliasHit;
                });
              } else if (assessmentCategory !== 'all') {
                filtered = SCALE_LIST_FOR_EXAM.filter(
                  (s) => s.category === assessmentCategory,
                );
              }

              // 无题本挂名条目不可开具作答，从候选中排除
              filtered = filtered.filter((s) => !s.noQuestions);

              // 评定方式过滤：自评走患者扫码作答（进测评报告），他评走医师/护士评定
              if (assessmentRoleFilter === 'self') {
                filtered = filtered.filter((s) => (s.assessor ?? getScaleAssessor(s.name)) === 'self');
              } else if (assessmentRoleFilter === 'staff') {
                filtered = filtered.filter((s) => (s.assessor ?? getScaleAssessor(s.name)) !== 'self');
              }

              if (filtered.length === 0) {
                return (
                  <p className="text-center text-[#718096] text-xs py-8" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    未找到匹配的量表
                  </p>
                );
              }

              // 2. 搜索模式：按分类分组展示，最多显示 200 条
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
                            const roleTag = scaleRoleTag(scale);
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
                                {roleTag && (
                                  <span className="ml-1 text-[10px] opacity-70">{roleTag}</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }

              // 3. 浏览模式：分类 tab + 行级虚拟滚动量表网格
              const containerWidth = 432; // 保守估算：弹窗内容区实际可用宽度
              const rows = layoutScalesIntoRows(filtered, containerWidth);
              const totalHeight = rows.length * ROW_HEIGHT;
              const OVERSCAN = 5; // 上下多渲染 5 行做缓冲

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
                      全部（{SCALE_LIST_FOR_EXAM.filter((s) => !s.noQuestions).length}）
                    </button>
                    {SCALE_CATEGORIES.map((cat) => {
                      const count = SCALE_LIST_FOR_EXAM.filter(
                        (s) => s.category === cat.key && !s.noQuestions,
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
                            key={`row-${startIndex + rowIdx}-${row.scales[0]?.key || 'empty'}`}
                            className="flex flex-wrap gap-1.5"
                            style={{ height: ROW_HEIGHT - ROW_GAP }}
                          >
                            {row.scales.map((scale) => {
                              const active = assessmentDraft.includes(scale.key);
                              const roleTag = scaleRoleTag(scale);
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
                                  {roleTag && (
                                    <span className="ml-1 text-[10px] opacity-70">{roleTag}</span>
                                  )}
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
           <DialogHeader className="px-5 py-2.5 border-b border-[#bee3f8] bg-[#3182ce] text-white flex items-center justify-between flex-shrink-0">
             <DialogTitle
               className="text-base text-white"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               添加手术/操作项目
             </DialogTitle>
             <button
               type="button"
               onClick={() => setSurgeryAiPanelOpen(true)}
               title="与 AI 对话，按病情和要求推荐手术/操作项目"
               className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white/15 text-white rounded-[2px] hover:bg-white/25 transition-colors"
             >
               <Brain size={13} />
               AI 对话选手术
             </button>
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
                 <DatePicker
                   value={surgeryDraft.surgeryDate}
                   onChange={(val) => updateSurgeryDraftField('surgeryDate', val)}
                   placeholder="请选择手术日期"
                   className="text-sm"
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
          title="选择手术"
          mode="single"
          defaultSystem="icd9cm3"
        />

        {/* AI 推荐候选确认层：仅列本地库命中项，勾选后再插入 */}
        {aiCandidates && (
        <Dialog open onOpenChange={(o) => { if (!o) setAiCandidates(null); }}>
          <DialogContent
            showCloseButton={false}
            className="max-w-lg max-h-[82vh] flex flex-col p-0 overflow-hidden"
            style={{ borderRadius: 10, border: '1px solid #bee3f8', boxShadow: '0 18px 50px rgba(15,42,68,.22)' }}
          >
            <div
              className="px-4 py-3 flex items-start gap-2.5 flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#123a5c,#1f4e79,#2b6cb0)' }}
            >
              <span
                className="flex items-center justify-center flex-shrink-0"
                style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,.16)', border: '1px solid rgba(255,255,255,.22)' }}
              >
                <Brain size={17} color="#fff" />
              </span>
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-[15px] font-semibold text-white" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  {aiCandidates.title || `AI 推荐${aiCandidateKindLabel}`}
                </DialogTitle>
                <div className="flex items-center gap-1.5 mt-0.5" style={{ color: 'rgba(255,255,255,.78)', fontSize: 10 }}>
                  <span className="inline-block rounded-full flex-shrink-0" style={{ width: 6, height: 6, background: '#68d391' }} />
                  {aiCandidates.kind === 'surgery' && aiCandidates.items.some((it) => (it.payload as SurgeryEntry | undefined)?.category === '通用术式')
                    ? `本地库匹配 + 通用术式 · 勾选后写入${aiCandidateKindLabel}，不会直接修改病历`
                    : `本地库匹配 · 勾选后写入${aiCandidateKindLabel}，不会直接修改病历`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiCandidates(null)}
                aria-label="关闭"
                className="flex items-center justify-center flex-shrink-0 rounded-full"
                style={{ width: 24, height: 24, color: '#fff', background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.18)' }}
              >
                <X size={13} />
              </button>
            </div>

            <div
              className="flex items-center gap-2 px-4 py-2 flex-shrink-0"
              style={{ background: '#f7fbff', borderBottom: '1px solid #e2eef9' }}
            >
              <span
                className="inline-flex items-center gap-1 rounded-full"
                style={{ padding: '2px 8px', background: '#ebf8ff', color: '#1f4e79', border: '1px solid #bee3f8', fontSize: 11, fontWeight: 600 }}
              >
                <Check size={11} />
                已选 {aiCandidateSelectedCount} / {aiCandidates.items.length}
              </span>
              <button
                type="button"
                onClick={() => toggleAllAiCandidates(true)}
                className="hover:underline"
                style={{ fontSize: 11, color: '#3182ce', background: 'transparent', border: 0, cursor: 'pointer' }}
              >
                全选
              </button>
              <span style={{ color: '#cbd5e0', fontSize: 10 }}>|</span>
              <button
                type="button"
                onClick={() => toggleAllAiCandidates(false)}
                className="hover:underline"
                style={{ fontSize: 11, color: '#3182ce', background: 'transparent', border: 0, cursor: 'pointer' }}
              >
                全不选
              </button>
              <span className="ml-auto" style={{ fontSize: 10, color: '#a0aec0' }}>
                点击卡片勾选
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3" style={{ background: '#fcfeff' }}>
              {aiCandidates.items.map((it) => {
                const checked = !!aiCandidates.checked[it.key];
                return (
                  <label
                    key={it.key}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      padding: '9px 11px',
                      marginBottom: 7,
                      border: checked ? '1px solid #90cdf4' : '1px solid #e2e8f0',
                      background: checked ? '#f0f8ff' : '#fff',
                      borderRadius: 8,
                      cursor: 'pointer',
                      transition: 'border-color .15s, background .15s, box-shadow .15s',
                      boxShadow: checked ? '0 0 0 2px rgba(49,130,206,.08)' : 'none',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAiCandidate(it.key)}
                      style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
                    />
                    <span
                      className="flex items-center justify-center flex-shrink-0"
                      style={{
                        width: 16,
                        height: 16,
                        marginTop: 1,
                        borderRadius: 4,
                        border: checked ? '1px solid #3182ce' : '1px solid #cbd5e0',
                        background: checked ? '#3182ce' : '#fff',
                        color: '#fff',
                      }}
                    >
                      {checked && <Check size={11} strokeWidth={3} />}
                    </span>
                    <span className="flex-1" style={{ minWidth: 0, fontFamily: '"SimSun", "宋体", serif', fontSize: 13, color: '#2d3748', lineHeight: 1.55 }}>
                      <span style={{ display: 'block', fontWeight: aiCandidates.kind === 'drug' ? 600 : 400 }}>{it.label}</span>
                      {aiCandidates.kind === 'drug' && it.meta && (
                        <span style={{ display: 'block', marginTop: 2, fontSize: 10, color: '#718096', lineHeight: 1.5, wordBreak: 'break-word' }}>
                          {it.meta}
                        </span>
                      )}
                    </span>
                    {aiCandidates.kind !== 'drug' && it.meta && (
                      <span
                        className="flex-shrink-0"
                        style={{ fontSize: 10, color: '#718096', background: '#f7fafc', border: '1px solid #edf2f7', padding: '1px 6px', borderRadius: 4, marginTop: 1 }}
                      >
                        {it.meta}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            <div
              className="px-4 py-3 flex items-center justify-between gap-3 flex-shrink-0"
              style={{ borderTop: '1px solid #e2eef9', background: '#fff' }}
            >
              <span style={{ fontSize: 10, color: '#a0aec0' }}>AI 结果仅供参考，请医师核对后写入</span>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setAiCandidates(null)}
                  className="rounded-[4px] hover:bg-[#f7fafc]"
                  style={{ height: 31, padding: '0 14px', fontSize: 12, border: '1px solid #cbd5e0', background: '#fff', color: '#4a5568', cursor: 'pointer' }}
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={confirmAiCandidates}
                  disabled={aiCandidateSelectedCount === 0}
                  className="inline-flex items-center gap-1.5 rounded-[4px]"
                  style={{
                    height: 31,
                    padding: '0 14px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#fff',
                    border: 0,
                    background: aiCandidateSelectedCount === 0 ? '#cbd5e0' : 'linear-gradient(135deg,#1f4e79,#2b6cb0)',
                    cursor: aiCandidateSelectedCount === 0 ? 'not-allowed' : 'pointer',
                    boxShadow: aiCandidateSelectedCount === 0 ? 'none' : '0 2px 6px rgba(31,78,121,.22)',
                  }}
                >
                  <Check size={13} />
                  插入已选（{aiCandidateSelectedCount}）
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        )}

        {/* 住院证弹窗 */}
        <Dialog open={hospitalCertOpen} onOpenChange={setHospitalCertOpen}>
          <DialogContent
            className={
              certDoctorPickerOpen
                ? 'sm:max-w-4xl overflow-visible'
                : 'sm:max-w-4xl max-h-[95vh] overflow-y-auto'
            }
          >
            <DialogHeader>
              <DialogTitle className="text-lg text-center" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                开具住院证
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {/* 历史住院证 */}
              {certHistory.length > 0 && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setCertHistoryOpen(!certHistoryOpen)}
                    className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-slate-100 text-sm text-slate-700 transition-colors"
                  >
                    <span className="font-medium">历史住院证（{certHistory.length}）</span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${certHistoryOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {certHistoryOpen && (
                    <div className="divide-y divide-slate-100">
                      {certHistory.map((cert) => (
                        <div
                          key={cert.id}
                          className="px-3 py-2 flex items-center justify-between text-sm hover:bg-slate-50"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="text-slate-900 font-medium truncate">
                              登记号：{cert.registrationNo || `ZZ${(cert.id || '').slice(-8).toUpperCase()}`}
                            </div>
                            <div className="text-slate-500 text-xs mt-0.5">
                              {cert.patientName || '—'} · {cert.appointmentDepartment || '—'}
                              {cert.appointmentWard ? ` · ${cert.appointmentWard}` : ''}
                              {' · '}
                              {cert.outpatientDate
                                ? new Date(cert.outpatientDate).toLocaleDateString('zh-CN')
                                : '—'}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                             <button
                               type="button"
                               onClick={() => {
                                 setLastHospitalCert(cert);
                                 setIsHistoryCertView(true);
                                 setHospitalCertPrintOpen(true);
                               }}
                               className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors"
                             >
                               查看详情
                             </button>
                             <button
                               type="button"
                               onClick={() => {
                                 setLastHospitalCert(cert);
                                 setIsHistoryCertView(true);
                                 handlePrintCert();
                               }}
                               className="px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded transition-colors"
                             >
                               打印
                             </button>
                             <button
                               type="button"
                               onClick={() => {
                                 setLastHospitalCert(cert);
                                 setIsHistoryCertView(true);
                                 setHospitalCertPrintOpen(true);
                                 setTimeout(() => handleExportCertImage(), 100);
                               }}
                               className="px-2 py-1 text-xs text-green-600 hover:bg-green-50 rounded transition-colors"
                             >
                               导出图片
                             </button>
                             <button
                               type="button"
                               onClick={() => {
                                 setLastHospitalCert(cert);
                                 handleExportCertDocx();
                               }}
                               className="px-2 py-1 text-xs text-amber-600 hover:bg-amber-50 rounded transition-colors"
                             >
                               导出DOCX
                             </button>
                           </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {/* 患者信息 */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-md text-sm">
                <div>
                  <div className="text-slate-500 text-xs mb-1">姓名</div>
                  <input
                    type="text"
                    value={hospitalCertForm.patientName}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, patientName: e.target.value }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">性别</div>
                  <select
                    value={hospitalCertForm.patientGender}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, patientGender: e.target.value }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="">请选择</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">年龄</div>
                  <input
                    type="text"
                    value={hospitalCertForm.patientAge}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, patientAge: e.target.value }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">联系电话</div>
                  <input
                    type="text"
                    value={hospitalCertForm.contactPhone}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, contactPhone: e.target.value }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">联系人</div>
                  <input
                    type="text"
                    value={hospitalCertForm.contactPerson}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, contactPerson: e.target.value }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">联系人电话</div>
                  <input
                    type="text"
                    value={hospitalCertForm.contactPersonPhone}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, contactPersonPhone: e.target.value }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>
              </div>

              {/* 初步诊断 */}
              <div className="space-y-1.5">
                <div className="text-sm font-medium text-slate-700">初步诊断</div>
                <textarea
                  value={hospitalCertForm.preliminaryDiagnosis}
                  onChange={(e) => setHospitalCertForm((p) => ({ ...p, preliminaryDiagnosis: e.target.value }))}
                  placeholder="请输入初步诊断"
                  rows={2}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                />
              </div>

              {/* 预约科室/病区/床位 + 门诊日期 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <div className="text-sm font-medium text-slate-700">预约科室</div>
                   <SearchableDeptSelect
                     value={appointmentDeptId}
                     onChange={(deptId, deptName) => {
                       setAppointmentDeptId(deptId);
                       setHospitalCertForm((p) => ({ ...p, appointmentDepartment: deptName, appointmentWard: '' }));
                         if (deptName) {
                           void loadWardOptions(deptName);
                         } else {
                           setWardOptions([]);
                         }
                         setHospitalCertForm((p) => ({ ...p, appointmentBed: '' }));
                     }}
                     placeholder="请选择预约科室"
                     source="all"
                     allowCreate
                   />
                </div>
                <div className="space-y-1.5">
                  <div className="text-sm font-medium text-slate-700">预约病区</div>
                   <SearchableSelect
                     items={wardOptions}
                     value={hospitalCertForm.appointmentWard}
                      onChange={(item) => {
                        const ward = item as { id: string; name: string; totalBeds: number; availableBeds: number };
                        setHospitalCertForm((p) => ({ ...p, appointmentWard: ward?.name || '', appointmentBed: '' }));
                      }}
                     searchKeys={['name']}
                     labelKey="name"
                     valueKey="name"
                     placeholder="可选"
                     allowCreate
                     onCreate={(kw) => {
                       setHospitalCertForm((p) => ({ ...p, appointmentWard: kw }));
                     }}
                     renderItem={(item) => {
                       const ward = item as { id: string; name: string; totalBeds: number; availableBeds: number };
                       return (
                         <div className="flex items-center justify-between w-full">
                           <span>{ward.name}</span>
                           <span className="text-xs text-slate-400">
                             床位：{ward.availableBeds}/{ward.totalBeds}
                           </span>
                         </div>
                       );
                     }}
                   />
                </div>
                 <div className="space-y-1.5">
                   <div className="text-sm font-medium text-slate-700">预约床位</div>
                   <button
                     type="button"
                     onClick={async () => {
                       if (!hospitalCertForm.appointmentWard) {
                         toast.info('请先选择预约病区');
                         return;
                       }
                       // 从真实接口加载床位列表
                       setWardBedsLoading(true);
                       try {
                         const params: Record<string, string | number> = {
                           page: 1,
                           pageSize: 200,
                           ward: hospitalCertForm.appointmentWard,
                         };
                         if (appointmentDeptId) {
                           params.deptId = appointmentDeptId;
                         }
                         const res = await listBeds(params);
                         setWardBeds(res.items || []);
                       } catch (e) {
                         logger.warn('加载床位列表失败', e);
                         setWardBeds([]);
                         toast.error('床位数据加载失败，请稍后重试');
                       } finally {
                         setWardBedsLoading(false);
                       }
                       setBedPickerOpen(true);
                     }}
                     className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm text-left focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 bg-white hover:bg-slate-50 transition-colors"
                   >
                     {hospitalCertForm.appointmentBed ? (
                       <span className="text-slate-800">{hospitalCertForm.appointmentBed} 床</span>
                     ) : (
                       <span className="text-slate-400">选择床位（可选）</span>
                     )}
                   </button>
                 </div>
                 <div className="space-y-1.5">
                   <div className="text-sm font-medium text-slate-700">门诊日期</div>
                  <DatePicker
                     value={hospitalCertForm.outpatientDate}
                     onChange={(val) => setHospitalCertForm((p) => ({ ...p, outpatientDate: val }))}
                     placeholder="请选择门诊日期"
                     className="text-sm"
                   />
                </div>
              </div>

              {/* 病情 + 是否日间 + 押金 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <div className="text-sm font-medium text-slate-700">病情</div>
                  <select
                    value={hospitalCertForm.condition}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, condition: e.target.value as 'normal' | 'urgent' }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="normal">普通</option>
                    <option value="urgent">紧急</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <div className="text-sm font-medium text-slate-700">是否日间</div>
                  <select
                    value={hospitalCertForm.isDaycare ? 'yes' : 'no'}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, isDaycare: e.target.value === 'yes' }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="no">否</option>
                    <option value="yes">是</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <div className="text-sm font-medium text-slate-700">住院押金（元）</div>
                  <input
                    type="number"
                    value={hospitalCertForm.depositAmount}
                    onChange={(e) => setHospitalCertForm((p) => ({ ...p, depositAmount: e.target.value }))}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>
              </div>

              {/* 申请科室 */}
              <div className="space-y-1.5">
                <div className="text-sm font-medium text-slate-700">申请科室</div>
                <SearchableDeptSelect
                   value={applyDeptId}
                   onChange={(deptId, deptName) => {
                     setApplyDeptId(deptId);
                     setHospitalCertForm((p) => ({ ...p, applyDepartment: deptName }));
                   }}
                   placeholder="请选择申请科室"
                   source="all"
                   allowCreate
                 />
              </div>

              {/* 医师信息 */}
              <div className="pt-2 flex justify-end items-center min-h-[50px] border-t border-slate-200">
                <div className="flex items-center gap-3 w-full md:w-auto md:justify-end">
                  <span className="text-sm text-slate-600 whitespace-nowrap flex-shrink-0">开证医师：</span>
                  <div className="flex-1 md:w-56 md:flex-none">
                    <DoctorSelect
                      value={hospitalCertForm.prescribingDoctorName}
                      onChange={(doctor) => {
                        setHospitalCertForm((p) => ({
                          ...p,
                          prescribingDoctorName: doctor.name,
                          prescribingDoctorId: doctor.id,
                        }));
                      }}
                      placeholder="选择开证医师"
                      allowCreate
                      onPanelOpenChange={setCertDoctorPickerOpen}
                    />
                  </div>
                   {(() => {
                     const certSigUrl = getDoctorSignature(hospitalCertForm.prescribingDoctorName || displayDoctors[0] || profile.name || '');
                     if (!certSigUrl) return null;
                     return (
                       <div style={{ minHeight: '28px', display: 'flex', alignItems: 'flex-end', overflow: 'visible' }}>
                         <Image
                           src={certSigUrl}
                           alt="签名"
                           style={{ maxWidth: '100%', maxHeight: '24px', width: 'auto', height: 'auto', objectFit: 'contain', opacity: 0.85, backgroundColor: 'transparent' }}
                           onError={(e) => {
                             const target = e.currentTarget;
                             const fallback = getDoctorSignature('乐可');
                             if (target.src !== fallback && !target.dataset.fallback) {
                               target.dataset.fallback = '1';
                               target.src = fallback;
                             }
                           }}
                         />
                       </div>
                     );
                   })()}
                </div>
              </div>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setHospitalCertOpen(false)}
                className="px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleHospitalCertSubmit}
                disabled={hospitalCertSubmitting}
                className={`px-4 py-2 text-sm text-white rounded transition-colors ${
                  hospitalCertSubmitting
                    ? 'bg-blue-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {hospitalCertSubmitting ? '提交中...' : '开具住院证'}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 床位选择弹窗 */}
        <Dialog open={bedPickerOpen} onOpenChange={setBedPickerOpen}>
          <DialogContent className="w-[95vw] max-w-[640px] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg">
                选择床位 - {hospitalCertForm.appointmentWard}
              </DialogTitle>
            </DialogHeader>
            <div className="py-2">
              <div className="flex items-center gap-4 mb-3 text-xs flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-green-100 border border-green-300 inline-block" />
                  <span className="text-slate-600">空床</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-red-100 border border-red-300 inline-block" />
                  <span className="text-slate-600">已占用</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-amber-100 border border-amber-300 inline-block" />
                  <span className="text-slate-600">已预约</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-yellow-100 border border-yellow-300 inline-block" />
                  <span className="text-slate-600">清扫中</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-slate-200 border border-slate-300 inline-block" />
                  <span className="text-slate-600">维护中</span>
                </div>
                <div className="ml-auto text-slate-500">
                  {wardBedsLoading ? '加载中...' : `共 ${wardBeds.length} 床，空闲 ${wardBeds.filter((b) => b.status === 'empty').length}`}
                </div>
              </div>
              {wardBedsLoading ? (
                <div className="flex items-center justify-center py-12 text-slate-400 text-sm">
                  加载床位中...
                </div>
              ) : wardBeds.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-slate-400 text-sm">
                  该病区暂无床位数据
                </div>
              ) : (
                <div className="grid grid-cols-10 gap-1.5">
                  {wardBeds.map((bed: HisBed) => {
                    const isOccupied = bed.status === 'occupied';
                    const isReserved = bed.status === 'reserved';
                    const isCleaning = bed.status === 'cleaning';
                    const isMaintenance = bed.status === 'maintenance';
                    const isSelected = hospitalCertForm.appointmentBed === bed.bedNo;
                    // 已占用、已预约、维护中的床位不可选
                    const isDisabled = isOccupied || isReserved || isMaintenance;
                    const tooltipText = isOccupied
                      ? '该床位已占用'
                      : isReserved
                      ? '该床位已预约'
                      : isMaintenance
                      ? '该床位维护中'
                      : `${bed.bedNo}床 · 空床`;
                    return (
                      <button
                        key={bed.id}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          if (isDisabled) return;
                          setHospitalCertForm((p) => ({
                            ...p,
                            appointmentBed: bed.bedNo,
                          }));
                          setBedPickerOpen(false);
                        }}
                        className={
                          'h-10 text-xs rounded border transition-all relative ' +
                          (isMaintenance
                            ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                            : isOccupied
                            ? 'bg-red-50 border-red-200 text-red-400 cursor-not-allowed'
                            : isReserved
                            ? 'bg-amber-50 border-amber-200 text-amber-500 cursor-not-allowed'
                            : isCleaning
                            ? 'bg-yellow-50 border-yellow-300 text-yellow-700 hover:bg-yellow-100 cursor-pointer'
                            : isSelected
                            ? 'bg-blue-600 border-blue-600 text-white cursor-pointer shadow-md'
                            : 'bg-green-50 border-green-300 text-green-700 hover:bg-green-100 cursor-pointer')
                        }
                        title={tooltipText}
                      >
                        <span className="block">{bed.bedNo}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <DialogFooter>
              {hospitalCertForm.appointmentBed && (
                <button
                  type="button"
                  onClick={() => {
                    setHospitalCertForm((p) => ({ ...p, appointmentBed: '' }));
                    setBedPickerOpen(false);
                  }}
                  className="px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors"
                >
                  清空选择
                </button>
              )}
              <button
                type="button"
                onClick={() => setBedPickerOpen(false)}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                关闭
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 住院证打印弹窗 */}
        <Dialog
          open={hospitalCertPrintOpen}
          onOpenChange={(open) => {
            setHospitalCertPrintOpen(open);
            if (!open) setIsHistoryCertView(false);
          }}
        >
          <DialogContent className="w-[95vw] max-w-[900px] max-h-[98vh] overflow-y-auto print-only-container">
            <DialogHeader>
              <DialogTitle className="text-lg text-center flex items-center justify-center gap-2">
                <Printer size={18} />
                {isHistoryCertView ? '住院证详情' : '打印住院证'}
                {isHistoryCertView && (
                  <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded ml-1">
                    历史记录 · 只读
                  </span>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="py-2">
              {lastHospitalCert && (
                <div
                  id="hospital-cert-print-area"
                  ref={certPrintRef}
                  data-no-export-padding
                  style={{
                    width: '210mm',
                    padding: '18mm 20mm',
                    margin: '0 auto',
                    boxSizing: 'border-box',
                    background: '#fff',
                  }}
                >
                  <HospitalCertificatePrint data={lastHospitalCert} embedded stamped={certStamped} />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pr-2 pb-2">
              <button
                type="button"
                onClick={() => setCertStamped(!certStamped)}
                className={`px-3 py-1.5 text-sm border rounded transition-colors flex items-center gap-1.5 ${
                  certStamped
                    ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
                aria-label={certStamped ? '取消盖章' : '加盖院章'}
              >
                <Stamp size={14} />
                {certStamped ? '已盖章' : '盖章'}
              </button>
            </div>
             <DialogFooter>
               <button
                 type="button"
                 onClick={() => setHospitalCertPrintOpen(false)}
                 className="px-4 py-2 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors"
               >
                 关闭
               </button>
               <button
                  type="button"
                  onClick={handleExportCertImage}
                  disabled={certExporting}
                  className="px-4 py-2 text-sm bg-[#38a169] text-white rounded hover:bg-[#2f855a] transition-colors flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Download size={16} />
                  {certExporting ? '导出中...' : '导出图片'}
                </button>
                <button
                  type="button"
                  onClick={handleExportCertDocx}
                  className="px-4 py-2 text-sm bg-[#dd6b20] text-white rounded hover:bg-[#c05621] transition-colors flex items-center gap-1.5"
                >
                  <Download size={16} />
                  导出DOCX
                </button>
               <button
                 type="button"
                 onClick={handlePrintCert}
                 className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-1.5"
               >
                 <Printer size={16} />
                 打印住院证
               </button>
             </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 底部固定操作栏 */}
       <div ref={setToolbarEl} className="fixed bottom-0 left-0 right-0 z-20 border-t border-[#dbe7f3] bg-[#f7fbff]/95 backdrop-blur shadow-[0_-6px_18px_rgba(31,78,121,0.08)]">
         <div className="mx-auto px-4 md:px-6 py-2" style={{ maxWidth: 1180 }}>
          <div
            className="clinic-toolbar-actions rounded-[4px] px-3 py-2 flex flex-wrap xl:flex-nowrap items-center justify-center gap-x-2 gap-y-2 xl:gap-y-0 xl:overflow-x-auto"
            style={{ background: 'linear-gradient(90deg, #173f63 0%, #1f4e79 60%, #2b6cb0 100%)' }}
          >
           {/* 签名预览/切换区 */}
            <div className="flex items-center gap-2 overflow-x-auto flex-shrink-0">
              <span className="text-white/60 text-xs flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                 签名：
              </span>
               {displayDoctors.map((name: string, index: number) => {
                  const doctor = doctors.find((d) => d.name === name);
                  const localSig = getDoctorSignature(name);
                  const sigUrl = localSig || doctor?.signatureData || '';
                  const hasSig = Boolean(sigUrl);
                 const visible = signatureVisible[name] !== false;
                 const showSig = hasSig && visible;
                 return (
                    <div
                      key={name}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', String(index));
                        setDraggingDoctorIndex(index);
                      }}
                      onDragEnd={() => {
                        setDraggingDoctorIndex(null);
                        setDragOverDoctorIndex(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverDoctorIndex !== index) {
                          setDragOverDoctorIndex(index);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverDoctorIndex === index) {
                          setDragOverDoctorIndex(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
                        if (!Number.isNaN(fromIdx) && fromIdx !== index) {
                          moveSignDoctor(fromIdx, index);
                        }
                        setDraggingDoctorIndex(null);
                        setDragOverDoctorIndex(null);
                      }}
                      className={`flex items-center gap-1 flex-shrink-0 group bg-white/5 rounded px-1.5 py-1 border transition-all ${draggingDoctorIndex === index ? 'opacity-40 border-white/40 scale-95' : 'border-white/10 hover:border-white/20'} ${dragOverDoctorIndex === index && draggingDoctorIndex !== index ? 'border-[#38a169] bg-[#38a169]/20 shadow-[0_0_8px_rgba(56_161_105_0.4)]' : ''}`}
                      style={{ cursor: 'grab' }}
                      title="拖拽排序"
                   >
                     <GripVertical className="w-3 h-3 text-white/30 flex-shrink-0" />
                     <div
                       role="button"
                       tabIndex={0}
                       aria-label={`${name} 签名，点击${showSig ? '隐藏' : '显示'}`}
                       onClick={() => toggleSignature(name)}
                       onKeyDown={(e) => {
                         if (e.key === 'Enter' || e.key === ' ') {
                           e.preventDefault();
                           toggleSignature(name);
                         }
                       }}
                       className="flex items-center gap-1.5 cursor-pointer"
                        title={`点击${showSig ? '隐藏' : '显示'} ${name} 的签名`}
                     >
                       <span className="text-white/80 text-xs" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                         {name}
                       </span>
                       {showSig ? (
                         <div className="relative">
                           <Image
                             src={sigUrl}
                             alt={`${name} 签名`}
                             className="h-6 w-auto object-contain"
                             style={{ filter: 'brightness(0) invert(1)' }}
                             onError={(e) => {
                               const target = e.currentTarget;
                               const fallback = getDoctorSignature('乐可');
                               if (target.src !== fallback && !target.dataset.fallback) {
                                 target.dataset.fallback = '1';
                                 target.src = fallback;
                               }
                             }}
                           />
                         </div>
                       ) : (
                         <span
                           className="text-white/40 text-xs border border-dashed border-white/30 px-2 py-0.5 rounded hover:border-white/60 hover:text-white/60 transition-colors"
                           style={{ fontFamily: '"SimSun", "宋体", serif' }}
                         >
                           未显示
                         </span>
                       )}
                     </div>
                     <button
                        type="button"
                        onClick={(e) => openSigUpload(name, e)}
                        className="w-5 h-5 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white/70 hover:text-white transition-all flex-shrink-0"
                         title={`设置 ${name} 的签名`}
                         aria-label={`设置 ${name} 的签名`}
                      >
                        <Settings className="w-3 h-3" />
                      </button>
                     <button
                       type="button"
                       onClick={() => removeSignDoctor(name)}
                       className="w-5 h-5 flex items-center justify-center rounded-full bg-white/10 hover:bg-red-500/50 text-white/70 hover:text-white transition-all flex-shrink-0 opacity-0 group-hover:opacity-100"
                       title={`移除 ${name}`}
                       aria-label={`移除 ${name}`}
                     >
                       <X className="w-3 h-3" />
                     </button>
                   </div>
                 );
               })}
               <Popover open={addDoctorOpen} onOpenChange={setAddDoctorOpen}>
                 <PopoverTrigger asChild>
                   <button
                     type="button"
                     className="flex items-center gap-1 px-2 py-1 text-white/60 hover:text-white border border-dashed border-white/30 hover:border-white/50 rounded text-xs transition-colors flex-shrink-0"
                     aria-label="添加签名医生"
                   >
                     <Plus className="w-3.5 h-3.5" />
                     添加医生
                   </button>
                 </PopoverTrigger>
                 <PopoverContent className="w-64 p-2" align="start">
                   <div className="relative mb-2">
                     <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                     <Input
                       placeholder="搜索医生姓名/科室/职称"
                       value={addDoctorSearch}
                       onChange={(e) => setAddDoctorSearch(e.target.value)}
                       className="h-8 pl-8 text-sm"
                       autoFocus
                     />
                   </div>
                   <div className="max-h-64 overflow-y-auto space-y-1 -mx-1">
                     {doctors
                       .filter((doc: { name: string; department: string; title: string }) => {
                         if (!addDoctorSearch.trim()) return true;
                         const kw = addDoctorSearch.toLowerCase();
                         return (
                           doc.name.toLowerCase().includes(kw) ||
                           doc.department.toLowerCase().includes(kw) ||
                           doc.title.toLowerCase().includes(kw)
                         );
                       })
                       .filter((doc: { name: string }) => !displayDoctors.includes(doc.name))
                       .map((doc: { id: string; name: string; department: string; title: string; hasSignature?: boolean }) => {
                         const url = getDoctorSignature(doc.name, doc.id);
                         return (
                           <button
                             key={doc.id}
                             type="button"
                             onClick={() => {
                               addSignDoctor(doc.name);
                               setAddDoctorOpen(false);
                               setAddDoctorSearch('');
                             }}
                             className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors"
                           >
                             <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                               <span className="text-emerald-600 text-xs font-medium">
                                 {doc.name.charAt(0)}
                               </span>
                             </div>
                             <div className="flex-1 min-w-0">
                               <div className="text-slate-800 font-medium truncate text-sm">
                                 {doc.name}
                               </div>
                               <div className="text-xs text-slate-400 truncate">
                                 {doc.title} · {doc.department}
                               </div>
                             </div>
                             {url ? (
                               <span className="text-[10px] text-emerald-500 flex-shrink-0">有签名</span>
                             ) : (
                               <span className="text-[10px] text-slate-300 flex-shrink-0">无签名</span>
                             )}
                           </button>
                         );
                       })}
                   </div>
                 </PopoverContent>
               </Popover>
            </div>
            <button
              onClick={toggleViewMode}
              className="px-4 py-2 text-white rounded-[2px] transition-colors flex items-center gap-1.5 text-sm border border-white/20 bg-white/5 hover:bg-white/10 flex-shrink-0"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              <Eye className="w-4 h-4" />
              查看
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-white rounded-[2px] transition-colors flex items-center gap-1.5 text-sm border border-white/20 bg-white/5 hover:bg-white/10 flex-shrink-0"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              <Printer className="w-4 h-4" />
              打印
            </button>
            <button
              onClick={handleExportImage}
              className="px-4 py-2 text-white rounded-[2px] transition-colors flex items-center gap-1.5 text-sm border border-white/20 bg-white/5 hover:bg-white/10 flex-shrink-0"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              <Download className="w-4 h-4" />
              导出图片
            </button>
            <button
              onClick={openScaleOrderDialog}
              className="px-4 py-2 text-white rounded-[2px] transition-colors flex items-center gap-1.5 text-sm border border-white/20 bg-white/5 hover:bg-white/10 flex-shrink-0"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              <ClipboardList className="w-4 h-4" />
              量表检查单
            </button>
            <button
              onClick={() => setRecordStamped(!recordStamped)}
              className={`px-4 py-2 text-white rounded-[2px] transition-colors flex items-center gap-1.5 text-sm border border-white/20 flex-shrink-0 ${
                recordStamped
                  ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-400/50'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              aria-label={recordStamped ? '取消盖章' : '加盖院章'}
            >
              <Stamp className="w-4 h-4" />
              {recordStamped ? '已盖章' : '盖章'}
            </button>
            <button
              onClick={openHospitalCertDialog}
              className="px-4 py-2 text-white rounded-[2px] transition-colors flex items-center gap-1.5 text-sm border border-white/20 bg-[#38a169] hover:bg-[#2f855a] flex-shrink-0"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              <FileText className="w-4 h-4" />
              开具住院证
            </button>
            <button
              onClick={handleGenerate}
             disabled={isSubmitting}
             className={`px-6 py-2 text-white rounded-[2px] transition-colors flex items-center gap-2 text-sm border border-white/20 flex-shrink-0 ${
               isSubmitting
                 ? 'bg-[#4a90d9] cursor-not-allowed'
                 : 'bg-[#3182ce] hover:bg-[#2a6bb0]'
             }`}
             style={{ fontFamily: '"SimSun", "宋体", serif' }}
           >
             <Save className="w-4 h-4" />
             {isSubmitting ? '提交中...' : '生成病历单'}
           </button>
          </div>
         </div>
       </div>

        {/* 单独设置医师电子签名 */}
        <Dialog open={sigUploadOpen} onOpenChange={setSigUploadOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle>设置 {sigUploadName} 的签名</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center min-h-[180px] bg-slate-50">
                {sigUploadPreview ? (
                  <div className="relative">
                    <Image
                      src={sigUploadPreview}
                      alt="签名预览"
                      className="max-h-40 max-w-full object-contain"
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = getDoctorSignature('乐可');
                        if (target.src !== fallback && !target.dataset.fallback) {
                          target.dataset.fallback = '1';
                          target.src = fallback;
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">点击下方按钮上传签名图片</p>
                    <p className="text-xs text-slate-400 mt-1">支持 JPG/PNG，最大 2MB</p>
                  </div>
                )}
              </div>
              <input
                ref={sigFileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                className="hidden"
                onChange={handleSigFileSelect}
              />
              <button
                type="button"
                onClick={() => sigFileInputRef.current?.click()}
                className="w-full px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                选择签名图片
              </button>
              <p className="text-xs text-slate-400">
                保存后将写入该医生的签名档案，刷新后仍然保留。
              </p>
            </div>
            <DialogFooter>
              <button
                type="button"
                onClick={() => setSigUploadOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors text-sm"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSigSave}
                disabled={sigUploading || !sigUploadPreview}
                className={`px-4 py-2 rounded-md text-white text-sm font-medium transition-colors ${
                  sigUploading || !sigUploadPreview
                    ? 'bg-blue-300 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {sigUploading ? '保存中...' : '保存签名'}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 查看模式：全屏 A4 文档预览 */}
        {viewMode && (
          <div
            className="clinic-preview-scope fixed inset-0 z-50 bg-slate-200/95 flex flex-col items-center"
            style={{ overflowY: 'auto' }}
          >
            <div className="w-full flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white shadow-sm sticky top-0 z-10">
              <div className="text-sm text-slate-600 flex-shrink-0 whitespace-nowrap" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                A4 文档预览
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <button
                  onClick={handleExportImage}
                  className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  导出图片
                </button>
                <button
                  onClick={() => void openScaleOrderDialog()}
                  className="px-3 py-1.5 text-sm bg-[#3182ce] text-white rounded hover:bg-[#2c5282] transition-colors flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
                >
                  <ClipboardList className="w-4 h-4" />
                  量表检查单
                </button>
                <button
                  onClick={toggleViewMode}
                  className="px-3 py-1.5 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
                >
                  <X className="w-4 h-4" />
                  关闭
                </button>
              </div>
            </div>
            {/* 窄屏：A4 保持 794px 真实宽度，容器内横向滑动 */}
            <div className="flex-1 w-full overflow-auto py-6">
              <div
                style={{
                  width: '794px',
                  minWidth: '794px',
                  margin: '0 auto',
                  minHeight: '1123px',
                  background: '#fff',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
                }}
              >
                <iframe
                  ref={viewIframeRef}
                  title="A4 文档预览"
                  srcDoc={buildPrintHtml()}
                  onLoad={(e) => {
                    const iframe = e.currentTarget;
                    try {
                      const doc = iframe.contentDocument || iframe.contentWindow?.document;
                      if (doc?.body) {
                        const bodyHeight = doc.body.scrollHeight;
                        iframe.style.height = `${bodyHeight}px`;
                      }
                    } catch (_err) {
                      /* same-origin srcDoc should not fail */
                    }
                  }}
                  style={{
                    width: '794px',
                    minHeight: '1123px',
                    border: 'none',
                    display: 'block',
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* 心理量表检查单预览弹窗 */}
        <Dialog open={scaleOrderOpen} onOpenChange={setScaleOrderOpen}>
          <DialogContent
            className="overflow-y-auto gap-3 p-4"
            style={{ width: 'min(852px, 94vw)', maxWidth: '94vw', maxHeight: '94vh' }}
          >
            <DialogHeader>
              <DialogTitle>心理量表检查单</DialogTitle>
            </DialogHeader>
            <div className="mb-3 space-y-2">
              {(!editId || !UUID_REGEX.test(String(editId))) && (
                <div className="flex items-start gap-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                  <span>本病历尚未保存，二维码里的作答不会自动关联到本病历。请先点「生成病历单」保存，再打印或导出检查单。</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintScaleOrder}
                  className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <button
                  onClick={handleExportScaleOrderImage}
                  className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  导出图片
                </button>
                <button
                  onClick={() => void openScaleMailDialog()}
                  className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors flex items-center gap-1.5"
                >
                  <Mail className="w-4 h-4" />
                  发送给患者邮箱
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-slate-100 py-4" style={{ maxHeight: 'calc(94vh - 210px)' }}>
              <div style={{ width: '794px', minWidth: '794px', margin: '0 auto', background: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,0.12)' }}>
                <iframe
                  title="心理量表检查单预览"
                  srcDoc={scaleOrderHtml}
                  onLoad={(e) => {
                    const iframe = e.currentTarget;
                    try {
                      const doc = iframe.contentDocument || iframe.contentWindow?.document;
                      // 保持 A4 竖版比例：短检查单也铺满一页（794×1123），内容超页再按实际高度撑高
                      if (doc?.body) iframe.style.height = `${Math.max(1123, doc.body.scrollHeight)}px`;
                    } catch (_err) { /* same-origin srcDoc */ }
                  }}
                  style={{ width: '794px', height: '1123px', border: 'none', display: 'block' }}
                />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-end gap-3 border-t border-slate-200 pt-3">
              <button
                onClick={() => setScaleOrderOpen(false)}
                className="px-5 py-2 text-sm border border-slate-300 text-slate-600 rounded hover:bg-slate-50 transition-colors"
              >
                关闭
              </button>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog open={scaleMailOpen} onOpenChange={setScaleMailOpen}>
          <DialogContent className="max-w-md">
            <div style={{ position: 'fixed', left: -10000, top: 0, width: 1, height: 1, overflow: 'hidden', opacity: 0, pointerEvents: 'none' }} aria-hidden="true">
              {scaleMailQrUrl ? (
                <QRCodeCanvas value={scaleMailQrUrl} size={320} level="M" includeMargin ref={scaleMailQrRef} />
              ) : null}
            </div>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-600" />
                发送心理量表检查单
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-1">
              <div className="text-sm text-slate-600">
                将发送网页版检查单（医院表头、患者信息、测评网址和完整 A4 检查单）至患者邮箱。
              </div>
              <label className="block text-sm font-medium text-slate-700">患者邮箱</label>
              <Input
                type="email"
                placeholder="请输入患者邮箱，例如 patient@example.com"
                value={scaleMailTo}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setScaleMailTo(e.target.value)}
                onBlur={() => {
                  const to = scaleMailTo.trim();
                  if (!record || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return;
                  const key = record.outpatientNo || record.recordNo || record.id;
                  void upsertPatientEmail({
                    patientKey: key,
                    email: to,
                    name: record.patientName,
                    gender: record.gender,
                    age: String(record.age ?? ''),
                    phone: record.phone,
                  }).catch(() => { /* 记忆失败不打断输入 */ });
                }}
              />
              <div className="text-xs text-slate-500">
                该邮箱会自动记到患者档案；如需更改，可到「患者邮箱」页修改。
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setScaleMailOpen(false)}
                disabled={scaleMailBusy}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-60"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => void handleSendScaleOrderMail()}
                disabled={scaleMailBusy}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {scaleMailBusy ? '发送中…' : '发送'}
              </button>
            </div>
          </DialogContent>
        </Dialog>

        <AiFloatingPanel
          key={`${aiPanel.target.kind}-${aiPanel.target.key}`}
          open={aiPanel.open}
          title={`AI · ${aiPanel.label}`}
          system={aiPanelSystem}
          context={aiPanelContext()}
          onInsert={insertAiPanelReply}
          onClose={() => setAiPanel((p) => ({ ...p, open: false }))}
          storageKey="clinic-ai-panel"
          fieldLabel={aiPanel.label}
          normalizeDisplay={(text) =>
            sanitizeNarrativeIdentity(text, {
              name: record?.patientName,
              gender: record?.gender,
              age: record?.age,
              department: record?.department,
            })
          }
        />

        <AiFloatingPanel
          open={scaleAiPanelOpen}
          title="AI · 量表推荐"
          system={`你是精神心理科测评医师。根据患者病情与医生对话，仅从下方本地量表清单中挑选最相关量表，数量按病情需要决定（1 个可以，5 个以上也可以），不得为压缩条数而删减必要量表，禁止选用清单外名称，禁止编造。
推荐时须兼顾两类：患者自评量表，以及由医师/护士评定的他评量表（含家长/教师/知情者评定版）；按病情需要选择，不要只推荐自评量表。
只输出一个 JSON 对象：{"scales":["量表中文名或缩写", ...]}。不要输出适配理由、病历复述、患者姓名/性别/年龄、主诉/现病史、表格或任何 JSON 以外的文字；患者未陈述的症状、检查结果或诊断一律不得编造。
本地量表清单：${SCALE_CANDIDATE_NAMES}`}
          context={aiPanelContext()}
          onInsert={handleScaleAiInsert}
          onClose={() => setScaleAiPanelOpen(false)}
          storageKey="clinic-scale-ai-panel"
          insertLabel="勾选插入量表"
          normalizeDisplay={normalizeScaleReply}
          emptyPrompt={`请根据病情从本地量表清单中挑选最相关量表，数量按病情需要决定（1 个可以，5 个以上也可以），不要为压缩条数而删减必要量表，直接输出 JSON：{"scales":["量表名"]}，不要复述病历。`}
          emptyHint="描述病情后发送；AI 推荐结果将匹配本地量表库，勾选后插入，不会把推荐文字写进病历。"
        />

        <AiFloatingPanel
          open={drugAiPanelOpen}
          title="AI · 处方推荐"
          system={`你是精神科处方医师。根据患者病情与对话，仅从本地药物库挑选相关处方药物，数量按病情需要决定（1 个可以，5 个以上也可以），不得为压缩条数而删减必要药物，禁止编造库外药品。只输出 JSON：{"drugs":[{"name":"药物通用名或商品名","dose":"单次剂量含单位，如 50mg 或 1片","frequency":"频次，如 每日1次 / 每日2次 / 每晚1次 / 必要时","usage":"用法，如 口服","days":14,"remark":"该药用药备注"}]}；剂量取该药成人常规起始或常用剂量，必须与该药规格匹配；days 为本次处方疗程天数，必须给出（如 14、28、30），不得留空或写“长期”；remark 为每味药各自的用药备注（写清服药注意：如服后可能嗜睡避免驾驶/高空作业、需复查肝功血常规、避免饮酒联用等，一句 30 字以内，取自该药说明书常见提示，不得编造禁忌），不得留空；开药盒数由系统按「疗程天数 × 每日次数 × 单次片数 ÷ 每盒片数」向上取整自动计算，你不要输出盒数；不要输出选药理由、病历复述、患者身份信息或任何 JSON 以外文字；最终用法用量须由接诊医师核对。`}
          context={aiPanelContext()}
          onInsert={handleDrugAiInsert}
          onClose={() => setDrugAiPanelOpen(false)}
          storageKey="clinic-drug-ai-panel"
          insertLabel="勾选插入药品"
          replyLabels={{ drugs: '药物', medications: '药物', 药物: '药物' }}
          emptyPrompt={`请根据病情从本地药物库挑选相关药物（数量按需要，可为 5 个以上），每种都给单次剂量、频次、用法、疗程天数和该药的用药备注（days 与 remark 必填，days 如 14/28/30，remark 写清服药注意 30 字内），直接输出 JSON：{"drugs":[{"name":"药名","dose":"50mg","frequency":"每日1次","usage":"口服","days":14,"remark":"服后可能嗜睡，避免驾驶"}]}；盒数由系统按疗程自动换算，不必输出盒数；不要复述病历。`}
        />

        <AiFloatingPanel
          open={diagnosisAiPanelOpen}
          title="AI · 诊断推荐"
          system={`你是精神科门诊医师。根据患者病情与对话，仅从本地诊断库挑选相关诊断，数量按病情需要决定（1 个可以，5 个以上也可以），不要为压缩条数而删减必要诊断，禁止编造库外诊断。只输出 JSON：{"diagnoses":["诊断中文名称", ...]}；不要输出诊断依据、病历复述、患者身份信息或任何 JSON 以外文字；最终诊断须由接诊医师核对确认。`}
          context={aiPanelContext()}
          onInsert={handleDiagnosisAiInsert}
          onClose={() => setDiagnosisAiPanelOpen(false)}
          storageKey="clinic-diagnosis-ai-panel"
          insertLabel="勾选插入诊断"
          emptyPrompt={`请根据病情从本地诊断库挑选相关诊断（数量按需要，可为 5 个以上），直接输出 JSON：{"diagnoses":["诊断名"]}，不要复述病历。`}
        />

        <AiFloatingPanel
          open={surgeryAiPanelOpen}
          title="AI · 手术/操作推荐"
          system={`你是外科门诊医师。根据患者病情与对话，仅从本地手术编码库挑选相关手术或操作项目，数量按病情需要决定（1 个可以，5 个以上也可以），不要为压缩条数而删减必要项目，禁止编造库外项目。只输出 JSON：{"surgeries":["手术中文名称", ...]}；不要输出适应证、病历复述、患者体征/影像信息或任何 JSON 以外文字；最终术式、麻醉与术者须由接诊医师核对确认。`}
          context={aiPanelContext()}
          onInsert={handleSurgeryAiInsert}
          onClose={() => setSurgeryAiPanelOpen(false)}
          storageKey="clinic-surgery-ai-panel"
          insertLabel="勾选插入手术"
          replyLabels={{ surgeries: '手术/操作' }}
          emptyPrompt={`请根据病情从本地手术库挑选相关手术/操作（数量按需要，可为 5 个以上），直接输出 JSON：{"surgeries":["手术名"]}，不要复述病历。`}
        />

        <AiFloatingPanel
          open={treatmentAiPanelOpen}
          title="AI · 治疗计划推荐"
          system={`你是精神科门诊医师。根据患者病情与对话给出治疗计划，数量按病情需要决定（1 个可以，5 个以上也可以），不要为压缩条数而删减必要项目。优先使用下列固定治疗项目清单中的原文名称；清单未覆盖但确有必要的项目，用规范的中文治疗名称补充（如“康复训练”“危机干预”“家庭教育”），不得编造药品或手术名称。
【重要】如果医师在对话里已经写明了具体药品和用法（例如“富马酸喹硫平片 200mg po qn”），必须原样把这些药名+剂量写进 treatments（如“富马酸喹硫平片 200mg 睡前口服”），严禁替换成“抗精神病药”“情绪稳定剂”这类药品类别名称，也不要把医师写好的药减掉。
只输出 JSON：{"treatments":["项目名称", ...]}；不要输出推荐理由、病历复述、患者身份信息或任何 JSON 以外文字；最终治疗计划须由接诊医师核对确认。
固定治疗项目清单：${TREATMENT_PLAN_OPTIONS.filter((opt) => opt.key !== 'psychological-assessment').map((opt) => opt.name).join('、')}`}
          context={aiPanelContext()}
          onInsert={handleTreatmentAiInsert}
          onClose={() => setTreatmentAiPanelOpen(false)}
          storageKey="clinic-treatment-ai-panel"
          insertLabel="勾选加入治疗计划"
          replyLabels={{ treatments: '治疗计划' }}
          emptyPrompt={`请根据病情从固定治疗项目清单中挑选相关项目（数量按需要，可为 5 个以上），直接输出 JSON：{"treatments":["项目名"]}，不要复述病历；若已给出具体药品与剂量，请把药名和剂量原样写入，不要改成药品类别。`}
          emptyHint="描述病情后发送；AI 只从固定治疗项目清单推荐，勾选后加入治疗计划，不会把推荐文字写进病历。"
        />

        <AiFloatingPanel
          open={examAiPanelOpen}
          title="AI · 检查项目推荐"
          system={`你是精神科门诊医师。根据患者病情与对话，仅从本地检查项目库挑选相关化验或辅助检查项目，数量按病情需要决定（1 个可以，5 个以上也可以），不要为压缩条数而删减必要项目（如血常规、心电图、头颅MRI、甲状腺功能等），禁止编造库外项目。只输出 JSON：{"exams":["检查项目中文名称", ...]}；不要输出检查目的、病历复述、检查结果或既往史、患者身份信息或任何 JSON 以外文字；最终检查项目与结果判读须由接诊医师核对确认。`}
          context={aiPanelContext()}
          onInsert={handleExamAiInsert}
          onClose={() => setExamAiPanelOpen(false)}
          storageKey="clinic-exam-ai-panel"
          insertLabel="勾选插入检查"
          emptyPrompt={`请根据病情从本地检查库挑选相关检查项目（数量按需要，可为 5 个以上），直接输出 JSON：{"exams":["检查名"]}，不要复述病历。`}
        />
        <AiFloatingPanel
          open={neuroAiPanelOpen}
          title="AI · 神经精神检查勾选"
          system={`你是精神科门诊医师。根据患者精神状态，从下列固定选项中勾选异常或相关表现，用 JSON 回复，字段名固定，取值必须是选项原文：
- consciousness 意识：${CONSCIOUSNESS_OPTIONS.join('、')}
- orientation 定向力：${ORIENTATION_OPTIONS.join('、')}
- perception 感知觉：${PERCEPTION_OPTIONS.join('、')}
- thinking 思维：${THINKING_OPTIONS.join('、')}
- emotion 情感：${EMOTION_OPTIONS.join('、')}
- cognition 认知功能：${COGNITION_OPTIONS.join('、')}
- behavior 意志行为：${BEHAVIOR_OPTIONS.join('、')}
示例：{"consciousness":["清醒"],"emotion":["情感低落","焦虑"],"thinking":["思维迟缓"]}。每个字段的值必须是 JSON 数组（哪怕只有一个选项也写成数组），不得写成字符串；若某一组表现正常或未提供依据，该组留空数组；不要编造选项外的症状，最终勾选须由接诊医师核对确认。`}
          context={aiPanelContext()}
          onInsert={handleNeuroAiInsert}
          onClose={() => setNeuroAiPanelOpen(false)}
          storageKey="clinic-neuro-ai-panel"
          insertLabel="勾选插入条目"
          emptyPrompt={`请根据当前病历上下文，只输出神经精神分组 JSON：各分组为选项原文数组，未提供依据的组留空数组；不要输出建议段落、诊疗建议或任何 JSON 外文字。`}
        />

        <AiFloatingPanel
          open={historyGroupAiPanelOpen}
          title="AI · 主诉/现病史/既往史/个人史/家族史整块填写"
          system={`你是精神科门诊病历书写助理。根据对话与历史病历，一次性撰写主诉、现病史、既往史、个人史、家族史五部分，只输出一个 JSON 对象，字段名固定：
{"chiefComplaint":"主诉：一两句写出本次就诊最主要症状或问题及持续时间，控制在 20 字左右，不展开经过。","presentIllness":"现病史：把主诉展开成规范病程叙述——起病时间与形式（急性/隐匿起病）、诱因、主要症状的具体表现与演变过程、伴随症状（睡眠、饮食、情绪、行为、认知、躯体不适等）、严重程度与对社会功能/学习工作的影响、院外诊治经过（就诊医院、用药及疗效）、发病以来一般情况；不得把主诉原句照搬或只做同义改写，须扩写为 150–300 字的完整经过，时间线清楚。","pastHistory":"既往史：只写患者明确提供的既往躯体疾病、手术外伤、药物/食物过敏、传染病史、烟酒嗜好；未提供写“未提供”，不得默认写“否认”。","personalHistory":"个人史：只写患者明确提供的生活作息、学习/工作、人际交往、性格特征、烟酒嗜好及月经史；未提供写“未提供”。","familyHistory":"家族史：只写患者明确提供的直系亲属精神疾病、重大躯体疾病或遗传病史；未提供写“未提供”，不得默认写“否认”。"}
硬性要求：①主诉只写“症状＋时长”，现病史必须写成完整病程，禁止把主诉原文整句复制到现病史，两者不得出现完全相同的一句话；②现病史按时间顺序叙述，先起病、再演变、再诊治经过、最后目前状况；③不得用“否认”“无”等默认结论代替未采集到的信息；④不得编造具体病史、检查数值或诊断；⑤叙事只用“患者”指代，不要出现姓名、性别、年龄、科室、编号或诊断全称；⑥除 JSON 外不要输出任何说明文字、markdown 标题或表格；最终内容须由接诊医师核对确认。`}
          emptyPrompt={`请根据当前病历上下文，只输出一个 JSON 对象，字段 chiefComplaint/presentIllness/pastHistory/personalHistory/familyHistory；主诉只写症状和时长，现病史必须扩写成起病—演变—伴随症状—诊治经过—目前状况的完整病程（150–300 字），严禁照搬主诉原句；未提供的信息写“未提供”，不得默认写“否认”；不要输出建议段落、量表推荐、诊疗建议或任何 JSON 外文字。`}
          context={aiPanelContext()}
          onInsert={handleHistoryGroupInsert}
          onClose={() => setHistoryGroupAiPanelOpen(false)}
          storageKey="clinic-history-group-ai-panel"
          insertLabel="回填病史整块"
          replyLabels={{
            chiefComplaint: '主诉',
            presentIllness: '现病史',
            pastHistory: '既往史',
            personalHistory: '个人史',
            familyHistory: '家族史',
          }}
        />

        <AiFloatingPanel
          open={physicalGroupAiPanelOpen}
          title="AI · 体格检查整块填写"
          system={`你是精神科门诊医师。根据患者情况一次性回填体格检查：神经精神分组勾选（取值必须是选项原文数组）+ 一般情况文本 + 补充说明文本，只输出一个 JSON 对象，字段名固定：
{"general":"体温、脉搏、呼吸、血压、神志等一般情况；未测量写“待查”。",
"consciousness":${CONSCIOUSNESS_OPTIONS.join('、')} 中的原文数组,
"orientation":${ORIENTATION_OPTIONS.join('、')} 中的原文数组,
"perception":${PERCEPTION_OPTIONS.join('、')} 中的原文数组,
"thinking":${THINKING_OPTIONS.join('、')} 中的原文数组,
"emotion":${EMOTION_OPTIONS.join('、')} 中的原文数组,
"cognition":${COGNITION_OPTIONS.join('、')} 中的原文数组,
"behavior":${BEHAVIOR_OPTIONS.join('、')} 中的原文数组,
"notes":"其他体格检查发现或补充说明；无则留空字符串。"}
某一组正常时输出该组的“正常”（定向力输出“完整”，意识输出“清醒”）；只有完全无依据时才留空数组；各分组字段必须是数组，哪怕只有一个选项也写成数组；选项外症状不得编造；体温/血压等数值未实测不得填写；最终勾选与记录须由接诊医师核对确认。`}
          emptyPrompt={`请根据当前病历上下文，只输出一个 JSON 对象：各神经精神分组为选项原文数组，一般情况与补充说明为文本；未提供依据的组留空数组，未实测数值写“待查”；不要输出建议段落、诊疗建议或任何 JSON 外文字。`}
          context={aiPanelContext()}
          onInsert={handlePhysicalGroupInsert}
          onClose={() => setPhysicalGroupAiPanelOpen(false)}
          storageKey="clinic-physical-group-ai-panel"
          insertLabel="回填体格检查整块"
          replyLabels={{
            general: '一般情况',
            notes: '补充说明',
            consciousness: '意识',
            orientation: '定向力',
            perception: '感知觉',
            thinking: '思维',
            emotion: '情感',
            cognition: '认知功能',
            behavior: '意志行为',
          }}
        />

    </div>
  );
};

export default ClinicConsultPage;


