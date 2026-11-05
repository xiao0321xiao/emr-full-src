/**
 * 医生签名资源管理
 * —— 所有医生签名均来自用户提供的 834 位医生签名表
 * —— 乐可、乐平使用单独上传的真迹原图
 * —— 乐怡复用护士签名资源（同一人跨岗使用）
 * —— 其余医生使用用户上传的手写签名图
 * —— 表内未包含的医生返回空字符串（显示空白签名位）
 *
 * 【URL 策略】
 * - 优先使用 ES import 返回的资源 URL（Vite 打包时带 hash，路径稳定）
 * - 对于 public/ 下的相对路径签名（护士/技师复用等），运行时解析为绝对 URL
 *   确保在 window.open + document.write 的打印窗口（about:blank）下也能加载
 */
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png';
import lepingRealSig from '@client/src/assets/doctor-signatures/leping-real.png';
import { SIGNATURE_MAP } from './signature-map.generated';

const BASE_URL = import.meta.env.BASE_URL || '/';

/** 将相对或根相对 URL 转为绝对 URL（兼容打印窗口 about:blank 场景） */
function toAbsoluteUrl(url: string): string {
  if (!url) return '';
  // 已经是绝对 URL 或 data URI，直接返回
  if (url.startsWith("http") || url.startsWith("data:") || url.startsWith("blob:") || url.startsWith("//")) return url;
  // 浏览器环境下解析为绝对 URL
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return url;
    }
  }
  return url;
}

export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';
  if (name === '乐可') return toAbsoluteUrl(lekeRealSig);
  if (name === '乐平') return toAbsoluteUrl(lepingRealSig);
  if (name === '乐怡') return toAbsoluteUrl(`${BASE_URL}signatures/nurse/乐怡.png`);
  const sig = SIGNATURE_MAP[name];
  return sig ? toAbsoluteUrl(sig) : '';
}

export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  if (!name) return false;
  if (name === '乐可') return true;
  if (name === '乐平') return true;
  if (name === '乐怡') return true;
  return Boolean(SIGNATURE_MAP[name]);
}

export function generateDoctorSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}

export function getDoctorHandwrittenSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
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
  // onerror: 隐藏图片，显示下一个兄弟 span（手写体姓名兜底）
  return `<img src="${sigUrl}" alt="${altText}" class="${className}" style="height:${heightPx}px;width:auto;object-fit:contain;background:transparent;display:inline-block;vertical-align:middle;" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sig-fallback-text" style="display:none;font-family:cursive;font-style:italic;color:#666;font-size:${heightPx}px;line-height:1;vertical-align:middle;">${name}</span>`;
}
