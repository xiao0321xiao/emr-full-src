import {
  useState,
  useEffect,
  useMemo,
} from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Printer, Download, AlertCircle, AlertTriangle, LogIn, Edit3, Stamp, Search, UserPen, FileText } from 'lucide-react';

import { getRecordById, saveRecord, deleteRecord, type ClinicRecord, type TreatmentPlanItem, migrateSpecialtyExamsToAuxiliary } from '@client/src/data/clinic';
import { useCustomDiagnoses } from '@client/src/hooks/use-custom-diagnoses';
import type { ClinicAssessmentResult } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { getClinicRecord } from '@client/src/api/clinic';
import { getAssessmentsByClinicRecordId, searchAssessments } from '@client/src/api';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getDoctorSignature, hasDoctorSignature, getSignatureDataUrl, preloadSignatures } from '@client/src/utils/doctor-signature';
import { buildPrintHtml as buildClinicPrintHtml, preloadSignatureDataUrls } from '@client/src/utils/clinic-print';
import type { ClinicRecord as SharedClinicRecord } from '@shared/api.interface';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { ErrorBoundary } from '@client/src/components/ErrorBoundary';
import { openPrintWindow } from '@client/src/utils/print-window';
import { exportHtmlAsA4Images } from '@client/src/utils/export-a4-image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;



type ErrorType = 'notFound' | 'unauthorized' | 'serverError';




async function fallbackAssessmentsByIdentity(record: ClinicRecord): Promise<ClinicAssessmentResult[]> {
  if (!record.patientName?.trim()) return [];
  const res = await searchAssessments({ userName: record.patientName.trim(), pageSize: 50 });
  const visitDay = (record.visitDate || '').slice(0, 10);
  return (res.items || [])
    .filter((item) => {
      if (record.gender && item.gender !== record.gender) return false;
      if (record.age && String(item.age) !== String(record.age)) return false;
      if (visitDay && new Date(item.createdAt).toISOString().slice(0, 10) !== visitDay) return false;
      return true;
    })
    .map((item) => ({
      id: item.id,
      scaleKey: item.scaleKey,
      scaleName: item.scaleName,
      totalScore: item.totalScore,
      resultLevel: item.resultLevel,
      resultDiagnosis: item.resultDiagnosis,
      resultSuggestion: item.resultSuggestion,
      factorScores: item.factorScores,
      createdAt: item.createdAt,
    }));
}

const ClinicRecordPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { serverSaved?: boolean; localId?: string; isEdit?: boolean; stamped?: boolean } | null;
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

  const { doctors: doctorList } = useDoctors();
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

  // 获取测评结果
  useEffect(() => {
    if (!record?.id) return;
    // 非 uuid 格式的 id（本地临时 id）不打后端
    if (!UUID_REGEX.test(record.id)) return;
    const currentRecord = record;
    if (!currentRecord) return;
    let cancelled = false;
    setAssessmentsLoading(true);
    setAssessmentsError(null);
    (async () => {
      try {
        let results = await getAssessmentsByClinicRecordId(currentRecord.id);
        if ((!results || results.length === 0) && currentRecord.patientName) {
          // 兼容先扫码测评、后保存病历导致 clinicRecordId 未回写的情况：按患者身份回捞同批次结果。
          results = await fallbackAssessmentsByIdentity(currentRecord);
        }
        if (cancelled) return;
        setAssessmentResults(results || []);
      } catch (err: unknown) {
        if (cancelled) return;
        logger.warn('获取病历测评结果失败', err);
        const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
        setAssessmentsError(axiosErr.response?.data?.error?.message || '加载测评结果失败');
        setAssessmentResults([]);
      } finally {
        if (!cancelled) setAssessmentsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [record?.id, record?.patientName, record?.gender, record?.age, record?.visitDate]);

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

      {/* 测评结果入口 */}
      <section id="assessments" className="max-w-[960px] mx-auto px-4 md:px-6 pt-6 print:hidden">
        <div className="bg-white rounded-lg border border-[#bee3f8] shadow-sm">
          <div className="px-5 py-3 border-b border-[#bee3f8] bg-[#f0f7ff] flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1a202c] flex items-center gap-2">
              <span className="inline-block w-1 h-4 bg-[#3182ce] rounded-sm" />
              测评报告 ({assessmentResults.length})
            </h2>
            {assessmentResults.length >= 2 && (
              <Link
                to={`/report/combined?ids=${assessmentResults.map((r) => r.id).join(',')}&from=clinic&clinicRecordId=${encodeURIComponent(id)}&outpatientNo=${encodeURIComponent(record.outpatientNo || record.recordNo || '')}`}
                className="flex items-center gap-1 px-3 py-1 text-[12px] bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                合并综合报告
              </Link>
            )}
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
                    </div>
                  </div>
                  <Link
                    to={`/report/${result.id}?from=clinic&clinicRecordId=${encodeURIComponent(id)}`}
                    className="flex items-center gap-1 text-[13px] text-[#3182ce] hover:text-[#2c5282] font-medium flex-shrink-0 ml-3"
                  >
                    查看报告
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              ))}
             </div>
            )}
          </div>
        </div>
      </section>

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
                  ? doctorList.filter((d) => d.name.toLowerCase().includes(q))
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
    </ErrorBoundary>
  );
};

export default ClinicRecordPage;
