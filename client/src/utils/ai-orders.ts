/**
 * AI 医嘱建议解析：把模型输出的医嘱清单解析为结构化建议行。
 * 协议：每行一条，字段以 ｜ 或 | 或制表符分隔，顺序为
 *   类别 | 医嘱内容 | 剂量 | 频次 | 用法 | 单价（元）
 * 类别可省略（默认“药物治疗”）；缺省字段留空。
 *
 * 兼容两种跑偏输出（本地小模型经常不按协议）：
 *   1) “护理常规·一级护理 ¥12/日”这种照抄医院项目库的写法
 *   2) “舍曲林片 50mg ¥10”这种只有内容和价格的写法
 * 注意：单价里的 “¥10.00/片”、剂量里的 “1片/次” 都带斜杠，所以不能按 “/” 切字段。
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

/** 只是单位/量词的行，属于切错字段产生的垃圾行 */
const UNIT_ONLY = /^[日次片小时元天周包支瓶盒丸剂克毫升mgmlg\s.]+$/i;

function matchCategory(raw: string): string {
  const t = String(raw || '').trim();
  for (const { label, keys } of CATEGORY_KEYWORDS) {
    if (keys.some((k) => t.includes(k))) return label;
  }
  return '药物治疗';
}

function isCategoryToken(raw: string): boolean {
  const t = String(raw || '').trim();
  return CATEGORY_KEYWORDS.some(({ keys }) => keys.some((k) => t.includes(k)));
}

function splitLine(line: string): string[] {
  return line
    .split(/[｜|\t]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function pickPrice(raw: string): number | undefined {
  const num = Number(String(raw || '').replace(/[¥￥元\s]/g, '').split(/[/／]/)[0]);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

/** 兼容“类别·项目 ¥价格/单位”或“项目 ¥价格”这类未按协议分隔的行 */
function parseLooseLine(line: string): AiOrderSuggestion | null {
  if (!line.includes('¥') && !line.includes('￥')) return null;
  const priceMatch = line.match(/[¥￥]\s*(\d+(?:\.\d+)?)/);
  const price = priceMatch ? Number(priceMatch[1]) : undefined;
  let body = line.split(/[¥￥]/)[0].trim();
  let category = '药物治疗';
  const dot = body.indexOf('·');
  if (dot > 0) {
    const head = body.slice(0, dot).trim();
    if (isCategoryToken(head)) {
      category = matchCategory(head);
      body = body.slice(dot + 1).trim();
    }
  } else if (isCategoryToken(body)) {
    category = matchCategory(body);
  }
  body = body.replace(/[，,；;。]+$/, '').trim();
  if (!body || body.length < 2 || UNIT_ONLY.test(body)) return null;
  return { category, content: body, price, selected: true };
}

export function parseAiOrderSuggestions(text: string): AiOrderSuggestion[] {
  const out: AiOrderSuggestion[] = [];
  const seen = new Set<string>();
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*•\d.、)）]\s*/, '').replace(/^\|+|\|+$/g, '').trim())
    .filter((l) => l.length > 0);

  for (const line of lines) {
    // 跳过标题/开场白/表头行
    if (/^(医嘱|建议|长期医嘱|临时医嘱|类别|序号|说明|项目)/.test(line) && line.length < 16) continue;
    // 跳过 Markdown 表格的分隔行
    if (/^[-:|\s]+$/.test(line)) continue;

    const parts = splitLine(line);
    if (parts.length === 0) continue;

    let category = '药物治疗';
    let content = parts[0];
    let dosage: string | undefined;
    let frequency: string | undefined;
    let route: string | undefined;
    let price: number | undefined;

    if (parts.length >= 2) {
      if (isCategoryToken(parts[0])) {
        category = matchCategory(parts[0]);
        content = parts[1];
        dosage = parts[2];
        frequency = parts[3];
        route = parts[4];
        price = pickPrice(parts[5] || '');
      } else {
        category = matchCategory(parts[0]);
        dosage = parts[1];
        frequency = parts[2];
        route = parts[3];
        price = pickPrice(parts[4] || '');
      }
    } else {
      const loose = parseLooseLine(line);
      if (loose) {
        if (!seen.has(loose.content)) {
          seen.add(loose.content);
          out.push(loose);
        }
        continue;
      }
      category = matchCategory(parts[0]);
    }

    content = String(content || '').trim();
    if (!content || content.length < 2 || UNIT_ONLY.test(content)) continue;
    if (seen.has(content)) continue;
    seen.add(content);

    out.push({
      category,
      content,
      dosage: dosage || undefined,
      frequency: frequency || undefined,
      route: route || undefined,
      price,
      selected: true,
    });
  }
  return out;
}
