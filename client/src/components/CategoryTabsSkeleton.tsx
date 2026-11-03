import { Skeleton } from '@client/src/components/ui/skeleton';

interface CategoryTabsSkeletonProps {
  count?: number;
}

const CategoryTabsSkeleton = ({ count = 6 }: CategoryTabsSkeletonProps) => {
  return (
    <div className="border-b border-gray-200 bg-white">
      <div className="max-w-[960px] mx-auto px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-1 md:gap-2 min-w-max py-3">
          {Array.from({ length: count }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-5 w-16 md:w-20 rounded-full"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabsSkeleton;
