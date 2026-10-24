// LOINC 检验项目数据加载模块
// 数据通过 fetch 懒加载，不进前端 bundle

export interface LoincItem {
  code: string;
  component: string;
  property: string;
  time: string;
  system: string;
  scale: string;
  method: string;
  loincClass: string;
  longName: string;
  shortName: string;
  status: string;
  propertyZh?: string;
  timeZh?: string;
  systemZh?: string;
  scaleZh?: string;
  methodZh?: string;
  classZh?: string;
  nameZh?: string;
}

interface RawLoincItem {
  code: string;
  component: string;
  property: string;
  time: string;
  system: string;
  scale: string;
  method: string;
  loincClass: string;
  longName: string;
  shortName: string;
  status: string;
  propertyZh?: string;
  timeZh?: string;
  systemZh?: string;
  scaleZh?: string;
  methodZh?: string;
  classZh?: string;
  nameZh?: string;
}

let cachedData: LoincItem[] | null = null;
let loadingPromise: Promise<LoincItem[]> | null = null;

function getBaseUrl(): string {
  const baseEl = document.querySelector('base');
  if (baseEl && baseEl.href) {
    try {
      const url = new URL(baseEl.href, window.location.origin);
      return url.pathname;
    } catch {
      // fall through
    }
  }
  const path = window.location.pathname;
  const match = path.match(/^(\/app\/[^/]+\/)/);
  if (match) return match[1];
  return '/';
}

function mapLoincItem(raw: RawLoincItem): LoincItem {
  return {
    code: raw.code,
    component: raw.component,
    property: raw.property,
    time: raw.time,
    system: raw.system,
    scale: raw.scale,
    method: raw.method,
    loincClass: raw.loincClass,
    longName: raw.longName,
    shortName: raw.shortName,
    status: raw.status,
    propertyZh: raw.propertyZh,
    timeZh: raw.timeZh,
    systemZh: raw.systemZh,
    scaleZh: raw.scaleZh,
    methodZh: raw.methodZh,
    classZh: raw.classZh,
    nameZh: raw.nameZh,
  };
}

