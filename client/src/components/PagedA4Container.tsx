import { useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import '@client/src/components/a4-stacking.css';

const PAGE_HEIGHT_PX = 1123;
const PADDING_MM = 20;
const MM_TO_PX = 3.7795;
const PADDING_PX = PADDING_MM * MM_TO_PX * 2;
const FOOTER_HEIGHT = 28;
const CONTENT_WIDTH = 794 - 2 * PADDING_MM * MM_TO_PX;
const MIN_CONTENT_LINE_PX = 24;

interface PagedA4ContainerProps {
  children: ReactNode;
  className?: string;
  pageHeader?: ReactNode;
  showPageNumbers?: boolean;
  bareMode?: boolean;
  /**
   * 页眉是否仅在第一页显示。
   * - true：首页显示页眉，后续页不显示（Word "首页不同" 风格）
   * - false（默认）：每页都显示页眉
   */
  headerFirstPageOnly?: boolean;
}

export function PagedA4Container({
  children,
  className = '',
  pageHeader,
  showPageNumbers = true,
  bareMode = false,
  headerFirstPageOnly = false,
}: PagedA4ContainerProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(0);

  const measure = useCallback(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
    if (headerRef.current) {
      setHeaderHeight(headerRef.current.offsetHeight);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(measure, 50);
    return () => clearTimeout(timer);
  }, [measure, children]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const hasHeader = !!pageHeader;
  const effectiveHeaderFirstOnly = hasHeader && headerFirstPageOnly;

  const firstPageContentHeight = hasHeader
    ? PAGE_HEIGHT_PX - PADDING_PX - headerHeight - (showPageNumbers ? FOOTER_HEIGHT : 0)
    : PAGE_HEIGHT_PX - PADDING_PX - (showPageNumbers ? FOOTER_HEIGHT : 0);

  const restPageContentHeight = effectiveHeaderFirstOnly
    ? PAGE_HEIGHT_PX - PADDING_PX - (showPageNumbers ? FOOTER_HEIGHT : 0)
    : firstPageContentHeight;

  const safeFirst = Math.max(firstPageContentHeight, 1);
  const safeRest = Math.max(restPageContentHeight, 1);

  let pageCount: number;
  if (contentHeight <= 0) {
    pageCount = 1;
  } else if (contentHeight <= safeFirst) {
    pageCount = 1;
  } else {
    const remaining = contentHeight - safeFirst;
    const restPages = Math.ceil(remaining / safeRest);
    const rawTotal = 1 + restPages;
    const lastPageHeight = remaining - (restPages - 1) * safeRest;
    const isLastPageNearEmpty = lastPageHeight < MIN_CONTENT_LINE_PX;
    pageCount = isLastPageNearEmpty ? rawTotal - 1 : rawTotal;
  }

  const getPageOffset = (pageIdx: number): number => {
    if (pageIdx <= 0) return 0;
    return safeFirst + (pageIdx - 1) * safeRest;
  };

  const measureNodes = (
    <>
      <div
        ref={headerRef}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          width: `${CONTENT_WIDTH}px`,
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {pageHeader}
      </div>
      <div
        ref={contentRef}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          width: `${CONTENT_WIDTH}px`,
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {children}
      </div>
    </>
  );

  const papers = Array.from({ length: pageCount }, (_, pageIdx) => {
    const showHeader = hasHeader && (pageIdx === 0 || !headerFirstPageOnly);
    const offsetBefore = getPageOffset(pageIdx);

    return (
      <div
        key={pageIdx}
        className="a4-paper"
        style={{
          width: '794px',
          minHeight: `${PAGE_HEIGHT_PX}px`,
          padding: '20mm',
          boxSizing: 'border-box',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {showHeader && <div style={{ flexShrink: 0 }}>{pageHeader}</div>}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div
            style={{
              transform: `translateY(${-offsetBefore}px)`,
              width: '100%',
            }}
          >
            {children}
          </div>
        </div>
        {showPageNumbers && (
          <div className="a4-page-footer" style={{ flexShrink: 0 }}>
            第 {pageIdx + 1} 页 / 共 {pageCount} 页
          </div>
        )}
      </div>
    );
  });

  if (bareMode) {
    return (
      <div className={className} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
        {measureNodes}
        {papers}
      </div>
    );
  }

  return (
    <div className={`a4-canvas ${className}`} style={{ gap: '24px' }}>
      {measureNodes}
      {papers}
    </div>
  );
}

export default PagedA4Container;
