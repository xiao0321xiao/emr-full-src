import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { diseaseCategories, diseases, type DiseaseInfo } from '@client/src/data/encyclopedia';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Input } from '@client/src/components/ui/input';
import {
  CloudRain,
  AlertTriangle,
  Brain,
  Zap,
  Utensils,
  Puzzle,
  Moon,
  Pill,
  MemoryStick,
  User,
  MoreHorizontal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  CloudRain,
  AlertTriangle,
  Brain,
  Zap,
  Utensils,
  Puzzle,
  Moon,
  Pill,
  MemoryStick,
  User,
  MoreHorizontal,
};

const DiseaseCard = ({ disease }: { disease: DiseaseInfo }) => {
  const firstChar = disease.name.charAt(0);
  return (
    <Link
      to={`/encyclopedia/${disease.key}`}
      className="block transition-transform hover:-translate-y-0.5"
    >
      <Card className="h-full overflow-hidden border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow rounded-lg">
        <CardContent className="flex items-center gap-4 p-4 md:p-5">
          <div className="flex-shrink-0 w-14 h-14 md:w-16 md:h-16 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xl md:text-2xl font-bold">
            {firstChar}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base md:text-[15px] font-semibold text-[#1a202c] truncate">
              {disease.name}
            </h3>
            <p className="text-xs md:text-[13px] text-[#718096] truncate">
              {disease.englishName}
            </p>
            <p className="text-xs md:text-[13px] text-[#4a5568] mt-1 line-clamp-1">
              {disease.coreSymptoms[0]}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

const EncyclopediaPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDiseases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return null;

    const allDiseases = Object.values(diseases);
    return allDiseases.filter((d: DiseaseInfo) => {
      const nameMatch = d.name.toLowerCase().includes(query);
      const englishMatch = d.englishName.toLowerCase().includes(query);
      const symptomMatch = d.coreSymptoms.some((s: string) =>
        s.toLowerCase().includes(query),
      );
      const categoryMatch = d.categoryName.toLowerCase().includes(query);
      return nameMatch || englishMatch || symptomMatch || categoryMatch;
    });
  }, [searchQuery]);

  const isSearching = filteredDiseases !== null;

  return (
    <div className="min-h-screen bg-[#f7fafc]">
      {/* 顶部搜索区 */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-5 md:py-6">
          <h1 className="text-xl md:text-2xl font-bold text-[#1a202c] mb-4">
            精神疾病百科
          </h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718096]" />
            <Input
              type="text"
              placeholder="搜索疾病名称或症状关键词..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 md:h-12 text-sm md:text-base rounded-lg border-gray-200 focus:border-[#2b6cb0] focus:ring-[#2b6cb0]/20"
            />
          </div>
          {isSearching && (
            <p className="text-sm text-[#718096] mt-2">
              搜索结果：共 {filteredDiseases!.length} 条
            </p>
          )}
        </div>
      </div>

      {/* 内容区 */}
      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-6">
        {isSearching ? (
          // 搜索结果视图
          filteredDiseases!.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {filteredDiseases!.map((disease) => (
                <DiseaseCard key={disease.key} disease={disease} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-[#718096]">
              <Search className="w-12 h-12 mb-3 text-gray-300" />
              <p className="text-base">未找到相关疾病</p>
              <p className="text-sm text-[#a0aec0] mt-1">
                请尝试其他关键词
              </p>
            </div>
          )
        ) : (
          // 分类视图
          <div className="space-y-8 md:space-y-10">
            {diseaseCategories.map((category) => {
              const IconComponent = iconMap[category.icon] ?? MoreHorizontal;
              const categoryDiseases = category.diseases
                .map((key) => diseases[key])
                .filter(Boolean);

              return (
                <section key={category.key}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-[#ebf4ff] flex items-center justify-center text-[#2b6cb0]">
                      <IconComponent className="w-4 h-4" strokeWidth={2} />
                    </div>
                    <h2 className="text-lg md:text-xl font-bold text-[#1a202c]">
                      {category.name}
                    </h2>
                    <span className="text-sm text-[#718096]">
                      {categoryDiseases.length} 种
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    {categoryDiseases.map((disease) => (
                      <DiseaseCard
                        key={disease.key}
                        disease={disease}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* 底部免责声明 */}
        <div className="mt-10 md:mt-12 pb-4">
          <p className="text-xs md:text-sm text-center text-[#a0aec0]">
            本百科仅供科普参考，不能替代专业诊断
          </p>
        </div>
      </main>
    </div>
  );
};

export default EncyclopediaPage;
