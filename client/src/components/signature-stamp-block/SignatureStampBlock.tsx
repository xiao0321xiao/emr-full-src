import './signature-stamp-block.css';
import { Image } from '@client/src/components/ui/image';
import type { CSSProperties } from 'react';
import React from 'react';
import { formatDateTime } from '@client/src/utils/date-time';

export interface SignatureStampBlockProps {
  doctorName?: string;
  signatureImg?: string;
  date?: string;
  stamped?: boolean;
  stampImg?: string;
  signLabel?: string;
  dateLabel?: string;
  lineWidth?: number;
  labelWidth?: number;
  fontSize?: number;
  alignRight?: boolean;
  className?: string;
}

export const SIGNATURE_STAMP_BLOCK_CSS: string = `
.ssb-root {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  gap: 6px;
  font-family: "SimSun", "宋体", serif;
  color: #000;
  margin-top: 14px;
}
.ssb-right {
  margin-left: auto;
}
.ssb-row {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  gap: 4px;
  line-height: 1.4;
}
.ssb-label {
  flex-shrink: 0;
  text-align: right;
  white-space: nowrap;
  padding-bottom: 2px;
  box-sizing: border-box;
}
.ssb-value {
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  border-bottom: 1px solid #000;
  padding-bottom: 2px;
  min-height: 28px;
  box-sizing: border-box;
}
.ssb-sign-text {
  font-family: "KaiTi", "楷体", "STKaiti", cursive;
  font-size: 20px;
  line-height: 1.1;
  color: #000;
  white-space: nowrap;
}
.ssb-date-text {
  font-family: "SimSun", "宋体", serif;
  line-height: 1.2;
  padding-bottom: 2px;
  white-space: nowrap;
}
.ssb-sign-img {
  max-width: 90px;
  max-height: 28px;
  width: auto;
  height: auto;
  object-fit: contain;
  background: transparent;
  display: block;
  margin-bottom: 0;
}
.ssb-stamp {
  position: absolute;
  width: 118px;
  height: 118px;
  z-index: 0;
  opacity: 0.85;
  transform: rotate(-8deg);
  pointer-events: none;
  object-fit: contain;
}
`;

export const SignatureStampBlock: React.FC<SignatureStampBlockProps> = ({
  doctorName = '',
  signatureImg = '',
  date = '',
  stamped = false,
  stampImg = '',
  signLabel = '医师签名：',
  dateLabel = '日　　期：',
  lineWidth = 220,
  labelWidth = 88,
  fontSize = 14,
  alignRight = true,
  className = '',
}) => {
  const labelStyle: CSSProperties = {
    width: `${labelWidth}px`,
    fontSize: `${fontSize}px`,
  };

  const valueStyle: CSSProperties = {
    width: `${lineWidth}px`,
    fontSize: `${fontSize}px`,
  };

  const stampStyle: CSSProperties = {
    left: `calc(${labelWidth}px + ${lineWidth}px / 2)`,
    top: '50%',
    transform: 'translate(-50%, -50%) rotate(-8deg)',
  };

  return (
    <div
      className={`ssb-root ${alignRight ? 'ssb-right' : ''} ${className}`}
      style={{ fontSize: `${fontSize}px` }}
    >
      {stamped && stampImg && (
        <Image
          src={stampImg}
          alt="医院公章"
          className="ssb-stamp"
          style={stampStyle}
        />
      )}
      <div className="ssb-row">
        <span className="ssb-label" style={labelStyle}>
          {signLabel}
        </span>
        <span className="ssb-value" style={valueStyle}>
          {signatureImg ? (
            <Image
              src={signatureImg}
              alt="医师签名"
              className="ssb-sign-img"
            />
          ) : (
            <span className="ssb-sign-text">{doctorName || '\u00A0'}</span>
          )}
        </span>
      </div>
      <div className="ssb-row">
        <span className="ssb-label" style={labelStyle}>
          {dateLabel}
        </span>
        <span className="ssb-value" style={valueStyle}>
          <span className="ssb-date-text">{formatDateTime(date) || '\u00A0'}</span>
        </span>
      </div>
    </div>
  );
};

export function buildSignatureStampBlockHtml(
  props: SignatureStampBlockProps,
): string {
  const {
    doctorName = '',
    signatureImg = '',
    date = '',
    stamped = false,
    stampImg = '',
    signLabel = '医师签名：',
    dateLabel = '日　　期：',
    lineWidth = 220,
    labelWidth = 88,
    fontSize = 14,
    alignRight = true,
    className = '',
  } = props;

  const signInnerHtml: string = signatureImg
    ? `<img src="${signatureImg}" alt="医师签名" class="ssb-sign-img" />`
    : `<span class="ssb-sign-text">${doctorName || '\u00A0'}</span>`;

  const stampHtml: string =
    stamped && stampImg
      ? `<img src="${stampImg}" alt="医院公章" class="ssb-stamp" style="left:calc(${labelWidth}px + ${lineWidth}px / 2);top:50%;transform:translate(-50%,-50%) rotate(-8deg);" />`
      : '';

  return `
<div class="ssb-root ${alignRight ? 'ssb-right' : ''} ${className}" style="font-size:${fontSize}px;">
  ${stampHtml}
  <div class="ssb-row">
    <span class="ssb-label" style="width:${labelWidth}px;font-size:${fontSize}px;">${signLabel}</span>
    <span class="ssb-value" style="width:${lineWidth}px;font-size:${fontSize}px;">
      ${signInnerHtml}
    </span>
  </div>
  <div class="ssb-row">
    <span class="ssb-label" style="width:${labelWidth}px;font-size:${fontSize}px;">${dateLabel}</span>
    <span class="ssb-value" style="width:${lineWidth}px;font-size:${fontSize}px;">
      <span class="ssb-date-text">${formatDateTime(date) || '\u00A0'}</span>
    </span>
  </div>
</div>
`;
}
