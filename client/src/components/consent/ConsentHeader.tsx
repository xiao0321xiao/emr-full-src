import React, { useEffect, useRef, useState } from 'react';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { Image } from '@client/src/components/ui/image';
import { HOSPITAL_EMBLEM_SIZE_RATIO } from '@client/src/utils/hospital-constants';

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
const MAX_CONTENT_WIDTH_PX = 680;
const CN_MIN_FONT_SIZE = 20;
const HOSPITAL_EN_MAX_LS_RATIO = 0.12; // 院名字距上限 0.12em
const TITLE_EN_MAX_LS_RATIO = 0.12;    // 主标题英文字距上限 0.12em

function clampNumber(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * 计算英文文本在指定字号+字距上限下与中文等宽所需的 letter-spacing 和 scaleX
 * - 若英文自然宽度 <= 中文宽度：先 letter-spacing 拉伸（不超上限），不够再 scaleX 补
 * - 若英文自然宽度 > 中文宽度：letter-spacing=0，scaleX 压缩到中文宽度
 */
function calcEnFit(
  cnText: string,
  enText: string,
  cnFontSize: number,
  enFontSize: number,
  cnFontWeight: number | string,
  enFontWeight: number | string,
  cnFontFamily: string,
  enFontFamily: string,
  maxLsRatio: number,
): { letterSpacing: number; scaleX: number } {
  if (!enText || enText.length < 2) return { letterSpacing: 0, scaleX: 1 };
  const cnWidth = measureTextWidth(cnText, cnFontSize, cnFontFamily, cnFontWeight);
  const enNativeWidth = measureTextWidth(enText, enFontSize, enFontFamily, enFontWeight);
  const gapCount = enText.length - 1;
  const maxLs = enFontSize * maxLsRatio;

  if (gapCount <= 0 || enNativeWidth <= 0 || cnWidth <= 0) {
    return { letterSpacing: 0, scaleX: 1 };
  }

  if (enNativeWidth > cnWidth) {
    // 英文太宽 → 压缩
    return { letterSpacing: 0, scaleX: cnWidth / enNativeWidth };
  }

  // 英文比中文窄 → letter-spacing 拉伸，不够再 scaleX 补
  const neededLs = (cnWidth - enNativeWidth) / gapCount;
  if (neededLs <= maxLs) {
    return { letterSpacing: Math.max(0, neededLs), scaleX: 1 };
  }
  const stretchedW = enNativeWidth + maxLs * gapCount;
  return { letterSpacing: maxLs, scaleX: cnWidth / stretchedW };
}

export function ConsentHeader({
  hospitalCnName,
  hospitalEnName,
  titleCn,
  titleEn,
}: ConsentHeaderProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  const cnFontSize = 22;         // 中文院名字号
  const titleCnFontSize = 22;    // 主标题中文 22px 粗体
  const titleEnFontSize = 10;    // 主标题英文 10px
  const enFontSize = 12;         // 英文院名字号

  const [cnActualFontSize, setCnActualFontSize] = useState(cnFontSize);
  const [hospitalEnLs, setHospitalEnLs] = useState(0);
  const [hospitalEnScale, setHospitalEnScale] = useState(1);
  const [titleEnLs, setTitleEnLs] = useState(0);
  const [titleEnScale, setTitleEnScale] = useState(1);

  // 院徽直径 = 中文院名行高 × 院徽尺寸比；行高 ≈ cnActualFontSize × 1.25
  const emblemSize = cnActualFontSize * 1.25 * HOSPITAL_EMBLEM_SIZE_RATIO;

  useEffect(() => {
    const compute = () => {
      let availWidth = MAX_CONTENT_WIDTH_PX - emblemSize - 12; // 院徽+间距
      if (wrapRef.current) {
        const w = wrapRef.current.getBoundingClientRect().width;
        if (w > 0 && w < availWidth + 200) {
          availWidth = w - emblemSize - 12;
        }
      }

      // 中文院名：不加 letter-spacing，超宽缩字号
      let cnSize = cnFontSize;
      let cnW = measureTextWidth(hospitalCnName, cnSize, CN_FONT, 700);
      while (cnW > availWidth && cnSize > CN_MIN_FONT_SIZE) {
        cnSize -= 1;
        cnW = measureTextWidth(hospitalCnName, cnSize, CN_FONT, 700);
      }
      if (cnW <= 0) cnW = hospitalCnName.length * cnSize * 0.6;

      setCnActualFontSize(cnSize);

      // 英文院名：与中文等宽；字距上限 0.12em；超出 scaleX 压缩
      if (hospitalEnName && hospitalEnName.length >= 2) {
        const fit = calcEnFit(
          hospitalCnName,
          hospitalEnName,
          cnSize,
          enFontSize,
          700,
          400,
          CN_FONT,
          EN_FONT,
          HOSPITAL_EN_MAX_LS_RATIO,
        );
        setHospitalEnLs(fit.letterSpacing);
        setHospitalEnScale(fit.scaleX);
      }

      // 主标题英文：与中文标题等宽；字距上限 0.12em；超出 scaleX 压缩
      if (titleEn && titleEn.length >= 2) {
        const fit = calcEnFit(
          titleCn,
          titleEn,
          titleCnFontSize,
          titleEnFontSize,
          700,
          400,
          CN_FONT,
          TITLE_EN_FONT,
          TITLE_EN_MAX_LS_RATIO,
        );
        setTitleEnLs(fit.letterSpacing);
        setTitleEnScale(fit.scaleX);
      }

      setReady(true);
    };

    compute();

    if (document.fonts?.ready) {
      document.fonts.ready.then(compute).catch(() => {});
    }
  }, [hospitalCnName, hospitalEnName, titleCn, titleEn, titleCnFontSize, titleEnFontSize, enFontSize, emblemSize]);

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
      {/* 院徽 + 中英文院名：垂直居中对齐 */}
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
          src={hospitalEmblem}
          alt="院徽"
          style={{
            width: emblemSize,
            height: emblemSize,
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
              letterSpacing: '0.1em',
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
                fontWeight: 'normal',
                fontStyle: 'normal',
                color: '#64748b',
                lineHeight: 1.3,
                marginTop: 2,
                whiteSpace: 'nowrap',
                letterSpacing: ready ? `${hospitalEnLs}px` : '0',
                display: 'inline-block',
                transform: ready ? `scaleX(${hospitalEnScale})` : 'none',
                transformOrigin: 'center',
              }}
            >
              {hospitalEnName}
            </div>
          )}
        </div>
      </div>

      {/* 文书标题 */}
      <div style={{ marginTop: 8 }}>
        <div
          style={{
            fontFamily: CN_FONT,
            fontSize: titleCnFontSize,
            fontWeight: 700,
            color: '#000',
            lineHeight: 1.3,
            letterSpacing: '0.1em',
            whiteSpace: 'nowrap',
          }}
        >
          {titleCn}
        </div>
        {titleEn && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              lineHeight: 0,
              marginTop: 2,
            }}
          >
            <div
              style={{
                fontFamily: TITLE_EN_FONT,
                fontSize: titleEnFontSize,
                fontWeight: 'normal',
                fontStyle: 'normal',
                color: '#64748b',
                letterSpacing: ready ? `${titleEnLs}px` : '0',
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
                textTransform: 'uppercase',
                display: 'inline-block',
                transform: ready ? `scaleX(${titleEnScale})` : 'none',
                transformOrigin: 'center',
              }}
            >
              {titleEn}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ConsentHeader;
