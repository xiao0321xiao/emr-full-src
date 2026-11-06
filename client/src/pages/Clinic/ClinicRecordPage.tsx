import {
  useState,
  useRef,
  useEffect,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Printer, Download, AlertCircle, LogIn, Edit3, Stamp } from 'lucide-react';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';

import { diseases } from '@client/src/data/encyclopedia';
import { medications } from '@client/src/data/medications';
import { GENERAL_MEDS_BY_KEY } from '@client/src/data/general-medications';
import { getRecordById, saveRecord, getDiagnosisDisplay, getDiagnosisWithIcdDisplay, getDiagnosisItemIcd10, deleteRecord, type ClinicRecord, type DiagnosisItem, type TreatmentPlanItem, formatPrescriptionDisplay, formatTreatmentPlanDisplay, extractScaleKeysFromText, convertScaleDetailsToChinese, getAssessmentScaleDisplayName, decodeAuxExamScalesFromText, stripSelfClinicianSuffix, migrateSpecialtyExamsToAuxiliary } from '@client/src/data/clinic';
import { getClinicDepartmentDisplay as getDepartmentDisplay } from '@client/src/data/departments-extra';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { getDrugDisplayName } from '@client/src/utils/drug-name-map';
import { formatAge } from '@client/src/utils/format-age';
import type { ClinicAssessmentResult } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { getClinicRecord } from '@client/src/api/clinic';
import { getAssessmentsByClinicRecordId } from '@client/src/api';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { getDoctorSignature, hasDoctorSignature, buildSignatureImgHtml } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { QRCodeSVG } from 'qrcode.react';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  SECTION_EN_MAP,
} from '@client/src/pages/Hospital/Emr/utils/section-titles';
import { renderToStaticMarkup } from 'react-dom/server';
import { ErrorBoundary } from '@client/src/components/ErrorBoundary';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * 格式化单个量表结果显示：量表名：分数 级别（日期）
 */
const formatScaleResult = (
  displayName: string,
  result: ClinicAssessmentResult,
): string => {
  const dateStr = result.createdAt
    ? new Date(result.createdAt).toISOString().slice(0, 10)
    : '';
  const dateSuffix = dateStr ? `（${dateStr}）` : '';
  return `${displayName}：${result.totalScore}分 ${result.resultLevel}${dateSuffix}`;
};

/**
 * 将心理测评详情文本中每个量表名后追加对应的测评结果（分数+级别+日期）。
 * 匹配优先级：scaleKey 精确匹配 > scaleName 包含匹配 > 去括号后匹配
 */
const appendResultsToScaleNames = (
  detailsText: string,
  results: ClinicAssessmentResult[],
): string => {
  if (!detailsText || results.length === 0) return detailsText;

  const resultByKey = new Map<string, ClinicAssessmentResult>();
  for (const r of results) {
    if (r.scaleKey) resultByKey.set(r.scaleKey.toLowerCase(), r);
  }

  const scales = detailsText.split('、');
  const appended = scales.map((scaleDisplay) => {
    const trimmed = scaleDisplay.trim();
    const cleanName = trimmed.replace(/（扫码测评）/g, '').trim();

    // 1. 优先用 scaleKey 匹配：从文本中提取 key
    const keys = extractScaleKeysFromText(cleanName);
    if (keys.length > 0) {
      const matched = resultByKey.get(keys[0].toLowerCase());
      if (matched) {
        return formatScaleResult(trimmed, matched);
      }
    }

    // 2. scaleName 精确/包含匹配
    const matched = results.find((r) => {
      if (!r.scaleName) return false;
      const stripped = cleanName.replace(/[（(].*?[）)]/g, '').trim();
      return (
        trimmed.includes(r.scaleName) ||
        r.scaleName.includes(stripped) ||
        stripped.includes(r.scaleName)
      );
    });
    if (matched) {
      return formatScaleResult(trimmed, matched);
    }

    return scaleDisplay;
  });
  return appended.join('、');
};

/**
 * 去掉文本字段开头的标签前缀（含全角/半角冒号、全角空格分隔等变体）。
 * 依次匹配所有变体（去掉所有空白字符后比较），命中则去掉前缀和冒号，返回 trim 后的纯内容。
 */
const stripFieldLabel = (text: string, labelVariants: string[]): string => {
  if (!text) return '';
  const normalized = text.trim();
  if (!normalized) return '';
  for (const variant of labelVariants) {
    // 去掉 variant 中的所有空白字符（含全角空格、半角空格、制表符）作为匹配基准
    const variantStripped = variant.replace(/[\s\u3000]/g, '');
    if (!variantStripped) continue;
    // 从文本开头取同样长度，也去掉空白字符后比较
    // 先算需要取的原始字符数：从 normalized 开头逐字符，去掉空白后长度等于 variantStripped.length
    let rawLen = 0;
    let strippedPrefix = '';
    for (let i = 0; i < normalized.length && strippedPrefix.length < variantStripped.length; i++) {
      const ch = normalized[i];
      if (/[\s\u3000]/.test(ch)) {
        rawLen++;
        continue;
      }
      strippedPrefix += ch;
      rawLen++;
    }
    if (strippedPrefix === variantStripped) {
      // 匹配上了，去掉前缀 + 后面的冒号（全角/半角）+ 可选空白
      let rest = normalized.slice(rawLen);
      rest = rest.replace(/^[：:]\s*/, '');
      return rest.trim();
    }
  }
  return normalized;
};

const CHIEF_COMPLAINT_LABELS = ['主诉：', '主  诉：', '主诉:', '主诉'] as const;
const PRESENT_ILLNESS_LABELS = ['现病史：', '现 病 史：', '现病史:', '现病史'] as const;
const PAST_HISTORY_LABELS = ['既往史：', '既 往 史：', '既往史:', '既往史'] as const;
const PERSONAL_HISTORY_LABELS = ['个人史：', '个 人 史：', '个人史:', '个人史'] as const;
const FAMILY_HISTORY_LABELS = ['家族史：', '家 族 史：', '家族史:', '家族史'] as const;
const PHYSICAL_EXAM_LABELS = ['体格检查：', '体 格 检 查：', '体格检查:', '体格检查'] as const;

type ErrorType = 'notFound' | 'unauthorized' | 'serverError';

/** 1mm = 96/25.4 px（CSS 参考像素） */
const MM_TO_PX = 96 / 25.4;

/** A4 纸张规格 */
const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_TOP_MM = 3;
const PAGE_PADDING_BOTTOM_MM = 12;
const PAGE_PADDING_SIDE_MM = 15;

/** 正文内容区尺寸（仅用于宽度参考，高度由内容自适应） */
const CONTENT_WIDTH_PX = (PAGE_WIDTH_MM - PAGE_PADDING_SIDE_MM * 2) * MM_TO_PX;

const BODY_FONT_SIZE_PX = 13;
const BODY_LINE_HEIGHT = 1.6;

/** LEKE 专属模板院名（兜底值，优先使用 useHospitalName 返回的院名） */
const LEKE_HOSPITAL_NAME = '奶龙国第一人民医院';
const LEKE_HOSPITAL_EN_NAME = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

/** 段落块之间的间距 */
const SECTION_GAP_PX = 4;
/** 抬头与正文之间的间距 */
const HEADER_GAP_PX = 4;

const RECORD_TEXT_STYLE: CSSProperties = {
  fontFamily: '"SimSun", "宋体", "SimHei", Georgia, serif',
  color: '#1a202c',
  lineHeight: BODY_LINE_HEIGHT,
  fontSize: `${BODY_FONT_SIZE_PX}px`,
};



interface RecordSection {
  key: string;
  node: ReactNode;
}



