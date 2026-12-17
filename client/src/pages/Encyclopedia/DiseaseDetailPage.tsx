import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import { diseases, diseaseCategories } from '@client/src/data/encyclopedia';
import { getIcd10 } from '@client/src/data/diagnosis-combo';
import { getDiagnosisIcd11 } from '@client/src/data/clinic';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@client/src/components/ui/breadcrumb';
import { useState } from 'react';

interface SectionProps {
  number: string;
  title: string;
  children: React.ReactNode;
}

const SectionBlock = ({ number, title, children }: SectionProps) => {
  return (
    <section className="mb-8">
      <h3
        className="text-base md:text-lg font-bold text-[#1a365d] mb-4 pb-2 border-b border-[#e2e8f0]"
        style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
      >
        <span className="text-[#2b6cb0] mr-2">{number}</span>
        {title}
      </h3>
      <div>{children}</div>
    </section>
  );
};

const SubtypeAccordionItem = ({
  name,
  description,
  defaultOpen = false,
}: {
  name: string;
  description: string;
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-[#e2e8f0] rounded-sm overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2 px-4 py-3 bg-[#f7fafc] hover:bg-[#edf2f7] transition-colors text-left"
        aria-expanded={isOpen}
        aria-label={`展开${name}亚型详情`}
      >
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-[#2b6cb0] flex-shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-[#2b6cb0] flex-shrink-0" />
        )}
        <h4
          className="text-[15px] font-bold text-[#1a365d] flex-1"
          style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
        >
          {name}
        </h4>
      </button>
      {isOpen && (
        <div className="px-4 py-3 border-t border-[#e2e8f0]">
          <p
            className="text-[14px] md:text-[15px] text-[#4a5568] leading-[1.75]"
            style={{
              fontFamily: '"SimSun", "宋体", Georgia, serif',
              textIndent: '2em',
            }}
          >
            {description}
          </p>
        </div>
      )}
    </div>
  );
};

