import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';

import { AppContainer } from '@lark-apaas/client-toolkit/components/AppContainer';
import { ErrorRender } from '@lark-apaas/client-toolkit/components/ErrorRender';

import RoutesComponent from './app.tsx';
import './index.css';
import { createPortal } from 'react-dom';
import { Toaster } from '@client/src/components/ui/sonner';

const CLIENT_BASE_PATH = process.env.CLIENT_BASE_PATH || '/';

/* 版本发布后旧页面仍引用上一版带哈希的 JS 分块，分块 404 会让 React.lazy 路由直接白屏。
   这里监听 Vite 的分块预加载失败事件，自动整页刷新一次拿新 index.html；
   60 秒内只允许刷新一次，避免网络异常时无限刷新。 */
function reloadForNewVersion(): boolean {
  try {
    const key = 'emr_chunk_reload_at';
    const last = Number(sessionStorage.getItem(key) || '0');
    const now = Date.now();
    if (now - last < 60_000) return false;
    sessionStorage.setItem(key, String(now));
    window.location.reload();
    return true;
  } catch {
    window.location.reload();
    return true;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    reloadForNewVersion();
  });
  window.addEventListener('error', (event) => {
    const msg = String((event as ErrorEvent).message || '');
    if (/Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk .* failed/i.test(msg)) {
      reloadForNewVersion();
    }
  }, true);
}


/* 所有“查看预览”都用 srcdoc iframe 承载打印 HTML，@page 在屏幕态不生效，
   这里统一给没有自带内边距的预览补一圈页边距，避免预览贴边。 */
if (typeof window !== 'undefined') {
  document.addEventListener('load', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target || target.tagName !== 'IFRAME') return;
    const frame = target as HTMLIFrameElement;
    if (!frame.getAttribute('srcdoc')) return;
    try {
      const doc = frame.contentDocument;
      const body = doc?.body;
      if (!body) return;
      const paddingTop = parseFloat(doc.defaultView?.getComputedStyle(body).paddingTop || '0');
      if (paddingTop >= 4) return;
      const style = doc.createElement('style');
      style.textContent = '@media screen { html, body { box-sizing: border-box !important; } body { padding: 12mm !important; } }';
      doc.head.appendChild(style);
    } catch {
      // 跨域预览无法注入，忽略
    }
  }, true);
}

const MainApp = () => {
  return (
    <BrowserRouter basename={CLIENT_BASE_PATH}>
      <AppContainer defaultTheme="light" disableToaster>
        <ErrorBoundary
          fallbackRender={({ error, resetErrorBoundary }) => (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
              <div className="text-lg font-semibold text-slate-800">页面加载失败，可能是版本刚更新</div>
              <div className="max-w-xl text-sm text-slate-500 break-all">
                {(error as Error)?.message || '未知错误'}
              </div>
              <button
                type="button"
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
                onClick={() => {
                  reloadForNewVersion();
                  resetErrorBoundary();
                }}
              >
                重新加载
              </button>
            </div>
          )}
        >
          <RoutesComponent />
          {createPortal(<Toaster />, document.body)}
        </ErrorBoundary>
      </AppContainer>
    </BrowserRouter>
  );
};

createRoot(document.getElementById('root')!).render(<MainApp />);
(window as any).__APP_MOUNTED__ = true;
