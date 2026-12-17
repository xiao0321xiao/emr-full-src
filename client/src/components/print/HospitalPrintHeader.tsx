import React from 'react';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

export interface HospitalHeaderProps {
  hospitalName?: string;
  hospitalEnName?: string;
  title: string;
  titleEn?: string;
  showDivider?: boolean;
  emblemUrl?: string;
}

const DEFAULT_NAME = '奶龙国奶蛙市第一人民医院';
const DEFAULT_EN = "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";

const EMBLEM_SIZE_MM = 14;
const NAME_BLOCK_WIDTH_MM = 52;
const GAP_MM = 3;
const CN_FONT_PT = 18;
const EN_FONT_PT = 9;
const CN_LETTER_SPACING = '2px';
const EN_LETTER_SPACING = '1.5px';
const TITLE_FONT_PT = 16;
const TITLE_EN_FONT_PT = 8;
const TITLE_LETTER_SPACING = '0.4em';

export function HospitalPrintHeader({
  hospitalName = DEFAULT_NAME,
  hospitalEnName = DEFAULT_EN,
  title,
  titleEn,
  showDivider = true,
}: HospitalHeaderProps) {
  const headerStyle: React.CSSProperties = {
    marginBottom: '3mm',
    position: 'relative',
    pageBreakAfter: 'avoid',
    breakAfter: 'avoid',
  };

  const topStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const emblemBlockStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: `${GAP_MM}mm`,
  };

  const emblemStyle: React.CSSProperties = {
    width: `${EMBLEM_SIZE_MM}mm`,
    height: `${EMBLEM_SIZE_MM}mm`,
    borderRadius: '50%',
    objectFit: 'cover',
    flexShrink: 0,
  };

  const namesStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'stretch',
    width: `${NAME_BLOCK_WIDTH_MM}mm`,
  };

  const cnStyle: React.CSSProperties = {
    fontFamily: '"SimHei", "黑体", "STHeiti", sans-serif',
    fontSize: `${CN_FONT_PT}pt`,
    fontWeight: 'bold',
    lineHeight: 1.2,
    letterSpacing: CN_LETTER_SPACING,
    textAlign: 'justify',
    textAlignLast: 'justify',
    width: '100%',
    color: '#000',
    whiteSpace: 'nowrap',
  };

  const enStyle: React.CSSProperties = {
    fontFamily: '"Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif',
    fontStyle: 'italic',
    fontSize: `${EN_FONT_PT}pt`,
    color: '#4a5568',
    lineHeight: 1.2,
    marginTop: '2px',
    letterSpacing: EN_LETTER_SPACING,
    textAlign: 'justify',
    textAlignLast: 'justify',
    paddingLeft: '2px',
    width: '100%',
    whiteSpace: 'nowrap',
  };

  const titleBlockStyle: React.CSSProperties = {
    textAlign: 'center',
    marginTop: '2mm',
  };

  const titleCnStyle: React.CSSProperties = {
    fontFamily: '"SimHei", "黑体", "STHeiti", sans-serif',
    fontSize: `${TITLE_FONT_PT}pt`,
    fontWeight: 'bold',
    letterSpacing: TITLE_LETTER_SPACING,
    textIndent: TITLE_LETTER_SPACING,
    lineHeight: 1.2,
    color: '#000',
  };

  const titleEnStyle: React.CSSProperties = {
    fontSize: `${TITLE_EN_FONT_PT}pt`,
    color: '#4a5568',
    letterSpacing: '1px',
    marginTop: '2px',
    lineHeight: 1.2,
    fontFamily: 'Georgia, "Times New Roman", serif',
  };

  const dividerStyle: React.CSSProperties = {
    height: '1.5px',
    background: '#2d3748',
    marginTop: '2mm',
    marginBottom: '2mm',
  };

  return (
    <div style={headerStyle}>
      <div style={topStyle}>
        <div style={emblemBlockStyle}>
          <Image src={nailongEmblem} alt="医院院徽" style={emblemStyle} placeholder="empty" className="!bg-transparent" />
          <div style={namesStyle}>
            <div style={cnStyle}>{hospitalName}</div>
            {hospitalEnName && <div style={enStyle}>{hospitalEnName}</div>}
          </div>
        </div>
      </div>
      <div style={titleBlockStyle}>
        <div style={titleCnStyle}>{title}</div>
        {titleEn && <div style={titleEnStyle}>{titleEn}</div>}
      </div>
      {showDivider && <div style={dividerStyle} />}
    </div>
  );
}

