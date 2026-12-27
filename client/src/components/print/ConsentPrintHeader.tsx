/**
 * 知情同意书 / 打印文书的院名抬头（院徽 + 中文院名 + 英文院名）。
 *
 * 为什么需要它：早先用「固定 300px + 字符两端对齐」拼表头，中文院名 13 个字
 * 在 28~30px 字号下自然宽度约 390px，会溢出固定宽度；而英文只有 260px 左右，
 * 空格被拉开到 300px —— 结果就是「中文名比英文名长、整体不居中」。
 * 这里改为按中文字数算宽度（每字 = 字号 + 字间距），中英文都用同一宽度，
 * 中文自然撑满、英文两端对齐补满，所以两条永远等长；院徽绝对定位贴在院名左侧，
 * 院名本身相对纸面居中。
 */
import React from 'react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

export const CONSENT_NAME_FONT_PX = 30;
export const CONSENT_NAME_LETTER_SPACING_PX = 3;
export const CONSENT_EN_FONT_PX = 11;
export const CONSENT_EMBLEM_PX = 52;
export const CONSENT_EMBLEM_GAP_PX = 12;

export function consentHeaderWidth(hospitalName: string): number {
  const count = Array.from(hospitalName || '').length || 13;
  return count * (CONSENT_NAME_FONT_PX + CONSENT_NAME_LETTER_SPACING_PX);
}

interface ConsentPrintHeaderProps {
  hospitalName: string;
  hospitalEnName: string;
  emblemSize?: number;
}

export function ConsentPrintHeader({
  hospitalName,
  hospitalEnName,
  emblemSize = CONSENT_EMBLEM_PX,
}: ConsentPrintHeaderProps): React.ReactNode {
  const width = consentHeaderWidth(hospitalName);
  return (
    <div style={{ position: 'relative', width: '100%', textAlign: 'center' }}>
      <img
        src={nailongEmblem}
        alt="医院院徽"
        style={{
          position: 'absolute',
          top: 2,
          left: `calc(50% - ${width / 2 + CONSENT_EMBLEM_GAP_PX + emblemSize}px)`,
          width: emblemSize,
          height: emblemSize,
          borderRadius: '50%',
          objectFit: 'cover',
        }}
      />
      <div style={{ display: 'inline-block', width, textAlign: 'center' }}>
        <div
          style={{
            fontSize: CONSENT_NAME_FONT_PX,
            fontWeight: 700,
            letterSpacing: CONSENT_NAME_LETTER_SPACING_PX,
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            color: '#1a202c',
          }}
        >
          {hospitalName}
        </div>
        <div
          style={{
            display: 'block',
            width,
            marginTop: 5,
            fontSize: CONSENT_EN_FONT_PX,
            color: '#555',
            textAlign: 'justify',
            textAlignLast: 'justify',
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          {hospitalEnName}
        </div>
      </div>
    </div>
  );
}

/** 同一表头的 HTML 字符串版本，供 buildPrintHtml() 拼打印 / 导出 HTML 用。 */
export function buildConsentPrintHeaderHtml(
  hospitalName: string,
  hospitalEnName: string,
  emblemSrc: string,
  emblemSize = CONSENT_EMBLEM_PX,
): string {
  const width = consentHeaderWidth(hospitalName);
  return (
    `<div style="position:relative;width:100%;text-align:center;">` +
    `<img src="${emblemSrc}" alt="院徽" style="position:absolute;top:2px;left:calc(50% - ${width / 2 + CONSENT_EMBLEM_GAP_PX + emblemSize}px);width:${emblemSize}px;height:${emblemSize}px;border-radius:50%;object-fit:cover;" />` +
    `<div style="display:inline-block;width:${width}px;text-align:center;">` +
    `<div style="font-size:${CONSENT_NAME_FONT_PX}px;font-weight:bold;letter-spacing:${CONSENT_NAME_LETTER_SPACING_PX}px;line-height:1.2;white-space:nowrap;color:#1a202c;">${hospitalName}</div>` +
    `<div style="display:block;width:${width}px;margin-top:5px;font-size:${CONSENT_EN_FONT_PX}px;color:#555;text-align:justify;text-align-last:justify;font-family:Georgia,'Times New Roman',serif;">${hospitalEnName}</div>` +
    `</div></div>`
  );
}
