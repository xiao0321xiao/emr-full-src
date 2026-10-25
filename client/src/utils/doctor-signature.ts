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

// ============================================================================
// 自动裁剪空白
// ============================================================================
function trimCanvasWhitespace(canvas: HTMLCanvasElement, padding = 5): string {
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

  const rowHasAlpha = new Uint8Array(h);
  for (let y = 0; y < h; y++) {
    const rowStart = y * w * 4;
    for (let i = rowStart + 3; i < rowStart + w * 4; i += 16) {
      if (data[i] > 0) {
        rowHasAlpha[y] = 1;
        break;
      }
    }
  }

  let top = -1;
  let bottom = -1;
  let left = -1;
  let right = -1;

  for (let y = 0; y < h; y++) {
    if (rowHasAlpha[y]) { top = y; break; }
  }
  if (top === -1) return '';

  for (let y = h - 1; y >= 0; y--) {
    if (rowHasAlpha[y]) { bottom = y; break; }
  }

  for (let x = 0; x < w; x++) {
    let found = false;
    for (let y = top; y <= bottom; y++) {
      if (data[(y * w + x) * 4 + 3] > 0) {
        found = true;
        break;
      }
    }
    if (found) { left = x; break; }
  }

  for (let x = w - 1; x >= 0; x--) {
    let found = false;
    for (let y = top; y <= bottom; y++) {
      if (data[(y * w + x) * 4 + 3] > 0) {
        found = true;
        break;
      }
    }
    if (found) { right = x; break; }
  }

  const cropX = Math.max(0, left - padding);
  const cropY = Math.max(0, top - padding);
  const cropW = Math.min(w - cropX, right - left + 1 + padding * 2);
  const cropH = Math.min(h - cropY, bottom - top + 1 + padding * 2);

  if (cropW <= 0 || cropH <= 0) return '';

  try {
    const cropped = document.createElement('canvas');
    cropped.width = cropW;
    cropped.height = cropH;
    const cctx = cropped.getContext('2d');
    if (!cctx) return '';
    cctx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    return cropped.toDataURL('image/png');
  } catch {
    return '';
  }
}

// ============================================================================
// 手写签名生成 —— 字体渲染 + 手绘风格后处理方案
// 思路：
//  1. 用系统高概率存在的中文字体渲染基础字形
//  2. 多层叠加（基础层 + 抖动层 + 加粗层 + 纹理层）模拟手写感
//  3. 逐字微扰（偏移、大小、旋转）
//  4. 飞白纹理 + 字间连笔 + 整体倾斜
// ============================================================================

const CHINESE_FONT_STACK =
  '"Noto Serif SC", "Source Han Serif CN", "SimSun", "宋体", ' +
  '"STKaiti", "KaiTi", "楷体", serif';

interface TextLayerOptions {
  fontWeight: number;
  color: string;
  globalAlpha: number;
  offsetX: number;
  offsetY: number;
  jitterAmp: number;
  rotateRange: number;
  sizeJitter: number;
}

/** 在离屏 canvas 上绘制带逐字微扰的文字层 */
function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  chars: string,
  charCount: number,
  charSize: number,
  charSpacing: number,
  startX: number,
  baseY: number,
  nameSeed: number,
  options: TextLayerOptions,
): void {
  const {
    fontWeight, color, globalAlpha, offsetX, offsetY,
    jitterAmp, rotateRange, sizeJitter,
  } = options;

  ctx.save();
  ctx.globalAlpha = globalAlpha;
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';

  for (let i = 0; i < charCount; i++) {
    const ch = chars[i];
    const charSeed = (hashName(ch) + i * 2654435761 + nameSeed) >>> 0;
    const crng = seededRandom(charSeed);

    const xOff = (crng() - 0.5) * jitterAmp;
    const yOff = (crng() - 0.5) * jitterAmp * 2;
    const sizeFactor = 1 + (crng() - 0.5) * sizeJitter;
    const fontSize = Math.max(8, Math.floor(charSize * sizeFactor));
    const rotateDeg = (crng() - 0.5) * rotateRange;
    const rotateRad = (rotateDeg * Math.PI) / 180;

    const drawX = startX + i * charSpacing + xOff + offsetX;
    const drawY = baseY + yOff + offsetY;
    const cx = drawX + fontSize * 0.4;
    const cy = drawY - fontSize * 0.5;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotateRad);
    ctx.translate(-cx, -cy);

    ctx.font = `${fontWeight} ${fontSize}px ${CHINESE_FONT_STACK}`;
    ctx.fillText(ch, drawX, drawY);

    ctx.restore();
  }

  ctx.restore();
}

