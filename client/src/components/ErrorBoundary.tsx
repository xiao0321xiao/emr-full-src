import React from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

/** 分包/资源加载类错误：多半是前端重新打包后旧 chunk 被删，页面还指着老文件 */
const CHUNK_ERROR_RE =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk ?\d+ failed|Loading CSS chunk|dynamically imported module|Unexpected token '<'|net::ERR_ABORTED|Import request failed/i;

function isChunkLoadError(error?: Error): boolean {
  if (!error) return false;
  return CHUNK_ERROR_RE.test(String(error.message || error.name || ''));
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // React 移除 Suspense 占位时的 DOM 竞态不是业务错误：
    // 不能在 componentDidCatch 里再 setState 恢复，否则会把 fallback 与 children
    // 同时挂到根节点上，出现整页上下重复渲染。这里直接不进入错误态。
    const msg = String((error && error.message) || '');
    if (/Failed to execute 'removeChild'|Failed to execute 'insertBefore'/.test(msg)) {
      return { hasError: false };
    }
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    logger.error('页面渲染错误', error, info);

    const msg = String((error && error.message) || '');
    if (/Failed to execute 'removeChild'|Failed to execute 'insertBefore'/.test(msg)) {
      return;
    }

    // 留现场，方便排查：路径 + 报错 + 栈
    try {
      const payload = {
        at: new Date().toISOString(),
        path: window.location.pathname + window.location.search,
        message: String((error && error.message) || ''),
        stack: String((error && error.stack) || '').slice(0, 2500),
        componentStack: String((info && info.componentStack) || '').slice(0, 1500),
      };
      window.localStorage.setItem('emr_last_render_error', JSON.stringify(payload));
      // eslint-disable-next-line no-console
      logger.error('[页面渲染错误]', String(payload));
    } catch {
      /* 存储不可用时忽略 */
    }

    // 分包丢失：自动刷新一次（30 秒内只刷一次，避免死循环）
    if (isChunkLoadError(error)) {
      try {
        const last = Number(window.sessionStorage.getItem('emr_chunk_reload_at') || 0);
        if (!last || Date.now() - last > 30000) {
          window.sessionStorage.setItem('emr_chunk_reload_at', String(Date.now()));
          window.location.reload();
        }
      } catch {
        /* ignore */
      }
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      const message = String((this.state.error && this.state.error.message) || '');
      return (
        <>
          {this.props.fallback}
          {message ? (
            <div className="mx-auto mt-3 max-w-md rounded border border-slate-200 bg-slate-50 px-3 py-2 text-left">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs text-slate-500 break-all">错误信息：{message}</span>
                <button
                  type="button"
                  className="shrink-0 text-xs text-[#2b6cb0] underline"
                  onClick={() => {
                    try {
                      void navigator.clipboard.writeText(
                        JSON.stringify(
                          {
                            path: window.location.pathname,
                            message,
                            stack: String((this.state.error && this.state.error.stack) || ''),
                          },
                          null,
                          2,
                        ),
                      );
                    } catch {
                      /* ignore */
                    }
                  }}
                >
                  复制
                </button>
              </div>
            </div>
          ) : null}
        </>
      );
    }
    return this.props.children;
  }
}
