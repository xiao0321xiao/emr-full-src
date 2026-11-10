import React from 'react';
import { Image } from '@client/src/components/ui/image';
import { isNurseName } from '@client/src/utils/doctor-signature';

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
}

const SignatureImage: React.FC<{
  src?: string;
  alt: string;
  width: number;
  height: number;
}> = ({ src, alt, width, height }) => {
  const [hasError, setHasError] = React.useState(false);
  const showPlaceholder = !src || hasError;

  return (
    <div
      style={{
        width,
        maxWidth: '40%',
        height,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {showPlaceholder ? (
        <div
          style={{
            width: 160,
            maxWidth: '100%',
            height: 1,
            backgroundColor: '#000',
          }}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          loading="eager"
          onError={() => setHasError(true)}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      )}
    </div>
  );
};

export const SignatureBlockV2: React.FC<SignatureBlockV2Props> = ({
  items,
  marginTop = 24,
  gap = 12,
  signatureWidth = 160,
  signatureHeight = 48,
  fontSize = 13,
  fontFamily = '"SimSun", "宋体", serif',
  alignRight = true,
}) => {
  const containerStyle: React.CSSProperties = {
    marginTop,
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap,
    justifyContent: alignRight ? 'flex-end' : 'flex-start',
  };

  return (
    <div style={containerStyle} className="no-break-inside">
      {items.map((item: SignatureItemV2, idx: number) => (
        <div
          key={idx}
          style={{
            display: 'flex',
            flexDirection: 'column',
            minWidth: 220,
            flexShrink: 0,
            alignSelf: alignRight ? 'flex-end' : 'flex-start',
          }}
        >
          {/* 第1行：标签 + 姓名   职称：职称值 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: signatureWidth,
              minWidth: signatureWidth,
              fontFamily,
              fontSize,
              color: '#000',
              whiteSpace: 'nowrap',
              marginBottom: 4,
            }}
          >
            <span style={{ whiteSpace: 'nowrap' }}>
              {item.label}：{item.name || ''}
            </span>
            {item.titleLabel && item.titleValue && (
              <span style={{ whiteSpace: 'nowrap' }}>
                {item.titleLabel}：{item.titleValue}
              </span>
            )}
          </div>
          {/* 第2行：签名图容器（护士类无独立签名图时显示占位黑线+电子签名标注） */}
          {isNurseName(item.name || '') && !item.signatureUrl && (
            <div
              style={{
                width: signatureWidth,
                textAlign: 'center',
                fontSize: 10,
                color: '#000',
                fontFamily,
                marginBottom: 2,
                letterSpacing: 1,
              }}
            >
              （电子签名）
            </div>
          )}
          <SignatureImage
            src={item.signatureUrl}
            alt={`${item.name || item.label}签名`}
            width={signatureWidth}
            height={signatureHeight}
          />
          {/* 第3行：日期 */}
          <div
            style={{
            width: signatureWidth,
            minWidth: signatureWidth,
            textAlign: 'right',
              fontSize: 12,
              color: '#000',
              whiteSpace: 'nowrap',
              marginTop: 6,
              fontFamily,
            }}
          >
            {item.date || ''}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SignatureRow;
