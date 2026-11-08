import React from 'react';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import {
  buildPrintHeaderHtml,
  PRINT_HEADER_CSS,
} from '@client/src/utils/print-header';

export interface PrintHeaderProps {
  showEmblem?: boolean;
  hospitalName?: string;
  hospitalEnName?: string;
  /** @deprecated 请使用 hospitalEnName */
  hospitalEn?: string;
  title?: string;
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

export function PrintDocumentHeader({
  showEmblem = true,
  hospitalName = HOSPITAL_CN_NAME,
  hospitalEnName,
  hospitalEn,
  title,
  emblemSize,
  cnFontSize,
  enFontSize,
  titleFontSize,
  cnLetterSpacing,
  showDivider = true,
  dividerWidth = '1px',
  titleLetterSpacing,
  rightContent,
  subtitleContent,
  cnFontFamily,
  enFontFamily,
  titleFontFamily,
  titleEn,
  titleEnFontSize,
  className = '',
  titleMarginBottom,
  titleMarginTop,
  info,
}: PrintHeaderProps) {
  const resolvedHospitalEn = hospitalEnName ?? hospitalEn ?? HOSPITAL_EN_NAME;

  const rightContentHtml = rightContent
    ? `<div class="print-header-right">${String(rightContent)}</div>`
    : '';

  const html = buildPrintHeaderHtml({
    emblemUrl: showEmblem ? (hospitalEmblem as string) : '',
    hospitalName,
    hospitalEn: resolvedHospitalEn,
    title: title ?? '',
    titleEn: titleEn ?? '',
    emblemSize,
    cnFontSize,
    enFontSize,
    titleFontSize,
    cnLetterSpacing,
    titleLetterSpacing,
    showDivider: showDivider && !info,
    dividerWidth,
    titleEnFontSize,
    rightContentHtml,
    cnFontFamily,
    enFontFamily,
    titleFontFamily,
    titleMarginBottom,
    titleMarginTop,
    autoLetterSpacing: true,
  });

  return (
    <div className={className} style={{ marginBottom: 12 }}>
      <style>{PRINT_HEADER_CSS}</style>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {subtitleContent && (
        <div style={{ marginTop: 4, fontSize: 13, textAlign: 'center' }}>
          {subtitleContent}
        </div>
      )}
      {info && (
        <>
          {!showDivider && (
            <div
              style={{
                borderBottom: `${dividerWidth} solid #000`,
                marginTop: 6,
                marginBottom: 8,
              }}
            />
          )}
          {info}
        </>
      )}
    </div>
  );
}

export default PrintDocumentHeader;
