export interface PrintOptions {
  title?: string;
  /** A4 纵向还是横向，默认 portrait */
  orientation?: 'portrait' | 'landscape';
  /** 页边距，单位 mm，默认 0（内容自带 padding 时用 0） */
  pageMargin?: string;
  /** 额外注入的 CSS 字符串 */
  extraCss?: string;
  /** 移除输入框边框 */
  removeInputBorders?: boolean;
}

/**
 * 通用 iframe 打印：将 HTML 字符串写入隐藏 iframe，等字体+图片就绪后打印
 * 打印完成自动移除 iframe
 */
export function printHtml(html: string, options: PrintOptions = {}): void {
  const {
    title = '打印',
    orientation = 'portrait',
    pageMargin = '0',
    extraCss = '',
    removeInputBorders = true,
  } = options;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.zIndex = '-1';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const size = orientation === 'landscape' ? 'A4 landscape' : 'A4 portrait';

  const inputResetCss = removeInputBorders
    ? `
input, textarea, select {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  outline: none !important;
  -webkit-appearance: none !important;
  appearance: none !important;
  color: #000 !important;
  resize: none !important;
}
input::placeholder, textarea::placeholder { color: transparent !important; }
`
    : '';

  const fullHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
@page { size: ${size}; margin: ${pageMargin}; }
html, body {
  margin: 0 !important;
  padding: 0 !important;
  background: #fff !important;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
img { max-width: 100%; }
${inputResetCss}
${extraCss}
</style>
</head>
<body>
${html}
</body>
</html>`;

  const doc = iframe.contentDocument;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(fullHtml);
  doc.close();

  const doPrint = (): void => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (_) {
      /* ignore */
    }
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 500);
  };

  const waitForResources = (): void => {
    const win = iframe.contentWindow;
    if (!win) {
      doPrint();
      return;
    }

    const fontsReady = win.document.fonts && win.document.fonts.ready
      ? win.document.fonts.ready
      : Promise.resolve();

    const imgs = Array.from(win.document.images);
    const imgPromises = imgs.map((img: HTMLImageElement) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    Promise.all([fontsReady, ...imgPromises])
      .then(() => {
        setTimeout(doPrint, 200);
      })
      .catch(() => {
        setTimeout(doPrint, 300);
      });
  };

  if (doc.readyState === 'complete') {
    setTimeout(waitForResources, 50);
  } else {
    iframe.onload = () => {
      setTimeout(waitForResources, 50);
    };
  }
}

/**
 * 从 DOM 元素打印：克隆节点 + 复制所有样式表到 iframe
 * 复制 <style> 内联样式 + <link> 外部样式表（等加载），等字体与图片就绪后打印
 */
export function printElement(el: HTMLElement, options: PrintOptions = {}): void {
  if (!el) return;

  const {
    title = '打印',
    orientation = 'portrait',
    pageMargin = '0',
    extraCss = '',
    removeInputBorders = true,
  } = options;

  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-edit-only]').forEach((node) => {
    if (node.parentNode) node.parentNode.removeChild(node);
  });
  const size = orientation === 'landscape' ? 'A4 landscape' : 'A4 portrait';

  const styleTexts: string[] = [];
  const styleEls = document.querySelectorAll('style');
  styleEls.forEach((s: HTMLStyleElement) => {
    if (s.textContent && s.textContent.trim()) {
      styleTexts.push(s.textContent);
    }
  });

  const linkHrefs: string[] = [];
  const linkEls = document.querySelectorAll('link[rel="stylesheet"]');
  linkEls.forEach((l: HTMLLinkElement) => {
    if (l.href) linkHrefs.push(l.href);
  });

  const inputResetCss = removeInputBorders
    ? `
input, textarea, select {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  outline: none !important;
  -webkit-appearance: none !important;
  appearance: none !important;
  color: #000 !important;
  resize: none !important;
}
input::placeholder, textarea::placeholder { color: transparent !important; }
`
    : '';

  const printOnlyCss = `
body > *:first-child {
  box-shadow: none !important;
  margin: 0 !important;
}
`;

  const linkTags = linkHrefs
    .map((href: string) => `<link rel="stylesheet" href="${href}">`)
    .join('\n');

  const fullHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${title}</title>
${linkTags}
<style>
@page { size: ${size}; margin: ${pageMargin}; }
html, body {
  margin: 0 !important;
  padding: 0 !important;
  background: #fff !important;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
img { max-width: 100%; }
${inputResetCss}
${printOnlyCss}
${styleTexts.join('\n')}
${extraCss}
</style>
</head>
<body>
${clone.outerHTML}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.zIndex = '-1';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(fullHtml);
  doc.close();

  const doPrint = (): void => {
    try {
      win.focus();
      win.print();
    } catch (_) { /* ignore */ }
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 500);
  };

  const waitForAll = (): void => {
    const fontsReady = doc.fonts && doc.fonts.ready
      ? doc.fonts.ready
      : Promise.resolve();

    const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
    const linkPromises = links.map((link: Element) => {
      const l = link as HTMLLinkElement;
      if (l.sheet) return Promise.resolve();
      return new Promise<void>((resolve) => {
        l.onload = () => resolve();
        l.onerror = () => resolve();
      });
    });

    const imgs = Array.from(doc.images);
    const imgPromises = imgs.map((img: HTMLImageElement) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    Promise.all([fontsReady, ...linkPromises, ...imgPromises])
      .then(() => {
        setTimeout(doPrint, 200);
      })
      .catch(() => {
        setTimeout(doPrint, 500);
      });
  };

  if (doc.readyState === 'complete') {
    setTimeout(waitForAll, 100);
  } else {
    iframe.onload = () => {
      setTimeout(waitForAll, 100);
    };
  }
}

export default printHtml;
