/**
 * 患者端「查看PDF报告」：纯 HTML 报告单（A4 纸面），不依赖 React 报告组件，
 * 避免运行期异常导致“渲染加载失败”，同时保证与院内 PDF 报告单 1:1 的版式。
 */
import { scales } from '@client/src/data/scales';
import { EMBLEM_SRC } from '@client/src/utils/hospital-assets';

export interface PortalReportItem {
  id?: string;
  scaleKey: string;
  scaleName: string;
  answers?: number[];
  totalScore: number | null;
  rawScore?: number | null;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  factorScores?: Record<string, number>;
  createdAt?: string;
  userName?: string;
  gender?: string;
  age?: string | number;
  education?: string;
  maritalStatus?: string;
  department?: string;
  inpatientNo?: string;
}

export interface PortalReportOptions {
  items: PortalReportItem[];
  patientName: string;
  patientGender: string;
  patientAge: string;
  /** 医院名与英文名（与院内抬头一致） */
  hospitalName?: string;
  hospitalNameEn?: string;
  signName?: string;
}

interface ScaleFactor {
  index?: number[];
  count?: number;
}

interface ScaleLike {
  key: string;
  name: string;
  total?: number;
  reverse?: number[];
  oneBased?: boolean;
  factors?: Record<string, ScaleFactor>;
  scoreRule?: {
    maxScore?: number;
    cutOff?: number;
    levels?: { min: number; max: number; level: string; color?: string; diagnosis?: string; suggestion?: string; interpretation?: string }[];
  };
}

const HOSPITAL_CN = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";

