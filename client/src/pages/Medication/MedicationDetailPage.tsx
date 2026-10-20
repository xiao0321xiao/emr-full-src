import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pill } from 'lucide-react';
import { medications, medicationCategories } from '@client/src/data/medications';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@client/src/components/ui/breadcrumb';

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

const InfoList = ({ items }: { items: string[] }) => {
  return (
    <ol className="space-y-2 list-decimal list-inside">
      {items.map((item, index) => (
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
            {item}
          </span>
        </li>
      ))}
    </ol>
  );
};

const MedicationDetailPage = () => {
  const { drugKey } = useParams<{ drugKey: string }>();
  const navigate = useNavigate();

  const medication = drugKey ? medications[drugKey] : undefined;

  if (!medication) {
    return (
      <div className="min-h-screen bg-[#fafbfc]">
        <div className="max-w-[1080px] mx-auto px-4 md:px-6 py-16 text-center">
          <p className="text-[#4a5568] text-base">未找到该药物信息</p>
          <button
            onClick={() => navigate('/medication')}
            className="mt-4 text-[#2b6cb0] text-sm hover:underline"
          >
            返回药物手册首页
          </button>
        </div>
      </div>
    );
  }

  const category = medicationCategories.find(
    (c) => c.key === medication.category,
  );

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部导航区 */}
      <div className="bg-white border-b border-[#e2e8f0] sticky top-0 z-10">
        <div className="max-w-[1080px] mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/medication')}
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
                    <Link to="/medication">药物手册首页</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to={`/medication#${medication.category}`}>
                      {medication.categoryName}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{medication.genericName}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>
      </div>

      {/* 内容区 — 教科书页面风格 */}
      <main className="max-w-[1080px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <article className="bg-white border border-[#e2e8f0] px-5 md:px-10 py-8 md:py-10">
          {/* 药物头部 */}
          <header className="mb-8 md:mb-10 pb-6 border-b-2 border-[#1a365d]/10">
            {category && (
              <p className="text-xs text-[#718096] mb-2 tracking-wide">
                第{category.chapterNum}章 · {category.name}
                {medication.subCategory && ` · ${medication.subCategory}`}
              </p>
            )}
            <h1
              className="text-2xl md:text-3xl font-bold text-[#1a365d] mb-2"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              {medication.genericName}
            </h1>
            <p
              className="text-base md:text-lg text-[#718096] italic mb-2"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              {medication.englishName}
            </p>
            {medication.brandNames.length > 0 && (
              <p
                className="text-sm text-[#718096] mb-2"
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              >
                商品名：{medication.brandNames.join('、')}
              </p>
            )}
            {medication.abbreviation && (
              <p
                className="text-sm text-[#718096] mb-4"
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              >
                缩写：{medication.abbreviation}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[#2b6cb0]/30 bg-[#ebf8ff] text-[#2b6cb0] rounded-sm">
                <Pill className="w-3 h-3" />
                {medication.categoryName}
              </span>
              {medication.subCategory && (
                <span className="inline-flex items-center px-2.5 py-1 text-xs border border-[#e2e8f0] bg-[#f7fafc] text-[#4a5568] rounded-sm">
                  {medication.subCategory}
                </span>
              )}
              {medication.atcCode && (
                <span className="inline-flex items-center px-2.5 py-1 text-xs border border-[#e2e8f0] bg-[#f7fafc] text-[#4a5568] rounded-sm">
                  ATC: {medication.atcCode}
                </span>
              )}
            </div>
          </header>

          {/* 各小节 */}
          <div className="prose-text">
            {/* 适应症 */}
            <SectionBlock number="一、" title="适应症">
              <InfoList items={medication.indications} />
            </SectionBlock>

            {/* 常用剂量 */}
            <SectionBlock number="二、" title="常用剂量">
              <p
                className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                style={{
                  fontFamily: '"SimSun", "宋体", Georgia, serif',
                  textIndent: '2em',
                }}
              >
                {medication.dosageRange}
              </p>
              <p
                className="text-xs text-[#a0aec0] mt-2"
                style={{
                  fontFamily: '"SimSun", "宋体", Georgia, serif',
                  textIndent: '2em',
                }}
              >
                注：以上为成人常用剂量参考，具体剂量需由临床医师根据患者病情、年龄、肝肾功能等个体化调整。
              </p>
            </SectionBlock>

            {/* 常见副作用 */}
            <SectionBlock number="三、" title="常见副作用">
              <InfoList items={medication.commonSideEffects} />
            </SectionBlock>

            {/* 禁忌 */}
            <SectionBlock number="四、" title="禁忌">
              <InfoList items={medication.contraindications} />
            </SectionBlock>

            {/* 注意事项 */}
            <SectionBlock number="五、" title="注意事项">
              <InfoList items={medication.cautions} />
            </SectionBlock>

            {/* 药物相互作用 */}
            <SectionBlock number="六、" title="药物相互作用">
              <InfoList items={medication.drugInteractions} />
            </SectionBlock>

            {/* 特殊人群用药 */}
            <SectionBlock number="七、" title="特殊人群用药">
              <div className="space-y-3">
                <div
                  className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                  style={{
                    fontFamily: '"SimSun", "宋体", Georgia, serif',
                    textIndent: '2em',
                  }}
                >
                  <span style={{ textIndent: 0, fontWeight: 'bold', color: '#2b6cb0' }}>
                    孕妇：
                  </span>
                  {medication.specialPopulations.pregnancy}
                </div>
                <div
                  className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                  style={{
                    fontFamily: '"SimSun", "宋体", Georgia, serif',
                    textIndent: '2em',
                  }}
                >
                  <span style={{ textIndent: 0, fontWeight: 'bold', color: '#2b6cb0' }}>
                    哺乳：
                  </span>
                  {medication.specialPopulations.lactation}
                </div>
                <div
                  className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                  style={{
                    fontFamily: '"SimSun", "宋体", Georgia, serif',
                    textIndent: '2em',
                  }}
                >
                  <span style={{ textIndent: 0, fontWeight: 'bold', color: '#2b6cb0' }}>
                    老年：
                  </span>
                  {medication.specialPopulations.elderly}
                </div>
                <div
                  className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                  style={{
                    fontFamily: '"SimSun", "宋体", Georgia, serif',
                    textIndent: '2em',
                  }}
                >
                  <span style={{ textIndent: 0, fontWeight: 'bold', color: '#2b6cb0' }}>
                    儿童：
                  </span>
                  {medication.specialPopulations.children}
                </div>
              </div>
            </SectionBlock>

            {/* 作用机制 */}
            <SectionBlock number="八、" title="作用机制">
              <p
                className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                style={{
                  fontFamily: '"SimSun", "宋体", Georgia, serif',
                  textIndent: '2em',
                }}
              >
                {medication.mechanism}
              </p>
            </SectionBlock>
          </div>
        </article>

        {/* 底部声明 */}
        <div className="mt-8 pb-8">
          <div className="bg-[#fffaf0] border border-[#fbd38d] px-5 py-4 rounded-md">
            <p
              className="text-sm text-[#7b341e] leading-relaxed"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              <strong>重要声明：</strong>
              本药物手册仅供医学专业人员和科普参考，用药请遵医嘱，切勿自行服用或调整剂量。
              具体用药方案、剂量选择和不良反应监测，请咨询精神科医师或临床药师。
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MedicationDetailPage;
