import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pill, Stethoscope, BookOpen, Users, FlaskConical } from 'lucide-react';
import { diseases, diseaseCategories } from '@client/src/data/encyclopedia';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@client/src/components/ui/breadcrumb';

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

const SectionCard = ({ icon, title, children }: SectionProps) => {
  return (
    <Card className="border border-gray-100 bg-white shadow-sm rounded-lg overflow-hidden">
      <CardContent className="p-5 md:p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-[#2b6cb0] rounded-full" />
          <div className="flex items-center gap-2">
            <span className="text-[#2b6cb0]">{icon}</span>
            <h3 className="text-base md:text-lg font-bold text-[#1a202c]">
              {title}
            </h3>
          </div>
        </div>
        {children}
      </CardContent>
    </Card>
  );
};

const DiseaseDetailPage = () => {
  const { diseaseKey } = useParams<{ diseaseKey: string }>();
  const navigate = useNavigate();

  const disease = diseaseKey ? diseases[diseaseKey] : undefined;

  if (!disease) {
    return (
      <div className="min-h-screen bg-[#f7fafc]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-16 text-center">
          <p className="text-[#4a5568] text-base">未找到该疾病信息</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 text-[#2b6cb0] text-sm hover:underline"
          >
            返回上一页
          </button>
        </div>
      </div>
    );
  }

  const category = diseaseCategories.find((c) => c.key === disease.category);
  const firstChar = disease.name.charAt(0);

  return (
    <div className="min-h-screen bg-[#f7fafc]">
      {/* 顶部导航区 */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 text-[#4a5568] hover:text-[#2b6cb0] transition-colors text-sm"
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

      {/* 内容区 */}
      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-5 md:py-6">
        {/* 疾病头部 */}
        <Card className="border border-gray-100 bg-white shadow-sm rounded-lg overflow-hidden mb-5 md:mb-6">
          <CardContent className="p-5 md:p-6">
            <div className="flex items-start gap-4 md:gap-5">
              <div className="flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl md:text-3xl font-bold">
                {firstChar}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl md:text-2xl font-bold text-[#1a202c] mb-1">
                  {disease.name}
                </h1>
                <p className="text-sm md:text-base text-[#718096] mb-3">
                  {disease.englishName}
                </p>
                <div className="flex flex-wrap gap-2">
                  {disease.icd11 && (
                    <Badge variant="outline" className="text-xs border-[#bee3f8] text-[#2b6cb0] bg-[#ebf8ff]">
                      ICD-11: {disease.icd11}
                    </Badge>
                  )}
                  {disease.dsm5 && (
                    <Badge variant="outline" className="text-xs border-[#bee3f8] text-[#2b6cb0] bg-[#ebf8ff]">
                      DSM-5: {disease.dsm5}
                    </Badge>
                  )}
                  {category && (
                    <Badge variant="outline" className="text-xs border-gray-200 text-[#4a5568] bg-gray-50">
                      {category.name}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 各区块 */}
        <div className="space-y-4 md:space-y-5">
          {/* 核心症状 */}
          <SectionCard icon={<Stethoscope className="w-4 h-4" />} title="核心症状">
            <ul className="space-y-2">
              {disease.coreSymptoms.map((symptom, index) => (
                <li key={index} className="flex items-start gap-3 text-sm md:text-[15px] text-[#4a5568] leading-relaxed">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#ebf4ff] text-[#2b6cb0] text-xs font-medium flex items-center justify-center mt-0.5">
                    {index + 1}
                  </span>
                  <span>{symptom}</span>
                </li>
              ))}
            </ul>
          </SectionCard>

          {/* 诊断标准 */}
          <SectionCard icon={<BookOpen className="w-4 h-4" />} title="诊断标准">
            <div className="space-y-3">
              {disease.diagnosticCriteria.split('\n\n').map((paragraph, index) => (
                <p
                  key={index}
                  className="text-sm md:text-[15px] text-[#4a5568] leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </SectionCard>

          {/* 常见亚型（如有） */}
          {disease.subtypes && disease.subtypes.length > 0 && (
            <SectionCard icon={<Users className="w-4 h-4" />} title="常见亚型">
              <div className="flex flex-wrap gap-2">
                {disease.subtypes.map((subtype, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1.5 rounded-md bg-[#f7fafc] border border-gray-200 text-sm text-[#4a5568]"
                  >
                    {subtype}
                  </span>
                ))}
              </div>
            </SectionCard>
          )}

          {/* 常见治疗手段 */}
          <SectionCard icon={<FlaskConical className="w-4 h-4" />} title="常见治疗手段">
            <ul className="space-y-2">
              {disease.treatments.map((treatment, index) => (
                <li key={index} className="flex items-start gap-3 text-sm md:text-[15px] text-[#4a5568]">
                  <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#2b6cb0] mt-2" />
                  <span>{treatment}</span>
                </li>
              ))}
            </ul>
          </SectionCard>

          {/* 常见药物 */}
          <SectionCard icon={<Pill className="w-4 h-4" />} title="常见药物">
            <div className="space-y-2">
              {disease.medications.map((med, index) => (
                <div
                  key={index}
                  className="text-sm md:text-[15px] text-[#4a5568] leading-relaxed pl-3 border-l-2 border-[#bee3f8]"
                >
                  {med}
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* 底部免责声明 */}
        <div className="mt-8 md:mt-10 mb-6">
          <div className="bg-[#fff8e1] border border-[#fde68a] rounded-lg p-4 md:p-5">
            <p className="text-sm md:text-[14px] text-[#92400e] leading-relaxed">
              本内容仅供科普参考，不能替代专业诊断。如有相关困扰，请前往精神科或心理科就诊。
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DiseaseDetailPage;
