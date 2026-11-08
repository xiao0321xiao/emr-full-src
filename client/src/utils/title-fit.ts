/**
 * 英文标题等宽适配工具
 *
 * 算法：测量中文实际宽度，英文用 letter-spacing 补足（上限 2.4px）。
 * 字距到上限仍不够宽 → 保持自然宽度，禁止 scaleX 拉伸。
 * 英文比中文宽 → scaleX 压缩到中文宽度。
 *
 * 使用场景：编辑态 DOM、打印预览 DOM、导出图片前测量校正
 * 禁止使用 text-align: justify 拉伸中文（字距不均）
 */

export interface FitEnTitleOptions {
  /** letter-spacing 上限，单位 px，默认 2.4 */
  maxLsPx?: number;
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
  const { maxLsPx = 2.4, align = 'center', doubleCheck = true } = options;

  const doFit = () => {
    const targetW = cnEl.getBoundingClientRect().width;
    enEl.style.letterSpacing = '0';
    enEl.style.transform = 'none';

    const enW = enEl.getBoundingClientRect().width;
    const text = enEl.textContent || '';
    const gaps = text.length - 1;
    const fontSize = parseFloat(getComputedStyle(enEl).fontSize) || 10;

    if (gaps <= 0 || enW <= 0 || targetW <= 0) return;

    const diff = targetW - enW;

    if (diff > 0) {
      // 英文比中文窄 → letter-spacing 补足，上限 maxLsPx
      const ls = diff / gaps;
      const finalLs = Math.min(ls, maxLsPx);
      enEl.style.letterSpacing = `${finalLs}px`;
      // 字距到上限仍不够宽 → 保持自然宽度，禁止拉伸
      enEl.style.transform = 'none';
      enEl.style.transformOrigin = align === 'center' ? 'center top' : 'left center';
      if (doubleCheck) {
        const actualW = enEl.getBoundingClientRect().width;
        if (actualW > targetW) {
          // letter-spacing 后超了 → 压缩回中文宽度
          const scale = targetW / actualW;
          enEl.style.transform = `scaleX(${scale.toFixed(4)})`;
        }
      }
    } else {
      // 英文比中文宽 → scaleX 压缩
      enEl.style.letterSpacing = '0';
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
