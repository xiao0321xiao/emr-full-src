import React, { useLayoutEffect, useRef, useState } from 'react';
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
export const DIVIDER_WIDTH_PX = 642.844;
const EMBLEM_DEFAULT_PX = 64;
const EMBLEM_GAP_PX = 12;

function splitCnChars(text: string): string[] {
  const chars: string[] = [];
  for (const ch of text) {
    chars.push(ch);
  }
  return chars;
}

interface HeaderMeasureResult {
  emblemSize: number;
  enNameScale: number;
  enTitleScale: number;
  rowHeight: number;
  cnWidth: number;
  enWidth: number;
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
  const cls = 'doc-print-header' + (showDivider ? ' with-divider' : ' no-divider') + ' ' + className;
  const emblemSrc = emblemUrl || nailongEmblem;
  const cnChars = splitCnChars(hospitalName);

  const headerRowRef = useRef<HTMLDivElement>(null);
  const namesContainerRef = useRef<HTMLDivElement>(null);
  const cnNameRef = useRef<HTMLDivElement>(null);
  const enNameRef = useRef<HTMLDivElement>(null);
  const cnTitleRef = useRef<HTMLDivElement>(null);
  const enTitleRef = useRef<HTMLDivElement>(null);

  const measuredRef = useRef(false);
  const fontsDoneRef = useRef(false);

  const [measure, setMeasure] = useState<HeaderMeasureResult>({
    emblemSize: EMBLEM_DEFAULT_PX,
    enNameScale: 1,
    enTitleScale: 1,
    rowHeight: EMBLEM_DEFAULT_PX + 4,
    cnWidth: 0,
    enWidth: 0,
  });
  const [isMeasured, setIsMeasured] = useState(false);

  const runMeasure = (): HeaderMeasureResult | null => {
    if (!headerRowRef.current || !namesContainerRef.current || !cnNameRef.current) return null;

    const rowEl = headerRowRef.current;
    const namesEl = namesContainerRef.current;
    const cnEl = cnNameRef.current;
    const enEl = enNameRef.current;

    const prevTransform = rowEl.style.transform;
    const prevTransformOrigin = rowEl.style.transformOrigin;
    if (nameRowScale !== 1) {
      rowEl.style.transform = 'none';
      rowEl.style.transformOrigin = '';
    }

    const prevEnTransform = enEl ? enEl.style.transform : '';
    if (enEl) {
      enEl.style.transform = 'none';
    }

    const namesRect = namesEl.getBoundingClientRect();
    const namesH = namesRect.height;
    const cnW = cnEl.getBoundingClientRect().width;
    const enW = enEl ? enEl.getBoundingClientRect().width : 0;

    let newEmblemSize = EMBLEM_DEFAULT_PX;
    if (namesH > 0 && emblemMode === 'measure') {
      newEmblemSize = namesH;
      if (cnEl) {
        cnEl.style.width = `${cnW}px`;
      }
    }

    let newEnNameScale = 1;
    if (enEl && enW > 0 && cnW > 0) {
      newEnNameScale = cnW / enW;
    }

    let newEnTitleScale = 1;
    if (cnTitleRef.current && enTitleRef.current) {
      const cw = cnTitleRef.current.getBoundingClientRect().width;
      const ew = enTitleRef.current.getBoundingClientRect().width;
      if (cw > 0 && ew > 0 && ew > cw) {
        newEnTitleScale = cw / ew;
      }
    }

    let newRowHeight = EMBLEM_DEFAULT_PX + 4;
    const rowRect = rowEl.getBoundingClientRect();
    if (rowRect.height > 0) {
      newRowHeight = rowRect.height;
    }

    if (nameRowScale !== 1) {
      rowEl.style.transform = prevTransform;
      rowEl.style.transformOrigin = prevTransformOrigin;
    }
    if (enEl && prevEnTransform) {
      enEl.style.transform = prevEnTransform;
    }

    return {
      emblemSize: newEmblemSize,
      enNameScale: newEnNameScale,
      enTitleScale: newEnTitleScale,
      rowHeight: newRowHeight,
      cnWidth: cnW,
      enWidth: enW,
    };
  };

