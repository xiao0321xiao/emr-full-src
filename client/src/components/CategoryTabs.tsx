import { SCALE_CATEGORIES } from '@client/src/data/scales';

interface ScaleCategory {
  key: string;
  name: string;
}

interface CategoryTabsProps {
  activeKey: string;
  onChange: (key: string) => void;
  categories?: ScaleCategory[];
}

const CategoryTabs = ({ activeKey, onChange, categories }: CategoryTabsProps) => {
  const items = categories ?? SCALE_CATEGORIES;
  return (
    <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
      <div className="max-w-[960px] mx-auto px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-1 md:gap-2 min-w-max">
          {items.map((cat) => {
            const isActive = cat.key === activeKey;
            return (
              <button
                key={cat.key}
                onClick={() => onChange(cat.key)}
                className={`relative px-4 py-3 text-sm md:text-base font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[#3182ce]'
                    : 'text-[#4a5568] hover:text-[#3182ce]'
                }`}
              >
                {cat.name}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[3px] bg-[#3182ce] rounded-t-full" />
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
