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
 * 生成楷体姓名兜底 HTML 片段（字符串形式，用于 document.write 等场景）
 * - 字体：Ma Shan Zheng → STKaiti → KaiTi → 楷体 → serif 降级
 * - 颜色：#1a202c（主文字色）
 */
export function getSignatureFallbackHtml(
  name: string,
  heightPx = 28,
): string {
  return `<span style="font-family:'Ma Shan Zheng','STKaiti','KaiTi','楷体',serif;color:#1a202c;font-size:${heightPx}px;line-height:1;display:inline-block;vertical-align:middle;">${name}</span>`;
}

/**
 * 构建签名图 HTML 片段（用于打印 document.write 的场景）
 * - 样式：height: 28px; width: auto; 保持原始比例
 * - 无签名图时返回手写体姓名兜底 span
 * - onerror 时隐藏图片并插入楷体姓名兜底（不出现破图）
 */
export function buildSignatureImgHtml(
  sigUrl: string,
  name: string,
  options: { className?: string; alt?: string; heightPx?: number } = {},
): string {
  const { className = '', alt = '', heightPx = 28 } = options;
  const altText = alt || `${name}签名`;
  const fallbackSpan = getSignatureFallbackHtml(name, heightPx);
  if (!sigUrl) {
    return fallbackSpan;
  }
  // 注意：onerror 内联字符串需转义引号，且 fallback 样式与 getSignatureFallbackHtml 保持一致
  const onErrorFallback = `<span style='font-family:"Ma Shan Zheng","STKaiti","KaiTi","楷体",serif;color:#1a202c;font-size:${heightPx}px;line-height:1;display:inline-block;vertical-align:middle;'>${name}</span>`;
  return `<img src="${sigUrl}" alt="${altText}" class="${className}" style="height:${heightPx}px;width:auto;object-fit:contain;background:transparent;display:inline-block;vertical-align:middle;" onerror="this.style.display='none';this.insertAdjacentHTML('afterend',${JSON.stringify(onErrorFallback)});" />`;
}
