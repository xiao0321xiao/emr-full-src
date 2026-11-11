/**
 * 医生签名资源管理
 * —— 所有签名均来自用户提供的 834 位签名表（SIGNATURE_MAP）
 * —— 乐可、乐平使用单独上传的真迹原图
 * —— 乐铜 / 乐理 / 乐漂 优先使用 SIGNATURE_MAP 中的签名，缺失时回退到乐可真迹
 * —— 其余姓名（含护士）统一走 SIGNATURE_MAP，查到即返回、查不到返回空
 */
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png?inline';
import lepingRealSig from '@client/src/assets/doctor-signatures/leping-real.png?inline';
import { SIGNATURE_MAP } from './signature-map.generated';

export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';

  if (name === '乐可') return lekeRealSig;
  if (name === '乐平' || name === '乐坪') return lepingRealSig;

  const fallbackToLeke = ['乐铜', '乐理', '乐漂'];
  if (fallbackToLeke.includes(name)) {
    return SIGNATURE_MAP[name] ?? lekeRealSig;
  }

  return SIGNATURE_MAP[name] ?? '';
}

export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  if (!name) return false;
  // 有真迹或回退方案的名字
  if (name === '乐可' || name === '乐平' || name === '乐坪') return true;
  if (SIGNATURE_MAP[name]) return true;
  if (name === '乐铜' || name === '乐理' || name === '乐漂') return true;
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

// —— 签名 dataURL 缓存（用于 iframe srcDoc / 新窗口打印 / 导出图片等脱离主文档路径的场景）——
const signatureDataUrlCache: Record<string, string> = {};

/**
 * 将 URL 图片转成 base64 dataURL（通过 Image + canvas 绘制）
 * data: 开头的直接原样返回
 */
function loadImageAsDataUrl(url: string): Promise<string> {
  if (url.startsWith('data:')) return Promise.resolve(url);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 160;
        canvas.height = img.naturalHeight || 48;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(url);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(url);
      }
    };
    img.onerror = () => reject(new Error('签名图片加载失败: ' + url));
    img.src = url;
  });
}

/**
 * 预加载指定医生签名为 base64 dataURL，存入缓存
 * 调用方在打印/导出/打开 iframe 前先 await 本函数，之后 getSignatureDataUrl 即可拿到 dataURL
 */
export async function preloadSignatures(names: string[]): Promise<void> {
  const uniqueNames = [...new Set(names.filter(Boolean))];
  const toLoad = uniqueNames.filter((n) => !signatureDataUrlCache[n]);
  if (toLoad.length === 0) return;
  // 只对非 data: 开头的 URL 做预加载
  const entries = toLoad
    .map((name) => ({ name, url: getDoctorSignature(name) }))
    .filter((e) => e.url && !e.url.startsWith('data:'));
  if (entries.length === 0) {
    // 所有已经是 dataURL 的直接写入 cache（虽然 getDoctorSignature 本身已经能返回）
    toLoad.forEach((n) => {
      const url = getDoctorSignature(n);
      if (url) signatureDataUrlCache[n] = url;
    });
    return;
  }
  const dataUrls = await Promise.all(
    entries.map((e) => loadImageAsDataUrl(e.url).catch(() => e.url)),
  );
  entries.forEach((e, i) => {
    signatureDataUrlCache[e.name] = dataUrls[i];
  });
  // 已经是 dataURL 的也补进 cache
  toLoad.forEach((n) => {
    const url = getDoctorSignature(n);
    if (url && url.startsWith('data:') && !signatureDataUrlCache[n]) {
      signatureDataUrlCache[n] = url;
    }
  });
}

/**
 * 获取签名 dataURL（优先从 cache 取，取不到 fallback 到 getDoctorSignature 原始值）
 * 注意：同步返回。只有先 await preloadSignatures() 预热 cache，才能保证拿到 base64 dataURL
 */
export function getSignatureDataUrl(doctorName: string): string {
  const cached = signatureDataUrlCache[doctorName];
  if (cached) return cached;
  return getDoctorSignature(doctorName);
}
