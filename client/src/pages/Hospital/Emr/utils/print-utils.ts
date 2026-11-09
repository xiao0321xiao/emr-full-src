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
import { logger } from '@lark-apaas/client-toolkit';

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
    (_, attrs: string) => `<body${attrs} style="visibility: visible !important; display: block !important; margin: 0; background: #fff;">`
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
  @page { size: A4 portrait; margin: 0; }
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
 *   3. 逐页串行截图（html2canvas y/height 限定单页区域），每页截图后立刻写入 PDF 并释放 canvas
 *   4. 每页之间 2 帧 rAF 让位，避免浏览器卡死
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

  // A4 纵向 @ 96dpi：宽 210mm ≈ 794px，高 297mm ≈ 1123px
  // A4 横向 @ 96dpi：宽 297mm ≈ 1123px，高 210mm ≈ 794px
  const PORTRAIT_WIDTH_PX = 794;
  const PORTRAIT_HEIGHT_PX = 1123;
  const LANDSCAPE_WIDTH_PX = 1123;
  const LANDSCAPE_HEIGHT_PX = 794;
  const PORTRAIT_WIDTH_MM = 210;
  const PORTRAIT_HEIGHT_MM = 297;
  const LANDSCAPE_WIDTH_MM = 297;
  const LANDSCAPE_HEIGHT_MM = 210;
  const SCALE = 1.5; // 高 DPI 但控制内存
  const JPEG_QUALITY = 0.92;
  const TOTAL_TIMEOUT_MS = 120_000; // 总超时 120 秒
  const PAGE_TIMEOUT_MS = 30_000;   // 单页超时 30 秒
  const IMG_WAIT_TIMEOUT_MS = 5000; // 图片等待最多 5 秒

  let loadingId: string | number = toast.loading('正在准备导出 PDF...');

  // 离屏容器：宽度足以容纳横版页
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    left: -99999px;
    top: 0;
    width: ${LANDSCAPE_WIDTH_PX}px; /* 横版 A4 宽 @ 96dpi，足够容纳纵向页 */
    background: #fff;
    z-index: -1;
    pointer-events: none;
    overflow: hidden;
  `;

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width: 100%; border: none; display: block;';
  iframe.height = String(PORTRAIT_HEIGHT_PX);
  container.appendChild(iframe);
  document.body.appendChild(container);

  let cancelled = false;

  const cleanup = (): void => {
    cancelled = true;
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
    toast.dismiss(loadingId);
  };

  try {
    // 整体超时保护：120 秒
    const totalTimeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        const err = new Error('PDF 导出超时');
        err.name = 'TimeoutError';
        reject(err);
      }, TOTAL_TIMEOUT_MS);
    });

    await Promise.race([
      (async () => {
        const doc = iframe.contentDocument;
        if (!doc) {
          throw new Error('无法创建 iframe 文档');
        }

        // 给 body 加可见性保证，防止继承宿主样式；加 pdf-export 类抑制屏幕预览的纸张效果
        const htmlWithBodyGuarantee = fullHtml.replace(
          /<body([^>]*)>/i,
          (_, attrs: string) => `<body${attrs} class="pdf-export print-clean-mode" style="visibility: visible !important; display: block !important; margin: 0; padding: 0; background: #fff;">`
        );

        doc.open();
        doc.write(htmlWithBodyGuarantee);
        doc.close();

        const iframeDoc = iframe.contentDocument;
        const iframeWin = iframe.contentWindow;
        const body = iframeDoc?.body;
        if (!body) {
          throw new Error('iframe body 未就绪');
        }

        // 注入打印清理样式（隐藏装饰横线、花括号、单选圆圈等）
        const cleanStyle = iframeDoc.createElement('style');
        cleanStyle.textContent = `
          .input-underline, .border-dashed, [class*="divider"]:not(table *):not(table),
          .brace-field-trigger > span:first-child, .brace-field-trigger > span:last-child,
          .field-placeholder::before, input::placeholder, textarea::placeholder,
          [class*="calendar-icon"], [class*="chevron"]:not(button), .select-arrow,
          input[type="radio"]::before, input[type="radio"],
          .radio-circle, [class*="badge"]:not([class*="sign"]),
          .section-edit-bar, .field-toolbar {
            display: none !important;
          }
          input, textarea, select {
            border: none !important;
            background: transparent !important;
            outline: none !important;
          }
          .signature-line {
            border-bottom: 1px solid #000 !important;
          }
          table, th, td {
            border-color: #000 !important;
          }
        `;
        iframeDoc.head.appendChild(cleanStyle);

        if (cancelled) return;

        // ---------- 资源预加载 ----------
        // 1. 等 iframe 内 document.fonts.ready
        const iframeFonts = (iframeDoc as Document & { fonts?: { ready: Promise<void> } }).fonts?.ready;
        if (iframeFonts) {
          await iframeFonts.catch(() => undefined);
        }

        if (cancelled) return;

        // 2. 等 iframe 内所有 img complete（最多 5 秒）
        const allImgs: NodeListOf<HTMLImageElement> = iframeDoc.querySelectorAll('img');
        if (allImgs.length > 0) {
          let imgDone = false;
          const imgPromise = new Promise<void>((resolve) => {
            let remaining = allImgs.length;
            let imgTimeoutId: ReturnType<typeof setTimeout> | undefined;
            const onOneDone = (): void => {
              remaining -= 1;
              if (remaining <= 0 && !imgDone) {
                imgDone = true;
                if (imgTimeoutId) clearTimeout(imgTimeoutId);
                resolve();
              }
            };
            allImgs.forEach((img: HTMLImageElement) => {
              if (img.complete) {
                onOneDone();
              } else {
                img.addEventListener('load', onOneDone, { once: true });
                img.addEventListener('error', onOneDone, { once: true });
              }
            });
            // 兜底：5 秒超时不等了
            imgTimeoutId = setTimeout(() => {
              if (!imgDone) {
                imgDone = true;
                resolve();
              }
            }, IMG_WAIT_TIMEOUT_MS);
          });
          await imgPromise;
        }

        if (cancelled) return;

        // 2 帧 rAF 确保渲染稳定
        const rafBind = iframeWin ? iframeWin.requestAnimationFrame.bind(iframeWin) : requestAnimationFrame;
        await new Promise<void>((resolve) => {
          rafBind(() => rafBind(() => resolve()));
        });

        if (cancelled) return;

        // 自适应 iframe 高度到内容总高度
        const bodyHeight = body.scrollHeight;
        iframe.height = String(bodyHeight + 50);

        // 再等一帧让高度调整生效
        await new Promise<void>((resolve) => {
          rafBind(() => resolve());
        });

        if (cancelled) return;

        // ---------- 收集所有页面元素 ----------
        // 支持混合方向：纵向 .doc-page，横版 .doc-page.doc-page-landscape
        const pageEls = Array.from(body.querySelectorAll<HTMLElement>('.doc-page'));

        let pdf: InstanceType<typeof jsPDF> | null = null;

        if (pageEls.length > 0) {
          // ===== 有 .doc-page 包装：逐元素截图，支持混合方向 =====
          // .doc-page-landscape 内部可能有多个 .landscape-page（医嘱单多页），需逐页截图
          interface PdfPage {
            el: HTMLElement;
            isLandscape: boolean;
          }
          const pdfPages: PdfPage[] = [];
          for (const pageEl of pageEls) {
            if (pageEl.classList.contains('doc-page-landscape')) {
              const innerPages = pageEl.querySelectorAll<HTMLElement>('.landscape-page');
              if (innerPages.length > 0) {
                innerPages.forEach((p) => pdfPages.push({ el: p, isLandscape: true }));
              } else {
                pdfPages.push({ el: pageEl, isLandscape: true });
              }
            } else {
              pdfPages.push({ el: pageEl, isLandscape: false });
            }
          }

          const totalPages = pdfPages.length;
          toast.loading(`正在生成 PDF（第 1/${totalPages} 页）...`, { id: loadingId });

          pdf = new jsPDF({
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait',
          });

          // ---------- 逐页串行渲染 ----------
          for (let i = 0; i < totalPages; i += 1) {
            if (cancelled) return;

            const { el: pageEl, isLandscape } = pdfPages[i];
            const pageWpx = isLandscape ? LANDSCAPE_WIDTH_PX : PORTRAIT_WIDTH_PX;
            const pageHpx = isLandscape ? LANDSCAPE_HEIGHT_PX : PORTRAIT_HEIGHT_PX;
            const pageWmm = isLandscape ? LANDSCAPE_WIDTH_MM : PORTRAIT_WIDTH_MM;
            const pageHmm = isLandscape ? LANDSCAPE_HEIGHT_MM : PORTRAIT_HEIGHT_MM;
            const orientation = isLandscape ? 'landscape' : 'portrait';

            // 单页超时 30 秒
            const pageTimeoutPromise = new Promise<never>((_, reject) => {
              setTimeout(() => {
                const err = new Error(`第 ${i + 1} 页渲染超时`);
                err.name = 'PageTimeoutError';
                reject(err);
              }, PAGE_TIMEOUT_MS);
            });

            let pageCanvas: HTMLCanvasElement | null = null;

            try {
              pageCanvas = await Promise.race([
                html2canvas(pageEl, {
                  scale: SCALE,
                  useCORS: true,
                  backgroundColor: '#ffffff',
                  logging: false,
                  windowWidth: pageWpx,
                  windowHeight: pageHpx,
                }),
                pageTimeoutPromise,
              ]) as HTMLCanvasElement;
            } catch (pageErr: unknown) {
              const msg = pageErr instanceof Error ? pageErr.message : String(pageErr);
              throw new Error(`第 ${i + 1} 页失败：${msg}`);
            }

            if (cancelled) {
              if (pageCanvas) {
                pageCanvas.width = 0;
                pageCanvas.height = 0;
                pageCanvas = null;
              }
              return;
            }

            // 首页空白检测
            if (i === 0 && isCanvasSampleBlank(pageCanvas)) {
              pageCanvas.width = 0;
              pageCanvas.height = 0;
              pageCanvas = null;
              throw new Error('第 1 页内容为空白，导出已终止');
            }

            const imgData = pageCanvas.toDataURL('image/jpeg', JPEG_QUALITY);

            if (i > 0) {
              pdf.addPage([pageWmm, pageHmm], orientation as 'portrait' | 'landscape');
            } else {
              // 首页如果是横版，需要重建 pdf（jsPDF 构造后不能改首页方向）
              if (isLandscape) {
                pdf.deletePage(1);
                pdf.addPage([pageWmm, pageHmm], 'landscape');
              }
            }
            pdf.addImage(imgData, 'JPEG', 0, 0, pageWmm, pageHmm);

            // 释放 canvas 内存
            pageCanvas.width = 0;
            pageCanvas.height = 0;
            pageCanvas = null;

            // 更新进度
            toast.loading(`正在生成 PDF（第 ${i + 1}/${totalPages} 页）...`, { id: loadingId });

            // 每页之间 2 帧 rAF 让位，避免浏览器卡死
            if (i < totalPages - 1) {
              await new Promise<void>((resolve) => {
                rafBind(() => rafBind(() => resolve()));
              });
            }

            if (cancelled) return;
          }
        } else {
          // ===== 无 .doc-page 包装：滚动窗口方式（兼容独立文书页面） =====
          const totalPages = Math.max(1, Math.ceil(bodyHeight / PORTRAIT_HEIGHT_PX));
          toast.loading(`正在生成 PDF（第 1/${totalPages} 页）...`, { id: loadingId });

          pdf = new jsPDF({
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait',
          });

          for (let i = 0; i < totalPages; i += 1) {
            if (cancelled) return;

            const pageOffsetPx = i * PORTRAIT_HEIGHT_PX;
            const remainingHeight = bodyHeight - pageOffsetPx;
            const pageHeightPx = Math.min(PORTRAIT_HEIGHT_PX, remainingHeight);

            const pageTimeoutPromise = new Promise<never>((_, reject) => {
              setTimeout(() => {
                const err = new Error(`第 ${i + 1} 页渲染超时`);
                err.name = 'PageTimeoutError';
                reject(err);
              }, PAGE_TIMEOUT_MS);
            });

            let pageCanvas: HTMLCanvasElement | null = null;

            try {
              pageCanvas = await Promise.race([
                html2canvas(body, {
                  scale: SCALE,
                  useCORS: true,
                  backgroundColor: '#ffffff',
                  logging: false,
                  y: pageOffsetPx,
                  height: pageHeightPx,
                  windowWidth: PORTRAIT_WIDTH_PX,
                  windowHeight: pageHeightPx,
                }),
                pageTimeoutPromise,
              ]) as HTMLCanvasElement;
            } catch (pageErr: unknown) {
              const msg = pageErr instanceof Error ? pageErr.message : String(pageErr);
              throw new Error(`第 ${i + 1} 页失败：${msg}`);
            }

            if (cancelled) {
              if (pageCanvas) {
                pageCanvas.width = 0;
                pageCanvas.height = 0;
                pageCanvas = null;
              }
              return;
            }

            if (i === 0 && isCanvasSampleBlank(pageCanvas)) {
              pageCanvas.width = 0;
              pageCanvas.height = 0;
              pageCanvas = null;
              throw new Error('第 1 页内容为空白，导出已终止');
            }

            const renderedHeightPx = pageCanvas.height / SCALE;
            const pageHeightMm = (renderedHeightPx / PORTRAIT_WIDTH_PX) * PORTRAIT_WIDTH_MM;

            const imgData = pageCanvas.toDataURL('image/jpeg', JPEG_QUALITY);

            if (i > 0) {
              pdf.addPage();
            }
            pdf.addImage(imgData, 'JPEG', 0, 0, PORTRAIT_WIDTH_MM, pageHeightMm);

            pageCanvas.width = 0;
            pageCanvas.height = 0;
            pageCanvas = null;

            toast.loading(`正在生成 PDF（第 ${i + 1}/${totalPages} 页）...`, { id: loadingId });

            if (i < totalPages - 1) {
              await new Promise<void>((resolve) => {
                rafBind(() => rafBind(() => resolve()));
              });
            }

            if (cancelled) return;
          }
        }

        if (cancelled) return;
        if (pdf) {
          pdf.save(`${fileName}.pdf`);
          toast.success('PDF 已导出');
        }
      })(),
      totalTimeoutPromise,
    ]);
  } catch (err: unknown) {
    logger.error('导出 PDF 失败', err);
    const isTimeout = err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'PageTimeoutError');
    const detailMsg = err instanceof Error ? err.message : String(err);
    const msg = isTimeout
      ? `PDF 导出超时：${detailMsg || '请重试'}`
      : `PDF 导出失败：${detailMsg || '未知错误'}`;
    toast.error(msg);
    throw err;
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
  const { toast } = await import('sonner');
  const pageSelector = options?.pageSelector || '.a4-page';
  const scale = options?.scale || 2;

  await waitForPrintResources(containerEl);

  const pages = containerEl.querySelectorAll<HTMLElement>(pageSelector);
  if (pages.length === 0) return;

  const loadingId = toast.loading('正在准备导出 PDF...');

  try {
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
      toast.loading(`正在生成 PDF（第 ${i + 1}/${total} 页）...`, { id: loadingId });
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
    toast.success('PDF 已导出', { id: loadingId });
  } catch (err: unknown) {
    logger.error('exportToPdf 失败', err);
    const msg = err instanceof Error ? err.message : String(err);
    toast.error('导出 PDF 失败：' + (msg || '未知错误'), { id: loadingId });
    throw err;
  }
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
