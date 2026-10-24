import lekeSignature from '@client/src/assets/doctor-signatures/leke.webp';
import lekeHandwriting from '@client/src/assets/doctor-signatures/leke-handwriting.png';

/**
 * 判断是否为乐可医生
 */
function isLekeDoctor(doctorName: string, doctorId?: string): boolean {
  if (doctorId === '1' || doctorId === 'leke') return true;
  if (doctorName && doctorName.includes('乐可')) return true;
  return false;
}

/**
 * 用 Canvas 生成手写风格签名（返回 data URL）
 */
function generateHandwrittenSignature(name: string): string {
  const width = 200;
  const height = 80;

  let canvas: HTMLCanvasElement | null = null;
  try {
    canvas = document.createElement('canvas');
  } catch {
    // 非浏览器环境返回空
    return '';
  }

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 清空画布
  ctx.clearRect(0, 0, width, height);

  // 文字样式：黑色、手写风格字体
  ctx.fillStyle = '#000000';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  // 字体栈：优先手写体，fallback 到系统草书
  const fontSize = name.length <= 2 ? 42 : name.length <= 3 ? 38 : 36;
  ctx.font = `${fontSize}px "Ma Shan Zheng", "Zhi Mang Xing", "KaiTi", "楷体", "STKaiti", cursive`;

  const centerX = width / 2;
  const centerY = height / 2;

  // 轻微倾斜（-6 度）模拟手写角度
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((-6 * Math.PI) / 180);

  // 给文字加一点点随机抖动，让笔画更自然
  // 通过逐字符绘制并做微小偏移实现
  const chars = name.split('');
  const charWidth = fontSize * 0.85;
  const totalWidth = chars.length * charWidth;
  const startX = -totalWidth / 2 + charWidth / 2;

  // 伪随机：基于姓名生成稳定的抖动（同一姓名每次结果一致）
  const seed = name
    .split('')
    .reduce((acc: number, ch: string) => acc + ch.charCodeAt(0), 0);
  const pseudoRandom = (i: number): number => {
    const x = Math.sin(seed * 9999 + i * 137.5) * 10000;
    return x - Math.floor(x);
  };

  chars.forEach((ch: string, i: number) => {
    const offsetX = (pseudoRandom(i * 2) - 0.5) * 1.5;
    const offsetY = (pseudoRandom(i * 2 + 1) - 0.5) * 1.2;
    const rot = ((pseudoRandom(i + 100) - 0.5) * 3 * Math.PI) / 180;

    ctx.save();
    ctx.translate(startX + i * charWidth + offsetX, offsetY);
    ctx.rotate(rot);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });

  ctx.restore();

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

const signatureCache = new Map<string, string>();
const handwritingCache = new Map<string, string>();

export function getDoctorSignature(doctorName: string, doctorId?: string): string {
  const safeName = doctorName?.trim() || '乐可';
  if (isLekeDoctor(safeName, doctorId)) {
    return lekeSignature;
  }
  const cacheKey = `${safeName}__${doctorId ?? ''}`;
  if (signatureCache.has(cacheKey)) {
    return signatureCache.get(cacheKey) ?? '';
  }
  const dataUrl = generateHandwrittenSignature(safeName);
  signatureCache.set(cacheKey, dataUrl);
  return dataUrl;
}

export function getDoctorHandwrittenSignature(doctorName: string, doctorId?: string): string {
  const safeName = doctorName?.trim() || '乐可';
  if (isLekeDoctor(safeName, doctorId)) {
    return lekeHandwriting;
  }
  const cacheKey = `${safeName}__${doctorId ?? ''}`;
  if (handwritingCache.has(cacheKey)) {
    return handwritingCache.get(cacheKey) ?? '';
  }
  const dataUrl = generateHandwrittenSignature(safeName);
  handwritingCache.set(cacheKey, dataUrl);
  return dataUrl;
}
