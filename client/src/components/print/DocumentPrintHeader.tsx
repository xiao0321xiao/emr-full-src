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
  const rowWrapRef = useRef<HTMLDivElement>(null);
  const namesContainerRef = useRef<HTMLDivElement>(null);
  const cnNameRef = useRef<HTMLDivElement>(null);
  const enNameRef = useRef<HTMLDivElement>(null);
  const emblemWrapRef = useRef<HTMLSpanElement>(null);
  const cnTitleRef = useRef<HTMLDivElement>(null);
  const enTitleRef = useRef<HTMLDivElement>(null);

  const measuredRef = useRef(false);
  const fontsDoneRef = useRef(false);
  const [isReady, setIsReady] = useState(true);
  const [emblemFailed, setEmblemFailed] = useState(false);

  const getEmblemImg = (): HTMLImageElement | null => {
    return emblemWrapRef.current?.querySelector('img') ?? null;
  };

  const measure = (): void => {
    const rowEl = headerRowRef.current;
    const rowWrapEl = rowWrapRef.current;
    const namesEl = namesContainerRef.current;
    const cnEl = cnNameRef.current;
    const enEl = enNameRef.current;
    const emblemEl = getEmblemImg();

    if (!rowEl || !namesEl || !cnEl) return;

    // 1. 清除所有变换，获取自然尺寸
    rowEl.style.transform = 'none';
    rowEl.style.transformOrigin = '';
    if (enEl) {
      enEl.style.transform = 'none';
      enEl.style.width = '';
    }
    if (emblemEl && emblemMode === 'measure') {
      emblemEl.style.width = '';
      emblemEl.style.height = '';
    }

    // 2. 院徽尺寸 = names 容器总高度（中英文两行 + gap）
    let namesH = namesEl.getBoundingClientRect().height;
    if (emblemEl && emblemMode === 'measure' && namesH > 0) {
      emblemEl.style.width = `${namesH}px`;
      emblemEl.style.height = `${namesH}px`;
      // 院徽改变后 names 高度可能微调，重新读取一次
      namesH = namesEl.getBoundingClientRect().height;
    }

    // 3. 英文院名 scaleX 拉伸到与中文同宽，左对齐
    const cnW = cnEl.getBoundingClientRect().width;
    let enW = 0;
    if (enEl && cnW > 0) {
      enW = enEl.getBoundingClientRect().width;
      if (enW > 0) {
        enEl.style.display = 'inline-block';
        enEl.style.whiteSpace = 'nowrap';
        enEl.style.width = `${cnW}px`;
        enEl.style.transform = `scaleX(${cnW / enW})`;
        enEl.style.transformOrigin = 'left center';
      }
    }

    // 4. 整块宽度不超过 642.844px，超出则整体等比缩小
    const rowRect = rowEl.getBoundingClientRect();
    const rowW = rowRect.width;
    const rowH = rowRect.height;

    const autoScale = rowW > 0 && rowW > HEADER_WIDTH_PX
      ? HEADER_WIDTH_PX / rowW
      : 1;
    const finalScale = autoScale * nameRowScale;

    if (finalScale !== 1) {
      rowEl.style.transform = `scale(${finalScale})`;
      rowEl.style.transformOrigin = 'center top';
      if (rowWrapEl) {
        rowWrapEl.style.height = `${rowH * finalScale}px`;
      }
    } else {
      rowEl.style.transform = 'none';
      if (rowWrapEl) {
        rowWrapEl.style.height = `${rowH}px`;
      }
    }

    // 5. 标题英文自适应（保持原逻辑，scaleX 到中文标题宽度）
    if (cnTitleRef.current && enTitleRef.current) {
      const cw = cnTitleRef.current.getBoundingClientRect().width;
      const ew = enTitleRef.current.getBoundingClientRect().width;
      if (cw > 0 && ew > 0 && ew > cw) {
        enTitleRef.current.style.transform = `scaleX(${cw / ew})`;
        enTitleRef.current.style.transformOrigin = 'center top';
      }
    }

    // 记录测量值（调试用 data-* 属性）
    const header = rowEl.closest('.doc-print-header') as HTMLElement | null;
    if (header) {
      header.setAttribute('data-measured', 'true');
      header.setAttribute('data-cn-width', cnW.toFixed(2));
      header.setAttribute('data-en-width', enW.toFixed(2));
      header.setAttribute('data-en-scaled-width', cnW.toFixed(2));
      header.setAttribute(
        'data-emblem-size',
        (emblemEl ? parseFloat(emblemEl.style.width) : EMBLEM_DEFAULT_PX).toFixed(2),
      );
      header.setAttribute('data-auto-scale', autoScale.toFixed(4));
      header.setAttribute('data-final-scale', finalScale.toFixed(4));
    }
  };

  useLayoutEffect(() => {
    let rafId = 0;
    let attempts = 0;
    const MAX_ATTEMPTS = 5;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const tryMeasure = (): void => {
      try {
        const cnEl = cnNameRef.current;
        if (!cnEl || cnEl.getBoundingClientRect().width <= 0) {
          attempts += 1;
          if (attempts < MAX_ATTEMPTS) {
            rafId = requestAnimationFrame(tryMeasure);
          } else {
            if (!measuredRef.current) {
              measuredRef.current = true;
              setIsReady(true);
            }
          }
          return;
        }
        measure();
        if (!measuredRef.current) {
          measuredRef.current = true;
          setIsReady(true);
        }
      } catch {
        if (!measuredRef.current) {
          measuredRef.current = true;
          setIsReady(true);
        }
      }
    };

    rafId = requestAnimationFrame(tryMeasure);

    timeoutId = setTimeout(() => {
      if (!measuredRef.current) {
        measuredRef.current = true;
        setIsReady(true);
      }
    }, 500);

    const handleFontsReady = (): void => {
      if (fontsDoneRef.current) return;
      fontsDoneRef.current = true;
      try {
        measure();
        if (!measuredRef.current) {
          measuredRef.current = true;
          setIsReady(true);
        }
      } catch {
        if (!measuredRef.current) {
          measuredRef.current = true;
          setIsReady(true);
        }
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(handleFontsReady);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const onResize = (): void => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measure();
      }, 250);
    };

    window.addEventListener('resize', onResize);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const containerCls = cls + (isReady ? ' is-ready' : '');

  return (
    <div className={containerCls} style={{ width: `${HEADER_WIDTH_PX}px` }}>
      <div ref={rowWrapRef} className="doc-header-row-wrap">
        <div ref={headerRowRef} className="doc-header-row" data-role="header-row">
          {!emblemFailed && (
            <span ref={emblemWrapRef} className="doc-emblem-wrap" data-role="emblem-wrap">
              <Image
                src={emblemSrc}
                alt="医院院徽"
                className="doc-hospital-emblem"
                placeholder="empty"
                onError={() => setEmblemFailed(true)}
                style={{
                  width: EMBLEM_DEFAULT_PX,
                  height: EMBLEM_DEFAULT_PX,
                  objectFit: 'contain',
                  flexShrink: 0,
                }}
              />
            </span>
          )}
          <div
            ref={namesContainerRef}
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
              >
                {hospitalEnName}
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

  const titleEnHtml = titleEn
    ? `<div class="doc-record-title-en" data-role="en-title">${titleEn}</div>`
    : '';

  const autoFitScript = `<script>
(function(){
  var measured = false;
  var fontsDone = false;
  var resizeTimer = null;

  function getHeader(){
    var scripts = document.getElementsByTagName('script');
    var s = scripts[scripts.length - 1];
    return s && s.parentElement ? s.parentElement : document.querySelector('.doc-print-header');
  }

  function measure(header){
    if(!header) return;
    var rowWrap = header.querySelector('[data-role="header-row-wrap"]');
    var rowEl = header.querySelector('[data-role="header-row"]');
    var namesEl = header.querySelector('[data-role="hospital-names"]');
    var cnNameEl = header.querySelector('[data-role="cn-name"]');
    var enNameEl = header.querySelector('[data-role="en-name"]');
    var emblemWrap = header.querySelector('[data-role="emblem-wrap"]');
    var emblemEl = emblemWrap ? emblemWrap.querySelector('img') : null;
    var cnTitleEl = header.querySelector('[data-role="cn-title"]');
    var enTitleEl = header.querySelector('[data-role="en-title"]');
    var isMeasure = header.getAttribute('data-emblem-mode') === 'measure';
    var scale = parseFloat(header.getAttribute('data-name-row-scale') || '1');

    if(!rowEl || !namesEl || !cnNameEl) return;

    // 1. 清除所有变换
    rowEl.style.transform = 'none';
    rowEl.style.transformOrigin = '';
    if(enNameEl){
      enNameEl.style.transform = 'none';
      enNameEl.style.width = '';
    }
    if(emblemEl && isMeasure){
      emblemEl.style.width = '';
      emblemEl.style.height = '';
    }

    // 2. 院徽尺寸 = names 容器总高度
    var namesH = namesEl.getBoundingClientRect().height;
    if(emblemEl && isMeasure && namesH > 0){
      emblemEl.style.width = namesH + 'px';
      emblemEl.style.height = namesH + 'px';
      namesH = namesEl.getBoundingClientRect().height;
    }

    // 3. 英文 scaleX 到中文宽度，左对齐
    var cnW = cnNameEl.getBoundingClientRect().width;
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
    }

    // 4. 整块超宽则整体等比缩小
    var rowRect = rowEl.getBoundingClientRect();
    var rowW = rowRect.width;
    var rowH = rowRect.height;

    var autoScale = (rowW > 0 && rowW > ${HEADER_WIDTH_PX}) ? (${HEADER_WIDTH_PX} / rowW) : 1;
    var finalScale = autoScale * scale;

    if(finalScale !== 1){
      rowEl.style.transform = 'scale(' + finalScale + ')';
      rowEl.style.transformOrigin = 'center top';
      if(rowWrap) rowWrap.style.height = (rowH * finalScale) + 'px';
    } else {
      rowEl.style.transform = 'none';
      if(rowWrap) rowWrap.style.height = rowH + 'px';
    }

    // 5. 标题英文自适应
    if(cnTitleEl && enTitleEl){
      var cw = cnTitleEl.getBoundingClientRect().width;
      var ew = enTitleEl.getBoundingClientRect().width;
      if(cw > 0 && ew > 0 && ew > cw){
        enTitleEl.style.transform = 'scaleX(' + (cw / ew) + ')';
        enTitleEl.style.transformOrigin = 'center top';
      }
    }

    header.setAttribute('data-measured', 'true');
    header.setAttribute('data-cn-width', cnW.toFixed(2));
    header.setAttribute('data-en-width', enW.toFixed(2));
    header.setAttribute('data-en-scaled-width', cnW.toFixed(2));
    header.setAttribute('data-emblem-size', namesH.toFixed(2));
    header.setAttribute('data-auto-scale', autoScale.toFixed(4));
    header.setAttribute('data-final-scale', finalScale.toFixed(4));
  }

  var runAttempts = 0;
  var RUN_MAX_ATTEMPTS = 5;
  var fallbackTimer = null;
  function run(){
    try {
      var header = getHeader();
      if(!header) return;
      var cnEl = header.querySelector('[data-role="cn-name"]');
      if(!cnEl || cnEl.getBoundingClientRect().width <= 0){
        runAttempts += 1;
        if(runAttempts < RUN_MAX_ATTEMPTS){
          requestAnimationFrame(run);
        } else if(!measured){
          measured = true;
          header.classList.add('is-ready');
        }
        return;
      }
      measure(header);
      if(!measured){
        measured = true;
        header.classList.add('is-ready');
      }
    } catch(e) {
      var h2 = getHeader();
      if(h2 && !measured){ measured = true; h2.classList.add('is-ready'); }
    }
  }

  function runFonts(){
    if(fontsDone) return;
    fontsDone = true;
    try {
      var header = getHeader();
      if(!header) return;
      measure(header);
      if(!measured){
        measured = true;
        header.classList.add('is-ready');
      }
    } catch(e) {
      var h3 = getHeader();
      if(h3 && !measured){ measured = true; h3.classList.add('is-ready'); }
    }
  }

  function onResize(){
    if(resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){
      var header = document.querySelector('.doc-print-header');
      if(header) measure(header);
    }, 250);
  }

  requestAnimationFrame(function(){ requestAnimationFrame(run); });

  fallbackTimer = setTimeout(function(){
    var h = getHeader();
    if(h && !measured){ measured = true; h.classList.add('is-ready'); }
  }, 500);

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
  <div class="doc-header-row-wrap" data-role="header-row-wrap">
    <div class="doc-header-row" data-role="header-row">
      <span class="doc-emblem-wrap" data-role="emblem-wrap">
        <img src="${emblemUrl}" alt="医院院徽" class="doc-hospital-emblem" onerror="this.closest('.doc-emblem-wrap').style.display='none';" style="width:${EMBLEM_DEFAULT_PX}px;height:${EMBLEM_DEFAULT_PX}px;display:block;background:transparent;object-fit:contain;border-radius:50%;flex-shrink:0;" />
      </span>
      <div class="doc-hospital-names" data-role="hospital-names">
        <div class="doc-hospital-name-cn" data-role="cn-name">${cnSpansHtml}</div>
        ${hospitalEnName ? `<div class="doc-hospital-name-en" data-role="en-name">${hospitalEnName}</div>` : ''}
      </div>
    </div>
  </div>
  <div class="doc-record-title-wrap">
    <div class="doc-record-title" data-role="cn-title">${title}</div>
    ${titleEnHtml}
  </div>
  ${autoFitScript}
</div>`;
}

export const DOCUMENT_HEADER_CSS = `
.doc-print-header { width: ${HEADER_WIDTH_PX}px; margin: 0 auto 16px; padding-bottom: 12px; page-break-after: avoid; break-after: avoid; position: relative; box-sizing: border-box; transition: none !important; }
.doc-print-header.with-divider::after { content: ''; position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: ${DIVIDER_WIDTH_PX}px; height: 2px; background: #1f2937; display: block; }
.doc-print-header.no-divider::after { display: none; }
.doc-print-header .doc-header-row-wrap { width: 100%; display: flex; justify-content: center; overflow: visible; visibility: hidden; transition: none !important; }
.doc-print-header.is-ready .doc-header-row-wrap { visibility: visible; }
.doc-print-header .doc-header-row { display: flex; align-items: center; justify-content: flex-start; gap: ${EMBLEM_GAP_PX}px; margin-bottom: 4px; transition: none !important; }
.doc-print-header .doc-emblem-wrap { flex-shrink: 0; display: block; transition: none !important; }
.doc-print-header .doc-hospital-emblem { width: ${EMBLEM_DEFAULT_PX}px; height: ${EMBLEM_DEFAULT_PX}px; border-radius: 50%; object-fit: contain; flex-shrink: 0; display: block; background: transparent; transition: none !important; }
.doc-print-header .doc-hospital-names { display: flex; flex-direction: column; justify-content: center; gap: 4px; flex: 0 0 auto; min-width: 0; transition: none !important; }
.doc-print-header .doc-hospital-name-cn { display: flex; justify-content: flex-start; align-items: center; font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 22pt; font-weight: bold; color: #000; line-height: 1.2; letter-spacing: normal; white-space: nowrap; transition: none !important; }
.doc-print-header .doc-hospital-name-cn > span { display: inline-block; flex: 0 0 auto; }
.doc-print-header .doc-hospital-name-en { display: inline-block; font-size: 10pt; color: #000; font-family: Georgia, serif; line-height: 1.2; white-space: nowrap; transform-origin: left center; transition: none !important; }
.doc-print-header .doc-record-title-wrap { display: flex; flex-direction: column; align-items: center; margin-top: 6px; }
.doc-print-header .doc-record-title { display: inline-block; font-size: 16pt; font-weight: bold; color: #000; font-family: "SimHei", "黑体", "STHeiti", sans-serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
.doc-print-header .doc-record-title-en { display: block; font-size: 10pt; color: #000; margin-top: 4px; font-family: Georgia, serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; transform-origin: center top; }
`;

export default DocumentPrintHeader;
