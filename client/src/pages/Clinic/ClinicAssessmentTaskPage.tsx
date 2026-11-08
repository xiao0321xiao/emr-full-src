import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Home, ChevronRight, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig, SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import { PSYCHOLOGICAL_ASSESSMENT_SCALES } from '@client/src/data/clinic';
import { createAssessment } from '@client/src/api/index';
import { getClinicRecord } from '@client/src/api/clinic';
import { calculateScore } from '@client/src/utils/scoring';
import { evaluateReliability } from '@client/src/utils/reliability';
import { ensureScaleWithQuestions } from '@client/src/utils/scale-generic-template';
import { InfoForm, type UserInfo } from '../Assessment/InfoForm';
import { QuizView } from '../Assessment/QuizView';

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
    };
  }

  return null;
}

const ClinicAssessmentTaskPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const scaleKeysParam = searchParams.get('scales') || '';
  const clinicRecordId = searchParams.get('clinicRecordId') || '';
  const nameParam = searchParams.get('name') || '';
  const genderParam = searchParams.get('gender') || '';
  const ageParam = searchParams.get('age') || '';
  const departmentParam = searchParams.get('department') || '';
  const educationParam = searchParams.get('education') || '';
  const scaleKeyList = scaleKeysParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const [exclusiveUsed, setExclusiveUsed] = useState<boolean>(false);

  // 专属码一次性检查 + 后台扫码自动带出患者信息
  useEffect(() => {
    if (!clinicRecordId) return;

    // 先检查 localStorage 是否已使用
    try {
      const raw = localStorage.getItem('clinic_exclusive_used');
      if (raw) {
        const usedMap = JSON.parse(raw) as Record<string, { used: boolean; scaleKey: string; submittedAt: string }>;
        if (usedMap[clinicRecordId]?.used) {
          setExclusiveUsed(true);
          return;
        }
      }
    } catch (_e) {
      // ignore parse error
    }

    // 后台扫码：根据病历记录自动填充患者信息
    let cancelled = false;
    (async () => {
      try {
        const rec = await getClinicRecord(clinicRecordId);
        if (cancelled) return;
        if (rec) {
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
    return () => {
      cancelled = true;
    };
  }, [clinicRecordId]);

  // 判断是否为只读模式：有病历ID或已传入个人信息时，信息表单只读
  const hasPrefilledInfo = Boolean(
    clinicRecordId || nameParam || genderParam || ageParam || departmentParam || educationParam,
  );

  type TaskScaleItem = {
    rawKey: string;
    scale: ScaleConfig | null;
    displayName: string;
    hasQuestions: boolean;
  };

  const scaleItems: TaskScaleItem[] = useMemo(() => {
    const result: TaskScaleItem[] = [];
    const seenKeys = new Set<string>();
    for (const key of scaleKeyList) {
      const s = findScaleByKey(key);
      if (s) {
        if (seenKeys.has(s.key)) continue;
        seenKeys.add(s.key);
        // 用通用模板补全：确保每个量表都有题目和计分规则
        const enhanced = ensureScaleWithQuestions(s);
        result.push({
          rawKey: key,
          scale: enhanced,
          displayName: enhanced.name,
          hasQuestions: true,
        });
      } else {
        logger.warn(`[ClinicAssessmentTask] 未找到量表："${key}"`);
        // 未知量表也保留，显示占位名，保证列表长度与 URL scales 一致
        result.push({
          rawKey: key,
          scale: null,
          displayName: '未知量表',
          hasQuestions: false,
        });
      }
    }
    return result;
  }, [scaleKeyList]);

  // 有效可做的量表（排除未知量表），供答题流程使用
  const validScaleItems = scaleItems.filter((it) => it.scale && it.hasQuestions);
  const validScales = validScaleItems.map((it) => it.scale!);

  const questionIndexMap = useMemo(() => {
    const map = new Map<number, number>();
    for (let i = 0; i < validScaleItems.length; i++) {
      map.set(i, i);
    }
    return map;
  }, [validScaleItems]);

  const [phase, setPhase] = useState<Phase>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // 各量表完成状态：基于当前 session 已提交的量表判断
  const scaleStatuses = useMemo(() => {
    const statuses: ('completed' | 'in-progress' | 'pending')[] = scaleItems.map(() => 'pending');
    let validIdx = -1;
    for (let i = 0; i < scaleItems.length; i++) {
      const item = scaleItems[i];
      if (!item.scale || !item.hasQuestions) {
        statuses[i] = 'pending';
        continue;
      }
      validIdx += 1;
      // 已提交的量表：已完成
      if (validIdx < completedIds.length && completedIds[validIdx]) {
        statuses[i] = 'completed';
      } else if (phase !== 'intro' && phase !== 'all-done' && validIdx === currentIndex) {
        // 当前正在做的量表：进行中
        statuses[i] = 'in-progress';
      } else {
        statuses[i] = 'pending';
      }
    }
    return statuses;
  }, [scaleItems, completedIds, currentIndex, phase]);

  const statusLabel: Record<'completed' | 'in-progress' | 'pending', string> = {
    completed: '已完成',
    'in-progress': '进行中',
    pending: '未开始',
  };

  const statusColor: Record<'completed' | 'in-progress' | 'pending', string> = {
    completed: 'text-[#38a169]',
    'in-progress': 'text-[#2b6cb0]',
    pending: 'text-[#718096]',
  };

  // 当前量表的答案与时间戳（关键：必须由父组件维护并传入 QuizView）
  const [answers, setAnswers] = useState<number[]>([]);
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);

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

  const currentScale = validScales[currentIndex];
  const isLast = currentIndex === validScales.length - 1;
  const totalDisplayIndex =
    currentScale !== undefined ? (questionIndexMap.get(currentIndex) ?? currentIndex) : 0;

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

      const userToken = localStorage.getItem('user_token');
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
        },
        userToken ?? undefined,
      );
      return response.id;
    },
    [],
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
           setPhase('all-done');
           const idsQuery = newIds.join(',');
           navigate(`/task/clinic-composite/report?ids=${idsQuery}`);
         } else {
           setPhase('scale-complete');
         }
      } catch (err) {
        logger.error('提交失败', err);
        setSubmitError('提交失败，请稍后重试');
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

  // 专属码已使用
  if (exclusiveUsed) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-sm p-8 max-w-md text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#1a202c] mb-2">该专属测评码已使用</h2>
          <p className="text-sm text-[#4a5568] mb-6">
            每份病历的专属测评码只能使用一次。如需重新测评，请联系医生开具新的测评单。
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

  const totalQuestions = validScaleItems.reduce(
    (sum, it) => sum + (it.scale?.total ?? 0),
    0,
  );

  return (
    <div className="min-h-screen bg-[#f7fafc]">
      <div className="max-w-[640px] mx-auto px-4 py-6">
        {phase === 'intro' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h1 className="text-xl font-bold text-[#1a202c] mb-3">综合心理测评</h1>
             <p className="text-sm text-[#4a5568] mb-4">
               本次测评共包含 {scaleItems.length} 个量表，
               总计约 {totalQuestions} 道题，预计用时 15-30 分钟。
             </p>
             <div className="space-y-2 mb-6">
               {scaleItems.map((item, i) => (
                 <div
                   key={`${item.rawKey}-${i}`}
                   className="flex items-center gap-3 p-3 bg-[#f7fafc] rounded text-sm"
                 >
                   <span
                     className="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 bg-[#3182ce]"
                   >
                     {i + 1}
                   </span>
                   <div className="flex-1 min-w-0">
                     <div className="text-[#1a202c] font-medium">{item.displayName}</div>
                   </div>
                   <span className={`text-xs font-medium flex-shrink-0 ${statusColor[scaleStatuses[i]]}`}>
                     {statusLabel[scaleStatuses[i]]}
                   </span>
                 </div>
                ))}
             </div>
            <p className="text-xs text-[#718096] mb-5">
              请在安静环境下完成，所有题目均为必答。测评完成后将生成综合报告。
            </p>
            <Button className="w-full" onClick={handleStart}>
              开始测评
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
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
                 第 {totalDisplayIndex + 1} / {validScaleItems.length} 个量表
               </span>
              <span className="text-[#2c5282] font-medium">{currentScale.name}</span>
            </div>
            <QuizView
              scale={currentScale}
              autoNext={userInfo.autoNext}
              answers={answers}
              onAnswersChange={setAnswers}
              onTimestampsChange={setAnswerTimestamps}
              onComplete={handleComplete}
              onBackHome={() => navigate('/')}
            />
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
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#38a169] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#1a202c] mb-2">全部测评已完成</h2>
            <p className="text-sm text-[#4a5568]">正在生成综合报告...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClinicAssessmentTaskPage;
