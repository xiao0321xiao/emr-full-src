/**
 * ICD 诊断 key → 中文名映射字典
 * 用于在展示诊断名时，当 displayName 缺失时兜底映射为中文
 * 避免裸英文 key（如 bipolar-disorder）直接显示给用户
 */

import { lookupCustomDiagnosisNameByKeySync } from './custom-diagnosis-store';

export const ICD_DIAGNOSIS_MAP: Record<string, string> = {
  'bipolar-disorder': '双相情感障碍',
  'nervous-vomiting': '神经性呕吐',
  'erectile-disorder': '勃起功能障碍',
  'premature-ejaculation': '早泄',
  'depression': '抑郁症',
  'anxiety': '焦虑症',
  'schizophrenia': '精神分裂症',
  'ocd': '强迫症',
  'ptsd': '创伤后应激障碍',
  'insomnia': '失眠症',
  'panic-disorder': '惊恐障碍',
  'social-anxiety': '社交焦虑障碍',
  'adhd': '注意缺陷多动障碍',
  'dementia': '痴呆',
  'somatoform': '躯体形式障碍',
  // 外科 / 全科疾病
  'pica': '异食癖',
  'redundant-prepuce': '包皮过长',
  'hemorrhoids': '痔',
  'anal-fissure': '肛裂',
  'constipation': '便秘',
  // 性偏好与冲动控制
  'pedophilic-disorder': '恋童障碍',
  'pedophilia': '恋童癖',
  'pedophilic-disorder-female': '恋童障碍（女性指向）',
  'impulse-control-disorder': '冲动控制障碍',
  // 心境与双相
  'mood-disorder': '心境障碍',
  'bipolar-mixed': '双相情感障碍，目前为混合发作',
  'mixed-episode': '混合发作',
  'bipolar-depressive': '双相情感障碍，目前为抑郁发作',
  'bipolar-manic': '双相情感障碍，目前为躁狂发作',
  // 神经发育与人格
  'intellectual-disability': '智力发育障碍',
  'personality-disorder': '人格障碍',
  // 应激相关
  'adjustment-disorder': '适应障碍',
  'acute-stress-disorder': '急性应激障碍',
  'dissociative-disorder': '分离障碍',
  // 躯体症状及相关
  'somatic-symptom-disorder': '躯体症状障碍',
  'illness-anxiety-disorder': '疾病焦虑障碍',
  'conversion-disorder': '转换障碍',
  'factitious-disorder': '做作性障碍',
  // 性别烦躁
  'gender-dysphoria': '性别烦躁',
  // 进食障碍
  'feeding-disorder': '进食障碍',
  'anorexia': '神经性厌食',
  'bulimia': '神经性贪食',
  'rumination': '反刍障碍',
  // 排泄障碍
  'enuresis': '遗尿症',
  'encopresis': '遗粪症',
  'elimination-disorder': '排泄障碍',
  // 睡眠觉醒障碍
  'sleep-disorder': '睡眠障碍',
  'insomnia-disorder': '失眠障碍',
  'hypersomnia': '嗜睡障碍',
  'narcolepsy': '发作性睡病',
  'sleep-apnea': '睡眠呼吸暂停',
  'circadian-rhythm': '昼夜节律睡眠障碍',
  // 性功能障碍
  'sexual-dysfunction': '性功能障碍',
  'female-sexual-interest': '女性性兴趣/唤起障碍',
  'genito-pelvic-pain': '生殖器盆腔疼痛/插入障碍',
  // 物质相关与成瘾
  'substance-use': '物质使用障碍',
  'alcohol-use': '酒精使用障碍',
  'opioid-use': '阿片类物质使用障碍',
  'cannabis-use': '大麻使用障碍',
  'stimulant-use': '兴奋剂使用障碍',
  'hallucinogen-use': '致幻剂使用障碍',
  'sedative-use': '镇静催眠药使用障碍',
  'gambling-disorder': '赌博障碍',
  'internet-addiction': '网络成瘾',
  // 强迫及相关
  'obsessive-compulsive': '强迫障碍',
  'body-dysmorphic': '躯体变形障碍',
  'hoarding-disorder': '囤积障碍',
  'trichotillomania': '拔毛癖',
  'excoriation': '抓痕障碍',
  // 神经认知障碍
  'neurocognitive': '神经认知障碍',
  'delirium': '谵妄',
  'amnestic': '遗忘障碍',
  // 孤独症谱系与神经发育
  'autism': '孤独症谱系障碍',
  'asperger': '阿斯伯格综合征',
  'rett-syndrome': 'Rett综合征',
  // 儿童期障碍
  'childhood-disorder': '儿童期障碍',
  'conduct-disorder': '品行障碍',
  'oppositional-defiant': '对立违抗障碍',
  'specific-learning': '特定学习障碍',
  'motor-disorder': '运动障碍',
  'tic-disorder': '抽动障碍',
  'tourette': '抽动秽语综合征',
  // 儿童焦虑与依恋
  'separation-anxiety': '分离焦虑障碍',
  'selective-mutism': '选择性缄默症',
  'reactive-attachment': '反应性依恋障碍',
  'disinhibited-social': '脱抑制性社会参与障碍',
  // 双相谱系补充
  'bipolar-hypomania': '双相情感障碍，目前为轻躁狂发作',
  // 人格与行为
  'antisocial-personality': '反社会人格',
  // 性功能补充
  'male-hypoactive': '男性性欲低下',
  'micropenis': '小阴茎',
  'phimosis': '包皮过长',
  'sexual-masochism': '性受虐障碍',
  'pedophilia-male': '恋童障碍（男性指向）',
  // 外科/男科
  'postpartum-hemorrhage': '产后出血',
  'balanoposthitis': '龟头包皮炎',
  // 眼科
  'myopia': '近视',
  'astigmatism': '散光',
  // 内分泌
  'precocious-puberty': '性早熟',
};

import { GENERAL_DIAGNOSES } from '@client/src/data/general-diagnoses';
import { DIAGNOSIS_COMBO_OPTIONS } from '@client/src/data/diagnosis-combo';

let generalDiagnosisMap: Record<string, string> | null = null;

function getGeneralDiagnosisMap(): Record<string, string> {
  if (!generalDiagnosisMap) {
    generalDiagnosisMap = {};
    for (const d of GENERAL_DIAGNOSES) {
      generalDiagnosisMap[d.key] = d.name;
    }
  }
  return generalDiagnosisMap;
}

/**
 * 判断是否为自定义诊断 key
 * 支持 cust:、custom-user-、custom-、custom_diag_ 等前缀
 */
export function isCustomDiagnosisKey(key: string): boolean {
  if (!key) return false;
  return (
    key.startsWith('cust:') ||
    key.startsWith('custom-user-') ||
    key.startsWith('custom_diag_') ||
    key.startsWith('custom-')
  );
}

/** UUID 格式检测：cust: 后跟随标准 UUID 或纯数字时间戳 */
const CUSTOM_UUID_PATTERN = /^(cust:[0-9a-f]{8}-|custom_diag_\d+$)/i;

/**
 * 从自定义诊断 key 中剥离前缀，获取纯 ID 部分
 */
export function stripCustomDiagnosisPrefix(key: string): string {
  return key
    .replace(/^cust:/, '')
    .replace(/^custom-user-/, '')
    .replace(/^custom_diag_/, '')
    .replace(/^custom-/, '');
}

/**
 * 判断自定义诊断 key 是否是 uuid / 数字 id 形式（即没有中文名称含义）
 */
export function isCustomUuidKey(key: string): boolean {
  if (!key) return false;
  if (!isCustomDiagnosisKey(key)) return false;
  const stripped = stripCustomDiagnosisPrefix(key);
  // 标准 UUID 或纯数字时间戳或短 hash
  return /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(stripped) || /^\d+$/.test(stripped) || /^[0-9a-f]{8,}$/i.test(stripped);
}

