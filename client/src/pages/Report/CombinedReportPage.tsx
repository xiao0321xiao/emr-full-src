import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getAssessment, adminGetAssessment } from '@client/src/api';
import type { GetAssessmentResponse } from '@shared/api.interface';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { exportNodeToDocx } from '@client/src/utils/export-html-to-docx';
import { replaceSvgWithPng } from '@client/src/utils/svg-to-png';
import { Printer, Image, FileText, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { generateReportNo } from '@client/src/utils/reportExport';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { getDoctorSignature, preloadSignatures } from '@client/src/utils/doctor-signature';
import { scales } from '@client/src/data/scales';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { calculateScore } from '@client/src/utils/scoring';
import hospitalEmblem from '@client/src/assets/hospital/nailong-emblem.png';

const PAGE_PADDING_MM = 20;

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN_NAME = 'NAILONGGUO FIRST PEOPLE\'S HOSPITAL';
const REPORT_TITLE = '心理测评结果报告单';
const FOOTER_LEFT = '奶龙国第一人民医院 · 临床心理测评中心';

function formatDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}年${m}月${day}日`;
}

function formatDateTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${y}年${m}月${day}日 ${hh}:${mm}:${ss}`;
}

function formatDurationMs(durationMs?: number | null): string {
  if (!durationMs || !Number.isFinite(durationMs) || durationMs <= 0) return '—';
  const totalSeconds = Math.round(durationMs / 1000);
  if (totalSeconds < 60) return `${totalSeconds} 秒`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (seconds === 0) return `${minutes} 分钟`;
  return `${minutes} 分 ${seconds} 秒`;
}

function getScoreRange(scaleKey: string): string {
  const cfg = scales[scaleKey];
  if (!cfg?.scoreRule?.levels || cfg.scoreRule.levels.length === 0) return '-';
  const levels = cfg.scoreRule.levels;
  const minVal = Math.min(...levels.map((l) => l.min));
  const maxVal = Math.max(...levels.map((l) => l.max));
  return `${minVal} ~ ${maxVal}`;
}

function getScaleRemark(scaleKey: string): string {
  const cfg = scales[scaleKey];
  if (!cfg?.remark) return '';
  let remark = cfg.remark;
  if (remark.startsWith('注：')) remark = remark.slice(2);
  return remark;
}

function getScaleShortName(scaleKey: string): string {
  const cfg = scales[scaleKey];
  if (!cfg) return '';
  const m = cfg.name.match(/[（(]([A-Za-z0-9\-]+)[）)]/);
  return m ? m[1] : '';
}

const SCALE_JUDGE_STANDARDS: Record<string, string> = {
  sds: '0–52 无抑郁症状；53–62 轻度抑郁；63–72 中度抑郁；≥73 重度抑郁',
  sas: '0–49 无焦虑症状；50–59 轻度焦虑；60–69 中度焦虑；≥70 重度焦虑',
  scl90: '总分＜160 筛查阴性；160–225 轻度症状；226–299 中度症状；≥300 重度症状；阳性项目数≥43 提示阳性',
  brms: '0–5 无明显躁狂症状；6–10 轻度躁狂症状；11–17 中度躁狂症状；≥18 重度躁狂症状',
  phq9: '0–4 无抑郁；5–9 轻度；10–14 中度；15–19 中重度；20–27 重度',
  gad7: '0–4 无焦虑；5–9 轻度；10–14 中度；15–21 重度',
  epds: '0–12 正常；13–19 可能存在抑郁情绪，建议咨询；≥20 严重抑郁风险，建议就医',
  hcl32: '0–13 无明显双相特质；≥14 提示可能存在轻躁狂/双相谱系特质',
  des: '0–15 正常范围；16–30 轻度解离体验；31–50 中度解离症状；＞50 明显解离症状，需进一步评估',
  pcl5: '0–33 轻度创伤后应激反应；34–48 中度；≥49 重度，建议专业评估',
  hamd: '0–7 正常；8–17 轻度抑郁；18–24 中度抑郁；≥25 重度抑郁',
  hama: '0–6 无焦虑；7–14 可能有焦虑；15–21 肯定有焦虑；22–29 明显焦虑；≥30 严重焦虑',
};

function getScaleJudgeStandard(scaleKey: string): string {
  if (SCALE_JUDGE_STANDARDS[scaleKey]) return SCALE_JUDGE_STANDARDS[scaleKey];
  const cfg = scales[scaleKey];
  if (!cfg?.scoreRule?.levels || cfg.scoreRule.levels.length === 0) return '';
  const levels = cfg.scoreRule.levels;
  return levels.map((l) => `${l.min}–${l.max} ${l.level}`).join('；');
}

function getLevelInterpretation(scaleKey: string, totalScore: number): string | null {
  const cfg = scales[scaleKey];
  if (!cfg?.scoreRule?.levels || cfg.scoreRule.levels.length === 0) return null;
  const level = cfg.scoreRule.levels.find(
    (l) => totalScore >= l.min && totalScore <= l.max,
  );
  return level?.interpretation ?? null;
}

const SCL90_FACTOR_ORDER = [
  '躯体化', '强迫症状', '人际关系敏感', '抑郁', '焦虑',
  '敌对', '恐怖', '偏执', '精神病性', '其它',
];

function getLevelColor(level: string): string {
  const text = level || '';
  // 绿色：正常/阴性/无/良好/稳定/中间型
  if (
    text.includes('阴性') ||
    text.includes('正常') ||
    text.includes('无') ||
    text.includes('良好') ||
    text.includes('稳定') ||
    text.includes('中间型')
  ) {
    return '#28a745';
  }
  // 橙色：轻度/可能/中度/中等/偏高/不稳定/内向/外向/掩饰
  if (
    text.includes('轻度') ||
    text.includes('可能') ||
    text.includes('中度') ||
    text.includes('中等') ||
    text.includes('偏高') ||
    text.includes('不稳定') ||
    text.includes('内向') ||
    text.includes('外向') ||
    text.includes('掩饰')
  ) {
    return '#dd6b20';
  }
  // 红色：阳性/重度/严重/高
  if (
    text.includes('阳性') ||
    text.includes('重度') ||
    text.includes('严重') ||
    text.includes('高')
  ) {
    return '#dc3545';
  }
  return '#718096';
}

function getScl90FactorLevel(avg: number): string {
  if (avg < 1.5) return '正常';
  if (avg < 2) return '轻度';
  if (avg < 3) return '中度';
  return '重度';
}

interface Scl90FactorRow {
  name: string;
  avg: number;
  norm: string;
  level: string;
  color: string;
  desc: string;
}

// 与单报告闸门一致：非 legacy、有答案时按最新算法重算；重算失败/无答案返回 null，调用方回退库内旧值
function recalcAssessment(record: GetAssessmentResponse) {
  const answers = Array.isArray(record.answers) ? (record.answers as number[]) : [];
  const cfg = (scales as Record<string, { legacyRecord?: boolean } | undefined>)[record.scaleKey];
  if (!cfg || cfg.legacyRecord || answers.length === 0) return null;
  try {
    return calculateScore(cfg as never, answers, record.gender);
  } catch {
    return null;
  }
}

