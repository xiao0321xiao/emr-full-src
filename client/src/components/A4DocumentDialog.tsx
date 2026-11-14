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
import React, { useEffect } from 'react';

export interface A4DocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  titleBadge?: React.ReactNode;
  children: React.ReactNode;
  footerActions?: React.ReactNode;
  paperPadding?: string;
  showCloseButton?: boolean;
}

const PAPER_WIDTH = 794;

export function A4DocumentDialog({
  open,
  onOpenChange,
  title,
  titleBadge,
  children,
  footerActions,
  paperPadding = '15mm 18mm',
  showCloseButton = true,
}: A4DocumentDialogProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={{ maxWidth: 900, maxHeight: '90vh' }}
        className="p-0 overflow-hidden flex flex-col overscroll-contain"
        onFocusOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('[data-dropdown-panel]')) {
            e.preventDefault();
          }
        }}
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('[data-dropdown-panel]')) {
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
            maxHeight: 'calc(90vh - 120px)',
            overflowY: 'auto',
            overflowX: 'auto',
            overscrollBehavior: 'contain',
            backgroundColor: '#f1f5f9',
            padding: '24px',
          }}
          className="flex-1 min-h-0"
        >
          <div
            style={{
              width: `${PAPER_WIDTH}px`,
              minHeight: '1123px',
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
