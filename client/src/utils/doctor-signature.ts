import { lekeSignature } from './leke-signature';

function isLekeDoctor(doctorName: string, doctorId?: string): boolean {
  if (doctorId === '1' || doctorId === 'leke') return true;
  if (doctorName && doctorName.includes('乐可')) return true;
  return false;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function hashName(name: string): number {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * 用手写风格字体逐字渲染签名。
 * 核心思路：用系统/Google Fonts 的行楷/楷体字体直接 fillText，
 * 再叠加墨迹边缘、粗细变化、随机扰动等效果，模拟手写毛笔感。
 * 这样每个汉字本身是清晰可辨认的，同时又具备手写风格。
 */
function drawFancySignature(name: string, width: number, height: number): string {
  let canvas: HTMLCanvasElement | null = null;
  try {
    canvas = document.createElement('canvas');
  } catch {
    return '';
  }

  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(2, 2);
  ctx.clearRect(0, 0, width, height);

  const seed = hashName(name);
  const rng = seededRandom(seed);
  const chars = name.trim();
  const charCount = chars.length;

  // 字大小：根据画布宽度和字数计算
  const charSize = Math.min(64, (width - 40) / (charCount * 0.9 + 0.3));
  // 字间距：略小于字宽，模拟连写感
  const charSpacing = charSize * (0.78 + rng() * 0.08);
  const totalWidth = charSpacing * (charCount - 1) + charSize * 0.9;
  const startX = (width - totalWidth) / 2;
  // 基线 Y：字的底部大约在 height * 0.78 位置
  const baseY = height * 0.75 + rng() * 2;

  // 手写风格字体栈：行楷 > 楷体 > 系统手写体
  const fontFamily =
    '"Ma Shan Zheng", "ZCOOL XiaoWei", "ZCOOL KuaiLe", ' +
    '"STKaiti", "KaiTi", "楷体", "华文行楷", "华文楷体", ' +
    '"Songti SC", cursive';

  // 整体倾斜：向右 5~8 度（手写签名通常微向右倾）
  const overallTilt = (5 + rng() * 3) * (Math.PI / 180);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(overallTilt);
  ctx.translate(-width / 2, -height / 2);

  // ---- 逐字渲染 ----
  for (let i = 0; i < charCount; i++) {
    const ch = chars[i];
    // 每个字基于其 Unicode 生成独立随机种子，保证单字稳定性
    const charSeed = (hashName(ch) + i * 2654435761) >>> 0;
    const charRng = seededRandom(charSeed);

    // 字的基础 X 位置
    const charX = startX + i * charSpacing;
    // 垂直方向轻微随机偏移（±2px），模拟手写高低错落
    const yOffset = (charRng() - 0.5) * 4;
    // 水平方向轻微随机偏移（±1.5px）
    const xOffset = (charRng() - 0.5) * 3;
    // 随机缩放（0.95~1.05），模拟手写大小差异
    const scale = 0.95 + charRng() * 0.1;
    // 每个字独立的轻微倾斜差异（±2度）
    const charTilt = (charRng() - 0.5) * 4 * (Math.PI / 180);

    const drawX = charX + xOffset;
    const drawY = baseY + yOffset;

    ctx.save();
    ctx.translate(drawX + charSize * 0.45 * scale, drawY - charSize * 0.5 * scale);
    ctx.rotate(charTilt);
    ctx.translate(-(drawX + charSize * 0.45 * scale), -(drawY - charSize * 0.5 * scale));

    // ============ 第 1 层：墨迹洇开/毛边效果 ============
    // 用略粗的、半透明的灰色先"晕"一层，模拟毛笔边缘的毛躁感
    const fontSize = Math.floor(charSize * scale);
    ctx.font = `bold ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(20, 20, 20, 0.15)';

    // 多个方向的微小偏移叠加，制造边缘模糊/洇开效果
    const blurOffsets: [number, number][] = [
      [-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8],
      [-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6],
      [-1.2, 0.4], [1.2, -0.3], [-0.4, 1.1], [0.3, -1.0],
    ];
    for (const [ox, oy] of blurOffsets) {
      ctx.fillText(ch, drawX + ox, drawY + oy);
    }

    // ============ 第 2 层：主字（纯黑实心） ============
    ctx.fillStyle = '#0a0a0a';
    ctx.fillText(ch, drawX, drawY);

    // ============ 第 3 层：笔画粗细变化模拟 ============
    // 用更细的字体在主字上叠加一些高光感，模拟压感粗细变化
    // 策略：在字的右上侧用极细的半透明亮色擦一下，模拟"飞白"
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#fff';
    // 右上偏移 1px 的擦除，模拟毛笔外侧略轻
    ctx.fillText(ch, drawX + 1, drawY - 0.5);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // ============ 第 4 层：墨迹浓淡不均 ============
    // 在笔画起始/转折处略微加深，模拟按笔重
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    // 左下加重（起笔重的位置通常在左下方）
    ctx.fillText(ch, drawX - 0.5, drawY + 0.5);

    ctx.restore();

    // ============ 第 5 层：字间牵丝（游丝连笔） ============
    // 从前一字的末尾向右下字的起点画一条细细的弧线
    if (i < charCount - 1) {
      const prevEndX = charX + charSize * 0.85;
      const prevEndY = baseY - charSize * 0.3 + (charRng() - 0.5) * 4;
      const nextStartX = charX + charSpacing + charSize * 0.05;
      const nextStartY = baseY - charSize * 0.5 + (charRng() - 0.5) * 4;

      drawThreadConnector(ctx, prevEndX, prevEndY, nextStartX, nextStartY, charRng);
    }
  }

  // ============ 第 6 层：签名下划线（约 70% 概率出现） ============
  if (rng() < 0.7) {
    const uStartX = startX - charSize * 0.1;
    const uEndX = startX + totalWidth + charSize * 0.15;
    const uY = baseY + charSize * 0.12 + rng() * 3;
    drawSignatureUnderline(ctx, uStartX, uEndX, uY, rng, charSize);
  }

  ctx.restore();

  // 自动裁剪空白边，只保留笔迹最小包围盒（四周留 4px 逻辑像素安全边距）
  const croppedDataUrl = trimCanvasWhitespace(canvas);
  if (croppedDataUrl) return croppedDataUrl;

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

/**
 * 自动裁剪 canvas 的空白透明区域，只保留有笔迹的最小包围盒。
 * 在 2 倍分辨率尺寸上操作，四周保留 4px 逻辑像素安全边距（即 8px 物理像素）。
 */
function trimCanvasWhitespace(canvas: HTMLCanvasElement): string {
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const w = canvas.width;
  const h = canvas.height;

  let imageData: ImageData;
  try {
    imageData = ctx.getImageData(0, 0, w, h);
  } catch {
    return '';
  }

  const data = imageData.data;

  // 预计算每行的 alpha 总和，快速跳过空白行
  const rowAlphaSums = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const rowStart = y * w * 4;
    // 每 4 个像素检查一次 alpha（步长=4，即跳过 RGB，每次读 alpha）
    for (let i = rowStart + 3; i < rowStart + w * 4; i += 4) {
      if (data[i] > 0) {
        rowSum++;
        // 找到一个就够确定行非空，继续计数对裁剪无帮助
        // 但我们需要完整信息用于列查找，所以保留全部扫描
      }
    }
    rowAlphaSums[y] = rowSum;
  }

  let top = -1;
  let bottom = -1;
  let left = -1;
  let right = -1;

  // 从上往下找第一个有非零 alpha 的行
  for (let y = 0; y < h; y++) {
    if (rowAlphaSums[y] > 0) {
      top = y;
      break;
    }
  }
  if (top === -1) return ''; // 完全空白

  // 从下往上找最后一个有非零 alpha 的行
  for (let y = h - 1; y >= 0; y--) {
    if (rowAlphaSums[y] > 0) {
      bottom = y;
      break;
    }
  }

  // 从左往右找第一个有非零 alpha 的列（只扫描 top~bottom 范围）
  for (let x = 0; x < w; x++) {
    let found = false;
    for (let y = top; y <= bottom; y++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 0) {
        found = true;
        break;
      }
    }
    if (found) {
      left = x;
      break;
    }
  }

  // 从右往左找最后一个有非零 alpha 的列（只扫描 top~bottom 范围）
  for (let x = w - 1; x >= 0; x--) {
    let found = false;
    for (let y = top; y <= bottom; y++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 0) {
        found = true;
        break;
      }
    }
    if (found) {
      right = x;
      break;
    }
  }

  // 四周留 4px 逻辑像素安全边距（即 8px 物理像素，因为 2x 分辨率）
  const padding = 8;
  const cropX = Math.max(0, left - padding);
  const cropY = Math.max(0, top - padding);
  const cropW = Math.min(w - cropX, right - left + 1 + padding * 2);
  const cropH = Math.min(h - cropY, bottom - top + 1 + padding * 2);

  if (cropW <= 0 || cropH <= 0) return '';

  try {
    const croppedCanvas = document.createElement('canvas');
    croppedCanvas.width = cropW;
    croppedCanvas.height = cropH;
    const croppedCtx = croppedCanvas.getContext('2d');
    if (!croppedCtx) return '';
    croppedCtx.drawImage(
      canvas,
      cropX, cropY, cropW, cropH,
      0, 0, cropW, cropH,
    );
    return croppedCanvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

/**
 * 画字间游丝牵丝（很细的连笔弧线）。
 * 模拟行书字间的连带，两头淡中间略实，整体很细不抢戏。
 */
function drawThreadConnector(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  rng: () => number,
): void {
  const dx = toX - fromX;
  const dy = toY - fromY;

  // 控制点：上拱或下探的弧线
  const arcUp = rng() < 0.55;
  const arcH = Math.max(3, Math.abs(dy) * 0.3) + rng() * 5;
  const midY = arcUp
    ? Math.min(fromY, toY) - arcH
    : Math.max(fromY, toY) + arcH * 0.7;

  const cp1x = fromX + dx * 0.3;
  const cp1y = fromY + (midY - fromY) * 0.6;
  const cp2x = fromX + dx * 0.7;
  const cp2y = toY + (midY - toY) * 0.6;

  const segCount = 18;
  ctx.lineCap = 'round';

  for (let i = 1; i <= segCount; i++) {
    const t = i / segCount;
    const mt = 1 - t;
    const x = mt * mt * mt * fromX + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * toX;
    const y = mt * mt * mt * fromY + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * toY;

    // 线宽：中间粗两头细，整体非常细
    const width = 0.5 + 1.2 * Math.sin(t * Math.PI);
    // 透明度：两头渐隐
    const alpha = 0.15 + 0.25 * Math.sin(t * Math.PI);

    ctx.strokeStyle = `rgba(10, 10, 10, ${alpha})`;
    ctx.lineWidth = width;

    if (i === 1) {
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
    }
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
}

/**
 * 画签名底部的下划线：
 * - 有粗细变化（左端落笔重，右端出锋轻）
 * - 微微波浪，模拟手绘
 * - 末端向上回锋
 */
function drawSignatureUnderline(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  baseY: number,
  rng: () => number,
  charSize: number,
): void {
  const segCount = 40;
  ctx.lineCap = 'round';

  for (let i = 1; i <= segCount; i++) {
    const t = i / segCount;
    const x = startX + (endX - startX) * t;
    // 轻微波浪 + 左低右高趋势
    const y = baseY
      + Math.sin(t * Math.PI * (1.5 + rng() * 0.8)) * 2.5
      + (rng() - 0.5) * 0.8
      - t * charSize * 0.04; // 右高趋势

    // 粗细变化：起笔粗（0.3 处最粗），收笔渐细
    let widthFactor: number;
    if (t < 0.3) {
      widthFactor = 0.6 + (t / 0.3) * 0.4; // 起笔：从 0.6 升到 1.0
    } else if (t < 0.7) {
      widthFactor = 1.0 - ((t - 0.3) / 0.4) * 0.2; // 中段：从 1.0 降到 0.8
    } else {
      widthFactor = 0.8 - ((t - 0.7) / 0.3) * 0.65; // 出锋：从 0.8 降到 0.15
    }
    const width = Math.max(0.3, widthFactor * (charSize * 0.035));

    const prevT = (i - 1) / segCount;
    const prevX = startX + (endX - startX) * prevT;
    const prevY = baseY
      + Math.sin(prevT * Math.PI * (1.5 + rng() * 0.8)) * 2.5
      + (rng() - 0.5) * 0.8
      - prevT * charSize * 0.04;

    ctx.strokeStyle = 'rgba(15, 15, 15, 0.85)';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  // 末端回锋上勾
  const hookStartX = endX;
  const hookStartY = baseY - charSize * 0.02;
  const hookEndX = endX + charSize * 0.08;
  const hookEndY = baseY - charSize * 0.12 - rng() * 4;
  const hookSegs = 8;

  for (let i = 1; i <= hookSegs; i++) {
    const t = i / hookSegs;
    const x = hookStartX + (hookEndX - hookStartX) * t;
    const y = hookStartY + (hookEndY - hookStartY) * t
      + Math.sin(t * Math.PI) * 1.5;
    const width = Math.max(0.2, (1 - t * 0.8) * charSize * 0.02);

    const prevT = (i - 1) / hookSegs;
    const prevX = hookStartX + (hookEndX - hookStartX) * prevT;
    const prevY = hookStartY + (hookEndY - hookStartY) * prevT
      + Math.sin(prevT * Math.PI) * 1.5;

    ctx.strokeStyle = `rgba(20, 20, 20, ${0.7 * (1 - t * 0.5)})`;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
}

const signatureCache = new Map<string, string>();
const MAX_CACHE_SIZE = 200;

export function getDoctorSignature(doctorName: string, doctorId?: string): string {
  const safeName = doctorName?.trim() || '乐可';
  if (isLekeDoctor(safeName, doctorId)) {
    return lekeSignature;
  }
  const cacheKey = `${safeName}__${doctorId ?? ''}`;
  const cached = signatureCache.get(cacheKey);
  if (cached !== undefined) {
    // LRU: 把命中的 key 重新插入到 Map 末尾（最新位置）
    signatureCache.delete(cacheKey);
    signatureCache.set(cacheKey, cached);
    return cached;
  }
  const width = Math.max(220, safeName.length * 75 + 100);
  const height = 100;
  const dataUrl = drawFancySignature(safeName, width, height);
  // 超出上限时淘汰最旧（最早插入）的条目
  if (signatureCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = signatureCache.keys().next().value;
    if (oldestKey !== undefined) {
      signatureCache.delete(oldestKey);
    }
  }
  signatureCache.set(cacheKey, dataUrl);
  return dataUrl;
}

export function getDoctorHandwrittenSignature(doctorName: string, doctorId?: string): string {
  return getDoctorSignature(doctorName, doctorId);
}

export function hasDoctorSignature(doctorName: string, doctorId?: string): boolean {
  const safeName = doctorName?.trim();
  if (!safeName) return false;
  return true;
}
