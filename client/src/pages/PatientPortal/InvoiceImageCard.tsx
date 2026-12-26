import { useEffect, useRef, useState } from 'react';
import { MedicalInvoice } from './InvoiceTemplates';
import type { PortalInvoice } from './invoice-builder';
import { elementToPng } from '@client/src/utils/element-to-png';

type Props = {
  invoice: PortalInvoice;
  patientName?: string;
  payerIdMasked?: string;
  patientGender?: string;
  verifyUrl: string;
  /** 输出倍率，默认 2 倍图 */
  scale?: number;
};

/**
 * 票据展示：先在离屏容器里按设计宽度（900）排一遍 DOM，截图成 PNG，
 * 再把 PNG 当 <img> 显示 —— 手机长按才是"保存图片"，长按 DOM 只会选中文字。
 * 截图没出来之前仍然显示 DOM，避免白屏。
 */
export function InvoiceImageCard({ invoice, patientName, payerIdMasked, patientGender, verifyUrl, scale = 2 }: Props) {
  const shotRef = useRef<HTMLDivElement | null>(null);
  const [src, setSrc] = useState('');

  useEffect(() => {
    let cancelled = false;
    setSrc('');
    const timer = window.setTimeout(() => {
      const node = shotRef.current;
      if (!node) return;
      elementToPng(node, scale)
        .then((png) => {
          if (!cancelled && png) setSrc(png);
        })
        .catch(() => {
          /* 截图失败就继续用 DOM 展示，不影响查看 */
        });
    }, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [invoice, verifyUrl, scale]);

  return (
    <>
      <div
        ref={shotRef}
        aria-hidden
        style={{
          position: 'fixed',
          left: -20000,
          top: 0,
          width: 900,
          background: '#ffffff',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <MedicalInvoice
          invoice={invoice}
          patientName={patientName}
          payerIdMasked={payerIdMasked}
          patientGender={patientGender}
          verifyUrl={verifyUrl}
        />
      </div>
      {src ? (
        <img
          src={src}
          alt="医疗电子票据"
          style={{ display: 'block', width: '100%', height: 'auto', background: '#fff' }}
        />
      ) : (
        <MedicalInvoice
          invoice={invoice}
          patientName={patientName}
          payerIdMasked={payerIdMasked}
          patientGender={patientGender}
          verifyUrl={verifyUrl}
        />
      )}
    </>
  );
}

export default InvoiceImageCard;
