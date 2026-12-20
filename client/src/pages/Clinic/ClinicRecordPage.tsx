import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Printer, Download, AlertCircle, AlertTriangle, LogIn, Edit3, Stamp, Search, UserPen, FileText, RefreshCw, Link2, Trash2, Brain, Mail } from 'lucide-react';

import { getRecordById, saveRecord, deleteRecord, readScaleSelfKeys, applyScaleSelfKeys, DEPARTMENTS, type ClinicRecord, type TreatmentPlanItem, migrateSpecialtyExamsToAuxiliary, decodeAuxExamScalesFromText, extractScaleKeysFromText } from '@client/src/data/clinic';
import { scales, SCALE_LIST_FOR_EXAM, getScaleAssessor, SCALE_ASSESSOR_LABEL } from '@client/src/data/scales';
import { calculateScore } from '@client/src/utils/scoring';
import { generateDocText } from '@client/src/utils/ai-doc-writer';
import { useCustomDiagnoses } from '@client/src/hooks/use-custom-diagnoses';
import type { ClinicAssessmentResult } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { getClinicRecord, updateClinicRecord, listHospitalCertificatesByClinic, createHospitalCertificate } from '@client/src/api/clinic';
import { listHospitalCertificates } from '@client/src/api/his';
import HospitalCertificatePrint from '@client/src/components/HospitalCertificatePrint';
import { resolveCertificateRegNo } from '@client/src/utils/certificate-constants';
import { createAssessment, getAssessment, getAssessmentsByClinicRecordId, searchAssessments, deleteClinicAssessmentForRedo, listUnlinkedAssessments, linkAssessmentToClinicRecord, unlinkAssessmentFromClinicRecord } from '@client/src/api';
import { getDoctorSignature, hasDoctorSignature, getSignatureDataUrl, preloadSignatures } from '@client/src/utils/doctor-signature';
import { buildPrintHtml as buildClinicPrintHtml, preloadSignatureDataUrls, stripAuxScaleAnnotations } from '@client/src/utils/clinic-print';
import {
  buildScaleOrderHtml,
  buildScaleOrderMailHtml as buildScaleOrderMailHtmlShared,
  buildClinicSummary,
  buildDiagnosisText,
  getScaleOrderAssessmentUrl,
  type ScaleOrderRow,
} from '@client/src/utils/scale-order-print';
import type { ClinicRecord as SharedClinicRecord } from '@shared/api.interface';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { ErrorBoundary } from '@client/src/components/ErrorBoundary';
import { openPrintWindow } from '@client/src/utils/print-window';
import { exportHtmlAsA4Images } from '@client/src/utils/export-a4-image';
import { buildPrescriptionSheetHtml, toChineseForm, toChineseFrequency, type PrescriptionDrug } from '@client/src/utils/prescription-print';
import { getDrugFullName } from '@client/src/utils/drug-name-map';
import { resolveOrderPrice } from '@client/src/utils/order-pricing';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { getClinicDepartmentDisplay } from '@client/src/data/departments-extra';
import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';
import { fallbackAssessmentsByIdentity } from '@client/src/utils/clinic-assessment-fallback';
import { getCurrentDoctorName } from '@client/src/utils/current-doctor';
import { getPatientEmailByKey, sendScaleOrderEmail, upsertPatientEmail } from '@client/src/api/email';

const escapeHtml = (str: unknown): string =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { DRUG_LIST } from '@client/src/data/drug-database';
import type { DrugItem } from '@client/src/data/drug-database';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 药库索引：门诊记录里的自定义药常常没填规格/厂家，出处方笺时按药名回查药库补齐 */
let rxDrugLibIndex: Map<string, DrugItem> | null = null;
const getRxDrugLibIndex = (): Map<string, DrugItem> => {
  if (!rxDrugLibIndex) {
    const idx = new Map<string, DrugItem>();
    for (const d of DRUG_LIST) {
      if (d.genericName && !idx.has(d.genericName)) idx.set(d.genericName, d);
      const bare = d.genericName.replace(
        /(分散片|缓释片|控释片|咀嚼片|肠溶片|薄膜衣片|片|胶囊|软胶囊|颗粒|口服液|糖浆|滴剂|喷雾剂|贴剂|栓|乳膏|凝胶)$/,
        '',
      );
      if (bare && bare !== d.genericName && !idx.has(bare)) idx.set(bare, d);
    }
    rxDrugLibIndex = idx;
  }
  return rxDrugLibIndex;
};




type ErrorType = 'notFound' | 'unauthorized' | 'serverError';

function normalizeGenderLabel_(value?: string): string {
  const s = String(value || '').trim();
  if (/男/.test(s)) return '男';
  if (/女/.test(s)) return '女';
  return '';
}

