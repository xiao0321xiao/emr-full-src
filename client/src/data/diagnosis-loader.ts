// 医院诊断库加载模块：数据来自医院后端 /api/icd-list（含院内自建诊断）
// 不再读取编辑器自带的静态 ICD 演示文件

import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

export interface DiagnosisEntry {
  code: string;
  name: string;
  chapter: string;
  level: string;
}

interface RawDiagnosisItem {
  code: string;
  name: string;
  chapter: string;
  level: string | number;
}

const cache = new Map<string, DiagnosisEntry[]>();

/* ---------- 索引缓存：避免每次搜索/切章节都全表扫描 2 万条 ---------- */
interface DiagnosisIndex {
  entries: DiagnosisEntry[];
  codeLower: string[];
  nameLower: string[];
  byCodeLower: Map<string, DiagnosisEntry[]>;
  sortedCodes: string[];
  byChapter: Map<string, DiagnosisEntry[]>;
  chapters: { chapter: string; chapterCode: string; count: number }[];
}

const indexCache = new WeakMap<DiagnosisEntry[], DiagnosisIndex>();

function buildIndex(data: DiagnosisEntry[]): DiagnosisIndex {
  const cached = indexCache.get(data);
  if (cached) return cached;

  const codeLower: string[] = new Array(data.length);
  const nameLower: string[] = new Array(data.length);
  const byCodeLower = new Map<string, DiagnosisEntry[]>();
  const byChapter = new Map<string, DiagnosisEntry[]>();
  const chapterMeta = new Map<string, { chapter: string; chapterCode: string; count: number }>();

  for (let i = 0; i < data.length; i += 1) {
    const item = data[i];
    const code = item.code.toLowerCase();
    const name = item.name.toLowerCase();
    codeLower[i] = code;
    nameLower[i] = name;
    const codeBucket = byCodeLower.get(code);
    if (codeBucket) codeBucket.push(item);
    else byCodeLower.set(code, [item]);

    const chapterKey = item.chapter;
    const chapterBucket = byChapter.get(chapterKey);
    if (chapterBucket) chapterBucket.push(item);
    else byChapter.set(chapterKey, [item]);

    const meta = chapterMeta.get(chapterKey);
    if (meta) {
      meta.count += 1;
    } else {
      const codeMatch = chapterKey.match(/^([A-Z]\d+-[A-Z]?\d+)/);
      chapterMeta.set(chapterKey, {
        chapter: chapterKey,
        chapterCode: codeMatch ? codeMatch[1] : '',
        count: 1,
      });
    }
  }

  const sortedCodes = Array.from(byCodeLower.keys()).sort();
  const chapters = Array.from(chapterMeta.values()).sort((a, b) => {
    if (!a.chapterCode && !b.chapterCode) return 0;
    if (!a.chapterCode) return 1;
    if (!b.chapterCode) return -1;
    return a.chapterCode.localeCompare(b.chapterCode);
  });

  const index: DiagnosisIndex = { entries: data, codeLower, nameLower, byCodeLower, sortedCodes, byChapter, chapters };
  indexCache.set(data, index);
  return index;
}

function getIndex(data: DiagnosisEntry[]): DiagnosisIndex {
  return buildIndex(data);
}

/** 小写前缀区间：返回 sortedCodes 中所有以 prefix 开头的下标范围 */
function prefixRange(sorted: string[], prefix: string): [number, number] {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (sorted[mid] < prefix) low = mid + 1;
    else high = mid;
  }
  const start = low;
  high = sorted.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (sorted[mid].startsWith(prefix)) low = mid + 1;
    else high = mid;
  }
  return [start, low];
}
let loadingPromise: Promise<DiagnosisEntry[]> | null = null;

