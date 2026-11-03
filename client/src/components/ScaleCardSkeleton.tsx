import { Skeleton } from '@client/src/components/ui/skeleton';

const ScaleCardSkeleton = () => {
  return (
    <div
      className="bg-white rounded-xl flex flex-col overflow-hidden"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
    >
      {/* 封面图骨架 */}
      <div className="relative w-full h-[160px] bg-gradient-to-br from-[#ebf4ff] to-[#c9deff]">
        <Skeleton className="absolute inset-0 bg-white/30" />
      </div>
      <div className="p-5 md:p-6 flex flex-col flex-1 gap-3">
        {/* 标题 + 题数标签 */}
        <div className="flex items-start justify-between gap-3">
          <Skeleton className="h-5 w-3/5 rounded" />
          <Skeleton className="h-5 w-12 shrink-0 rounded-lg" />
        </div>
        {/* 简介行 */}
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-11/12 rounded" />
        <Skeleton className="h-4 w-4/5 rounded" />
        {/* 按钮占位 */}
        <div className="mt-1">
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default ScaleCardSkeleton;
