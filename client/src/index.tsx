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
            <ErrorRender
              error={error as Error}
              resetErrorBoundary={resetErrorBoundary}
            />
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