// 格式化就诊日期为"YYYY年MM月DD日 HH时MM分"
const formatVisitDate = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const baseDate = isNaN(date.getTime()) ? now : date;
  const y = baseDate.getFullYear();
  const m = String(baseDate.getMonth() + 1).padStart(2, '0');
  const d = String(baseDate.getDate()).padStart(2, '0');
  // 时分取当前时间（就诊时分）
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${y}年${m}月${d}日 ${h}时${min}分`;
};

// 格式化打印时间
const formatPrintTime = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
};

const getDiseaseName = (item: DiagnosisItem | { diseaseKey: string; displayName?: string; customName?: string; isSuspected?: boolean; icd10?: string; customIcd10?: string; subtype?: string }): string => {
  const diagItem = item as DiagnosisItem;
  const baseDisplay = getDiagnosisDisplay(diagItem);
  let result = baseDisplay;
  if (item.isSuspected) result += '？';
  return result;
};

const ClinicRecordPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { serverSaved?: boolean; localId?: string; isEdit?: boolean; stamped?: boolean } | null;
  // 屏幕端病历卡片容器（用于展示）
  const recordRef = useRef<HTMLDivElement>(null);
  // 打印/导出专用流式容器（连续内容，无分页卡片）
  const printRef = useRef<HTMLDivElement>(null);
  const [record, setRecord] = useState<ClinicRecord | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [recordStamped, setRecordStamped] = useState(locationState?.stamped ?? false);
  const [assessmentResults, setAssessmentResults] = useState<ClinicAssessmentResult[]>([]);


  const { doctors: doctorList } = useDoctors();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState<ErrorType | null>(null);

  // 医生姓名 → 签名 URL 映射（优先使用后端 signatureUrl，fallback 到本地生成）
  const signatureMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const doc of doctorList) {
      if (doc.signatureData) {
        map[doc.name] = doc.signatureData;
      }
    }
    return map;
  }, [doctorList]);

  const resolveSignatureUrl = (doctorName: string): string => {
    if (!doctorName) return '';
    return signatureMap[doctorName] || getDoctorSignature(doctorName);
  };

  const resolveHasSignature = (doctorName: string): boolean => {
    if (!doctorName) return false;
    return Boolean(signatureMap[doctorName]) || hasDoctorSignature(doctorName);
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setErrorType(null);

    // 先查本地 localStorage
    const local = getRecordById(id);
    if (local) {
      setRecord(local);
      setLoading(false);
      return;
    }

    // 本地没有，尝试从后端 API 获取
    // 非 uuid 格式的 id 直接跳过 API 调用
    if (!UUID_REGEX.test(id)) {
      setErrorType('notFound');
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const serverRecord = await getClinicRecord(id);
        if (cancelled) return;
        if (serverRecord) {
          // 同步到本地，方便下次打开
          const localRecord = convertApiToLocal(serverRecord);
          const specMigrated = migrateSpecialtyExamsToAuxiliary(localRecord);
          const migratedRecord = {
            ...localRecord,
            physicalExam: specMigrated.physicalExam,
            auxiliaryExam: specMigrated.auxiliaryExam,
            auxiliaryExamSpecialtyExams: specMigrated.auxiliaryExamSpecialtyExams,
          };
          saveRecord(migratedRecord);
          setRecord(migratedRecord);
        } else {
          setErrorType('notFound');
        }
      } catch (err: unknown) {
        logger.warn('从后端获取病历失败', err);
        if (cancelled) return;

        const axiosErr = err as {
          response?: { status?: number };
        };
        const status = axiosErr.response?.status;

        // 再次检查本地（可能并发写入）
        const localRetry = getRecordById(id);
        if (localRetry) {
          setRecord(localRetry);
          return;
        }

        if (status === 401) {
          setErrorType('unauthorized');
        } else if (status === 404) {
          deleteRecord(id);
          setErrorType('notFound');
        } else {
          setErrorType('serverError');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // 获取测评结果
  useEffect(() => {
    if (!record?.id) return;
    // 非 uuid 格式的 id（本地临时 id）不打后端
    if (!UUID_REGEX.test(record.id)) return;
    let cancelled = false;
    (async () => {
      try {
        const results = await getAssessmentsByClinicRecordId(record.id);
        if (cancelled) return;
        setAssessmentResults(results || []);
      } catch (err: unknown) {
        logger.warn('获取病历测评结果失败', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [record?.id]);

  // 解析术者/医生姓名：如果存的是ID/编号，则从医生列表反查姓名
  const resolveSurgeonName = (surgeon: string | undefined): string => {
    if (!surgeon) return '';
    // 如果是中文名（两到三个字），直接返回
    if (/^[\u4e00-\u9fa5]{2,4}$/.test(surgeon)) return surgeon;
    // 否则尝试按ID查找医生
    const doc = doctorList.find((d) => d.id === surgeon || d.empNo === surgeon);
    if (doc) return doc.name;
    // 都找不到时原样返回
    return surgeon;
  };

  // 医生签名列表（支持多医生 MDT）
  const displayDoctors = useMemo<string[]>(() => {
    const names = (record?.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    return names.length > 0 ? names : ['乐可'];
  }, [record?.doctorName]);

  // 初始化每位医生的签名显示状态：从record.signatureHidden读取持久化状态
  useEffect(() => {
    const hidden = new Set(record?.signatureHidden ?? []);
    const initial: Record<string, boolean> = {};
    for (const name of displayDoctors) {
      initial[name] = resolveHasSignature(name) && !hidden.has(name);
    }
    setSignatureVisible(initial);
  }, [displayDoctors, doctorList, record?.signatureHidden]);

  // 切换单个医生签名显示状态
  const toggleSignature = (name: string): void => {
    setSignatureVisible((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // 后端 ClinicRecord → 本地 ClinicRecord 格式转换（全字段兜底，避免旧数据字段缺失导致白屏）
  const convertApiToLocal = (apiRecord: import('@shared/api.interface').ClinicRecord): ClinicRecord => {
    const safeExam = (apiRecord.physicalExam as unknown) as Record<string, unknown>;
    const safeDiagnoses = Array.isArray(apiRecord.diagnoses) ? apiRecord.diagnoses : [];
    const safePrescriptions = Array.isArray(apiRecord.prescriptions) ? apiRecord.prescriptions : [];
    const safeTreatmentPlan = Array.isArray(
      (apiRecord as { treatmentPlan?: unknown }).treatmentPlan,
    )
      ? ((apiRecord as { treatmentPlan: { key: string; name: string; details?: string; type?: string; surgeryDate?: string; anesthesia?: string; surgeon?: string }[] })
          .treatmentPlan as { key: string; name: string; details?: string; type?: string; surgeryDate?: string; anesthesia?: string; surgeon?: string }[])
      : [];

    return {
      id: apiRecord.id ?? '',
      recordNo: apiRecord.recordNo ?? '',
      visitDate: apiRecord.visitDate ?? '',
      department: apiRecord.department ?? '',
      departments: Array.isArray(apiRecord.departments) ? apiRecord.departments : [],
      patientName: apiRecord.patientName ?? '',
      gender: apiRecord.gender ?? '',
      age: apiRecord.age ?? '',
      phone: apiRecord.phone ?? '',
      visitMethod: apiRecord.visitMethod ?? '',
      cooperation: apiRecord.cooperation ?? '',
      occupation: apiRecord.occupation ?? '',
      education: apiRecord.education ?? '',
      ethnicity: apiRecord.ethnicity ?? '',
      nativePlace: apiRecord.nativePlace ?? '',
      address: apiRecord.address ?? '',
      chiefComplaint: apiRecord.chiefComplaint ?? '',
      presentIllness: apiRecord.presentIllness ?? '',
      pastHistory: apiRecord.pastHistory ?? '',
      personalHistory: apiRecord.personalHistory ?? '',
      familyHistory: apiRecord.familyHistory ?? '',
      physicalExam: {
        consciousness: Array.isArray(safeExam.consciousness) ? safeExam.consciousness as string[] : [],
        consciousnessNotes: typeof safeExam.consciousnessNotes === 'string' ? safeExam.consciousnessNotes : '',
        orientation: Array.isArray(safeExam.orientation) ? safeExam.orientation as string[] : [],
        orientationNotes: typeof safeExam.orientationNotes === 'string' ? safeExam.orientationNotes : '',
        perception: Array.isArray(safeExam.perception) ? safeExam.perception as string[] : [],
        perceptionNotes: typeof safeExam.perceptionNotes === 'string' ? safeExam.perceptionNotes : '',
        thinking: Array.isArray(safeExam.thinking) ? safeExam.thinking as string[] : [],
        thinkingNotes: typeof safeExam.thinkingNotes === 'string' ? safeExam.thinkingNotes : '',
        emotion: Array.isArray(safeExam.emotion) ? safeExam.emotion as string[] : [],
        emotionNotes: typeof safeExam.emotionNotes === 'string' ? safeExam.emotionNotes : '',
        cognition: Array.isArray(safeExam.cognition) ? safeExam.cognition as string[] : [],
        cognitionNotes: typeof safeExam.cognitionNotes === 'string' ? safeExam.cognitionNotes : '',
        behavior: Array.isArray(safeExam.behavior) ? safeExam.behavior as string[] : [],
        behaviorNotes: typeof safeExam.behaviorNotes === 'string' ? safeExam.behaviorNotes : '',
        general: typeof safeExam.general === 'string' ? safeExam.general : '',
        notes: typeof safeExam.notes === 'string' ? safeExam.notes : '',
        customSpecialtyExams: Array.isArray(safeExam.customSpecialtyExams)
          ? (safeExam.customSpecialtyExams as { id?: string; category?: string; name?: string; result?: string; examSite?: string; examPurpose?: string; clinicalDiagnosis?: string }[])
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
      auxiliaryExam: apiRecord.auxiliaryExam ?? '',
      auxiliaryExamSpecialtyExams: Array.isArray((apiRecord as { auxiliaryExamSpecialtyExams?: unknown }).auxiliaryExamSpecialtyExams)
        ? ((apiRecord as { auxiliaryExamSpecialtyExams: { id?: string; category?: string; name?: string; result?: string; examSite?: string; examPurpose?: string; clinicalDiagnosis?: string }[] }).auxiliaryExamSpecialtyExams)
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
      auxiliaryExamScales: Array.isArray((apiRecord as { auxiliaryExamScales?: string[] }).auxiliaryExamScales)
        ? (apiRecord as { auxiliaryExamScales?: string[] }).auxiliaryExamScales!
        : [],
      diagnoses: safeDiagnoses.map((d) => ({
        diseaseKey: d.diseaseKey ?? '',
        severity: d.severity,
        subtype: d.subtype,
        course: d.course,
        isSuspected: d.isSuspected ?? false,
        specifiers: [],
        customName:
          (d.diseaseKey?.startsWith('custom-user-') || d.diseaseKey?.startsWith('icd10:') || d.diseaseKey?.startsWith('icd11:')) && d.displayName
            ? d.displayName
            : undefined,
        customIcd10: d.icd10,
      })),
      preliminaryDiagnoses: (() => {
        const raw = (apiRecord as { preliminaryDiagnoses?: unknown }).preliminaryDiagnoses;
        if (!Array.isArray(raw)) return [];
        return raw.map((d: { diseaseKey?: string; displayName?: string; icd10?: string; isSuspected?: boolean; severity?: string; subtype?: string; course?: string }) => ({
          diseaseKey: d.diseaseKey ?? '',
          severity: d.severity,
          subtype: d.subtype,
          course: d.course,
          isSuspected: d.isSuspected ?? false,
          specifiers: [],
          customName:
            (d.diseaseKey?.startsWith('custom-user-') || d.diseaseKey?.startsWith('icd10:') || d.diseaseKey?.startsWith('icd11:')) && d.displayName
              ? d.displayName
              : undefined,
          customIcd10: d.icd10,
        }));
      })(),
      preliminaryImpressions: Array.isArray((apiRecord as { preliminaryImpressions?: unknown }).preliminaryImpressions)
        ? ((apiRecord as { preliminaryImpressions: { diseaseKey?: string; diseaseName?: string; suspected?: boolean }[] }).preliminaryImpressions.map((p) => ({
            diseaseKey: p.diseaseKey ?? '',
            diseaseName: p.diseaseName ?? '',
            suspected: p.suspected ?? false,
          })))
        : [],
      prescriptions: safePrescriptions.map((p) => ({
        drugKey: p.drugKey ?? '',
        form: p.form,
        specLabel: p.specLabel,
        manufacturer: p.manufacturer,
        dosageAmount: p.dosage ?? '',
        frequency: p.frequency ?? '',
        timing: p.timeOfDay,
        route: p.route,
        durationDays: p.durationDays ? String(p.durationDays) : '',
        quantity: p.quantity ? String(p.quantity) : '1',
        dosage: '',
        duration: p.durationDays ? `${p.durationDays}天` : '',
        dosageMode: ((p as { dosageMode?: string }).dosageMode ?? 'simple') as 'simple' | 'flexible',
        morningDosage: (p as { morningDosage?: string }).morningDosage,
        noonDosage: (p as { noonDosage?: string }).noonDosage,
        eveningDosage: (p as { eveningDosage?: string }).eveningDosage,
        bedtimeDosage: (p as { bedtimeDosage?: string }).bedtimeDosage,
        frequencyPreset: (p as { frequencyPreset?: string }).frequencyPreset,
        remark: (p as { remark?: string }).remark ?? '',
        customName:
          p.drugKey?.startsWith('custom-drug-') && p.drugName
            ? p.drugName
            : undefined,
      })),
      treatmentPlan: safeTreatmentPlan.map((t) => {
        // 兜底推导 type：若后端未返回或值异常，按 key 规则推断
        let itemType: TreatmentPlanItem['type'] = 'general';
        const rawType = (t as { type?: string }).type;
        if (rawType === 'surgery' || rawType === 'general' || rawType === 'assessment') {
          itemType = rawType;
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
          surgeryDate: (t as { surgeryDate?: string }).surgeryDate ?? '',
          anesthesia: (t as { anesthesia?: string }).anesthesia ?? '',
          surgeon: (t as { surgeon?: string }).surgeon ?? '',
          refused: Boolean(extra.refused),
          surgeryCode: extra.surgeryCode ?? '',
          department: extra.department ?? '',
        };
      }),
      nonDrugTreatment: apiRecord.nonDrugTreatment ?? '',
      healthEducation: apiRecord.healthEducation ?? '',
      doctorName: (apiRecord as { doctorName?: string }).doctorName ?? '乐可',
      signatureHidden: (apiRecord as { signatureHidden?: string[] }).signatureHidden ?? [],
      createdAt: apiRecord.createdAt ? new Date(apiRecord.createdAt).getTime() : Date.now(),
    };
  };

  // 病历内容段落块（不可拆分的最小单元，超长文本已预先分块）
  const sections = useMemo<RecordSection[]>(() => {
    if (!record) return [];
    const list: RecordSection[] = [];

    const neuroPsychItems = [
      { label: '意识', items: record.physicalExam.consciousness, notes: record.physicalExam.consciousnessNotes },
      { label: '定向力', items: record.physicalExam.orientation, notes: record.physicalExam.orientationNotes },
      { label: '感知觉', items: record.physicalExam.perception, notes: record.physicalExam.perceptionNotes },
      { label: '思维', items: record.physicalExam.thinking, notes: record.physicalExam.thinkingNotes },
      { label: '情感', items: record.physicalExam.emotion, notes: record.physicalExam.emotionNotes },
      { label: '认知功能', items: record.physicalExam.cognition, notes: record.physicalExam.cognitionNotes },
      { label: '意志行为', items: record.physicalExam.behavior, notes: record.physicalExam.behaviorNotes },
    ].filter((item) => item.items.length > 0 || item.notes);

    // 生命体征（体格检查第一行）
    const vitalSignsParts: string[] = [];
    if (record.physicalExam.general) {
      const cleanedGeneral = stripFieldLabel(
        record.physicalExam.general,
        PHYSICAL_EXAM_LABELS as unknown as string[],
      );
      vitalSignsParts.push(`一般状况：${cleanedGeneral}`);
    }
    const vitalSigns = vitalSignsParts.length > 0
      ? vitalSignsParts.join('；')
      : '';

    const pushTextSection = (
      key: string,
      label: string,
      text: string,
      _labelOnOwnLine: boolean,
    ): void => {
      // LEKE 旧版：所有节标题独占一行、加粗，正文在标题下方左对齐（pl-10）
      list.push({
        key,
        node: (
          <div className="record-section">
            <p style={{ fontWeight: 'bold', fontFamily: '"SimHei", "黑体", sans-serif' }}>
              {label}
            </p>
            <p className="pl-10 whitespace-pre-wrap" style={{ textIndent: 0 }}>
              {text || ''}
            </p>
          </div>
        ),
      });
    };

    // 主诉
    pushTextSection(
      'chiefComplaint',
      '主  诉：',
      stripFieldLabel(record.chiefComplaint || '', CHIEF_COMPLAINT_LABELS as unknown as string[]),
      false,
    );

    // 现病史
    pushTextSection(
      'presentIllness',
      '现 病 史：',
      stripFieldLabel(record.presentIllness || '', PRESENT_ILLNESS_LABELS as unknown as string[]),
      true,
    );

    // 既往史
    pushTextSection(
      'pastHistory',
      '既 往 史：',
      stripFieldLabel(record.pastHistory || '', PAST_HISTORY_LABELS as unknown as string[]),
      false,
    );

    // 体格检查
    const specialtyExamItems = (record.physicalExam.customSpecialtyExams || [])
      .filter((e) => e.name && (e.result || '').trim() !== '');
    const hasPhysicalExamContent =
      !!vitalSigns
      || neuroPsychItems.length > 0
      || !!record.physicalExam.notes
      || specialtyExamItems.length > 0;

    if (hasPhysicalExamContent) {
      list.push({
        key: 'physicalExam',
        node: (
          <div className="record-section">
            <p style={{ fontWeight: 'bold', fontFamily: '"SimHei", "黑体", sans-serif' }}>
              体 格 检 查：
            </p>
            <div className="pl-10">
              {vitalSigns && (
                <p className="whitespace-pre-wrap">
                  {vitalSigns}
                </p>
              )}
              {neuroPsychItems.length > 0 && (
                <>
                  <p className="whitespace-pre-wrap" style={{ marginTop: '2px' }}>
                    神经精神检查：
                  </p>
                  {neuroPsychItems.map((item) => (
                    <p key={item.label} className="whitespace-pre-wrap" style={{ paddingLeft: '2em' }}>
                      {item.label}：{item.items.join('、') || ''}
                      {item.notes && <span> {item.notes}</span>}
                    </p>
                  ))}
                </>
              )}
              {record.physicalExam.notes && (
                <p className="whitespace-pre-wrap" style={{ paddingLeft: '2em' }}>
                  补充说明：{record.physicalExam.notes}
                </p>
              )}
              {specialtyExamItems.length > 0 && (
                <>
                  <p className="whitespace-pre-wrap" style={{ marginTop: '2px' }}>
                    专科检查：
                  </p>
                  {specialtyExamItems.map((item) => (
                    <p key={item.id} className="whitespace-pre-wrap" style={{ paddingLeft: '2em' }}>
                      {item.name}：{item.result}
                    </p>
                  ))}
                </>
              )}
            </div>
          </div>
        ),
      });
    }

    const dedupAuxExam = (text: string): string => {
      if (!text) return text;
      const lines = text.split('\n').filter((l) => l.trim());
      const seen = new Map<string, { name: string; line: string; nameLen: number }>();
      for (const line of lines) {
        const idx = line.indexOf('：');
        if (idx === -1) {
          seen.set(line, { name: line, line, nameLen: line.length });
          continue;
        }
        const name = line.slice(0, idx).trim();
        const shortKey = name.replace(/（.*?）/g, '').trim().toLowerCase();
        const existing = seen.get(shortKey);
        if (!existing || name.length > existing.nameLen) {
          seen.set(shortKey, { name, line, nameLen: name.length });
        }
      }
      return Array.from(seen.values()).map((v) => v.line).join('\n');
    };
    const { cleanedText: auxExamCleaned, scaleKeys: decodedScaleKeys } = decodeAuxExamScalesFromText(record.auxiliaryExam || '');
    const auxExamDeduped = dedupAuxExam(auxExamCleaned) || '';
    const auxExamAllLines = auxExamDeduped.split('\n').filter((l) => l.trim());

    // 从辅助检查文本中识别心理测评量表行（带"扫码测评"后缀），去掉名称中的（自评）（他评）后缀
    // 同时收集所有量表 keys 用于二维码判断
    const auxExamScaleKeys: string[] = [];
    const auxExamDisplayLines = auxExamAllLines.map((line) => {
      if (!line.includes('（扫码测评）')) {
        const idx = line.indexOf('：');
        if (idx === -1 || !line.slice(idx + 1).trim()) {
          const name = idx === -1 ? line.trim() : line.slice(0, idx).trim();
          if (!name) return '';
          if (name.startsWith('【待查】') || name.startsWith('[待查]')) {
            return name;
          }
          return `【待查】${name}`;
        }
        return line;
      }
      // 心理测评量表行：提取名称部分，去掉（自评）（他评）后缀
      const cleanLine = line.replace('（扫码测评）', '').trim();
      let name = '';
      let rest = '';
      const idx = cleanLine.indexOf('：');
      if (idx > 0) {
        name = cleanLine.slice(0, idx).trim();
        rest = cleanLine.slice(idx);
      } else {
        name = cleanLine;
      }
      // 去掉【待查】前缀再处理后缀
      let prefix = '';
      let pureName = name;
      if (pureName.startsWith('【待查】')) {
        prefix = '【待查】';
        pureName = pureName.slice(4);
      } else if (pureName.startsWith('[待查]')) {
        prefix = '[待查]';
        pureName = pureName.slice(5);
      }
      const strippedName = stripSelfClinicianSuffix(pureName);
      // 从名称中提取量表 key
      const keysFromName = extractScaleKeysFromText(strippedName);
      if (keysFromName.length > 0) {
        for (const k of keysFromName) {
          if (!auxExamScaleKeys.includes(k)) auxExamScaleKeys.push(k);
        }
      }
      return `${prefix}${strippedName}${rest}（扫码测评）`;
    }).filter((l) => l);

    // 心理测评量表 keys（优先用辅助检查文本提取的，兼容 auxiliaryExamScales 和旧 treatmentPlan 数据）
    const psychScaleKeys: string[] = [];
    let psychRefused = false;
    if (record.auxiliaryExamScales && record.auxiliaryExamScales.length > 0) {
      psychScaleKeys.push(...record.auxiliaryExamScales);
    } else if (auxExamScaleKeys.length > 0) {
      psychScaleKeys.push(...auxExamScaleKeys);
    } else if (decodedScaleKeys.length > 0) {
      psychScaleKeys.push(...decodedScaleKeys);
    } else {
      const psychItem = record.treatmentPlan.find((t) => t.key === 'psychological-assessment');
      if (psychItem?.details) {
        const detailsZh = convertScaleDetailsToChinese(psychItem.details);
        const keys = extractScaleKeysFromText(detailsZh);
        psychScaleKeys.push(...keys);
        if (psychItem.refused) psychRefused = true;
      }
    }

    // 构建心理测评显示行：名称（去自评他评后缀） + 结果 + 扫码测评后缀
    const psychDisplayLines: string[] = [];
    if (psychScaleKeys.length > 0) {
      const displayNames = psychScaleKeys.map((k) => getAssessmentScaleDisplayName(k));
      const namesWithResults = appendResultsToScaleNames(
        displayNames.join('、'),
        assessmentResults,
      );
      const nameList = namesWithResults.split('、');
      for (let i = 0; i < nameList.length; i++) {
        const originalName = displayNames[i] || nameList[i];
        const resultName = nameList[i] || originalName;
        const hasResult = resultName !== originalName && resultName.includes('：');
        const prefix = hasResult ? '' : '【待测评】';
        const suffix = '（扫码测评）';
        psychDisplayLines.push(`${prefix}${resultName}${suffix}`);
      }
    }

    // 合并：如果量表行已包含在auxExamDisplayLines中（来自辅助检查系统），则不重复添加
    // 只有当psychDisplayLines来自旧数据（treatmentPlan迁移）时才追加
    const extraPsychLines = auxExamScaleKeys.length > 0 ? [] : psychDisplayLines;
    const allAuxLines = [...auxExamDisplayLines, ...extraPsychLines];

    // 计算是否有待完成的量表（显示二维码用）
    const pendingScaleKeys = psychScaleKeys.filter((k) =>
      !assessmentResults.some((r) => r.scaleKey?.toLowerCase() === k.toLowerCase()),
    );
    const showPsychQR = pendingScaleKeys.length > 0 && !psychRefused;

    if (allAuxLines.length > 0) {
      list.push({
        key: 'auxiliaryExamItems',
        node: (
          <div className="record-section">
            <p>
              <span className="inline-block">辅助检查：</span>
            </p>
            <div className="pl-10">
              <p className="whitespace-pre-wrap">
                {allAuxLines.join('\n')}
              </p>
              {showPsychQR && (() => {
                const params2 = new URLSearchParams({
                  scales: psychScaleKeys.join(','),
                });
                if (record.patientName) params2.set('name', record.patientName);
                if (record.gender) params2.set('gender', record.gender);
                if (record.age) params2.set('age', String(record.age));
                if (record.department) params2.set('department', record.department);
                if (record.education) params2.set('education', record.education);
                if (UUID_REGEX.test(record.id)) params2.set('clinicRecordId', record.id);
                const batchUrl2 = resolveAppUrl(`/clinic/assessment-task?${params2.toString()}`);
                return (
                  <div className="flex items-start gap-4 mt-2">
                    <div className="text-center" style={{ width: '96px' }}>
                      <p className="text-[#718096] text-sm mb-1">待测评</p>
                      <div className="flex justify-center">
                        <QRCodeSVG
                          value={batchUrl2}
                          size={96}
                          level="M"
                          includeMargin={false}
                        />
                      </div>
                      <p className="text-xs mt-1" style={{ fontSize: '11px', lineHeight: 1.3 }}>
                        扫码完成全部测评
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        ),
      });
    }

    // 初步印象
    if (record.preliminaryDiagnoses.length > 0) {
      list.push({
        key: 'preliminaryDiagnoses',
        node: (
          <div>
            <p>
              {/* eslint-disable-next-line no-irregular-whitespace */}
              <span className="inline-block">初步印象：</span>
            </p>
            <div className="pl-10 space-y-0.5">
              {record.preliminaryDiagnoses.map((item, index) => (
                <p key={item.diseaseKey}>
                  {index + 1}. {getDiseaseName(item)}
                </p>
              ))}
            </div>
          </div>
        ),
      });
    }

    // 诊断
    if (record.diagnoses.length > 0) {
      list.push({
        key: 'diagnoses',
        node: (
          <div>
            <p>
              {/* eslint-disable-next-line no-irregular-whitespace */}
               <span className="inline-block">诊  断：</span>
             </p>
             <div className="pl-10">
                 {record.diagnoses.map((item, index) => (
                   <p key={item.diseaseKey + index}>
                     {index + 1}. {getDiseaseName(item)}
                   </p>
                 ))}
             </div>
          </div>
        ),
      });
    }

    // 诊疗意见
    if (record.treatmentPlan.length > 0 || record.nonDrugTreatment || record.healthEducation) {
      list.push({
        key: 'treatment',
        node: (
          <div>
            <p>
              <span className="inline-block">诊 疗 意 见：</span>
            </p>
            <div className="pl-10 space-y-0.5">
              {record.treatmentPlan.length > 0 && (
                <>
                  {record.treatmentPlan.filter((t) => t.key !== 'psychological-assessment' && t.type !== 'surgery').length > 0 && (
                    <p>
                      治疗计划：{record.treatmentPlan
                         .filter((t) => t.key !== 'psychological-assessment' && t.type !== 'surgery')
                         .map((t) => (
                           <span key={t.key}>
                             {t.name}{t.refused ? '（患者拒绝）' : ''}
                           </span>
                         ))
                        .reduce<ReactNode[]>((acc, el, i) => {
                          if (i > 0) acc.push(<span key={`sep-${i}`}>、</span>);
                          acc.push(el);
                          return acc;
                        }, [])}
                    </p>
                  )}
                  {record.treatmentPlan.filter((t) => t.type === 'surgery').length > 0 && (
                    <p>
                      手术：{record.treatmentPlan
                        .filter((t) => t.type === 'surgery')
                        .map((s) => {
                          const detailParts: string[] = [];
                          if (s.surgeryDate) detailParts.push(s.surgeryDate);
                          if (s.anesthesia) detailParts.push(s.anesthesia);
                          if (s.surgeon) detailParts.push(`术者：${resolveSurgeonName(s.surgeon)}`);
                           const baseText = detailParts.length > 0
                             ? `${s.name}（${detailParts.join('，')}）`
                             : s.name;
                           const displayText = s.refused
                             ? `${baseText}（患者拒绝）`
                             : baseText;
                          return (
                            <span key={s.key}>
                              {displayText}
                            </span>
                          );
                        })
                        .reduce<ReactNode[]>((acc, el, i) => {
                          if (i > 0) acc.push(<span key={`sep-${i}`}>、</span>);
                          acc.push(el);
                          return acc;
                        }, [])}
                    </p>
                  )}
                </>
              )}
              {record.nonDrugTreatment && (
                <p className="whitespace-pre-wrap">
                  {record.nonDrugTreatment}
                </p>
              )}
              {record.healthEducation && (
                <p className="whitespace-pre-wrap">
                  {record.healthEducation}
                </p>
              )}
            </div>
          </div>
        ),
      });
    }

    // Rx 处方
    if (record.prescriptions.length > 0) {
      list.push({
        key: 'prescriptions',
        node: (
          <div>
            <p>
              <span className="inline-block font-bold" style={{ fontFamily: 'Georgia, serif' }}>
                Rx：
              </span>
            </p>
            <div className="pl-6 space-y-1.5 mt-1">
              {record.prescriptions.map((p, index) => {
                const med = medications[p.drugKey];
                const genMed = GENERAL_MEDS_BY_KEY[p.drugKey];
                const display = formatPrescriptionDisplay(p, med);
                 const drugName = p.customName || med?.genericName || genMed?.name || getDrugDisplayName(p.drugKey);
                const nameLine = drugName
                  + (p.manufacturer ? `[${p.manufacturer}]` : '')
                  + (p.specLabel ? `[${p.specLabel}]` : '')
                  + ` X ${p.quantity || '1'}${p.specLabel && p.specLabel.includes('瓶') ? '瓶' : p.specLabel && p.specLabel.includes('支') ? '支' : p.specLabel && p.specLabel.includes('板') ? '板' : p.specLabel && p.specLabel.includes('袋') ? '袋' : '盒'}`;
                 return (
                   <div key={index}>
                     <p>
                       {index + 1}. {nameLine}
                     </p>
                     {p.remark && (
                       <p className="pl-6 text-[#4a5568] text-sm">
                         （{p.remark}）
                       </p>
                     )}
                     <p className="pl-6">
                       用法：{display.usageLine}
                     </p>
                   </div>
                 );
              })}
            </div>
          </div>
        ),
      });
    }

    return list;
  }, [record]);

  // 构建门诊病历 A4 文档 HTML
  const buildPrintHtml = (): string => {
    if (!record) return '<!DOCTYPE html><html><body></body></html>';

    const visitDateStr = formatVisitDate(record.visitDate);

    // 英文院名等宽对齐中文（按字符数估算 scaleX）
    const printCnName = hospitalName || LEKE_HOSPITAL_NAME;
    const printEnName = hospitalEnName || LEKE_HOSPITAL_EN_NAME;
    const printCnLen = printCnName.length;
    const printEnLen = printEnName.length;
    const printEnScale = printEnLen > 0 ? (printCnLen * 18) / (printEnLen * 9 * 0.58) : 1;
    const clampedEnScale = Math.max(0.5, Math.min(1.8, printEnScale));

    // 就诊科室显示
    const deptDisplay = getDepartmentDisplay(record.department, record.departments).split('、')[0]
      + ((record.departments && record.departments.length > 1) || (record.department && record.department.includes(','))
        ? `等${(record.departments ? record.departments.length : record.department.split(',').filter(Boolean).length)}科门诊`
        : '门诊');

    // 初步印象 HTML（带数字编号，与诊断格式一致）
    const preliminaryDiagnosesHtml = record.preliminaryDiagnoses.length > 0
      ? `<div class="section">
           <div class="section-label">初步印象：</div>
           <div class="section-body number-list section-underline">
               ${record.preliminaryDiagnoses.map((item, index) => `
                 <div><span class="diag-num">${index + 1}.</span><span class="diag-name">${getDiseaseName(item)}</span></div>
               `).join('')}
           </div>
         </div>`
       : '';

    // 诊断列表 HTML（含 ICD 编码）
    const diagnosesHtml = record.diagnoses.length > 0
      ? `<div class="section diag-section">
           <div class="section-label">诊  断：</div>
           <div class="section-body number-list section-underline">
               ${record.diagnoses.map((item, index) => {
                 const icd = getDiagnosisItemIcd10(item);
                 const icdHtml = icd ? `<span class="diag-icd">（${icd}）</span>` : '';
                 return `<div><span class="diag-num">${index + 1}.</span><span class="diag-name">${getDiseaseName(item)}${icdHtml}</span></div>`;
               }).join('')}
           </div>
         </div>`
       : '';

    // 诊疗意见 HTML
    const treatmentItems: string[] = [];
    const nonSurgical = record.treatmentPlan.filter(
      (t) => t.key !== 'psychological-assessment' && t.type !== 'surgery',
    );
    if (nonSurgical.length > 0) {
      treatmentItems.push(
        `<div>治疗计划：${nonSurgical.map((t) => {
          const suffix = t.refused ? '（患者拒绝）' : '';
          return `<span>${t.name}${suffix}</span>`;
        }).join('、')}</div>`,
      );
    }
    const surgeries = record.treatmentPlan.filter((t) => t.type === 'surgery');
    if (surgeries.length > 0) {
      treatmentItems.push(
        `<div>手术：${surgeries
          .map((s) => {
            const parts: string[] = [];
            if (s.surgeryDate) parts.push(s.surgeryDate);
            if (s.anesthesia) parts.push(s.anesthesia);
            if (s.surgeon) parts.push(`术者：${resolveSurgeonName(s.surgeon)}`);
            const base = parts.length > 0 ? `${s.name}（${parts.join('，')}）` : s.name;
            const suffix = s.refused ? '（患者拒绝）' : '';
            return `<span>${base}${suffix}</span>`;
          })
          .join('、')}</div>`,
      );
    }
    if (record.nonDrugTreatment) {
      treatmentItems.push(
        `<div class="whitespace-pre-wrap">${record.nonDrugTreatment}</div>`,
      );
    }
    if (record.healthEducation) {
      treatmentItems.push(
        `<div class="whitespace-pre-wrap">${record.healthEducation}</div>`,
      );
    }

     // 心理测评 + 二维码 + 测评结果
     const psychItem = record.treatmentPlan.find(
        (t) => t.key === 'psychological-assessment',
     );
       let psychAssessmentHtml = '';
        let qrCodeHtml = '';
        if (psychItem?.details) {
           const rawDetails = convertScaleDetailsToChinese(psychItem.details);
           const details = appendResultsToScaleNames(rawDetails, assessmentResults);
           const psychRefused = psychItem.refused;
           const psychSuffix = psychRefused ? '（患者拒绝）' : '';
           // 测评日期行（仅日期，分数和级别已追加到量表名后）
           let resultLines = '';
           if (assessmentResults.length > 0 && !psychRefused) {
             resultLines = assessmentResults
               .map((r) => {
                 const dateStr = r.createdAt
                   ? new Date(r.createdAt).toISOString().slice(0, 10)
                   : '';
                 return `<div class="psych-result-item">${r.scaleName}测评日期：${dateStr}</div>`;
               })
               .join('');
           }

          // 识别量表
          const scaleKeys = extractScaleKeysFromText(rawDetails);
          const completedCount = scaleKeys.filter((k) =>
            assessmentResults.some((r) => r.scaleKey?.toLowerCase() === k.toLowerCase()),
          ).length;
          const allCompleted = scaleKeys.length > 0 && completedCount === scaleKeys.length;

          // 生成二维码 SVG 字符串（嵌入心理测评条目内部，紧跟详情下方）——仅未完成且未拒绝时显示
          if (scaleKeys.length > 0 && !allCompleted && !psychRefused) {
            const printParams = new URLSearchParams({
               scales: scaleKeys.join(','),
             });
             if (record.patientName) printParams.set('name', record.patientName);
             if (record.gender) printParams.set('gender', record.gender);
             if (record.age) printParams.set('age', String(record.age));
             if (record.department) printParams.set('department', record.department);
             if (record.education) printParams.set('education', record.education);
             if (UUID_REGEX.test(record.id)) printParams.set('clinicRecordId', record.id);
             const batchUrl = resolveAppUrl(`/clinic/assessment-task?${printParams.toString()}`);
            const qrSvgString = renderToStaticMarkup(
              <QRCodeSVG
                value={batchUrl}
                size={180}
                level="Q"
                includeMargin={false}
              />,
            );
            qrCodeHtml = `
               <div class="treatment-qr">
                 <div class="treatment-qr-img">${qrSvgString}</div>
                 <div class="treatment-qr-text">扫码完成全部测评</div>
               </div>
             `;
         }

           // 心理测评条目：详情 + 结果（二维码移至辅助检查区显示）
            psychAssessmentHtml = `<div>心理测评：${details}${psychSuffix}${resultLines ? `<div class="psych-results">${resultLines}</div>` : ''}</div>`;
       }

    // 处方 HTML
    const prescriptionHtml = record.prescriptions.length > 0
      ? `<div class="section">
             <div class="rx-label">Rx:</div>
            <div class="section-body prescription-list section-underline">
             ${record.prescriptions.map((p, index) => {
               const med = medications[p.drugKey];
               const display = formatPrescriptionDisplay(p, med);
                const drugName = p.customName || med?.genericName || GENERAL_MEDS_BY_KEY[p.drugKey]?.name || getDrugDisplayName(p.drugKey);
                 const nameLine = drugName
                   + (p.manufacturer ? `[${p.manufacturer}]` : '')
                   + (p.specLabel ? `[${p.specLabel}]` : '')
                   + ` X ${p.quantity || '1'}${p.specLabel && p.specLabel.includes('瓶') ? '瓶' : p.specLabel && p.specLabel.includes('支') ? '支' : p.specLabel && p.specLabel.includes('板') ? '板' : p.specLabel && p.specLabel.includes('袋') ? '袋' : '盒'}`;
               return `
                  <div class="rx-item">
                    <div>${index + 1}. ${nameLine}</div>
                    ${p.remark ? `<div class="rx-remark">（${p.remark}）</div>` : ''}
                    <div class="rx-usage">用法：${display.usageLine}</div>
                  </div>
                `;
             }).join('')}
           </div>
         </div>`
      : '';

    // 纯文本段落（带底部横线）
    const textSection = (label: string, text: string, indent: boolean): string => {
      const cls = indent ? 'section-body indent-text' : 'section-body';
      const content = text || '&nbsp;';
      return `<div class="section">
        <div class="section-label">${label}</div>
        <div class="${cls} section-underline whitespace-pre-wrap">${content}</div>
      </div>`;
    };

    // 体格检查
    const neuroPsychHtmlItems = [
      { label: '意识', items: record.physicalExam.consciousness, notes: record.physicalExam.consciousnessNotes },
      { label: '定向力', items: record.physicalExam.orientation, notes: record.physicalExam.orientationNotes },
      { label: '感知觉', items: record.physicalExam.perception, notes: record.physicalExam.perceptionNotes },
      { label: '思维', items: record.physicalExam.thinking, notes: record.physicalExam.thinkingNotes },
      { label: '情感', items: record.physicalExam.emotion, notes: record.physicalExam.emotionNotes },
      { label: '认知功能', items: record.physicalExam.cognition, notes: record.physicalExam.cognitionNotes },
      { label: '意志行为', items: record.physicalExam.behavior, notes: record.physicalExam.behaviorNotes },
    ].filter((item) => item.items.length > 0 || item.notes);

    const neuroPsychHtml = neuroPsychHtmlItems.length > 0
      ? neuroPsychHtmlItems.map((item) => `
        <div class="neuro-item">
          <div>${item.label}：${item.items.join('、') || ''}${item.notes ? ` ${item.notes}` : ''}</div>
        </div>`).join('')
      : '';

    const cleanedPrintGeneral = stripFieldLabel(
      record.physicalExam.general || '',
      PHYSICAL_EXAM_LABELS as unknown as string[],
    );
    const vitalSigns = cleanedPrintGeneral
      ? `一般状况：${cleanedPrintGeneral}`
      : '';

    const specialtyExamItems = (record.physicalExam.customSpecialtyExams || [])
      .filter((e) => e.name && (e.result || '').trim() !== '');
    const specialtyExamHtml = specialtyExamItems.length > 0
      ? `<div class="neuro-section">专科检查：</div>
        <div class="neuro-list">${specialtyExamItems.map((item) => `
          <div class="neuro-item">
            <div>${item.name}：${item.result}</div>
          </div>`).join('')}
        </div>`
      : '';

    const hasPhysicalExamPrintContent =
      !!vitalSigns
      || neuroPsychHtmlItems.length > 0
      || !!record.physicalExam.notes
      || specialtyExamItems.length > 0;

    const physicalExamHtml = hasPhysicalExamPrintContent ? `<div class="section">
      <div class="section-label">体 格 检 查：</div>
      <div class="section-body indent-text section-underline">
        ${vitalSigns ? `<div>${vitalSigns}</div>` : ''}
        ${neuroPsychHtmlItems.length > 0 ? `<div class="neuro-section">神经精神检查：</div>
        <div class="neuro-list">${neuroPsychHtml}</div>` : ''}
        ${specialtyExamHtml}
        ${record.physicalExam.notes ? `<div class="total-notes">补充说明：${record.physicalExam.notes}</div>` : ''}
      </div>
    </div>` : '';

    // 医生签名：只显示实际签名的那位医师（有签名图且可见），旧版格式
    const allDoctorNames = (record.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    const doctorNamesSource = allDoctorNames.length > 0 ? allDoctorNames : ['乐可'];
    const signedDoctors = doctorNamesSource.filter((n: string) => {
      const hasSig = resolveHasSignature(n);
      const visible = signatureVisible[n] !== false;
      return hasSig && visible;
    });
    const actualDoctor = signedDoctors.length > 0 ? signedDoctors[0] : doctorNamesSource[0];
    const actualSigUrl = resolveSignatureUrl(actualDoctor);
    const actualSigAbsUrl = actualSigUrl.startsWith('data:')
      ? actualSigUrl
      : new URL(actualSigUrl, window.location.href).href;
    const hasActualSig = resolveHasSignature(actualDoctor);
    const actualVisible = signatureVisible[actualDoctor] !== false;
    const showActualSig = hasActualSig && actualVisible;
     const stampAbsUrl = new URL(hospitalStampImg, window.location.href).href;
     const signItemsHtml = `
           <div class="signature-item">
             <span class="sig-label">医师签名：</span>
             ${showActualSig
               ? `<span class="sig-image-box">
                    <span class="sig-name">${actualDoctor}</span>
                    ${buildSignatureImgHtml(actualSigAbsUrl, actualDoctor, { className: 'signature-img', alt: `${actualDoctor} 签名`, heightPx: 28 })}
                  </span>`
               : `<span class="sig-name">${actualDoctor}</span>
                  <span class="signature-blank"></span>`
             }
           </div>`;
     const dateItemHtml = `
           <div class="signature-item">
             <span class="sig-label">日　　期：</span>
             <span class="signature-blank sig-date-value">${visitDateStr}</span>
           </div>`;
     const stampHtml = recordStamped
       ? `<img src="${stampAbsUrl}" class="record-stamp" alt="医院业务专用章"/>`
       : '';
     const signaturesHtml = `<div class="signatures-row ${recordStamped ? 'with-stamp' : ''}">
       ${stampHtml}
       <div class="signatures-flex">
         ${signItemsHtml}
         ${dateItemHtml}
       </div>
     </div>`;

    const dedupAuxExam = (text: string): string => {
      if (!text) return text;
      const lines = text.split('\n').filter((l) => l.trim());
      const seen = new Map<string, { name: string; line: string; nameLen: number }>();
      for (const line of lines) {
        const idx = line.indexOf('：');
        if (idx === -1) {
          seen.set(line, { name: line, line, nameLen: line.length });
          continue;
        }
        const name = line.slice(0, idx).trim();
        const shortKey = name.replace(/（.*?）/g, '').trim().toLowerCase();
        const existing = seen.get(shortKey);
        if (!existing || name.length > existing.nameLen) {
          seen.set(shortKey, { name, line, nameLen: name.length });
        }
      }
       return Array.from(seen.values()).map((v) => v.line).join('\n');
     };

      // 辅助检查：统一板块（待查项 + 有结果项）
     const auxExamPrintDeduped = dedupAuxExam(record.auxiliaryExam) || '';
     const auxExamPrintAllLines = auxExamPrintDeduped
       .split('\n')
       .filter((l) => l.trim());
     const auxExamPrintDisplay = auxExamPrintAllLines
        .map((line) => {
         // 心理测评量表行：去掉名称中的（自评）（他评）后缀
         if (line.includes('（扫码测评）')) {
           const cleanLine = line.replace('（扫码测评）', '').trim();
           let name = '';
           let rest = '';
           const idx = cleanLine.indexOf('：');
           if (idx > 0) {
             name = cleanLine.slice(0, idx).trim();
             rest = cleanLine.slice(idx);
           } else {
             name = cleanLine;
           }
           // 去掉【待查】前缀再处理后缀
           let prefix = '';
           let pureName = name;
           if (pureName.startsWith('【待查】')) {
             prefix = '【待查】';
             pureName = pureName.slice(4);
           } else if (pureName.startsWith('[待查]')) {
             prefix = '[待查]';
             pureName = pureName.slice(5);
           }
           const strippedName = stripSelfClinicianSuffix(pureName);
           return `${prefix}${strippedName}${rest}（扫码测评）`;
         }
         const idx = line.indexOf('：');
         if (idx === -1 || !line.slice(idx + 1).trim()) {
           const name = idx === -1 ? line.trim() : line.slice(0, idx).trim();
           if (!name) return '';
           if (name.startsWith('【待查】') || name.startsWith('[待查]')) {
             return name;
           }
           return `【待查】${name}`;
         }
         return line;
       })
       .filter((l) => l)
       .join('\n');
      const auxExamScaleKeys = extractScaleKeysFromText(record.auxiliaryExam || '');
       const treatmentScaleKeys = psychItem?.details
        ? extractScaleKeysFromText(convertScaleDetailsToChinese(psychItem.details))
        : [];
      const allScaleKeys = Array.from(new Set([...treatmentScaleKeys, ...auxExamScaleKeys]));
      const allScalesCompleted =
        allScaleKeys.length > 0 &&
        allScaleKeys.filter((k) =>
          assessmentResults.some((r) => r.scaleKey?.toLowerCase() === k.toLowerCase()),
        ).length === allScaleKeys.length;
       let auxExamQrHtml = '';
       if ((auxExamScaleKeys.length > 0 || qrCodeHtml) && !allScalesCompleted) {
         // 优先使用治疗计划中的心理测评二维码；若没有且辅助检查有待测量表，则生成辅助检查专用二维码
         if (qrCodeHtml) {
           auxExamQrHtml = qrCodeHtml;
         } else {
           const auxBatchUrl = resolveAppUrl(
             `/clinic/assessment-task?scales=${auxExamScaleKeys.join(',')}`,
           );
           const auxQrSvg = renderToStaticMarkup(
             <QRCodeSVG value={auxBatchUrl} size={180} level="Q" includeMargin={false} />,
           );
           auxExamQrHtml = `
             <div class="treatment-qr">
               <div class="treatment-qr-img">${auxQrSvg}</div>
               <div class="treatment-qr-text">扫码完成全部测评</div>
             </div>
           `;
         }
     }

     // 诊疗意见中的二维码：心理测评二维码已嵌入 psychAssessmentHtml 内部（紧跟详情下方）
     // 辅助检查二维码已移到辅助检查区，诊疗意见区不再显示
     const hasTreatmentContent = treatmentItems.length > 0 || psychAssessmentHtml;
     const treatmentHtml = hasTreatmentContent
        ? `<div class="section">
             <div class="section-label">诊 疗 意 见：</div>
            <div class="section-body indent-list section-underline">
              ${treatmentItems.join('')}
              ${psychAssessmentHtml}
            </div>
          </div>`
       : '';

    // 辅助检查：两列紧凑列表 + 二维码浮动在右上角（二维码嵌入在列表流内，避免分页时单独占页）
    let auxExamSectionHtml = '';
    if (auxExamPrintDisplay || auxExamQrHtml) {
      const lines = auxExamPrintDisplay ? auxExamPrintDisplay.split('\n').filter((l) => l.trim()) : [];
      const linesHtml = lines.map((line) => `<div class="aux-line">${line}</div>`).join('');
      auxExamSectionHtml = `
        <div class="section aux-section">
          <div class="section-label">辅 助 检 查：</div>
          <div class="section-body section-underline">
            <div class="aux-lines aux-block">
              ${auxExamQrHtml ? `<div class="aux-qr-wrap">${auxExamQrHtml}</div>` : ''}
              ${lines.length > 0 ? linesHtml : (auxExamQrHtml ? '' : '<div class="aux-line">无</div>')}
            </div>
          </div>
        </div>
      `;
    }

      const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${record.recordNo}</title>
      <style>
      @page {
        size: A4 portrait;
        margin: 12mm 15mm 15mm 15mm;
      }
      @page :first {
        margin: 12mm 15mm 15mm 15mm;
      }
      * {
        box-sizing: border-box;
      }
      html, body {
        margin: 0;
        padding: 0;
        height: auto;
        min-height: auto;
      }
      body {
        font-family: "SimSun", "宋体", "Songti SC", "STSong", serif;
        font-size: 10.5pt;
        line-height: 1.5;
        color: #1a202c;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
        background: #fff;
      }
      p { margin: 0; padding: 0; }
      /* ===== 页眉（LEKE 旧版）===== */
      .record-header {
        break-after: avoid;
        page-break-after: avoid;
        position: relative;
        margin-bottom: 2mm;
      }
      .header-top {
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        gap: 10px;
      }
      .hospital-logo {
        height: 17mm;
        width: 17mm;
        flex-shrink: 0;
        border-radius: 50%;
        object-fit: cover;
      }
      .hospital-text {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: flex-start;
        text-align: left;
        padding-left: 4px;
      }
      .hospital-name {
        font-size: 16pt;
        font-weight: bold;
        color: #1a202c;
        line-height: 1.25;
        margin: 0;
        letter-spacing: 2px;
        font-family: "SimHei", "黑体", "STHeiti", sans-serif;
        white-space: nowrap;
      }
      .hospital-en {
        font-size: 9pt;
        color: #1a202c;
        font-family: "SimSun", "宋体", "Songti SC", "Times New Roman", serif;
        font-style: normal;
        line-height: 1.25;
        white-space: nowrap;
        display: inline-block;
        transform-origin: left center;
        letter-spacing: 0.5px;
        text-align: left;
        margin-top: 1mm;
      }
      .hospital-en-wrapper {
        text-align: left;
        white-space: nowrap;
        overflow: visible;
      }
      .record-title {
        text-align: center;
        font-size: 18pt;
        font-weight: bold;
        letter-spacing: 0.35em;
        text-indent: 0.35em;
        color: #1a202c;
        margin-top: 2mm;
        margin-bottom: 0;
        font-family: "SimHei", "黑体", "STHeiti", sans-serif;
      }
      .header-divider {
        height: 1.5px;
        background: #2d3748;
        margin-bottom: 2mm;
        margin-top: 1mm;
      }
      /* ===== 患者信息：横线分隔 5 行 ===== */
      .patient-info {
        break-inside: avoid;
        page-break-inside: avoid;
        margin-bottom: 2.5mm;
      }
      .info-row {
        display: flex;
        border-bottom: 1px solid #2d3748;
        padding: 2px 0;
        font-size: 10.5pt;
        line-height: 1.5;
      }
      .info-row .info-item {
        flex: 1;
        display: flex;
        align-items: baseline;
        min-width: 0;
      }
      .info-row .info-item .info-label {
        flex-shrink: 0;
        width: 5em;
        text-align: justify;
        text-align-last: justify;
        text-justify: inter-character;
        white-space: nowrap;
        color: #1a202c;
      }
      .info-row .info-item .info-value {
        flex: 1;
        border-bottom: 1px solid #2d3748;
        text-align: center;
        line-height: 1.4;
        min-height: 1.6em;
        padding: 0 0.3em 1px 0.3em;
        margin-left: 0.3em;
        color: #1a202c;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .info-row .info-item.wide {
        flex: 1.5;
      }
      .info-row .info-item.xwide {
        flex: 2;
      }
      .info-row .info-item.full {
        flex: 1 1 100%;
      }
      /* ===== 正文区块 ===== */
      .section {
        margin-bottom: 2mm;
        page-break-inside: auto;
        break-inside: auto;
      }
      .section-label {
        font-weight: bold;
        color: #1a202c;
        font-family: "SimHei", "黑体", "STHeiti", sans-serif;
        font-size: 10.5pt;
        white-space: nowrap;
        page-break-after: avoid;
        break-after: avoid;
        display: inline-block;
        vertical-align: top;
        margin-right: 4px;
      }
      .section-label::after {
        content: '';
      }
      h1, h2, h3, h4 {
        page-break-after: avoid;
        break-after: avoid;
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .section-body {
        font-size: 10.5pt;
        color: #1a202c;
        line-height: 1.5;
        display: inline-block;
        vertical-align: top;
        width: calc(100% - 6em);
        min-width: 0;
      }
      .section-underline {
        border-bottom: 1px solid #2d3748;
        padding-bottom: 1px;
        min-height: 1.5em;
      }
      .indent-text {
        text-indent: 0;
      }
      .indent-list {
        padding-left: 0.5em;
      }
      .indent-list > div {
        padding: 0.5px 0;
      }
      /* ===== 两列并排（个人史/家族史） ===== */
      .two-col-section {
        display: flex;
        gap: 4mm;
        page-break-inside: avoid;
        break-inside: avoid;
        margin-bottom: 1.5mm;
      }
      .two-col-section .col {
        flex: 1;
        min-width: 0;
      }
      .two-col-section .section-underline {
        min-height: 1.5em;
      }
      /* ===== 下划线样式 ===== */
      .section .underline-row {
        border-bottom: 1px solid #2d3748;
        padding-bottom: 1px;
        margin-bottom: 2px;
      }
      /* ===== 诊断 ===== */
      .diag-section {
        page-break-inside: auto;
        break-inside: auto;
      }
       .number-list {
        padding-left: 2em;
        list-style: none;
      }
      .number-list > div {
        display: flex;
        align-items: baseline;
        gap: 4px;
        padding: 0.5px 0;
      }
      .number-list .diag-num {
        display: none;
      }
      .number-list .diag-name {
        flex: 1;
        word-break: break-all;
        overflow-wrap: break-word;
      }
      .number-list .diag-icd {
        font-size: 9pt;
        color: #1a202c;
        margin-left: 4px;
        font-family: Consolas, Monaco, monospace;
        flex-shrink: 0;
      }
      /* ===== 辅助检查 ===== */
      .aux-section {
        page-break-inside: auto;
        break-inside: auto;
      }
      .aux-lines {
        position: relative;
        page-break-inside: auto;
        break-inside: auto;
        overflow: hidden;
        width: 100%;
        column-count: 2;
        column-gap: 4mm;
      }
      .aux-line {
        padding: 1px 0;
        line-height: 1.45;
        font-size: 10pt;
        word-break: break-all;
        overflow-wrap: break-word;
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .aux-qr-wrap {
        float: right;
        width: 26mm;
        margin-left: 4mm;
        margin-bottom: 2mm;
        text-align: center;
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .aux-qr-wrap .treatment-qr {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .aux-qr-wrap .treatment-qr svg {
        width: 24mm;
        height: 24mm;
        display: block;
      }
      .aux-qr-wrap .treatment-qr-text {
        font-size: 8pt;
        text-align: center;
        line-height: 1.2;
        color: #1a202c;
        margin-top: 2px;
      }
      /* ===== 处方 Rx ===== */
      .rx-label {
        font-weight: bold;
        font-size: 11pt;
        font-family: Georgia, "Times New Roman", serif;
        margin-bottom: 1px;
        page-break-after: avoid;
        break-after: avoid;
        display: block;
      }
      .prescription-list {
        padding-left: 1.5em;
        page-break-inside: auto;
        break-inside: auto;
      }
      .rx-item {
        margin-bottom: 1.5px;
        padding: 1px 0;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .rx-item > div:first-child {
        font-weight: bold;
        line-height: 1.4;
        font-size: 10pt;
      }
      .rx-usage {
        padding-left: 1em;
        font-weight: normal;
        font-size: 9.5pt;
      }
      .rx-remark {
        padding-left: 1em;
        color: #1a202c;
        font-size: 9pt;
        font-weight: normal;
      }
      /* ===== 神经精神检查 ===== */
      .neuro-section {
        font-weight: normal;
        margin-top: 1px;
      }
      .neuro-list {
        padding-left: 1em;
      }
      .neuro-item {
        padding: 0.5px 0;
        line-height: 1.45;
        font-size: 10pt;
      }
      .total-notes {
        margin-top: 1px;
        padding-left: 1em;
        color: #1a202c;
        font-style: normal;
        font-size: 9.5pt;
      }
      /* ===== 心理测评结果 ===== */
      .psych-results {
        padding-left: 1.5em;
        margin-top: 1px;
      }
      .psych-result-item {
        padding: 0.5px 0;
        font-size: 9.5pt;
        color: #1a202c;
      }
      /* ===== 二维码通用 ===== */
      .treatment-qr {
        display: flex;
        align-items: center;
        gap: 6px;
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .treatment-qr-img {
        flex-shrink: 0;
        line-height: 0;
      }
      .treatment-qr svg {
        width: 20mm;
        height: 20mm;
        display: block;
      }
      .treatment-qr-text {
        font-size: 9pt;
        color: #1a202c;
        line-height: 1.3;
      }
      .qr-line-break {
        display: block;
        margin-top: 2px;
      }
      /* ===== 签名区 + 印章 ===== */
      .signatures-row {
        margin-top: 6mm;
        page-break-inside: avoid;
        break-inside: avoid;
        display: flex;
        justify-content: flex-end;
        width: 100%;
        box-sizing: border-box;
        position: relative;
      }
      .signatures-flex {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 3mm;
        max-width: 100%;
        box-sizing: border-box;
        position: relative;
        z-index: 2;
      }
      .signature-item {
        display: flex;
        align-items: flex-end;
        gap: 4px;
        height: auto;
        min-width: 55mm;
        flex-shrink: 0;
        box-sizing: border-box;
        position: relative;
        z-index: 2;
      }
      .sig-label {
        font-size: 10.5pt;
        color: #1a202c;
        white-space: nowrap;
        flex-shrink: 0;
        line-height: 1.4;
      }
      .sig-name {
        font-size: 10.5pt;
        color: #1a202c;
        font-weight: 600;
        white-space: nowrap;
        flex-shrink: 0;
        line-height: 1.4;
      }
      .sig-image-box {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        flex: 1;
        width: 36mm;
        min-width: 36mm;
        max-width: 36mm;
        height: 15mm;
        overflow: visible;
        position: relative;
        z-index: 1;
        border-bottom: 1px solid #2d3748;
      }
      .signature-img {
        display: block;
        max-width: 34mm;
        max-height: 13mm;
        width: auto;
        height: auto;
        object-fit: contain;
        background: transparent;
        filter: none;
        position: absolute;
        bottom: 1px;
        left: 50%;
        transform: translateX(-50%);
      }
      .signature-blank {
        flex: 1;
        width: 36mm;
        min-width: 36mm;
        max-width: 36mm;
        height: 12mm;
        border-bottom: 1px solid #2d3748;
        position: relative;
        z-index: 1;
      }
      .sig-date-value {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 2px;
        font-size: 10.5pt;
        color: #1a202c;
        line-height: 1.2;
      }
      /* ===== 印章：5cm直径，签名区上方偏右，覆盖医生签名区域 ===== */
      .record-stamp {
        position: absolute;
        top: 0;
        right: 10mm;
        width: 50mm;
        height: 50mm;
        z-index: 3;
        opacity: 0.85;
        pointer-events: none;
        object-fit: contain;
      }
      /* 有印章时，签名区右侧和顶部预留印章空间 */
      .signatures-row.with-stamp {
        min-height: 55mm;
        padding-right: 58mm;
        padding-top: 3mm;
        position: relative;
      }
      /* ===== 分页控制 ===== */
      .whitespace-pre-wrap {
        white-space: pre-wrap;
      }
      .keep-together {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      /* 每个 section 内部尽量不被拆散；超长 section 允许拆分 */
      .section {
        page-break-inside: auto;
        break-inside: auto;
      }
      /* section 的 label + 前几行始终同页 */
      .section > .section-label + .section-body > div:first-child,
      .section > .section-label + .section-body > p:first-child {
        page-break-before: avoid;
        break-before: avoid;
      }
      p {
        orphans: 2;
        widows: 2;
      }
      /* 小块 section 不被截断 */
      .short-section {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      /* section 标题避免单独在页尾 */
      .section-label {
        page-break-after: avoid;
        break-after: avoid;
      }
      .section-body > div:first-child {
        page-break-before: avoid;
        break-before: avoid;
      }
      /* 表格行不被截断 */
      table, tr, td, th {
        page-break-inside: avoid;
        break-inside: avoid;
      }
    </style>
</head>
  <body style="visibility: visible !important; display: block !important;">
   <div class="record-header">
     <div class="header-top">
       <img src="${new URL(nailongEmblem, window.location.href).href}" class="hospital-logo" alt="医院院徽" />
       <div class="hospital-text">
         <div class="hospital-name">${printCnName}</div>
         <div class="hospital-en-wrapper">
           <div class="hospital-en" style="transform: scaleX(${clampedEnScale.toFixed(3)}); transform-origin: left center;">${printEnName}</div>
         </div>
       </div>
     </div>
     ${buildBilingualTitleHtml('门（急）诊病历', SECTION_EN_MAP['门（急）诊病历'] || 'OUTPATIENT MEDICAL RECORD', 1)}
     <div class="header-divider"></div>
   </div>

   <!-- 患者信息：2 行横线分隔（旧版格式） -->
    <div class="patient-info">
     <div class="info-row">
       <div class="info-item"><span class="info-label">姓　名：</span><span class="info-value">${record.patientName || ''}</span></div>
       <div class="info-item"><span class="info-label">性　别：</span><span class="info-value">${record.gender || ''}</span></div>
       <div class="info-item"><span class="info-label">年　龄：</span><span class="info-value">${record.age ? formatAge(record.age, '') : ''}</span></div>
       <div class="info-item"><span class="info-label">科　别：</span><span class="info-value">${deptDisplay}</span></div>
     </div>
     <div class="info-row">
       <div class="info-item"><span class="info-label">病　区：</span><span class="info-value">${(record as { ward?: string }).ward || ''}</span></div>
       <div class="info-item"><span class="info-label">床　号：</span><span class="info-value">${(record as { bedNo?: string }).bedNo || ''}</span></div>
       <div class="info-item"><span class="info-label">就诊号：</span><span class="info-value">${record.recordNo || ''}</span></div>
       <div class="info-item"><span class="info-label">就诊日期：</span><span class="info-value">${visitDateStr}</span></div>
     </div>
   </div>

  ${textSection('主  诉：', stripFieldLabel(record.chiefComplaint || '', CHIEF_COMPLAINT_LABELS as unknown as string[]), true)}
  ${textSection('现 病 史：', stripFieldLabel(record.presentIllness || '', PRESENT_ILLNESS_LABELS as unknown as string[]), true)}
  ${textSection('既 往 史：', stripFieldLabel(record.pastHistory || '', PAST_HISTORY_LABELS as unknown as string[]), true)}
  ${physicalExamHtml}
  ${auxExamSectionHtml}
  ${preliminaryDiagnosesHtml}
  ${diagnosesHtml}
  ${treatmentHtml}
  ${prescriptionHtml}

  ${signaturesHtml}
<script>
(function() {
  function doPrint() {
    try { window.focus(); window.print(); } catch(e) {}
  }
  if (document.readyState === 'complete') {
    setTimeout(doPrint, 150);
  } else {
    window.addEventListener('load', function() { setTimeout(doPrint, 150); });
  }
})();
<\/script>
   </body>
  </html>
     `;

    return htmlContent;
  };

  // 打印病历：打开独立打印窗口，完全不受原页面 CSS 影响
  const handlePrint = () => {
    if (!record) return;

    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }

    printWin.document.open();
    printWin.document.write(buildPrintHtml());
    printWin.document.close();
  };

   const preloadImagesToDataUrl = async (root: HTMLElement): Promise<void> => {
     const imgs = root.querySelectorAll('img');
     const promises: Promise<void>[] = [];
     imgs.forEach((img: HTMLImageElement) => {
       if (!img.src || img.src.startsWith('data:')) return;
       promises.push(
         fetch(img.src)
           .then((res) => res.blob())
           .then((blob) => new Promise<string>((resolve, reject) => {
             const reader = new FileReader();
             reader.onload = () => resolve(reader.result as string);
             reader.onerror = reject;
             reader.readAsDataURL(blob);
           }))
           .then((dataUrl: string) => {
             img.src = dataUrl;
             if (img.srcset) img.srcset = '';
           })
           .catch((err: unknown) => {
             logger.warn('预加载图片失败，跳过该图', img.src, err);
           })
       );
     });
     await Promise.all(promises);
   };

   const handleExportImage = async (): Promise<void> => {
    setExporting(true);
    setExportError(null);
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.left = '-9999px';
      iframe.style.top = '0';
      iframe.style.width = '794px';
      iframe.style.height = '1123px';
      iframe.style.visibility = 'hidden';
      iframe.style.pointerEvents = 'none';
      iframe.style.zIndex = '-1';
      document.body.appendChild(iframe);
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc) throw new Error('无法创建打印文档');
        doc.open();
        doc.write(buildPrintHtml());
        doc.close();
        await new Promise<void>((resolve) => {
          iframe.onload = () => resolve();
          setTimeout(() => resolve(), 1000);
        });
        const body = doc.body;
        const { exportA4PagedImages: exportFn } = await import('@client/src/utils/export-a4-image');
        await exportFn(body, { fileName: '门诊病历记录' });
      } finally {
        document.body.removeChild(iframe);
      }
    } catch (e: unknown) {
      logger.error('导出图片失败', e);
      const msg = e instanceof Error ? e.message : '导出图片失败，请稍后重试';
      setExportError(msg);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafbfc]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-16 text-center">
          <p className="text-[#718096] text-base">加载中...</p>
        </div>
      </div>
    );
  }

  if (!record || errorType) {
    let title = '未找到该病历';
    let subtitle = '该病历可能已被删除或不存在';
    let actionLabel = '返回我的病历';
    let showLogin = false;

    if (errorType === 'unauthorized') {
      title = '请先登录后查看';
      subtitle = '登录后可查看您保存的云端病历';
      actionLabel = '去登录';
      showLogin = true;
    } else if (errorType === 'serverError') {
      title = '加载失败';
      subtitle = '服务器暂时不可用，请稍后重试';
      actionLabel = '返回我的病历';
    }

    return (
      <div className="min-h-screen bg-[#f0f7ff]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-16 text-center">
          <div className="bg-white border border-[#bee3f8] rounded-[2px] p-10 inline-block">
            <AlertCircle className="w-12 h-12 text-[#bee3f8] mx-auto mb-4" />
            <p className="text-[#4a5568] text-base mb-2" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
              {title}
            </p>
            <p className="text-[#a0aec0] text-sm mb-6">
              {subtitle}
            </p>
            {showLogin ? (
              <button
                onClick={() => navigate('/user/login')}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#3182ce] text-white text-sm rounded-[2px] hover:bg-[#2c5282] transition-colors"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <LogIn className="w-4 h-4" />
                {actionLabel}
              </button>
            ) : (
              <button
                onClick={() => navigate('/clinic/my-records')}
                className="mt-4 text-black text-sm hover:underline"
              >
              {actionLabel}
            </button>
           )}
          </div>
         </div>
       </div>
     );
   }

   const visitDateFormatted = formatVisitDate(record.visitDate);

   // 英文院名等宽对齐中文院名（基于字符数估算 scaleX）
   const screenCnName = hospitalName || LEKE_HOSPITAL_NAME;
   const screenEnName = hospitalEnName || LEKE_HOSPITAL_EN_NAME;
   const lekeCnLen = screenCnName.length;
   const lekeEnLen = screenEnName.length;
   const lekeEnScale = lekeEnLen > 0 ? (lekeCnLen * 20) / (lekeEnLen * 10 * 0.58) : 1;
   const lekeEnScaleClamped = Math.max(0.5, Math.min(1.8, lekeEnScale));

   // 就诊科室显示
   const departmentDisplay = getDepartmentDisplay(record.department, record.departments).split('、')[0]
     + ((record.departments && record.departments.length > 1) || (record.department && record.department.includes(','))
       ? `等${(record.departments ? record.departments.length : record.department.split(',').filter(Boolean).length)}科门诊`
       : '门诊');

   // 抬头 + 患者信息（LEKE 旧版专属）
   const headerNode = (
    <div>
      {/* 表头：院徽左 + 院名中 + 标题居中在下 */}
      <div style={{ position: 'relative', marginBottom: '2px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <Image
            src={nailongEmblem}
            alt="医院院徽"
            style={{
              height: '67px',
              width: '67px',
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: '4px' }}>
            <span
              style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: '#1a202c',
                fontFamily: '"SimHei", "黑体", "STHeiti", sans-serif',
                letterSpacing: '2px',
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
              }}
            >
              {screenCnName}
            </span>
            <span
              style={{
                fontSize: '10px',
                color: '#1a202c',
                fontFamily: '"SimSun", "宋体", "Songti SC", "Times New Roman", serif',
                fontStyle: 'normal',
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
                marginTop: '3px',
                display: 'inline-block',
                transformOrigin: 'left center',
                transform: `scaleX(${lekeEnScaleClamped.toFixed(3)})`,
                letterSpacing: '0.5px',
              }}
            >
              {screenEnName}
            </span>
          </div>
        </div>

        {/* 标题居中，位于横线上方 */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '6px' }}>
          <BilingualTitle level={1} cn="门（急）诊病历" />
        </div>
      </div>

      {/* 表头下横线 */}
      <div style={{ height: '1.5px', backgroundColor: '#2d3748', marginBottom: '4px' }} />

      {/* 信息栏：2行横线分隔，旧版格式 */}
      {/* 第1行：姓名 / 性别 / 年龄 / 科别 */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid #2d3748',
          padding: '3px 0',
          fontSize: '13px',
          lineHeight: 1.5,
        }}
      >
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>姓　名：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {record.patientName || ''}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>性　别：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {record.gender || ''}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>年　龄：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {record.age ? formatAge(record.age, '') : ''}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>科　别：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {departmentDisplay}
          </span>
        </div>
      </div>

      {/* 第2行：病区 / 床号 / 就诊号 / 就诊日期 */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid #2d3748',
          padding: '3px 0',
          fontSize: '13px',
          lineHeight: 1.5,
        }}
      >
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>病　区：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {(record as { ward?: string }).ward || ''}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>床　号：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {(record as { bedNo?: string }).bedNo || ''}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>就诊号：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {record.recordNo || ''}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', minWidth: 0 }}>
          <span style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character', whiteSpace: 'nowrap', flexShrink: 0 }}>就诊日期：</span>
          <span style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, minHeight: '1.6em', paddingBottom: '1px', marginLeft: '0.3em', paddingLeft: '0.3em', paddingRight: '0.3em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {visitDateFormatted}
          </span>
        </div>
      </div>
    </div>
  );

  const pageStyle: CSSProperties = {
    ...RECORD_TEXT_STYLE,
    position: 'relative',
    width: `${PAGE_WIDTH_MM}mm`,
    minHeight: `${PAGE_HEIGHT_MM}mm`,
    padding: `${PAGE_PADDING_TOP_MM}mm ${PAGE_PADDING_SIDE_MM}mm ${PAGE_PADDING_BOTTOM_MM}mm ${PAGE_PADDING_SIDE_MM}mm`,
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '100%',
  };

  return (
    <ErrorBoundary
      fallback={
        <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
          <div className="bg-white rounded-lg shadow-sm p-6 max-w-md text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#1a202c] mb-2">
              页面加载异常
            </h2>
            <p className="text-sm text-[#4a5568] mb-5">
              数据格式不兼容或加载失败，请返回列表重试
            </p>
            <Link
              to="/clinic/my-records"
              className="inline-flex items-center justify-center h-9 px-4 bg-[#3182ce] text-white rounded text-sm hover:bg-[#2b6cb0]"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              返回病历列表
            </Link>
          </div>
        </div>
      }
    >
      <div className="min-h-screen bg-[#f0f7ff] print:bg-white">
       {/* 顶部操作栏（打印时隐藏） */}
       <div className="bg-[#2c5282] text-white sticky top-0 z-10 print:hidden shadow-sm">
         <div className="max-w-[960px] mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <Link
                 to="/hospital"
                 onClick={(e) => {
                   try {
                     // 正常 React Router 导航
                   } catch (err: unknown) {
                     logger.warn('导航跳转异常', err);
                     e.preventDefault();
                     navigate('/hospital');
                   }
                 }}
                 className="text-white/70 hover:text-white flex items-center gap-1 text-sm transition-colors"
               >
                 ← 返回医院导航
               </Link>
              <span className="text-white/30">|</span>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-1 text-white/90 hover:text-white transition-colors text-sm"
                aria-label="返回"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">返回</span>
              </button>
              <span className="text-sm text-white/70">
               病历号：{record.recordNo}
             </span>
           </div>
           <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                 <button
                  onClick={() => {
                    const allOn = displayDoctors.every(
                      (n: string) => signatureVisible[n],
                    );
                    const next: Record<string, boolean> = {};
                    for (const name of displayDoctors) {
                      next[name] = !allOn;
                    }
                    setSignatureVisible(next);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors"
                >
                  {displayDoctors.every((n: string) => signatureVisible[n])
                    ? '取消全部签名'
                    : '全部签名'}
                </button>
                 <button
                  onClick={() => navigate(`/clinic/consult/${record.id}`)}
                   className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  重新编辑
                </button>
                <button
                  onClick={() => setRecordStamped(!recordStamped)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-sm text-white border rounded-[2px] transition-colors ${
                    recordStamped
                      ? 'bg-emerald-600 border-emerald-400 hover:bg-emerald-700'
                      : 'border-white/30 hover:bg-white/10'
                  }`}
                  aria-label={recordStamped ? '取消盖章' : '加盖院章'}
                >
                  <Stamp className="w-4 h-4" />
                  {recordStamped ? '已盖章' : '盖章'}
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <button
                 onClick={handleExportImage}
                 disabled={exporting}
                 className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-[#3182ce] border border-white/20 rounded-[2px] hover:bg-[#2a6bb0] transition-colors disabled:opacity-60"
               >
                 <Download className="w-4 h-4" />
                 {exporting ? '导出中...' : '导出图片'}
               </button>
             </div>
            {exportError && (
              <span className="text-xs text-[#c53030]">{exportError}</span>
            )}
          </div>
        </div>
      </div>

      {/* A4 病历单（流式单页）- 屏幕端展示，打印时隐藏 */}
       <main className="py-6 md:py-8 px-4 print:hidden">
         <div
           ref={recordRef}
           className="record-pages-container mx-auto flex flex-col items-center"
           style={{ width: `${PAGE_WIDTH_MM}mm`, maxWidth: '100%' }}
         >
           <div
             className="a4-page bg-white shadow-md print:shadow-none border border-[#bee3f8] print:border-0"
             style={pageStyle}
           >
             {headerNode}

             <div
               style={{
                 display: 'flex',
                 flexDirection: 'column',
                 gap: `${SECTION_GAP_PX}px`,
                 marginTop: `${HEADER_GAP_PX}px`,
               }}
             >
               {sections.map((section) => (
                 <div
                   key={section.key}
                   className="record-section"
                   style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
                 >
                   {section.node}
                 </div>
               ))}
                {/* 医师签名：只显示实际签名医师 + 日期行，旧版格式 */}
                    <div
                     style={{
                       display: 'flex',
                       justifyContent: 'flex-end',
                       marginTop: '40px',
                       paddingTop: '8px',
                       paddingRight: '55mm',
                       paddingBottom: '20mm',
                       marginBottom: '12px',
                       breakInside: 'avoid',
                       pageBreakInside: 'avoid',
                       position: 'relative',
                       overflow: 'visible',
                     }}
                    >
                   <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: '14px',
                         position: 'relative',
                         overflow: 'visible',
                         minWidth: '220px',
                      }}
                    >
                      {recordStamped && (
                        <Image
                           src={hospitalStampImg}
                          alt="医院业务专用章"
                          style={{
                            position: 'absolute',
                            top: '0',
                            right: '10mm',
                            transform: 'none',
                            width: '50mm',
                            height: '50mm',
                            zIndex: 0,
                             opacity: 0.75,
                            pointerEvents: 'none',
                            objectFit: 'contain',
                            backgroundColor: 'transparent',
                          }}
                        />
                      )}
                       {(() => {
                         const signed = displayDoctors.filter((n: string) => {
                           const hasSig = resolveHasSignature(n);
                           const visible = signatureVisible[n] !== false;
                           return hasSig && visible;
                         });
                         const doctorName = signed.length > 0 ? signed[0] : displayDoctors[0];
                         const hasSig = resolveHasSignature(doctorName);
                         const visible = signatureVisible[doctorName] !== false;
                         const showSig = hasSig && visible;
                         return (
                           <>
                             {/* 医师签名行 */}
                             <div
                               role="button"
                               tabIndex={0}
                               aria-label={`${doctorName} 签名，点击${showSig ? '隐藏' : '显示'}`}
                               onClick={() => toggleSignature(doctorName)}
                               onKeyDown={(e) => {
                                 if (e.key === 'Enter' || e.key === ' ') {
                                   e.preventDefault();
                                   toggleSignature(doctorName);
                                 }
                               }}
                               style={{
                                 display: 'flex',
                                 alignItems: 'flex-end',
                                 gap: '4px',
                                 width: '220px',
                                 cursor: 'pointer',
                                 userSelect: 'none',
                                 position: 'relative',
                                 zIndex: 2,
                                 borderBottom: '1px solid #2d3748',
                                 height: '42px',
                                 padding: '0 4px',
                               }}
                             >
                               <span style={{ fontSize: '14px', color: '#000', whiteSpace: 'nowrap', flexShrink: 0, width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character' }}>
                                 医师签名：
                               </span>
                               <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', position: 'relative', height: '100%' }}>
                                 <span style={{ fontSize: '13px', color: '#000', fontWeight: 'normal', position: 'absolute', bottom: '-1.3em', left: 0 }}>
                                   {doctorName}
                                 </span>
                                 {showSig ? (
                                   <Image
                                     src={resolveSignatureUrl(doctorName)}
                                     alt={`${doctorName} 签名`}
                                     onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                     style={{
                                       maxHeight: '36px',
                                       width: 'auto',
                                       objectFit: 'contain',
                                       backgroundColor: 'transparent',
                                       position: 'absolute',
                                       bottom: '2px',
                                       left: '50%',
                                       transform: 'translateX(-50%)',
                                       pointerEvents: 'none',
                                     }}
                                   />
                                 ) : null}
                               </div>
                             </div>
                             {/* 日期行 */}
                             <div
                               style={{
                                 display: 'flex',
                                 alignItems: 'baseline',
                                 gap: '4px',
                                 width: '220px',
                                 position: 'relative',
                                 zIndex: 2,
                               }}
                             >
                               <span style={{ fontSize: '14px', color: '#000', whiteSpace: 'nowrap', flexShrink: 0, width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character' }}>
                                 日　　期：
                               </span>
                               <div style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, paddingBottom: '1px', fontSize: '14px', color: '#000' }}>
                                 {visitDateFormatted}
                               </div>
                             </div>
                           </>
                         );
                       })()}
                      </div>
                   </div>
              </div>
           </div>
         </div>

          {/* 底部说明 */}
          <div className="max-w-[210mm] mx-auto mt-4 text-center text-xs text-[#a0aec0]">
            <p>
              本病历由「LEKE门诊」生成。
              <Link
                to="/clinic"
                 className="text-black hover:underline ml-1"
              >
                再体验一次 →
              </Link>
            </p>
          </div>
        </main>

       {/* 打印/导出专用流式容器：屏幕端隐藏，供 html-to-image 导出长图使用 */}
         <div
           ref={printRef}
           aria-hidden="true"
           data-no-export-padding
           style={{
             ...RECORD_TEXT_STYLE,
             display: 'none',
             position: 'absolute',
             top: 0,
             left: 0,
             width: '210mm',
               padding: '17mm 18mm',
             boxSizing: 'border-box',
             backgroundColor: '#ffffff',
             visibility: 'hidden',
             pointerEvents: 'none',
             zIndex: -1,
             height: 0,
             overflow: 'hidden',
           }}
         >
          {headerNode}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: `${SECTION_GAP_PX}px`,
              marginTop: `${HEADER_GAP_PX}px`,
            }}
          >
            {sections.map((section) => (
              <div key={`export-${section.key}`}>
                {section.node}
              </div>
            ))}
          </div>
           {/* 医师签名：只显示实际签名医师 + 日期行，旧版格式 */}
           <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '40px',
                paddingTop: '8px',
                paddingRight: '55mm',
                paddingBottom: '20mm',
                position: 'relative',
                overflow: 'visible',
              }}
            >
                <div
                  style={{
                     display: 'flex',
                     flexDirection: 'column',
                     alignItems: 'flex-start',
                     gap: '12px',
                     maxWidth: '100%',
                     position: 'relative',
                     overflow: 'visible',
                     minWidth: '200px',
                   }}
                   >
                    {recordStamped && (
                     <Image
                       src={hospitalStampImg}
                       alt="医院业务专用章"
                       style={{
                         position: 'absolute',
                         right: '0',
                         bottom: '-12mm',
                         width: '50mm',
                         height: '50mm',
                         zIndex: 0,
                         opacity: 0.85,
                         pointerEvents: 'none',
                         objectFit: 'contain',
                         backgroundColor: 'transparent',
                       }}
                     />
                   )}
                    {(() => {
                      const signed = displayDoctors.filter((n: string) => {
                        const hasSig = resolveHasSignature(n);
                        const visible = signatureVisible[n] !== false;
                        return hasSig && visible;
                      });
                      const doctorName = signed.length > 0 ? signed[0] : displayDoctors[0];
                      const hasSig = resolveHasSignature(doctorName);
                      const visible = signatureVisible[doctorName] !== false;
                      const showSig = hasSig && visible;
                      return (
                        <>
                          {/* 医师签名行 */}
                          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', width: '200px', position: 'relative', zIndex: 2, borderBottom: '1px solid #2d3748', height: '36px' }}>
                            <span style={{ fontSize: '13px', color: '#000', whiteSpace: 'nowrap', flexShrink: 0, width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character' }}>
                              医师签名：
                            </span>
                            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', position: 'relative', height: '100%' }}>
                              <span style={{ fontSize: '12px', color: '#000', position: 'absolute', bottom: '-1.2em', left: 0, fontWeight: 'normal' }}>
                                {doctorName}
                              </span>
                              {showSig ? (
                                <Image
                                  src={resolveSignatureUrl(doctorName)}
                                  alt={`${doctorName} 签名`}
                                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                  style={{
                                    maxWidth: '100px',
                                    maxHeight: '30px',
                                    width: 'auto',
                                    height: '30px',
                                    objectFit: 'contain',
                                    backgroundColor: 'transparent',
                                    position: 'absolute',
                                    bottom: '2px',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                  }}
                                />
                              ) : null}
                            </div>
                          </div>
                          {/* 日期行 */}
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', width: '200px', position: 'relative', zIndex: 2 }}>
                            <span style={{ fontSize: '13px', color: '#000', whiteSpace: 'nowrap', flexShrink: 0, width: '5em', textAlign: 'justify', textAlignLast: 'justify', textJustify: 'inter-character' }}>
                              日　　期：
                            </span>
                            <div style={{ flex: 1, borderBottom: '1px solid #2d3748', textAlign: 'center', lineHeight: 1.4, paddingBottom: '1px', fontSize: '13px', color: '#000' }}>
                              {visitDateFormatted}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                 </div>
             </div>
          </div>
      </div>

      </ErrorBoundary>
  );
};

export default ClinicRecordPage;
