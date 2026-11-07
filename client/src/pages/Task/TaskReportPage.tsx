import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import {
  useParams,
  useSearchParams,
  useNavigate,
} from 'react-router-dom';
import {
  Home,
  Loader2,
  Printer,
  Download,
  AlertTriangle,
  Eye,
  X,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import { getAssessment, getPublicTask, getPublicSettings } from '@client/src/api/index';
import { calculateScore } from '@client/src/utils/scoring';
import { generateReportNo } from '@client/src/utils/reportExport';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import type {
  AssessmentTask,
  GetAssessmentResponse,
  PublicSettingsResponse,
} from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const formatDateTime = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const sec = String(d.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
};

const getLevelColor = (level: string): string => {
  if (level.includes('阴性') || level.includes('无') || level.includes('正常') || level.includes('良好') || level.includes('筛查阴性')) {
    return '#28a745';
  }
  if (level.includes('轻度') || level.includes('中等') || level.includes('中度') || level.includes('可能') || level.includes('临界')) {
    return '#f0a020';
  }
  if (level.includes('重度') || level.includes('严重') || level.includes('阳性') || level.includes('高') || level.includes('极重')) {
    return '#dc3545';
  }
  return '#3182ce';
};

const getLevelSeverityRank = (level: string): number => {
  if (level.includes('重度') || level.includes('严重') || level.includes('极重')) return 4;
  if (level.includes('中度') || level.includes('阳性')) return 3;
  if (level.includes('轻度') || level.includes('中等') || level.includes('可能') || level.includes('临界')) return 2;
  return 1;
};

const formatDuration = (ms: number): string => {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}秒`;
  const min = Math.floor(sec / 60);
  const remainSec = sec % 60;
  return `${min}分${remainSec}秒`;
};

const TaskReportPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  const pk = searchParams.get('pk') || '';
  const idsParam = searchParams.get('ids') || '';
  const assessmentIds = idsParam ? idsParam.split(',').filter(Boolean) : [];

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<AssessmentTask | null>(null);
  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const { isLoggedIn } = useUserAuth();
  const { profile } = useDoctorProfile();
  const userToken = typeof window !== 'undefined' ? localStorage.getItem('user_token') || '' : '';
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [requireLogin, setRequireLogin] = useState(false);

  // 二次校验：强制登录模式下未登录则不展示报告内容
  useEffect(() => {
    let cancelled = false;
    getPublicSettings()
      .then((s: PublicSettingsResponse) => {
        if (cancelled) return;
        setRequireLogin(s.requireLogin === true);
      })
      .catch(() => {
        if (cancelled) return;
        setRequireLogin(false);
      })
      .finally(() => {
        if (!cancelled) setSettingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (assessmentIds.length === 0 || !taskId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const taskPromise = getPublicTask(taskId, userToken || undefined).catch((err: unknown) => {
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

  // 估算每个量表卡片的打印高度（相对单位，用于排序）
  // SCL-90/EPQ有大表/大图表→高；通用量表+诊断+判断标准→中；短量表→低
  const estimateCardHeight = (record: GetAssessmentResponse): number => {
    const scale = scales[record.scaleKey] as ScaleConfig | undefined;
    if (scale?.specialReport === 'scl90') return 800; // SCL-90大表最高
    if (scale?.specialReport === 'epq') return 450;   // EPQ含E-N图
    // 通用量表：标题栏+总分表+诊断+判断标准+完成时间 ≈ 160-220
    const hasDiagnosis = record.resultDiagnosis ? 60 : 0;
    return 160 + hasDiagnosis;
  };

  // 按卡片预估高度排序：短卡在前，长卡在后，更易填满页面减少空白
  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => estimateCardHeight(a) - estimateCardHeight(b));
  }, [records]);

  const userName = records[0]?.userName || '';
  const gender = records[0]?.gender || '';
  const age = records[0]?.age || '';
  const testDateTime = records.length > 0 ? formatDateTime(records[0].createdAt) : '';

  // 找出最严重的量表，用于综合建议
  const mostSevere = records.reduce<GetAssessmentResponse | null>((prev, curr) => {
    if (!prev) return curr;
    return getLevelSeverityRank(curr.resultLevel) > getLevelSeverityRank(prev.resultLevel) ? curr : prev;
  }, null);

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
    const sigUrl = getSignatureByName(profile.name || '乐可', 'doctor');

    const scaleCardsHtml = records.map((record, index) => {
      const scale = scales[record.scaleKey] as ScaleConfig | undefined;
      const levelColor = getLevelColor(record.resultLevel);
      const scaleName = scale?.name || record.scaleName;
      const totalScore = record.totalScore ?? 0;
      const maxScore = scale?.scoreRule?.maxScore
        ?? (scale?.questions?.length ?? 0) * Math.max((typeof scale?.optionType === 'number' ? scale.optionType : 2) - 1, 1);

      const factorScores = record.factorScores || {};
      const factorEntries = scale?.factors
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
          displayFactorEntries.push([name, scale?.factors?.[name] ?? null]);
          seen.add(name);
        }
      }

      const factorRowsHtml = hasFactors
        ? displayFactorEntries.slice(0, 8).map(([name, f]) => {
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
            <span class="rpt-card-name">${escapeHtml(scaleName)}</span>
            <span class="rpt-card-level" style="background-color:${levelColor};">${escapeHtml(record.resultLevel)}</span>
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
                  <td class="rpt-td rpt-num" style="font-weight:600;color:${levelColor};">${escapeHtml(record.resultLevel)}</td>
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
            ${record.resultDiagnosis ? `
              <div class="rpt-diagnosis-line"><span class="rpt-label">结论：</span>${escapeHtml(record.resultDiagnosis)}</div>` : ''}
            <div class="rpt-finish-time">完成时间：${escapeHtml(formatDateTime(record.createdAt))}</div>
          </div>
        </div>`;
    }).join('');

    const mostSevereLevelColor = mostSevere ? getLevelColor(mostSevere.resultLevel) : '#3182ce';
    const suggestion = mostSevere?.resultSuggestion || records[0]?.resultSuggestion || '本次测评结果整体良好，建议保持规律作息，维持良好的心态，定期关注自身心理状态。';
    const totalScales = task?.scaleKeys?.length ?? 0;
    const completionRate = totalScales > 0
      ? `${records.length}/${totalScales}`
      : '-';
    const displayName = userName || (records[0]?.isAnonymous ? '匿名' : '-');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>心理测评综合报告</title>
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
  .rpt-section { margin-bottom: 18px; }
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
  .rpt-info-item:nth-child(3n) .rpt-info-label,
  .rpt-info-item:nth-child(3n) .rpt-info-value { border-right: none; }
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
  .rpt-diagnosis-line { font-size: 13px; color: #333; margin: 6px 0; line-height: 1.7; }
  .rpt-label { font-weight: 600; display: inline-block; min-width: 52px; }
  .rpt-finish-time { font-size: 12px; color: #888; margin: 4px 0 2px; text-align: right; }
  .rpt-suggestion {
    padding: 12px 16px; background: #f0fff4; border: 1px solid #c6f6d5;
    border-radius: 4px; font-size: 13px; line-height: 1.8; color: #22543d;
    text-indent: 2em;
  }
  .rpt-suggestion-note { color: #c53030; font-weight: 600; display: block; margin-top: 6px; text-indent: 0; }
  .rpt-sign-block { margin-top: 40px; text-align: right; font-size: 14px; line-height: 2.4; }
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
    margin-top: 20px; padding-top: 12px; border-top: 1px dashed #cbd5e0;
    font-size: 12px; color: #a0aec0; text-align: center; line-height: 1.6;
  }
</style></head><body>
  <div class="rpt-page">
    <div class="rpt-header">
      <div class="rpt-header-title">心理测评报告</div>
      <div class="rpt-header-meta">
        <div>${escapeHtml(task?.name || '综合测评')}</div>
        <div>测评日期：${escapeHtml(testDateTime)}</div>
      </div>
    </div>
    <h1 class="rpt-title">任务完成报告</h1>

    <div class="rpt-section">
      <div class="rpt-section-title">基本信息</div>
      <div class="rpt-info-grid">
        <div class="rpt-info-item">
          <div class="rpt-info-label">姓名</div>
          <div class="rpt-info-value">${escapeHtml(displayName)}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">性别</div>
          <div class="rpt-info-value">${escapeHtml(gender || '-')}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">年龄</div>
          <div class="rpt-info-value">${escapeHtml(age ? age + '岁' : '-')}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">任务名称</div>
          <div class="rpt-info-value">${escapeHtml(task?.name || '-')}</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">量表数量</div>
          <div class="rpt-info-value">${records.length} 项</div>
        </div>
        <div class="rpt-info-item">
          <div class="rpt-info-label">完成率</div>
          <div class="rpt-info-value">${escapeHtml(completionRate)}</div>
        </div>
      </div>
    </div>

    <div class="rpt-section">
      <div class="rpt-section-title">测评结果</div>
      ${scaleCardsHtml}
    </div>

    <div class="rpt-section">
      <div class="rpt-section-title">综合建议</div>
      <div class="rpt-suggestion">
        ${escapeHtml(suggestion)}
        <span class="rpt-suggestion-note">注：本测评结果仅供心理评估参考，不能替代专业精神科诊断。如有需要请及时前往正规医院心理科/精神科就诊，或寻求专业心理咨询师的帮助。</span>
      </div>
    </div>

    <div class="rpt-sign-block">
      <div class="rpt-sign-line">
        <span class="rpt-sign-label">主试人：</span>
        <span style="flex:1;"></span>
        <img src="${sigUrl}" class="rpt-sign-img" alt="签名" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" />
        <span class="rpt-sign-fallback" style="display:none;font-family:'Ma Shan Zheng','KaiTi','楷体',cursive;font-size:18px;font-weight:bold;color:#1a202c;">乐可</span>
      </div>
      <div class="rpt-date">报告日期：${escapeHtml(formatDateTime(new Date().toISOString()))}</div>
    </div>

    <div class="rpt-footer">
      说明：本报告由心理测评系统自动生成，所有测评结果均基于受测者的自我报告。<br/>
      测评结果仅供临床参考，不作为诊断依据。心理诊断应由专业精神科医生结合面谈和临床观察综合判断。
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
    setExporting(true);
    try {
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

      await new Promise<void>((resolve) => {
        const doExport = (): void => {
          if (!iframe.contentDocument?.body) { resolve(); return; }
          const body = iframe.contentDocument.body;
          import('@client/src/utils/export-a4-image')
            .then(({ exportA4PagedImages }) => {
              return exportA4PagedImages(body, {
                fileName: `心理测评综合报告_${userName || '匿名'}_${testDateTime}`,
              });
            })
            .then(() => { resolve(); })
            .catch(() => { resolve(); });
        };
        iframe.onload = () => { setTimeout(doExport, 300); };
        setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
      });

      document.body.removeChild(iframe);
    } catch {
      // 错误已在工具函数内打日志
    } finally {
      setExporting(false);
    }
  }, [userName, testDateTime]);

  const [viewMode, setViewMode] = useState(false);
  const [sigError, setSigError] = useState(false);

  // 设置加载中：显示 loading 而非报告内容
  if (settingsLoading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  // 强制登录 + 未登录：展示登录提示页，阻止查看报告
  if (requireLogin && !isLoggedIn) {
    const redirectPath = `/task/${taskId || ''}/report${window.location.search}`;
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm sm:p-12">
          <div
            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: '#ebf4ff' }}
          >
            <AlertTriangle className="h-7 w-7" style={{ color: '#3182ce' }} />
          </div>
          <h1 className="mb-2 text-xl font-bold text-gray-800">请先登录后查看报告</h1>
          <p className="mb-8 text-[15px] text-gray-500 leading-relaxed">
            该任务报告需要登录后才能查看，请先登录账号。
          </p>
          <Button
            className="h-11 bg-[#3182ce] px-6 font-medium hover:bg-[#2c5282]"
            onClick={() => {
              navigate(`/user/login?redirect=${encodeURIComponent(redirectPath)}`, {
                state: { redirect: redirectPath },
              });
            }}
          >
            去登录
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3182ce' }} />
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

  const reportNo = generateReportNo();

  return (
    <div className="min-h-screen py-6 px-4" style={{ backgroundColor: '#e8e8e8' }}>
      {/* 操作栏 */}
      <div className="mx-auto mb-4 flex justify-end gap-2 print:hidden" style={{ maxWidth: '800px' }}>
        <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
          <Eye className="h-4 w-4 mr-1" />
          查看
        </Button>
        <Button variant="outline" size="sm" onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-1" />
          打印
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportImage} disabled={exporting}>
          <Download className="h-4 w-4 mr-1" />
          {exporting ? '导出中...' : '导出图片'}
        </Button>
        <Button variant="outline" size="sm" onClick={() => navigate('/')}>
          <Home className="h-4 w-4 mr-1" />
          返回首页
        </Button>
      </div>

      {/* 打印样式注入 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 20mm 15mm 18mm 15mm;
            @top-center {
              content: "心理测评助手 · 综合报告";
              font-size: 10pt;
              color: #666;
              font-family: "SimSun", "宋体", serif;
              border-bottom: 1px solid #ccc;
              padding-bottom: 4mm;
            }
            @bottom-center {
              content: "第 " counter(page) " 页 / 共 " counter(pages) " 页";
              font-size: 9pt;
              color: #666;
              font-family: "SimSun", "宋体", serif;
            }
          }
          @page :first {
            @top-center { content: ""; }
            margin-top: 12mm;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: #fff !important;
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          /* 重置所有祖先容器 */
          #root, #root > div, #root > div > div,
          .min-h-screen, .flex.flex-col, main.flex-1 {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
            min-height: auto !important;
            height: auto !important;
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            flex: none !important;
          }
          /* 隐藏操作按钮、导航 */
          .print\:hidden,
          header, nav, footer, aside,
          [data-print="hide"] {
            display: none !important;
          }
           /* ===== 核心：直接打印真实DOM ===== */
           .task-report-body {
             box-shadow: none !important;
             border: none !important;
             width: 100% !important;
             max-width: 100% !important;
             margin: 0 !important;
             padding: 0 !important;
             min-height: auto !important;
             background: #fff !important;
             font-family: "SimSun", "宋体", serif !important;
             color: #1a1a1a !important;
             font-size: 12pt;
             line-height: 1.6;
           }
           /* 打印态可见性工具类 */
           .screen-only { display: none !important; }
           .print-only { display: inline-block !important; }
           /* ===== JS物理分页：重置浏览器自动分页，让JS控制 ===== */
           .task-report-body, .task-report-body * {
             page-break-before: auto !important;
             page-break-after: auto !important;
             page-break-inside: auto !important;
             break-before: auto !important;
             break-after: auto !important;
             break-inside: auto !important;
             orphans: 1 !important;
             widows: 1 !important;
             box-decoration-break: slice !important;
             -webkit-box-decoration-break: slice !important;
           }
           /* 表格行：允许切断（大表必须切行） */
           .task-report-body tr {
             page-break-inside: auto !important;
             break-inside: auto !important;
           }
           .task-report-body thead {
             display: table-header-group !important;
           }
           /* 图片/画布/图表：不切 */
           .task-report-body canvas,
           .task-report-body img,
           .task-report-body svg {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
             max-width: 100% !important;
           }
           /* 表格文字缩小以适配 */
           .task-report-body table {
             font-size: 11pt !important;
             width: 100% !important;
             table-layout: fixed !important;
           }
           .task-report-body table th,
           .task-report-body table td {
             padding: 4px 8px !important;
             word-break: break-all !important;
           }
           /* 打印时隐藏屏幕版页码（由@page页脚接管） */
           .task-report-body .print-page-indicator {
             display: none !important;
           }
           /* JS插入的分页符 */
           .js-page-break {
             page-break-before: always !important;
             break-before: page !important;
             height: 0 !important;
             line-height: 0 !important;
             font-size: 0 !important;
             display: block !important;
             width: 100% !important;
           }
          /* 打印行内分页符 */
          .print-row-break {
            page-break-before: always !important;
            break-before: page !important;
            height: 0 !important;
            line-height: 0 !important;
            font-size: 0 !important;
            display: block !important;
            width: 100% !important;
          }
          /* 强制重置阴影 */
          .shadow-lg, .shadow-sm {
            box-shadow: none !important;
          }
        }
        /* 导出图片时（通过 for-export class 触发）：隐藏名字显示横线 */
        .task-report-body.for-export .signature-name {
          display: none !important;
        }
        .task-report-body.for-export .signature-line {
          display: inline-block !important;
        }
         /* for-export 导出图片时签名横线（打印态同样适用，已由上面 .print-only 处理） */
       /* 屏幕态默认可见性 */
       .screen-only { display: inline; }
       .print-only { display: none; }
     `}</style>

      {/* 报告单主体 — A4 风格 */}
      <div
        ref={reportRef}
        className="task-report-body mx-auto bg-white shadow-lg print:shadow-none"
        style={{
          width: '100%',
          maxWidth: '800px',
          minHeight: '1132px',
          padding: '48px 56px',
          fontFamily: '"SimSun", "宋体", serif',
          color: '#1a1a1a',
        }}
      >
        {/* 顶部标题区 */}
         <div
            className="report-title-area text-center mb-8"
            style={{
              borderBottom: '2px solid #1a1a1a',
              paddingBottom: '16px',
              textAlign: 'center',
            }}
          >
            <h1 style={{
              fontSize: '28px',
              fontWeight: 700,
              letterSpacing: '4px',
              marginBottom: '4px',
              textAlign: 'center',
            }}>
              心理测评结果报告单
            </h1>
            <p style={{
              fontSize: '14px',
              color: '#555',
              letterSpacing: '2px',
              textAlign: 'center',
            }}>
              PSYCHOLOGICAL ASSESSMENT REPORT
            </p>
           <div className="flex justify-between mt-3 print-page-indicator" style={{ fontSize: '13px', color: '#333' }}>
             <span>报告编号：{reportNo}</span>
             <span>第 1 页 / 共 1 页</span>
           </div>
         </div>

        {/* 个人信息区块 */}
        <div className="report-person-info mb-6">
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #3182ce',
          }}>
            【个人信息】
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', tableLayout: 'fixed' }}>
             <tbody>
               <tr>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '14%', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>姓名</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '19%', textAlign: 'center', verticalAlign: 'middle' }}>{userName || '-'}</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '14%', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>性别</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '19%', textAlign: 'center', verticalAlign: 'middle' }}>{gender || '-'}</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '14%', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>年龄</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '20%', textAlign: 'center', verticalAlign: 'middle' }}>{age ? `${age}岁` : '-'}</td>
               </tr>
                <tr>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>测查项目</td>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={3}>
                    {task?.name || '心理测评综合'}（共 {records.length} 项）
                  </td>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>测评日期</td>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }}>{testDateTime || '-'}</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>测试地点</td>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={2}>在线自评</td>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>报告编号</td>
                  <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={2}>{reportNo}</td>
                </tr>
              </tbody>
            </table>
         </div>

          {/* 测评结果区块 */}
         <div className="mb-6 report-result-section">
           <h2 className="report-result-title" style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #3182ce',
          }}>
            【测评结果】
          </h2>

             {sortedRecords.length === 0 ? (
             <p className="text-gray-500 text-center py-8">暂无测评记录</p>
           ) : (
             <div className="scale-cards-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
               {sortedRecords.map((record, index) => {
                const scale = scales[record.scaleKey] as ScaleConfig | undefined;
                const levelColor = getLevelColor(record.resultLevel);
                const scaleName = scale?.name || record.scaleName;
                const totalScore = record.totalScore ?? 0;
                const scl90Special = scale?.specialReport === 'scl90';
                const epqSpecial = scale?.specialReport === 'epq';

                // EPQ 四维度数据
                let epqData: { raw: Record<string, number>; t: Record<string, number>; temperament: string } | null = null;
                if (epqSpecial && scale?.scoring && record.answers && record.answers.length > 0) {
                  const answers = record.answers;
                  const scoring = scale.scoring;
                  const keys = ['P', 'E', 'N', 'L'] as const;
                  const raw: Record<string, number> = {};
                  for (const k of keys) {
                    const sf = scoring[k];
                    if (!sf) continue;
                    let s = 0;
                    for (const idx of sf.positive) {
                      if (answers[idx] === 1) s += 1;
                    }
                    for (const idx of sf.reverse) {
                      if (answers[idx] === 0) s += 1;
                    }
                    raw[k] = s;
                  }
                  const t: Record<string, number> = {};
                  const fs = record.factorScores || {};
                  for (const k of keys) {
                    if (typeof fs[k] === 'number') t[k] = fs[k];
                  }
                  let temperament = '';
                  if (typeof t.E === 'number' && typeof t.N === 'number') {
                    if (t.E > 50 && t.N > 50) temperament = '胆汁质（外向不稳定）';
                    else if (t.E > 50 && t.N <= 50) temperament = '多血质（外向稳定）';
                    else if (t.E <= 50 && t.N > 50) temperament = '抑郁质（内向不稳定）';
                    else temperament = '粘液质（内向稳定）';
                  }
                  epqData = { raw, t, temperament };
                }

                // 计算 SCL-90 汇总
                let scl90Summary: { totalAvg: number; positiveItems: number; positiveSymptomAvg: number } | null = null;
                if (scl90Special && record.answers && record.answers.length > 0) {
                  const total = record.answers.reduce((s: number, v: number) => s + v, 0);
                  const totalAvg = total / 90;
                  const positiveItems = record.answers.filter((s: number) => s >= 2).length;
                  const positiveSum = record.answers
                    .filter((s: number) => s >= 2)
                    .reduce((s: number, v: number) => s + v, 0);
                  const positiveSymptomAvg = positiveItems > 0 ? positiveSum / positiveItems : 0;
                  scl90Summary = { totalAvg, positiveItems, positiveSymptomAvg };
                }

                // 因子分
                const factorScores = record.factorScores || {};
                const factorEntries = scale?.factors
                  ? Object.entries(scale.factors).filter(([, f]: [string, { index?: number[]; desc?: string }]) =>
                      Array.isArray(f.index) && f.index.length > 0
                    )
                  : [];
                const computedFactorNames = Object.keys(factorScores || {}).filter(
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
                    displayFactorEntries.push([name, scale?.factors?.[name] ?? null]);
                    seen.add(name);
                  }
                }

                // 计算判断标准文字
                const levels = scale?.scoreRule.levels ?? [];
                const judgmentStandard = levels.length > 0
                  ? levels.map((l: { min?: number; max?: number; level: string }) =>
                      `${l.min ?? 0}-${l.max ?? ''}分：${l.level}`
                    ).join('；')
                  : '';

                return (
                  <div
                    key={record.id}
                    className="report-scale-card"
                    style={{
                      border: '1px solid #888',
                    }}
                  >
                    {/* 量表标题行 */}
                    <div className="report-scale-header" style={{
                      padding: '10px 14px',
                      backgroundColor: '#eef3f9',
                      borderBottom: '1px solid #888',
                      fontSize: '15px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}>
                      <span style={{
                         display: 'inline-flex',
                         width: '24px',
                         height: '24px',
                         lineHeight: '24px',
                         textAlign: 'center',
                         borderRadius: '50%',
                         backgroundColor: '#3182ce',
                         color: '#fff',
                         fontSize: '13px',
                         fontWeight: 700,
                         flexShrink: 0,
                         alignItems: 'center',
                         justifyContent: 'center',
                      }}>
                        {index + 1}
                      </span>
                      <span style={{
                        flex: '1 1 auto',
                        minWidth: 0,
                        lineHeight: 1.4,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        fontWeight: 700,
                      }}>
                        {scaleName}
                      </span>
                      <span style={{
                         flexShrink: 0,
                         padding: '4px 12px',
                         borderRadius: '14px',
                         fontSize: '13px',
                         fontWeight: 600,
                         color: '#fff',
                         backgroundColor: levelColor,
                         lineHeight: '20px',
                         whiteSpace: 'nowrap',
                         textAlign: 'center',
                         display: 'inline-block',
                      }}>
                        {record.resultLevel}
                      </span>
                    </div>

                    <div style={{ padding: '10px 12px', fontSize: '14px' }}>
                       {epqSpecial && epqData ? (
                          <>
                            {/* EPQ 气质类型 */}
                            {epqData.temperament && (
                              <div style={{ marginBottom: '8px', fontSize: '15px', fontWeight: 600, color: '#3182ce', textAlign: 'center' }}>
                                气质类型：{epqData.temperament}
                              </div>
                            )}
                            {/* E-N 人格剖面图 */}
                            {typeof epqData.t.E === 'number' && typeof epqData.t.N === 'number' && (
                              <div style={{ margin: '8px 0' }}>
                                <div style={{ fontSize: '13px', fontWeight: 600, textAlign: 'center', marginBottom: '4px' }}>
                                  E-N 人格剖面图
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                  <svg
                                    viewBox="0 0 320 320"
                                    style={{ width: '100%', maxWidth: '280px', height: 'auto', display: 'block', margin: '0 auto' }}
                                    preserveAspectRatio="xMidYMid meet"
                                  >
                                    {(() => {
                                      const left = 40;
                                      const top = 20;
                                      const w = 260;
                                      const h = 260;
                                      const eT = Math.max(0, Math.min(100, epqData.t.E));
                                      const nT = Math.max(0, Math.min(100, epqData.t.N));
                                      const px = left + (eT / 100) * w;
                                      const py = top + h - (nT / 100) * h;
                                      const ticks = [0, 38.5, 50, 61.5, 100];
                                      return (
                                        <>
                                          <rect x={left + w / 2} y={top} width={w / 2} height={h / 2} fill="#fff4e6" />
                                          <rect x={left} y={top} width={w / 2} height={h / 2} fill="#f0edf4" />
                                          <rect x={left + w / 2} y={top + h / 2} width={w / 2} height={h / 2} fill="#e8f5e9" />
                                          <rect x={left} y={top + h / 2} width={w / 2} height={h / 2} fill="#e3f2fd" />
                                          <rect x={left} y={top} width={w} height={h} fill="none" stroke="#333" strokeWidth="1" />
                                          {ticks.map((t) => {
                                            const x = left + (t / 100) * w;
                                            const isMid = t === 50;
                                            const isSd = t === 38.5 || t === 61.5;
                                            return (
                                              <line
                                                key={`xt-${t}`}
                                                x1={x}
                                                y1={top}
                                                x2={x}
                                                y2={top + h}
                                                stroke={isMid ? '#333' : isSd ? '#999' : '#ccc'}
                                                strokeWidth={isMid ? 1.2 : 0.8}
                                                strokeDasharray={isMid ? '4,3' : isSd ? '2,3' : 'none'}
                                              />
                                            );
                                          })}
                                          {ticks.map((t) => {
                                            const y = top + h - (t / 100) * h;
                                            const isMid = t === 50;
                                            const isSd = t === 38.5 || t === 61.5;
                                            return (
                                              <line
                                                key={`yt-${t}`}
                                                x1={left}
                                                y1={y}
                                                x2={left + w}
                                                y2={y}
                                                stroke={isMid ? '#333' : isSd ? '#999' : '#ccc'}
                                                strokeWidth={isMid ? 1.2 : 0.8}
                                                strokeDasharray={isMid ? '4,3' : isSd ? '2,3' : 'none'}
                                              />
                                            );
                                          })}
                                          {/* X 轴标签 */}
                                          <text x={left} y={top + h + 14} fontSize="10" textAnchor="middle" fill="#666">0</text>
                                          <text x={left + w / 2} y={top + h + 14} fontSize="10" textAnchor="middle" fill="#333">E 50</text>
                                          <text x={left + w} y={top + h + 14} fontSize="10" textAnchor="middle" fill="#666">100</text>
                                          {/* Y 轴标签 */}
                                          <text x={left - 6} y={top + 4} fontSize="10" textAnchor="end" fill="#666">100</text>
                                          <text x={left - 6} y={top + h / 2 + 4} fontSize="10" textAnchor="end" fill="#333">N 50</text>
                                          <text x={left - 6} y={top + h + 4} fontSize="10" textAnchor="end" fill="#666">0</text>
                                          {/* 数据点 */}
                                          <circle cx={px} cy={py} r="6" fill="#dc3545" stroke="#fff" strokeWidth="2" />
                                          {/* 四象限标注 */}
                                          <text x={left + w * 0.75} y={top + 14} fontSize="9" textAnchor="middle" fill="#999">胆汁质</text>
                                          <text x={left + w * 0.25} y={top + 14} fontSize="9" textAnchor="middle" fill="#999">抑郁质</text>
                                          <text x={left + w * 0.75} y={top + h - 4} fontSize="9" textAnchor="middle" fill="#999">多血质</text>
                                          <text x={left + w * 0.25} y={top + h - 4} fontSize="9" textAnchor="middle" fill="#999">粘液质</text>
                                        </>
                                      );
                                    })()}
                                  </svg>
                                </div>
                              </div>
                            )}
                            {/* EPQ 四维度结果表 */}
                             <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', tableLayout: 'fixed' }}>
                              <thead>
                                <tr style={{ backgroundColor: '#f0f0f0' }}>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '30%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>维度</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '18%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>原始分</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '22%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>标准分(T)</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>水平</th>
                                </tr>
                              </thead>
                              <tbody>
                                {[
                                  { key: 'P', name: 'P 精神质' },
                                  { key: 'E', name: 'E 内外向' },
                                  { key: 'N', name: 'N 神经质' },
                                  { key: 'L', name: 'L 掩饰性' },
                                ].map(({ key, name }) => {
                                  const raw = epqData.raw[key] ?? 0;
                                  const tScore = epqData.t[key];
                                  let level = '-';
                                  let color = '#333';
                                  if (typeof tScore === 'number') {
                                    if (tScore >= 61.5) { level = key === 'E' ? '偏外向' : key === 'N' ? '情绪不稳定' : key === 'P' ? '偏高' : '掩饰性高'; color = '#dc3545'; }
                                    else if (tScore <= 38.5) { level = key === 'E' ? '偏内向' : key === 'N' ? '情绪稳定' : key === 'P' ? '偏低' : '掩饰性低'; color = '#28a745'; }
                                    else { level = '中间型'; color = '#555'; }
                                  }
                                  return (
                                    <tr key={key}>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', textAlign: 'center', verticalAlign: 'middle' }}>{name}</td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px' }}>{raw}</td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px', fontWeight: 600 }}>
                                        {typeof tScore === 'number' ? tScore.toFixed(1) : '-'}
                                      </td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px', fontWeight: 600, color }}>{level}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                         </>
                       ) : scl90Special && scl90Summary ? (
                         <>
                           {/* SCL-90 汇总指标 */}
                           <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', tableLayout: 'fixed' }}>
                             <tbody>
                               <tr>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '16.66%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>总分</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '16.67%', textAlign: 'center', verticalAlign: 'middle' }}>{totalScore}</td>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '16.67%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>总均分</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '16.67%', textAlign: 'center', verticalAlign: 'middle' }}>{scl90Summary.totalAvg.toFixed(2)}</td>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '16.67%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>阳性项目数</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '16.66%', textAlign: 'center', verticalAlign: 'middle' }}>{scl90Summary.positiveItems}</td>
                               </tr>
                               <tr>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>阴性项目数</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle' }}>{90 - scl90Summary.positiveItems}</td>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>阳性症状均分</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={3}>{scl90Summary.positiveSymptomAvg.toFixed(2)}</td>
                               </tr>
                             </tbody>
                           </table>

                           {/* 因子分对照表 */}
                            {hasFactors && (
                              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', tableLayout: 'fixed' }}>
                                <thead>
                                  <tr style={{ backgroundColor: '#f0f0f0' }}>
                                    <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '22%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>因子名称</th>
                                    <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '22%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>因子分</th>
                                    <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '14%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>程度</th>
                                    <th style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>简要说明</th>
                                  </tr>
                                </thead>
                               <tbody>
                                 {displayFactorEntries.slice(0, 10).map(([name, f]) => {
                                    const avg = factorScores[name] ?? 0;
                                    const itemCount = (f as { index?: number[] }).index?.length ?? 0;
                                    const raw = Math.round(avg * itemCount);
                                   const isHigh = avg >= 2;
                                   let sevLevel = '阴性';
                                   let sevColor = '#28a745';
                                   if (avg >= 4) { sevLevel = '重度'; sevColor = '#dc3545'; }
                                   else if (avg >= 3) { sevLevel = '中度'; sevColor = '#fd7e14'; }
                                   else if (avg >= 2) { sevLevel = '轻度'; sevColor = '#ffc107'; }
                                   return (
                                      <tr key={name}>
                                         <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', textAlign: 'center', verticalAlign: 'middle' }}>{name}</td>
                                         <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px' }}>
                                           {raw}
                                           <span style={{ color: '#888', fontSize: '12px' }}> / {avg.toFixed(2)}</span>
                                         </td>
                                         <td style={{
                                           border: '1px solid #aaa',
                                           padding: '5px 8px',
                                           textAlign: 'center',
                                           verticalAlign: 'middle',
                                           fontSize: '13px',
                                           fontWeight: 600,
                                           color: sevColor,
                                         }}>
                                           {isHigh ? sevLevel : '阴性'}
                                         </td>
                                        <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '12px', color: '#555', textAlign: 'left', verticalAlign: 'middle' }}>
                                          {(f as { desc?: string }).desc?.slice(0, 30) || '-'}
                                        </td>
                                      </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          )}
                        </>
                      ) : (
                        <>
                          {/* 通用量表结果表 */}
                           <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '6px', tableLayout: 'fixed' }}>
                             <thead>
                               <tr style={{ backgroundColor: '#f0f0f0' }}>
                                 <th style={{ border: '1px solid #aaa', padding: '6px 8px', width: '33.33%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>总分</th>
                                 <th style={{ border: '1px solid #aaa', padding: '6px 8px', width: '33.33%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>得分范围</th>
                                 <th style={{ border: '1px solid #aaa', padding: '6px 8px', width: '33.34%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>临床判断</th>
                               </tr>
                             </thead>
                             <tbody>
                               <tr>
                                 <td style={{ border: '1px solid #aaa', padding: '8px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px', fontWeight: 700, color: levelColor, lineHeight: 1.2 }}>
                                   {totalScore}
                                 </td>
                                 <td style={{ border: '1px solid #aaa', padding: '6px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px', color: '#555' }}>
                                   0 - {scale?.scoreRule.maxScore ?? (scale?.questions?.length ?? 0) * Math.max((typeof scale?.optionType === 'number' ? scale.optionType : 2) - 1, 1)}
                                 </td>
                                 <td style={{ border: '1px solid #aaa', padding: '6px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '14px', fontWeight: 600, color: levelColor }}>
                                   {record.resultLevel}
                                 </td>
                               </tr>
                             </tbody>
                            </table>

                            {/* 因子/维度分表（通用量表） */}
                            {hasFactors && (
                              <div style={{ marginTop: '6px' }}>
                                <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#333' }}>
                                  各维度得分
                                </div>
                                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                                  <thead>
                                    <tr style={{ backgroundColor: '#f0f0f0' }}>
                                      <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '28%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>维度/因子</th>
                                      <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '18%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>得分</th>
                                      <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '18%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>程度</th>
                                      <th style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>简要说明</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {displayFactorEntries.slice(0, 12).map(([name, f]) => {
                                      const score = factorScores[name] ?? 0;
                                      const isScl90Avg = scale?.specialReport === 'scl90';
                                      const norm = f?.norm;
                                      let sevLevel = '';
                                      let sevColor = '#28a745';
                                      if (isScl90Avg) {
                                        if (score >= 4) { sevLevel = '重度'; sevColor = '#dc3545'; }
                                        else if (score >= 3) { sevLevel = '中度'; sevColor = '#fd7e14'; }
                                        else if (score >= 2) { sevLevel = '轻度'; sevColor = '#ffc107'; }
                                        else { sevLevel = '阴性'; }
                                       } else if (norm && typeof norm === 'number') {
                                         if (score >= norm * 1.5) { sevLevel = '偏高'; sevColor = '#dc3545'; }
                                         else if (score >= norm * 1.2) { sevLevel = '略高'; sevColor = '#fd7e14'; }
                                         else if (score <= norm * 0.7) { sevLevel = '偏低'; sevColor = '#3182ce'; }
                                         else { sevLevel = '正常'; }
                                       } else {
                                         const itemCount = (f as { index?: number[]; count?: number })?.index?.length
                                           ?? (f as { count?: number })?.count
                                           ?? 1;
                                         const opt = typeof scale?.optionType === 'number' ? scale.optionType : 4;
                                         const perItemMax = Math.max(opt - 1, 1);
                                         const maxScore = itemCount * perItemMax;
                                         const ratio = maxScore > 0 ? score / maxScore : 0;
                                         if (ratio >= 0.67) { sevLevel = '重度'; sevColor = '#dc3545'; }
                                         else if (ratio >= 0.34) { sevLevel = '中度'; sevColor = '#fd7e14'; }
                                         else if (ratio >= 0.17) { sevLevel = '轻度'; sevColor = '#ffc107'; }
                                         else { sevLevel = '无/轻微'; }
                                       }
                                      return (
                                        <tr key={name}>
                                          <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', textAlign: 'center', verticalAlign: 'middle' }}>{name}</td>
                                          <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px', fontWeight: 600 }}>
                                            {Number.isInteger(score) ? score : score.toFixed(2)}
                                            {norm ? <span style={{ color: '#888', fontSize: '12px', fontWeight: 400 }}>（常模{norm}）</span> : null}
                                          </td>
                                          <td style={{
                                            border: '1px solid #aaa',
                                            padding: '5px 8px',
                                            textAlign: 'center',
                                            verticalAlign: 'middle',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            color: sevColor,
                                          }}>
                                            {sevLevel || '-'}
                                          </td>
                                          <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '12px', color: '#555', textAlign: 'left', verticalAlign: 'middle' }}>
                                            {f?.desc?.slice(0, 40) || '-'}
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                         </>
                       )}

                       {/* 诊断描述 */}
                        {record.resultDiagnosis && (
                          <div style={{ fontSize: '13px', color: '#333', margin: '6px 0', lineHeight: 1.7, paddingLeft: '2px' }}>
                            <span style={{ fontWeight: 600, display: 'inline-block', minWidth: '52px' }}>结论：</span>
                            {record.resultDiagnosis}
                          </div>
                        )}

                        {/* 判断标准 */}
                        {judgmentStandard && (
                          <div style={{ fontSize: '12px', color: '#777', margin: '4px 0', lineHeight: 1.6, paddingLeft: '2px' }}>
                            <span style={{ fontWeight: 600, display: 'inline-block', minWidth: '64px' }}>判断标准：</span>
                            {judgmentStandard}
                          </div>
                        )}

                        {/* 完成时间 */}
                        <div style={{ fontSize: '12px', color: '#888', margin: '4px 0 2px', textAlign: 'right' }}>
                          完成时间：{formatDateTime(record.createdAt)}
                          {record.durationMs ? `   用时：${formatDuration(record.durationMs)}` : ''}
                        </div>
                      </div>
                    </div>
                  );
               })}
             </div>
           )}
         </div>

        {/* 综合建议 */}
        <div className="report-suggestion mb-6">
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #3182ce',
          }}>
            【综合建议】
          </h2>
          <div style={{
              border: '1px solid #888',
              padding: '12px 16px',
              fontSize: '14px',
              lineHeight: 1.8,
              color: '#333',
              textAlign: 'left',
              width: '100%',
              boxSizing: 'border-box',
            }}>
              {mostSevere?.resultSuggestion || records[0]?.resultSuggestion || (
                <>本次测评结果整体良好，建议保持规律作息，维持良好的心态，定期关注自身心理状态。</>
              )}
            <br />
            <span style={{ color: '#c53030', fontWeight: 600 }}>
              注：本测评结果仅供心理评估参考，不能替代专业精神科诊断。
              如有需要请及时前往正规医院心理科/精神科就诊，或寻求专业心理咨询师的帮助。
            </span>
          </div>
        </div>

        {/* 底部签名区 */}
        <div className="report-signature" style={{
           display: 'flex',
           justifyContent: 'flex-end',
           paddingTop: '40px',
           paddingBottom: '24px',
           marginTop: '24px',
           borderTop: '1px solid #999',
           fontSize: '14px',
         }}>
            <div style={{ textAlign: 'right', lineHeight: 2.2 }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '8px',
                borderBottom: '1px solid #333',
                paddingBottom: '4px',
                minWidth: '180px',
                maxWidth: '100%',
                height: '48px',
                overflow: 'hidden',
              }}>
                <span style={{ fontSize: '14px', lineHeight: 1.2, whiteSpace: 'nowrap', flexShrink: 0, alignSelf: 'flex-end', marginBottom: '4px' }}>主试人：</span>
                <span style={{ flex: 1, minWidth: 0 }} />
                 <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', minWidth: 0 }}>
                   {sigError ? (
                     <span style={{ fontFamily: "'Ma Shan Zheng', 'KaiTi', '楷体', cursive", fontSize: '22px', fontWeight: 'bold', color: '#1a202c' }}>乐可</span>
                   ) : (
                     <Image
                       src={getDoctorSignature('乐可')}
                       alt="签名"
                       style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent', display: 'block' }}
                       onError={() => setSigError(true)}
                     />
                   )}
                 </div>
              </div>
              <div style={{ marginTop: '12px' }}>报告日期：{formatDateTime(new Date().toISOString())}</div>
           </div>
         </div>

        {/* 底部备注 */}
        <div className="report-note" style={{
          marginTop: '16px',
          padding: '8px 12px',
          backgroundColor: '#fafafa',
          borderLeft: '3px solid #999',
          fontSize: '12px',
          color: '#666',
          lineHeight: 1.7,
        }}>
          说明：本报告由心理测评系统自动生成，所有测评结果均基于受测者的自我报告。
          测评结果仅供临床参考，不作为诊断依据。心理诊断应由专业精神科医生结合面谈和临床观察综合判断。
        </div>
      </div>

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

export default TaskReportPage;
