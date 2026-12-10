import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import type { Patient } from '@client/src/data/patients';

/** 患者基本信息上下文（供 AI 生成文书时引用） */
export function patientContextLine(p: Patient | null | undefined): string {
  if (!p) return '（当前未选择患者，以下信息留空，按模板占位生成）';
  const parts: string[] = [];
  if (p.name) parts.push(`姓名：${p.name}`);
  if (p.gender) parts.push(`性别：${p.gender}`);
  if (p.age != null && String(p.age) !== '') parts.push(`年龄：${p.age}`);
  if (p.department) parts.push(`科别：${p.department}`);
  if (p.ward) parts.push(`病区：${p.ward}`);
  if (p.bedNo) parts.push(`床号：${p.bedNo}`);
  if (p.patientNo) parts.push(`住院/门诊号：${p.patientNo}`);
  if (p.admissionDate) parts.push(`入院日期：${p.admissionDate}`);
  if (p.diagnosis) parts.push(`诊断：${p.diagnosis}`);
  if (p.phone) parts.push(`联系电话：${p.phone}`);
  if (p.outpatientNo) parts.push(`门诊号：${p.outpatientNo}`);
  if (p.inpatientNo) parts.push(`住院号：${p.inpatientNo}`);
  if (!p.outpatientNo && !p.inpatientNo && p.patientNo) {
    const label = /^MZ/i.test(p.patientNo) ? '门诊号' : /^ZY/i.test(p.patientNo) ? '住院号' : '编号';
    parts.push(`${label}：${p.patientNo}`);
  }
  return parts.join('，') || '（患者信息为空）';
}

function escapeRegExp(text: string): string {
  return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function stripLeadingFieldHeading(text: string, label?: string): string {
  const lines = String(text || '').split(/\n+/);
  const headingRe = label
    ? new RegExp(`^【?\\s*${escapeRegExp(label)}\\s*】?\\s*[：: ]?\\s*`)
    : /^【[^】]{1,20}】\s*[：:]?\s*/;
  const out: string[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.length > 24) {
      out.push(rawLine);
      continue;
    }
    if (headingRe.test(line)) {
      const stripped = line.replace(headingRe, '').trim();
      if (stripped) out.push(stripped);
      continue;
    }
    out.push(rawLine);
  }
  let joined = out.join('\n').trim();
  // 首行超长时上面的逐行判断会保留“既往史：”这类前缀，这里再按字段名去掉一次开头标签
  if (label) {
    joined = joined
      .replace(new RegExp(`^【?\\s*${escapeRegExp(label)}\\s*】?\\s*[：:]\\s*`), '')
      .trim();
  }
  return joined;
}

export interface NarrativeIdentityPatient {
  name?: string;
  gender?: string;
  age?: string | number;
  department?: string;
  ward?: string;
  bedNo?: string;
  inpatientNo?: string;
  outpatientNo?: string;
  patientNo?: string;
  idCard?: string;
  phone?: string;
  address?: string;
  diagnosis?: string;
}

export function sanitizeNarrativeIdentity(text: string, patient: NarrativeIdentityPatient | null | undefined): string {
  let s = String(text || '');
  if (!patient) return s;

  // 姓名直接删除，不再替换成“患者”：句首通常已有“患者”，替换会得到“患者，患者”。
  const name = String(patient.name || '').trim();
  if (name) s = s.split(name).join('');

  const exactReplacements: Array<[string, string]> = [
    [patient.department || '', '相关科室'],
    [patient.ward || '', '所在病区'],
    [patient.bedNo || '', ''],
    [patient.inpatientNo || '', ''],
    [patient.outpatientNo || '', ''],
    [patient.patientNo || '', ''],
    [patient.idCard || '', ''],
    [patient.phone || '', ''],
    [patient.address || '', ''],
    [patient.diagnosis || '', '本次诊断'],
  ];
  for (const [raw, replacement] of exactReplacements) {
    const value = String(raw || '').trim();
    if (value) s = s.split(value).join(replacement);
  }

  const genderText = String(patient.gender || '').trim();
  const ageText = patient.age != null ? String(patient.age).trim() : '';
  if (genderText || ageText) {
    const genderAlt = genderText === '男' ? '男性|男' : genderText === '女' ? '女性|女' : escapeRegExp(genderText);
    // 只删除紧跟在“患者/患者为”后的性别年龄短语，保留句子主干；
    // 避免把“患者为17岁男性”拆成“患者为患者男性”，或把“患者，男，17岁”拆成“患者，患者”。
    const genderAge = [
      genderAlt && ageText ? `(?:${genderAlt})(?:[，,、\\s]*${escapeRegExp(ageText)}\\s*岁)?` : '',
      ageText ? `${escapeRegExp(ageText)}\\s*岁${genderAlt ? `(?:[，,、\\s]*(?:${genderAlt}))?` : ''}` : '',
    ].filter(Boolean).join('|');
    if (genderAge) {
      const re = new RegExp(`(患者(?:为)?)[，,、\\s]*(?:${genderAge})`, 'g');
      s = s.replace(re, '$1');
    }
    // “患者为”后面没有实际内容时，收成“患者”。
    s = s.replace(/患者为(?=[，,。；;\s]|$)/g, '患者');
  }

  return s
    .replace(/患者为患者/g, '患者')
    .replace(/患者[，,、\s]*患者/g, '患者')
    .replace(/([，,、])\s*[，,、]+/g, '，')
    .replace(/相关科室\s*所在病区/g, '相关科室及所在病区')
    .trim();
}

