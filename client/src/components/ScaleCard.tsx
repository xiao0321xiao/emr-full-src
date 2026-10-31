import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ScaleConfig } from '@client/src/data/scales';
import { Image } from '@client/src/components/ui/image';
import { generateProceduralCover } from '@client/src/components/scale-illustrations';

export type ScaleCardDisplay = Pick<
  ScaleConfig,
  'key' | 'name' | 'category' | 'total' | 'briefIntro' | 'coverImage'
>;

interface ScaleCardProps {
  scale: ScaleCardDisplay;
}

const ScaleCard = ({ scale }: ScaleCardProps) => {
  const hasCoverImage = !!scale.coverImage && scale.coverImage.trim() !== '';
  const [imgError, setImgError] = useState(false);
  const ProceduralCover = useMemo(
    () => generateProceduralCover(scale.key, scale.name, scale.category),
    [scale.key, scale.name, scale.category],
  );
  const showCoverImage = hasCoverImage && !imgError;

  return (
    <div
      className="bg-white rounded-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
    >
      <div className="relative w-full h-[160px] bg-gradient-to-br from-[#ebf4ff] to-[#c9deff] flex items-center justify-center overflow-hidden">
        {showCoverImage ? (
          <Image
            src={scale.coverImage}
            alt={scale.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <ProceduralCover />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5 pointer-events-none" />
      </div>
      <div className="p-5 md:p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="text-base md:text-lg font-bold text-[#1a202c] leading-snug">
            {scale.name}
          </h3>
          <span className="shrink-0 text-xs px-2 py-1 rounded-lg bg-[#ebf8ff] text-[#3182ce] font-medium">
            {scale.total}题
          </span>
        </div>
        <p className="text-sm text-[#4a5568] leading-relaxed mb-4 line-clamp-3 flex-1">
          {scale.briefIntro}
        </p>
        <Link
          to={`/assessment/${scale.key}`}
          className="inline-flex items-center justify-center gap-1 w-full md:w-auto md:px-5 py-2 bg-[#3182ce] text-white text-sm font-medium rounded-lg hover:bg-[#2c5282] transition-colors"
        >
          开始测评
          <ArrowRight size={14} strokeWidth={2.5} />
        </Link>
      </div>
    </div>
  );
};

export default ScaleCard;
