import React, { useEffect, useState, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { getAssessment, getPublicSettings, saveAssessmentReliability } from '@client/src/api';
import { buildBackfilledReliability } from '@client/src/utils/reliability-backfill';
import { getClinicRecord } from '@client/src/api/clinic';
import { scales, SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import type { GetAssessmentResponse } from '@shared/api.interface';
import ReportContent from '@client/src/components/ReportContent';
import { exportWord } from '@client/src/utils/reportExport';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { Home, Printer, Image, FileText, Loader2, ArrowLeft, AlertTriangle, X, Eye, ShieldCheck } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { ensureScaleWithQuestions, legacyScaleFromRecord } from '@client/src/utils/scale-generic-template';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';

const ReportPage: React.FC = () => {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile } = useDoctorProfile();
  const [clinicDoctorName, setClinicDoctorName] = useState('');
  const [clinicDept, setClinicDept] = useState('');

  const from = searchParams.get('from') || '';
  const clinicRecordId = searchParams.get('clinicRecordId') || '';
  /* 医生在病历页“候选报告”里预览时强制显示作答可靠性，避免低质量作答被当成可信结论；
     患者端仍按后台 enable_reliability 设置决定是否展示。 */
  const clinicalPreview = searchParams.get('preview') === '1';
  const fromLabel = from === 'clinic' ? '模拟门诊'
    : from === 'his' ? '模拟门诊'
    : from === 'admin' ? '管理后台'
    : from === 'assistant' ? '心理测评'
    : '';

  // 签名医生：优先当前登录医生档案，其次取关联门诊记录的接诊医生，均无则留空
  const signDoctorName = profile.name.trim() || clinicDoctorName || DEFAULT_DOCTORS[0]?.name || '';

  useEffect(() => {
    if (!clinicRecordId) {
      setClinicDoctorName('');
      setClinicDept('');
      return;
    }
    let cancelled = false;
    getClinicRecord(clinicRecordId)
      .then((clinicRecord) => {
        if (!cancelled) {
          setClinicDoctorName((clinicRecord?.doctorName || '').trim());
          setClinicDept((clinicRecord?.department || '').trim());
        }
      })
      .catch((err: unknown) => {
        logger.warn('读取门诊记录医生失败', err);
        if (!cancelled) {
          setClinicDoctorName('');
          setClinicDept('');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [clinicRecordId]);

  const handleGoBack = () => {
    if (from === 'clinic' || from === 'his') {
      if (clinicRecordId) {
        navigate(`/clinic/record/${clinicRecordId}`);
        return;
      }
      navigate('/clinic/my-records');
      return;
    }
    if (from === 'admin') {
      if (clinicRecordId) {
        navigate(`/admin/clinic/records/${clinicRecordId}`);
        return;
      }
      navigate('/admin/records');
      return;
    }
    if (from === 'assistant') {
      navigate('/');
      return;
    }
    navigate(-1);
  };

  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'image' | 'word' | null>(null);
  const [showReliability, setShowReliability] = useState(true);
  const [viewMode, setViewMode] = useState(false);
  const [reliabilitySaving, setReliabilitySaving] = useState(false);

  useEffect(() => {
    if (!recordId) {
      setError('缺少记录ID');
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);

    // 并行加载记录和全局设置
    Promise.all([
      getAssessment(recordId),
      getPublicSettings().catch((err: unknown) => {
        logger.warn('加载公开设置失败，使用默认值', err);
        return { allowAnonymous: true, enableReliability: true };
      }),
    ])
      .then(([data, settings]) => {
        if (cancelled) return;
        setRecord(data);
        setShowReliability(Boolean(settings.enableReliability) || clinicalPreview);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载测评报告失败', err);
        setError('加载失败，请稍后重试');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [recordId, clinicalPreview]);

  const scale = useMemo(() => {
    if (!record) return null;

    const answersCount = Array.isArray(record.answers) ? record.answers.length : 0;

    // 旧记录曾把 DAST-20 答案存到 dast 键；答案长度为 20 时按 DAST-20 配置展示与计分。
    if (record.scaleKey === 'dast' && scales.dast_full && answersCount === scales.dast_full.total) {
      return ensureScaleWithQuestions(scales.dast_full);
    }

    // 1. 先在完整量表中查找
    if (scales[record.scaleKey]) {
      return ensureScaleWithQuestions(scales[record.scaleKey]);
    }

    // 2. 在 SCALE_LIST_FOR_EXAM 中查找（EXTRA 量表）
    const examMatch = SCALE_LIST_FOR_EXAM.find((s) => s.key === record.scaleKey);
    if (examMatch) {
      const minimal: typeof scales[string] = {
        key: examMatch.key,
        name: examMatch.name,
        category: examMatch.category,
        total: 20,
        optionType: 4,
        options: ['没有', '轻度', '中度', '重度'],
        coverImage: '',
        briefIntro: '',
        intro: `本量表为${examMatch.name}，用于评估相关心理状态。`,
        questions: [],
        scoreRule: { levels: [] },
        legacyRecord: true,
      };
      return ensureScaleWithQuestions(minimal);
    }

    return legacyScaleFromRecord(record);
  }, [record]);

  // 基本字段校验：未完成历史答卷允许 totalScore/rawScore 为 null，
  // 只要保留等级就进入完整报告页，由报告层展示缺失分数横线与历史结果兜底。
  const isRecordIncomplete = record && !record.resultLevel;
  // 双签只读回显：优先记录已保存的测试人/复核人，缺失回退当前登录医生
  const testerName = record?.testerName || signDoctorName;
  const reviewerName = record?.reviewerName || signDoctorName;

  const reliabilityMissing = Boolean(
    record && (!record.reliability || typeof record.reliability !== 'object' || !record.reliability.level)
  );

  const handleBackfillReliability = async () => {
    if (!record || reliabilitySaving) return;
    const next = buildBackfilledReliability(record.answers, record.durationMs);
    if (!next) {
      toast.error('缺少答题记录或答题时长，无法补算可靠性评估');
      return;
    }
    setReliabilitySaving(true);
    try {
      const ok = await saveAssessmentReliability(record.id, next);
      if (!ok) throw new Error('保存失败');
      setRecord((prev) => (prev ? { ...prev, reliability: next } : prev));
      toast.success('已增加可靠性评估（历史补算）');
    } catch (err) {
      logger.error('补算可靠性评估失败', err);
      toast.error('可靠性评估保存失败，请稍后重试');
    } finally {
      setReliabilitySaving(false);
    }
  };

  // 报告渲染错误的兜底 UI
  const reportErrorFallback = (params: { error: unknown }) => {
    const err = params.error as Error;
    return (
      <div className="bg-white rounded-lg p-8" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <div className="flex items-start gap-3 mb-4">
          <AlertTriangle className="w-6 h-6 flex-shrink-0" style={{ color: '#dd6b20' }} />
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">报告数据异常</h3>
            <p className="text-[14px] text-gray-600">
              该记录可能为历史数据，部分字段缺失，无法完整展示报告内容。
            </p>
          </div>
        </div>
        {record && (
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="text-[14px] text-gray-700 space-y-1">
              <div><span className="font-medium">量表：</span>{scale?.name || record.scaleKey || '-'}</div>
              <div><span className="font-medium">姓名：</span>{record.isAnonymous ? '匿名' : record.userName || '-'}</div>
              <div><span className="font-medium">编号：</span>{record.id || '-'}</div>
              <div><span className="font-medium">总分：</span>{typeof record.totalScore === 'number' ? record.totalScore : '-'}</div>
              <div><span className="font-medium">结果：</span>{record.resultLevel || '-'}</div>
            </div>
          </div>
        )}
        <p className="text-[12px] text-gray-400 mt-4">错误详情：{err?.message || '未知错误'}</p>
      </div>
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportImage = async () => {
    if (!record || !scale) return;
    const element = document.getElementById('report-content');
    if (!element) {
      toast.error('未找到报告内容，请刷新页面后重试');
      return;
    }
    setExporting('image');
    try {
      const fileName = `${scale.name || '心理测评报告'}_${record.isAnonymous ? '匿名' : record.userName || '报告'}`;
      await exportA4PagedImages(element, { fileName });
      toast.success('图片已导出');
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      const msg = err instanceof Error ? err.message : '导出图片失败，请重试';
      toast.error(msg);
    } finally {
      setExporting(null);
    }
  };

  const handleExportWord = async () => {
    if (!record || !scale) return;
    setExporting('word');
    try {
      await exportWord(scale, record, signDoctorName);
      toast.success('Word文档已导出');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      logger.error('导出Word失败', err);
      toast.error(`导出Word失败：${msg}`);
    } finally {
      setExporting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-[#3182ce] animate-spin" />
          <p className="text-gray-600 text-[16px]">正在加载报告...</p>
        </div>
      </div>
    );
  }

  if (error || !record || !scale) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center">
        <div className="bg-white rounded-xl text-center max-w-md">
          <p className="text-gray-600 text-[16px] mb-6">{error || '报告不存在'}</p>
          <button
            onClick={handleGoBack}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#3182ce] text-white rounded-lg hover:bg-[#2c5282] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7fafc] py-6 md:py-10 print:bg-white print:py-0">
      {/* 顶部操作栏 - 打印时隐藏 */}
      <div className="print:hidden max-w-[800px] mx-auto px-4 mb-6">
        {fromLabel ? (
          <nav className="flex items-center gap-2 text-[13px] text-gray-500 mb-3">
            {from === 'clinic' || from === 'his' ? (
              <>
                <Link to="/clinic/my-records" className="hover:text-[#3182ce]">模拟门诊</Link>
                <span className="text-gray-300">›</span>
                {clinicRecordId ? (
                  <>
                    <Link to={`/clinic/record/${clinicRecordId}`} className="hover:text-[#3182ce]">病历详情</Link>
                    <span className="text-gray-300">›</span>
                  </>
                ) : (
                  <>
                    <span>测评记录</span>
                    <span className="text-gray-300">›</span>
                  </>
                )}
                <span className="text-gray-700">报告</span>
              </>
            ) : from === 'admin' ? (
              <>
                <Link to="/admin/clinic/records" className="hover:text-[#3182ce]">管理后台</Link>
                <span className="text-gray-300">›</span>
                {clinicRecordId ? (
                  <>
                    <Link to={`/admin/clinic/records/${clinicRecordId}`} className="hover:text-[#3182ce]">病历详情</Link>
                    <span className="text-gray-300">›</span>
                  </>
                ) : (
                  <>
                    <Link to="/admin/records" className="hover:text-[#3182ce]">测评记录</Link>
                    <span className="text-gray-300">›</span>
                  </>
                )}
                <span className="text-gray-700">报告详情</span>
              </>
            ) : (
              <>
                <Link to="/" className="hover:text-[#3182ce]">心理测评</Link>
                <span className="text-gray-300">›</span>
                <span className="text-gray-700">报告</span>
              </>
            )}
          </nav>
        ) : null}
        <button
          onClick={handleGoBack}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-[#3182ce] transition-colors text-[15px]"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>
      </div>

      {/* 窄屏提示：A4 按真实宽度显示，需左右滑动（屏幕宽度足够放下 794px 时自动隐藏） */}
      <style>{'@media (min-width: 826px) { .a4-scroll-hint { display: none !important; } } @media print { .a4-scroll-hint { display: none !important; } }'}</style>
      <div className="a4-scroll-hint px-4 pb-2">
        <div className="text-[12px] text-gray-500 bg-gray-100 rounded-md px-3 py-1.5">
          A4 版式按真实宽度显示，可左右滑动查看整页
        </div>
      </div>

      {/* 报告内容：A4 固定 210mm，窄屏改为容器内横向滚动，避免整页被撑宽 */}
      <div className="px-4 print:px-0 print:max-w-none overflow-x-auto print:overflow-visible">
        {isRecordIncomplete ? (
          <div className="bg-white rounded-lg p-6 mb-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <div className="flex items-start gap-3 mb-3">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" style={{ color: '#dd6b20' }} />
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">该记录数据不完整</h3>
                <p className="text-[14px] text-gray-600 mb-2">
                  这可能是一条历史记录，部分字段缺失。以下是可用的基本信息：
                </p>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 mb-4">
              <div className="text-[14px] text-gray-700 space-y-1">
                <div><span className="font-medium">量表：</span>{scale?.name || '-'}</div>
                <div><span className="font-medium">姓名：</span>{record.isAnonymous ? '匿名' : record.userName || '-'}</div>
                <div><span className="font-medium">性别：</span>{record.gender || '-'}</div>
                <div><span className="font-medium">年龄：</span>{record.age ? formatAge(record.age) : '-'}</div>
                <div><span className="font-medium">总分：</span>{typeof record.totalScore === 'number' ? record.totalScore : '-'}</div>
                <div><span className="font-medium">结果：</span>{record.resultLevel || '-'}</div>
                <div><span className="font-medium">提交时间：</span>{record.createdAt || '-'}</div>
              </div>
            </div>
          </div>
        ) : (
          <ErrorBoundary fallbackRender={reportErrorFallback}>
            <ReportContent
              scaleKey={record.scaleKey}
              scale={scale}
              record={record}
              showReliability={false}
              testerName={testerName}
              reviewerName={reviewerName}
              department={clinicDept}
            />
          </ErrorBoundary>
        )}
      </div>

      {/* 底部操作按钮 - 打印时隐藏 */}
      <div className="print:hidden max-w-[800px] mx-auto px-4 mt-8 mb-10">
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap items-center justify-center gap-3">
          {false && reliabilityMissing && (
            <button
              onClick={() => void handleBackfillReliability()}
              disabled={reliabilitySaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#3182ce] text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors text-[15px] font-medium disabled:opacity-60"
            >
              {reliabilitySaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              增加可靠性评估
            </button>
          )}
          <button
            onClick={handleGoBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-[15px] font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </button>
          <button
            onClick={() => setViewMode(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-[15px] font-medium"
          >
            <Eye className="w-4 h-4" />
            查看
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3182ce] text-white rounded-lg hover:bg-[#2c5282] transition-colors text-[15px] font-medium"
          >
            <Printer className="w-4 h-4" />
            打印报告
          </button>
          <button
            onClick={handleExportImage}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#38a169] text-white rounded-lg hover:bg-[#2f855a] transition-colors text-[15px] font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {exporting === 'image' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Image className="w-4 h-4" />
            )}
            导出图片
          </button>
          <button
            onClick={handleExportWord}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#dd6b20] text-white rounded-lg hover:bg-[#c05621] transition-colors text-[15px] font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {exporting === 'word' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            导出Word
          </button>
        </div>
      </div>

      {/* 查看模式全屏 A4 文档 */}
      {viewMode && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center"
          style={{ backgroundColor: 'rgba(26,32,44,0.85)' }}
        >
          <div className="w-full flex justify-between items-center px-4 py-3 bg-white/10 backdrop-blur-sm print:hidden">
            <span className="text-white text-sm">A4 文档版式预览</span>
            <button
              onClick={() => setViewMode(false)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-white border border-white/30 rounded hover:bg-white/10 transition-colors text-sm"
              aria-label="关闭查看"
            >
              <X className="w-4 h-4" />
              关闭
            </button>
          </div>
          <div
            className="flex-1 w-full overflow-auto flex justify-center py-6 print:py-0 print:overflow-visible"
            style={{ scrollBehavior: 'smooth' }}
          >
            <div
              style={{
                width: '794px',
                minHeight: '1123px',
                background: '#fff',
                boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                borderRadius: '4px',
              }}
            >
              {!isRecordIncomplete && (
                <ErrorBoundary fallbackRender={reportErrorFallback}>
                  <ReportContent
                    scaleKey={record.scaleKey}
                    scale={scale}
                    record={record}
                    showReliability={false}
                    testerName={testerName}
                    reviewerName={reviewerName}
                  />
                </ErrorBoundary>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportPage;
