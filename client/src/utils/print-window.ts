export interface PrintWindowOptions {
  /** @page size，如 A4、A4 landscape */
  pageSize?: string;
  /** @page margin，如 20mm、0 */
  pageMargin?: string;
}

export function openPrintWindow(html: string, title: string, options?: PrintWindowOptions): void {
  const pageSize = options?.pageSize || 'A4';
  const pageMargin = options?.pageMargin ?? '20mm';
  const printStyle = `
    <style>
      @page { size: ${pageSize}; margin: ${pageMargin}; }
      @media print {
        body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
        .print-toolbar, .print-toolbar * { display: none !important; }
        .print-content { padding: 0 !important; margin: 0 !important; }
      }
      body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .print-toolbar {
        position: sticky;
        top: 0;
        z-index: 9999;
        background: #f1f5f9;
        padding: 8px 16px;
        border-bottom: 1px solid #cbd5e1;
        display: flex;
        align-items: center;
        gap: 12px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      .print-content {
        padding: 0;
        margin: 0;
        box-sizing: border-box;
        min-height: calc(100vh - 49px);
      }
    </style>
  `;

  const toolbar = `
    <div class="print-toolbar">
      <button type="button" onclick="window.print()" style="
        padding: 6px 16px;
        background: #2b6cb0;
        color: #fff;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
      ">打印</button>
      <button type="button" onclick="window.close()" style="
        padding: 6px 16px;
        background: #fff;
        color: #4a5568;
        border: 1px solid #cbd5e1;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
      ">关闭</button>
      <span style="color: #718096; font-size: 12px;">
        若未自动弹出打印对话框，请点击上方『打印』按钮
      </span>
    </div>
  `;

  const autoPrintScript = `
    <script>
    (function() {
      function doPrint() {
        try { window.focus(); window.print(); } catch(e) {}
      }
      function waitForResources() {
        var fontsReady = (document.fonts && document.fonts.ready)
          ? document.fonts.ready
          : Promise.resolve();
        var imgs = Array.prototype.slice.call(document.images);
        var imgPromises = imgs.map(function(img) {
          if (img.complete && img.naturalWidth > 0) {
            return Promise.resolve();
          }
          return new Promise(function(resolve) {
            img.onload = resolve;
            img.onerror = resolve;
          });
        });
        Promise.all([fontsReady].concat(imgPromises)).then(function() {
          setTimeout(doPrint, 300);
        }).catch(function() {
          setTimeout(doPrint, 300);
        });
      }
      if (document.readyState === 'complete') {
        waitForResources();
      } else {
        window.addEventListener('load', waitForResources);
      }
    })();
    <` + '/script>';

  const escapedTitle = title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const titleTag = `<title>${escapedTitle}</title>`;
  // 新窗口里相对资源（院章、签名图、院徽）会解析失败，统一补 <base>
  const baseHref = new URL(import.meta.env.BASE_URL || '/', window.location.origin).href;
  const headTag = `<base href="${baseHref}">${titleTag}`;

  let withTitle: string;
  if (/<head[^>]*>/i.test(html)) {
    withTitle = html.replace(/<\/head>/i, `${headTag}</head>`);
  } else if (/<html[^>]*>/i.test(html)) {
    withTitle = html.replace(/(<html[^>]*>)/i, `$1<head>${headTag}</head>`);
  } else {
    withTitle = html;
  }

  const withStyles = withTitle.replace(/<\/head>/i, `${printStyle}</head>`);
  const withToolbar = withStyles.replace(/<body([^>]*)>/i, `<body$1>${toolbar}`);
  const hasBody = /<body/i.test(html);

  let finalHtml: string;
  if (hasBody) {
    finalHtml = withToolbar.replace('</body>', `${autoPrintScript}</body>`);
  } else {
    finalHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8">${headTag}${printStyle}</head><body>${toolbar}<div class="print-content">${html}</div>${autoPrintScript}</body></html>`;
  }

  // 安卓平板外壳：走原生打印（A4 纸 + 系统打印 / 导出 PDF）
  const nativePrint = (window as unknown as {
    __EMR_NATIVE_PRINT__?: (html: string, title: string) => void;
  }).__EMR_NATIVE_PRINT__;
  if (typeof nativePrint === 'function') {
    const nativeHtml = hasBody
      ? withStyles
      : `<!DOCTYPE html><html><head><meta charset="UTF-8">${headTag}${printStyle}</head><body><div class="print-content">${html}</div></body></html>`;
    try {
      nativePrint(nativeHtml, title);
      return;
    } catch {
      /* 失败则继续走下面的浏览器打印流程 */
    }
  }

  // 桌面版：WebView2 没有打印对话框，交给本地外壳用系统浏览器打印窗打开
  const postToShell = async (): Promise<boolean> => {
    try {
      const res = await fetch('/__shell/print', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: finalHtml, title }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { ok?: boolean };
      return Boolean(data && data.ok);
    } catch {
      return false;
    }
  };

  const legacyWindowPrint = () => {
    const w = window.open('', '_blank', 'width=900,height=1200');
    if (!w) {
      import('sonner').then(({ toast }) => {
        toast.error('浏览器拦截了打印弹窗，请允许弹窗后重试');
      });
      return;
    }
    w.document.open();
    w.document.write(finalHtml);
    w.document.close();

    setTimeout(() => {
      try {
        if (!w.document.body || w.document.body.children.length === 0) {
          w.location.href = 'about:blank';
          setTimeout(() => {
            try {
              w.document.open();
              w.document.write(finalHtml);
              w.document.close();
            } catch (_) {
              /* ignore */
            }
          }, 50);
        }
      } catch (_) {
        /* cross-origin or closed, ignore */
      }
    }, 2000);
  };

  void (async () => {
    if (await postToShell()) return;
    legacyWindowPrint();
  })();
}
