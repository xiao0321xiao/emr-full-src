import React from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface ErrorBoundaryProps {
  fallback: React.ReactNode | ((reset: () => void) => React.ReactNode);
  children: React.ReactNode;
  resetKeys?: unknown[];
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    logger.error('页面渲染错误', error, info);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (!this.state.hasError) return;
    const { resetKeys } = this.props;
    const prevKeys = prevProps.resetKeys;
    if (!resetKeys || !prevKeys || resetKeys.length !== prevKeys.length) return;
    const changed = resetKeys.some(
      (k: unknown, i: number) => k !== prevKeys[i],
    );
    if (changed) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      const { fallback } = this.props;
      return typeof fallback === 'function'
        ? fallback(this.handleReset)
        : fallback;
    }
    return this.props.children;
  }
}
