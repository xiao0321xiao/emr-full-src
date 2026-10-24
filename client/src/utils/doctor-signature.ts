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

interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
}

interface Stroke {
  points: StrokePoint[];
}

function cubicPoint(
  t: number,
  p0: { x: number; y: number },
  cp1: { x: number; y: number },
  cp2: { x: number; y: number },
  p1: { x: number; y: number },
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * mt * p0.x + 3 * mt * mt * t * cp1.x + 3 * mt * t * t * cp2.x + t * t * t * p1.x,
    y: mt * mt * mt * p0.y + 3 * mt * mt * t * cp1.y + 3 * mt * t * t * cp2.y + t * t * t * p1.y,
  };
}

/**
 * 用多段贝塞尔曲线生成一个字的主"流线"。
 * 入口在左侧，出口在右侧，模拟草书一笔穿过字的形态。
 * 通过 2~4 个特征点（波峰/波谷/环）区分字形。
 */
function generateCharSignature(
  ch: string,
  rng: () => number,
  baseX: number,
  baseY: number,
  size: number,
): Stroke[] {
  const code = ch.charCodeAt(0);
  const charSeed = (code * 2654435761) >>> 0;
  const charRng = seededRandom(charSeed);

  // 入口点：字的左侧，偏中上
  const entryX = baseX + size * (0.02 + charRng() * 0.08);
  const entryY = baseY + size * (0.12 + charRng() * 0.18);

  // 出口点：字的右侧，偏中下（方便连下一字）
  const exitX = baseX + size * (0.92 + charRng() * 0.1);
  const exitY = baseY + size * (0.7 + charRng() * 0.2);

  // 特征点数量：2~4 个，决定字的复杂度
  const featureCount = 2 + Math.floor(charRng() * 3);

  // 基于字编码确定整体"性格"
  const styleCode = code % 11;
  const hasUpperLoop = styleCode < 4; // 上部有环
  const hasLowerLoop = styleCode >= 4 && styleCode < 7; // 下部有环
  const tallBias = styleCode >= 7 && styleCode < 9; // 纵向伸展

  const features: { x: number; y: number; cp1x: number; cp1y: number; cp2x: number; cp2y: number; pressBias: number }[] = [];

  for (let f = 0; f < featureCount; f++) {
    const progress = (f + 1) / (featureCount + 1);
    const fx = baseX + size * (0.15 + progress * 0.7) + (charRng() - 0.5) * size * 0.08;

    // Y 位置：根据风格决定波峰波谷
    let fy: number;
    const phase = f % 2 === 0 ? 1 : -1; // 1=上半部分, -1=下半部分

    if (f === 0 && hasUpperLoop) {
      // 第一个特征点是顶部的环
      fy = baseY + size * (0.05 + charRng() * 0.12);
    } else if (f === featureCount - 1 && hasLowerLoop) {
      // 最后一个特征点是底部的环
      fy = baseY + size * (0.82 + charRng() * 0.12);
    } else if (tallBias) {
      fy = baseY + size * (0.3 + (phase > 0 ? -0.2 : 0.4) + charRng() * 0.2);
    } else {
      fy = baseY + size * (0.35 + (phase > 0 ? -0.15 : 0.35) + charRng() * 0.18);
    }

    // 控制点（让曲线更飘逸、有张力）
    const curveTension = 0.35 + charRng() * 0.35;
    const cp1x = fx - size * curveTension * (0.6 + charRng() * 0.4);
    const cp1y = fy + (charRng() - 0.4) * size * curveTension;
    const cp2x = fx + size * curveTension * (0.6 + charRng() * 0.4);
    const cp2y = fy + (charRng() - 0.6) * size * curveTension;

    // 压力倾向：转折点压力大（粗），过渡段压力小（细）
    const pressBias = 0.7 + charRng() * 0.3; // 特征点都比较粗

    features.push({ x: fx, y: fy, cp1x, cp1y, cp2x, cp2y, pressBias });
  }

  // 构建流线：入口 → 特征点1 → 特征点2 → ... → 出口
  const flowPts: StrokePoint[] = [];
  const segsPerSpan = 14 + Math.floor(charRng() * 8);

  // 起点（入口）
  let prevPt = { x: entryX, y: entryY };
  // 入口控制点：从入口向右下方向出发
  let prevCp2 = {
    x: entryX + size * (0.1 + charRng() * 0.1),
    y: entryY + size * (0.05 + charRng() * 0.1),
  };

  for (let f = 0; f < features.length; f++) {
    const feat = features[f];
    const isLastFeature = f === features.length - 1;

    // 本段贝塞尔：prevPt → prevCp2 → feat.cp1x/feat.cp1y → feat.x/feat.y
    const cp1 = prevCp2;
    const cp2 = { x: feat.cp1x, y: feat.cp1y };
    const endPt = { x: feat.x, y: feat.y };

    for (let i = 0; i <= segsPerSpan; i++) {
      const t = i / segsPerSpan;
      if (f === 0 && t === 0) {
        // 起笔压力：从轻到重
        flowPts.push({ x: entryX, y: entryY, pressure: 0.25 });
        continue;
      }
      const pt = cubicPoint(t, prevPt, cp1, cp2, endPt);

      // 压力计算：
      // - 靠近特征点（t 接近 1）时压力大
      // - 段中间压力小（快速过渡，产生飞白感）
      // - 用 sin 曲线平滑过渡
      const distFromEnd = 1 - t;
      let pressure = 0.3 + 0.6 * Math.sin(t * Math.PI * 0.5 + Math.PI * 0.2) * feat.pressBias;

      // 起笔段（第一特征的前半段）加重
      if (f === 0 && t < 0.3) {
        pressure *= 0.5 + (t / 0.3) * 0.6;
      }

      flowPts.push({ x: pt.x, y: pt.y, pressure });
    }

    prevPt = endPt;
    prevCp2 = { x: feat.cp2x, y: feat.cp2y };
  }

  // 最后一段：最后一个特征点 → 出口
  const exitCp1 = prevCp2;
  const exitCp2 = {
    x: exitX - size * (0.08 + charRng() * 0.12),
    y: exitY - size * (0.05 + charRng() * 0.1),
  };
  for (let i = 1; i <= segsPerSpan; i++) {
    const t = i / segsPerSpan;
    const pt = cubicPoint(t, prevPt, exitCp1, exitCp2, { x: exitX, y: exitY });
    // 向出口逐渐减轻（为连下一字做准备）
    const pressure = 0.5 * (1 - t * 0.5) + 0.15;
    flowPts.push({ x: pt.x, y: pt.y, pressure });
  }

  const strokes: Stroke[] = [{ points: flowPts }];

  // 附加装饰：上部的"点/小环"（模拟草书的上点或点缀）
  if (charRng() < 0.5) {
    const dotCx = baseX + size * (0.25 + charRng() * 0.5);
    const dotCy = baseY + size * (0.02 + charRng() * 0.1);
    const dotR = size * (0.04 + charRng() * 0.04);
    const dotPts: StrokePoint[] = [];
    const dotSegs = 10;
    const startAngle = charRng() * Math.PI;
    for (let i = 0; i <= dotSegs; i++) {
      const t = i / dotSegs;
      const angle = startAngle + t * Math.PI * 1.3;
      const x = dotCx + Math.cos(angle) * dotR;
      const y = dotCy + Math.sin(angle) * dotR * 1.2;
      let pressure = 0.3 + 0.3 * Math.sin(t * Math.PI);
      if (i === 0) pressure = 0.2;
      if (i === dotSegs) pressure = 0.15;
      dotPts.push({ x, y, pressure });
    }
    strokes.push({ points: dotPts });
  }

  // 附加装饰：下部的拖/勾（模拟草书的下拖）
  if (charRng() < 0.35) {
    const hookStartX = baseX + size * (0.3 + charRng() * 0.4);
    const hookStartY = baseY + size * (0.75 + charRng() * 0.1);
    const hookEndX = hookStartX + size * (0.08 + charRng() * 0.1);
    const hookEndY = baseY + size * (0.92 + charRng() * 0.1);
    const hookPts: StrokePoint[] = [];
    const hookSegs = 8;
    for (let i = 0; i <= hookSegs; i++) {
      const t = i / hookSegs;
      const x = hookStartX + (hookEndX - hookStartX) * t;
      const y = hookStartY + (hookEndY - hookStartY) * t + Math.sin(t * Math.PI) * size * 0.05;
      let pressure = 0.25 + 0.2 * Math.sin(t * Math.PI);
      if (i === 0) pressure = 0.2;
      if (i === hookSegs) pressure = 0.1;
      hookPts.push({ x, y, pressure });
    }
    strokes.push({ points: hookPts });
  }

  return strokes;
}

