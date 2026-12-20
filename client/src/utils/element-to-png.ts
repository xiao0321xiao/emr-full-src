/**
 * 把页面上已经渲染好的 DOM 节点截成 PNG（dataURL）。
 *
 * 用途：票据详情页需要"长按保存到相册"，只有真正的 <img> 才能被手机浏览器长按识别，
 * DOM 排版的长图长按只会弹出文字选择。这里沿用导出图片同源渲染的思路：
 * 克隆节点 → 内联 SVG 先栅格化成 PNG（html2canvas 对内联 SVG/文字沿路径支持不稳）
 * → 等图片就绪 → html2canvas 按倍数截取 → 返回 dataURL。
 */
import { replaceSvgWithPng } from './svg-to-png';


async function waitImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          img.onload = () => resolve();
          img.onerror = () => resolve();
        }),
    ),
  );
}

/**
 * html2canvas 不支持 mix-blend-mode：用 multiply 压白底的印章会被当成普通图片盖上去，
 * 白字白底直接遮住票面文字。这里把印章里的近白像素抹成透明、去掉混合模式，
 * 视觉上等价于 multiply。
 */
async function flattenSeals(root: HTMLElement): Promise<void> {
  const nodes = Array.from(root.querySelectorAll('img')) as HTMLImageElement[];
  for (const node of nodes) {
    try {
      if (getComputedStyle(node).mixBlendMode === 'normal') continue;
      if (!node.complete) {
        await new Promise<void>((resolve) => {
          node.onload = () => resolve();
          node.onerror = () => resolve();
        });
      }
      const w = node.naturalWidth;
      const h = node.naturalHeight;
      if (!w || !h) continue;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.drawImage(node, 0, 0, w, h);
      const bmp = ctx.getImageData(0, 0, w, h);
      const d = bmp.data;
      for (let i = 0; i < d.length; i += 4) {
        const white = Math.min(d[i], d[i + 1], d[i + 2]);
        if (white < 150) continue;
        /* 印章的白色字/白底在 multiply 下会透出底纹，这里按"越白越透明"还原 */
        d[i + 3] = white >= 195 ? 0 : Math.round(d[i + 3] * ((195 - white) / 45));
      }
      ctx.putImageData(bmp, 0, 0);
      node.src = canvas.toDataURL('image/png');
      node.style.mixBlendMode = 'normal';
    } catch {
      /* 跨域等异常保持原样 */
    }
  }
}

/**
 * @param node 已经按设计宽度渲染好的容器（像素宽度固定，不要在它上面做缩放）
 * @param scale 输出倍率，2 表示 2 倍图
 */
export async function elementToPng(node: HTMLElement, scale = 2): Promise<string> {
  const width = node.offsetWidth || Number(node.style.width) || 900;
  const holder = document.createElement('div');
  holder.style.cssText = `position:fixed;left:-20000px;top:0;width:${width}px;background:#ffffff;z-index:-1;pointer-events:none;`;
  const clone = node.cloneNode(true) as HTMLElement;
  clone.style.position = 'static';
  clone.style.left = '0';
  clone.style.width = `${width}px`;
  clone.style.background = '#ffffff';
  holder.appendChild(clone);
  document.body.appendChild(holder);
  try {
    await replaceSvgWithPng(clone, { whiteBg: false });
    await waitImages(clone);
    await flattenSeals(clone);
    await waitImages(clone);
    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(clone, {
      scale,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: width,
      width,
    });
    return canvas.toDataURL('image/png');
  } finally {
    holder.remove();
  }
}
