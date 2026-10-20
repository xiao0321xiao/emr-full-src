import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Pill, BookOpen } from 'lucide-react';
import { medicationCategories, medications, type MedicationInfo } from '@client/src/data/medications';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Input } from '@client/src/components/ui/input';

const categoryBarColor: Record<string, string> = {
  antipsychotics: '#1a365d',
  antidepressants: '#224a7c',
  'mood-stabilizers': '#2b5c9a',
  'anxiolytics-hypnotics': '#2b6cb0',
  'cognitive-enhancers': '#3182ce',
  'stimulants-adhd': '#2b5c9a',
  'antiparkinson-eps': '#224a7c',
  'other-psychiatric': '#4a5568',
};

function getBarColorHex(category: string): string {
  return categoryBarColor[category] ?? '#2b6cb0';
}

const MedicationCard = ({
  medication,
  index,
}: {
  medication: MedicationInfo;
  index: number;
}) => {
  const barColorHex = getBarColorHex(medication.category);
  const displayNum = String(index + 1).padStart(2, '0');

  return (
    <Link to={`/medication/${medication.key}`} className="block">
      <Card
        className="h-full border border-[#e2e8f0] bg-white rounded-none hover:bg-[#f0f4f8] transition-colors"
        style={{ borderLeft: `3px solid ${barColorHex}` }}
      >
        <CardContent className="flex items-center gap-4 px-4 py-3">
          <span
            className="flex-shrink-0 w-7 text-center font-serif text-sm text-[#718096] tabular-nums"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            {displayNum}
          </span>
          <div className="flex-1 min-w-0">
            <h3
              className="text-[15px] font-bold text-[#1a202c] truncate"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              {medication.genericName}
            </h3>
            {medication.brandNames.length > 0 && (
              <p className="text-xs text-[#718096] truncate mt-0.5">
                {medication.brandNames.join(' / ')}
              </p>
            )}
            <p className="text-xs text-[#a0aec0] italic truncate mt-0.5">
              {medication.englishName}
            </p>
            {medication.atcCode && (
              <p className="text-[10px] text-[#4a5568] mt-1">
                <span className="inline-block px-1.5 py-px bg-[#edf2f7] rounded" style={{ fontFamily: 'monospace' }}>
                  ATC: {medication.atcCode}
                </span>
              </p>
            )}
          </div>
          {medication.subCategory && (
            <span className="flex-shrink-0 text-xs text-[#4a5568] px-2 py-0.5 border border-[#e2e8f0] bg-[#f7fafc] max-w-[120px] truncate">
              {medication.subCategory.split('（')[0]}
            </span>
          )}
        </CardContent>
      </Card>
    </Link>
  );
};

const SearchResultCard = ({
  medication,
}: {
  medication: MedicationInfo;
}) => {
  const barColorHex = getBarColorHex(medication.category);

  return (
    <Link to={`/medication/${medication.key}`} className="block">
      <Card
        className="h-full border border-[#e2e8f0] bg-white rounded-none hover:bg-[#f0f4f8] transition-colors overflow-hidden"
        style={{ borderLeft: `3px solid ${barColorHex}` }}
      >
        <CardContent className="flex items-center gap-4 pl-5 pr-4 py-3">
          <div className="flex-1 min-w-0">
            <h3
              className="text-[15px] font-bold text-[#1a202c] truncate"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              {medication.genericName}
            </h3>
            {medication.brandNames.length > 0 && (
              <p className="text-xs text-[#718096] truncate mt-0.5">
                商品名：{medication.brandNames.join(' / ')}
              </p>
            )}
            <p className="text-xs text-[#a0aec0] italic truncate mt-0.5">
              {medication.englishName}
            </p>
            <p className="text-xs text-[#4a5568] mt-1 line-clamp-1">
              {medication.indications[0]}
            </p>
            {medication.atcCode && (
              <p className="text-[10px] text-[#718096] mt-1">
                <span className="inline-block px-1.5 py-px bg-[#edf2f7] rounded" style={{ fontFamily: 'monospace' }}>
                  ATC: {medication.atcCode}
                </span>
              </p>
            )}
          </div>
          <span className="flex-shrink-0 text-xs text-[#718096] px-2 py-0.5 border border-[#e2e8f0] bg-[#f7fafc]">
            {medication.categoryName}
          </span>
        </CardContent>
      </Card>
    </Link>
  );
};

const MedicationPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMedications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return null;

    const allMeds = Object.values(medications);
    return allMeds.filter((m: MedicationInfo) => {
      const nameMatch = m.genericName.toLowerCase().includes(query);
      const brandMatch = m.brandNames.some((b: string) =>
        b.toLowerCase().includes(query),
      );
      const englishMatch = m.englishName.toLowerCase().includes(query);
      const abbrMatch = m.abbreviation?.toLowerCase().includes(query) ?? false;
      const indicationMatch = m.indications.some((i: string) =>
        i.toLowerCase().includes(query),
      );
      const categoryMatch = m.categoryName.toLowerCase().includes(query);
      const subCategoryMatch = m.subCategory?.toLowerCase().includes(query) ?? false;
      return (
        nameMatch ||
        brandMatch ||
        englishMatch ||
        abbrMatch ||
        indicationMatch ||
        categoryMatch ||
        subCategoryMatch
      );
    });
  }, [searchQuery]);

  const isSearching = filteredMedications !== null;

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部搜索区 */}
      <div className="bg-white border-b border-[#e2e8f0]">
        <div className="max-w-[1080px] mx-auto px-4 md:px-6 py-6 md:py-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1
                  className="text-2xl md:text-3xl font-bold text-[#1a365d] tracking-wide"
                  style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                >
                  精神科药物手册
                </h1>
              </div>
              <p className="text-sm text-[#718096] mb-5">
                Handbook of Psychotropic Medications — 临床常用药物参考
              </p>
            </div>
            <Link
              to="/encyclopedia"
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-[#2b6cb0] border border-[#2b6cb0]/30 rounded-md hover:bg-[#ebf8ff] transition-colors flex-shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">疾病百科→</span>
              <span className="sm:hidden">百科→</span>
            </Link>
          </div>
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718096]" />
            <Input
              type="text"
              placeholder="检索药物名称、商品名、英文名或适应症..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 text-sm rounded-md border-[#e2e8f0] bg-white focus:border-[#1a365d] focus:ring-[#1a365d]/10 shadow-none"
            />
          </div>
          {isSearching && (
            <p className="text-sm text-[#718096] mt-2">
              检索结果：共 {filteredMedications!.length} 条记录
            </p>
          )}
        </div>
      </div>

      {/* 内容区 */}
      <main className="max-w-[1080px] mx-auto px-4 md:px-6 py-8 md:py-10">
        {isSearching ? (
          filteredMedications!.length > 0 ? (
            <div className="space-y-2">
              {filteredMedications!.map((medication) => (
                <SearchResultCard key={medication.key} medication={medication} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-[#718096]">
              <Search className="w-10 h-10 mb-3 text-[#cbd5e0]" />
              <p className="text-base">未检索到相关药物</p>
              <p className="text-sm text-[#a0aec0] mt-1">
                请尝试使用其他关键词
              </p>
            </div>
          )
        ) : (
          <div className="space-y-10 md:space-y-12">
            {medicationCategories.map((category) => {
              const categoryMeds = category.medications
                .map((key) => medications[key])
                .filter(Boolean);

              if (categoryMeds.length === 0) return null;

              const barColorHex = getBarColorHex(category.key);

              return (
                <section key={category.key} id={category.key}>
                  {/* 章节标题 */}
                  <div className="flex items-start gap-3 mb-4">
                    <div
                      className="w-1 h-8 mt-1 flex-shrink-0"
                      style={{ backgroundColor: barColorHex }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <h2
                          className="text-lg md:text-xl font-bold text-[#1a365d]"
                          style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                        >
                          第{category.chapterNum}章 {category.name}
                        </h2>
                        <span className="text-sm text-[#718096]">
                          共 {categoryMeds.length} 种药物
                        </span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-[#2b6cb0] opacity-60 hidden sm:flex">
                      <Pill className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                  </div>

                  {/* 分割线 */}
                  <div className="border-b border-[#e2e8f0] mb-4" />

                  {/* 子分类 + 药物卡片 */}
                  {category.subCategories && category.subCategories.length > 0 ? (
                    <div className="space-y-6">
                      {category.subCategories.map((subCat) => {
                        const subCatMeds = subCat.medications
                          .map((key) => medications[key])
                          .filter(Boolean);
                        if (subCatMeds.length === 0) return null;

                        return (
                          <div key={subCat.key}>
                            <h3
                              className="text-sm font-semibold text-[#4a5568] mb-3"
                              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                            >
                              {subCat.name}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                              {subCatMeds.map((med, idx) => (
                                <MedicationCard
                                  key={med.key}
                                  medication={med}
                                  index={idx}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                      {categoryMeds.map((med, idx) => (
                        <MedicationCard
                          key={med.key}
                          medication={med}
                          index={idx}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* 底部免责声明 */}
        <div className="mt-12 md:mt-16 pb-6 border-t border-[#e2e8f0] pt-6">
          <p className="text-xs text-center text-[#a0aec0] leading-relaxed">
            本药物手册仅供医学专业人员和科普参考，用药请遵医嘱，切勿自行服用或调整剂量。
            <br />
            具体用药方案请咨询精神科医师或临床药师。
          </p>
        </div>
      </main>
    </div>
  );
};

export default MedicationPage;
