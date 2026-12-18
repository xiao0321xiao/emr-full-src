/**
 * 打印/导出统一表头对齐修正：
 * 1) 本地 HM Editor 文书表头是 inline-block + vertical-align:middle，
 *    打印 line-height 与屏幕不同时院徽会偏上，改为 flex 后按整块院名垂直居中。
 * 2) 统一 DocumentPrintHeader 的院徽与“中文+英文”院名块也强制中心对齐。
 */
const PRINT_HEADER_ALIGN_FIX_CSS = `
.emr-hosp-header {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.emr-hosp-header > span {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  justify-content: center !important;
  gap: 4px !important;
}
.emr-hosp-header > span > span {
  display: block !important;
  flex: none !important;
  line-height: 1.1 !important;
}
.emr-hosp-header img {
  align-self: center !important;
  vertical-align: middle !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}
.doc-print-header .doc-header-row {
  display: flex !important;
  align-items: center !important;
  line-height: 1 !important;
}
.doc-print-header .doc-emblem-wrap,
.doc-print-header .doc-hospital-names {
  align-self: center !important;
  display: flex !important;
}
.doc-print-header .doc-emblem-wrap {
  align-items: center !important;
  justify-content: center !important;
  height: auto !important;
  padding: 0 !important;
  margin: 0 !important;
}
.doc-print-header .doc-hospital-names {
  flex-direction: column !important;
  justify-content: center !important;
  gap: 4px !important;
}
.doc-print-header .doc-hospital-name-cn,
.doc-print-header .doc-hospital-name-en {
  line-height: 1.2 !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}
`;

/** 安卓 APK 注入的原生打印桥（EmrAndroid.printHtml(html, title)） */
type EmrAndroidBridge = {
  printHtml?: (html: string, title: string) => void;
  printPage?: () => void;
};

/** 取原生打印桥；没有则返回 null（桌面/云端浏览器走 iframe 打印） */
export function getAndroidPrintBridge(): EmrAndroidBridge | null {
  const bridge = (window as unknown as { EmrAndroid?: EmrAndroidBridge }).EmrAndroid;
  return bridge && typeof bridge.printHtml === 'function' ? bridge : null;
}

/**
 * 用原生桥打印指定 HTML（安卓 WebView 里 iframe.print 无效，必须走桥）
 * @returns 是否已交给原生打印
 */
export function printHtmlViaBridge(fullHtml: string, title = '打印'): boolean {
  const bridge = getAndroidPrintBridge();
  if (!bridge) return false;
  try {
    bridge.printHtml(fullHtml, title);
    return true;
  } catch (_) {
    return false;
  }
}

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
  /** 打印前把 input/textarea 转成普通文本块：长文可自然跨页，不被控件滚动区截断 */
  convertFormControlsToText?: boolean;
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
${PRINT_HEADER_ALIGN_FIX_CSS}
</style>
</head>
<body>
${html}
</body>
</html>`;

  // 安卓 WebView / APK：iframe.print() 静默失效，交给原生打印桥（系统打印服务）
  if (printHtmlViaBridge(fullHtml, title)) return;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.zIndex = '0';
  iframe.style.opacity = '1';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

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

    const ready = Promise.all([fontsReady, ...imgPromises])
      .catch(() => undefined);

    Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 1200))])
      .then(() => {
        setTimeout(doPrint, 100);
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
function convertFormControlsToText(root: HTMLElement): void {
  root.querySelectorAll('textarea, input').forEach((node) => {
    const el = node as HTMLTextAreaElement | HTMLInputElement;
    const type = (el as HTMLInputElement).type || '';
    if (type === 'checkbox' || type === 'radio' || type === 'button' || type === 'submit') return;
    const value = el.value || '';
    const div = document.createElement('div');
    div.className = `${el.className || ''} print-value-text`.trim();
    // 复制编辑态内联样式，保证字号、行高、内边距、边框与原方框一致
    div.style.cssText = el.style.cssText || '';
    div.style.height = 'auto';
    div.style.minHeight = '1.8em';
    div.style.maxHeight = 'none';
    div.style.overflow = 'visible';
    div.style.whiteSpace = 'pre-wrap';
    div.style.wordBreak = 'break-word';
    div.style.overflowWrap = 'anywhere';
    div.style.border = '1px solid #1a202c';
    div.style.borderRadius = '0';
    div.style.padding = '1px 6px';
    div.style.background = '#fff';
    div.style.boxSizing = 'border-box';
    div.textContent = value;
    el.replaceWith(div);
  });
}

export function printElement(el: HTMLElement, options: PrintOptions = {}): void {
  if (!el) return;

  const {
    title = '打印',
    orientation = 'portrait',
    pageMargin = '0',
    extraCss = '',
    removeInputBorders = true,
    convertFormControlsToText: convertControls = false,
  } = options;

  const clone = el.cloneNode(true) as HTMLElement;
  if (convertControls) {
    convertFormControlsToText(clone);
  }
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
${PRINT_HEADER_ALIGN_FIX_CSS}
</style>
</head>
<body>
${clone.outerHTML}
</body>
</html>`;

  if (printHtmlViaBridge(fullHtml, title)) return;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.zIndex = '0';
  iframe.style.opacity = '1';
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
