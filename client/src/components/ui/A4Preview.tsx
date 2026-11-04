import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A4 纸张预览容器
 * 全站统一规范：
 * - 外层浅灰背景 #f1f5f9 + padding
 * - A4纸张：白色背景 + 1px solid #cbd5e1 边框 + 轻微阴影 + 真实A4比例（210mm × 297mm）
 * - 内容不裁切，保持真实比例
 */

interface A4PreviewProps {
  children: ReactNode;
  className?: string;
  /** 纸张类名（直接作用于A4白纸元素） */
  paperClassName?: string;
  /** 是否启用等比缩放以适配容器（默认 true） */
  fitContainer?: boolean;
  /** 纸张宽度，默认 210mm（真实A4宽度） */
  paperWidth?: string;
  /** 纸张最小高度，默认 297mm（真实A4高度） */
  paperMinHeight?: string;
}

export function A4Preview({
  children,
  className,
  paperClassName,
  fitContainer = true,
  paperWidth = '210mm',
  paperMinHeight = '297mm',
}: A4PreviewProps) {
  return (
    <div
      className={cn(
        'flex items-start justify-center overflow-auto p-6',
        'bg-slate-100',
        className,
      )}
      style={{ backgroundColor: '#f1f5f9', minHeight: '100%' }}
    >
      <div
        className={cn(
          'a4-paper',
          'bg-white',
          'border border-slate-400',
          'shadow-lg',
          'overflow-hidden',
          paperClassName,
        )}
        style={{
          width: paperWidth,
          minHeight: paperMinHeight,
          height: fitContainer ? 'auto' : paperMinHeight,
          flexShrink: 0,
          boxSizing: 'border-box',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          padding: '20mm 18mm 18mm 18mm',
          aspectRatio: '210 / 297',
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default A4Preview;