/**
 * 获取诊断展示名
 * 查找优先级（保存什么显示什么，别名仅用于搜索命中）：
 * 1. fallback（即 displayName）：调用方传入的用户保存名称，直接返回（最高优先级）
 * 2. 自定义诊断：优先用 fallback/customName，名称为空且 key 是 uuid 形式时返回「自定义诊断」，否则返回去前缀的原始文本
 * 3. ICD_DIAGNOSIS_MAP 精确匹配 diseaseKey
 * 4. 去掉 custom- 前缀后再查 ICD_DIAGNOSIS_MAP
 * 5. GENERAL_DIAGNOSES 精确匹配
 * 6. 去掉 custom- 前缀后查 GENERAL_DIAGNOSES
 * 7. 去掉 custom- 前缀后的 key（兜底显示至少去掉前缀）
 */
export function getDiagnosisDisplayName(diseaseKey: string, fallback?: string): string {
  if (!diseaseKey) return fallback || '';

  if (isCustomDiagnosisKey(diseaseKey)) {
    if (fallback && fallback !== diseaseKey && !isCustomDiagnosisKey(fallback)) {
      return fallback;
    }
    const stripped = stripCustomDiagnosisPrefix(diseaseKey);
    // 纯 uuid / 数字 id 无实际含义：先查本地登记的真实名称，查不到再兜底
    if (isCustomUuidKey(diseaseKey)) {
      const registered = lookupCustomDiagnosisNameByKeySync(diseaseKey);
      if (registered && registered !== diseaseKey) return registered;
      return '自定义诊断';
    }
    return stripped;
  }

  // displayName / fallback 最高优先级：保存什么显示什么
  if (fallback && fallback !== diseaseKey && !fallback.startsWith('custom-') && !fallback.startsWith('cust:')) {
    return fallback;
  }

  if (ICD_DIAGNOSIS_MAP[diseaseKey]) return ICD_DIAGNOSIS_MAP[diseaseKey];

  // DIAGNOSIS_COMBO_OPTIONS 精确匹配（取 baseName）
  if (DIAGNOSIS_COMBO_OPTIONS[diseaseKey]) return DIAGNOSIS_COMBO_OPTIONS[diseaseKey].baseName;

  const noCustomPrefix = diseaseKey.replace(/^custom-/, '');
  if (noCustomPrefix !== diseaseKey && ICD_DIAGNOSIS_MAP[noCustomPrefix]) {
    return ICD_DIAGNOSIS_MAP[noCustomPrefix];
  }

  // 去掉 custom- 前缀后查 combo
  if (noCustomPrefix !== diseaseKey && DIAGNOSIS_COMBO_OPTIONS[noCustomPrefix]) {
    return DIAGNOSIS_COMBO_OPTIONS[noCustomPrefix].baseName;
  }

  const generalMap = getGeneralDiagnosisMap();
  if (generalMap[diseaseKey]) return generalMap[diseaseKey];
  if (noCustomPrefix !== diseaseKey && generalMap[noCustomPrefix]) {
    return generalMap[noCustomPrefix];
  }

  // fallback 是 custom- 前缀时，去前缀查字典再尝试
  if (fallback && fallback.startsWith('custom-') && fallback !== diseaseKey) {
    const fallbackNoCustom = fallback.replace(/^custom-/, '');
    if (ICD_DIAGNOSIS_MAP[fallbackNoCustom]) return ICD_DIAGNOSIS_MAP[fallbackNoCustom];
    if (DIAGNOSIS_COMBO_OPTIONS[fallbackNoCustom]) return DIAGNOSIS_COMBO_OPTIONS[fallbackNoCustom].baseName;
    if (generalMap[fallbackNoCustom]) return generalMap[fallbackNoCustom];
  }

  return noCustomPrefix || diseaseKey;
}

export const n = getDiagnosisDisplayName;

/**
 * 从诊断文本中剥离 ICD 编码部分
 * 匹配 "（ICD-10 F31.6）" 或 "（F31.6）" 等格式，支持中文/英文括号
 * 用于住院证等不需要显示编码的场景
 */
export function stripIcdCodeFromText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[（(](ICD-\d+\s+)?[A-Z]\d+\.?\d*[^）)]*[）)]/g, '')
    .trim();
}

/**
 * 将诊断字符串中的英文 slug 全部替换为中文
 * 支持分号、逗号、顿号分隔的多个诊断
 * 例如："pica; redundant-prepuce; hemorrhoids" → "异食癖；包皮过长；痔"
 */