// 诊断别名映射表：别名 → 对应 ICD-10 编码数组
// 当搜索关键词命中别名时，返回对应编码的标准诊断条目
const DIAGNOSIS_ALIASES: Record<string, string[]> = {
  // === 心境障碍 ===
  '抑郁症': ['F32', 'F33'],
  '忧郁症': ['F32', 'F33', 'F34.1'],
  '抑郁发作': ['F32'],
  '抑郁障碍': ['F32', 'F33'],
  '重性抑郁': ['F32', 'F33'],
  '重度抑郁': ['F32.2', 'F32.3', 'F33.2', 'F33.3'],
  '中度抑郁': ['F32.1', 'F33.1'],
  '轻度抑郁': ['F32.0', 'F33.0'],
  '复发性抑郁': ['F33'],
  '慢性抑郁': ['F34.1'],
  '心境恶劣': ['F34.1'],
  '恶劣心境': ['F34.1'],
  '双相情感障碍': ['F31'],
  '双相障碍': ['F31'],
  '躁郁症': ['F31'],
  '双相': ['F31'],
  '双向情感障碍': ['F31'],
  '双向障碍': ['F31'],
  '双向': ['F31'],
  '躁狂发作': ['F30', 'F31.1', 'F31.2'],
  '躁狂状态': ['F30', 'F30.9'],
  '轻躁狂': ['F30.0', 'F31.0'],
  '轻躁狂发作': ['F30.0', 'F31.0'],
  '轻躁狂状态': ['F30.0', 'F31.0'],
  '混合状态': ['F31.6'],
  '混合发作': ['F31.6'],
  '环性心境': ['F34.0'],
  '环性情感障碍': ['F34.0'],
  '抑郁状态': ['F32.9', 'F32'],
  // === 精神病性障碍 ===
  '精神分裂症': ['F20'],
  '精神分裂': ['F20'],
  '分裂症': ['F20'],
  '偏执型精神分裂': ['F20.0'],
  '青春型精神分裂': ['F20.1'],
  '紧张型精神分裂': ['F20.2'],
  '单纯型精神分裂': ['F20.6'],
  '未定型精神分裂': ['F20.3'],
  '偏执状态': ['F22.0'],
  '偏执性精神病': ['F22.0'],
  '妄想阵发': ['F23'],
  '急性短暂性精神病': ['F23'],
  '分裂情感性障碍': ['F25'],
  '分裂情感性精神病': ['F25'],
  '精神病性状态': ['F29'],
  '未特定精神病': ['F29'],
  '幻觉状态': ['F29'],
  '兴奋状态': ['F29'],
  // === 焦虑与强迫 ===
  '焦虑症': ['F41.1', 'F40'],
  '焦虑障碍': ['F40', 'F41'],
  '广泛性焦虑障碍': ['F41.1'],
  '广泛性焦虑': ['F41.1'],
  '焦虑状态': ['F41.9', 'F41.1'],
  '惊恐发作': ['F41.0'],
  '惊恐障碍': ['F41.0'],
  '急性焦虑发作': ['F41.0'],
  '急性焦虑': ['F41.0'],
  '社交焦虑': ['F40.1'],
  '社交恐惧': ['F40.1'],
  '社交焦虑障碍': ['F40.1'],
  '广场恐怖': ['F40.0'],
  '广场恐惧': ['F40.0'],
  '特定恐怖': ['F40.2'],
  '特定恐惧': ['F40.2'],
  '恐惧状态': ['F40'],
  '恐惧症': ['F40'],
  '强迫症': ['F42'],
  '强迫性障碍': ['F42'],
  '强迫障碍': ['F42'],
  '强迫性神经症': ['F42'],
  '强迫状态': ['F42'],
  // === 躯体形式/分离/应激 ===
  '躯体化障碍': ['F45.0'],
  '躯体形式障碍': ['F45'],
  '躯体化状态': ['F45.0'],
  '疑病症': ['F45.2'],
  '疑病状态': ['F45.2'],
  '神经衰弱': ['F48.0'],
  '神经衰弱状态': ['F48.0'],
  '癔症': ['F44'],
  '分离转换障碍': ['F44'],
  '分离障碍': ['F44'],
  '转换障碍': ['F44'],
  '适应障碍': ['F43.2'],
  '应激障碍': ['F43'],
  '急性应激反应': ['F43.0'],
  '创伤后应激障碍': ['F43.1'],
  'PTSD': ['F43.1'],
  '情绪不稳状态': ['F48.8'],
  '情绪不稳定状态': ['F48.8'],
  '情绪波动状态': ['F48.8'],
  '情感不稳状态': ['F48.8'],
  // === 睡眠障碍 ===
  '失眠症': ['F51.0', 'G47.0'],
  '失眠障碍': ['F51.0', 'G47.0'],
  '失眠状态': ['F51.0', 'G47.0'],
  '入睡困难': ['F51.0', 'G47.0'],
  '嗜睡症': ['F51.1', 'G47.1'],
  '嗜睡状态': ['F51.1'],
  '发作性睡病': ['G47.4'],
  '睡眠呼吸暂停': ['G47.3'],
  '阻塞性睡眠呼吸暂停': ['G47.3'],
  '不宁腿综合征': ['G47.6'],
  '不安腿综合征': ['G47.6'],
  '睡眠障碍': ['F51', 'G47'],
  // === 器质性/认知 ===
  '老年痴呆': ['F00', 'F03'],
  '阿尔茨海默病': ['F00'],
  '阿尔茨海默': ['F00'],
  '痴呆': ['F00', 'F01', 'F02', 'F03'],
  '血管性痴呆': ['F01'],
  '多发梗死性痴呆': ['F01'],
  '额颞叶痴呆': ['G31.0'],
  '路易体痴呆': ['G31.8'],
  '谵妄': ['F05'],
  '谵妄状态': ['F05'],
  '急性脑病综合征': ['F05'],
  '遗忘综合征': ['F04'],
  '科萨科夫综合征': ['F10.6'],
  '木僵状态': ['F20.2'],
  '紧张状态': ['F20.2'],
  '意识障碍': ['R40'],
  '意识模糊': ['R40'],
  // === 人格障碍 ===
  '人格障碍': ['F60'],
  '偏执型人格': ['F60.0'],
  '分裂样人格': ['F60.1'],
  '分裂型人格': ['F60.1'],
  '反社会人格': ['F60.2'],
  '社交病态人格': ['F60.2'],
  '边缘型人格': ['F60.3'],
  '边缘人格': ['F60.3'],
  '表演型人格': ['F60.4'],
  '癔症型人格': ['F60.4'],
  '自恋型人格': ['F60.8'],
  '回避型人格': ['F60.6'],
  '焦虑型人格': ['F60.6'],
  '依赖型人格': ['F60.7'],
  '强迫型人格': ['F60.5'],
  '强迫性人格障碍': ['F60.5'],
  '冲动型人格': ['F60.3'],
  '情绪不稳型人格': ['F60.3'],
  // === 性心理相关 ===
  '易性症': ['F64.0'],
  '性别烦躁': ['F64.0', 'F64.1', 'F64.2', 'F64.8', 'F64.9'],
  '性别焦虑': ['F64.0', 'F64.9'],
  '性别认同障碍': ['F64.0', 'F64.9'],
  '恋童癖': ['F65.4'],
  '恋童障碍': ['F65.4'],
  '恋童症': ['F65.4'],
  '露阴症': ['F65.1'],
  '露阴癖': ['F65.1'],
  '窥阴症': ['F65.3'],
  '窥阴癖': ['F65.3'],
  '恋物症': ['F65.0'],
  '恋物癖': ['F65.0'],
  '异装症': ['F65.1'],
  '异装癖': ['F65.1'],
  '性施虐': ['F65.5'],
  '性受虐': ['F65.5'],
  '性功能障碍': ['F52'],
  '勃起功能障碍': ['F52.2'],
  '早泄': ['F52.4'],
  '性欲减退': ['F52.0'],
  '强迫性性行为障碍': ['F63.8'],
  '强迫性性行为': ['F63.8'],
  '过度色情观看': ['F63.8'],
  '色情成瘾': ['F63.8'],
  '性成瘾': ['F63.8'],
  '性瘾': ['F63.8'],
  '性强迫症': ['F63.8'],
  '性冲动控制障碍': ['F63.8'],
  '强迫性色情观看': ['F63.8'],
  // === 进食障碍 ===
  '进食障碍': ['F50'],
  '神经性厌食': ['F50.0'],
  '厌食症': ['F50.0', 'F50.1'],
  '神经性贪食': ['F50.2'],
  '贪食症': ['F50.2', 'F50.3'],
  '暴食障碍': ['F50.8'],
  '神经性呕吐': ['F50.5'],
  '异食症': ['F98.3'],
  '异食癖': ['F50.8', 'F98.3'],
  // === 儿童青少年 ===
  '多动症': ['F90.0'],
  '注意缺陷多动障碍': ['F90.0'],
  'ADHD': ['F90.0'],
  '注意缺陷': ['F90.0'],
  '儿童多动': ['F90.0'],
  '抽动秽语综合征': ['F95.2'],
  '抽动症': ['F95'],
  '妥瑞症': ['F95.2'],
  '孤独症': ['F84.0'],
  '自闭症': ['F84.0'],
  '孤独症谱系障碍': ['F84.0'],
  'Asperger': ['F84.5'],
  '阿斯伯格': ['F84.5'],
  '雷特综合征': ['F84.2'],
  '儿童情绪障碍': ['F93'],
  '儿童焦虑': ['F93.0'],
  '选择性缄默': ['F94.0'],
  '对立违抗障碍': ['F91.3'],
  '品行障碍': ['F91'],
  '学习障碍': ['F81'],
  '阅读障碍': ['F81.0'],
  '发育迟缓': ['F80', 'F81', 'F82', 'F83'],
  '精神发育迟滞': ['F70', 'F71', 'F72', 'F73', 'F79'],
  '智力障碍': ['F70', 'F71', 'F72', 'F73', 'F79'],
  // === 物质相关 ===
  '酒精依赖': ['F10.2'],
  '酒精成瘾': ['F10.2'],
  '酒精中毒': ['F10.0'],
  '酒精戒断': ['F10.3'],
  '戒毒': ['F11.2'],
  '海洛因依赖': ['F11.2'],
  '物质依赖': ['F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19'],
  '酒依赖': ['F10'],
  '物质滥用': ['F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19'],
  '戒断状态': ['F10.3', 'F11.3', 'F12.3', 'F13.3', 'F14.3', 'F15.3', 'F16.3', 'F17.3', 'F18.3', 'F19.3'],
  '中毒状态': ['F10.0', 'F11.0', 'F12.0', 'F13.0', 'F14.0', 'F15.0', 'F16.0', 'F17.0', 'F18.0', 'F19.0'],
  // === 神经科 ===
  '癫痫': ['G40'],
  '羊癫疯': ['G40'],
  '偏头痛': ['G43'],
  '紧张性头痛': ['G44.2'],
  '头痛': ['R51', 'G43', 'G44'],
  '帕金森病': ['G20'],
  '震颤麻痹': ['G20'],
  '帕金森': ['G20'],
  '多发性硬化': ['G35'],
  '重症肌无力': ['G70.0'],
  // 精神科常见误写 / 口语化
  '精神科检查': ['F00', 'F01', 'F03', 'F10', 'F20', 'F31', 'F32', 'F33', 'F40', 'F41', 'F42', 'F50', 'F51', 'F60', 'F70', 'F80', 'F84', 'F90', 'F91', 'F95', 'G40', 'G47'],
  '精神科': ['F00', 'F01', 'F03', 'F10', 'F20', 'F31', 'F32', 'F33', 'F40', 'F41', 'F42', 'F50', 'F51', 'F60', 'F70', 'F80', 'F84', 'F90', 'F91', 'F95'],
  // 心血管 / 内科
  '高血压': ['I10', 'I11', 'I12', 'I13', 'I15'],
  '原发性高血压': ['I10'],
  '高血压病': ['I10'],
  '糖尿病': ['E10', 'E11', 'E12', 'E13', 'E14'],
  '2型糖尿病': ['E11'],
  '消渴': ['E11'],
  '冠心病': ['I25', 'I20', 'I21'],
  '冠状动脉粥样硬化性心脏病': ['I25', 'I20'],
  '心脏病': ['I25', 'I20', 'I21', 'I50', 'I48', 'I49'],
  '心梗': ['I21'],
  '心肌梗死': ['I21'],
  '心绞痛': ['I20'],
  '心衰': ['I50'],
  '心力衰竭': ['I50'],
  '房颤': ['I48'],
  '心房颤动': ['I48'],
  '心律失常': ['I49', 'I45', 'I47'],
  '早搏': ['I45.1', 'I45.6'],
  '心悸': ['R00.2', 'I49.9'],
  '卒中': ['I63', 'I64', 'I60', 'I61'],
  '中风': ['I63', 'I64'],
  '脑梗': ['I63'],
  '脑梗死': ['I63'],
  '脑出血': ['I61'],
  '甲亢': ['E05'],
  '甲状腺功能亢进': ['E05'],
  '甲减': ['E03'],
  '甲状腺功能减退': ['E03'],
  '甲状腺结节': ['E04.1', 'E04.2'],
  '结节性甲状腺肿': ['E04'],
  // 呼吸
  '肺炎': ['J18', 'J15', 'J12', 'J13'],
  '慢阻肺': ['J44'],
  'COPD': ['J44'],
  '哮喘': ['J45'],
  '支气管哮喘': ['J45'],
  '支气管炎': ['J20', 'J21', 'J40'],
  '流感': ['J09', 'J10', 'J11'],
  '流行性感冒': ['J10', 'J11'],
  '普通感冒': ['J00'],
  '感冒': ['J00', 'J06'],
  '发烧': ['R50.9'],
  '发热': ['R50.9'],
  '咳嗽': ['R05'],
  // 消化
  '胃炎': ['K29'],
  '胃溃疡': ['K25'],
  '十二指肠溃疡': ['K26'],
  '肝硬化': ['K74'],
  '肝炎': ['B15', 'B16', 'B17', 'B18'],
  '胆囊炎': ['K81'],
  '胆结石': ['K80'],
  '胆囊结石': ['K80'],
  '胰腺炎': ['K85'],
  '阑尾炎': ['K35', 'K36', 'K37'],
  '便秘': ['K59.0'],
  '腹泻': ['A09', 'K59.1'],
  '消化不良': ['K30'],
  '痔疮': ['I84', 'K64'],
  '痔': ['I84', 'I84.0', 'I84.1', 'I84.2', 'I84.3', 'I84.4', 'I84.5', 'K64'],
  '痔核': ['I84', 'K64'],
  '肛裂': ['K60.0', 'K60.2'],
  // 泌尿 / 肾
  '肾炎': ['N00', 'N01', 'N03'],
  '肾结石': ['N20', 'N13'],
  '尿路感染': ['N39.0'],
  '尿感': ['N39.0'],
  '前列腺炎': ['N41'],
  '前列腺增生': ['N40'],
  // 血液
  '贫血': ['D50', 'D51', 'D52', 'D53', 'D59', 'D60'],
  '缺铁性贫血': ['D50'],
  '白血病': ['C91', 'C92', 'C93', 'C94', 'C95'],
  '血小板减少': ['D69'],
  // 风湿 / 骨科
  '类风湿': ['M06', 'M05'],
  '类风湿关节炎': ['M06'],
  '红斑狼疮': ['M32'],
  'SLE': ['M32'],
  '痛风': ['M10'],
  '骨质疏松': ['M81', 'M80'],
  '骨松': ['M81'],
  '腰椎间盘突出': ['M51.2', 'M51.1'],
  '腰突': ['M51.2'],
  '颈椎病': ['M47', 'M50'],
  '肩周炎': ['M75.0'],
  '五十肩': ['M75.0'],
  '关节痛': ['M25.5'],
  '腰痛': ['M54.5'],
  // 皮肤
  '银屑病': ['L40'],
  '牛皮癣': ['L40'],
  '湿疹': ['L20', 'L23', 'L30'],
  '皮炎': ['L20', 'L21', 'L23', 'L24', 'L25', 'L27', 'L30'],
  '荨麻疹': ['L50'],
  '痤疮': ['L70'],
  '青春痘': ['L70'],
  '脱发': ['L63', 'L64', 'L65'],
  '斑秃': ['L63'],
  '皮肤瘙痒': ['L29'],
  // 眼科
  '白内障': ['H25', 'H26', 'H28'],
  '青光眼': ['H40'],
  '干眼症': ['H04.1'],
  '结膜炎': ['H10'],
  '近视': ['H52.0', 'H52.1'],
  '近视眼': ['H52.1'],
  '散光': ['H52.2'],
  '老花': ['H33.4'],
  // 耳鼻喉
  '耳鸣': ['H93.1'],
  '耳聋': ['H90', 'H91'],
  '中耳炎': ['H65', 'H66', 'H67'],
  '鼻炎': ['J30', 'J31'],
  '过敏性鼻炎': ['J30'],
  '鼻窦炎': ['J32'],
  '咽炎': ['J02', 'J31'],
  '扁桃体炎': ['J03', 'J35'],
  '喉炎': ['J04', 'J37'],
  // 妇科 / 男科
  '月经不调': ['N91', 'N92', 'N93', 'N94'],
  '痛经': ['N94.4', 'N94.5'],
  '闭经': ['N91.0', 'N91.1'],
  '更年期': ['N95'],
  '绝经': ['N95'],
  '子宫肌瘤': ['D25'],
  '卵巢囊肿': ['N83.0'],
  '子宫内膜异位': ['N80'],
  '多囊卵巢': ['E28.2'],
  '乳腺增生': ['N60'],
  '乳腺炎': ['N61'],
  '不孕不育': ['N46', 'N97'],
  '不育': ['N46'],
  '不孕': ['N97'],
  '包皮过长': ['N47.1'],
  '包茎': ['N47.0'],
  '阳痿': ['F52.2', 'N48.4'],
  '勃起障碍': ['F52.2', 'N48.4'],
  'ED': ['F52.2', 'N48.4'],
  '过早射精': ['F52.4', 'N48.8'],
  // 肿瘤
  '肺癌': ['C34'],
  '胃癌': ['C16'],
  '肠癌': ['C18', 'C20', 'C19'],
  '肝癌': ['C22'],
  '乳腺癌': ['C50'],
  '宫颈癌': ['C53'],
  '前列腺癌': ['C61'],
  '淋巴瘤': ['C81', 'C82', 'C83', 'C84', 'C85'],
  // 症状
  '头晕': ['R42'],
  '眩晕': ['R42'],
  '晕厥': ['R55'],
  '乏力': ['R53.1'],
  '疲劳': ['R53.1'],
  '恶心': ['R11'],
  '呕吐': ['R11'],
  '腹痛': ['R10'],
  '腹胀': ['R14.0'],
  '食欲不振': ['R63.0'],
  '体重下降': ['R63.4'],
  '水肿': ['R60'],
  '浮肿': ['R60'],
  '黄疸': ['R17'],
  '抽搐': ['R56'],
  '麻木': ['R20'],
  '胸闷': ['R07.4'],
  '胸痛': ['R07.9'],
  '呼吸困难': ['R06.0'],
  '过敏': ['T78.4'],
  'HPV': ['B97.7'],
  '人乳头瘤病毒': ['B97.7'],
  '新冠': ['U07.1', 'U09.9'],
  '新型冠状病毒': ['U07.1'],
  'COVID': ['U07.1'],
  '产后出血': ['O72', 'O72.0', 'O72.1', 'O72.2'],
  '性早熟': ['E30.1'],
  '中枢性性早熟': ['E30.1'],
  '口吃': ['F80.0', 'F98.5'],
  '遗尿症': ['F98.0', 'N39.4', 'R32'],
  '尿床': ['F98.0'],
  '淋巴结肿大': ['R59', 'I88', 'L04'],
};

