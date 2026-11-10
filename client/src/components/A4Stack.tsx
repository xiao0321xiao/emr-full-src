import {
  forwardRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import '@client/src/components/a4-stacking.css';

export interface A4StackProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * A4 堆叠容器
 * - 内容连续可编辑，背景呈现多张 A4 纸堆叠视觉
 * - 按内容高度自动计算页数
 * - forwardRef 指向内容层 div（用于打印 / 截图）
 */
export const A4Stack = forwardRef<HTMLDivElement, A4StackProps>(
  function A4Stack({ children, className = '' }, ref) {
    const contentRef = useRef<HTMLDivElement>(null);
    const [pageCount, setPageCount] = useState(1);

    // 将内部 ref 与 forwardRef 合并
    useEffect(() => {
      if (!ref) return;
      if (typeof ref === 'function') {
        ref(contentRef.current);
      } else {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current =
          contentRef.current;
      }
    }, [ref]);

    // 监听内容高度变化，计算页数
    useEffect(() => {
      const el = contentRef.current;
      if (!el) return;

      const calcPages = () => {
        const contentHeight = el.scrollHeight;
        // 每页可用高度 = 1123px - 2 * 20mm（约 75.6px）
        const usableHeight = 1123 - 2 * 75.6;
        const pages = Math.max(1, Math.ceil(contentHeight / usableHeight));
        setPageCount(pages);
      };

      calcPages();

      const ro = new ResizeObserver(calcPages);
      ro.observe(el);

      // 字体加载完成后重新计算（字体变化可能影响高度）
      if (document.fonts?.ready) {
        document.fonts.ready.then(calcPages).catch(() => {});
      }

      return () => {
        ro.disconnect();
      };
    }, []);

    // 生成背景纸
    const papers = Array.from({ length: pageCount }, (_, i) => (
      <div
        key={i}
        className="a4-stack-paper"
        style={{ top: `${i * (1123 + 24)}px` }}
      >
        {/* 页码：第 N 页 / 共 M 页，在纸底部居中 */}
        <div
          style={{
            position: 'absolute',
            bottom: '8mm',
            left: 0,
            right: 0,
            textAlign: 'center',
            fontSize: '10px',
            color: '#94a3b8',
            fontFamily: 'SimSun, 宋体, serif',
          }}
        >
          第 {i + 1} 页 / 共 {pageCount} 页
        </div>
      </div>
    ));

    const stackHeight = pageCount * 1123 + (pageCount - 1) * 24;

    return (
      <div className={`a4-canvas ${className}`}>
        <div className="a4-stack" style={{ height: `${stackHeight}px` }}>
          {papers}
          <div
            ref={contentRef}
            className="a4-stack-content"
            data-print-content
          >
            {children}
          </div>
        </div>
      </div>
    );
  }
);

export default A4Stack;
