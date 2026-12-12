import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { Home, ChevronRight, CheckCircle2, Loader2, AlertTriangle, AlertCircle, RotateCcw, FileText, UserRound } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig, type ScaleAssessor, SCALE_LIST_FOR_EXAM, getScaleAssessor, SCALE_ASSESSOR_LABEL } from '@client/src/data/scales';
import { PSYCHOLOGICAL_ASSESSMENT_SCALES } from '@client/src/data/clinic';
import { createAssessment, getAssessmentCode, getCompletedScaleKeys } from '@client/src/api/index';
import { getClinicRecord } from '@client/src/api/clinic';
import { calculateScore } from '@client/src/utils/scoring';
import { evaluateReliability } from '@client/src/utils/reliability';
import { ensureScaleWithQuestions } from '@client/src/utils/scale-generic-template';
import { InfoForm, type UserInfo } from '../Assessment/InfoForm';
import { QuizView } from '../Assessment/QuizView';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

type Phase = 'intro' | 'info' | 'quiz' | 'scale-complete' | 'all-done' | 'submitting' | 'error';

/**
 * 规范化量表 key：小写 + 去除非字母数字字符
 * 与 ClinicRecordPage 生成二维码时的转换规则保持一致
 */
function normalizeScaleKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * 从 scales 对象中根据 key 查找量表
 * 支持多种 key 格式：直接匹配、规范化后匹配
 * 
 * 查找优先级：
 * 1. scales 对象（完整配置）— 直接匹配、小写、规范化、反向遍历
 * 2. SCALE_LIST_FOR_EXAM（全量量表库，393个）— key/名称匹配
 * 3. PSYCHOLOGICAL_ASSESSMENT_SCALES（旧版28个临床量表）— key/名称匹配
 * 
 * 当从 2 或 3 找到时，构造最小 ScaleConfig 交由 ensureScaleWithQuestions 补全题目和计分规则
 */
function findScaleByKey(rawKey: string): ScaleConfig | null {
  if (!rawKey) return null;

  // 1. 直接匹配 scales 对象
  if (scales[rawKey]) return scales[rawKey];
  const lowerKey = rawKey.toLowerCase();
  if (scales[lowerKey]) return scales[lowerKey];
  const normalized = normalizeScaleKey(rawKey);
  if (scales[normalized]) return scales[normalized];
  for (const s of Object.values(scales)) {
    if (normalizeScaleKey(s.key) === normalized) return s;
  }

  // 2. 从 SCALE_LIST_FOR_EXAM 中查找（key 或 名称匹配）
  const examMatch = SCALE_LIST_FOR_EXAM.find((s) => {
    if (s.key.toLowerCase() === lowerKey) return true;
    if (normalizeScaleKey(s.key) === normalized) return true;
    if (s.name === rawKey) return true;
    if (s.name.toLowerCase() === lowerKey) return true;
    return false;
  });
  if (examMatch) {
    return {
      key: examMatch.key,
      name: examMatch.name,
      category: examMatch.category,
      total: 20,
      optionType: 4,
      options: ['没有', '轻度', '中度', '重度'],
      coverImage: '',
      briefIntro: '',
      intro: `本量表为${examMatch.name}，用于评估相关心理状态。请根据您最近一周的实际情况，如实回答以下问题。`,
      questions: [],
      scoreRule: { levels: [] },
      legacyRecord: true,
      // 检查清单里没题本的标准量表：不生成通用题本，按需外部施测处理
      noItemBank: true,
    };
  }

  // 3. 从 PSYCHOLOGICAL_ASSESSMENT_SCALES 中查找（旧版临床量表兼容）
  const legacyMatch = PSYCHOLOGICAL_ASSESSMENT_SCALES.find((s) => {
    if (s.key === rawKey) return true;
    if (s.key.toLowerCase() === lowerKey) return true;
    if (normalizeScaleKey(s.key) === normalized) return true;
    if (s.name === rawKey) return true;
    if (s.englishAbbr && s.englishAbbr.toLowerCase() === lowerKey) return true;
    return false;
  });
  if (legacyMatch) {
    const catMap: Record<string, string> = {
      mood: 'mood',
      anxiety: 'anxiety',
      psychotic: 'psychotic',
      cognitive: 'cognitive',
      sleep: 'sleep',
      stress: 'stress',
      other: 'other',
    };
    return {
      key: legacyMatch.key,
      name: legacyMatch.name,
      category: catMap[legacyMatch.category] ?? 'other',
      total: 20,
      optionType: 4,
      options: ['没有', '轻度', '中度', '重度'],
      coverImage: '',
      briefIntro: '',
      intro: `本量表为${legacyMatch.name}，用于评估相关心理状态。请根据您最近一周的实际情况，如实回答以下问题。`,
      questions: [],
      scoreRule: { levels: [] },
      legacyRecord: true,
    };
  }

  return null;
}

