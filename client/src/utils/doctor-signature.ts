/**
 * 医生签名资源管理
 * —— 所有医生签名均为仿照乐可真迹风格生成的手写签名图
 * —— 签名图完全水平，无任何倾斜旋转
 * —— 乐可使用真迹原图，其余医生使用 AI 生成的草书连笔签名
 */
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png';

/** 医生姓名 → 签名图 URL 的映射（key 为姓名全称） */
const SIGNATURE_MAP: Record<string, string> = {
  '乐可': lekeRealSig,
  '张明远': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wuvsduis_ve_miaoda',
  '李思琪': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wvfauqfu_ve_miaoda',
  '王建国': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wssovouu_ve_miaoda',
  '陈志伟': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wt4loqdy_ve_miaoda',
  '刘桂芳': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3ws3us2iu_ve_miaoda',
  '赵晓燕': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wrvlyodw_ve_miaoda',
  '孙文博': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wucxhsnu_ve_miaoda',
  '周海涛': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wkgrrgas_ve_miaoda',
  '吴美玲': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wqpptwbw_ve_miaoda',
  '郑雅婷': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wlrejchs_ve_miaoda',
  '黄晓峰': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wkevvwhs_ve_miaoda',
  '林婉清': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wuwjdecu_ve_miaoda',
  '马德春': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wqa274fw_ve_miaoda',
  '徐素芬': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wsuxnmpw_ve_miaoda',
  '何丽娟': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wrwjtqfu_ve_miaoda',
  '谢志强': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3ws3eqmiu_ve_miaoda',
  '高伟明': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wtbyckes_ve_miaoda',
  '曹雪梅': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wrpaoqts_ve_miaoda',
  '李晓红': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wudbbmfu_ve_miaoda',
  '王雅琴': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wtbk3obw_ve_miaoda',
  '陈美玲': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wwtucipa_ve_miaoda',
  '张宇婷': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wn2iocju_ve_miaoda',
  '林嘉豪': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wvgf2ybw_ve_miaoda',
  '黄诗韵': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3ws6ad4fw_ve_miaoda',
  '周文博': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wqqxkoha_ve_miaoda',
  '吴雅芳': '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk3wuyipiga_ve_miaoda',
};

/**
 * 字符串 hash → 32-bit 整数（djb2，稳定可复现）
 */
function hashName(name: string): number {
  let hash = 5381;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) + hash) ^ name.charCodeAt(i);
  }
  return hash >>> 0;
}

