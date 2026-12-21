/**
 * 导出 Word 前把内联 SVG 图表栅格化为 PNG。
 * html-docx-js 只能内嵌 <img>，SVG 会被丢弃；这里按 viewBox 尺寸 2 倍渲染成白底 PNG，
 * 保证条形图、雷达图在 Word 里同样可见。转换失败的 SVG 保留原样，不影响其余内容。
 */
export async function replaceSvgWithPng(
  root: HTMLElement,
  options: { whiteBg?: boolean } = {},
): Promise<void> {
  const { whiteBg = true } = options;
  const svgs = Array.from(root.querySelectorAll('svg'));
  for (const svg of svgs) {
    try {
      let w = 0;
      let h = 0;
      /* 优先按页面实际渲染尺寸栅格化：二维码/图表的 viewBox 往往只是模块网格
         （例如 33×33），若直接拿 viewBox 当输出尺寸，200px 的二维码会被压成 33px */
      const rect = svg.getBoundingClientRect();
      if (rect.width >= 2 && rect.height >= 2) {
        w = Math.round(rect.width);
        h = Math.round(rect.height);
      }
      const vb = svg.getAttribute('viewBox');
      if ((!w || !h) && vb) {
        const parts = vb.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          w = parts[2];
          h = parts[3];
        }
      }
      if (!w || !h) {
        w = Number(svg.getAttribute('width')) || 600;
        h = Number(svg.getAttribute('height')) || 200;
      }

      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(w));
      clone.setAttribute('height', String(h));
      /* 绝对定位/left/top 这类样式会把图形挤出 164x88 的画布，栅格化时去掉，替换后的 img 再带上 */
      const originalStyle = svg.getAttribute('style') || '';
      clone.removeAttribute('style');

      // 白底，避免 Word 里透明背景叠加灰底；票据截图时要保持透明，否则会盖住下层标题
      if (whiteBg) {
        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bg.setAttribute('x', '0');
        bg.setAttribute('y', '0');
        bg.setAttribute('width', String(w));
        bg.setAttribute('height', String(h));
        bg.setAttribute('fill', '#ffffff');
        clone.insertBefore(bg, clone.firstChild);
      }

      const xml = new XMLSerializer().serializeToString(clone);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('SVG 渲染失败'));
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
      });

      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas 不可用');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const out = document.createElement('img');
      out.src = canvas.toDataURL('image/png');
      // Word 正文宽度约 170mm（A4 减 20mm 页边距），按 620px 收口避免图表溢出页面
      const targetW = Math.min(w, 620);
      const targetH = Math.round((h * targetW) / w);
      const keepStyle = originalStyle.trim();
      out.setAttribute(
        'style',
        `${keepStyle ? `${keepStyle};` : ''}width:${targetW}px;height:${targetH}px;display:block;`,
      );
      svg.parentNode?.replaceChild(out, svg);
    } catch {
      // 单个图表转换失败时保留 SVG，不阻断导出
    }
  }
}