function getScl90FactorRows(record: GetAssessmentResponse): Scl90FactorRow[] {
  const cfg = scales.scl90;
  if (!cfg?.factors) return [];
  // 老记录可能没有 factorScores 或存的是旧算法结果：有答案时一律按最新算法重算，
  // 避免出现总分已阳性、十因子却全部显示正常的矛盾。
  let factorScores: Record<string, number> = (record.factorScores || {}) as Record<string, number>;
  const answers = Array.isArray(record.answers) ? (record.answers as number[]) : [];
  if (answers.length > 0) {
    try {
      const recalculated = calculateScore(cfg, answers, record.gender);
      if (recalculated?.factorScores && Object.keys(recalculated.factorScores).length > 0) {
        factorScores = recalculated.factorScores;
      }
    } catch {
      // 重算失败时退回库内旧值
    }
  }
  const rows: Scl90FactorRow[] = [];
  for (const name of SCL90_FACTOR_ORDER) {
    const f = cfg.factors[name];
    if (!f) continue;
    const raw = typeof factorScores[name] === 'number' ? factorScores[name] : 0;
    // SCL-90 带常模的因子在计分端保存的已是因子均分；未带常模的因子保存的是因子合计分，需要再除以题数。
    const avg = f.norm !== undefined ? raw : f.count > 0 ? raw / f.count : 0;
    rows.push({
      name,
      avg: Math.round(avg * 100) / 100,
      norm: f.normText || '-',
      level: getScl90FactorLevel(avg),
      color: getLevelColor(getScl90FactorLevel(avg)),
      desc: f.desc || '',
    });
  }
  return rows;
}

function getScl90PositiveSummary(record: GetAssessmentResponse): { positiveItems: number; positiveAvg: number; isPositive: boolean } {
  const answers = Array.isArray((record as unknown as { answers?: number[] }).answers)
    ? (record as unknown as { answers: number[] }).answers
    : [];
  let positiveItems = 0;
  let positiveSum = 0;
  for (const a of answers) {
    const v = typeof a === 'number' ? a : 0;
    if (v >= 2) {
      positiveItems += 1;
      positiveSum += v;
    }
  }
  // 如果答案数组不可用，从总分估算
  if (answers.length === 0) {
    const total = record.totalScore ?? 0;
    positiveItems = Math.max(0, Math.round(total / 3 - 20));
    positiveSum = Math.max(0, total - 90);
  }
  const positiveAvg = positiveItems > 0 ? positiveSum / positiveItems : 0;
  const recalc = recalcAssessment(record);
  const totalForPositive = typeof recalc?.totalScore === 'number' ? recalc.totalScore : (record.totalScore ?? 0);
  const isPositive = totalForPositive >= 160 || positiveItems >= 43;
  return {
    positiveItems,
    positiveAvg: Math.round(positiveAvg * 100) / 100,
    isPositive,
  };
}

function getScl90ClinicalConclusion(record: GetAssessmentResponse): { level: string; diagnosis: string } {
  const recalc = recalcAssessment(record);
  const total = typeof recalc?.totalScore === 'number' ? recalc.totalScore : record.totalScore ?? 0;
  const levels = scales.scl90?.scoreRule?.levels ?? [];
  const hit = levels.find((level) => total >= level.min && total <= level.max) ?? levels[levels.length - 1];
  return {
    level: recalc?.resultLevel || hit?.level || record.resultLevel || '-',
    diagnosis: recalc?.resultDiagnosis || hit?.diagnosis || record.resultDiagnosis || '-',
  };
}

interface EpqResult {
  hasData: boolean;
  rawScores: Record<string, number>;
  tScores: Record<string, number>;
  temperament: string;
  levels: Record<string, string>;
  interpretations: Record<string, string>;
}

function calcEpqResult(record: GetAssessmentResponse): EpqResult {
  const factorScores = record.factorScores || {};
  const factorKeys = ['P', 'E', 'N', 'L'] as const;
  const rawScores: Record<string, number> = {};
  const tScores: Record<string, number> = {};

  for (const key of factorKeys) {
    if (typeof factorScores[key] === 'number') {
      tScores[key] = factorScores[key];
    } else {
      const cnKey = Object.keys(factorScores).find(
        (k: string) => k.startsWith(key) || k.includes(key),
      );
      if (cnKey && typeof factorScores[cnKey] === 'number') {
        tScores[key] = factorScores[cnKey];
      }
    }
    rawScores[key] = 0;
  }

  const hasData = factorKeys.every((k) => typeof tScores[k] === 'number');
  if (!hasData) {
    return { hasData: false, rawScores, tScores: {}, temperament: '', levels: {}, interpretations: {} };
  }

  const eT = tScores.E;
  const nT = tScores.N;

  let temperament = '';
  if (eT > 50 && nT > 50) temperament = '胆汁质（外向、情绪不稳定）';
  else if (eT > 50 && nT <= 50) temperament = '多血质（外向、情绪稳定）';
  else if (eT <= 50 && nT > 50) temperament = '抑郁质（内向、情绪不稳定）';
  else temperament = '粘液质（内向、情绪稳定）';

  const levels: Record<string, string> = {};
  const interpretations: Record<string, string> = {};
  for (const key of factorKeys) {
    const t = tScores[key];
    if (t >= 61.5) {
      if (key === 'P') { levels[key] = '偏高'; interpretations[key] = '精神质（倔强性）高分：您可能较为孤独，不太关心他人，较难适应外部环境，有时不近人情、感觉迟钝。建议在人际互动中多体察他人感受，学习温和的表达方式。'; }
      else if (key === 'E') { levels[key] = '典型外向'; interpretations[key] = '外向高分：您性格外向、热情开朗，善于与人交往，喜欢热闹的环境和新鲜的刺激，精力充沛、反应迅速。但有时注意力容易转移，兴趣不够持久。'; }
      else if (key === 'N') { levels[key] = '情绪不稳定'; interpretations[key] = '神经质高分：您的情绪波动较大，容易焦虑、紧张、担心，对外界刺激反应强烈，遇到压力时更容易出现情绪困扰。建议学习情绪调节和放松技巧。'; }
      else if (key === 'L') { levels[key] = '掩饰性高'; interpretations[key] = '掩饰性高分：您在回答问题时可能存在一定的掩饰倾向，倾向于给他人留下好印象，或者对自我的认知较为理想化。'; }
    } else if (t <= 38.5) {
      if (key === 'P') { levels[key] = '偏低'; interpretations[key] = '精神质低分：您性格温和、善于与人相处，关心他人，有较好的同理心和适应性，能够较好地融入社会环境。'; }
      else if (key === 'E') { levels[key] = '典型内向'; interpretations[key] = '内向高分：您性格内向、稳重安静，喜欢独处或小范围的深入交往，做事踏实认真、注意力集中。在社交场合可能较为谨慎，不善于主动表达。'; }
      else if (key === 'N') { levels[key] = '情绪稳定'; interpretations[key] = '神经质低分：您的情绪比较稳定，遇到压力和挫折时能够保持冷静和理性，不容易出现大的情绪波动，适应能力较好。'; }
      else if (key === 'L') { levels[key] = '掩饰性低'; interpretations[key] = '掩饰性低分：您回答较为坦诚真实，能够客观地看待自己，不刻意掩饰自己的真实想法和感受。'; }
    } else {
      if (key === 'P') { levels[key] = '中间型'; interpretations[key] = '精神质处于中间水平：您在倔强性维度上处于正常范围，既有一定的独立性，也能保持良好的人际适应。'; }
      else if (key === 'E') { levels[key] = '中间型'; interpretations[key] = '内外向处于中间水平：您的性格介于外向与内向之间，既能与人交往，也能享受独处，适应能力较为均衡。'; }
      else if (key === 'N') { levels[key] = '中间型'; interpretations[key] = '情绪稳定性处于中间水平：您的情绪状态整体平稳，在一般情况下能保持良好的心境，遇到重大事件时可能出现情绪波动。'; }
      else if (key === 'L') { levels[key] = '中间型'; interpretations[key] = '掩饰性处于中间水平：您在回答问题时基本真实客观，偶尔会有社会赞许性倾向，属于正常范围。'; }
    }
  }

  return { hasData, rawScores, tScores, temperament, levels, interpretations };
}



const CombinedReportPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const { profile } = useDoctorProfile();

  const idsParam = searchParams.get('ids') || '';
  const from = searchParams.get('from') || '';
  const clinicRecordId = searchParams.get('clinicRecordId') || '';
  const patientNameParam = searchParams.get('patientName') || '';
  const genderParam = searchParams.get('gender') || '';
  const ageParam = searchParams.get('age') || '';
  const outpatientNo = searchParams.get('outpatientNo') || '';
  const applyDoctor = searchParams.get('applyDoctor') || '';

  const ids = useMemo(() => idsParam.split(',').filter(Boolean), [idsParam]);

  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'image' | 'word' | null>(null);
  const [selectedRecordIds, setSelectedRecordIds] = useState<string[]>([]);

  const reportNo = useMemo(() => generateReportNo(ids.join(',')), [ids]);
  const reportDateStr = useMemo(() => formatDateTime(new Date().toISOString()), []);

  useEffect(() => {
    if (ids.length < 1) {
      setError('请至少选择 1 条测评记录');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetchFn = from === 'admin' ? adminGetAssessment : getAssessment;

    Promise.all(ids.map((id: string) => fetchFn(id)))
      .then((results: GetAssessmentResponse[]) => {
        if (cancelled) return;
        const valid = results.filter((r: GetAssessmentResponse | null) => !!r);
        if (valid.length === 0) {
          setError('未找到有效的测评记录');
          setLoading(false);
          return;
        }
        const sorted = [...valid].sort((a, b) =>
          (a.createdAt || '').localeCompare(b.createdAt || '')
        );
        setRecords(sorted);
        setSelectedRecordIds(sorted.map((r: GetAssessmentResponse) => r.id));
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载综合报告失败', err);
        setError('加载测评记录失败，请稍后重试');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ids, from]);

  const firstRecord = records[0];
  const displayRecords = records.filter((r) => selectedRecordIds.includes(r.id));

  // ===== AI 综合分析（医生端）：结果缓存到本机，打印/导出时随报告保留 =====
  const aiCacheKey = `combined_ai_${ids.join('_')}`;
  const [aiText, setAiText] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  // 逐项结果解读：每个量表单独一段 AI 解读，避免套用库内固定分级文案
  const aiScaleCacheKey = `${aiCacheKey}_scales`;
  const [aiScaleTexts, setAiScaleTexts] = useState<Record<string, string>>({});
  const [aiScaleGenerating, setAiScaleGenerating] = useState(false);
  const aiScaleTextsRef = useRef<Record<string, string>>({});
  const aiScaleGeneratingRef = useRef(false);

  useEffect(() => {
    if (!ids.length) return;
    try {
      const cached = localStorage.getItem(aiCacheKey);
      if (cached) setAiText(cached);
    } catch {
      /* localStorage 不可用时忽略缓存 */
    }
  }, [aiCacheKey, ids.length]);

  useEffect(() => {
    if (!ids.length) return;
    try {
      const raw = localStorage.getItem(aiScaleCacheKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, string>;
      if (parsed && typeof parsed === 'object') {
        aiScaleTextsRef.current = parsed;
        setAiScaleTexts(parsed);
      }
    } catch {
      /* 缓存损坏时忽略，等待重新生成 */
    }
  }, [aiScaleCacheKey, ids.length]);

  // 各量表得分与分级颜色，供概览条形图使用
  const scoreBars = useMemo(
    () =>
      displayRecords.map((r) => {
        const cfg = scales[r.scaleKey];
        const levels = cfg?.scoreRule?.levels ?? [];
        const max = levels.length ? Math.max(...levels.map((l) => Number(l.max))) : 0;
        const total = Number(r.totalScore ?? 0);
        const hit = levels.find((l) => total >= Number(l.min) && total <= Number(l.max));
        return {
          name: r.scaleName || cfg?.name || r.scaleKey,
          total,
          max: max > 0 ? max : total || 1,
          color: hit?.color || '#3182ce',
          level: hit?.level || r.resultLevel || '',
        };
      }),
    [displayRecords],
  );

  // 因子雷达图：每个量表各画各的，挂在该量表“结果解读”下面（≥3 个数值因子才绘制）
  const radarByRecordId = useMemo(() => {
    const map: Record<string, { name: string; items: Array<{ key: string; value: number }> }> = {};
    for (const r of displayRecords) {
      const items = Object.entries(r.factorScores || {})
        .filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
        .map(([key, v]) => ({ key, value: Number(v) }));
      if (items.length >= 3) {
        map[r.id] = {
          name: r.scaleName || scales[r.scaleKey]?.name || r.scaleKey,
          items,
        };
      }
    }
    return map;
  }, [displayRecords]);

  const generateAiAnalysis = async () => {
    if (aiGenerating) return;
    setAiGenerating(true);
    setAiError('');
    try {
      const lines = displayRecords.map((r) => {
        const cfg = scales[r.scaleKey];
        const levels = cfg?.scoreRule?.levels ?? [];
        const max = levels.length ? Math.max(...levels.map((l) => Number(l.max))) : '';
        const total = Number(r.totalScore ?? 0);
        const hit = levels.find((l) => total >= Number(l.min) && total <= Number(l.max));
        const factors = Object.entries(r.factorScores || {})
          .filter(([, v]) => typeof v === 'number')
          .map(([k, v]) => `${k}=${v}`)
          .join('、');
        return [
          `- ${r.scaleName || cfg?.name || r.scaleKey}`,
          `总分 ${total}${max ? `/${max}` : ''}`,
          `等级 ${hit?.level || r.resultLevel || '未分级'}`,
          factors ? `因子分 ${factors}` : '',
        ]
          .filter(Boolean)
          .join('；');
      });
      const message =
        `患者：${gender}，${age}。本次共完成 ${displayRecords.length} 个心理测评量表：\n${lines.join('\n')}\n\n` +
        '请基于以上结果做综合分析，按【总体印象】【各量表要点】【临床建议】三段输出，600-900字。' +
        '要求：只做测评结果的整合解读，不对单个量表重复复述原文；结论使用“提示/可能”等表述，不下确定性诊断；' +
        '不给出具体药物名称与剂量；涉及自伤自杀、精神病性症状等高风险结果时，明确提示尽快面诊评估。';
      const res = await aiChat({
        system:
          '你是精神科临床心理测评报告助手，擅长把多个量表的分数与因子整合成一份供医师参考的综合分析。' +
          '语言为规范中文书面语，客观克制，不夸大、不编造数据，不替代临床诊断。',
        message,
        temperature: 0.3,
        maxTokens: 4000,
      });
      const cleaned = cleanDocMarkdown(stripThink(res.reply || '')).trim();
      if (!cleaned) throw new Error('模型未返回内容');
      setAiText(cleaned);
      try {
        localStorage.setItem(aiCacheKey, cleaned);
      } catch {
        /* 忽略存储失败，本次会话内仍可见 */
      }
      toast.success('AI 综合分析已生成');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '生成失败';
      setAiError(msg);
      toast.error(`AI 综合分析生成失败：${msg}`);
    } finally {
      setAiGenerating(false);
    }
  };

  // 每个量表单独生成 AI 结果解读；不套用库内固定分级文案，逐项缓存随打印/导出保留
  const generateScaleInterpretations = async (force = false): Promise<void> => {
    if (aiScaleGeneratingRef.current || displayRecords.length === 0) return;
    aiScaleGeneratingRef.current = true;
    setAiScaleGenerating(true);
    const cache: Record<string, string> = { ...aiScaleTextsRef.current };
    const queue = displayRecords.filter((r) => force || !cache[r.id]);
    let failed = 0;
    const worker = async (): Promise<void> => {
      for (;;) {
        const r = queue.shift();
        if (!r) return;
        try {
          const cfg = scales[r.scaleKey];
          const levels = cfg?.scoreRule?.levels ?? [];
          const max = levels.length ? Math.max(...levels.map((l) => Number(l.max))) : '';
          const total = Number(r.totalScore ?? 0);
          const hit = levels.find((l) => total >= Number(l.min) && total <= Number(l.max));
          const factors = Object.entries(r.factorScores || {})
            .filter(([, v]) => typeof v === 'number')
            .map(([k, v]) => `${k}=${v}`)
            .join('、');
          const message =
            `患者：${firstRecord?.gender || '-'}，${firstRecord?.age ? `${firstRecord.age}岁` : '-'}。\n` +
            `量表：${r.scaleName || cfg?.name || r.scaleKey}\n` +
            `总分：${total}${max ? `/${max}` : ''}；分级：${hit?.level || r.resultLevel || '未分级'}\n` +
            `${factors ? `因子分：${factors}\n` : ''}` +
            '请写一段面向医师和患者的结果解读，150-250字。先说明本次分数与给定分级（必须沿用，不得自行改判），再结合因子点出主要症状维度及功能影响，' +
            '最后给2-3条可执行建议。只依据给出的数据，不做确定性诊断，不推荐具体药物和剂量；' +
            '如提示重度、自伤自杀或精神病性症状，明确建议尽快面诊。不要输出标题，不要重复题目内容。';
          const res = await aiChat({
            system:
              '你是精神科临床心理测评报告助手，负责把单个量表的结果写成规范、克制、可用于病历的中文解读。' +
              '不得编造未提供的分数或症状，不替代临床诊断。',
            message,
            temperature: 0.3,
            maxTokens: 1200,
          });
          const cleaned = cleanDocMarkdown(stripThink(res.reply || '')).trim();
          if (!cleaned) throw new Error('模型未返回内容');
          cache[r.id] = cleaned;
          aiScaleTextsRef.current = { ...cache };
          setAiScaleTexts({ ...cache });
        } catch (err) {
          failed += 1;
          logger.warn('单量表 AI 解读生成失败', err);
        }
      }
    };
    try {
      await Promise.all([worker(), worker()]);
      try {
        localStorage.setItem(aiScaleCacheKey, JSON.stringify(cache));
      } catch {
        /* 本机缓存不可用时仅当前会话有效 */
      }
      if (failed > 0) toast.error(`${failed} 个量表的 AI 解读生成失败，可稍后重试`);
    } finally {
      aiScaleGeneratingRef.current = false;
      setAiScaleGenerating(false);
    }
  };

  // 医生开具的综合报告：首次打开且无缓存时自动生成一次，医师员无需手动点击；失败可点按钮重试
  const autoAiTriedRef = useRef(false);
  useEffect(() => {
    if (autoAiTriedRef.current) return;
    if (loading || !displayRecords.length) return;
    if (from !== 'clinic' || !clinicRecordId) return;
    autoAiTriedRef.current = true;
    if (!aiText) void generateAiAnalysis();
    void generateScaleInterpretations();
    // 仅在首屏数据就绪时触发一次，generateAiAnalysis / generateScaleInterpretations 内部已处理并发与错误
  }, [loading, from, clinicRecordId, displayRecords.length, aiText]);

  const patientName = patientNameParam || firstRecord?.userName || '患者';
  const gender = genderParam || firstRecord?.gender || '-';
  const age = ageParam || (firstRecord?.age ? `${firstRecord.age} 岁` : '-');
  const outpatientNoDisplay = outpatientNo || '-';
  const doctorName = applyDoctor || profile.name.trim() || DEFAULT_DOCTORS[0]?.name || '';
  const testerName = firstRecord?.testerName?.trim() || doctorName;
  const reviewerName = firstRecord?.reviewerName?.trim() || '';
  const testSite = '线上测试';
  const testDate = firstRecord?.createdAt ? formatDate(firstRecord.createdAt) : '-';
  const testItemCount = displayRecords.length;
  const testTime = (() => {
    if (!firstRecord?.createdAt) return '-';
    const d = new Date(firstRecord.createdAt);
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${h}:${min}`;
  })();
  const testTimeWithCount = firstRecord?.createdAt
    ? `${testTime}（${testItemCount}项）`
    : `${testTime}`;
  const reportDateText = (() => {
    if (!firstRecord?.createdAt) return '-';
    const d = new Date(firstRecord.createdAt);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${y}年${m}月${day}日 ${h}:${min}:${s}`;
  })();

  const signatureUrl = getDoctorSignature(testerName);
  const reviewerSignatureUrl = reviewerName ? getDoctorSignature(reviewerName) : '';

  const toggleRecord = (id: string) => {
    setSelectedRecordIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      const orderMap = new Map(records.map((r, i) => [r.id, i]));
      const next = [...prev, id];
      next.sort((a, b) => (orderMap.get(a) ?? 0) - (orderMap.get(b) ?? 0));
      return next;
    });
  };

  const selectAll = () => {
    setSelectedRecordIds(records.map((r) => r.id));
  };

  const clearAll = () => {
    setSelectedRecordIds([]);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handlePrint = async () => {
    await preloadSignatures([testerName, reviewerName].filter(Boolean));
    if (!reportRef.current) return;

    const srcNode = reportRef.current;
    const clone = srcNode.cloneNode(true) as HTMLElement;
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.top = '-9999px';
    iframe.style.left = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.border = 'none';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;
    if (!doc || !win) {
      document.body.removeChild(iframe);
      return;
    }

    const printStyles = `
      @page {
        size: A4 portrait;
        margin: 20mm;
        @bottom-left {
          content: "${FOOTER_LEFT}";
          font-size: 10px;
          color: #a0aec0;
        }
        @bottom-right {
          content: "第 " counter(page) " 页 共 " counter(pages) " 页";
          font-size: 10px;
          color: #a0aec0;
        }
      }
      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      html, body {
        margin: 0;
        padding: 0;
        background: #fff;
      }
      body {
        width: 100%;
        color: #1a202c;
        font-size: 14px;
        line-height: 1.6;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      .a4-report-page {
        width: 100%;
        padding: 0 !important;
        margin: 0 !important;
        background: #fff;
        box-shadow: none !important;
        min-height: auto;
      }
      .a4-report-page table {
        border-collapse: collapse !important;
      }
      .a4-report-page table thead {
        display: table-header-group;
      }
      .a4-report-page table tr {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      .a4-report-page table th,
      .a4-report-page table td {
        border: 1px solid #cbd5e0;
      }
      .report-footer-static {
        display: none !important;
      }
      img {
        max-width: 100%;
      }
    `;

    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>心理测评综合报告</title><style>${printStyles}</style></head><body></body></html>`);
    doc.close();

    doc.body.appendChild(clone);

    const waitReady = async (): Promise<void> => {
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready; } catch { /* ignore */ }
      }
      const imgs = clone.querySelectorAll('img');
      await Promise.all(
        Array.from(imgs).map(
          (img) =>
            new Promise<void>((resolve) => {
              if (img.complete && img.naturalWidth > 0) {
                resolve();
              } else {
                img.onload = () => resolve();
                img.onerror = () => resolve();
                setTimeout(resolve, 3000);
              }
            }),
        ),
      );
      await new Promise((r) => setTimeout(r, 300));
    };

    try {
      await waitReady();
      win.focus();
      win.print();
    } catch (err: unknown) {
      logger.error('打印失败', err);
      toast.error('打印失败');
    } finally {
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const handleExportImage = async () => {
    if (!reportRef.current) return;
    setExporting('image');
    try {
      await exportA4PagedImages(reportRef.current, {
        fileName: `心理测评综合报告_${patientName}_${reportDateStr}`,
      });
      toast.success('导出图片成功');
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      toast.error('导出图片失败');
    } finally {
      setExporting(null);
    }
  };

  const handleExportWord = async () => {
    if (!reportRef.current) return;
    setExporting('word');
    try {
      await exportNodeToDocx(reportRef.current, {
        fileName: `心理测评综合报告_${patientName}_${reportDateStr}.docx`,
        transformClone: replaceSvgWithPng,
      });
      toast.success('导出 Word 成功');
    } catch (err: unknown) {
      logger.error('导出 Word 失败', err);
      toast.error('导出 Word 失败');
    } finally {
      setExporting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  if (error || records.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="text-gray-500">{error || '暂无数据'}</div>
        <button
          onClick={handleGoBack}
          className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 report-page-wrap">
      {/* 顶部操作栏 */}
      <div
        className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3 print-hide"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
      >
        <div className="max-w-[960px] mx-auto flex items-center justify-between">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-1 text-gray-600 hover:text-gray-800 text-[14px] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Printer className="w-4 h-4" />
              打印
            </button>
            <button
              onClick={handleExportImage}
              disabled={exporting !== null}
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {exporting === 'image' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Image className="w-4 h-4" />}
              导出图片
            </button>
            <button
              onClick={handleExportWord}
              disabled={exporting !== null}
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {exporting === 'word' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              导出Word
            </button>
            <button
              onClick={generateAiAnalysis}
              disabled={aiGenerating}
              title="调用本地/云端 AI 对已选量表做综合分析，结果写入报告并随打印、导出保留"
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-blue-300 text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {aiGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {aiGenerating ? 'AI 分析中…' : aiText ? '重新生成 AI 分析' : 'AI 综合分析'}
            </button>
            <button
              onClick={() => void generateScaleInterpretations(true)}
              disabled={aiScaleGenerating}
              title="为每个量表单独生成 AI 结果解读，替换固定分级文案"
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-emerald-300 text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {aiScaleGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {aiScaleGenerating ? '逐项解读生成中…' : '重新生成逐项解读'}
            </button>
          </div>
        </div>
        {records.length > 1 && (
          <div className="max-w-[960px] mx-auto mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-gray-500">
                已选 {selectedRecordIds.length} / {records.length} 个量表，按勾选顺序展示
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={selectAll}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  全选
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={clearAll}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  清空
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {records.map((record, idx) => {
                const selected = selectedRecordIds.includes(record.id);
                return (
                  <button
                    key={record.id}
                    onClick={() => toggleRecord(record.id)}
                    className={`px-3 py-1.5 text-[13px] rounded-md border transition-colors flex items-center gap-1.5 ${selected
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 border rounded flex items-center justify-center flex-shrink-0 ${selected
                        ? 'border-white bg-white/20'
                        : 'border-gray-400'
                      }`}
                    >
                      {selected && (
                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" fill="currentColor">
                          <path d="M10.2 3.2 4.8 8.6 1.8 5.6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    {idx + 1}. {record.scaleName}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 报告内容 */}
      <div className="max-w-[960px] mx-auto pt-6 px-4">
        <div
          ref={reportRef}
          className="a4-report-page"
          style={{
            background: '#fff',
            padding: '20mm',
            color: '#1a202c',
            fontSize: '14px',
            lineHeight: 1.6,
            position: 'relative',
            minHeight: '297mm',
            boxSizing: 'border-box',
          }}
        >
          {/* 表头：院徽 + 院名 + 二级标题 */}
          <div
            style={{
              width: '100%',
              textAlign: 'center',
              marginBottom: '20px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                minHeight: '64px',
              }}
            >
              <img
                src={hospitalEmblem}
                alt="院徽"
                style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '50%',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                  flexShrink: 0,
                }}
              />
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: '"SimHei", "黑体", "STHeiti", sans-serif',
                    fontSize: '22pt',
                    fontWeight: 'bold',
                    color: '#000',
                    letterSpacing: '4px',
                    lineHeight: 1.2,
                  }}
                >
                  {HOSPITAL_NAME}
                </div>
                <div
                  style={{
                    fontFamily: 'Georgia, serif',
                    fontSize: '10pt',
                    color: '#000',
                    letterSpacing: '2px',
                    marginTop: '4px',
                    textTransform: 'uppercase',
                    lineHeight: 1.2,
                  }}
                >
                  {HOSPITAL_EN_NAME}
                </div>
              </div>
            </div>
            <div
              style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#1a202c',
                marginTop: '12px',
                letterSpacing: '6px',
              }}
            >
              {REPORT_TITLE}
            </div>
          </div>

          {/* 表头下方分隔线（实体div确保打印可见） */}
          <div
            style={{
              width: '100%',
              height: '2px',
              background: '#1f2937',
              margin: '0 0 12px',
              WebkitPrintColorAdjust: 'exact',
              printColorAdjust: 'exact',
            }}
          />

          {/* 【个人信息】区块 */}
          <div
            style={{
              width: '100%',
              margin: '0 0 16px',
              fontSize: '12pt',
              color: '#1a202c',
            }}
          >
            <div
              style={{
                fontSize: '14pt',
                fontWeight: 'bold',
                marginBottom: '8px',
                color: '#1a202c',
              }}
            >
              【个人信息】
            </div>
            <div
              style={{
                borderTop: '1.5px solid #1a202c',
                borderBottom: '1px solid #1a202c',
                padding: '8px 0',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                rowGap: '6px',
                columnGap: '4px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  姓{'\u3000'}名：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{patientName || ''}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  性{'\u3000'}别：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{gender || ''}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  年{'\u3000'}龄：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{age || ''}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  门诊号：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{outpatientNoDisplay || ''}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  测评日期：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{testDate || ''}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  申请医师：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{doctorName || ''}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  测试地点：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{testSite}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '4.6em',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  测评时段：
                </span>
                <span style={{ marginLeft: '0.5em', whiteSpace: 'nowrap' }}>{testTime}</span>
              </div>
            </div>
          </div>

          {/* 【测评结果】区块 */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontWeight: 600, color: '#1a202c', marginBottom: '12px', fontSize: '14pt' }}>
              【测评结果】
            </div>
            <div style={{ padding: '0 0 16px' }}>
              {displayRecords.map((record, idx) => {
                const cfg = scales[record.scaleKey];
                const scoreRange = getScoreRange(record.scaleKey);
                const judgeStandard = getScaleJudgeStandard(record.scaleKey);
                const duration = formatDurationMs(record.durationMs);
                // 本地完成时间 = 开始时间 + 用时，不能与“页码时间”重复使用 createdAt
                const completedAtTime =
                  record.createdAt && typeof record.durationMs === 'number' && record.durationMs > 0
                    ? new Date(new Date(record.createdAt).getTime() + record.durationMs)
                    : null;
                const completedAtText = completedAtTime && !isNaN(completedAtTime.getTime())
                  ? `${formatDate(completedAtTime.toISOString())} ${String(completedAtTime.getHours()).padStart(2, '0')}:${String(completedAtTime.getMinutes()).padStart(2, '0')}`
                  : '-';
                const scl90Conclusion = record.scaleKey === 'scl90' ? getScl90ClinicalConclusion(record) : null;
                const epqResult = record.scaleKey === 'epq' ? calcEpqResult(record) : null;
                const recalcRecord = recalcAssessment(record);
                const displayTotal = typeof recalcRecord?.totalScore === 'number' ? recalcRecord.totalScore : record.totalScore;
                const clinicalConclusion =
                  recalcRecord?.resultDiagnosis ||
                  scl90Conclusion?.diagnosis ||
                  record.resultDiagnosis ||
                  record.resultLevel ||
                  '-';
                // 解读正文：优先 AI 逐项解读，生成失败/未完成时回退库内分级解读或重算诊断
                const aiScaleText = (aiScaleTexts[record.id] || '').trim();
                const diagnosisText =
                  aiScaleText ||
                  getLevelInterpretation(record.scaleKey, displayTotal ?? 0) ||
                  recalcRecord?.resultDiagnosis ||
                  record.resultDiagnosis ||
                  '';

                return (
                  <div
                    key={record.id}
                    style={{
                      marginBottom: idx === displayRecords.length - 1 ? 0 : '24px',
                    }}
                  >
                    {/* 不可拆分单元：标题+表格 */}
                    <div style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                    <div
                      style={{
                        textAlign: 'center',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        color: '#1a202c',
                        marginBottom: '10px',
                      }}
                    >
                      {idx + 1}. {record.scaleName}
                    </div>

                    {/* 三行表格 */}
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        fontSize: '13px',
                        marginBottom: '8px',
                      }}
                    >
                      <thead>
                        <tr>
                          <th style={tableThStyle}>{epqResult?.hasData ? '人格类型' : '总分'}</th>
                          <th style={tableThStyle}>{epqResult?.hasData ? '维度' : '得分范围'}</th>
                          <th style={tableThStyle}>{epqResult?.hasData ? '倾向' : '临床判断'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={tableTdCenter}>{epqResult?.hasData ? (epqResult.temperament || '—') : displayTotal}</td>
                          <td style={tableTdCenter}>{epqResult?.hasData ? '—' : scoreRange}</td>
                          <td style={{ ...tableTdLeft, color: getLevelColor(clinicalConclusion), fontWeight: 600 }}>
                            {epqResult?.hasData
                              ? `E：${epqResult.levels.E || '-'}；N：${epqResult.levels.N || '-'}`
                              : clinicalConclusion}
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={3}
                            style={{
                              ...tableTdLeft,
                              fontSize: '12px',
                              color: '#718096',
                              background: '#fff',
                            }}
                          >
                            判断标准：{judgeStandard || '—'}
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={3}
                            style={{
                              ...tableTdLeft,
                              fontSize: '12px',
                              color: '#718096',
                              background: '#fff',
                            }}
                          >
                            医嘱时间：{record.createdAt ? formatDate(record.createdAt) : '-'}{'\u3000\u3000'}本地完成时间：{completedAtText}{'\u3000\u3000'}用{'\u3000\u3000'}时：{duration}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    </div>
                    {/* /不可拆分单元 */}

                    {/* SCL-90 专用：十因子分表 */}
                    {record.scaleKey === 'scl90' && (() => {
                      const factorRows = getScl90FactorRows(record);
                      const pos = getScl90PositiveSummary(record);
                      if (factorRows.length === 0) return null;
                      return (
                        <div style={{ breakInside: 'avoid', pageBreakInside: 'avoid', marginTop: '12px' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#1a202c', marginBottom: '6px' }}>
                            因子分分析
                          </div>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '8px' }}>
                            <thead>
                              <tr>
                                <th style={sclFactorThStyle}>因子名称</th>
                                <th style={sclFactorThStyle}>因子均分</th>
                                <th style={sclFactorThStyle}>常模参考</th>
                                <th style={sclFactorThStyle}>严重程度</th>
                                <th style={{ ...sclFactorThStyle, textAlign: 'left' }}>解读</th>
                              </tr>
                            </thead>
                            <tbody>
                              {factorRows.map((row) => (
                                <tr key={row.name}>
                                  <td style={{ ...sclFactorTdLeft, fontWeight: 600 }}>{row.name}</td>
                                  <td style={sclFactorTdCenter}>{row.avg.toFixed(2)}</td>
                                  <td style={sclFactorTdCenter}>{row.norm}</td>
                                  <td style={{ ...sclFactorTdCenter, color: getLevelColor(row.level), fontWeight: 600 }}>{row.level}</td>
                                  <td style={{ ...sclFactorTdLeft, fontSize: '11px', color: '#4a5568' }}>{row.desc}</td>
                                </tr>
                              ))}
                              <tr>
                                <td style={{ ...sclFactorTdLeft, fontWeight: 600 }}>阳性项目数</td>
                                <td style={sclFactorTdCenter}>{pos.positiveItems}</td>
                                <td style={sclFactorTdCenter}>常模 24.92±18.41</td>
                                <td style={{ ...sclFactorTdCenter, color: getLevelColor(pos.positiveItems >= 43 ? '阳性' : '正常'), fontWeight: 600 }}>
                                  {pos.positiveItems >= 43 ? '阳性' : '正常'}
                                </td>
                                <td style={{ ...sclFactorTdLeft, fontSize: '11px', color: '#4a5568' }}>阳性项目数 ≥43 提示筛查阳性</td>
                              </tr>
                              <tr>
                                <td style={{ ...sclFactorTdLeft, fontWeight: 600 }}>阳性症状均分</td>
                                <td style={sclFactorTdCenter}>{pos.positiveAvg.toFixed(2)}</td>
                                <td style={sclFactorTdCenter}>—</td>
                                <td style={sclFactorTdCenter}>—</td>
                                <td style={{ ...sclFactorTdLeft, fontSize: '11px', color: '#4a5568' }}>阳性项目的平均严重程度</td>
                              </tr>
                            </tbody>
                          </table>
                          <div style={{ fontSize: '11px', color: '#718096', marginTop: '2px' }}>
                            因子均分 ≥1.5 为轻度、≥2 为中度、≥3 为重度；阳性项目数 ≥43 提示筛查阳性
                          </div>
                        </div>
                      );
                    })()}

                    {/* EPQ 专用：四维度结果 + 气质类型 + 柱状图 */}
                    {record.scaleKey === 'epq' && (() => {
                      const epq = calcEpqResult(record);
                      if (!epq.hasData) return null;
                      const dims = ['E', 'P', 'N', 'L'];
                      const dimNames: Record<string, string> = {
                        E: 'E 内外向', P: 'P 精神质', N: 'N 神经质', L: 'L 掩饰性',
                      };
                      const barMax = 100;
                      return (
                        <>
                          <div style={{ breakInside: 'avoid', pageBreakInside: 'avoid', marginTop: '12px' }}>
                            <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#1a202c', marginBottom: '6px' }}>
                              人格维度分析
                            </div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '8px' }}>
                              <thead>
                                <tr>
                                  <th style={sclFactorThStyle}>维度</th>
                                  <th style={sclFactorThStyle}>T 分</th>
                                  <th style={sclFactorThStyle}>结果类型</th>
                                </tr>
                              </thead>
                              <tbody>
                                {dims.map((key) => (
                                  <tr key={key}>
                                    <td style={{ ...sclFactorTdLeft, fontWeight: 600 }}>{dimNames[key] || key}</td>
                                    <td style={sclFactorTdCenter}>
                                      {typeof epq.tScores[key] === 'number' ? epq.tScores[key].toFixed(1) : '-'}
                                    </td>
                                    <td style={{ ...sclFactorTdCenter, color: getLevelColor(epq.levels[key] || ''), fontWeight: 600 }}>
                                      {epq.levels[key] || '-'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            <div
                              style={{
                                textAlign: 'center',
                                fontSize: '14px',
                                fontWeight: 'bold',
                                color: '#1a1a1a',
                                margin: '4px 0 8px',
                              }}
                            >
                              气质类型：{epq.temperament}
                            </div>
                          </div>

                          {/* EPQ 维度柱状图（整块不跨页） */}
                          <div
                            className="epq-chart-block"
                            style={{ breakInside: 'avoid', pageBreakInside: 'avoid', marginTop: '8px' }}
                          >
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#1a202c', marginBottom: '6px', textAlign: 'center' }}>
                              维度剖面图（T 分）
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'flex-end',
                                justifyContent: 'space-around',
                                height: '140px',
                                padding: '0 16px 20px',
                                position: 'relative',
                                borderBottom: '1px solid #cbd5e0',
                              }}
                            >
                              {/* 参考线：T=50 和 T=38.5 和 T=61.5 */}
                              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 70, borderTop: '1px dashed #a0aec0', opacity: 0.6 }} />
                              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 111, borderTop: '1px dashed #cbd5e0', opacity: 0.5 }} />
                              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 29, borderTop: '1px dashed #cbd5e0', opacity: 0.5 }} />
                              {dims.map((key) => {
                                const t = epq.tScores[key];
                                const h = typeof t === 'number' ? Math.max(4, (t / barMax) * 140) : 4;
                                const color = getLevelColor(epq.levels[key] || '');
                                return (
                                  <div key={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                                    <div style={{ fontSize: '11px', color: '#4a5568', marginBottom: '2px', fontWeight: 600 }}>
                                      {typeof t === 'number' ? t.toFixed(0) : '-'}
                                    </div>
                                    <div
                                      style={{
                                        width: '32px',
                                        height: `${h}px`,
                                        background: color,
                                        borderRadius: '3px 3px 0 0',
                                        minHeight: '4px',
                                      }}
                                    />
                                    <div style={{ fontSize: '11px', color: '#2d3748', marginTop: '4px', fontWeight: 600 }}>
                                      {dimNames[key]?.split(' ')[0] || key}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            <div style={{ fontSize: '11px', color: '#a0aec0', textAlign: 'center', marginTop: '4px' }}>
                              虚线：T=38.5 / 50 / 61.5 参考线；中间型 38.5–61.5
                            </div>
                          </div>
                        </>
                      );
                    })()}

                    {/* 结果解读（可跨页续排） */}
                    <div
                      style={{
                        fontWeight: 'bold',
                        fontSize: '14px',
                        color: '#1a202c',
                        marginTop: '12px',
                        marginBottom: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      结果解读
                      {(aiScaleTexts[record.id] || aiScaleGenerating) && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 500,
                            color: '#2b6cb0',
                            border: '1px solid #bee3f8',
                            borderRadius: '3px',
                            padding: '0 5px',
                            lineHeight: '18px',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minWidth: '48px',
                            height: '18px',
                          }}
                        >
                          {aiScaleTexts[record.id] ? 'AI生成' : 'AI生成中…'}
                        </span>
                      )}
                    </div>
                    {diagnosisText && (
                      <div
                        style={{
                          fontSize: '13px',
                          color: '#2d3748',
                          lineHeight: 1.8,
                          textIndent: '2em',
                          marginTop: '4px',
                        }}
                      >
                        {diagnosisText}
                      </div>
                    )}
                    {(recalcRecord?.resultSuggestion || record.resultSuggestion) && (
                      <div
                        style={{
                          fontSize: '13px',
                          color: '#2d3748',
                          lineHeight: 1.8,
                          textIndent: '2em',
                          marginTop: '4px',
                        }}
                      >
                        建议：{recalcRecord?.resultSuggestion || record.resultSuggestion}
                      </div>
                    )}
                    {/* 本量表因子剖面图：紧跟本量表结果解读，不再汇总到 AI 分析区 */}
                    {(() => {
                      const radar = radarByRecordId[record.id];
                      if (!radar) return null;
                      const size = 160;
                      const cx = size / 2;
                      const cy = size / 2 + 4;
                      const radius = 48;
                      const n = radar.items.length;
                      const maxV = Math.max(...radar.items.map((it) => Math.abs(it.value))) || 1;
                      const pt = (i: number, r: number) => {
                        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
                        return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
                      };
                      const polygon = radar.items
                        .map((it, i) => {
                          const r = (Math.max(0, Math.abs(it.value)) / maxV) * radius;
                          return pt(i, r).join(',');
                        })
                        .join(' ');
                      return (
                        <div
                          className="chart-block"
                          data-export-keep-together="true"
                          style={{ marginTop: '10px', breakInside: 'avoid', pageBreakInside: 'avoid' }}
                        >
                          <div style={{ fontSize: '13px', fontWeight: 600, color: '#2d3748', marginBottom: '4px' }}>
                            {radar.name} 因子剖面
                          </div>
                          <svg
                            width={size + 144}
                            height={size + 36}
                            viewBox={`-72 0 ${size + 144} ${size + 36}`}
                            style={{ display: 'block', maxWidth: '100%' }}
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            {[0.25, 0.5, 0.75, 1].map((k) => (
                              <polygon
                                key={k}
                                points={radar.items.map((_, i) => pt(i, radius * k).join(',')).join(' ')}
                                fill="none"
                                stroke="#e2e8f0"
                                strokeWidth={1}
                              />
                            ))}
                            {radar.items.map((_, i) => {
                              const [x, y] = pt(i, radius);
                              return <line key={`axis-${i}`} x1={cx} y1={cy} x2={x} y2={y} stroke="#e2e8f0" strokeWidth={1} />;
                            })}
                            <polygon points={polygon} fill="rgba(49,130,206,0.22)" stroke="#3182ce" strokeWidth={1.5} />
                            {radar.items.map((it, i) => {
                              const [lx, ly] = pt(i, radius + 24);
                              const label = it.key.length > 5 ? `${it.key.slice(0, 5)}…` : it.key;
                              return (
                                <text
                                  key={`label-${i}`}
                                  x={lx}
                                  y={ly}
                                  fontSize="10.5"
                                  fill="#4a5568"
                                  textAnchor={Math.abs(lx - cx) < 6 ? 'middle' : lx > cx ? 'start' : 'end'}
                                  dominantBaseline="middle"
                                >
                                  {label}
                                </text>
                              );
                            })}
                          </svg>
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI 综合分析：医师端生成，正文与图表一并进入打印/导出 */}
          {displayRecords.length > 0 && (
            <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '15px', color: '#1a202c', marginBottom: '8px' }}>
                AI 综合分析
              </div>
              {aiText ? (
                <div
                  style={{
                    fontSize: '13.5px',
                    lineHeight: 1.95,
                    color: '#2d3748',
                    textAlign: 'justify',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {aiText}
                </div>
              ) : null}

              {/* 各量表得分概览 */}
              {scoreBars.length > 0 && (
                <div style={{ marginTop: '14px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#2d3748', marginBottom: '6px' }}>
                    各量表得分概览
                  </div>
                  <svg
                    width="100%"
                    viewBox={`0 0 760 ${scoreBars.length * 26 + 8}`}
                    style={{ display: 'block', maxWidth: '100%' }}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {scoreBars.map((b, i) => {
                      const barX = 250;
                      const barW = 330;
                      const ratio = b.max > 0 ? Math.max(0, Math.min(1, b.total / b.max)) : 0;
                      return (
                        <g key={`${b.name}-${i}`} transform={`translate(0, ${i * 26 + 4})`}>
                          <text x={0} y={12} fontSize="12" fill="#2d3748">
                            {b.name.length > 26 ? `${b.name.slice(0, 26)}…` : b.name}
                          </text>
                          <rect x={barX} y={2} width={barW} height={13} rx={2} fill="#edf2f7" />
                          <rect x={barX} y={2} width={Math.max(2, barW * ratio)} height={13} rx={2} fill={b.color} />
                          <text x={barX + barW + 8} y={13} fontSize="11" fill="#4a5568">
                            {b.total}
                            {b.max ? ` / ${b.max}` : ''}
                            {b.level ? `  ${b.level}` : ''}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}

              {/* 因子雷达图已下沉到每个量表结果解读下方，此处不再重复绘制 */}
            </div>
          )}

          {/* 右下签名区：主试人在上、日期在下，标签等宽两端对齐（左端/冒号/右端三处对齐），块整体右贴容器边界 */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px', fontSize: '14px', color: '#1a202c' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                <span style={{ display: 'inline-block', width: '4.6em', textAlign: 'justify', textAlignLast: 'justify', fontSize: '14px' }}>主 试 人：</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {testerName || '未签'}
                  {signatureUrl && (
                    <img
                      src={signatureUrl}
                      alt="主试人签名"
                      style={{
                        height: '28px',
                        maxWidth: '120px',
                        objectFit: 'contain',
                        pointerEvents: 'none',
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                </span>
              </div>
              {reviewerName && (
                <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-block', width: '4.6em', textAlign: 'justify', textAlignLast: 'justify', fontSize: '14px' }}>复 核 人：</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    {reviewerName}
                    {reviewerSignatureUrl && (
                      <img
                        src={reviewerSignatureUrl}
                        alt="复核人签名"
                        style={{
                          height: '28px',
                          maxWidth: '120px',
                          objectFit: 'contain',
                          pointerEvents: 'none',
                        }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                  </span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', fontSize: '13px' }}>
                <span style={{ display: 'inline-block', width: '4.6em', textAlign: 'justify', textAlignLast: 'justify', fontSize: '13px' }}>报告日期：</span>
                <span>{reportDateText}</span>
              </div>
            </div>
          </div>

          {/* 页脚：仅显示一次；导出图片时隐藏（export-hide-footer），由导出逻辑统一绘制页码 */}
          <div
            className="report-footer-static export-hide-footer"
            style={{
              marginTop: '28px',
              paddingTop: '12px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '11px',
              color: '#a0aec0',
            }}
          >
            <span>{FOOTER_LEFT}</span>
                    <span>第 1 页</span>
          </div>
        </div>
      </div>

      {/* 打印样式 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html, body {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-hide,
          .sticky {
            display: none !important;
          }
          .report-page-wrap {
            padding: 0 !important;
            margin: 0 !important;
            background: #fff !important;
          }
          .report-page-wrap .max-w\\[960px\\] {
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .report-page-wrap .pt-6 {
            padding-top: 0 !important;
          }
          .report-page-wrap .px-4 {
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
          .report-page-wrap .pb-20 {
            padding-bottom: 0 !important;
          }
          .report-page-wrap.min-h-screen {
            min-height: auto !important;
          }
          .a4-report-page {
            box-shadow: none !important;
            margin: 0 !important;
            page-break-after: avoid;
            break-after: avoid;
          }
          .a4-report-page table {
            border-collapse: collapse !important;
          }
          .a4-report-page table th,
          .a4-report-page table td {
            border: 1px solid #cbd5e0 !important;
          }
          .a4-report-page > *:empty,
          .a4-report-page > div:empty {
            display: none !important;
          }
          body * {
            visibility: hidden;
          }
          .report-page-wrap, .report-page-wrap * {
            visibility: visible;
          }
          .report-page-wrap {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

const tableThStyle: React.CSSProperties = {
  padding: '6px 10px',
  border: '1px solid #cbd5e0',
  fontWeight: 600,
  fontSize: '13px',
  color: '#2d3748',
  background: '#edf2f7',
  textAlign: 'center',
  whiteSpace: 'nowrap',
  width: '33.33%',
};

const tableTdCenter: React.CSSProperties = {
  padding: '6px 10px',
  border: '1px solid #cbd5e0',
  textAlign: 'center',
  verticalAlign: 'middle',
  fontSize: '13px',
};

const tableTdLeft: React.CSSProperties = {
  padding: '6px 10px',
  border: '1px solid #cbd5e0',
  textAlign: 'left',
  verticalAlign: 'middle',
  fontSize: '13px',
};

const sclFactorThStyle: React.CSSProperties = {
  padding: '5px 8px',
  border: '1px solid #cbd5e0',
  fontWeight: 600,
  fontSize: '12px',
  color: '#2d3748',
  background: '#edf2f7',
  textAlign: 'center',
  whiteSpace: 'nowrap',
};

const sclFactorTdCenter: React.CSSProperties = {
  padding: '5px 8px',
  border: '1px solid #cbd5e0',
  textAlign: 'center',
  verticalAlign: 'middle',
  fontSize: '12px',
};

const sclFactorTdLeft: React.CSSProperties = {
  padding: '5px 8px',
  border: '1px solid #cbd5e0',
  textAlign: 'left',
  verticalAlign: 'middle',
  fontSize: '12px',
};

export default CombinedReportPage;
