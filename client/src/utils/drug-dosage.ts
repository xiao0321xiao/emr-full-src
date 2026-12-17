/* 药品按「片/粒」计价与用量换算：
   1. 医院药品库的价格是整盒/整瓶价（如喹硫平片 25mg×20片/盒 ¥68.00），
      临床医嘱与处方必须按「片」计价，否则一天会把一盒的价钱全部算进去；
   2. 医生按 mg 开量（如 25mg BID），要同步显示折算片数（1片），方便护士核对；
   3. 片数允许小数（如 6.5 片、0.5 片），日金额 = 每片单价 × 每日片数，累计 = 日金额 × 天数。 */
import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';

const COUNT_UNITS = ['片', '粒', '丸', '袋', '包', '支', '瓶', '枚', '贴', '栓', '喷', '滴'];

export interface DrugPieceInfo {
  /** 是否可按片/粒计价（包装规格里能读出每盒数量） */
  countable: boolean;
  /** 计价单位：片 / 粒 / 支 / ml */
  pieceUnit: string;
  /** 包装数量（每盒片数、每瓶 ml 数） */
  packCount: number;
  /** 每片含量（统一折算 mg；液体制剂为 mg/ml 或 ml/ml） */
  strength: number;
  strengthUnit: string;
  /** 每片（每 ml）单价 */
  unitPrice: number;
  /** 每次用几片（可为小数） */
  piecesPerDose: number;
  /** 每日给药次数 */
  timesPerDay: number;
  /** 每日片数 */
  piecesPerDay: number;
  /** 每日金额 */
  dailyAmount: number;
  /** 用法展示串：如「25mg（1片）」 */
  doseText: string;
}

/** 从包装规格解析每盒数量：'20片/盒' → {count:20, unit:'片'}；'30ml/瓶' → {count:30, unit:'ml'} */
export function parsePackCount(packageSpec?: string): { count: number; unit: string } | null {
  const text = String(packageSpec || '');
  if (!text) return null;
  const m = text.match(/(\d+(?:\.\d+)?)\s*(片|粒|丸|袋|包|支|瓶|枚|贴|栓|喷|滴|ml|毫升)/i);
  if (!m) return null;
  const count = Number(m[1]);
  if (!Number.isFinite(count) || count <= 0) return null;
  return { count, unit: m[2] === '毫升' ? 'ml' : m[2] };
}