/**
 * 根据别名扩展搜索：当搜索关键词命中别名时，返回对应的 ICD 编码
 * 支持双向模糊匹配：别名包含关键词 或 关键词包含别名
 */
function expandKeywordByAlias(keyword: string): string[] {
  const lower = keyword.trim().toLowerCase();
  if (!lower) return [];
  const expanded: string[] = [];
  const codeSet = new Set<string>();
  for (const [alias, codes] of Object.entries(DIAGNOSIS_ALIASES)) {
    if (alias.toLowerCase().includes(lower) || lower.includes(alias.toLowerCase())) {
      for (const code of codes) {
        if (!codeSet.has(code)) {
          codeSet.add(code);
          expanded.push(code);
        }
      }
    }
  }
  return expanded;
}

function mapDiagnosis(raw: RawDiagnosisItem[]): DiagnosisEntry[] {
  return raw.map((item) => ({
    code: item.code,
    name: item.name,
    chapter: item.chapter || '医院诊断库',
    level: String(item.level ?? 3),
  }));
}

async function fetchAndParse(): Promise<DiagnosisEntry[]> {
  const res = await axiosForBackend.get('/api/icd-list', { timeout: 30000 });
  const data = res?.data;
  const raw = Array.isArray(data?.data) ? data.data : [];
  if (raw.length === 0) throw new Error('医院诊断库为空');
  return mapDiagnosis(raw as RawDiagnosisItem[]);
}

