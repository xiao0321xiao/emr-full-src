import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { adminGetDashboard, adminListAssessments } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { resolveRecordResult } from '@client/src/utils/record-result-level';
import type {
  AdminDashboardResponse,
  AdminDashboardStats,
  AdminDashboardTrendItem,
  AdminDashboardScaleRankItem,
  AdminDashboardRecentItem,
} from '@shared/api.interface';
import {
  Shield,
  LogOut,
  Users,
  FileText,
  UserX,
  Loader2,
  AlertTriangle,
  X,
  BarChart3,
  RefreshCw,
  Settings,
  Megaphone,
  Clock,
  TrendingUp,
  ListTodo,
  Ticket,
  Inbox,
} from 'lucide-react';

const EMPTY_DASHBOARD_STATS: AdminDashboardStats = {
  totalUsers: 0,
  todayNewUsers: 0,
  totalAssessments: 0,
  todayAssessments: 0,
  anonymousAssessments: 0,
};

const normalizeDashboardResponse = (raw: unknown): AdminDashboardResponse => {
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Partial<AdminDashboardResponse>)
      : {};
  const stats =
    source.stats && typeof source.stats === 'object' && !Array.isArray(source.stats)
      ? source.stats
      : {};
  return {
    stats: { ...EMPTY_DASHBOARD_STATS, ...stats },
    trend: Array.isArray(source.trend) ? source.trend : [],
    scaleRank: Array.isArray(source.scaleRank) ? source.scaleRank : [],
    recentAssessments: Array.isArray(source.recentAssessments)
      ? source.recentAssessments
      : [],
  };
};

