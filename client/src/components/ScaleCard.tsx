import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ScaleConfig, ScaleAssessor } from '@client/src/data/scales';
import { Image } from '@client/src/components/ui/image';

const CATEGORY_GRADIENTS: Record<string, string> = {
  mood: 'from-[#dbeafe] to-[#93c5fd]',
  psychotic: 'from-[#ede9fe] to-[#c4b5fd]',
  personality: 'from-[#fce7f3] to-[#f9a8d4]',
  stress: 'from-[#fed7aa] to-[#fdba74]',
  cognitive: 'from-[#d1fae5] to-[#6ee7b7]',
  social: 'from-[#e0e7ff] to-[#a5b4fc]',
  marriage: 'from-[#ffe4e6] to-[#fda4af]',
  interpersonal: 'from-[#cffafe] to-[#67e8f9]',
  sexual: 'from-[#fae8ff] to-[#e879f9]',
  career: 'from-[#fef3c7] to-[#fcd34d]',
  parenting: 'from-[#dcfce7] to-[#86efac]',
  children: 'from-[#fef9c3] to-[#fde047]',
  symptom: 'from-[#fee2e2] to-[#fca5a5]',
};

function getScaleAbbreviation(key: string, name: string): string {
  if (!name) return key.toUpperCase().slice(0, 4);
  const parenMatch = name.match(/[（(]([A-Za-z0-9\-]+)[)）]/);
  if (parenMatch) return parenMatch[1].toUpperCase();
  const upperLetters = name.match(/[A-Z]/g);
  if (upperLetters && upperLetters.length >= 2) return upperLetters.join('').slice(0, 5);
  return key.toUpperCase().slice(0, 4);
}

export type ScaleCardDisplay = Pick<
  ScaleConfig,
  'key' | 'name' | 'category' | 'total' | 'briefIntro' | 'coverImage'
> & {
  assessor?: ScaleAssessor;
};

interface ScaleCardProps {
  scale: ScaleCardDisplay;
}

const ScaleCard = ({ scale }: ScaleCardProps) => {
  const hasCoverImage = !!scale.coverImage && scale.coverImage.trim() !== '';
  const [imgError, setImgError] = useState(false);
  const showCoverImage = hasCoverImage && !imgError;
  const gradientClass =
    CATEGORY_GRADIENTS[scale.category] || CATEGORY_GRADIENTS.mood;
  const abbr = getScaleAbbreviation(scale.key, scale.name);

  return (
    <div
      className="bg-white rounded-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
    >
      <div className={`relative w-full h-[160px] bg-gradient-to-br ${gradientClass} flex items-center justify-center overflow-hidden`}>
        {showCoverImage ? (
          <Image
            src={scale.coverImage}
            alt={scale.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
            placeholder="empty"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none">
            <span className="text-5xl md:text-6xl font-black text-white/30 tracking-wider">
              {abbr}
            </span>
          </div>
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
        {scale.assessor === 'informant' && (
          <span className="self-start mb-2 text-xs px-2 py-0.5 rounded-lg bg-[#fffaf0] text-[#dd6b20] font-medium">
            由家长/教师/家属填写
          </span>
        )}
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
