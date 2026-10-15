import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ScaleConfig } from '@client/src/data/scales';

const SCALE_DESCRIPTIONS: Record<string, string> = {
  scl90: '国际通用的心理健康综合筛查工具，从10个维度评估心理症状水平。',
  sds: '抑郁自评量表，用于评估抑郁症状的严重程度。',
  sas: '焦虑自评量表，用于评估焦虑症状的严重程度。',
  brms: '躁狂症状评定量表，评估躁狂发作的严重程度。',
  saps: '阳性症状量表，评估精神病性阳性症状。',
  adl: '日常生活能力评定量表，评估基本日常生活自理能力。',
  tess: '药物副作用量表，评估精神类药物的不良反应。',
  hrsd: '汉密尔顿抑郁量表，临床常用抑郁严重程度他评工具。',
  hama: '汉密尔顿焦虑量表，临床常用焦虑严重程度他评工具。',
  mdq: '双相情感障碍筛查量表，用于筛查双相障碍风险。',
  ssi: '自杀意念量表，评估自杀意念和风险程度。',
  epq: '艾森克人格问卷，从四个维度评估人格特质。',
  kinsey: '性取向自评量表，评估性取向的连续分布。',
  pcl5: '创伤后应激障碍检查表，评估PTSD症状。',
  mssmhs: '中国中学生心理健康量表，专为中学生设计的心理健康评估工具。',
  iq: '综合智力测试，评估逻辑推理、数学运算等认知能力。',
  phq9: '抑郁症筛查量表，国际通用的抑郁症状快速评估工具。',
  gad7: '广泛性焦虑量表，快速筛查焦虑症状水平。',
  epds: '爱丁堡产后抑郁量表，专为产后女性设计的抑郁筛查工具。',
  hcl32: '轻躁狂自评量表，用于筛查轻躁狂症状和双相障碍风险。',
};

interface ScaleCardProps {
  scale: ScaleConfig;
}

const ScaleCard = ({ scale }: ScaleCardProps) => {
  const description = SCALE_DESCRIPTIONS[scale.key] || scale.intro;

  return (
    <div
      className="bg-white rounded-lg p-5 md:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="text-base md:text-lg font-bold text-[#1a202c] leading-snug">
          {scale.name}
        </h3>
        <span className="shrink-0 text-xs px-2 py-1 rounded bg-[#f7fafc] text-[#718096] font-medium">
          {scale.total}题
        </span>
      </div>
      <p className="text-sm text-[#4a5568] leading-relaxed mb-4 line-clamp-3 flex-1">
        {description}
      </p>
      <Link
        to={`/assessment/${scale.key}`}
        className="inline-flex items-center justify-center gap-1 w-full md:w-auto md:px-5 py-2 bg-[#2b6cb0] text-white text-sm font-medium rounded-md hover:bg-[#2c5282] transition-colors"
      >
        开始测评
        <ArrowRight size={14} strokeWidth={2.5} />
      </Link>
    </div>
  );
};

export default ScaleCard;
