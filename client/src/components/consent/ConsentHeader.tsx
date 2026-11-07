import React, { useEffect, useRef, useState } from 'react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';

export interface ConsentHeaderProps {
  hospitalCnName: string;
  hospitalEnName: string;
  titleCn: string;
  titleEn?: string;
}

function measureTextWidth(
  text: string,
  fontSize: number,
  fontFamily: string,
  fontWeight: number | string = 400,
): number {
  if (typeof document === 'undefined') return 0;
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    return ctx.measureText(text).width;
  } catch {
    return 0;
  }
}

const CN_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';
const EN_FONT = '"Palatino", "Palatino Linotype", "Book Antiqua", Georgia, serif';
const TITLE_EN_FONT = '"Times New Roman", Times, serif';
const MAX_CONTENT_WIDTH_PX = 680; // ≈ A4 宽(210mm) - 左右边距(18mm) ≈ 174mm ≈ 659px，留余量
const CN_MIN_FONT_SIZE = 20;
const EN_MAX_LETTER_SPACING_RATIO = 0.2; // 英文字距上限：字号的 20%

function clampNumber(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function ConsentHeader({
  hospitalCnName,
  hospitalEnName,
  titleCn,
  titleEn,
}: ConsentHeaderProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  const cnFontSize = 22;
  const enFontSize = 12;
  const titleCnFontSize = 20;
  const titleEnFontSize = 12;

  const [cnActualFontSize, setCnActualFontSize] = useState(cnFontSize);
  const [enLetterSpacing, setEnLetterSpacing] = useState(0);
  const [titleEnSpacing, setTitleEnSpacing] = useState(0);

  useEffect(() => {
    const compute = () => {
      let availWidth = MAX_CONTENT_WIDTH_PX - 60; // 留院徽宽度余量
      if (wrapRef.current) {
        const w = wrapRef.current.getBoundingClientRect().width;
        if (w > 0 && w < availWidth + 200) {
          availWidth = w - 60;
        }
      }

      // 中文院名：绝对不加 letter-spacing，超宽就缩字号
      let cnSize = cnFontSize;
      let cnW = measureTextWidth(hospitalCnName, cnSize, CN_FONT, 700);
      while (cnW > availWidth && cnSize > CN_MIN_FONT_SIZE) {
        cnSize -= 1;
        cnW = measureTextWidth(hospitalCnName, cnSize, CN_FONT, 700);
      }
      if (cnW <= 0) cnW = hospitalCnName.length * cnSize * 0.6;

      setCnActualFontSize(cnSize);

      // 英文院名：与中文等长（首末字两端对齐），字距不超过 0.2em
      if (hospitalEnName && hospitalEnName.length >= 2) {
        const enNativeW = measureTextWidth(hospitalEnName, enFontSize, EN_FONT, 600);
        const gapCount = hospitalEnName.length - 1;
        if (enNativeW > 0 && gapCount > 0) {
          const spacing = (cnW - enNativeW) / gapCount;
          const maxSpacing = enFontSize * EN_MAX_LETTER_SPACING_RATIO;
          setEnLetterSpacing(clampNumber(spacing, 0, maxSpacing));
        }
      }

      // 主标题英文：与中文标题等长
      if (titleEn && titleEn.length >= 2) {
        const titleCnW = measureTextWidth(titleCn, titleCnFontSize, CN_FONT, 700);
        const titleEnNativeW = measureTextWidth(titleEn, titleEnFontSize, TITLE_EN_FONT, 500);
        const gapCount = titleEn.length - 1;
        if (titleEnNativeW > 0 && gapCount > 0) {
          const spacing = (titleCnW - titleEnNativeW) / gapCount;
          const maxSpacing = titleEnFontSize * EN_MAX_LETTER_SPACING_RATIO;
          setTitleEnSpacing(clampNumber(spacing, 0, maxSpacing));
        }
      }

      setReady(true);
    };

    compute();

    if (document.fonts?.ready) {
      document.fonts.ready.then(compute).catch(() => {});
    }
  }, [hospitalCnName, hospitalEnName, titleCn, titleEn]);

  return (
    <div
      ref={wrapRef}
      className="consent-header"
      style={{
        textAlign: 'center',
        marginBottom: 12,
        paddingBottom: 10,
        borderBottom: '2px solid #334155',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          width: '100%',
          minWidth: 0,
        }}
      >
        <Image
          src={nailongEmblem}
          alt="院徽"
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            objectFit: 'cover',
            flexShrink: 0,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            style={{
              fontFamily: CN_FONT,
              fontSize: cnActualFontSize,
              fontWeight: 700,
              color: '#000',
              lineHeight: 1.25,
              letterSpacing: 'normal',
              whiteSpace: 'nowrap',
            }}
          >
            {hospitalCnName}
          </div>
          {hospitalEnName && (
            <div
              style={{
                fontFamily: EN_FONT,
                fontSize: enFontSize,
                fontWeight: 600,
                fontStyle: 'italic',
                color: '#334155',
                lineHeight: 1.3,
                marginTop: 2,
                letterSpacing: ready ? `${enLetterSpacing}px` : '0',
                whiteSpace: 'nowrap',
              }}
            >
              {hospitalEnName}
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 8 }}>
        <div
          style={{
            fontFamily: CN_FONT,
            fontSize: titleCnFontSize,
            fontWeight: 700,
            color: '#000',
            lineHeight: 1.3,
            whiteSpace: 'nowrap',
          }}
        >
          {titleCn}
        </div>
        {titleEn && (
          <div
            style={{
              fontFamily: TITLE_EN_FONT,
              fontSize: titleEnFontSize,
              fontWeight: 500,
              color: '#475569',
              letterSpacing: ready ? `${titleEnSpacing}px` : '0',
              lineHeight: 1.3,
              marginTop: 2,
              whiteSpace: 'nowrap',
              textTransform: 'uppercase',
            }}
          >
            {titleEn}
          </div>
        )}
      </div>
    </div>
  );
}

export default ConsentHeader;
