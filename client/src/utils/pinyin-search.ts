/**
 * 科室拼音搜索工具
 * 提供中文科室名称的拼音首字母匹配能力
 *
 * 说明：使用轻量的拼音首字母映射表，不引入完整拼音库
 * 覆盖常见科室名称中的汉字
 */

/**
 * 常用科室名称汉字 → 拼音首字母映射表
 * 只收录科室名称中出现的汉字，足够用于搜索匹配
 */
const PINYIN_INITIAL_MAP: Record<string, string> = {
  // 内科系统
  '内': 'n', '科': 'k', '神': 's', '经': 'j', '心': 'x', '血': 'x', '管': 'g',
  '呼': 'h', '吸': 'x', '消': 'x', '化': 'h', '分': 'f', '泌': 'm',
  '肾': 's', '液': 'y', '风': 'f', '湿': 's', '免': 'm', '疫': 'y', '感': 'g',
  '染': 'r', '肿': 'z', '瘤': 'l', '老': 'l', '年': 'n', '病': 'b', '普': 'p',
  '通': 't',
  // 外科系统
  '外': 'w', '骨': 'g', '尿': 'n', '肝': 'g', '胆': 'd', '胰': 'y',
  '脾': 'p', '甲': 'j', '状': 'z', '腺': 'x', '乳': 'r', '胸': 'x', '脏': 'z',
  '烧': 's', '伤': 's', '整': 'z', '形': 'x', '小': 'x', '儿': 'e',
  // 妇产儿科
  '妇': 'f', '产': 'c', '生': 's', '殖': 'z', '育': 'y', '计': 'j', '划': 'h',
  '新': 'x', '保': 'b', '健': 'j',
  // 精神心理
  '精': 'j', '理': 'l', '临': 'l', '床': 'c', '身': 's', '卫': 'w', '中': 'z',
  '眠': 'm', '疼': 't', '痛': 't', '营': 'y', '养': 'y', '性': 'x', '结': 'j',
  '核': 'h', '司': 's', '法': 'f', '鉴': 'j', '定': 'd', '治': 'z', '疗': 'l',
  '药': 'y', '物': 'w', '依': 'y', '赖': 'l', '戒': 'j', '酒': 'j', '烟': 'y',
  '美': 'm', '沙': 'sh', '酮': 't', '门': 'm', '诊': 'z', '情': 'q',
  '碍': 'a', '早': 'z', '期': 'q', '危': 'w', '机': 'j', '干': 'g', '预': 'y',
  '脑': 'n', '功': 'g', '能': 'n', '查': 'c', '室': 'sh',
  '咨': 'z', '询': 'x', '婚': 'h', '姻': 'y', '家': 'j', '庭': 't', '学': 'x',
  '职': 'zh', '业': 'y', '催': 'c', '反': 'f', '馈': 'k',
  '工': 'g', '娱': 'y',
  // 其他科室
  '眼': 'y', '耳': 'e', '鼻': 'b', '喉': 'h', '口': 'k', '腔': 'q', '皮': 'p',
  '肤': 'f', '牙': 'y', '医': 'y', '麻': 'm', '醉': 'z', '重': 'z', '症': 'zh',
  '手': 'sh', '术': 'sh', '剂': 'j', '验': 'y', '放': 'f',
  '射': 'sh', '超': 'ch', '声': 'sh', '急': 'j', '救': 'j',
  '全': 'q', '康': 'k', '复': 'f', '传': 'ch',
  // 其他常用字
  '大': 'd', '综': 'z', '合': 'h', '专': 'zh', '住': 'zh', '院': 'y',
  '入': 'r', '出': 'c', '转': 'z', '移': 'y',
  '区': 'q', '楼': 'l', '房': 'f', '间': 'j', '号': 'h', '位': 'w',
  '多': 'du', '会': 'h',
};

/**
 * 获取汉字的拼音首字母
 * 未收录的字返回空字符串
 */
export function getPinyinInitial(char: string): string {
  if (!char) return '';
  const lower = char.toLowerCase();
  return PINYIN_INITIAL_MAP[lower] || '';
}

/**
 * 获取字符串的拼音首字母串
 * 例如 "内科" → "nk"，"精神科" → "jsk"
 * 非中文字符直接保留
 */
export function getPinyinInitials(str: string): string {
  if (!str) return '';
  let result = '';
  for (const ch of str) {
    // 英文字母直接追加
    if (/[a-zA-Z]/.test(ch)) {
      result += ch.toLowerCase();
      continue;
    }
    // 数字直接追加
    if (/[0-9]/.test(ch)) {
      result += ch;
      continue;
    }
    // 中文查映射
    const initial = getPinyinInitial(ch);
    if (initial) {
      result += initial;
    }
  }
  return result;
}

/**
 * 科室搜索匹配函数
 * 支持按中文名称、拼音首字母匹配
 *
 * @param deptName 科室名称
 * @param keyword 搜索关键词
 * @returns 是否匹配
 */
export function matchDepartment(deptName: string, keyword: string): boolean {
  if (!keyword) return true;
  const kw = keyword.toLowerCase().trim();
  if (!kw) return true;

  // 直接匹配中文名称
  if (deptName.toLowerCase().includes(kw)) return true;

  // 拼音首字母匹配
  const initials = getPinyinInitials(deptName);
  if (initials && initials.includes(kw)) return true;

  return false;
}

export default matchDepartment;