const esc = (value: unknown): string => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const fmtDate = (value?: string): string => {
  if (!value) return '';
  const text = String(value);
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return text.slice(0, 10);
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`;
};

const findScale = (key: string, name: string): ScaleLike | undefined => {
  const raw = scales as unknown as Record<string, ScaleLike>;
  const list = Array.isArray(scales) ? (scales as unknown as ScaleLike[]) : Object.values(raw);
  return list.find((s) => s && s.key === key) || list.find((s) => s && s.name === name);
};

/** 单题得分：反向题按 4/3/2/1 计分，其余按 1/2/3/4 */
const itemScore = (scale: ScaleLike, answerIndex: number, idx: number): number => {
  const no = idx + 1;
  const reverse = Array.isArray(scale.reverse) && scale.reverse.indexOf(no) >= 0;
  return reverse ? 4 - answerIndex : answerIndex + 1;
};

const factorLevel = (avg: number): string => {
  if (avg >= 3) return '重度';
  if (avg >= 2) return '中度';
  if (avg >= 1.5) return '轻度';
  return '无';
};

const gaugeSvg = (score: number, level: string, color: string): string => {
  const parts: string[] = [];
  const cx = 150;
  const cy = 132;
  const r = 96;
  const polar = (value: number, radius: number) => {
    const angle = Math.PI - (value / 100) * Math.PI;
    return { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) };
  };
  const arc = (from: number, to: number, stroke: string) => {
    const a = polar(from, r);
    const b = polar(to, r);
    parts.push(`<path d="M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}" fill="none" stroke="${stroke}" stroke-width="26"/>`);
  };
  arc(0, 52, '#2fbf5c');
  arc(52, 63, '#f2c200');
  arc(63, 73, '#ef8a1f');
  arc(73, 100, '#d92b3a');
  // 刻度
  [0, 20, 40, 60, 80, 100].forEach((v) => {
    const p = polar(v, r + 22);
    parts.push(`<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" font-size="11" fill="#555" text-anchor="middle">${v}</text>`);
  });
  // 指针
  const needle = polar(Math.max(0, Math.min(100, score)), r - 12);
  parts.push(`<line x1="${cx}" y1="${cy}" x2="${needle.x.toFixed(1)}" y2="${needle.y.toFixed(1)}" stroke="#333" stroke-width="4" stroke-linecap="round"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="7" fill="#333"/>`);
  parts.push(`<text x="${cx}" y="${cy + 34}" font-size="19" font-weight="700" fill="#d92b3a" text-anchor="middle">标准分 ${score} 分</text>`);
  parts.push(`<text x="${cx}" y="${cy + 56}" font-size="13" fill="${color}" text-anchor="middle">${esc(level)}</text>`);
  return `<svg viewBox="0 0 300 200" width="300" height="200" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
};

const headerBlock = (title: string, subTitle: string, dateText: string): string => {
  const rows: string[] = [];
  rows.push(`<div class="hd">`);
  rows.push(`<img class="emblem" src="${EMBLEM_SRC}" alt="院徽"/>`);
  rows.push(`<div class="hd-text"><div class="cn">${esc(HOSPITAL_CN)}</div><div class="en">${esc(HOSPITAL_EN)}</div></div>`);
  rows.push(`</div>`);
  rows.push(`<div class="maintitle">${esc(title)}</div>`);
  if (subTitle) rows.push(`<div class="subtitle">${esc(subTitle)}</div>`);
  if (dateText) rows.push(`<div class="date">测评日期：${esc(dateText)}</div>`);
  return rows.join('');
};

const ageLabel = (value: unknown): string => {
  const text = String(value ?? '').trim();
  if (!text) return '';
  const num = text.replace(/[^\d.]/g, '');
  if (!num) return text;
  return `${Number(num) % 1 === 0 ? parseInt(num, 10) : num}岁`;
};

const personRow = (name: string, gender: string, age: string, education: string, marital: string): string => {
  const cells: string[] = [];
  cells.push(`<span>姓名：<b>${esc(name)}</b></span>`);
  cells.push(`<span>性别：<b>${esc(gender)}</b></span>`);
  cells.push(`<span>年龄：<b>${esc(age)}</b></span>`);
  cells.push(`<span>文化程度：<b>${esc(education)}</b></span>`);
  cells.push(`<span>婚姻状况：<b>${esc(marital)}</b></span>`);
  return `<div class="person">${cells.join('')}</div>`;
};

const sectionTitle = (text: string): string => `<div class="sec">${esc(text)}</div>`;

/* 暴力/自杀/外走三合一风险评估：患者端「查看PDF报告」沿用院内新版式，
   三维度分别给分、分级与处置建议，不再套通用量表报告模板 */
const RISK_DIMENSIONS: Array<{ label: string; short: string; factor: string }> = [
  { label: '暴力攻击风险', short: '暴力风险', factor: '暴力攻击风险' },
  { label: '自杀自伤风险', short: '自杀风险', factor: '自杀自伤风险' },
  { label: '外走风险', short: '外走风险', factor: '外走风险' },
];

const RISK_ADVICE: Record<string, Record<string, string>> = {
  暴力攻击风险: {
    低: '患者目前无明显暴力风险，需继续观察。',
    中: '患者存在中等暴力风险，需采取防范措施，关注情绪变化与冲动控制。',
    高: '患者存在高暴力风险，需采取防范措施，并做出应对攻击的计划。',
    极高: '患者存在极高暴力风险，需采取防范措施，加强监护并评估保护性约束，并做出应对暴力事件的预案。',
  },
  自杀自伤风险: {
    低: '患者目前无明显自杀风险，需继续观察。',
    中: '患者存在中等自杀风险，需采取防范措施，加强危险物品管理。',
    高: '患者存在高自杀风险，需采取防范措施，清除危险物品并加强监护。',
    极高: '患者存在极高自杀风险，需采取防范措施，加强监护，并做出应对相关风险事件的预案。',
  },
  外走风险: {
    低: '患者目前无明显外走风险，需继续观察。',
    中: '患者为外走中等风险，需采取防范措施。',
    高: '患者存在高外走风险，需采取防范措施，加强门禁与陪护管理。',
    极高: '患者存在极高外走风险，需采取防范措施，加强监护，并做出应对擅自离院事件的预案。',
  },
};

const buildRiskScale = (options: PortalReportOptions): string => {
  const item: any = options.items[0];
  const scale: any = findScale(item.scaleKey, item.scaleName);
  const answers: number[] = Array.isArray(item.answers) ? item.answers : [];
  const scoreOf = (factorName: string): number => {
    const saved = item.factorScores?.[factorName];
    if (typeof saved === 'number' && !Number.isNaN(saved)) return saved;
    const indexes = scale?.factors?.[factorName]?.index;
    if (Array.isArray(indexes) && indexes.length > 0) {
      return indexes.reduce((sum: number, idx: number) => sum + itemScore(scale, Number(answers[idx]) || 0, idx), 0);
    }
    return 0;
  };
  const maxOf = (factorName: string): number => {
    const conf = scale?.factors?.[factorName];
    const count = conf?.count ?? conf?.index?.length ?? 5;
    return Math.max(Number(count) * 3, 1);
  };
  const gradeOf = (score: number, max: number): string => {
    const ratio = max > 0 ? score / max : 0;
    if (score <= 0) return '低';
    if (ratio >= 0.67) return '极高';
    if (ratio >= 0.4) return '高';
    if (ratio >= 0.2) return '中';
    return '低';
  };
  const dims = RISK_DIMENSIONS.map((dim) => {
    const score = scoreOf(dim.factor);
    const max = maxOf(dim.factor);
    const grade = gradeOf(score, max);
    return { ...dim, score, max, grade, advice: RISK_ADVICE[dim.factor]?.[grade] || '' };
  });
  const total = Number(item.totalScore ?? dims.reduce((sum, dim) => sum + dim.score, 0));
  const rows: string[] = [];
  rows.push(`<div class="sheet risk-sheet" id="sheet">`);
  rows.push(`<div class="risk-no">编号：QEDT4H-${esc(String(item.id || '').replace(/-/g, '').slice(0, 12).toUpperCase())}</div>`);
  rows.push(headerBlock('风险评估表(暴力、自杀、外走)测试报告', '', ''));
  rows.push(`<div class="risk-date-row">测评日期：${esc(fmtDate(item.createdAt))}</div>`);
  rows.push(`<div class="risk-rule"></div>`);
  rows.push(`<div class="risk-person">`);
  rows.push(`<span>姓名：${esc(options.patientName || item.userName || '')}</span>`);
  rows.push(`<span>性别：${esc(options.patientGender || item.gender || '')}</span>`);
  rows.push(`<span>年龄：${esc(ageLabel(options.patientAge || item.age))}</span>`);
  rows.push(`<span>科室：${esc(item.department || '—')}</span>`);
  rows.push(`<span>住院号：${esc(item.inpatientNo || '—')}</span>`);
  rows.push(`</div>`);
  rows.push(`<table class="risk-table"><thead><tr><th style="width:50%">项目</th><th style="width:50%">项目得分</th></tr></thead><tbody>`);
  rows.push(`<tr><td>总分</td><td>${total}</td></tr>`);
  dims.forEach((dim) => {
    rows.push(`<tr><td>${esc(dim.short)}</td><td>${dim.score}</td></tr>`);
  });
  rows.push(`</tbody></table>`);
  rows.push(`<div class="risk-rule2"></div>`);
  rows.push(`<div class="risk-result-title">评估结果：</div>`);
  rows.push(`<div class="risk-total">总分：${total}。</div>`);
  dims.forEach((dim) => {
    rows.push(`<div class="risk-dim-label">${esc(dim.short)}</div>`);
    rows.push(`<div class="risk-dim-text">${esc(dim.advice)}</div>`);
  });
  rows.push(`<div class="risk-sign">`);
  rows.push(`<div>评估者：${esc(options.signName || '乐可')}</div>`);
  rows.push(`<div>审核者：${esc(options.signName || '乐可')}</div>`);
  rows.push(`<div>报告日期：${esc(fmtDate(item.createdAt))}</div>`);
  rows.push(`</div>`);
  rows.push(`</div>`);
  return rows.join('');
};

const buildSingleScale = (options: PortalReportOptions): string => {
  const item = options.items[0];
  const itemName = String(item.scaleName || '');
  if (item.scaleKey === 'vsr_risk' || (/暴力/.test(itemName) && /自杀/.test(itemName) && /外走/.test(itemName))) {
    return buildRiskScale(options);
  }
  const scale = findScale(item.scaleKey, item.scaleName);
  const levels = scale?.scoreRule?.levels || [];
  const standard = Number(item.totalScore ?? 0);
  const matched = levels.find((lv) => standard >= lv.min && standard <= lv.max);
  const levelName = item.resultLevel || matched?.level || '';
  const levelColor = matched?.color || '#333';
  const raw = (() => {
    if (typeof item.rawScore === 'number' && Number.isFinite(item.rawScore)) return item.rawScore;
    if (scale && Array.isArray(item.answers) && item.answers.length > 0) {
      let sum = 0;
      item.answers.forEach((ans, idx) => { sum += itemScore(scale, Number(ans) || 0, idx); });
      return sum;
    }
    return Number(item.totalScore ?? 0);
  })();
  const interpretation = matched?.interpretation || item.resultSuggestion || '';
  const diagnosis = item.resultDiagnosis || matched?.diagnosis || '';
  const rows: string[] = [];
  rows.push(`<div class="sheet" id="sheet">`);
  rows.push(`<div class="no">编号：QEDT4H-${esc(String(item.id || '').replace(/-/g, '').slice(0, 12).toUpperCase())}</div>`);
  const cleanName = String(item.scaleName || '').replace(/[（(](?:自评|他评)[）)]/g, '').trim();
  rows.push(headerBlock('心理测评报告单', cleanName, fmtDate(item.createdAt)));
  rows.push(`<div class="rule"></div>`);
  rows.push(personRow(
    options.patientName || item.userName || '',
    options.patientGender || item.gender || '',
    ageLabel(options.patientAge || item.age),
    item.education || '',
    item.maritalStatus || '',
  ));
  rows.push(sectionTitle('测验结果'));
  rows.push(`<table class="rtable"><thead><tr><th style="width:34%">项目</th><th style="width:22%">总粗分</th><th style="width:22%">标准分</th><th style="width:22%">严重程度</th></tr></thead><tbody>`);
  rows.push(`<tr><td>测评结果</td><td>${esc(raw)}</td><td>${esc(standard)}</td><td style="color:${levelColor};font-weight:700">${esc(levelName)}</td></tr>`);
  rows.push(`</tbody></table>`);
  if (interpretation) {
    rows.push(sectionTitle('结果解读'));
    rows.push(`<div class="quote">${esc(interpretation)}</div>`);
  }
  if (diagnosis) {
    rows.push(sectionTitle('临床诊断提示'));
    rows.push(`<div class="quote dark">${esc(diagnosis)}</div>`);
  }
  if (scale && standard >= 0) {
    rows.push(sectionTitle('得分梯度'));
    rows.push(`<div class="gauge">${gaugeSvg(standard, levelName, levelColor)}</div>`);
    const levelItems: string[] = [];
    levels.forEach((lv) => {
      levelItems.push(`<span><i style="background:${lv.color || '#999'}"></i>${esc(lv.level)}（${lv.min}-${lv.max}分）</span>`);
    });
    if (levelItems.length) rows.push(`<div class="legend"><span class="legend-label">临床分界值参考：</span>${levelItems.join('')}</div>`);
  }
  const factorEntries = scale?.factors ? Object.entries(scale.factors) : [];
  const factorRows: string[] = [];
  factorEntries.forEach(([name, factor], index) => {
    const idxList = Array.isArray(factor.index) ? factor.index : [];
    const count = factor.count || idxList.length || 1;
    let rawFactor = 0;
    if (scale && Array.isArray(item.answers) && idxList.length > 0) {
      idxList.forEach((i) => { rawFactor += itemScore(scale, Number(item.answers?.[i]) || 0, i); });
    } else if (item.factorScores && typeof item.factorScores[name] === 'number') {
      rawFactor = Number(item.factorScores[name]);
    }
    const avg = count > 0 ? rawFactor / count : 0;
    factorRows.push(`<tr><td>${index + 1}</td><td>${esc(name)}</td><td>${rawFactor}</td><td>${avg.toFixed(2)}</td><td style="color:#d92b3a">${factorLevel(avg)}</td></tr>`);
  });
  if (factorRows.length) {
    rows.push(sectionTitle('维度分析'));
    rows.push(`<table class="rtable"><thead><tr><th style="width:10%">序号</th><th style="width:42%">因子名称</th><th style="width:16%">原始分</th><th style="width:16%">均分</th><th style="width:16%">严重程度</th></tr></thead><tbody>${factorRows.join('')}</tbody></table>`);
  }
  rows.push(`<div class="sign">`);
  rows.push(`<div>评定者：${esc(options.signName || '乐可')}</div>`);
  rows.push(`<div>心理咨询师：${esc(options.signName || '乐可')}</div>`);
  rows.push(`<div>报告日期：${esc(fmtDate(item.createdAt))}</div>`);
  rows.push(`</div>`);
  rows.push(`</div>`);
  return rows.join('');
};

const buildCombined = (options: PortalReportOptions): string => {
  const first = options.items[0];
  const rows: string[] = [];
  rows.push(`<div class="sheet" id="sheet">`);
  rows.push(`<div class="no">编号：QEDT4H-${esc(String(first.id || '').replace(/-/g, '').slice(0, 12).toUpperCase())}</div>`);
  const body: string[] = [];
  body.push(headerBlock('心理测评结果报告单', '', ''));
  body.push(`<div class="rule"></div>`);
  body.push(`<div class="sec">【个人信息】</div>`);
  body.push(`<div class="info">`);
  body.push(`<div class="info-row"><span>姓　　名：<b>${esc(options.patientName || first.userName || '')}</b></span><span>性　　别：<b>${esc(options.patientGender || first.gender || '')}</b></span><span>年　　龄：<b>${esc(ageLabel(options.patientAge || first.age))}</b></span></div>`);
  body.push(`<div class="info-row"><span>测评日期：<b>${esc(fmtDate(first.createdAt))}</b></span><span>测试地点：<b>线上测试</b></span><span>报告医师：<b>${esc(options.signName || '乐可')}</b></span></div>`);
  body.push(`</div>`);
  body.push(`<div class="sec">【测评结果】</div>`);
  options.items.forEach((item, index) => {
    const scale = findScale(item.scaleKey, item.scaleName);
    const levels = scale?.scoreRule?.levels || [];
    const standard = Number(item.totalScore ?? 0);
    const matched = levels.find((lv) => standard >= lv.min && standard <= lv.max);
    const levelName = item.resultLevel || matched?.level || '';
    const raw = (() => {
      if (typeof item.rawScore === 'number' && Number.isFinite(item.rawScore)) return item.rawScore;
      if (scale && Array.isArray(item.answers) && item.answers.length > 0) {
        let sum = 0;
        item.answers.forEach((ans, i2) => { sum += itemScore(scale, Number(ans) || 0, i2); });
        return sum;
      }
      return standard;
    })();
    const rangeText = levels.length ? `${levels[0].min} ~ ${levels[levels.length - 1].max}` : '—';
    const interpretation = matched?.interpretation || item.resultSuggestion || '';
    const part: string[] = [];
    part.push(`<div class="scale-title">${index + 1}. ${esc(item.scaleName)}</div>`);
    part.push(`<table class="rtable"><thead><tr><th style="width:20%">标准分</th><th style="width:20%">总粗分</th><th style="width:25%">标准分范围</th><th style="width:35%">临床判断</th></tr></thead><tbody>`);
    part.push(`<tr><td style="font-weight:700">${esc(standard)}</td><td>${esc(raw)}</td><td>${esc(rangeText)}</td><td style="color:${matched?.color || '#d92b3a'}">${esc(item.resultDiagnosis || matched?.diagnosis || levelName)}</td></tr>`);
    part.push(`</tbody></table>`);
    if (levels.length) {
      const ruleText: string[] = [];
      levels.forEach((lv) => { ruleText.push(`${lv.min}-${lv.max} ${lv.level}`); });
      part.push(`<div class="judge">判断标准：${esc(ruleText.join('；'))}</div>`);
    }
    if (interpretation) {
      part.push(`<div class="sec small">结果解读</div>`);
      part.push(`<div class="text">${esc(interpretation)}</div>`);
    }
    const factorEntries = scale?.factors ? Object.entries(scale.factors) : [];
    if (factorEntries.length) {
      const bars: string[] = [];
      factorEntries.forEach(([name, factor]) => {
        const idxList = Array.isArray(factor.index) ? factor.index : [];
        const count = factor.count || idxList.length || 1;
        let rawFactor = 0;
        if (scale && Array.isArray(item.answers) && idxList.length > 0) {
          idxList.forEach((i2) => { rawFactor += itemScore(scale, Number(item.answers?.[i2]) || 0, i2); });
        }
        const avg = count > 0 ? rawFactor / count : 0;
        const pct = Math.max(4, Math.min(100, (avg / 4) * 100));
        bars.push(`<div class="bar-row"><span class="bar-name">${esc(name)}</span><span class="bar-track"><i style="width:${pct.toFixed(1)}%"></i></span><span class="bar-value">${avg.toFixed(2)}</span></div>`);
      });
      part.push(`<div class="sec small">${esc(String(item.scaleName).replace(/[（(](?:自评|他评)[）)]/g, '').trim())} 因子剖面</div>`);
      part.push(`<div class="bars">${bars.join('')}</div>`);
    }
    body.push(part.join(''));
  });
  body.push(`<div class="sec">各量表得分概览</div>`);
  const overview: string[] = [];
  options.items.forEach((item) => {
    const percent = Math.max(4, Math.min(100, Number(item.totalScore ?? 0)));
    const color = Number(item.totalScore ?? 0) >= 73 ? '#d92b3a' : Number(item.totalScore ?? 0) >= 63 ? '#ef8a1f' : Number(item.totalScore ?? 0) >= 53 ? '#f2c200' : '#2fbf5c';
    overview.push(`<div class="bar-row"><span class="bar-name wide">${esc(item.scaleName)}</span><span class="bar-track"><i style="width:${percent.toFixed(1)}%;background:${color}"></i></span><span class="bar-value">${esc(item.totalScore ?? '')} / 100 ${esc(item.resultLevel || '')}</span></div>`);
  });
  body.push(`<div class="bars">${overview.join('')}</div>`);
  body.push(`<div class="sign"><div>主试人：${esc(options.signName || '乐可')}</div><div>报告日期：${esc(fmtDate(first.createdAt))}</div></div>`);
  rows.push(body.join(''));
  rows.push(`</div>`);
  return rows.join('');
};

export const buildAssessReportHtml = (options: PortalReportOptions): string => {
  const isCombined = options.items.length > 1;
  const isRiskName = (name: string) => /暴力|自杀|自伤|外走/.test(name);
  /* 暴力/自杀/外走拆成三条独立量表时，也要合并成一张新版风险报告，
     不能落进通用综合报告模板 */
  const riskGroup = isCombined && options.items.every((item) => isRiskName(String(item.scaleName || '')));
  let body: string;
  if (riskGroup) {
    const factorScores: Record<string, number> = {};
    let total = 0;
    options.items.forEach((item) => {
      const name = String(item.scaleName || '');
      const score = Number(item.totalScore ?? 0) || 0;
      total += score;
      if (/暴力/.test(name)) factorScores['暴力攻击风险'] = score;
      else if (/自杀|自伤/.test(name)) factorScores['自杀自伤风险'] = score;
      else if (/外走/.test(name)) factorScores['外走风险'] = score;
    });
    body = buildRiskScale({
      ...options,
      items: [{
        ...options.items[0],
        scaleKey: 'vsr_risk',
        scaleName: '暴力、自杀、外走风险评估',
        factorScores,
        totalScore: total,
      }],
    });
  } else {
    body = isCombined ? buildCombined(options) : buildSingleScale(options);
  }
  const css = `
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;background:#fff}
  body{font-family:"Microsoft YaHei","PingFang SC","SimSun",serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact;overflow-x:hidden}
  .sheet{width:794px;padding:26px 30px 34px;background:#fff;transform-origin:top left}
  .no{text-align:right;font-size:12px;color:#444;margin-bottom:4px}
  .hd{display:flex;align-items:center;justify-content:center;gap:12px}
  .emblem{width:60px;height:60px;object-fit:contain;flex:0 0 auto}
  .hd-text{display:inline-flex;flex-direction:column;align-items:stretch}
  .cn{font-size:21px;font-weight:700;letter-spacing:2px;white-space:nowrap}
  .en{font-size:9.5px;color:#6b7280;white-space:nowrap;text-align:justify;text-align-last:justify;margin-top:2px}
  .maintitle{text-align:center;font-size:23px;font-weight:700;letter-spacing:5px;margin-top:14px}
  .subtitle{text-align:center;font-size:15px;font-weight:700;margin-top:8px;color:#222}
  .date{text-align:right;font-size:12.5px;color:#333;margin-top:6px}
  .rule{border-top:2px solid #111;margin:10px 0 12px}
  .person{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#333;white-space:nowrap}
  .risk-no{text-align:right;font-size:12px;color:#333;margin-bottom:6px}
  .risk-date-row{text-align:right;font-size:13px;color:#333;margin-top:2px}
  .risk-rule{border-top:2px solid #333;margin:4px 0 10px}
  .risk-rule2{height:2px;background:#333;margin:0 0 16px}
  .risk-person{display:grid;grid-template-columns:repeat(5,1fr);gap:2px 0;font-size:13px;line-height:2;margin-bottom:8px;color:#333;white-space:nowrap}
  table.risk-table{width:100%;border-collapse:collapse;table-layout:fixed}
  table.risk-table th,table.risk-table td{border:1px solid #333;font-size:13px;padding:7px 6px;text-align:center;line-height:1.6}
  table.risk-table th{background:#f2f2f2;font-weight:700}
  .risk-result-title{font-size:15px;font-weight:700;margin:0 0 8px}
  .risk-total{font-size:13.5px;line-height:1.95;color:#222;margin:0 0 6px;text-indent:2em}
  .risk-dim-label{font-size:14px;font-weight:700;line-height:2;color:#111;margin-top:4px}
  .risk-dim-text{font-size:13.5px;line-height:1.95;color:#222;text-indent:2em}
  .risk-sign{margin-top:30px;border-top:1.4px solid #333;padding-top:12px;display:flex;justify-content:flex-end;gap:18px;font-size:13.5px;color:#111;min-height:64px;align-items:flex-end}
  .sec{font-size:15px;font-weight:700;margin:16px 0 8px}
  .sec.small{font-size:13.5px;margin:12px 0 6px}
  table.rtable{width:100%;border-collapse:collapse;table-layout:fixed}
  table.rtable th,table.rtable td{border:1px solid #333;font-size:13px;padding:6px 4px;text-align:center;line-height:1.6;word-break:break-word}
  table.rtable th{background:#f4f5f7;font-weight:700}
  .quote{border-left:4px solid #d92b3a;background:#eef2f7;padding:10px 12px;font-size:13px;line-height:1.9;color:#333;text-indent:2em}
  .quote.dark{border-left-color:#111;text-indent:2em}
  .gauge{display:flex;justify-content:center;margin:6px 0 2px}
  .legend{font-size:11.5px;color:#444;display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:4px}
  .legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
  .legend-label{font-weight:700}
  .scale-title{font-size:15px;font-weight:700;margin:14px 0 6px}
  .judge{font-size:12px;color:#555;background:#f7f8fa;border:1px solid #e3e6ea;border-top:none;padding:5px 8px}
  .text{font-size:13px;line-height:1.95;color:#333;text-indent:2em}
  .bars{display:flex;flex-direction:column;gap:6px;margin:6px 0}
  .bar-row{display:flex;align-items:center;gap:8px;font-size:12px}
  .bar-name{width:120px;text-align:right;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bar-name.wide{width:196px;font-size:11.5px}
  .bar-track{flex:1;height:12px;background:#eef0f3;border-radius:2px;overflow:hidden}
  .bar-track i{display:block;height:100%;background:#d92b3a}
  .bar-value{width:124px;color:#333;font-size:11.5px;white-space:nowrap;text-align:right}
  .info{font-size:13px;line-height:2.1;color:#333}
  .info-row{display:grid;grid-template-columns:352px 1fr 1fr;align-items:baseline}
  .info-row span{white-space:nowrap;min-width:0}
  .info-row span:nth-child(2){justify-self:start}
  .info-row span:nth-child(3){justify-self:end;text-align:right}
  .sign{margin-top:26px;text-align:right;font-size:13px;line-height:2.1;color:#111}
  @media print{
    @page{size:A4;margin:10mm}
    html,body{overflow:visible}
    .sheet{width:auto;max-width:none;padding:0;transform:none!important;margin:0!important}
  }
  `;
  const fitScript = `<script>(function(){var s=document.getElementById('sheet');if(!s)return;function fit(){var w=document.documentElement.clientWidth;var k=Math.min(1,w/794);s.style.transform='scale('+k+')';s.style.marginLeft=Math.max(0,(w-794*k)/2)+'px';s.style.marginBottom=(-(1-k)*s.offsetHeight)+'px';}fit();window.addEventListener('resize',fit);})();</script>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=794"><title>${esc(isCombined ? '心理测评结果报告单' : '心理测评报告单')}</title><style>${css}</style></head><body>${body}${fitScript}</body></html>`;
};
