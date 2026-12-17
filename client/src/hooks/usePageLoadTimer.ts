import { useEffect, useRef } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';

export function usePageLoadTimer(pageName: string): void {
  const hasLoggedRef = useRef(false);

  useEffect(() => {
    if (hasLoggedRef.current) return;
    hasLoggedRef.current = true;

    if (typeof window === 'undefined' || !window.performance) return;

    const start = (window as { __APP_START__?: number }).__APP_START__;
    if (typeof start !== 'number') return;

    const elapsed = performance.now() - start;
    logger.info(`[PageLoad] ${pageName} ready: ${elapsed.toFixed(0)}ms`);
  }, [pageName]);
}
