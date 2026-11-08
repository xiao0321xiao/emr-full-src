import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Home, Loader2, AlertCircle } from 'lucide-react';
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
import { scales, SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import { ensureScaleWithQuestions } from '@client/src/utils/scale-generic-template';
import { createAssessment, getPublicSettings, getUserProfile } from '@client/src/api/index';
import { getClinicRecord } from '@client/src/api/clinic';
import { calculateScore } from '@client/src/utils/scoring';
import { evaluateReliability } from '@client/src/utils/reliability';
import { InfoForm, type UserInfo, type PublicSettings } from './InfoForm';
import { QuizView } from './QuizView';

type AssessmentPhase = 'info' | 'quiz' | 'submitting';

const INITIAL_USER_INFO: UserInfo = {
  userName: '',
  gender: '',
  age: '',
  department: '',
  education: '初中',
  maritalStatus: '未婚',
  inpatientNo: '',
  outpatientNo: '',
  bedNo: '',
  diagnosis: '',
  patientId: '',
  isAnonymous: false,
  autoNext: true,
  enableReliability: true,
};

export const AssessmentPage: React.FC = () => {
  const { scaleKey } = useParams<{ scaleKey: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clinicRecordId = searchParams.get('clinicRecordId');
  const source = searchParams.get('source');
  const returnDocTemplateId = searchParams.get('returnDocTemplateId');
  const urlPatientName = searchParams.get('patientName');
  const urlGender = searchParams.get('gender');
  const urlAge = searchParams.get('age');
  const urlPatientId = searchParams.get('patientId');
  const urlDept = searchParams.get('dept');
  const urlInpatientNo = searchParams.get('inpatientNo');
  const urlOutpatientNo = searchParams.get('outpatientNo');
  const urlBedNo = searchParams.get('bedNo');
  const urlDiagnosis = searchParams.get('diagnosis');

  // 是否为 EMR 来源的量表测评（带患者上下文和回填目标）
  const isFromEmr = source === 'emr' && !!returnDocTemplateId;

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
      };
      return ensureScaleWithQuestions(minimal);
    }

    return undefined;
  }, [scaleKey]);

  const [phase, setPhase] = useState<AssessmentPhase>('info');
  const [userInfo, setUserInfo] = useState<UserInfo>(INITIAL_USER_INFO);
  const [answers, setAnswers] = useState<number[]>([]);
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [clinicRecordLoaded, setClinicRecordLoaded] = useState(!clinicRecordId);
  const [infoReadOnly, setInfoReadOnly] = useState(false);

  // scaleKey 变化（切换量表）时，重置所有 state 到初始状态
  // 避免做完一个量表再进另一个，旧答案 / 旧信息残留
  useEffect(() => {
    if (!scaleKey) return;

    // 构建初始 userInfo：先取初始值，再应用 URL 参数（EMR 来源）
    const baseInfo: UserInfo = { ...INITIAL_USER_INFO };
    if (isFromEmr) {
      if (urlPatientName) baseInfo.userName = urlPatientName;
      if (urlGender) baseInfo.gender = urlGender;
      if (urlAge) baseInfo.age = urlAge;
      if (urlDept) baseInfo.department = urlDept;
      if (urlPatientId) baseInfo.patientId = urlPatientId;
      if (urlInpatientNo) baseInfo.inpatientNo = urlInpatientNo;
      if (urlOutpatientNo) baseInfo.outpatientNo = urlOutpatientNo;
      if (urlBedNo) baseInfo.bedNo = urlBedNo;
      if (urlDiagnosis) baseInfo.diagnosis = urlDiagnosis;
      baseInfo.isAnonymous = false;
    }

    setPhase('info');
    setUserInfo(baseInfo);
    setAnswers([]);
    setAnswerTimestamps([]);
    setShowConfirmDialog(false);
    setSubmitError(null);
    setInfoReadOnly(isFromEmr && !!urlPatientName);
    // 重置加载标志，让病历/用户资料重新拉取
    setProfileLoaded(isFromEmr); // EMR 来源跳过 profile 加载
    setClinicRecordLoaded(!clinicRecordId || isFromEmr);
  }, [scaleKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // 当 URL 带患者信息时（EMR 来源），优先用 URL 信息填充并设为只读
  useEffect(() => {
    if (!isFromEmr) return;
    if (!urlPatientName && !urlGender && !urlAge) return;
    setUserInfo((prev) => ({
      ...prev,
      userName: urlPatientName || prev.userName,
      gender: urlGender || prev.gender,
      age: urlAge || prev.age,
      department: urlDept || prev.department,
      inpatientNo: urlInpatientNo || prev.inpatientNo,
      outpatientNo: urlOutpatientNo || prev.outpatientNo,
      bedNo: urlBedNo || prev.bedNo,
      diagnosis: urlDiagnosis || prev.diagnosis,
      patientId: urlPatientId || prev.patientId,
      isAnonymous: false,
    }));
    setInfoReadOnly(true);
    setProfileLoaded(true);
    setClinicRecordLoaded(true);
  }, [isFromEmr, urlPatientName, urlGender, urlAge, urlDept, urlInpatientNo, urlOutpatientNo, urlBedNo, urlDiagnosis, urlPatientId]);
  const userInfoRef = useRef(userInfo);
  useEffect(() => {
    userInfoRef.current = userInfo;
  }, [userInfo]);

  // 加载病历信息（扫码进入，优先级最高，填充后锁定只读）
  useEffect(() => {
    if (!clinicRecordId) {
      setClinicRecordLoaded(true);
      return;
    }
    // EMR 来源已通过 URL 填充，不再请求病历
    if (isFromEmr) {
      setClinicRecordLoaded(true);
      return;
    }

    let cancelled = false;
    getClinicRecord(clinicRecordId)
      .then((record) => {
        if (cancelled) return;
        if (record) {
          const firstDiagnosis = record.diagnoses?.[0]?.name ?? '';
          setUserInfo((prev) => ({
            ...prev,
            userName: record.patientName || prev.userName,
            gender: record.gender || prev.gender,
            age: record.age || prev.age,
            department: record.department || prev.department,
            diagnosis: firstDiagnosis || prev.diagnosis,
            patientId: record.patientKey || prev.patientId,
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
  }, [clinicRecordId, isFromEmr]);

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

  const handleStart = useCallback((info: UserInfo) => {
    setUserInfo(info);
    setAnswers([]);
    setAnswerTimestamps([]);
    setPhase('quiz');
  }, []);

  const handleComplete = useCallback(
    (finalAnswers: number[], timestamps: number[]) => {
      setAnswers(finalAnswers);
      setAnswerTimestamps(timestamps);
      void submitAssessment(finalAnswers, timestamps);
    },
    [],
  );

  const submitAssessment = useCallback(
    async (finalAnswers: number[], timestamps: number[]) => {
      if (!scale) return;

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
            patientId: currentUserInfo.patientId || undefined,
            inpatientNo: currentUserInfo.inpatientNo || undefined,
            outpatientNo: currentUserInfo.outpatientNo || undefined,
            department: currentUserInfo.department || undefined,
            bedNo: currentUserInfo.bedNo || undefined,
            diagnosis: currentUserInfo.diagnosis || undefined,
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
           },
          userToken ?? undefined,
        );

        // 跳转到报告页，保留回填参数
        const reportParams = new URLSearchParams();
        if (clinicRecordId) reportParams.set('clinicRecordId', clinicRecordId);
        if (isFromEmr) {
          reportParams.set('source', 'emr');
          reportParams.set('returnDocTemplateId', returnDocTemplateId || '');
          if (urlPatientId) reportParams.set('patientId', urlPatientId);
          if (urlPatientName) reportParams.set('patientName', urlPatientName);
          if (urlGender) reportParams.set('gender', urlGender);
          if (urlAge) reportParams.set('age', urlAge);
        }
        const reportUrl = reportParams.toString()
          ? `/report/${response.id}?${reportParams.toString()}`
          : `/report/${response.id}`;
        navigate(reportUrl);
      } catch (error) {
        logger.error('提交测评失败', error);
        setSubmitError('提交失败，请稍后重试');
        setPhase('quiz');
      }
    },
    [scale, navigate, clinicRecordId, isFromEmr, returnDocTemplateId, urlPatientId, urlPatientName, urlGender, urlAge, urlInpatientNo, urlOutpatientNo, urlBedNo, urlDiagnosis],
  );

  const handleBackHome = useCallback(() => {
    if (phase === 'quiz' && answers.some((a) => a !== undefined)) {
      setShowConfirmDialog(true);
    } else {
      navigate('/');
    }
  }, [phase, answers, navigate]);

  const confirmBackHome = useCallback(() => {
    setShowConfirmDialog(false);
    navigate('/');
  }, [navigate]);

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
            onClick={() => navigate('/')}
            style={{ backgroundColor: '#2b6cb0' }}
          >
            <Home className="mr-2 h-4 w-4" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  if (settingsLoading || !clinicRecordLoaded || !profileLoaded) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-12 text-center shadow-sm flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
      {/* EMR 来源：顶部患者信息条 */}
      {isFromEmr && urlPatientName && (
        <div className="mb-4 rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5 flex items-center gap-4 text-sm text-slate-500">
          <span className="font-medium text-slate-700">{urlPatientName}</span>
          {urlGender && <span>{urlGender}</span>}
          {urlAge && <span>{urlAge}岁</span>}
          {urlDept && <span className="ml-auto text-xs text-slate-400">{urlDept}</span>}
        </div>
      )}

      {phase === 'info' && (
        <InfoForm
          scale={scale}
          userInfo={userInfo}
          onStart={handleStart}
          onBack={handleBackHome}
          settings={settings ?? undefined}
          readOnly={infoReadOnly}
        />
      )}

      {phase === 'quiz' && (
        <QuizView
          scale={scale}
          autoNext={userInfo.autoNext}
          answers={answers}
          onAnswersChange={setAnswers}
          onTimestampsChange={setAnswerTimestamps}
          onComplete={handleComplete}
          onBackHome={handleBackHome}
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

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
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
