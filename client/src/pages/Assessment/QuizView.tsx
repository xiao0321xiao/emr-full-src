import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Home, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import type { ScaleConfig } from '@client/src/data/scales';

interface QuizViewProps {
  scale: ScaleConfig;
  autoNext: boolean;
  answers: number[];
  onAnswersChange: (answers: number[]) => void;
  onTimestampsChange: (timestamps: number[]) => void;
  onComplete: (answers: number[], timestamps: number[]) => void;
  onBackHome: () => void;
  /** 提交失败后重新进入答题时保持原题号，避免回到第 1 题 */
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  scale,
  autoNext,
  answers,
  onAnswersChange,
  onTimestampsChange,
  onComplete,
  onBackHome,
  initialIndex = 0,
  onIndexChange,
}) => {
  const [currentIndex, setCurrentIndex] = useState(() => Math.max(0, initialIndex));
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(
    answers[initialIndex] ?? null,
  );
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);
  const [submitHint, setSubmitHint] = useState<string | null>(null);
  const questionStartTimeRef = useRef<number>(Date.now());
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* 题数以"实际有题干的条目数"为准，不能直接用 scale.total：
     部分量表 total 大于实际题干/items 数量，用 total 会多出没有选项的空题，
     导致用户永远走不到"最后一题"、无法提交。 */
  const totalQuestions = (() => {
    const itemCount = scale.items?.length ?? 0;
    const qCount = scale.questions?.length ?? 0;
    if (scale.optionType === 'item' && itemCount > 0) return itemCount;
    if (qCount > 0) return qCount;
    if (itemCount > 0) return itemCount;
    return scale.total || 0;
  })();
  const progress = totalQuestions > 0 ? ((currentIndex + 1) / totalQuestions) * 100 : 0;
  const isLastQuestion = totalQuestions > 0 && currentIndex === totalQuestions - 1;

  // 当前题是否为多选题
  const isCurrentMultiSelect =
    scale.multiSelect?.includes(currentIndex) ?? false;

  // 获取当前题目的选项列表
  const getCurrentOptions = useCallback((): string[] => {
    const currentItem = scale.items?.[currentIndex];
    if (scale.optionType === 'item' && currentItem) {
      return currentItem.options?.map((opt) => opt.desc) ?? [];
    }
    if (scale.multiSelect?.includes(currentIndex) && currentItem?.options) {
      return currentItem.options.map((opt) => opt.desc);
    }
    if (scale.optionType === 'yesno') {
      return scale.options; // ['否', '是']
    }
    return scale.options ?? [];
  }, [scale, currentIndex]);

  const options = getCurrentOptions();

  // 当切换题目时，重置选中状态并记录开始时间
  useEffect(() => {
    setSelectedAnswer(answers[currentIndex] ?? null);
    setSubmitHint(null);
    questionStartTimeRef.current = Date.now();
  }, [currentIndex, answers]);

  // 清理自动跳转定时器
  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
      }
    };
  }, []);

  const recordAnswerTimestamp = useCallback(() => {
    const now = Date.now();
    setAnswerTimestamps((prev) => {
      const newTimestamps = [...prev];
      newTimestamps[currentIndex] = now;
      return newTimestamps;
    });
  }, [currentIndex]);

  const handleSelectOption = useCallback(
    (index: number) => {
      if (isCurrentMultiSelect) {
        // 多选题：位掩码切换
        const currentMask = answers[currentIndex] ?? 0;
        const newMask = currentMask ^ (1 << index);
        setSelectedAnswer(newMask);

        const newAnswers = [...answers];
        newAnswers[currentIndex] = newMask;
        onAnswersChange(newAnswers);

        recordAnswerTimestamp();
        // 多选题不自动跳转
      } else {
        setSelectedAnswer(index);

        // 记录答案
        const newAnswers = [...answers];
        newAnswers[currentIndex] = index;
        onAnswersChange(newAnswers);

        // 记录答题时间戳
        recordAnswerTimestamp();

        // 自动跳转
        if (autoNext) {
          if (autoNextTimerRef.current) {
            clearTimeout(autoNextTimerRef.current);
          }
          autoNextTimerRef.current = setTimeout(() => {
            if (isLastQuestion) {
              // 最后一题自动提交
              const finalTimestamps = [...answerTimestamps];
              finalTimestamps[currentIndex] = Date.now();
              onTimestampsChange(finalTimestamps);
              onComplete(newAnswers, finalTimestamps);
            } else {
              goToNext();
            }
          }, 300);
        }
      }
    },
    [
      autoNext,
      currentIndex,
      answers,
      isLastQuestion,
      answerTimestamps,
      isCurrentMultiSelect,
      onAnswersChange,
      recordAnswerTimestamp,
      onComplete,
      onTimestampsChange,
    ],
  );

  const goToIndex = useCallback((index: number) => {
    setCurrentIndex(index);
    onIndexChange?.(index);
  }, [onIndexChange]);

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      goToIndex(currentIndex - 1);
    }
  }, [currentIndex, goToIndex]);

  const goToNext = useCallback(() => {
    if (currentIndex < totalQuestions - 1) {
      goToIndex(currentIndex + 1);
    }
  }, [currentIndex, totalQuestions, goToIndex]);

  const handleSubmit = useCallback(() => {
    // 最后一题点击提交时，父组件 answers 可能尚未同步完；用本地 selectedAnswer 补齐当前题
    const finalAnswers = [...answers];
    if (selectedAnswer !== null && selectedAnswer !== undefined) {
      finalAnswers[currentIndex] = selectedAnswer;
    }

    // 严格逐题校验：以实际题数为准，answers 数组长度不足也算未答
    const firstUnanswered = (() => {
      for (let i = 0; i < totalQuestions; i += 1) {
        const v = finalAnswers[i];
        if (v === undefined || v === null || Number.isNaN(v)) return i;
      }
      return -1;
    })();

    if (firstUnanswered !== -1) {
      const unansweredCount = Array.from({ length: totalQuestions }).filter((_, i) => {
        const v = finalAnswers[i];
        return v === undefined || v === null || Number.isNaN(v);
      }).length;
      setSubmitHint(`还有 ${unansweredCount} 题未作答，已跳转到第 ${firstUnanswered + 1} 题`);
      goToIndex(firstUnanswered);
      return;
    }

    // 确保时间戳完整
    const finalTimestamps = [...answerTimestamps];
    for (let i = 0; i < totalQuestions; i += 1) {
      if (finalTimestamps[i] === undefined) finalTimestamps[i] = Date.now();
    }
    onAnswersChange(finalAnswers);
    onTimestampsChange(finalTimestamps);
    onComplete(finalAnswers, finalTimestamps);
  }, [answers, selectedAnswer, currentIndex, answerTimestamps, totalQuestions, onAnswersChange, onComplete, onTimestampsChange, goToIndex]);

  const isAnswered = selectedAnswer !== null && selectedAnswer !== undefined && (!isCurrentMultiSelect || selectedAnswer > 0);

  return (
    <div className="space-y-6 pb-24">
      {/* 顶部进度栏 */}
      <div className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            第 {currentIndex + 1} 题 / 共 {totalQuestions} 题
          </span>
          <span className="text-sm text-gray-500">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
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
            {currentIndex + 1}.
          </span>
          {(() => {
            /* 题干取值优先级：items[i].name（非空）> questions[i] > items[i].desc > items[i].name
               部分量表（如 MDQ）items 只带 options、题干写在 questions 里，
               旧逻辑在 optionType==='item' 时只看 items.name，会把题干渲染成空白。 */
            const item = scale.items?.[currentIndex];
            const itemName = String(item?.name ?? '').trim();
            const itemDesc = String(item?.desc ?? '').trim();
            const questionText = String(scale.questions?.[currentIndex] ?? '').trim();
            if (itemName && itemDesc && itemDesc !== itemName) return `${itemName}：${itemDesc}`;
            if (itemName) return itemName;
            if (questionText) return questionText;
            if (itemDesc) return itemDesc;
            return '题目加载中...';
          })()}
        </h2>

        {/* 选项列表 */}
        <div className="space-y-3">
          {options.map((option, index) => {
            const isSelected = isCurrentMultiSelect
              ? ((selectedAnswer ?? 0) & (1 << index)) !== 0
              : selectedAnswer === index;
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
                  className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 text-xs font-medium ${
                    isCurrentMultiSelect ? 'rounded' : 'rounded-full'
                  } ${
                    isSelected
                      ? 'border-[#3182ce] bg-[#3182ce] text-white'
                      : 'border-gray-300 bg-white text-gray-500'
                  }`}
                >
                  {isCurrentMultiSelect
                    ? isSelected
                      ? '✓'
                      : ''
                    : String.fromCharCode(65 + index)}
                </span>
                <span className="flex-1">{option}</span>
              </button>
            );
          })}
          {isCurrentMultiSelect && (
            <p className="pt-2 text-xs text-gray-400">
              此题可多选，请选择所有符合的选项
            </p>
          )}
        </div>
      </div>

      {/* 底部固定按钮栏：三栏布局 — 左：上一题 / 中：返回首页 / 右：下一题或提交 */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-200 bg-white/95 px-3 py-3 backdrop-blur sm:px-6">
        {submitHint && (
          <div className="mx-auto mb-2 max-w-[960px] rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700">
            {submitHint}
          </div>
        )}
        <div className="mx-auto grid max-w-[960px] grid-cols-3 items-center gap-2 sm:gap-3">
          {/* 左：上一题 */}
          <Button
            variant="outline"
            onClick={goToPrev}
            disabled={currentIndex === 0}
            className="h-12 w-full gap-1 px-1 text-sm sm:px-4 sm:text-base"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>上一题</span>
          </Button>

          {/* 中：返回首页 */}
          <Button
            variant="outline"
            onClick={onBackHome}
            className="h-12 w-full gap-1 px-1 text-sm sm:px-4 sm:text-base"
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">返回首页</span>
            <span className="sm:hidden">首页</span>
          </Button>

          {/* 右：下一题 / 提交并生成报告 */}
          {isLastQuestion ? (
            <Button
              onClick={handleSubmit}
              className="h-12 w-full gap-1 bg-[#3182ce] px-1 text-sm font-medium hover:bg-[#2c5282] sm:px-4 sm:text-base"
            >
              <span className="hidden sm:inline">提交并生成报告</span>
              <span className="sm:hidden">提交</span>
              <Send className="h-4 w-4" />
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
  );
};

export default QuizView;
