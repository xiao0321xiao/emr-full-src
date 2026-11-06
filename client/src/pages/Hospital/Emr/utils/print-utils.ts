/**
 * 住院文书统一打印工具（湘雅二风格）
 *
 * 对外函数签名保持不变：
 *   printDocument(bodyHtml, title?)
 *   printFullHtml(fullHtml, title?)
 *   getPrintHeaderCss()
 *   getPrintA4Css()
 *
 * 内部统一使用 @client/src/utils/xiangya-print 的页眉 / 页脚 / 基础样式，
 * 34 个住院文书页面自动获得湘雅二打印风格，无需各自修改。
 */

import { useCallback, useEffect, useState } from 'react';

import {
  applyXiangyaStyleToEmrHtml,
  xiangyaEmrOverrideStyles,
  xiangyaHeaderStyles,
  xiangyaWrapHtml,
} from '@client/src/utils/xiangya-print';

/** 判断传入内容是否为完整 HTML 文档 */
function isFullDocument(html: string): boolean {
  return /<html[\s>]|<!doctype/i.test(html);
}

function openPrintWindow(): Window | null {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    import('sonner').then(({ toast }) => {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
    });
    return null;
  }
  return printWindow;
}

/**
 * 写入 HTML 并触发打印
 * 等待资源就绪策略（三重保险）：
 *   1. document.readyState === 'complete' → 立即进入等待序列
 *   2. window load 事件
 *   3. document.fonts.ready（字体加载）
 *   4. 兜底定时器
 * 在所有预期就绪信号到达后，再等 2 帧 rAF 确保首帧渲染完成。
 *
 * 另外在写入的 HTML 中给 body 追加 visibility/display 保证，
 * 避免继承自宿主页面的 visibility:hidden 或 display:none 导致打印空白。
 */
function writeAndPrint(
  printWindow: Window,
  fullHtml: string,
  title: string,
  fallbackDelay: number,
): void {
  // 给 body 加显式可见性保证，防止继承宿主页面样式导致打印空白
  const htmlWithBodyGuarantee = fullHtml.replace(
    /<body([^>]*)>/i,
    '<body$1 style="visibility: visible !important; display: block !important; margin: 0; padding: 0; background: #fff;">'
  );

  printWindow.document.open();
  printWindow.document.write(htmlWithBodyGuarantee);
  printWindow.document.close();

  if (title && printWindow.document.title === '') {
    printWindow.document.title = title;
  }

  const doPrint = (): void => {
    try {
      printWindow.focus();
      printWindow.print();
    } catch {
      // ignore
    }
  };

  let triggered = false;
  const trigger = (): void => {
    if (triggered) return;
    triggered = true;
    // 2 帧 rAF 确保布局与首帧渲染完成
    printWindow.requestAnimationFrame(() => {
      printWindow.requestAnimationFrame(() => {
        setTimeout(doPrint, 50);
      });
    });
  };

  // load 事件
  if (printWindow.document.readyState === 'complete') {
    trigger();
  } else {
    printWindow.addEventListener('load', trigger);
  }

  // 字体就绪（兼容旧浏览器）
  const fontsReady = (printWindow.document as Document & { fonts?: { ready: Promise<void> } }).fonts?.ready;
  if (fontsReady) {
    fontsReady.then(trigger).catch(() => { /* ignore */ });
  }

  // 兜底定时器
  setTimeout(trigger, fallbackDelay);
}

/**
 * 打印 body 片段（自动包一层 HTML 骨架）
 * 注意：传入的 bodyHtml 若是完整 <!DOCTYPE html> 文档则直接使用；
 * 否则按 body 内部片段包一层湘雅二风格骨架。
 */
export function printDocument(bodyHtml: string, title = '打印'): void {
  const printWindow = openPrintWindow();
  if (!printWindow) return;

  // 完整文档：直接追加湘雅二覆盖样式与页脚页码
  // body 片段：先包一层湘雅二文档骨架，再追加覆盖样式与页码
  const fullHtml = applyXiangyaStyleToEmrHtml(
    isFullDocument(bodyHtml) ? bodyHtml : xiangyaWrapHtml(title, '', bodyHtml),
  );
  writeAndPrint(printWindow, fullHtml, title, 800);
}

