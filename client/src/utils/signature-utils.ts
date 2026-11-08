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

/**
 * 已弃用：不再生成 SVG 伪签名，找不到真实签名时返回空串。
 * 保留函数签名以避免外部调用报错，但始终返回空字符串。
 */
function generateHandwrittenSigSvg(_name: string, _seed: number): string {
  return '';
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

  // 找不到真实签名时返回空串，不生成 SVG 伪签名
  return '';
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
    // 无签名图时返回空占位，不显示姓名文字（横线由父容器 border-bottom 提供）
    return `<span style="display:inline-block;min-width:40px;">&nbsp;</span>`;
  }
  return `<img src="${sigUrl}" alt="${altText}" class="${className}" style="height:${heightPx}px;width:auto;object-fit:contain;background:transparent;display:inline-block;vertical-align:middle;" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sig-fallback-text" style="display:none;font-family:cursive;font-style:italic;color:#666;font-size:${heightPx}px;line-height:1;vertical-align:middle;">${name}</span>`;
}
