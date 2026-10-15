import React, { useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Home } from 'lucide-react';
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
import { scales } from '@client/src/data/scales';
import { createAssessment } from '@client/src/api/index';
import { calculateScore } from '@client/src/utils/scoring';
import { evaluateReliability } from '@client/src/utils/reliability';
import { InfoForm, type UserInfo } from './InfoForm';
import { QuizView } from './QuizView';

type AssessmentPhase = 'info' | 'quiz' | 'submitting';

export const AssessmentPage: React.FC = () => {
  const { scaleKey } = useParams<{ scaleKey: string }>();
  const navigate = useNavigate();

  const scale = scaleKey ? scales[scaleKey] : undefined;

  const [phase, setPhase] = useState<AssessmentPhase>('info');
  const [userInfo, setUserInfo] = useState<UserInfo>({
    userName: '',
    gender: '',
    age: '',
    isAnonymous: false,
    autoNext: true,
    enableReliability: true,
  });
  const [answers, setAnswers] = useState<number[]>([]);
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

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
        // 计分
        const scoringResult = calculateScore(scale, finalAnswers, userInfo.gender);

        // 可靠性评估
        const reliability = userInfo.enableReliability
          ? evaluateReliability(finalAnswers, timestamps)
          : {
              score: 0,
              level: 'high' as const,
              avgTimePerQuestion: 0,
              patternConsistency: 0,
              straightLineDetected: false,
              details: '未启用作答可靠性评估',
            };

        // 总时长
        const durationMs =
          timestamps.length > 1
            ? timestamps[timestamps.length - 1] - timestamps[0]
            : 0;

        const response = await createAssessment({
          scaleKey: scale.key,
          scaleName: scale.name,
          userName: userInfo.isAnonymous ? '匿名' : userInfo.userName || '匿名',
          gender: userInfo.gender,
          age: userInfo.age,
          isAnonymous: userInfo.isAnonymous,
          answers: finalAnswers,
          totalScore: scoringResult.totalScore,
          factorScores: scoringResult.factorScores,
          resultLevel: scoringResult.resultLevel,
          resultDiagnosis: scoringResult.resultDiagnosis,
          resultSuggestion: scoringResult.resultSuggestion,
          reliability,
          durationMs,
        });

        // 跳转到报告页
        navigate(`/report/${response.id}`);
      } catch (error) {
        logger.error('提交测评失败', error);
        setSubmitError('提交失败，请稍后重试');
        setPhase('quiz');
      }
    },
    [scale, userInfo, navigate],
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
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <p className="text-gray-600">未找到该量表</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate('/')}
          >
            <Home className="h-4 w-4" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
      {phase === 'info' && (
        <InfoForm scale={scale} userInfo={userInfo} onStart={handleStart} onBack={handleBackHome} />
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
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-[#2b6cb0]" />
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