export function buildHospitalHeaderHtml(opts: HospitalHeaderProps & { emblemUrl: string }): string {
  const {
    hospitalName = DEFAULT_NAME,
    hospitalEnName = DEFAULT_EN,
    title,
    titleEn,
    showDivider = true,
    emblemUrl,
  } = opts;

  const dividerHtml = showDivider
    ? `<div style="height:1.5px;background:#2d3748;margin-top:2mm;margin-bottom:2mm;"></div>`
    : '';

  const titleEnHtml = titleEn
    ? `<div style="font-size:${TITLE_EN_FONT_PT}pt;color:#4a5568;letter-spacing:1px;margin-top:2px;line-height:1.2;font-family:Georgia,'Times New Roman',serif;">${titleEn}</div>`
    : '';

  return `
<div style="margin-bottom:3mm;position:relative;page-break-after:avoid;break-after:avoid;">
  <div style="display:flex;align-items:center;justify-content:center;">
    <div style="display:flex;align-items:center;justify-content:center;gap:${GAP_MM}mm;">
      <img src="${emblemUrl}" alt="医院院徽" style="width:${EMBLEM_SIZE_MM}mm;height:${EMBLEM_SIZE_MM}mm;border-radius:50%;object-fit:cover;flex-shrink:0;display:block;background:transparent;" />
      <div style="display:flex;flex-direction:column;justify-content:center;align-items:stretch;width:${NAME_BLOCK_WIDTH_MM}mm;">
        <div style="font-family:'SimHei','黑体','STHeiti',sans-serif;font-size:${CN_FONT_PT}pt;font-weight:bold;line-height:1.2;letter-spacing:${CN_LETTER_SPACING};text-align:justify;text-align-last:justify;width:100%;color:#000;white-space:nowrap;">${hospitalName}</div>
        <div style="font-family:'Palatino','Palatino Linotype',Georgia,'Times New Roman',serif;font-style:italic;font-size:${EN_FONT_PT}pt;color:#4a5568;line-height:1.2;margin-top:2px;letter-spacing:${EN_LETTER_SPACING};text-align:justify;text-align-last:justify;padding-left:2px;width:100%;white-space:nowrap;">${hospitalEnName}</div>
      </div>
    </div>
  </div>
  <div style="text-align:center;margin-top:2mm;">
    <div style="font-family:'SimHei','黑体','STHeiti',sans-serif;font-size:${TITLE_FONT_PT}pt;font-weight:bold;letter-spacing:${TITLE_LETTER_SPACING};text-indent:${TITLE_LETTER_SPACING};line-height:1.2;color:#000;">${title}</div>
    ${titleEnHtml}
  </div>
  ${dividerHtml}
</div>`;
}

export const HOSPITAL_HEADER_CSS = `
  .hospital-print-header { margin-bottom: 3mm; position: relative; page-break-after: avoid; break-after: avoid; }
  .hospital-print-header .header-top { display: flex; align-items: center; justify-content: center; }
  .hospital-print-header .emblem-block { display: flex; align-items: center; justify-content: center; gap: ${GAP_MM}mm; }
  .hospital-print-header .hospital-emblem { width: ${EMBLEM_SIZE_MM}mm; height: ${EMBLEM_SIZE_MM}mm; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .hospital-print-header .hospital-names { display: flex; flex-direction: column; justify-content: center; align-items: stretch; width: ${NAME_BLOCK_WIDTH_MM}mm; }
  .hospital-print-header .hospital-name-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: ${CN_FONT_PT}pt; font-weight: bold; line-height: 1.2; letter-spacing: ${CN_LETTER_SPACING}; text-align: justify; text-align-last: justify; width: 100%; color: #000; white-space: nowrap; }
  .hospital-print-header .hospital-name-en { font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; font-size: ${EN_FONT_PT}pt; color: #4a5568; line-height: 1.2; margin-top: 2px; letter-spacing: ${EN_LETTER_SPACING}; text-align: justify; text-align-last: justify; padding-left: 2px; width: 100%; white-space: nowrap; }
  .hospital-print-header .record-title-block { text-align: center; margin-top: 2mm; }
  .hospital-print-header .record-title-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: ${TITLE_FONT_PT}pt; font-weight: bold; letter-spacing: ${TITLE_LETTER_SPACING}; text-indent: ${TITLE_LETTER_SPACING}; line-height: 1.2; color: #000; }
  .hospital-print-header .record-title-en { font-size: ${TITLE_EN_FONT_PT}pt; color: #4a5568; letter-spacing: 1px; margin-top: 2px; line-height: 1.2; font-family: Georgia, "Times New Roman", serif; }
  .hospital-print-header .header-divider { height: 1.5px; background: #2d3748; margin-top: 2mm; margin-bottom: 2mm; }
`;

export default HospitalPrintHeader;
