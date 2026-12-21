import { aiChat } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import { buildPatientClinicalContext, formatContextNotice, type PatientContextStats } from '@client/src/utils/ai-patient-context';
import type { Patient } from '@client/src/data/patients';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';

/** 患者基本信息上下文（供 AI 生成文书时引用） */
export function patientContextLine(p: Patient | null | undefined): string {
  if (!p) return '（当前未选择患者，以下信息留空，按模板占位生成）';
  const ext = p as Patient & {
    superiorDoctor?: string;
    attendingDoctor?: string;
    primaryDoctor?: string;
    extra?: Record<string, string>;
  };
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
  const superior = ext.superiorDoctor || ext.extra?.superiorDoctor || '乐可';
  const attending = ext.attendingDoctor || ext.extra?.attendingDoctor;
  const primary = ext.primaryDoctor || ext.extra?.primaryDoctor;
  parts.push(`上级医师：${superior}`);
  if (attending) parts.push(`主治医师：${attending}`);
  if (primary) parts.push(`管床医师：${primary}`);
  if (!p.outpatientNo && !p.inpatientNo && p.patientNo) {
    const label = /^MZ/i.test(p.patientNo) ? '门诊号' : /^ZY/i.test(p.patientNo) ? '住院号' : '编号';
    parts.push(`${label}：${p.patientNo}`);
  }
  return parts.join('，') || '（患者信息为空）';
}

/**
 * 所有文书通用的硬性输出规则。放在系统提示末尾，优先级高于各文书模板的文风要求。
 * 目的：用户明确写进“本次写作要求”的医师姓名、药物、剂量与调整方案，必须逐条落到正文；
 * 不得以“信息不足/不得编造”为由省略，也不得夹带英文缩写。
 */
const OUTPUT_HARD_RULES = `
【硬性执行规则（最高优先级，逐条核对，漏一项即视为不合格）】
1. 用户“本次写作要求”中的每一条都必须落实到正文；要求里明确给出的医师姓名与职称、药物名称、剂量、用法、增减量，视为已提供的事实，必须原样写入正文，不得删除、不得改成“继续原方案”“调整用药”“待定”等空话，也不得以“不虚构”为由拒绝写入。
2. 用户要求“加药/增加用药/调整剂量”时，必须逐条写出每一种药名、具体剂量、频次与用法；要求给出调整前后剂量的，要写明“由多少调整至多少”，不得只写“调整用药”。
3. 正文只使用规范中文病历表述。不得出现英文单词或英文缩写（剂量单位 mg、ml、mmHg 等必需单位除外）；遇到无抽搐电休克治疗、认知行为治疗、磁共振、心电图、脑电图、各类量表等，一律写中文全称，禁止写 MECT、CBT、MRI、ECG、EEG、PANSS、HAMD 等英文缩写。
4. 药物只能使用“本次写作要求”或“现有草稿”中明确出现的药名；不得自行新增、替换或臆造药名。若只知道上次剂量而不知道药名，写“原方案药物”并说明剂量调整，不得虚构具体药名。
5. 用户要求写明上级医师姓名时，正文首次提到上级医师必须写成“上级医师＋姓名＋职称”，例如“上级医师乐可主任医师、奶蛙主任医师查看患者后指出”，不得只写“上级医师”。
6. 不要因为模板字数或段落限制而截断要求；宁可段落稍长，也不得漏掉用户点名的人物、药物和剂量。
7. 只输出正文，不输出核对说明、解释、标题或 Markdown。`;