/** 判断字符串是否看起来像英文 slug（小写字母+连字符，含 custom- 前缀） */
function isEnglishSlug(s: string): boolean {
  return /^[a-z][a-z0-9-]*$/.test(s);
}

export function translateDiagnosisString(diagnosisStr: string): string {
  if (!diagnosisStr) return '';
  // 按分隔符拆分，保留原分隔符
  const parts = diagnosisStr.split(/([；;，,、\n])/g);
  return parts.map((part) => {
    // 分隔符直接返回
    if (/^[；;，,、\n]$/.test(part)) return part;
    const trimmed = part.trim();
    if (!trimmed) return part;
    // 如果已经是中文（非 slug 格式），直接返回原文，不做翻译尝试
    if (!isEnglishSlug(trimmed)) return part;
    // 尝试翻译
    const translated = getDiagnosisDisplayName(trimmed);
    // 如果翻译结果和原key不同（说明找到了中文名），替换
    if (translated !== trimmed && translated !== trimmed.replace(/^custom-/, '')) {
      return part.replace(trimmed, translated);
    }
    return part;
  }).join('');
}

/**
 * 诊断列表规范化：去重 + 过滤纯英文/编码条目 + 重编号
 *
 * 规则：
 * 1. 去重：按最终显示名比较（trim + 去除全角/半角空格差异 + 忽略大小写），重复保留第一条
 * 2. 过滤：name 仅含英文字母/数字/常用符号且不含中文时，尝试再映射一次；
 *    映射后仍为纯英文/编码 → 整条丢弃
 * 3. 重编号：结果按保留顺序从 1 开始（由调用方按数组索引渲染）
 */
export interface NormalizedDiagnosisItem {
  name: string;
  isSuspected: boolean;
}

const hasChinese = (s: string): boolean => /[\u4e00-\u9fa5]/.test(s);

const isPureEnglishOrCode = (s: string): boolean => {
  if (!s) return false;
  if (hasChinese(s)) return false;
  return /^[A-Za-z0-9\-\.\:_\/ ]+$/.test(s);
};

/** 归一化名称用于去重比较：trim + 去全角半角空格 + 转小写 */
const normalizeNameForCompare = (name: string): string => {
  return name
    .trim()
    .replace(/[\s\u3000]+/g, '')
    .toLowerCase();
};

/**
 * 统一诊断条目名称解析
 * 所有「初步印象」「诊断」「门诊诊断」「入院诊断」等诊断字段统一使用本函数
 * 优先级：diseaseName > displayName > name > customName > 字典映射 > 自定义诊断兜底
 * 空值返回空字符串，由调用方决定显示「—」还是其他占位
 */
export function resolveDiagnosisItemName(item: {
  diseaseKey?: string;
  diseaseName?: string;
  displayName?: string;
  name?: string;
  customName?: string;
}): string {
  if (!item) return '';
  const key = item.diseaseKey || '';
  // 逐个读取显式名称字段，取第一个非空且不等于 key 的
  const candidates = [
    item.diseaseName,
    item.displayName,
    item.name,
    item.customName,
  ];
  for (const c of candidates) {
    if (c && c !== key && !isCustomDiagnosisKey(c)) {
      return c;
    }
  }
  // 兜底：走字典映射 / 自定义诊断逻辑
  return getDiagnosisDisplayName(key, item.displayName);
}

/**
 * 统一诊断列表渲染：解析名称 + 用「、」连接 + 空值显示「—」
 * 支持疑似标记（可选）
 */
export function formatDiagnosisList(
  list: Array<{
    diseaseKey?: string;
    diseaseName?: string;
    displayName?: string;
    name?: string;
    customName?: string;
    suspected?: boolean;
    isSuspected?: boolean;
  }>,
  options: { separator?: string; emptyText?: string; showSuspected?: boolean } = {},
): string {
  const { separator = '、', emptyText = '—', showSuspected = true } = options;
  if (!list || list.length === 0) return emptyText;
  return list
    .map((item) => {
      // 名称自带问号（"抑郁症？"）时剥离问号并视为疑似，避免与"（疑似）"叠加成"？？"
      const rawName = resolveDiagnosisItemName(item) || emptyText;
      let name = rawName;
      let suspected = item.suspected ?? item.isSuspected ?? false;
      const trailing = name.trim().match(/^([\s\S]*?)([?？]+)$/);
      if (trailing && trailing[1].trim()) {
        name = trailing[1].trim();
        suspected = true;
      }
      if (name === '自定义诊断') return '';
      return showSuspected && suspected ? `${name}（疑似）` : name;
    })
    .filter((s) => s !== '')
    .join(separator);
}