/** 生成噪点纹理（用于飞白 / 纸张质感） */
function drawNoiseTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rng: () => number,
  density: number,
  maxAlpha: number,
): void {
  const dotCount = Math.floor(w * h * density);
  ctx.fillStyle = '#000';
  for (let i = 0; i < dotCount; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 0.3 + rng() * 0.8;
    ctx.globalAlpha = rng() * maxAlpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** 字间简化连笔 */
function drawConnectingStrokes(
  ctx: CanvasRenderingContext2D,
  chars: string,
  charCount: number,
  charSize: number,
  charSpacing: number,
  startX: number,
  baseY: number,
  nameSeed: number,
): void {
  ctx.save();
  ctx.lineCap = 'round';

  for (let i = 0; i < charCount - 1; i++) {
    const charSeed = (hashName(chars[i]) + i * 2654435761 + nameSeed) >>> 0;
    const rng = seededRandom(charSeed);

    if (rng() > 0.7) continue;

    const fromX = startX + i * charSpacing + charSize * 0.75;
    const fromY = baseY - charSize * 0.2 + (rng() - 0.5) * 4;
    const toX = startX + (i + 1) * charSpacing + charSize * 0.15;
    const toY = baseY - charSize * 0.45 + (rng() - 0.5) * 4;

    const cpx = fromX + (toX - fromX) * (0.4 + rng() * 0.2);
    const cpy = Math.min(fromY, toY) - charSize * (0.08 + rng() * 0.08);

    ctx.strokeStyle = `rgba(20, 20, 20, ${0.25 + rng() * 0.15})`;
    ctx.lineWidth = 0.5 + rng() * 0.3;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.quadraticCurveTo(cpx, cpy, toX, toY);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// 主绘制函数
// ============================================================================
function drawHandwrittenSignature(name: string, width: number, height: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const seed = hashName(name);
  const rng = seededRandom(seed);
  const chars = name.trim();
  const charCount = chars.length;

  // ---- 基本尺寸 ----
  const charSize = Math.min(56, (width - 24) / (charCount * 0.85 + 0.2));
  const charSpacing = charSize * (0.73 + rng() * 0.08);
  const totalWidth = charSpacing * (charCount - 1) + charSize * 0.85;
  const startX = (width - totalWidth) / 2;
  const baseY = height * 0.72 + rng() * 2;

  // ---- 整体倾斜 ----
  const tiltDeg = -3.5 - rng() * 2;
  const tiltRad = (tiltDeg * Math.PI) / 180;

  // ---- 离屏 canvas：绘制多层手写效果 ----
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const octx = off.getContext('2d');
  if (!octx) return '';

  const layerOpts = (seedOff: number, overrides: Partial<TextLayerOptions> = {}): TextLayerOptions => {
    const lrng = seededRandom(seed + seedOff);
    return {
      fontWeight: 500,
      color: 'rgba(20, 20, 20, 0.95)',
      globalAlpha: 1,
      offsetX: (lrng() - 0.5) * 0.6,
      offsetY: (lrng() - 0.5) * 0.6,
      jitterAmp: 1.2,
      rotateRange: 3,
      sizeJitter: 0.04,
      ...overrides,
    };
  };

  // 第 1 层：墨晕层（底层，8方向微偏移 + 低 alpha，模拟墨水晕开）
  octx.save();
  octx.globalAlpha = 0.18;
  const bleedDirs: Array<[number, number]> = [
    [-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8],
    [-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6],
  ];
  for (const [bx, by] of bleedDirs) {
    drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX + bx, baseY + by,
      seed, layerOpts(10, { fontWeight: 600, globalAlpha: 1, jitterAmp: 0.8, rotateRange: 1.5, sizeJitter: 0.02 }));
  }
  octx.restore();

  // 第 2 层：加粗层（竖笔偏粗模拟，用稍大字重 + 垂直微缩放）
  octx.save();
  octx.translate(width / 2, height / 2);
  octx.scale(1, 1.015);
  octx.translate(-width / 2, -height / 2);
  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(20, { fontWeight: 600, color: 'rgba(15, 15, 15, 0.55)', globalAlpha: 1, jitterAmp: 0.8 }));
  octx.restore();

  // 第 3 层：基础主层
  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(30, { fontWeight: 500, color: 'rgba(20, 20, 20, 0.92)' }));

  // 第 4 层：抖动层（模拟手抖，偏移 + 浅色）
  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(40, {
      fontWeight: 500,
      color: 'rgba(40, 40, 40, 0.5)',
      globalAlpha: 1,
      offsetX: 0.8,
      offsetY: 0.4,
      jitterAmp: 1.5,
      rotateRange: 2,
      sizeJitter: 0.03,
    }));

  // 字间连笔
  drawConnectingStrokes(octx, chars, charCount, charSize, charSpacing, startX, baseY, seed);

  // 飞白纹理（用 destination-in 混合，只保留笔画上的噪点）
  octx.save();
  octx.globalCompositeOperation = 'destination-in';
  const noiseCanvas = document.createElement('canvas');
  noiseCanvas.width = width;
  noiseCanvas.height = height;
  const nctx = noiseCanvas.getContext('2d');
  if (nctx) {
    // 先把当前字形画到 noiseCanvas 作为遮罩底
    nctx.drawImage(off, 0, 0);
    // 再叠加一层半透明白（降低整体浓度，模拟飞白）
    nctx.globalCompositeOperation = 'destination-out';
    drawNoiseTexture(nctx, width, height, seededRandom(seed + 500), 0.06, 0.25);
    octx.drawImage(noiseCanvas, 0, 0);
  }
  octx.restore();

  // ---- 整体倾斜绘制到主画布 ----
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(tiltRad);
  ctx.translate(-width / 2, -height / 2);
  ctx.drawImage(off, 0, 0);
  ctx.restore();

  // 裁剪空白并输出
  const cropped = trimCanvasWhitespace(canvas, 5);
  if (cropped) return cropped;

  return canvas.toDataURL('image/png');
}

