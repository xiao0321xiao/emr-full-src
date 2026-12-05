import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Printer, Download, AlertCircle, AlertTriangle, LogIn, Edit3, Stamp, Search, UserPen, FileText, RefreshCw, Link2 } from 'lucide-react';

import { getRecordById, saveRecord, deleteRecord, type ClinicRecord, type TreatmentPlanItem, migrateSpecialtyExamsToAuxiliary, decodeAuxExamScalesFromText, extractScaleKeysFromText } from '@client/src/data/clinic';
import { scales, SCALE_LIST_FOR_EXAM, getScaleAssessor, SCALE_ASSESSOR_LABEL } from '@client/src/data/scales';
import { useCustomDiagnoses } from '@client/src/hooks/use-custom-diagnoses';
import type { ClinicAssessmentResult } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { getClinicRecord } from '@client/src/api/clinic';
import { createAssessment, getAssessmentsByClinicRecordId, searchAssessments, deleteClinicAssessmentForRedo, listUnlinkedAssessments, linkAssessmentToClinicRecord, unlinkAssessmentFromClinicRecord } from '@client/src/api';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getDoctorSignature, hasDoctorSignature, getSignatureDataUrl, preloadSignatures } from '@client/src/utils/doctor-signature';
import { buildPrintHtml as buildClinicPrintHtml, preloadSignatureDataUrls } from '@client/src/utils/clinic-print';
import type { ClinicRecord as SharedClinicRecord } from '@shared/api.interface';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { ErrorBoundary } from '@client/src/components/ErrorBoundary';
import { openPrintWindow } from '@client/src/utils/print-window';
import { exportHtmlAsA4Images } from '@client/src/utils/export-a4-image';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { getClinicDepartmentDisplay } from '@client/src/data/departments-extra';
import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';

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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;



type ErrorType = 'notFound' | 'unauthorized' | 'serverError';




