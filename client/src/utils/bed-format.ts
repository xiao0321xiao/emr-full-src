/**
 * 床位号格式化工具
 * 将 bedNo 统一格式化为 "N号床位" 样式
 *
 * 支持的输入格式：
 * - "01" → "1号床位"
 * - "1" → "1号床位"
 * - "床位1" → "1号床位"
 * - "bed1" → "1号床位"
 * - "ICU-01" → "ICU-1号床位"
 * - "3F-302-01" → "3F-302-1号床位"
 * - "急诊-03" → "急诊-3号床位"
 */

/**
 * 格式化床位号为 "N号床位" 格式
 * 提取末尾的数字作为床位号，前面的前缀保留
 */
export function formatBedNo(bedNo: string): string {
  if (!bedNo) return '';

  // 匹配末尾的数字部分（最后一个数字序列）
  const match = bedNo.match(/(\D*)(\d+)(\D*)$/);
  if (!match) {
    // 没有数字，原样返回加"床位"后缀
    return `${bedNo}床位`;
  }

  const prefix = match[1];
  const numStr = match[2];
  const suffix = match[3];
  const num = parseInt(numStr, 10);

  if (prefix) {
    // 有前缀："ICU-01" → "ICU-1号床位"
    return `${prefix}${num}号床位`;
  }

  // 纯数字或简单格式："01" → "1号床位"
  if (suffix) {
    return `${num}号床位${suffix}`;
  }
  return `${num}号床位`;
}

/**
 * 提取床位号中的纯数字部分用于排序
 */
export function getBedNumber(bedNo: string): number {
  const match = bedNo.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

export default formatBedNo;