/**
 * 生成字间游丝连笔。
 * 因为主流线本身就是一笔到底，这个 connector 主要用于：
 * - 辅助笔画之间的连接
 * - 当主笔画需要"断笔再连"时的空中落纸轨迹
 */
function generateConnector(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  rng: () => number,
): Stroke {
  const points: StrokePoint[] = [];
  const dx = toX - fromX;
  const dy = toY - fromY;

  // 连笔弧线：上拱或下探
  const arcUp = dy < -5 || (Math.abs(dy) < 10 && rng() < 0.6);
  const arcAmp = Math.max(Math.abs(dy) * (0.25 + rng() * 0.35), 6 + rng() * 10);
  const midY = arcUp
    ? Math.min(fromY, toY) - arcAmp
    : Math.max(fromY, toY) + arcAmp * 0.6;

  const cp1x = fromX + dx * (0.2 + rng() * 0.25);
  const cp1y = fromY + (midY - fromY) * (0.6 + rng() * 0.4);
  const cp2x = fromX + dx * (0.7 + rng() * 0.2);
  const cp2y = toY + (midY - toY) * (0.6 + rng() * 0.4);

  const segCount = 14 + Math.floor(rng() * 6);
  for (let i = 0; i <= segCount; i++) {
    const t = i / segCount;
    const pt = cubicPoint(
      t,
      { x: fromX, y: fromY },
      { x: cp1x, y: cp1y },
      { x: cp2x, y: cp2y },
      { x: toX, y: toY },
    );
    // 游丝压力：中间略实，两头渐虚，整体偏细
    let pressure = 0.2 + 0.15 * Math.sin(t * Math.PI);
    if (t < 0.25) pressure *= 0.5 + (t / 0.25) * 0.5;
    if (t > 0.75) pressure *= 0.5 + ((1 - t) / 0.25) * 0.5;
    points.push({ x: pt.x, y: pt.y, pressure });
  }

  return { points };
}

