/**
 * 知情同意书打印净化工具
 * 统一为所有知情同意书提供「只出成品」模式的 DOM 预处理与回滚
 *
 * 用法：
 *   const rollback = applyConsentPrintCleanup(container);
 *   window.print();
 *   rollback();
 */

export interface ConsentPrintCleanupResult {
  rollback: () => void;
}

/**
 * 对容器内执行打印净化，返回回滚函数
 * 净化内容：
 * 1. 隐藏单选/复选框视觉元素，选中项前加 ● / ☑
 * 2. 空值输入框/textarea 加底部空白横线标记
 * 3. body 添加 consent-print-mode 类（配合全局 @media print CSS）
 */
export function applyConsentPrintCleanup(
  container: HTMLElement,
): () => void {
  // 1. body 加打印模式类
  document.body.classList.add('consent-print-mode');
  // 同时给容器加 print-mode 类，供 xiangya-print CSS 选择器使用
  container.classList.add('print-mode');

  // 2. 收集需要回滚的 DOM 变更
  const hiddenRows: HTMLElement[] = [];
  const checkedMarks: HTMLElement[] = [];
  const emptyFields: HTMLElement[] = [];

  // --- Radio ---
  const radios = container.querySelectorAll<HTMLElement>('[role="radio"]');
  radios.forEach((radio) => {
    const row = radio.closest(
      '.radio-option-row, .flex.items-center, [class*="radio"]',
    ) as HTMLElement | null;
    if (!row) return;
    const state = radio.getAttribute('data-state');
    if (state === 'unchecked') {
      row.style.display = 'none';
      hiddenRows.push(row);
    } else if (state === 'checked') {
      const label = row.querySelector('label') || row.querySelector('.text-sm');
      if (label) {
        const mark = document.createElement('span');
        mark.className = 'print-checked-mark print-radio-mark';
        mark.textContent = '● ';
        mark.style.cssText =
          'display:inline-block;margin-right:2px;color:#000;font-size:12px;';
        label.insertBefore(mark, label.firstChild);
        checkedMarks.push(mark);
      }
    }
  });

  // --- Checkbox ---
  const checkboxes = container.querySelectorAll<HTMLElement>(
    '[role="checkbox"]',
  );
  checkboxes.forEach((cb) => {
    const row = cb.closest(
      '.flex.items-center, [class*="checkbox"], .checkbox-item',
    ) as HTMLElement | null;
    if (!row) return;
    const state = cb.getAttribute('data-state');
    if (state === 'unchecked') {
      row.style.display = 'none';
      hiddenRows.push(row);
    } else if (state === 'checked') {
      const label = row.querySelector('label') || row.querySelector('.text-sm');
      if (label) {
        const mark = document.createElement('span');
        mark.className = 'print-checked-mark print-checkbox-mark';
        mark.textContent = '☑ ';
        mark.style.cssText =
          'display:inline-block;margin-right:2px;color:#000;font-size:12px;';
        label.insertBefore(mark, label.firstChild);
        checkedMarks.push(mark);
      }
    }
  });

  // --- 空值输入框标记 ---
  const inputs = container.querySelectorAll<
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  >('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), textarea, select');
  inputs.forEach((inp) => {
    const val = (inp as HTMLInputElement).value ?? '';
    if (!val || val.trim() === '') {
      inp.classList.add('print-empty-field');
      emptyFields.push(inp);
    }
  });

  // --- 回滚函数 ---
  const rollback = () => {
    document.body.classList.remove('consent-print-mode');
    container.classList.remove('print-mode');

    // 恢复隐藏的行
    hiddenRows.forEach((row) => {
      row.style.display = '';
    });
    hiddenRows.length = 0;

    // 移除选中标记
    checkedMarks.forEach((el) => {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
    checkedMarks.length = 0;

    // 移除空值标记
    emptyFields.forEach((el) => {
      el.classList.remove('print-empty-field');
    });
    emptyFields.length = 0;
  };

  return rollback;
}

/**
 * 执行打印：应用净化 → 打印 → 回滚
 * 封装字体等待 + afterprint 兜底逻辑
 */
export function printConsent(container: HTMLElement): void {
  const rollback = applyConsentPrintCleanup(container);

  const handleAfterPrint = (): void => {
    window.removeEventListener('afterprint', handleAfterPrint);
    rollback();
  };
  window.addEventListener('afterprint', handleAfterPrint);

  // 兜底：afterprint 可能因浏览器差异不触发
  const fallbackTimer = window.setTimeout(() => {
    window.removeEventListener('afterprint', handleAfterPrint);
    rollback();
  }, 10000);

  const doPrint = () => {
    try {
      window.print();
    } catch {
      // 打印失败也回滚
      window.removeEventListener('afterprint', handleAfterPrint);
      window.clearTimeout(fallbackTimer);
      rollback();
    }
  };

  if (document.fonts?.ready) {
    document.fonts.ready.then(doPrint).catch(doPrint);
  } else {
    doPrint();
  }
}
