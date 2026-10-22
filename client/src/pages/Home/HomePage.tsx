import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, BookOpen, Building2, Pill } from 'lucide-react';
import { SCALE_CATEGORIES, scales } from '@client/src/data/scales';
import AppHeader from '@client/src/components/AppHeader';
import CategoryTabs from '@client/src/components/CategoryTabs';
import ScaleCard from '@client/src/components/ScaleCard';
import AnnouncementBanner from '@client/src/components/AnnouncementBanner';

const HomePage = () => {
  const [activeCategory, setActiveCategory] = useState<string>('mood');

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
          {/* 功能入口区 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Link
            to="/smart-select"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#2b6cb0] to-[#3182ce] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <div>
                <div className="font-bold text-base">症状自测</div>
                <div className="text-xs text-white/80">智能推荐量表组合</div>
              </div>
            </div>
          </Link>
          <Link
            to="/encyclopedia"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#38a169] to-[#48bb78] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="font-bold text-base">精神疾病百科</div>
                <div className="text-xs text-white/80">40+疾病科普知识</div>
              </div>
            </div>
          </Link>
          <Link
            to="/medication"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#dd6b20] to-[#ed8936] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Pill size={20} />
              </div>
              <div>
                <div className="font-bold text-base">药物手册</div>
                <div className="text-xs text-white/80">精神科用药参考</div>
              </div>
            </div>
          </Link>
          <Link
            to="/hospital"
            className="block rounded-xl p-4 bg-gradient-to-br from-[#1a365d] to-[#2c5282] text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <div>
                <div className="font-bold text-base">奶龙国第一人民医院 HIS</div>
                <div className="text-xs text-white/80">HIS/EMR/LIS/PACS 全系统</div>
              </div>
            </div>
          </Link>
        </div>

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
