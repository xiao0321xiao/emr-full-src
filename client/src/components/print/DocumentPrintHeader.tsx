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
  emblemMode?: 'fixed' | 'measure';
}

const DEFAULT_NAME = '奶龙国第一人民医院';
const DEFAULT_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

const HEADER_WIDTH_PX = 642.844;
const DIVIDER_WIDTH_PX = 642.844;
const EMBLEM_DEFAULT_PX = 64;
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
  emblemMode = 'fixed',
}: DocumentPrintHeaderProps): React.ReactNode {
  const cls = 'doc-print-header' + (showDivider ? ' with-divider' : ' no-divider') + ' ' + className;
  const emblemSrc = emblemUrl || nailongEmblem;
  const cnChars = splitCnChars(hospitalName);
  const enWords = splitEnWords(hospitalEnName);

  // 医院名相关 refs（用于测量院徽尺寸和英文院名缩放）
  const namesContainerRef = useRef<HTMLDivElement>(null);
  const cnNameRef = useRef<HTMLDivElement>(null);
  const enNameRef = useRef<HTMLDivElement>(null);

  // 标题相关 refs（用于英文标题缩放）
  const cnTitleRef = useRef<HTMLDivElement>(null);
  const enTitleRef = useRef<HTMLDivElement>(null);

  // 动态测量结果
  const [emblemSize, setEmblemSize] = useState<number>(
    emblemMode === 'measure' ? EMBLEM_DEFAULT_PX : EMBLEM_DEFAULT_PX,
  );
  const [enNameScale, setEnNameScale] = useState<number | null>(null);
  const [enTitleScale, setEnTitleScale] = useState<number | null>(null);

  // 测量医院名区域：measure 模式下院徽边长 = 文字总高；英文院名 = 中文院名宽度（scaleX）
  useEffect(() => {
    if (!namesContainerRef.current || !cnNameRef.current) return;

    let rafId = 0;
    let attempt = 0;
    const MAX_ATTEMPTS = 3;

    const measure = (): void => {
      const namesEl = namesContainerRef.current;
      const cnEl = cnNameRef.current;
      const enEl = enNameRef.current;
      if (!namesEl || !cnEl) return;

      const namesH = namesEl.getBoundingClientRect().height;
      const cnW = cnEl.getBoundingClientRect().width;
      const enW = enEl ? enEl.getBoundingClientRect().width : 0;

      if (namesH <= 0 || cnW <= 0) {
        attempt += 1;
        if (attempt < MAX_ATTEMPTS) {
          rafId = requestAnimationFrame(measure);
        }
        return;
      }

      // measure 模式下：院徽边长 = 文字总高 H
      if (emblemMode === 'measure' && namesH > 0) {
        setEmblemSize(namesH);
      }

      // 英文院名等宽于中文院名（仅在英文更宽时缩放）
      if (enEl && enW > 0 && enW > cnW) {
        setEnNameScale(cnW / enW);
      } else {
        setEnNameScale(1);
      }
    };

    // 字体加载完成后再测量（否则尺寸可能不准）
    const runWhenReady = (): void => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          rafId = requestAnimationFrame(measure);
        });
      } else {
        rafId = requestAnimationFrame(measure);
      }
    };

    runWhenReady();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [hospitalName, hospitalEnName, emblemMode]);

  // 测量标题英文缩放
  useEffect(() => {
    if (!titleEn || !cnTitleRef.current || !enTitleRef.current) return;

    let rafId = 0;
    let attempt = 0;
    const MAX_ATTEMPTS = 3;

    const measure = (): void => {
      const cnEl = cnTitleRef.current;
      const enEl = enTitleRef.current;
      if (!cnEl || !enEl) return;

      const cnW = cnEl.getBoundingClientRect().width;
      const enW = enEl.getBoundingClientRect().width;

      if (cnW <= 0 || enW <= 0) {
        attempt += 1;
        if (attempt < MAX_ATTEMPTS) {
          rafId = requestAnimationFrame(measure);
        }
        return;
      }

      if (enW > cnW) {
        setEnTitleScale(cnW / enW);
      } else {
        setEnTitleScale(1);
      }
    };

    const runWhenReady = (): void => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          rafId = requestAnimationFrame(measure);
        });
      } else {
        rafId = requestAnimationFrame(measure);
      }
    };

    runWhenReady();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [title, titleEn]);

  return (
    <div className={cls} style={{ width: `${HEADER_WIDTH_PX}px` }}>
      <div className="doc-header-row">
        <Image
          src={emblemSrc}
          alt="医院院徽"
          className="doc-hospital-emblem"
          placeholder="empty"
          style={{
            width: emblemMode === 'fixed' ? `${EMBLEM_DEFAULT_PX}px` : `${emblemSize}px`,
            height: emblemMode === 'fixed' ? `${EMBLEM_DEFAULT_PX}px` : `${emblemSize}px`,
            objectFit: 'contain',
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
                transform:
                  enNameScale !== null && enNameScale < 1
                    ? `scaleX(${enNameScale})`
                    : undefined,
                transformOrigin: 'center center',
                whiteSpace: 'nowrap',
              }}
            >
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
              transform:
                enTitleScale !== null && enTitleScale < 1
                  ? `scaleX(${enTitleScale})`
                  : undefined,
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

  // autoFit 脚本：mount 后自动设置英文 scaleX；measure 模式下还设置院徽尺寸 = 文字总高
  const autoFitScript = `<script>
(function(){
  function tryFit(){
    var header = document.currentScript ? document.currentScript.parentElement : document.querySelector('.doc-print-header');
    if(!header) return;
    var namesEl = header.querySelector('[data-role="hospital-names"]');
    var cnNameEl = header.querySelector('[data-role="cn-name"]');
    var enNameEl = header.querySelector('[data-role="en-name"]');
    var emblemEl = header.querySelector('.doc-hospital-emblem');
    var cnTitleEl = header.querySelector('[data-role="cn-title"]');
    var enTitleEl = header.querySelector('[data-role="en-title"]');
    var isMeasure = header.getAttribute('data-emblem-mode') === 'measure';

    // 医院名区域测量
    if(namesEl && cnNameEl){
      var namesH = namesEl.getBoundingClientRect().height;
      var cnNameW = cnNameEl.getBoundingClientRect().width;
      // measure 模式：院徽边长 = 文字总高 H
      if(isMeasure && emblemEl && namesH > 0){
        emblemEl.style.width = namesH + 'px';
        emblemEl.style.height = namesH + 'px';
      }
      // 英文院名等宽于中文院名
      if(enNameEl && cnNameW > 0){
        var enNameW = enNameEl.getBoundingClientRect().width;
        if(enNameW > 0 && enNameW > cnNameW){
          enNameEl.style.transform = 'scaleX(' + (cnNameW / enNameW) + ')';
          enNameEl.style.transformOrigin = 'center center';
        }
      }
    }

    // 标题区域测量
    if(cnTitleEl && enTitleEl){
      var cw = cnTitleEl.getBoundingClientRect().width;
      var ew = enTitleEl.getBoundingClientRect().width;
      if(cw > 0 && ew > 0 && ew > cw){
        enTitleEl.style.transform = 'scaleX(' + (cw / ew) + ')';
        enTitleEl.style.transformOrigin = 'center top';
      }
    }
  }
  function run(){
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(function(){
        requestAnimationFrame(function(){ requestAnimationFrame(tryFit); });
      });
    } else {
      requestAnimationFrame(function(){ requestAnimationFrame(tryFit); });
    }
  }
  if(document.readyState === 'complete'){
    run();
  } else {
    window.addEventListener('load', run);
  }
})();
<\/script>`;

  return `
<div class="${cls}" style="width:${HEADER_WIDTH_PX}px;" data-emblem-mode="${emblemMode}">
  <div class="doc-header-row">
    <img src="${emblemUrl}" alt="医院院徽" class="doc-hospital-emblem" style="width:${EMBLEM_DEFAULT_PX}px;height:${EMBLEM_DEFAULT_PX}px;display:block;background:transparent;object-fit:contain;border-radius:50%;flex-shrink:0;" />
    <div class="doc-hospital-names" data-role="hospital-names">
      <div class="doc-hospital-name-cn" data-role="cn-name">${cnSpansHtml}</div>
      ${hospitalEnName ? `<div class="doc-hospital-name-en" data-role="en-name" style="white-space:nowrap;">${enSpansHtml}</div>` : ''}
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
.doc-print-header { width: ${HEADER_WIDTH_PX}px; margin: 0 auto 16px; padding-bottom: 12px; page-break-after: avoid; break-after: avoid; position: relative; }
.doc-print-header.with-divider::after { content: ''; position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: ${DIVIDER_WIDTH_PX}px; height: 2px; background: #1f2937; display: block; }
.doc-print-header.no-divider::after { display: none; }
.doc-print-header .doc-header-row { display: flex; align-items: center; justify-content: flex-start; gap: ${EMBLEM_GAP_PX}px; margin-bottom: 4px; min-height: ${EMBLEM_DEFAULT_PX}px; }
.doc-print-header .doc-hospital-emblem { width: ${EMBLEM_DEFAULT_PX}px; height: ${EMBLEM_DEFAULT_PX}px; border-radius: 50%; object-fit: contain; flex-shrink: 0; display: block; background: transparent; }
.doc-print-header .doc-hospital-names { display: flex; flex-direction: column; justify-content: center; flex: 1 1 auto; min-width: 0; gap: 4px; }
.doc-print-header .doc-hospital-name-cn { display: flex; justify-content: space-between; align-items: center; font-family: "SimHei", "黑体", "STHeiti", sans-serif; font-size: 22pt; font-weight: bold; color: #000; line-height: 1.2; width: 100%; min-height: 1.2em; }
.doc-print-header .doc-hospital-name-cn > span { display: inline-block; text-align: center; flex: 0 0 auto; }
.doc-print-header .doc-hospital-name-en { display: flex; justify-content: center; align-items: center; gap: 0.35em; font-size: 10pt; color: #000; font-family: Georgia, serif; line-height: 1.2; width: 100%; }
.doc-print-header .doc-hospital-name-en > span { display: inline-block; flex: 0 0 auto; }
.doc-print-header .doc-record-title-wrap { display: flex; flex-direction: column; align-items: center; margin-top: 6px; }
.doc-print-header .doc-record-title { display: inline-block; font-size: 16pt; font-weight: bold; color: #000; font-family: "SimHei", "黑体", "STHeiti", sans-serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
.doc-print-header .doc-record-title-en { display: block; font-size: 10pt; color: #000; margin-top: 4px; font-family: Georgia, serif; line-height: 1.3; text-align: center; letter-spacing: normal; white-space: nowrap; }
`;

export default DocumentPrintHeader;
