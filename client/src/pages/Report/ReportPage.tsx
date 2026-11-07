import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { getAssessment, getPublicSettings } from '@client/src/api';
import { scales, SCALE_LIST_FOR_EXAM } from '@client/src/data/scales';
import type { GetAssessmentResponse } from '@shared/api.interface';
import ReportContent from '@client/src/components/ReportContent';
import { exportWord } from '@client/src/utils/reportExport';
import { getSignatureByName, buildSignatureImgHtml } from '@client/src/utils/signature-utils';
import { Home, Printer, Image, FileText, Loader2, ArrowLeft, AlertTriangle, X, Eye } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { ensureScaleWithQuestions } from '@client/src/utils/scale-generic-template';
import { formatAge } from '@client/src/utils/format-age';
import { saveDocRecord, createNewRecord } from '@client/src/utils/doc-storage';
import { docTemplates } from '@client/src/data/doc-templates';
import { calculateScore } from '@client/src/utils/scoring';
import type { ScaleConfig } from '@client/src/data/scales';

/** 计算每题的原始得分（与 scoring.ts 逻辑一致，提取精简版用于回填） */
function computeRawItemScores(scale: ScaleConfig, answers: number[]): number[] {
  const itemScores: number[] = [];
  const reverseSet = new Set(scale.reverse ?? []);
  const isOneBased = scale.oneBased === true
    || (typeof scale.optionType === 'number'
      && scale.reverse && scale.reverse.length > 0
      && scale.scoreRule.toStandard);

  for (let i = 0; i < answers.length; i++) {
    const answerIndex = answers[i];
    let score: number;
    if (scale.optionType === 'item' && scale.items?.[i]) {
      score = scale.items[i].options?.[answerIndex]?.score ?? 0;
    } else if (scale.optionType === 'yesno') {
      score = answerIndex === 1 ? 1 : 0;
    } else if (typeof scale.optionType === 'number') {
      score = isOneBased ? answerIndex + 1 : answerIndex;
      if (reverseSet.has(i)) {
        const reverseMax = isOneBased
          ? (scale.optionType as number) + 1
          : (scale.optionType as number) - 1;
        score = reverseMax - score;
      }
    } else {
      score = answerIndex;
    }
    itemScores.push(score);
  }
  return itemScores;
}

/** 生成回填空文本（当模板字段匹配不足时的兜底） */
function buildFallbackText(
  record: GetAssessmentResponse,
  scale: ScaleConfig | null,
  itemScores: number[],
): string {
  const lines: string[] = [];
  lines.push(`【量表名称】${scale?.name || record.scaleName || record.scaleKey}`);
  lines.push(`【总分】${record.totalScore ?? '未知'}`);
  lines.push(`【结果等级】${record.resultLevel || ''}`);
  lines.push('');
  if (record.resultDiagnosis) {
    lines.push('【诊断】' + record.resultDiagnosis);
    lines.push('');
  }
  if (record.resultSuggestion) {
    lines.push('【建议】' + record.resultSuggestion);
    lines.push('');
  }
  if (itemScores.length > 0) {
    lines.push('【各条目得分】');
    const questions = scale?.questions || [];
    for (let i = 0; i < itemScores.length; i++) {
      const label = questions[i] ? `${i + 1}. ${questions[i]}` : `条目${i + 1}`;
      lines.push(`${label}：${itemScores[i]}分`);
    }
  }
  if (record.factorScores && Object.keys(record.factorScores).length > 0) {
    lines.push('');
    lines.push('【因子分】');
    for (const [k, v] of Object.entries(record.factorScores)) {
      lines.push(`${k}：${v}`);
    }
  }
  return lines.join('\n');
}

/** 根据文书分类猜测文书中心 basePath，用于回填后跳转 */
function guessDocBasePath(cat: string): string {
  const map: Record<string, string> = {
    '精神专科': '/hospital/psychology/docs',
    '门急诊病历': '/hospital/emr/outpatient-docs',
    '住院病案': '/hospital/emr/inpatient-docs',
    '专科记录': '/hospital/emr/specialty-docs',
    '护理文书': '/hospital/nis/nursing-docs',
    '手术麻醉': '/hospital/or/surgery-docs',
    '检验检查报告': '/hospital/lis/lab-reports',
    '医技报告': '/hospital/pacs/imaging-reports',
  };
  return map[cat] || '/hospital/emr/specialty-docs';
}

