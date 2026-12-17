import React, { useState, useCallback } from 'react';
import { PenLine, RotateCcw } from 'lucide-react';
import { Image } from '@client/src/components/ui/image';
import SignaturePad from '@client/src/components/SignaturePad';

interface HandwrittenSignatureProps {
  signatureUrl?: string;
  onSign: (dataUrl: string) => void;
  onRevoke?: () => void;
  label?: string;
  buttonLabel?: string;
  className?: string;
  /** 显示为"标签+下划线+签名图"样式（用于签字区行内） */
  inline?: boolean;
}

export const HandwrittenSignature: React.FC<HandwrittenSignatureProps> = ({
  signatureUrl,
  onSign,
  onRevoke,
  label = '签名',
  buttonLabel,
  className = '',
  inline = false,
}) => {
  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const signed = Boolean(signatureUrl);

  const handleError = useCallback(() => {
    setImgError(true);
  }, []);

  // 图片加载失败时显示占位横线
  const signaturePlaceholder = (
    <span
      className="block"
      style={{
        width: '120px',
        height: '1px',
        background: '#000',
        margin: '0 auto',
      }}
    />
  );

  if (inline) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span
          className={`text-sm text-slate-600 whitespace-nowrap flex-shrink-0 ${
            signed ? 'cursor-pointer hover:text-blue-600' : ''
          }`}
          onClick={() => !signed && setOpen(true)}
        >
          {label}：
        </span>
        <span className="flex-1 border-b border-slate-400 min-w-[120px] pb-0.5 inline-block overflow-visible h-9">
          {signed ? (
            imgError ? (
              <div className="w-full h-full flex items-center justify-center">
                {signaturePlaceholder}
              </div>
            ) : (
              <Image
                src={signatureUrl}
                alt="签名"
                className="w-full h-full object-contain opacity-100"
                placeholder="empty"
                loading="eager"
                onError={handleError}
                style={{
                  backgroundColor: 'transparent',
                  backgroundImage: 'none',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                }}
              />
            )
          ) : (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="text-xs text-blue-500 hover:text-blue-600 transition-colors"
            >
              点击签名
            </button>
          )}
        </span>
        {signed && onRevoke && (
          <button
            type="button"
            onClick={onRevoke}
            className="text-xs text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
            aria-label="撤销签名"
          >
            撤销
          </button>
        )}
        <SignaturePad
          open={open}
          onOpenChange={setOpen}
          onConfirm={onSign}
          title={`${label}手写签名`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      {signed ? (
        <>
          <span className="inline-flex items-center justify-center border-b border-slate-400 min-w-[100px] pb-0.5 overflow-visible h-9">
            {imgError ? (
              signaturePlaceholder
            ) : (
              <Image
                src={signatureUrl}
                alt="签名"
                className="w-full h-full object-contain opacity-100"
                placeholder="empty"
                loading="eager"
                onError={handleError}
                style={{
                  backgroundColor: 'transparent',
                  backgroundImage: 'none',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                }}
              />
            )}
          </span>
          {onRevoke && (
            <button
              type="button"
              onClick={onRevoke}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 border border-slate-300 rounded hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition-colors"
              aria-label="撤销签名"
            >
              <RotateCcw size={12} />
              撤销签名
            </button>
          )}
        </>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          aria-label={buttonLabel || label}
        >
          <PenLine size={14} />
          {buttonLabel || label}
        </button>
      )}
      <SignaturePad
        open={open}
        onOpenChange={setOpen}
        onConfirm={onSign}
        title={`${label}手写签名`}
      />
    </div>
  );
};

export default HandwrittenSignature;
