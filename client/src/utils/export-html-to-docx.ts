import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { asBlob } from 'html-docx-js-typescript';

export interface ExportHtmlToDocxOptions {
  fileName?: string;
  /** 纸张方向，默认 portrait */
  orientation?: 'portrait' | 'landscape';
  /** 页边距（单位：twips，1英寸=1440 twips），默认 1英寸四边 */
  margins?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
  };
  /** 传入原始 HTML 字符串时使用（可选，优先使用 node） */
  htmlString?: string;
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 将 DOM 节点导出为 Word docx 文档。
 * 通过克隆节点 + 内联样式收集 + html-docx-js 转换，
 * 保证导出结果与页面显示同源。
 */
export async function exportNodeToDocx(
  node: HTMLElement,
  options: ExportHtmlToDocxOptions = {},
): Promise<void> {
  const {
    fileName = '导出文档.docx',
    orientation = 'portrait',
    margins = { top: 1134, right: 1134, bottom: 1134, left: 1134 }, // 20mm ≈ 1134 twips
    htmlString,
  } = options;

  try {
    // 如果传入了 htmlString，用它构建根节点；否则克隆传入的 node
    let sourceNode: HTMLElement;
    if (htmlString) {
      const tmp = document.createElement('div');
      tmp.innerHTML = htmlString;
      // 取第一个子元素作为根；若无则用 tmp 本身
      sourceNode = (tmp.firstElementChild as HTMLElement) || tmp;
    } else {
      sourceNode = node.cloneNode(true) as HTMLElement;
    }

    const wrapper = document.createElement('div');
    wrapper.appendChild(sourceNode);
    document.body.appendChild(wrapper);
    wrapper.style.position = 'fixed';
    wrapper.style.left = '-99999px';
    wrapper.style.top = '0';
    wrapper.style.opacity = '1';
    wrapper.style.pointerEvents = 'none';
    wrapper.style.zIndex = '-1';

    try {
      if (typeof document !== 'undefined' && document.fonts) {
        try {
          await document.fonts.ready;
        } catch (fontErr) {
          logger.warn('等待字体加载失败', fontErr);
        }
      }

      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => setTimeout(resolve, 100));

      const rootEl = wrapper.firstElementChild as HTMLElement | null;
      if (!rootEl) {
        throw new Error('渲染节点为空');
      }

      const html = buildDocxHtml(rootEl);

      const docxBlob = await asBlob(html, {
        orientation,
        margins,
      });

      const finalFileName = fileName.endsWith('.docx') ? fileName : `${fileName}.docx`;
      downloadBlob(docxBlob as Blob, finalFileName);
      toast.success('导出 Word 成功');
    } finally {
      if (wrapper.parentNode) {
        wrapper.parentNode.removeChild(wrapper);
      }
    }
  } catch (err: unknown) {
    logger.error('导出 Word 失败', err);
    const msg = err instanceof Error ? err.message : String(err);
    toast.error(`导出 Word 失败：${msg}`);
    throw err;
  }
}

/**
 * 克隆节点并构建完整的 HTML 文档字符串（包含所有计算样式），
 * 用于 html-docx-js 转换。
 *
 * 要点：
 * 1. 收集节点自身的内联样式 + 继承的关键样式
 * 2. 确保表格边框、列宽、字体等关键属性被保留
 * 3. 用 MHTML 格式保证 Word 能正确解析
 */
function buildDocxHtml(node: HTMLElement): string {
  const clone = node.cloneNode(true) as HTMLElement;
  applyComputedStyles(node, clone);

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>Document</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: "SimSun", "宋体", serif;
      font-size: 12.5pt;
      color: #000;
    }
    table {
      border-collapse: collapse;
      table-layout: fixed;
      width: 100%;
    }
    table td, table th {
      border: 1px solid #000;
      padding: 4px 6px;
      vertical-align: middle;
      word-break: break-all;
    }
    table th {
      font-weight: bold;
      text-align: center;
      background: #fff;
    }
    @page {
      size: A4 portrait;
      margin: 20mm;
    }
  </style>
</head>
<body>
${clone.outerHTML}
</body>
</html>`;

  return html;
}

/**
 * 将源节点的计算样式（关键属性）应用到克隆节点的内联样式上。
 * html-docx-js 只识别内联样式和 style 标签，不读外部 CSS。
 */
function applyComputedStyles(src: HTMLElement, dst: HTMLElement): void {
  const srcStyle = getComputedStyle(src);
  const dstStyle = dst.style;

  const propsToCopy = [
    // 字体
    'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
    'fontVariant', 'fontStretch', 'fontSizeAdjust',
    // 颜色 / 背景
    'color', 'backgroundColor', 'background',
    // 文本
    'textAlign', 'textDecoration', 'textDecorationLine',
    'textDecorationStyle', 'textDecorationColor',
    'textIndent', 'textTransform',
    'verticalAlign',
    // 行高 / 字间距
    'lineHeight', 'letterSpacing', 'wordSpacing',
    // 空白 / 换行
    'whiteSpace', 'wordBreak', 'wordWrap', 'overflowWrap',
    // padding
    'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    // margin
    'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
    // border（含颜色和样式，Word 表格需明确）
    'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft',
    'borderTopStyle', 'borderRightStyle', 'borderBottomStyle', 'borderLeftStyle',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
    'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
    'borderCollapse', 'borderSpacing',
    // 尺寸
    'width', 'height', 'minWidth', 'minHeight', 'maxWidth', 'maxHeight',
    // 表格相关
    'tableLayout',
    // 显示
    'display',
    // 其他
    'boxSizing', 'opacity',
  ];

  for (const prop of propsToCopy) {
    const val = srcStyle[prop as keyof CSSStyleDeclaration];
    if (val && typeof val === 'string' && val !== '' && val !== 'normal' && val !== 'auto') {
      try {
        (dstStyle as unknown as Record<string, string>)[prop] = val;
      } catch {
        // 某些属性设置可能失败，忽略
      }
    }
  }

  const srcChildren = src.children;
  const dstChildren = dst.children;
  for (let i = 0; i < srcChildren.length; i++) {
    if (dstChildren[i]) {
      applyComputedStyles(srcChildren[i] as HTMLElement, dstChildren[i] as HTMLElement);
    }
  }
}