/** 解析单片含量，统一折算成 mg：'25mg' → 25；'0.1g' → 100；'1mg/ml' → 1 */
export function parseStrength(spec?: string): { value: number; unit: string } | null {
  const text = String(spec || '');
  if (!text) return null;
  const m = text.match(/(\d+(?:\.\d+)?)\s*(mg|毫克|g|克|μg|ug|微克|ml|毫升)/i);
  if (!m) return null;
  const num = Number(m[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  const rawUnit = m[2].toLowerCase();
  if (rawUnit === 'g' || rawUnit === '克') return { value: num * 1000, unit: 'mg' };
  if (rawUnit === 'μg' || rawUnit === 'ug' || rawUnit === '微克') return { value: num / 1000, unit: 'mg' };
  if (rawUnit === 'ml' || rawUnit === '毫升') return { value: num, unit: 'ml' };
  return { value: num, unit: 'mg' };
}

/** 解析单次用量：'25mg' → {value:25, unit:'mg'}；'1.5片' → {value:1.5, unit:'片'} */
export function parseDose(dosage?: string): { value: number; unit: string } | null {
  const text = String(dosage || '');
  if (!text) return null;
  const m = text.match(/(\d+(?:\.\d+)?)\s*(mg|毫克|g|克|μg|ug|微克|ml|毫升|片|粒|丸|袋|包|支|瓶|枚|贴|栓)/i);
  if (!m) return null;
  const num = Number(m[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  const rawUnit = m[2].toLowerCase();
  if (rawUnit === 'g' || rawUnit === '克') return { value: num * 1000, unit: 'mg' };
  if (rawUnit === 'μg' || rawUnit === 'ug' || rawUnit === '微克') return { value: num / 1000, unit: 'mg' };
  if (rawUnit === '毫升') return { value: num, unit: 'ml' };
  return { value: num, unit: rawUnit };
}

/** 每日给药次数：'每日2次(BID)' → 2；'每晚一次' → 1；'每8小时一次' → 3 */
export function timesPerDay(frequency?: string): number {
  const text = String(frequency || '');
  if (!text) return 1;
  const cn = text.match(/每日\s*([一二三四五六1-6])\s*次/);
  if (cn) {
    const map: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6 };
    return map[cn[1]] || Number(cn[1]) || 1;
  }
  const times = text.match(/(\d+)\s*次\/日/);
  if (times) return Number(times[1]) || 1;
  if (/每\s*(\d+)\s*小时/.test(text)) {
    const h = Number(text.match(/每\s*(\d+)\s*小时/)![1]);
    if (h > 0) return Math.max(1, Math.round(24 / h));
  }
  if (/q\s*8\s*h/i.test(text)) return 3;
  if (/q\s*12\s*h/i.test(text)) return 2;
  if (/q\s*6\s*h/i.test(text)) return 4;
  if (/q\s*4\s*h/i.test(text)) return 6;
  if (/\bqid\b/i.test(text)) return 4;
  if (/\btid\b/i.test(text)) return 3;
  if (/\bbid\b/i.test(text)) return 2;
  if (/\bqd\b|\bqn\b|每晚|每晨|每日一次|每日1次|每天一次|每天1次/i.test(text)) return 1;
  if (/每周/.test(text)) return 0.14;
  return 1;
}

/** 按药名找院内药品规格（同名多规格时优先规格字符串最接近的一条） */
export function findDrugByOrder(name?: string, specification?: string): DrugSpecItem | undefined {
  const text = String(name || '').trim();
  if (!text) return undefined;
  const specText = String(specification || '').replace(/\s/g, '');
  const strip = (s: string) => s.replace(/（.*?）|\(.*?\)/g, '').replace(/[\s·・]/g, '');
  const SALT = /^(盐酸|硫酸|枸橼酸|马来酸|富马酸|苯磺酸|甲磺酸|氢溴酸|醋酸|碳酸|磷酸)/;
  const norm = (s: string) => strip(s).replace(SALT, '');
  const bare = strip(text);
  const bareNorm = norm(bare);
  const withSpec = (g: string, spec: string) => `${strip(g)}${String(spec || '').replace(/\s/g, '')}`;

  let pool = DRUG_SPEC_LIST.filter((d) => d.genericName === bare || withSpec(d.genericName, d.spec) === bare);
  /* 医生常省略「盐酸/枸橼酸」等盐基前缀，去掉前缀再比一次 */
  if (!pool.length) {
    pool = DRUG_SPEC_LIST.filter((d) => norm(d.genericName) === bareNorm || withSpec(norm(d.genericName), d.spec) === bareNorm);
  }
  if (!pool.length) {
    pool = DRUG_SPEC_LIST.filter((d) => {
      const g = norm(d.genericName);
      return bareNorm.startsWith(g) || g.startsWith(bareNorm) || g.includes(bareNorm) || bareNorm.includes(g);
    });
  }
  if (!pool.length) return undefined;
  if (specText) {
    const exact = pool.find((d) => d.spec.replace(/\s/g, '') === specText);
    if (exact) return exact;
    const loose = pool.find((d) => specText.includes(d.spec.replace(/\s/g, '')));
    if (loose) return loose;
    const fromName = pool.find((d) => bare.includes(d.spec.replace(/\s/g, '')));
    if (fromName) return fromName;
  }
  return pool[0];
}

/** 计算一条药品医嘱的按片计价信息；不可按片计价时返回 null（走原按日/按次计价） */
export function drugPieceInfo(input: {
  name?: string;
  specification?: string;
  dosage?: string;
  frequency?: string;
  packPrice?: number;
  packageSpec?: string;
}): DrugPieceInfo | null {
  const drug = findDrugByOrder(input.name, input.specification);
  const packageSpec = input.packageSpec || drug?.packageSpec;
  const pack = parsePackCount(packageSpec);
  if (!pack) return null;
  const packPrice = Number(input.packPrice ?? drug?.price ?? 0);
  if (!Number.isFinite(packPrice) || packPrice <= 0) return null;

  const strength = parseStrength(input.specification || drug?.spec);
  const dose = parseDose(input.dosage);
  const times = timesPerDay(input.frequency);

  let piecesPerDose = 1;
  if (dose && (dose.unit === pack.unit || COUNT_UNITS.includes(dose.unit))) {
    /* 医生直接按片/粒开量（支持 6.5 片这类小数） */
    piecesPerDose = dose.value;
  } else if (dose && dose.unit === 'mg') {
    /* 规格里读不出单片含量（如软膏写 0.1%），不能瞎折成「1片」，直接不显示折算 */
    if (!strength || strength.unit !== 'mg') return null;
    piecesPerDose = dose.value / strength.value;
  } else if (dose && dose.unit === 'ml') {
    if (!strength || strength.unit !== 'ml') return null;
    piecesPerDose = dose.value / strength.value;
  }
  if (!Number.isFinite(piecesPerDose) || piecesPerDose <= 0) piecesPerDose = 1;

  /* 保留两位小数，避免 1/3 片出现无限小数 */
  piecesPerDose = Math.round(piecesPerDose * 100) / 100;
  const piecesPerDay = Math.round(piecesPerDose * times * 100) / 100;
  const unitPrice = Math.round((packPrice / pack.count) * 10000) / 10000;
  const dailyAmount = Math.round(unitPrice * piecesPerDay * 100) / 100;

  const doseText = dose
    ? `${dose.value}${dose.unit}（${piecesPerDose}${pack.unit}）`
    : `${piecesPerDose}${pack.unit}`;

  return {
    countable: true,
    pieceUnit: pack.unit,
    packCount: pack.count,
    strength: strength?.value || 0,
    strengthUnit: strength?.unit || '',
    unitPrice,
    piecesPerDose,
    timesPerDay: times,
    piecesPerDay,
    dailyAmount,
    doseText,
  };
}
