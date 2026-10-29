import { toPng } from 'html-to-image';
import { logger } from '@lark-apaas/client-toolkit/logger';

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_TOP_MM = 15;
const PAGE_PADDING_BOTTOM_MM = 12;
const PAGE_PADDING_SIDE_MM = 15;

/**
 * 在源图中搜索 y 附近的最佳切割位置：对齐到行与行之间的空白间隙。
 * 向上、向下各扫描 scanRadius 像素，找到最接近 targetY 的连续空白行的中点。
 * 空白行判定：该行内深色像素（明显暗于背景）占比极低（<2%），即为行间隙。
 * 背景色从扫描区两端取样，适配浅灰/纯白等不同背景。
 */
const findBestCutY = (
  img: HTMLImageElement,
  targetY: number,
  scanRadius: number,
  contentLeft: number,
  contentWidth: number,
): number => {
  const scanCanvas = document.createElement('canvas');
  const scanHeight = Math.min(scanRadius * 2, img.naturalHeight - Math.max(0, targetY - scanRadius));
  const scanStartY = Math.max(0, Math.min(img.naturalHeight - scanHeight, targetY - scanRadius));
  scanCanvas.width = 1;
  scanCanvas.height = scanHeight;
  const scanCtx = scanCanvas.getContext('2d');
  if (!scanCtx) return targetY;

  // 先按列取样（每 8px 取一列），得到每行的平均暗像素比例，大幅减少计算量
  const sampleCols = Math.max(20, Math.floor(contentWidth / 8));
  const stepX = Math.max(1, Math.floor(contentWidth / sampleCols));
  const sampleXs: number[] = [];
  for (let x = 0; x < contentWidth; x += stepX) sampleXs.push(contentLeft + x);

  // 一次性读取整个扫描区域
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = img.naturalWidth;
  fullCanvas.height = scanHeight;
  const fullCtx = fullCanvas.getContext('2d');
  if (!fullCtx) return targetY;
  try {
    fullCtx.drawImage(img, 0, scanStartY, img.naturalWidth, scanHeight, 0, 0, img.naturalWidth, scanHeight);
  } catch (_e) {
    return targetY;
  }

  let imageData: ImageData;
  try {
    imageData = fullCtx.getImageData(0, 0, img.naturalWidth, scanHeight);
  } catch (_e) {
    return targetY;
  }
  const data = imageData.data;
  const w = img.naturalWidth;

  // 估计背景亮度：取扫描区首行和末行各 50 个点的平均亮度
  const estimateBgLuminance = (row: number): number => {
    let sum = 0;
    let count = 0;
    for (let i = 0; i < sampleXs.length && count < 40; i += 2) {
      const px = sampleXs[i];
      const idx = (row * w + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      sum += 0.299 * r + 0.587 * g + 0.114 * b;
      count += 1;
    }
    return count > 0 ? sum / count : 245;
  };

  const bgTop = estimateBgLuminance(1);
  const bgBottom = estimateBgLuminance(scanHeight - 2);
  const bgLum = (bgTop + bgBottom) / 2;
  // 暗于背景 40 以上视为文字像素
  const textThreshold = bgLum - 40;

  // 逐行计算暗像素比例
  const darkRatio: number[] = new Array(scanHeight);
  for (let y = 0; y < scanHeight; y += 1) {
    let dark = 0;
    for (let i = 0; i < sampleXs.length; i += 1) {
      const px = sampleXs[i];
      const idx = (y * w + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum < textThreshold) dark += 1;
    }
    darkRatio[y] = dark / sampleXs.length;
  }

  // 找连续空白行（暗像素比例 < 3%），取其中点，选最接近 targetY 的
  const targetRelY = targetY - scanStartY;
  let bestDist = scanRadius;
  let bestY = targetY;

  for (let y = 0; y < scanHeight; y += 1) {
    if (darkRatio[y] < 0.03) {
      const start = y;
      while (y < scanHeight && darkRatio[y] < 0.03) y += 1;
      const mid = start + Math.floor((y - start) / 2);
      const dist = Math.abs(mid - targetRelY);
      if (dist < bestDist) {
        bestDist = dist;
        bestY = scanStartY + mid;
      }
    }
  }

  return bestY;
};

const preloadImagesToDataUrl = async (root: HTMLElement): Promise<void> => {
  const imgs = root.querySelectorAll('img');
  const promises: Promise<void>[] = [];
  imgs.forEach((img: HTMLImageElement) => {
    if (!img.src || img.src.startsWith('data:')) return;
    promises.push(
      fetch(img.src)
        .then((res) => res.blob())
        .then((blob) => new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        }))
        .then((dataUrl: string) => {
          img.src = dataUrl;
          if (img.srcset) img.srcset = '';
        })
        .catch((err: unknown) => {
          logger.warn('预加载图片失败，跳过该图', img.src, err);
        })
    );
  });
  await Promise.all(promises);
};

