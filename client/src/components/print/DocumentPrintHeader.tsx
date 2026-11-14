import React, { useEffect, useRef, useState } from 'react';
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

const HEADER_WIDTH_PX = 642.844;
const DIVIDER_WIDTH_PX = 642.844;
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

  const cnTitleRef = useRef<HTMLDivElement>(null);
  const enTitleRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLDivElement>(null);
  const [enScale, setEnScale] = useState<number | null>(null);
  const [emblemHeight, setEmblemHeight] = useState<number>(EMBLEM_SIZE_PX);

  useEffect(() => {
    if (!titleEn || !cnTitleRef.current || !enTitleRef.current) return;
    const cnW = cnTitleRef.current.getBoundingClientRect().width;
    const enW = enTitleRef.current.getBoundingClientRect().width;
    if (cnW > 0 && enW > 0 && enW > cnW) {
      setEnScale(cnW / enW);
    } else {
      setEnScale(1);
    }
  }, [title, titleEn]);

  useEffect(() => {
    if (!namesRef.current) return;
    const h = namesRef.current.getBoundingClientRect().height;
    if (h > 0) setEmblemHeight(h);
  }, [hospitalName, hospitalEnName]);

  return (
    <div className={cls} style={{ width: `${HEADER_WIDTH_PX}px` }}>
      <div className="doc-header-row">
        <Image
          src={emblemSrc}
          alt="医院院徽"
          className="doc-hospital-emblem"
          placeholder="empty"
          style={{
            height: `${emblemHeight}px`,
            width: `${emblemHeight}px`,
            flexShrink: 0,
            objectFit: 'contain',
            display: 'block',
          }}
        />
        <div ref={namesRef} className="doc-hospital-names">
          <div className="doc-hospital-name-cn">
            {cnChars.map((ch: string, i: number) => (
              <span key={i}>{ch}</span>
            ))}
          </div>
          {hospitalEnName && (
            <div className="doc-hospital-name-en">
              {enWords.map((w: string, i: number) => (
                <span key={i}>{w}</span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="doc-record-title-wrap">
        <div ref={cnTitleRef} className="doc-record-title">{title}</div>
        {titleEn && (
          <div
            ref={enTitleRef}
            className="doc-record-title-en"
            style={{
              transform: enScale !== null && enScale < 1 ? `scaleX(${enScale})` : undefined,
              transformOrigin: 'center top',
            }}
          >
            {titleEn}
          </div>
        )}
      </div>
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

  const titleCnHtml = title;
  const titleEnHtml = titleEn
    ? `<div class="doc-record-title-en" data-role="en-title">${titleEn}</div>`
    : '';

  const autoScaleScript = titleEn
    ? `<script>
(function(){
  function tryFit(){
    var header = document.currentScript ? document.currentScript.parentElement : document.querySelector('.doc-print-header');
    if(!header) return;
    var cnEl = header.querySelector('.doc-record-title');
    var enEl = header.querySelector('[data-role="en-title"]');
    if(!cnEl || !enEl) return;
    var cw = cnEl.getBoundingClientRect().width;
    var ew = enEl.getBoundingClientRect().width;
    if(cw > 0 && ew > 0 && ew > cw){
      enEl.style.transform = 'scaleX(' + (cw / ew) + ')';
      enEl.style.transformOrigin = 'center top';
    }
  }
  if(document.readyState === 'complete'){
    tryFit();
  } else {
    window.addEventListener('load', tryFit);
  }
})();
<\/script>`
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
  <div class="doc-record-title-wrap">
    <div class="doc-record-title" data-role="cn-title">${titleCnHtml}</div>
    ${titleEnHtml}
  </div>
  ${autoScaleScript}
</div>`;
}

export const DOCUMENT_HEADER_CSS = `
.doc-print-header { width: ${HEADER_WIDTH_PX}px; margin: 0 auto 16px; padding-bottom: 12px; page-break-after: avoid; break-after: avoid; position: relative; }
.doc-print-header.with-divider::after { content: ''; position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: ${DIVIDER_WIDTH_PX}px; height: 2px; background: #1f2937; display: block; }
.doc-print-header.no-divider::after { display: none; }
.doc-print-header .doc-header-row { display: flex; align-items: center; justify-content: flex-start; gap: ${EMBLEM_GAP_PX}px; margin-bottom: 4px; }
.doc-print-header .doc-hospital-emblem { width: ${EMBLEM_SIZE_PX}px; height: ${EMBLEM_SIZE_PX}px; border-radius: 50%; object-fit: cover; flex-shrink: 0; display: block; background: transparent; }
.doc-print-header .doc-hospital-names { display: flex; flex-direction: column; justify-content: center; flex: 1 1 auto; min-width: 0; gap: 4px; }
.doc-print-header .doc-hospital-name-cn { display: flex; justify-content: space-between; align-items: center; font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 22pt; font-weight: bold; color: #000; line-height: 1.2; width: 100%; }
.doc-print-header .doc-hospital-name-cn > span { display: inline-block; text-align: center; flex: 0 0 auto; }
.doc-print-header .doc-hospital-name-en { display: flex; justify-content: space-between; align-items: center; font-size: 10pt; color: #000; font-family: Georgia, serif; line-height: 1.2; width: 100%; }
.doc-print-header .doc-hospital-name-en > span { display: inline-block; flex: 0 0 auto; }
.doc-print-header .doc-record-title-wrap { display: flex; flex-direction: column; align-items: center; margin-top: 6px; }
.doc-print-header .doc-record-title { display: inline-block; font-size: 16pt; font-weight: bold; color: #000; font-family: "SimHei", "黑体", "STHeiti", sans-serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
.doc-print-header .doc-record-title-en { display: block; font-size: 10pt; color: #000; margin-top: 4px; font-family: Georgia, serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
`;

export default DocumentPrintHeader;
