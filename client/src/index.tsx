import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';

import { AppContainer } from '@lark-apaas/client-toolkit/components/AppContainer';
import { ErrorRender } from '@lark-apaas/client-toolkit/components/ErrorRender';

import RoutesComponent from './app.tsx';
import './index.css';
import './pages/Hospital/hospital-ui-refresh.css';
import './pages/Hospital/Emr/consent-ui-refresh.css';
import { createPortal } from 'react-dom';
import { Toaster } from '@client/src/components/ui/sonner';

const CLIENT_BASE_PATH = process.env.CLIENT_BASE_PATH || '/';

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

const rootElement = document.getElementById('root')!;
const appWindow = window as Window & {
  __APP_MOUNTED__?: boolean;
  __EMR_REACT_ROOT__?: ReturnType<typeof createRoot>;
};

// 同一入口偶尔会被浏览器按两个 URL（带/不带 ?v=）各执行一次；
// 若每次都 createRoot，同一个 #root 会挂出两套完整页面（上下重复）。
// 全局只建一个 React 根，第二次执行改为向已有根重新 render。
if (!appWindow.__EMR_REACT_ROOT__) {
  // index.html 里的「正在加载」占位不属于 React 树，挂载前必须清空，
  // 否则 React 按索引回收子节点时会 removeChild 失败并重复渲染整页。
  rootElement.innerHTML = '';
  appWindow.__EMR_REACT_ROOT__ = createRoot(rootElement);
}
appWindow.__EMR_REACT_ROOT__.render(<MainApp />);

// 标记应用已启动，避免 app-shell 的 10 秒未挂载兜底反复刷新当前路由
appWindow.__APP_MOUNTED__ = true;

