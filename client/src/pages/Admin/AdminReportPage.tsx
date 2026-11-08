import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { adminGetAssessment, adminDeleteAssessment } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { scales } from '@client/src/data/scales';
import ReportContent from '@client/src/components/ReportContent';
import type { GetAssessmentResponse } from '@shared/api.interface';
import { toast } from 'sonner';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatAge } from '@client/src/utils/format-age';
import { fmtDateTimeCn } from '@client/src/utils/date-format';
import {
  printFromSelector,
  exportImageFromSelector,
  exportPdfFromSelector,
} from '@client/src/utils/print-pipeline';
import {
  ArrowLeft,
  Printer,
  Image as ImageIcon,
  FileText,
  FileDown,
  Trash2,
  Loader2,
  AlertTriangle,
  Eye,
  X,
} from 'lucide-react';

const AdminReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();
  const { profile } = useDoctorProfile();
  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState<'image' | 'pdf' | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const [signDoctorName, setSignDoctorName] = useState<string | null>('乐可');
  const [signDate, setSignDate] = useState<string>('');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (!id) return;

    const fetchRecord = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await adminGetAssessment(id);
        setRecord(result);
      } catch (err: unknown) {
        logger.error('加载报告详情失败', err);
        const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
        if (axiosErr.response?.status === 401) {
          logout();
          navigate('/admin/login', { replace: true });
          return;
        }
        setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [isAdmin, id, navigate, logout]);

  const escapeHtml = (str: string | number | undefined | null): string => {
    if (str === undefined || str === null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  // TODO: 查看模式后续也改为克隆 DOM；此处保留 buildPrintHtml 供 viewMode 兜底使用
  const buildPrintHtml = (): string => {
    if (!record || !scale) return '';

    const sigUrl = getSignatureByName(profile.name || '乐可', 'doctor');
    const displayName = record.isAnonymous ? '匿名' : (record.userName || '-');
    const scaleName = scale.name || record.scaleName || record.scaleKey;
    const testDate = record.createdAt
      ? (() => {
          const d = new Date(record.createdAt);
          return `${d.getFullYear()}年${String(d.getMonth() + 1).padStart(2, '0')}月${String(d.getDate()).padStart(2, '0')}日`;
        })()
      : '-';
    const totalScore = typeof record.totalScore === 'number' ? record.totalScore : 0;
    const maxScore = scale.scoreRule?.maxScore
      ?? (scale.questions?.length ?? 0) * Math.max((typeof scale.optionType === 'number' ? scale.optionType : 2) - 1, 1);

    const factorScores = record.factorScores || {};
    const factorEntries = scale.factors
      ? Object.entries(scale.factors).filter(([, f]: [string, { index?: number[]; desc?: string }]) =>
          Array.isArray(f.index) && f.index.length > 0
        )
      : [];
    const computedFactorNames = Object.keys(factorScores).filter(
      (k: string) => (factorScores[k] ?? 0) !== 0,
    );
    const hasFactors = factorEntries.length >= 2 || computedFactorNames.length >= 2;
    const displayFactorEntries: Array<[string, { index?: number[]; desc?: string; norm?: number } | null]> = [];
    const seen = new Set<string>();
    for (const [name, f] of factorEntries) {
      displayFactorEntries.push([name, f as { index?: number[]; desc?: string; norm?: number }]);
      seen.add(name);
    }
    for (const name of computedFactorNames) {
      if (!seen.has(name)) {
        displayFactorEntries.push([name, scale.factors?.[name] ?? null]);
        seen.add(name);
      }
    }

    const isScl90 = scale.specialReport === 'scl90';

    const factorRowsHtml = hasFactors
      ? displayFactorEntries.slice(0, 12).map(([name, f]) => {
          const score = factorScores[name] ?? 0;
          const itemCount = (f as { index?: number[] })?.index?.length ?? 1;
          const raw = Math.round(score * itemCount);
          let sevLevel = '';
          let sevColor = '#28a745';
          if (isScl90) {
            if (score >= 4) { sevLevel = '重度'; sevColor = '#dc3545'; }
            else if (score >= 3) { sevLevel = '中度'; sevColor = '#fd7e14'; }
            else if (score >= 2) { sevLevel = '轻度'; sevColor = '#ffc107'; }
            else { sevLevel = '阴性'; }
          } else {
            const opt = typeof scale.optionType === 'number' ? scale.optionType : 4;
            const perItemMax = Math.max(opt - 1, 1);
            const maxScore_ = itemCount * perItemMax;
            const ratio = maxScore_ > 0 ? score / maxScore_ : 0;
            if (ratio >= 0.67) { sevLevel = '重度'; sevColor = '#dc3545'; }
            else if (ratio >= 0.34) { sevLevel = '中度'; sevColor = '#fd7e14'; }
            else if (ratio >= 0.17) { sevLevel = '轻度'; sevColor = '#ffc107'; }
            else { sevLevel = '无/轻微'; }
          }
          const scoreDisplay = isScl90
            ? `${raw} <span style="color:#888;font-size:12px;">/ ${score.toFixed(2)}</span>`
            : (Number.isInteger(score) ? score : score.toFixed(2));
          const desc = (f as { desc?: string })?.desc?.slice(0, 40) || '-';
          return `
            <tr>
              <td class="rpt-td">${escapeHtml(name)}</td>
              <td class="rpt-td rpt-num">${scoreDisplay}</td>
              <td class="rpt-td rpt-num" style="color:${sevColor};font-weight:600;">${escapeHtml(sevLevel)}</td>
              <td class="rpt-td rpt-desc">${escapeHtml(desc)}</td>
            </tr>`;
        }).join('')
      : '';

    const resultLevelColor = record.resultLevel?.includes('阴性') || record.resultLevel?.includes('无') || record.resultLevel?.includes('正常') || record.resultLevel?.includes('良好') || record.resultLevel?.includes('筛查阴性')
      ? '#28a745'
      : record.resultLevel?.includes('重度') || record.resultLevel?.includes('严重') || record.resultLevel?.includes('阳性') || record.resultLevel?.includes('高') || record.resultLevel?.includes('极重')
      ? '#dc3545'
      : record.resultLevel?.includes('轻度') || record.resultLevel?.includes('中等') || record.resultLevel?.includes('中度') || record.resultLevel?.includes('可能') || record.resultLevel?.includes('临界')
      ? '#f0a020'
      : '#3182ce';

    const levels = scale.scoreRule?.levels ?? [];
    const judgmentStandard = levels.length > 0
      ? levels.map((l: { min?: number; max?: number; level: string }) =>
          `${l.min ?? 0}-${l.max ?? ''}分：${l.level}`
        ).join('；')
      : '';

    const scl90Summary = isScl90 && record.answers && record.answers.length > 0
      ? (() => {
          const total = record.answers.reduce((s: number, v: number) => s + v, 0);
          const totalAvg = total / 90;
          const positiveItems = record.answers.filter((s: number) => s >= 2).length;
          const positiveSum = record.answers
            .filter((s: number) => s >= 2)
            .reduce((s: number, v: number) => s + v, 0);
          const positiveSymptomAvg = positiveItems > 0 ? positiveSum / positiveItems : 0;
          return { totalAvg, positiveItems, positiveSymptomAvg };
        })()
      : null;

    const scl90SummaryHtml = scl90Summary
      ? `
        <table class="rpt-table" style="margin-bottom:12px;">
          <tbody>
            <tr>
              <th class="rpt-th rpt-th-gray">总分</th>
              <td class="rpt-td rpt-num">${totalScore}</td>
              <th class="rpt-th rpt-th-gray">总均分</th>
              <td class="rpt-td rpt-num">${scl90Summary.totalAvg.toFixed(2)}</td>
              <th class="rpt-th rpt-th-gray">阳性项目数</th>
              <td class="rpt-td rpt-num">${scl90Summary.positiveItems}</td>
            </tr>
            <tr>
              <th class="rpt-th rpt-th-gray">阴性项目数</th>
              <td class="rpt-td rpt-num">${90 - scl90Summary.positiveItems}</td>
              <th class="rpt-th rpt-th-gray">阳性症状均分</th>
              <td class="rpt-td rpt-num" colspan="3">${scl90Summary.positiveSymptomAvg.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>`
      : `
        <table class="rpt-table" style="margin-bottom:12px;">
          <thead>
            <tr>
              <th class="rpt-th">总分</th>
              <th class="rpt-th">得分范围</th>
              <th class="rpt-th">临床判断</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="rpt-td rpt-num" style="font-size:22px;font-weight:700;color:${resultLevelColor};">${totalScore}</td>
              <td class="rpt-td rpt-num" style="color:#555;">0 - ${maxScore}</td>
              <td class="rpt-td rpt-num" style="font-size:15px;font-weight:600;color:${resultLevelColor};">${escapeHtml(record.resultLevel || '-')}</td>
            </tr>
          </tbody>
        </table>`;

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${escapeHtml(scaleName)}报告</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, "PingFang SC", "Microsoft YaHei", "SimSun", serif;
    font-size: 14px; line-height: 1.7; color: #1a202c; margin: 0; padding: 0;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .rpt-page { width: 100%; min-height: 1123px; padding: 30px 40px; background: #fff; }
  .rpt-header {
    display: flex; align-items: flex-end; justify-content: space-between;
    padding-bottom: 12px; margin-bottom: 24px; border-bottom: 2px solid #2b6cb0;
  }
  .rpt-header-title { font-size: 22px; font-weight: 700; color: #2b6cb0; letter-spacing: 1px; }
  .rpt-header-meta { text-align: right; font-size: 13px; color: #4a5568; line-height: 1.8; }
  .rpt-title {
    text-align: center; font-size: 24px; font-weight: 700; color: #1a202c;
    margin: 10px 0 24px 0; letter-spacing: 4px;
  }
  .rpt-section { margin-bottom: 20px; }
  .rpt-section-title {
    font-size: 15px; font-weight: 700; color: #2b6cb0;
    margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #2b6cb0;
  }
  .rpt-info-grid {
    display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0;
    border: 1px solid #cbd5e0; border-bottom: none; font-size: 13px;
  }
  .rpt-info-item { display: flex; border-bottom: 1px solid #cbd5e0; }
  .rpt-info-label {
    width: 80px; padding: 6px 10px; background: #f7fafc;
    font-weight: 600; color: #4a5568; text-align: center;
    border-right: 1px solid #cbd5e0;
  }
  .rpt-info-value {
    flex: 1; padding: 6px 10px; text-align: center; color: #1a202c;
    border-right: 1px solid #cbd5e0;
  }
  .rpt-info-item:last-child .rpt-info-label,
  .rpt-info-item:last-child .rpt-info-value { border-right: none; }
  .rpt-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 13px; }
  .rpt-th {
    border: 1px solid #a0aec0; padding: 6px 10px; background: #edf2f7;
    font-weight: 600; text-align: center; color: #2d3748; vertical-align: middle;
  }
  .rpt-th-gray {
    border: 1px solid #a0aec0; padding: 6px 10px; background: #f0f0f0;
    font-weight: 600; text-align: center; color: #333; vertical-align: middle;
  }
  .rpt-td {
    border: 1px solid #a0aec0; padding: 6px 10px; text-align: center; vertical-align: middle; color: #1a202c;
  }
  .rpt-num { font-weight: 500; }
  .rpt-desc { text-align: left; font-size: 12px; color: #555; }
  .rpt-diagnosis {
    padding: 10px 14px; background: #f7fafc; border: 1px solid #e2e8f0;
    border-radius: 4px; font-size: 14px; line-height: 1.8; color: #2d3748;
  }
  .rpt-diagnosis-label { font-weight: 600; color: #2b6cb0; }
  .rpt-suggestion {
    padding: 12px 16px; background: #f0fff4; border: 1px solid #c6f6d5;
    border-radius: 4px; font-size: 14px; line-height: 1.8; color: #22543d;
    text-indent: 2em;
  }
  .rpt-judgment { font-size: 12px; color: #718096; margin-top: 6px; line-height: 1.6; }
  .rpt-judgment span { font-weight: 600; }
  .rpt-sign-block { margin-top: 48px; text-align: right; font-size: 14px; line-height: 2.4; }
  .rpt-sign-line {
    display: inline-flex; align-items: flex-end; gap: 6px;
    border-bottom: 1px solid #4a5568; padding-bottom: 2px;
    min-width: 180px; max-width: 100%; height: 48px;
    overflow: hidden;
  }
  .rpt-sign-label { font-size: 14px; margin-bottom: 2px; color: #2d3748; flex-shrink: 0; }
  .rpt-sign-img {
    max-width: 100%; max-height: 100%; width: auto; height: auto;
    object-fit: contain; background: transparent; display: block;
  }
  .rpt-date { margin-top: 8px; color: #4a5568; }
  .rpt-footer {
    margin-top: 24px; padding-top: 12px; border-top: 1px dashed #cbd5e0;
    font-size: 12px; color: #a0aec0; text-align: center; line-height: 1.6;
  }
</style></head><body>
  <div class="rpt-page">
    <div class="rpt-header">
      <div class="rpt-header-title">心理测评报告</div>
      <div class="rpt-header-meta">
        <div>${escapeHtml(scaleName)}</div>
        <div>测评日期：${escapeHtml(testDate)}</div>
      </div>
    </div>
    <h1 class="rpt-title">${escapeHtml(scaleName)}报告</h1>

    <div class="rpt-section">
      <div class="rpt-section-title">基本信息</div>
      <div class="rpt-info-grid">
        <div class="rpt-info-item">
          <div class="rpt-info-label">姓名</div>
          <div class="rpt-info-value">${escapeHtml(displayName)}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">性别</div>
          <div class="rpt-info-value">${escapeHtml(record.gender || '-')}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">年龄</div>
          <div class="rpt-info-value">${escapeHtml(record.age ? record.age + '岁' : '-')}</div>
        </div>
      </div>
    </div>

    <div class="rpt-section">
      <div class="rpt-section-title">测评结果</div>
      ${scl90SummaryHtml}
      ${hasFactors ? `
        <div style="font-size:13px;font-weight:600;margin:10px 0 4px;color:#2d3748;">各维度得分</div>
        <table class="rpt-table">
          <thead>
            <tr>
              <th class="rpt-th" style="width:28%;">维度/因子</th>
              <th class="rpt-th" style="width:20%;">得分</th>
              <th class="rpt-th" style="width:18%;">程度</th>
              <th class="rpt-th">简要说明</th>
            </tr>
          </thead>
          <tbody>${factorRowsHtml}</tbody>
        </table>` : ''}
    </div>

    ${record.resultDiagnosis ? `
    <div class="rpt-section">
      <div class="rpt-section-title">诊断分析</div>
      <div class="rpt-diagnosis">
        <span class="rpt-diagnosis-label">结论：</span>${escapeHtml(record.resultDiagnosis)}
      </div>
    </div>` : ''}

    ${record.resultSuggestion ? `
    <div class="rpt-section">
      <div class="rpt-section-title">专业建议</div>
      <div class="rpt-suggestion">${escapeHtml(record.resultSuggestion)}</div>
    </div>` : ''}

    ${judgmentStandard ? `<div class="rpt-judgment"><span>判断标准：</span>${escapeHtml(judgmentStandard)}</div>` : ''}

    <div class="rpt-sign-block">
      <div class="rpt-sign-line">
        <span class="rpt-sign-label">心理咨询师：</span>
        <span style="flex:1;"></span>
        <img src="${sigUrl}" class="rpt-sign-img" alt="签名" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" />
        <span class="rpt-sign-fallback" style="display:none;font-family:'Ma Shan Zheng','KaiTi','楷体',cursive;font-size:18px;font-weight:bold;color:#1a202c;">乐可</span>
      </div>
      <div class="rpt-date">报告日期：${escapeHtml(testDate)}</div>
    </div>

    <div class="rpt-footer">
      本报告由系统自动生成，仅供参考，不作为诊断依据。<br/>
      如有心理困扰，请及时寻求专业心理咨询或医疗帮助。
    </div>
  </div>
</body></html>`;
  };

  const getExportFileName = (): string => {
    if (!record || !scale) return '心理测评报告';
    return `${scale.name || '心理测评报告'}_${record.isAnonymous ? '匿名' : record.userName || '报告'}`;
  };

  const handlePrint = async () => {
    try {
      await printFromSelector('#report-content', getExportFileName());
    } catch (err: unknown) {
      logger.error('打印失败', err);
      const msg = err instanceof Error ? err.message : '打印失败，请重试';
      toast.error(msg);
    }
  };

  const handleExportImage = async () => {
    if (!record || !scale) return;
    setExporting('image');
    try {
      await exportImageFromSelector('#report-content', getExportFileName());
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      const msg = err instanceof Error ? err.message : '导出图片失败，请重试';
      toast.error(msg);
    } finally {
      setExporting(null);
    }
  };

  const handleExportPdf = async () => {
    if (!record || !scale) return;
    setExporting('pdf');
    try {
      await exportPdfFromSelector('#report-content', getExportFileName());
    } catch (err: unknown) {
      logger.error('导出 PDF 失败', err);
      const msg = err instanceof Error ? err.message : '导出 PDF 失败，请重试';
      toast.error(msg);
    } finally {
      setExporting(null);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await adminDeleteAssessment(id);
      navigate('/admin/records', { replace: true });
    } catch (err: unknown) {
      logger.error('删除记录失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '删除失败，请稍后重试');
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  // 基本字段校验：旧记录可能缺关键字段
  const isRecordIncomplete = record && (
    typeof record.totalScore !== 'number' ||
    !record.resultLevel ||
    !record.resultDiagnosis
  );

  const scale = record ? scales[record.scaleKey] : null;

  // 报告渲染错误的兜底 UI
  const reportErrorFallback = (params: { error: unknown }) => {
    const err = params.error as Error;
    return (
    <div className="bg-white rounded-lg p-8" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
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
            <div><span className="font-medium">量表：</span>{scales[record.scaleKey]?.name || record.scaleKey || '-'}</div>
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

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部导航 */}
         <div className="flex items-center justify-between mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/records"
              className="flex items-center gap-2 text-gray-600 hover:text-[#3182ce] text-[14px] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回列表
            </Link>
            <span className="text-gray-300">|</span>
            <h1 className="text-xl font-bold text-gray-800">测评报告详情</h1>
          </div>

        </div>

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-start gap-2 p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span className="text-[14px]">{error}</span>
          </div>
        )}

        {/* 报告内容 */}
        {loading ? (
          <div
            className="bg-white rounded-lg flex items-center justify-center py-24"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
            <span className="ml-3 text-gray-500">加载中...</span>
          </div>
          ) : !record || !scale ? (
            <div
              className="bg-white rounded-lg flex flex-col items-center justify-center py-24 text-gray-400"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <FileText className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-[15px]">报告不存在或已被删除</p>
            </div>
           ) : isRecordIncomplete ? (
             <div
               className="bg-white rounded-lg p-6"
               style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
             >
               <div className="flex items-start gap-3 mb-4">
                 <AlertTriangle className="w-6 h-6 flex-shrink-0" style={{ color: '#dd6b20' }} />
                 <div>
                   <h3 className="text-lg font-bold text-gray-800 mb-1">该记录数据不完整</h3>
                   <p className="text-[14px] text-gray-600 mb-3">
                     这可能是一条历史记录，部分字段缺失。以下是可用的基本信息：
                   </p>
                 </div>
               </div>
               <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 mb-4">
                 <div className="text-[14px] text-gray-700 space-y-1">
                   <div><span className="font-medium">量表：</span>{scale.name || '-'}</div>
                   <div><span className="font-medium">姓名：</span>{record.isAnonymous ? '匿名' : record.userName || '-'}</div>
                   <div><span className="font-medium">性别：</span>{record.gender || '-'}</div>
                   <div><span className="font-medium">年龄：</span>{record.age ? formatAge(record.age, '-') : '-'}</div>
                   <div><span className="font-medium">总分：</span>{typeof record.totalScore === 'number' ? record.totalScore : '-'}</div>
                   <div><span className="font-medium">结果：</span>{record.resultLevel || '-'}</div>
                   <div><span className="font-medium">提交时间：</span>{record.createdAt ? fmtDateTimeCn(record.createdAt) : '-'}</div>
                 </div>
               </div>
             </div>
           ) : (
           <>
              <ErrorBoundary fallbackRender={reportErrorFallback}>
                <ReportContent
                  scaleKey={record.scaleKey}
                  scale={scale}
                  record={record}
                  showReliability={true}
                  editable
                  signDoctorName={signDoctorName || undefined}
                  signDate={signDate}
                  onSignChange={(doctorName) => {
                    setSignDoctorName(doctorName);
                    if (doctorName) {
                      setSignDate(new Date().toISOString());
                    } else {
                      setSignDate('');
                    }
                  }}
                />
              </ErrorBoundary>
              {/* 底部操作栏 */}
             <div className="mt-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
               <button
                 onClick={() => navigate('/admin/records')}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
               >
                 <ArrowLeft className="w-4 h-4" />
                 返回列表
               </button>
               <button
                 onClick={() => setViewMode(true)}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
               >
                 <Eye className="w-4 h-4" />
                 查看
               </button>
               <button
                 onClick={handlePrint}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
               >
                 <Printer className="w-4 h-4" />
                 打印
               </button>
               <button
                 onClick={handleExportImage}
                 disabled={exporting !== null}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#3182ce' }}
               >
                 {exporting === 'image' ? (
                   <Loader2 className="w-4 h-4 animate-spin" />
                 ) : (
                   <ImageIcon className="w-4 h-4" />
                 )}
                 导出图片
               </button>
               <button
                 onClick={handleExportPdf}
                 disabled={exporting !== null}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#38a169' }}
               >
                 {exporting === 'pdf' ? (
                   <Loader2 className="w-4 h-4 animate-spin" />
                 ) : (
                   <FileDown className="w-4 h-4" />
                 )}
                 导出PDF
               </button>
               <button
                 onClick={() => setShowDeleteConfirm(true)}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-white rounded-lg transition-all hover:opacity-90"
                 style={{ backgroundColor: '#c53030' }}
               >
                 <Trash2 className="w-4 h-4" />
                 删除记录
               </button>
             </div>
           </>
         )}
       </div>

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !deleting && setShowDeleteConfirm(false)}
        >
          <div
            className="bg-white rounded-lg p-6 mx-4 w-full"
            style={{ maxWidth: '400px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-5">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#fef2f2' }}
              >
                <AlertTriangle className="w-5 h-5" style={{ color: '#c53030' }} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">确认删除</h3>
                <p className="text-[14px] text-gray-600">
                  确定要删除这条测评记录吗？删除后无法恢复。
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 px-4 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                style={{ backgroundColor: '#c53030' }}
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    删除中...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    确认删除
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 查看模式全屏 A4 文档 */}
      {viewMode && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center"
          style={{ backgroundColor: 'rgba(26,32,44,0.85)' }}
        >
          <div className="w-full flex justify-between items-center px-4 py-3 bg-white/10 backdrop-blur-sm">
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
            className="flex-1 w-full overflow-auto flex justify-center py-6"
            style={{ scrollBehavior: 'smooth' }}
          >
            <iframe
              title="报告预览"
              srcDoc={buildPrintHtml()}
              style={{
                width: '794px',
                minHeight: '1123px',
                border: 'none',
                borderRadius: '4px',
                boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                background: '#fff',
              }}
              sandbox="allow-same-origin"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReportPage;