/** 诊断字典里维护的自定义诊断（带院内自编码），一并进选择器 */
async function fetchCustomDiagnoses(): Promise<DiagnosisEntry[]> {
  try {
    const res = await axiosForBackend.get('/api/clinic/custom-diagnoses', { timeout: 15000 });
    const payload = res?.data;
    const list = Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
    const out: DiagnosisEntry[] = [];
    const seen = new Set<string>();
    list.forEach((item: { name?: string; code?: string }) => {
      const name = String(item?.name || '').trim();
      if (!name || seen.has(name)) return;
      seen.add(name);
      out.push({ code: String(item?.code || '').trim(), name, chapter: '自定义诊断', level: '自定义' });
    });
    return out;
  } catch {
    return [];
  }
}
/**
 * 加载 ICD-10 诊断数据（Promise，内部缓存，重复调用不重复 fetch）
 */
export function loadDiagnosisData(): Promise<DiagnosisEntry[]> {
  const cached = cache.get('icd10-nhsa');
  if (cached) return Promise.resolve(cached);

  if (loadingPromise) return loadingPromise;

  loadingPromise = Promise.all([fetchAndParse(), fetchCustomDiagnoses()])
    .then(([data, customs]) => {
      const merged = data.slice();
      const names = new Set(merged.map((d) => d.name));
      customs.forEach((c) => {
        if (!names.has(c.name)) {
          names.add(c.name);
          merged.push(c);
        }
      });
      cache.set('icd10-nhsa', merged);
      loadingPromise = null;
      return merged;
    })
    .catch((err) => {
      loadingPromise = null;
      throw err;
    });

  return loadingPromise;
}

