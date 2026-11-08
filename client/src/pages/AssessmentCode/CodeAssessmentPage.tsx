import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  createAssessment,
  verifyAssessmentCode,
  useAssessmentCode,
} from '@client/src/api/index';
import { scales } from '@client/src/data/scales';
import type { ScaleConfig, ScaleItem } from '@client/src/data/scales';
import { calculateScore, type ScoringResult } from '@client/src/utils/scoring';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface ScaleWithItems extends ScaleConfig {
  items: ScaleItem[];
}

function getScaleWithItems(scaleKey: string): ScaleWithItems | null {
  const scale = scales[scaleKey];
  if (!scale) return null;
  const totalQuestions = scale.questions?.length || scale.total || 0;
  const questionTexts = scale.questions || [];
  const items: ScaleItem[] = [];

  for (let i = 0; i < totalQuestions; i++) {
    const options = (scale.itemOptions || scale.options || []).map(
      (opt, idx) => ({
        label: typeof opt === 'string' ? opt : opt.text,
        value: idx,
      }),
    );
    items.push({
      id: `q${i + 1}`,
      text: questionTexts[i] || `第 ${i + 1} 题`,
      options,
    });
  }
  return { ...scale, items };
}

export const CodeAssessmentPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const patientName = searchParams.get('name') || '';
  const patientGender = searchParams.get('gender') || '';
  const patientAge = searchParams.get('age') || '';

  const [scale, setScale] = useState<ScaleWithItems | null>(null);
  const [scaleInfo, setScaleInfo] = useState<{
    scaleKey: string;
    scaleName: string;
    patientKey?: string;
    patientName?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [startTime] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const answeredRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!code) return;
    const init = async () => {
      try {
        const result = await verifyAssessmentCode(code);
        if (!result.valid) {
          setError(result.reason || '测评码无效');
          return;
        }
        const sc = getScaleWithItems(result.scaleKey);
        if (!sc) {
          setError('量表配置不存在');
          return;
        }
        setScaleInfo({
          scaleKey: result.scaleKey,
          scaleName: result.scaleName,
          patientKey: result.patientKey,
          patientName: result.patientName,
        });
        setScale(sc);
        setAnswers(new Array(sc.items.length).fill(-1));
      } catch (err) {
        logger.error('加载测评失败', err);
        setError('加载失败，请刷新重试');
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, [code]);

  const totalQuestions = scale?.items.length || 0;
  const progress = totalQuestions > 0
    ? Math.round(((currentIndex + 1) / totalQuestions) * 100)
    : 0;

  const handleAnswer = useCallback((answerIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = answerIndex;
      return next;
    });
    answeredRef.current.add(currentIndex);

    setTimeout(() => {
      if (currentIndex < totalQuestions - 1) {
        setCurrentIndex((i) => i + 1);
      }
    }, 200);
  }, [currentIndex, totalQuestions]);

  const handleSubmit = async () => {
    if (!scale || !scaleInfo || !code) return;
    const unanswered = answers.filter((a) => a === -1).length;
    if (unanswered > 0) {
      setError(`还有 ${unanswered} 题未作答`);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const gender = scaleInfo.patientName ? '' : patientGender;
      const scoreResult: ScoringResult = calculateScore(
        scale,
        answers,
        gender,
      );

      const name = scaleInfo.patientName || patientName || '匿名';
      const finalGender = gender || patientGender || '';

      const response = await createAssessment({
        scaleKey: scaleInfo.scaleKey,
        scaleName: scaleInfo.scaleName,
        userName: name,
        gender: finalGender,
        age: patientAge || '',
        education: '',
        maritalStatus: '',
        isAnonymous: false,
        answers,
        totalScore: scoreResult.totalScore,
        factorScores: scoreResult.factorScores,
        resultLevel: scoreResult.resultLevel,
        resultDiagnosis: scoreResult.resultDiagnosis,
        resultSuggestion: scoreResult.resultSuggestion,
        symptomDescription: scoreResult.symptomDescription,
        reliability: null,
        durationMs: Date.now() - startTime,
      });

      await useAssessmentCode(
        code,
        response.id,
        scaleInfo.patientKey,
        name,
      );

      navigate(`/assessment-code/${code}/report/${response.id}`);
    } catch (err) {
      logger.error('提交测评失败', err);
      setError('提交失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const currentItem = scale?.items[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error && !scale) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 text-center">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">无法开始测评</h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <button
            onClick={() => navigate('/assessment-code')}
            className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  if (!scale || !currentItem) return null;

  const isLast = currentIndex === totalQuestions - 1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500">
              第 {currentIndex + 1} / {totalQuestions} 题
            </span>
            <span className="text-sm text-blue-600 font-medium">{progress}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 leading-relaxed">
            {currentItem.text}
          </h2>

          <div className="space-y-3">
            {currentItem.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                  answers[currentIndex] === idx
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <span className="inline-block w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-sm text-center leading-6 mr-3">
                  {String.fromCharCode(65 + idx)}
                </span>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="flex-1 py-3 border border-gray-300 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            上一题
          </button>
          {isLast ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {submitting ? '提交中...' : '提交答案'}
            </button>
          ) : (
            <button
              onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
              disabled={answers[currentIndex] === -1}
              className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一题
            </button>
          )}
        </div>

        {error && isLast && (
          <p className="text-sm text-red-500 mt-4 text-center">{error}</p>
        )}

        <p className="text-center text-xs text-gray-400 mt-8">
          请根据您的真实感受作答，答案没有对错之分
        </p>
      </div>
    </div>
  );
};

export default CodeAssessmentPage;
