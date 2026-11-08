import './signature-block.css';
import { Image } from '@client/src/components/ui/image';

export interface SignatureBlockProps {
  /** 医师姓名（无签名图时显示，有签名图时不显示） */
  doctorName?: string;
  /** 电子签名图 URL，有则只显示签名图不显示打印体姓名 */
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
      <div className="sig-row">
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
            />
          ) : (
            <span className="sig-text">{doctorName || '\u00A0'}</span>
          )}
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
    ? `<img src="${signatureImg}" alt="医师签名" class="sig-img" />`
    : `<span class="sig-text">${doctorName || '\u00A0'}</span>`;

  return `
    <div class="sig-block ${alignRight ? 'sig-block-right' : ''}" style="font-size:${fontSize}px;">
      <div class="sig-row">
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
  }
  .sig-date-row {
    /* 日期行与签名行行距一致 */
  }
  .sig-label {
    flex-shrink: 0;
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
    height: 48px;
    box-sizing: border-box;
  }
  .sig-date-row .sig-value {
    border-bottom: 1px solid #1e293b;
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
  }
  .sig-img {
    max-width: 140px;
    max-height: 48px;
    width: auto;
    height: auto;
    object-fit: contain;
    background: transparent;
    display: block;
  }
`;

/** 日期格式化：YYYY-MM-DD HH:mm（不带秒） */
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
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