function parseAgeNumber_(value?: number | string): number | null {
  const n = Number(String(value == null ? '' : value).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? Math.round(n) : null;
}

const ClinicRecordPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { serverSaved?: boolean; localId?: string; isEdit?: boolean; stamped?: boolean; fromPendingLink?: boolean } | null;
  const [record, setRecord] = useState<ClinicRecord | null>(null);
  /* 住院证：详情页直接开证 + 查看本病历开过的全部住院证（不限份数） */
  const [certDialogOpen, setCertDialogOpen] = useState(false);
  const [certListOpen, setCertListOpen] = useState(false);
  const [certListLoading, setCertListLoading] = useState(false);
  const [certList, setCertList] = useState<import('@shared/api.interface').HospitalCertificate[]>([]);
  const [certViewing, setCertViewing] = useState<import('@shared/api.interface').HospitalCertificate | null>(null);
  const [certSubmitting, setCertSubmitting] = useState(false);
  const certPrintRef = useRef<HTMLDivElement | null>(null);
  const certPreviewBoxRef = useRef<HTMLDivElement | null>(null);
  const [certPreviewScale, setCertPreviewScale] = useState(0.72);
  const [certForm, setCertForm] = useState({
    patientName: '',
    patientGender: '',
    patientAge: '',
    contactPhone: '',
    contactPerson: '',
    contactPersonPhone: '',
    appointmentDepartment: '',
    appointmentWard: '',
    preliminaryDiagnosis: '',
    prescribingDoctorName: '',
    depositAmount: '2000',
    outpatientDate: '',
    condition: '普通',
    isDaycare: '否',
    applyDepartment: '',
    greenChannel: '否',
  });
  /* 记录页外壳高度按实际顶栏高度动态计算，避免窗口变矮时右侧卡片被截断 */
  const shellRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const fit = () => {
      const el = shellRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const avail = Math.max(320, window.innerHeight - top - 14);
      el.style.setProperty('--record-shell-h', `${avail}px`);
    };
    fit();
    window.addEventListener('resize', fit);
    const timer = window.setTimeout(fit, 260);
    return () => {
      window.removeEventListener('resize', fit);
      window.clearTimeout(timer);
    };
  }, []);
  /* 住院证预览按容器宽度自适应缩放，手机/窄窗口不再左右被裁 */
  useEffect(() => {
    if (!certListOpen) return undefined;
    const el = certPreviewBoxRef.current;
    if (!el) return undefined;
    const fit = () => {
      const available = Math.max(180, el.clientWidth - 16);
      setCertPreviewScale(Math.min(0.85, Math.max(0.35, available / 794)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [certListOpen, certViewing]);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [recordStamped, setRecordStamped] = useState(locationState?.stamped ?? false);
  // 病历单实际内容高度：内容不足一页时仍按标准 A4 高度（794×1123）展示
  const [a4ContentHeight, setA4ContentHeight] = useState(1123);
  const [sigSelectorOpen, setSigSelectorOpen] = useState(false);
  const [sigSearchQuery, setSigSearchQuery] = useState('');
  const [assessmentResults, setAssessmentResults] = useState<ClinicAssessmentResult[]>([]);
  // 量表检查单预览（查看页入口）
  const [scaleOrderPreview, setScaleOrderPreview] = useState<string | null>(null);
  const [scaleMailOpen, setScaleMailOpen] = useState(false);
  const [scaleMailTo, setScaleMailTo] = useState('');
  const [scaleMailBusy, setScaleMailBusy] = useState(false);
  const [scaleMailQrUrl, setScaleMailQrUrl] = useState('');
  const scaleMailQrRef = useRef<HTMLCanvasElement | null>(null);
  const [scaleExporting, setScaleExporting] = useState(false);
  // 处方笺预览（查看页入口）：查看 / 打印 / 导出图片三态共用同一份 HTML
  const [rxPreview, setRxPreview] = useState<string | null>(null);
  const [rxExporting, setRxExporting] = useState(false);
  const [scaleSavingKey, setScaleSavingKey] = useState<string | null>(null);
  // AI 复核面板：逐题重算得分/总分/分级并与报告比对
  const [reviewPanel, setReviewPanel] = useState<{ open: boolean; loading: boolean; title: string; body: string } | null>(null);
  const [assessmentsLoading, setAssessmentsLoading] = useState(false);
  const [assessmentsError, setAssessmentsError] = useState<string | null>(null);
  const [signatureDataUrls, setSignatureDataUrls] = useState<Record<string, string>>({});
  const [externalEntry, setExternalEntry] = useState<{ key: string; name: string; maxScore: number | null } | null>(null);
  const [externalScore, setExternalScore] = useState('');
  const [externalLevel, setExternalLevel] = useState('');
  const [externalSaving, setExternalSaving] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkLoading, setLinkLoading] = useState(false);
  const [linkCandidates, setLinkCandidates] = useState<ClinicAssessmentResult[]>([]);
  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null);
  const [selectedLinkIds, setSelectedLinkIds] = useState<string[]>([]);

  const visitDay = useMemo(() => {
    const raw = record?.visitDate || record?.createdAt;
    if (!raw) return null;
    const d = new Date(raw);
    if (!Number.isFinite(d.getTime())) return null;
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  }, [record?.visitDate, record?.createdAt]);

  const candidateDayGap = useCallback((createdAt?: string): number | null => {
    if (visitDay === null || !createdAt) return null;
    const d = new Date(createdAt);
    if (!Number.isFinite(d.getTime())) return null;
    const day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
    return Math.round(Math.abs(day - visitDay));
  }, [visitDay]);

  const candidateProfileIssues = useCallback((candidate: ClinicAssessmentResult): string[] => {
    const issues: string[] = [];
    const recordGender = normalizeGenderLabel_(record?.gender);
    const candidateGender = normalizeGenderLabel_(candidate.gender);
    if (recordGender && candidateGender && recordGender !== candidateGender) issues.push('性别不一致');
    const recordAge = parseAgeNumber_(record?.age);
    const candidateAge = parseAgeNumber_(candidate.age);
    if (recordAge !== null && candidateAge !== null && recordAge !== candidateAge) issues.push(`年龄不一致（病历${recordAge}岁/报告${candidateAge}岁）`);
    return issues;
  }, [record?.gender, record?.age]);

  const candidateReliabilityIssue = useCallback((candidate: ClinicAssessmentResult): string => {
    const reliability = candidate.reliability;
    if (!reliability) return '';
    if (reliability.straightLineDetected) return '作答可靠性低：检测到连续相同选项';
    if (reliability.level === 'low') return '作答可靠性低';
    return '';
  }, []);

  const candidateReliabilityUnassessed = useCallback((candidate: ClinicAssessmentResult): boolean => {
    const reliability = candidate.reliability;
    if (!reliability) return true;
    return !reliability.level;
  }, []);

  const isHighConfidenceCandidate = useCallback((candidate: ClinicAssessmentResult): boolean => {
    const gap = candidateDayGap(candidate.createdAt);
    return gap !== null
      && gap <= 1
      && candidateProfileIssues(candidate).length === 0
      && !candidateReliabilityUnassessed(candidate)
      && !candidateReliabilityIssue(candidate)
      && candidate.reliability?.level === 'high';
  }, [candidateDayGap, candidateProfileIssues, candidateReliabilityIssue, candidateReliabilityUnassessed]);

  const sortedLinkCandidates = useMemo(() => {
    return [...linkCandidates].sort((a, b) => {
      const da = candidateDayGap(a.createdAt);
      const db = candidateDayGap(b.createdAt);
      if (da !== null && db !== null && da !== db) return da - db;
      if (da === null && db !== null) return 1;
      if (db === null && da !== null) return -1;
      return (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0);
    });
  }, [linkCandidates, candidateDayGap]);

  const highConfidenceCandidateIds = useMemo(() => (
    sortedLinkCandidates.filter((candidate) => isHighConfidenceCandidate(candidate)).map((candidate) => candidate.id)
  ), [sortedLinkCandidates, isHighConfidenceCandidate]);

  // 本单已经关联好的量表：同一量表再次勾选历史报告会把同一次测评算两遍（分数、项数都会翻倍）
  const linkedScaleKeys = useMemo(
    () => new Set(assessmentResults.map((r) => r.scaleKey).filter(Boolean)),
    [assessmentResults],
  );

  // 本单开具的医师/护士他评量表：仅这类量表从这里进入评定，患者扫码页不再显示
  const clinicianScaleRows = useMemo(() => {
    if (!record) return [];
    const withScales = record as ClinicRecord & { auxiliaryExamScales?: string[] };
    const rawText = record.auxiliaryExam || '';
    const decoded = decodeAuxExamScalesFromText(rawText).scaleKeys;
    const keys = withScales.auxiliaryExamScales?.length
      ? withScales.auxiliaryExamScales
      : (decoded.length ? decoded : extractScaleKeysFromText(rawText));
    const doneKeys = new Set(assessmentResults.map((r) => r.scaleKey).filter(Boolean));
    const doneById = new Map(assessmentResults.map((r) => [r.scaleKey, r.id] as const));
    const selfOverrideKeys = new Set(record.scaleSelfKeys ?? []);
    const seen = new Set<string>();
    const rows: Array<{ key: string; name: string; assessor: 'doctor' | 'nurse' | 'informant'; completed: boolean; hasBank: boolean; assessmentId?: string }> = [];
    for (const key of keys) {
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const scale = scales[key] ?? SCALE_LIST_FOR_EXAM.find((s) => s.key === key);
      if (!scale) continue;
      const assessor = getScaleAssessor(scale.name);
      // 只有自评量表走患者扫码作答（医生手工转患者作答的他评量表同样归入患者端）
      if (assessor === 'self' || selfOverrideKeys.has(key)) continue;
      const bankShape = scale as { questions?: unknown[]; items?: unknown[]; noQuestions?: boolean };
      const hasBank = Boolean((bankShape.questions?.length || bankShape.items?.length) && !bankShape.noQuestions);
      rows.push({
        key,
        name: scale.name,
        assessor,
        completed: doneKeys.has(key),
        assessmentId: doneById.get(key),
        hasBank,
      });
    }
    return rows;
  }, [record, assessmentResults]);

  // 本单已开具、患者尚未完成的「自评」量表：在测评报告区显示待完成，不进入医师/护士评定
  const pendingSelfScaleRows = useMemo(() => {
    if (!record) return [];
    const withScales = record as ClinicRecord & { auxiliaryExamScales?: string[] };
    const rawText = record.auxiliaryExam || '';
    const decoded = decodeAuxExamScalesFromText(rawText).scaleKeys;
    const keys = withScales.auxiliaryExamScales?.length
      ? withScales.auxiliaryExamScales
      : (decoded.length ? decoded : extractScaleKeysFromText(rawText));
    const doneKeys = new Set(assessmentResults.map((r) => r.scaleKey).filter(Boolean));
    const selfOverrideKeys = new Set(record.scaleSelfKeys ?? []);
    const seen = new Set<string>();
    const rows: Array<{ key: string; name: string; converted?: boolean }> = [];
    for (const key of keys) {
      if (!key || seen.has(key) || doneKeys.has(key)) continue;
      seen.add(key);
      const scale = scales[key] ?? SCALE_LIST_FOR_EXAM.find((s) => s.key === key);
      if (!scale) continue;
      const assessor = scale.assessor ?? getScaleAssessor(scale.name);
      const converted = selfOverrideKeys.has(key);
      if (assessor !== 'self' && !converted) continue;
      const bankShape = scale as { questions?: unknown[]; items?: unknown[]; noQuestions?: boolean };
      if (bankShape.noQuestions) continue;
      if (!(bankShape.questions?.length || bankShape.items?.length)) continue;
      rows.push({ key, name: scale.name, converted: converted && assessor !== 'self' });
    }
    return rows;
  }, [record, assessmentResults]);

  const { doctors: doctorList } = useDoctors();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const { data: customDiagnoses } = useCustomDiagnoses();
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

  /* 开住院证选择器数据源：科室取全院标准科室 + 本病历科室；病区按精神心理病区编制。
     必须放在所有 early return 之前，避免 Hook 数量随渲染分支变化 */
  const certDeptOptions = useMemo(() => {
    const names = [
      ...DEPARTMENTS.map((item) => item.name),
      ...((record?.departments || []).map((item) => getClinicDepartmentDisplay(String(item), record?.departments)).filter(Boolean) as string[]),
      getClinicDepartmentDisplay(record?.department || '', record?.departments),
    ];
    return Array.from(new Set(names.filter(Boolean)));
  }, [record?.department, record?.departments]);
  const certWardOptions = useMemo(() => ([
    '精神科一病区', '精神科二病区', '精神科三病区', '精神科四病区', '精神科五病区', '精神科六病区',
    '临床心理一病区', '临床心理二病区', '临床心理三病区', '临床心理四病区',
  ]), []);
  const certDiagnosisOptions = useMemo(() => Array.from(new Set([
    ...(record?.diagnoses || []).map((item) => String(item?.displayName || item?.customName || '').trim()),
    ...(record?.preliminaryDiagnoses || []).map((item) => String(item?.displayName || item?.customName || '').trim()),
    ...(record?.preliminaryImpressions || []).map((item) => String(item?.diseaseName || '').trim()),
  ].filter(Boolean))), [record?.diagnoses, record?.preliminaryDiagnoses, record?.preliminaryImpressions]);
  const certDoctorOptions = useMemo(() => Array.from(new Set([
    ...doctorList.map((doctor) => String(doctor.name || '').trim()).filter(Boolean),
    getCurrentDoctorName(), record?.doctorName || '',
  ].filter(Boolean))), [doctorList, record?.doctorName]);

  const resolveSignatureUrl = (doctorName: string): string => {
    if (!doctorName) return '';
    const localSig = getDoctorSignature(doctorName);
    if (localSig) return localSig;
    return signatureMap[doctorName] || '';
  };

  const resolveHasSignature = (doctorName: string): boolean => {
    if (!doctorName) return false;
    if (hasDoctorSignature(doctorName)) return true;
    return Boolean(signatureMap[doctorName]);
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setErrorType(null);

    // 只以服务端为准，本地缓存不再作为读取来源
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
          setRecord(applyScaleSelfKeys(migratedRecord, readScaleSelfKeys(migratedRecord)));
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

        // 服务端失败不再回退本地缓存，避免展示过期或非服务端数据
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

  // 获取测评结果（force=true 时强制回源，用于患者完成后手动刷新）
  const [refreshingAssessments, setRefreshingAssessments] = useState(false);
  const loadAssessments = useCallback(async (targetRecord: ClinicRecord, force = false) => {
    // 非 uuid 格式的 id（本地临时 id）不打后端
    if (!UUID_REGEX.test(targetRecord.id)) return;
    setAssessmentsLoading(true);
    setAssessmentsError(null);
    if (force) setRefreshingAssessments(true);
    try {
      let results = await getAssessmentsByClinicRecordId(targetRecord.id, force);
      if ((!results || results.length === 0) && targetRecord.patientName) {
        // 兼容先扫码测评、后保存病历导致 clinicRecordId 未回写的情况：按患者身份回捞同批次结果。
        // 身份回捞只是兜底，失败/空结果不应阻断病历页，静默按空处理。
        try {
          results = await fallbackAssessmentsByIdentity(targetRecord);
        } catch (fallbackErr) {
          logger.warn('身份回捞测评结果失败，按空处理', fallbackErr);
          results = [];
        }
      }
      // 首次进入若仍为空，自动强制回源一次：患者刚答完题时云端记录可能尚未回写病历外键，
      // 不能等到医生手动点刷新才看得到报告。
      if ((!results || results.length === 0) && !force) {
        try {
          results = await getAssessmentsByClinicRecordId(targetRecord.id, true);
        } catch (forceErr) {
          logger.warn('自动强制回源测评结果失败，按空处理', forceErr);
        }
      }
      setAssessmentResults(results || []);
    } catch (err: unknown) {
      logger.warn('获取病历测评结果失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setAssessmentsError(axiosErr.response?.data?.error?.message || '加载测评结果失败');
      setAssessmentResults([]);
    } finally {
      setAssessmentsLoading(false);
      if (force) setRefreshingAssessments(false);
    }
  }, []);

  useEffect(() => {
    if (!record?.id) return;
    void loadAssessments(record, false);
  }, [record, loadAssessments]);

  // 患者用手机扫码作答时，医生这边通常开着病历页：静默轮询，答完自动出现报告，不必手动刷新
  const polledAssessmentIdsRef = useRef('');
  useEffect(() => {
    if (!record?.id || !UUID_REGEX.test(record.id)) return;
    const pollOnce = async (): Promise<void> => {
      if (document.visibilityState !== 'visible') return;
      try {
        let fresh = await getAssessmentsByClinicRecordId(record.id, true);
        // 报告没回写病历外键时（先扫码后存病历的常见情形），按患者身份兜底再捞一次，
        // 否则医生开着病历页也永远等不到这份报告。
        if (!fresh || fresh.length === 0) {
          try {
            fresh = await fallbackAssessmentsByIdentity(record);
          } catch {
            fresh = [];
          }
        }
        if (!fresh || fresh.length === 0) return;
        const sig = fresh
          .map((r) => r.id)
          .sort()
          .join('|');
        if (sig === polledAssessmentIdsRef.current) return;
        polledAssessmentIdsRef.current = sig;
        setAssessmentResults(fresh);
      } catch {
        /* 轮询失败静默，等下一次或手动刷新 */
      }
    };
    const timer = window.setInterval(() => { void pollOnce(); }, 20000);
    // 从别的标签页切回来时立刻查一次，不用再等满 20 秒
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') void pollOnce();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [record]);

  const openHistoryLink = useCallback(async (): Promise<void> => {
    if (!record?.patientName) {
      toast.error('病历缺少患者姓名，无法筛选历史报告');
      return;
    }
    setLinkOpen(true);
    setLinkLoading(true);
    setLinkCandidates([]);
    setSelectedLinkIds([]);
    try {
      const rows = await listUnlinkedAssessments(record.patientName.trim());
      setLinkCandidates(rows || []);
    } catch (err) {
      logger.warn('加载未关联历史测评失败', err);
      toast.error('加载历史报告失败，请稍后重试');
    } finally {
      setLinkLoading(false);
    }
  }, [record]);

  const handleLinkAssessment = async (assessmentId: string): Promise<void> => {
    if (!record) return;
    setLinkingId(assessmentId);
    try {
      const ok = await linkAssessmentToClinicRecord(assessmentId, record.id, record.patientName);
      if (!ok) throw new Error('关联失败');
      toast.success('历史报告已关联到本病历');
      setLinkOpen(false);
      setSelectedLinkIds([]);
      await loadAssessments(record, true);
    } catch (err) {
      logger.warn('关联历史测评失败', err);
      const data = (err as { response?: { data?: { message?: string; error?: { message?: string } } } })?.response?.data;
      const msg = data?.message || data?.error?.message;
      toast.error(msg || '关联失败，请核对姓名后重试');
    } finally {
      setLinkingId(null);
    }
  };

  const toggleLinkCandidate = (assessmentId: string): void => {
    setSelectedLinkIds((prev) => (
      prev.includes(assessmentId) ? prev.filter((id) => id !== assessmentId) : [...prev, assessmentId]
    ));
  };

  const toggleAllLinkCandidates = (): void => {
    setSelectedLinkIds((prev) => (
      prev.length === sortedLinkCandidates.length ? [] : sortedLinkCandidates.map((item) => item.id)
    ));
  };

  const selectHighConfidenceCandidates = (): void => {
    setSelectedLinkIds(highConfidenceCandidateIds);
  };

  const handleLinkSelected = async (): Promise<void> => {
    if (!record || selectedLinkIds.length === 0) return;
    setLinkingId('__batch__');
    let okCount = 0;
    let failMsg = '';
    try {
      for (const assessmentId of selectedLinkIds) {
        try {
          const ok = await linkAssessmentToClinicRecord(assessmentId, record.id, record.patientName);
          if (!ok) throw new Error('关联失败');
          okCount += 1;
        } catch (err) {
          logger.warn('批量关联历史测评失败', err);
          const data = (err as { response?: { data?: { message?: string; error?: { message?: string } } } })?.response?.data;
          failMsg = data?.message || data?.error?.message || '关联失败，请核对姓名后重试';
          break;
        }
      }
      if (okCount > 0) toast.success(`已关联 ${okCount} 份历史报告`);
      if (failMsg) {
        toast.error(okCount > 0 ? `已关联 ${okCount} 份，剩余失败：${failMsg}` : failMsg);
      }
      setLinkOpen(false);
      setSelectedLinkIds([]);
      await loadAssessments(record, true);
    } finally {
      setLinkingId(null);
    }
  };

  const handleUnlinkAssessment = async (assessmentId: string): Promise<void> => {
    if (!record) return;
    setUnlinkingId(assessmentId);
    try {
      const ok = await unlinkAssessmentFromClinicRecord(assessmentId, record.id);
      if (!ok) throw new Error('取消关联失败');
      toast.success('已取消关联，报告已回到未关联列表');
      await loadAssessments(record, false);
    } catch (err) {
      logger.warn('取消关联历史测评失败', err);
      const data = (err as { response?: { data?: { message?: string; error?: { message?: string } } } })?.response?.data;
      const msg = data?.message || data?.error?.message;
      toast.error(msg || '取消关联失败，请重试');
    } finally {
      setUnlinkingId(null);
    }
  };

  const openExternalEntry = (row: { key: string; name: string }): void => {
    const scale = scales[row.key];
    const ruleMax = Number(scale?.scoreRule?.maxScore);
    const itemMax = Number(scale?.total) > 0 ? Number(scale?.total) * 3 : null;
    setExternalEntry({
      key: row.key,
      name: row.name,
      maxScore: Number.isFinite(ruleMax) && ruleMax > 0 ? ruleMax : itemMax,
    });
    setExternalScore('');
    setExternalLevel('');
  };

  const handleSaveExternalResult = async (): Promise<void> => {
    if (!record || !externalEntry) return;
    const score = Number(externalScore);
    const outOfRange = externalEntry.maxScore !== null && score > externalEntry.maxScore;
    if (!Number.isFinite(score) || score < 0 || outOfRange) {
      toast.error(
        externalEntry.maxScore !== null
          ? `请输入 0～${externalEntry.maxScore} 之间的原始分`
          : '请输入不小于 0 的原始分',
      );
      return;
    }
    const scale = scales[externalEntry.key];
    const levels = scale?.scoreRule?.levels || [];
    const level = levels.find((item) => score >= item.min && score <= item.max);
    if (levels.length === 0 && !externalLevel) {
      toast.error('该量表未配置内置分级，请选择评定结论');
      return;
    }
    const chosenLevel = level?.level || externalLevel;
    setExternalSaving(true);
    try {
      const patientShape = record as ClinicRecord & { education?: string; maritalStatus?: string };
      await createAssessment({
        scaleKey: externalEntry.key,
        scaleName: externalEntry.name,
        userName: record.patientName || '',
        gender: record.gender || '',
        age: record.age || '',
        education: patientShape.education || '',
        maritalStatus: patientShape.maritalStatus || '',
        isAnonymous: false,
        answers: [],
        totalScore: score,
        factorScores: {},
        resultLevel: chosenLevel || '外部施测',
        resultDiagnosis:
          level?.diagnosis ||
          `外部施测原始分 ${score} 分${chosenLevel ? `，评定结论：${chosenLevel}` : ''}，请结合外部施测原始报告判断。`,
        resultSuggestion: level?.suggestion || '建议结合外部施测原始报告与临床面谈综合判断。',
        symptomDescription: '外部施测结果录入',
        reliability: null,
        durationMs: 0,
        clinicRecordId: record.id,
      });
      toast.success(`已录入 ${externalEntry.name} 外部施测结果`);
      setExternalEntry(null);
      await loadAssessments(record, true);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      toast.error(axiosErr.response?.data?.error?.message || '外部施测结果录入失败');
    } finally {
      setExternalSaving(false);
    }
  };

  // 删除测评记录：只删除，不进入重新作答，也不跳转测评页面
  const [redoingId, setRedoingId] = useState<string | null>(null);
  const [redoConfirm, setRedoConfirm] = useState<{ id: string; scaleKey: string; staff: boolean } | null>(null);
  const handleRedoAssessment = (resultId: string, _scaleKey: string, _staff: boolean) => {
    if (!record?.id && !id) return;
    setRedoConfirm({ id: resultId, scaleKey: _scaleKey, staff: _staff });
  };
  const confirmRedoAssessment = async () => {
    if (!redoConfirm) return;
    const recordId = id || record?.id;
    if (!recordId) return;
    const { id: resultId } = redoConfirm;
    setRedoConfirm(null);
    setRedoingId(resultId);
    try {
      const deleted = await deleteClinicAssessmentForRedo(resultId, recordId);
      if (!deleted) {
        toast.error('未找到本病历下的该测评记录，可能已被删除');
        return;
      }
      setAssessmentResults((prev) => prev.filter((r) => r.id !== resultId));
      toast.success('测评记录已删除');
    } catch (err) {
      logger.error('删除测评记录失败', err);
      toast.error('删除测评记录失败，请稍后重试');
    } finally {
      setRedoingId(null);
    }
  };

  // 医生签名列表（支持多医生 MDT）
  const displayDoctors = useMemo<string[]>(() => {
    const names = (record?.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    return names.length > 0 ? names : [getCurrentDoctorName('乐可')];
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

  // 预加载医生签名图为 base64 data URL（供 buildPrintHtml 内联使用，避免 iframe srcDoc 下破图）
  useEffect(() => {
    if (!record) return;
    const names = displayDoctors.filter((n) => resolveHasSignature(n));
    if (names.length === 0) {
      setSignatureDataUrls({});
      return;
    }
    let cancelled = false;
    (async () => {
      const result: Record<string, string> = {};
      const loadAsDataUrl = async (url: string): Promise<string> => {
        if (!url) return '';
        if (url.startsWith('data:')) return url;
        try {
          const res = await fetch(url);
          const blob = await res.blob();
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        } catch (e: unknown) {
          logger.warn('签名预加载失败', url, e);
          return url;
        }
      };
      const urls = await Promise.all(
        names.map((name: string) => {
          const sigUrl = resolveSignatureUrl(name);
          return sigUrl ? loadAsDataUrl(sigUrl) : Promise.resolve('');
        }),
      );
      if (cancelled) return;
      names.forEach((name: string, i: number) => {
        result[name] = urls[i];
      });
      setSignatureDataUrls(result);
    })();
    return () => {
      cancelled = true;
    };
  }, [record, displayDoctors, doctorList]);

  // 选择签名医生并写入病历
  const handleSelectDoctorSignature = (doctorName: string): void => {
    if (!record) return;
    const updated: ClinicRecord = {
      ...record,
      doctorName,
      updatedAt: Date.now(),
    };
    saveRecord(updated);
    setRecord(updated);
    setSignatureVisible((prev) => ({
      ...prev,
      [doctorName]: resolveHasSignature(doctorName),
    }));
    setSigSelectorOpen(false);
    setSigSearchQuery('');
    toast.success(`已添加医师签名：${doctorName}`);
  };

  // 清除医师签名
  const handleClearDoctorSignature = (): void => {
    if (!record) return;
    const updated: ClinicRecord = {
      ...record,
      doctorName: '',
      updatedAt: Date.now(),
    };
    saveRecord(updated);
    setRecord(updated);
    setSignatureVisible({});
    setSigSelectorOpen(false);
    toast.success('已清除医师签名');
  };

  // 把他评量表转给患者作答（写入 scaleSelfKeys，转到测评报告待自评 + 二维码）
  const handleToggleScaleToPatient = async (scaleKey: string, toPatient: boolean): Promise<void> => {
    if (!record) return;
    const prev = readScaleSelfKeys(record);
    const next = toPatient
      ? Array.from(new Set([...prev, scaleKey]))
      : prev.filter((k) => k !== scaleKey);
    const updated = applyScaleSelfKeys(record, next);
    updated.updatedAt = Date.now();
    // 先落本地（编辑页/检查单立即生效），再推云端；失败回滚，避免“看着转了、刷新又变回去”
    saveRecord(updated);
    setRecord(updated);
    if (!UUID_REGEX.test(updated.id)) return;
    setScaleSavingKey(scaleKey);
    try {
      await updateClinicRecord(updated.id, { signatureHidden: updated.signatureHidden });
      toast.success(toPatient ? '已转给患者作答，刷新后仍然有效' : '已转回医师/护士评定');
    } catch (e: unknown) {
      logger.error('保存量表评定方式失败', e);
      saveRecord(record);
      setRecord(record);
      toast.error('保存失败，已恢复原状，请检查网络后重试');
    } finally {
      setScaleSavingKey(null);
    }
  };

  // AI 复核：按答题记录逐题重算，核对总分、因子分与等级是否与报告一致
  const handleReviewAssessment = async (result: ClinicAssessmentResult): Promise<void> => {
    setReviewPanel({ open: true, loading: true, title: `复核：${result.scaleName || result.scaleKey}`, body: '正在逐题重算…' });
    const lines: string[] = [];
    try {
      const scale = scales[result.scaleKey || ''] ?? null;
      let full = result;
      let answers = Array.isArray(full.answers)
        ? (full.answers as unknown[]).map((v) => Number(v))
        : [];
      // 列表接口通常不带逐题答案，复核时再取一次详情
      if (answers.length === 0) {
        try {
          const detail = await getAssessment(result.id);
          full = { ...result, ...(detail as unknown as ClinicAssessmentResult) };
          answers = Array.isArray(full.answers)
            ? (full.answers as unknown[]).map((v) => Number(v))
            : [];
        } catch {
          /* 详情取不到就走下面的报错 */
        }
      }
      if (!scale) throw new Error('本地量表库没有这个量表的计分配置，无法重算');
      if (answers.length === 0 || answers.some((n) => Number.isNaN(n))) throw new Error('这份报告没有保存完整答题记录，无法复核');
      const recalc = calculateScore(scale, answers, result.gender);
      const eq = (a?: number | null, b?: number | null) => Math.abs(Number(a ?? 0) - Number(b ?? 0)) < 0.51;
      const mark = (ok: boolean) => (ok ? '✅ 一致' : '❌ 不一致');
      lines.push(`量表：${scale.name}（共 ${answers.length} 题）`);
      lines.push(`报告总分 ${result.totalScore ?? '-'} ｜ 重算总分 ${recalc.totalScore} ${mark(eq(result.totalScore, recalc.totalScore))}`);
      if (result.rawScore != null) {
        lines.push(`报告粗分 ${result.rawScore} ｜ 重算粗分 ${recalc.rawScore} ${mark(eq(result.rawScore, recalc.rawScore))}`);
      } else {
        lines.push(`重算粗分 ${recalc.rawScore}（报告未记录粗分）`);
      }
      const reportFactors = (result.factorScores || {}) as Record<string, number>;
      const factorKeys = new Set([...Object.keys(reportFactors), ...Object.keys(recalc.factorScores || {})]);
      if (factorKeys.size > 0) {
        lines.push('因子分核对：');
        for (const k of factorKeys) {
          const a = reportFactors[k];
          const b = (recalc.factorScores || {})[k];
          lines.push(`  ${k}：报告 ${a ?? '-'} ｜ 重算 ${b ?? '-'} ${mark(eq(a, b))}`);
        }
      }
      lines.push(`报告分级 ${result.resultLevel || '-'} ｜ 重算分级 ${recalc.resultLevel || '-'} ${mark((result.resultLevel || '') === (recalc.resultLevel || ''))}`);
      const allOk = !lines.some((l) => l.includes('❌'));
      lines.push(allOk ? '结论：逐题重算与报告完全一致，分值可信。' : '结论：存在不一致项，请核对量表版本或重算后再出具报告。');

      let aiText = '';
      try {
        const prompt = [
          '你是心理测评质控助手。下面给出同一份量表作答的题目数与选项分值、报告记录值、系统逐题重算值。',
          '请只做核对与解读：1) 判断总分、因子分、分级是否自洽；2) 指出可能存在的不一致及原因；3) 用 100 字内给出临床解读建议。不要编造未给出的数据。',
          `量表：${scale.name}`,
          `题目数：${answers.length}，答案索引：${answers.join(',')}`,
          `报告：总分 ${result.totalScore ?? '-'}，粗分 ${result.rawScore ?? '-'}，分级 ${result.resultLevel || '-'}，因子 ${JSON.stringify(reportFactors)}`,
          `重算：总分 ${recalc.totalScore}，粗分 ${recalc.rawScore}，分级 ${recalc.resultLevel || '-'}，因子 ${JSON.stringify(recalc.factorScores || {})}`,
        ].join('\n');
        aiText = await generateDocText({ docTitle: '心理测评结果复核', patient: null, instruction: prompt, maxTokens: 900 });
      } catch {
        aiText = '';
      }
      setReviewPanel({
        open: true,
        loading: false,
        title: `复核：${scale.name}`,
        body: `${lines.join('\n')}${aiText ? `\n\nAI 解读：\n${aiText}` : ''}`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '复核失败';
      setReviewPanel({ open: true, loading: false, title: `复核：${result.scaleName || result.scaleKey}`, body: msg });
    }
  };

  // 后端 ClinicRecord → 本地 ClinicRecord 格式转换（全字段兜底，避免旧数据字段缺失导致白屏）
const convertApiToLocal = (apiRecordInput: import('@shared/api.interface').ClinicRecord): ClinicRecord => {
    /* 本地库直接返回 snake_case（chief_complaint / physical_exam …），
       先统一成 camelCase，否则整篇病历取不到值、A4 打印只剩表头 */
    const rawObj = (apiRecordInput || {}) as unknown as Record<string, unknown>;
    const camelObj: Record<string, unknown> = {};
    Object.keys(rawObj).forEach((k) => {
      camelObj[k.replace(/_([a-z])/g, (_m, c) => c.toUpperCase())] = rawObj[k];
    });
    const apiRecord = camelObj as unknown as import('@shared/api.interface').ClinicRecord;
/* 体格检查有时被存成一整段纯文本（旧数据/手写文书），这里统一成对象，
       有结构的走结构，纯文本塞进 general，保证打印时正文不会整篇空白 */
    let safeExam: Record<string, unknown> = {};
    const rawExam = apiRecord.physicalExam as unknown;
    if (rawExam && typeof rawExam === 'object') {
      safeExam = rawExam as Record<string, unknown>;
    } else if (typeof rawExam === 'string' && rawExam.trim()) {
      try {
        const parsed = JSON.parse(rawExam);
        safeExam = (parsed && typeof parsed === 'object') ? parsed as Record<string, unknown> : { general: rawExam };
      } catch {
        safeExam = { general: rawExam };
      }
    }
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
        general: typeof safeExam.general === 'string'
          // 只去掉“一般情况：/体格检查：”这类版式标签；生命体征首项“体温：”必须保留
          ? safeExam.general.replace(/^\s*(?:一般情况|体格检查)\s*[：:]\s*/, '')
          : '',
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
        displayName: d.displayName ?? '',
        episodeType: d.episodeType,
        severity: d.severity,
        subtype: d.subtype,
        course: d.course,
        specifiers: Array.isArray(d.specifiers) ? d.specifiers : [],
        isSuspected: d.isSuspected ?? false,
        customName:
          (d.diseaseKey?.startsWith('cust:') || d.diseaseKey?.startsWith('custom-user-') || d.diseaseKey?.startsWith('icd10:') || d.diseaseKey?.startsWith('icd11:')) && d.displayName
            ? d.displayName
            : undefined,
        customIcd10: d.icd10,
      })),
      preliminaryDiagnoses: (() => {
        const raw = (apiRecord as { preliminaryDiagnoses?: unknown }).preliminaryDiagnoses;
        if (!Array.isArray(raw)) return [];
        return raw.map((d: { diseaseKey?: string; displayName?: string; diseaseName?: string; name?: string; customName?: string; icd10?: string; episodeType?: string; isSuspected?: boolean; severity?: string; subtype?: string; course?: string; specifiers?: string[] }) => ({
          diseaseKey: d.diseaseKey ?? '',
          displayName: d.displayName ?? '',
          diseaseName: d.diseaseName ?? '',
          name: d.name ?? '',
          episodeType: d.episodeType,
          severity: d.severity,
          subtype: d.subtype,
          course: d.course,
          specifiers: Array.isArray(d.specifiers) ? d.specifiers : [],
          isSuspected: d.isSuspected ?? false,
          customName:
            (d.diseaseKey?.startsWith('cust:') || d.diseaseKey?.startsWith('custom-user-') || d.diseaseKey?.startsWith('icd10:') || d.diseaseKey?.startsWith('icd11:')) && d.displayName
              ? d.displayName
              : d.customName || undefined,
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
        dosageAmount: (p as { dosageAmount?: string }).dosageAmount ?? '',
        frequency: p.frequency ?? '',
        timing: p.timeOfDay,
        route: p.route,
        usage: (p as { usage?: string }).usage ?? p.route ?? '',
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
          (p as { customName?: string }).customName ||
          (p.drugKey?.startsWith('custom-drug-') && p.drugName
            ? p.drugName
            : undefined),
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
      doctorName: (apiRecord as { doctorName?: string }).doctorName || getCurrentDoctorName('乐可'),
      signatureHidden: (apiRecord as { signatureHidden?: string[] }).signatureHidden ?? [],
      createdAt: apiRecord.createdAt ? new Date(apiRecord.createdAt).getTime() : Date.now(),
    };
  };

  // 构建门诊病历 A4 文档 HTML：复用 clinic-print 统一模板
  // 进入编辑页前把当前病历快照写入会话存储：
  // 即使详情接口偶发失败或本地缓存被清理，编辑页也不会静默跳回挂号页。
  const openEditPage = (query = ''): void => {
    if (!record?.id) {
      toast.error('病历编号缺失，无法进入编辑页');
      return;
    }
    try {
      window.sessionStorage.setItem(
        `clinic:edit-snapshot:${record.id}`,
        JSON.stringify(record),
      );
    } catch {
      /* sessionStorage 不可用时仍按原路径进入 */
    }
    navigate(`/clinic/consult/${record.id}${query}`);
  };

  /* ===== 住院证：在本页直接开具 & 查看本病历的全部住院证 ===== */
  const openCertDialog = (): void => {
    if (!record) return;
    const diagnosisText = (record.diagnoses || [])
      .map((d) => String(d?.displayName || d?.customName || '').trim())
      .filter(Boolean)
      .join('；');
    /* 病历里的 department 可能是内部编码（psycho-psychology），展示与开证都必须用中文科室名 */
    const deptLabel = getClinicDepartmentDisplay(record.department, record.departments) || record.department || '';
    const deptLeaf = String(deptLabel || '').split('·').filter(Boolean).pop() || '';
    setCertForm({
      patientName: record.patientName || '',
      patientGender: record.gender || '',
      patientAge: String(record.age ?? ''),
      contactPhone: record.phone || '',
      contactPerson: '',
      contactPersonPhone: '',
      appointmentDepartment: deptLeaf,
      appointmentWard: '',
      preliminaryDiagnosis: diagnosisText,
      prescribingDoctorName: getCurrentDoctorName() || record.doctorName || '',
      depositAmount: '2000',
      outpatientDate: (record.visitDate || '').split(' ')[0] || new Date().toISOString().split('T')[0],
      condition: '普通',
      isDaycare: '否',
      applyDepartment: deptLeaf,
      greenChannel: '否',
    });
    setCertDialogOpen(true);
  };

  const submitCert = async (): Promise<void> => {
    if (!record || certSubmitting) return;
    const required: Array<[keyof typeof certForm, string]> = [
      ['patientName', '患者姓名'],
      ['patientGender', '性别'],
      ['patientAge', '年龄'],
      ['appointmentDepartment', '预约科室'],
      ['appointmentWard', '预约病区'],
      ['preliminaryDiagnosis', '初步诊断'],
      ['prescribingDoctorName', '开证医师'],
    ];
    const missing = required.filter(([key]) => !String(certForm[key] || '').trim()).map(([, label]) => label);
    if (missing.length) {
      toast.error(`请填写：${missing.join('、')}`);
      return;
    }
    setCertSubmitting(true);
    const leaf = (v?: string): string => String(v || '').split('·').filter(Boolean).pop() || '';
    try {
      const result = await createHospitalCertificate({
        clinicRecordId: record.id,
        patientName: certForm.patientName,
        patientGender: certForm.patientGender || undefined,
        patientAge: certForm.patientAge || undefined,
        contactPhone: certForm.contactPhone || undefined,
        contactPerson: certForm.contactPerson || undefined,
        contactPersonPhone: certForm.contactPersonPhone || undefined,
        preliminaryDiagnosis: certForm.preliminaryDiagnosis || undefined,
        appointmentDepartment: leaf(certForm.appointmentDepartment) || undefined,
        appointmentWard: leaf(certForm.appointmentWard) || undefined,
        outpatientDate: certForm.outpatientDate || (record.visitDate || '').split(' ')[0] || new Date().toISOString().split('T')[0],
        condition: certForm.condition === '紧急' ? 'urgent' : 'normal',
        isDaycare: certForm.isDaycare === '是',
        greenChannel: certForm.greenChannel === '是',
        depositAmount: Number(certForm.depositAmount) || 0,
        applyDepartment: leaf(certForm.applyDepartment || certForm.appointmentDepartment) || undefined,
        prescribingDoctorName: certForm.prescribingDoctorName || undefined,
      });
      const regNo = result.registrationNo || `ZZ${String(result.id || '').slice(-8).toUpperCase()}`;
      toast.success(`住院证已开具\n登记号：${regNo}`);
      setCertDialogOpen(false);
      setCertViewing({ ...result, registrationNo: regNo });
      void loadCertList();
    } catch (err) {
      logger.error('开具住院证失败', err);
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      toast.error(msg ? `开具住院证失败：${msg}` : '开具住院证失败，请重试');
    } finally {
      setCertSubmitting(false);
    }
  };

  const handlePrintCert = async (): Promise<void> => {
    if (!certViewing) return;
    try {
      const [{ default: CertPrint }, { renderToStaticMarkup }] = await Promise.all([
        import('@client/src/components/HospitalCertificatePrint'),
        import('react-dom/server'),
      ]);
      const printData = { ...certViewing };
      if (printData.doctorSignature && !printData.doctorSignature.startsWith('data:') && !printData.doctorSignature.startsWith('http')) {
        printData.doctorSignature = new URL(printData.doctorSignature, window.location.href).href;
      }
      const html = renderToStaticMarkup(
        <html>
          <head>
            <meta charSet="UTF-8" />
            <title>住院证 - {resolveCertificateRegNo(certViewing)}</title>
            <style>{`
              @page { size: A4; margin: 20mm; }
              html, body { margin: 0; padding: 0; background: #fff; }
              * { box-sizing: border-box; }
              /* 打印时纸张宽度必须等于 A4 扣除页边距后的可打印宽度，否则会左右溢出被裁切 */
              #admission-cert-paper { width: 170mm !important; min-height: 257mm !important; padding: 0 !important; margin: 0 auto !important; }
            `}</style>
          </head>
          <body>
            <CertPrint data={printData} stamped />
          </body>
        </html>,
      );
      openPrintWindow(`<!DOCTYPE html>${html}`, `住院证 - ${resolveCertificateRegNo(certViewing)}`);
    } catch (err) {
      logger.error('打印住院证失败', err);
      toast.error('打印住院证失败');
    }
  };

  const handleExportCertImage = async (): Promise<void> => {
    const node = certPrintRef.current;
    if (!node || !certViewing) return;
    const prevZoom = node.style.zoom;
    const prevWidth = node.style.width;
    try {
      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      node.style.zoom = '1';
      node.style.width = '794px';
      await exportA4PagedImages(node, { fileName: `住院证_${resolveCertificateRegNo(certViewing)}` });
      toast.success('图片已导出');
    } catch (err) {
      logger.error('导出住院证图片失败', err);
      toast.error('导出住院证图片失败');
    } finally {
      node.style.zoom = prevZoom;
      node.style.width = prevWidth;
    }
  };

  const loadCertList = async (): Promise<void> => {
    if (!record?.id) return;
    setCertListLoading(true);
    try {
      const res = await listHospitalCertificatesByClinic(record.id);
      const rows = res.items || [];
      /* 老数据可能没落 clinicRecordId：按同姓名补进来，保证医生能看到自己开过的证 */
      const nameKey = String(record.patientName || '').replace(/\s+/g, '');
      let filtered = rows.filter((row) => {
        const cid = String((row as { clinicRecordId?: string }).clinicRecordId || '');
        if (cid) return cid === String(record.id);
        return String(row.patientName || '').replace(/\s+/g, '') === nameKey;
      });
      if (filtered.length === 0 && nameKey) {
        try {
          const fallback = await listHospitalCertificates({ page: 1, pageSize: 200, patientName: record.patientName });
          filtered = (fallback.items || []).filter((row) => {
            const cid = String((row as { clinicRecordId?: string }).clinicRecordId || '');
            if (cid && cid !== String(record.id)) return false;
            return String(row.patientName || '').replace(/\s+/g, '') === nameKey;
          });
        } catch {
          /* 兜底查询失败不阻断主流程 */
        }
      }
      const sorted = [...filtered].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      setCertList(sorted);
      if (sorted.length > 0) setCertViewing(sorted[0]);
    } catch (err) {
      logger.warn('加载本病历住院证失败', err);
      setCertList([]);
    } finally {
      setCertListLoading(false);
    }
  };

  const openCertList = (): void => {
    setCertListOpen(true);
    void loadCertList();
  };

  const buildPrintHtml = (): string => {    if (!record) return '<!DOCTYPE html><html><body></body></html>';
    const emblemDataUrl = NAILONG_EMBLEM_DATA_URL;
    return buildClinicPrintHtml(
      record as unknown as SharedClinicRecord,
      assessmentResults,
      signatureVisible,
      signatureDataUrls,
      { autoPrint: false, emblemDataUrl, stamped: recordStamped, customDiagnoses },
    );
  };

  // 打印病历：打开独立打印窗口，完全不受原页面 CSS 影响
  const handlePrint = () => {
    if (!record) return;
    const html = buildPrintHtml();
    openPrintWindow(html, `门诊病历 - ${record.patientName || ''}`);
  };

   const handleExportImage = async (): Promise<void> => {
    setExporting(true);
    setExportError(null);
    try {
      const fullHtml = buildPrintHtml();
      const patientName = record.patientName || '';

      await exportHtmlAsA4Images(fullHtml, {
        fileName: `门诊病历记录_${patientName || '患者'}`,
        onNodeReady: async (node: HTMLElement) => {
          // 签名图预加载为 dataURL 并替换 src，避免 html-to-image 跨域/加载失败
          const sigImgs = node.querySelectorAll<HTMLImageElement>('img[alt$="签名"]');
          const sigNames: string[] = [];
          sigImgs.forEach((img: HTMLImageElement) => {
            const name = img.alt.match(/^(.+?)\s+签名$/)?.[1];
            if (name) sigNames.push(name);
          });
          if (sigNames.length > 0) {
            await preloadSignatures(sigNames);
            sigImgs.forEach((img: HTMLImageElement) => {
              const name = img.alt.match(/^(.+?)\s+签名$/)?.[1];
              if (name) {
                const dataUrl = getSignatureDataUrl(name);
                if (dataUrl) img.src = dataUrl;
              }
            });
          }
        },
      });
    } catch (e: unknown) {
      logger.error('导出图片失败', e);
      const msg = e instanceof Error ? e.message : '导出图片失败，请稍后重试';
      setExportError(msg);
      toast.error(msg);
    } finally {
      setExporting(false);
    }
  };

  // 心理量表检查单：与门诊编辑页同一版式（开单凭条 + 待测二维码）
  const buildScaleOrderForRecord = (): ScaleOrderRow[] => {
    if (!record) return [];
    const withScales = record as ClinicRecord & { auxiliaryExamScales?: string[] };
    const rawText = record.auxiliaryExam || '';
    const decoded = decodeAuxExamScalesFromText(rawText).scaleKeys;
    const keys = withScales.auxiliaryExamScales?.length
      ? withScales.auxiliaryExamScales
      : (decoded.length ? decoded : extractScaleKeysFromText(rawText));
    const doneKeys = new Set(assessmentResults.map((r) => (r.scaleKey || '').toLowerCase()).filter(Boolean));
    const doneNames = new Set(assessmentResults.map((r) => (r.scaleName || '').trim()).filter(Boolean));
    const selfOverrideKeys = new Set(readScaleSelfKeys(record));
    const seen = new Set<string>();
    const rows: ScaleOrderRow[] = [];
    for (const key of keys) {
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const scale = scales[key] ?? SCALE_LIST_FOR_EXAM.find((s) => s.key === key);
      if (!scale) continue;
      const assessor = (scale as { assessor?: string }).assessor ?? getScaleAssessor(scale.name);
      rows.push({
        key,
        name: scale.name,
        done: doneKeys.has(key.toLowerCase()) || doneNames.has(String(scale.name || '').trim()),
        external: Boolean((scale as { noQuestions?: boolean }).noQuestions),
        self: selfOverrideKeys.has(key) || assessor === 'self',
        // 他评量表被「转患者作答」：状态用「待患者作答」，和真正的自评量表区分
        converted: selfOverrideKeys.has(key) && assessor !== 'self',
      });
    }
    return rows;
  };

  // 检查单右上角计数：共几项、其中几项等患者自评
  const scaleOrderSummary = useMemo(() => {
    const rows = record ? buildScaleOrderForRecord() : [];
    return {
      total: rows.length,
      pending: rows.filter((r) => !r.done && !r.external && r.self).length,
      // 待医师/护士评定的项：这类项不能扫码给患者做，医生需要自己点开录入，单独提示。
      doctorPending: rows.filter((r) => !r.done && !r.external && !r.self).length,
      // 其中原本是他评、被医生转成患者作答的项，计数文案要说明，避免和纯自评混在一起。
      convertedPending: rows.filter((r) => !r.done && !r.external && r.self && r.converted).length,
    };
  }, [record, assessmentResults]);

  // 打印/预览前先拉一次最新病历，避免页面里的 record 是旧快照（诊断刚改过但没刷新）
  const fetchFreshRecord = async (): Promise<SharedClinicRecord | null> => {
    if (!record) return null;
    try {
      const fresh = await getClinicRecord(record.id);
      if (fresh) {
        // 诊断等内容用服务端最新，但签名医师以本地已选为准（选择签名医生可能还没回写服务端）
        return { ...(fresh as SharedClinicRecord), doctorName: record.doctorName || (fresh as SharedClinicRecord).doctorName } as SharedClinicRecord;
      }
    } catch (e: unknown) {
      logger.warn('打印前刷新病历失败，使用当前页面数据', e);
    }
    return record;
  };

  const buildScaleOrderOptionsForRecord = (rec: SharedClinicRecord | null = record) => {
    if (!rec) return null;
    return {
      rows: buildScaleOrderForRecord(),
      patientName: rec.patientName || '',
      gender: rec.gender || '',
      age: rec.age || '',
      department: getClinicDepartmentDisplay(rec.department, rec.departments),
      recordNo: rec.recordNo || '',
      visitDate: rec.visitDate || new Date().toLocaleDateString('zh-CN'),
      clinicRecordId: id || rec.id,
      hospitalName,
      hospitalEnName,
      diagnosis: buildDiagnosisText(rec.diagnoses) || buildDiagnosisText(rec.preliminaryImpressions),
      summary: buildClinicSummary(rec),
      exam: stripAuxScaleAnnotations(rec.auxiliaryExam || ''),
      doctorNames: (rec.doctorName || '').split(/[,，、]/).filter((n: string) => n && n !== '未设置'),
      signatureFor: (name: string) => signatureMap[name] || getDoctorSignature(name),
    };
  };

  const buildScaleOrderHtmlForRecord = (rec: SharedClinicRecord | null = record): string => {
    const opts = buildScaleOrderOptionsForRecord(rec);
    return opts ? buildScaleOrderHtml(opts) : '<!DOCTYPE html><html><body></body></html>';
  };

  const handlePreviewScaleOrder = async (): Promise<void> => {
    try {
      const fresh = await fetchFreshRecord();
      if (fresh) setRecord(fresh);
      setScaleOrderPreview(buildScaleOrderHtmlForRecord(fresh));
    } catch (e: unknown) {
      logger.error('量表检查单预览生成失败', e);
      toast.error(`量表检查单加载失败：${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handlePrintScaleOrder = async (): Promise<void> => {
    if (!record) return;
    const fresh = await fetchFreshRecord();
    if (fresh) setRecord(fresh);
    openPrintWindow(
      buildScaleOrderHtmlForRecord(fresh),
      `心理量表检查单 - ${(fresh || record).patientName || ''}`,
    );
  };

  const handleExportScaleOrderImage = async (): Promise<void> => {
    if (!record) return;
    setScaleExporting(true);
    try {
      const fresh = await fetchFreshRecord();
      await exportHtmlAsA4Images(buildScaleOrderHtmlForRecord(fresh), {
        fileName: `心理量表检查单_${(fresh || record).patientName || '患者'}`,
        // 多页合并成一张长图，只触发一次下载；避免浏览器拦截连续多文件下载导致没有保存窗口
        mergeToLongImage: true,
        // 优先弹系统文件夹选择框，超过 2 页也逐页写入所选目录，不会被浏览器拦截
        saveToDirectory: true,
        onNodeReady: async (node: HTMLElement) => {
          const sigImgs = node.querySelectorAll<HTMLImageElement>('img[alt$="签名"]');
          const sigNames: string[] = [];
          sigImgs.forEach((img: HTMLImageElement) => {
            const name = img.alt.match(/^(.+?)\s+签名$/)?.[1];
            if (name) sigNames.push(name);
          });
          if (sigNames.length > 0) {
            await preloadSignatures(sigNames);
            sigImgs.forEach((img: HTMLImageElement) => {
              const name = img.alt.match(/^(.+?)\s+签名$/)?.[1];
              if (name) {
                const dataUrl = getSignatureDataUrl(name);
                if (dataUrl) img.src = dataUrl;
              }
            });
          }
        },
      });
      toast.success('量表检查单已导出');
    } catch (e: unknown) {
      logger.error('导出量表检查单失败', e);
      toast.error('导出量表检查单失败，请稍后重试');
    } finally {
      setScaleExporting(false);
    }
  };

  // ===== 门诊处方笺：查看 / 打印 / 导出图片（三态同一份 HTML） =====
  /** 处方笺页脚默认药师签署人（按样张：审核\调配人、核对\发药人 同为黄昕柔） */
const RX_PHARMACY_SIGNER = '黄昕柔';
/** 核对\发药人默认签署人（奶蛙手写真迹） */
const RX_CHECK_SIGNER = '奶蛙';

  const buildRxDrugList = (rec: SharedClinicRecord | null): PrescriptionDrug[] => {
    if (!rec) return [];
    const raw = (rec as unknown as { prescriptions?: unknown }).prescriptions;
    const list = Array.isArray(raw) ? (raw as Record<string, unknown>[]) : [];
    const drugs: PrescriptionDrug[] = [];
    list.forEach((item) => {
      const rawName = String(item.drugName ?? item.customName ?? item.name ?? '').trim();
      if (!rawName) return;
      // 处方笺要印全称：草酸艾司西酞普兰片（不是「艾司西酞普兰」）
      const name = getDrugFullName(String(item.drugKey ?? ''), rawName) || rawName;
      const formCn = toChineseForm(String(item.form ?? '').trim());
      let spec = String(item.specLabel ?? item.specification ?? item.spec ?? '').trim();
      let manufacturer = String(item.manufacturer ?? '').trim();
      // 自定义药多半只填了药名：按药名回查药库补齐规格与厂家，
      // 否则处方笺上这一味只有药名、规格行整行空白
      if (!spec || !manufacturer) {
        const libIndex = getRxDrugLibIndex();
        const lib = libIndex.get(name) || libIndex.get(rawName);
        if (lib) {
          if (!spec) spec = lib.spec || '';
          if (!manufacturer) manufacturer = lib.manufacturer || '';
        }
      }
      const quantityNumber = Number(item.quantity ?? 0);
      const countMatch = spec.match(/\*\s*(\d+(?:\.\d+)?)/);
      // 「1盒[28片]」里的内装量：规格 10mg*28片、剂型「片剂」→ 28片
      const specCount = countMatch && /(片|胶囊|粒|袋|支|丸)/.test(formCn)
        ? `${countMatch[1]}${(formCn.match(/(片|胶囊|粒|袋|支|丸)/) || ['片'])[0]}`
        : '';
      const usage = String(item.usage ?? '').trim();
      // 商品名：优先取显式字段，其次从「灵北 来士普」这类「厂家 商品名」拆末段
      let brandName = String(item.brandName ?? '').trim();
      if (!brandName && manufacturer) {
        const segments = manufacturer.split(/\s+/).filter(Boolean);
        const tail = segments.length > 1 ? segments[segments.length - 1] : '';
        if (tail && /[\u4e00-\u9fa5]/.test(tail) && tail.length <= 6 && !/制药|药业|集团|公司|厂/.test(tail)) {
          brandName = tail;
        }
      }
      drugs.push({
        name,
        form: formCn,
        spec,
        brandName,
        manufacturer,
        quantity: Number.isFinite(quantityNumber) && quantityNumber > 0 ? String(quantityNumber) : '',
        unit: String(item.quantityUnit ?? '').trim() || '盒',
        specCount,
        route: String(item.route ?? '').trim() || usage,
        dosageAmount: String(item.dosageAmount ?? item.dosage ?? '').trim(),
        frequency: toChineseFrequency(String(item.frequency ?? '').trim()),
        // 样张每味药下方都有「注：过敏者禁用」，病历未填备注时按样张兜底
        note: String(item.remark ?? item.note ?? '').trim() || '过敏者禁用',
      });
    });
    return drugs;
  };

  const buildRxTotal = (doctorDrugs: PrescriptionDrug[]): number | null => {
    if (doctorDrugs.length === 0) return null;
    let total = 0;
    doctorDrugs.forEach((drug) => {
      const qty = Number(drug.quantity || 1) || 1;
      total += resolveOrderPrice(drug.name, '药品') * qty;
    });
    return total > 0 ? Math.round(total * 100) / 100 : null;
  };

  const buildPrescriptionHtmlForRecord = (rec: SharedClinicRecord | null = record): string => {
    if (!rec) return '<!DOCTYPE html><html><body></body></html>';
    const drugs = buildRxDrugList(rec);
    const doctorNames = String(rec.doctorName || '').split(/[,，、]/).filter((n) => n && n !== '未设置');
    const doctorName = doctorNames[0] || '乐可';
    return buildPrescriptionSheetHtml({
      hospitalName,
      hospitalEnName,
      patientName: rec.patientName || '',
      gender: rec.gender || '',
      age: rec.age || '',
      department: getClinicDepartmentDisplay(rec.department, rec.departments),
      regNo: rec.outpatientNo || rec.recordNo || '',
      diagnosis: buildDiagnosisText(rec.diagnoses) || buildDiagnosisText(rec.preliminaryImpressions),
      drugs,
      totalPrice: buildRxTotal(drugs),
      doctorName,
      doctorSignature: signatureMap[doctorName] || getDoctorSignature(doctorName),
      // 样张口径：审核\调配人 默认黄昕柔，核对\发药人 默认奶蛙
      dispenserName: RX_PHARMACY_SIGNER,
      dispenserSignature: signatureMap[RX_PHARMACY_SIGNER] || getDoctorSignature(RX_PHARMACY_SIGNER),
      checkerName: RX_CHECK_SIGNER,
      checkerSignature: signatureMap[RX_CHECK_SIGNER] || getDoctorSignature(RX_CHECK_SIGNER),
      prescriptionNo: (String(rec.outpatientNo || rec.recordNo || rec.id || '').replace(/\D/g, '') || Date.now().toString()).slice(-13).padStart(13, '0'),
    });
  };

  const handlePreviewPrescription = async (): Promise<void> => {
    try {
      const fresh = await fetchFreshRecord();
      if (fresh) setRecord(fresh);
      setRxPreview(buildPrescriptionHtmlForRecord(fresh));
    } catch (e: unknown) {
      logger.error('处方笺预览生成失败', e);
      toast.error(`处方笺加载失败：${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handlePrintPrescription = async (): Promise<void> => {
    if (!record) return;
    const fresh = await fetchFreshRecord();
    if (fresh) setRecord(fresh);
    openPrintWindow(buildPrescriptionHtmlForRecord(fresh), `门诊处方笺 - ${(fresh || record).patientName || ''}`);
  };

  const handleExportPrescriptionImage = async (): Promise<void> => {
    if (!record) return;
    setRxExporting(true);
    try {
      const fresh = await fetchFreshRecord();
      await exportHtmlAsA4Images(buildPrescriptionHtmlForRecord(fresh), {
        fileName: `门诊处方笺_${(fresh || record).patientName || '患者'}`,
        mergeToLongImage: true,
        saveToDirectory: true,
        onNodeReady: async (node: HTMLElement) => {
          const sigImgs = node.querySelectorAll<HTMLImageElement>('img[alt$="签名"]');
          const sigNames: string[] = [];
          sigImgs.forEach((img: HTMLImageElement) => {
            const name = img.alt.match(/^(.+?)\s+签名$/)?.[1];
            if (name) sigNames.push(name);
          });
          if (sigNames.length > 0) {
            await preloadSignatures(sigNames);
            sigImgs.forEach((img: HTMLImageElement) => {
              const name = img.alt.match(/^(.+?)\s+签名$/)?.[1];
              if (name) {
                const dataUrl = getSignatureDataUrl(name);
                if (dataUrl) img.src = dataUrl;
              }
            });
          }
        },
      });
      toast.success('处方笺已导出');
    } catch (e: unknown) {
      logger.error('导出处方笺失败', e);
      toast.error('导出处方笺失败，请稍后重试');
    } finally {
      setRxExporting(false);
    }
  };

  const buildScaleOrderMailHtml = async (): Promise<string> => {
    if (!record) return '';
    const fresh = await fetchFreshRecord().catch(() => null);
    const rec = fresh || record;
    const opts = buildScaleOrderOptionsForRecord(rec);
    if (!opts) return '';
    let qrDataUrl = '';
    try {
      qrDataUrl = scaleMailQrRef.current?.toDataURL('image/png') || '';
    } catch {
      qrDataUrl = '';
    }
    return buildScaleOrderMailHtmlShared({ ...opts, qrDataUrl, assessmentUrl: getScaleOrderAssessmentUrl(opts) });
  };
  const openScaleMail = async (): Promise<void> => {
    if (!record) return;
    setScaleMailQrUrl('');
    setScaleMailOpen(true);
    const fresh = await fetchFreshRecord().catch(() => null);
    const opts = buildScaleOrderOptionsForRecord(fresh || record);
    if (opts) setScaleMailQrUrl(getScaleOrderAssessmentUrl(opts));
    const key = record.outpatientNo || record.recordNo || record.id;
    const saved = await getPatientEmailByKey(key).catch(() => '');
    setScaleMailTo(saved);
  };
  const handleSendScaleMail = async (): Promise<void> => {
    if (!record) return;
    const to = scaleMailTo.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      toast.error('请输入正确的患者邮箱');
      return;
    }
    setScaleMailBusy(true);
    try {
      const html = await buildScaleOrderMailHtml();
      const key = record.outpatientNo || record.recordNo || record.id;
      const res = await sendScaleOrderEmail({
        recipientEmail: to,
        subject: `【心理量表检查单】${record.patientName || '患者'} - ${record.visitDate || ''}`.trim(),
        html,
        patientKey: key,
        patientName: record.patientName,
        gender: record.gender,
        age: String(record.age ?? ''),
        phone: record.phone,
      });
      if (!res.success) {
        toast.error(res.error || '发送失败');
        return;
      }
      await upsertPatientEmail({
        patientKey: key,
        name: record.patientName,
        patientName: record.patientName,
        email: to,
      }).catch(() => undefined);
      toast.success(`检查单已发送至 ${to}`);
      setScaleMailOpen(false);
    } catch (e) {
      logger.error('发送检查单失败', e);
      toast.error(`发送失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setScaleMailBusy(false);
    }
  };

  // 构建心理测评报告单 HTML：汇总本患者已完成的各量表结果
  const buildAssessmentReportHtml = (): string => {
    if (!record) return '<!DOCTYPE html><html><body></body></html>';
    const hName = hospitalName || '奶龙国奶蛙市第一人民医院';
    const hEn = hospitalEnName || "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";
    const deptName = getClinicDepartmentDisplay(record.department, record.departments);
    const visitDateStr = record.visitDate || new Date().toLocaleDateString('zh-CN');

    const rowParts: string[] = [];
    assessmentResults.forEach((r, idx) => {
      const time = r.createdAt
        ? new Date(r.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        : '-';
      rowParts.push(
        `<tr>
          <td style="text-align:center;width:3em;">${idx + 1}</td>
          <td>${escapeHtml(r.scaleName)}</td>
          <td style="text-align:center;width:6em;">${escapeHtml(r.totalScore ?? '-')}</td>
          <td style="text-align:center;width:7em;">${escapeHtml(r.resultLevel || '-')}</td>
          <td style="text-align:center;width:7em;">${escapeHtml(time)}</td>
        </tr>`,
      );
    });
    const bodyRows = rowParts.length > 0
      ? rowParts.join('')
      : '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:16px 0;">暂无可打印的测评结果</td></tr>';

    const doctorNames = (record.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    const doctorSigHtml = doctorNames.length > 0
      ? doctorNames.map((name) => {
          const sigUrl = getSignatureDataUrl(name);
          return `<span class="print-sign-person" style="display:inline-flex;align-items:flex-end;gap:3px;flex-wrap:nowrap;"><span class="print-sign-name" style="font-size:14px;color:#1a202c;padding-bottom:2px;display:inline-block;white-space:nowrap;">${escapeHtml(name)}</span>${sigUrl ? `<img src="${escapeHtml(sigUrl)}" class="print-sign-img" alt="${escapeHtml(name)} 签名" style="height:38px;width:auto;max-width:150px;object-fit:contain;vertical-align:bottom;" />` : ''}</span>`;
        }).join('')
      : '-';

    return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>心理测评报告单</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  /* 院徽与医院名整体水平居中，院徽与中英文名称组合垂直十字对齐 */
  .print-header { display: flex; align-items: center; justify-content: center; width: 100%; }
  .print-logo-wrap { display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; }
  .print-logo { width: 62px; height: 62px; flex: 0 0 auto; border-radius: 50%; object-fit: contain; }
  .print-hospital-text { display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1a365d; line-height: 1.2; text-align: center; white-space: nowrap; }
  .print-hospital-en { font-size: 10px; color: #64748b; margin-top: 2px; font-family: Georgia, serif; text-align: center; white-space: nowrap; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 14px 0 24px 0; letter-spacing: 0.2em; }
  .print-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px 16px; font-size: 13px; margin-bottom: 16px; }
  .print-info-item { display: flex; }
  .print-info-label { color: #64748b; flex-shrink: 0; }
  .print-info-value { color: #1a202c; flex: 1; }
  .scale-table { width: 100%; border-collapse: collapse; font-size: 14px; }
  .scale-table th, .scale-table td { border: 1px solid #cbd5e0; padding: 8px 10px; }
  .scale-table th { background: #edf2f7; font-weight: bold; color: #1e293b; }
  .print-sign-area { margin-top: 32px; padding-top: 16px; position: relative; overflow: visible; }
  .print-sign-block { display: flex; align-items: flex-end; }
  .print-sign-label { font-size: 14px; color: #1a202c; flex: 0 0 auto; margin-right: 8px; padding-bottom: 4px; }
  .print-sign-doctors { flex: 1 1 auto; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: flex-end; gap: 6px; min-height: 42px; }
  .print-sign-person { display: inline-flex; align-items: flex-end; gap: 3px; }
  .print-sign-img { height: 38px; max-width: 150px; object-fit: contain; vertical-align: bottom; }
  .print-sign-name { font-size: 14px; color: #1a202c; padding-bottom: 2px; }
  .print-date { text-align: right; font-size: 13px; color: #475569; margin-top: 8px; padding-right: 11px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${NAILONG_EMBLEM_DATA_URL}" class="print-logo" alt="院徽" />
      <div class="print-hospital-text">
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
  </div>
  <h1 class="print-title">心理测评报告单</h1>
  <div class="print-info-grid">
    <div class="print-info-item"><span class="print-info-label">姓&#12288;&#12288;名：</span><span class="print-info-value">${escapeHtml(record.patientName || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">性&#12288;&#12288;别：</span><span class="print-info-value">${escapeHtml(record.gender || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">年&#12288;&#12288;龄：</span><span class="print-info-value">${escapeHtml(record.age || '')}岁</span></div>
    <div class="print-info-item"><span class="print-info-label">科&#12288;&#12288;室：</span><span class="print-info-value">${escapeHtml(deptName)}</span></div>
    <div class="print-info-item"><span class="print-info-label">病历号：</span><span class="print-info-value">${escapeHtml(record.recordNo || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">就诊日期：</span><span class="print-info-value">${escapeHtml(visitDateStr)}</span></div>
  </div>
  <table class="scale-table">
    <thead><tr><th>序号</th><th>量表名称</th><th>标准分</th><th>评定结果</th><th>测评时间</th></tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">医师签名：</div>
      <div class="print-sign-doctors">${doctorSigHtml}</div>
    </div>
    <div class="print-date">就诊日期：${escapeHtml(visitDateStr)}</div>
  </div>
</body></html>`;
  };

  // 打印心理测评报告单
  const handlePrintAssessmentReport = async (): Promise<void> => {
    if (!record || assessmentResults.length === 0) {
      toast.error('暂无可打印的测评单');
      return;
    }
    const doctorNames = (record.doctorName || '').split(/[,，、]/).filter((n) => n && n !== '未设置');
    await preloadSignatures(doctorNames);
    openPrintWindow(buildAssessmentReportHtml(), `心理测评报告单 - ${record.patientName || ''}`);
  };

  // 导出心理测评报告单图片
  const handleExportAssessmentReportImage = async (): Promise<void> => {
    if (!record || assessmentResults.length === 0) {
      toast.error('暂无可导出的测评单');
      return;
    }
    setExporting(true);
    setExportError(null);
    try {
      const doctorNames = (record.doctorName || '').split(/[,，、]/).filter((n) => n && n !== '未设置');
      await preloadSignatures(doctorNames);
      await exportHtmlAsA4Images(buildAssessmentReportHtml(), {
        fileName: `心理测评报告单_${record.patientName || '患者'}`,
      });
    } catch (e: unknown) {
      logger.error('导出测评单图片失败', e);
      const msg = e instanceof Error ? e.message : '导出图片失败，请稍后重试';
      setExportError(msg);
      toast.error(msg);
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


  const recordDeptText = getClinicDepartmentDisplay(record?.department || '', record?.departments);
  const recordVisitDateText = (record?.visitDate || '').slice(0, 10).replace(/-/g, '.');
  const recordCreatedText = record?.createdAt
    ? new Date(record.createdAt).toLocaleString('zh-CN', {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
      })
    : '—';
  const recordTreatmentCount = (record?.treatmentPlan || []).filter(
    (t) => t.key !== 'psychological-assessment',
  ).length;
  const recordPrescriptionCount = (record?.prescriptions || []).length;
  const recordDiagnosisCount =
    (record?.diagnoses || []).length + (record?.preliminaryDiagnoses || []).length;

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
      <div className="min-h-screen print:bg-white" style={{ background: 'linear-gradient(180deg,#e4effa 0,#edf4fb 300px,#f4f8fc 100%)' }}>
       {/* 顶部操作栏（打印时隐藏） */}
       <div className="text-white sticky top-0 z-20 print:hidden" style={{ background: 'linear-gradient(135deg,#173f63,#1f4e79 55%,#2b6cb0)', boxShadow: '0 2px 10px rgba(15,42,68,.18)' }}>
         <div className="mx-auto px-4 md:px-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2" style={{ maxWidth: 1230, minHeight: 60 }}>
            <div className="flex items-center gap-3 min-w-0">
               <Link
                 to="/clinic"
                 className="text-white/70 hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 transition-colors"
                 style={{ fontSize: 12 }}
               >
                 <ArrowLeft className="w-4 h-4" />
                 返回模拟门诊挂号处
               </Link>
              {locationState?.fromPendingLink && (
                <a
                  href={`${window.location.pathname.split('/clinic/')[0]}/admin/clinic/pending-assessments`}
                  className="text-white/70 hover:text-white inline-flex items-center gap-1 whitespace-nowrap flex-shrink-0 transition-colors"
                  style={{ fontSize: 12 }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  待关联报告
                </a>
              )}
              <span style={{ width: 1, height: 24, background: 'rgba(255,255,255,.22)' }} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold whitespace-nowrap" style={{ fontSize: 15 }}>门诊病历</span>
                  <span className="rounded-full whitespace-nowrap" style={{ fontSize: 10, padding: '1px 7px', background: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,255,255,.18)' }}>
                    已保存
                  </span>
                </div>
                <div className="truncate" style={{ fontSize: 11, color: 'rgba(255,255,255,.6)', marginTop: 1 }}>
                  病历号 {record.recordNo}
                  {record.patientName ? ` · ${record.patientName}` : ''}
                </div>
              </div>
           </div>
            <div className="flex flex-col items-end gap-1 min-w-0 justify-end">
               <div className="flex flex-wrap items-center gap-1.5 w-full justify-end">
                 <button
                  onClick={() => setSigSelectorOpen(true)}
                  className="inline-flex items-center gap-1 text-white/90 border border-white/25 rounded-[3px] hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap flex-shrink-0"
                  style={{ height: 32, padding: '0 11px', fontSize: 12 }}
                >
                  <UserPen className="w-3.5 h-3.5" />
                  选择签名医生
                </button>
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
                  className="inline-flex items-center gap-1 text-white/90 border border-white/25 rounded-[3px] hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap flex-shrink-0"
                  style={{ height: 32, padding: '0 11px', fontSize: 12 }}
                >
                  {displayDoctors.every((n: string) => signatureVisible[n])
                    ? '取消全部签名'
                    : '全部签名'}
                </button>
                 <button
                  onClick={() => openEditPage()}
                   className="inline-flex items-center gap-1 text-white/90 border border-white/25 rounded-[3px] hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap flex-shrink-0"
                   style={{ height: 32, padding: '0 11px', fontSize: 12 }}
                >
                   <Edit3 className="w-3.5 h-3.5" />
                  编辑
                </button>
                <button
                  onClick={() => setRecordStamped(!recordStamped)}
                  className="flex items-center gap-1 text-white rounded-[3px] transition-colors flex-shrink-0"
                  style={{
                    height: 32,
                    padding: '0 11px',
                    fontSize: 12,
                    background: recordStamped ? '#2f855a' : 'rgba(255,255,255,.1)',
                    border: recordStamped ? '1px solid #68d391' : '1px solid rgba(255,255,255,.25)',
                  }}
                  aria-label={recordStamped ? '取消盖章' : '加盖院章'}
                >
                  <Stamp className="w-3.5 h-3.5" />
                  {recordStamped ? '已盖章' : '盖章'}
                </button>
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1 text-white/90 border border-white/25 rounded-[3px] hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap flex-shrink-0"
                  style={{ height: 32, padding: '0 11px', fontSize: 12 }}
                >
                  <Printer className="w-3.5 h-3.5" />
                  打印
                </button>
                <button
                 onClick={handleExportImage}
                 disabled={exporting}
                 className="inline-flex items-center gap-1 text-white rounded-[3px] hover:brightness-110 transition-all disabled:opacity-60 whitespace-nowrap flex-shrink-0"
                 style={{
                   height: 32,
                   padding: '0 13px',
                   fontSize: 12,
                   background: 'linear-gradient(135deg,#2b6cb0,#3182ce)',
                   border: '1px solid rgba(255,255,255,.2)',
                   boxShadow: '0 2px 6px rgba(0,0,0,.16)',
                 }}
               >
                 <Download className="w-3.5 h-3.5" />
                 {exporting ? '导出中...' : '导出图片'}
               </button>
             </div>
            {exportError && (
              <span className="text-xs" style={{ color: '#fed7d7' }}>{exportError}</span>
            )}
          </div>
        </div>
      </div>

      <div className="clinic-record-shell" ref={shellRef} style={{ maxWidth: 1230, margin: '0 auto', padding: '18px 20px 18px' }}>
        <style>{`
          .clinic-record-shell { display: grid; grid-template-columns: minmax(0, 1fr) 286px; gap: 18px; align-items: stretch; height: var(--record-shell-h, calc(100vh - 96px)); box-sizing: border-box; overflow: hidden; }
          .clinic-record-main { overflow: auto; overscroll-behavior: contain; min-height: 0; padding-right: 2px; }
          .clinic-record-side { display: flex; flex-direction: column; gap: 14px; overflow-y: auto; overscroll-behavior: contain; min-height: 0; padding: 0 4px 18px 2px; }
          /* 右栏卡片保持自身完整高度，窗口变矮时靠右栏自己滚动，绝不被压扁截断 */
          .clinic-record-side > * { flex: 0 0 auto; width: 100%; }
          .clinic-record-side { flex-shrink: 0; }
          /* 主栏保持隐藏滚动条；右栏保留细滚动条，窗口变矮时能看出右侧还能往下翻 */
          .clinic-record-main { scrollbar-width: none; -ms-overflow-style: none; }
          .clinic-record-main::-webkit-scrollbar { width: 0; height: 0; display: none; }
          .clinic-record-side { scrollbar-width: thin; scrollbar-color: #c3d6ea transparent; }
          .clinic-record-side::-webkit-scrollbar { width: 6px; }
          .clinic-record-side::-webkit-scrollbar-thumb { background: #c3d6ea; border-radius: 3px; }
          .clinic-record-side::-webkit-scrollbar-track { background: transparent; }
          @media (max-width: 1023px) {
            .clinic-record-shell { grid-template-columns: minmax(0, 1fr); height: auto; overflow: visible; }
            .clinic-record-main { overflow: visible; }
            .clinic-record-side { order: -1; display: grid; grid-template-columns: repeat(auto-fit, minmax(236px, 1fr)); gap: 14px; overflow: visible; padding: 0 0 18px; }
            .clinic-record-side > * { break-inside: avoid; }
          }
          @media (max-width: 640px) {
            .clinic-record-side { grid-template-columns: minmax(0, 1fr); }
          }
          @media print {
            .clinic-record-shell { display: block; height: auto; overflow: visible; }
            .clinic-record-main, .clinic-record-side { overflow: visible; height: auto; padding: 0; }
          }
        `}</style>
        <div className="clinic-record-main min-w-0">
      {/* 医师/护士他评入口（他评量表不进入患者扫码清单） */}
      {clinicianScaleRows.length > 0 && (
        <section id="clinician-assessments" className="pt-1 print:hidden" style={{ width: 794, maxWidth: '100%', margin: '0 auto' }}>
          <div className="bg-white rounded-lg border border-amber-200 shadow-sm">
            <div className="px-5 py-3 border-b border-amber-200 bg-amber-50 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1a202c] flex items-center gap-2">
                <span className="inline-block w-1 h-4 bg-amber-500 rounded-sm" />
                医师/护士评定
                <span className="text-xs font-normal text-amber-700">
                  待完成 {clinicianScaleRows.filter((r) => !r.completed).length} / {clinicianScaleRows.length}
                </span>
              </h2>
            </div>
            <div className="p-4 space-y-2">
              {clinicianScaleRows.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-3 p-3 bg-[#f7fafc] rounded-md">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#1a202c] truncate">{row.name}</div>
                    <div className="text-xs text-[#718096] mt-0.5">{SCALE_ASSESSOR_LABEL[row.assessor]}</div>
                  </div>
                  {!row.completed && (
                    <button
                      type="button"
                      onClick={() => void handleToggleScaleToPatient(row.key, true)}
                      disabled={scaleSavingKey === row.key}
                      className="px-2.5 py-1 text-[12px] border border-[#3182ce] text-[#2b6cb0] rounded-md hover:bg-[#ebf8ff] whitespace-nowrap disabled:opacity-60"
                      title="把这个量表转给患者扫码作答"
                    >
                      {scaleSavingKey === row.key ? '保存中…' : '转患者作答'}
                    </button>
                  )}
                  {row.completed ? (
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span className="text-xs text-emerald-600 flex items-center gap-1">
                        <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] flex items-center justify-center">✓</span>
                        已完成
                      </span>
                      {row.assessmentId && (
                        <button
                          type="button"
                          onClick={() => void handleRedoAssessment(row.assessmentId as string, row.key, true)}
                          disabled={redoingId === row.assessmentId}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] border border-red-300 text-red-600 rounded-md hover:bg-red-50 disabled:opacity-60"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {redoingId === row.assessmentId ? '删除中…' : '删除评定'}
                        </button>
                      )}
                    </div>
                  ) : !row.hasBank ? (
                    <button
                      type="button"
                      onClick={() => openExternalEntry(row)}
                      className="px-2.5 py-1 text-[12px] border border-amber-400 text-amber-700 rounded-md hover:bg-amber-50 whitespace-nowrap"
                    >
                      外部施测录入
                    </button>
                  ) : (
                    <Link
                      to={`/assessment/${encodeURIComponent(row.key)}?clinicRecordId=${encodeURIComponent(id || '')}&clinicRecordNo=${encodeURIComponent(record?.recordNo || '')}&from=clinic&staff=1`}
                      className="px-3 py-1.5 text-[12px] bg-amber-500 text-white rounded-md hover:bg-amber-600 transition-colors whitespace-nowrap"
                    >
                      {row.assessor === 'doctor' ? '医师开始评定' : row.assessor === 'nurse' ? '护士开始评定' : '知情者开始作答'}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 测评结果入口 */}
      <section id="assessments" className="pt-5 print:hidden" style={{ width: 794, maxWidth: '100%', margin: '0 auto' }}>
        <div className="bg-white rounded-lg border border-[#bee3f8] shadow-sm">
          <div className="px-5 py-3 border-b border-[#bee3f8] bg-[#f0f7ff] flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1a202c] flex items-center gap-2">
              <span className="inline-block w-1 h-4 bg-[#3182ce] rounded-sm" />
              测评报告 ({assessmentResults.length})
            </h2>
            <div className="flex flex-wrap items-center justify-end gap-2 min-w-0">
              <button
                onClick={() => { if (record) void loadAssessments(record, true); }}
                disabled={assessmentsLoading || refreshingAssessments}
                title="强制从云端重新拉取本病历的测评记录"
                className="flex items-center gap-1 px-3 py-1 text-[12px] border border-[#3182ce] text-[#3182ce] rounded-md hover:bg-[#ebf8ff] transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingAssessments ? 'animate-spin' : ''}`} />
                {refreshingAssessments ? '刷新中…' : '刷新'}
              </button>
              <button
                onClick={() => void openHistoryLink()}
                disabled={linkLoading || !record?.patientName}
                title="只列出同名且尚未关联本病历的历史测评，由医生核对后手动关联"
                className="flex items-center gap-1 px-3 py-1 text-[12px] border border-[#3182ce] text-[#3182ce] rounded-md hover:bg-[#ebf8ff] transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <Link2 className="w-3.5 h-3.5" />
                关联历史报告
              </button>
              {assessmentResults.length > 0 && (
                <>
                  <button
                    onClick={handlePrintAssessmentReport}
                    className="flex items-center gap-1 px-3 py-1 text-[12px] border border-[#3182ce] text-[#3182ce] rounded-md hover:bg-[#ebf8ff] transition-colors whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    打印结果汇总
                  </button>
                  <button
                    onClick={handleExportAssessmentReportImage}
                    disabled={exporting}
                    className="flex items-center gap-1 px-3 py-1 text-[12px] bg-[#3182ce] text-white rounded-md hover:bg-[#2a6bb0] transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    导出结果汇总图片
                  </button>
                </>
              )}
              {assessmentResults.length >= 1 && (
                <Link
                  to={`/report/combined?ids=${assessmentResults.map((r) => r.id).join(',')}&from=clinic&clinicRecordId=${encodeURIComponent(id)}&outpatientNo=${encodeURIComponent(record.outpatientNo || record.recordNo || '')}&preview=1`}
                  className="flex items-center gap-1 px-3 py-1 text-[12px] bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  {assessmentResults.length >= 2 ? '合并综合报告' : '综合报告单'}
                </Link>
              )}
            </div>
          </div>
          <div className="p-4">
            {reviewPanel?.open && (
              <div className="mb-2 rounded-md border border-[#bee3f8] bg-[#f7fbff] p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[13px] font-bold text-[#2c5282]">{reviewPanel.title}</span>
                  <button
                    type="button"
                    onClick={() => setReviewPanel(null)}
                    className="text-[12px] text-[#4a5568] hover:text-[#c53030]"
                  >
                    关闭
                  </button>
                </div>
                <pre className="m-0 text-[12px] leading-[1.7] whitespace-pre-wrap text-[#2d3748]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  {reviewPanel.loading ? '正在逐题重算…' : reviewPanel.body}
                </pre>
              </div>
            )}
            {pendingSelfScaleRows.length > 0 && (
              <div className="mb-2 rounded-md border border-dashed border-[#90cdf4] bg-[#f0f7ff] px-3 py-2">
                <div className="text-[12px] font-bold text-[#2c5282] mb-1">
                  待患者作答（{pendingSelfScaleRows.length}）
                </div>
                <div className="space-y-1">
                  {pendingSelfScaleRows.map((row) => (
                    <div key={row.key} className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="flex flex-1 items-center gap-1 min-w-0 text-[#2d3748]" title={row.name}>
                        <span className="truncate">{row.name.replace(/（自评）|（他评）|\(他评\)|\(自评\)/g, '').trim()}</span>
                        {row.converted ? <span className="flex-shrink-0 text-[11px] text-[#b7791f]">原他评</span> : null}
                      </span>
                      <span className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[#3182ce] whitespace-nowrap">待扫码作答</span>
                        <button
                          type="button"
                          onClick={() => void handleToggleScaleToPatient(row.key, false)}
                          disabled={scaleSavingKey === row.key}
                          className="px-2 py-0.5 text-[11px] border border-[#cbd5e0] text-[#4a5568] rounded-md hover:border-[#2f855a] hover:text-[#2f855a] disabled:opacity-60 whitespace-nowrap"
                          title="取消患者作答，改回医师/护士评定"
                        >
                          {scaleSavingKey === row.key ? '保存中…' : '转医护评定'}
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#718096] mt-1 mb-0">患者扫码完成后，报告会自动出现在下方列表。</p>
              </div>
            )}
            {assessmentsLoading ? (
              <div className="space-y-2">
                {[0, 1].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-[#f7fafc] rounded-md">
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/3 bg-[#e2e8f0] rounded animate-pulse" />
                      <div className="h-3 w-1/2 bg-[#e2e8f0] rounded animate-pulse" />
                    </div>
                    <div className="h-4 w-16 bg-[#e2e8f0] rounded animate-pulse ml-3" />
                  </div>
                ))}
              </div>
            ) : assessmentsError ? (
              <div className="text-center py-6 text-[#c53030] text-sm">
                <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-[#dd6b20]" />
                <p>{assessmentsError}</p>
              </div>
            ) : assessmentResults.length === 0 ? (
              <div className="flex items-center justify-center gap-3 py-5" style={{ color: '#a0aec0' }}>
                <span
                  className="flex items-center justify-center flex-shrink-0"
                  style={{ width: 36, height: 36, borderRadius: 10, background: '#f2f8fd', border: '1px solid #e2eef9' }}
                >
                  <FileText className="w-5 h-5" style={{ color: '#90aec8' }} />
                </span>
                <div style={{ textAlign: 'left' }}>
                  <p style={{ fontSize: 13, color: '#718096', margin: 0 }}>暂无测评记录</p>
                  <p style={{ fontSize: 11, margin: '2px 0 0' }}>患者扫码完成测评后，报告将自动显示在此处</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {assessmentResults.map((result) => (
                <div
                  key={result.id}
                  className="flex flex-wrap items-center justify-between gap-y-2 p-3 bg-[#f7fafc] rounded-md hover:bg-[#ebf8ff] transition-colors"
                >
                  <div className="flex-1 min-w-0" style={{ minWidth: 200 }}>
                    <div className="text-sm font-medium text-[#1a202c] truncate">
                      {result.scaleName}
                    </div>
                    <div className="text-xs text-[#718096] mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span className="whitespace-nowrap">标准分：{result.totalScore ?? '-'}</span>
                      <span className="whitespace-nowrap" style={{ color: result.resultLevel?.includes('重度') || result.resultLevel?.includes('明显') ? '#c53030' : result.resultLevel?.includes('中度') ? '#dd6b20' : '#38a169' }}>
                        {result.resultLevel || '-'}
                      </span>
                      <span className="whitespace-nowrap">
                        {result.createdAt ? new Date(result.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                      {false && candidateReliabilityIssue(result) ? (
                        <span
                          className="inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium bg-[#fff5f5] text-[#c53030] border border-[#feb2b2]"
                          title={result.reliability?.details || candidateReliabilityIssue(result)}
                        >
                          可靠性低
                        </span>
                      ) : candidateReliabilityUnassessed(result) ? (
                        <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium bg-[#edf2f7] text-[#718096] border border-[#cbd5e0]" title="该报告未记录可靠性评估">
                          可靠性未评估
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2 ml-auto pl-3" style={{ maxWidth: '100%' }}>
                    <button
                      type="button"
                      onClick={() => void handleReviewAssessment(result)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] border border-[#90cdf4] text-[#2b6cb0] rounded-md hover:bg-[#ebf8ff] whitespace-nowrap"
                      title="按答题记录逐题重算，核对总分/因子分/分级"
                    >
                      <Brain className="w-3.5 h-3.5" />
                      AI 复核
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRedoAssessment(result.id, result.scaleKey, getScaleAssessor(result.scaleName || '') !== 'self')}
                      disabled={redoingId === result.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] border border-[#feb2b2] text-[#c53030] rounded-md hover:bg-[#fff5f5] disabled:opacity-60"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {redoingId === result.id ? '删除中…' : '删除报告'}
                    </button>
                    {result.linkedManually ? (
                      <button
                        type="button"
                        onClick={() => void handleUnlinkAssessment(result.id)}
                        disabled={unlinkingId === result.id}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] border border-[#feb2b2] text-[#c53030] rounded-md hover:bg-[#fff5f5] disabled:opacity-60"
                      >
                        {unlinkingId === result.id ? '处理中…' : '取消关联'}
                      </button>
                    ) : null}
                    <Link
                      to={`/report/${result.id}?from=clinic&clinicRecordId=${encodeURIComponent(id)}&preview=1`}
                      className="flex items-center gap-1 text-[13px] text-[#3182ce] hover:text-[#2c5282] font-medium"
                    >
                      查看报告
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              ))}
             </div>
            )}
          </div>
        </div>
      </section>

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent
          className="flex flex-col gap-3 overflow-hidden p-5"
          style={{ width: 'min(1180px, 96vw)', maxWidth: '96vw', maxHeight: '88vh' }}
        >
          <DialogHeader className="shrink-0">
            <DialogTitle>关联历史测评报告</DialogTitle>
            <DialogDescription>
              仅列出与本病历患者同名、且尚未关联任何病历的测评，按与就诊日期的接近程度排序并标注相差天数。请核对性别、年龄、量表与日期后手动选择，系统不会按姓名自动绑定。
            </DialogDescription>
          </DialogHeader>
          {false && (() => {
            const lowCount = sortedLinkCandidates.filter((candidate) => candidateReliabilityIssue(candidate)).length;
            const unassessedCount = sortedLinkCandidates.filter((candidate) => candidateReliabilityUnassessed(candidate)).length;
            if (lowCount === 0 && unassessedCount === 0) return null;
            const parts: string[] = [];
            if (lowCount > 0) parts.push(`${lowCount} 条候选作答可靠性低`);
            if (unassessedCount > 0) parts.push(`${unassessedCount} 条候选未记录可靠性评估`);
            return (
              <div className="shrink-0 rounded-md border border-[#feb2b2] bg-[#fff5f5] px-3 py-2 text-xs leading-5 text-[#9b2c2c]">
                已检测到 {parts.join('、')}，建议先点“报告”核对原始答卷，再决定是否关联。
              </div>
            );
          })()}
          <div className="flex shrink-0 items-center gap-3 text-xs text-[#4a5568]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#3182ce]"
                checked={sortedLinkCandidates.length > 0 && selectedLinkIds.length === sortedLinkCandidates.length}
                onChange={toggleAllLinkCandidates}
                disabled={Boolean(linkingId) || sortedLinkCandidates.length === 0}
              />
              全选候选
            </label>
            {highConfidenceCandidateIds.length > 0 ? (
              <button
                type="button"
                onClick={selectHighConfidenceCandidates}
                disabled={Boolean(linkingId)}
                className="text-[#2b6cb0] hover:underline disabled:opacity-60"
              >
                勾选高置信 ({highConfidenceCandidateIds.length})
              </button>
            ) : null}
            <span className="ml-auto">已选 {selectedLinkIds.length} / {sortedLinkCandidates.length}</span>
          </div>
          <div
            className="grid min-h-0 flex-1 gap-2 overflow-y-auto pr-1"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(520px, 1fr))' }}
          >
            {linkLoading ? (
              <div className="py-8 text-center text-sm text-[#718096]" style={{ gridColumn: '1 / -1' }}>正在查询历史报告…</div>
            ) : linkCandidates.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#a0aec0]" style={{ gridColumn: '1 / -1' }}>没有找到同名且未关联的历史报告</div>
            ) : (
              sortedLinkCandidates.map((candidate) => {
                const gap = candidateDayGap(candidate.createdAt);
                const profileIssues = candidateProfileIssues(candidate);
                const reliabilityIssue = candidateReliabilityIssue(candidate);
                return (
                <div key={candidate.id} className="flex items-center gap-2 p-3 bg-[#f7fafc] rounded-md">
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-[#3182ce]"
                    checked={selectedLinkIds.includes(candidate.id)}
                    onChange={() => toggleLinkCandidate(candidate.id)}
                    disabled={Boolean(linkingId)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[#1a202c] truncate">{candidate.scaleName}</div>
                    <div className="text-xs text-[#718096] mt-0.5 flex flex-wrap items-center gap-3">
                      <span>标准分：{candidate.totalScore ?? '-'}</span>
                      <span>{candidate.resultLevel || '-'}</span>
                      <span>性别：{normalizeGenderLabel_(candidate.gender) || '-'} · 年龄：{parseAgeNumber_(candidate.age) !== null ? `${parseAgeNumber_(candidate.age)}岁` : '-'}</span>
                      {linkedScaleKeys.has(candidate.scaleKey) ? (
                        <span
                          className="px-1.5 py-0.5 rounded bg-[#fffaf0] text-[#b7791f] text-[10px] font-medium"
                          title="本单已有同一量表的报告，再关联会把同一种量表算成两份"
                        >
                          本期已有同量表
                        </span>
                      ) : null}
                      {isHighConfidenceCandidate(candidate) ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#e6fffa] text-[#2c7a7b] text-[10px] font-medium">高置信</span>
                      ) : null}
                      {false && reliabilityIssue ? (
                        <span
                          className="px-1.5 py-0.5 rounded bg-[#fff5f5] text-[#c53030] text-[10px] font-medium"
                          title={candidate.reliability?.details || reliabilityIssue}
                        >
                          可靠性低
                        </span>
                      ) : candidateReliabilityUnassessed(candidate) ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#edf2f7] text-[#718096] text-[10px] font-medium" title="该报告未记录作答可靠性评估，不能据此判定为高置信">
                          可靠性未评估
                        </span>
                      ) : null}
                      {false && candidate.reliability?.backfilled ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#ebf8ff] text-[#2b6cb0] text-[10px] font-medium" title="根据历史答题记录与总答题时长补算，非原始实时采集">
                          补算
                        </span>
                      ) : null}
                      {candidate.createdAt ? (
                        <span>{new Date(candidate.createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                      ) : null}
                      {gap !== null ? (
                        <span className={gap <= 1 ? 'text-[#2f855a] font-medium' : gap <= 7 ? 'text-[#718096]' : 'text-[#b7791f]'}>
                          {gap === 0 ? '同日' : gap === 1 ? '相差1天' : `相差${gap}天`}
                        </span>
                      ) : null}
                      {profileIssues.length > 0 ? (
                        <span className="text-[#c53030] font-medium">{profileIssues.join('；')}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      to={`/report/${candidate.id}?from=clinic&clinicRecordId=${encodeURIComponent(record?.id || '')}&preview=1`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1.5 text-[12px] border border-[#cbd5e0] text-[#475569] rounded-md hover:bg-white whitespace-nowrap"
                      title="在新窗口查看完整报告"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      报告
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLinkAssessment(candidate.id)}
                      disabled={Boolean(linkingId)}
                      className="flex items-center gap-1 px-3 py-1.5 text-[12px] bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      {linkingId === candidate.id ? '关联中…' : '关联'}
                    </button>
                  </div>
                </div>
                );
              })
            )}
          </div>
          <DialogFooter className="flex shrink-0 items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => void handleLinkSelected()}
              disabled={selectedLinkIds.length === 0 || Boolean(linkingId)}
              className="inline-flex items-center justify-center px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
            >
              {linkingId === '__batch__' ? '关联中…' : `关联选中 (${selectedLinkIds.length})`}
            </button>
            <button
              type="button"
              onClick={() => setLinkOpen(false)}
              style={{ alignSelf: 'flex-end', width: 'auto' }}
              className="inline-flex items-center justify-center px-4 py-2 text-sm border border-[#cbd5e0] bg-white text-[#475569] rounded-md hover:bg-[#f7fafc]"
            >
              关闭
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* A4 病历单 - iframe 渲染 buildPrintHtml，与后台查看弹窗同源 */}
        <main className="pt-5 pb-2 print:hidden">
          <div className="flex justify-center">
            <div style={{ width: 794, maxWidth: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px 7px' }}>
                <span style={{ fontSize: 10, color: '#7d93a8', letterSpacing: .6 }}>A4 纵向 · 门诊病历原件</span>
              </div>
              {/* 窄屏提示：A4 按真实宽度显示、需左右滑动（能放下整页/打印时隐藏） */}
              <style>{'@media (min-width: 826px) { .a4-scroll-hint { display: none !important; } } @media print { .a4-scroll-hint { display: none !important; } }'}</style>
              <div className="a4-scroll-hint" style={{ padding: '0 2px 7px' }}>
                <div style={{ fontSize: 12, color: '#64748b', background: '#f1f5f9', borderRadius: 6, padding: '4px 10px' }}>
                  A4 版式按真实宽度显示，可左右滑动查看整页
                </div>
              </div>
              {/* 窄屏：A4 预览保持真实 794px 宽度、容器内横向滑动，避免右侧被裁 */}
              <div className="overflow-x-auto">
                <div style={{ width: 794, margin: '0 auto' }}>
                <iframe
                  title="门诊病历记录"
                  srcDoc={buildPrintHtml()}
                  onLoad={(e) => {
                    const iframe = e.currentTarget;
                    const win = iframe.contentWindow;
                    const doc = win?.document;
                    if (doc) {
                      const contentHeight = Math.max(doc.body.scrollHeight, 1123);
                      setA4ContentHeight((prev) => (Math.abs(prev - contentHeight) < 1 ? prev : contentHeight));
                      // 点击签名区域打开医生选择器
                      const sigWrap = doc.querySelector('.signatures-wrap') as HTMLElement | null;
                      if (sigWrap) {
                        sigWrap.style.cursor = 'pointer';
                        sigWrap.addEventListener('click', (ev) => {
                          ev.preventDefault();
                          setSigSelectorOpen(true);
                        });
                      }
                    }
                  }}
                  style={{
                    width: '794px',
                    maxWidth: 'none',
                    height: `${a4ContentHeight}px`,
                    border: '1px solid #d5e5f4',
                    boxShadow: '0 18px 46px rgba(20,55,88,.18), 0 3px 9px rgba(20,55,88,.08)',
                    backgroundColor: '#fff',
                    display: 'block',
                  }}
                />
                </div>
              </div>
            </div>
          </div>

          {/* 底部说明 */}
          <div className="max-w-[210mm] mx-auto mt-4 text-center text-[#a0aec0]" style={{ fontSize: 10 }}>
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

        <aside className="clinic-record-side">
          <div style={{ background: '#fff', border: '1px solid #bee3f8', borderRadius: 10, overflow: 'hidden', boxShadow: '0 4px 16px rgba(31,78,121,.07)' }}>
            <div style={{ padding: '13px 16px', color: '#fff', background: 'linear-gradient(135deg,#173f63,#1f4e79 55%,#2b6cb0)' }}>
              <div style={{ fontSize: 10, letterSpacing: 2, opacity: 0.72 }}>患者信息</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 7 }}>
                <div
                  className="flex items-center justify-center flex-shrink-0"
                  style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,.16)', border: '1px solid rgba(255,255,255,.24)', fontSize: 17, fontWeight: 600 }}
                >
                  {(record.patientName || '患').slice(0, 1)}
                </div>
                <div className="min-w-0">
                  <div style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.2 }}>{record.patientName || '未命名患者'}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.72)', marginTop: 2 }}>
                    {record.gender || '—'} · {record.age ? `${record.age}岁` : '年龄未填'}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: '8px 16px 12px' }}>
              {[
                ['病历号', record.recordNo || '—'],
                ['就诊科室', recordDeptText || '—'],
                ['就诊日期', recordVisitDateText || '—'],
                ['接诊医师', record.doctorName || '—'],
                ['联系电话', record.phone || '—'],
              ].map(([label, value], idx) => (
                <div
                  key={label}
                  className="flex items-start gap-2"
                  style={{ padding: '7px 0', borderBottom: idx === 4 ? 'none' : '1px dashed #edf2f7' }}
                >
                  <span style={{ width: 58, flexShrink: 0, fontSize: 11, color: '#718096' }}>{label}</span>
                  <span style={{ flex: 1, minWidth: 0, fontSize: 12, color: '#2d3748', wordBreak: 'break-all', lineHeight: 1.45 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #bee3f8', borderRadius: 10, overflow: 'hidden', boxShadow: '0 4px 16px rgba(31,78,121,.06)' }}>
            <div className="flex items-center justify-between" style={{ padding: '10px 14px', borderBottom: '1px solid #e2eef9', background: '#f7fbff' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1f4e79' }}>病历概览</span>
              <span style={{ fontSize: 10, color: '#a0aec0' }}>本页记录</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              {[
                ['诊疗项目', recordTreatmentCount, '#3182ce'],
                ['处方', recordPrescriptionCount, '#38a169'],
                ['诊断', recordDiagnosisCount, '#805ad5'],
                ['测评报告', assessmentResults.length, '#dd6b20'],
              ].map(([label, value, color], idx) => (
                <div
                  key={label as string}
                  style={{ padding: '11px 14px', borderRight: idx % 2 === 0 ? '1px solid #f0f4f8' : 'none', borderBottom: idx < 2 ? '1px solid #f0f4f8' : 'none' }}
                >
                  <div style={{ fontSize: 20, fontWeight: 700, color: color as string, lineHeight: 1.1 }}>{value as number}</div>
                  <div style={{ fontSize: 10, color: '#718096', marginTop: 3 }}>{label as string}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #bee3f8', borderRadius: 10, padding: 12, boxShadow: '0 4px 16px rgba(31,78,121,.06)' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#1f4e79', marginBottom: 9 }}>快捷操作</div>
            <button
              type="button"
              onClick={() => openEditPage()}
              className="flex items-center justify-center gap-1.5 w-full"
              style={{ height: 32, borderRadius: 5, border: 0, color: '#fff', background: 'linear-gradient(135deg,#1f4e79,#2b6cb0)', fontSize: 12, fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 6px rgba(31,78,121,.18)' }}
            >
              <Edit3 className="w-3.5 h-3.5" />
              编辑病历
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 7 }}>
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center justify-center gap-1"
                style={{ height: 29, borderRadius: 5, border: '1px solid #bee3f8', background: '#f7fbff', color: '#2b6cb0', fontSize: 11, cursor: 'pointer' }}
              >
                <Printer className="w-3.5 h-3.5" />
                打印病历
              </button>
              <button
                type="button"
                onClick={() => navigate('/clinic/my-records')}
                className="flex items-center justify-center gap-1"
                style={{ height: 29, borderRadius: 5, border: '1px solid #e2e8f0', background: '#fff', color: '#4a5568', fontSize: 11, cursor: 'pointer' }}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                病历列表
              </button>
            </div>
            <button
              type="button"
              onClick={openCertDialog}
              className="flex items-center justify-center gap-1 w-full"
              style={{ marginTop: 7, height: 29, borderRadius: 5, border: '1px solid #f6c988', background: '#fffaf0', color: '#b7791f', fontSize: 11, cursor: 'pointer' }}
            >
              <FileText className="w-3.5 h-3.5" />
              开住院证
            </button>
            <button
              type="button"
              onClick={openCertList}
              className="flex items-center justify-center gap-1 w-full"
              style={{ marginTop: 7, height: 29, borderRadius: 5, border: '1px solid #bee3f8', background: '#f7fbff', color: '#2b6cb0', fontSize: 11, cursor: 'pointer' }}
            >
              <Search className="w-3.5 h-3.5" />
              查看该病历住院证
              {certList.length > 0 ? `（${certList.length}）` : ''}
            </button>
          </div>

          <div style={{ background: '#fff', border: '1px solid #bee3f8', borderRadius: 10, overflow: 'hidden', boxShadow: '0 4px 16px rgba(31,78,121,.06)' }}>
            <div className="flex items-center justify-between" style={{ padding: '10px 14px', borderBottom: '1px solid #e2eef9', background: '#f7fbff' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1f4e79' }}>量表检查单</span>
              <span style={{ fontSize: 10, color: '#a0aec0' }}>
                {scaleOrderSummary.total === 0 ? (
                  <span style={{ color: '#b7791f' }}>未开量表</span>
                ) : (
                  <>
                {scaleOrderSummary.total} 项 · 待患者作答 {scaleOrderSummary.pending}
                {scaleOrderSummary.convertedPending > 0 ? (
                  <span style={{ color: '#b7791f' }}> · 含他评转 {scaleOrderSummary.convertedPending}</span>
                ) : null}
                {scaleOrderSummary.doctorPending > 0 ? (
                  <span style={{ color: '#b7791f' }}> · 待医护评定 {scaleOrderSummary.doctorPending}</span>
                ) : null}
                  </>
                )}
              </span>
            </div>
            <div style={{ padding: 12 }}>
              {scaleOrderSummary.total === 0 ? (
                <div>
                  <div
                    className="flex items-center justify-center text-center"
                    style={{ padding: '14px 10px', borderRadius: 5, border: '1px dashed #cbd5e0', background: '#fafbfc', color: '#718096', fontSize: 11, lineHeight: 1.7 }}
                  >
                    本病历尚未开心理量表
                    <br />
                    到「编辑病历 → 辅助检查」选好量表后可生成检查单
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditPage()}
                    className="flex items-center justify-center gap-1.5 w-full"
                    style={{ height: 30, marginTop: 7, borderRadius: 5, border: '1px solid #bee3f8', background: '#f7fbff', color: '#2b6cb0', fontSize: 11, cursor: 'pointer' }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    去开量表
                  </button>
                </div>
              ) : (
                <>
              <button
                type="button"
                onClick={handlePreviewScaleOrder}
                className="flex items-center justify-center gap-1.5 w-full"
                style={{ height: 32, borderRadius: 5, border: 0, color: '#fff', background: 'linear-gradient(135deg,#1f4e79,#2b6cb0)', fontSize: 12, fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 6px rgba(31,78,121,.18)' }}
                title="预览心理量表检查单（含待测二维码）"
              >
                <FileText className="w-3.5 h-3.5" />
                预览检查单
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 7 }}>
                <button
                  type="button"
                  onClick={handlePrintScaleOrder}
                  className="flex items-center justify-center gap-1"
                  style={{ height: 29, borderRadius: 5, border: '1px solid #bee3f8', background: '#f7fbff', color: '#2b6cb0', fontSize: 11, cursor: 'pointer' }}
                >
                  <Printer className="w-3.5 h-3.5" />
                  打印
                </button>
                <button
                  type="button"
                  onClick={() => void handleExportScaleOrderImage()}
                  disabled={scaleExporting}
                  className="flex items-center justify-center gap-1"
                  style={{ height: 29, borderRadius: 5, border: '1px solid #e2e8f0', background: '#fff', color: '#4a5568', fontSize: 11, cursor: scaleExporting ? 'default' : 'pointer', opacity: scaleExporting ? 0.6 : 1 }}
                >
                  <Download className="w-3.5 h-3.5" />
                  {scaleExporting ? '导出中' : '导出图片'}
                </button>
              </div>
                </>
              )}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #bee3f8', borderRadius: 10, overflow: 'hidden', boxShadow: '0 4px 16px rgba(31,78,121,.06)' }}>
            <div className="flex items-center justify-between" style={{ padding: '10px 14px', borderBottom: '1px solid #e2eef9', background: '#f7fbff' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1f4e79' }}>处方笺</span>
              <span style={{ fontSize: 10, color: '#a0aec0' }}>
                {recordPrescriptionCount === 0 ? (
                  <span style={{ color: '#b7791f' }}>未开处方</span>
                ) : (
                  `${recordPrescriptionCount} 种 · 门诊处方笺`
                )}
              </span>
            </div>
            <div style={{ padding: 12 }}>
              {recordPrescriptionCount === 0 ? (
                <div>
                  <div
                    className="flex items-center justify-center text-center"
                    style={{ padding: '14px 10px', borderRadius: 5, border: '1px dashed #cbd5e0', background: '#fafbfc', color: '#718096', fontSize: 11, lineHeight: 1.7 }}
                  >
                    本病历尚未开具处方
                    <br />
                    到「编辑病历 → 用药」加好药品后可生成处方笺
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditPage()}
                    className="flex items-center justify-center gap-1.5 w-full"
                    style={{ height: 30, marginTop: 7, borderRadius: 5, border: '1px solid #bee3f8', background: '#f7fbff', color: '#2b6cb0', fontSize: 11, cursor: 'pointer' }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    去开处方
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void handlePreviewPrescription()}
                    className="flex items-center justify-center gap-1.5 w-full"
                    style={{ height: 32, borderRadius: 5, border: 0, color: '#fff', background: 'linear-gradient(135deg,#1f4e79,#2b6cb0)', fontSize: 12, fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 6px rgba(31,78,121,.18)' }}
                    title="查看门诊处方笺（与打印件同一版式）"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    查看处方笺
                  </button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 7 }}>
                    <button
                      type="button"
                      onClick={() => void handlePrintPrescription()}
                      className="flex items-center justify-center gap-1"
                      style={{ height: 29, borderRadius: 5, border: '1px solid #bee3f8', background: '#f7fbff', color: '#2b6cb0', fontSize: 11, cursor: 'pointer' }}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      打印
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExportPrescriptionImage()}
                      disabled={rxExporting}
                      className="flex items-center justify-center gap-1"
                      style={{ height: 29, borderRadius: 5, border: '1px solid #e2e8f0', background: '#fff', color: '#4a5568', fontSize: 11, cursor: rxExporting ? 'default' : 'pointer', opacity: rxExporting ? 0.6 : 1 }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      {rxExporting ? '导出中' : '导出图片'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #bee3f8', borderRadius: 10, overflow: 'hidden', boxShadow: '0 4px 16px rgba(31,78,121,.06)' }}>
            <div className="flex items-center justify-between" style={{ padding: '10px 14px', borderBottom: '1px solid #e2eef9', background: '#f7fbff' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1f4e79' }}>文书信息</span>
              <span className="inline-flex items-center gap-1" style={{ fontSize: 10, color: '#2f855a' }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#38a169' }} />
                已保存
              </span>
            </div>
            <div style={{ padding: '4px 14px 8px' }}>
              {[
                ['创建时间', recordCreatedText],
                // 页码按 iframe 内容高度估算会偏大（打印/导出实际是自动分页），不再报具体页数，避免和打印件对不上
                ['打印版式', 'A4 纵向 · 自动分页'],
                ['导出格式', 'PDF / PNG'],
              ].map(([label, value], idx) => (
                <div key={label} className="flex items-start gap-2" style={{ padding: '6px 0', borderBottom: idx === 2 ? 'none' : '1px dashed #edf2f7' }}>
                  <span style={{ width: 54, flexShrink: 0, fontSize: 11, color: '#718096' }}>{label}</span>
                  <span style={{ flex: 1, minWidth: 0, fontSize: 11, color: '#2d3748', lineHeight: 1.45, wordBreak: 'break-all' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '9px 12px', border: '1px dashed #bee3f8', borderRadius: 8, background: '#f7fbff', fontSize: 10, color: '#718096', lineHeight: 1.6 }}>
            提示：测评报告由患者扫码完成后自动回挂；电子签名与院章在顶部操作栏调整，导出图片按 A4 分页生成。
          </div>
        </aside>
      </div>
      </div>
      {/* 医师签名选择弹窗 */}
      <Dialog open={sigSelectorOpen} onOpenChange={setSigSelectorOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>选择医师签名</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={sigSearchQuery}
                onChange={(e) => setSigSearchQuery(e.target.value)}
                placeholder="搜索医生姓名..."
                className="pl-9"
                autoFocus
              />
            </div>
            <div className="max-h-[400px] overflow-y-auto -mx-2 px-2">
              {doctorList.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">暂无医生数据</div>
              ) : (() => {
                const q = sigSearchQuery.trim().toLowerCase();
                const filtered = q
                  ? doctorList.filter((d) => {
                      const haystack = [
                        d.name,
                        d.title,
                        d.department,
                        ...(d.departments ?? []),
                        d.specialty,
                      ]
                        .filter(Boolean)
                        .join(' ')
                        .toLowerCase();
                      return haystack.includes(q);
                    })
                  : doctorList;
                if (filtered.length === 0) {
                  return (
                    <div className="text-center py-8 text-slate-400 text-sm">未找到匹配的医生</div>
                  );
                }
                return (
                  <>
                    {displayDoctors.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleClearDoctorSignature()}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-md text-left transition-colors hover:bg-red-50 border border-transparent mb-2"
                      >
                        <span className="text-sm text-red-600 font-medium">清除当前医师签名</span>
                      </button>
                    )}
                    {filtered.map((doc) => {
                  const hasSig = resolveHasSignature(doc.name);
                  const isCurrent = displayDoctors.includes(doc.name);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleSelectDoctorSignature(doc.name)}
                      disabled={!hasSig}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-left transition-colors ${
                        isCurrent
                          ? 'bg-blue-50 border border-blue-200'
                          : 'hover:bg-slate-50 border border-transparent'
                      } ${!hasSig ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-medium text-slate-800 text-sm truncate">{doc.name}</span>
                        {doc.title && (
                          <span className="text-xs text-slate-500 flex-shrink-0">
                            {doc.title}
                          </span>
                        )}
                        {doc.department && (
                          <span className="text-xs text-blue-600 flex-shrink-0">
                            {doc.department}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {hasSig ? (
                          <span className="text-xs text-emerald-600">有签名</span>
                        ) : (
                          <span className="text-xs text-slate-400">无签名图</span>
                        )}
                        {isCurrent && (
                          <span className="text-xs text-blue-600">当前</span>
                        )}
                      </div>
                    </button>
                  );
                    })}
                  </>
                );
              })()}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(redoConfirm)} onOpenChange={(open) => { if (!open) setRedoConfirm(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>删除测评记录</DialogTitle>
            <DialogDescription>
              将删除该量表本次测评记录，原报告不再保留，删除后停留在当前病历页，不会自动进入测评。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setRedoConfirm(null)}
              className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => void confirmRedoAssessment()}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              删除测评记录
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(scaleOrderPreview)} onOpenChange={(open) => { if (!open) setScaleOrderPreview(null); }}>
        <DialogContent
          className="gap-3 p-4"
          style={{ width: 'min(852px, 94vw)', maxWidth: '94vw', maxHeight: '94vh' }}
        >
          <DialogHeader>
            <DialogTitle>心理量表检查单</DialogTitle>
            <DialogDescription>
              与门诊开单页同一版式：已完成量表标「已完成」，未完成且需患者作答的才进二维码。
            </DialogDescription>
          </DialogHeader>
          {scaleOrderPreview && (
            <div className="overflow-auto bg-slate-100 py-2" style={{ maxHeight: 'calc(94vh - 200px)' }}>
              <div style={{ width: '794px', minWidth: '794px', margin: '0 auto', background: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,.12)' }}>
                <iframe
                  title="心理量表检查单预览"
                  srcDoc={scaleOrderPreview}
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
          )}
          <DialogFooter>
            <button
              type="button"
              onClick={() => setScaleOrderPreview(null)}
              className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              关闭
            </button>
            <button
              type="button"
              onClick={handlePrintScaleOrder}
              className="px-4 py-2 text-sm border border-[#3182ce] text-[#2b6cb0] rounded-md hover:bg-[#ebf8ff]"
            >
              打印
            </button>
            <button
              type="button"
              onClick={() => void handleExportScaleOrderImage()}
              disabled={scaleExporting}
              className="px-4 py-2 text-sm bg-[#3182ce] text-white rounded-md hover:bg-[#2c5282] disabled:opacity-60"
            >
              {scaleExporting ? '导出中…' : '导出图片'}
            </button>
            <button
              type="button"
              onClick={() => void openScaleMail()}
              className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 inline-flex items-center gap-1.5"
            >
              <Mail className="w-4 h-4" />
              发送给患者邮箱
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(rxPreview)} onOpenChange={(open) => { if (!open) setRxPreview(null); }}>
        <DialogContent
          className="gap-3 p-4"
          style={{ width: 'min(852px, 94vw)', maxWidth: '94vw', maxHeight: '94vh' }}
        >
          <DialogHeader>
            <DialogTitle>门诊处方笺</DialogTitle>
            <DialogDescription>
              与打印件同一版式：抬头条形码、处方编号、患者与取药信息、R 用药、医师与药师签章、药师提示。
            </DialogDescription>
          </DialogHeader>
          {rxPreview && (
            <div className="overflow-auto bg-slate-100 py-2" style={{ maxHeight: 'calc(94vh - 200px)' }}>
              <div style={{ width: '794px', minWidth: '794px', margin: '0 auto', background: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,.12)' }}>
                <iframe
                  title="门诊处方笺预览"
                  srcDoc={rxPreview}
                  onLoad={(e) => {
                    const iframe = e.currentTarget;
                    try {
                      const doc = iframe.contentDocument || iframe.contentWindow?.document;
                      // 保持 A4 竖版比例：短处方也铺满一页（794×1123），内容超页再按实际高度撑高
                      if (doc?.body) iframe.style.height = `${Math.max(1123, doc.body.scrollHeight)}px`;
                    } catch (_err) { /* same-origin srcDoc */ }
                  }}
                  style={{ width: '794px', height: '1123px', border: 'none', display: 'block' }}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <button
              type="button"
              onClick={() => setRxPreview(null)}
              className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              关闭
            </button>
            <button
              type="button"
              onClick={() => void handlePrintPrescription()}
              className="px-4 py-2 text-sm border border-[#3182ce] text-[#2b6cb0] rounded-md hover:bg-[#ebf8ff]"
            >
              打印
            </button>
            <button
              type="button"
              onClick={() => void handleExportPrescriptionImage()}
              disabled={rxExporting}
              className="px-4 py-2 text-sm bg-[#3182ce] text-white rounded-md hover:bg-[#2c5282] disabled:opacity-60"
            >
              {rxExporting ? '导出中…' : '导出图片'}
            </button>
          </DialogFooter>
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
            <DialogDescription>
              将网页版检查单（医院表头、患者信息、测评网址和完整 A4 检查单）直接写入邮件正文发送。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <label className="block text-sm font-medium text-slate-700">患者邮箱</label>
            <input
              type="email"
              value={scaleMailTo}
              onChange={(e) => setScaleMailTo(e.target.value)}
              placeholder="请输入患者邮箱，例如 patient@example.com"
              className="h-9 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-blue-400"
            />
            <div className="text-xs text-slate-500">发送成功后自动按该患者记忆邮箱。</div>
          </div>
          <DialogFooter>
            <button type="button" onClick={() => setScaleMailOpen(false)} disabled={scaleMailBusy} className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">取消</button>
            <button type="button" onClick={() => void handleSendScaleMail()} disabled={scaleMailBusy} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-60">
              {scaleMailBusy ? '发送中…' : '发送'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(externalEntry)} onOpenChange={(open) => { if (!open && !externalSaving) setExternalEntry(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>外部施测结果录入</DialogTitle>
            <DialogDescription>
              <span className="font-medium text-slate-700">{externalEntry?.name}</span>
              {' '}暂无电子题本。请先按标准流程完成外部施测，再录入原始总分；有内置分级时会自动匹配，无内置分级时按“外部施测”记录。
            </DialogDescription>
          </DialogHeader>
          {externalEntry && (
            <div className="space-y-3 py-2">
              <label className="block text-sm text-slate-700">
                外部施测原始分
                <input
                  type="number"
                  min={0}
                  max={externalEntry.maxScore ?? undefined}
                  value={externalScore}
                  onChange={(event) => setExternalScore(event.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder={externalEntry.maxScore !== null ? `0～${externalEntry.maxScore}` : '按外部报告填写原始总分'}
                  autoFocus
                />
              </label>
              {!scales[externalEntry.key]?.scoreRule?.levels?.length && (
                <label className="block text-sm text-slate-700">
                  评定结论
                  <select
                    value={externalLevel}
                    onChange={(event) => setExternalLevel(event.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="">请选择</option>
                    <option value="未见明显异常">未见明显异常</option>
                    <option value="轻度">轻度</option>
                    <option value="中度">中度</option>
                    <option value="重度">重度</option>
                    <option value="需进一步评估">需进一步评估</option>
                  </select>
                  <span className="mt-1 block text-xs text-slate-500">
                    该量表无内置分级，由医师根据外部报告选择，写入报告结论。
                  </span>
                </label>
              )}
              <div className="text-xs text-slate-500">
                {externalEntry.maxScore !== null
                  ? `可录入范围 0～${externalEntry.maxScore} 分`
                  : '该量表未配置内置分级，录入后按所选评定结论记录'}
                {Number.isFinite(Number(externalScore)) && externalScore !== '' && (() => {
                  const matched = scales[externalEntry.key]?.scoreRule?.levels?.find(
                    (item) => Number(externalScore) >= item.min && Number(externalScore) <= item.max,
                  );
                  return matched ? `；对应分级：${matched.level}` : '；未匹配到内置分级，将按“外部施测”记录';
                })()}
              </div>
            </div>
          )}
          <DialogFooter>
            <button
              type="button"
              onClick={() => setExternalEntry(null)}
              disabled={externalSaving}
              className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-60"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => void handleSaveExternalResult()}
              disabled={externalSaving}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
            >
              {externalSaving ? '保存中…' : '保存结果'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 住院证：本页直接开具 */}
      {certDialogOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4" onClick={() => { if (!certSubmitting) setCertDialogOpen(false); }}>
          <div className="w-full max-w-[720px] overflow-hidden rounded-lg bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#f7fbff] px-5 py-3">
              <div className="text-[15px] font-semibold text-[#1f4e79]">开具住院证</div>
              <button type="button" className="text-slate-400 hover:text-slate-600" onClick={() => setCertDialogOpen(false)}>✕</button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto px-5 py-4">
              <div className="mb-3 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[12px] text-slate-600">
                关联病历：{record?.patientName || ''}（{recordDeptText}）· 病历创建 {(record?.visitDate || '').slice(0, 10) || '—'}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
                <label className="block">
                  <span className="mb-1 block text-slate-600">患者姓名</span>
                  <input value={certForm.patientName} onChange={(e) => setCertForm((prev) => ({ ...prev, patientName: e.target.value }))} className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">性别</span>
                  <select value={certForm.patientGender} onChange={(e) => setCertForm((prev) => ({ ...prev, patientGender: e.target.value }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="">请选择</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">年龄</span>
                  <input value={certForm.patientAge} onChange={(e) => setCertForm((prev) => ({ ...prev, patientAge: e.target.value }))} className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">联系电话</span>
                  <input value={certForm.contactPhone} onChange={(e) => setCertForm((prev) => ({ ...prev, contactPhone: e.target.value }))} className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">联系人</span>
                  <input value={certForm.contactPerson} onChange={(e) => setCertForm((prev) => ({ ...prev, contactPerson: e.target.value }))} className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">联系人电话</span>
                  <input value={certForm.contactPersonPhone} onChange={(e) => setCertForm((prev) => ({ ...prev, contactPersonPhone: e.target.value }))} className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">预约科室</span>
                  <select value={certForm.appointmentDepartment} onChange={(e) => setCertForm((prev) => ({ ...prev, appointmentDepartment: e.target.value, applyDepartment: prev.applyDepartment || e.target.value }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="">请选择科室</option>
                    {certDeptOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">预约病区</span>
                  <select value={certForm.appointmentWard} onChange={(e) => setCertForm((prev) => ({ ...prev, appointmentWard: e.target.value }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="">请选择病区</option>
                    {certWardOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">申请科室</span>
                  <select value={certForm.applyDepartment} onChange={(e) => setCertForm((prev) => ({ ...prev, applyDepartment: e.target.value }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="">请选择申请科室</option>
                    {certDeptOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">开证医师</span>
                  <select value={certForm.prescribingDoctorName} onChange={(e) => setCertForm((prev) => ({ ...prev, prescribingDoctorName: e.target.value }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="">请选择开证医师</option>
                    {certDoctorOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">门诊日期</span>
                  <input type="date" value={certForm.outpatientDate} onChange={(e) => setCertForm((prev) => ({ ...prev, outpatientDate: e.target.value }))} className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">预交押金（元）</span>
                  <input type="number" value={certForm.depositAmount} onChange={(e) => setCertForm((prev) => ({ ...prev, depositAmount: e.target.value }))} className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">病情</span>
                  <select value={certForm.condition} onChange={(e) => setCertForm((prev) => ({ ...prev, condition: e.target.value }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="普通">普通</option>
                    <option value="紧急">紧急</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">是否日间</span>
                  <select value={certForm.isDaycare} onChange={(e) => setCertForm((prev) => ({ ...prev, isDaycare: e.target.value }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="否">否</option>
                    <option value="是">是</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-slate-600">绿色通道</span>
                  <select value={certForm.greenChannel} onChange={(e) => setCertForm((prev) => ({ ...prev, greenChannel: e.target.value, condition: e.target.value === '是' ? '紧急' : prev.condition }))} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none">
                    <option value="否">否</option>
                    <option value="是">是</option>
                  </select>
                </label>
                <label className="col-span-2 block">
                  <span className="mb-1 block text-slate-600">初步诊断（可选病历诊断快速带入，也可直接修改）</span>
                  <select
                    value=""
                    onChange={(e) => {
                      const picked = e.target.value;
                      if (!picked) return;
                      setCertForm((prev) => ({
                        ...prev,
                        preliminaryDiagnosis: [prev.preliminaryDiagnosis, picked].filter(Boolean).join('；'),
                      }));
                    }}
                    className="mb-2 w-full rounded border border-slate-300 bg-white px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none"
                  >
                    <option value="">从病历诊断中选择…</option>
                    {certDiagnosisOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                  <textarea
                    rows={3}
                    value={certForm.preliminaryDiagnosis}
                    onChange={(e) => setCertForm((prev) => ({ ...prev, preliminaryDiagnosis: e.target.value }))}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-[13px] focus:border-[#2b6cb0] focus:outline-none"
                  />
                </label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button type="button" onClick={() => setCertDialogOpen(false)} disabled={certSubmitting} className="rounded border border-slate-300 px-4 py-2 text-[13px] text-slate-700 hover:bg-white disabled:opacity-60">取消</button>
              <button type="button" onClick={() => void submitCert()} disabled={certSubmitting} className="rounded bg-[#2b6cb0] px-4 py-2 text-[13px] text-white hover:bg-[#235a94] disabled:opacity-60">{certSubmitting ? '开具中…' : '确认开证'}</button>
            </div>
          </div>
        </div>
      )}

      {/* 住院证：查看本病历开过的全部住院证 */}
      {certListOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4" onClick={() => setCertListOpen(false)}>
          <div className="w-full max-w-[900px] overflow-hidden rounded-lg bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-[#f7fbff] px-3 py-2.5 md:px-5 md:py-3">
              <div className="min-w-0 truncate text-[13px] font-semibold text-[#1f4e79] md:text-[15px]">
                本病历住院证（共 {certList.length} 份）
                {certList.length > 0 && certViewing ? ` · 当前第 ${certList.findIndex((c) => c.id === certViewing.id) + 1} 份` : ''}
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => void handlePrintCert()} disabled={!certViewing} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[12px] text-slate-700 disabled:opacity-50"><Printer size={13} />打印</button>
                <button type="button" onClick={() => void handleExportCertImage()} disabled={!certViewing} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[12px] text-slate-700 disabled:opacity-50"><Download size={13} />导出图片</button>
                <button type="button" className="ml-1 text-slate-400 hover:text-slate-600" onClick={() => setCertListOpen(false)}>✕</button>
              </div>
            </div>
            <div className="flex max-h-[76vh] min-h-[360px] flex-col md:flex-row">
              <div className="flex w-full shrink-0 overflow-x-auto border-b border-slate-200 bg-slate-50 md:block md:w-[230px] md:overflow-y-auto md:border-b-0 md:border-r">
                {certListLoading ? (
                  <div className="p-4 text-center text-[12px] text-slate-500">加载中…</div>
                ) : certList.length === 0 ? (
                  <div className="p-4 text-center text-[12px] text-slate-500">本病历还没有开过住院证</div>
                ) : (
                  certList.map((cert, idx) => {
                    const active = certViewing?.id === cert.id;
                    return (
                      <button
                        key={cert.id || idx}
                        type="button"
                        onClick={() => setCertViewing(cert)}
                        className={`min-w-[160px] border-b border-slate-200 px-3 py-2 text-left text-[12px] md:min-w-0 md:w-full ${active ? 'bg-white' : 'hover:bg-white/70'}`}
                      >
                        <div className="font-medium text-slate-800">第 {idx + 1} 份 · {cert.registrationNo || '—'}</div>
                        <div className="mt-0.5 text-slate-500">{(cert.createdAt || '').replace('T', ' ').slice(0, 16) || '—'}</div>
                        <div className="mt-0.5 text-slate-500">{cert.appointmentDepartment || ''}{cert.appointmentWard ? ` / ${cert.appointmentWard}` : ''}</div>
                      </button>
                    );
                  })
                )}
              </div>
              <div ref={certPreviewBoxRef} className="min-h-0 flex-1 overflow-auto bg-[#f3f4f6] p-2 md:p-4">
                {certViewing ? (
                  <div
                    ref={certPrintRef}
                    className="mx-auto bg-white shadow"
                    style={{ width: 794, zoom: certPreviewScale }}
                  >
                    <HospitalCertificatePrint data={certViewing} embedded stamped />
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center text-[13px] text-slate-500">选择左侧任一份住院证查看</div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2.5 md:flex-row md:items-center md:justify-between md:px-5">
              <span className="hidden text-[12px] text-slate-500 md:inline">一份病历可开多份住院证，此处全部列出，均可查看。</span>
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => void handlePrintCert()} disabled={!certViewing} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-[12px] text-slate-700 disabled:opacity-50"><Printer size={13} />打印</button>
                <button type="button" onClick={() => void handleExportCertImage()} disabled={!certViewing} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-[12px] text-slate-700 disabled:opacity-50"><Download size={13} />导出图片</button>
                <button type="button" onClick={() => { setCertListOpen(false); openCertDialog(); }} className="rounded border border-[#f6c988] bg-[#fffaf0] px-3 py-1.5 text-[12px] text-[#b7791f]">再开一份</button>
                <button type="button" onClick={() => setCertListOpen(false)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-[12px] text-slate-700">关闭</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ErrorBoundary>
  );
};

export default ClinicRecordPage;

