import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Printer,
  Download,
  Loader2,
  AlertTriangle,
  Eye,
  X,
 } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import ReportContent from '@client/src/components/ReportContent';
import type { GetAssessmentResponse } from '@shared/api.interface';
import type { SmartScaleResult } from './SmartAssessPage';
import { Image } from '@client/src/components/ui/image';

const RESULTS_KEY = 'smart_assessment_results';

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const formatDateTime = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const sec = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
};

const getLevelColor = (level: string): string => {
  if (
    level.includes('阴性') ||
    level.includes('无') ||
    level.includes('正常') ||
    level.includes('良好') ||
    level.includes('筛查阴性')
  ) {
    return '#28a745';
  }
  if (
    level.includes('轻度') ||
    level.includes('中等') ||
    level.includes('中度') ||
    level.includes('可能') ||
    level.includes('临界')
  ) {
    return '#f0a020';
  }
  if (
    level.includes('重度') ||
    level.includes('严重') ||
    level.includes('阳性') ||
    level.includes('高') ||
    level.includes('极重')
  ) {
    return '#dc3545';
  }
  return '#3182ce';
};

const getLevelSeverityRank = (level: string): number => {
  if (level.includes('重度') || level.includes('严重') || level.includes('极重'))
    return 4;
  if (level.includes('中度') || level.includes('阳性')) return 3;
  if (
    level.includes('轻度') ||
    level.includes('中等') ||
    level.includes('可能') ||
    level.includes('临界')
  )
    return 2;
  return 1;
};