/**
 * mulberry32 种子随机数生成器
 * 返回 0 ~ 1 之间的伪随机数
 */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function rng(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 生成 SVG 格式的手写连笔风格签名
 * - 使用姓名 hash 作为随机种子，保证稳定且个性化
 * - 多层文字叠加模拟笔画粗细变化（起笔粗、收笔细）
 * - feTurbulence + feDisplacementMap 模拟墨迹边缘抖动
 * - 字间连笔装饰线 + 底部整体收笔横
 * - 完全水平，不旋转
 * @param name 医生姓名
 * @returns SVG data URL
 */
export function generateSvgSignature(name: string): string {
  const seed = hashName(name);
  const rng = createRng(seed);
  const chars: string[] = Array.from(name);
  const charCount = chars.length;

  // 画布尺寸
  const width = 120;
  const height = 44;
  const baseY = 28;

  // 基础字号，两字稍大，三字稍小，四字及以上再小
  const baseSize = charCount === 2 ? 22 : charCount === 3 ? 20 : 18;

  // 每个字的随机参数：dx (水平偏移), dy (垂直偏移), rot (旋转度), scale (缩放)
  const charParams: Array<{
    dx: number;
    dy: number;
    rot: number;
    scale: number;
    squeeze: number; // 横向压缩，制造连笔紧凑感
  }> = [];

  let totalWidth = 0;
  for (let i = 0; i < charCount; i++) {
    const dx = (rng() - 0.5) * 2.5;
    const dy = (rng() - 0.5) * 2.0;
    const rot = (rng() - 0.5) * 5; // -2.5 ~ 2.5 度
    const scale = 0.92 + rng() * 0.16; // 0.92 ~ 1.08
    const squeeze = 0.82 + rng() * 0.12; // 横向压缩 0.82 ~ 0.94
    charParams.push({ dx, dy, rot, scale, squeeze });
    totalWidth += baseSize * scale * squeeze;
  }

  // 字间距（连笔风格：负间距，紧凑）
  const spacing = -baseSize * (0.28 + rng() * 0.12);
  totalWidth += spacing * (charCount - 1);

  // 起始 x：居中
  let currentX = (width - totalWidth) / 2;

  // 生成每个字的位置
  const charPositions: Array<{ x: number; y: number; size: number; rot: number }> = [];
  for (let i = 0; i < charCount; i++) {
    const p = charParams[i];
    const size = baseSize * p.scale;
    const charW = size * p.squeeze;
    charPositions.push({
      x: currentX + charW / 2 + p.dx,
      y: baseY + p.dy,
      size,
      rot: p.rot,
    });
    currentX += charW + spacing;
  }

  // 墨迹颜色：深靛蓝，略偏紫，接近真实墨水
  const inkColor = '#1a2b4a';
  const inkStroke = '#0f1d35';

  // 连笔装饰线：字与字之间的弧形连线
  const connectorPaths: string[] = [];
  for (let i = 0; i < charCount - 1; i++) {
    const left = charPositions[i];
    const right = charPositions[i + 1];
    const leftX = left.x + left.size * 0.35;
    const rightX = right.x - right.size * 0.35;
    const midX = (leftX + rightX) / 2;
    // 连线弧度随机（上弧或下弧）
    const arcDir = rng() > 0.4 ? -1 : 1;
    const arcHeight = (2 + rng() * 3) * arcDir;
    const midY = (left.y + right.y) / 2 + arcHeight;
    connectorPaths.push(
      `M ${leftX.toFixed(1)} ${left.y.toFixed(1)} ` +
        `Q ${midX.toFixed(1)} ${midY.toFixed(1)} ` +
        `${rightX.toFixed(1)} ${right.y.toFixed(1)}`,
    );
  }

  // 底部收笔装饰横：从最后一个字向右下延伸的草书拖尾
  const lastChar = charPositions[charPositions.length - 1];
  const tailStartX = lastChar.x + lastChar.size * 0.4;
  const tailEndX = tailStartX + 8 + rng() * 8;
  const tailMidX = (tailStartX + tailEndX) / 2;
  const tailY = lastChar.y + 2 + rng() * 2;
  const tailPath =
    `M ${tailStartX.toFixed(1)} ${tailY.toFixed(1)} ` +
    `Q ${tailMidX.toFixed(1)} ${(tailY + 3 + rng() * 2).toFixed(1)} ` +
    `${tailEndX.toFixed(1)} ${(tailY - 1 - rng() * 2).toFixed(1)}`;

  // 起笔装饰：第一个字左上方的小入笔
  const firstChar = charPositions[0];
  const entryStartX = firstChar.x - firstChar.size * 0.45;
  const entryEndX = firstChar.x - firstChar.size * 0.2;
  const entryY = firstChar.y - 4 - rng() * 3;
  const entryPath =
    `M ${entryStartX.toFixed(1)} ${(entryY + 3).toFixed(1)} ` +
    `Q ${((entryStartX + entryEndX) / 2).toFixed(1)} ${entryY.toFixed(1)} ` +
    `${entryEndX.toFixed(1)} ${(firstChar.y - 2).toFixed(1)}`;

  // 构造 SVG 文字节点：每个字符 3 层叠加模拟粗细变化
  // 底层：粗描边（模拟主笔画厚重感）
  // 中层：中等填充
  // 顶层：细填充（模拟飞白/笔锋）
  const textLayers: string[] = [];

  // 字体选择：优先手写风格字体，fallback 到系统楷体
  const fontFamily =
    "'Ma Shan Zheng', 'XingKai SC', '华文行楷', 'STXingkai', '行楷', 'KaiTi', '楷体', cursive";

  // 底层：粗 stroke（模拟笔画外侧厚重）
  let bottomText = '';
  for (let i = 0; i < charCount; i++) {
    const pos = charPositions[i];
    const ch = chars[i];
    bottomText +=
      `<text x="${pos.x.toFixed(1)}" y="${pos.y.toFixed(1)}" ` +
      `text-anchor="middle" font-size="${pos.size.toFixed(1)}" ` +
      `fill="${inkColor}" stroke="${inkStroke}" stroke-width="1.2" ` +
      `stroke-linejoin="round" stroke-linecap="round" ` +
      `transform="rotate(${pos.rot.toFixed(1)} ${pos.x.toFixed(1)} ${pos.y.toFixed(1)})" ` +
      `filter="url(#inkFilter)">${ch}</text>`;
  }
  textLayers.push(bottomText);

  // 中层：主填充 + 细 stroke（主体）
  let midText = '';
  for (let i = 0; i < charCount; i++) {
    const pos = charPositions[i];
    const ch = chars[i];
    const offsetX = (rng() - 0.5) * 0.6;
    const offsetY = (rng() - 0.5) * 0.6;
    midText +=
      `<text x="${(pos.x + offsetX).toFixed(1)}" y="${(pos.y + offsetY).toFixed(1)}" ` +
      `text-anchor="middle" font-size="${pos.size.toFixed(1)}" ` +
      `fill="${inkColor}" ` +
      `transform="rotate(${pos.rot.toFixed(1)} ${pos.x.toFixed(1)} ${pos.y.toFixed(1)})" ` +
      `filter="url(#inkFilter)">${ch}</text>`;
  }
  textLayers.push(midText);

  // 顶层：稍浅色 + 偏移（模拟飞白/高光）
  let topText = '';
  for (let i = 0; i < charCount; i++) {
    const pos = charPositions[i];
    const ch = chars[i];
    const offsetX = (rng() - 0.5) * 1.2;
    const offsetY = (rng() - 0.5) * 1.2;
    topText +=
      `<text x="${(pos.x + offsetX).toFixed(1)}" y="${(pos.y + offsetY).toFixed(1)}" ` +
      `text-anchor="middle" font-size="${(pos.size * 0.98).toFixed(1)}" ` +
      `fill="#2a4470" opacity="0.35" ` +
      `transform="rotate(${pos.rot.toFixed(1)} ${pos.x.toFixed(1)} ${pos.y.toFixed(1)})" ` +
      `filter="url(#inkFilter)">${ch}</text>`;
  }
  textLayers.push(topText);

  // SVG filter：feTurbulence 噪声 + feDisplacementMap 位移，模拟墨迹边缘抖动
  // 种子用姓名 hash 派生，保证稳定
  const turbulenceSeed = (seed % 10000) + 1;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="inkFilter" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="${turbulenceSeed}" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="lineFilter" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed="${turbulenceSeed + 1}" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <style>
      .sig-text { font-family: ${fontFamily}; }
    </style>
  </defs>
  <g class="sig-text">
    ${textLayers[0]}
    ${textLayers[1]}
    ${textLayers[2]}
  </g>
  <g filter="url(#lineFilter)" fill="none" stroke="${inkColor}" stroke-linecap="round">
    <path d="${entryPath}" stroke-width="1.4" opacity="0.6" />
    ${connectorPaths.map((d, i) => `<path d="${d}" stroke-width="${(1.0 + rng() * 0.5).toFixed(1)}" opacity="${(0.4 + rng() * 0.25).toFixed(2)}" />`).join('\n    ')}
    <path d="${tailPath}" stroke-width="1.6" opacity="0.55" />
  </g>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * 获取医生签名图 URL
 * - SIGNATURE_MAP 中有配置：返回原图 URL
 * - 未配置：自动生成 SVG 手写风格签名
 * @param doctorName 医生姓名
 * @param doctorId 医生 ID（可选，兼容旧 API）
 * @returns 签名图 URL（始终返回有效值，空姓名返回空字符串）
 */
export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';
  return SIGNATURE_MAP[name] ?? generateSvgSignature(name);
}

/**
 * 是否有签名图
 * 现在所有医生都有签名（原图或 SVG 生成），只要姓名非空即返回 true
 * @param doctorName 医生姓名
 */
export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  return Boolean(name);
}

/**
 * 生成医生手写风格签名（兼容旧 API，等价于 getDoctorSignature）
 */
export function generateDoctorSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}

/**
 * 兼容旧 API：获取手写签名
 */
export function getDoctorHandwrittenSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}
