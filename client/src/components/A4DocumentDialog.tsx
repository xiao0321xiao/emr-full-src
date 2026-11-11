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

  useEffect(() => {
    if (!open || !scrollRef.current) {
      setPaperScale(1);
      return;
    }
    const container = scrollRef.current;
    const updateScale = (): void => {
      const containerWidth = container.clientWidth;
      const availableWidth = containerWidth - 48; // 左右 padding 各 24px
      const scale = availableWidth >= PAPER_WIDTH ? 1 : availableWidth / PAPER_WIDTH;
      setPaperScale(scale);
    };
    updateScale();
    if (typeof ResizeObserver === 'undefined') {
      const handleResize = (): void => updateScale();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
    const ro = new ResizeObserver(() => { updateScale(); });
    ro.observe(container);
    return () => { ro.disconnect(); };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[900px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-5 pt-4 pb-3 border-b border-slate-200 flex-shrink-0">
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            {title}
            {titleBadge && <span className="ml-2">{titleBadge}</span>}
          </DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        <div
          ref={scrollRef}
          className="overflow-x-hidden overflow-y-auto p-6 flex-1 min-h-0"
          style={{ backgroundColor: '#f1f5f9' }}
        >
          <div
            style={{
              width: `${PAPER_WIDTH}px`,
              flex: '0 0 auto',
              minHeight: '297mm',
              padding: paperPadding,
              margin: '0 auto',
              background: '#fff',
              border: '1px solid #cbd5e1',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
              boxSizing: 'border-box',
              transform: `scale(${paperScale})`,
              transformOrigin: 'top center',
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
