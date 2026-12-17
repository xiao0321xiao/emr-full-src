import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pill, AlertTriangle } from 'lucide-react';
import {
  medications,
  medicationCategories,
  type AdverseReactionsDetailed,
  type AdverseReactionsBySystem,
} from '@client/src/data/medications';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@client/src/components/ui/breadcrumb';
import { Image } from '@client/src/components/ui/image';

interface SectionProps {
  number: string;
  title: string;
  children: React.ReactNode;
}

const SectionBlock = ({ number, title, children }: SectionProps) => {
  return (
    <section className="mb-7">
      <h3
        className="text-base md:text-lg font-bold text-[#1a365d] mb-3 pb-2 border-b border-[#e2e8f0]"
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

const Paragraph = ({ children }: { children: React.ReactNode }) => {
  return (
    <p
      className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75] mb-2 last:mb-0"
      style={{
        fontFamily: '"SimSun", "宋体", Georgia, serif',
        textIndent: '2em',
      }}
    >
      {children}
    </p>
  );
};

const SubsectionTitle = ({ children }: { children: React.ReactNode }) => {
  return (
    <p
      className="text-[15px] md:text-[16px] text-[#1a365d] leading-[1.75] mt-3 mb-1.5 font-bold"
      style={{
        fontFamily: '"SimSun", "宋体", Georgia, serif',
      }}
    >
      {children}
    </p>
  );
};

// —— 不良反应：按系统器官分类展示 ——
const systemLabelMap: Record<keyof AdverseReactionsBySystem, string> = {
  nervousSystem: '神经系统',
  psychiatric: '精神异常',
  gastrointestinal: '胃肠道',
  cardiovascular: '心血管系统',
  respiratory: '呼吸系统',
  hepatic: '肝胆系统',
  renal: '肾脏及泌尿系统',
  hematologic: '血液系统',
  endocrine: '内分泌代谢',
  musculoskeletal: '肌肉骨骼系统',
  skin: '皮肤及皮下组织',
  ocular: '眼部',
  reproductive: '生殖系统',
  immune: '免疫系统',
  general: '全身及给药部位',
};

const AdverseReactionsDisplay = ({
  detailed,
  fallback,
}: {
  detailed?: AdverseReactionsDetailed;
  fallback: string[];
}) => {
  // 优先用 bySystem 系统分类
  if (detailed?.bySystem) {
    const entries = Object.entries(detailed.bySystem) as [
      keyof AdverseReactionsBySystem,
      string[],
    ][];
    const validEntries = entries.filter(
      ([_, v]) => Array.isArray(v) && v.length > 0,
    );
    if (validEntries.length > 0) {
      return (
        <div className="space-y-3">
          {validEntries.map(([key, reactions]) => (
            <div key={key}>
              <SubsectionTitle>【{systemLabelMap[key]}】</SubsectionTitle>
              <InfoList items={reactions} />
            </div>
          ))}
        </div>
      );
    }
  }

  // 其次按频率分类（十分常见/常见/少见/罕见）
  const freqSections: { label: string; items?: string[] }[] = [
    { label: '十分常见（≥1/10）', items: detailed?.veryCommon },
    { label: '常见（1/100 ~ 1/10）', items: detailed?.common },
    { label: '少见（1/1000 ~ 1/100）', items: detailed?.uncommon },
    { label: '罕见（1/10000 ~ 1/1000）', items: detailed?.rare },
    { label: '十分罕见（＜1/10000）', items: detailed?.veryRare },
  ];
  const hasFreqData = freqSections.some(
    (s) => s.items && s.items.length > 0,
  );
  if (hasFreqData) {
    return (
      <div className="space-y-3">
        {freqSections
          .filter((s) => s.items && s.items.length > 0)
          .map((s) => (
            <div key={s.label}>
              <SubsectionTitle>{s.label}</SubsectionTitle>
              <InfoList items={s.items!} />
            </div>
          ))}
      </div>
    );
  }

  // 兜底：旧版 commonSideEffects
  return <InfoList items={fallback} />;
};

const FALLBACK_BOX_IMAGE =
  '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk25xqwmyaa_ve_miaoda';

const MedicationDetailPage = () => {
  const { drugKey } = useParams<{ drugKey: string }>();
  const navigate = useNavigate();

  const medication = drugKey ? medications[drugKey] : undefined;

  if (!medication) {
    return (
      <div className="min-h-screen bg-[#fafbfc]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-16 text-center">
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

  // 判断是否为已按国药准字说明书标准重写的药物
  const hasFullPrescriptionData = !!(
    medication.activeIngredient ||
    medication.description ||
    medication.specList ||
    medication.adverseReactionsDetailed ||
    medication.packaging ||
    medication.approvalNumbers ||
    medication.controlledSubstance
  );

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.style.display = 'none';
    const placeholder = target.nextElementSibling as HTMLElement | null;
    if (placeholder) placeholder.style.display = 'flex';
  };

  // 工具：合并优先取新字段，兜底旧字段
  const getIngredient = () =>
    medication.activeIngredient || medication.ingredient || '';
  const getDescription = () =>
    medication.description || medication.appearance || '';
  const getSpecList = () =>
    medication.specList || medication.specifications || [];
  const getStorage = () =>
    medication.storageCondition || medication.storage || '';
  const getShelfLife = () =>
    medication.shelfLifePeriod || medication.shelfLife || '';
  const getManufacturers = () =>
    medication.manufacturerList || medication.manufacturers || [];
  const getOverdose = () =>
    medication.overdoseDetail || medication.overdose || '';
  const getPharmacology = () =>
    medication.pharmacologyDetail ||
    medication.pharmacology ||
    medication.mechanism ||
    '';
  const getPk = () =>
    medication.pharmacokineticsDetail || medication.pharmacokinetics;

  // 药代动力学分段渲染
  const renderPharmacokinetics = () => {
    const pk = getPk();
    if (!pk) return null;
    return (
      <div className="space-y-1">
        {pk.absorption && (
          <>
            <SubsectionTitle>吸收</SubsectionTitle>
            <Paragraph>{pk.absorption}</Paragraph>
          </>
        )}
        {pk.distribution && (
          <>
            <SubsectionTitle>分布</SubsectionTitle>
            <Paragraph>{pk.distribution}</Paragraph>
          </>
        )}
        {pk.metabolism && (
          <>
            <SubsectionTitle>代谢</SubsectionTitle>
            <Paragraph>{pk.metabolism}</Paragraph>
          </>
        )}
        {pk.excretion && (
          <>
            <SubsectionTitle>排泄</SubsectionTitle>
            <Paragraph>{pk.excretion}</Paragraph>
          </>
        )}
        {pk.halfLife && (
          <>
            <SubsectionTitle>半衰期</SubsectionTitle>
            <Paragraph>{pk.halfLife}</Paragraph>
          </>
        )}
        {pk.bioavailability && (
          <>
            <SubsectionTitle>生物利用度</SubsectionTitle>
            <Paragraph>{pk.bioavailability}</Paragraph>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部导航区 */}
      <div className="bg-white border-b border-[#e2e8f0] sticky top-0 z-10">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-3 md:py-4">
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

      {/* 内容区 — 药品说明书风格 */}
      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <article className="bg-white border border-[#e2e8f0] px-5 md:px-10 py-8 md:py-10">
          {/* 药物头部 — 国药准字说明书标准布局 */}
          <header className="mb-8 md:mb-10 pb-6 border-b-2 border-[#1a365d]/10">
            <div className="flex flex-col md:flex-row-reverse gap-6 md:gap-8 items-start">
              {/* 右侧（移动端在上）：药盒图片 */}
              <div className="w-full md:w-1/3 flex-shrink-0">
                <div className="relative w-full aspect-square max-w-[260px] mx-auto md:mx-0 md:ml-auto border border-[#e2e8f0] rounded-md overflow-hidden shadow-sm bg-[#f7fafc]">
                  {medication.boxImage ? (
                    <Image
                      src={medication.boxImage}
                      alt={`${medication.genericName}药盒`}
                      className="w-full h-full object-contain p-3"
                      onError={handleImageError}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-white to-[#ebf8ff] p-4">
                      <div className="w-full max-w-[140px] aspect-square rounded-lg overflow-hidden shadow-sm">
                        <Image
                          src={FALLBACK_BOX_IMAGE}
                          alt="通用药盒图"
                          className="w-full h-full object-contain"
                          onError={handleImageError}
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-[#1a365d] mb-0.5">
                          {medication.genericName}
                        </p>
                        <p className="text-xs text-[#718096]">
                          药盒图·示例样式
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {medication.brandNames[0] && (
                  <p className="text-center text-xs text-[#718096] mt-2">
                    示例：{medication.brandNames[0]}品牌
                  </p>
                )}
              </div>

              {/* 左侧（移动端在下）：药物名称信息 */}
              <div className="flex-1 flex flex-col justify-center">
                {category && (
                  <p className="text-xs text-[#718096] mb-2 tracking-wide">
                    第{category.chapterNum}章 · {category.name}
                    {medication.subCategory &&
                      ` · ${medication.subCategory}`}
                  </p>
                )}
                <h1
                  className="text-2xl md:text-3xl font-bold text-[#1a365d] mb-2"
                  style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                >
                  {medication.genericName}
                </h1>
                <p
                  className="text-base text-[#718096] italic mb-1"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  {medication.englishName}
                  {medication.abbreviation && `（${medication.abbreviation}）`}
                </p>
                {medication.brandNames.length > 0 && (
                  <p
                    className="text-sm text-[#4a5568] mb-2"
                    style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                  >
                    商品名：{medication.brandNames.join('、')}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mb-3">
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
                  {medication.controlledSubstance && (
                    <span className="inline-flex items-center px-2.5 py-1 text-xs border border-[#c53030]/30 bg-[#fff5f5] text-[#c53030] rounded-sm font-medium">
                      {medication.controlledSubstance}精神药品
                    </span>
                  )}
                  {medication.pregnancyCategory && (
                    <span className="inline-flex items-center px-2.5 py-1 text-xs border border-[#dd6b20]/30 bg-[#fffaf0] text-[#dd6b20] rounded-sm">
                      妊娠分级：{medication.pregnancyCategory}
                    </span>
                  )}
                </div>
                {(getIngredient() || getDescription()) && (
                  <div
                    className="space-y-1 text-sm text-[#4a5568]"
                    style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
                  >
                    {getIngredient() && (
                      <p>
                        <span className="text-[#2b6cb0] font-medium">
                          成份：
                        </span>
                        {getIngredient()}
                      </p>
                    )}
                    {getDescription() && (
                      <p>
                        <span className="text-[#2b6cb0] font-medium">
                          性状：
                        </span>
                        {getDescription()}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* 各小节 — 国药准字说明书标准顺序 */}
          {hasFullPrescriptionData ? (
            <div className="prose-text">
              {/* 一、成份 */}
              {getIngredient() && (
                <SectionBlock number="一、" title="成份">
                  <Paragraph>{getIngredient()}</Paragraph>
                </SectionBlock>
              )}

              {/* 二、性状 */}
              {getDescription() && (
                <SectionBlock number="二、" title="性状">
                  <Paragraph>{getDescription()}</Paragraph>
                </SectionBlock>
              )}

              {/* 三、适应症 */}
              <SectionBlock number="三、" title="适应症">
                <InfoList items={medication.indications} />
              </SectionBlock>

              {/* 四、规格 */}
              {getSpecList().length > 0 && (
                <SectionBlock number="四、" title="规格">
                  <Paragraph>{getSpecList().join('；')}</Paragraph>
                </SectionBlock>
              )}

              {/* 五、用法用量 */}
              <SectionBlock number="五、" title="用法用量">
                {medication.dosageAdult ? (
                  <>
                    <SubsectionTitle>成人</SubsectionTitle>
                    <Paragraph>{medication.dosageAdult}</Paragraph>
                  </>
                ) : (
                  <Paragraph>{medication.dosageRange}</Paragraph>
                )}
                {medication.dosageElderly && (
                  <>
                    <SubsectionTitle>老年</SubsectionTitle>
                    <Paragraph>{medication.dosageElderly}</Paragraph>
                  </>
                )}
                {medication.dosageChildren && (
                  <>
                    <SubsectionTitle>儿童</SubsectionTitle>
                    <Paragraph>{medication.dosageChildren}</Paragraph>
                  </>
                )}
              </SectionBlock>

              {/* 六、不良反应 */}
              <SectionBlock number="六、" title="不良反应">
                <AdverseReactionsDisplay
                  detailed={medication.adverseReactionsDetailed}
                  fallback={medication.commonSideEffects}
                />
              </SectionBlock>

              {/* 七、禁忌 */}
              <SectionBlock number="七、" title="禁忌">
                <InfoList items={medication.contraindications} />
              </SectionBlock>

              {/* 八、注意事项 */}
              <SectionBlock number="八、" title="注意事项">
                <InfoList items={medication.cautions} />
              </SectionBlock>

              {/* 九、孕妇及哺乳期妇女用药 */}
              {(medication.pregnancy ||
                medication.specialPopulations?.pregnancy ||
                medication.lactation ||
                medication.specialPopulations?.lactation) && (
                <SectionBlock number="九、" title="孕妇及哺乳期妇女用药">
                  <Paragraph>
                    <strong style={{ color: '#2b6cb0' }}>孕妇：</strong>
                    {medication.pregnancy ||
                      medication.specialPopulations?.pregnancy}
                  </Paragraph>
                  <Paragraph>
                    <strong style={{ color: '#2b6cb0' }}>哺乳期：</strong>
                    {medication.lactation ||
                      medication.specialPopulations?.lactation}
                  </Paragraph>
                </SectionBlock>
              )}

              {/* 十、儿童用药 */}
              {(medication.pediatricUse ||
                medication.specialPopulations?.children) && (
                <SectionBlock number="十、" title="儿童用药">
                  <Paragraph>
                    {medication.pediatricUse ||
                      medication.specialPopulations?.children}
                  </Paragraph>
                </SectionBlock>
              )}

              {/* 十一、老年用药 */}
              {(medication.geriatricUse ||
                medication.specialPopulations?.elderly) && (
                <SectionBlock number="十一、" title="老年用药">
                  <Paragraph>
                    {medication.geriatricUse ||
                      medication.specialPopulations?.elderly}
                  </Paragraph>
                </SectionBlock>
              )}

              {/* 十二、药物相互作用 */}
              <SectionBlock number="十二、" title="药物相互作用">
                <InfoList items={medication.drugInteractions} />
              </SectionBlock>

              {/* 十三、药物过量 */}
              {getOverdose() && (
                <SectionBlock number="十三、" title="药物过量">
                  <Paragraph>{getOverdose()}</Paragraph>
                </SectionBlock>
              )}

              {/* 十四、药理毒理 */}
              {getPharmacology() && (
                <SectionBlock number="十四、" title="药理毒理">
                  <Paragraph>{getPharmacology()}</Paragraph>
                </SectionBlock>
              )}

              {/* 十五、药代动力学 */}
              {getPk() && (
                <SectionBlock number="十五、" title="药代动力学">
                  {renderPharmacokinetics()}
                </SectionBlock>
              )}

              {/* 十六、贮藏 */}
              {getStorage() && (
                <SectionBlock number="十六、" title="贮藏">
                  <Paragraph>{getStorage()}</Paragraph>
                </SectionBlock>
              )}

              {/* 十七、包装 */}
              {medication.packaging && (
                <SectionBlock number="十七、" title="包装">
                  <Paragraph>{medication.packaging}</Paragraph>
                </SectionBlock>
              )}

              {/* 十八、有效期 */}
              {getShelfLife() && (
                <SectionBlock number="十八、" title="有效期">
                  <Paragraph>{getShelfLife()}</Paragraph>
                </SectionBlock>
              )}

              {/* 十九、批准文号/生产企业 */}
              {(medication.approvalNumbers?.length ||
                getManufacturers().length > 0) && (
                <SectionBlock number="十九、" title="批准文号/生产企业">
                  {medication.approvalNumbers &&
                    medication.approvalNumbers.length > 0 && (
                      <Paragraph>
                        <strong style={{ color: '#2b6cb0' }}>
                          批准文号：
                        </strong>
                        {medication.approvalNumbers.join('；')}
                      </Paragraph>
                    )}
                  {getManufacturers().length > 0 && (
                    <Paragraph>
                      <strong style={{ color: '#2b6cb0' }}>
                        生产企业：
                      </strong>
                      {getManufacturers().join('；')}
                    </Paragraph>
                  )}
                </SectionBlock>
              )}
            </div>
          ) : (
            /* 简化模式 — 未重写的药物保持原有8个小节 */
            <div className="prose-text">
              <SectionBlock number="一、" title="适应症">
                <InfoList items={medication.indications} />
              </SectionBlock>

              <SectionBlock number="二、" title="常用剂量">
                <Paragraph>{medication.dosageRange}</Paragraph>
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

              <SectionBlock number="三、" title="常见副作用">
                <InfoList items={medication.commonSideEffects} />
              </SectionBlock>

              <SectionBlock number="四、" title="禁忌">
                <InfoList items={medication.contraindications} />
              </SectionBlock>

              <SectionBlock number="五、" title="注意事项">
                <InfoList items={medication.cautions} />
              </SectionBlock>

              <SectionBlock number="六、" title="药物相互作用">
                <InfoList items={medication.drugInteractions} />
              </SectionBlock>

              <SectionBlock number="七、" title="特殊人群用药">
                <div className="space-y-3">
                  <div
                    className="text-[15px] md:text-[16px] text-[#1a202c] leading-[1.75]"
                    style={{
                      fontFamily: '"SimSun", "宋体", Georgia, serif',
                      textIndent: '2em',
                    }}
                  >
                    <span
                      style={{
                        textIndent: 0,
                        fontWeight: 'bold',
                        color: '#2b6cb0',
                      }}
                    >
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
                    <span
                      style={{
                        textIndent: 0,
                        fontWeight: 'bold',
                        color: '#2b6cb0',
                      }}
                    >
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
                    <span
                      style={{
                        textIndent: 0,
                        fontWeight: 'bold',
                        color: '#2b6cb0',
                      }}
                    >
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
                    <span
                      style={{
                        textIndent: 0,
                        fontWeight: 'bold',
                        color: '#2b6cb0',
                      }}
                    >
                      儿童：
                    </span>
                    {medication.specialPopulations.children}
                  </div>
                </div>
              </SectionBlock>

              <SectionBlock number="八、" title="作用机制">
                <Paragraph>{medication.mechanism}</Paragraph>
              </SectionBlock>
            </div>
          )}
        </article>

        {/* 底部声明 */}
        <div className="mt-8 pb-8">
          <div className="bg-[#fffaf0] border border-[#fbd38d] px-5 py-4 rounded-md flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#dd6b20] flex-shrink-0 mt-0.5" />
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
