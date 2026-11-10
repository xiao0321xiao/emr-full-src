import './signature-block.css';
import { Image } from '@client/src/components/ui/image';

export interface SignatureBlockProps {
  /** 医师姓名（仅用于签名图 alt 描述，无图时不显示文字） */
  doctorName?: string;
  /** 电子签名图 URL，有则只显示签名图；无则显示空下划线占位 */
  signatureImg?: string;
  /** 日期字符串，已格式化 YYYY-MM-DD HH:mm */
  date?: string;
  /** 签名标签，默认"医师签名" */
  signLabel?: string;
  /** 标签宽度（px），默认 72 */
  labelWidth?: number;
  /** 值区宽度（px），默认 220 */
  valueWidth?: number;
  /** 字号（px），默认 14 */
  fontSize?: number;
  /** 右对齐（默认 true，签名区通常在右下角） */
  alignRight?: boolean;
}

export function SignatureBlock({
  doctorName = '',
  signatureImg = '',
  date = '',
  signLabel = '医师签名',
  labelWidth = 72,
  valueWidth = 220,
  fontSize = 14,
  alignRight = true,
}: SignatureBlockProps) {
  return (
    <div
      className={`sig-block ${alignRight ? 'sig-block-right' : ''}`}
      style={{ fontSize: `${fontSize}px` }}
    >
      <div className="sig-row sig-sign-row">
        <span
          className="sig-label"
          style={{ width: `${labelWidth}px` }}
        >
          {signLabel}：
        </span>
        <span
          className="sig-value"
          style={{ width: `${valueWidth}px` }}
        >
          {signatureImg ? (
            <Image
              src={signatureImg}
              alt="医师签名"
              className="sig-img"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : null}
        </span>
      </div>
      <div className="sig-row sig-date-row">
        <span
          className="sig-label"
          style={{ width: `${labelWidth}px` }}
        >
          日　　期：
        </span>
        <span
          className="sig-value"
          style={{ width: `${valueWidth}px` }}
        >
          <span className="sig-date-text">{date || '\u00A0'}</span>
        </span>
      </div>
    </div>
  );
}

/** 构建签名区 HTML 字符串（打印 / PDF 用），样式与 React 版完全一致（同一套 CSS 类名） */
export function buildSignatureBlockHtml(
  opts: SignatureBlockProps,
): string {
  const {
    doctorName = '',
    signatureImg = '',
    date = '',
    signLabel = '医师签名',
    labelWidth = 72,
    valueWidth = 220,
    fontSize = 14,
    alignRight = true,
  } = opts;

  const valueInner = signatureImg
    ? `<img src="${signatureImg}" alt="医师签名" class="sig-img" style="max-width:25%;height:auto;max-height:48px;vertical-align:middle;object-fit:contain;" onerror="this.style.display='none'" />`
    : '';

  return `
    <div class="sig-block ${alignRight ? 'sig-block-right' : ''}" style="font-size:${fontSize}px;">
      <div class="sig-row sig-sign-row">
        <span class="sig-label" style="width:${labelWidth}px;">${signLabel}：</span>
        <span class="sig-value" style="width:${valueWidth}px;">
          ${valueInner}
        </span>
      </div>
      <div class="sig-row sig-date-row">
        <span class="sig-label" style="width:${labelWidth}px;">日　　期：</span>
        <span class="sig-value" style="width:${valueWidth}px;">
          <span class="sig-date-text">${date || '\u00A0'}</span>
        </span>
      </div>
    </div>
  `;
}

/** 签名区 CSS（与 signature-block.css 内容一致，用于打印 HTML 字符串内联） */
export const SIGNATURE_BLOCK_CSS = `
  .sig-block {
    display: inline-flex;
    flex-direction: column;
    gap: 6px;
    font-family: "SimSun", "宋体", serif;
    color: #1e293b;
    margin-top: 14px;
  }
  .sig-block-right {
    margin-left: auto;
  }
  .sig-row {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    line-height: 1.4;
    box-sizing: border-box;
  }
  .sig-label {
    flex-shrink: 0;
    align-self: flex-end;
    text-align: right;
    white-space: nowrap;
    padding-bottom: 2px;
  }
  .sig-value {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-bottom: 2px;
    box-sizing: border-box;
  }
  .sig-sign-row .sig-value {
    border-bottom: none;
    height: auto;
    min-height: 36px;
    align-items: flex-end;
  }
  .sig-date-row .sig-value {
    border-bottom: 1px solid #1e293b;
    height: 36px;
  }
  .sig-text {
    line-height: 1.2;
    font-family: 'Ma Shan Zheng', KaiTi, '楷体', cursive;
    font-weight: bold;
    font-size: 18px;
    color: #1e293b;
    text-align: center;
  }
  .sig-date-text {
    line-height: 1.2;
    padding-bottom: 2px;
    white-space: nowrap;
    text-align: center;
    width: 100%;
  }
  .sig-img {
    max-width: 25% !important;
    height: auto !important;
    max-height: 48px !important;
    vertical-align: middle !important;
    object-fit: contain !important;
    background: transparent;
    display: inline-block;
  }
`;

/** 签名日期格式化：YYYY年M月D日 HH:mm */
export function formatSignatureDateTime(
  dateStr: string | Date | undefined | null,
): string {
  if (!dateStr) return '';
  const d = typeof dateStr === 'object' ? dateStr : new Date(dateStr);
  if (isNaN(d.getTime())) {
    if (typeof dateStr === 'string') {
      // 已经是字符串格式，去掉秒
      return dateStr.replace(/(\d{4}-\d{2}-\d{2} \d{2}:\d{2}):\d{2}/, '$1');
    }
    return '';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