/** 常见英文医学缩写 → 中文规范全称（生成后兜底替换，避免正文残留英文） */
const MEDICAL_TERM_CN: Array<[RegExp, string]> = [
  [/\bMECT\b/gi, '无抽搐电休克治疗'],
  [/\bECT\b/gi, '电休克治疗'],
  [/\bCBT\b/gi, '认知行为治疗'],
  [/\bDBT\b/gi, '辩证行为治疗'],
  [/\bSSRIs?\b/gi, '选择性5-羟色胺再摄取抑制剂'],
  [/\bSNRIs?\b/gi, '5-羟色胺和去甲肾上腺素再摄取抑制剂'],
  [/\bMRI\b/gi, '磁共振成像'],
  [/\bCT\b/gi, '计算机断层扫描'],
  [/\bECG\b/gi, '心电图'],
  [/\bEKG\b/gi, '心电图'],
  [/\bEEG\b/gi, '脑电图'],
  [/\bPANSS\b/gi, '阳性与阴性症状量表'],
  [/\bHAMD\b/gi, '汉密尔顿抑郁量表'],
  [/\bHAMA\b/gi, '汉密尔顿焦虑量表'],
  [/\bBPRS\b/gi, '简明精神病评定量表'],
  [/\bYMRS\b/gi, '杨氏躁狂量表'],
  [/\bMMSE\b/gi, '简易智力状态检查量表'],
  [/\bMoCA\b/gi, '蒙特利尔认知评估量表'],
  [/\bBMI\b/gi, '体质指数'],
  [/\bVTE\b/gi, '静脉血栓栓塞症'],
  [/\bpersecutory\s+delusions?\b/gi, '被害妄想'],
  [/\bdelusions?\b/gi, '妄想'],
  [/\bhallucinations?\b/gi, '幻觉'],
  [/\binsight\b/gi, '自知力'],
  [/\bseverity\b/gi, '严重程度'],
  [/\bqn\b/gi, '每晚一次'],
  [/\bqd\b/gi, '每日一次'],
  [/\bbid\b/gi, '每日两次'],
  [/\btid\b/gi, '每日三次'],
  [/\bqid\b/gi, '每日四次'],
  [/\bq8h\b/gi, '每八小时一次'],
  [/\bpo\b/gi, '口服'],
  [/\bivgtt\b/gi, '静脉滴注'],
  [/\bim\b/gi, '肌肉注射'],
  [/(\d+(?:\.\d+)?)\s*mg\b/gi, '$1毫克'],
  [/(\d+(?:\.\d+)?)\s*ml\b/gi, '$1毫升'],
  [/(\d+(?:\.\d+)?)\s*mmHg\b/gi, '$1毫米汞柱'],
  [/(\d+(?:\.\d+)?)\s*g\b/gi, '$1克'],
];

