import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  Home,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Send,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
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
import { Input } from '@client/src/components/ui/input';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import { getPublicTask, submitTaskAssessment, getPublicSettings } from '@client/src/api/index';
import { calculateScore } from '@client/src/utils/scoring';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import type {
  AssessmentTask,
  TaskSubmitAssessmentRequest,
  PublicSettingsResponse,
} from '@shared/api.interface';

type Phase = 'loading' | 'intro' | 'info' | 'quiz' | 'scale-complete' | 'error';

interface UserInfo {
  userName: string;
  gender: string;
  age: string;
  education: string;
  maritalStatus: string;
  isAnonymous: boolean;
}

const TaskPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();

  const [phase, setPhase] = useState<Phase>('loading');
  const [task, setTask] = useState<AssessmentTask | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [userInfo, setUserInfo] = useState<UserInfo>({
    userName: '',
    gender: '',
    age: '',
    education: '初中',
    maritalStatus: '未婚',
    isAnonymous: false,
  });
  const [infoErrors, setInfoErrors] = useState<Record<string, string>>({});

  const [currentScaleIndex, setCurrentScaleIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);
  const questionStartTimeRef = useRef<number>(Date.now());
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isNavigatingRef = useRef<boolean>(false);
  const [autoNext, setAutoNext] = useState(true);

  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastScaleResult, setLastScaleResult] = useState<{
    scaleName: string;
    totalScore: number;
    resultLevel: string;
    resultDiagnosis: string;
  } | null>(null);

  const [assessmentIds, setAssessmentIds] = useState<string[]>([]);
  const [participantKey, setParticipantKey] = useState<string>('');
  const [showConfirmBack, setShowConfirmBack] = useState(false);

  const { isLoggedIn } = useUserAuth();
  const userToken = typeof window !== 'undefined' ? localStorage.getItem('user_token') || '' : '';
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [requireLogin, setRequireLogin] = useState(false);

  // 二次校验：强制登录模式下未登录则不展示任务内容
  useEffect(() => {
    let cancelled = false;
    getPublicSettings()
      .then((s: PublicSettingsResponse) => {
        if (cancelled) return;
        setRequireLogin(s.requireLogin === true);
      })
      .catch(() => {
        if (cancelled) return;
        // 拉取失败时默认不强制登录（与 SiteGuard 保持一致的降级策略）
        setRequireLogin(false);
      })
      .finally(() => {
        if (!cancelled) setSettingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const validScales: ScaleConfig[] = (task?.scaleKeys ?? [])
    .map((k) => scales[k])
    .filter(Boolean) as ScaleConfig[];

  const currentScale = validScales[currentScaleIndex];
  const isLastScale = currentScaleIndex === validScales.length - 1;

  // 加载任务
  useEffect(() => {
    if (!taskId) return;
    let cancelled = false;
    setPhase('loading');
    setLoadError(null);
    getPublicTask(taskId, userToken || undefined)
      .then((t) => {
        if (cancelled) return;
        setTask(t);
        setPhase('intro');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载任务失败', err);
        setLoadError('加载失败，请稍后重试');
        setPhase('error');
      });
    return () => {
      cancelled = true;
    };
  }, [taskId]);

  // 生成 participantKey
  const generateParticipantKey = useCallback((info: UserInfo): string => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).slice(2, 8);
    if (info.isAnonymous) {
      return `anon_${timestamp}_${random}`;
    }
    const safeName = encodeURIComponent(info.userName || 'user');
    return `${safeName}_${timestamp}_${random}`;
  }, []);

  // 开始测评
  const handleStartTask = useCallback(() => {
    if (!task) return;
    if (task.requireInfo) {
      setPhase('info');
    } else {
      // 不需要信息，直接进入第一个量表
      setUserInfo({
        userName: '匿名',
        gender: '男',
        age: '25',
        education: '初中',
        maritalStatus: '未婚',
        isAnonymous: true,
      });
      setParticipantKey(generateParticipantKey({
        userName: '匿名',
        gender: '男',
        age: '25',
        education: '初中',
        maritalStatus: '未婚',
        isAnonymous: true,
      }));
      setCurrentScaleIndex(0);
      setCurrentQuestionIndex(0);
      setAnswers([]);
      setAnswerTimestamps([]);
      setPhase('quiz');
    }
  }, [task, generateParticipantKey]);

  // 信息表单验证
  const validateInfo = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    if (!userInfo.isAnonymous && !userInfo.userName.trim()) {
      newErrors.userName = '请填写姓名';
    }
    if (!userInfo.gender) {
      newErrors.gender = '请选择性别';
    }
    if (!userInfo.age) {
      newErrors.age = '请输入年龄';
    } else if (!/^\d+$/.test(userInfo.age)) {
      newErrors.age = '年龄必须为数字';
    } else {
      const ageNum = parseInt(userInfo.age, 10);
      if (ageNum < 1 || ageNum > 120) {
        newErrors.age = '请输入有效年龄（1-120）';
      }
    }
    setInfoErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [userInfo]);

  const handleInfoSubmit = useCallback(() => {
    if (!validateInfo()) return;
    setParticipantKey(generateParticipantKey(userInfo));
    setCurrentScaleIndex(0);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setAnswerTimestamps([]);
    questionStartTimeRef.current = Date.now();
    setPhase('quiz');
  }, [validateInfo, generateParticipantKey, userInfo]);

  // 切换题目时重置时间戳
  useEffect(() => {
    if (phase === 'quiz') {
      questionStartTimeRef.current = Date.now();
    }
  }, [phase, currentScaleIndex, currentQuestionIndex]);

  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
      }
    };
  }, []);

  const totalQuestions = currentScale?.total ?? 0;
  const progress =
    totalQuestions > 0 ? ((currentQuestionIndex + 1) / totalQuestions) * 100 : 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  // 获取当前题选项
  const getCurrentOptions = useCallback((): string[] => {
    if (!currentScale) return [];
    if (currentScale.optionType === 'item' && currentScale.items?.[currentQuestionIndex]) {
      return currentScale.items[currentQuestionIndex].options?.map((opt) => opt.desc) ?? [];
    }
    if (currentScale.optionType === 'yesno') {
      return currentScale.options;
    }
    return currentScale.options;
  }, [currentScale, currentQuestionIndex]);

  const options = currentScale ? getCurrentOptions() : [];
  const selectedAnswer = answers[currentQuestionIndex] ?? null;
  const isAnswered = selectedAnswer !== null && selectedAnswer !== undefined;

  const handleSelectOption = useCallback((index: number) => {
    if (!currentScale) return;
    if (isNavigatingRef.current) return;
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = index;
    setAnswers(newAnswers);

    const newTimestamps = [...answerTimestamps];
    newTimestamps[currentQuestionIndex] = Date.now();
    setAnswerTimestamps(newTimestamps);

    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }

    if (autoNext && currentQuestionIndex < currentScale.total - 1) {
      isNavigatingRef.current = true;
      autoNextTimerRef.current = setTimeout(() => {
        setCurrentQuestionIndex((prev) => prev + 1);
        setTimeout(() => {
          isNavigatingRef.current = false;
        }, 50);
      }, 300);
    }
  }, [currentScale, answers, answerTimestamps, currentQuestionIndex, autoNext]);

  const goToPrev = useCallback(() => {
    if (currentQuestionIndex > 0 && !isNavigatingRef.current) {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
        autoNextTimerRef.current = null;
      }
      isNavigatingRef.current = true;
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 50);
    }
  }, [currentQuestionIndex]);

  const goToNext = useCallback(() => {
    if (currentScale && currentQuestionIndex < currentScale.total - 1 && !isNavigatingRef.current) {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
        autoNextTimerRef.current = null;
      }
      isNavigatingRef.current = true;
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTimeout(() => {
        isNavigatingRef.current = false;
      }, 50);
    }
  }, [currentScale, currentQuestionIndex]);

  const handleSubmitCurrentScale = useCallback(async () => {
    if (!currentScale || !task || !participantKey) return;
    if (isNavigatingRef.current || submitLoading) return;

    // 检查是否全部答完
    for (let i = 0; i < currentScale.total; i++) {
      if (answers[i] === undefined || answers[i] === null) {
        setCurrentQuestionIndex(i);
        return;
      }
    }

    isNavigatingRef.current = true;
    setSubmitLoading(true);
    setSubmitError(null);

    try {
      const scoringResult = calculateScore(currentScale, answers, userInfo.gender);

      const durationMs =
        answerTimestamps.length > 1
          ? answerTimestamps[answerTimestamps.length - 1] - (answerTimestamps[0] ?? 0)
          : 0;

      const requestData: TaskSubmitAssessmentRequest = {
        taskId: task.id,
        scaleKey: currentScale.key,
        scaleName: currentScale.name,
        userName: userInfo.isAnonymous ? '匿名' : userInfo.userName || '匿名',
        gender: userInfo.gender,
        age: userInfo.age,
        education: userInfo.education,
        maritalStatus: userInfo.maritalStatus,
        isAnonymous: userInfo.isAnonymous,
        answers,
        totalScore: scoringResult.totalScore,
        factorScores: scoringResult.factorScores,
        resultLevel: scoringResult.resultLevel,
        resultDiagnosis: scoringResult.resultDiagnosis,
        resultSuggestion: scoringResult.resultSuggestion,
        symptomDescription: scoringResult.symptomDescription,
        reliability: null,
        durationMs,
        participantKey,
      };

      const response = await submitTaskAssessment(task.id, requestData, userToken || undefined);

      setAssessmentIds((prev) => [...prev, response.assessmentId]);
      setLastScaleResult({
        scaleName: currentScale.name,
        totalScore: scoringResult.totalScore,
        resultLevel: scoringResult.resultLevel,
        resultDiagnosis: scoringResult.resultDiagnosis,
      });
      setPhase('scale-complete');
    } catch (error) {
      logger.error('提交量表测评失败', error);
      setSubmitError('提交失败，请稍后重试');
    } finally {
      setSubmitLoading(false);
      isNavigatingRef.current = false;
    }
  }, [currentScale, task, participantKey, answers, answerTimestamps, userInfo]);

  const handleNextScale = useCallback(() => {
    if (isLastScale) {
      // 全部完成，跳转到汇总报告页
      const idsStr = assessmentIds.join(',');
      navigate(`/task/${taskId}/report?pk=${encodeURIComponent(participantKey)}&ids=${idsStr}`);
    } else {
      setCurrentScaleIndex(currentScaleIndex + 1);
      setCurrentQuestionIndex(0);
      setAnswers([]);
      setAnswerTimestamps([]);
      setLastScaleResult(null);
      setSubmitError(null);
      setPhase('quiz');
    }
  }, [isLastScale, assessmentIds, navigate, taskId, participantKey, currentScaleIndex]);

  const handleBackHome = useCallback(() => {
    if (phase === 'quiz' && answers.some((a) => a !== undefined)) {
      setShowConfirmBack(true);
    } else {
      navigate('/');
    }
  }, [phase, answers, navigate]);

  const confirmBackHome = useCallback(() => {
    setShowConfirmBack(false);
    navigate('/');
  }, [navigate]);

  const getLevelColor = (level: string): string => {
    if (level.includes('阴性') || level.includes('无') || level.includes('正常') || level.includes('良好')) {
      return '#28a745';
    }
    if (level.includes('轻度') || level.includes('中等') || level.includes('中度') || level.includes('可能')) {
      return '#f0a020';
    }
    if (level.includes('重度') || level.includes('严重') || level.includes('阳性') || level.includes('高') || level.includes('极重')) {
      return '#dc3545';
    }
    return '#3182ce';
  };

  // ===== 渲染 =====

  // 设置加载中：与 SiteGuard 行为对齐，显示 loading 而非任务内容
  if (settingsLoading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  // 强制登录 + 未登录：展示登录提示页，阻止进入测评
  if (requireLogin && !isLoggedIn) {
    const redirectPath = `/task/${taskId || ''}`;
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm sm:p-12">
          <div
            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: '#ebf4ff' }}
          >
            <AlertTriangle className="h-7 w-7" style={{ color: '#3182ce' }} />
          </div>
          <h1 className="mb-2 text-xl font-bold text-gray-800">请先登录后参与测评</h1>
          <p className="mb-8 text-[15px] text-gray-500 leading-relaxed">
            该任务需要登录后才能参与，请先登录账号。
          </p>
          <Button
            className="h-11 bg-[#3182ce] px-6 font-medium hover:bg-[#2c5282]"
            onClick={() => {
              navigate(`/user/login?redirect=${encodeURIComponent(redirectPath)}`, {
                state: { redirect: redirectPath },
              });
            }}
          >
            去登录
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'loading') {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (phase === 'error' || !task) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <p className="text-gray-600">{loadError || '任务不存在或已关闭'}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>
            <Home className="h-4 w-4" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
      {/* 任务介绍页 */}
      {phase === 'intro' && (
        <div className="space-y-6">
          <div className="rounded-lg bg-white p-6 shadow-sm sm:p-8">
            <h1 className="mb-3 text-xl font-bold text-gray-900 sm:text-2xl">{task.name}</h1>
            {task.description && (
              <p className="mb-6 text-gray-600 leading-relaxed whitespace-pre-wrap">
                {task.description}
              </p>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>共包含 {validScales.length} 个量表</span>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-4 text-base font-semibold text-gray-900">包含的量表</h2>
            <div className="space-y-3">
              {validScales.length === 0 ? (
                <p className="text-gray-500 text-sm">暂无量表</p>
              ) : (
                validScales.map((s, i) => (
                  <div
                    key={s.key}
                    className="flex items-start gap-4 rounded-lg border border-gray-100 p-4 transition-colors hover:border-[#3182ce]/30 hover:bg-[#ebf8ff]/30"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3182ce]/10 text-sm font-medium text-[#3182ce]">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900">{s.name}</h3>
                      <p className="mt-1 text-xs text-gray-500">
                        共 {s.total} 题 · {s.briefIntro || s.category}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <Button
              onClick={handleStartTask}
              className="h-12 bg-[#3182ce] px-8 text-base font-medium hover:bg-[#2c5282]"
            >
              {task.requireInfo ? '填写信息并开始' : '开始测评'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* 基本信息填写 */}
      {phase === 'info' && (
        <div className="rounded-lg bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-semibold text-gray-900">基本信息</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleInfoSubmit();
            }}
            className="space-y-5"
          >
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                姓名
              </label>
              <Input
                value={userInfo.isAnonymous ? '匿名' : userInfo.userName}
                onChange={(e) =>
                  setUserInfo((prev) => ({ ...prev, userName: e.target.value }))
                }
                disabled={userInfo.isAnonymous}
                placeholder="请输入姓名"
                className={infoErrors.userName ? 'border-red-400' : ''}
              />
              {infoErrors.userName && (
                <p className="mt-1 text-xs text-red-500">{infoErrors.userName}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  性别
                </label>
                <Select
                  value={userInfo.gender}
                  onValueChange={(v) =>
                    setUserInfo((prev) => ({ ...prev, gender: v }))
                  }
                >
                  <SelectTrigger className={infoErrors.gender ? 'border-red-400' : ''}>
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
                {infoErrors.gender && (
                  <p className="mt-1 text-xs text-red-500">{infoErrors.gender}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  年龄
                </label>
                <Input
                  value={userInfo.age}
                  onChange={(e) =>
                    setUserInfo((prev) => ({ ...prev, age: e.target.value }))
                  }
                  placeholder="请输入年龄"
                  className={infoErrors.age ? 'border-red-400' : ''}
                />
                {infoErrors.age && (
                  <p className="mt-1 text-xs text-red-500">{infoErrors.age}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  学历
                </label>
                <Select
                  value={userInfo.education}
                  onValueChange={(v) =>
                    setUserInfo((prev) => ({ ...prev, education: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {['小学', '初中', '高中', '大专', '本科', '硕士', '博士'].map((e) => (
                      <SelectItem key={e} value={e}>{e}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  婚姻状况
                </label>
                <Select
                  value={userInfo.maritalStatus}
                  onValueChange={(v) =>
                    setUserInfo((prev) => ({ ...prev, maritalStatus: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {['未婚', '已婚', '离异', '丧偶'].map((e) => (
                      <SelectItem key={e} value={e}>{e}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={userInfo.isAnonymous}
                  onCheckedChange={(checked) =>
                    setUserInfo((prev) => ({
                      ...prev,
                      isAnonymous: checked as boolean,
                      userName: checked ? '匿名' : prev.userName,
                    }))
                  }
                />
                <span className="text-sm text-gray-600">匿名测评（不记录姓名）</span>
              </label>
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={autoNext}
                  onCheckedChange={(checked) => setAutoNext(checked as boolean)}
                />
                <span className="text-sm text-gray-600">自动跳转下一题</span>
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPhase('intro')}
                className="flex-1"
              >
                返回
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                开始测评
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* 答题界面 */}
      {phase === 'quiz' && currentScale && (
        <div className="space-y-6 pb-24">
          {/* 量表进度 */}
          <div className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                第 {currentScaleIndex + 1} / {validScales.length} 个量表
              </span>
              <span className="text-sm text-[#3182ce] font-medium">
                {currentScale.name}
              </span>
            </div>
            <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#3182ce]/60 transition-all duration-300"
                style={{
                  width: `${((currentScaleIndex + 1) / validScales.length) * 100}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                第 {currentQuestionIndex + 1} 题 / 共 {currentScale.total} 题
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#3182ce] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* 题目卡片 */}
          <div className="rounded-lg bg-white p-5 shadow-sm sm:p-8">
            <h2 className="mb-6 text-base font-medium leading-relaxed text-gray-900 sm:text-lg">
              <span className="mr-2 font-bold text-[#3182ce]">
                {currentQuestionIndex + 1}.
              </span>
              {currentScale.questions[currentQuestionIndex]}
            </h2>

            <div className="space-y-3">
              {options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSelectOption(index)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all sm:text-base ${
                      isSelected
                        ? 'border-[#3182ce] bg-[#ebf8ff] text-[#3182ce]'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-[#3182ce]/50 hover:bg-gray-50'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-medium ${
                        isSelected
                          ? 'border-[#3182ce] bg-[#3182ce] text-white'
                          : 'border-gray-300 bg-white text-gray-500'
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="flex-1">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {submitError && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {submitError}
            </div>
          )}

          {/* 底部按钮栏 */}
          <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-200 bg-white/95 px-3 py-3 backdrop-blur sm:px-6">
            <div className="mx-auto grid max-w-[960px] grid-cols-3 items-center gap-2 sm:gap-3">
              <Button
                variant="outline"
                onClick={goToPrev}
                disabled={currentQuestionIndex === 0}
                className="h-12 w-full gap-1 px-1 text-sm sm:px-4 sm:text-base"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>上一题</span>
              </Button>

              <Button
                variant="outline"
                onClick={handleBackHome}
                className="h-12 w-full gap-1 px-1 text-sm sm:px-4 sm:text-base"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">返回首页</span>
                <span className="sm:hidden">首页</span>
              </Button>

              {isLastQuestion ? (
                <Button
                  onClick={handleSubmitCurrentScale}
                  disabled={!isAnswered || submitLoading}
                  className="h-12 w-full gap-1 bg-[#3182ce] px-1 text-sm font-medium hover:bg-[#2c5282] sm:px-4 sm:text-base"
                >
                  {submitLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="sm:hidden">提交中</span>
                      <span className="hidden sm:inline">提交中...</span>
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">提交并继续</span>
                      <span className="sm:hidden">提交</span>
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={goToNext}
                  disabled={!isAnswered}
                  className="h-12 w-full gap-1 bg-[#3182ce] px-1 text-sm font-medium hover:bg-[#2c5282] sm:px-4 sm:text-base"
                >
                  <span>下一题</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 单个量表完成页 */}
      {phase === 'scale-complete' && lastScaleResult && (
        <div className="space-y-6">
          <div className="rounded-lg bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              {lastScaleResult.scaleName}
            </h2>
            <p className="mb-6 text-gray-500">测评完成</p>

            <div
              className="mx-auto mb-4 inline-block rounded-full px-6 py-2 text-lg font-semibold"
              style={{
                backgroundColor: `${getLevelColor(lastScaleResult.resultLevel)}15`,
                color: getLevelColor(lastScaleResult.resultLevel),
              }}
            >
              {lastScaleResult.resultLevel}
            </div>

            <div className="mb-6 text-3xl font-bold text-gray-900">
              {lastScaleResult.totalScore}
              <span className="ml-1 text-base font-normal text-gray-500">分</span>
            </div>

            <p className="mx-auto max-w-md text-sm text-gray-600 leading-relaxed">
              {lastScaleResult.resultDiagnosis}
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => navigate('/')}
            >
              <Home className="h-4 w-4" />
              返回首页
            </Button>
            <Button
              className="flex-1 bg-[#3182ce] hover:bg-[#2c5282]"
              onClick={handleNextScale}
            >
              {isLastScale ? '查看汇总报告' : '继续下一个'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <Dialog open={showConfirmBack} onOpenChange={setShowConfirmBack}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认返回首页</DialogTitle>
            <DialogDescription>
              确定要返回首页吗？当前作答进度将丢失。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmBack(false)}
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

export default TaskPage;
