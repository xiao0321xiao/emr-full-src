import React from 'react';

/**
 * 带重试的 React.lazy。
 *
 * 背景：云端每次发布都会换掉带哈希的分包文件名，用户若停留在旧页面里继续点左侧子目录，
 * 浏览器会去请求已经不存在的旧分包，import() 直接 reject，模块永远 pending 在 Suspense，
 * 表现为“点几下子目录后点其它子目录不跳转、一直转圈卡住”。
 *
 * 处理：失败后短暂等待重试一次；仍失败则整页 reload 拉取最新前端资源（同一会话只自动 reload 一次，
 * 避免死循环），reload 后的失败交给 ErrorBoundary 显示兜底页。
 */
const RELOAD_FLAG = '__EMR_CHUNK_RELOAD__';

type Loader<T> = () => Promise<{ default: T }>;

/** 分包请求可能一直挂着不 reject（弱网/旧分包被发布替换），超时当失败处理，避免界面永远停在加载中 */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('chunk load timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

export function lazyWithRetry<T extends React.ComponentType<never>>(loader: Loader<T>) {
  return React.lazy(async () => {
    try {
      const mod = await withTimeout(loader(), 12000);
      try {
        sessionStorage.removeItem(RELOAD_FLAG);
      } catch {
        /* ignore */
      }
      return mod;
    } catch (err) {
      // 网络抖动或分包正在发布中：等一会儿再试一次
      await new Promise((resolve) => setTimeout(resolve, 800));
      try {
        const mod = await withTimeout(loader(), 12000);
        try {
          sessionStorage.removeItem(RELOAD_FLAG);
        } catch {
          /* ignore */
        }
        return mod;
      } catch (err2) {
        let alreadyReloaded = false;
        try {
          alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG) === '1';
        } catch {
          /* ignore */
        }
        if (!alreadyReloaded && typeof window !== 'undefined') {
          try {
            sessionStorage.setItem(RELOAD_FLAG, '1');
          } catch {
            /* ignore */
          }
          window.location.reload();
          // reload 后返回一个永远 pending 的 Promise，避免页面闪现错误
          return new Promise<never>(() => undefined);
        }
        throw err2 ?? err;
      }
    }
  });
}