/**
 * 打印完整 HTML 文档（直接写入，不再额外包裹）
 * 适用于传入的 html 已经是完整的 <!DOCTYPE html>...</html> 文档
 */
export function printFullHtml(fullHtml: string, title = '打印'): void {
  const printWindow = openPrintWindow();
  if (!printWindow) return;

  writeAndPrint(printWindow, applyXiangyaStyleToEmrHtml(fullHtml), title, 1200);
}

/**
 * 打印页眉 CSS（湘雅二风格）
 * 供仍在页面内手写 print-* 类体系的业务代码复用
 */
export function getPrintHeaderCss(): string {
  return `${xiangyaHeaderStyles()}\n${xiangyaEmrOverrideStyles()}`;
}

/**
 * A4 打印基础 CSS（湘雅二风格：18mm 边距、宋体、表格居中）
 */
export function getPrintA4Css(): string {
  return `
  @page { size: A4 portrait; margin: 18mm 16mm 18mm; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    line-height: 1.5;
    color: #000;
    visibility: visible !important;
    display: block !important;
    background: #fff;
  }
  body, * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  table { border-collapse: collapse; }
  th, td { border: 1px solid #000; padding: 4px 8px; text-align: center; vertical-align: middle; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  img { max-width: 100%; }
  ${xiangyaEmrOverrideStyles()}
  `;
}

// ==================== 导出 PDF ====================

/**
 * 等 iframe 内字体、图片就绪 + 2 帧 rAF，确保渲染完成
 */
function waitIframeReady(iframe: HTMLIFrameElement, timeoutMs = 8000): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      // 2 帧 rAF 确保首帧渲染完成
      const win = iframe.contentWindow;
      const raf = win ? win.requestAnimationFrame.bind(win) : requestAnimationFrame;
      raf(() => {
        raf(() => {
          setTimeout(resolve, 30);
        });
      });
    };

    // 图片加载
    const checkImgs = (): void => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      const imgs = doc.querySelectorAll('img');
      const pending = Array.from(imgs).filter(
        (img) => !img.complete || img.naturalWidth === 0
      );
      if (pending.length === 0) {
        finish();
        return;
      }
      let loaded = 0;
      const check = (): void => {
        loaded += 1;
        if (loaded >= pending.length) finish();
      };
      pending.forEach((img) => {
        img.addEventListener('load', check, { once: true });
        img.addEventListener('error', check, { once: true });
      });
    };

    iframe.onload = () => {
      const doc = iframe.contentDocument;
      // 字体就绪
      const fontsReady = (doc as Document & { fonts?: { ready: Promise<void> } }).fonts?.ready;
      if (fontsReady) {
        fontsReady.catch(() => undefined).then(() => checkImgs());
      } else {
        checkImgs();
      }
    };

    // 兜底超时
    setTimeout(finish, timeoutMs);
  });
}

/**
 * 纯白检测：sampling 四角 + 中心 5 个点，若都为纯白则视为空白页
 */
function isCanvasSampleBlank(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const { width, height } = canvas;
  if (width === 0 || height === 0) return true;
  const samples: Array<[number, number]> = [
    [1, 1],
    [width - 2, 1],
    [1, height - 2],
    [width - 2, height - 2],
    [Math.floor(width / 2), Math.floor(height / 2)],
  ];
  for (const [x, y] of samples) {
    const px = ctx.getImageData(x, y, 1, 1).data;
    if (px[0] !== 255 || px[1] !== 255 || px[2] !== 255) {
      return false;
    }
  }
  return true;
}

/**
 * 将完整的病程记录 HTML 导出为真 PDF
 *
 * 步骤：
 *   1. 创建一个离屏 iframe，把 HTML 写进去
 *   2. 等字体 + 图片加载 + 2 帧 rAF
 *   3. 用 html2canvas 对 body 整体截图（高分辨率）
 *   4. 按 A4 高度切片，逐片贴到 jsPDF 页面上
 *   5. 保存下载
 *
 * 文件名示例：张三_123456_首次病程记录_2026-11-06.pdf
 *
 * @param fullHtml 完整的 <!DOCTYPE html> 文档（buildPrintHtml 的输出）
 * @param fileName 不含 .pdf 的文件名
 */
