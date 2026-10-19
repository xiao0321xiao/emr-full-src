import { getScaleIllustration } from './scale-illustrations';
import type { ScaleConfig } from '@client/src/data/scales';

interface ScaleCoverProps {
  scale: ScaleConfig;
}

export function ScaleCover({ scale }: ScaleCoverProps) {
  const Illustration = getScaleIllustration(scale.key);

  return (
    <div
      className="relative w-full overflow-hidden flex-shrink-0"
      style={{ height: '150px' }}
    >
      <Illustration />
    </div>
  );
}