const ClinicAssessmentTaskInner: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const scaleKeysParam = searchParams.get('scales') || '';
  const clinicRecordId = searchParams.get('clinicRecordId') || '';
  const assessmentCode = searchParams.get('code') || '';
  // 医生开具（模拟门诊开单/专属码）与患者自助两条链路：前者答完不向患者展示结果，由医师出 AI 综合报告
  const isDoctorOrdered = Boolean(clinicRecordId || assessmentCode);
  const nameParam = searchParams.get('name') || '';
  const genderParam = searchParams.get('gender') || '';
  const ageParam = searchParams.get('age') || '';
  const departmentParam = searchParams.get('department') || '';
  const educationParam = searchParams.get('education') || '';
  const bedNoParam = searchParams.get('bedNo') || '';
  const inpatientNoParam = searchParams.get('inpatientNo') || '';
  const scaleKeyList = useMemo(
    () =>
      scaleKeysParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [scaleKeysParam],
  );

  const [exclusiveUsed, setExclusiveUsed] = useState<boolean>(false);
  const [codeInfo, setCodeInfo] = useState<import('@shared/api.interface').GetAssessmentCodeResponse | null>(null);
  const [codeLoading, setCodeLoading] = useState<boolean>(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [completedScaleKeys, setCompletedScaleKeys] = useState<Set<string>>(new Set());
  const [listCompletedKeys, setListCompletedKeys] = useState<Set<string>>(new Set());
  const [completedScalesLoaded, setCompletedScalesLoaded] = useState<boolean>(false);
  const [clinicRecordNo, setClinicRecordNo] = useState<string>('');

  const [userInfo, setUserInfo] = useState<UserInfo>({
    userName: nameParam,
    gender: genderParam,
    age: ageParam,
    department: departmentParam,
    education: educationParam || '初中',
    maritalStatus: '未婚',
    isAnonymous: false,
    autoNext: true,
    enableReliability: true,
  });
  const userInfoRef = useRef(userInfo);
  useEffect(() => {
    userInfoRef.current = userInfo;
  }, [userInfo]);

  // 测评码一次性校验（后端校验，优先级高于 localStorage）
  useEffect(() => {
    if (!assessmentCode) return;
    let cancelled = false;
    setCodeLoading(true);
    setCodeError(null);
    (async () => {
      try {
        const info = await getAssessmentCode(assessmentCode);
        if (cancelled) return;
        setCodeInfo(info);
        if (info.used) {
          setExclusiveUsed(true);
        }
        // 从测评码预填患者信息（优先级低于已有的 URL 参数）
        if (info.patientName || info.patientKey) {
          setUserInfo((prev) => ({
            ...prev,
            userName: prev.userName || info.patientName || '',
          }));
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } }; message?: string };
        const status = axiosErr.response?.status;
        const serverMsg = axiosErr.response?.data?.error?.message || '测评码校验失败';
        // 409（码曾完成/过期/失效）不再硬拦截：是否可作答由“是否仍有未完成量表”决定，
        // 补开量表后允许续答并跳过已答项；其余校验错误才记入 codeError。
        if (status !== 409) {
          setCodeError(serverMsg);
        }
      } finally {
        if (!cancelled) setCodeLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [assessmentCode]);

  // 专属码一次性检查 + 后台扫码自动带出患者信息 + 拉取已完成量表
  useEffect(() => {
    if (!clinicRecordId) return;

    // 先检查 localStorage 是否已使用（仅作记录，不再作为整码拦截依据；
    // 是否可作答以"是否还有未完成量表"为准，补开量表后可续答并跳过已答项）
    try {
      const raw = localStorage.getItem('clinic_exclusive_used');
      if (raw) {
        const usedMap = JSON.parse(raw) as Record<string, { used: boolean; scaleKey: string; submittedAt: string }>;
        if (usedMap[clinicRecordId]?.used) {
          // 标记曾完成过，但不拦截进入；由 completedScaleKeys 跳过已答量表
        }
      }
    } catch (_e) {
      // ignore parse error
    }

    let cancelled = false;

    // 后台扫码：根据病历记录自动填充患者信息
    (async () => {
      try {
        const rec = await getClinicRecord(clinicRecordId);
        if (cancelled) return;
        if (rec) {
          setClinicRecordNo(rec.recordNo || '');
          setUserInfo((prev) => ({
            ...prev,
            userName: prev.userName || rec.patientName || '',
            gender: prev.gender || rec.gender || '',
            age: prev.age || (rec.age ? String(rec.age) : ''),
            department: prev.department || rec.department || '',
            education: prev.education || rec.education || '初中',
          }));
        }
      } catch (err: unknown) {
        logger.warn('获取病历信息失败', err);
      }
    })();

    // 拉取该病历下已完成的量表 key；云端无本地病历号时，按患者姓名/性别/年龄兜底匹配
    (async () => {
      try {
        const res = await getCompletedScaleKeys(clinicRecordId, {
          userName: nameParam,
          gender: genderParam,
          age: ageParam,
          scaleKeys: scaleKeyList,
          code: assessmentCode || undefined,
        });
        if (cancelled) return;
        const keys = new Set<string>(res?.scaleKeys ?? []);
        try {
          const cacheKey = `clinic-task-completed:v1:${clinicRecordId || 'na'}:${assessmentCode || 'na'}`;
          const rawDone = localStorage.getItem(cacheKey);
          if (rawDone) {
            const doneMap = JSON.parse(rawDone) as Record<string, boolean>;
            for (const key of Object.keys(doneMap)) {
              if (doneMap[key]) keys.add(key);
            }
          }
        } catch (_e) {
          // localStorage 不可用时以服务端为准
        }
        setCompletedScaleKeys(keys);
      } catch (err: unknown) {
        logger.warn('获取已完成量表列表失败', err);
      } finally {
        if (!cancelled) setCompletedScalesLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [clinicRecordId, nameParam, genderParam, ageParam, scaleKeyList]);

  // 判断是否为只读模式：有病历ID或已传入个人信息时，信息表单只读
  const hasPrefilledInfo = Boolean(
    clinicRecordId || nameParam || genderParam || ageParam || departmentParam || educationParam,
  );

  type TaskScaleItem = { scale: ScaleConfig; hasQuestions: boolean; completed: boolean; noItemBank: boolean; assessor: ScaleAssessor };

  const scaleItems: TaskScaleItem[] = useMemo(() => {
    const result: TaskScaleItem[] = [];
    const seenKeys = new Set<string>();
    for (const key of scaleKeyList) {
      let s: ScaleConfig | null = null;
      try {
        s = findScaleByKey(key);
      } catch (e) {
        logger.warn(`[ClinicAssessmentTask] 量表查找失败："${key}"`, e);
        continue;
      }
      if (s) {
        if (seenKeys.has(s.key)) continue;
        seenKeys.add(s.key);
        let enhanced: ScaleConfig;
        try {
          // 用通用模板补全：确保每个量表都有题目和计分规则
          enhanced = ensureScaleWithQuestions(s);
        } catch (e) {
          logger.warn(`[ClinicAssessmentTask] 量表补全失败："${key}"`, e);
          continue;
        }
        const completed = completedScaleKeys.has(s.key);
        const noItemBank = Boolean(enhanced.noItemBank) || (enhanced.questions?.length ?? 0) === 0;
        const assessor = enhanced.assessor ?? getScaleAssessor(enhanced.name);
        result.push({ scale: enhanced, hasQuestions: !noItemBank, completed, noItemBank, assessor });
      } else {
        logger.warn(`[ClinicAssessmentTask] 未找到量表："${key}"`);
      }
    }
    return result;
  }, [scaleKeyList, completedScaleKeys]);

  // 无本地题本的自评量表：不参与在线作答，只提示需外部施测/医师录入
  const blockedScaleItems = useMemo(
    () => scaleItems.filter((it) => it.noItemBank && it.assessor === 'self'),
    [scaleItems],
  );
  const answerableScaleItems = useMemo(
    () => scaleItems.filter((it) => !it.noItemBank),
    [scaleItems],
  );
  // 患者扫码页只列患者自评量表；医师/护士/知情者他评量表一律由病历页专门入口完成
  const patientAnswerableItems = useMemo(
    () => answerableScaleItems.filter((it) => it.assessor === 'self'),
    [answerableScaleItems],
  );
  const clinicianScaleItems = useMemo(
    () => answerableScaleItems.filter((it) => it.assessor !== 'self'),
    [answerableScaleItems],
  );
  const clinicianNoBankItems = useMemo(
    () => scaleItems.filter((it) => it.noItemBank && it.assessor !== 'self'),
    [scaleItems],
  );
  const allClinicianItems = useMemo(
    () => [...clinicianScaleItems, ...clinicianNoBankItems],
    [clinicianScaleItems, clinicianNoBankItems],
  );
  const pendingScaleItems = useMemo(
    () => patientAnswerableItems.filter((it) => !it.completed),
    [patientAnswerableItems],
  );
  const clinicianPendingItems = useMemo(
    () => allClinicianItems.filter((it) => !it.completed),
    [allClinicianItems],
  );
  // 全部患者可答量表都已完成（需要等已完成列表加载完毕再判断）
  const allCompleted = clinicRecordId && completedScalesLoaded
    ? patientAnswerableItems.length > 0 && pendingScaleItems.length === 0
    : false;

  const validScales = pendingScaleItems.map((it) => it.scale);

  const [phase, setPhase] = useState<Phase>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // 当前量表的答案与时间戳（关键：必须由父组件维护并传入 QuizView）
  const [answers, setAnswers] = useState<number[]>([]);
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);

  const currentScale = validScales[currentIndex];
  const isLast = currentIndex === validScales.length - 1;
  const totalScales = pendingScaleItems.length;

  const handleStart = useCallback(() => {
    setPhase('info');
  }, []);

  const handleInfoSubmit = useCallback((info: UserInfo) => {
    setUserInfo(info);
    userInfoRef.current = info;
    // 初始化第一个量表的答案状态
    setAnswers([]);
    setAnswerTimestamps([]);
    setPhase('quiz');
  }, []);

  const submitOne = useCallback(
    async (scale: ScaleConfig, answers: number[], timestamps: number[]) => {
      const info = userInfoRef.current;
      const scoringResult = calculateScore(scale, answers, info.gender);
      const reliability = info.enableReliability
        ? evaluateReliability(answers, timestamps)
        : null;
      const durationMs =
        timestamps.length > 1 ? timestamps[timestamps.length - 1] - timestamps[0] : 0;

      // localStorage 在部分嵌入/隐私模式下会抛 SecurityError，必须兜住
      let userToken: string | null = null;
      try {
        userToken = localStorage.getItem('user_token');
      } catch (_e) {
        userToken = null;
      }
      const response = await createAssessment(
        {
          scaleKey: scale.key,
          scaleName: scale.name,
          userName: info.isAnonymous ? '匿名' : info.userName || '匿名',
          gender: info.gender,
          age: info.age,
          education: info.education,
          maritalStatus: info.maritalStatus,
          isAnonymous: info.isAnonymous,
          answers,
          totalScore: scoringResult.totalScore,
          factorScores: scoringResult.factorScores,
          resultLevel: scoringResult.resultLevel,
          resultDiagnosis: scoringResult.resultDiagnosis,
          resultSuggestion: scoringResult.resultSuggestion,
          symptomDescription: scoringResult.symptomDescription,
          reliability,
          durationMs,
          ...(clinicRecordId ? { clinicRecordId } : {}),
          ...(clinicRecordNo ? { clinicRecordNo } : {}),
          ...(assessmentCode ? { assessmentCode } : {}),
          issuedFromClinicTask: true,
        },
        userToken ?? undefined,
      );
      return response.id;
    },
    [clinicRecordId, clinicRecordNo, assessmentCode],
  );

  const handleComplete = useCallback(
    async (finalAnswers: number[], timestamps: number[]) => {
      if (!currentScale) return;
      setPhase('submitting');
      setSubmitError(null);
       try {
         const id = await submitOne(currentScale, finalAnswers, timestamps);
         const newIds = [...completedIds, id];
         setCompletedIds(newIds);
         // 只从列表隐藏，不立即改 completedScaleKeys，避免 currentIndex 错位跳过下一项
         setListCompletedKeys((prev) => {
           const next = new Set(prev);
           next.add(currentScale.key);
           return next;
         });
         try {
           const cacheKey = `clinic-task-completed:v1:${clinicRecordId || 'na'}:${assessmentCode || 'na'}`;
           const rawDone = localStorage.getItem(cacheKey);
           const doneMap: Record<string, boolean> = rawDone ? JSON.parse(rawDone) : {};
           doneMap[currentScale.key] = true;
           localStorage.setItem(cacheKey, JSON.stringify(doneMap));
         } catch (_e) {
           // localStorage 不可用时仍以服务端已完成列表为准
         }
         // 专属码：最后一个量表提交成功后标记为已使用
         if (isLast && clinicRecordId) {
           try {
             const raw = localStorage.getItem('clinic_exclusive_used');
             const usedMap: Record<string, { used: boolean; scaleKey: string; submittedAt: string }> =
               raw ? JSON.parse(raw) : {};
             usedMap[clinicRecordId] = {
               used: true,
               scaleKey: currentScale.key,
               submittedAt: new Date().toISOString(),
             };
             localStorage.setItem('clinic_exclusive_used', JSON.stringify(usedMap));
           } catch (_e) {
             // ignore
           }
         }
         if (isLast) {
           setCompletedScaleKeys((prev) => {
             const next = new Set(prev);
             next.add(currentScale.key);
             return next;
           });
           setPhase('all-done');
           // 全部完成后停留在当前页面展示报告入口，不再跳转到不存在的复合报告页
         } else {
           setPhase('scale-complete');
         }
      } catch (err) {
        logger.error('提交失败', err);
        const axiosErr = err as {
          response?: { status?: number; data?: { error?: { message?: string } } };
          message?: string;
        };
        const status = axiosErr.response?.status;
        const serverMsg = axiosErr.response?.data?.error?.message;
        /* 409 不一定是测评码已被使用：也可能是历史作答/并发提交。
           这里不能直接把 exclusiveUsed 置真，否则患者会被“测评码已使用”页挡住，连重试都做不了。 */
        const fallback =
          status === 404
            ? '提交接口不存在（404），请联系技术人员处理'
            : status && status >= 500
              ? '服务器异常，请稍后重试'
              : !axiosErr.response
                ? '网络异常，请检查网络后重试'
                : '提交失败，请稍后重试';
        setSubmitError(serverMsg || fallback);
        setPhase('quiz');
      }
    },
    [currentScale, completedIds, isLast, navigate, submitOne],
  );

  const handleNextScale = useCallback(() => {
    setCurrentIndex((i) => i + 1);
    // 切换量表时重置答案状态
    setAnswers([]);
    setAnswerTimestamps([]);
    setPhase('quiz');
  }, []);

  // 测评码加载中
  if (codeLoading && assessmentCode) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3" style={{ color: '#3182ce' }} />
          <p className="text-[#4a5568]">校验测评码中...</p>
        </div>
      </div>
    );
  }

  // 测评码校验错误
  if (codeError && assessmentCode && !codeInfo && !exclusiveUsed) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">测评码校验失败</h2>
          <p className="text-sm text-[#4a5568] mb-6">{codeError}</p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  // 专属码已使用：仅当确无待答量表时才拦截；若补开了新量表（仍有待答项），
  // 放行进入续答，已完成量表由 completedScaleKeys 自动跳过。
  const shouldBlockUsed =
    exclusiveUsed &&
    pendingScaleItems.length === 0 &&
    !clinicRecordId;
  if (shouldBlockUsed) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">该测评码已完成测评，不可重复作答</h2>
          <p className="text-sm text-[#4a5568] mb-6">
            每份病历的专属测评码只能使用一次。如需重新测评，请联系医生开具新的测评单。
          </p>
          <div className="flex flex-col gap-3">
            {!isDoctorOrdered && codeInfo?.assessmentId && (
              <Button
                onClick={() => navigate(`/report/${codeInfo.assessmentId}?from=clinic&clinicRecordId=${encodeURIComponent(clinicRecordId)}`)}
                className="w-full"
              >
                查看报告
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="w-full"
            >
              <Home className="w-4 h-4 mr-2" />
              返回首页
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 全部患者可答量表都已完成（仅有裸码时拦截；带病历仍展示结果卡片）
  if (allCompleted && !clinicRecordId) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">该患者已完成全部自评量表</h2>
          <p className="text-sm text-[#4a5568] mb-6">
            本次开具的 {patientAnswerableItems.length} 个患者自评量表均已完成测评。
            {clinicianPendingItems.length > 0 && (
              <span className="block mt-2 text-amber-700">
                另有 {clinicianPendingItems.length} 个医师/护士他评量表（{clinicianPendingItems.map((it) => it.scale.name).join('、')}）需由医生或护士在病历页「医师/护士评定」入口完成。
              </span>
            )}
            {!clinicianPendingItems.length && '如需重新测评，请联系医生开具新的测评单。'}
            {isDoctorOrdered && '检查结果需经 AI 综合分析，请联系医师打印或导出综合报告单。'}
          </p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  // 本单全部是医师/护士他评量表：患者扫码页不提供作答入口
  if (patientAnswerableItems.length === 0 && allClinicianItems.length > 0) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">本单量表需由医师/护士评定</h2>
          <p className="text-sm text-[#4a5568] mb-3">
            本次开具的 {allClinicianItems.length} 个量表（{allClinicianItems.map((it) => `${it.scale.name}·${SCALE_ASSESSOR_LABEL[it.assessor]}`).join('、')}）为他评量表，患者本人不能作答。
          </p>
          <p className="text-sm text-[#4a5568] mb-6">
            请医生或护士登录后在门诊病历页的「医师/护士评定」入口完成评定。
          </p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  // 本次开具的量表全部没有本地题本：不做在线作答，提示外部施测后由医师录入
  if (patientAnswerableItems.length === 0 && blockedScaleItems.length > 0) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">该量表暂无本地题本</h2>
          <p className="text-sm text-[#4a5568] mb-3">
            本次开具的 {blockedScaleItems.length} 个量表（{blockedScaleItems.map((it) => it.scale.name).join('、')}）尚未录入标准题本，不能在线作答，也不做自动计分。
          </p>
          <p className="text-sm text-[#4a5568] mb-6">
            请在纸质或外部系统完成施测后，由医师在门诊病历中录入总分与结论。
          </p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  if (scaleItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <p className="text-[#4a5568] mb-4">未找到有效的测评量表</p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#f1f5f9' }}>
      <div className="mx-auto" style={{ maxWidth: 560 }}>
        {phase === 'intro' && (
          <div style={{ paddingBottom: 26 }}>
            <div style={{ height: 5, background: 'linear-gradient(90deg,#1e3a8a,#1d4ed8,#3b82f6)' }} />
            <div style={{ padding: '14px 16px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 2px 0' }}>
                <img src={nailongEmblem} alt="院徽" style={{ width: 40, height: 40, objectFit: 'contain', flexShrink: 0 }} />
                <div style={{ minWidth: 0, display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', width: 'fit-content', maxWidth: '100%' }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f2a5f', letterSpacing: '5.4px', whiteSpace: 'nowrap', lineHeight: 1.25, width: 'fit-content' }}>
                      奶龙国第一人民医院
                    </div>
                    <div aria-label="NAILONGGUO FIRST PEOPLE'S HOSPITAL" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 6.2, fontWeight: 600, color: '#64748b', letterSpacing: 0, whiteSpace: 'nowrap', fontFamily: 'Georgia, "Times New Roman", serif', marginTop: 3 }}>
                      {Array.from("NAILONGGUO FIRST PEOPLE'S HOSPITAL").map((ch, i) => (
                        <span key={i} style={{ display: 'inline-block' }}>{ch === ' ' ? '\u00A0' : ch}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 14, borderRadius: 16, background: 'linear-gradient(135deg,#172554 0%,#1e40af 48%,#3b82f6 100%)', padding: '16px', color: '#fff', boxShadow: '0 10px 24px rgba(30,64,175,.22)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <UserRound size={24} color="#fff" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: '1px' }}>{userInfo.userName || nameParam || '患者'}</span>
                      <span style={{ fontSize: 12.5, opacity: .9 }}>{userInfo.age || ageParam}岁　{userInfo.gender || genderParam}</span>
                    </div>
                    <div style={{ marginTop: 5, fontSize: 12.5, opacity: .85 }}>
                      床号：{bedNoParam || '—'}　住院号：{inpatientNoParam || '—'}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 10, fontSize: 12.5, opacity: .9 }}>
                  科室：{userInfo.department || departmentParam || '—'}
                </div>
              </div>

              <div style={{ marginTop: 14, marginBottom: 8, fontSize: 12, color: '#64748b' }}>
                本次共 {scaleItems.length} 项，待完成 {pendingScaleItems.filter((it) => !listCompletedKeys.has(it.scale.key)).length} 项
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {pendingScaleItems.filter((it) => !listCompletedKeys.has(it.scale.key)).map((item) => (
                  <div
                    key={item.scale.key}
                    style={{ display: 'grid', gridTemplateColumns: '36px minmax(0,1fr) auto', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 14, padding: '11px 12px', boxShadow: '0 2px 10px rgba(15,23,42,.06)' }}
                  >
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={17} color="#fff" />
                    </div>
                    <div style={{ fontSize: 14.5, fontWeight: 600, color: '#0f172a', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.scale.name}
                    </div>
                    {item.completed ? (
                      <button
                        type="button"
                        onClick={() => clinicRecordId && navigate(`/clinic/record/${clinicRecordId}`)}
                        style={{ border: 0, borderRadius: 999, padding: '7px 13px', background: '#eff6ff', color: '#1d4ed8', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}
                      >
                        查看结果
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStart}
                        style={{ border: 0, borderRadius: 999, padding: '7px 13px', background: '#2563eb', color: '#fff', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}
                      >
                        开始作答
                      </button>
                    )}
                  </div>
                ))}

                {blockedScaleItems.map((item) => (
                  <div key={`blocked-${item.scale.key}`} style={{ display: 'grid', gridTemplateColumns: '36px minmax(0,1fr) auto', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 14, padding: '11px 12px', boxShadow: '0 2px 10px rgba(15,23,42,.06)' }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={17} color="#fff" />
                    </div>
                    <div style={{ fontSize: 14.5, fontWeight: 600, color: '#334155', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.scale.name}</div>
                    <span style={{ color: '#94a3b8', fontSize: 12.5, whiteSpace: 'nowrap' }}>暂无题本</span>
                  </div>
                ))}

                {allClinicianItems.map((item) => (
                  <div key={`clinician-${item.scale.key}`} style={{ display: 'grid', gridTemplateColumns: '36px minmax(0,1fr) auto', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 14, padding: '11px 12px', boxShadow: '0 2px 10px rgba(15,23,42,.06)' }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={17} color="#fff" />
                    </div>
                    <div style={{ fontSize: 14.5, fontWeight: 600, color: '#334155', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.scale.name}</div>
                    {item.completed ? (
                      <button
                        type="button"
                        onClick={() => clinicRecordId && navigate(`/clinic/record/${clinicRecordId}`)}
                        style={{ border: 0, borderRadius: 999, padding: '7px 13px', background: '#f1f5f9', color: '#475569', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}
                      >
                        查看结果
                      </button>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: 12.5, whiteSpace: 'nowrap' }}>医师评定</span>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 12, borderRadius: 12, background: '#e8f0fe', padding: '11px 13px', fontSize: 12, color: '#475569', lineHeight: 1.8 }}>
                {isDoctorOrdered
                  ? '请在安静环境下完成，所有题目均为必答。完成后结果将提交医师，由医师出具 AI 综合报告单。'
                  : '请在安静环境下完成，所有题目均为必答。测评完成后将生成综合报告。'}
              </div>

              {pendingScaleItems.length > 0 ? (
                <button
                  type="button"
                  onClick={handleStart}
                  style={{ marginTop: 14, width: '100%', border: 0, borderRadius: 12, background: '#2563eb', color: '#fff', height: 46, fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, boxShadow: '0 6px 16px rgba(37,99,235,.28)' }}
                >
                  开始测评
                  <ChevronRight size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => clinicRecordId && navigate(`/clinic/record/${clinicRecordId}`)}
                  style={{ marginTop: 14, width: '100%', border: 0, borderRadius: 12, background: '#2563eb', color: '#fff', height: 46, fontSize: 16, fontWeight: 600 }}
                >
                  查看测评结果
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'info' && currentScale && (
          <InfoForm
            scale={currentScale}
            userInfo={userInfo}
            onStart={handleInfoSubmit}
            onBack={() => setPhase('intro')}
            readOnly={hasPrefilledInfo}
          />
        )}

        {(phase === 'quiz' || phase === 'submitting') && currentScale && (
          <div>
            <div className="bg-white rounded-lg shadow-sm mb-3 p-3 flex items-center justify-between text-sm">
              <span className="text-[#4a5568]">
                 第 {currentIndex + 1} / {totalScales} 个量表
               </span>
              <span className="text-[#2c5282] font-medium">{currentScale.name}</span>
            </div>
            <QuizView
              key={currentScale.key}
              scale={currentScale}
              autoNext={userInfo.autoNext}
              answers={answers}
              onAnswersChange={setAnswers}
              onTimestampsChange={setAnswerTimestamps}
              onComplete={handleComplete}
              onBackHome={() => navigate('/')}
            />
            {phase === 'quiz' && submitError && (
              <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                提交失败：{submitError}
              </div>
            )}
            {phase === 'submitting' && (
              <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 text-[#3182ce] animate-spin" />
                  <p className="text-sm text-[#4a5568]">正在提交...</p>
                  {submitError && (
                    <p className="text-xs text-red-500">{submitError}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {phase === 'scale-complete' && currentScale && (
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#38a169] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#1a202c] mb-2">
              {currentScale.name} 已完成
            </h2>
             <p className="text-sm text-[#4a5568] mb-6">
                  还剩 {validScales.length - currentIndex - 1} 个量表
                </p>
            <Button onClick={handleNextScale}>
              继续下一个
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {phase === 'all-done' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="text-center mb-6">
              <CheckCircle2 className="w-12 h-12 text-[#38a169] mx-auto mb-3" />
              <h2 className="text-lg font-bold text-[#1a202c] mb-2">
                {isDoctorOrdered ? '本次检查已完成' : '全部测评已完成'}
              </h2>
              <p className="text-sm text-[#4a5568]">
                {isDoctorOrdered
                  ? `已提交 ${completedIds.length} 个量表的作答记录`
                  : `共完成 ${completedIds.length} 个量表，点击下方查看各自报告`}
              </p>
            </div>
            {isDoctorOrdered ? (
              <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-4 mb-6 text-left">
                <p className="text-sm font-medium text-amber-800 mb-1">检查结果需经 AI 综合分析</p>
                <p className="text-sm leading-6 text-amber-700">
                  您的作答记录与评分已提交，结果不在此页面展示。
                  请联系医师打印或导出综合报告单，报告中会给出 AI 综合分析解读。
                </p>
              </div>
            ) : (
              <div className="space-y-2 mb-6">
                {completedIds.map((id, idx) => {
                  const scale = pendingScaleItems[idx]?.scale;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between p-3 bg-[#f7fafc] rounded-md hover:bg-[#ebf8ff] transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-[#38a169] text-white text-xs flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-medium text-[#1a202c] truncate">
                          {scale?.name || `量表 ${idx + 1}`}
                        </span>
                      </div>
                      <Link
                        to={`/report/${id}?from=clinic&clinicRecordId=${encodeURIComponent(clinicRecordId)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[13px] text-[#3182ce] hover:text-[#2c5282] font-medium flex-shrink-0 ml-3"
                      >
                        查看报告
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {clinicRecordId && !isDoctorOrdered && (
                <Button
                  variant="outline"
                  onClick={() => navigate(`/clinic/record/${clinicRecordId}`)}
                >
                  返回病历
                </Button>
              )}
              <Button onClick={() => navigate('/')}>
                <Home className="w-4 h-4 mr-2" />
                返回首页
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 测评任务页：内层再包一层错误兜底。
 * 平台级 ErrorBoundary 的 fallback 是整屏"页面加载遇到问题"，
 * 患者扫码遇到任何未预期异常就只能看到白屏、无法自助恢复。
 */
const ClinicAssessmentTaskPage: React.FC = () => (
  <ErrorBoundary
    fallbackRender={({ error, resetErrorBoundary }) => (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-lg bg-white p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto mb-3 h-12 w-12 text-amber-500" />
          <h2 className="mb-2 text-lg font-bold text-[#1a202c]">测评页面加载异常</h2>
          <p className="mb-2 text-sm text-[#4a5568]">
            页面初始化时出现异常，可点击下方按钮重试；多次失败请联系医生。
          </p>
          {(error as Error)?.message && (
            <p className="mb-4 break-words rounded bg-slate-50 px-2 py-1 text-xs text-slate-500">
              {(error as Error).message}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <Button onClick={() => resetErrorBoundary()} className="w-full">
              <RotateCcw className="mr-2 h-4 w-4" />
              重试
            </Button>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="w-full"
            >
              <Home className="mr-2 h-4 w-4" />
              刷新页面
            </Button>
          </div>
        </div>
      </div>
    )}
  >
    <ClinicAssessmentTaskInner />
  </ErrorBoundary>
);

export default ClinicAssessmentTaskPage;
