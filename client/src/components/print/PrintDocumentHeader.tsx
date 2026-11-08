import { useRef, useLayoutEffect, useState } from 'react';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';

export interface PrintHeaderProps {
  /** 是否显示院徽，默认 true */
  showEmblem?: boolean;
  hospitalName?: string;
  /** 英文院名（推荐用 hospitalEnName，两者等价，hospitalEnName 优先） */
  hospitalEnName?: string;
  /** @deprecated 请使用 hospitalEnName */
  hospitalEn?: string;
  /** 文书主标题中文，如"手术记录" */
  title?: string;
  /** 文书主标题英文，如"SURGICAL RECORD" */
  titleEn?: string;
  emblemSize?: number;
  cnFontSize?: number;
  enFontSize?: number;
  titleFontSize?: number;
  cnLetterSpacing?: string;
  enLetterSpacing?: string;
  showDivider?: boolean;
  dividerWidth?: string;
  titleLetterSpacing?: string;
  titleEnFontSize?: number;
  titleEnLetterSpacing?: string;
  rightContent?: React.ReactNode;
  subtitleContent?: React.ReactNode;
  /** 患者信息栏内容，显示在横线下方 */
  info?: React.ReactNode;
  cnFontFamily?: string;
  enFontFamily?: string;
  titleFontFamily?: string;
  className?: string;
  titleMarginBottom?: number;
  titleMarginTop?: number;
  hospitalBlockWidth?: number;
  cnEnGap?: number;
}

const DEFAULT_HOSPITAL_NAME = HOSPITAL_CN_NAME;
const DEFAULT_HOSPITAL_EN = HOSPITAL_EN_NAME;
const DEFAULT_HOSPITAL_EN_NAME = HOSPITAL_EN_NAME;
const DEFAULT_CN_FONT = 'SimSun, "宋体", "Songti SC", serif';
const DEFAULT_EN_FONT = "'Times New Roman', Times, 'SimSun', serif";
const DEFAULT_TITLE_FONT = 'SimSun, "宋体", "Songti SC", serif';

