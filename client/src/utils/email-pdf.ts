import { logger } from '@lark-apaas/client-toolkit/logger';

export interface GeneratePdfOptions {
  html: string;
  filename: string;
  pageSelector?: string;
  scale?: number;
  orientation?: 'portrait' | 'landscape';
}

// 页面选择器候选列表：按优先级依次尝试，找到第一个命中的即可
const PAGE_SELECTOR_CANDIDATES = [
  '.a4-paper',
  '.paper-page',
  '.doc-page',
  '.a4-doc-content',
  '.a4-page',
];

function resolvePageSelector(doc: Document, preferred?: string): string {
  if (preferred) {
    if (doc.querySelector(preferred)) return preferred;
  }
  for (const sel of PAGE_SELECTOR_CANDIDATES) {
    if (doc.querySelector(sel)) return sel;
  }
  return preferred || PAGE_SELECTOR_CANDIDATES[0];
}

export async function generatePdfBase64FromHtml(
  options: GeneratePdfOptions,
): Promise<{ base64: string; filename: string } | null> {
  const { html, filename, pageSelector, scale = 1.5, orientation = 'portrait' } = options;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '794px';
  iframe.style.height = '1123px';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.visibility = 'visible';
  iframe.sandbox.add('allow-same-origin');

  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument;
    if (!doc) throw new Error('无法创建iframe文档');

    doc.open();
    doc.write(html);
    doc.close();

    // 等待页面元素出现（最多 3s）
    const resolvedSelector = await new Promise<string>((resolve) => {
      let settled = false;
      const check = () => {
        if (settled) return;
        const sel = resolvePageSelector(doc, pageSelector);
        if (doc.querySelectorAll(sel).length > 0) {
          settled = true;
          resolve(sel);
        } else {
          setTimeout(check, 50);
        }
      };
      iframe.onload = () => {
        setTimeout(check, 100);
      };
      setTimeout(() => {
        if (settled) return;
        settled = true;
        resolve(resolvePageSelector(doc, pageSelector));
      }, 3000);
    });

    const pages = doc.querySelectorAll<HTMLElement>(resolvedSelector);
    if (pages.length === 0) {
      logger.warn('PDF生成：未找到可渲染的页面元素，候选选择器均未命中', {
        preferred: pageSelector,
        candidates: PAGE_SELECTOR_CANDIDATES,
      });
      return null;
    }

    const [html2canvasModule, { default: jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ]);
    const html2canvas = html2canvasModule.default;

    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4',
      orientation,
    });

    const total = pages.length;

    for (let i = 0; i < total; i += 1) {
      const pageEl = pages[i];
      const canvas = await html2canvas(pageEl, {
        scale,
        useCORS: true,
        backgroundColor: '#ffffff',
        windowWidth: pageEl.scrollWidth,
        windowHeight: pageEl.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      if (i > 0) {
        pdf.addPage();
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    }

    const base64 = pdf.output('datauristring');
    const cleanBase64 = base64.includes(',') ? base64.split(',')[1] : base64;

    return { base64: cleanBase64, filename };
  } catch (err) {
    logger.error('生成PDF失败', err);
    return null;
  } finally {
    document.body.removeChild(iframe);
  }
}

export async function generatePdfBase64FromElement(
  element: HTMLElement,
  filename: string,
  options?: { pageSelector?: string; scale?: number; orientation?: 'portrait' | 'landscape' },
): Promise<{ base64: string; filename: string } | null> {
  const html = element.outerHTML;

  const styleSheets = Array.from(document.styleSheets)
    .map((ss) => {
      try {
        const rules = Array.from(ss.cssRules || [])
          .map((r) => r.cssText)
          .join('\n');
        return rules;
      } catch {
        return '';
      }
    })
    .filter(Boolean)
    .join('\n');

  const fullHtml = `
    <!DOCTYPE html>
    <html><head><meta charset="UTF-8"><style>${styleSheets}</style></head>
    <body>${html}</body></html>
  `;

  return generatePdfBase64FromHtml({
    html: fullHtml,
    filename,
    ...options,
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
