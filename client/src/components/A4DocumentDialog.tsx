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
          className="overflow-y-auto p-6 flex-1 min-h-0"
          style={{ backgroundColor: '#f1f5f9' }}
        >
          <div
            style={{
              width: '210mm',
              maxWidth: '100%',
              minHeight: '297mm',
              padding: paperPadding,
              margin: '0 auto',
              background: '#fff',
              border: '1px solid #cbd5e1',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
              boxSizing: 'border-box',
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