const buildDashboardFromAssessments = async (): Promise<AdminDashboardResponse | null> => {
  try {
    const result = await adminListAssessments(1, 500);
    const items = Array.isArray(result?.items) ? result.items : [];
    if (items.length === 0) return null;

    const todayKey = new Date().toLocaleDateString('sv-SE');
    let todayAssessments = 0;
    let anonymousAssessments = 0;
    const dayCounts = new Map<string, number>();
    const scaleCounts = new Map<string, { scaleKey: string; scaleName: string; count: number }>();

    for (const item of items) {
      const createdAt = String(item.createdAt || '');
      const dayKey = createdAt.slice(0, 10);
      if (dayKey) dayCounts.set(dayKey, (dayCounts.get(dayKey) || 0) + 1);
      if (dayKey === todayKey) todayAssessments += 1;
      if (item.isAnonymous) anonymousAssessments += 1;
      const scaleKey = item.scaleKey || item.scaleName || '';
      const scaleName = item.scaleName || scaleKey;
      if (scaleKey) {
        const entry = scaleCounts.get(scaleKey) || { scaleKey, scaleName, count: 0 };
        entry.count += 1;
        scaleCounts.set(scaleKey, entry);
      }
    }

    const trend: AdminDashboardTrendItem[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('sv-SE');
      trend.push({ date: key, count: dayCounts.get(key) || 0 });
    }

    const scaleRank: AdminDashboardScaleRankItem[] = Array.from(scaleCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const recentAssessments: AdminDashboardRecentItem[] = [...items]
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 10)
      .map((item) => ({
        id: item.id,
        scaleKey: item.scaleKey,
        scaleName: item.scaleName,
        userName: item.userName || (item.isAnonymous ? '匿名' : ''),
        isAnonymous: item.isAnonymous,
        resultLevel: item.resultLevel || '-',
        answers: Array.isArray(item.answers) ? item.answers : [],
        createdAt: item.createdAt,
      }));

    return {
      stats: {
        totalUsers: 0,
        todayNewUsers: 0,
        totalAssessments: result?.total || items.length,
        todayAssessments,
        anonymousAssessments,
      },
      trend,
      scaleRank,
      recentAssessments,
    };
  } catch (fallbackError) {
    logger.error('测评记录兜底统计失败', fallbackError);
    return null;
  }
};

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const minute = String(d.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hour}:${minute}`;
};

const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, adminUsername, logout } = useAdminAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<AdminDashboardResponse | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminGetDashboard();
      const normalized = normalizeDashboardResponse(result);
      const hasData =
        normalized.stats.totalAssessments > 0 ||
        normalized.trend.length > 0 ||
        normalized.recentAssessments.length > 0;
      if (!hasData) {
        const fallback = await buildDashboardFromAssessments();
        setData(fallback ?? normalized);
        return;
      }
      setData(normalized);
    } catch (err) {
      logger.error('加载看板数据失败', err);
      setError('加载看板数据失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchDashboard();
  }, [isAdmin, navigate, fetchDashboard]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const trendOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    return {
      tooltip: { trigger: 'axis' },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data.trend.map((item: AdminDashboardTrendItem) => {
          const d = item.date.slice(5);
          return d.replace('-', '/');
        }),
        axisLabel: { color: '#718096', fontSize: 12 },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#718096', fontSize: 12 },
        splitLine: { lineStyle: { color: '#edf2f7' } },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          data: data.trend.map((item: AdminDashboardTrendItem) => item.count),
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                 { offset: 0, color: 'rgba(49, 130, 206, 0.25)' },
                 { offset: 1, color: 'rgba(49, 130, 206, 0.02)' },
              ],
            },
          },
           lineStyle: { color: '#3182ce', width: 2 },
           itemStyle: { color: '#3182ce' },
          symbol: 'circle',
          symbolSize: 6,
        },
      ],
    };
  }, [data]);

  const rankOption = useMemo<EChartsOption>(() => {
    if (!data || data.scaleRank.length === 0) return {};
    const items = [...data.scaleRank].sort(
      (a: AdminDashboardScaleRankItem, b: AdminDashboardScaleRankItem) => a.count - b.count
    );
    return {
      tooltip: { trigger: 'axis' },
      grid: {
        left: '3%',
        right: '8%',
        bottom: '3%',
        top: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#718096', fontSize: 12 },
        splitLine: { lineStyle: { color: '#edf2f7' } },
      },
      yAxis: {
        type: 'category',
        data: items.map((item: AdminDashboardScaleRankItem) => item.scaleName),
        axisLabel: { color: '#4a5568', fontSize: 12 },
      },
      series: [
        {
          type: 'bar',
          data: items.map((item: AdminDashboardScaleRankItem) => item.count),
          barWidth: '55%',
          itemStyle: {
             color: '#3182ce',
            borderRadius: [0, 4, 4, 0],
          },
          label: {
            show: true,
            position: 'right',
            fontSize: 12,
            fontWeight: 500,
          },
        },
      ],
    };
  }, [data]);

  const statCards = useMemo(() => {
    if (!data) return [];
    const stats: AdminDashboardStats = data.stats;
    return [
       { label: '总注册用户', value: stats.totalUsers, icon: Users, color: '#3182ce', bg: '#ebf8ff' },
       { label: '今日新增用户', value: stats.todayNewUsers, icon: TrendingUp, color: '#38b2ac', bg: '#e6fffa' },
      { label: '累计测评份数', value: stats.totalAssessments, icon: FileText, color: '#805ad5', bg: '#faf5ff' },
      { label: '今日测评份数', value: stats.todayAssessments, icon: BarChart3, color: '#dd6b20', bg: '#fffaf0' },
      { label: '匿名测评份数', value: stats.anonymousAssessments, icon: UserX, color: '#718096', bg: '#f7fafc' },
    ];
  }, [data]);

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1280px' }}>
        {/* 顶部标题栏 */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl flex items-center justify-center"
               style={{ backgroundColor: '#3182ce' }}
            >
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">数据看板</h1>
              <p className="text-[13px] text-gray-500">实时数据概览</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 flex-1 min-w-0">
            <button
              onClick={() => navigate('/admin/records')}
               className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评记录</span>
            </button>
            <button
              onClick={() => navigate('/admin/announcements')}
               className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all"
            >
              <Megaphone className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">公告管理</span>
            </button>
            <button
              onClick={() => navigate('/admin/tasks')}
               className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all"
            >
              <ListTodo className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评任务</span>
            </button>
            <button
              onClick={() => navigate('/admin/assessment-codes')}
               className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all"
            >
              <Ticket className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评码管理</span>
            </button>
            <button
              onClick={() => navigate('/admin/patients')}
               className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all"
            >
              <Users className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">患者管理</span>
            </button>
            <button
              onClick={() => navigate('/admin/portal-requests')}
               className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all"
            >
              <Inbox className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">服务申请</span>
            </button>
            <button
              onClick={() => navigate('/admin/settings')}
               className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">全局设置</span>
            </button>
            <button
              onClick={handleLogout}
              className="ml-1 flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] font-medium text-[#c53030] border border-[#f3c6c6] bg-[#fff8f8] rounded-lg hover:bg-[#fff1f1] hover:border-[#c53030] transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">退出登录</span>
            </button>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
           <div
             className="flex items-center justify-between p-4 rounded-xl mb-4"
             style={{ backgroundColor: '#fff5f5' }}
           >
             <div className="flex items-center gap-2" style={{ color: '#e53e3e' }}>
              <AlertTriangle className="w-5 h-5" />
              <span className="text-[14px]">{error}</span>
            </div>
            <button
              onClick={() => setError('')}
              className="text-gray-400 hover:text-gray-600"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 刷新按钮 */}
        <div className="flex justify-end mb-4">
          <button
            onClick={fetchDashboard}
            disabled={loading}
             className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-[#3182ce] border border-[#3182ce] rounded-xl hover:bg-[#ebf8ff] transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            刷新数据
          </button>
        </div>

        {loading && !data ? (
          <div className="flex items-center justify-center py-20">
             <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
            <span className="ml-3 text-gray-500">加载中...</span>
          </div>
        ) : (
          <>
            {/* 顶部数字卡片 */}
             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-6">
               {statCards.map((card) => {
                 const IconComp = card.icon;
                 return (
                   <div
                     key={card.label}
                     className="bg-white rounded-xl p-4"
                     style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                   >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[13px] text-gray-500">{card.label}</span>
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: card.bg }}
                      >
                        <IconComp className="w-4 h-4" style={{ color: card.color }} />
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-gray-800">{card.value}</div>
                  </div>
                );
              })}
            </div>

            {/* 趋势图 + 排行榜 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
               <div
                 className="bg-white rounded-xl p-5"
                 style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
               >
                 <div className="flex items-center gap-2 mb-4">
                   <TrendingUp className="w-4 h-4" style={{ color: '#3182ce' }} />
                   <h3 className="text-[15px] font-semibold text-gray-800">近7天测评数量趋势</h3>
                 </div>
                <ReactECharts
                  option={trendOption}
                  style={{ height: 280, width: '100%' }}
                  opts={{ renderer: 'canvas' }}
                />
              </div>

               <div
                 className="bg-white rounded-xl p-5"
                 style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
               >
                 <div className="flex items-center gap-2 mb-4">
                   <BarChart3 className="w-4 h-4" style={{ color: '#3182ce' }} />
                   <h3 className="text-[15px] font-semibold text-gray-800">各量表使用排行</h3>
                 </div>
                <ReactECharts
                  option={rankOption}
                  style={{ height: 280, width: '100%' }}
                  opts={{ renderer: 'canvas' }}
                />
              </div>
            </div>

            {/* 最近10条测评记录 */}
             <div
               className="bg-white rounded-xl overflow-hidden"
               style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
             >
               <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                 <Clock className="w-4 h-4" style={{ color: '#3182ce' }} />
                <h3 className="text-[15px] font-semibold text-gray-800">最近10条测评记录</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[14px]">
                  <thead>
                    <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">时间</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">用户</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">量表</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">测评结果</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.recentAssessments.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-gray-400">
                          暂无测评记录
                        </td>
                      </tr>
                    ) : (
                      data?.recentAssessments.map((item: AdminDashboardRecentItem) => (
                        <tr
                          key={item.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-gray-600">{formatDateTime(item.createdAt)}</td>
                          <td className="px-4 py-3 text-gray-800">
                            {item.isAnonymous ? (
                              <span className="text-gray-400">匿名用户</span>
                            ) : (
                              item.userName
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-800">{item.scaleName}</td>
                          {(() => {
                            const level = resolveRecordResult(item).level;
                            const severe = /重度|严重|阳性|高风险|很高|极重/.test(level);
                            return (
                              <td className="px-4 py-3">
                                <span
                                  className="inline-block px-2.5 py-1 rounded-full text-[12px] font-medium"
                                  style={{
                                    backgroundColor: severe ? '#fff5f5' : '#ebf8ff',
                                    color: severe ? '#e53e3e' : '#2b6cb0',
                                  }}
                                >
                                  {level || '-'}
                                </span>
                              </td>
                            );
                          })()}
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => navigate(`/admin/records/${item.id}`)}
                               className="text-[#3182ce] hover:underline text-[13px]"
                            >
                              查看
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
