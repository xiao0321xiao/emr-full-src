import { getDoctorSignature, hasDoctorSignature } from './doctor-signature';
import { NURSE_SIGNATURE_MAP } from './nurse-signature-map';
import { TECH_SIGNATURE_MAP } from './tech-signature-map';

export type SignatureRole = 'doctor' | 'nurse' | 'anesthesia' | 'technician';

const BASE_URL = import.meta.env.BASE_URL || '/';

/** 将相对或根相对 URL 转为绝对 URL（兼容打印窗口 about:blank 场景） */
function toAbsoluteUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith("http") || url.startsWith("data:") || url.startsWith("blob:") || url.startsWith("//")) return url;
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return url;
    }
  }
  return url;
}

function getNurseSignature(name: string): string | null {
  const filename = NURSE_SIGNATURE_MAP[name];
  if (!filename) return null;
  return toAbsoluteUrl(`${BASE_URL}signatures/nurse/${filename}`);
}

function getTechSignature(name: string): string | null {
  const filename = TECH_SIGNATURE_MAP[name];
  if (!filename) return null;
  return toAbsoluteUrl(`${BASE_URL}signatures/tech/${filename}`);
}

function hasNurseSignature(name: string): boolean {
  return name in NURSE_SIGNATURE_MAP;
}

function hasTechSignature(name: string): boolean {
  return name in TECH_SIGNATURE_MAP;
}

function generateHandwrittenSigSvg(name: string, seed: number): string {
  const chars = name.split('');
  const width = Math.max(100, chars.length * 50);
  const height = 32;
  const charWidth = width / chars.length;

  const randomFromSeed = (offset: number): number => {
    const x = Math.sin(seed * 9999 + offset * 137) * 10000;
    return x - Math.floor(x);
  };

  let paths = '';
  let currentX = 5;
  const baseY = height * 0.7;

  for (let i = 0; i < chars.length; i += 1) {
    const char = chars[i];
    const r1 = randomFromSeed(i * 3 + 1);
    const r2 = randomFromSeed(i * 3 + 2);
    const r3 = randomFromSeed(i * 3 + 3);

    const charHeight = 20 + r1 * 12;
    const tilt = (r2 - 0.5) * 8;
    const startY = baseY - charHeight * 0.3 + tilt;

    const cp1x = currentX + charWidth * 0.2;
    const cp1y = startY - charHeight * 0.6 + r3 * 6;
    const cp2x = currentX + charWidth * 0.6;
    const cp2y = startY + charHeight * 0.3 - r1 * 5;
    const endX = currentX + charWidth * 0.85;
    const endY = startY + charHeight * 0.1 + r2 * 4;

    paths += ` M ${currentX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`;

    if (i < chars.length - 1) {
      const nextStartX = endX + charWidth * 0.1;
      const nextStartY = endY + (randomFromSeed(i * 5 + 10) - 0.5) * 6;
      paths += ` Q ${(endX + nextStartX) / 2} ${(endY + nextStartY) / 2 + 3}, ${nextStartX} ${nextStartY}`;
      currentX = nextStartX;
    }

    if (char.length > 0) {
      const dotR = 1.5 + r1;
      const dotX = currentX + charWidth * 0.4 + r2 * 6;
      const dotY = startY - charHeight * 0.15 - r3 * 3;
      paths += ` M ${dotX} ${dotY} m -${dotR} 0 a ${dotR} ${dotR} 0 1 0 ${dotR * 2} 0 a ${dotR} ${dotR} 0 1 0 -${dotR * 2} 0`;
    }
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    .sig-path {
      fill: none;
      stroke: #1a202c;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
      opacity: 0.85;
    }
  </style>
  <g class="sig-path">
    <path d="${paths.trim()}" />
  </g>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function nameToSeed(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getSignatureByName(name: string, role: SignatureRole = 'doctor'): string {
  const trimmed = name?.trim();
  if (!trimmed) return '';

  if (role === 'doctor' || role === 'anesthesia') {
    const docSig = getDoctorSignature(trimmed);
    if (docSig) return docSig;
  }
  if (role === 'nurse') {
    const nurseSig = getNurseSignature(trimmed);
    if (nurseSig) return nurseSig;
  }
  if (role === 'technician') {
    const techSig = getTechSignature(trimmed);
    if (techSig) return techSig;
  }

  const seedOffset =
    role === 'nurse' ? 1000 : role === 'anesthesia' ? 2000 : role === 'technician' ? 3000 : 0;
  const seed = nameToSeed(trimmed) + seedOffset;
  return generateHandwrittenSigSvg(trimmed, seed);
}

export function hasRealSignature(name: string, role: SignatureRole = 'doctor'): boolean {
  const trimmed = name?.trim();
  if (!trimmed) return false;
  if (role === 'doctor' || role === 'anesthesia') return hasDoctorSignature(trimmed);
  if (role === 'nurse') return hasNurseSignature(trimmed);
  if (role === 'technician') return hasTechSignature(trimmed);
  return false;
}

/**
 * 构建签名图 HTML 片段（用于打印 document.write 的场景）
 * - img 自带 onerror 兜底：加载失败时隐藏图片，显示手写体姓名
 * - 样式：height: 28px; width: auto; 保持原始比例
 */
export function buildSignatureImgHtml(
  sigUrl: string,
  name: string,
  options: { className?: string; alt?: string; heightPx?: number } = {},
): string {
  const { className = '', alt = '', heightPx = 28 } = options;
  const altText = alt || `${name}签名`;
  if (!sigUrl) {
    return `<span style="font-family:cursive;font-style:italic;color:#666;font-size:${heightPx}px;line-height:1;">${name}</span>`;
  }
  return `<img src="${sigUrl}" alt="${altText}" class="${className}" style="height:${heightPx}px;width:auto;object-fit:contain;background:transparent;display:inline-block;vertical-align:middle;" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sig-fallback-text" style="display:none;font-family:cursive;font-style:italic;color:#666;font-size:${heightPx}px;line-height:1;vertical-align:middle;">${name}</span>`;
}
