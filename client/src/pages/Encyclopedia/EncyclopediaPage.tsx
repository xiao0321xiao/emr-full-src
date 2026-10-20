import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, MoreHorizontal, Stethoscope, ChevronDown, ChevronRight } from 'lucide-react';
import { diseaseCategories, diseases, type DiseaseInfo } from '@client/src/data/encyclopedia';
import { getIcd10 } from '@client/src/data/diagnosis-combo';
import { useScrollRestoration } from '@client/src/hooks/use-scroll-restoration';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Input } from '@client/src/components/ui/input';
import type { LucideIcon } from 'lucide-react';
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
  Eye,
} from 'lucide-react';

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
  Stethoscope,
  Eye,
};

const categoryBarColor: Record<string, string> = {
  neurodevelopmental: '#1a365d',
  psychotic: '#224a7c',
  bipolar: '#2b5c9a',
  depressive: '#2b6cb0',
  anxiety: '#3182ce',
  'ocd-related': '#4299e1',
  'trauma-stress': '#1a365d',
  dissociative: '#224a7c',
  somatic: '#2b5c9a',
  eating: '#2b6cb0',
  elimination: '#3182ce',
  sleep: '#4299e1',
  'sexual-dysfunction': '#1a365d',
  'gender-dysphoria': '#224a7c',
  'disruptive-conduct': '#2b5c9a',
  substance: '#2b6cb0',
  neurocognitive: '#3182ce',
  personality: '#4299e1',
  paraphilic: '#1a365d',
  other: '#718096',
  'medication-induced': '#2b6cb0',
  'clinical-issues': '#1a365d',
};

function getBarColorHex(category: string): string {
  return categoryBarColor[category] ?? '#2b6cb0';
}

const DiseaseCard = ({
  disease,
  index,
}: {
  disease: DiseaseInfo;
  index: number;
}) => {
  const barColorHex = getBarColorHex(disease.category);
  const displayNum = String(index + 1).padStart(2, '0');

  return (
    <Link to={`/encyclopedia/${disease.key}`} className="block">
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
               {disease.name}
             </h3>
             {disease.icdDiagnosisName && disease.icdDiagnosisName !== disease.name && (
               <p
                 className="text-xs text-[#718096] truncate mt-1"
                 style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
               >
                 {disease.icdDiagnosisName}
               </p>
             )}
             <p className="text-xs text-[#718096] italic truncate mt-0.5">
               {disease.englishName}
             </p>
             {(disease.icd10 || disease.icd11 || disease.dsm5) && (
               <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                 {(disease.icd10 || getIcd10(disease.key)) && (
                   <span className="text-[10px] text-[#718096] bg-[#edf2f7] rounded px-1.5 py-px">
                     ICD-10: {disease.icd10 || getIcd10(disease.key)}
                   </span>
                 )}
                 {disease.icd11 && (
                   <span className="text-[10px] text-[#718096] bg-[#edf2f7] rounded px-1.5 py-px">
                     ICD-11: {disease.icd11}
                   </span>
                 )}
                 {disease.dsm5 && (
                   <span className="text-[10px] text-[#718096] bg-[#edf2f7] rounded px-1.5 py-px">
                     DSM-5: {disease.dsm5}
                   </span>
                 )}
               </div>
             )}
           </div>
         </CardContent>
       </Card>
     </Link>
   );
 };
 
 const SearchResultCard = ({
  disease,
}: {
  disease: DiseaseInfo;
}) => {
  const barColorHex = getBarColorHex(disease.category);

  return (
    <Link to={`/encyclopedia/${disease.key}`} className="block">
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
              {disease.name}
            </h3>
            {disease.icdDiagnosisName && disease.icdDiagnosisName !== disease.name && (
              <p
                className="text-xs text-[#718096] truncate mt-1"
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              >
                {disease.icdDiagnosisName}
              </p>
            )}
            <p className="text-xs text-[#718096] italic truncate mt-0.5">
              {disease.englishName}
            </p>
             {(disease.icd10 || disease.icd11 || disease.dsm5) && (
               <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                 {(disease.icd10 || getIcd10(disease.key)) && (
                   <span className="text-[10px] text-[#718096] bg-[#edf2f7] rounded px-1.5 py-px">
                     ICD-10: {disease.icd10 || getIcd10(disease.key)}
                   </span>
                 )}
                 {disease.icd11 && (
                   <span className="text-[10px] text-[#718096] bg-[#edf2f7] rounded px-1.5 py-px">
                     ICD-11: {disease.icd11}
                   </span>
                 )}
                 {disease.dsm5 && (
                   <span className="text-[10px] text-[#718096] bg-[#edf2f7] rounded px-1.5 py-px">
                     DSM-5: {disease.dsm5}
                   </span>
                 )}
               </div>
             )}
             <p className="text-xs text-[#4a5568] mt-1 line-clamp-1">
               {disease.coreSymptoms[0]}
             </p>
           </div>
           <span className="flex-shrink-0 text-xs text-[#718096] px-2 py-0.5 border border-[#e2e8f0] bg-[#f7fafc]">
             {disease.categoryName}
           </span>
        </CardContent>
      </Card>
    </Link>
  );
};

const EncyclopediaPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    () => new Set(diseaseCategories.map((c) => c.key)),
  );
  const prevIsSearchingRef = useRef(false);

  const toggleCategory = (key: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const { resetScrollPosition } = useScrollRestoration(
    'encyclopedia_scroll_top',
    true,
  );

  const filteredDiseases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return null;

    const allDiseases = Object.values(diseases);
    return allDiseases.filter((d: DiseaseInfo) => {
      const nameMatch = d.name.toLowerCase().includes(query);
      const englishMatch = d.englishName.toLowerCase().includes(query);
      const aliasMatch = d.aliases?.some((a: string) =>
        a.toLowerCase().includes(query),
      ) ?? false;
      const symptomMatch = d.coreSymptoms.some((s: string) =>
        s.toLowerCase().includes(query),
      );
      const categoryMatch = d.categoryName.toLowerCase().includes(query);
      const icdMatch = d.icd11?.toLowerCase().includes(query) ?? false;
      return nameMatch || englishMatch || aliasMatch || symptomMatch || categoryMatch || icdMatch;
    });
  }, [searchQuery]);

  const isSearching = filteredDiseases !== null;

  // 切换搜索状态（进入或退出搜索）时重置滚动位置
  useEffect(() => {
    if (prevIsSearchingRef.current !== isSearching) {
      resetScrollPosition();
      prevIsSearchingRef.current = isSearching;
    }
  }, [isSearching, resetScrollPosition]);

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部搜索区 */}
      <div className="bg-white border-b border-[#e2e8f0]">
        <div className="max-w-[1080px] mx-auto px-4 md:px-6 py-6 md:py-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1
                className="text-2xl md:text-3xl font-bold text-[#1a365d] mb-1 tracking-wide"
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              >
                精神医学疾病百科
              </h1>
              <p className="text-sm text-[#718096] mb-5">
                Handbook of Psychiatric Disorders — 依据 DSM-5-TR 与 ICD-11 整理
              </p>
            </div>
            <Link
              to="/medication"
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-[#2b6cb0] border border-[#2b6cb0]/30 rounded-md hover:bg-[#ebf8ff] transition-colors flex-shrink-0"
            >
              <Pill className="w-4 h-4" />
              <span>药物手册→</span>
            </Link>
          </div>
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718096]" />
            <Input
              type="text"
              placeholder="检索疾病名称、症状或诊断编码..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 text-sm rounded-md border-[#e2e8f0] bg-white focus:border-[#1a365d] focus:ring-[#1a365d]/10 shadow-none"
            />
          </div>
          {isSearching && (
            <p className="text-sm text-[#718096] mt-2">
              检索结果：共 {filteredDiseases!.length} 条记录
            </p>
          )}
        </div>
      </div>

      {/* 内容区 */}
      <main className="max-w-[1080px] mx-auto px-4 md:px-6 py-8 md:py-10">
        {isSearching ? (
          filteredDiseases!.length > 0 ? (
            <div className="space-y-2">
              {filteredDiseases!.map((disease) => (
                <SearchResultCard key={disease.key} disease={disease} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-[#718096]">
              <Search className="w-10 h-10 mb-3 text-[#cbd5e0]" />
              <p className="text-base">未检索到相关疾病</p>
              <p className="text-sm text-[#a0aec0] mt-1">
                请尝试使用其他关键词
              </p>
            </div>
          )
        ) : (
          <div className="space-y-10 md:space-y-12">
            {diseaseCategories.map((category) => {
              const IconComponent = iconMap[category.icon] ?? MoreHorizontal;
              const categoryDiseases = category.diseases
                .map((key) => diseases[key])
                .filter(Boolean);

              if (categoryDiseases.length === 0) return null;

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
                          共 {categoryDiseases.length} 种疾病
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleCategory(category.key)}
                      className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-[#2b6cb0] hover:bg-[#ebf8ff] rounded-md transition-colors"
                      aria-label={
                        expandedCategories.has(category.key)
                          ? `收起${category.name}`
                          : `展开${category.name}`
                      }
                      aria-expanded={expandedCategories.has(category.key)}
                    >
                      {expandedCategories.has(category.key) ? (
                        <ChevronDown className="w-5 h-5" strokeWidth={2} />
                      ) : (
                        <ChevronRight className="w-5 h-5" strokeWidth={2} />
                      )}
                    </button>
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-[#2b6cb0] opacity-60 hidden sm:flex">
                      <IconComponent className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                  </div>

                  {/* 分割线 */}
                  <div className="border-b border-[#e2e8f0] mb-4" />

                  {/* 疾病卡片列表 */}
                  {expandedCategories.has(category.key) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                      {categoryDiseases.map((disease, idx) => (
                        <DiseaseCard
                          key={disease.key}
                          disease={disease}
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
            本百科依据 DSM-5-TR / ICD-11 整理，仅供医学科普参考，不构成诊疗建议。
            <br />
            如有相关症状，请及时前往精神心理专科就诊。
          </p>
        </div>
      </main>
    </div>
  );
};

export default EncyclopediaPage;