function drawVariableWidthStroke(
  ctx: CanvasRenderingContext2D,
  points: StrokePoint[],
  baseWidth: number,
): void {
  if (points.length < 2) return;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];

    const avgPressure = (p0.pressure + p1.pressure) / 2;
    const width = baseWidth * (0.15 + avgPressure * 1.1);

    if (width < 0.25) continue;

    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
}

/**
 * 生成飞白断笔版：在低压段（< threshold）随机跳过一些线段，
 * 模拟快速运笔时墨水跟不上的断断续续效果。
 */
function drawFeibaiStroke(
  ctx: CanvasRenderingContext2D,
  points: StrokePoint[],
  baseWidth: number,
  rng: () => number,
): void {
  if (points.length < 2) return;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let skipCounter = 0;
  let skipLen = 0;

  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];

    const avgPressure = (p0.pressure + p1.pressure) / 2;
    const width = baseWidth * (0.1 + avgPressure * 0.7);

    if (width < 0.15) continue;

    // 低压段更容易出现飞白断笔
    const feibaiChance = avgPressure < 0.3 ? 0.25 : avgPressure < 0.5 ? 0.08 : 0.02;

    if (skipCounter > 0) {
      skipCounter--;
      continue;
    }

    if (rng() < feibaiChance) {
      // 跳过几段，模拟断墨
      skipCounter = Math.floor(1 + rng() * 3);
      skipLen = skipCounter;
      continue;
    }

    ctx.lineWidth = width;
    ctx.globalAlpha = 0.35 + avgPressure * 0.3;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawFancySignature(name: string, width: number, height: number): string {
  let canvas: HTMLCanvasElement | null = null;
  try {
    canvas = document.createElement('canvas');
  } catch {
    return '';
  }

  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(2, 2);
  ctx.clearRect(0, 0, width, height);

  const seed = hashName(name);
  const rng = seededRandom(seed);
  const chars = name.trim();

  const charCount = chars.length;
  // 签名更紧凑：字重叠更多，字间距约 0.45~0.55 字宽
  const charSize = Math.min(58, (width - 24) / (charCount * 0.5 + 0.7));
  const charSpacing = charSize * (0.42 + rng() * 0.12);
  const totalWidth = charSpacing * (charCount - 1) + charSize * 0.85;
  const startX = (width - totalWidth) / 2;
  const baseY = height * 0.2 + rng() * 4;

  // 整体倾斜：-0.28 ~ -0.42 rad（约 16~24 度，逆时针右上）
  const overallTilt = -0.28 - rng() * 0.14;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(overallTilt);
  ctx.translate(-width / 2, -height / 2);

  // ---- 第一步：收集每个字的主流线和装饰笔画 ----
  const mainFlowPoints: StrokePoint[] = []; // 整个签名的一条主笔
  const decorStrokes: Stroke[] = []; // 装饰笔画（点、小环等）
  const charEndPts: { x: number; y: number }[] = [];

  for (let i = 0; i < charCount; i++) {
    const ch = chars[i];
    const charX = startX + i * charSpacing;
    const charStrokes = generateCharSignature(ch, rng, charX, baseY, charSize);

    // 第一个笔画是主流线，合并到整条主笔
    if (charStrokes.length > 0) {
      const mainStroke = charStrokes[0];
      const pts = mainStroke.points;

      if (i === 0) {
        // 第一个字：全部加入
        for (const p of pts) mainFlowPoints.push(p);
      } else {
        // 后续字：需要先从上个字的末尾连过来
        const prevEnd = charEndPts[i - 1];
        const currStart = pts[0];

        // 生成连接段，无缝并入主笔
        const connector = generateConnector(prevEnd.x, prevEnd.y, currStart.x, currStart.y, rng);
        // 从 connector 的第 2 个点开始加（避免重复起点）
        for (let j = 1; j < connector.points.length; j++) {
          mainFlowPoints.push(connector.points[j]);
        }
        // 再加入当前字主流线（从第 2 个点开始避免重复）
        for (let j = 1; j < pts.length; j++) {
          mainFlowPoints.push(pts[j]);
        }
      }

      const lastPt = pts[pts.length - 1];
      charEndPts.push({ x: lastPt.x, y: lastPt.y });

      // 其余是装饰笔画
      for (let s = 1; s < charStrokes.length; s++) {
        decorStrokes.push(charStrokes[s]);
      }
    }
  }

  // ---- 第二步：末尾 flourish 拖尾（合并到主笔） ----
  if (charEndPts.length > 0) {
    const lastEnd = charEndPts[charEndPts.length - 1];
    const tailLength = charSize * (1.0 + rng() * 0.8);
    const tailEndX = lastEnd.x + tailLength;
    const tailEndY = lastEnd.y + charSize * (0.1 + rng() * 0.3);
    const tailAmp = charSize * (0.12 + rng() * 0.18);
    const tailWaves = 1 + Math.floor(rng() * 2); // 1~2 个波浪

    const tailSegs = 28 + Math.floor(rng() * 12);
    for (let i = 1; i <= tailSegs; i++) {
      const t = i / tailSegs;
      const x = lastEnd.x + (tailEndX - lastEnd.x) * t;
      // S 形或双 S 形拖尾
      const y = lastEnd.y + (tailEndY - lastEnd.y) * t
        + Math.sin(t * Math.PI * tailWaves * (1.0 + rng() * 0.3))
          * tailAmp * (1 - t * 0.6);
      // 压力逐渐减弱到几乎为 0（出锋）
      let pressure = 0.4 * (1 - t * 0.85);
      if (i === tailSegs) pressure = 0.04;
      mainFlowPoints.push({ x, y, pressure });
    }
  }

  const mainStroke: Stroke = { points: mainFlowPoints };
  const baseLineWidth = charSize * 0.095;

  // ---- 第三步：渲染多层 ----

  // 第 1 层：淡墨阴影（右下偏移，模拟墨迹晕染）
  ctx.globalAlpha = 0.1;
  ctx.strokeStyle = '#1a1a1a';
  const shadowPts = mainStroke.points.map((p, idx) => ({
    x: p.x + 1.2 + Math.sin(idx * 0.35) * 0.5,
    y: p.y + 0.8 + Math.cos(idx * 0.3) * 0.3,
    pressure: p.pressure * 0.5,
  }));
  drawVariableWidthStroke(ctx, shadowPts, baseLineWidth * 0.9);

  // 装饰笔画的阴影
  for (const stroke of decorStrokes) {
    const spts = stroke.points.map((p, idx) => ({
      x: p.x + 0.8 + Math.sin(idx * 0.5) * 0.3,
      y: p.y + 0.5,
      pressure: p.pressure * 0.5,
    }));
    drawVariableWidthStroke(ctx, spts, baseLineWidth * 0.8);
  }
  ctx.globalAlpha = 1;

  // 第 2 层：主笔画，纯黑
  ctx.strokeStyle = '#0a0a0a';
  drawVariableWidthStroke(ctx, mainStroke.points, baseLineWidth);
  for (const stroke of decorStrokes) {
    drawVariableWidthStroke(ctx, stroke.points, baseLineWidth * 0.9);
  }

  // 第 3 层：飞白效果——断笔式（低压段断断续续）
  ctx.strokeStyle = '#2a2a2a';
  drawFeibaiStroke(ctx, mainStroke.points, baseLineWidth * 0.6, rng);
  for (const stroke of decorStrokes) {
    drawFeibaiStroke(ctx, stroke.points, baseLineWidth * 0.5, rng);
  }

  // 第 4 层：再叠一层极细的飞白残影，增加层次感
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = '#4a4a4a';
  const feibaiOffsetPts = mainStroke.points
    .filter((p) => p.pressure < 0.4)
    .map((p) => ({
      x: p.x + (rng() - 0.5) * 0.8,
      y: p.y + (rng() - 0.5) * 0.5,
      pressure: p.pressure * 0.4,
    }));
  drawVariableWidthStroke(ctx, feibaiOffsetPts, baseLineWidth * 0.3);
  ctx.globalAlpha = 1;

  // 第 5 层：下划线装饰（签名常见，60% 概率出现）
  if (rng() < 0.6 && charEndPts.length > 0) {
    const lastEnd = charEndPts[charEndPts.length - 1];
    const uStartX = startX - charSize * 0.08;
    const uEndX = Math.max(lastEnd.x, startX + totalWidth) + charSize * 0.2;
    const uY = baseY + charSize * (0.95 + rng() * 0.08);

    const underlinePts: StrokePoint[] = [];
    const segCount = 30 + Math.floor(rng() * 10);
    for (let i = 0; i <= segCount; i++) {
      const t = i / segCount;
      const x = uStartX + (uEndX - uStartX) * t;
      // 波浪形下划线，左低右高（呼应整体右上倾斜）
      const tiltOffset = t * charSize * 0.08;
      const y = uY + Math.sin(t * Math.PI * (1.2 + rng() * 0.6)) * 3.5
        + (rng() - 0.5) * 0.6
        - tiltOffset;
      let pressure = 0.35 + 0.3 * Math.sin(t * Math.PI);
      if (i === 0) pressure = 0.12;
      if (i === segCount) pressure = 0.08;
      underlinePts.push({ x, y, pressure });
    }

    // 下划线末端回锋上勾（签名经典动作）
    const hookX = uEndX + charSize * 0.1;
    const hookY = uY - charSize * (0.15 + rng() * 0.1);
    const hookSegs = 8;
    for (let i = 1; i <= hookSegs; i++) {
      const t = i / hookSegs;
      const x = uEndX + (hookX - uEndX) * t;
      const y = uY + (hookY - uY) * t + Math.sin(t * Math.PI) * 2;
      let pressure = 0.28 * (1 - t * 0.7);
      underlinePts.push({ x, y, pressure });
    }

    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#111';
    drawVariableWidthStroke(ctx, underlinePts, baseLineWidth * 0.8);
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = '#333';
    drawFeibaiStroke(ctx, underlinePts, baseLineWidth * 0.5, rng);
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

const signatureCache = new Map<string, string>();

export function getDoctorSignature(doctorName: string, doctorId?: string): string {
  const safeName = doctorName?.trim() || '乐可';
  if (isLekeDoctor(safeName, doctorId)) {
    return lekeSignature;
  }
  const cacheKey = `${safeName}__${doctorId ?? ''}`;
  if (signatureCache.has(cacheKey)) {
    return signatureCache.get(cacheKey) ?? '';
  }
  const width = Math.max(220, safeName.length * 75 + 100);
  const height = 100;
  const dataUrl = drawFancySignature(safeName, width, height);
  signatureCache.set(cacheKey, dataUrl);
  return dataUrl;
}

export function getDoctorHandwrittenSignature(doctorName: string, doctorId?: string): string {
  return getDoctorSignature(doctorName, doctorId);
}

export function hasDoctorSignature(doctorName: string, doctorId?: string): boolean {
  const safeName = doctorName?.trim();
  if (!safeName) return false;
  return true;
}