const formatDuration = (ms: number): string => {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}秒`;
  const min = Math.floor(sec / 60);
  const remainSec = sec % 60;
  return `${min}分${remainSec}秒`;
};

const SmartReportPage: React.FC = () => {
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<SmartScaleResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const [sigError, setSigError] = useState(false);

  const now = useMemo(() => new Date(), []);
  const testDateTime = formatDateTime(now);
  const reportDate = formatDate(now);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(RESULTS_KEY);
      if (stored) {
        const data: SmartScaleResult[] = JSON.parse(stored);
        setResults(data);
      } else {
        setError('未找到测评结果');
      }
    } catch (err: unknown) {
      logger.error('读取测评结果失败', err);
      setError('读取测评结果失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // 按严重程度和量表重要性排序
  const sortedResults = useMemo(() => {
    return [...results].sort(
      (a: SmartScaleResult, b: SmartScaleResult) =>
        getLevelSeverityRank(b.resultLevel) - getLevelSeverityRank(a.resultLevel),
    );
  }, [results]);

  // 找出最严重的量表，用于综合建议
  const mostSevere = useMemo(() => {
    return results.reduce<SmartScaleResult | null>(
      (prev: SmartScaleResult | null, curr: SmartScaleResult) => {
        if (!prev) return curr;
        return getLevelSeverityRank(curr.resultLevel) >
          getLevelSeverityRank(prev.resultLevel)
          ? curr
          : prev;
      },
      null,
    );
  }, [results]);

  // 总时长
  const totalDuration = useMemo(() => {
    return results.reduce(
      (sum: number, r: SmartScaleResult) => sum + (r.durationMs || 0),
      0,
    );
  }, [results]);

  const escapeHtml = (str: string | number | undefined | null): string => {
    if (str === undefined || str === null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const buildPrintHtml = (): string => {
    const sigUrl = getSignatureByName('乐可', 'doctor');

    const scaleCardsHtml = sortedResults.map((result: SmartScaleResult, index: number) => {
      const levelColor = getLevelColor(result.resultLevel);
      const totalScore = result.totalScore ?? 0;
      const scale = scales[result.scaleKey] as ScaleConfig | undefined;
      const maxScore = scale?.scoreRule?.maxScore
        ?? (scale?.questions?.length ?? 0) * Math.max((typeof scale?.optionType === 'number' ? scale.optionType : 2) - 1, 1);

      const factorScores = result.factorScores || {};
      const factorEntries = scale?.factors
        ? Object.entries(scale.factors).filter(([, f]: [string, { index?: number[]; desc?: string }]) =>
            Array.isArray(f.index) && f.index.length > 0
          )
        : [];
      const hasFactors = factorEntries.length >= 2;

      const factorRowsHtml = hasFactors
        ? factorEntries.slice(0, 8).map(([name, f]) => {
            const score = factorScores[name] ?? 0;
            let sevLevel = '';
            let sevColor = '#28a745';
            const itemCount = (f as { index?: number[] })?.index?.length ?? 1;
            const opt = typeof scale?.optionType === 'number' ? scale.optionType : 4;
            const perItemMax = Math.max(opt - 1, 1);
            const maxScore_ = itemCount * perItemMax;
            const ratio = maxScore_ > 0 ? score / maxScore_ : 0;
            if (ratio >= 0.67) { sevLevel = '重度'; sevColor = '#dc3545'; }
            else if (ratio >= 0.34) { sevLevel = '中度'; sevColor = '#fd7e14'; }
            else if (ratio >= 0.17) { sevLevel = '轻度'; sevColor = '#ffc107'; }
            else { sevLevel = '无/轻微'; }
            const scoreDisplay = Number.isInteger(score) ? score : score.toFixed(2);
            const desc = (f as { desc?: string })?.desc?.slice(0, 30) || '-';
            return `
              <tr>
                <td class="rpt-td">${escapeHtml(name)}</td>
                <td class="rpt-td rpt-num">${scoreDisplay}</td>
                <td class="rpt-td rpt-num" style="color:${sevColor};font-weight:600;">${escapeHtml(sevLevel)}</td>
                <td class="rpt-td rpt-desc">${escapeHtml(desc)}</td>
              </tr>`;
          }).join('')
        : '';

      return `
        <div class="rpt-card">
          <div class="rpt-card-header">
            <span class="rpt-card-index">${index + 1}</span>
            <span class="rpt-card-name">${escapeHtml(result.scaleName)}</span>
            <span class="rpt-card-level" style="background-color:${levelColor};">${escapeHtml(result.resultLevel)}</span>
          </div>
          <div class="rpt-card-body">
            <table class="rpt-table" style="margin-bottom:8px;">
              <thead>
                <tr>
                  <th class="rpt-th">总分</th>
                  <th class="rpt-th">得分范围</th>
                  <th class="rpt-th">临床判断</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="rpt-td rpt-num" style="font-size:20px;font-weight:700;color:${levelColor};">${totalScore}</td>
                  <td class="rpt-td rpt-num" style="color:#555;">0 - ${maxScore}</td>
                  <td class="rpt-td rpt-num" style="font-weight:600;color:${levelColor};">${escapeHtml(result.resultLevel)}</td>
                </tr>
              </tbody>
            </table>
            ${hasFactors ? `
              <div class="rpt-factor-title">各维度得分</div>
              <table class="rpt-table" style="margin-bottom:6px;">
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
            ${result.resultDiagnosis ? `
              <div class="rpt-diagnosis-line"><span class="rpt-label">结论：</span>${escapeHtml(result.resultDiagnosis)}</div>` : ''}
          </div>
        </div>`;
    }).join('');

    const mostSevereLevelColor = mostSevere ? getLevelColor(mostSevere.resultLevel) : '#3182ce';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>智能测评报告</title>
