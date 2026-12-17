import * as React from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface TableListSkeletonProps {
  rows?: number;
  columns?: number;
  showFilterBar?: boolean;
  className?: string;
}

function TableListSkeleton({
  rows = 6,
  columns = 5,
  showFilterBar = true,
  className,
}: TableListSkeletonProps) {
  return (
    <div
      className={cn(
        'bg-card text-card-foreground rounded-lg border shadow-sm p-4',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="列表加载中"
    >
      {showFilterBar && (
        <div className="flex flex-wrap items-center gap-3 pb-4 mb-4 border-b border-border">
          <Skeleton className="h-9 w-32 rounded-md" />
          <Skeleton className="h-9 w-40 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
          <div className="flex-1" />
          <Skeleton className="h-9 w-24 rounded-md" />
        </div>
      )}

      {/* 表头 */}
      <div className="grid gap-3 py-3 border-b border-border"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={`th-${i}`} className="h-4 w-3/4 rounded" />
        ))}
      </div>

      {/* 数据行 */}
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={`row-${rowIdx}`}
            className="grid gap-3 py-3"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, colIdx) => (
              <Skeleton
                key={`cell-${rowIdx}-${colIdx}`}
                className={cn(
                  'h-4 rounded',
                  colIdx === 0 ? 'w-1/2' : colIdx === columns - 1 ? 'w-1/3' : 'w-2/3',
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

interface CardListSkeletonProps {
  count?: number;
  columns?: number;
  className?: string;
}

function CardListSkeleton({
  count = 6,
  columns = 3,
  className,
}: CardListSkeletonProps) {
  return (
    <div
      className={cn(
        'grid gap-4',
        columns === 2 && 'grid-cols-1 sm:grid-cols-2',
        columns === 3 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        columns === 4 && 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="卡片列表加载中"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-card text-card-foreground rounded-lg border shadow-sm overflow-hidden"
        >
          {/* 卡片封面图占位 */}
          <Skeleton className="aspect-video w-full rounded-none" />
          {/* 卡片内容 */}
          <div className="p-4 space-y-3">
            <Skeleton className="h-5 w-3/4 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-2/3 rounded" />
            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-4 w-16 rounded" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export { TableListSkeleton, CardListSkeleton };
export type { TableListSkeletonProps, CardListSkeletonProps };