export function dedupeNarrativeBlocks(text: string): string {
  const blocks = String(text || '').split(/\n+/).map((b) => b.trim()).filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const block of blocks) {
    const key = block.replace(/\s+/g, '');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(block);
  }
  return out.join('\n');
}

/** 各文书类型的写作角色与要点 */
const DOC_SYSTEM: Record<string, string> = {
  'inpatient-record':
    '你是精神科住院病历书写助理。严格按以下分节输出，每节以【节名】开头、内容写在下一行：【主诉】【现病史】【既往史】【个人史】【家族史】【体格检查】【辅助检查】【初步诊断】【诊断依据】【鉴别诊断】【诊疗计划】。不要复述患者姓名、性别、年龄、科别、病区、床号、门诊号、住院号、入院日期（表头已列出）。信息不足处用“未提供”或占位横线标注，不得编造具体检查数值与既往病史。使用规范病历书面语，分点清晰。',
  'discharge-summary':
    '你是精神科出院小结书写助理。请依据患者信息、入院情况与现有草稿，撰写出院小结：入院诊断、入院情况、诊疗经过、出院情况、出院诊断、出院医嘱与随访建议。信息不足处留占位，不得编造检查结果。语言简洁、条理清楚。',
  'first-course':
    '你是精神科首次病程记录书写助理。请撰写首次病程记录：病例特点、初步诊断、诊断依据、鉴别诊断、诊疗计划。信息不足处留占位，不得编造。',
  'daily-course':
    '你是精神科日常病程记录书写助理。只写“本次写作要求”和现有草稿中明确出现的信息，允许同义扩写，但严禁新增任何未出现的症状、情绪、睡眠、饮食、二便、体重、行为、自杀或自伤意念、查体体征、检查结果、药物与剂量。可补充“继续观察病情变化、按计划治疗”这类不含具体事实的通用医嘱；信息不足时直接收尾，不要虚构细节凑字数。',
  'consultation':
    '你是会诊记录书写助理。请撰写会诊意见：病情摘要、会诊目的、会诊所见、建议与处理意见。信息不足处留占位。',
  'discussion':
    '你是病例讨论记录书写助理。请整理病例讨论要点：病史摘要、讨论意见、诊断与治疗结论。信息不足处留占位。',
  'surgery-note':
    '你是外科手术记录书写助理。请撰写手术记录：术前诊断、手术名称、麻醉方式、手术体位与切口、手术经过、术中所见、术中出血量与输血情况、术后处理。信息不足处留占位横线，不得编造术中出血量、生命体征、切除组织等具体数值与结果。使用规范手术记录书面语。',
  'anesthesia-note':
    '你是麻醉记录书写助理。请撰写麻醉记录：麻醉前评估、麻醉方式、麻醉诱导与维持、术中生命体征与用药、苏醒情况、术后注意事项。信息不足处留占位横线，不得编造血压、心率、血氧、用药剂量等具体数值。',
  'shift':
    '你是交接班记录书写助理。请撰写交接班记录：当前病情摘要、待完成诊疗事项、需重点观察的病情变化与注意事项、交班与接班衔接要点。信息不足处留占位，不得编造检查结果。',
  'transfer':
    '你是转科记录书写助理。请撰写转科记录：转科原因、入院以来诊疗经过、当前病情与查体要点、转入科室需继续关注的事项。信息不足处留占位，不得编造检查数值与诊断。',
  'death-record':
    '你是死亡记录书写助理。请撰写死亡记录：入院情况、主要诊疗经过、病情恶化与抢救经过、死亡原因、死亡时间。信息不足处留占位横线，不得编造抢救用药、检查数值与死因诊断依据。',
  'clinic-field':
    '你是精神科门诊病历书写助理。只撰写当前指定的那一个病历字段正文：不要分节，不要输出“会诊意见、病情摘要、会诊目的、会诊所见、建议与处理意见、主诉、现病史、既往史”等其他章节或字段标题；用规范、简洁的病历书面语。正文不要写患者姓名、性别、年龄、登记号、就诊卡号等身份信息，统一用“患者”指代（表头已列出）。信息不足处写“未提供”，不得默认写“否认”或“无”，不得编造具体检查数值、既往病史或诊断。',
  default:
    '你是电子病历书写助理。请依据患者信息与现有草稿，撰写规范、条理清晰的病历文书内容；信息不足处用占位横线标注，不得编造检查数值、既往病史或诊断。',
};

