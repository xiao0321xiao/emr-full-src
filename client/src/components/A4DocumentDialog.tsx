import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { X } from 'lucide-react';
import React from 'react';

export interface A4DocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  titleBadge?: React.ReactNode;
  children: React.ReactNode;
  footerActions?: React.ReactNode;
  paperPadding?: string;
  showCloseButton?: boolean;
  /** 页内整页渲染：不弹模态框，直接在页面流中展示 A4 纸张 */
  inline?: boolean;
  /** 纸张整体缩放：按真实 A4 宽度排版后再缩放显示，保证预览换行与打印一致 */
  paperZoom?: number;
  /** 纸张方向：横向护理记录单等宽表使用 landscape */
  paperOrientation?: 'portrait' | 'landscape';
}

const PAPER_WIDTH = 794;

export function A4DocumentDialog({
  open,
  onOpenChange,
  title,
  titleBadge,
  children,
  footerActions,
  paperPadding = '10mm',
  showCloseButton = true,
  inline = false,
  paperZoom,
  paperOrientation = 'portrait',
}: A4DocumentDialogProps) {
  const isLandscape = paperOrientation === 'landscape';
  const paperWidth = isLandscape ? 1123 : PAPER_WIDTH;
  const paperMinHeight = isLandscape ? '794px' : '1123px';
  if (inline) {
    if (!open) return null;
    return (
      <section className="space-y-4 consent-inline-document">
        <div className="flex items-center gap-2 px-1">
          <h2 className="text-base font-medium">{title}</h2>
          {titleBadge && <span className="ml-2">{titleBadge}</span>}
        </div>
        <div
          style={{
            overflow: 'visible',
            overscrollBehavior: 'auto',
            backgroundColor: '#f1f5f9',
            padding: '24px',
            borderRadius: 8,
          }}
        >
          <div
            style={{
              width: paperZoom ? `${paperWidth}px` : '100%',
              maxWidth: `${paperWidth}px`,
              minWidth: 0,
              minHeight: paperMinHeight,
              height: 'auto',
              maxHeight: 'none',
              margin: '0 auto',
              flexShrink: 0,
              padding: paperPadding,
              background: '#fff',
              border: '1px solid #cbd5e1',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
              boxSizing: 'border-box',
              contain: 'none',
              overflow: 'visible',
              zoom: paperZoom,
            }}
          >
            {children}
          </div>
        </div>
        <div className="flex items-center gap-2 justify-end px-1">
          {showCloseButton && (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              <X className="w-4 h-4 mr-1" /> 关闭
            </Button>
          )}
          {footerActions}
        </div>
      </section>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={{ maxWidth: isLandscape ? 1220 : 900, height: '90vh', maxHeight: '90vh' }}
        className="!p-0 !overflow-hidden !flex !flex-col !gap-0 overscroll-contain"
        autoFocus={false}
        onFocusOutside={(e) => {
          const target = e.target as HTMLElement;
          // 允许与 A4 弹窗内联的二级 Radix 确认框/下拉交互，否则 showConfirm
          // 一打开就会把整个手术申请单判定为“失焦”并关闭。
          if (target.closest('[data-dropdown-panel], [role="dialog"]')) {
            e.preventDefault();
          }
        }}
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('[data-dropdown-panel], [role="dialog"]')) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader className="px-5 pt-4 pb-3 border-b border-slate-200 flex-shrink-0">
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            {title}
            {titleBadge && <span className="ml-2">{titleBadge}</span>}
          </DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        <div
          style={{
            overflowY: 'auto',
            overflowX: 'hidden',
            overscrollBehavior: 'contain',
            backgroundColor: '#f1f5f9',
            padding: '24px',
          }}
          className="flex-1 min-h-0"
        >
          <div
            style={{
              width: '100%',
              maxWidth: `${paperWidth}px`,
              minWidth: 0,
              minHeight: paperMinHeight,
              height: 'auto',
              margin: '0 auto',
              flexShrink: 0,
              padding: paperPadding,
              background: '#fff',
              border: '1px solid #cbd5e1',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
              boxSizing: 'border-box',
              contain: 'layout paint',
            }}
          >
            {children}
          </div>
        </div>
        <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
          {showCloseButton && (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              <X className="w-4 h-4 mr-1" /> 关闭
            </Button>
          )}
          {footerActions}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default A4DocumentDialog;
