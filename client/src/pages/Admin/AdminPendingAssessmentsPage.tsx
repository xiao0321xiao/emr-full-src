// 526-527: 新建同名病历保存时由门诊页自动关联本报告。
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import {
  getAssessmentsByClinicRecordId,
  linkAssessmentToClinicRecord,
  searchAssessments,
} from '@client/src/api';
import { adminCreateClinicRecord, adminListClinicRecords } from '@client/src/api/clinic';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { generateRecordNo, savePendingRegistration } from '@client/src/data/clinic';
import type { AssessmentRecord, ClinicPhysicalExam, ClinicRecord } from '@shared/api.interface';
import {
  LogOut,
  ArrowLeft,
  FileText,
  Loader2,
  AlertTriangle,
  X,
  Search,
  Link2,
  UserPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const PAGE_SIZE = 20;

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '-';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}`;
};

const formatVisitDate = (dateStr: string): string => {
  if (!dateStr) return '-';
  return String(dateStr).slice(0, 10);
};

const getMainDiagnosis = (record: ClinicRecord): string => {
  const first = record.diagnoses?.[0];
  return first?.customName || first?.displayName || '未诊断';
};

type FilterKey = 'all' | 'sameName' | 'orphan';

const AdminPendingAssessmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [records, setRecords] = useState<ClinicRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [page, setPage] = useState(1);

  const [linkTarget, setLinkTarget] = useState<AssessmentRecord | null>(null);
  const [recordKeyword, setRecordKeyword] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [linking, setLinking] = useState(false);

  const [batchOpen, setBatchOpen] = useState(false);
  const [batchSelected, setBatchSelected] = useState<string[]>([]);
  const [batchCreating, setBatchCreating] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const [assessmentResult, recordResult] = await Promise.all([
        searchAssessments({ page: 1, pageSize: 200 }),
        adminListClinicRecords({ page: 1, pageSize: 200 }),
      ]);
      const linkedLists = await Promise.all(
        recordResult.items.map((record) =>
          getAssessmentsByClinicRecordId(record.id).catch(() => []),
        ),
      );
      const linkedIds = new Set(linkedLists.flat().map((item) => item.id));
      setAssessments(assessmentResult.items.filter((item) => !linkedIds.has(item.id)));
      setRecords(recordResult.items);
    } catch (err: unknown) {
      logger.error('加载待关联报告失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, logout, navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchData();
  }, [isAdmin, navigate, fetchData]);

  useEffect(() => {
    setPage(1);
  }, [keyword, filter]);

  const pending = useMemo(
    () =>
      assessments
        .filter((item) => !item.clinicRecordId)
        .sort((a, b) => {
          const aMatched = records.some((record) => record.patientName === a.userName) ? 1 : 0;
          const bMatched = records.some((record) => record.patientName === b.userName) ? 1 : 0;
          if (aMatched !== bMatched) return bMatched - aMatched;
          return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        }),
    [assessments, records],
  );

  const sameNameRecords = useCallback(
    (item: AssessmentRecord) => records.filter((record) => record.patientName === item.userName),
    [records],
  );

  const counts = useMemo(() => {
    let sameName = 0;
    let orphan = 0;
    for (const item of pending) {
      if (sameNameRecords(item).length > 0) sameName += 1;
      else orphan += 1;
    }
    return { all: pending.length, sameName, orphan };
  }, [pending, sameNameRecords]);

  /** 无对应病历的报告按姓名归组；批量补建时每个姓名只建一份空病历，再挂入该姓名下全部报告。 */
  const orphanGroups = useMemo(() => {
    const groups = new Map<string, AssessmentRecord[]>();
    for (const item of pending) {
      if (sameNameRecords(item).length > 0) continue;
      const name = item.userName.trim();
      if (!name) continue;
      const list = groups.get(name) || [];
      list.push(item);
      groups.set(name, list);
    }
    return Array.from(groups.entries())
      .map(([name, items]) => ({ name, items }))
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  }, [pending, sameNameRecords]);

  const filtered = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    return pending.filter((item) => {
      const hasSameName = sameNameRecords(item).length > 0;
      if (filter === 'sameName' && !hasSameName) return false;
      if (filter === 'orphan' && hasSameName) return false;
      if (!text) return true;
      return (
        item.userName.toLowerCase().includes(text) ||
        item.scaleName.toLowerCase().includes(text) ||
        (item.resultLevel || '').toLowerCase().includes(text)
      );
    });
  }, [pending, keyword, filter, sameNameRecords]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const openLinkDialog = (item: AssessmentRecord) => {
    const exact = sameNameRecords(item);
    setLinkTarget(item);
    setRecordKeyword(exact.length > 0 ? item.userName : '');
    setSelectedRecordId(exact.length === 1 ? exact[0].id : '');
  };

  const recordOptions = useMemo(() => {
    const text = recordKeyword.trim().toLowerCase();
    if (!linkTarget) return [];
    const list = records
      .filter((record) => record.patientName === linkTarget.userName)
      .filter((record) => {
        if (!text) return true;
        return (
          record.patientName.toLowerCase().includes(text) ||
          (record.recordNo || '').toLowerCase().includes(text) ||
          getMainDiagnosis(record).toLowerCase().includes(text)
        );
      });
    return list.sort((a, b) => {
      const aExact = a.patientName === linkTarget.userName ? 0 : 1;
      const bExact = b.patientName === linkTarget.userName ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      return String(b.visitDate || '').localeCompare(String(a.visitDate || ''));
    });
  }, [records, recordKeyword, linkTarget]);

  const handleCreateRecord = (item: AssessmentRecord) => {
    try {
      sessionStorage.setItem(
        'emr_pending_assessment_link',
        JSON.stringify({ id: item.id, userName: item.userName, requestedAt: Date.now() }),
      );
    } catch {
      // ignore
    }
    savePendingRegistration({
      patientName: item.userName,
      gender: item.gender || '',
      age: item.age || '',
      phone: '',
      idCard: '',
      address: '',
      department: 'psychiatry',
      departments: ['psychiatry'],
      chiefComplaint: '',
    });
    navigate('/clinic/consult');
  };

  const emptyPhysicalExam = (): ClinicPhysicalExam => ({
    consciousness: [],
    orientation: [],
    perception: [],
    thinking: [],
    emotion: [],
    cognition: [],
    behavior: [],
    general: '',
    notes: '',
  });

  const batchSelectedReports = useMemo(
    () => orphanGroups
      .filter((group) => batchSelected.includes(group.name))
      .reduce((total, group) => total + group.items.length, 0),
    [orphanGroups, batchSelected],
  );

  const openBatchDialog = () => {
    setBatchSelected(
      orphanGroups
        .map((group) => group.name)
        .filter((name) => name !== '匿名' && name !== 'a'),
    );
    setBatchOpen(true);
  };

  const toggleBatchName = (name: string) => {
    setBatchSelected((prev) => (
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    ));
  };

  const handleBatchCreate = async () => {
    const groups = orphanGroups.filter(
      (group) => batchSelected.includes(group.name) && group.name !== '匿名',
    );
    if (groups.length === 0) return;
    setBatchCreating(true);
    const usedRecordNos = new Set(records.map((record) => record.recordNo).filter(Boolean));
    const nextRecordNo = () => {
      let recordNo = generateRecordNo();
      while (usedRecordNos.has(recordNo)) recordNo = generateRecordNo();
      usedRecordNos.add(recordNo);
      return recordNo;
    };
    let created = 0;
    let linked = 0;
    const failures: string[] = [];
    try {
      for (const group of groups) {
        const first = group.items[0];
        let recordId = '';
        try {
          const result = await adminCreateClinicRecord({
            recordNo: nextRecordNo(),
            patientName: group.name,
            gender: first.gender || '',
            age: first.age || '',
            phone: '',
            visitMethod: '',
            cooperation: '',
            occupation: '',
            education: '',
            ethnicity: '',
            nativePlace: '',
            address: '',
            department: 'psychiatry',
            departments: ['psychiatry'],
            visitDate: new Date().toISOString().slice(0, 10),
            chiefComplaint: '',
            presentIllness: '',
            pastHistory: '',
            personalHistory: '',
            familyHistory: '',
            physicalExam: emptyPhysicalExam(),
            auxiliaryExam: '',
            diagnoses: [],
            treatmentPlan: [],
            nonDrugTreatment: '',
            healthEducation: '',
            prescriptions: [],
            doctorName: '',
            signatureHidden: [],
          });
          recordId = result.id;
          created += 1;
        } catch (err: unknown) {
          logger.error('批量补建病历失败', err);
          failures.push(`${group.name}（建病历失败）`);
          continue;
        }
        for (const item of group.items) {
          try {
            const ok = await linkAssessmentToClinicRecord(item.id, recordId, group.name);
            if (!ok) {
              failures.push(`${group.name}·${item.scaleName}（关联未生效）`);
              continue;
            }
            linked += 1;
            setAssessments((prev) => prev.map((row) => (
              row.id === item.id ? { ...row, clinicRecordId: recordId } : row
            )));
          } catch (err: unknown) {
            logger.error('批量关联历史报告失败', err);
            failures.push(`${group.name}·${item.scaleName}（关联失败）`);
          }
        }
      }
      await fetchData();
      setBatchOpen(false);
      if (created > 0) {
        toast.success(`已补建 ${created} 份病历，关联 ${linked} 份报告`);
      }
      if (failures.length > 0) {
        toast.error(`有 ${failures.length} 项未完成：${failures.slice(0, 5).join('、')}${failures.length > 5 ? ' 等' : ''}`);
      }
    } finally {
      setBatchCreating(false);
    }
  };

  const handleLink = async () => {
    if (!linkTarget || !selectedRecordId) return;
    setLinking(true);
    try {
      const linked = await linkAssessmentToClinicRecord(linkTarget.id, selectedRecordId, linkTarget.userName);
      if (!linked) throw new Error('关联未生效');
      setAssessments((prev) =>
        prev.map((item) =>
          item.id === linkTarget.id ? { ...item, clinicRecordId: selectedRecordId } : item,
        ),
      );
      toast.success('已关联到病历');
      setLinkTarget(null);
      setSelectedRecordId('');
    } catch (err: unknown) {
      logger.error('关联历史报告失败', err);
      toast.error('关联失败，请确认病历与报告未被改动后重试');
    } finally {
      setLinking(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1200px' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Link2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">
                待关联历史报告
              </h1>
              <p className="text-[13px] text-gray-500">
                共 {counts.all} 份未关联，其中 {counts.sameName} 份有同名病历，{counts.orphan} 份暂无对应病历
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/admin/clinic/records')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:border-[#3182ce] hover:text-[#3182ce] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              返回病历列表
            </button>
            <button
              onClick={() => {
                logout();
                navigate('/admin/login', { replace: true });
              }}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:border-[#c53030] hover:text-[#c53030] transition-all"
            >
              <LogOut className="w-4 h-4" />
              退出登录
            </button>
          </div>
        </div>

        <div
          className="flex items-start gap-2 p-3 rounded-lg mb-4 text-[13px]"
          style={{ backgroundColor: '#fffaf0', color: '#975a16' }}
        >
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>
            关联只改变报告的归属病历，不修改报告分数和解读。系统只允许关联到同名门诊病历；无同名病历时可点“建同名病历”补录门诊病历后再关联，避免把他人报告归入当前就诊。
          </span>
        </div>

        {error && (
          <div
            className="flex items-center justify-between p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2' }}
          >
            <div className="flex items-center gap-2" style={{ color: '#c53030' }}>
              <AlertTriangle className="w-5 h-5" />
              <span className="text-[14px]">{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-gray-400 hover:text-gray-600" aria-label="关闭">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="bg-white rounded-lg p-3 mb-4 flex flex-wrap items-center gap-3" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div className="flex items-center gap-1">
            {([
              ['all', `全部 ${counts.all}`],
              ['sameName', `有同名病历 ${counts.sameName}`],
              ['orphan', `无对应病历 ${counts.orphan}`],
            ] as Array<[FilterKey, string]>).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className="px-3 py-1.5 text-[13px] rounded-lg border transition-all whitespace-nowrap"
                style={{
                  borderColor: filter === key ? '#3182ce' : '#e2e8f0',
                  backgroundColor: filter === key ? '#ebf8ff' : '#fff',
                  color: filter === key ? '#2b6cb0' : '#4a5568',
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {orphanGroups.length > 0 && (
            <button
              onClick={openBatchDialog}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] rounded-lg border transition-all whitespace-nowrap"
              style={{ borderColor: '#b7791f', backgroundColor: '#fffaf0', color: '#975a16' }}
              title="按姓名批量补建空病历，并自动挂入该姓名下未关联报告"
            >
              <UserPlus className="w-3.5 h-3.5" />
              批量补建病历
            </button>
          )}
          <div className="relative ml-auto" style={{ minWidth: '240px' }}>
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索姓名、量表或结果等级"
              className="w-full pl-9 pr-3 py-2 text-[13px] border border-gray-300 rounded-lg outline-none focus:border-[#3182ce]"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : paged.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <CheckCircle2 className="w-12 h-12 mb-3 opacity-40" />
              <p className="text-[15px]">{pending.length === 0 ? '所有历史报告都已关联' : '当前筛选没有匹配记录'}</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-[14px]" style={{ minWidth: '980px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">姓名</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">量表</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">总分</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">结果等级</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">测评时间</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">可关联病历</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((item) => {
                      const matches = sameNameRecords(item);
                      return (
                        <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                            {item.userName}
                          </td>
                          <td className="px-4 py-3 text-gray-800 font-medium whitespace-nowrap">{item.scaleName}</td>
                          <td className="px-4 py-3 text-center text-gray-700 font-medium whitespace-nowrap">
                            {item.totalScore ?? '-'}
                          </td>
                          <td className="px-4 py-3 text-center text-gray-600 whitespace-nowrap">{item.resultLevel || '-'}</td>
                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDateTime(item.createdAt)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {matches.length > 0 ? (
                              <span className="text-[#2b6cb0]">{matches.length} 份同名病历</span>
                            ) : (
                              <span style={{ color: '#c05621' }}>无对应病历</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-3 whitespace-nowrap">
                              <button
                                onClick={() => navigate(`/admin/records/${item.id}`)}
                                className="text-[#3182ce] hover:text-[#2c5282] text-[13px] font-medium transition-colors"
                              >
                                查看报告
                              </button>
                              {matches.length > 0 ? (
                                <button
                                  onClick={() => openLinkDialog(item)}
                                  className="flex items-center gap-1 text-[#2f855a] hover:text-[#276749] text-[13px] font-medium transition-colors"
                                >
                                  <Link2 className="w-3.5 h-3.5" />
                                  关联病历
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleCreateRecord(item)}
                                  className="flex items-center gap-1 text-[13px] font-medium transition-colors"
                                  style={{ color: '#b7791f' }}
                                  title="以该报告姓名新建门诊病历，补录后即可关联"
                                >
                                  <UserPlus className="w-3.5 h-3.5" />
                                  建同名病历
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100">
                <div className="text-[13px] text-gray-500">
                  第 {page} / {totalPages} 页，共 {filtered.length} 份
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page <= 1}
                    className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一页
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages}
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

      {batchOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !batchCreating && setBatchOpen(false)}
        >
          <div
            className="bg-white rounded-lg w-full flex flex-col"
            style={{ maxWidth: '620px', maxHeight: '82vh', boxShadow: '0 8px 24px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between p-5 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-800">批量补建同名病历</h3>
                <p className="text-[13px] text-gray-500 mt-1">
                  每个姓名只建 1 份空病历，并自动挂入该姓名下全部未关联报告
                </p>
              </div>
              <button
                onClick={() => !batchCreating && setBatchOpen(false)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-gray-100">
              <div
                className="flex items-start gap-2 p-3 rounded-lg text-[12px]"
                style={{ backgroundColor: '#fffaf0', color: '#975a16' }}
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>
                  补建的是空病历，只带姓名、性别、年龄和就诊日期；补录主诉、病史、诊断后才是完整门诊病历。匿名报告不参与批量补建。
                </span>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-2">
              {orphanGroups.map((group) => {
                const anonymous = group.name === '匿名';
                const checked = batchSelected.includes(group.name);
                return (
                  <label
                    key={group.name}
                    className="flex items-center gap-3 p-3 rounded-lg border mb-2 cursor-pointer transition-all"
                    style={{
                      borderColor: checked ? '#3182ce' : '#e2e8f0',
                      backgroundColor: checked ? '#ebf8ff' : '#fff',
                      opacity: anonymous ? 0.55 : 1,
                      cursor: anonymous ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={anonymous || batchCreating}
                      onChange={() => toggleBatchName(group.name)}
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[14px] font-medium text-gray-800">{group.name}</span>
                        <span className="text-[11px] px-1.5 py-0.5 rounded" style={{ backgroundColor: '#edf2f7', color: '#4a5568' }}>
                          {group.items.length} 份报告
                        </span>
                        {anonymous && (
                          <span className="text-[11px]" style={{ color: '#c05621' }}>
                            需先确认是否测试数据
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-gray-500 mt-1">
                        {group.items[0].gender || '-'} · {group.items[0].age || '-'} 岁 · 最近 {formatDateTime(group.items[0].createdAt)}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 p-4 border-t border-gray-100">
              <p className="text-[12px] text-gray-500">
                已选 {batchSelected.length} 个姓名，共 {batchSelectedReports} 份报告
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => !batchCreating && setBatchOpen(false)}
                  disabled={batchCreating}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchCreate}
                  disabled={batchSelectedReports === 0 || batchCreating}
                  className="flex items-center gap-2 px-4 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all"
                  style={{ backgroundColor: '#b7791f' }}
                >
                  {batchCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  {batchCreating ? '补建中...' : '确认补建'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {linkTarget && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !linking && setLinkTarget(null)}
        >
          <div
            className="bg-white rounded-lg w-full flex flex-col"
            style={{ maxWidth: '640px', maxHeight: '82vh', boxShadow: '0 8px 24px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between p-5 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-800">关联到门诊病历</h3>
                <p className="text-[13px] text-gray-500 mt-1">
                  {linkTarget.userName} · {linkTarget.scaleName} · {formatDateTime(linkTarget.createdAt)}
                </p>
              </div>
              <button
                onClick={() => !linking && setLinkTarget(null)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={recordKeyword}
                  onChange={(e) => setRecordKeyword(e.target.value)}
                  placeholder="搜索患者姓名、病历号或诊断"
                  className="w-full pl-9 pr-3 py-2 text-[13px] border border-gray-300 rounded-lg outline-none focus:border-[#3182ce]"
                />
              </div>
              <p className="text-[12px] text-gray-500 mt-2">
                仅列出与该报告同名的门诊病历；姓名不一致时接口会拒绝关联。
              </p>
            </div>

            <div className="overflow-y-auto flex-1 p-2">
              {recordOptions.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-gray-400">
                  <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  该患者暂无可关联的同名病历
                </div>
              ) : (
                recordOptions.map((record) => {
                  const selected = selectedRecordId === record.id;
                  const exact = record.patientName === linkTarget.userName;
                  return (
                    <button
                      key={record.id}
                      onClick={() => setSelectedRecordId(record.id)}
                      className="w-full text-left p-3 rounded-lg border mb-2 transition-all"
                      style={{
                        borderColor: selected ? '#3182ce' : '#e2e8f0',
                        backgroundColor: selected ? '#ebf8ff' : '#fff',
                      }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[14px] font-medium text-gray-800">{record.patientName}</span>
                            {exact && (
                              <span className="text-[11px] px-1.5 py-0.5 rounded" style={{ backgroundColor: '#c6f6d5', color: '#276749' }}>
                                同名
                              </span>
                            )}
                            <span className="text-[12px] text-gray-500">就诊 {formatVisitDate(record.visitDate)}</span>
                          </div>
                          <p className="text-[12px] text-gray-500 mt-1">
                            病历号 {record.recordNo || '-'} · {getMainDiagnosis(record)}
                          </p>
                        </div>
                        {selected && <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: '#3182ce' }} />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between gap-3 p-4 border-t border-gray-100">
              <p className="text-[12px] text-gray-500">
                {selectedRecordId ? '已选择 1 份病历' : '请选择要归入的病历'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => !linking && setLinkTarget(null)}
                  disabled={linking}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={handleLink}
                  disabled={!selectedRecordId || linking}
                  className="flex items-center gap-2 px-4 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all"
                  style={{ backgroundColor: '#3182ce' }}
                >
                  {linking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                  {linking ? '关联中...' : '确认关联'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPendingAssessmentsPage;
