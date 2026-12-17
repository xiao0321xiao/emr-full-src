/**
 * AI 医嘱建议解析：把模型按固定行协议输出的医嘱清单解析为结构化建议行。
 * 协议：每行一条，字段以 ｜ | ｜ 或制表符分隔，顺序为
 *   类别 | 医嘱内容 | 剂量 | 频次 | 用法 | 单价（元）
 * 类别可省略（默认“药物治疗”）；缺省字段留空。
 */

export interface AiOrderSuggestion {
  /** 中文类别，对应医嘱页 CATEGORY_OPTIONS */
  category: string;
  content: string;
  dosage?: string;
  frequency?: string;
  route?: string;
  /** AI 为该条医嘱给出的单价（元）；自定义项目必须给价，预设项目可空由本地价格库补 */
  price?: number;
  /** 由本地药品规格库匹配出的规格（如 0.5g/片）与厂家，供勾选时核对 */
  specification?: string;
  manufacturer?: string;
  selected: boolean;
  /** 剂量/频次经药品规格库校正的说明，医生勾选时核对 */
  normalized?: string[];
}

const CATEGORY_KEYWORDS: Array<{ label: string; keys: string[] }> = [
  { label: '护理常规', keys: ['护理', '护理常规', '护理级别', '护理等级'] },
  { label: '饮食', keys: ['饮食', '膳食', '营养'] },
  { label: '药物治疗', keys: ['药物', '用药', '口服', '注射', '输液', '肌注', '静滴', '静注'] },
  { label: '检查化验', keys: ['检查', '化验', '检验', '检验检查', '化验检查'] },
  { label: '手术相关', keys: ['手术', '操作', '处置', '治疗'] },
  { label: '其他', keys: ['监护', '监测', '其他'] },
];

function matchCategory(raw: string): string {
  const t = String(raw || '').trim();
  for (const { label, keys } of CATEGORY_KEYWORDS) {
    if (keys.some((k) => t.includes(k))) return label;
  }
  return '药物治疗';
}

function splitLine(line: string): string[] {
  return line
    .split(/[｜|\/\t]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function parseAiOrderSuggestions(text: string): AiOrderSuggestion[] {
  const out: AiOrderSuggestion[] = [];
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*•\d.、)）]\s*/, '').trim())
    .filter((l) => l.length > 0);

  for (const line of lines) {
    // 跳过标题/开场白/表头行
    if (/^(医嘱|建议|长期医嘱|临时医嘱|类别|序号|说明)/.test(line) && line.length < 12) continue;
    const parts = splitLine(line);
    if (parts.length === 0) continue;

    let category = '药物治疗';
    let content = parts[0];
    let dosage: string | undefined;
    let frequency: string | undefined;
    let route: string | undefined;
    let price: number | undefined;

    if (parts.length >= 2) {
      const firstIsCategory = CATEGORY_KEYWORDS.some(({ keys }) =>
        keys.some((k) => parts[0].includes(k)),
      );
      if (firstIsCategory) {
        category = matchCategory(parts[0]);
        content = parts[1];
        dosage = parts[2];
        frequency = parts[3];
        route = parts[4];
        const rawPrice = String(parts[5] || '').replace(/[¥￥元\s]/g, '');
        if (rawPrice && Number.isFinite(Number(rawPrice))) price = Number(rawPrice);
      } else {
        category = matchCategory(parts[0]);
        dosage = parts[1];
        frequency = parts[2];
        route = parts[3];
        const rawPrice = String(parts[4] || '').replace(/[¥￥元\s]/g, '');
        if (rawPrice && Number.isFinite(Number(rawPrice))) price = Number(rawPrice);
      }
    } else {
      category = matchCategory(parts[0]);
    }

    if (!content) continue;
    out.push({
      category,
      content,
      dosage: dosage || undefined,
      frequency: frequency || undefined,
      route: route || undefined,
      price: price && price > 0 ? price : undefined,
      selected: true,
    });
  }
  return out;
}
