import * as React from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';

type PageLoaderVariant = 'full-page' | 'inline' | 'card';

interface PageLoaderProps {
  variant?: PageLoaderVariant;
  text?: string;
  className?: string;
}

function PageLoader({
  variant = 'inline',
  text = '加载中...',
  className,
}: PageLoaderProps) {
  const content = (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        variant === 'full-page' && 'min-h-[60vh] w-full',
        variant === 'inline' && 'py-8 w-full',
        variant === 'card' && 'p-6 w-full',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Spinner
        className={cn(
          'text-primary',
          variant === 'full-page' && 'size-8',
          variant === 'card' && 'size-6',
          variant === 'inline' && 'size-5',
        )}
      />
      {text && (
        <span
          className={cn(
            'text-muted-foreground font-medium',
            variant === 'full-page' && 'text-base',
            variant === 'card' && 'text-sm',
            variant === 'inline' && 'text-sm',
          )}
        >
          {text}
        </span>
      )}
    </div>
  );

  if (variant === 'card') {
    return (
      <div className="bg-card text-card-foreground rounded-lg border shadow-sm">
        {content}
      </div>
    );
  }

  return content;
}

export { PageLoader };
export type { PageLoaderVariant };