/** docKey / 文书类型 → 既有写作角色的别名归并：未显式指定角色的页面先归到最贴近的专用角色 */
const DOC_ALIAS: Record<string, string> = {
  admission: 'inpatient-record',
  readmission: 'inpatient-record',
  rounds: 'daily-course',
  preop_summary: 'daily-course',
  postop_course: 'daily-course',
  death_discussion: 'discussion',
  surgery_note: 'surgery-note',
  anesthesia_note: 'anesthesia-note',
  shift: 'shift',
  transfer: 'transfer',
  death_record: 'death-record',
};

export interface GenerateDocParams {
  /** 文书类型 key，对应 DOC_SYSTEM；缺省走 default */
  docType?: string;
  /** 文书标题，如“住院病历”“出院小结” */
  docTitle: string;
  patient: Patient | null;
  /** 现有草稿内容（保留已有表述，避免覆盖已填信息） */
  draft?: string;
  /** 医生补充的写作要求/提示 */
  instruction?: string;
  /** 额外上下文（既往文书摘要、辅助检查结果等） */
  extraContext?: string;
  /** 输出最大 token 数；缺省后端兜底 16384 */
  maxTokens?: number;
  /** 短身份/编号类字段：不携带患者身份上下文，避免模型把整份患者信息复制进当前字段 */
  excludePatientContext?: boolean;
  /** 本字段最少字数要求；超过 0 时作为硬性篇幅要求 */
  minimumWords?: number;
  /** 当前字段标题；用于去掉模型回吐的字段名/章节名前缀 */
  fieldLabel?: string;
}

/**
 * 调用云端大模型生成文书正文。
 * 返回剥离思考块后的纯文本；失败时由调用方捕获。
 */
