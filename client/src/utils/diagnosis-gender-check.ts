/**
 * 诊断性别一致性校验工具
 *
 * 用于在展示诊断列表时，标记与患者性别明显不符的诊断项
 * （如男性患者出现"产后出血"、"痛经"等女性专属诊断）。
 *
 * 注意：仅作前端提示，不自动删除数据，由用户决定是否清理。
 */

// 仅适用于女性的诊断关键词（出现这些关键词的诊断对男性即为不符）
// 列表按 ICD-10 第十四章（泌尿生殖系统疾病）、第十五章（妊娠分娩产褥期）
// 及乳腺疾病等明显性别相关条目归纳，关键词越精确越好。
const FEMALE_ONLY_KEYWORDS: readonly string[] = [
  '产后出血',
  '产后大出血',
  '晚期产后出血',
  '月经失调',
  '月经不调',
  '月经紊乱',
  '经期不准',
  '月经异常',
  '痛经',
  '原发性痛经',
  '继发性痛经',
  '经期腹痛',
  '多囊卵巢综合征',
  '多囊卵巢综合症',
  '多囊卵巢',
  'PCOS',
  '卵巢癌',
  '卵巢恶性肿瘤',
  '卵巢上皮性癌',
  '卵巢黏液性癌',
  '卵巢浆液性癌',
  '子宫癌',
  '子宫恶性肿瘤',
  '宫颈癌',
  '宫颈恶性肿瘤',
  '子宫内膜癌',
  '子宫内膜',
  '子宫肌瘤',
  '子宫腺肌症',
  '子宫脱垂',
  '阴道',
  '外阴',
  '盆腔炎',
  '盆腔炎症',
  '附件炎',
  '输卵管',
  '葡萄胎',
  '宫外孕',
  '异位妊娠',
  '妊娠',
  '流产',
  '引产',
  '分娩',
  '产褥',
  '羊水',
  '胎膜',
  '胎盘',
  '子痫',
  '妊高征',
  '妊娠期高血压',
  '妊娠糖尿病',
  '孕吐',
  '早孕',
  '胎停',
  '卵巢囊肿',
  '卵巢早衰',
  '更年期综合征',
  '围绝经期综合征',
  '绝经',
  '闭经',
  '月经过多',
  '月经过少',
  '功血',
  '功能失调性子宫出血',
  '子宫出血',
  '宫颈糜烂',
  '宫颈炎症',
  '阴道炎',
  '霉菌性阴道炎',
  '细菌性阴道炎',
  '滴虫性阴道炎',
  '老年性阴道炎',
  '外阴阴道',
  '巴氏腺',
  '前庭大腺',
  '乳腺增生',
  '乳腺小叶增生',
  '乳腺囊性增生',
  '乳腺纤维瘤',
  '乳腺炎',
  '浆细胞性乳腺炎',
  '急性乳腺炎',
  '乳腺导管扩张',
  '乳管内乳头状瘤',
  '男性乳腺发育', // 男性也可能有，不应列入
];

// 仅适用于男性的诊断关键词（出现这些关键词的诊断对女性即为不符）
// 相对少一些，主要是前列腺、睾丸、阴茎等男性专属器官疾病
const MALE_ONLY_KEYWORDS: readonly string[] = [
  '前列腺增生',
  '前列腺肥大',
  '前列腺癌',
  '前列腺炎',
  '前列腺',
  '睾丸炎',
  '附睾炎',
  '睾丸',
  '附睾',
  '阴茎',
  '包皮',
  '包茎',
  '精索静脉曲张',
  '精索',
  '阴囊',
  '阳痿',
  '勃起功能障碍',
  '早泄',
  '遗精',
  '不射精',
  '男性不育',
  '无精症',
  '少精症',
  '弱精症',
  '死精症',
  '精液不液化',
  '隐睾',
  '鞘膜积液',
  '尿道下裂',
  '尿道上裂',
];

/**
 * 判断某条诊断名称是否与患者性别不符
 * @param diagnosisName 诊断名称
 * @param gender 患者性别：'男' | '女' | 其他值
 * @returns 不符则返回 true，否则返回 false
 */
export function isDiagnosisGenderMismatch(
  diagnosisName: string,
  gender: string,
): boolean {
  if (!diagnosisName || !gender) return false;

  const name = diagnosisName.trim();
  if (!name) return false;

  // 男性患者：检查是否包含女性专属关键词
  if (gender === '男') {
    for (const kw of FEMALE_ONLY_KEYWORDS) {
      if (name.includes(kw)) {
        return true;
      }
    }
    return false;
  }

  // 女性患者：检查是否包含男性专属关键词
  if (gender === '女') {
    for (const kw of MALE_ONLY_KEYWORDS) {
      if (name.includes(kw)) {
        return true;
      }
    }
    return false;
  }

  return false;
}

/**
 * 从诊断文本（支持顿号/逗号分隔多个诊断）中找出性别不符的诊断
 * @param diagnosisText 诊断文本，如 "高血压、糖尿病、产后出血"
 * @param gender 患者性别
 * @returns 不符的诊断名称数组
 */
export function findGenderMismatchDiagnoses(
  diagnosisText: string,
  gender: string,
): string[] {
  if (!diagnosisText || !gender) return [];
  const parts = diagnosisText
    .split(/[、,，\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.filter((d) => isDiagnosisGenderMismatch(d, gender));
}