export interface ExportA4ImageOptions {
  fileName?: string;
  onProgress?: (text: string) => void;
}

const renderPageToPng = async (
  page: HTMLElement,
  baseOptions: {
    backgroundColor: string;
    cacheBust: boolean;
    pixelRatio: number;
    imagePlaceholder: string;
    onImageErrorHandler: (event: Event) => void;
  },
): Promise<string> => {
  let dataUrl = '';
  let lastError: unknown = null;
  try {
    dataUrl = await toPng(page, baseOptions);
  } catch (firstErr: unknown) {
    lastError = firstErr;
    logger.warn('导出图片首次失败，用 pixelRatio=1.5 降级重试', firstErr);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      dataUrl = await toPng(page, { ...baseOptions, pixelRatio: 1.5 });
    } catch (secondErr: unknown) {
      lastError = secondErr;
      logger.warn('导出图片降级重试也失败，最后用 skipAutoScale 尝试', secondErr);
      try {
        dataUrl = await toPng(page, {
          ...baseOptions,
          pixelRatio: 1,
          skipAutoScale: true,
          skipFonts: true,
        });
      } catch (thirdErr: unknown) {
        lastError = thirdErr;
        logger.error('导出图片所有重试均失败', thirdErr);
        throw lastError;
      }
    }
  }

  if (!dataUrl || dataUrl.length < 1000) {
    throw new Error('导出图片数据为空或过小');
  }
  return dataUrl;
};

const downloadDataUrl = (dataUrl: string, fileName: string): void => {
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/** 判断元素是否为块级排版单元（段落级，不应再拆到行内） */
const isBlockUnit = (el: HTMLElement): boolean => {
  const tag = el.tagName.toLowerCase();
  const blockTags = new Set([
    'p', 'div', 'li', 'tr', 'section', 'article', 'header', 'footer',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'table', 'thead', 'tbody', 'ul', 'ol', 'blockquote', 'pre',
  ]);
  if (blockTags.has(tag)) return true;
  const display = el.style.display;
  return display === 'block' || display === 'flex' || display === 'grid';
};

/**
 * 递归收集分页单元：
 * - 优先展开子元素，直到遇到文本级（子元素中含文本节点）或单个块级子元素为止
 * - 最小粒度为块级元素（段落、列表项、表格行等），不拆到行内
 * - 这样既能避免大片空白，又不会截断文字行
 */
const collectPaginationUnits = (node: HTMLElement): HTMLElement[] => {
  const directChildren = Array.from(node.children) as HTMLElement[];

  // 子元素数量足够，直接作为单元
  if (directChildren.length >= 4) {
    return directChildren;
  }

  // 递归展开：每个子元素如果有多个块级子元素且不含文本节点，就展开
  const expandRecursive = (el: HTMLElement, depth: number): HTMLElement[] => {
    // 限制递归深度，防止极端嵌套下展开过细
    if (depth > 4) return [el];

    const children = Array.from(el.children) as HTMLElement[];
    // 只有 0 或 1 个子元素，不再展开
    if (children.length < 2) return [el];

    // 检查当前元素是否包含直接文本内容（非空）
    const hasDirectText = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent && n.textContent.trim().length > 0
    );
    // 有直接文本说明是段落级，不再展开（避免文字被拆行跨页）
    if (hasDirectText) return [el];

    // 子元素都是块级且数量 >= 2，展开
    const allBlock = children.every((c) => isBlockUnit(c));
    if (!allBlock) return [el];

    const result: HTMLElement[] = [];
    for (const child of children) {
      result.push(...expandRecursive(child, depth + 1));
    }
    return result;
  };

  const units: HTMLElement[] = [];
  for (const child of directChildren) {
    units.push(...expandRecursive(child, 0));
  }

  return units.length > 0 ? units : directChildren;
};

