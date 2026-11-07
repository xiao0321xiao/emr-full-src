import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export function useThrottledNavigate(throttleMs = 300) {
  const navigate = useNavigate();
  const lastNavRef = useRef<{ path: string; time: number } | null>(null);

  const throttledNavigate = useCallback(
    (path: string, options?: { replace?: boolean }) => {
      const now = Date.now();
      const last = lastNavRef.current;
      if (last && last.path === path && now - last.time < throttleMs) {
        return;
      }
      lastNavRef.current = { path, time: now };
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      navigate(path, options);
    },
    [navigate, throttleMs],
  );

  return throttledNavigate;
}
