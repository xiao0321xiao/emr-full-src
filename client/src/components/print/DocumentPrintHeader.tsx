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
  const cls = 'doc-print-header' + (showDivider ? ' with-divider' : ' no-divider') + ' ' + className;
  const emblemSrc = emblemUrl || nailongEmblem;

  return (
    <div className={cls}>
      <div className="doc-header-row">
        <Image
          src={emblemSrc}
          alt="医院院徽"
          className="doc-hospital-emblem"
          placeholder="empty"
        />
        <div className="doc-hospital-names">
          <div className="doc-hospital-name-cn">{hospitalName}</div>
          {hospitalEnName && (
            <div className="doc-hospital-name-en">{hospitalEnName}</div>
          )}
        </div>
      </div>
      <div className="doc-record-title">{title}</div>
      {titleEn && <div className="doc-record-title-en">{titleEn}</div>}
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

  const cls = 'doc-print-header' + (showDivider ? ' with-divider' : ' no-divider') + ' ' + className;

  const titleEnHtml = titleEn
    ? `<div class="doc-record-title-en">${titleEn}</div>`
    : '';

  return `
<div class="${cls}">
  <div class="doc-header-row">
    <img src="${emblemUrl}" alt="医院院徽" class="doc-hospital-emblem" style="display:block;background:transparent;" />
    <div class="doc-hospital-names">
      <div class="doc-hospital-name-cn">${hospitalName}</div>
      ${hospitalEnName ? `<div class="doc-hospital-name-en">${hospitalEnName}</div>` : ''}
    </div>
  </div>
  <div class="doc-record-title">${title}</div>
  ${titleEnHtml}
</div>`;
}

export const DOCUMENT_HEADER_CSS = `
.doc-print-header { text-align: center; margin-bottom: 16px; padding-bottom: 12px; page-break-after: avoid; break-after: avoid; }
.doc-print-header.with-divider { border-bottom: 2px solid #1f2937; }
.doc-print-header.no-divider { border-bottom: none; }
.doc-print-header .doc-header-row { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 4px; }
.doc-print-header .doc-hospital-emblem { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; flex-shrink: 0; display: block; background: transparent; }
.doc-print-header .doc-hospital-names { display: flex; flex-direction: column; align-items: center; }
.doc-print-header .doc-hospital-name-cn { font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 22pt; font-weight: bold; color: #000; line-height: 1.2; width: 100%; text-align: justify; text-align-last: justify; letter-spacing: 0.45em; padding-left: 0.225em; }
.doc-print-header .doc-hospital-name-en { font-size: 10pt; color: #000; letter-spacing: 0.08em; font-family: Georgia, serif; margin-top: 4px; line-height: 1.2; width: 100%; text-align: center; white-space: nowrap; }
.doc-print-header .doc-record-title { text-align: center; font-size: 16pt; font-weight: bold; letter-spacing: 0.3em; color: #000; margin-top: 6px; font-family: "SimHei", "黑体", "STHeiti", sans-serif; }
.doc-print-header .doc-record-title-en { text-align: center; font-size: 10pt; letter-spacing: 0.2em; color: #000; margin-top: 4px; font-family: Georgia, serif; }
`;

export default DocumentPrintHeader;