async function fetchAndParse(): Promise<LoincItem[]> {
  const base = getBaseUrl();
  const url = `${base}data/loinc-items.json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`加载 LOINC 数据失败: ${response.status} ${response.statusText}`);
  }
  const raw: RawLoincItem[] = await response.json();
  return raw.map(mapLoincItem);
}

/**
 * 加载 LOINC 检验项目数据（Promise，内部缓存，重复调用不重复 fetch）
 */
// 常见检验项目中文别名映射表（中文关键词 → 英文 component 关键词）
// 用于中文搜索时扩展匹配，覆盖三甲医院常用检验项目
const CN_ALIAS_MAP: Record<string, string[]> = {
  // 生化-肾功能
  '尿酸': ['urate', 'uric acid'],
  '血尿酸': ['urate', 'uric acid'],
  '肌酐': ['creatinine', 'creat'],
  '尿素': ['urea', 'urea nitrogen', 'bun'],
  '尿素氮': ['urea nitrogen', 'bun'],
  '胱抑素c': ['cystatin', 'cystatin c'],
  // 生化-肝功能
  '谷丙转氨酶': ['alanine aminotransferase', 'alt'],
  '谷草转氨酶': ['aspartate aminotransferase', 'ast'],
  '转氨酶': ['aminotransferase', 'alt', 'ast'],
  '总胆红素': ['bilirubin.total', 'bilirubin'],
  '直接胆红素': ['bilirubin.direct', 'direct bilirubin'],
  '白蛋白': ['albumin', 'alb'],
  '总蛋白': ['protein.total', 'total protein'],
  '碱性磷酸酶': ['alkaline phosphatase', 'alp'],
  '谷氨酰转肽酶': ['glutamyltransferase', 'ggt', 'gamma-glutamyl'],
  // 生化-血脂
  '胆固醇': ['cholesterol', 'chol'],
  '甘油三酯': ['triglyceride', 'tg', 'triglycerids'],
  '高密度脂蛋白': ['hdl', 'high density lipoprotein'],
  '低密度脂蛋白': ['ldl', 'low density lipoprotein'],
  '载脂蛋白': ['apolipoprotein', 'apo'],
  // 生化-血糖
  '血糖': ['glucose', 'glu'],
  '空腹血糖': ['glucose', 'fasting glucose'],
  '糖化血红蛋白': ['hemoglobin a1c', 'hba1c', 'glycated hemoglobin'],
  // 生化-电解质
  '电解质': ['electrolyte', 'sodium', 'potassium', 'chloride', 'calcium'],
  '钾': ['potassium', 'k'],
  '钠': ['sodium', 'na'],
  '氯': ['chloride', 'cl'],
  '钙': ['calcium', 'ca'],
  '磷': ['phosphate', 'phosphorus', 'p'],
  '镁': ['magnesium', 'mg'],
  // 生化-心肌酶
  '肌钙蛋白': ['troponin', 'ctni', 'ctnt'],
  '肌酸激酶': ['creatine kinase', 'ck'],
  '肌红蛋白': ['myoglobin'],
  '脑钠肽': ['bnp', 'natriuretic peptide'],
  // 性激素 / 内分泌
  '性激素': ['estradiol', 'testosterone', 'progesterone', 'fsh', 'lh', 'prolactin', 'hormone'],
  '性激素六项': ['estradiol', 'testosterone', 'progesterone', 'fsh', 'lh', 'prolactin'],
  '雌二醇': ['estradiol', 'e2'],
  '睾酮': ['testosterone', 't'],
  '孕酮': ['progesterone', 'p'],
  '泌乳素': ['prolactin', 'prl'],
  '促卵泡激素': ['fsh', 'follicle stimulating'],
  '促黄体生成素': ['lh', 'luteinizing'],
  '甲状腺': ['thyroid', 'tsh', 't3', 't4', 'ft3', 'ft4', 'thyroxine'],
  '甲功': ['thyroid', 'tsh', 't3', 't4', 'ft3', 'ft4'],
  '促甲状腺激素': ['thyrotropin', 'tsh'],
  // 青春期 / 生长发育
  '青春期': ['puberty', 'growth', 'testosterone', 'estradiol', 'fsh', 'lh', 'igf', 'growth hormone'],
  '生长激素': ['growth hormone', 'somatotropin', 'gh'],
  '骨龄': ['bone age', 'skeletal age'],
  '肾上腺': ['adrenal', 'cortisol', 'acth', 'dhea'],
  '皮质醇': ['cortisol'],
  '脱氢表雄酮': ['dhea', 'dehydroepiandrosterone'],
  // 血常规
  '血常规': ['blood count', 'cbc', 'leukocyte', 'erythrocyte', 'hemoglobin', 'platelet'],
  '白细胞': ['leukocyte', 'white blood cell', 'wbc'],
  '红细胞': ['erythrocyte', 'red blood cell', 'rbc', 'hemoglobin'],
  '血红蛋白': ['hemoglobin', 'hgb'],
  '血小板': ['platelet', 'thrombocyte', 'plt'],
  '中性粒细胞': ['neutrophil', 'granulocyte'],
  '淋巴细胞': ['lymphocyte', 'lymph'],
  // 尿常规
  '尿常规': ['urinalysis', 'urine chemistry', 'urine'],
  '尿蛋白': ['protein.urine', 'urine protein'],
  '尿糖': ['glucose.urine', 'urine glucose'],
  '尿潜血': ['blood.urine', 'occult blood'],
  // 凝血
  '凝血': ['coagulation', 'pt', 'aptt', 'inr', 'fibrinogen', 'thrombin'],
  '凝血酶原时间': ['prothrombin time', 'pt'],
  '活化部分凝血活酶时间': ['aptt', 'partial thromboplastin'],
  '纤维蛋白原': ['fibrinogen'],
  // 感染 / 炎症
  'c反应蛋白': ['c-reactive protein', 'crp'],
  '降钙素原': ['procalcitonin', 'pct'],
  '血沉': ['sedimentation rate', 'esr'],
  '白细胞介素': ['interleukin', 'il-'],
  // 肿瘤标志物
  '甲胎蛋白': ['fetoprotein', 'afp'],
  '癌胚抗原': ['carcinoembryonic antigen', 'cea'],
  '肿瘤标志物': ['tumor marker', 'afp', 'cea', 'ca 125', 'ca 19-9', 'ca 15-3', 'psa'],
  '前列腺特异性抗原': ['prostate specific antigen', 'psa'],
  // 免疫
  '免疫球蛋白': ['immunoglobulin', 'igg', 'iga', 'igm'],
  '补体': ['complement', 'c3', 'c4'],
  // 血糖相关
  '胰岛素': ['insulin'],
  'c肽': ['c-peptide'],
  // 维生素
  '维生素d': ['vitamin d', '25-hydroxyvitamin', '25(oh)d'],
  '维生素b12': ['vitamin b12', 'cobalamin'],
  '叶酸': ['folate', 'folic acid'],
  // 其他常见
  '淀粉酶': ['amylase'],
  '脂肪酶': ['lipase'],
  '乳酸脱氢酶': ['lactate dehydrogenase', 'ldh'],
  '肌酸激酶同工酶': ['creatine kinase mb', 'ck-mb'],
  '同型半胱氨酸': ['homocysteine'],
  '铁蛋白': ['ferritin'],
  '转铁蛋白': ['transferrin'],
};

function getSearchKeywords(keyword: string): string[] {
  const trimmed = keyword.trim();
  if (!trimmed) return [];
  const lower = trimmed.toLowerCase();
  const keywords = new Set<string>([lower]);
  for (const [cn, enList] of Object.entries(CN_ALIAS_MAP)) {
    if (lower.includes(cn)) {
      for (const en of enList) {
        keywords.add(en);
      }
    }
  }
  return Array.from(keywords);
}

export function loadLoincItems(): Promise<LoincItem[]> {
  if (cachedData) return Promise.resolve(cachedData);

  if (loadingPromise) return loadingPromise;

  loadingPromise = fetchAndParse()
    .then((data) => {
      cachedData = data;
      loadingPromise = null;
      return data;
    })
    .catch((err) => {
      loadingPromise = null;
      throw err;
    });

  return loadingPromise;
}

/**
 * 搜索 LOINC 项目
 * 匹配字段：code, component, longName, shortName, nameZh, classZh, systemZh, propertyZh, methodZh
 * 英文不区分大小写
 */
export function searchLoincItems(
  data: LoincItem[],
  keyword: string,
  limit: number = 50,
): LoincItem[] {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return data.slice(0, limit);
  }

  const keywords = getSearchKeywords(keyword);

  // 第一阶段：编码前缀匹配（优先级最高）
  const codePrefixMatches: LoincItem[] = [];
  // 第二阶段：编码包含匹配
  const codeContainsMatches: LoincItem[] = [];
  // 第三阶段：英文名精确/前缀匹配（component / shortName）
  const namePrefixMatches: LoincItem[] = [];
  // 第四阶段：各字段模糊匹配
  const fuzzyMatches: LoincItem[] = [];

  for (const item of data) {
    if (
      codePrefixMatches.length +
        codeContainsMatches.length +
        namePrefixMatches.length +
        fuzzyMatches.length >=
      limit
    )
      break;

    const codeLower = item.code.toLowerCase();
    if (keywords.some((kw: string) => codeLower.startsWith(kw))) {
      codePrefixMatches.push(item);
      continue;
    }
    if (keywords.some((kw: string) => codeLower.includes(kw))) {
      codeContainsMatches.push(item);
      continue;
    }

    const componentLower = item.component.toLowerCase();
    if (keywords.some((kw: string) => componentLower.startsWith(kw))) {
      namePrefixMatches.push(item);
      continue;
    }
    const shortNameLower = item.shortName.toLowerCase();
    if (keywords.some((kw: string) => shortNameLower.startsWith(kw))) {
      namePrefixMatches.push(item);
      continue;
    }

    // 模糊匹配：搜索所有相关字段（多关键词只要有一个命中即可，靠前的先排）
    const longNameLower = item.longName.toLowerCase();
    if (keywords.some((kw: string) => longNameLower.includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    if (keywords.some((kw: string) => componentLower.includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    if (keywords.some((kw: string) => shortNameLower.includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.nameZh && keywords.some((kw: string) => item.nameZh!.toLowerCase().includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.classZh && keywords.some((kw: string) => item.classZh!.toLowerCase().includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.systemZh && keywords.some((kw: string) => item.systemZh!.toLowerCase().includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.propertyZh && keywords.some((kw: string) => item.propertyZh!.toLowerCase().includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    if (item.methodZh && keywords.some((kw: string) => item.methodZh!.toLowerCase().includes(kw))) {
      fuzzyMatches.push(item);
      continue;
    }
    // 最后兜底：中文原关键词匹配（用户输入的中文直接匹配）
    if (item.nameZh && item.nameZh.includes(trimmed)) {
      fuzzyMatches.push(item);
      continue;
    }
  }

  const result = [
    ...codePrefixMatches,
    ...codeContainsMatches,
    ...namePrefixMatches,
    ...fuzzyMatches,
  ];
  return result.slice(0, limit);
}

export interface LoincClassInfo {
  loincClass: string;
  classZh: string;
  count: number;
}

/**
 * 按 LOINC 分类（loincClass / classZh）分组统计
 */
export function getLoincClassList(data: LoincItem[]): LoincClassInfo[] {
  const map = new Map<string, LoincClassInfo>();
  for (const item of data) {
    const key = item.loincClass;
    const entry = map.get(key);
    if (entry) {
      entry.count += 1;
    } else {
      map.set(key, {
        loincClass: key,
        classZh: item.classZh || key,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.classZh.localeCompare(b.classZh, 'zh'));
}