async function fallbackAssessmentsByIdentity(record: ClinicRecord): Promise<ClinicAssessmentResult[]> {
  if (!record.patientName?.trim()) return [];
  const res = await searchAssessments({ userName: record.patientName.trim(), pageSize: 50 });
  const visitDay = (record.visitDate || '').slice(0, 10);
  // 列表接口可能返回下划线字段（scale_key/total_score/_created_at），这里两套命名都兼容读取。
  const pick = (item: Record<string, unknown>, camel: string, snake: string) =>
    (item[camel] ?? item[snake] ?? '') as unknown;
  const localDay = (raw: unknown): string => {
    if (!raw) return '';
    const d = new Date(String(raw));
    if (isNaN(d.getTime())) return '';
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  return (res.items || [])
    .filter((rawItem) => {
      const item = rawItem as unknown as Record<string, unknown>;
      if (record.gender && String(item.gender || '') !== record.gender) return false;
      if (record.age && String(item.age ?? '') !== String(record.age)) return false;
      if (visitDay) {
        const itemDay = localDay(pick(item, 'createdAt', '_created_at') || item.created_at);
        if (itemDay && itemDay !== visitDay) return false;
      }
      return true;
    })
    .map((rawItem) => {
      const item = rawItem as unknown as Record<string, unknown>;
      return {
        id: String(item.id || ''),
        scaleKey: String(pick(item, 'scaleKey', 'scale_key') || ''),
        scaleName: String(pick(item, 'scaleName', 'scale_name') || ''),
        totalScore: (pick(item, 'totalScore', 'total_score') ?? null) as number,
        resultLevel: String(pick(item, 'resultLevel', 'result_level') || ''),
        resultDiagnosis: String(pick(item, 'resultDiagnosis', 'result_diagnosis') || ''),
        resultSuggestion: String(pick(item, 'resultSuggestion', 'result_suggestion') || ''),
        factorScores: (pick(item, 'factorScores', 'factor_scores') || {}) as Record<string, number>,
        createdAt: String(pick(item, 'createdAt', '_created_at') || item.created_at || ''),
      };
    });
}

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
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [recordStamped, setRecordStamped] = useState(locationState?.stamped ?? false);
  const [sigSelectorOpen, setSigSelectorOpen] = useState(false);
  const [sigSearchQuery, setSigSearchQuery] = useState('');
  const [assessmentResults, setAssessmentResults] = useState<ClinicAssessmentResult[]>([]);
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
    const seen = new Set<string>();
    const rows: Array<{ key: string; name: string; assessor: 'doctor' | 'nurse' | 'informant'; completed: boolean; hasBank: boolean; assessmentId?: string }> = [];
    for (const key of keys) {
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const scale = scales[key] ?? SCALE_LIST_FOR_EXAM.find((s) => s.key === key);
      if (!scale) continue;
      const assessor = getScaleAssessor(scale.name);
      // 只有自评量表走患者扫码作答；医师/护士/知情者他评一律在病历页专门入口完成
      if (assessor === 'self') continue;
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

    // 先查本地 localStorage；但缓存若是空壳（没有任何正文），仍要去后端取一次
    const local = getRecordById(id);
    const localHasBody = !!(
      local
      && (
        (local.chiefComplaint && local.chiefComplaint.trim())
        || (local.presentIllness && local.presentIllness.trim())
        || (local.physicalExam && (local.physicalExam.general || '').trim())
        || (local.diagnoses && local.diagnoses.length > 0)
      )
    );
    if (local && (localHasBody || !UUID_REGEX.test(id))) {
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
      const ok = await linkAssessmentToClinicRecord(assessmentId, record.id);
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
          const ok = await linkAssessmentToClinicRecord(assessmentId, record.id);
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

  // 重新测量：先删除本病历下旧作答，再进入同一量表重新作答（患者自评/医师他评均适用）
  const [redoingId, setRedoingId] = useState<string | null>(null);
  const [redoConfirm, setRedoConfirm] = useState<{ id: string; scaleKey: string; staff: boolean } | null>(null);
  const handleRedoAssessment = (resultId: string, scaleKey: string, staff: boolean) => {
    if (!record?.id && !id) return;
    setRedoConfirm({ id: resultId, scaleKey, staff });
  };
  const confirmRedoAssessment = async () => {
    if (!redoConfirm) return;
    const recordId = id || record?.id;
    if (!recordId) return;
    const { id: resultId, scaleKey, staff } = redoConfirm;
    setRedoConfirm(null);
    setRedoingId(resultId);
    try {
      const deleted = await deleteClinicAssessmentForRedo(resultId, recordId);
      if (!deleted) {
        toast.error('未找到本病历下的该测评记录，可能已被删除');
        return;
      }
      setAssessmentResults((prev) => prev.filter((r) => r.id !== resultId));
      toast.success('旧测评记录已删除，开始重新测量');
      navigate(`/assessment/${encodeURIComponent(scaleKey)}?clinicRecordId=${encodeURIComponent(recordId)}&from=clinic${staff ? '&staff=1' : ''}`);
    } catch (err) {
      logger.error('重新测量删除旧记录失败', err);
      toast.error('删除旧测评记录失败，请稍后重试');
    } finally {
      setRedoingId(null);
    }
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
        general: typeof safeExam.general === 'string' ? safeExam.general.replace(/^[^：:]{0,6}[：:]\s*/,'') : '',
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

  // 构建门诊病历 A4 文档 HTML：复用 clinic-print 统一模板
  const buildPrintHtml = (): string => {
    if (!record) return '<!DOCTYPE html><html><body></body></html>';
    const emblemDataUrl = new URL(nailongEmblem, window.location.href).href;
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

  // 构建心理测评报告单 HTML：汇总本患者已完成的各量表结果
  const buildAssessmentReportHtml = (): string => {
    if (!record) return '<!DOCTYPE html><html><body></body></html>';
    const hName = hospitalName || '奶龙国第一人民医院';
    const hEn = hospitalEnName || "NAILONGGUO FIRST PEOPLE'S HOSPITAL";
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
            <div className="flex items-center gap-3 min-w-0">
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
                 className="text-white/70 hover:text-white inline-flex items-center gap-1 text-sm whitespace-nowrap flex-shrink-0 transition-colors"
               >
                 <ArrowLeft className="w-4 h-4" />
                 返回医院导航
               </Link>
              {locationState?.fromPendingLink && (
                <a
                  href={`${window.location.pathname.split('/clinic/')[0]}/admin/clinic/pending-assessments`}
                  className="text-white/80 hover:text-white inline-flex items-center gap-1 text-sm whitespace-nowrap flex-shrink-0 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  返回待关联报告
                </a>
              )}
              <span className="text-sm text-white/70 whitespace-nowrap flex-shrink-0">
               病历号：{record.recordNo}
             </span>
           </div>
            <div className="flex flex-col items-end gap-1 min-w-0 flex-1 justify-end">
               <div className="flex items-center gap-2 flex-nowrap overflow-x-auto no-scrollbar w-full justify-end">
                 <button
                  onClick={() => setSigSelectorOpen(true)}
                  className="inline-flex items-center gap-1 px-[14px] h-[34px] text-[13px] text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors whitespace-nowrap flex-shrink-0"
                >
                  <UserPen className="w-4 h-4" />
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
                  className="inline-flex items-center gap-1 px-[14px] h-[34px] text-[13px] text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors whitespace-nowrap flex-shrink-0"
                >
                  {displayDoctors.every((n: string) => signatureVisible[n])
                    ? '取消全部签名'
                    : '全部签名'}
                </button>
                 <button
                  onClick={() => navigate(`/clinic/consult/${record.id}`)}
                   className="inline-flex items-center gap-1 px-[14px] h-[34px] text-[13px] text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors whitespace-nowrap flex-shrink-0"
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
                  className="inline-flex items-center gap-1 px-[14px] h-[34px] text-[13px] text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors whitespace-nowrap flex-shrink-0"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <button
                 onClick={handleExportImage}
                 disabled={exporting}
                 className="inline-flex items-center gap-1 px-[14px] h-[34px] text-[13px] text-white bg-[#3182ce] border border-white/20 rounded-[2px] hover:bg-[#2a6bb0] transition-colors disabled:opacity-60 whitespace-nowrap flex-shrink-0"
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

      {/* 医师/护士他评入口（他评量表不进入患者扫码清单） */}
      {clinicianScaleRows.length > 0 && (
        <section id="clinician-assessments" className="max-w-[960px] mx-auto px-4 md:px-6 pt-6 print:hidden">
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] border border-amber-400 text-amber-700 rounded-md hover:bg-amber-50 disabled:opacity-60"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          {redoingId === row.assessmentId ? '处理中…' : '重新评定'}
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
      <section id="assessments" className="max-w-[960px] mx-auto px-4 md:px-6 pt-6 print:hidden">
        <div className="bg-white rounded-lg border border-[#bee3f8] shadow-sm">
          <div className="px-5 py-3 border-b border-[#bee3f8] bg-[#f0f7ff] flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1a202c] flex items-center gap-2">
              <span className="inline-block w-1 h-4 bg-[#3182ce] rounded-sm" />
              测评报告 ({assessmentResults.length})
            </h2>
            <div className="flex items-center gap-2">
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
              <div className="text-center py-8 text-[#a0aec0] text-sm">
                <FileText className="w-10 h-10 mx-auto mb-2 text-[#cbd5e0]" />
                <p>暂无测评记录</p>
                <p className="text-xs mt-1">患者扫码完成测评后，报告将显示在此处</p>
              </div>
            ) : (
              <div className="space-y-2">
                {assessmentResults.map((result) => (
                <div
                  key={result.id}
                  className="flex items-center justify-between p-3 bg-[#f7fafc] rounded-md hover:bg-[#ebf8ff] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#1a202c] truncate">
                      {result.scaleName}
                    </div>
                    <div className="text-xs text-[#718096] mt-0.5 flex items-center gap-3">
                      <span>标准分：{result.totalScore ?? '-'}</span>
                      <span style={{ color: result.resultLevel?.includes('重度') || result.resultLevel?.includes('明显') ? '#c53030' : result.resultLevel?.includes('中度') ? '#dd6b20' : '#38a169' }}>
                        {result.resultLevel || '-'}
                      </span>
                      <span>
                        {result.createdAt ? new Date(result.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                      {candidateReliabilityIssue(result) ? (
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
                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <button
                      type="button"
                      onClick={() => void handleRedoAssessment(result.id, result.scaleKey, getScaleAssessor(result.scaleName || '') !== 'self')}
                      disabled={redoingId === result.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] border border-[#cbd5e0] text-[#475569] rounded-md hover:bg-white disabled:opacity-60"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {redoingId === result.id ? '处理中…' : '重新测量'}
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>关联历史测评报告</DialogTitle>
            <DialogDescription>
              仅列出与本病历患者同名、且尚未关联任何病历的测评，按与就诊日期的接近程度排序并标注相差天数。请核对性别、年龄、量表、日期与作答可靠性后手动选择，系统不会按姓名自动绑定。
            </DialogDescription>
          </DialogHeader>
          {(() => {
            const lowCount = sortedLinkCandidates.filter((candidate) => candidateReliabilityIssue(candidate)).length;
            const unassessedCount = sortedLinkCandidates.filter((candidate) => candidateReliabilityUnassessed(candidate)).length;
            if (lowCount === 0 && unassessedCount === 0) return null;
            const parts: string[] = [];
            if (lowCount > 0) parts.push(`${lowCount} 条候选作答可靠性低`);
            if (unassessedCount > 0) parts.push(`${unassessedCount} 条候选未记录可靠性评估`);
            return (
              <div className="rounded-md border border-[#feb2b2] bg-[#fff5f5] px-3 py-2 text-xs leading-5 text-[#9b2c2c]">
                已检测到 {parts.join('、')}，建议先点“报告”核对原始答卷，再决定是否关联。
              </div>
            );
          })()}
          <div className="flex items-center gap-3 text-xs text-[#4a5568]">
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
          <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">
            {linkLoading ? (
              <div className="py-8 text-center text-sm text-[#718096]">正在查询历史报告…</div>
            ) : linkCandidates.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#a0aec0]">没有找到同名且未关联的历史报告</div>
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
                      {isHighConfidenceCandidate(candidate) ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#e6fffa] text-[#2c7a7b] text-[10px] font-medium">高置信</span>
                      ) : null}
                      {reliabilityIssue ? (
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
                      {candidate.reliability?.backfilled ? (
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
          <DialogFooter className="flex items-center justify-end gap-2">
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
        <main className="py-6 md:py-8 px-4 print:hidden">
          <div className="flex justify-center">
            <iframe
              title="门诊病历记录"
              srcDoc={buildPrintHtml()}
              onLoad={(e) => {
                const iframe = e.currentTarget;
                const win = iframe.contentWindow;
                const doc = win?.document;
                if (doc) {
                  iframe.style.height = `${doc.body.scrollHeight}px`;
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
                maxWidth: '100%',
                border: 'none',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                backgroundColor: '#fff',
                display: 'block',
              }}
            />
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
            <DialogTitle>重新测量</DialogTitle>
            <DialogDescription>
              将删除该量表本次测评记录并重新开始作答，原报告不再保留。确定继续吗？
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
              className="px-4 py-2 text-sm bg-amber-500 text-white rounded-md hover:bg-amber-600"
            >
              删除并重新测量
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
    </ErrorBoundary>
  );
};

export default ClinicRecordPage;