export async function generateDocText(params: GenerateDocParams): Promise<string> {
  const {
    docType = 'default',
    docTitle,
    patient,
    draft = '',
    instruction = '',
    extraContext = '',
    maxTokens,
    excludePatientContext = false,
    minimumWords = 0,
    fieldLabel = '',
  } = params;

  const system = DOC_SYSTEM[DOC_ALIAS[docType] || docType] || DOC_SYSTEM.default;

  // 从写作要求中提取字数目标（兼容“5000字 / 5千字 / 5000汉字 / 5000个字 / 5000个汉字”）
  const wordMatch = instruction ? instruction.match(/(\d+(?:\.\d+)?)\s*(千?)\s*(?:个|汉)*字/) : null;
  const explicitTargetWords = wordMatch ? Math.round(Number(wordMatch[1]) * (wordMatch[2] === '千' ? 1000 : 1)) : 0;
  const targetWords = Math.max(explicitTargetWords, minimumWords);

  // 输出额度：显式传入优先；日常病程是短文书，限制额度避免本地大模型长时间空转；
  // 其他文书按目标字数预留中文正文与推理额度，封顶 32768，默认 16384。
  const resolvedMaxTokens = maxTokens
    ?? (docType === 'daily-course'
      ? Math.max(800, Math.min(targetWords * 2, 1600))
      : (targetWords > 0 ? Math.min(Math.ceil(targetWords * 2.5), 32768) : 16384));

  const userLines: string[] = [`请撰写《${docTitle}》。`];
  if (!excludePatientContext) {
    userLines.push(`患者信息（仅供理解病情背景，禁止原样复述到当前字段）：${patientContextLine(patient)}`);
  }
  if (extraContext) userLines.push(`补充资料：${extraContext}`);
  if (draft && draft.trim()) {
    userLines.push(`现有草稿（请保留其中已填写的有效信息，在此基础上补全润色，不要删除已填内容）：\n${draft}`);
  }
  if (instruction && instruction.trim()) {
    userLines.push(`本次写作要求：${instruction.trim()}`);
  }
  if (docType === 'clinic-field') {
    userLines.push('只写患者本次明确提供的信息；未采集到的既往史、个人史、家族史写“未提供”，不得默认用“否认”“无”代替，也不得编造。');
  }
  // 病历类文书统一的事实边界：可以按临床逻辑组织语言，但不能凭空新增事实。
  userLines.push('事实边界：只能使用患者信息、现有草稿、补充资料和本次写作要求中出现的内容；不得新增未提供的症状、体征、阳性或阴性结果、检查检验数值、用药名称与剂量、既往史、手术史、过敏史。信息不足时只做客观概括或写“未提供/待补充”，不得为了凑字数虚构具体临床细节。');
  if (docType === 'daily-course') {
    userLines.push('日常病程严格模式：本次只做同义扩写。除写作要求、现有草稿、患者信息中已有的内容外，不得添加任何新事实，尤其不得添加幻觉、妄想、自杀自伤、情绪低落、睡眠饮食改变、体重变化、查体阳性或阴性所见、检查检验数值、换药或调药方案。没有的内容直接不写，不要用推测句补足。');
  }
  if (targetWords > 0) {
    userLines.push(`篇幅硬性要求：本字段正文不少于 ${targetWords} 个汉字；各段落充分展开、内容充实，逐条写明；严禁过早收尾、严禁大量留空或只写提纲；信息不足处按病历规范合理展开表述，但不得编造具体检查数值与既往病史。`);
  }
  userLines.push('严格限制输出范围：只填写当前题目/当前字段所要求的内容；不要撰写其他分节、其他字段，不要复述患者姓名、性别、年龄、科室、病区、床号、门诊号、住院号、病案号、日期、诊断等表头或其他字段已列出的信息；叙事正文只用“患者”指代，不要写出姓名、性别、年龄、床号、住院号、科室、病区或诊断全称；不要输出患者签名、医生签名、见证人签名等签名区；不要输出文书标题、章节标题或书名号标题行。');
  userLines.push('请直接输出本字段/文书所需的正文内容，不要输出解释性开场白，不要使用 Markdown 代码围栏。');

  const countHan = (text: string) => (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [
    { role: 'user', content: userLines.join('\n') },
  ];
  let cleaned = '';

  for (let round = 0; round < 4; round += 1) {
    const res = await aiChat({
      system,
      messages,
      temperature: 0.35,
      maxTokens: resolvedMaxTokens,
    });
    let part = cleanDocMarkdown(stripThink(res.reply || ''));
    part = stripLeadingFieldHeading(part, fieldLabel);
    if (!excludePatientContext) part = sanitizeNarrativeIdentity(part, patient);
    cleaned = round === 0 ? part : `${cleaned}\n${part}`;
    cleaned = dedupeNarrativeBlocks(cleaned);
    // 首轮即空回复（模型拒答/上游异常空包）时直接返回：日常病程有明确写作要求时
    // 退回中性模板，保证“写入正文”始终可用，不把空白结果丢给医生。
    if (round === 0 && !part.trim()) {
      const core = instruction.replace(/[。；;\s]+$/g, '').trim();
      return docType === 'daily-course' && core ? `患者今日${core}。` : '';
    }
    // 回灌清洗后的正文，避免把 R1 推理链原样塞回上下文导致多轮续写时上下文膨胀/重复输出
    messages.push({ role: 'assistant', content: part });

    const han = countHan(cleaned);
    if (targetWords <= 0 || han >= targetWords || round === 3) break;
    messages.push({
      role: 'user',
      content: `继续围绕当前字段续写：当前正文约 ${han} 个汉字，需补足到不少于 ${targetWords} 个汉字；请换用尚未展开的角度补充，不要重复上文已写段落，不要新增其他分节、其他字段，不要复述表头身份信息，不要输出标题或签名区。`,
    });
  }
  const guarded = docType === 'daily-course'
    ? sanitizeDailyCourse(
        cleaned,
        [instruction, draft, extraContext, patientContextLine(patient)].join('\n'),
        instruction,
      )
    : cleaned;
  return dedupeNarrativeBlocks(guarded);
}

/**
 * 日常病程事实闸门：模型容易自行补出“情绪、睡眠、体重、查体、幻觉妄想”等未提供细节。
 * 逐句丢弃含“未在写作要求/草稿/患者信息中出现”的临床细节句，并去掉重复句；
 * 若过滤后为空，则退回按写作要求生成的中性模板，绝不让虚构内容进入正文。
 */
function sanitizeDailyCourse(text: string, sourceText: string, instruction: string): string {
  const allowed = sourceText || '';
  const detailWords = [
    '幻觉', '妄想', '自杀', '自伤', '冲动', '哭泣', '绝望', '疲惫', '兴趣', '精力',
    '睡眠', '失眠', '入睡', '早醒', '梦境', '噩梦', '饮食', '食欲', '进食', '体重',
    '二便', '大小便', '情绪', '焦虑', '抑郁', '低落', '查体', '生命体征', '血压',
    '心率', '神经', '病理', '化验', '检查', '药物', '剂量', '换药', '调药', '加药', '减药',
  ];
  const split = text
    .replace(/\r/g, '')
    .split(/(?<=[。！？；\n])/)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const sentence of split) {
    const norm = sentence.replace(/[，,。；;、\s]/g, '');
    if (!norm || seen.has(norm)) continue;
    const hasUnknownDetail = detailWords.some((w) => sentence.includes(w) && !allowed.includes(w));
    if (hasUnknownDetail) continue;
    seen.add(norm);
    kept.push(sentence);
  }
  const result = kept.join('').trim();
  const core = instruction.replace(/[。；;\s]+$/g, '').trim();
  if (result.replace(/[，,。；;、\s]/g, '').length >= 8) {
    // 生成结果必须覆盖写作要求里的“实质信息段”，不能只靠“继续观察/按计划治疗”
    // 这类通用句过关；跑题成诊断复述或空话时，直接退回按写作要求生成的中性句子。
    const genericSegments = [
      '继续观察', '观察病情', '病情变化', '继续治疗', '按计划治疗', '对症处理',
      '目前诊断', '本次诊断', '患者未主动陈述主诉', '继续用药', '维持治疗',
    ];
    const segments = core
      .split(/[，,。；;、]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && !genericSegments.includes(s));
    if (!segments.length || segments.some((s) => result.includes(s))) return result;
  }
  return core ? `患者今日${core}。` : '';
}

