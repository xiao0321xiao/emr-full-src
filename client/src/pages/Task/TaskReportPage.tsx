import React, { useState, useCallback, useEffect } from 'react';
import {
  useParams,
  useSearchParams,
  useNavigate,
  Link,
} from 'react-router-dom';
import {
  Home,
  Loader2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  Award,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import { getAssessment, getPublicTask } from '@client/src/api/index';
import { calculateScore } from '@client/src/utils/scoring';
import type {
  AssessmentTask,
  GetAssessmentResponse,
} from '@shared/api.interface';

const TaskReportPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const pk = searchParams.get('pk') || '';
  const idsParam = searchParams.get('ids') || '';
  const assessmentIds = idsParam ? idsParam.split(',').filter(Boolean) : [];

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<AssessmentTask | null>(null);
  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (assessmentIds.length === 0 || !taskId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    // 并行加载任务信息和所有测评记录
    const taskPromise = getPublicTask(taskId).catch((err: unknown) => {
      logger.error('加载任务信息失败', err);
      return null;
    });

    const recordPromises = assessmentIds.map((id) =>
      getAssessment(id).catch((err: unknown) => {
        logger.error(`加载测评记录失败: ${id}`, err);
        return null;
      }),
    );

    Promise.all([taskPromise, ...recordPromises])
      .then((results) => {
        if (cancelled) return;
        const [taskResult, ...recordResults] = results;
        if (taskResult) setTask(taskResult);
        const validRecords = recordResults.filter(
          (r): r is GetAssessmentResponse => r !== null,
        );
        setRecords(validRecords);

        // 默认全部展开
        const initialExpanded: Record<string, boolean> = {};
        validRecords.forEach((r) => {
          initialExpanded[r.id] = false;
        });
        setExpandedMap(initialExpanded);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载报告失败', err);
        setError('加载失败，请稍后重试');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [taskId, assessmentIds.join(',')]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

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
    return '#2b6cb0';
  };

  const getFactorPreview = (record: GetAssessmentResponse): Array<{ name: string; score: number }> => {
    const scale = scales[record.scaleKey];
    if (!scale || !scale.factors) return [];

    const factorNames = Object.keys(scale.factors).slice(0, 5);
    return factorNames.map((name) => ({
      name,
      score: record.factorScores?.[name] ?? 0,
    })).filter((f) => f.score > 0);
  };

  // 汇总统计
  const totalScales = records.length;
  const positiveCount = records.filter((r) => {
    const level = r.resultLevel;
    return (
      level.includes('阳性') ||
      level.includes('重度') ||
      level.includes('严重') ||
      level.includes('中度') ||
      level.includes('轻度')
    );
  }).length;

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#2b6cb0' }} />
          <p className="text-gray-500">加载报告中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <p className="text-gray-600">{error}</p>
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
      {/* 顶部完成提示 */}
      <div className="mb-6 rounded-lg bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="mb-1 text-xl font-bold text-gray-900 sm:text-2xl">
              {task?.name || '测评任务'}
            </h1>
            <p className="text-sm text-gray-500">
              全部测评已完成 · 共 {totalScales} 个量表
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#2b6cb0]/10">
            <Award className="h-6 w-6 text-[#2b6cb0]" />
          </div>
        </div>

        {/* 汇总统计 */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">{totalScales}</div>
            <div className="mt-1 text-xs text-gray-500">已完成量表</div>
          </div>
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">
              {totalScales - positiveCount}
            </div>
            <div className="mt-1 text-xs text-gray-500">状态良好</div>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-lg bg-gray-50 p-4 text-center">
            <div className="text-2xl font-bold text-amber-600">{positiveCount}</div>
            <div className="mt-1 text-xs text-gray-500">需关注</div>
          </div>
        </div>
      </div>

      {/* 量表报告卡片列表 */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900">测评结果</h2>

        {records.length === 0 ? (
          <div className="rounded-lg bg-white p-8 text-center shadow-sm">
            <p className="text-gray-500">暂无测评记录</p>
          </div>
        ) : (
          records.map((record, index) => {
            const scale = scales[record.scaleKey];
            const levelColor = getLevelColor(record.resultLevel);
            const isExpanded = expandedMap[record.id];
            const factorPreview = getFactorPreview(record);

            return (
              <div
                key={record.id}
                className="overflow-hidden rounded-lg bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                {/* 卡片头部 */}
                <button
                  type="button"
                  onClick={() => toggleExpand(record.id)}
                  className="flex w-full items-center gap-4 p-5 text-left sm:p-6"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2b6cb0]/10 text-sm font-medium text-[#2b6cb0]">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">
                      {scale?.name || record.scaleName}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {scale?.total || 0} 题
                    </p>
                  </div>
                  <div className="text-right">
                    <div
                      className="inline-block rounded-full px-3 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: `${levelColor}15`,
                        color: levelColor,
                      }}
                    >
                      {record.resultLevel}
                    </div>
                    <div className="mt-1 text-lg font-bold text-gray-900">
                      {record.totalScore}
                      <span className="ml-0.5 text-xs font-normal text-gray-500">分</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-gray-400">
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </div>
                </button>

                {/* 展开内容 */}
                {isExpanded && (
                  <div className="border-t border-gray-100 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                    <p className="mb-4 text-sm text-gray-600 leading-relaxed">
                      {record.resultDiagnosis}
                    </p>

                    {/* 维度分析（如有因子分） */}
                    {factorPreview.length > 0 && (
                      <div className="mb-4">
                        <h4 className="mb-2 text-sm font-medium text-gray-700">维度分析</h4>
                        <div className="space-y-2">
                          {factorPreview.map((factor) => {
                            const maxScore = scale?.factors?.[factor.name]?.count
                              ? scale.factors[factor.name].count! *
                                (typeof scale.optionType === 'number'
                                  ? Math.max(scale.optionType - 1, 1)
                                  : 1)
                              : 100;
                            const ratio = Math.min(1, factor.score / Math.max(maxScore, 1));
                            return (
                              <div key={factor.name}>
                                <div className="mb-1 flex justify-between text-xs">
                                  <span className="text-gray-600">{factor.name}</span>
                                  <span className="text-gray-500">
                                    {factor.score}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                  <div
                                    className="h-full rounded-full bg-[#2b6cb0]"
                                    style={{ width: `${ratio * 100}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <Link
                      to={`/report/${record.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-1"
                      >
                        查看完整报告
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 底部按钮 */}
      <div className="mt-8 flex justify-center">
        <Button
          variant="outline"
          onClick={() => navigate('/')}
          className="gap-2"
        >
          <Home className="h-4 w-4" />
          返回首页
        </Button>
      </div>
    </div>
  );
};

export default TaskReportPage;
