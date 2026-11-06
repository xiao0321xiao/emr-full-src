import React from 'react';
import { Image } from '@client/src/components/ui/image';

export interface PrintSignatureColumnProps {
  signLabel: string;
  name?: string;
  sigSrc?: string;
  dateValue?: string;
  dateLabel?: string;
  fontFamily?: string;
  dateFontFamily?: string;
  fontSize?: number;
  labelWidth?: string;
  signatureHeight?: number;
  flex?: number;
}

export const PrintSignatureColumn: React.FC<PrintSignatureColumnProps> = ({
  signLabel,
  name = '',
  sigSrc = '',
  dateValue = '',
  dateLabel = '日期',
  fontFamily = '"Songti SC", "SimSun", "宋体", "STSong", Georgia, serif',
  dateFontFamily = '"KaiTi", "楷体", "STKaiti", "Songti SC", "SimSun", serif',
  fontSize = 12.5,
  labelWidth = '5em',
  signatureHeight = 30,
  flex = 1,
}) => {
  const labelStyle: React.CSSProperties = {
    flexShrink: 0,
    width: labelWidth,
    minWidth: labelWidth,
    fontFamily,
    fontSize,
    color: '#000',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    lineHeight: `${signatureHeight + 4}px`,
  };

  const nameStyle: React.CSSProperties = {
    fontFamily,
    fontSize,
    color: '#000',
    whiteSpace: 'nowrap',
  };

  const dateLabelStyle: React.CSSProperties = {
    fontFamily,
    fontSize,
    color: '#000',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    marginLeft: 8,
    lineHeight: `${signatureHeight + 4}px`,
  };

  const dateValueStyle: React.CSSProperties = {
    fontFamily: dateFontFamily,
    fontSize,
    color: '#000',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    minWidth: '80px',
    lineHeight: `${signatureHeight + 4}px`,
  };

  return (
    <div
      className="print-label-row no-break-inside"
      style={{ flex: `${flex} 1 0`, minWidth: 0 }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-end' }}>
        <span style={labelStyle}>{signLabel}：</span>
        <div
          style={{
            flex: '1 1 auto',
            minWidth: 0,
            position: 'relative',
            borderBottom: '1px solid #000',
            height: signatureHeight + 4,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            paddingBottom: 2,
          }}
        >
          {sigSrc && (
            <Image
              src={sigSrc}
              alt={`${name || ''}签名`}
              style={{
                position: 'absolute',
                bottom: 3,
                left: '50%',
                transform: 'translateX(-50%)',
                height: signatureHeight,
                width: 'auto',
                maxWidth: '90%',
                objectFit: 'contain',
                backgroundColor: 'transparent',
                display: 'block',
                pointerEvents: 'none',
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <span style={nameStyle}>{name || ''}</span>
        </div>
        <span style={dateLabelStyle}>{dateLabel}：</span>
        <span style={dateValueStyle}>{dateValue || ''}</span>
      </div>
    </div>
  );
};

export default PrintSignatureColumn;