export function normalizeDiagnosisList(
  diagnoses: Array<{
    diseaseKey: string;
    displayName?: string;
    name?: string;
    customName?: string;
    diseaseName?: string;
    icd10?: string;
    episodeType?: string;
    severity?: string;
    subtype?: string;
    course?: string;
    specifiers?: string[];
    isSuspected?: boolean;
  }>,
  options?: { customNameLookup?: (key: string) => string | undefined },
): NormalizedDiagnosisItem[] {
  if (!diagnoses || diagnoses.length === 0) return [];

  const seen = new Set<string>();
  const result: NormalizedDiagnosisItem[] = [];

  for (const item of diagnoses) {
    const key = item.diseaseKey || '';
    const isCustom = isCustomDiagnosisKey(key);

    let name = '';

    // ① 记录里显式保存的名称（不等于 key 时直接用）
    const savedName =
      (item.diseaseName && item.diseaseName !== key && !isCustomDiagnosisKey(item.diseaseName) && item.diseaseName) ||
      (item.displayName && item.displayName !== key && !isCustomDiagnosisKey(item.displayName) && item.displayName) ||
      (item.name && item.name !== key && !isCustomDiagnosisKey(item.name) && item.name) ||
      (item.customName && item.customName !== key && !isCustomDiagnosisKey(item.customName) && item.customName) ||
      '';

    if (savedName && !isPureEnglishOrCode(savedName)) {
      name = savedName;
    }

    // ② 预设字典：combo namePattern（带发作类型/严重程度/亚型/特征）→ ICD map → 全科 general
    //    无论 savedName 是否为空，只要 name 还是英文或空，就查预设字典
    if (!name || isPureEnglishOrCode(name)) {
      const combo = DIAGNOSIS_COMBO_OPTIONS[key];
      const comboPattern =
        combo && (item.episodeType || item.subtype || item.severity || (item.specifiers && item.specifiers.length > 0) || item.course)
          ? combo.namePattern({
              episodeType: item.episodeType,
              severity: item.severity,
              subtype: item.subtype,
              specifiers: item.specifiers,
              course: item.course,
            })
          : '';
      const mapped = comboPattern || getDiagnosisDisplayName(key);
      if (mapped && mapped !== key && mapped !== '自定义诊断' && !isPureEnglishOrCode(mapped) && !isCustomDiagnosisKey(mapped)) {
        name = mapped;
      }
    }

    // ③ 自定义诊断字典（按 key 查）：显式 lookup → 内存/本地登记表同步查
    if (isCustom && !name) {
      const lookedUp =
        options?.customNameLookup?.(key) || lookupCustomDiagnosisNameByKeySync(key);
      if (lookedUp && lookedUp !== key && !isCustomDiagnosisKey(lookedUp)) {
        name = lookedUp;
      }
    }

    // ③-b 名称结尾自带问号的（AI/手工输入"抑郁症？"），剥离问号并转为"疑似"标记，
    //     避免与打印层的疑似问号叠加成"？？"
    let suspected = Boolean(item.isSuspected);
    const trailing = name.trim().match(/^([\s\S]*?)([?？]+)$/);
    if (trailing && trailing[1].trim()) {
      name = trailing[1].trim();
      suspected = true;
    }
    name = name.trim();

    // ③-c 兜底占位名（UUID key 查不到真名时 getDiagnosisDisplayName 会返回"自定义诊断"）
    if (name === '自定义诊断') {
      continue;
    }

    // ④ 全空才丢弃
    if (!name || !name.trim()) {
      continue;
    }

    // 去重（按归一化后的 name）
    const compareKey = normalizeNameForCompare(name);
    if (seen.has(compareKey)) continue;
    seen.add(compareKey);

    result.push({
      name,
      isSuspected: suspected,
    });
  }

  return result;
}