const createPageContainer = (
  paddingTop: string,
  paddingBottom: string,
  paddingLeft: string,
  paddingRight: string,
): HTMLElement => {
  const page = document.createElement('div');
  page.style.width = `${PAGE_WIDTH_MM}mm`;
  page.style.boxSizing = 'border-box';
  page.style.background = '#fff';
  page.style.position = 'relative';
  page.style.overflow = 'hidden';
  page.style.paddingTop = paddingTop;
  page.style.paddingBottom = paddingBottom;
  page.style.paddingLeft = paddingLeft;
  page.style.paddingRight = paddingRight;
  return page;
};

/** 检查元素是否设置了强制分页（page-break-before/after: always 或 break-before/after: page） */
const hasPageBreakBefore = (el: HTMLElement): boolean => {
  const style = getComputedStyle(el);
  const val = (style as CSSStyleDeclaration & { pageBreakBefore?: string }).pageBreakBefore || style.breakBefore;
  return val === 'always' || val === 'page' || val === 'left' || val === 'right';
};

const layoutPages = (
  units: HTMLElement[],
  pageContentHeight: number,
  paddingTop: string,
  paddingBottom: string,
  paddingLeft: string,
  paddingRight: string,
): HTMLElement[] => {
  const pages: HTMLElement[] = [];

  const ensurePage = (idx: number): HTMLElement => {
    while (pages.length <= idx) {
      const page = createPageContainer(paddingTop, paddingBottom, paddingLeft, paddingRight);
      pages.push(page);
    }
    return pages[idx];
  };

  let currentPageIdx = 0;
  ensurePage(0);

  for (const unit of units) {
    const clone = unit.cloneNode(true) as HTMLElement;

    // 处理强制分页符：如果该单元需要前置分页且当前页已有内容，换到新页
    if (hasPageBreakBefore(unit) && pages[currentPageIdx].children.length > 0) {
      currentPageIdx += 1;
      ensurePage(currentPageIdx);
    }

    const currentPage = pages[currentPageIdx];
    currentPage.appendChild(clone);

    // 测量当前页内容是否超出
    const contentH = currentPage.scrollHeight;
    if (contentH > pageContentHeight + 1) {
      // 超出，移除并放入下一页
      currentPage.removeChild(clone);
      currentPageIdx += 1;
      const nextPage = ensurePage(currentPageIdx);
      nextPage.appendChild(clone);

      // 单个元素自身超过一页内容高度时，仍然独占一页（顶部对齐，底部留白）
      // 这与 break-inside: avoid 行为一致
    }
  }

  // 移除最后可能存在的空页（无任何子元素）
  while (pages.length > 0 && pages[pages.length - 1].children.length === 0) {
    pages.pop();
  }

  // 移除内容高度极小的末页（视觉上接近空白，阈值约 20px）
  const paddingTopVal = parseFloat(paddingTop) || 0;
  const paddingBottomVal = parseFloat(paddingBottom) || 0;
  const MIN_CONTENT_HEIGHT_PX = 20;
  while (pages.length > 1) {
    const lastPage = pages[pages.length - 1];
    const contentH = lastPage.scrollHeight - paddingTopVal - paddingBottomVal;
    if (contentH < MIN_CONTENT_HEIGHT_PX) {
      pages.pop();
    } else {
      break;
    }
  }

  return pages;
};

