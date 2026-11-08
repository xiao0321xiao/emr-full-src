import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Home, ChevronLeft, ChevronRight, Send, RotateCcw } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import type { ScaleConfig } from '@client/src/data/scales';

interface QuizViewProps {
  scale: ScaleConfig;
  autoNext: boolean;
  answers: number[];
  onAnswersChange: (answers: number[]) => void;
  onTimestampsChange: (timestamps: number[]) => void;
  onComplete: (answers: number[], timestamps: number[]) => void;
  onBackHome: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  scale,
  autoNext,
  answers,
  onAnswersChange,
  onTimestampsChange,
  onComplete,
  onBackHome,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(
    answers[0] ?? null,
  );
  const [answerTimestamps, setAnswerTimestamps] = useState<number[]>([]);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const questionStartTimeRef = useRef<number>(Date.now());
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalQuestions = scale.total;
  const progress = ((currentIndex + 1) / totalQuestions) * 100;
  const isLastQuestion = currentIndex === totalQuestions - 1;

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

  // 当切换题目时，从 answers 读取已选答案并记录开始时间
  // 注意：不依赖 answers，避免父级 answers 引用变化时回写覆盖用户操作
  // selectedAnswer 由 handleSelectOption 直接维护，切题时才从 answers 读取
  useEffect(() => {
    // 切题前先清掉可能残留的自动跳转定时器，防止跳两题或死状态
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
    setSelectedAnswer(answers[currentIndex] ?? null);
    questionStartTimeRef.current = Date.now();
  }, [currentIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) {
        clearTimeout(autoNextTimerRef.current);
        autoNextTimerRef.current = null;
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

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }, [currentIndex]);

  const handleResetAll = useCallback(() => {
    onAnswersChange([]);
    onTimestampsChange([]);
    setAnswerTimestamps([]);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setShowResetDialog(false);
    questionStartTimeRef.current = Date.now();
  }, [onAnswersChange, onTimestampsChange]);

  const goToNext = useCallback(() => {
    if (selectedAnswer === null || selectedAnswer === undefined) return;
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  }, [currentIndex, totalQuestions, selectedAnswer]);

  const handleSubmit = useCallback(() => {
    // 检查是否全部答完
    const unanswered = answers.filter(
      (a) => a === undefined || a === null,
    ).length;
    if (unanswered > 0) {
      // 跳到第一题未答的
      const firstUnanswered = answers.findIndex(
        (a) => a === undefined || a === null,
      );
      if (firstUnanswered !== -1) {
        setCurrentIndex(firstUnanswered);
      }
      return;
    }

    // 确保时间戳完整
    const finalTimestamps = [...answerTimestamps];
    if (finalTimestamps[currentIndex] === undefined) {
      finalTimestamps[currentIndex] = Date.now();
    }
    onTimestampsChange(finalTimestamps);
    onComplete(answers, finalTimestamps);
  }, [answers, answerTimestamps, currentIndex, onComplete, onTimestampsChange]);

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
          {scale.questions?.[currentIndex] ??
            scale.items?.[currentIndex]?.desc ??
            scale.items?.[currentIndex]?.name ??
            '题目加载中...'}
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

      {/* 重置确认弹窗 */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认重置作答</DialogTitle>
            <DialogDescription>
              确定要清空所有答案并重新开始吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowResetDialog(false)}
            >
              取消
            </Button>
            <Button variant="default" onClick={handleResetAll}>
              确认重置
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 底部固定按钮栏：三栏布局 — 左：上一题+重置 / 中：返回首页 / 右：下一题或提交 */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-200 bg-white/95 px-3 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto grid max-w-[960px] grid-cols-3 items-center gap-2 sm:gap-3">
          {/* 左：上一题 + 重置按钮（叠加上一题旁） */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={goToPrev}
              disabled={currentIndex === 0}
              className="h-12 flex-1 gap-1 px-1 text-sm sm:px-4 sm:text-base"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">上一题</span>
              <span className="sm:hidden">上一题</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowResetDialog(true)}
              className="h-12 w-12 shrink-0 px-0 sm:hidden"
              aria-label="重置答案"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>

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
              disabled={!isAnswered}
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

        {/* 桌面端：重置按钮单独一行 */}
        <div className="mx-auto mt-2 hidden max-w-[960px] justify-center sm:flex">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowResetDialog(true)}
            className="h-8 text-xs text-gray-500 hover:text-gray-700"
          >
            <RotateCcw className="mr-1 h-3 w-3" />
            重置所有答案
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuizView;
