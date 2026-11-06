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
}

/**
 * 共享签名区组件：两行式（签名行 + 日期行）
 * - 标签右对齐、等宽
 * - 值区等宽、左端同起点
 * - 值区下方横线，值居中显示在横线上方
 * - 有签名图显示签名图（居中、底部贴线），无图显示打印体姓名
 * - 同时用于屏幕显示、打印、导出图片
 */
export function SignatureBlock({
  label1 = '医师签名：',
  label2 = '日　期：',
  value1 = '',
  signatureUrl = '',
  value2 = '',
  lineWidth = 220,
  labelWidth = 80,
  align = 'right',
  className = '',
  rowGap = 14,
}: SignatureBlockProps) {
  const labelStyle: React.CSSProperties = {
    width: labelWidth,
    flexShrink: 0,
    textAlign: align,
    paddingRight: align === 'right' ? 4 : 0,
    fontFamily: '"SimHei", "黑体", sans-serif',
    fontSize: 14,
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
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
    alignItems: 'center',
    justifyContent: 'center',
  };

  const sigImgStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 2,
    left: '50%',
    transform: 'translateX(-50%)',
    maxWidth: '80%',
    maxHeight: 34,
    width: 'auto',
    height: 'auto',
    objectFit: 'contain',
    background: 'transparent',
    pointerEvents: 'none',
  };

  const nameStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 2,
    left: '50%',
    transform: 'translateX(-50%)',
    fontFamily: '"SimSun", "宋体", serif',
    fontSize: 14,
    color: '#000',
    whiteSpace: 'nowrap',
  };

  const dateStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 2,
    left: '50%',
    transform: 'translateX(-50%)',
    fontFamily: '"SimSun", "宋体", serif',
    fontSize: 13,
    color: '#000',
    whiteSpace: 'nowrap',
  };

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
            <Image src={signatureUrl} alt={label1} style={sigImgStyle} />
          ) : value1 ? (
            <span style={nameStyle}>{value1}</span>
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
