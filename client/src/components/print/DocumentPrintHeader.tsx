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

const HEADER_WIDTH_PX = 510.16;
const EMBLEM_SIZE_PX = 64;
const EMBLEM_GAP_PX = 12;

function splitCnChars(text: string): string[] {
  const chars: string[] = [];
  for (const ch of text) {
    chars.push(ch);
  }
  return chars;
}

function splitEnWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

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
  const cnChars = splitCnChars(hospitalName);
  const enWords = splitEnWords(hospitalEnName);

  return (
    <div className={cls} style={{ width: `${HEADER_WIDTH_PX}px` }}>
      <div className="doc-header-row">
        <Image
          src={emblemSrc}
          alt="医院院徽"
          className="doc-hospital-emblem"
          placeholder="empty"
          style={{ width: `${EMBLEM_SIZE_PX}px`, height: `${EMBLEM_SIZE_PX}px` }}
        />
        <div className="doc-hospital-names">
          <div className="doc-hospital-name-cn">
            {cnChars.map((ch: string, i: number) => (
              <span key={i}>{ch}</span>
            ))}
          </div>
          {hospitalEnName && (
            <div className="doc-hospital-name-en">
              {enWords.map((word: string, i: number) => (
                <span key={i}>{word}</span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="doc-record-title">
            {splitCnChars(title).map((ch: string, i: number) => (
              <span key={i}>{ch}</span>
            ))}
          </div>
          {titleEn && (
            <div className="doc-record-title-en">
              {splitEnWords(titleEn).map((word: string, i: number) => (
                <span key={i}>{word}</span>
              ))}
            </div>
          )}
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
  const cnChars = splitCnChars(hospitalName);
  const enWords = splitEnWords(hospitalEnName);

  const cnSpansHtml = cnChars
    .map((ch: string) => `<span>${ch}</span>`)
    .join('');
  const enSpansHtml = enWords
    .map((word: string) => `<span>${word}</span>`)
    .join('');

  const titleCnHtml = splitCnChars(title)
    .map((ch: string) => `<span>${ch}</span>`)
    .join('');
  const titleEnHtml = titleEn
    ? `<div class="doc-record-title-en">${splitEnWords(titleEn).map((w: string) => `<span>${w}</span>`).join('')}</div>`
    : '';

  return `
<div class="${cls}" style="width:${HEADER_WIDTH_PX}px;">
  <div class="doc-header-row">
    <img src="${emblemUrl}" alt="医院院徽" class="doc-hospital-emblem" style="width:${EMBLEM_SIZE_PX}px;height:${EMBLEM_SIZE_PX}px;display:block;background:transparent;object-fit:cover;border-radius:50%;flex-shrink:0;" />
    <div class="doc-hospital-names">
      <div class="doc-hospital-name-cn">${cnSpansHtml}</div>
      ${hospitalEnName ? `<div class="doc-hospital-name-en">${enSpansHtml}</div>` : ''}
    </div>
  </div>
  <div class="doc-record-title">${titleCnHtml}</div>
  ${titleEnHtml}
</div>`;
}

export const DOCUMENT_HEADER_CSS = `
.doc-print-header { width: ${HEADER_WIDTH_PX}px; margin: 0 auto 16px; padding-bottom: 12px; page-break-after: avoid; break-after: avoid; }
.doc-print-header.with-divider { border-bottom: 2px solid #1f2937; }
.doc-print-header.no-divider { border-bottom: none; }
.doc-print-header .doc-header-row { display: flex; align-items: center; justify-content: flex-start; gap: ${EMBLEM_GAP_PX}px; margin-bottom: 4px; }
.doc-print-header .doc-hospital-emblem { width: ${EMBLEM_SIZE_PX}px; height: ${EMBLEM_SIZE_PX}px; border-radius: 50%; object-fit: cover; flex-shrink: 0; display: block; background: transparent; }
.doc-print-header .doc-hospital-names { display: flex; flex-direction: column; justify-content: center; flex: 1 1 auto; min-width: 0; gap: 4px; }
.doc-print-header .doc-hospital-name-cn { display: flex; justify-content: space-between; align-items: center; font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 22pt; font-weight: bold; color: #000; line-height: 1.2; width: 100%; }
.doc-print-header .doc-hospital-name-cn > span { display: inline-block; text-align: center; flex: 0 0 auto; }
.doc-print-header .doc-hospital-name-en { display: flex; justify-content: space-between; align-items: center; font-size: 10pt; color: #000; font-family: Georgia, serif; line-height: 1.2; width: 100%; }
.doc-print-header .doc-hospital-name-en > span { display: inline-block; flex: 0 0 auto; }
.doc-print-header .doc-record-title { display: flex; justify-content: space-between; align-items: center; font-size: 16pt; font-weight: bold; color: #000; margin-top: 6px; font-family: "SimHei", "黑体", "STHeiti", sans-serif; width: 100%; line-height: 1.3; }
.doc-print-header .doc-record-title > span { display: inline-block; text-align: center; flex: 0 0 auto; }
.doc-print-header .doc-record-title-en { display: flex; justify-content: space-between; align-items: center; font-size: 10pt; color: #000; margin-top: 4px; font-family: Georgia, serif; width: 100%; line-height: 1.3; }
.doc-print-header .doc-record-title-en > span { display: inline-block; flex: 0 0 auto; }
`;

export default DocumentPrintHeader;