<style>
  @page { size: A4 portrait; margin: 15mm 18mm; }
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
  .rpt-section { margin-bottom: 18px; }
  .rpt-section-title {
    font-size: 15px; font-weight: 700; color: #2b6cb0;
    margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #2b6cb0;
  }
  .rpt-info-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 0;
    border: 1px solid #cbd5e0; border-bottom: none; font-size: 13px;
  }
  .rpt-info-item { display: flex; border-bottom: 1px solid #cbd5e0; }
  .rpt-info-label {
    width: 90px; padding: 6px 10px; background: #f7fafc;
    font-weight: 600; color: #4a5568; text-align: center;
    border-right: 1px solid #cbd5e0;
  }
  .rpt-info-value {
    flex: 1; padding: 6px 10px; text-align: center; color: #1a202c;
    border-right: 1px solid #cbd5e0;
  }
  .rpt-info-item:nth-child(2n) .rpt-info-label,
  .rpt-info-item:nth-child(2n) .rpt-info-value { border-right: none; }
  .rpt-card {
    border: 1px solid #a0aec0; margin-bottom: 14px; border-radius: 4px; overflow: hidden;
  }
  .rpt-card-header {
    display: flex; align-items: center; gap: 10px;
    padding: 8px 12px; background: #eef3f9;
    border-bottom: 1px solid #a0aec0;
    font-size: 14px; font-weight: 700;
  }
  .rpt-card-index {
    display: inline-flex; align-items: center; justify-content: center;
    width: 24px; height: 24px; border-radius: 50%;
    background: #3182ce; color: #fff; font-size: 12px;
    flex-shrink: 0;
  }
  .rpt-card-name { flex: 1; min-width: 0; line-height: 1.4; }
  .rpt-card-level {
    flex-shrink: 0; padding: 3px 12px; border-radius: 14px;
    color: #fff; font-size: 12px; font-weight: 600;
    line-height: 1.6; text-align: center;
  }
  .rpt-card-body { padding: 10px 12px; font-size: 13px; }
  .rpt-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 13px; }
  .rpt-th {
    border: 1px solid #a0aec0; padding: 5px 8px; background: #edf2f7;
    font-weight: 600; text-align: center; color: #2d3748; vertical-align: middle;
  }
  .rpt-td {
    border: 1px solid #a0aec0; padding: 5px 8px; text-align: center; vertical-align: middle; color: #1a202c;
  }
  .rpt-num { font-weight: 500; }
  .rpt-desc { text-align: left; font-size: 12px; color: #555; }
  .rpt-factor-title { font-size: 13px; font-weight: 600; margin: 8px 0 4px; color: #2d3748; }
  .rpt-overview {
    padding: 10px 14px; background: #f7fafc; border: 1px solid #e2e8f0;
    border-radius: 4px; font-size: 13px; line-height: 1.8; color: #2d3748;
  }
  .rpt-diagnosis-line { font-size: 13px; color: #333; margin: 6px 0; line-height: 1.7; }
  .rpt-label { font-weight: 600; display: inline-block; min-width: 52px; }
  .rpt-suggestion {
    padding: 12px 16px; background: #f0fff4; border: 1px solid #c6f6d5;
    border-radius: 4px; font-size: 13px; line-height: 1.8; color: #22543d;
    text-indent: 2em;
  }
  .rpt-sign-block { margin-top: 40px; text-align: right; font-size: 14px; line-height: 2.4; }
  .rpt-sign-line {
    display: inline-flex; align-items: flex-end; gap: 6px;
    border-bottom: 1px solid #4a5568; padding-bottom: 2px;
    min-width: 280px; height: 48px;
  }
  .rpt-sign-label { font-size: 14px; margin-bottom: 2px; color: #2d3748; }
  .rpt-sign-img { height: 40px; width: auto; object-fit: contain; background: transparent; }
  .rpt-date { margin-top: 8px; color: #4a5568; }
  .rpt-footer {
    margin-top: 20px; padding-top: 12px; border-top: 1px dashed #cbd5e0;
    font-size: 12px; color: #a0aec0; text-align: center; line-height: 1.6;
  }
</style></head><body>
  <div class="rpt-page">
    <div class="rpt-header">
      <div class="rpt-header-title">心理测评报告</div>
      <div class="rpt-header-meta">
        <div>智能测评组合</div>
        <div>测评日期：${escapeHtml(reportDate)}</div>
      </div>
    </div>
    <h1 class="rpt-title">智能测评报告</h1>

    <div class="rpt-section">
      <div class="rpt-section-title">基本信息</div>
      <div class="rpt-info-grid">
        <div class="rpt-info-item">
          <div class="rpt-info-label">测查项目</div>
          <div class="rpt-info-value">智能测评组合（共 ${results.length} 项）</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">测评日期</div>
          <div class="rpt-info-value">${escapeHtml(testDateTime)}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">测试地点</div>
          <div class="rpt-info-value">在线自评</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">总用时</div>
          <div class="rpt-info-value">${escapeHtml(formatDuration(totalDuration))}</div>
        </div>
      </div>
    </div>

    ${mostSevere ? `
    <div class="rpt-section">
      <div class="rpt-section-title">综合概览</div>
      <div class="rpt-overview">
        <p>本次共完成 <strong>${results.length}</strong> 项心理测评。其中，<span style="color:${mostSevereLevelColor};font-weight:600;">${escapeHtml(mostSevere.scaleName)}</span> 测评结果为<span style="color:${mostSevereLevelColor};font-weight:600;">「${escapeHtml(mostSevere.resultLevel)}」</span>，需重点关注。</p>
        <p style="margin-top:6px;text-indent:2em;">以下是各量表的详细测评结果与专业分析建议。本报告仅供参考，不能替代专业诊断。如有疑虑，建议前往正规医疗机构进行进一步评估。</p>
      </div>
    </div>` : ''}

    <div class="rpt-section">
      <div class="rpt-section-title">测评结果</div>
      ${scaleCardsHtml}
    </div>

    <div class="rpt-section">
      <div class="rpt-section-title">综合建议</div>
      <div class="rpt-suggestion">
        ${mostSevere ? `
          根据您的测评结果，<span style="color:${mostSevereLevelColor};font-weight:600;">${escapeHtml(mostSevere.scaleName)}</span> 提示的问题最为突出。建议您：
          <ol style="margin:6px 0 0 0;padding-left:24px;">
            <li>关注自身心理状态变化，如症状持续或加重，请及时寻求专业帮助。</li>
            <li>保持规律作息，适度运动，注意饮食均衡，维护身心健康。</li>
            <li>多与家人朋友沟通交流，寻求社会支持，避免独自承受压力。</li>
            <li>如需进一步诊断和治疗，请前往正规医院心理科或精神科就诊。</li>
          </ol>
        ` : `
          请参考各量表的详细建议，保持健康的生活方式，定期关注自身心理状态。
        `}
      </div>
    </div>

    <div class="rpt-sign-block">
      <div class="rpt-sign-line">
        <span class="rpt-sign-label">心理咨询师：</span>
        <span style="flex:1;"></span>
        <img src="${sigUrl}" class="rpt-sign-img" alt="签名" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" />
        <span class="rpt-sign-fallback" style="display:none;font-family:'Ma Shan Zheng','KaiTi','楷体',cursive;font-size:18px;font-weight:bold;color:#1a202c;">乐可</span>
      </div>
      <div class="rpt-date">报告日期：${escapeHtml(reportDate)}</div>
    </div>

    <div class="rpt-footer">
      本报告由系统自动生成，仅供参考，不作为诊断依据。<br/>
      如有心理困扰，请及时寻求专业心理咨询或医疗帮助。
    </div>
  </div>
</body></html>`;
  };

  const handlePrint = useCallback(() => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  }, []);

  const handleExportImage = useCallback(async () => {
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = (): void => {
      if (!iframe.contentDocument?.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: `智能测评报告_${reportDate}`,
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  }, [reportDate]);

  const handleBackHome = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleRetest = useCallback(() => {
    navigate('/smart-select');
  }, [navigate]);

  // 构造 ReportContent 需要的 record 对象
  const buildRecord = (result: SmartScaleResult): GetAssessmentResponse => {
    return {
      id: `smart-${result.scaleKey}`,
      scaleKey: result.scaleKey,
      scaleName: result.scaleName,
      userName: '自测者',
      gender: '',
      age: '',
      isAnonymous: true,
      answers: result.answers,
      totalScore: result.totalScore,
      factorScores: result.factorScores,
      resultLevel: result.resultLevel,
      resultDiagnosis: result.resultDiagnosis,
      resultSuggestion: result.resultSuggestion,
      symptomDescription: result.symptomDescription,
      reliability: null,
      durationMs: result.durationMs,
      education: '',
      maritalStatus: '',
      createdAt: now.toISOString(),
    };
  };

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

  if (error || results.length === 0) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-amber-500" />
          <p className="text-gray-600">{error || '暂无测评结果'}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={handleBackHome}
          >
            <Home className="mr-2 h-4 w-4" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
      {/* 顶部操作栏 */}
      <div
        data-print="hide"
        className="mb-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleBackHome}>
            <Home className="mr-1 h-4 w-4" />
            首页
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
            <Eye className="mr-1 h-4 w-4" />
            查看
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="mr-1 h-4 w-4" />
            打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <Download className="mr-1 h-4 w-4" />
            导出图片
          </Button>
          <Button
            size="sm"
            onClick={handleRetest}
            className="bg-[#2b6cb0] text-white hover:bg-[#235a90]"
          >
            重新测评
          </Button>
        </div>
      </div>

      {/* 报告单主体 */}
      <div
        ref={reportRef}
        className="task-report-body mx-auto bg-white shadow-lg print:shadow-none"
        style={{
          width: '100%',
          maxWidth: '800px',
          minHeight: '1132px',
          padding: '32px 40px',
          fontFamily: '"SimSun", "宋体", serif',
          color: '#1a1a1a',
        }}
      >
        {/* 顶部标题区 */}
        <div
          className="report-title-area mb-6 text-center"
          style={{
            borderBottom: '2px solid #1a1a1a',
            paddingBottom: '12px',
          }}
        >
          <h1
            style={{
              fontSize: '26px',
              fontWeight: 700,
              letterSpacing: '3px',
              marginBottom: '4px',
            }}
          >
            心理测评结果报告单
          </h1>
          <p
            style={{
              fontSize: '13px',
              color: '#555',
              letterSpacing: '2px',
            }}
          >
            PSYCHOLOGICAL ASSESSMENT REPORT
          </p>
        </div>

        {/* 个人信息区块 */}
        <div className="report-person-info mb-5">
          <h2
            style={{
              fontSize: '15px',
              fontWeight: 700,
              marginBottom: '6px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            【基本信息】
          </h2>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              tableLayout: 'fixed',
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    width: '18%',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  测查项目
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                  colSpan={3}
                >
                  智能测评组合（共 {results.length} 项）
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    width: '18%',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  测评日期
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  {testDateTime}
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  测试地点
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                  colSpan={2}
                >
                  在线自评
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  总用时
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                  colSpan={2}
                >
                  {formatDuration(totalDuration)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 综合概览 */}
        {mostSevere && (
          <div className="mb-5">
            <h2
              style={{
                fontSize: '15px',
                fontWeight: 700,
                marginBottom: '6px',
                paddingLeft: '8px',
                borderLeft: '4px solid #3182ce',
              }}
            >
              【综合概览】
            </h2>
            <div
              style={{
                border: '1px solid #ccc',
                borderRadius: '4px',
                padding: '10px 12px',
                backgroundColor: '#f9fafb',
                fontSize: '13px',
                lineHeight: '1.8',
              }}
            >
              <p>
                本次共完成 <strong>{results.length}</strong> 项心理测评。
                其中，
                <span
                  style={{
                    color: getLevelColor(mostSevere.resultLevel),
                    fontWeight: 600,
                  }}
                >
                  {mostSevere.scaleName}
                </span>
                测评结果为
                <span
                  style={{
                    color: getLevelColor(mostSevere.resultLevel),
                    fontWeight: 600,
                  }}
                >
                  「{mostSevere.resultLevel}」
                </span>
                ，需重点关注。
              </p>
              <p style={{ marginTop: '6px', textIndent: '2em' }}>
                以下是各量表的详细测评结果与专业分析建议。
                本报告仅供参考，不能替代专业诊断。如有疑虑，建议前往正规医疗机构进行进一步评估。
              </p>
            </div>
          </div>
        )}

        {/* 测评结果区块 */}
        <div className="mb-5 report-result-section">
          <h2
            className="report-result-title"
            style={{
              fontSize: '15px',
              fontWeight: 700,
              marginBottom: '8px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            【测评结果】
          </h2>

          <div
            className="scale-cards-container"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            {sortedResults.map((result: SmartScaleResult, index: number) => {
              const scale = scales[result.scaleKey] as ScaleConfig | undefined;
              if (!scale) return null;

              const record = buildRecord(result);
              const levelColor = getLevelColor(result.resultLevel);

              return (
                <div
                  key={result.scaleKey}
                  className="report-scale-card"
                  style={{
                    border: '1px solid #888',
                    backgroundColor: '#fff',
                  }}
                >
                  {/* 量表标题行 */}
                  <div
                    className="report-scale-header"
                    style={{
                      padding: '6px 10px',
                      backgroundColor: '#eef3f9',
                      borderBottom: '1px solid #888',
                      fontSize: '14px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        display: 'block',
                        width: '22px',
                        height: '22px',
                        lineHeight: '22px',
                        textAlign: 'center',
                        borderRadius: '50%',
                        backgroundColor: '#3182ce',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {index + 1}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        minWidth: 0,
                        lineHeight: 1.4,
                        wordBreak: 'keep-all',
                      }}
                    >
                      {result.scaleName}
                    </span>
                    <span
                      style={{
                        marginLeft: 'auto',
                        padding: '2px 8px',
                        borderRadius: '3px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#fff',
                        backgroundColor: levelColor,
                        lineHeight: '18px',
                        display: 'inline-block',
                        textAlign: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {result.resultLevel}
                    </span>
                  </div>

                  {/* 量表内容 */}
                  <div style={{ padding: '10px', fontSize: '13px' }}>
                    <ReportContent
                      scaleKey={result.scaleKey}
                      scale={scale}
                      record={record}
                      showReliability={false}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 综合建议 */}
        <div className="mb-5">
          <h2
            style={{
              fontSize: '15px',
              fontWeight: 700,
              marginBottom: '6px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            【综合建议】
          </h2>
          <div
            style={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '10px 12px',
              fontSize: '13px',
              lineHeight: '1.8',
            }}
          >
            {mostSevere ? (
              <>
                <p style={{ textIndent: '2em' }}>
                  根据您的测评结果，
                  <span
                    style={{
                      color: getLevelColor(mostSevere.resultLevel),
                      fontWeight: 600,
                    }}
                  >
                    {mostSevere.scaleName}
                  </span>
                  提示的问题最为突出。建议您：
                </p>
                <ol style={{ margin: '6px 0 0 0', paddingLeft: '24px' }}>
                  <li>
                    关注自身心理状态变化，如症状持续或加重，请及时寻求专业帮助。
                  </li>
                  <li>
                    保持规律作息，适度运动，注意饮食均衡，维护身心健康。
                  </li>
                  <li>
                    多与家人朋友沟通交流，寻求社会支持，避免独自承受压力。
                  </li>
                  <li>
                    如需进一步诊断和治疗，请前往正规医院心理科或精神科就诊。
                  </li>
                </ol>
              </>
            ) : (
              <p style={{ textIndent: '2em' }}>
                请参考各量表的详细建议，保持健康的生活方式，定期关注自身心理状态。
              </p>
            )}
          </div>
        </div>

        {/* 签名区 */}
        <div
          style={{
            marginTop: '48px',
            paddingBottom: '24px',
            textAlign: 'right',
            fontSize: '14px',
            lineHeight: '2.2',
          }}
        >
          <p style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', margin: 0 }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'flex-end',
              gap: '8px',
              borderBottom: '1px solid #333',
              paddingBottom: '4px',
              minWidth: '300px',
              height: '52px',
            }}>
              <span style={{ lineHeight: 1.2, marginBottom: '4px', whiteSpace: 'nowrap' }}>心理咨询师：</span>
              <span style={{ flex: 1, minHeight: '40px' }} />
               <div style={{ height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                 {sigError ? (
                   <span style={{ fontFamily: "'Ma Shan Zheng', 'KaiTi', '楷体', cursive", fontSize: '22px', fontWeight: 'bold', color: '#1a202c' }}>乐可</span>
                 ) : (
                   <Image
                     src={getDoctorSignature('乐可')}
                     alt="签名"
                     style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                     onError={() => setSigError(true)}
                   />
                 )}
               </div>
             </span>
           </p>
           <p style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', margin: '16px 0 0 0' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'flex-end',
              gap: '8px',
              borderBottom: '1px solid #333',
              paddingBottom: '4px',
              minWidth: '300px',
              height: '52px',
            }}>
              <span style={{ lineHeight: 1.2, marginBottom: '4px', whiteSpace: 'nowrap' }}>评定者：</span>
              <span style={{ flex: 1, minHeight: '40px' }} />
               <div style={{ height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                 {sigError ? (
                   <span style={{ fontFamily: "'Ma Shan Zheng', 'KaiTi', '楷体', cursive", fontSize: '22px', fontWeight: 'bold', color: '#1a202c' }}>乐可</span>
                 ) : (
                   <Image
                     src={getDoctorSignature('乐可')}
                     alt="签名"
                     style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                     onError={() => setSigError(true)}
                   />
                 )}
               </div>
             </span>
           </p>
           <p style={{ marginTop: '12px' }}>报告日期：{reportDate}</p>
        </div>

        {/* 免责声明 */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px dashed #ccc',
            fontSize: '12px',
            color: '#888',
            textAlign: 'center',
            lineHeight: '1.6',
          }}
        >
          本报告由系统自动生成，仅供参考，不作为诊断依据。
          如有心理困扰，请及时寻求专业心理咨询或医疗帮助。
        </div>
      </div>

      {/* 打印样式 */}
      <style>{`
        @media print {
          body {
            background: #fff !important;
          }
          [data-print="hide"] {
            display: none !important;
          }
          .task-report-body {
            box-shadow: none !important;
            border: none !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .report-scale-card {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
      `}</style>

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

export default SmartReportPage;
