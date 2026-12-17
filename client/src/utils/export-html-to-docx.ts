import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { walkAndInlineStyles } from './export-a4-image';

// html-docx-js-typescript 按需加载（首次导出 Word 时才引入）
type AsBlobFn = (html: string, options?: Record<string, unknown>) => Promise<Blob | Buffer>;
let asBlobCached: AsBlobFn | null = null;

async function getAsBlob(): Promise<AsBlobFn> {
  if (asBlobCached) return asBlobCached;
  const mod = await import('html-docx-js-typescript');
  asBlobCached = mod.asBlob as AsBlobFn;
  return asBlobCached;
}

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
  /** 克隆节点转换钩子：用于把内联 SVG 等 Word 不支持的内容替换为图片 */
  transformClone?: (root: HTMLElement) => void | Promise<void>;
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

/** html-docx-js 固定输出 Letter，这里在下载前把 sectPr 页尺寸改为 A4。 */
async function patchDocxPageSize(docxBlob: Blob, orientation: 'portrait' | 'landscape'): Promise<Blob> {
  const mod = await import('jszip');
  const JSZip = (mod as any).default || mod;
  const zip = await JSZip.loadAsync(await docxBlob.arrayBuffer());
  const docFile = zip.file('word/document.xml');
  if (!docFile) return docxBlob;
  const xml = await docFile.async('string');
  const width = orientation === 'landscape' ? 16838 : 11906;
  const height = orientation === 'landscape' ? 11906 : 16838;
  const patched = xml.replace(
    /<w:pgSz[^>]*\/>/,
    `<w:pgSz w:w="${width}" w:h="${height}" w:orient="${orientation}" />`,
  );
  zip.file('word/document.xml', patched);
  const out = await zip.generateAsync({ type: 'arraybuffer' });
  return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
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

    if (options.transformClone) {
      try {
        await options.transformClone(sourceNode);
      } catch (transformErr) {
        logger.warn('导出前节点转换失败，按原样继续', transformErr);
      }
    }

    // 屏幕专用控件（工具条、报告内容开关、AI 校对清单等）不进入 Word 正文
    sourceNode
      .querySelectorAll('.print-hide, .print\\:hidden, .export-hide-footer, .report-footer-static')
      .forEach((el) => el.remove());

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

      const asBlob = await getAsBlob();
      const docxBlob = await asBlob(html, {
        orientation,
        margins,
      });

      const finalFileName = fileName.endsWith('.docx') ? fileName : `${fileName}.docx`;
      const a4DocxBlob = await patchDocxPageSize(docxBlob as Blob, orientation);
      downloadBlob(a4DocxBlob, finalFileName);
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
  // 克隆节点后使用 walkAndInlineStyles 内联全部计算样式
  // （与导出图片共用同一套样式内联逻辑，保证 docx 与显示页同源）
  const clone = node.cloneNode(true) as HTMLElement;
  walkAndInlineStyles(clone);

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


