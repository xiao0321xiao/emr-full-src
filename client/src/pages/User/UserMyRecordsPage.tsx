import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { getUserAssessments } from '@client/src/api';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import type { AssessmentRecord } from '@shared/api.interface';
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Calendar,
  BarChart3,
  ArrowRight,
  User,
} from 'lucide-react';

const PAGE_SIZE = 10;

const formatDateTime = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}`;
};

const getLevelColor = (level: string): string => {
  if (level.includes('阴性') || level.includes('无') || level.includes('正常') || level.includes('良好')) {
    return '#2f855a';
  }
  if (level.includes('轻度') || level.includes('中等') || level.includes('中度') || level.includes('可能')) {
    return '#dd6b20';
  }
  if (level.includes('重度') || level.includes('严重') || level.includes('阳性') || level.includes('高') || level.includes('极重')) {
    return '#c53030';
  }
  return '#3182ce';
};

const UserMyRecordsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn, username } = useUserAuth();

  const [records, setRecords] = useState<AssessmentRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRecords = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    setError('');
    try {
      const result = await getUserAssessments(page, PAGE_SIZE);
      setRecords(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载测评记录失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        // token 失效
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, page]);

  useEffect(() => {
    if (isLoggedIn) {
      void fetchRecords();
    }
  }, [isLoggedIn, page, fetchRecords]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // 未登录提示
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center px-4">
        <div
          className="bg-white rounded-lg p-8 text-center w-full"
          style={{ maxWidth: '420px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
            <FileText className="w-8 h-8 text-[#3182ce]" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">我的测评记录</h2>
          <p className="text-[14px] text-gray-500 mb-6">
            登录后可查看您的历史测评记录
          </p>
          <Link
            to="/user/login?redirect=%2Fuser%2Fmy-records"
            state={{ from: '/user/my-records' }}
            className="inline-flex items-center justify-center w-full h-11 bg-[#3182ce] hover:bg-[#2c5282] text-white rounded-lg font-medium transition-colors"
          >
            去登录
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7fafc] py-6 px-4 md:px-6">
      <div className="mx-auto" style={{ maxWidth: '720px' }}>
        {/* 顶部 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">我的测评记录</h1>
              <p className="text-[13px] text-gray-500">
                {username && `欢迎，${username}`} · 共 {total} 条记录
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/user/profile"
              className="inline-flex items-center gap-1 text-[14px] text-[#3182ce] hover:underline"
            >
              <User className="w-4 h-4" />
              个人资料
            </Link>
            <Link
              to="/"
              className="text-[14px] text-[#3182ce] hover:underline"
            >
              首页
            </Link>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div
            className="p-3 rounded-lg mb-4 text-[14px] text-red-600"
            style={{ backgroundColor: '#fef2f2' }}
          >
            {error}
          </div>
        )}

        {/* 记录列表 */}
        <div
          className="bg-white rounded-lg overflow-hidden"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : records.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <FileText className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-[15px]">暂无测评记录</p>
              <Link
                to="/"
                className="mt-4 text-[14px] text-[#3182ce] hover:underline"
              >
                去测一个 →
              </Link>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-100">
                {records.map((record: AssessmentRecord) => (
                  <div
                    key={record.id}
                    className="p-4 md:p-5 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[15px] font-medium text-gray-800 truncate">
                          {record.scaleName}
                        </h3>
                        <div className="flex items-center gap-3 mt-2">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded text-[12px] font-medium"
                            style={{
                              color: getLevelColor(record.resultLevel),
                              backgroundColor: `${getLevelColor(record.resultLevel)}15`,
                            }}
                          >
                            {record.resultLevel}
                          </span>
                          <span className="flex items-center gap-1 text-[13px] text-gray-500">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDateTime(record.createdAt)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/report/${record.id}?from=assistant`)}
                        className="flex items-center gap-1 text-[14px] text-[#3182ce] hover:text-[#2c5282] font-medium transition-colors flex-shrink-0"
                      >
                        查看报告
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 分页 */}
              <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100">
                <div className="text-[13px] text-gray-500">
                  第 {page} / {totalPages} 页，共 {total} 条
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page <= 1 || loading}
                    className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一页
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages || loading}
                    className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    下一页
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserMyRecordsPage;