/**
 * 搜索工具：在给定数据中按关键词（编码/名称）过滤
 * 不区分大小写，结果默认限制 100 条
 */
export function searchDiagnoses(
  data: DiagnosisEntry[],
  keyword: string,
  limit: number = 100,
): DiagnosisEntry[] {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return data.slice(0, limit);
  }

  const lower = trimmed.toLowerCase();
  const index = getIndex(data);

  // 第零阶段：别名匹配（先按别名查出编码，再用编码索引取条目，不再全表扫描）
  const aliasCodes = expandKeywordByAlias(trimmed);
  const aliasMatches: DiagnosisEntry[] = [];
  const aliasMatchedKeys = new Set<string>();
  const pushAlias = (item: DiagnosisEntry) => {
    const itemKey = `${item.code}|${item.name}`;
    if (aliasMatchedKeys.has(itemKey)) return;
    aliasMatchedKeys.add(itemKey);
    aliasMatches.push(item);
  };
  for (const code of aliasCodes) {
    const codeLower = code.toLowerCase();
    const exact = index.byCodeLower.get(codeLower);
    if (exact) exact.forEach(pushAlias);
    const [from, to] = prefixRange(index.sortedCodes, codeLower);
    for (let i = from; i < to; i += 1) {
      const bucket = index.byCodeLower.get(index.sortedCodes[i]);
      if (bucket) bucket.forEach(pushAlias);
    }
    if (aliasMatches.length >= limit) break;
  }

  // 第一阶段：编码前缀匹配（优先级最高）
  const codeMatches: DiagnosisEntry[] = [];
  // 第二阶段：编码包含匹配
  const codeContains: DiagnosisEntry[] = [];
  // 第三阶段：名称模糊匹配
  const nameMatches: DiagnosisEntry[] = [];

  const reached = () => aliasMatches.length + codeMatches.length + codeContains.length + nameMatches.length >= limit;

  for (let i = 0; i < data.length; i += 1) {
    if (reached()) break;
    const item = data[i];
    const itemKey = `${item.code}|${item.name}`;
    // 跳过已在别名匹配中的条目，避免重复
    if (aliasMatchedKeys.has(itemKey)) continue;

    const itemCodeLower = index.codeLower[i];
    if (itemCodeLower.startsWith(lower)) {
      codeMatches.push(item);
      continue;
    }
    if (itemCodeLower.includes(lower)) {
      codeContains.push(item);
      continue;
    }

    if (index.nameLower[i].includes(lower)) {
      nameMatches.push(item);
    }
  }

  const result = [...aliasMatches, ...codeMatches, ...codeContains, ...nameMatches];
  return result.slice(0, limit);
}

/**
 * 获取章节列表（含编码范围和计数），按章节编码自然排序
 */
export function getChapterList(
  data: DiagnosisEntry[],
): { chapter: string; chapterCode: string; count: number }[] {
  return getIndex(data).chapters;
}

/** 按章节取条目（走章节索引，不再全表 filter） */
export function getChapterItems(
  data: DiagnosisEntry[],
  chapter: string,
  limit: number = 200,
): DiagnosisEntry[] {
  const bucket = getIndex(data).byChapter.get(chapter);
  if (!bucket) return [];
  return limit > 0 ? bucket.slice(0, limit) : bucket;
}