export async function exportA4PagedImages(
  node: HTMLElement,
  options: ExportA4ImageOptions = {}
): Promise<void> {
  const { fileName = '导出图片', onProgress } = options;

  const parentNode = node.parentNode;
  const nextSibling = node.nextSibling;
  const prevStyle = node.getAttribute('style') || '';

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;';
  const loadingText = document.createElement('div');
  loadingText.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:14px;color:#4a5568;z-index:100000;';
  loadingText.textContent = '正在生成图片...';
  document.body.appendChild(overlay);
  document.body.appendChild(loadingText);

  const setProgress = (text: string): void => {
    loadingText.textContent = text;
    if (onProgress) onProgress(text);
  };

  const restore = (): void => {
    if (parentNode) {
      if (nextSibling) {
        parentNode.insertBefore(node, nextSibling);
      } else {
        parentNode.appendChild(node);
      }
    }
    if (prevStyle) {
      node.setAttribute('style', prevStyle);
    } else {
      node.removeAttribute('style');
    }
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (loadingText.parentNode) loadingText.parentNode.removeChild(loadingText);
  };

  try {
    overlay.appendChild(node);
    node.style.setProperty('display', 'block', 'important');
    node.style.setProperty('position', 'relative', 'important');
    node.style.setProperty('left', 'auto', 'important');
    node.style.setProperty('top', 'auto', 'important');
    node.style.setProperty('visibility', 'visible', 'important');
    node.style.setProperty('opacity', '1', 'important');
    node.style.setProperty('z-index', '1', 'important');
    node.style.setProperty('pointer-events', 'none', 'important');
    node.style.setProperty('clip-path', 'none', 'important');
    node.style.setProperty('transform', 'none', 'important');
    node.style.setProperty('filter', 'none', 'important');
    node.style.setProperty('height', 'auto', 'important');
    node.style.setProperty('overflow', 'visible', 'important');
    node.style.setProperty('background-color', '#ffffff', 'important');
    node.style.setProperty('box-sizing', 'border-box', 'important');
    node.style.setProperty('color', '#1a202c', 'important');
    // 如果节点自带 padding（标记为 data-no-export-padding），仅强制 A4 宽度，保留其自身 padding
    // 否则统一设为 A4 宽度 + 标准 padding
    const hasOwnPadding = node.hasAttribute('data-no-export-padding');
    node.style.setProperty('width', `${PAGE_WIDTH_MM}mm`, 'important');
    node.style.setProperty('margin', '0', 'important');
    node.style.setProperty('max-width', 'none', 'important');
    if (!hasOwnPadding) {
      node.style.setProperty(
        'padding',
        `${PAGE_PADDING_TOP_MM}mm ${PAGE_PADDING_SIDE_MM}mm ${PAGE_PADDING_BOTTOM_MM}mm ${PAGE_PADDING_SIDE_MM}mm`,
        'important'
      );
    }

    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch (fontErr: unknown) {
        logger.warn('等待字体加载失败', fontErr);
      }
    }

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => setTimeout(resolve, 200));

    if (!node.innerText || node.innerText.trim().length < 5) {
      logger.warn('导出图片前检测到内容为空，再等 300ms 重试');
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }

    const width = node.offsetWidth;
    const height = node.offsetHeight;
    if (width < 100 || height < 100) {
      throw new Error(`容器尺寸异常: ${width}x${height}`);
    }

    setProgress('正在处理图片资源...');
    try {
      await preloadImagesToDataUrl(node);
    } catch (imgErr: unknown) {
      logger.warn('图片预加载部分失败，继续导出', imgErr);
    }

    const pixelRatio = Math.min(3, width > 0 ? 2480 / width : 3);
    const pngOptions = {
      backgroundColor: '#ffffff',
      cacheBust: false,
      pixelRatio,
      imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      onImageErrorHandler: (event: Event) => {
        logger.warn('导出图片时图片加载失败', event);
      },
    };

    // 计算每页内容高度
    const pageHeightPx = width * (PAGE_HEIGHT_MM / PAGE_WIDTH_MM);
    const cs = getComputedStyle(node);
    const paddingTopVal = parseFloat(cs.paddingTop);
    const paddingBottomVal = parseFloat(cs.paddingBottom);
    const paddingLeftVal = parseFloat(cs.paddingLeft);
    const paddingRightVal = parseFloat(cs.paddingRight);
    const pageContentHeight = pageHeightPx - paddingTopVal - paddingBottomVal;

    setProgress('正在排版分页...');

    // 对标记了 data-no-export-padding 的节点，
    // 直接渲染整个节点到一张完整图，再按 A4 页高裁切分页。
    // 优势：完美保留所有原始样式（border、padding、绝对定位等），内容绝不截断
    if (hasOwnPadding) {
      setProgress('正在渲染完整内容...');
      const fullDataUrl = await renderPageToPng(node, pngOptions);

      const contentHeightPx = height - paddingTopVal - paddingBottomVal;
      const perPageContentHeight = pageHeightPx - paddingTopVal - paddingBottomVal;

      setProgress('正在裁切分页...');
      const img = new Image();
      img.src = fullDataUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('图片加载失败'));
      });

      const scale = img.naturalWidth / width;
      const realPageWidth = img.naturalWidth;
      const realPageHeight = Math.floor(pageHeightPx * scale);
      const realPaddingTop = paddingTopVal * scale;
      const realPaddingBottom = paddingBottomVal * scale;
      const realPaddingLeft = paddingLeftVal * scale;
      const realContentWidth = realPageWidth - realPaddingLeft - paddingRightVal * scale;
      const realPerPageContentHeight = perPageContentHeight * scale;
      const totalContentHeight = contentHeightPx * scale;

      // 预计算每页的内容切割位置（对齐到行间隙）
      // pageCutYs[i] = 第 i 页内容的结束 Y 坐标（源图像素，相对于 paddingTop 之后的内容起点）
      const pageCutYs: number[] = [];
      const SCAN_RADIUS_PX = Math.max(32, Math.floor(80 * scale));
      let currentContentY = 0; // 当前内容起始 Y（相对内容区域顶部）

      while (currentContentY < totalContentHeight - 1) {
        const idealEndY = currentContentY + realPerPageContentHeight;
        if (idealEndY >= totalContentHeight - 1) {
          pageCutYs.push(totalContentHeight);
          break;
        }
        // 在 idealEndY 附近找最佳切割点（只向上找，避免内容超出页面底部）
        const absoluteTargetY = realPaddingTop + idealEndY; // 源图中的绝对 Y
        const absoluteBestY = findBestCutY(
          img,
          absoluteTargetY,
          SCAN_RADIUS_PX,
          Math.floor(realPaddingLeft),
          Math.floor(realContentWidth),
        );
        // 转换回相对内容区域的 Y
        let bestContentEndY = absoluteBestY - realPaddingTop;
        // 确保不超过 perPageContentHeight（向上取切割点）
        if (bestContentEndY > idealEndY) {
          bestContentEndY = idealEndY;
        }
        // 确保至少前进 80% 页高（防止找的空白太靠上导致每页内容太少）
        const minAdvance = realPerPageContentHeight * 0.7;
        if (bestContentEndY - currentContentY < minAdvance) {
          bestContentEndY = currentContentY + minAdvance;
        }
        // 最后一页：如果剩余内容不足一页高，直接收到底部
        if (totalContentHeight - bestContentEndY < realPerPageContentHeight * 0.3) {
          bestContentEndY = totalContentHeight;
        }
        pageCutYs.push(bestContentEndY);
        currentContentY = bestContentEndY;
      }

      const totalPages = pageCutYs.length;
      let prevCutY = 0;

      for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
        setProgress(`正在生成第 ${pageIdx + 1} / ${totalPages} 页...`);
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = realPageWidth;
        pageCanvas.height = realPageHeight;
        const ctx = pageCanvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 不可用');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, realPageWidth, realPageHeight);

        const contentEndY = pageCutYs[pageIdx];
        const contentStartY = prevCutY;
        const thisPageContentPx = contentEndY - contentStartY;
        const srcY = Math.floor(realPaddingTop + contentStartY);
        const srcHeight = Math.floor(thisPageContentPx);
        const maxSrcHeight = img.naturalHeight - srcY;
        const finalSrcHeight = Math.min(srcHeight, maxSrcHeight);

        if (finalSrcHeight > 0) {
          ctx.drawImage(
            img,
            realPaddingLeft, srcY, realContentWidth, finalSrcHeight,
            realPaddingLeft, realPaddingTop, realContentWidth, finalSrcHeight
          );
        }

        const pageDataUrl = pageCanvas.toDataURL('image/png');
        const pageNum = pageIdx + 1;
        const pageFileName = totalPages > 1
          ? `${fileName}_第${pageNum}页.png`
          : `${fileName}.png`;
        downloadDataUrl(pageDataUrl, pageFileName);
        prevCutY = contentEndY;
        if (pageIdx < totalPages - 1) {
          await new Promise<void>((resolve) => setTimeout(resolve, 100));
        }
      }

      setProgress('导出完成');
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
      restore();
      return;
    }

    // 以下为通用单元拆分分页模式（适用于未标记 data-no-export-padding 的节点）
    // 收集可分页的子元素
    const units = collectPaginationUnits(node);

    // 流式排版到多个页面
    const pages = layoutPages(
      units,
      pageContentHeight,
      cs.paddingTop,
      cs.paddingBottom,
      cs.paddingLeft,
      cs.paddingRight,
    );

    if (pages.length === 0) {
      throw new Error('排版后无内容可导出');
    }

    // 把所有页面放进一个临时容器（离屏渲染用）
    const pageStage = document.createElement('div');
    pageStage.style.cssText = 'position:fixed;left:-99999px;top:0;display:flex;flex-direction:column;gap:20px;background:#fff;';
    for (const page of pages) {
      // 统一设置 A4 高度，保证每页都是标准 A4 比例
      page.style.height = `${PAGE_HEIGHT_MM}mm`;
      pageStage.appendChild(page);
    }
    overlay.appendChild(pageStage);

    // 等待一帧让布局稳定
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const totalPages = pages.length;

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
      setProgress(`正在生成第 ${pageIdx + 1} / ${totalPages} 页...`);

      const pageDataUrl = await renderPageToPng(pages[pageIdx], pngOptions);

      const pageNum = pageIdx + 1;
      const pageFileName = totalPages > 1
        ? `${fileName}_第${pageNum}页.png`
        : `${fileName}.png`;
      downloadDataUrl(pageDataUrl, pageFileName);

      if (pageIdx < totalPages - 1) {
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
      }
    }

    setProgress('导出完成');
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
  } finally {
    restore();
  }
}

export function exportSelectorAsImage(
  selector: string,
  options: ExportA4ImageOptions = {}
): void {
  const node = document.querySelector<HTMLElement>(selector);
  if (!node) {
    logger.warn('导出图片：未找到元素', selector);
    return;
  }
  exportA4PagedImages(node, options).catch((err: unknown) => {
    logger.error('导出图片失败', err);
  });
}