const DiseaseDetailPage = () => {
  const { diseaseKey } = useParams<{ diseaseKey: string }>();
  const navigate = useNavigate();

  const disease = diseaseKey ? diseases[diseaseKey] : undefined;

  if (!disease) {
    return (
      <div className="min-h-screen bg-[#fafbfc]">
        <div className="max-w-[1080px] mx-auto px-4 md:px-6 py-16 text-center">
          <p className="text-[#4a5568] text-base">未找到该疾病信息</p>
          <button
            onClick={() => navigate('/encyclopedia')}
            className="mt-4 text-[#2b6cb0] text-sm hover:underline"
          >
            返回百科首页
          </button>
        </div>
      </div>
    );
  }

  const category = diseaseCategories.find(
    (c) => c.key === disease.category,
  );

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部导航区 */}
      <div className="bg-white border-b border-[#e2e8f0] sticky top-0 z-10">
        <div className="max-w-[1080px] mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/encyclopedia')}
            className="flex items-center gap-1 text-[#4a5568] hover:text-[#1a365d] transition-colors text-sm"
            aria-label="返回"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">返回</span>
          </button>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/encyclopedia">百科首页</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to={`/encyclopedia#${disease.category}`}>
                      {disease.categoryName}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{disease.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>
      </div>

      {/* 内容区 — 教科书页面风格 */}
      <main className="max-w-[1080px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <article className="bg-white border border-[#e2e8f0] px-5 md:px-10 py-8 md:py-10">
          {/* 疾病头部 */}
          <header className="mb-8 md:mb-10 pb-6 border-b-2 border-[#1a365d]/10">
            {category && (
              <p className="text-xs text-[#718096] mb-2 tracking-wide">
                第{category.chapterNum}章 · {category.name}
              </p>
            )}
            <h1
              className="text-2xl md:text-3xl font-bold text-[#1a365d] mb-2"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              {disease.shortName || disease.name}
            </h1>
            {disease.icdDiagnosisName && disease.icdDiagnosisName !== disease.name && (
              <p
                className="text-sm text-[#4a5568] mb-2"
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              >
                标准诊断名：{disease.icdDiagnosisName}
              </p>
            )}
            <p
              className="text-base md:text-lg text-[#718096] italic mb-2"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              {disease.englishName}
            </p>
            {disease.aliases && disease.aliases.length > 0 && (
              <p
                className="text-sm text-[#718096] mb-4"
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              >
                俗称：{disease.aliases.join('、')}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {(disease.icd10 || getIcd10(disease.key)) && (
                <span className="inline-flex items-center px-2.5 py-1 text-xs border border-[#e2e8f0] bg-[#f7fafc] text-[#4a5568] rounded-sm">
                  ICD-10: {disease.icd10 || getIcd10(disease.key)}
                </span>
              )}
              {(disease.icd11 || getDiagnosisIcd11(disease.key)) && (
                <span className="inline-flex items-center px-2.5 py-1 text-xs border border-[#e2e8f0] bg-[#f7fafc] text-[#4a5568] rounded-sm">
                  ICD-11: {disease.icd11 || getDiagnosisIcd11(disease.key)}
                </span>
              )}
              {disease.dsm5 && (
                <span className="inline-flex items-center px-2.5 py-1 text-xs border border-[#e2e8f0] bg-[#f7fafc] text-[#4a5568] rounded-sm">
                  DSM-5: {disease.dsm5}
                </span>
              )}
            </div>
          </header>

          {/* 各小节 */}
          <div className="prose-text">
            {/* 核心症状 */}
            <SectionBlock number="一、" title="核心症状">
              <ol className="space-y-2 list-decimal list-inside">
                {disease.coreSymptoms.map((symptom, index) => (
                  <li
                    key={index}
                    className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                    style={{
                      fontFamily: '"SimSun", "宋体", Georgia, serif',
                      textIndent: '2em',
                    }}
                  >
                    <span
                      className="inline text-[#1a202c]"
                      style={{ textIndent: 0 }}
                    >
                      {symptom}
                    </span>
                  </li>
                ))}
              </ol>
            </SectionBlock>

            {/* 诊断标准 */}
            <SectionBlock number="二、" title="诊断标准">
              <div className="space-y-4">
                {disease.diagnosticCriteria
                  .split('\n\n')
                  .map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                      style={{
                        fontFamily: '"SimSun", "宋体", Georgia, serif',
                        textIndent: '2em',
                      }}
                    >
                      {paragraph}
                    </p>
                  ))}
              </div>
            </SectionBlock>

            {/* 常见亚型（如有） */}
            {disease.subtypes && disease.subtypes.length > 0 && (
              <SectionBlock number="三、" title="常见亚型">
                {disease.subtypeDetails && disease.subtypeDetails.length > 0 ? (
                  <div className="space-y-2">
                    {disease.subtypeDetails.map((subtype, index) => (
                      <SubtypeAccordionItem
                        key={index}
                        name={subtype.name}
                        description={subtype.description}
                        defaultOpen={index === 0}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {disease.subtypes.map((subtype, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1.5 text-sm border border-[#e2e8f0] bg-[#fafbfc] text-[#4a5568] rounded-sm"
                        style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                      >
                        {subtype}
                      </span>
                    ))}
                  </div>
                )}
              </SectionBlock>
            )}

            {/* 常见治疗手段 */}
            <SectionBlock
              number={disease.subtypes && disease.subtypes.length > 0 ? '四、' : '三、'}
              title="常见治疗手段"
            >
              <ul className="space-y-2">
                {disease.treatments.map((treatment, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                    style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                  >
                    <span className="flex-shrink-0 w-1.5 h-1.5 rounded-sm bg-[#2b6cb0] mt-3" />
                    <span className="indent-0">{treatment}</span>
                  </li>
                ))}
              </ul>
            </SectionBlock>

            {/* 常见药物 */}
            <SectionBlock
              number={
                disease.subtypes && disease.subtypes.length > 0 ? '五、' : '四、'
              }
              title="常见药物"
            >
              <div className="space-y-2">
                {disease.medications.map((med, index) => (
                  <div
                    key={index}
                    className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75] pl-4 border-l-2 border-[#cbd5e0]"
                    style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                  >
                    {med}
                  </div>
                ))}
              </div>
            </SectionBlock>
          </div>
        </article>

        {/* 底部声明 */}
        <div className="mt-8 mb-6">
          <div className="border border-[#e2e8f0] bg-white p-5">
            <p
              className="text-sm text-[#718096] leading-relaxed text-center"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              本百科依据 DSM-5-TR / ICD-11 整理，仅供医学科普参考，不构成诊疗建议。
              如有相关症状，请及时前往精神心理专科就诊。
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DiseaseDetailPage;
