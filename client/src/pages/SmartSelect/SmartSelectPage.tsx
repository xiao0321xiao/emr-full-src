import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Check, ChevronRight, Search } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import {
  SYMPTOM_TAGS,
  matchScalesFromText,
  matchScalesFromTags,
  type MatchResult,
  type SymptomTag,
} from '@client/src/utils/smartScaleMatcher';

const STORAGE_KEY = 'smart_selected_scales';

const SmartSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const [inputText, setInputText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedScales, setSelectedScales] = useState<string[]>([]);

  const toggleTag = useCallback((tagKey: string) => {
    setSelectedTags((prev: string[]) =>
      prev.includes(tagKey)
        ? prev.filter((k: string) => k !== tagKey)
        : [...prev, tagKey],
    );
  }, []);

  const handleRecommend = useCallback(() => {
    const textResults = matchScalesFromText(inputText);
    const tagResults = matchScalesFromTags(selectedTags);

    // 合并两组结果，累加分数
    const merged = new Map<string, MatchResult>();

    for (const r of textResults) {
      merged.set(r.scaleKey, { ...r });
    }

    for (const r of tagResults) {
      const existing = merged.get(r.scaleKey);
      if (existing) {
        existing.matchScore = Math.min(100, existing.matchScore + r.matchScore * 0.6);
        existing.matchReasons = [
          ...new Set([...existing.matchReasons, ...r.matchReasons]),
        ];
      } else {
        merged.set(r.scaleKey, { ...r });
      }
    }

    const results = Array.from(merged.values())
      .sort((a: MatchResult, b: MatchResult) => b.matchScore - a.matchScore)
      .slice(0, 10);

    // 默认选中匹配度 > 30 的
    const defaultSelected = results
      .filter((r: MatchResult) => r.matchScore > 30)
      .map((r: MatchResult) => r.scaleKey);

    setMatchResults(results);
    setSelectedScales(defaultSelected);
    setHasSearched(true);
  }, [inputText, selectedTags]);

  const toggleScale = useCallback((scaleKey: string) => {
    setSelectedScales((prev: string[]) =>
      prev.includes(scaleKey)
        ? prev.filter((k: string) => k !== scaleKey)
        : [...prev, scaleKey],
    );
  }, []);

  const handleStart = useCallback(() => {
    if (selectedScales.length === 0) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(selectedScales));
    navigate('/smart-assess');
  }, [selectedScales, navigate]);

  const scoreColor = useCallback((score: number): string => {
    if (score >= 70) return '#c53030';
    if (score >= 40) return '#dd6b20';
    if (score >= 20) return '#d69e2e';
    return '#718096';
  }, []);

  const canStart = selectedScales.length > 0;
  const hasInput = inputText.trim().length > 0 || selectedTags.length > 0;

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
      {/* Hero 区 */}
      <div className="mb-6 text-center sm:mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-sm font-medium text-[#2b6cb0]">
          <Sparkles className="h-4 w-4" />
          智能推荐
        </div>
        <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          症状自测·智能推荐
        </h1>
        <p className="text-sm text-gray-500 sm:text-base">
          输入你的症状，帮你选合适的量表
        </p>
      </div>

      {/* 输入区 */}
      <div className="mb-6 rounded-lg bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-3 text-base font-semibold text-gray-800 sm:text-lg">
          描述你的状态
        </h2>
        <textarea
          value={inputText}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setInputText(e.target.value)
          }
          placeholder="描述一下你最近的状态，比如'最近情绪低落、睡不着、对什么都没兴趣'"
          className="mb-4 h-28 w-full resize-none rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800 outline-none transition-all focus:border-[#2b6cb0] focus:bg-white focus:ring-2 focus:ring-blue-100 sm:text-base"
        />

        <div className="mb-4">
          <p className="mb-2 text-sm font-medium text-gray-600">
            常见症状标签（可多选）
          </p>
          <div className="flex flex-wrap gap-2">
            {SYMPTOM_TAGS.map((tag: SymptomTag) => {
              const isSelected = selectedTags.includes(tag.key);
              return (
                <button
                  key={tag.key}
                  type="button"
                  onClick={() => toggleTag(tag.key)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs sm:text-sm transition-all ${
                    isSelected
                      ? 'border-[#2b6cb0] bg-[#2b6cb0] text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-[#2b6cb0] hover:text-[#2b6cb0]'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
                  {tag.label}
                </button>
              );
            })}
          </div>
        </div>

        <Button
          onClick={handleRecommend}
          disabled={!hasInput}
          className="w-full bg-[#2b6cb0] text-white hover:bg-[#235a90] disabled:cursor-not-allowed disabled:opacity-50"
          size="lg"
        >
          <Search className="mr-2 h-5 w-5" />
          智能推荐
        </Button>
      </div>

      {/* 结果区 */}
      {hasSearched && (
        <div className="rounded-lg bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-800 sm:text-lg">
              为你推荐以下量表组合
            </h2>
            <span className="text-xs text-gray-500 sm:text-sm">
              已选 {selectedScales.length} / {matchResults.length}
            </span>
          </div>

          {matchResults.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              未找到匹配的量表，请尝试输入更多症状描述或选择症状标签
            </div>
          ) : (
            <div className="mb-5 space-y-3">
              {matchResults.map((result: MatchResult) => {
                const isSelected = selectedScales.includes(result.scaleKey);
                return (
                  <div
                    key={result.scaleKey}
                    onClick={() => toggleScale(result.scaleKey)}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-all sm:p-4 ${
                      isSelected
                        ? 'border-[#2b6cb0] bg-blue-50/50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border-2 transition-all sm:h-5 sm:w-5 ${
                        isSelected
                          ? 'border-[#2b6cb0] bg-[#2b6cb0]'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-gray-800 sm:text-base">
                          {result.scaleName}
                        </span>
                        <span
                          className="flex-shrink-0 text-sm font-semibold sm:text-base"
                          style={{ color: scoreColor(result.matchScore) }}
                        >
                          {result.matchScore}%
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {result.matchReasons.map((reason: string) => (
                          <span
                            key={reason}
                            className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Button
            onClick={handleStart}
            disabled={!canStart}
            className="w-full bg-[#2b6cb0] text-white hover:bg-[#235a90] disabled:cursor-not-allowed disabled:opacity-50"
            size="lg"
          >
            开始测评
            <ChevronRight className="ml-1 h-5 w-5" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default SmartSelectPage;
