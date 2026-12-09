/**
 * 中文打印体签名：医生没有上传电子签名时，用楷体打印姓名作为签名
 * 生成 dataURL 图片，便于打印/导出/iframe 中一致显示
 */
const cache: Record<string, string> = {};
const FONT = '32px "KaiTi","STKaiti","楷体","Kaiti SC",serif';

export function getPrintedSignatureDataUrl(name: string): string {
  const key = (name || '').trim();
  if (!key) return '';
  if (typeof document === 'undefined') return '';
  if (cache[key]) return cache[key];

  const canvas = document.createElement('canvas');
  const probe = canvas.getContext('2d');
  if (!probe) return '';
  probe.font = FONT;
  const textWidth = Math.ceil(probe.measureText(key).width);
  canvas.width = Math.max(textWidth + 24, 96);
  canvas.height = 56;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = FONT;
  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(key, 12, canvas.height / 2);

  const url = canvas.toDataURL('image/png');
  cache[key] = url;
  return url;
}

export function hasElectronicSignature(doctorName: string, mapLookup?: (n: string) => string | undefined): boolean {
  const key = (doctorName || '').trim();
  if (!key) return false;
  if (mapLookup) return Boolean(mapLookup(key));
  return false;
}
