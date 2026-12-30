/**
 * 患者端「查看PDF报告」：纯 HTML 报告单（A4 纸面），不依赖 React 报告组件，
 * 避免运行期异常导致“渲染加载失败”，同时保证与院内 PDF 报告单 1:1 的版式。
 */
import { scales } from '@client/src/data/scales';
import { EMBLEM_SRC } from '@client/src/utils/hospital-assets';
import { buildTypeResult, isTypeScale } from '@client/src/utils/scale-type-report';
import { buildFactorLines } from '@client/src/utils/scale-factor-report';
import { buildSingleDimensionRow } from '@client/src/utils/single-dimension-report';
import { getScaleReportTemplate } from '@client/src/utils/scale-report-template';
import { getScaleClinicalNote } from '@client/src/data/scale-notes';
import { buildTypeRadarSvg } from '@client/src/utils/type-radar';
import { buildScoreGaugeModel, type ScoreGaugeModel } from '@client/src/utils/score-gauge';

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
    /** 有标准分换算公式时，报告主分数为标准分 */
    toStandard?: unknown;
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

/**
 * 得分梯度仪表盘：每个量表用它自己的满量程与自己的分档阈值画色段，
 * 严禁所有量表共用 0-100 的通用四段色带。
 */
const gaugeSvg = (
  score: number,
  level: string,
  color: string,
  model: ScoreGaugeModel,
  scoreCaption: string,
): string => {
  const parts: string[] = [];
  const cx = 150;
  const cy = 132;
  const r = 96;
  const max = model.max > 0 ? model.max : 100;
  const ratioOf = (value: number) => Math.max(0, Math.min(1, value / max));
  const polar = (value: number, radius: number) => {
    const angle = Math.PI - ratioOf(value) * Math.PI;
    return { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) };
  };
  const arc = (from: number, to: number, stroke: string) => {
    if (to - from < 1e-6) return;
    const a = polar(from, r);
    const b = polar(to, r);
    parts.push(
      `<path d="M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}" fill="none" stroke="${stroke}" stroke-width="26"/>`,
    );
  };
  model.bands.forEach((band) => arc(band.from, band.to, band.color));
  // 刻度：0、量表自身分档边界、满量程
  model.ticks.forEach((v) => {
    const p = polar(v, r + 20);
    const shown = Number.isInteger(v) ? String(v) : v.toFixed(1);
    parts.push(`<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" font-size="11" fill="#555" text-anchor="middle">${shown}</text>`);
  });
  // 指针
  const clamped = Math.max(0, Math.min(max, score));
  const needle = polar(clamped, r - 20);
  parts.push(`<line x1="${cx}" y1="${cy}" x2="${needle.x.toFixed(1)}" y2="${needle.y.toFixed(1)}" stroke="#333" stroke-width="4" stroke-linecap="round"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="7" fill="#333"/>`);
  parts.push(`<text x="${cx}" y="${cy + 34}" font-size="19" font-weight="700" fill="#d92b3a" text-anchor="middle">${scoreCaption} ${score} 分</text>`);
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

/** 单量表报告尾部（评定者签名与日期），正常量表与类型型量表共用 */
const finishSingleScale = (
  rows: string[],
  item: PortalReportItem,
  options: PortalReportOptions,
): string => {
  rows.push(`<div class="sign">`);
  rows.push(`<div>评定者：${esc(options.signName || '乐可')}</div>`);
  rows.push(`<div>心理咨询师：${esc(options.signName || '乐可')}</div>`);
  rows.push(`<div>报告日期：${esc(fmtDate(item.createdAt))}</div>`);
  rows.push(`</div>`);
  rows.push(`</div>`);
  return rows.join('');
};

/** 把「INFP（理想主义的倾听者）」拆成代号与类型名称；拆分不出时只返回代号 */
const splitTypeLevel = (level: string): { code: string; name: string } => {
  const text = String(level || '').trim();
  const matched = text.match(/^([A-Za-z0-9+\-]{2,12})\s*[（(](.+?)[）)]\s*$/);
  if (matched) return { code: matched[1].toUpperCase(), name: matched[2].trim() };
  return { code: text, name: '' };
};

