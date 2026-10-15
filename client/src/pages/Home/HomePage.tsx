import { useState } from 'react';
import { SCALE_CATEGORIES, scales } from '@client/src/data/scales';
import AppHeader from '@client/src/components/AppHeader';
import CategoryTabs from '@client/src/components/CategoryTabs';
import ScaleCard from '@client/src/components/ScaleCard';
import AnnouncementBanner from '@client/src/components/AnnouncementBanner';

const HomePage = () => {
  const [activeCategory, setActiveCategory] = useState<string>('health');

  const categoryScales = Object.values(scales).filter(
    (s) => s.category === activeCategory,
  );

  const activeCategoryName =
    SCALE_CATEGORIES.find((c) => c.key === activeCategory)?.name ?? '';

  return (
    <div className="min-h-screen bg-[#f7fafc]">
      <AnnouncementBanner />
      <AppHeader />
      <CategoryTabs activeKey={activeCategory} onChange={setActiveCategory} />

      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg md:text-xl font-bold text-[#1a202c] tracking-tight">
            {activeCategoryName}测评
          </h2>
          <span className="text-sm text-[#718096]">
            共 {categoryScales.length} 个量表
          </span>
        </div>

        {categoryScales.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categoryScales.map((scale) => (
              <ScaleCard key={scale.key} scale={scale} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-[#718096]">
            <svg
              className="w-16 h-16 mb-3 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-base">暂无测评量表</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default HomePage;
