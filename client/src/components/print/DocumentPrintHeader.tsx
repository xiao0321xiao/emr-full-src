import React from 'react';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import './document-print-header.css';

export interface DocumentPrintHeaderProps {
  hospitalName?: string;
  hospitalEnName?: string;
  title: string;
  titleEn?: string;
  showDivider?: boolean;
  emblemUrl?: string;
  className?: string;
}

const DEFAULT_NAME = '奶龙国第一人民医院';
const DEFAULT_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

export function DocumentPrintHeader({
  hospitalName = DEFAULT_NAME,
  hospitalEnName = DEFAULT_EN,
  title,
  titleEn,
  showDivider = true,
  emblemUrl,
  className = '',
}: DocumentPrintHeaderProps): React.ReactNode {
  const cls = 'doc-print-header ' + className;
  const emblemSrc = emblemUrl || nailongEmblem;

  return (
    <div className={cls}>
      <div className="header-top">
        <div className="emblem-block">
          <Image
            src={emblemSrc}
            alt="医院院徽"
            className="hospital-emblem"
            placeholder="empty"
          />
          <div className="hospital-names">
            <div className="hospital-name-cn">{hospitalName}</div>
            {hospitalEnName && (
              <div className="hospital-name-en">{hospitalEnName}</div>
            )}
          </div>
        </div>
      </div>
      <div className="record-title-block">
        <div className="record-title-cn">{title}</div>
        {titleEn && <div className="record-title-en">{titleEn}</div>}
      </div>
      {showDivider && <div className="header-divider" />}
    </div>
  );
}

export function buildDocumentHeaderHtml(
  opts: DocumentPrintHeaderProps & { emblemUrl: string },
): string {
  const {
    hospitalName = DEFAULT_NAME,
    hospitalEnName = DEFAULT_EN,
    title,
    titleEn,
    showDivider = true,
    emblemUrl,
    className = '',
  } = opts;

  const cls = 'doc-print-header ' + className;

  const titleEnHtml = titleEn
    ? `<div class="record-title-en">${titleEn}</div>`
    : '';

  const dividerHtml = showDivider
    ? `<div class="header-divider"></div>`
    : '';

  return `
<div class="${cls}">
  <div class="header-top">
    <div class="emblem-block">
      <img src="${emblemUrl}" alt="医院院徽" class="hospital-emblem" style="display:block;background:transparent;" />
      <div class="hospital-names">
        <div class="hospital-name-cn">${hospitalName}</div>
        ${hospitalEnName ? `<div class="hospital-name-en">${hospitalEnName}</div>` : ''}
      </div>
    </div>
  </div>
  <div class="record-title-block">
    <div class="record-title-cn">${title}</div>
    ${titleEnHtml}
  </div>
  ${dividerHtml}
</div>`;
}

export const DOCUMENT_HEADER_CSS = `
.doc-print-header { page-break-after: avoid; break-after: avoid; margin-bottom: 3mm; position: relative; }
.doc-print-header .header-top { display: flex; align-items: center; justify-content: center; }
.doc-print-header .emblem-block { display: flex; align-items: center; justify-content: center; gap: 3mm; }
.doc-print-header .hospital-emblem { width: 14mm; height: 14mm; border-radius: 50%; object-fit: cover; flex-shrink: 0; display: block; background: transparent; }
.doc-print-header .hospital-names { display: flex; flex-direction: column; justify-content: center; align-items: stretch; width: 52mm; }
.doc-print-header .hospital-name-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 18pt; font-weight: bold; line-height: 1.2; letter-spacing: 2px; text-align: justify; text-align-last: justify; width: 100%; color: #000; }
.doc-print-header .hospital-name-en { font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; font-size: 9pt; color: #4a5568; line-height: 1.2; margin-top: 2px; letter-spacing: 1.5px; text-align: justify; text-align-last: justify; padding-left: 2px; width: 100%; }
.doc-print-header .record-title-block { text-align: center; margin-top: 2mm; }
.doc-print-header .record-title-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 16pt; font-weight: bold; letter-spacing: 0.4em; text-indent: 0.4em; line-height: 1.2; color: #000; }
.doc-print-header .record-title-en { font-size: 8pt; color: #4a5568; letter-spacing: 1px; margin-top: 2px; line-height: 1.2; font-family: Georgia, "Times New Roman", serif; }
.doc-print-header .header-divider { height: 1.5px; background: #2d3748; margin-top: 2mm; margin-bottom: 2mm; }
`;

export default DocumentPrintHeader;