export async function exportEmrPdf(
  fullHtml: string,
  fileName: string,
): Promise<void> {
  const { toast } = await import('sonner');
  const { default: html2canvas } = await import('html2canvas');
  const { jsPDF } = await import('jspdf');
  const { logger } = await import('@lark-apaas/client-toolkit/logger');

  const loadingId = toast.loading('正在生成 PDF，请稍候...');

  // 离屏容器
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    left: -99999px;
    top: 0;
    width: 794px; /* A4 宽 @ 96dpi：210mm ≈ 794px */
    background: #fff;
    z-index: -1;
    pointer-events: none;
    overflow: hidden;
  `;

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width: 100%; border: none; display: block;';
  // 设置一个初始高度，内容会撑开
  iframe.height = '1123';
  container.appendChild(iframe);
  document.body.appendChild(container);

  const cleanup = (): void => {
    if (container.parentNode) container.parentNode.removeChild(container);
    toast.dismiss(loadingId);
  };

  try {
    const doc = iframe.contentDocument;
    if (!doc) {
      throw new Error('无法创建 iframe 文档');
    }

    // 给 body 加可见性保证，防止继承宿主样式
    const htmlWithBodyGuarantee = fullHtml.replace(
      /<body([^>]*)>/i,
      '<body$1 style="visibility: visible !important; display: block !important; margin: 0; padding: 0; background: #fff;">'
    );

    doc.open();
    doc.write(htmlWithBodyGuarantee);
    doc.close();

    // 等资源就绪
    await waitIframeReady(iframe);

    const iframeDoc = iframe.contentDocument;
    const body = iframeDoc?.body;
    if (!body) {
      throw new Error('iframe body 未就绪');
    }

    // 自适应 iframe 高度到内容高度，确保内容完整展示
    const bodyHeight = body.scrollHeight;
    iframe.height = String(bodyHeight + 50);

    // 再等一帧让高度调整生效
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    // 整体截图（高 DPI）
    const canvas = await html2canvas(body, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: body.scrollWidth,
      windowHeight: body.scrollHeight,
    });

    // 纯白检测：整体都白 → 报错终止
    if (isCanvasSampleBlank(canvas)) {
      toast.error('PDF 内容为空白，导出已终止');
      cleanup();
      return;
    }

    // 按 A4 纵向切片
    // A4 宽 210mm 高 297mm，canvas 宽度对应 210mm
    const pageWidthMm = 210;
    const pageHeightMm = 297;
    const canvasPxPerMm = canvas.width / pageWidthMm;
    const pageHeightPx = Math.ceil(canvasPxPerMm * pageHeightMm);
    const totalHeight = canvas.height;
    const totalPages = Math.max(1, Math.ceil(totalHeight / pageHeightPx));

    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
    });

    const srcCtx = canvas.getContext('2d');
    if (!srcCtx) {
      throw new Error('无法获取 canvas 2D 上下文');
    }

    for (let i = 0; i < totalPages; i += 1) {
      if (i > 0) {
        pdf.addPage();
      }

      const yOffset = i * pageHeightPx;
      const sliceHeight = Math.min(pageHeightPx, totalHeight - yOffset);

      // 切出当前页
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;
      const pageCtx = pageCanvas.getContext('2d');
      if (!pageCtx) continue;
      pageCtx.fillStyle = '#ffffff';
      pageCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      pageCtx.drawImage(
        canvas,
        0, yOffset,           // source x, y
        canvas.width, sliceHeight, // source w, h
        0, 0,                 // dest x, y
        canvas.width, sliceHeight  // dest w, h
      );

      // 每页也做一次采样空白检测（非首页空白可能正常，但首页空白必须报）
      if (i === 0 && isCanvasSampleBlank(pageCanvas)) {
        toast.error('第 1 页内容为空白，导出已终止');
        cleanup();
        return;
      }

      const imgData = pageCanvas.toDataURL('image/jpeg', 0.95);
      pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, (sliceHeight / canvasPxPerMm));
    }

    pdf.save(`${fileName}.pdf`);
    toast.success('PDF 已导出');
  } catch (err: unknown) {
    logger.error('导出 PDF 失败', err);
    toast.error('导出 PDF 失败，请稍后重试');
  } finally {
    cleanup();
  }
}

/**
 * 检测 canvas 是否基本全白（> 99.9% 像素为纯白）
 */
export function isCanvasBlank(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const { width, height } = canvas;
  // 大图时加大采样步长，提升性能
  const step = width > 1200 ? 4 : 2;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  let whitePixels = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 4 * step) {
    total += 1;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r === 255 && g === 255 && b === 255) {
      whitePixels += 1;
    }
  }
  return total > 0 && whitePixels / total > 0.999;
}

/**
 * 等待字体、资源就绪 + 两帧 rAF，确保渲染稳定
 */
export async function waitForPrintResources(containerEl?: HTMLElement): Promise<void> {
  const fontReady = document.fonts?.ready ?? Promise.resolve();
  // 等待容器内所有图片加载完成
  let imgReady: Promise<unknown> = Promise.resolve();
  if (containerEl) {
    const imgs = containerEl.querySelectorAll('img');
    const imgPromises: Promise<unknown>[] = Array.from(imgs).map((img: HTMLImageElement) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve: () => void) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      });
    });
    imgReady = Promise.all(imgPromises);
  }
  await Promise.all([fontReady.catch(() => undefined), imgReady]);
  // 两帧 rAF，确保渲染完成
  await new Promise<void>((resolve: () => void) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
}

/**
 * 把 .a4-page 或 .paper-page 节点逐页截图并合成真 PDF 文件下载
 * @param containerEl 包含页面的容器元素
 * @param filename 下载文件名（不含 .pdf 后缀）
 * @param options.pageSelector 每页的选择器，默认 '.a4-page'
 * @param options.scale 截图清晰度，默认 2
 * @param options.onProgress 逐页进度回调
 * @param options.onPageCaptured 每页截图完成回调，返回 canvas，供调用方做白页检测等；返回 false 则中止导出
 */
export async function exportToPdf(
  containerEl: HTMLElement,
  filename: string,
  options?: {
    pageSelector?: string;
    scale?: number;
    onProgress?: (current: number, total: number) => void;
    onPageCaptured?: (
      canvas: HTMLCanvasElement,
      index: number,
      total: number,
    ) => boolean | void | Promise<boolean | void>;
  },
): Promise<void> {
  const pageSelector = options?.pageSelector || '.a4-page';
  const scale = options?.scale || 2;

  await waitForPrintResources(containerEl);

  const pages = containerEl.querySelectorAll<HTMLElement>(pageSelector);
  if (pages.length === 0) return;

  // 动态 import，首屏不加载
  const [html2canvasModule, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);
  const html2canvas = html2canvasModule.default;

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  const total = pages.length;

  for (let i = 0; i < total; i += 1) {
    const pageEl = pages[i];
    const canvas = await html2canvas(pageEl, {
      scale,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });

    // 调用方自定义钩子（白页检测等），返回 false 则中止
    if (options?.onPageCaptured) {
      const shouldContinue = await options.onPageCaptured(canvas, i, total);
      if (shouldContinue === false) return;
    }

    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    if (i > 0) {
      pdf.addPage();
    }
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);

    options?.onProgress?.(i + 1, total);
  }

  pdf.save(`${filename}.pdf`);
}

/**
 * 奇数页补空白页开关（双面打印用），localStorage 持久化
 * @param key localStorage 键名，默认 'emr-blank-page-padding'
 */
export function useBlankPagePadding(
  key = 'emr-blank-page-padding',
): [boolean, (v: boolean) => void] {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    // 默认开启：只有显式存了 'false' 才关闭
    return localStorage.getItem(key) !== 'false';
  });

  useEffect(() => {
    localStorage.setItem(key, String(enabled));
  }, [enabled, key]);

  const setEnabledWrapped = useCallback((v: boolean) => {
    setEnabled(v);
  }, []);

  return [enabled, setEnabledWrapped];
}
