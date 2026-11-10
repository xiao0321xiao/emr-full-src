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
import { printClinicRecord, exportClinicRecordImage, exportClinicRecordPdf } from '@client/src/utils/clinic-print';

import { diseases } from '@client/src/data/encyclopedia';
import { lookupFallbackIcd } from '@client/src/utils/diagnosis-icd';
import { medications } from '@client/src/data/medications';
import { GENERAL_MEDS_BY_KEY } from '@client/src/data/general-medications';
import { getRecordById, saveRecord, getDiagnosisDisplay, getDiagnosisItemIcd10, getDiagnosisIcd11, getDiagnosisWithIcdDisplay, deleteRecord, type ClinicRecord, type DiagnosisItem, type TreatmentPlanItem, formatPrescriptionDisplay, formatTreatmentPlanDisplay, extractScaleKeysFromText, convertScaleDetailsToChinese, getAssessmentScaleDisplayName, decodeAuxExamScalesFromText, stripSelfClinicianSuffix, migrateSpecialtyExamsToAuxiliary } from '@client/src/data/clinic';
import { getGeneralDiagnosis } from '@client/src/data/general-diagnoses';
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
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { QRCodeSVG } from 'qrcode.react';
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
  let icd10 = diagItem.customIcd10;
  if (!icd10) icd10 = getDiagnosisItemIcd10(diagItem);
  if (!icd10 && diagItem.customName) {
    const fallback = lookupFallbackIcd(diagItem.customName);
    if (fallback) icd10 = fallback;
  }
  let icd11: string | undefined;
  if (diagItem.diseaseKey?.startsWith('icd11:')) {
    icd11 = diagItem.subtype || diagItem.diseaseKey.slice(6);
  } else {
    icd11 = getDiagnosisIcd11(diagItem.diseaseKey) ?? getGeneralDiagnosis(diagItem.diseaseKey)?.icd11;
  }
  const parts: string[] = [];
  if (icd10) parts.push(`ICD-10：${icd10}`);
  if (icd11) parts.push(`ICD-11：${icd11}`);
  let result = baseDisplay;
  if (parts.length > 0) result = `${baseDisplay}（${parts.join('；')}）`;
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
  const [record, setRecord] = useState<ClinicRecord | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [recordStamped, setRecordStamped] = useState(locationState?.stamped ?? false);
  const [assessmentResults, setAssessmentResults] = useState<ClinicAssessmentResult[]>([]);
  const [exportingPdf, setExportingPdf] = useState(false);

  // 屏显院名等宽：英文缩放到与中文同宽（用于 headerNode 中两处渲染）
  const [enNameScale, setEnNameScale] = useState(1);

  const { doctors: doctorList } = useDoctors();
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

  // 院名等宽：测量中文宽度，按比例缩放英文
  // headerNode 在两个位置渲染（屏显卡片 + printRef 隐藏容器），
  // 从可见的 recordRef 容器中查询元素进行测量
  useEffect(() => {
    let rafId: number | null = null;
    let cancelled = false;

    const measure = (): void => {
      if (cancelled) return;
      const container = recordRef.current;
      if (!container) return;
      const cn = container.querySelector('h1.hospital-cn-name');
      const en = container.querySelector('p.hospital-en-scale');
      if (!cn || !en) return;
      const cnWidth = (cn as HTMLElement).offsetWidth;
      const enWidth = (en as HTMLElement).offsetWidth;
      if (cnWidth > 0 && enWidth > 0) {
        setEnNameScale(cnWidth / enWidth);
      }
    };

    // 等首屏渲染完成，双 rAF 确保布局稳定
    rafId = requestAnimationFrame(() => {
      rafId = requestAnimationFrame(measure);
    });

    // 字体加载完成后再测一次
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    const handleResize = (): void => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [loading, record]);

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
          ? (safeExam.customSpecialtyExams as { id?: string; category?: string; name?: string; result?: string }[])
              .filter((e) => e && e.name)
              .map((e) => ({
                id: e.id ?? `custom-se-${Math.random().toString(36).slice(2, 9)}`,
                category: e.category ?? '',
                name: e.name ?? '',
                result: e.result ?? '',
              }))
          : [],
      },
      auxiliaryExam: apiRecord.auxiliaryExam ?? '',
      auxiliaryExamScales: Array.isArray((apiRecord as { auxiliaryExamScales?: string[] }).auxiliaryExamScales)
        ? (apiRecord as { auxiliaryExamScales?: string[] }).auxiliaryExamScales!
        : [],
      auxiliaryExamSpecialtyExams: [],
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
      vitalSignsParts.push(`一般状况：${record.physicalExam.general}`);
    }
    const vitalSigns = vitalSignsParts.length > 0
      ? vitalSignsParts.join('；')
      : '';

    const pushTextSection = (
      key: string,
      label: string,
      text: string,
      labelOnOwnLine: boolean,
    ): void => {
      list.push({
        key,
        node: labelOnOwnLine ? (
          <div className="record-section">
            <p>
              <span className="inline-block">{label}</span>
            </p>
            <p className="pl-10 whitespace-pre-wrap indent-8">{text}</p>
          </div>
        ) : (
          <p className="record-section whitespace-pre-wrap">
            <span className="inline-block">{label}</span>
            {text}
          </p>
        ),
      });
    };

    // 主诉
    pushTextSection('chiefComplaint', '主　　诉：', record.chiefComplaint || '', false);

    // 现病史
    pushTextSection('presentIllness', '现　病　史：', record.presentIllness || '', true);

    // 既往史
    pushTextSection('pastHistory', '既　往　史：', record.pastHistory || '', false);

    // 个人史
    pushTextSection('personalHistory', '个　人　史：', record.personalHistory || '', false);

    // 家族史
    pushTextSection('familyHistory', '家　族　史：', record.familyHistory || '', false);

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
          <div>
            <p>
              <span className="inline-block">体 格 检 查：</span>
            </p>
            {vitalSigns && (
              <p className="pl-10 whitespace-pre-wrap">
                {vitalSigns}
              </p>
            )}
            {neuroPsychItems.length > 0 && (
              <>
                <p className="pl-10 whitespace-pre-wrap">
                  神经精神检查：
                </p>
                {neuroPsychItems.map((item) => (
                  <div key={item.label} className="pl-16">
                    <p className="whitespace-pre-wrap">
                      {item.label}：{item.items.join('、')}
                      {item.notes && <span>{item.notes}</span>}
                    </p>
                  </div>
                ))}
              </>
            )}
           {record.physicalExam.notes && (
             <div className="pl-16">
               <p className="whitespace-pre-wrap">
                 补充说明：{record.physicalExam.notes}
               </p>
             </div>
           )}
           {specialtyExamItems.length > 0 && (
             <>
               <p className="pl-10 whitespace-pre-wrap mt-1">
                 专科检查：
               </p>
               {specialtyExamItems.map((item) => (
                 <div key={item.id} className="pl-16">
                   <p className="whitespace-pre-wrap">
                     {item.name}：{item.result}
                   </p>
                 </div>
               ))}
             </>
           )}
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
              {record.preliminaryDiagnoses.map((item) => (
                <p key={item.diseaseKey}>
                  {getDiseaseName(item)}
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
               <span className="inline-block">诊　　断：</span>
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

  // 打印病历：使用 buildPrintHtml 同源模板，与后台/导出保持一致
  const handlePrint = () => {
    if (!record) return;
    try {
      printClinicRecord(record as unknown as Parameters<typeof printClinicRecord>[0], assessmentResults, signatureVisible);
    } catch (err: unknown) {
      logger.error('打印病历失败', err);
      toast.error('打印失败');
    }
  };

  const handleExportImage = async (): Promise<void> => {
    if (!record) return;
    setExporting(true);
    setExportError(null);
    try {
      await exportClinicRecordImage(record as unknown as Parameters<typeof exportClinicRecordImage>[0], assessmentResults, signatureVisible);
    } catch (e: unknown) {
      logger.error('导出图片失败', e);
      const msg = e instanceof Error ? e.message : '导出图片失败，请稍后重试';
      setExportError(msg);
    } finally {
      setExporting(false);
    }
  };

  const handleExportPdf = async (): Promise<void> => {
    if (!record) return;
    setExportingPdf(true);
    setExportError(null);
    try {
      await exportClinicRecordPdf(record as unknown as Parameters<typeof exportClinicRecordPdf>[0], assessmentResults, signatureVisible);
    } catch (e: unknown) {
      logger.error('导出PDF失败', e);
      const msg = e instanceof Error ? e.message : '导出PDF失败，请稍后重试';
      setExportError(msg);
    } finally {
      setExportingPdf(false);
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

   // 抬头 + 患者信息
  const headerNode = (
    <div>
      <div className="relative">
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院院徽"
               className="rounded-full object-cover"
               style={{ height: '70px', width: '70px' }}
             />
            <div style={{ textAlign: 'center' }}>
              <h1
                className="font-bold leading-tight hospital-cn-name"
                style={{
                  fontSize: '30px',
                  color: '#1a202c',
                }}
              >
                奶龙国第一人民医院
              </h1>
              <p
                className="leading-tight mt-1 whitespace-nowrap hospital-en-scale"
                style={{
                  fontSize: '12px',
                  color: '#1a202c',
                  letterSpacing: '0.14em',
                  fontFamily: 'Georgia, serif',
                  textAlign: 'center',
                  transform: `scaleX(${enNameScale})`,
                  transformOrigin: 'center',
                  display: 'inline-block',
                }}
              >
                NAILONGGUO FIRST PEOPLE'S HOSPITAL
              </p>
            </div>
          </div>
        </div>

        {/* 中间大标题 */}
        <div className="text-center mt-3">
          <h2
            className="font-bold tracking-[0.3em]"
            style={{
              fontSize: '24px',
              color: '#1a202c',
            }}
          >
            门（急）诊病历
          </h2>
        </div>
      </div>

      {/* 患者信息第一行 */}
      <div
        className="mt-2 py-1.5 border-t border-b"
        style={{ borderColor: '#2d3748' }}
      >
        <div className="flex items-center justify-between text-sm">
          <span>
            姓名：{record.patientName || '____________'}
          </span>
          <span>
             年龄：{record.age ? formatAge(record.age, '') : '________'}
          </span>
          <span>
            性别：{record.gender || '____'}
          </span>
          <span>
            登记号：{record.recordNo}
          </span>
        </div>
      </div>

       {/* 患者信息第二行：扩展信息 */}
       <div
         className="py-1.5 border-b"
         style={{ borderColor: '#2d3748' }}
       >
          <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-sm">
            <span>就诊方式：{record.visitMethod || '____________'}</span>
            <span>查体合作度：{record.cooperation || '____________'}</span>
             <span>文化程度：{record.education || '____________'}</span>
               <span>民{'\u3000\u3000'}族：{record.ethnicity || '____________'}</span>
              <span>籍{'\u3000\u3000\u3000'}贯：{record.nativePlace || '____________'}</span>
            <span>职{'\u3000\u3000'}业：{record.occupation || '____________'}</span>
            <span className="col-span-3">住址：{record.address || '________________________________________'}</span>
         </div>
       </div>

       {/* 患者信息第三行：科室 + 就诊日期 */}
      <div
        className="py-1.5 border-b"
        style={{ borderColor: '#2d3748' }}
      >
        <div className="flex justify-between items-start text-sm gap-3">
          <span className="flex-1 min-w-0 break-all whitespace-normal leading-relaxed">就诊科室：{getDepartmentDisplay(record.department, record.departments)}门诊</span>
          <span className="flex-shrink-0">就诊日期：{visitDateFormatted}</span>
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
                  编辑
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
                 disabled={exporting || exportingPdf}
                 className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors disabled:opacity-60"
               >
                 <Download className="w-4 h-4" />
                 {exporting ? '导出中...' : '导出图片'}
               </button>
                <button
                  onClick={handleExportPdf}
                  disabled={exporting || exportingPdf}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-[#3182ce] border border-white/20 rounded-[2px] hover:bg-[#2a6bb0] transition-colors disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  {exportingPdf ? '导出中...' : '导出PDF'}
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
                {/* 医师签名：grid 3列右对齐，单行紧凑，可点击切换 */}
                    <div
                     style={{
                       display: 'flex',
                       justifyContent: 'flex-end',
                       marginTop: '40px',
                       paddingTop: '8px',
                       marginBottom: '12px',
                       breakInside: 'avoid',
                       pageBreakInside: 'avoid',
                     }}
                    >
                   <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'flex-end',
                        gap: '4px 20px',
                         maxWidth: '100%',
                         position: 'relative',
                      }}
                    >
                      {recordStamped && (
                        <Image
                          src={hospitalStampImg}
                          alt="医院业务专用章"
                          style={{
                            position: 'absolute',
                            right: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '170px',
                            height: '170px',
                            zIndex: 0,
                            opacity: 0.75,
                            pointerEvents: 'none',
                            objectFit: 'contain',
                            backgroundColor: 'transparent',
                          }}
                        />
                      )}
                       {displayDoctors.map((name: string) => {
                        const hasSig = resolveHasSignature(name);
                        const visible = signatureVisible[name] !== false;
                        const showSig = hasSig && visible;
                         return (
                            <div
                              key={name}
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
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                 gap: '4px',
                                height: '48px',
                                minWidth: '180px',
                                cursor: 'pointer',
                                userSelect: 'none',
                                padding: '2px 6px',
                                borderRadius: '2px',
                                border: '1px dashed transparent',
                                transition: 'border-color 0.15s, background-color 0.15s',
                                flexShrink: 0,
                                position: 'relative',
                                zIndex: 2,
                               }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#cbd5e0';
                                e.currentTarget.style.backgroundColor = '#f7fafc';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = 'transparent';
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                               <span
                                style={{
                                  fontSize: '13px',
                                  color: '#1a202c',
                                  whiteSpace: 'nowrap',
                                  flexShrink: 0,
                                }}
                              >
                                医师签名：
                              </span>
                               <span
                                style={{
                                  fontSize: '13px',
                                  color: '#1a202c',
                                  fontWeight: 600,
                                  whiteSpace: 'nowrap',
                                  flexShrink: 0,
                                }}
                              >
                                {name}
                               </span>
                              {showSig ? (
                                  <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: '32px',
                                        minWidth: '80px',
                                        pointerEvents: 'none',
                                         flexShrink: 0,
                                        padding: '0',
                                        overflow: 'visible',
                                      }}
                                    >
                                     <Image
                                       src={resolveSignatureUrl(name)}
                                       alt={`${name} 签名`}
                                       style={{
                                         display: 'block',
                                         maxWidth: '140px',
                                         maxHeight: '30px',
                                         width: 'auto',
                                         height: '30px',
                                         objectFit: 'contain',
                                         backgroundColor: 'transparent',
                                         transform: 'none',
                                         border: 'none',
                                         pointerEvents: 'none',
                                       }}
                                     />
                                  </div>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                   </div>
              </div>
           </div>
         </div>

          {/* 底部说明 */}
          <div className="max-w-[210mm] mx-auto mt-4 text-center text-xs text-[#a0aec0]">
            <p>
              本病历由「模拟门诊」生成。
              <Link
                to="/clinic"
                 className="text-black hover:underline ml-1"
              >
                再体验一次 →
              </Link>
            </p>
          </div>
        </main>
      </div>
      </ErrorBoundary>
  );
};

export default ClinicRecordPage;
