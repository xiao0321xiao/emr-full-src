import { useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import '@client/src/components/a4-stacking.css';

const PAGE_HEIGHT_PX = 1123;
const PADDING_MM = 20;
const MM_TO_PX = 3.7795;
const PADDING_PX = PADDING_MM * MM_TO_PX * 2;
// 页脚是 position:absolute，不占流高，计算可用内容区时不减去页脚高度
const CONTENT_WIDTH = 794 - 2 * PADDING_MM * MM_TO_PX;
// 空页判定阈值：尾页内容高度小于此值视为接近空白、不渲染（约一行行高）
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

  // 初始测量 + 内容变化时重测
  useEffect(() => {
    // 先用 rAF 确保布局完成
    let rafId = 0;
    const runMeasure = (): void => {
      measure();
    };
    rafId = requestAnimationFrame(runMeasure);
    // 兜底：字体/图片加载可能延后
    const timer = setTimeout(measure, 200);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
    };
  }, [measure, children]);

  // ResizeObserver：内容尺寸变化（字体加载、图片加载、动态内容）时重新测量
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;

    let ro: ResizeObserver | null = null;
    let retryTimer: number | undefined;

    const tryObserve = (): void => {
      const el = contentRef.current;
      if (!el) {
        retryTimer = window.setTimeout(tryObserve, 50);
        return;
      }
      ro = new ResizeObserver(() => {
        measure();
      });
      ro.observe(el);
    };

    tryObserve();
    return () => {
      if (retryTimer) clearTimeout(retryTimer);
      if (ro) ro.disconnect();
    };
  }, [measure]);

  // 窗口 resize 也重测
  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const hasHeader = !!pageHeader;
  const effectiveHeaderFirstOnly = hasHeader && headerFirstPageOnly;

  // 页脚 position:absolute，不占文档流高度，因此可用内容区 = 页面高度 - padding - 页眉（如有）
  // 注意：内容溢出时页脚仍然显示在纸张底部（absolute 定位），不挤占正文空间
  const firstPageContentHeight = hasHeader
    ? PAGE_HEIGHT_PX - PADDING_PX - headerHeight
    : PAGE_HEIGHT_PX - PADDING_PX;

  const restPageContentHeight = effectiveHeaderFirstOnly
    ? PAGE_HEIGHT_PX - PADDING_PX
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

  // 测量节点：用于获取内容真实高度，不参与打印/导出
  // data-ignore-print 标记让打印和导出时跳过这些节点
  const measureNodes = (
    <div data-ignore-print aria-hidden="true">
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
    </div>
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