// ============================================================================
// 缓存与导出 API
// ============================================================================

const signatureCache = new Map<string, string>();
const MAX_CACHE_SIZE = 200;

/**
 * 生成医生手写风格签名（核心导出函数）。
 * @param doctorName 医生姓名
 * @param doctorId 医生 ID（可选，用于识别"乐可"）
 * @param width 画布宽度（可选，默认自适应）
 * @param height 画布高度（可选，默认 100）
 * @returns dataURL 字符串
 */
export function generateDoctorSignature(
  doctorName: string,
  doctorId?: string,
  width?: number,
  height?: number,
): string {
  const safeName = doctorName?.trim() || '乐可';

  if (isLekeDoctor(safeName, doctorId)) {
    return lekeSignature;
  }

  const w = width ?? Math.max(200, safeName.length * 70 + 80);
  const h = height ?? 100;
  const cacheKey = `${safeName}__${doctorId ?? ''}__${w}x${h}`;

  const cached = signatureCache.get(cacheKey);
  if (cached !== undefined) {
    signatureCache.delete(cacheKey);
    signatureCache.set(cacheKey, cached);
    return cached;
  }

  const dataUrl = drawHandwrittenSignature(safeName, w, h);

  if (signatureCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = signatureCache.keys().next().value;
    if (oldestKey !== undefined) {
      signatureCache.delete(oldestKey);
    }
  }
  signatureCache.set(cacheKey, dataUrl);
  return dataUrl;
}

/** 兼容旧 API：获取医生签名 */
export function getDoctorSignature(doctorName: string, doctorId?: string): string {
  return generateDoctorSignature(doctorName, doctorId);
}

/** 兼容旧 API：获取手写签名 */
export function getDoctorHandwrittenSignature(doctorName: string, doctorId?: string): string {
  return generateDoctorSignature(doctorName, doctorId);
}

/** 是否有签名（始终有，因为可以生成） */
export function hasDoctorSignature(_doctorName: string, _doctorId?: string): boolean {
  return true;
}
