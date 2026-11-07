/**
 * 英文标题等宽适配工具
 *
 * 算法：测量中文实际宽度，英文先用 letter-spacing 补足（上限 0.25em），
 * 不够再用 scaleX 横向拉伸/压缩。两端严格对齐，误差 ±2px 内。
 *
 * 使用场景：编辑态 DOM、打印预览 DOM、导出图片前测量校正
 * 禁止使用 text-align: justify 拉伸中文（字距不均）
 */

export interface FitEnTitleOptions {
  /** letter-spacing 上限，单位 em，默认 0.25 */
  maxLsEm?: number;
  /** 对齐方式：center 表示英文居中于中文、scale 基点在中心；left 表示左端对齐，scale 基点在左 */
  align?: 'center' | 'left';
  /** 首次测量后再复测一次，差 >2px 重算（字体加载可能引起宽度变化） */
  doubleCheck?: boolean;
}

/**
 * 使 enEl 的宽度与 cnEl 相等
 * @param cnEl 中文元素（宽度基准）
 * @param enEl 英文元素（被调整宽度）
 * @param options 配置
 */
export function fitEnTitleWidth(
  cnEl: HTMLElement,
  enEl: HTMLElement,
  options: FitEnTitleOptions = {},
): void {
  const { maxLsEm = 0.25, align = 'center', doubleCheck = true } = options;

  const doFit = () => {
    const targetW = cnEl.getBoundingClientRect().width;
    enEl.style.letterSpacing = '0';
    enEl.style.transform = 'none';

    const enW = enEl.getBoundingClientRect().width;
    const text = enEl.textContent || '';
    const gaps = text.length - 1;
    const fontSize = parseFloat(getComputedStyle(enEl).fontSize) || 10;
    const maxLsPx = maxLsEm * fontSize;

    if (gaps <= 0 || enW <= 0 || targetW <= 0) return;

    const diff = targetW - enW;
    const ls = diff / gaps;

    if (ls > 0 && ls <= maxLsPx) {
      enEl.style.letterSpacing = `${ls}px`;
      // 复测
      if (doubleCheck) {
        const actualW = enEl.getBoundingClientRect().width;
        if (Math.abs(actualW - targetW) > 2) {
          const scale = targetW / actualW;
          enEl.style.transform = `scaleX(${scale.toFixed(4)})`;
          enEl.style.transformOrigin = align === 'center' ? 'center top' : 'left center';
        }
      }
    } else if (ls > maxLsPx) {
      enEl.style.letterSpacing = `${maxLsPx}px`;
      const lsW = enEl.getBoundingClientRect().width;
      if (lsW < targetW) {
        const scale = targetW / lsW;
        enEl.style.transform = `scaleX(${scale.toFixed(4)})`;
        enEl.style.transformOrigin = align === 'center' ? 'center top' : 'left center';
      }
    } else {
      // 英文比中文宽，scaleX 压缩
      const scale2 = targetW / enW;
      enEl.style.transform = `scaleX(${scale2.toFixed(4)})`;
      enEl.style.transformOrigin = align === 'center' ? 'center top' : 'left center';
    }
  };

  doFit();

  if (doubleCheck && typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      try { doFit(); } catch {
        // 测量失败不影响渲染
      }
    });
  }
}
