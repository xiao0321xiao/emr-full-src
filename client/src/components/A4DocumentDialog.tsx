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
import React, { useEffect, useRef, useState } from 'react';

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
  const scrollRef = useRef<HTMLDivElement>(null);
  const [paperScale, setPaperScale] = useState(1);
  const PAPER_WIDTH = 794; // 210mm ≈ 794px @ 96dpi
  const PAPER_HEIGHT = 1123; // 297mm ≈ 1123px @ 96dpi

  useEffect(() => {
    if (!open || !scrollRef.current) {
      setPaperScale(1);
      return;
    }
    const container = scrollRef.current;
    let scaleTimer: ReturnType<typeof setTimeout> | null = null;
    const updateScale = (): void => {
      const containerWidth = container.clientWidth;
      const availableWidth = containerWidth - 48; // 左右 padding 各 24px
      const scale = availableWidth >= PAPER_WIDTH ? 1 : availableWidth / PAPER_WIDTH;
      setPaperScale(scale);
    };
    updateScale();
    if (typeof ResizeObserver === 'undefined') {
      const handleResize = (): void => {
        if (scaleTimer) clearTimeout(scaleTimer);
        scaleTimer = setTimeout(updateScale, 50);
      };
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
        if (scaleTimer) clearTimeout(scaleTimer);
      };
    }
    const ro = new ResizeObserver(() => {
      if (scaleTimer) clearTimeout(scaleTimer);
      scaleTimer = setTimeout(updateScale, 50);
    });
    ro.observe(container);
    return () => {
      ro.disconnect();
      if (scaleTimer) clearTimeout(scaleTimer);
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={{ maxWidth: 900, maxHeight: '90vh' }}
        className="p-0 overflow-hidden flex flex-col overscroll-contain"
      >
        <DialogHeader className="px-5 pt-4 pb-3 border-b border-slate-200 flex-shrink-0">
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            {title}
            {titleBadge && <span className="ml-2">{titleBadge}</span>}
          </DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        <div
          ref={scrollRef}
          style={{
            maxHeight: 'calc(90vh - 120px)',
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
              width: `${PAPER_WIDTH}px`,
              height: `${PAPER_HEIGHT * paperScale}px`,
              position: 'relative',
              margin: '0 auto',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: `${PAPER_WIDTH}px`,
                minHeight: `${PAPER_HEIGHT}px`,
                padding: paperPadding,
                background: '#fff',
                border: '1px solid #cbd5e1',
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                boxSizing: 'border-box',
                transform: `scale(${paperScale})`,
                transformOrigin: 'top left',
              }}
            >
              {children}
            </div>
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
