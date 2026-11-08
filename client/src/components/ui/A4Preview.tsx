// @deprecated 死代码 — 全站零引用
// 原用途：A4 纸张预览容器
// 现状：A4DocumentDialog 是主渲染器（全站 25+ 引用），本组件从未被任何页面/组件导入
// 保留文件用于历史参考，如确认不再需要可直接删除
// 最后确认：2026-11-08，全库 grep 仅本文件自身引用

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import '@client/src/components/a4-stacking.css';

/**
 * @deprecated A4DocumentDialog 已成为统一的 A4 预览弹窗入口，本组件不再使用
 *
 * A4 纸张预览容器
 * 全站统一规范（见 a4-stacking.css）：
 * - 外层灰底 #e5e7eb + 可滚动
 * - A4 纸张：794px × 1123px + 白色背景 + 标准阴影 + 四边 20mm 内边距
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
  paperWidth,
  paperMinHeight,
}: A4PreviewProps) {
  const paperStyle: React.CSSProperties = {};
  if (paperWidth) paperStyle.width = paperWidth;
  if (paperMinHeight) paperStyle.minHeight = paperMinHeight;
  if (fitContainer) {
    paperStyle.height = 'auto';
  }

  return (
    <div
      className={cn('a4-canvas', className)}
    >
      <div
        className={cn('a4-paper', 'med-document', paperClassName)}
        style={paperStyle}
      >
        {children}
      </div>
    </div>
  );
}

export default A4Preview;