const ReportPage: React.FC = () => {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile } = useDoctorProfile();

  // EMR 回填相关参数
  const source = searchParams.get('source');
  const returnDocTemplateId = searchParams.get('returnDocTemplateId');
  const emrPatientId = searchParams.get('patientId');
  const emrPatientName = searchParams.get('patientName');
  const emrGender = searchParams.get('gender');
  const emrAge = searchParams.get('age');
  const isFromEmr = source === 'emr' && !!returnDocTemplateId;
  const [backfilling, setBackfilling] = useState(false);
  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'image' | 'word' | null>(null);
  const [showReliability, setShowReliability] = useState(true);
  const [viewMode, setViewMode] = useState(false);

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
        setShowReliability(settings.enableReliability);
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
  }, [recordId]);

  const scale = useMemo(() => {
    if (!record) return null;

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
      };
      return ensureScaleWithQuestions(minimal);
    }

    return null;
  }, [record]);

  // 基本字段校验：旧记录可能缺关键字段
  const isRecordIncomplete = record && (
    typeof record.totalScore !== 'number' ||
    !record.resultLevel ||
    !record.resultDiagnosis
  );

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

    // 因子分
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
  .rpt-header-title {
    font-size: 22px; font-weight: 700; color: #2b6cb0; letter-spacing: 1px;
  }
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
    border: 1px solid #cbd5e0; border-bottom: none;
    font-size: 13px;
  }
  .rpt-info-item {
    display: flex; border-bottom: 1px solid #cbd5e0;
  }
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
  .rpt-sign-block {
    margin-top: 48px; text-align: right; font-size: 14px; line-height: 2.4;
  }
  .rpt-sign-line {
    display: inline-flex; align-items: flex-end; gap: 6px;
    border-bottom: 1px solid #4a5568; padding-bottom: 2px;
    min-width: 280px; height: 48px;
  }
  .rpt-sign-label { font-size: 14px; margin-bottom: 2px; color: #2d3748; }
  .rpt-sign-img {
    height: 40px; width: auto; object-fit: contain;
    background: transparent;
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
        ${buildSignatureImgHtml(sigUrl, profile.name || '乐可', { className: 'rpt-sign-img', alt: '签名', heightPx: 32 })}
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

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = async () => {
    if (!record || !scale) return;
    setExporting('image');
    try {
      const html = buildPrintHtml();
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
      document.body.appendChild(iframe);

      const doc = iframe.contentDocument;
      if (!doc) {
        document.body.removeChild(iframe);
        throw new Error('无法创建导出容器');
      }
      doc.open();
      doc.write(html);
      doc.close();

      const result = await new Promise<void>((resolve, reject) => {
        const doExport = (): void => {
          if (!iframe.contentDocument?.body) { reject(new Error('导出内容加载失败')); return; }
          const body = iframe.contentDocument.body;
          import('@client/src/utils/export-a4-image')
            .then(({ exportA4PagedImages }) => {
              return exportA4PagedImages(body, {
                fileName: `${scale?.name || '心理测评报告'}_${record?.isAnonymous ? '匿名' : record?.userName || '报告'}`,
              });
            })
            .then(() => { resolve(); })
            .catch((err: unknown) => { reject(err); });
        };
        iframe.onload = () => { setTimeout(doExport, 300); };
        setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
      });

      document.body.removeChild(iframe);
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
      await exportWord(scale, record, profile.name);
      toast.success('Word文档已导出');
    } catch (err) {
      logger.error('导出Word失败', err);
      toast.error('导出Word失败，请重试');
    } finally {
      setExporting(null);
    }
  };

  /**
   * 生成报告单：将量表结果回填到对应文书模板，创建新病历记录并跳转
   */
  const handleGenerateReport = async () => {
    if (!record || !scale) return;
    const docId = Number(returnDocTemplateId);
    if (!docId || isNaN(docId)) {
      toast.error('缺少报告单模板ID');
      return;
    }

    const tpl = docTemplates.find((t) => t.id === docId);
    if (!tpl) {
      toast.error('未找到报告单模板');
      return;
    }

    setBackfilling(true);
    try {
      // 构建表单数据
      const formData: Record<string, string> = {};

      // 基本信息
      if (emrPatientName) formData.patientName = emrPatientName;
      if (emrGender) formData.gender = emrGender;
      if (emrAge) formData.age = emrAge;
      formData.assessmentDate = new Date().toISOString().split('T')[0];
      formData.examiner = profile.name || '乐可';

      // 计算 item 分（用于回填到 item1, item2, ...）
      const answers: number[] = record.answers && Array.isArray(record.answers)
        ? (record.answers as number[])
        : [];
      const scoringResult = calculateScore(scale, answers, emrGender || undefined);
      const itemScores: number[] = computeRawItemScores(scale, answers);

      // 回填各条目得分：item1, item2, ... （与模板字段对应）
      for (let i = 0; i < itemScores.length; i++) {
        const fieldKey = `item${i + 1}`;
        // 只回填模板中存在的字段
        if (tpl.fields.some((f) => f.key === fieldKey)) {
          formData[fieldKey] = String(itemScores[i]);
        }
      }

      // 因子分回填
      const factorScores = record.factorScores || scoringResult.factorScores || {};
      const factorEntries = Object.entries(factorScores);
      if (factorEntries.length > 0) {
        // 尝试匹配模板中的因子字段
        for (const field of tpl.fields) {
          if (!field.key.endsWith('FactorScore') && !field.key.endsWith('Score')) continue;
          // 用因子名模糊匹配
          for (const [factorName, score] of factorEntries) {
            const factorKey = factorName.toLowerCase();
            const fieldKeyLower = field.key.toLowerCase();
            // 简化匹配：字段 key 包含因子名关键词
            const matched =
              (factorKey.includes('焦虑') && fieldKeyLower.includes('anxiety')) ||
              (factorKey.includes('阻滞') && fieldKeyLower.includes('retardation')) ||
              (factorKey.includes('睡眠') && fieldKeyLower.includes('sleep')) ||
              (factorKey.includes('认知') && fieldKeyLower.includes('cognitive')) ||
              (factorKey.includes('体重') && fieldKeyLower.includes('weight')) ||
              (factorKey.includes('绝望') && fieldKeyLower.includes('despair')) ||
              (factorKey.includes('日夜') && fieldKeyLower.includes('diurnal'));
            if (matched) {
              formData[field.key] = String(score);
              break;
            }
          }
        }
      }

      // 总分
      if (tpl.fields.some((f) => f.key === 'totalScore')) {
        formData.totalScore = String(record.totalScore ?? scoringResult.totalScore ?? 0);
      }

      // 严重程度分级
      if (tpl.fields.some((f) => f.key === 'severityLevel')) {
        formData.severityLevel = record.resultLevel || scoringResult.resultLevel || '';
      }
      if (tpl.fields.some((f) => f.key === 'screeningResult')) {
        formData.screeningResult = record.resultLevel || scoringResult.resultLevel || '';
      }
      if (tpl.fields.some((f) => f.key === 'cognitiveImpairmentLevel')) {
        formData.cognitiveImpairmentLevel = record.resultLevel || scoringResult.resultLevel || '';
      }

      // MoCA 量表专属回填：各认知域得分 + 教育校正 + 总分
      if (record.scaleKey === 'moca') {
        const mocaFactorScores = factorScores;
        const totalRaw = record.totalScore ?? scoringResult.totalScore ?? 0;

        // 各认知域（视空间执行/命名/注意/语言/抽象/延迟回忆/定向）
        const factorMap: Record<string, string> = {
          '视空间执行': 'mocaVisuospatial',
          '命名': 'mocaNaming',
          '注意': 'mocaAttention',
          '语言': 'mocaLanguage',
          '抽象': 'mocaAbstraction',
          '延迟回忆': 'mocaDelayedRecall',
          '定向': 'mocaOrientation',
        };
        for (const [factorName, fieldKey] of Object.entries(factorMap)) {
          if (tpl.fields.some((f) => f.key === fieldKey)) {
            formData[fieldKey] = String(mocaFactorScores[factorName] ?? 0);
          }
        }

        // 总分（原模板兼容字段）
        if (tpl.fields.some((f) => f.key === 'mocaTotalScore')) {
          formData.mocaTotalScore = String(totalRaw);
        }

        // 教育校正：受教育年限未知时默认加1分（临床常用默认），最高不超30
        // 真实受教育年限需从评估信息或 patient 信息中读取，此处先按规则给出校正值
        const educationBonusApplied = false; // 未知教育年限时不默认加分，由医生确认
        const correctedScore = totalRaw;
        if (tpl.fields.some((f) => f.key === 'mocaEducationBonus')) {
          formData.mocaEducationBonus = educationBonusApplied ? '加1分' : '不加';
        }
        if (tpl.fields.some((f) => f.key === 'mocaCorrectedScore')) {
          formData.mocaCorrectedScore = String(correctedScore);
        }

        // 使用量表类型字段（兼容老模板）
        if (tpl.fields.some((f) => f.key === 'scaleType')) {
          formData.scaleType = 'MoCA 蒙特利尔认知评估';
        }
      }

      // 结果解释
      const interpretationParts: string[] = [];
      if (record.resultDiagnosis || scoringResult.resultDiagnosis) {
        interpretationParts.push(record.resultDiagnosis || scoringResult.resultDiagnosis || '');
      }
      if (record.resultSuggestion || scoringResult.resultSuggestion) {
        interpretationParts.push(record.resultSuggestion || scoringResult.resultSuggestion || '');
      }
      const interpretation = interpretationParts.filter(Boolean).join('\n\n');
      if (tpl.fields.some((f) => f.key === 'resultInterpretation')) {
        formData.resultInterpretation = interpretation;
      }
      if (tpl.fields.some((f) => f.key === 'clinicalSignificance')) {
        formData.clinicalSignificance = interpretation;
      }

      // 如果找不到精确字段，至少把 HTML 结果放进 textarea 字段
      const htmlFallbackField = tpl.fields.find(
        (f) => f.type === 'textarea' && f.section === '结果解释',
      );
      if (htmlFallbackField && !formData[htmlFallbackField.key]) {
        formData[htmlFallbackField.key] = buildFallbackText(record, scale, itemScores);
      }

      // 创建新记录
      const newRec = createNewRecord(docId, tpl.name);
      newRec.patientId = emrPatientId || '';
      newRec.patientName = emrPatientName || '';
      newRec.doctorName = profile.name || '乐可';
      newRec.formData = formData;

      const saved = await saveDocRecord(newRec);

      toast.success('报告单已生成');

      // 跳转到文书表单页查看
      // 推断 basePath：从 history 或来源推断，默认回退到 /hospital/emr/specialty-docs
      const basePath = guessDocBasePath(tpl.cat);
      navigate(`${basePath}/${docId}/${saved.id}`);
    } catch (err: unknown) {
      logger.error('生成报告单失败', err);
      const msg = err instanceof Error ? err.message : '生成报告单失败，请重试';
      toast.error(msg);
    } finally {
      setBackfilling(false);
    }
  };

  const handleGoHome = () => {
    navigate('/');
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
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#3182ce] text-white rounded-lg hover:bg-[#2c5282] transition-colors"
          >
            <Home className="w-4 h-4" />
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7fafc] py-6 md:py-10 print:bg-white print:py-0">
      {/* 顶部操作栏 - 打印时隐藏 */}
      <div className="print:hidden max-w-[800px] mx-auto px-4 mb-6">
        <button
          onClick={handleGoHome}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-[#3182ce] transition-colors text-[15px]"
        >
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </button>
      </div>

      {/* 报告内容 */}
      <div className="px-4">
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
                <div><span className="font-medium">年龄：</span>{record.age ? formatAge(record.age, '-') : '-'}</div>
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
              showReliability={showReliability}
            />
          </ErrorBoundary>
        )}
      </div>

      {/* 底部操作按钮 - 打印时隐藏 */}
      <div className="print:hidden max-w-[800px] mx-auto px-4 mt-8 mb-10">
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-[15px] font-medium"
          >
            <Home className="w-4 h-4" />
            返回首页
          </button>
          {isFromEmr && (
            <button
              onClick={handleGenerateReport}
              disabled={backfilling}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2b6cb0] text-white rounded-lg hover:bg-[#2c5282] transition-colors text-[15px] font-medium disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {backfilling ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              生成报告单
            </button>
          )}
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
                borderRadius: '0',
                boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.08)',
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

export default ReportPage;
