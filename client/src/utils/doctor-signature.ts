import { lekeSignature } from './leke-signature';

function isLekeDoctor(doctorName: string, doctorId?: string): boolean {
  if (doctorId === '1' || doctorId === 'leke') return true;
  if (doctorName && doctorName.includes('乐可')) return true;
  return false;
}

function isYueDoctor(doctorName: string): boolean {
  if (!doctorName) return false;
  return doctorName.startsWith('乐');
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
  '"STXingkai", "华文行楷", "Xingkai SC", "STKaiti", "KaiTi", ' +
  '"楷体", "Ma Shan Zheng", "ZCOOL KuaiLe", cursive, sans-serif';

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

    if (rng() > 0.8) continue;

    const fromX = startX + i * charSpacing + charSize * 0.78;
    const fromY = baseY - charSize * 0.25 + (rng() - 0.5) * 6;
    const toX = startX + (i + 1) * charSpacing + charSize * 0.12;
    const toY = baseY - charSize * 0.5 + (rng() - 0.5) * 6;

    const cpx = fromX + (toX - fromX) * (0.35 + rng() * 0.3);
    const cpy = Math.min(fromY, toY) - charSize * (0.1 + rng() * 0.12);

    const cp2x = fromX + (toX - fromX) * (0.7 + rng() * 0.2);
    const cp2y = Math.max(fromY, toY) + charSize * (0.02 + rng() * 0.05);

    ctx.strokeStyle = `rgba(28, 28, 36, ${0.2 + rng() * 0.15})`;
    ctx.lineWidth = 0.4 + rng() * 0.4;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.bezierCurveTo(cpx, cpy, cp2x, cp2y, toX, toY);
    ctx.stroke();

    if (rng() > 0.6) {
      ctx.strokeStyle = `rgba(45, 45, 55, ${0.12 + rng() * 0.1})`;
      ctx.lineWidth = 0.2 + rng() * 0.2;
      ctx.beginPath();
      ctx.moveTo(fromX + 1, fromY + 1);
      ctx.bezierCurveTo(cpx + 0.5, cpy + 1, cp2x + 0.5, cp2y + 1, toX + 1, toY + 1);
      ctx.stroke();
    }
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

  const charSize = Math.min(58, (width - 20) / (charCount * 0.82 + 0.15));
  const charSpacing = charSize * (0.7 + rng() * 0.1);
  const totalWidth = charSpacing * (charCount - 1) + charSize * 0.85;
  const startX = (width - totalWidth) / 2;
  const baseY = height * 0.72 + rng() * 3;

  const tiltDeg = 4 + rng() * 2.5;
  const tiltRad = (tiltDeg * Math.PI) / 180;

  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const octx = off.getContext('2d');
  if (!octx) return '';

  const inkBase = 'rgba(28, 28, 36, 0.92)';
  const inkLight = 'rgba(45, 45, 55, 0.7)';
  const inkDeep = 'rgba(18, 18, 26, 0.95)';

  const layerOpts = (seedOff: number, overrides: Partial<TextLayerOptions> = {}): TextLayerOptions => {
    const lrng = seededRandom(seed + seedOff);
    return {
      fontWeight: 500,
      color: inkBase,
      globalAlpha: 1,
      offsetX: (lrng() - 0.5) * 0.8,
      offsetY: (lrng() - 0.5) * 0.6,
      jitterAmp: 1.8,
      rotateRange: 5,
      sizeJitter: 0.1,
      ...overrides,
    };
  };

  octx.save();
  octx.globalAlpha = 0.14;
  const bleedDirs: Array<[number, number]> = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7],
    [-0.4, 0.4], [0.4, -0.4],
  ];
  for (const [bx, by] of bleedDirs) {
    drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX + bx, baseY + by,
      seed, layerOpts(10, { fontWeight: 700, globalAlpha: 1, jitterAmp: 1.2, rotateRange: 2, sizeJitter: 0.05 }));
  }
  octx.restore();

  octx.save();
  octx.globalAlpha = 0.35;
  octx.filter = 'blur(0.5px)';
  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(20, { fontWeight: 700, color: inkDeep, jitterAmp: 1, rotateRange: 2, sizeJitter: 0.05 }));
  octx.restore();

  octx.save();
  octx.translate(width / 2, height / 2);
  octx.scale(1.01, 1.015);
  octx.translate(-width / 2, -height / 2);
  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(25, { fontWeight: 600, color: inkDeep, jitterAmp: 1.2, rotateRange: 3, sizeJitter: 0.06 }));
  octx.restore();

  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(30, { fontWeight: 500, color: inkBase, jitterAmp: 2, rotateRange: 4, sizeJitter: 0.08 }));

  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(40, {
      fontWeight: 400,
      color: inkLight,
      offsetX: 1.2,
      offsetY: 0.6,
      jitterAmp: 2.5,
      rotateRange: 4,
      sizeJitter: 0.08,
    }));

  drawTextLayer(octx, chars, charCount, charSize, charSpacing, startX, baseY,
    seed, layerOpts(45, {
      fontWeight: 500,
      color: 'rgba(60, 60, 72, 0.35)',
      offsetX: -0.6,
      offsetY: -0.8,
      jitterAmp: 1.5,
      rotateRange: 3.5,
      sizeJitter: 0.06,
    }));

  drawConnectingStrokes(octx, chars, charCount, charSize, charSpacing, startX, baseY, seed);

  octx.save();
  octx.globalCompositeOperation = 'destination-out';
  drawNoiseTexture(octx, width, height, seededRandom(seed + 500), 0.08, 0.35);
  drawNoiseTexture(octx, width, height, seededRandom(seed + 600), 0.04, 0.2);
  octx.restore();

  octx.save();
  octx.globalCompositeOperation = 'destination-out';
  const scratchCanvas = document.createElement('canvas');
  scratchCanvas.width = width;
  scratchCanvas.height = height;
  const sctx = scratchCanvas.getContext('2d');
  if (sctx) {
    sctx.globalAlpha = 0.08;
    sctx.strokeStyle = '#000';
    sctx.lineWidth = 0.5;
    const srng = seededRandom(seed + 700);
    for (let i = 0; i < 40; i++) {
      const y = srng() * height;
      sctx.beginPath();
      sctx.moveTo(0, y);
      sctx.bezierCurveTo(
        width * 0.3, y + (srng() - 0.5) * 4,
        width * 0.7, y + (srng() - 0.5) * 4,
        width, y + (srng() - 0.5) * 2
      );
      sctx.stroke();
    }
    octx.drawImage(scratchCanvas, 0, 0);
  }
  octx.restore();

  octx.save();
  octx.globalCompositeOperation = 'source-atop';
  const shadeCanvas = document.createElement('canvas');
  shadeCanvas.width = width;
  shadeCanvas.height = height;
  const shctx = shadeCanvas.getContext('2d');
  if (shctx) {
    const grad = shctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, 'rgba(10, 10, 18, 0.15)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(50, 50, 65, 0.1)');
    shctx.fillStyle = grad;
    shctx.fillRect(0, 0, width, height);
    const shrng = seededRandom(seed + 800);
    shctx.globalCompositeOperation = 'destination-out';
    drawNoiseTexture(shctx, width, height, shrng, 0.1, 0.5);
    octx.drawImage(shadeCanvas, 0, 0);
  }
  octx.restore();

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(tiltRad);
  ctx.translate(-width / 2, -height / 2);
  ctx.drawImage(off, 0, 0);
  ctx.restore();

  const cropped = trimCanvasWhitespace(canvas, 4);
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

/** 是否有签名（乐姓医生都有签名） */
export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  return isYueDoctor(doctorName);
}
