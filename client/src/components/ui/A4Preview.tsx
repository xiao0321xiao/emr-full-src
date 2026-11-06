import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A4 纸张预览容器
 * 全站统一规范：
 * - 外层浅灰背景 #f1f5f9 + padding
 * - A4纸张：白色背景 + 1px solid #cbd5e1 边框 + 轻微阴影 + 真实A4比例（210mm × 297mm）
 * - 内容不裁切，保持真实比例
 *
 * ### 配套打印样式类（屏幕预览与打印一致）
 * | 类名 | 用途 | 说明 |
 * |---|---|---|
 * | `.print-table` | 统一表格 | 1px 边框、`table-layout: fixed`、表头居中不折行、单元格 padding 统一 |
 * | `.print-input` | 统一输入框 | 1px 边框、统一 padding、文字垂直居中、不压线 |
 * | `.print-input-textarea` | 多行输入框 | 配合 `.print-input-group` 实现同类字段等高 |
 * | `.print-input-group` | 输入框组 | 组内所有 `.print-input-textarea` 等高 |
 * | `.print-label` | 标签 | 单行不折行（`white-space: nowrap`），冒号用中文全角「：」 |
 * | `.print-label-row` | 标签+值行 | 标签与值基线对齐，框不高于标签 |
 * | `.print-value` | 值占位 | flex:1 自适应宽度 |
 * | `.print-value-underline` | 下划线值 | 带下划线的填写位样式 |
 *
 * 注意：标签末尾冒号统一用中文全角「：」，不要用半角「:」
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
          'med-document',
          paperClassName,
        )}
        style={{
          width: paperWidth,
          minHeight: paperMinHeight,
          height: fitContainer ? 'auto' : paperMinHeight,
          flexShrink: 0,
          boxSizing: 'border-box',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          padding: '20mm 25mm',
          aspectRatio: '210 / 297',
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default A4Preview;
