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
import {
  getAllRecords as getLocalRecords,
  deleteRecord as deleteLocalRecord,
  getDepartmentDisplay,
  type ClinicRecord as LocalClinicRecord,
} from '@client/src/data/clinic';

const PAGE_SIZE = 10;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type MergedRecord = ClinicRecord & { _isLocal?: boolean };

const ClinicListPage = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState<MergedRecord[]>([]);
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

    // 先读本地病历
    const localRecords: LocalClinicRecord[] = getLocalRecords();
    const localMerged: MergedRecord[] = localRecords
      .filter((r) => !UUID_REGEX.test(r.id))
      .map((r) => ({
        id: r.id,
        recordNo: r.recordNo,
        patientName: r.patientName,
        gender: r.gender,
        age: r.age,
        phone: r.phone,
        department: r.department,
        departments: r.departments || [],
        visitDate: r.visitDate,
        chiefComplaint: r.chiefComplaint,
        presentIllness: r.presentIllness,
        pastHistory: r.pastHistory,
        personalHistory: r.personalHistory,
        familyHistory: r.familyHistory,
        physicalExam: {
          consciousness: r.physicalExam.consciousness,
          orientation: r.physicalExam.orientation,
          perception: r.physicalExam.perception,
          thinking: r.physicalExam.thinking,
          emotion: r.physicalExam.emotion,
          cognition: r.physicalExam.cognition,
          behavior: r.physicalExam.behavior,
          general: r.physicalExam.general,
          notes: r.physicalExam.notes,
        },
        auxiliaryExam: r.auxiliaryExam,
        diagnoses: r.diagnoses.map((d) => ({
          diseaseKey: d.diseaseKey,
          displayName: d.customName || d.diseaseKey,
          severity: d.severity,
          subtype: d.subtype,
          course: d.course,
          isSuspected: d.isSuspected,
        })),
        nonDrugTreatment: r.nonDrugTreatment,
        healthEducation: r.healthEducation,
        prescriptions: [],
        treatmentPlan: r.treatmentPlan || [],
        doctorName: '',
        userId: '',
        createdAt: new Date(r.createdAt).toISOString(),
        updatedAt: new Date(r.createdAt).toISOString(),
        _isLocal: true,
      }));

    try {
      const result = await listMyClinicRecords({
        page,
        pageSize: PAGE_SIZE,
      });
      // 合并：API 数据优先（按 id 去重），本地记录排在前面
      const serverIds = new Set(result.items.map((r) => r.id));
      const localOnly = localMerged.filter((r) => !serverIds.has(r.id));
      // 本地记录按创建时间倒序
      localOnly.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const merged: MergedRecord[] = [...localOnly, ...result.items];
      setRecords(merged);
      setTotal(result.total + localOnly.length);
    } catch (err: unknown) {
      logger.error('加载我的病历失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        setIsUnauthorized(true);
        // 未登录也展示本地记录
        localMerged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRecords(localMerged);
        setTotal(localMerged.length);
      } else {
        // 其他错误：仍展示本地记录
        localMerged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRecords(localMerged);
        setTotal(localMerged.length);
        setError(
          axiosErr.response?.data?.error?.message ||
            '加载云端病历失败，已显示本地记录',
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

  const handleDelete = async (id: string, isLocal: boolean) => {
    setDeleting(true);
    try {
      if (isLocal) {
        deleteLocalRecord(id);
      } else {
        await deleteClinicRecord(id);
      }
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

  const getMainDiagnosis = (record: MergedRecord): string => {
    if (!record.diagnoses || record.diagnoses.length === 0) {
      return '未填写诊断';
    }
    return record.diagnoses[0].displayName || record.diagnoses[0].diseaseKey;
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-[#f0f7ff]">
      {/* 顶部标题区 */}
      <div
        className="bg-[#2c5282] text-white"
        style={{ fontFamily: '"SimSun", "宋体", serif' }}
      >
        <div className="max-w-[720px] mx-auto px-4 md:px-6 py-5 md:py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[2px] bg-white/15 flex items-center justify-center border border-white/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-wide">
                我的病历
              </h1>
              <p className="text-xs text-white/70 mt-0.5">
                {loading ? '加载中...' : `共 ${total} 份门诊病历`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[720px] mx-auto px-4 md:px-6 py-6 pb-12">
        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 bg-[#fef2f2] border border-[#feb2b2] rounded-[2px] text-sm text-[#c53030]">
            {error}
          </div>
        )}

        {/* 未登录提示 */}
        {isUnauthorized ? (
          <div className="bg-white border border-[#bee3f8] rounded-[2px] p-6 text-center mb-4">
            <AlertCircle className="w-12 h-12 text-[#cbd5e0] mx-auto mb-3" />
            <p
              className="text-[#4a5568] mb-2 text-base"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              请先登录以查看云端病历
            </p>
            <p className="text-[#a0aec0] text-sm mb-4">
              登录后您的病历数据将安全保存在云端
            </p>
            <button
              onClick={() => navigate('/user/login')}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#3182ce] text-white text-sm rounded-[2px] hover:bg-[#2c5282] transition-colors"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               <LogIn className="w-4 h-4" />
               去登录
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="bg-white border border-[#bee3f8] rounded-[2px] p-10 text-center">
             <Loader2
               className="w-8 h-8 animate-spin mx-auto mb-3"
               style={{ color: '#3182ce' }}
             />
             <p
               className="text-[#718096]"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
              加载中...
            </p>
          </div>
        ) : records.length > 0 ? (
          <>
            <div className="space-y-3">
              {records.map((record: MergedRecord) => (
                <div
                  key={record.id}
                   className="bg-white border border-[#bee3f8] rounded-[2px] shadow-sm overflow-hidden"
                >
                  <div
                     className="p-4 cursor-pointer hover:bg-[#f0f7ff] transition-colors"
                    onClick={() => navigate(`/clinic/record/${record.id}`)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p
                           className="text-base font-bold text-[#1a202c]"
                           style={{
                             fontFamily: '"SimSun", "宋体", serif',
                           }}
                        >
                          {record.recordNo}
                          {record._isLocal && (
                            <span className="ml-2 text-[10px] font-normal text-[#dd6b20] bg-[#fef3c7] border border-[#fbd38d] px-1.5 py-0.5 rounded-sm align-middle">
                              本地
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#718096] mt-0.5">
                          {record.visitDate} · {getDepartmentDisplay(record.department, record.departments)}
                        </p>
                      </div>
                       <span className="text-xs text-[#2c5282] bg-[#ebf8ff] border border-[#bee3f8] px-2 py-1 rounded-[2px]">
                        {record.patientName}
                      </span>
                    </div>
                    <p
                       className="text-sm text-[#1a202c] mt-2"
                       style={{
                         fontFamily: '"SimSun", "宋体", serif',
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
                   <div className="border-t border-[#bee3f8] px-4 py-2 flex justify-between items-center bg-[#f7fafc]">
                    <button
                      onClick={() =>
                        navigate(`/clinic/record/${record.id}`)
                      }
                       className="text-xs text-[#3182ce] hover:underline"
                    >
                      查看详情 →
                    </button>
                    {deleteConfirmId === record.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#c53030]">
                          确认删除？
                        </span>
                        <button
                          onClick={() => handleDelete(record.id, !!record._isLocal)}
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
                         className="flex items-center gap-1 px-4 py-2 text-sm border border-[#cbd5e0] rounded-[2px] text-[#4a5568] hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                   className="flex items-center gap-1 px-4 py-2 text-sm border border-[#cbd5e0] rounded-[2px] text-[#4a5568] hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  下一页
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* 空状态 */
           <div className="bg-white border border-[#bee3f8] rounded-[2px] p-10 text-center">
             <AlertCircle className="w-12 h-12 text-[#bee3f8] mx-auto mb-3" />
             <p
               className="text-[#718096] mb-4"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               还没有病历记录
             </p>
             <Link
               to="/clinic"
               className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3182ce] text-white text-sm rounded-[2px] hover:bg-[#2c5282] transition-colors"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
              <Plus className="w-4 h-4" />
              去模拟门诊体验一下
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClinicListPage;
