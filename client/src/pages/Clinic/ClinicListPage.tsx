import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Trash2,
  Plus,
  AlertCircle,
  LogIn,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listMyClinicRecords,
  deleteClinicRecord,
} from '@client/src/api/clinic';
import type { ClinicRecord } from '@shared/api.interface';

const PAGE_SIZE = 10;

const ClinicListPage = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState<ClinicRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadRecords = async () => {
    setLoading(true);
    setError(null);
    setIsUnauthorized(false);
    try {
      const result = await listMyClinicRecords({
        page,
        pageSize: PAGE_SIZE,
      });
      setRecords(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载我的病历失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        setIsUnauthorized(true);
      } else {
        setError(
          axiosErr.response?.data?.error?.message ||
            '加载失败，请稍后重试',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteClinicRecord(id);
      setDeleteConfirmId(null);
      // 如果当前页只剩一条且不是第一页，回到上一页
      if (records.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        loadRecords();
      }
    } catch (err: unknown) {
      logger.error('删除病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '删除失败，请稍后重试',
      );
    } finally {
      setDeleting(false);
    }
  };

  const getMainDiagnosis = (record: ClinicRecord): string => {
    if (!record.diagnoses || record.diagnoses.length === 0) {
      return '未填写诊断';
    }
    return record.diagnoses[0].displayName || record.diagnoses[0].diseaseKey;
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部标题区 */}
      <div
        className="bg-gradient-to-b from-[#1a365d] to-[#2c5282] text-white"
        style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
      >
        <div className="max-w-[720px] mx-auto px-4 md:px-6 py-8 md:py-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-wide">
                我的病历
              </h1>
              <p className="text-sm text-white/70 mt-1">
                {loading ? '加载中...' : `共 ${total} 份门诊病历`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[720px] mx-auto px-4 md:px-6 -mt-4 pb-12">
        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 bg-[#fef2f2] border border-[#feb2b2] rounded-lg text-sm text-[#c53030]">
            {error}
          </div>
        )}

        {/* 未登录提示 */}
        {isUnauthorized ? (
          <div className="bg-white border border-[#e2e8f0] rounded-lg p-10 text-center">
            <AlertCircle className="w-12 h-12 text-[#cbd5e0] mx-auto mb-3" />
            <p
              className="text-[#4a5568] mb-2 text-base"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              请先登录以查看您的病历记录
            </p>
            <p className="text-[#a0aec0] text-sm mb-6">
              登录后您的病历数据将安全保存在云端
            </p>
            <button
              onClick={() => navigate('/user/login')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2b6cb0] text-white text-sm rounded-md hover:bg-[#2c5282] transition-colors"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              <LogIn className="w-4 h-4" />
              去登录
            </button>
          </div>
        ) : loading ? (
          <div className="bg-white border border-[#e2e8f0] rounded-lg p-10 text-center">
            <Loader2
              className="w-8 h-8 animate-spin mx-auto mb-3"
              style={{ color: '#2b6cb0' }}
            />
            <p
              className="text-[#718096]"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              加载中...
            </p>
          </div>
        ) : records.length > 0 ? (
          <>
            <div className="space-y-3">
              {records.map((record: ClinicRecord) => (
                <div
                  key={record.id}
                  className="bg-white border border-[#e2e8f0] rounded-lg shadow-sm overflow-hidden"
                >
                  <div
                    className="p-4 cursor-pointer hover:bg-[#f7fafc] transition-colors"
                    onClick={() => navigate(`/clinic/record/${record.id}`)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p
                          className="text-base font-bold text-[#1a365d]"
                          style={{
                            fontFamily: '"SimSun", "宋体", Georgia, serif',
                          }}
                        >
                          {record.recordNo}
                        </p>
                        <p className="text-xs text-[#718096] mt-0.5">
                          {record.visitDate} · {record.department}
                        </p>
                      </div>
                      <span className="text-xs text-[#4a5568] bg-[#f7fafc] border border-[#e2e8f0] px-2 py-1 rounded-sm">
                        {record.patientName}
                      </span>
                    </div>
                    <p
                      className="text-sm text-[#2d3748] mt-2"
                      style={{
                        fontFamily: '"SimSun", "宋体", Georgia, serif',
                      }}
                    >
                      <span className="text-[#718096]">主诊断：</span>
                      {getMainDiagnosis(record)}
                    </p>
                    {record.chiefComplaint && (
                      <p className="text-xs text-[#a0aec0] mt-1 line-clamp-2">
                        主诉：{record.chiefComplaint}
                      </p>
                    )}
                  </div>
                  <div className="border-t border-[#e2e8f0] px-4 py-2 flex justify-between items-center bg-[#fafbfc]">
                    <button
                      onClick={() =>
                        navigate(`/clinic/record/${record.id}`)
                      }
                      className="text-xs text-[#2b6cb0] hover:underline"
                    >
                      查看详情 →
                    </button>
                    {deleteConfirmId === record.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#c53030]">
                          确认删除？
                        </span>
                        <button
                          onClick={() => handleDelete(record.id)}
                          disabled={deleting}
                          className="text-xs text-white bg-[#c53030] px-2 py-0.5 rounded disabled:opacity-60"
                        >
                          删除
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="text-xs text-[#718096] hover:underline"
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmId(record.id);
                        }}
                        className="flex items-center gap-1 text-xs text-[#c53030] hover:text-[#742a2a] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        删除
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* 分页 */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1 || loading}
                  className="flex items-center gap-1 px-4 py-2 text-sm border border-[#cbd5e0] rounded-md text-[#4a5568] hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  上一页
                </button>
                <span className="text-sm text-[#718096]">
                  第 {page} / {totalPages} 页
                </span>
                <button
                  onClick={() =>
                    setPage(Math.min(totalPages, page + 1))
                  }
                  disabled={page >= totalPages || loading}
                  className="flex items-center gap-1 px-4 py-2 text-sm border border-[#cbd5e0] rounded-md text-[#4a5568] hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  下一页
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* 空状态 */
          <div className="bg-white border border-[#e2e8f0] rounded-lg p-10 text-center">
            <AlertCircle className="w-12 h-12 text-[#cbd5e0] mx-auto mb-3" />
            <p
              className="text-[#718096] mb-4"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              还没有病历记录
            </p>
            <Link
              to="/clinic"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2b6cb0] text-white text-sm rounded-md hover:bg-[#2c5282] transition-colors"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              <Plus className="w-4 h-4" />
              去模拟门诊体验一下
            </Link>
          </div>
        )}

        {/* 去模拟门诊按钮 */}
        {records.length > 0 && !isUnauthorized && !loading && (
          <div className="mt-6 text-center">
            <Link
              to="/clinic"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-white border border-[#2b6cb0] text-[#2b6cb0] text-sm rounded-md hover:bg-[#ebf8ff] transition-colors"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              <Plus className="w-4 h-4" />
              新建模拟门诊
            </Link>
          </div>
        )}

        {/* 免责声明 */}
        <div className="mt-6 p-4 bg-[#fff5f5] border border-[#feb2b2] rounded-lg">
          <p
            className="text-xs text-[#742a2a] leading-relaxed text-center"
            style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
          >
            <strong>提示：</strong>
            所有内容均为模拟生成，不构成真实诊疗建议。
          </p>
        </div>
      </main>
    </div>
  );
};

export default ClinicListPage;
