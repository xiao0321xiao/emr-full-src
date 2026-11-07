import { logger } from '@lark-apaas/client-toolkit/logger';

export interface GeneratePdfOptions {
  html: string;
  filename: string;
  pageSelector?: string;
  scale?: number;
  orientation?: 'portrait' | 'landscape';
}

export async function generatePdfBase64FromHtml(
  options: GeneratePdfOptions,
): Promise<{ base64: string; filename: string }> {
  const { html, filename, pageSelector = '.a4-page', scale = 1.5, orientation = 'portrait' } = options;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '794px';
  iframe.style.height = '1123px';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.sandbox.add('allow-same-origin');

  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument;
    if (!doc) throw new Error('无法创建iframe文档');

    doc.open();
    doc.write(html);
    doc.close();

    await new Promise<void>((resolve) => {
      const check = () => {
        const pages = doc.querySelectorAll(pageSelector);
        if (pages.length > 0) {
          resolve();
        } else {
          setTimeout(check, 50);
        }
      };
      iframe.onload = () => {
        setTimeout(check, 100);
      };
      setTimeout(resolve, 3000);
    });

    const pages = doc.querySelectorAll<HTMLElement>(pageSelector);
    if (pages.length === 0) {
      throw new Error('未找到可渲染的页面元素');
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
    throw err;
  } finally {
    document.body.removeChild(iframe);
  }
}

export async function generatePdfBase64FromElement(
  element: HTMLElement,
  filename: string,
  options?: { pageSelector?: string; scale?: number; orientation?: 'portrait' | 'landscape' },
): Promise<{ base64: string; filename: string }> {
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
