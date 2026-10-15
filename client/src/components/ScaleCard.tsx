import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ScaleConfig } from '@client/src/data/scales';
import { Image } from '@client/src/components/ui/image';

interface ScaleCardProps {
  scale: ScaleConfig;
}

const ScaleCard = ({ scale }: ScaleCardProps) => {
  return (
    <div
      className="bg-white rounded-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
    >
      <Image
        src={scale.coverImage}
        alt={scale.name}
        className="w-full h-[120px] object-cover rounded-t-lg"
      />
      <div className="p-5 md:p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="text-base md:text-lg font-bold text-[#1a202c] leading-snug">
            {scale.name}
          </h3>
          <span className="shrink-0 text-xs px-2 py-1 rounded bg-[#f7fafc] text-[#718096] font-medium">
            {scale.total}题
          </span>
        </div>
        <p className="text-sm text-[#4a5568] leading-relaxed mb-4 line-clamp-3 flex-1">
          {scale.briefIntro || scale.intro}
        </p>
        <Link
          to={`/assessment/${scale.key}`}
          className="inline-flex items-center justify-center gap-1 w-full md:w-auto md:px-5 py-2 bg-[#2b6cb0] text-white text-sm font-medium rounded-md hover:bg-[#2c5282] transition-colors"
        >
          开始测评
          <ArrowRight size={14} strokeWidth={2.5} />
        </Link>
      </div>
    </div>
  );
};

export default ScaleCard;
