import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  CheckCircle2,
  FileImage,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import type { AssessmentRecord, ClinicRecord } from '@shared/api.interface';
import { searchAssessments } from '@/api';
import { getClinicRecord } from '@/api/clinic';
import { getPatientEmailByKey, listEmailLogs, sendScaleReportEmail, upsertPatientEmail } from '@/api/email';
import { buildReportPrintHtml } from '@/utils/reportExport';
import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import { scales } from '@/data/scales';
import { NAILONG_EMBLEM_DATA_URL } from '@/utils/emblem-data-url';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';import { logger } from '@lark-apaas/client-toolkit/logger';


const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = 'NAILONG GUO FIRST PEOPLE\'S HOSPITAL';

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(value: string): string {
  if (!value) return '';
  const d = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return value.slice(0, 10);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

/** 把报告 HTML 渲染成一张完整长图（不做分页裁切） */
async function renderReportLongImage(html: string): Promise<string> {
  const holder = document.createElement('div');
  holder.style.cssText = [
    'position:fixed',
    'left:-20000px',
    'top:0',
    'width:794px',
    'background:#ffffff',
    'padding:0',
    'margin:0',
    'z-index:99999',
    'color:#1a202c',
  ].join(';');
  const reset = document.createElement('style');
  reset.textContent = `
    .print-paper{box-shadow:none!important;border:none!important;margin:0!important;padding:0!important;max-width:none!important;width:100%!important;min-height:0!important;background:#fff!important;}
    table{border-collapse:collapse;}
  `;
  holder.appendChild(reset);
  const body = document.createElement('div');
  body.style.cssText = 'width:794px;background:#fff;padding:40px 56px;box-sizing:border-box;';
  // buildReportPrintHtml 返回的是完整 HTML 文档；直接塞进 div 会丢掉 head 里的排版样式，
  // 这里用 DOMParser 取出 head 样式和 body 正文，保证邮件长图有完整排版。
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const headStyles = Array.from(parsed.querySelectorAll('style'))
    .map((s) => s.outerHTML)
    .join('\n');
  body.innerHTML = `${headStyles}${parsed.body ? parsed.body.innerHTML : html}`;
  body.querySelectorAll<HTMLElement>('.print-paper').forEach((el) => {
    el.style.setProperty('padding', '0', 'important');
    el.style.setProperty('max-width', 'none', 'important');
    el.style.setProperty('width', '100%', 'important');
  });
  holder.appendChild(body);
  document.body.appendChild(holder);
  try {
    if (document.fonts) await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 120));
    const mod = await import('html-to-image');
    const width = Math.max(holder.scrollWidth, 794);
    const height = Math.max(holder.scrollHeight, body.scrollHeight);
    return await mod.toPng(holder, {
      width,
      height,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
  } finally {
    holder.remove();
  }
}

function buildMailHtml(opts: {
  patientName: string;
  gender: string;
  age: string;
  reportTitle: string;
  testDate: string;
  imageSrc: string;
  reportHtml?: string;
  pageCids?: string[];
}): string {
  if (opts.pageCids && opts.pageCids.length > 0) {
    const pages = opts.pageCids
      .map(
        (cid) =>
          `<img src="${cid}" alt="A4心理测评报告" style="display:block;width:100%;max-width:100%;height:auto;margin:0 auto 10px;background:#fff;border:1px solid #dbe3ec;box-shadow:0 1px 4px rgba(15,23,42,.08);" />`,
      )
      .join('');
    return `<!DOCTYPE html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>综合心理测评报告</title></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:'Microsoft YaHei','PingFang SC',Arial,sans-serif;">
<div style="width:100%;max-width:794px;margin:0 auto;padding:10px 8px 18px;box-sizing:border-box;">
  <div style="background:#1e3a8a;color:#fff;padding:10px 12px;font-size:14px;font-weight:700;letter-spacing:.04em;">${HOSPITAL_NAME} · 综合心理测评报告</div>
  <div style="background:#fff;padding:10px 10px 2px;border:1px solid #dbe3ec;border-top:none;">
    <div style="font-size:12px;color:#475569;line-height:1.7;margin-bottom:8px;">${escapeHtml(opts.patientName || '患者')}　${escapeHtml(opts.gender || '')}　${escapeHtml(opts.age || '')}岁　测评日期：${escapeHtml(opts.testDate || '')}<br/><span style="color:#64748b;">以下为 A4 原版报告，手机端已按屏幕宽度整体缩放，可双指放大查看细节。</span></div>
    ${pages}
  </div>
  <div style="text-align:center;font-size:10px;color:#94a3b8;line-height:1.6;padding:8px 0 0;">本邮件由 ${HOSPITAL_NAME} 心理测评中心发送，请勿转发给无关人员。</div>
</div></body></html>`;
  }
  const reportParsed = opts.reportHtml ? new DOMParser().parseFromString(opts.reportHtml, 'text/html') : null;
  const reportStyles = reportParsed
    ? Array.from(reportParsed.querySelectorAll('style'))
        .map((s) => s.outerHTML)
        .join('\n')
        .replace(/(?:html|body)\s*\{[^}]*\}/gi, '')
    : '';
  const reportBody = reportParsed
    ? (reportStyles + (reportParsed.body ? reportParsed.body.innerHTML : ''))
        .replace(/width:\s*794px/gi, 'width:100%')
        .replace(/min-width:\s*794px/gi, 'min-width:0')
        .replace(/max-width:\s*794px/gi, 'max-width:100%')
        .replace(/padding:\s*48px\s+52px/gi, 'padding:10px')
        .replace(/width=["']794/gi, 'width="100%"')
    : '';
  const responsiveCss = `<style>
    html,body{width:100%!important;max-width:100%!important;overflow-x:hidden!important;}
    .mail-a4{width:100%!important;max-width:100%!important;min-width:0!important;padding:0!important;overflow:hidden!important;font-size:11px!important;}
    .mail-a4 *{max-width:100%!important;box-sizing:border-box!important;}
    .mail-a4 table{width:100%!important;max-width:100%!important;}
    .mail-a4 img{max-width:100%!important;height:auto!important;}
    .mail-a4 .print-paper,.mail-a4 .rpt-page,.mail-a4 .doc-full-document,.mail-a4 div[style*="794px"]{width:100%!important;max-width:100%!important;min-width:0!important;padding:10px!important;margin:0!important;box-shadow:none!important;}
    .mail-a4 td,.mail-a4 th,.mail-a4 p,.mail-a4 div,.mail-a4 span{white-space:normal!important;word-break:break-word!important;}

    .mail-a4 h1{font-size:18px!important;} .mail-a4 h2{font-size:14px!important;}
  </style>`;
  const infoCells = [
    ['姓　　名', opts.patientName || '—'],
    ['性　　别', opts.gender || '—'],
    ['年　　龄', opts.age || '—'],
    ['测评日期', opts.testDate || '—'],
  ]
    .map(
      ([label, value]) =>
        `<td style="padding:5px 6px;border:1px solid #d7dee8;font-size:12px;color:#475569;white-space:normal;word-break:break-word;">${escapeHtml(label)}：<span style="color:#0f172a;font-weight:600;">${escapeHtml(value)}</span></td>`,
    );
  const infoRows = [infoCells.slice(0, 2), infoCells.slice(2, 4)]
    .filter((row) => row.length > 0)
    .map((row) => `<tr>${row}</tr>`)
    .join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>心理测评结果报告</title>${responsiveCss}</head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:'Microsoft YaHei','PingFang SC',Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;"><tr><td align="center" style="padding:10px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:794px;background:#ffffff;border:1px solid #dbe3ec;">
  <tr><td style="padding:12px 14px;border-bottom:3px solid #1e3a8a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="62" valign="middle"><img src="${NAILONG_EMBLEM_DATA_URL}" width="58" height="58" alt="院徽" style="display:block;border-radius:50%;width:58px;height:58px;" /></td>
      <td valign="middle" style="padding-left:1px;">
        <div style="display:inline-block;width:228px;">
          <div style="display:flex;justify-content:space-between;width:228px;font-size:22px;font-weight:700;color:#1a365d;line-height:1.25;white-space:nowrap;margin:0;">${HOSPITAL_NAME.split('').map((ch) => `<span>${ch}</span>`).join('')}</div>
          <div style="display:flex;justify-content:space-between;width:228px;font-size:9px;color:#64748b;line-height:1.3;margin-top:3px;white-space:nowrap;">${HOSPITAL_EN.split('').map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</div>
        </div>
      </td>
      <td align="right" valign="middle" style="font-size:11px;color:#64748b;white-space:nowrap;">心理测评中心</td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:14px 14px 4px;">
    <div style="font-size:17px;font-weight:700;color:#0f172a;letter-spacing:0.08em;">心理测评结果报告</div>
    <div style="font-size:11px;color:#94a3b8;margin-top:4px;line-height:1.6;">${escapeHtml(opts.reportTitle)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:8px;table-layout:fixed;">${infoRows}</table>
    <div style="margin-top:10px;padding:8px 10px;background:#eff6ff;border-left:3px solid #2563eb;font-size:11px;color:#1e40af;line-height:1.7;">
      您好，${escapeHtml(opts.patientName || '患者')}，您本次的心理量表检查结果报告已经生成，请查收下方报告。报告仅供临床参考，如有疑问请及时联系主管医师。
    </div>
  </td></tr>
  <tr><td style="padding:8px 8px 20px;">
    <div style="font-size:11px;color:#64748b;margin-bottom:6px;">心理测评综合报告（可直接查看）</div>
    <div class="mail-a4" style="width:100%;max-width:100%;overflow:hidden;">${reportBody || `<img src="${opts.imageSrc}" alt="心理测评结果报告长图" style="display:block;width:100%;max-width:100%;height:auto;border:1px solid #dbe3ec;" />`}</div>
  </td></tr>
  <tr><td style="padding:10px 14px;border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8;line-height:1.6;">
    本邮件由 ${HOSPITAL_NAME} 心理测评中心发送，请勿转发给无关人员。
  </td></tr>
</table></td></tr></table></body></html>`;
}

interface SendTarget {
  records: AssessmentRecord[];
  key: string;
  patientName: string;
  gender: string;
  age: string;
  testDate: string;
}

interface ReportGroup {
  key: string;
  patientName: string;
  gender: string;
  age: string;
  dateKey: string;
  testDate: string;
  clinicRecordId?: string;
  records: AssessmentRecord[];
  allAnalyzed: boolean;
}

function todayKey(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function recordDateKey(value: string): string {
  if (!value) return '';
  const s = value.replace('T', ' ').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

const ClinicReportMailPage: React.FC = () => {
  const navigate = useNavigate();
  const currentUser = useCurrentUserProfile();
  const currentDoctorName = (currentUser?.name || '乐可').trim();
  const [list, setList] = useState<AssessmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<SendTarget | null>(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [sentKeys, setSentKeys] = useState<Set<string>>(new Set());
  const [recordKeyById, setRecordKeyById] = useState<Record<string, string>>({});

  const refreshSent = React.useCallback(async () => {
    try {
      const res = await listEmailLogs({ page: 1, pageSize: 500, documentType: 'scale_report' });
      const next = new Set<string>();
      (res.items || []).forEach((it) => {
        if (it.status !== 'sent') return;
        const row = it as typeof it & { recordId?: string };
        if (row.recordId) next.add(`rid:${row.recordId}`);
        if (it.patientKey) next.add(`pk:${it.patientKey}`);
      });
      setSentKeys(next);
    } catch {
      /* 日志读取失败时不阻断发送 */
    }
  }, []);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await searchAssessments({ page: 1, pageSize: 200 });
      setList(Array.isArray(res.items) ? res.items : []);
    } catch (err) {
      logger.error(err);
      toast.error('测评记录加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    void refreshSent();
  }, [load, refreshSent]);

  useEffect(() => {
    const ids = Array.from(new Set(list.map((it) => it.clinicRecordId).filter(Boolean))).slice(0, 60);
    if (!ids.length) return;
    let cancelled = false;
    void (async () => {
      const next: Record<string, string> = {};
      for (const id of ids) {
        if (recordKeyById[id]) continue;
        const rec = await getClinicRecord(id).catch(() => null);
        if (rec) next[id] = rec.outpatientNo || rec.recordNo || rec.id;
      }
      if (!cancelled && Object.keys(next).length) {
        setRecordKeyById((prev) => ({ ...prev, ...next }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [list, recordKeyById]);

  const filtered = useMemo<ReportGroup[]>(() => {
    const today = todayKey();
    const kw = keyword.trim();
    const map = new Map<string, ReportGroup>();
    list.forEach((it) => {
      // 只把当天（今天起）完成的测评纳入本板块；此前历史结果不参与发送
      if (recordDateKey(it.createdAt) !== today) return;
      if (
        kw &&
        !(it.userName || '').includes(kw) &&
        !(it.scaleName || '').includes(kw) &&
        !(it.resultLevel || '').includes(kw)
      ) {
        return;
      }
      const groupKey = it.clinicRecordId ? `record:${it.clinicRecordId}` : `assessment:${it.id}`;
      const existed = map.get(groupKey);
      if (existed) {
        // 同一病历内同一量表重复作答只保留最新一次，避免综合报告出现重复项目
        const prevIdx = existed.records.findIndex((r) => r.scaleKey === it.scaleKey);
        if (prevIdx >= 0) {
          const prev = existed.records[prevIdx];
          if (String(it.createdAt || '') > String(prev.createdAt || '')) existed.records[prevIdx] = it;
        } else {
          existed.records.push(it);
        }
        existed.allAnalyzed = existed.allAnalyzed && Boolean(it.resultDiagnosis || it.resultSuggestion);
        return;
      }
      map.set(groupKey, {
        key: groupKey,
        patientName: it.userName || '匿名',
        gender: it.gender || '',
        age: it.age != null ? String(it.age) : '',
        dateKey: today,
        testDate: formatDate(it.createdAt),
        clinicRecordId: it.clinicRecordId,
        records: [it],
        allAnalyzed: Boolean(it.resultDiagnosis || it.resultSuggestion),
      });
    });
    return Array.from(map.values());
  }, [keyword, list]);

  const openSend = async (group: ReportGroup) => {
    let key = group.clinicRecordId || `${group.patientName}|${group.gender}|${group.age}`;
    let gender = group.gender;
    let age = group.age;
    if (group.clinicRecordId) {
      try {
        const rec: ClinicRecord | null = await getClinicRecord(group.clinicRecordId);
        if (rec) {
          key = rec.outpatientNo || rec.recordNo || rec.id || key;
          gender = rec.gender || gender;
          age = rec.age != null && String(rec.age) !== '' ? String(rec.age) : age;
        }
      } catch (_e) {
        /* 病历读取失败时回退测评记录自带信息 */
      }
    }
    const saved = await getPatientEmailByKey(key).catch(() => '');
    setEmail(saved);
    setTarget({
      records: group.records,
      key,
      patientName: group.patientName,
      gender,
      age,
      testDate: group.testDate,
    });
  };

  const generateAiInterpretation = async (
    r: ReportGroup['records'][number],
  ): Promise<{ diagnosis: string; suggestion: string; interpretation: string }> => {
    const cfg = scales[r.scaleKey];
    const factors = Object.entries(r.factorScores || {})
      .filter(([, v]) => typeof v === 'number' && Number.isFinite(Number(v)))
      .map(([k, v]) => `${k} ${v}`)
      .join('；');
    const res = await aiChat({
      system:
        '你是精神科临床心理测评报告助手。只依据给出的分数、分级和因子写解读，' +
        '沿用给定分级，不自行改判，不下确定性诊断，不推荐具体药物和剂量，语言为规范中文书面语。',
      message:
        `患者：${r.gender || '-'}，${r.age || '-'}岁。\n` +
        `量表：${r.scaleName || cfg?.name || r.scaleKey}\n` +
        `总分：${r.totalScore ?? '-'}；分级：${r.resultLevel || '未分级'}\n` +
        (factors ? `因子分：${factors}\n` : '') +
        '请严格输出三行，不要其他内容：\n' +
        '结论：40字以内，说明本次结果提示的水平与主要问题；\n' +
        '结果解读：120-180字，解释本次总分与分级意味着什么，结合因子说明主要症状维度及对学习、工作、人际的影响；\n' +
        '建议：150-220字，给出2-3条可执行建议；如为重度、存在自伤自杀或精神病性症状风险，明确建议尽快线下就诊。',
      temperature: 0.3,
      maxTokens: 1600,
    });
    const text = cleanDocMarkdown(stripThink(res.reply || '')).trim();
    if (!text) throw new Error('模型未返回内容');
    const lines = text.split(/\r?\n/).filter((line) => line.trim());
    const conclusionLine = lines.find((line) => /^结论[:：]/.test(line.trim())) || '';
    const interpretationLine = lines.find((line) => /^结果解读[:：]/.test(line.trim())) || '';
    const suggestionLine = lines.find((line) => /^建议[:：]/.test(line.trim())) || '';
    let diagnosis = conclusionLine.replace(/^结论[:：]\s*/,'').trim();
    let interpretation = interpretationLine.replace(/^结果解读[:：]\s*/,'').trim();
    let suggestion = suggestionLine.replace(/^建议[:：]\s*/,'').trim();
    if (!diagnosis) {
      const firstStop = text.search(/[。！？]/);
      diagnosis = firstStop > 0 ? text.slice(0, firstStop + 1).trim() : text.slice(0, 60).trim();
    }
    if (!interpretation) {
      // 模型未按三行输出时，取“结论”和“建议”之间的正文作为结果解读
      const between = lines
        .filter((line) => line !== conclusionLine && line !== suggestionLine)
        .join('')
        .replace(/^结果解读[:：]\s*/, '')
        .trim();
      interpretation = between;
    }
    if (!suggestion) suggestion = text;
    if (!diagnosis || !interpretation || !suggestion) throw new Error('AI 返回内容不完整');
    return { diagnosis: diagnosis.slice(0, 120), suggestion, interpretation: interpretation.slice(0, 320) };
  };

  const generateAiOverall = async (group: ReportGroup): Promise<string> => {
    const lines = group.records.map((r) => {
      const factors = Object.entries(r.factorScores || {})
        .filter(([, v]) => typeof v === 'number' && Number.isFinite(Number(v)))
        .map(([k, v]) => `${k} ${v}`)
        .join('；');
      return `- ${r.scaleName}：总分 ${r.totalScore ?? '-'}；分级 ${r.resultLevel || '未分级'}${factors ? `；因子 ${factors}` : ''}`;
    });
    const res = await aiChat({
      system:
        '你是精神科临床心理测评报告助手。只依据给出的测评数据做整合解读，客观克制，' +
        '不下确定性诊断，不推荐具体药物和剂量，语言为规范中文书面语。',
      message:
        `患者：${group.gender || '-'}，${group.age || '-'}岁。本次共完成 ${group.records.length} 个量表：\n${lines.join('\n')}\n\n` +
        '请按【总体印象】【各量表要点】【临床建议】三段输出，400-600字。' +
        '要求：整合而非逐条复述；结论使用“提示/可能”；高风险结果明确建议尽快线下就诊。',
      temperature: 0.3,
      maxTokens: 2000,
    });
    const text = cleanDocMarkdown(stripThink(res.reply || '')).trim();
    if (!text) throw new Error('模型未返回综合分析');
    return text;
  };

  const buildSummaryHtml = (group: ReportGroup, aiText: string, testDate: string): string => {
    const rows = group.records
      .map(
        (r) =>
          `<tr><td style="border:1px solid #cbd5e0;padding:5px 8px;">${escapeHtml(r.scaleName || r.scaleKey)}</td>` +
          `<td style="border:1px solid #cbd5e0;padding:5px 8px;text-align:center;">${r.totalScore ?? '-'}</td>` +
          `<td style="border:1px solid #cbd5e0;padding:5px 8px;text-align:center;">${escapeHtml(r.resultLevel || '-')}</td></tr>`,
      )
      .join('');
    const paragraphs = escapeHtml(aiText).replace(/\r?\n/g, '<br/>');
    return `<div style="padding:4px 2px 16px;">
      <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:4px 0 6px;">
        <img src="${NAILONG_EMBLEM_DATA_URL}" width="58" height="58" alt="院徽" style="display:block;width:58px;height:58px;border-radius:50%;" />
        <div style="text-align:left;">
          <div style="font-family:'SimHei','黑体',sans-serif;font-size:20pt;font-weight:700;letter-spacing:0.22em;line-height:1.2;color:#000;white-space:nowrap;">奶龙国奶蛙市第一人民医院</div>
          <div style="font-family:Georgia,serif;font-style:italic;font-size:9pt;color:#4a5568;line-height:1.2;margin-top:2px;white-space:nowrap;">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
        </div>
      </div>
      <div style="text-align:center;font-family:'SimHei','黑体',sans-serif;font-size:16pt;font-weight:700;letter-spacing:0.3em;text-indent:0.3em;margin:4px 0 8px;">综合心理测评报告</div>
      <div style="text-align:right;font-size:12px;color:#4a5568;margin-bottom:8px;">测评日期：${escapeHtml(testDate)}</div>
      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:10px;">
        <tr><td style="border:1px solid #cbd5e0;padding:5px 8px;background:#f7fafc;width:12%;">姓名</td><td style="border:1px solid #cbd5e0;padding:5px 8px;width:22%;">${escapeHtml(group.patientName)}</td>
        <td style="border:1px solid #cbd5e0;padding:5px 8px;background:#f7fafc;width:12%;">性别</td><td style="border:1px solid #cbd5e0;padding:5px 8px;width:22%;">${escapeHtml(group.gender || '-')}</td>
        <td style="border:1px solid #cbd5e0;padding:5px 8px;background:#f7fafc;width:12%;">年龄</td><td style="border:1px solid #cbd5e0;padding:5px 8px;width:20%;">${escapeHtml(group.age || '-')}</td></tr>
      </table>
      <div style="font-size:15px;font-weight:700;color:#2b6cb0;border-left:4px solid #2b6cb0;padding-left:8px;margin:8px 0 6px;">量表概览</div>
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <tr><th style="border:1px solid #cbd5e0;padding:5px 8px;background:#edf2f7;">量表</th><th style="border:1px solid #cbd5e0;padding:5px 8px;background:#edf2f7;">总分</th><th style="border:1px solid #cbd5e0;padding:5px 8px;background:#edf2f7;">分级</th></tr>
        ${rows}
      </table>
      <div style="font-size:15px;font-weight:700;color:#2b6cb0;border-left:4px solid #2b6cb0;padding-left:8px;margin:14px 0 6px;">AI 综合分析</div>
      <div style="border:1px solid #cbd5e0;background:#f8fafc;padding:10px 12px;font-size:13px;line-height:1.9;color:#1a202c;">${paragraphs}</div>
    </div><div style="border-top:2px dashed #cbd5e0;margin:8px 0 16px;"></div>`;
  };

  const groupSent = (group: ReportGroup): boolean => {
    if (!group.clinicRecordId) return sentKeys.has(`g:${group.key}`);
    if (sentKeys.has(`rid:${group.clinicRecordId}`)) return true;
    const pk = recordKeyById[group.clinicRecordId];
    return Boolean(pk && sentKeys.has(`pk:${pk}`));
  };

  const resolveGroupEmail = async (group: ReportGroup): Promise<{ key: string; to: string }> => {
    let key = group.clinicRecordId || `${group.patientName}|${group.gender}|${group.age}`;
    if (group.clinicRecordId) {
      const rec: ClinicRecord | null = await getClinicRecord(group.clinicRecordId).catch(() => null);
      if (rec) key = rec.outpatientNo || rec.recordNo || rec.id || key;
    }
    const to = await getPatientEmailByKey(key).catch(() => '');
    return { key, to };
  };

  const sendGroupToEmail = async (group: ReportGroup, key: string, to: string): Promise<boolean> => {
    const ordered = [...group.records].sort((a, b) =>
      String(a.createdAt || '').localeCompare(String(b.createdAt || '')),
    );
    if (ordered.some((r) => !scales[r.scaleKey])) {
      toast.error('部分量表缺少报告模板，无法生成综合报告');
      return false;
    }
    setBusy(true);
    try {
      toast.loading('AI 正在生成综合分析与逐项解读，完成后才会发送…', { id: 'ai-report' });
      const aiOverall = await generateAiOverall(group);
      const aiTexts: Array<{ diagnosis: string; suggestion: string; interpretation: string }> = [];
      for (const r of ordered) {
        aiTexts.push(await generateAiInterpretation(r));
      }
      toast.dismiss('ai-report');
      const reports = ordered.map((r, i) =>
        buildReportPrintHtml(
          scales[r.scaleKey],
          r as unknown as Parameters<typeof buildReportPrintHtml>[1],
          r.reviewerName || r.testerName || currentDoctorName,
          aiTexts[i],
        ),
      );
      const baseDoc = new DOMParser().parseFromString(reports[0], 'text/html');
      let combinedBody = buildSummaryHtml(group, aiOverall, group.testDate);
      ordered.forEach((r, i) => {
        const doc = new DOMParser().parseFromString(reports[i], 'text/html');
        const sectionHtml = doc.body.innerHTML;
        // 只保留“测验结果”之后的正文，避免每份单报告重复院名/患者信息表头
        const cut = sectionHtml.search(/<div[^>]*>\s*测验结果\s*<\/div>/);
        const section = cut >= 0 ? sectionHtml.slice(cut) : sectionHtml;
        combinedBody += `<div style="margin-top:18px;padding-top:10px;border-top:1px dashed #cbd5e0;font-family:'SimSun','宋体',serif;font-size:13px;line-height:1.65;color:#1a202c;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 6px;">
            <div style="font-family:'SimHei','黑体',sans-serif;font-size:15px;font-weight:700;color:#1a365d;">${i + 1}. ${escapeHtml(r.scaleName || r.scaleKey)}</div>
            <div style="font-family:'Microsoft YaHei','PingFang SC',sans-serif;font-size:10px;color:#2b6cb0;border:1px solid #90cdf4;background:#ebf8ff;padding:2px 6px;white-space:nowrap;">AI 本地模型实时解读</div>
          </div>
          ${section}
        </div>`;
      });
      baseDoc.body.innerHTML = combinedBody;
      const combinedHtml = `<!DOCTYPE html>${baseDoc.documentElement.outerHTML}`;
      const exportDoc = new DOMParser().parseFromString(combinedHtml, 'text/html');
      const exportStyles = Array.from(exportDoc.querySelectorAll('style')).map((s) => s.outerHTML).join('\n');
      const exportInner = `${exportStyles}${exportDoc.body ? exportDoc.body.innerHTML : combinedHtml}`;
      toast.loading('正在生成完整报告长图（不切页，保留上下左右页边距）…', { id: 'report-image' });
      // 邮件里不再按 A4 硬切页：硬切会在表格行/文字行中间拦腰截断，且切页处
      // 上下页边距会被内容吃掉。改为生成一张完整长图，外层带 15mm 左右、
      // 约 10mm 上下留白，邮件客户端按屏幕宽度整体缩放。
      let pageImages: string[] = [];
      try {
        const longImage = await renderReportLongImage(combinedHtml);
        if (longImage) pageImages = [longImage];
      } catch (err) {
        logger.warn('完整报告长图生成失败，回退 A4 分页图片', String(err));
      }
      if (!pageImages.length) {
        const { exportHtmlAsA4Images } = await import('@client/src/utils/export-a4-image');
        pageImages = ((await exportHtmlAsA4Images(exportInner, {
          returnDataUrls: true,
          silent: true,
        })) || []) as string[];
      }
      toast.dismiss('report-image');
      if (!pageImages.length) throw new Error('报告图片生成失败');
      const pageCids = pageImages.map((_, i) => `cid:scale_report_page_${i + 1}`);
      const html = buildMailHtml({
        patientName: group.patientName,
        gender: group.gender,
        age: group.age,
        reportTitle: `综合心理测评报告（共 ${ordered.length} 项：${ordered.map((r) => r.scaleName).join('、')}）`,
        testDate: group.testDate,
        imageSrc: pageCids[0],
        pageCids,
      });
      const res = await sendScaleReportEmail({
        recipientEmail: to,
        subject: `【心理测评综合报告】${group.patientName || '患者'} - 共${ordered.length}项`,
        html,
        imageBase64: '',
        imagesBase64: pageImages,
        patientKey: key,
        patientName: group.patientName,
        recordId: group.clinicRecordId,
      });
      if (!res.success) {
        toast.error(res.error || '发送失败，请检查邮箱配置');
        return false;
      }
      await upsertPatientEmail({
        patientKey: key,
        name: group.patientName,
        patientName: group.patientName,
        email: to,
      }).catch(() => undefined);
      setSentKeys((prev) => {
        const next = new Set(prev);
        next.add(`pk:${key}`);
        if (group.clinicRecordId) next.add(`rid:${group.clinicRecordId}`);
        return next;
      });
      return true;
    } catch (err) {
      logger.error(err);
      toast.dismiss('report-image');
      toast.error('AI 解读或发送失败：' + (err instanceof Error ? err.message : String(err)));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSend = async () => {
    if (!target) return;
    const to = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      toast.error('请输入正确的患者邮箱');
      return;
    }
    const key = target.key;
    const ok = await sendGroupToEmail(target, key, to);
    if (ok) {
      toast.success(`结果已发送至 ${to}`);
      setTarget(null);
    }
  };

  const handleSendAll = async () => {
    if (bulkBusy || busy) return;
    const pending = filtered.filter((g) => !groupSent(g));
    if (pending.length === 0) {
      toast.info('今日结果均已发送过');
      return;
    }
    setBulkBusy(true);
    let sent = 0;
    let skipped = 0;
    let failed = 0;
    try {
      for (const group of pending) {
        if (groupSent(group)) {
          skipped += 1;
          toast.info(`${group.patientName} 的该份结果已发送过，已跳过`);
          continue;
        }
        const { key, to } = await resolveGroupEmail(group);
        if (!to) {
          skipped += 1;
          toast.warning(`${group.patientName} 未登记邮箱，已跳过`);
          continue;
        }
        const ok = await sendGroupToEmail(group, key, to);
        if (ok) {
          sent += 1;
          toast.success(`已发送：${group.patientName} → ${to}`);
        } else {
          failed += 1;
        }
      }
      await refreshSent();
      toast.success(`一键发送完成：成功 ${sent} 份，跳过 ${skipped} 份，失败 ${failed} 份`);
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-16">
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/clinic')}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
            title="返回门诊工作台"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[17px] font-bold text-slate-800">测评结果发送</h1>
            <p className="text-[11px] text-slate-500">患者作答完成 → 本地 AI 解读 → 导出长图 → 邮件发送</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSendAll()}
              disabled={bulkBusy || busy || loading}
              className="flex h-8 items-center gap-1 rounded-md bg-blue-600 px-3 text-[12px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {bulkBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              一键发送全部未发送
            </button>
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索患者 / 量表 / 结果"
              className="h-8 w-56 rounded-md border border-slate-200 bg-white px-3 text-[12px] outline-none focus:border-blue-400"
            />
            <button
              type="button"
              onClick={() => void load()}
              className="flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-3 text-[12px] text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> 刷新
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div className="mb-3 flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/70 px-4 py-3">
          <Mail className="h-4 w-4 text-blue-600" />
          <div className="text-[12px] leading-5 text-blue-800">
            仅今日（{todayKey()} 起）完成的测评进入本板块；同一份门诊病历内的全部量表合并为一份综合心理测评报告（不同病历、不同就诊不合并），经本地 AI 解读后导出长图发送到患者邮箱；历史测评结果不参与发送。邮箱与“量表检查单”发送记录保持一致。
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[880px] table-fixed text-left text-[12px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="w-[110px] px-3 py-2.5 font-medium whitespace-nowrap">患者</th>
                <th className="px-3 py-2.5 font-medium">量表 / 结果</th>
                <th className="w-[120px] px-3 py-2.5 font-medium whitespace-nowrap">测评时间</th>
                <th className="w-[110px] px-3 py-2.5 font-medium whitespace-nowrap">AI 解读</th>
                <th className="w-[90px] px-3 py-2.5 font-medium whitespace-nowrap">发送状态</th>
                <th className="w-[100px] px-3 py-2.5 text-right font-medium whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> 正在加载测评结果…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    今日暂无已完成测评
                  </td>
                </tr>
              ) : (
                filtered.map((group) => (
                  <tr key={group.key} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="font-medium text-slate-800">{group.patientName}</div>
                      <div className="text-[11px] text-slate-400">
                        {group.gender || '—'} / {group.age || '—'} 岁
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-slate-700">综合心理测评报告（共 {group.records.length} 项）</div>
                      <div className="text-[11px] leading-5 text-slate-500">
                        {group.records
                          .map((r) => `${r.scaleName}${r.totalScore != null ? ` ${r.totalScore}分` : ''}`)
                          .join(' · ')}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-500">{group.testDate}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700">AI 实时生成</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {groupSent(group) ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> 已发送
                        </span>
                      ) : (
                        <span className="whitespace-nowrap rounded bg-amber-50 px-2 py-0.5 text-[11px] text-amber-700">未发送</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {groupSent(group) ? (
                        <button
                          type="button"
                          onClick={() => void openSend(group)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-slate-100 px-2.5 py-1.5 text-[12px] font-medium text-slate-600 hover:bg-slate-200"
                        >
                          <Send className="h-3.5 w-3.5" /> 重新发送
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void openSend(group)}
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-indigo-700"
                        >
                          <FileImage className="h-3.5 w-3.5" /> 生成并发送
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {target && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => !busy && setTarget(null)}>
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div>
                <h2 className="text-[15px] font-bold text-slate-800">发送测评结果</h2>
                <p className="text-[11px] text-slate-500">
                  {target.patientName} · 综合心理测评报告（共 {target.records.length} 项）
                </p>
              </div>
              <button type="button" onClick={() => setTarget(null)} disabled={busy} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 px-4 py-4">
              <label className="block text-[12px] font-medium text-slate-600">患者邮箱</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="例如 patient@example.com"
                className="h-9 w-full rounded-md border border-slate-200 px-3 text-[13px] outline-none focus:border-blue-400"
              />
              <div className="rounded-md bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
                该邮箱会按同一患者自动记忆；如需变更，可在“患者数据 → 患者邮箱”中修改。
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3">
              <button type="button" onClick={() => setTarget(null)} disabled={busy} className="rounded-md border border-slate-200 px-3 py-1.5 text-[12px] text-slate-600">
                取消
              </button>
              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-4 py-1.5 text-[12px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                {busy ? '生成并发送中…' : '发送结果'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicReportMailPage;
