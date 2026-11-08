import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useThrottledNavigate } from '@client/src/hooks/useThrottledNavigate';
import { logger } from '@lark-apaas/client-toolkit/logger';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { adminGetDashboard } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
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
  Mail,
  Inbox,
} from 'lucide-react';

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
  const throttledNavigate = useThrottledNavigate(300);
  const { isAdmin, adminUsername, logout } = useAdminAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<AdminDashboardResponse | null>(null);

  const getEmptyData = (): AdminDashboardResponse => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const trend: AdminDashboardTrendItem[] = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(todayStart.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      trend.push({ date: dateStr, count: 0 });
    }
    return {
      stats: {
        totalUsers: 0,
        todayNewUsers: 0,
        totalAssessments: 0,
        todayAssessments: 0,
        anonymousAssessments: 0,
      },
      trend,
      scaleRank: [],
      recentAssessments: [],
    };
  };

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminGetDashboard();
      setData(result);
    } catch (err) {
      logger.error('加载看板数据失败', err);
      setError('加载看板数据失败，请稍后重试');
      setData(getEmptyData());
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

  const trendIsEmpty = useMemo(() => {
    if (!data) return true;
    return data.trend.every((item: AdminDashboardTrendItem) => item.count === 0);
  }, [data]);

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
      <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部标题栏 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl flex items-center justify-center"
               style={{ backgroundColor: '#3182ce' }}
            >
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">数据看板</h1>
              <p className="text-[13px] text-gray-500">实时数据概览</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => throttledNavigate('/admin/records')}
               className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all whitespace-nowrap"
             >
              <FileText className="w-4 h-4" />
              <span className="hidden md:inline">测评记录</span>
            </button>
            <button
              onClick={() => throttledNavigate('/admin/announcements')}
               className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <Megaphone className="w-4 h-4" />
              <span className="hidden md:inline">公告管理</span>
            </button>
            <button
              onClick={() => throttledNavigate('/admin/tasks')}
               className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <ListTodo className="w-4 h-4" />
              <span className="hidden md:inline">测评任务</span>
            </button>
            <button
              onClick={() => throttledNavigate('/admin/patients')}
               className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <Users className="w-4 h-4" />
              <span className="hidden md:inline">患者管理</span>
            </button>
            <button
              onClick={() => throttledNavigate('/hospital/email/config')}
               className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              <span className="hidden md:inline">医院邮箱管理</span>
            </button>
            <button
              onClick={() => throttledNavigate('/admin/settings')}
               className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-xl hover:border-[#3182ce] transition-all whitespace-nowrap"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline">全局设置</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#c53030] border border-gray-300 rounded-xl hover:border-[#c53030] transition-all whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">退出登录</span>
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
             className="flex items-center gap-2 px-4 py-2 text-[14px] text-[#3182ce] border border-[#3182ce] rounded-xl hover:bg-[#ebf8ff] transition-all disabled:opacity-50"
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
                {trendIsEmpty ? (
                  <div
                    className="flex flex-col items-center justify-center text-gray-400"
                    style={{ height: 280 }}
                  >
                    <Inbox className="w-10 h-10 mb-2 text-gray-300" />
                    <span className="text-[13px]">暂无数据</span>
                  </div>
                ) : (
                  <ReactECharts
                    option={trendOption}
                    style={{ height: 280, width: '100%' }}
                    opts={{ renderer: 'canvas' }}
                  />
                )}
              </div>

                <div
                 className="bg-white rounded-xl p-5"
                 style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
               >
                 <div className="flex items-center gap-2 mb-4">
                   <BarChart3 className="w-4 h-4" style={{ color: '#3182ce' }} />
                   <h3 className="text-[15px] font-semibold text-gray-800">各量表使用排行</h3>
                 </div>
                {!data || data.scaleRank.length === 0 ? (
                  <div
                    className="flex flex-col items-center justify-center text-gray-400"
                    style={{ height: 280 }}
                  >
                    <Inbox className="w-10 h-10 mb-2 text-gray-300" />
                    <span className="text-[13px]">暂无数据</span>
                  </div>
                ) : (
                  <ReactECharts
                    option={rankOption}
                    style={{ height: 280, width: '100%' }}
                    opts={{ renderer: 'canvas' }}
                  />
                )}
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
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">结果等级</th>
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
                          <td className="px-4 py-3">
                             <span
                               className="inline-block px-2.5 py-1 rounded-full text-[12px] font-medium"
                               style={{
                                 backgroundColor: '#fff5f5',
                                 color: '#e53e3e',
                               }}
                             >
                              {item.resultLevel || '-'}
                            </span>
                          </td>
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
