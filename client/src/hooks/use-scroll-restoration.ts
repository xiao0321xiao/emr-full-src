import { useEffect, useRef } from 'react';

/**
 * 使用 sessionStorage 保存和恢复页面滚动位置。
 * 进入详情页返回列表时，自动回到之前的滚动位置。
 *
 * @param storageKey sessionStorage 中保存的 key
 * @param ready  是否已准备好恢复（如数据加载完成），默认 true
 */
export function useScrollRestoration(storageKey: string, ready = true) {
  const hasRestoredRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  // 保存滚动位置（防抖）
  const saveScrollPosition = () => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      try {
        sessionStorage.setItem(storageKey, String(window.scrollY));
      } catch {
        // ignore storage errors
      }
    }, 100);
  };

  useEffect(() => {
    if (!ready || hasRestoredRef.current) return;

    // 读取并恢复滚动位置
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved !== null) {
        const position = parseInt(saved, 10);
        if (!Number.isNaN(position) && position > 0) {
          // 用 requestAnimationFrame 确保 DOM 已渲染
          requestAnimationFrame(() => {
            window.scrollTo(0, position);
          });
        }
      }
    } catch {
      // ignore storage errors
    }

    hasRestoredRef.current = true;
  }, [ready, storageKey]);

  useEffect(() => {
    if (!ready) return;

    // 监听滚动事件，实时保存位置
    const handleScroll = () => {
      saveScrollPosition();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);

      // 卸载前再保存一次，确保位置准确
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      try {
        sessionStorage.setItem(storageKey, String(window.scrollY));
      } catch {
        // ignore storage errors
      }
    };
  }, [ready, storageKey]);

  /**
   * 重置保存的滚动位置为 0，并立即滚动到顶部。
   * 用于分类切换、搜索切换等场景。
   */
  const resetScrollPosition = () => {
    try {
      sessionStorage.setItem(storageKey, '0');
    } catch {
      // ignore
    }
    window.scrollTo(0, 0);
  };

  return { resetScrollPosition };
}