export function localizeMedicalTerms(text: string): string {
  let s = String(text || '');
  for (const [re, cn] of MEDICAL_TERM_CN) s = s.replace(re, cn);
  // 清理模型残余的英文单词/短语，避免正文夹带英文；单位已在上面转成中文
  s = s.replace(/[A-Za-z][A-Za-z'’\-]*/g, '');
  s = s.replace(/患者目前诊断为本次诊断/g, '患者目前诊断尚需结合病史及检查进一步明确');
  s = s.replace(/[（(]\s*[)）]/g, '');
  s = s.replace(/[ \t]+([，。；：、）])/g, '$1');
  s = s.replace(/([（])\s+/g, '$1');
  s = s.replace(/[ \t]{2,}/g, ' ');
  return s;
}

/** 剂量调整兜底：要求里写了“上次 X，本次调整为 Y”时，确保正文出现“由 X 调整至 Y” */
function ensureDoseAdjustment(text: string, instruction: string): string {
  const oldM = String(instruction || '').match(
    /([\u4e00-\u9fa5]{2,15})\s*(\d+(?:\.\d+)?)\s*(mg|g|毫克|克)/i
  );
  if (!oldM) return text;
  const drug = oldM[1]
    .replace(/^(上次|本次|使用|服用|口服|予以|给予|继续|原用|原方案|目前|现在)+/, '')
    .trim();
  if (!drug || drug.length > 12) return text;
  const after = String(instruction || '').slice((oldM.index || 0) + oldM[0].length);
  const newM = after.match(
    /(?:这次|本次|现在|调整|改为|改成|增至|加至)[^0-9]{0,12}?(\d+(?:\.\d+)?)\s*(mg|g|毫克|克)/i
  );
  if (!newM) return text;
  const oldUnit = /^m/i.test(oldM[3]) ? '毫克' : oldM[3].includes('毫') ? '毫克' : '克';
  const newUnit = /^m/i.test(newM[2]) ? '毫克' : newM[2].includes('毫') ? '毫克' : '克';
  const oldCn = `${oldM[2]}${oldUnit}`;
  const newCn = `${newM[1]}${newUnit}`;
  if (text.includes(`由${oldM[2]}`) && text.includes(`至${newM[1]}`)) return text;
  const re = new RegExp(`${escapeRegExp(drug)}\\s*${escapeRegExp(newM[1])}\\s*(?:毫克|克|mg|g)`, 'i');
  if (re.test(text)) {
    return text.replace(re, `${drug}由${oldCn}调整至${newCn}`);
  }
  return text;
}

/** 从写作要求中提取已点名且存在于本院医生库的医师，避免模型漏写 */
function mentionedDoctors(instruction: string): string[] {
  const text = String(instruction || '');
  if (!text) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const doc of DEFAULT_DOCTORS) {
    const name = String(doc.name || '').trim();
    if (!name || seen.has(name)) continue;
    if (!text.includes(name)) continue;
    seen.add(name);
    const title = String(doc.title || '').trim();
    out.push(title ? `${name}${title}` : name);
  }
  return out;
}

/** 医师姓名兜底：要求里点了名但正文没写全时，把姓名补进第一处“上级医师”表述 */
function ensureMentionedDoctors(text: string, instruction: string): string {
  const names = mentionedDoctors(instruction);
  if (!names.length) return text;
  const missing = names.filter((n) => !text.includes(n.replace(/主任医师|副主任医师|主治医师|住院医师/g, '')));
  if (!missing.length) return text;
  const phrase = missing.join('、');
  if (text.includes('上级医师')) {
    return text.replace('上级医师', `上级医师${phrase}`);
  }
  return `上级医师${phrase}查看患者后指出：${text}`;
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
    '你是三甲医院精神科住院部日常病程记录书写助理。按真实病历书写习惯，写 3 段、约 300-450 字的连贯病历叙述，不分节、不加【】标题、不用 Markdown。第一段写今日一般情况：夜间睡眠、晨起进食、大小便、生活自理、有无自伤自杀意念、冲动、外走、毁物、拒药、约束等风险行为；第二段写精神检查与查体：意识、接触合作程度、言语、情绪情感、思维内容、感知、认知、意志行为，以及生命体征和神经系统阳性/阴性要点；第三段写今日处理与计划：具体药物名称、剂量与调整、心理/物理治疗、护理观察重点、需复查的化验或量表、下一步诊疗安排。使用“患者今日晨起……”“今晨查房……”“查体：……”“予……”“继续……”等本院病历惯用语；每句判断都要落在可核对的事实上，禁止只写“病情稳定”“继续观察”“对症处理”等空泛套话；统一称“患者”，不写姓名、性别、年龄、床号、住院号、科室；不编造具体生命体征数值、化验结果、量表分数或未提供的病史，缺失处写“待查”或“待回报”。',
  'rounds':
    '你是三甲医院精神科上级医师查房记录书写助理。按真实查房记录格式写 3 段、约 300-450 字，不分节、不加【】标题、不用 Markdown。第一段固定以“今晨随上级医师查房”或“上级医师查看患者后”起句，写患者今日一般情况、精神检查、查体与辅助检查要点；第二段写上级医师对诊断依据、鉴别诊断、病情严重程度及自伤自杀/冲动外走等风险的回顾分析；第三段写上级医师指示：治疗方案与药物剂量调整、护理级别与观察重点、心理治疗安排、需复查的量表或化验、复诊/出院评估计划。使用“上级医师查看患者后指出”“指示”“继续”“调整”等规范表述。凡本次写作要求中明确给出的医师姓名与职称，必须原样写入正文，不得省略，也不得虚构要求之外的医师；要求中点名的每一种药物、剂量和增减方案都必须逐条写入第三段，不得以“调整用药”概括。不写患者姓名、床号、住院号、年龄性别；不编造未提供的检查数值、量表分数或诊断，但要求中明确给出的药物与剂量属于已提供信息，必须使用。全文只写中文规范表述，禁止英文缩写。',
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
  rounds: 'rounds',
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
  /** 已读取的病历上下文统计回调，供撰写窗口提示“读了几份、多少字” */
  onContextLoaded?: (stats: PatientContextStats, notice: string) => void;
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
    onContextLoaded,
  } = params;

  const baseSystem = DOC_SYSTEM[DOC_ALIAS[docType] || docType] || DOC_SYSTEM.default;
  const system = `${baseSystem}\n${OUTPUT_HARD_RULES}`;

  // 从写作要求中提取字数目标（兼容“5000字 / 5千字 / 5000汉字 / 5000个字 / 5000个汉字”）
  const wordMatch = instruction ? instruction.match(/(\d+(?:\.\d+)?)\s*(千?)\s*(?:个|汉)*字/) : null;
  const explicitTargetWords = wordMatch ? Math.round(Number(wordMatch[1]) * (wordMatch[2] === '千' ? 1000 : 1)) : 0;
  const targetWords = Math.max(explicitTargetWords, minimumWords);

  // 输出额度：显式传入优先；否则按目标字数预留中文正文与模型推理额度，封顶 32768，默认 16384
  const resolvedMaxTokens = maxTokens
    ?? (targetWords > 0 ? Math.min(Math.ceil(targetWords * 2), 8192) : 8192);

  const userLines: string[] = [`请撰写《${docTitle}》。`];
  let clinicalContext = '';
  if (!excludePatientContext && patient) {
    try {
      const ctx = await buildPatientClinicalContext(patient);
      clinicalContext = ctx.text;
      onContextLoaded?.(ctx.stats, formatContextNotice(ctx.stats));
    } catch {
      onContextLoaded?.({ docCount: 0, charCount: 0, progressCount: 0, documentCount: 0, consentCount: 0, prescriptionCount: 0, inpatientCount: 0 }, '读取历史病历时出错，本次仅按当前文书内容撰写。');
    }
  }
  if (!excludePatientContext) {
    userLines.push(`患者信息（仅供理解病情背景，禁止原样复述到当前字段）：${patientContextLine(patient)}`);
  }
  if (clinicalContext) {
    userLines.push(`该患者已保存的病历资料（撰写时必须与这些资料保持一致，可引用其中的症状演变、用药调整、检查结果和诊断依据；不要重复抄写无关段落）：\n${clinicalContext}`);
  }
  if (extraContext) userLines.push(`补充资料：${extraContext}`);
  if (draft && draft.trim()) {
    userLines.push(`现有草稿（请保留其中已填写的有效信息，在此基础上补全润色，不要删除已填内容）：\n${draft}`);
  }
  if (instruction && instruction.trim()) {
    userLines.push(`本次写作要求（最高优先级，必须逐条落实，漏掉任何医师姓名、药物、剂量或调整方案都视为不合格）：\n${instruction.trim()}`);
  }
  if (docType === 'clinic-field') {
    userLines.push('只写患者本次明确提供的信息；未采集到的既往史、个人史、家族史写“未提供”，不得默认用“否认”“无”代替，也不得编造。');
  }
  if (targetWords > 0) {
    userLines.push(`篇幅硬性要求：本字段正文不少于 ${targetWords} 个汉字；各段落充分展开、内容充实，逐条写明；严禁过早收尾、严禁大量留空或只写提纲；信息不足处按病历规范合理展开表述，但不得编造具体检查数值与既往病史。`);
  }
  userLines.push('严格限制输出范围：只填写当前题目/当前字段所要求的内容；不要撰写其他分节、其他字段，不要复述患者姓名、性别、年龄、科室、病区、床号、门诊号、住院号、病案号、日期、诊断等表头或其他字段已列出的信息；叙事正文只用“患者”指代，不要写出姓名、性别、年龄、床号、住院号、科室、病区或诊断全称；不要输出患者签名、医生签名、见证人签名等签名区；不要输出文书标题、章节标题或书名号标题行。');
  userLines.push('生成前请逐项核对：①要求中出现的医师姓名与职称是否已写入正文；②要求中提到的每一种药物、剂量、调整前后用量是否已逐条写入；③正文是否仍有英文单词或英文缩写；④是否遗漏要求中的任何一项。任一项未满足，请先补齐再输出。');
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
      temperature: 0.5,
      maxTokens: resolvedMaxTokens,
    });
    let part = cleanDocMarkdown(stripThink(res.reply || ''));
    part = localizeMedicalTerms(part);
    part = stripLeadingFieldHeading(part, fieldLabel);
    if (!excludePatientContext) part = sanitizeNarrativeIdentity(part, patient);
    cleaned = round === 0 ? part : `${cleaned}\n${part}`;
    cleaned = dedupeNarrativeBlocks(cleaned);
    // 首轮即空回复（模型拒答/上游异常空包）时直接返回，避免空转续写凑字数
    if (round === 0 && !part.trim()) return '';
    // 回灌清洗后的正文，避免把 R1 推理链原样塞回上下文导致多轮续写时上下文膨胀/重复输出
    messages.push({ role: 'assistant', content: part });

    const han = countHan(cleaned);
    if (targetWords > 0 && han < targetWords && round < 3) {
      /* 只回灌 assistant 时模型常把上一段当成完整答复直接收尾（空回复），
         必须再给一条明确的续写指令，才能把字数补到目标。 */
      messages.push({
        role: 'user',
        content: `请从断点处继续补写，不要重复前文，不要重新开头，不要总结。当前正文约 ${han} 个汉字，还差约 ${Math.max(targetWords - han, 1)} 个汉字，请继续写满。`,
      });
    }
    if (targetWords <= 0 || han >= targetWords || round === 3) break;
    messages.push({
      role: 'user',
      content: `继续围绕当前字段续写：当前正文约 ${han} 个汉字，需补足到不少于 ${targetWords} 个汉字；请换用尚未展开的角度补充，不要重复上文已写段落，不要新增其他分节、其他字段，不要复述表头身份信息，不要输出标题或签名区。`,
    });
  }
  return ensureMentionedDoctors(
    ensureDoseAdjustment(localizeMedicalTerms(dedupeNarrativeBlocks(cleaned)), instruction),
    instruction,
  );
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
