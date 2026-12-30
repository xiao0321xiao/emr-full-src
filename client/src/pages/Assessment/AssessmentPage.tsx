import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Home, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { scales, SCALE_LIST_FOR_EXAM, getScaleAssessor } from '@client/src/data/scales';
import { ensureScaleWithQuestions } from '@client/src/utils/scale-generic-template';
import { createAssessment, getPublicSettings, getUserProfile, getAssessmentCode } from '@client/src/api/index';
import { getClinicRecord } from '@client/src/api/clinic';
import { calculateScore } from '@client/src/utils/scoring';
import { evaluateReliability } from '@client/src/utils/reliability';
import { usePageLoadTimer } from '@client/src/hooks/usePageLoadTimer';
import { InfoForm, type UserInfo, type PublicSettings } from './InfoForm';
import { QuizView } from './QuizView';
import {
  restoreBatchState,
  advanceBatch,
  saveBatchState,
  clearBatchState,
  saveBatchPatientInfo,
  type BatchState,
} from '@client/src/utils/batch-assessment';

type AssessmentPhase = 'info' | 'quiz' | 'submitting' | 'done';

export const AssessmentPage: React.FC = () => {
  usePageLoadTimer('assessment');
  const { scaleKey } = useParams<{ scaleKey: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clinicRecordId = searchParams.get('clinicRecordId');
  const assessmentCode = searchParams.get('code');
  const taskId = searchParams.get('taskId');
  const taskPatientName = searchParams.get('patientName')?.trim() ?? '';
  const taskPatientGender = searchParams.get('gender')?.trim() ?? '';
  const taskPatientAge = searchParams.get('age')?.trim() ?? '';
  const clinicRecordNoParam = searchParams.get('clinicRecordNo')?.trim() ?? '';
  /* 从患者端「自助量表检查」进入：答完自动回到患者端报告查询 */
  const fromPatientPortal = searchParams.get('from') === 'portal';
  const staffMode = searchParams.get('staff') === '1' && Boolean(clinicRecordId);
  // 专属测评码（患者自助、无病历）答完仍只显示完成页，不展示报告；
  // 门诊病历里的评定（clinicRecordId）提交后必须进入报告页，否则“提交并生成报告”会停在完成页。
  const isExternalCodeOnly = Boolean(assessmentCode && !clinicRecordId);
  // 医生开具（门诊病历/专属码）的提示条仍使用该标记，与“提交后是否出报告”分开。
  const isDoctorOrdered = Boolean(clinicRecordId || assessmentCode);

  const scale = useMemo(() => {
    if (!scaleKey) return undefined;

    // 1. 先在完整量表中查找
    if (scales[scaleKey]) {
      return ensureScaleWithQuestions(scales[scaleKey]);
    }

    // 2. 在 SCALE_LIST_FOR_EXAM 中查找（EXTRA 量表）
    const examMatch = SCALE_LIST_FOR_EXAM.find((s) => s.key === scaleKey);
    if (examMatch) {
      const minimal: typeof scales[string] = {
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
      };
      return ensureScaleWithQuestions(minimal);
    }

    return undefined;
  }, [scaleKey]);

  /* 患者端不显示「（自评）/（他评）」这类医师侧标注（与医院任务扫码页一致）；
     医护评定模式（staff=1）保留标注，避免医生选错评定口径。 */
  const displayScale = useMemo(() => {
    if (!scale || staffMode) return scale;
    const name = scale.name.replace(/（自评）|（他评）|\(自评\)|\(他评\)/g, '').trim();
    return name === scale.name ? scale : { ...scale, name };
  }, [scale, staffMode]);

  const portalPname = (searchParams.get('pname') || '').trim();
  const [phase, setPhase] = useState<AssessmentPhase>('info');
  const [userInfo, setUserInfo] = useState<UserInfo>({
    userName: portalPname,
    gender: '',
    age: '',
    department: '',
    education: '初中',
    maritalStatus: '未婚',
    isAnonymous: false,
    autoNext: true,
    enableReliability: true,
  });
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [clinicRecordLoaded, setClinicRecordLoaded] = useState(!clinicRecordId);
  const [clinicRecordNo, setClinicRecordNo] = useState(clinicRecordNoParam);
  const [infoReadOnly, setInfoReadOnly] = useState(false);
  const [batchState, setBatchState] = useState<BatchState | null>(null);
  const batchStateRef = useRef<BatchState | null>(null);
  const batchAutoInfoRef = useRef<string | null>(null);

  /* 单量表作答草稿：手机答长量表时刷新/误关会丢全部进度（批量模式本身已有 batchState 持久化）。
     草稿含本人身份信息，只落在本机 localStorage，提交成功后立即删除。 */
  type AssessmentDraft = {
    answers: Array<number | null>;
    timestamps: number[];
    index: number;
    userInfo?: UserInfo;
  };
  const draftStorageKey = `assessment-draft:v1:${scaleKey || 'na'}:${assessmentCode || 'na'}:${clinicRecordId || 'na'}:${taskId || 'na'}`;
  const readAssessmentDraft = (): AssessmentDraft | null => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AssessmentDraft;
      return parsed && Array.isArray(parsed.answers) ? parsed : null;
    } catch {
      return null;
    }
  };
  const removeAssessmentDraft = () => {
    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      /* ignore */
    }
  };
  const [draftPrompt, setDraftPrompt] = useState<{ answered: number; index: number } | null>(null);

  // 测评码状态
  const [codeInfo, setCodeInfo] = useState<{
    code: string;
    scaleKey?: string;
    scaleName?: string;
    patientName?: string;
    expiresAt?: string;
  } | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeLoading, setCodeLoading] = useState(!!assessmentCode);
  const [codeScaleMismatch, setCodeScaleMismatch] = useState(false);
  const userInfoRef = useRef(userInfo);
  /* 防重复提交：请求在飞时忽略再次提交，避免同一次作答落两条记录 */
  const submittingRef = useRef(false);
  useEffect(() => {
    userInfoRef.current = userInfo;
  }, [userInfo]);

  // 加载病历信息（扫码进入，优先级最高，填充后锁定只读）
  useEffect(() => {
    if (!clinicRecordId) {
      setClinicRecordLoaded(true);
      return;
    }

    let cancelled = false;
    getClinicRecord(clinicRecordId)
      .then((record) => {
        if (cancelled) return;
        if (record) {
          setClinicRecordNo(record.recordNo || '');
          setUserInfo((prev) => ({
            ...prev,
            userName: record.patientName || prev.userName,
            gender: record.gender || prev.gender,
            age: record.age || prev.age,
            department: record.department || prev.department,
            isAnonymous: false,
          }));
          setInfoReadOnly(true);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载病历信息失败', err);
        // 失败不阻塞，降级为可编辑
      })
      .finally(() => {
        if (!cancelled) setClinicRecordLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [clinicRecordId]);

  // 门诊任务二维码自带患者信息：扫码后直接锁定，避免患者重复填写或写错身份
  useEffect(() => {
    if (!taskPatientName && !taskPatientGender && !taskPatientAge) return;
    setUserInfo((prev) => ({
      ...prev,
      userName: taskPatientName || prev.userName,
      gender: taskPatientGender || prev.gender,
      age: taskPatientAge || prev.age,
      isAnonymous: false,
    }));
    setInfoReadOnly(true);
  }, [taskPatientName, taskPatientGender, taskPatientAge]);

  // 加载用户资料（登录用户自动填充）— 病历信息已填充时跳过姓名性别年龄
  useEffect(() => {
    // 病历加载完成后再决定是否拉用户信息
    if (!clinicRecordLoaded) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('user_token') : null;
    if (!token) {
      setProfileLoaded(true);
      return;
    }

    let cancelled = false;
    getUserProfile()
      .then((profile) => {
        if (cancelled) return;
        setUserInfo((prev) => {
          // 病历模式下，不覆盖病历数据
          if (infoReadOnly) {
            return { ...prev };
          }
          // 登录用户自动填充个人资料中的信息（已有值的不覆盖）
          return {
            ...prev,
            userName: prev.userName || profile.realName || profile.username,
            gender: prev.gender || profile.gender || '',
            age: prev.age || profile.age || '',
            education: prev.education || '',
            maritalStatus: prev.maritalStatus || '',
            isAnonymous: false,
          };
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载用户资料失败', err);
        // 失败不阻塞测评流程，使用默认值
      })
      .finally(() => {
        if (!cancelled) setProfileLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [clinicRecordLoaded, infoReadOnly]);

  // 批量测评：从 URL batch 参数 / sessionStorage 恢复状态
  useEffect(() => {
    if (!scaleKey) return;
    const restored = restoreBatchState(searchParams, scaleKey);
    batchStateRef.current = restored;
    setBatchState(restored);
  }, [searchParams, scaleKey]);

  /* 批量测评第 2 个量表起：第一步已填过姓名/性别/年龄/文化程度/婚姻状况，
     这里直接沿用并跳过信息页进入答题，不再让人重复填写一遍。 */
  useEffect(() => {
    if (staffMode) return;
    if (!batchState || batchState.scales.length <= 1) return;
    if (batchState.currentIndex <= 0) return;
    const info = batchState.patientInfo;
    if (!info || !info.gender || !info.age) return;
    const stamp = `${batchState.currentIndex}|${info.userName}|${info.gender}|${info.age}`;
    if (batchAutoInfoRef.current === stamp) return;
    batchAutoInfoRef.current = stamp;

    const merged: UserInfo = {
      ...userInfoRef.current,
      userName: info.isAnonymous ? '匿名' : info.userName || userInfoRef.current.userName,
      gender: info.gender || userInfoRef.current.gender,
      age: info.age || userInfoRef.current.age,
      education: info.education || userInfoRef.current.education,
      maritalStatus: info.maritalStatus || userInfoRef.current.maritalStatus,
      isAnonymous: info.isAnonymous ?? userInfoRef.current.isAnonymous,
    };
    setUserInfo(merged);
    userInfoRef.current = merged;
    setInfoReadOnly(true);
    setAnswers([]);
    setAnswerTimestamps([]);
    setQuizIndex(0);
    setPhase('quiz');
  }, [batchState, staffMode]);

  // 加载测评码信息
  useEffect(() => {
    if (!assessmentCode) {
      setCodeLoading(false);
      return;
    }

    let cancelled = false;
    setCodeLoading(true);
    setCodeError(null);

    getAssessmentCode(assessmentCode)
      .then((info) => {
        if (cancelled) return;
        // 检查量表是否匹配
        if (info.scaleKey && scaleKey && info.scaleKey !== scaleKey) {
          setCodeScaleMismatch(true);
          setCodeInfo(info);
          setCodeLoading(false);
          return;
        }
        setCodeInfo(info);
        // 有患者姓名时自动填充并锁定只读
        if (info.patientName) {
          setUserInfo((prev) => ({
            ...prev,
            userName: info.patientName || prev.userName,
            isAnonymous: false,
          }));
          setInfoReadOnly(true);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
        setCodeError(axiosErr.response?.data?.error?.message || '测评码无效');
      })
      .finally(() => {
        if (!cancelled) setCodeLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assessmentCode, scaleKey]);

  // 加载全局设置
  useEffect(() => {
    let cancelled = false;
    setSettingsLoading(true);
    getPublicSettings()
      .then((s) => {
        if (cancelled) return;
        setSettings(s);
        // 若可靠性评估关闭，同步关闭默认勾选
        if (!s.enableReliability) {
          setUserInfo((prev) => ({ ...prev, enableReliability: false }));
        }
        // 若不允许匿名，确保匿名为 false
        if (!s.allowAnonymous) {
          setUserInfo((prev) => ({ ...prev, isAnonymous: false }));
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载全局设置失败', err);
        // 默认开启，不阻塞测评流程
        setSettings({ allowAnonymous: true, enableReliability: true });
      })
      .finally(() => {
        if (!cancelled) setSettingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 进入信息页时检查本机是否留有上次未提交的作答草稿（答题中不打扰）
  useEffect(() => {
    if (phase !== 'info') return;
    const draft = readAssessmentDraft();
    if (!draft) {
      setDraftPrompt(null);
      return;
    }
    const answered = draft.answers.filter((v) => v !== null && v !== undefined).length;
    if (answered === 0) {
      setDraftPrompt(null);
      return;
    }
    setDraftPrompt({ answered, index: draft.index || 0 });
  }, [phase, draftStorageKey]);

  // 作答中把草稿写回本地（200ms 防抖）
  useEffect(() => {
    if (phase !== 'quiz' || !scale || batchState) return;
    const answered = answers.filter((v) => v !== null && v !== undefined).length;
    if (answered === 0) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          draftStorageKey,
          JSON.stringify({
            answers: answers.map((v) => (v === undefined ? null : v)),
            timestamps: answerTimestamps,
            index: quizIndex,
            userInfo: userInfoRef.current,
          }),
        );
      } catch {
        /* 隐私模式无 localStorage，草稿不可用不影响作答 */
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [answers, answerTimestamps, quizIndex, phase, scale, batchState, draftStorageKey]);

  /* 恢复上次未提交的作答：答案、题号、身份一并还原，直接回到答题页 */
  const handleResumeDraft = () => {
    const draft = readAssessmentDraft();
    setDraftPrompt(null);
    if (!draft) return;
    const restored: number[] = [];
    draft.answers.forEach((v, i) => {
      if (v !== null && v !== undefined) restored[i] = v;
    });
    if (draft.userInfo) {
      setUserInfo((prev) => ({ ...prev, ...draft.userInfo }));
      userInfoRef.current = { ...userInfoRef.current, ...draft.userInfo };
    }
    setAnswers(restored);
    setAnswerTimestamps(Array.isArray(draft.timestamps) ? draft.timestamps : []);
    setQuizIndex(Math.max(0, draft.index || 0));
    setPhase('quiz');
  };

  const handleStart = useCallback((info: UserInfo) => {
    setUserInfo(info);
    userInfoRef.current = info;
    setAnswers([]);
    setAnswerTimestamps([]);
    setQuizIndex(0);
    /* 批量测评：把第一步填的本人信息记进批次状态，后续量表直接沿用，不再重复填写 */
    if (batchState) {
      const next = saveBatchPatientInfo(batchState, {
        userName: info.userName,
        gender: info.gender,
        age: info.age,
        education: info.education,
        maritalStatus: info.maritalStatus,
        isAnonymous: info.isAnonymous,
      });
      batchStateRef.current = next;
      setBatchState(next);
    }
    setPhase('quiz');
  }, [batchState]);

  const submitAssessment = useCallback(
    async (finalAnswers: number[], timestamps: number[]) => {
      if (!scale) return;
      if (submittingRef.current) return;
      submittingRef.current = true;

      setPhase('submitting');
      setSubmitError(null);

      try {
        const currentUserInfo = userInfoRef.current;
        // 计分
        const scoringResult = calculateScore(scale, finalAnswers, currentUserInfo.gender);

        // 可靠性评估（未开启时传 null）
        const reliability = currentUserInfo.enableReliability
          ? evaluateReliability(finalAnswers, timestamps)
          : null;

        // 总时长
        const durationMs =
          timestamps.length > 1
            ? timestamps[timestamps.length - 1] - timestamps[0]
            : 0;

        // 登录用户带上 token，后端自动关联
        const userToken = localStorage.getItem('user_token');
        const response = await createAssessment(
          {
            scaleKey: scale.key,
            scaleName: scale.name,
            userName: currentUserInfo.isAnonymous ? '匿名' : currentUserInfo.userName || '匿名',
            gender: currentUserInfo.gender,
            age: currentUserInfo.age,
            education: currentUserInfo.education,
            maritalStatus: currentUserInfo.maritalStatus,
            isAnonymous: currentUserInfo.isAnonymous,
            answers: finalAnswers,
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
             ...(taskId ? { taskId } : {}),
             ...(clinicRecordId ? { issuedFromClinicTask: true } : {}),
           },
           userToken ?? undefined,
         );

        // 单量表作答已落库，删掉本机草稿；批量模式由 batchState 自己管理进度
        if (!batchState) removeAssessmentDraft();

        // 批量模式：判断是否还有下一个量表
        if (batchState && batchState.scales.length > 1) {
          const { state: nextState, hasNext, nextScale } = advanceBatch(
            batchState,
            response.id,
          );

          if (hasNext && nextScale) {
            saveBatchState(nextState);
            setBatchState(nextState);
            /* 跳转下一个量表时把整批量表带在 URL 上：即使浏览器清掉 sessionStorage
               （换标签、隐私模式、手机内存回收），也能按 URL 恢复队列继续作答，
               不会退回单量表模式直接跳到报告页。 */
            const batchQS = `batch=${encodeURIComponent(nextState.scales.join(','))}`;
            const portalQS = fromPatientPortal ? `&from=portal${portalPname ? `&pname=${encodeURIComponent(portalPname)}` : ''}` : '';
            navigate(`/assessment/${nextScale}?${batchQS}${portalQS}`);
            return;
          }

          // 最后一个量表：清空队列
          clearBatchState();
          setBatchState(null);
          if (isExternalCodeOnly) {
            // 专属测评码：答完不出报告，由医师出综合报告单
            setPhase('done');
            return;
          }
          const firstRecordId = nextState.recordIds[0] ?? response.id;
          if (fromPatientPortal) {
            /* 多量表全部答完：进「报告查询」，并直接把本批次的综合报告详情页打开
               （ids 交给门户按 recordId 定位分组，避免只落到列表页让人再点一次） */
            const idList = Array.from(new Set(nextState.recordIds.filter(Boolean)));
            const query = idList.length > 1 ? `view=reports&ids=${encodeURIComponent(idList.join(','))}` : 'view=reports';
            navigate(`/patient?${query}`);
            return;
          }
          const reportUrl = clinicRecordId
            ? `/report/${firstRecordId}?from=clinic&clinicRecordId=${encodeURIComponent(clinicRecordId)}&batchDone=1`
            : `/report/${firstRecordId}?from=assistant&batchDone=1`;
          navigate(reportUrl);
          return;
        }

        // 医生开具的单量表：专属码不出报告；门诊评定跳报告页
        if (isExternalCodeOnly) {
          setPhase('done');
          return;
        }

        // 单量表模式：跳转到报告页
        if (fromPatientPortal) {
          navigate('/patient?view=reports');
          return;
        }
        const reportUrl = clinicRecordId
          ? `/report/${response.id}?from=clinic&clinicRecordId=${encodeURIComponent(clinicRecordId)}`
          : `/report/${response.id}?from=assistant`;
        navigate(reportUrl);
      } catch (error) {
        logger.error('提交测评失败', error);
        const axiosErr = error as {
          response?: { status?: number; data?: { error?: { message?: string } } };
        };
        const status = axiosErr.response?.status;
        const serverMsg = axiosErr.response?.data?.error?.message;
        const fallback =
          status === 409
            ? '该测评已有提交记录，请返回病历查看报告'
            : status && status >= 500
              ? '服务器异常，请稍后重试'
              : !axiosErr.response
                ? '网络异常，请检查网络后重试'
                : '提交失败，请稍后重试';
        setSubmitError(serverMsg || fallback);
        setPhase('quiz');
      } finally {
        submittingRef.current = false;
      }
    },
     [scale, navigate, clinicRecordId, clinicRecordNo, batchState, assessmentCode, isExternalCodeOnly, fromPatientPortal, portalPname, taskId],
  );

  /* 必须放在 submitAssessment 之后并用它作依赖：放在前面且空依赖会锁住首次渲染的闭包
     （batchState=null、scale=第一个量表），导致多量表只答第一个就跳报告页。 */
  const handleComplete = useCallback(
    (finalAnswers: number[], timestamps: number[]) => {
      setAnswers(finalAnswers);
      setAnswerTimestamps(timestamps);
      void submitAssessment(finalAnswers, timestamps);
    },
    [submitAssessment],
  );

  /* 患者自助测评退出后回互联网医院（患者挂号端），不回心理测评首页 */
  const staffExitUrl = staffMode && clinicRecordId ? `/clinic/record/${clinicRecordId}` : '/patient';

  const handleBackHome = useCallback(() => {
    if (phase === 'quiz' && answers.some((a) => a !== undefined)) {
      setShowConfirmDialog(true);
    } else {
      navigate(staffExitUrl);
    }
  }, [phase, answers, navigate, staffExitUrl]);

  const confirmBackHome = useCallback(() => {
    setShowConfirmDialog(false);
    navigate(staffExitUrl);
  }, [navigate, staffExitUrl]);

  if (!scale) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
            <AlertCircle className="h-7 w-7" style={{ color: '#dd6b20' }} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">量表不存在</h2>
          <p className="mt-2 text-sm text-gray-500">
            未找到该量表，可能链接有误或量表已下线
          </p>
          <Button
            variant="default"
            className="mt-6"
            onClick={() => navigate(staffMode ? '/' : '/patient')}
            style={{ backgroundColor: '#2b6cb0' }}
          >
            <Home className="mr-2 h-4 w-4" />
            {staffMode ? '返回首页' : '返回互联网医院'}
          </Button>
        </div>
      </div>
    );
  }

  // 医护专用他评（医师/护士）：患者自助直链/扫码不开放；从病历页 staff=1 入口进入时放行
  const assessor = scale.assessor ?? getScaleAssessor(scale.name);
  const staffOnlyBlocked = (assessor === 'doctor' || assessor === 'nurse') && !taskId && !staffMode;
  // 无题本挂名条目：主库无完整题本与计分规则，误入时拦截，不出空报告
  const examEntry = SCALE_LIST_FOR_EXAM.find((s) => s.key === scaleKey);
  const noQuestionsBlocked = Boolean(examEntry?.noQuestions);
  if (staffOnlyBlocked) {
    const staffLabel = assessor === 'nurse' ? '护士' : '医师';
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
            <AlertCircle className="h-7 w-7" style={{ color: '#dd6b20' }} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">本量表需由医护人员评定</h2>
          <p className="mt-2 text-sm text-gray-500">
            「{scale.name}」为{staffLabel}专用他评量表，不对患者开放自助作答。请由接诊医师或责任护士依据临床观察与交谈进行评定。
          </p>
          <Button
            variant="default"
            className="mt-6"
            onClick={() => navigate(staffMode ? '/' : '/patient')}
            style={{ backgroundColor: '#2b6cb0' }}
          >
            <Home className="mr-2 h-4 w-4" />
            {staffMode ? '返回首页' : '返回互联网医院'}
          </Button>
        </div>
      </div>
    );
  }

  if (noQuestionsBlocked) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
            <AlertCircle className="h-7 w-7" style={{ color: '#dd6b20' }} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">该量表暂未开放作答</h2>
          <p className="mt-2 text-sm text-gray-500">
            「{scale.name}」题库与计分规则尚未配置完成，暂不支持在线作答与生成测评报告。
          </p>
          <Button
            variant="default"
            className="mt-6"
            onClick={() => navigate(staffMode ? '/' : '/patient')}
            style={{ backgroundColor: '#2b6cb0' }}
          >
            <Home className="mr-2 h-4 w-4" />
            {staffMode ? '返回首页' : '返回互联网医院'}
          </Button>
        </div>
      </div>
    );
  }

  if (settingsLoading || !clinicRecordLoaded || !profileLoaded || codeLoading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-12 text-center shadow-sm flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  // 测评码错误态（已使用/已过期/不存在）
  if (codeError) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
            <AlertCircle className="h-7 w-7" style={{ color: '#dd6b20' }} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">{codeError}</h2>
          <p className="mt-2 text-sm text-gray-500">
            该测评码不可用，请联系管理员获取新的测评码
          </p>
          <Button
            variant="default"
            className="mt-6"
            onClick={() => navigate(staffMode ? '/' : '/patient')}
            style={{ backgroundColor: '#2b6cb0' }}
          >
            <Home className="mr-2 h-4 w-4" />
            {staffMode ? '返回首页' : '返回互联网医院'}
          </Button>
        </div>
      </div>
    );
  }

  // 测评码与当前量表不匹配
  if (codeScaleMismatch && codeInfo?.scaleKey) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
            <AlertCircle className="h-7 w-7" style={{ color: '#dd6b20' }} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">测评码与当前量表不匹配</h2>
          <p className="mt-2 text-sm text-gray-500">
            该测评码对应量表为「{codeInfo.scaleName || codeInfo.scaleKey}」，请使用正确的链接进入
          </p>
          <Button
            variant="default"
            className="mt-6"
            onClick={() => navigate(`/assessment/${codeInfo.scaleKey}?code=${assessmentCode}`)}
            style={{ backgroundColor: '#2b6cb0' }}
          >
            前往正确的测评页
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
      {/* 测评码信息条 */}
      {codeInfo && !codeScaleMismatch && (
        <div
          style={{
            backgroundColor: '#ebf8ff',
            color: '#2c5282',
            padding: '12px 16px',
            marginBottom: '12px',
            borderRadius: '8px',
            fontSize: '14px',
            border: '1px solid #bee3f8',
          }}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <div>
            <span className="font-medium">测评码：</span>
            <span className="font-mono tracking-wide">{codeInfo.code}</span>
            {codeInfo.patientName && (
              <span className="ml-4">
                <span className="font-medium">患者：</span>{codeInfo.patientName}
              </span>
            )}
            {codeInfo.expiresAt && (
              <span className="ml-4">
                <span className="font-medium">有效期至：</span>
                {new Date(codeInfo.expiresAt).toLocaleDateString('zh-CN')}
              </span>
            )}
          </div>
        </div>
      )}
      {batchState && batchState.scales.length > 1 && (
        <div
          style={{
            backgroundColor: '#ebf8ff',
            color: '#4a5568',
            padding: '12px',
            marginBottom: '8px',
            borderRadius: '6px',
            fontSize: '14px',
          }}
        >
          批量测评 第 {batchState.currentIndex + 1}/{batchState.scales.length} 个：{scale?.name ?? ''}
          {batchState.currentIndex > 0 && batchState.patientInfo && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#2c5282]">
              <span>
                受测人：{batchState.patientInfo.isAnonymous ? '匿名' : batchState.patientInfo.userName}
                {batchState.patientInfo.gender ? ` · ${batchState.patientInfo.gender}` : ''}
                {batchState.patientInfo.age ? ` · ${batchState.patientInfo.age}岁` : ''}
                （沿用第一步填写，无需重复填写）
              </span>
              <button
                type="button"
                className="rounded border border-[#90cdf4] bg-white px-2 py-0.5 text-[12px] text-[#2c5282]"
                onClick={() => {
                  setInfoReadOnly(false);
                  setPhase('info');
                }}
              >
                修改信息
              </button>
            </div>
          )}
        </div>
      )}
      {staffMode && phase !== 'done' && (
        <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
          <span className="font-medium">{assessor === 'nurse' ? '护士' : assessor === 'informant' ? '知情者' : '医师'}评定模式：</span>
          请依据临床观察、交谈与病史资料评定，不要按患者自评口径作答。评定结果将计入本病历。
        </div>
      )}
      {isDoctorOrdered && !staffMode && phase === 'info' && (
        <div className="mb-3 rounded-lg border border-[#d69e2e]/40 bg-[#fffaf0] px-4 py-3 text-sm leading-6 text-[#975a16]">
          本次为医师开具的检查，作答完成后结果将提交医师，由医师出具 AI 综合报告单，本页面不展示得分与解读。
        </div>
      )}

      {phase === 'info' && (
        <>
          {draftPrompt && (
            <div className="mb-3 rounded-lg border border-[#90cdf4] bg-[#ebf8ff] px-4 py-3">
              <p className="mb-2 text-sm leading-relaxed text-[#2c5282]">
                检测到上次未提交的作答：
                {scale ? `「${scale.name.replace(/（自评）|（他评）|\(自评\)|\(他评\)/g, '').trim()}」` : ''}
                已答 {draftPrompt.answered} 题。
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-md bg-[#3182ce] px-3 py-2 text-sm font-medium text-white hover:bg-[#2c5282]"
                  onClick={handleResumeDraft}
                >
                  继续上次作答
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-md border border-[#90cdf4] bg-white px-3 py-2 text-sm text-[#2c5282] hover:bg-[#f0f9ff]"
                  onClick={() => {
                    removeAssessmentDraft();
                    setDraftPrompt(null);
                  }}
                >
                  重新开始
                </button>
              </div>
            </div>
          )}
          <InfoForm
            scale={displayScale}
            userInfo={userInfo}
            onStart={handleStart}
            onBack={handleBackHome}
            settings={settings ?? undefined}
            readOnly={infoReadOnly}
            startLabel={staffMode ? '开始评定' : '开始答题'}
            backLabel={staffMode ? '返回病历' : '返回互联网医院'}
          />
        </>
      )}

      {phase === 'quiz' && (
        <QuizView
          scale={displayScale}
          autoNext={userInfo.autoNext}
          answers={answers}
          onAnswersChange={setAnswers}
          onTimestampsChange={setAnswerTimestamps}
          onComplete={handleComplete}
          onBackHome={handleBackHome}
          initialIndex={quizIndex}
          onIndexChange={setQuizIndex}
        />
      )}

      {phase === 'submitting' && (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-[#3182ce]" />
          <p className="text-gray-600">正在提交测评结果...</p>
          {submitError && (
            <p className="mt-2 text-sm text-red-500">{submitError}</p>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="rounded-lg bg-white p-10 text-center shadow-sm">
          <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-[#38a169]" />
          <h2 className="text-xl font-semibold text-slate-800">{staffMode ? '本次评定已完成' : '本次检查已完成'}</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            {staffMode ? (
              <>评定记录与评分已提交并计入本病历。<br />可在病历页「测评报告」查看结果，或继续评定下一项。</>
            ) : (
              <>您的作答记录与评分已提交，结果不在此页面展示。<br />检查结果需经 AI 综合分析，请联系医师打印或导出综合报告单。</>
            )}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {staffMode && clinicRecordId && (
              <Button variant="default" onClick={() => navigate(`/clinic/record/${clinicRecordId}`)}>
                返回病历
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate(staffMode ? '/' : '/patient')}>
              <Home className="mr-1 h-4 w-4" />
              {staffMode ? '返回首页' : '返回互联网医院'}
            </Button>
          </div>
        </div>
      )}

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{staffMode ? '确认返回病历' : '确认返回互联网医院'}</DialogTitle>
            <DialogDescription>
              {staffMode ? '确定要返回病历查看页吗？当前评定进度将丢失。' : '确定要返回互联网医院吗？当前作答进度将丢失。'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
            >
              继续作答
            </Button>
            <Button variant="default" onClick={confirmBackHome}>
              确认返回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AssessmentPage;

