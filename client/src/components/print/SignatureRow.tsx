import React from 'react';
import { Image } from '@client/src/components/ui/image';

export interface SignatureRowProps {
  label: string;
  signatureUrl?: string;
  fallbackName?: string;
  date?: string;
  labelWidth?: number;
  fontSize?: number;
  fontFamily?: string;
}

export const SignatureRow: React.FC<SignatureRowProps> = ({
  label,
  signatureUrl,
  fallbackName,
  date,
  labelWidth = 96,
  fontSize = 16,
  fontFamily = '"SimSun", "宋体", serif',
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height: 56,
        gap: 0,
      }}
    >
      {/* 标签 */}
      <span
        style={{
          width: labelWidth,
          minWidth: labelWidth,
          maxWidth: labelWidth,
          flexShrink: 0,
          fontFamily,
          fontSize,
          color: '#000',
          whiteSpace: 'nowrap',
          textAlign: 'left',
        }}
      >
        {label}
      </span>

      {/* 签名图容器 */}
      <div
        style={{
          width: 160,
          height: 48,
          minWidth: 160,
          maxWidth: 160,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {signatureUrl ? (
          <Image
            src={signatureUrl}
            alt={`${fallbackName || ''}签名`}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              backgroundColor: 'transparent',
              display: 'block',
              margin: '0 auto',
            }}
          />
        ) : fallbackName ? (
          <span
            style={{
              fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
              fontSize: 22,
              color: '#000',
              whiteSpace: 'nowrap',
              lineHeight: 1.2,
            }}
          >
            {fallbackName}
          </span>
        ) : null}
      </div>

      {/* 日期 */}
      <span
        style={{
          flex: 1,
          textAlign: 'right',
          flexShrink: 0,
          marginLeft: 16,
          whiteSpace: 'nowrap',
          fontFamily,
          fontSize,
          color: '#000',
        }}
      >
        {date || ''}
      </span>
    </div>
  );
};

export interface SignatureBlockProps {
  rows: SignatureRowProps[];
  gap?: number;
  marginTop?: number;
}

export const SignatureBlock: React.FC<SignatureBlockProps> = ({
  rows,
  gap = 8,
  marginTop = 40,
}) => {
  return (
    <div
      style={{
        marginTop,
        display: 'flex',
        flexDirection: 'column',
        gap,
      }}
      className="no-break-inside"
    >
      {rows.map((row: SignatureRowProps, idx: number) => (
        <SignatureRow key={idx} {...row} />
      ))}
    </div>
  );
};

export default SignatureRow;
