import React from 'react';
import { Image } from '@client/src/components/ui/image';

export interface SignatureBlockProps {
  label1?: string;
  label2?: string;
  value1?: string;
  signatureUrl?: string;
  value2?: string;
  lineWidth?: number;
  labelWidth?: number;
  align?: 'left' | 'right';
  className?: string;
  rowGap?: number;
  sigHeight?: number;
}

/**
 * 共享签名区组件：两行式（签名行 + 日期行）
 * - 标签左端对齐正文边界；值区横线在标签右侧同一基线上
 * - 签名图/姓名水平居中于横线、坐落在横线上方不压线
 * - 日期整串一行写完，格式 YYYY-MM-DD HH:mm
 * - 有签名图显示签名图，无图显示楷体打印体姓名（绝不留白）
 * - 同时用于屏幕显示、打印、导出图片
 */
export function SignatureBlock({
  label1 = '医师签名：',
  label2 = '日　期：',
  value1 = '',
  signatureUrl = '',
  value2 = '',
  lineWidth = 200,
  labelWidth = 80,
  align = 'right',
  className = '',
  rowGap = 12,
  sigHeight = 38,
}: SignatureBlockProps) {
  const labelStyle: React.CSSProperties = {
    width: labelWidth,
    flexShrink: 0,
    textAlign: align === 'right' ? 'right' : 'left',
    paddingRight: align === 'right' ? 6 : 0,
    fontFamily: '"SimHei", "黑体", sans-serif',
    fontSize: 14,
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
    height: 40,
    lineHeight: '40px',
    color: '#000',
  };

  const valueStyle: React.CSSProperties = {
    width: lineWidth,
    flexShrink: 0,
    height: 40,
    position: 'relative',
    borderBottom: '1px solid #94a3b8',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: 2,
    boxSizing: 'border-box',
  };

  const sigImgStyle: React.CSSProperties = {
    maxWidth: '85%',
    maxHeight: sigHeight,
    width: 'auto',
    height: 'auto',
    objectFit: 'contain',
    background: 'transparent',
    pointerEvents: 'none',
    display: 'block',
  };

  const nameStyle: React.CSSProperties = {
    fontFamily: '"KaiTi", "STKaiti", "楷体", serif',
    fontSize: 16,
    color: '#000',
    whiteSpace: 'nowrap',
    lineHeight: 1,
    paddingBottom: 2,
  };

  const dateStyle: React.CSSProperties = {
    fontFamily: '"SimSun", "宋体", serif',
    fontSize: 13,
    color: '#000',
    whiteSpace: 'nowrap',
    lineHeight: 1,
    paddingBottom: 2,
  };

  const displayName = value1 || '';

  return (
    <div
      className={`signature-block ${className}`}
      style={{
        marginTop: 28,
        pageBreakInside: 'avoid',
        breakInside: 'avoid',
        display: 'inline-block',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: rowGap }}>
        <span style={labelStyle}>{label1}</span>
        <span style={valueStyle}>
          {signatureUrl ? (
            <Image src={signatureUrl} alt={displayName || label1} style={sigImgStyle} />
          ) : displayName ? (
            <span style={nameStyle}>{displayName}</span>
          ) : null}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end' }}>
        <span style={labelStyle}>{label2}</span>
        <span style={valueStyle}>
          {value2 ? <span style={dateStyle}>{value2}</span> : null}
        </span>
      </div>
    </div>
  );
}

export default SignatureBlock;
