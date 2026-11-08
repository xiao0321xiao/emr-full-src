import React from 'react';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import {
  buildPrintHeaderHtml,
  PRINT_HEADER_CSS,
} from '@client/src/utils/print-header';
import {
  HOSPITAL_CN_NAME,
  HOSPITAL_EN_NAME,
} from '@client/src/utils/hospital-constants';

export interface DocHeaderProps {
  title: string;
  titleEn?: string;
  showDivider?: boolean;
  dividerWidth?: string;
  titleRight?: React.ReactNode;
  emblemUrl?: string;
  hospitalName?: string;
  hospitalEn?: string;
}

export const DocHeader: React.FC<DocHeaderProps> = ({
  title,
  titleEn,
  showDivider = false,
  dividerWidth = '1px',
  titleRight,
  emblemUrl,
  hospitalName = HOSPITAL_CN_NAME,
  hospitalEn = HOSPITAL_EN_NAME,
}) => {
  const titleRightHtml = titleRight
    ? `<div class="print-title-right">${String(titleRight)}</div>`
    : '';

  const html = buildPrintHeaderHtml({
    emblemUrl: emblemUrl || (hospitalEmblem as string),
    hospitalName,
    hospitalEn,
    title,
    titleEn,
    showDivider,
    dividerWidth,
    titleRightHtml,
    autoLetterSpacing: true,
  });

  return (
    <>
      <style>{PRINT_HEADER_CSS}</style>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
};

export default DocHeader;