  useLayoutEffect(() => {
    let rafId = 0;
    let attempt = 0;
    const MAX_ATTEMPTS = 3;

    const tryMeasure = () => {
      const cnEl = cnNameRef.current;
      if (!cnEl || cnEl.getBoundingClientRect().width <= 0) {
        attempt += 1;
        if (attempt < MAX_ATTEMPTS) {
          rafId = requestAnimationFrame(tryMeasure);
        }
        return;
      }
      const result = runMeasure();
      if (result) {
        setMeasure(result);
        setIsMeasured(true);
        measuredRef.current = true;
      }
    };

    rafId = requestAnimationFrame(tryMeasure);

    const fontsReady = () => {
      if (fontsDoneRef.current) return;
      fontsDoneRef.current = true;
      const result = runMeasure();
      if (result) {
        setMeasure(result);
        setIsMeasured(true);
        measuredRef.current = true;
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fontsReady);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const result = runMeasure();
        if (result) {
          setMeasure(result);
        }
      }, 250);
    };

    window.addEventListener('resize', onResize);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wrapHeight = nameRowScale !== 1 ? measure.rowHeight * nameRowScale : measure.rowHeight;

  return (
    <div
      className={cls}
      style={{ width: `${HEADER_WIDTH_PX}px` }}
      data-measured={isMeasured ? 'true' : 'false'}
      data-cn-width={measure.cnWidth.toFixed(2)}
      data-en-width={measure.enWidth.toFixed(2)}
      data-en-scaled-width={(measure.enWidth * measure.enNameScale).toFixed(2)}
      data-emblem-size={measure.emblemSize.toFixed(2)}
    >
      <div
        className="doc-header-row-wrap"
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          height: `${wrapHeight}px`,
          overflow: 'visible',
          marginBottom: nameRowScale === 1 ? 0 : '4px',
        }}
      >
        <div
          ref={headerRowRef}
          className="doc-header-row"
          style={{
            transform: nameRowScale !== 1 ? `scale(${nameRowScale})` : undefined,
            transformOrigin: 'center top',
            width: `${HEADER_WIDTH_PX}px`,
            flexShrink: 0,
            marginBottom: 0,
          }}
        >
          <Image
            src={emblemSrc}
            alt="医院院徽"
            className="doc-hospital-emblem"
            placeholder="empty"
            style={{
              width: `${emblemMode === 'fixed' ? EMBLEM_DEFAULT_PX : measure.emblemSize}px`,
              height: `${emblemMode === 'fixed' ? EMBLEM_DEFAULT_PX : measure.emblemSize}px`,
              objectFit: 'contain',
              flexShrink: 0,
            }}
          />
          <div ref={namesContainerRef} className="doc-hospital-names">
            <div ref={cnNameRef} className="doc-hospital-name-cn">
              {cnChars.map((ch: string, i: number) => (
                <span key={i}>{ch}</span>
              ))}
            </div>
            {hospitalEnName && (
              <div
                ref={enNameRef}
                className="doc-hospital-name-en"
                style={{
                  display: 'inline-block',
                  whiteSpace: 'nowrap',
                  width: measure.enWidth > 0 ? `${measure.cnWidth}px` : undefined,
                  transform: `scaleX(${measure.enNameScale})`,
                  transformOrigin: 'left center',
                }}
              >
                {hospitalEnName}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="doc-record-title-wrap">
        <div ref={cnTitleRef} className="doc-record-title">{title}</div>
        {titleEn && (
          <div
            ref={enTitleRef}
            className="doc-record-title-en"
            style={{
              transform: measure.enTitleScale < 1 ? `scaleX(${measure.enTitleScale})` : undefined,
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
    emblemMode = 'fixed',
    nameRowScale = 1,
  } = opts;

  const cls = 'doc-print-header' + (showDivider ? ' with-divider' : ' no-divider') + ' ' + className;
  const cnChars = splitCnChars(hospitalName);

  const cnSpansHtml = cnChars
    .map((ch: string) => `<span>${ch}</span>`)
    .join('');

  const titleCnHtml = title;
  const titleEnHtml = titleEn
    ? `<div class="doc-record-title-en" data-role="en-title">${titleEn}</div>`
    : '';

  const autoFitScript = `<script>
(function(){
  var measured = false;
  var fontsDone = false;
  var resizeTimer = null;

  function measure(){
    var header = document.currentScript ? document.currentScript.parentElement : document.querySelector('.doc-print-header');
    if(!header) return;
    var rowWrap = header.querySelector('[data-role="header-row-wrap"]');
    var rowEl = header.querySelector('[data-role="header-row"]');
    var namesEl = header.querySelector('[data-role="hospital-names"]');
    var cnNameEl = header.querySelector('[data-role="cn-name"]');
    var enNameEl = header.querySelector('[data-role="en-name"]');
    var emblemEl = header.querySelector('.doc-hospital-emblem');
    var cnTitleEl = header.querySelector('[data-role="cn-title"]');
    var enTitleEl = header.querySelector('[data-role="en-title"]');
    var isMeasure = header.getAttribute('data-emblem-mode') === 'measure';
    var scale = parseFloat(header.getAttribute('data-name-row-scale') || '1');

    if(!namesEl || !cnNameEl) return;

    var prevTransform = '';
    var prevOrigin = '';
    if(rowEl && scale !== 1){
      prevTransform = rowEl.style.transform || '';
      prevOrigin = rowEl.style.transformOrigin || '';
      rowEl.style.transform = 'none';
      rowEl.style.transformOrigin = '';
    }

    var prevEnTransform = '';
    if(enNameEl){
      prevEnTransform = enNameEl.style.transform || '';
      enNameEl.style.transform = 'none';
    }

    var namesRect = namesEl.getBoundingClientRect();
    var namesH = namesRect.height;
    var cnRect = cnNameEl.getBoundingClientRect();
    var cnW = cnRect.width;

    if(isMeasure && emblemEl && namesH > 0){
      emblemEl.style.width = namesH + 'px';
      emblemEl.style.height = namesH + 'px';
      namesRect = namesEl.getBoundingClientRect();
      cnRect = cnNameEl.getBoundingClientRect();
      namesH = namesRect.height;
      cnW = cnRect.width;
    }

    var enW = 0;
    if(enNameEl && cnW > 0){
      enW = enNameEl.getBoundingClientRect().width;
      if(enW > 0){
        enNameEl.style.display = 'inline-block';
        enNameEl.style.whiteSpace = 'nowrap';
        enNameEl.style.width = cnW + 'px';
        enNameEl.style.transform = 'scaleX(' + (cnW / enW) + ')';
        enNameEl.style.transformOrigin = 'left center';
      }
    } else if(enNameEl && prevEnTransform){
      enNameEl.style.transform = prevEnTransform;
    }

    if(cnTitleEl && enTitleEl){
      var cw = cnTitleEl.getBoundingClientRect().width;
      var ew = enTitleEl.getBoundingClientRect().width;
      if(cw > 0 && ew > 0 && ew > cw){
        enTitleEl.style.transform = 'scaleX(' + (cw / ew) + ')';
        enTitleEl.style.transformOrigin = 'center top';
      }
    }

    if(rowEl && rowWrap && scale !== 1){
      var rowH = rowEl.getBoundingClientRect().height;
      rowEl.style.transform = 'scale(' + scale + ')';
      rowEl.style.transformOrigin = 'center top';
      rowWrap.style.height = (rowH * scale) + 'px';
    } else if(rowEl && prevTransform){
      rowEl.style.transform = prevTransform;
      rowEl.style.transformOrigin = prevOrigin;
    }

    header.setAttribute('data-measured', 'true');
    header.setAttribute('data-cn-width', cnW.toFixed(2));
    header.setAttribute('data-en-width', enW.toFixed(2));
    header.setAttribute('data-en-scaled-width', cnW.toFixed(2));
    header.setAttribute('data-emblem-size', namesH.toFixed(2));
  }

  function run(){
    if(measured) return;
    measured = true;
    measure();
  }

  function runFonts(){
    if(fontsDone) return;
    fontsDone = true;
    measure();
  }

  function onResize(){
    if(resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){ measure(); }, 250);
  }

  requestAnimationFrame(function(){ requestAnimationFrame(run); });

  if(document.fonts && document.fonts.ready){
    document.fonts.ready.then(function(){
      requestAnimationFrame(function(){ requestAnimationFrame(runFonts); });
    });
  }

  window.addEventListener('resize', onResize);
})();
<\/script>`;

  return `
<div class="${cls}" style="width:${HEADER_WIDTH_PX}px;" data-emblem-mode="${emblemMode}" data-name-row-scale="${nameRowScale}" data-measured="false">
  <div class="doc-header-row-wrap" data-role="header-row-wrap" style="width:100%;display:flex;justify-content:center;overflow:visible;">
    <div class="doc-header-row" data-role="header-row" style="width:${HEADER_WIDTH_PX}px;flex-shrink:0;${nameRowScale !== 1 ? 'transform:scale(' + nameRowScale + ');transform-origin:center top;' : ''}">
      <img src="${emblemUrl}" alt="医院院徽" class="doc-hospital-emblem" style="width:${EMBLEM_DEFAULT_PX}px;height:${EMBLEM_DEFAULT_PX}px;display:block;background:transparent;object-fit:contain;border-radius:50%;flex-shrink:0;" />
      <div class="doc-hospital-names" data-role="hospital-names">
        <div class="doc-hospital-name-cn" data-role="cn-name">${cnSpansHtml}</div>
        ${hospitalEnName ? `<div class="doc-hospital-name-en" data-role="en-name" style="display:inline-block;white-space:nowrap;">${hospitalEnName}</div>` : ''}
      </div>
    </div>
  </div>
  <div class="doc-record-title-wrap">
    <div class="doc-record-title" data-role="cn-title">${titleCnHtml}</div>
    ${titleEnHtml}
  </div>
  ${autoFitScript}
</div>`;
}

export const DOCUMENT_HEADER_CSS = `
.doc-print-header { width: ${HEADER_WIDTH_PX}px; margin: 0 auto 16px; padding-bottom: 12px; page-break-after: avoid; break-after: avoid; position: relative; box-sizing: border-box; }
.doc-print-header.with-divider::after { content: ''; position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: ${DIVIDER_WIDTH_PX}px; height: 2px; background: #1f2937; display: block; }
.doc-print-header.no-divider::after { display: none; }
.doc-print-header .doc-header-row { display: flex; align-items: center; justify-content: flex-start; gap: ${EMBLEM_GAP_PX}px; margin-bottom: 4px; }
.doc-print-header .doc-hospital-emblem { width: ${EMBLEM_DEFAULT_PX}px; height: ${EMBLEM_DEFAULT_PX}px; border-radius: 50%; object-fit: contain; flex-shrink: 0; display: block; background: transparent; }
.doc-print-header .doc-hospital-names { display: flex; flex-direction: column; justify-content: center; gap: 4px; flex: 0 1 auto; min-width: 0; }
.doc-print-header .doc-hospital-name-cn { display: flex; justify-content: flex-start; align-items: center; font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 22pt; font-weight: bold; color: #000; line-height: 1.2; letter-spacing: normal; min-height: 1.2em; }
.doc-print-header .doc-hospital-name-cn > span { display: inline-block; }
.doc-print-header .doc-hospital-name-en { display: inline-block; font-size: 10pt; color: #000; font-family: Georgia, serif; line-height: 1.2; white-space: nowrap; }
.doc-print-header .doc-record-title-wrap { display: flex; flex-direction: column; align-items: center; margin-top: 6px; }
.doc-print-header .doc-record-title { display: inline-block; font-size: 16pt; font-weight: bold; color: #000; font-family: "SimHei", "黑体", "STHeiti", sans-serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
.doc-print-header .doc-record-title-en { display: block; font-size: 10pt; color: #000; margin-top: 4px; font-family: Georgia, serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
`;

export default DocumentPrintHeader;
