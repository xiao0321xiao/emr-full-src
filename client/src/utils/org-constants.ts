import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';

export const ORG_EN_NAME = HOSPITAL_EN_NAME;
export const ORG_CN_NAME = HOSPITAL_CN_NAME;

export interface EnNameFitStyleResult {
  letterSpacing: string;
  transform: string;
  transformOrigin: string;
  width: string;
}

export function computeEnNameFitStyle(opts: {
  cnText: string;
  enText: string;
  cnFontSize: number;
  enFontSize: number;
  maxLetterSpacingEm?: number;
}): EnNameFitStyleResult {
  const {
    cnText,
    enText,
    cnFontSize,
    enFontSize,
    maxLetterSpacingEm = 0.25,
  } = opts;

  const cnWidth: number = cnText.length * cnFontSize;
  const enCharCount: number = enText.length;
  const enNaturalWidth: number = enCharCount * enFontSize * 0.55;

  if (enCharCount <= 1) {
    return {
      letterSpacing: '0px',
      transform: `scaleX(${cnWidth / enNaturalWidth})`,
      transformOrigin: 'left center',
      width: `${cnWidth}px`,
    };
  }

  const maxLsPx: number = maxLetterSpacingEm * enFontSize;
  const totalGapPx: number = cnWidth - enNaturalWidth;
  const lsPerGap: number = totalGapPx / (enCharCount - 1);

  let letterSpacingPx: number;
  let scaleX: number;

  if (lsPerGap <= 0) {
    letterSpacingPx = 0;
    scaleX = cnWidth / enNaturalWidth;
  } else if (lsPerGap <= maxLsPx) {
    letterSpacingPx = lsPerGap;
    scaleX = 1;
  } else {
    letterSpacingPx = maxLsPx;
    const lsTotal: number = maxLsPx * (enCharCount - 1);
    const widthAfterLs: number = enNaturalWidth + lsTotal;
    scaleX = cnWidth / widthAfterLs;
  }

  return {
    letterSpacing: `${letterSpacingPx}px`,
    transform: `scaleX(${scaleX})`,
    transformOrigin: 'left center',
    width: `${cnWidth}px`,
  };
}