export function PrintDocumentHeader({
  showEmblem = true,
  hospitalName = DEFAULT_HOSPITAL_NAME,
  hospitalEnName,
  hospitalEn,
  title,
  emblemSize = 46,
  cnFontSize = 36,
  enFontSize = 12,
  titleFontSize = 28,
  cnLetterSpacing = '4px',
  enLetterSpacing = '1.8px',
  showDivider = true,
  dividerWidth = '1.5px',
  titleLetterSpacing = '0.2em',
  rightContent,
  subtitleContent,
  cnFontFamily = DEFAULT_CN_FONT,
  enFontFamily = DEFAULT_EN_FONT,
  titleFontFamily = DEFAULT_TITLE_FONT,
  titleEn,
  titleEnFontSize = 11,
  titleEnLetterSpacing = '0.3em',
  className = '',
  titleMarginBottom = 10,
  titleMarginTop = 8,
  hospitalBlockWidth,
  cnEnGap = 3,
  info,
}: PrintHeaderProps) {
  // hospitalEnName 优先，hospitalEn 作为向后兼容别名
  const resolvedHospitalEn = hospitalEnName ?? hospitalEn ?? DEFAULT_HOSPITAL_EN_NAME;

  const cnHeight = Math.round(cnFontSize * 1.25);
  const enHeight = Math.round(enFontSize * 1.4);

  const MAX_EN_LETTER_SPACING_PX = 2.4;

  // Refs for width measurement
  const cnHospitalRef = useRef<HTMLDivElement>(null);
  const enHospitalRef = useRef<HTMLDivElement>(null);
  const cnTitleRef = useRef<HTMLDivElement>(null);
  const enTitleRef = useRef<HTMLDivElement>(null);

  // Dynamically calculated letter-spacing for English lines
  const [hospitalEnLs, setHospitalEnLs] = useState<string | null>(null);
  const [titleEnLs, setTitleEnLs] = useState<string | null>(null);
  const [hospitalEnScale, setHospitalEnScale] = useState<number>(1);
  const [titleEnScale, setTitleEnScale] = useState<number>(1);

  // Measure Chinese line width, then calculate English letter-spacing to match
  useLayoutEffect(() => {
    // --- Hospital name ---
    if (cnHospitalRef.current && enHospitalRef.current) {
      const cnWidth = cnHospitalRef.current.getBoundingClientRect().width;
      const el = enHospitalRef.current;
      el.style.letterSpacing = '0';
      el.style.transform = 'none';
      const enNaturalWidth = el.getBoundingClientRect().width;
      const chars = resolvedHospitalEn.length;
      if (chars > 1 && enNaturalWidth > 0 && cnWidth > 0) {
        const diff = cnWidth - enNaturalWidth;
        if (diff > 0) {
          const ls = diff / (chars - 1);
          const finalLs = Math.min(ls, MAX_EN_LETTER_SPACING_PX);
          setHospitalEnLs(`${finalLs}px`);
          // 字距到上限仍不够宽 → 保持自然宽度，禁止拉伸
          setHospitalEnScale(1);
        } else {
          // 英文比中文宽 → 压缩
          setHospitalEnLs('0px');
          setHospitalEnScale(cnWidth / enNaturalWidth);
        }
      } else {
        setHospitalEnLs(enLetterSpacing);
        setHospitalEnScale(1);
      }
    }

    // --- Main title ---
    if (title && titleEn && cnTitleRef.current && enTitleRef.current) {
      const cnWidth = cnTitleRef.current.getBoundingClientRect().width;
      const el = enTitleRef.current;
      el.style.letterSpacing = '0';
      el.style.transform = 'none';
      const enNaturalWidth = el.getBoundingClientRect().width;
      const chars = titleEn.length;
      if (chars > 1 && enNaturalWidth > 0 && cnWidth > 0) {
        const diff = cnWidth - enNaturalWidth;
        if (diff > 0) {
          const ls = diff / (chars - 1);
          const finalLs = Math.min(ls, MAX_EN_LETTER_SPACING_PX);
          setTitleEnLs(`${finalLs}px`);
          setTitleEnScale(1);
        } else {
          setTitleEnLs('0px');
          setTitleEnScale(cnWidth / enNaturalWidth);
        }
      } else {
        setTitleEnLs(titleEnLetterSpacing);
        setTitleEnScale(1);
      }
    }
  }, [
    hospitalName,
    resolvedHospitalEn,
    title,
    titleEn,
    cnFontSize,
    enFontSize,
    titleFontSize,
    titleEnFontSize,
    cnLetterSpacing,
    titleLetterSpacing,
    enLetterSpacing,
    titleEnLetterSpacing,
  ]);

  const effectiveEnLetterSpacing = hospitalEnLs ?? enLetterSpacing;
  const effectiveTitleEnLetterSpacing = titleEnLs ?? titleEnLetterSpacing;

  const cnFontStyle: React.CSSProperties = {
    fontFamily: cnFontFamily,
    fontSize: cnFontSize,
    fontWeight: 700,
    color: '#000',
    letterSpacing: cnLetterSpacing,
    lineHeight: 1.25,
    display: 'inline-block',
    height: cnHeight,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  };

  const enFontStyle: React.CSSProperties = {
    fontFamily: enFontFamily,
    fontSize: enFontSize,
    fontWeight: 400,
    fontStyle: 'normal',
    color: '#000',
    letterSpacing: effectiveEnLetterSpacing,
    wordSpacing: 'normal',
    lineHeight: 1.25,
    marginTop: cnEnGap,
    display: 'inline-block',
    height: enHeight,
    whiteSpace: 'nowrap',
    flexShrink: 0,
    transform: `scaleX(${hospitalEnScale})`,
    transformOrigin: 'left center',
  };

  return (
    <div className={className} style={{ position: 'relative', marginBottom: 12 }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          width: '100%',
        }}
      >
        {showEmblem && (
          <Image
            src={nailongEmblem}
            alt="院徽"
            placeholder="empty"
            className="!bg-transparent"
            style={{
              width: emblemSize,
              height: emblemSize,
              maxWidth: emblemSize,
              maxHeight: emblemSize,
              minWidth: emblemSize,
              minHeight: emblemSize,
              objectFit: 'contain',
              flexShrink: 0,
              display: 'block',
              backgroundColor: 'transparent',
              overflow: 'visible',
            }}
          />
        )}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div ref={cnHospitalRef} style={cnFontStyle}>
            {hospitalName}
          </div>
          <div ref={enHospitalRef} style={enFontStyle}>
            {resolvedHospitalEn}
          </div>
        </div>
        {rightContent && (
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 13,
              color: '#333',
              textAlign: 'right',
            }}
          >
            {rightContent}
          </div>
        )}
      </div>

      {/* 主标题区（横线上方） */}
      {title && (
        <div style={{ textAlign: 'center', marginTop: titleMarginTop, marginBottom: 4 }}>
          <div style={{ display: 'inline-block', textAlign: 'center' }}>
            <div
              ref={cnTitleRef}
              style={{
                fontSize: titleFontSize,
                fontWeight: 700,
                letterSpacing: titleLetterSpacing,
                fontFamily: titleFontFamily,
                color: '#000',
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
                display: 'inline-block',
              }}
            >
              {title}
            </div>
            {titleEn && (
              <div
                ref={enTitleRef}
                style={{
                  fontSize: titleEnFontSize,
                  fontWeight: 500,
                  fontStyle: 'normal',
                  fontFamily: "'Times New Roman', Times, serif",
                  color: '#000',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  marginTop: 2,
                  display: 'block',
                  width: '100%',
                  letterSpacing: effectiveTitleEnLetterSpacing,
                  transform: `scaleX(${titleEnScale})`,
                  transformOrigin: 'center top',
                }}
              >
                {titleEn}
              </div>
            )}
          </div>
        </div>
      )}

      {showDivider && (
        <div
          style={{
            borderBottom: `${dividerWidth} solid #000`,
            marginBottom: 10,
            marginTop: title ? 6 : 6,
          }}
        />
      )}

      {subtitleContent}

      {/* 患者信息栏（横线下方） */}
      {info && (
        <div
          style={{
            width: '100%',
            padding: '0 2px',
            boxSizing: 'border-box',
            marginBottom: 12,
            overflow: 'hidden',
          }}
        >
          {info}
        </div>
      )}
    </div>
  );
}

export default PrintDocumentHeader;
