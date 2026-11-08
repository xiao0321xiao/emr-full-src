import { Image } from '@client/src/components/ui/image';

export interface SignatureItem {
  label: string;
  name?: string;
  signatureUrl?: string;
  date?: string;
}

export interface SignatureBlockProps {
  items: [SignatureItem, SignatureItem];
  labelWidth?: number;
  gap?: number;
  fontSize?: number;
  marginTop?: number;
  fontFamily?: string;
}

/**
 * 两列签名区共享组件
 * - 两列等宽、中间等距间隙
 * - 左右列标签等宽（取最长标签宽，用 labelWidth 固定）
 * - 签名横线与日期横线等长，左右端点对齐
 * - 姓名/签名图水平居中于签名横线
 * - 日期值水平居中于日期横线
 * - 日期格式统一 YYYY-MM-DD HH:mm（调用方传入前格式化）
 */
export function SignatureBlock({
  items,
  labelWidth = 112,
  gap = 40,
  fontSize = 14,
  marginTop = 40,
  fontFamily = '"SimSun", "宋体", "Songti SC", serif',
}: SignatureBlockProps) {
  const dateLabel = '日　　期：';
  const signLineStyle: React.CSSProperties = {
    flex: 1,
    minHeight: 36,
    height: 36,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: 2,
    boxSizing: 'border-box',
  };
  const dateLineStyle: React.CSSProperties = {
    flex: 1,
    borderBottom: '1px solid #1e293b',
    minHeight: 36,
    height: 36,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: 2,
    boxSizing: 'border-box',
  };

  return (
    <div
      style={{
        marginTop,
        display: 'flex',
        justifyContent: 'space-between',
        gap,
        pageBreakInside: 'auto',
        width: '100%',
      }}
    >
      {items.map((item, idx) => (
        <div
          key={idx}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* 签名行 */}
          <div style={{ display: 'flex', alignItems: 'flex-end', width: '100%' }}>
            <span
              style={{
                flexShrink: 0,
                width: labelWidth,
                whiteSpace: 'nowrap',
                fontSize,
                fontWeight: 'normal',
                color: '#000',
                fontFamily,
                textAlign: 'left',
              }}
            >
              {item.label}：
            </span>
            <div style={signLineStyle}>
              {item.signatureUrl ? (
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, justifyContent: 'center' }}>
                  <Image
                    src={item.signatureUrl}
                    alt={`${item.name || ''}签名`}
                    style={{
                      maxHeight: 28,
                      maxWidth: 140,
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      opacity: 0.9,
                      background: 'transparent',
                      flexShrink: 0,
                    }}
                  />
                  {item.name && (
                    <span
                      style={{
                        fontFamily: '"KaiTi", "楷体", serif',
                        fontSize: fontSize + 2,
                        color: '#000',
                        flexShrink: 0,
                        whiteSpace: 'nowrap',
                        lineHeight: 1.2,
                        paddingBottom: 1,
                      }}
                    >
                      {item.name}
                    </span>
                  )}
                </div>
              ) : item.name ? (
                <span
                  style={{
                    fontFamily: '"KaiTi", "楷体", serif',
                    fontSize: fontSize + 4,
                    color: '#000',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    lineHeight: 1.2,
                    paddingBottom: 2,
                  }}
                >
                  {item.name}
                </span>
              ) : null}
            </div>
          </div>

          {/* 日期行 */}
          <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 8, width: '100%' }}>
            <span
              style={{
                flexShrink: 0,
                width: labelWidth,
                whiteSpace: 'nowrap',
                fontSize,
                fontWeight: 'normal',
                color: '#000',
                fontFamily,
                textAlign: 'left',
              }}
            >
              {dateLabel}
            </span>
            <div
              style={dateLineStyle}
            >
              <span
                style={{
                  fontFamily,
                  fontSize,
                  color: '#000',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  lineHeight: 1.2,
                  paddingBottom: 2,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {item.date || ''}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * 生成打印/导出用的签名区 HTML 字符串
 * 与 React 组件 SignatureBlock 样式完全一致
 */
export function buildSignatureBlockHtml(
  items: [
    { label: string; name?: string; signatureUrl?: string; date?: string },
    { label: string; name?: string; signatureUrl?: string; date?: string },
  ],
  options: { labelWidth?: number; gap?: number; fontSize?: number; marginTop?: number } = {},
): string {
  const { labelWidth = 112, gap = 40, fontSize = 14, marginTop = 40 } = options;
  const dateLabel = '日　　期：';

  const buildSigLineContent = (name?: string, sigUrl?: string) => {
    if (sigUrl && name) {
      return `<div style="display:flex;align-items:flex-end;gap:6px;justify-content:center;">
        <img src="${sigUrl}" alt="${name}签名" style="max-height:28px;max-width:140px;width:auto;height:auto;object-fit:contain;opacity:0.9;background:transparent;flex-shrink:0;" />
        <span style="font-family:'KaiTi','楷体',serif;font-size:${fontSize + 2}px;color:#000;flex-shrink:0;white-space:nowrap;line-height:1.2;padding-bottom:1px;">${name}</span>
      </div>`;
    }
    if (name) {
      return `<span style="font-family:'KaiTi','楷体',serif;font-size:${fontSize + 4}px;color:#000;flex-shrink:0;white-space:nowrap;line-height:1.2;padding-bottom:2px;">${name}</span>`;
    }
    return '';
  };

  const buildCol = (item: { label: string; name?: string; signatureUrl?: string; date?: string }) => `
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;">
        <div style="display:flex;align-items:flex-end;width:100%;">
        <span style="flex-shrink:0;width:${labelWidth}px;white-space:nowrap;font-size:${fontSize}px;font-weight:normal;color:#000;font-family:'SimSun','宋体','Songti SC',serif;text-align:left;">
          ${item.label}：
        </span>
        <div style="flex:1;min-height:36px;height:36px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px;box-sizing:border-box;">
          ${buildSigLineContent(item.name, item.signatureUrl)}
        </div>
      </div>
      <div style="display:flex;align-items:flex-end;margin-top:8px;width:100%;">
        <span style="flex-shrink:0;width:${labelWidth}px;white-space:nowrap;font-size:${fontSize}px;font-weight:normal;color:#000;font-family:'SimSun','宋体','Songti SC',serif;text-align:left;">
          ${dateLabel}
        </span>
        <div style="flex:1;border-bottom:1px solid #1e293b;min-height:36px;height:36px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px;box-sizing:border-box;">
          <span style="font-family:'SimSun','宋体','Songti SC',serif;font-size:${fontSize}px;color:#000;flex-shrink:0;white-space:nowrap;line-height:1.2;padding-bottom:2px;font-variant-numeric:tabular-nums;">
            ${item.date || ''}
          </span>
        </div>
      </div>
    </div>
  `;

  return `
    <div style="margin-top:${marginTop}px;display:flex;justify-content:space-between;gap:${gap}px;page-break-inside:auto;width:100%;">
      ${buildCol(items[0])}
      ${buildCol(items[1])}
    </div>
  `;
}

export default SignatureBlock;