const buildSingleScale = (options: PortalReportOptions): string => {
  const item = options.items[0];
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
  const matchedIdx = matched ? levels.indexOf(matched) : 0;
  const clinicalNote = getScaleClinicalNote(item.scaleKey, matchedIdx < 0 ? 0 : matchedIdx, levels.length);
  const noteText = clinicalNote ? `${clinicalNote.about}${clinicalNote.band}` : '';
  const tpl = scale ? getScaleReportTemplate(scale) : getScaleReportTemplate({ key: item.scaleKey, category: '' });

  /* 类型型量表（MBTI/大五/DISC/九型/16PF/气质等）：报告只出人格类型与维度偏好，
     不出「总粗分/标准分/严重程度」，也不出现症状严重度结论。 */
  const factorScoresFromAnswers: Record<string, number> = (() => {
    const stored = item.factorScores || {};
    const out: Record<string, number> = { ...stored };
    if (!scale?.factors) return out;
    Object.entries(scale.factors).forEach(([name, factor]) => {
      if (typeof out[name] === 'number') return;
      const idxList = Array.isArray(factor.index) ? factor.index : [];
      if (!idxList.length || !Array.isArray(item.answers)) return;
      let sum = 0;
      idxList.forEach((i) => { sum += itemScore(scale, Number(item.answers?.[i]) || 0, i); });
      out[name] = sum;
    });
    return out;
  })();
  const typeReport = isTypeScale({ key: item.scaleKey, category: 'personality' })
    ? buildTypeResult(scale ?? { key: item.scaleKey, factors: {} }, factorScoresFromAnswers)
    : null;

  const typeDimensions = typeReport ? typeReport.dimensions : [];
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
  rows.push(sectionTitle(tpl.resultTitle));
  if (typeReport) {
    const typeParts = splitTypeLevel(typeReport.level);
    const prefText = typeDimensions.map((dim) => dim.preference).join('；');
    rows.push(`<table class="rtable"><thead><tr><th style="width:24%">测评项目</th><th style="width:20%">类型</th><th style="width:30%">类型名称</th><th style="width:26%">维度倾向</th></tr></thead><tbody>`);
    rows.push(`<tr><td>${esc(cleanName || item.scaleName)}</td><td style="font-weight:700">${esc(typeParts.code || typeReport.level)}</td><td>${esc(typeParts.name || '—')}</td><td style="text-align:left">${esc(prefText || '—')}</td></tr>`);
    rows.push(`</tbody></table>`);
    if (typeDimensions.length) {
      rows.push(sectionTitle('人格剖析图'));
      rows.push(`<div class="radar">${buildTypeRadarSvg(typeDimensions)}</div>`);
      rows.push(`<div class="cap">雷达图显示各维度在本量表上的偏好强度（占该维度题数的百分比），越靠外表示该维度偏好越明显。</div>`);
      rows.push(sectionTitle(tpl.factorSectionTitle));
      const dimRows = typeDimensions.map((dim, i) => `<tr><td>${i + 1}</td><td style="text-align:left">${esc(dim.name)}</td><td>${dim.count > 0 ? `${dim.score} / ${dim.count}` : esc(dim.score)}</td><td>${dim.count > 0 ? `${Math.round((dim.score / dim.count) * 100)}%` : '—'}</td><td>${esc(dim.preference)}</td></tr>`);
      rows.push(`<table class="rtable"><thead><tr><th style="width:10%">序号</th><th style="width:36%">维度</th><th style="width:18%">选择次数</th><th style="width:16%">占比</th><th style="width:20%">倾向</th></tr></thead><tbody>${dimRows.join('')}</tbody></table>`);
    }
    rows.push(sectionTitle('结果解读'));
    rows.push(`<div class="quote">${esc(noteText || typeReport.diagnosis)}</div>`);
    if (noteText) {
      rows.push(`<div class="text">${esc(typeReport.diagnosis)}</div>`);
    }
    rows.push(sectionTitle(tpl.suggestionTitle));
    rows.push(`<div class="quote">${esc(clinicalNote?.advice || typeReport.suggestion)}</div>`);
    return finishSingleScale(rows, item, options);
  }
  rows.push(`<table class="rtable"><thead><tr><th style="width:34%">${esc(tpl.itemLabel)}</th><th style="width:22%">${esc(tpl.totalLabel)}</th><th style="width:22%">${esc(tpl.standardLabel)}</th><th style="width:22%">${esc(tpl.levelLabel)}</th></tr></thead><tbody>`);
  rows.push(`<tr><td>${esc(tpl.resultTitle)}</td><td>${esc(raw)}</td><td>${esc(standard)}</td><td style="color:${levelColor};font-weight:700">${esc(levelName)}</td></tr>`);
  rows.push(`</tbody></table>`);
  const shownInterpretation = noteText || interpretation;
  if (shownInterpretation) {
    rows.push(sectionTitle('结果解读'));
    rows.push(`<div class="quote">${esc(shownInterpretation)}</div>`);
  }
  if (diagnosis) {
    rows.push(sectionTitle(tpl.diagnosisTitle));
    rows.push(`<div class="quote dark">${esc(diagnosis)}</div>`);
  }
  if (clinicalNote?.advice) {
    rows.push(sectionTitle(tpl.suggestionTitle));
    rows.push(`<div class="quote">${esc(clinicalNote.advice)}</div>`);
  }
  if (scale && standard >= 0) {
    rows.push(sectionTitle('得分梯度'));
    const gaugeModel = buildScoreGaugeModel(levels, standard, scale?.scoreRule?.maxScore);
    const scoreCaption = scale?.scoreRule?.toStandard ? '标准分' : '总分';
    rows.push(`<div class="gauge">${gaugeSvg(standard, levelName, levelColor, gaugeModel, scoreCaption)}</div>`);
    if (levels.length) {
      rows.push(sectionTitle(`${tpl.levelLabel}分级说明`));
      const lvRows = levels.map((lv) => {
        const active = lv.level === levelName;
        const meaning = String(lv.diagnosis || lv.interpretation || lv.suggestion || '').trim();
        return `<tr${active ? ' style="background:#fff7f7;font-weight:700"' : ''}><td style="color:${lv.color || '#333'}">${esc(lv.level)}</td><td>${lv.min}-${lv.max}</td><td style="text-align:left">${esc(meaning || '—')}</td></tr>`;
      });
      rows.push(`<table class="rtable"><thead><tr><th style="width:22%">${esc(tpl.levelLabel)}</th><th style="width:18%">分数区间</th><th style="width:60%">该等级含义</th></tr></thead><tbody>${lvRows.join('')}</tbody></table>`);
    }
  }
  const factorLines = buildFactorLines(scale as Parameters<typeof buildFactorLines>[0], factorScoresFromAnswers);
  if (factorLines.length) {
    const rowsHtml = factorLines.map((line) =>
      `<tr><td>${esc(line.name)}</td><td>${line.raw}${line.count > 0 ? ` / ${line.count}` : ''}</td><td>${esc(line.position)}</td><td style="text-align:left">${esc(line.desc)}</td></tr>`,
    );
    rows.push(sectionTitle(tpl.factorSectionTitle));
    rows.push(`<table class="rtable"><thead><tr><th style="width:24%">维度</th><th style="width:14%">得分</th><th style="width:14%">相对位置</th><th style="width:48%">维度含义</th></tr></thead><tbody>${rowsHtml.join('')}</tbody></table>`);
  } else if (scale) {
    /* 单维度量表（没有 ≥2 个可计分维度）：补一行「量表总分」维度明细，
       与页面报告口径一致，分数与分档取该量表自身 levels。 */
    const singleDimRow = buildSingleDimensionRow(scale, { __total__: raw });
    if (singleDimRow) {
      const singleRowHtml = `<tr><td>${esc(singleDimRow.name)}</td><td>${Number.isInteger(singleDimRow.raw) ? singleDimRow.raw : singleDimRow.raw.toFixed(1)}</td><td style="color:${singleDimRow.color};font-weight:700">${esc(singleDimRow.level)}</td><td style="text-align:left">${esc(singleDimRow.count > 0 ? `共 ${singleDimRow.count} 题，条目均分 ${singleDimRow.avg === null ? '-' : singleDimRow.avg.toFixed(2)}，按本量表分级属「${singleDimRow.level}」。` : '')}</td></tr>`;
      rows.push(sectionTitle(tpl.factorSectionTitle));
      rows.push(`<table class="rtable"><thead><tr><th style="width:24%">维度</th><th style="width:14%">得分</th><th style="width:14%">结果等级</th><th style="width:48%">说明</th></tr></thead><tbody>${singleRowHtml}</tbody></table>`);
    }
  }
  return finishSingleScale(rows, item, options);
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
    const matchedIdx2 = matched ? levels.indexOf(matched) : 0;
    const clinicalNote2 = getScaleClinicalNote(item.scaleKey, matchedIdx2 < 0 ? 0 : matchedIdx2, levels.length);
    const noteText2 = clinicalNote2 ? `${clinicalNote2.about}${clinicalNote2.band}` : '';
    const shownInterpretation2 = noteText2 || interpretation;
    const part: string[] = [];
    part.push(`<div class="scale-title">${index + 1}. ${esc(item.scaleName)}</div>`);
    if (isTypeScale({ key: item.scaleKey, category: 'personality' })) {
      const fs: Record<string, number> = { ...(item.factorScores || {}) };
      if (scale?.factors) {
        Object.entries(scale.factors).forEach(([name, factor]) => {
          if (typeof fs[name] === 'number') return;
          const idxList = Array.isArray(factor.index) ? factor.index : [];
          if (!idxList.length || !Array.isArray(item.answers)) return;
          let sum = 0;
          idxList.forEach((i2) => { sum += itemScore(scale, Number(item.answers?.[i2]) || 0, i2); });
          fs[name] = sum;
        });
      }
      const typeRes = buildTypeResult(scale ?? { key: item.scaleKey, factors: {} }, fs);
      const tplItem = getScaleReportTemplate(scale ?? { key: item.scaleKey, category: 'personality' });
      const typeParts = splitTypeLevel(typeRes.level);
      const prefText = typeRes.dimensions.map((dim) => dim.preference).join('；');
      part.push(`<table class="rtable"><thead><tr><th style="width:24%">测评项目</th><th style="width:20%">类型</th><th style="width:30%">类型名称</th><th style="width:26%">维度倾向</th></tr></thead><tbody>`);
      part.push(`<tr><td>${esc(String(item.scaleName).replace(/[（(](?:自评|他评)[）)]/g, '').trim())}</td><td style="font-weight:700">${esc(typeParts.code || typeRes.level)}</td><td>${esc(typeParts.name || '—')}</td><td style="text-align:left">${esc(prefText || '—')}</td></tr>`);
      part.push(`</tbody></table>`);
      if (typeRes.dimensions.length) {
        part.push(`<div class="sec small">人格剖析图</div>`);
        part.push(`<div class="radar">${buildTypeRadarSvg(typeRes.dimensions, 210)}</div>`);
        const dimRows = typeRes.dimensions.map((dim, i) => `<tr><td>${i + 1}</td><td style="text-align:left">${esc(dim.name)}</td><td>${dim.count > 0 ? `${dim.score} / ${dim.count}` : esc(dim.score)}</td><td>${dim.count > 0 ? `${Math.round((dim.score / dim.count) * 100)}%` : '—'}</td><td>${esc(dim.preference)}</td></tr>`);
        part.push(`<table class="rtable"><thead><tr><th style="width:10%">序号</th><th style="width:36%">${esc(tplItem.factorNameLabel)}</th><th style="width:18%">选择次数</th><th style="width:16%">占比</th><th style="width:20%">倾向</th></tr></thead><tbody>${dimRows.join('')}</tbody></table>`);
      }
      part.push(`<div class="sec small">结果解读</div>`);
      part.push(`<div class="text">${esc(noteText2 || typeRes.diagnosis)}</div>`);
      part.push(`<div class="sec small">${esc(tplItem.suggestionTitle)}</div>`);
      part.push(`<div class="text">${esc(clinicalNote2?.advice || typeRes.suggestion)}</div>`);
      body.push(part.join(''));
      return;
    }
    const tplRow = getScaleReportTemplate(scale ?? { key: item.scaleKey, category: '' });
    part.push(`<table class="rtable"><thead><tr><th style="width:20%">${esc(tplRow.standardLabel)}</th><th style="width:20%">${esc(tplRow.totalLabel)}</th><th style="width:25%">${esc(tplRow.standardLabel)}范围</th><th style="width:35%">${esc(tplRow.levelLabel)}</th></tr></thead><tbody>`);
    part.push(`<tr><td style="font-weight:700">${esc(standard)}</td><td>${esc(raw)}</td><td>${esc(rangeText)}</td><td style="color:${matched?.color || '#d92b3a'}">${esc(item.resultDiagnosis || matched?.diagnosis || levelName)}</td></tr>`);
    part.push(`</tbody></table>`);
    if (levels.length) {
      const ruleText: string[] = [];
      levels.forEach((lv) => { ruleText.push(`${lv.min}-${lv.max} ${lv.level}`); });
      part.push(`<div class="judge">${esc(tplRow.levelLabel)}分界值参考：${esc(ruleText.join('；'))}</div>`);
    }
    if (shownInterpretation2) {
      part.push(`<div class="sec small">结果解读</div>`);
      part.push(`<div class="text">${esc(shownInterpretation2)}</div>`);
    }
    const factorEntries = scale?.factors ? Object.entries(scale.factors) : [];
    if (factorEntries.length) {
      const bars: string[] = [];
      const fsMap: Record<string, number> = { ...(item.factorScores || {}) };
      factorEntries.forEach(([name, factor]) => {
        if (typeof fsMap[name] === 'number') return;
        const idxList = Array.isArray(factor.index) ? factor.index : [];
        if (!idxList.length || !Array.isArray(item.answers)) return;
        let sum = 0;
        idxList.forEach((i2) => { sum += itemScore(scale, Number(item.answers?.[i2]) || 0, i2); });
        fsMap[name] = sum;
      });
      const lines = buildFactorLines(scale as Parameters<typeof buildFactorLines>[0], fsMap);
      const maxRaw = lines.length ? Math.max(...lines.map((l) => l.raw)) : 0;
      lines.forEach((line) => {
        const pct = maxRaw > 0 ? Math.max(4, Math.min(100, (line.raw / maxRaw) * 100)) : 4;
        bars.push(`<div class="bar-row"><span class="bar-name">${esc(line.name)}</span><span class="bar-track"><i style="width:${pct.toFixed(1)}%"></i></span><span class="bar-value">${line.raw}${line.count > 0 ? ` / ${line.count}` : ''} ${esc(line.position)}</span></div>`);
      });
      part.push(`<div class="sec small">${esc(String(item.scaleName).replace(/[（(](?:自评|他评)[）)]/g, '').trim())} 因子剖面</div>`);
      part.push(`<div class="bars">${bars.join('')}</div>`);
    }
    body.push(part.join(''));
  });
  body.push(`<div class="sec">各量表得分概览</div>`);
  const overview: string[] = [];
  options.items.forEach((item) => {
    if (isTypeScale({ key: item.scaleKey, category: 'personality' })) {
      overview.push(`<div class="bar-row"><span class="bar-name wide">${esc(item.scaleName)}</span><span class="bar-value" style="flex:1;text-align:right">${esc(item.resultLevel || '类型分析完成')}</span></div>`);
      return;
    }
    const sc = findScale(item.scaleKey, item.scaleName);
    const maxScore = Number(sc?.scoreRule?.maxScore ?? 0);
    const total = Number(item.totalScore ?? 0);
    const percent = maxScore > 0 ? Math.max(4, Math.min(100, (total / maxScore) * 100)) : 100;
    const color = '#33a06f';
    overview.push(`<div class="bar-row"><span class="bar-name wide">${esc(item.scaleName)}</span><span class="bar-track"><i style="width:${percent.toFixed(1)}%;background:${color}"></i></span><span class="bar-value">${esc(total)}${maxScore > 0 ? ` / ${maxScore}` : ''} ${esc(item.resultLevel || '')}</span></div>`);
  });
  body.push(`<div class="bars">${overview.join('')}</div>`);
  body.push(`<div class="sign"><div>主试人：${esc(options.signName || '乐可')}</div><div>报告日期：${esc(fmtDate(first.createdAt))}</div></div>`);
  rows.push(body.join(''));
  rows.push(`</div>`);
  return rows.join('');
};

export const buildAssessReportHtml = (options: PortalReportOptions): string => {
  const isCombined = options.items.length > 1;
  const body = isCombined ? buildCombined(options) : buildSingleScale(options);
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
  .radar{display:flex;justify-content:center;margin:4px 0 2px}
  .cap{font-size:11.5px;color:#555;text-align:center;margin-bottom:4px}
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
