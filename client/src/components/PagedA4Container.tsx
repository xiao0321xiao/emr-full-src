import { useEffect, useRef, useState, useCallback, ReactNode, Children, cloneElement } from 'react';
import '@client/src/components/a4-stacking.css';

const PAGE_HEIGHT_PX = 1123;
const PADDING_MM = 20;
const MM_TO_PX = 3.7795;
const PADDING_PX = PADDING_MM * MM_TO_PX * 2; // 上下各 20mm
const FOOTER_HEIGHT = 28;

interface PagedA4ContainerProps {
  children: ReactNode;
  className?: string;
  pageHeader?: ReactNode;
  showPageNumbers?: boolean;
}

export function PagedA4Container({
  children,
  className = '',
  pageHeader,
  showPageNumbers = true,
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

  const availableHeight = PAGE_HEIGHT_PX - PADDING_PX - headerHeight - (showPageNumbers ? FOOTER_HEIGHT : 0);
  const pageCount = Math.max(1, Math.ceil(contentHeight / Math.max(availableHeight, 1)));

  return (
    <div className={`a4-canvas ${className}`} style={{ gap: '24px' }}>
      <div
        ref={headerRef}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          width: `${794 - 2 * PADDING_MM * MM_TO_PX}px`,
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
          width: `${794 - 2 * PADDING_MM * MM_TO_PX}px`,
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {children}
      </div>

      {Array.from({ length: pageCount }, (_, pageIdx) => (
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
          {pageHeader && <div style={{ flexShrink: 0 }}>{pageHeader}</div>}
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
                transform: `translateY(${-pageIdx * availableHeight}px)`,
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
      ))}
    </div>
  );
}

export default PagedA4Container;
