import { SCALE_CATEGORIES } from '@client/src/data/scales';

interface CategoryTabsProps {
  activeKey: string;
  onChange: (key: string) => void;
}

const CategoryTabs = ({ activeKey, onChange }: CategoryTabsProps) => {
  return (
    <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
      <div className="max-w-[960px] mx-auto px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-1 md:gap-2 min-w-max">
          {SCALE_CATEGORIES.map((cat) => {
            const isActive = cat.key === activeKey;
            return (
              <button
                key={cat.key}
                onClick={() => onChange(cat.key)}
                className={`relative px-4 py-3 text-sm md:text-base font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[#2b6cb0]'
                    : 'text-[#4a5568] hover:text-[#2b6cb0]'
                }`}
              >
                {cat.name}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[3px] bg-[#2b6cb0] rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;