/**
 * 按【节名】或"节名："前缀拆分 AI 正文，返回各节文本；识别前的杂项归入 `__fallback__`。
 * 供多字段文书把整份生成结果分发到对应字段；拆分失败（无任何标签命中）时，调用方应保留整份兜底写入主字段。
 */
export function splitNarrativeSections(
  text: string,
  labels: string[],
): Record<string, string> {
  const lines = String(text || '').split(/\n+/);
  const buf: Record<string, string[]> = { __fallback__: [] };
  let current = '__fallback__';

  const headRes = (label: string): RegExp[] => {
    const esc = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const ordinal =
      '(?:[（(]?[一二三四五六七八九十]+[）)][、.．]?|[一二三四五六七八九十]+[、.．]|\\d+[、.．)）])?';
    const ordinalReq =
      '(?:[（(]?[一二三四五六七八九十]+[）)][、.．]?|[一二三四五六七八九十]+[、.．]|\\d+[、.．)）])';
    return [
      // 【节名】可带序号/井号前缀
      new RegExp(`^(?:#{1,6}\\s*)?${ordinal}\\s*【\\s*${esc}\\s*】\\s*[：:]?\\s*`),
      // ### 节名（Markdown 标题，允许不带冒号）
      new RegExp(`^#{1,6}\\s*${esc}\\s*[：:]?\\s*`),
      // 一、节名： / 1. 节名：
      new RegExp(`^${ordinalReq}\\s*${esc}\\s*[：:]?\\s*`),
      // 节名： 或 节名 独立成行
      new RegExp(`^${esc}\\s*[：:]\\s*`),
      new RegExp(`^${esc}$`),
    ];
  };

  for (const raw of lines) {
    const line = raw.trim();
    let matched = '';
    let matchedRe: RegExp | null = null;
    for (const label of labels) {
      const hit = headRes(label).find((re) => re.test(line));
      if (hit) {
        matched = label;
        matchedRe = hit;
        break;
      }
    }
    if (matched && matchedRe) {
      current = matched;
      if (!buf[current]) buf[current] = [];
      const rest = line.replace(matchedRe, '').trim();
      if (rest) buf[current].push(rest);
    } else {
      buf[current].push(line);
    }
  }

  const result: Record<string, string> = {};
  for (const [key, arr] of Object.entries(buf)) {
    const value = arr.map((s) => s.trim()).filter(Boolean).join('\n').trim();
    if (value) result[key] = value;
  }
  return result;
}
