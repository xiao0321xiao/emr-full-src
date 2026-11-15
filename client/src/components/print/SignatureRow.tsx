import React, { useEffect, useRef, useState } from 'react';
import { Image } from '@client/src/components/ui/image';
import { formatCnDateTime, formatCnDate } from '@client/src/utils/format-cn-datetime';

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

      {/* 签名区：姓名在左，签名图在右，同行垂直居中 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: '8px',
          flexShrink: 0,
          height: 48,
          minWidth: 160,
        }}
      >
        {fallbackName ? (
          <span
            style={{
              fontFamily,
              fontSize,
              color: '#000',
              whiteSpace: 'nowrap',
              lineHeight: 1,
            }}
          >
            {fallbackName}
          </span>
        ) : null}
        {signatureUrl ? (
          <Image
            src={signatureUrl}
            alt={`${fallbackName || ''}签名`}
            style={{
              maxWidth: '160px',
              maxHeight: '48px',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              backgroundColor: 'transparent',
              display: 'block',
            }}
          />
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

export interface SignatureItemV2 {
  label: string;
  name?: string;
  signatureUrl?: string;
  date?: string;
  titleLabel?: string;
  titleValue?: string;
}

export interface SignatureBlockV2Props {
  items: SignatureItemV2[];
  marginTop?: number;
  gap?: number;
  signatureWidth?: number;
  signatureHeight?: number;
  fontSize?: number;
  fontFamily?: string;
  alignRight?: boolean;
  direction?: 'row' | 'column';
}

const SignatureImage: React.FC<{
  src?: string;
  alt: string;
  width: number;
  height: number;
  justify?: 'flex-start' | 'center';
  showUnderline?: boolean;
}> = ({ src, alt, width, height, justify = 'flex-start', showUnderline = true }) => {
  const [hasError, setHasError] = React.useState(false);
  const showImg = !!src && !hasError;

  return (
    <div
      style={{
        width: '100%',
        height,
        overflow: 'visible',
        display: 'flex',
        alignItems: 'center',
        justifyContent: justify,
        flexShrink: 0,
        borderBottom: showUnderline && !showImg ? '1px solid #000' : 'none',
      }}
    >
      {showImg ? (
        <Image
          src={src}
          alt={alt}
          loading="eager"
          onError={() => setHasError(true)}
          style={{
            height: 'auto',
            width: 'auto',
            maxWidth: '100%',
            maxHeight: `${height - 4}px`,
            objectFit: 'contain',
            display: 'block',
            backgroundColor: 'transparent',
          }}
        />
      ) : null}
    </div>
  );
};

const SignatureBlockItem: React.FC<{
  item: SignatureItemV2;
  sigW: number;
  sigH: number;
  fontSize: number;
  fontFamily: string;
  isRow: boolean;
  signatureWidth: number;
  padding: string;
}> = ({ item, sigW, sigH, fontSize, fontFamily, isRow, signatureWidth, padding }) => {
  const blockRef = useRef<HTMLDivElement>(null);
  const dateFontSize = isRow ? 10.5 : fontSize;

  const blockStyle: React.CSSProperties = isRow
    ? {
        flex: '1 1 0',
        minWidth: 0,
        padding,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        overflow: 'visible',
      }
    : {
        width: signatureWidth,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 4,
      };

  const labelRowStyle: React.CSSProperties = isRow
    ? {
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontFamily,
        fontSize: `clamp(10px, ${fontSize}px, 16px)`,
        color: '#000',
        fontWeight: 'normal',
        textAlign: 'left',
      }
    : {
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        fontFamily,
        fontSize,
        color: '#000',
        fontWeight: 'normal',
      };

  const dateStyle: React.CSSProperties = isRow
    ? {
        width: '100%',
        whiteSpace: 'nowrap',
        fontSize: `clamp(10px, ${dateFontSize}px, 14px)`,
        textAlign: 'right',
        overflow: 'visible',
        fontFamily,
        color: '#000',
        letterSpacing: 0,
        marginTop: 4,
      }
    : {
        fontFamily,
        fontSize,
        color: '#000',
        whiteSpace: 'nowrap',
        textAlign: 'left',
      };

  return (
    <div ref={blockRef} style={blockStyle}>
      <div style={labelRowStyle}>
        <span>
          {item.label}：
        </span>
      </div>
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: '7px',
          minHeight: sigH,
        }}
      >
        {item.name ? (
          <span
            style={{
              fontFamily,
              fontSize: `clamp(10px, ${fontSize}px, 16px)`,
              color: '#000',
              whiteSpace: 'nowrap',
              lineHeight: 1,
            }}
          >
            {item.name}
          </span>
        ) : null}
        <SignatureImage
          src={item.signatureUrl}
          alt={`${item.name || item.label}签名`}
          width={sigW}
          height={sigH}
          justify="flex-start"
          showUnderline={isRow}
        />
      </div>
      <div style={dateStyle}>
        日期：{item.date ? formatCnDateTime(item.date) : ''}
      </div>
    </div>
  );
};

export const SignatureBlockV2: React.FC<SignatureBlockV2Props> = ({
  items,
  marginTop = 40,
  gap = 12,
  signatureWidth = 160,
  signatureHeight = 48,
  fontSize = 13,
  fontFamily = '"SimSun", "宋体", serif',
  alignRight = true,
  direction = 'column',
}) => {
  const isRow = direction === 'row';
  const sigW = signatureWidth;
  const sigH = isRow ? 40 : signatureHeight;
  const containerGap = isRow ? 12 : gap;
  const containerStyle: React.CSSProperties = isRow
    ? {
        marginTop,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: containerGap,
        width: '100%',
      }
    : {
        marginTop,
        display: 'flex',
        flexDirection: 'column',
        gap,
        alignItems: alignRight ? 'flex-end' : 'flex-start',
      };

  return (
    <div style={containerStyle} className="no-break-inside">
      {items.map((item: SignatureItemV2, idx: number) => (
        <SignatureBlockItem
          key={idx}
          item={item}
          sigW={sigW}
          sigH={sigH}
          fontSize={fontSize}
          fontFamily={fontFamily}
          isRow={isRow}
          signatureWidth={signatureWidth}
          padding="0 8px"
        />
      ))}
    </div>
  );
};

export default SignatureRow;
