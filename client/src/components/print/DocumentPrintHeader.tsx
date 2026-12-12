import React, { useRef, useState, useEffect } from 'react';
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
  emblemMode?: 'fixed' | 'measure';
  nameRowScale?: number;
}

const DEFAULT_NAME = '奶龙国第一人民医院';
const DEFAULT_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

export const HEADER_WIDTH_PX = 642.844;
export const DIVIDER_WIDTH_PX = '100%';
const EMBLEM_DEFAULT_PX = 64;
const EMBLEM_GAP_PX = 8;
const HOSPITAL_NAME_WIDTH_PX = 330;

function splitCnChars(text: string): string[] {
  const chars: string[] = [];
  for (const ch of text) {
    chars.push(ch);
  }
  return chars;
}

export function DocumentPrintHeader({
  hospitalName = DEFAULT_NAME,
  hospitalEnName = DEFAULT_EN,
  title,
  titleEn,
  showDivider = true,
  emblemUrl,
  className = '',
  emblemMode = 'fixed',
  nameRowScale = 1,
}: DocumentPrintHeaderProps): React.ReactNode {
  const cls = 'doc-print-header ' + className;
  const emblemSrc = emblemUrl || nailongEmblem;
  const cnChars = splitCnChars(hospitalName);

  const cnNameRef = useRef<HTMLDivElement>(null);
  const enNameRef = useRef<HTMLDivElement>(null);
  const cnTitleRef = useRef<HTMLDivElement>(null);
  const enTitleRef = useRef<HTMLDivElement>(null);

  const [, setNameScaleX] = useState<number>(1);
  const [titleScaleX, setTitleScaleX] = useState<number>(1);

  // 测量中文院名与英文院名宽度，将英文院名 scaleX 到与中文等宽
  useEffect(() => {
    if (!cnNameRef.current || !enNameRef.current) return;
    const cnW = cnNameRef.current.getBoundingClientRect().width;
    const enW = enNameRef.current.getBoundingClientRect().width;
    if (cnW > 0 && enW > 0 && enW !== cnW) {
      setNameScaleX(cnW / enW);
    }
  }, [hospitalName, hospitalEnName]);

  // 测量中文标题与英文标题宽度，将英文标题 scaleX 到与中文等宽
  useEffect(() => {
    if (!cnTitleRef.current || !enTitleRef.current) return;
    const cnW = cnTitleRef.current.getBoundingClientRect().width;
    const enW = enTitleRef.current.getBoundingClientRect().width;
    if (cnW > 0 && enW > 0 && enW !== cnW) {
      setTitleScaleX(cnW / enW);
    }
  }, [title, titleEn]);

  const containerCls = cls + ' is-ready';

  return (
    <div className={containerCls} style={{ width: '100%' }}>
      <div className="doc-header-row-wrap">
        <div className="doc-header-row" data-role="header-row">
          <span className="doc-emblem-wrap" data-role="emblem-wrap">
              <Image
                src={emblemSrc}
                alt="医院院徽"
                className="doc-hospital-emblem print-emblem-visible"
                placeholder="empty"
                style={{
                  width: EMBLEM_DEFAULT_PX,
                  height: EMBLEM_DEFAULT_PX,
                  objectFit: 'contain',
                  flexShrink: 0,
                  display: 'block',
                  visibility: 'visible',
                  opacity: 1,
                  printColorAdjust: 'exact',
                  WebkitPrintColorAdjust: 'exact',
                }}
              />
            </span>
          <div
            className="doc-hospital-names"
            data-role="hospital-names"
          >
            <div ref={cnNameRef} className="doc-hospital-name-cn" data-role="cn-name">
              {cnChars.map((ch: string, i: number) => (
                <span key={i}>{ch}</span>
              ))}
            </div>
            {hospitalEnName && (
              <div
                ref={enNameRef}
                className="doc-hospital-name-en"
                data-role="en-name"
                style={{
                  display: 'flex',
                  width: `${HOSPITAL_NAME_WIDTH_PX}px`,
                  justifyContent: 'space-between',
                  transform: 'none',
                }}
              >
                {splitCnChars(hospitalEnName).map((ch: string, i: number) => (
                  <span key={i} style={{ display: 'inline-block' }}>
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="doc-record-title-wrap">
        <div ref={cnTitleRef} className="doc-record-title" data-role="cn-title">
          {title}
        </div>
        {titleEn && (
          <div
            ref={enTitleRef}
            className="doc-record-title-en"
            data-role="en-title"
            style={{ transform: `scaleX(${titleScaleX})` }}
          >
            {titleEn}
          </div>
        )}
      </div>
      {showDivider && (
        <div
          className="doc-header-divider"
          style={{
            width: '100%',
            height: 2,
            margin: '12px 0 0',
            background: '#1f2937',
            display: 'block',
          }}
        />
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
    emblemMode = 'fixed',
    nameRowScale = 1,
  } = opts;

  const cls = 'doc-print-header ' + className;
  const cnChars = splitCnChars(hospitalName);

  const cnSpansHtml = cnChars
    .map((ch: string) => `<span>${ch}</span>`)
    .join('');
  const enSpansHtml = splitCnChars(hospitalEnName ?? '')
    .map((ch: string) => `<span style="display:inline-block">${ch === ' ' ? '&nbsp;' : ch}</span>`)
    .join('');

  const titleEnHtml = titleEn
    ? `<div class="doc-record-title-en" data-role="en-title">${titleEn}</div>`
    : '';

  return `
<div class="${cls} is-ready" style="width:100%;display:block;visibility:visible;opacity:1;" data-emblem-mode="${emblemMode}" data-name-row-scale="${nameRowScale}" data-measured="true">
  <div class="doc-header-row-wrap" data-role="header-row-wrap">
    <div class="doc-header-row" data-role="header-row">
      <span class="doc-emblem-wrap" data-role="emblem-wrap" role="img" aria-label="医院院徽" style="width:${EMBLEM_DEFAULT_PX}px;height:${EMBLEM_DEFAULT_PX}px;flex:0 0 ${EMBLEM_DEFAULT_PX}px;background-image:url('${emblemUrl}');background-repeat:no-repeat;background-position:center center;background-size:contain;display:block !important;visibility:visible !important;opacity:1 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></span>
      <div class="doc-hospital-names" data-role="hospital-names">
        <div class="doc-hospital-name-cn" data-role="cn-name">${cnSpansHtml}</div>
        ${hospitalEnName ? `<div class="doc-hospital-name-en" data-role="en-name" style="display:flex;width:${HOSPITAL_NAME_WIDTH_PX}px;justify-content:space-between;transform:none;">${enSpansHtml}</div>` : ''}
      </div>
    </div>
  </div>
  <div class="doc-record-title-wrap">
    <div class="doc-record-title" data-role="cn-title">${title}</div>
    ${titleEnHtml}
  </div>
  ${showDivider ? `<div class="doc-header-divider" style="width:100%;height:2px;margin:12px 0 0;background:#1f2937;display:block;"></div>` : ''}
</div>`;
}

export const DOCUMENT_HEADER_CSS = `
.doc-print-header { width: 100%; margin: 0 0 16px; page-break-after: avoid; break-after: avoid; box-sizing: border-box; transition: none !important; }
.doc-print-header .doc-header-divider { display: block; height: 2px; background: #1f2937; margin: 12px 0 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.doc-print-header .doc-header-row-wrap { width: 100%; display: flex; justify-content: center; overflow: visible; visibility: visible; opacity: 1; transition: none !important; }
.doc-print-header .doc-header-row { display: flex; align-items: center; justify-content: center; gap: ${EMBLEM_GAP_PX}px; margin-bottom: 4px; transition: none !important; }
.doc-print-header .doc-emblem-wrap { flex-shrink: 0; display: flex; align-items: center; overflow: visible; visibility: visible; opacity: 1; transition: none !important; filter: none; }
.doc-print-header .doc-hospital-emblem { width: ${EMBLEM_DEFAULT_PX}px; height: ${EMBLEM_DEFAULT_PX}px; max-width: none !important; border-radius: 50%; object-fit: contain; flex-shrink: 0; display: block; background: transparent; transition: none !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.doc-print-header .print-emblem-visible { display: block !important; visibility: visible !important; opacity: 1 !important; }
@media print {
  .doc-print-header .doc-emblem-wrap { display: flex !important; align-items: center !important; visibility: visible !important; opacity: 1 !important; overflow: visible !important; }
  .doc-print-header .doc-hospital-emblem { display: block !important; visibility: visible !important; opacity: 1 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .doc-print-header .print-emblem-visible { display: block !important; visibility: visible !important; opacity: 1 !important; }
}
.doc-print-header .doc-hospital-names { display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 4px; flex: 0 0 auto; min-width: 0; width: ${HOSPITAL_NAME_WIDTH_PX}px; transition: none !important; }
.doc-print-header .doc-hospital-name-cn { display: flex; justify-content: space-between; align-items: center; font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 32px; font-weight: 700; color: #000; line-height: 1.2; letter-spacing: normal; white-space: nowrap; width: ${HOSPITAL_NAME_WIDTH_PX}px; transition: none !important; }
.doc-print-header .doc-hospital-name-cn > span { display: inline-block; flex: 0 0 auto; }
.doc-print-header .doc-hospital-name-en { display: block; width: ${HOSPITAL_NAME_WIDTH_PX}px; max-width: ${HOSPITAL_NAME_WIDTH_PX}px; margin: 0 auto; text-align: center; font-size: 11pt; color: #000; font-family: Georgia, serif; line-height: 1.2; white-space: nowrap; letter-spacing: 0; transform-origin: center center; transition: none !important; }
.doc-print-header .doc-record-title-wrap { display: flex; flex-direction: column; align-items: center; margin-top: 6px; }
.doc-print-header .doc-record-title { display: inline-block; font-size: 16pt; font-weight: bold; color: #000; font-family: "SimHei", "黑体", "STHeiti", sans-serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
.doc-print-header .doc-record-title-en { display: block; font-size: 8pt; color: #000; margin-top: 4px; font-family: Georgia, serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; transform-origin: center top; }
`;

export default DocumentPrintHeader;
