import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Home, Loader2 } from 'lucide-react';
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
import { scales, type ScaleConfig } from '@client/src/data/scales';
import { calculateScore } from '@client/src/utils/scoring';

const SCALES_KEY = 'smart_selected_scales';
const RESULTS_KEY = 'smart_assessment_results';

export interface SmartScaleResult {
  scaleKey: string;
  scaleName: string;
  answers: number[];
  totalScore: number;
  factorScores: Record<string, number>;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  symptomDescription?: string;
  durationMs: number;
}

const SmartAssessPage: React.FC = () => {
  const navigate = useNavigate();
  const [scaleKeys, setScaleKeys] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [currentScaleIndex, setCurrentScaleIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [results, setResults] = useState<SmartScaleResult[]>([]);
  const [showQuitDialog, setShowQuitDialog] = useState(false);
  const [showFinishDialog, setShowFinishDialog] = useState(false);
  const scaleStartTimeRef = useRef<number>(Date.now());
  const questionStartTimeRef = useRef<number>(Date.now());
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 加载 sessionStorage 中的量表列表
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(SCALES_KEY);
      if (stored) {
        const keys: string[] = JSON.parse(stored);
        // 过滤掉不存在的量表
        const validKeys = keys.filter((k: string) => scales[k] !== undefined);
        setScaleKeys(validKeys);
      }
    } catch (err: unknown) {
      logger.error('读取量表列表失败', err);
    } finally {
      setLoaded(true);
    }
  }, []);

  const currentScale: ScaleConfig | undefined = useMemo(() => {
    if (scaleKeys.length === 0) return undefined;
    return scales[scaleKeys[currentScaleIndex]];
  }, [scaleKeys, currentScaleIndex]);

  const totalQuestions = currentScale?.total ?? 0;
  const progress =
    totalQuestions > 0 ? ((currentQuestionIndex + 1) / totalQuestions) * 100 : 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isLastScale = currentScaleIndex === scaleKeys.length - 1;

  // 重置答题状态
  const resetForScale = useCallback(() => {
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSelectedAnswer(null);
    scaleStartTimeRef.current = Date.now();
    questionStartTimeRef.current = Date.now();
  }, []);

  // 切换量表时重置
  useEffect(() => {
    if (currentScale) {
      resetForScale();
    }
    return () => {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
      }
    };
  }, [currentScaleIndex, currentScale, resetForScale]);

  const getCurrentOptions = useCallback((): string[] => {
    if (!currentScale) return [];
    if (currentScale.optionType === 'item' && currentScale.items?.[currentQuestionIndex]) {
      const itemOptions = currentScale.items[currentQuestionIndex].options;
      if (itemOptions && itemOptions.length > 0) {
        return itemOptions.map((opt) => opt.desc);
      }
    }
    return currentScale.options;
  }, [currentScale, currentQuestionIndex]);

  const options = getCurrentOptions();

  // 切换题目时重置选中状态并记录开始时间
  useEffect(() => {
    setSelectedAnswer(answers[currentQuestionIndex] ?? null);
    questionStartTimeRef.current = Date.now();
  }, [currentQuestionIndex, answers]);

  // 清理自动跳转定时器
  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
      }
    };
  }, []);

  const finishScale = useCallback(() => {
    if (!currentScale) return;

    const durationMs = Date.now() - scaleStartTimeRef.current;
    const scoringResult = calculateScore(currentScale, answers);

    const result: SmartScaleResult = {
      scaleKey: currentScale.key,
      scaleName: currentScale.name,
      answers: [...answers],
      totalScore: scoringResult.totalScore,
      factorScores: scoringResult.factorScores,
      resultLevel: scoringResult.resultLevel,
      resultDiagnosis: scoringResult.resultDiagnosis,
      resultSuggestion: scoringResult.resultSuggestion,
      symptomDescription: scoringResult.symptomDescription,
      durationMs,
    };

    const newResults = [...results, result];
    setResults(newResults);

    if (isLastScale) {
      // 所有量表完成，保存并跳转
      try {
        sessionStorage.setItem(RESULTS_KEY, JSON.stringify(newResults));
      } catch (err: unknown) {
        logger.error('保存测评结果失败', err);
      }
      navigate('/smart-report');
    } else {
      // 进入下一个量表
      setShowFinishDialog(true);
    }
  }, [currentScale, answers, results, isLastScale, navigate]);

  const handleSelectOption = useCallback(
    (index: number) => {
      if (!currentScale) return;

      setSelectedAnswer(index);

      const newAnswers = [...answers];
      newAnswers[currentQuestionIndex] = index;
      setAnswers(newAnswers);

      // 自动跳转到下一题
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
      }
      autoNextTimerRef.current = setTimeout(() => {
        if (isLastQuestion) {
          finishScale();
        } else {
          setCurrentQuestionIndex((prev) => prev + 1);
        }
      }, 300);
    },
    [currentScale, answers, currentQuestionIndex, isLastQuestion, finishScale],
  );

  const goToPrev = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  }, [currentQuestionIndex]);

  const goToNext = useCallback(() => {
    if (selectedAnswer === null) return;
    if (isLastQuestion) {
      finishScale();
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  }, [selectedAnswer, isLastQuestion, currentQuestionIndex, finishScale]);

  const handleNextScale = useCallback(() => {
    setShowFinishDialog(false);
    setCurrentScaleIndex((prev) => prev + 1);
  }, []);

  const handleQuit = useCallback(() => {
    setShowQuitDialog(true);
  }, []);

  const confirmQuit = useCallback(() => {
    navigate('/');
  }, [navigate]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#2b6cb0' }} />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (scaleKeys.length === 0 || !currentScale) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <p className="text-gray-600">未选择测评量表</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate('/smart-select')}
          >
            <Home className="mr-2 h-4 w-4" />
            返回选择
          </Button>
        </div>
      </div>
    );
  }

  const overallProgress =
    ((currentScaleIndex * totalQuestions + currentQuestionIndex + 1) /
      (scaleKeys.length * totalQuestions)) *
    100;

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 pb-24 sm:py-8">
      {/* 顶部总进度 */}
      <div className="mb-4 rounded-lg bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-gray-700">
            第 {currentScaleIndex + 1} / {scaleKeys.length} 个量表
          </span>
          <span className="text-gray-500">{Math.round(overallProgress)}%</span>
        </div>
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-[#2b6cb0] transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <div className="text-center text-sm font-medium text-[#2b6cb0] sm:text-base">
          当前：{currentScale.name}
        </div>
      </div>

      {/* 当前量表进度 */}
      <div className="mb-4 rounded-lg bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-gray-600">
            第 {currentQuestionIndex + 1} 题 / 共 {totalQuestions} 题
          </span>
          <span className="text-gray-500">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-blue-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* 题目区 */}
      <div className="rounded-lg bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 min-h-[60px]">
          <p className="text-base font-medium leading-relaxed text-gray-800 sm:text-lg">
            <span className="mr-2 font-semibold text-[#2b6cb0]">
              {currentQuestionIndex + 1}.
            </span>
            {currentScale.questions[currentQuestionIndex]}
          </p>
        </div>

        <div className="space-y-2">
          {options.map((option: string, index: number) => {
            const isSelected = selectedAnswer === index;
            return (
              <button
                key={index}
                type="button"
                onClick={() => handleSelectOption(index)}
                className={`w-full rounded-lg border p-3 text-left text-sm transition-all sm:p-4 sm:text-base ${
                  isSelected
                    ? 'border-[#2b6cb0] bg-blue-50 text-[#2b6cb0]'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <span
                  className={`mr-2 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold sm:h-7 sm:w-7 sm:text-sm ${
                    isSelected
                      ? 'bg-[#2b6cb0] text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* 底部操作栏 */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white px-4 py-3 shadow-lg sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
        <div className="mx-auto flex max-w-[960px] items-center gap-3">
          <Button
            variant="outline"
            onClick={handleQuit}
            className="flex-1 border-gray-200 text-gray-600"
          >
            <Home className="mr-1 h-4 w-4" />
            退出
          </Button>
          <Button
            variant="outline"
            onClick={goToPrev}
            disabled={currentQuestionIndex === 0}
            className="flex-1"
          >
            <ChevronLeft className="h-4 w-4" />
            上一题
          </Button>
          <Button
            onClick={goToNext}
            disabled={selectedAnswer === null}
            className="flex-1 bg-[#2b6cb0] text-white hover:bg-[#235a90] disabled:opacity-50"
          >
            {isLastQuestion ? '完成' : '下一题'}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* 退出确认对话框 */}
      <Dialog open={showQuitDialog} onOpenChange={setShowQuitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认退出</DialogTitle>
            <DialogDescription>
              确定要退出测评吗？当前作答进度将丢失。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQuitDialog(false)}>
              继续作答
            </Button>
            <Button variant="default" onClick={confirmQuit}>
              确认退出
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 量表完成提示对话框 */}
      <Dialog open={showFinishDialog} onOpenChange={setShowFinishDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentScale.name} 已完成</DialogTitle>
            <DialogDescription>
              还剩 {scaleKeys.length - currentScaleIndex - 1} 个量表，准备好就继续吧。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="default" onClick={handleNextScale}>
              继续下一个
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SmartAssessPage;
