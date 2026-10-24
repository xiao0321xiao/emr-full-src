import lekeSignature from '@client/src/assets/doctor-signatures/leke-real.png';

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

function generateStrokesForChar(ch: string, rng: () => number, baseX: number, baseY: number, size: number): Stroke[] {
  const strokes: Stroke[] = [];
  const code = ch.charCodeAt(0);
  
  const charHash = (code * 2654435761) >>> 0;
  const charRng = seededRandom(charHash);
  
  const strokeCount = 3 + Math.floor(charRng() * 4);
  const tilt = -0.25 - charRng() * 0.12;
  
  for (let s = 0; s < strokeCount; s++) {
    const points: StrokePoint[] = [];
    const startX = baseX + charRng() * size * 0.4;
    const startY = baseY + charRng() * size * 0.3 + size * 0.1;
    const endX = baseX + size * 0.4 + charRng() * size * 0.55;
    const endY = baseY + size * 0.2 + charRng() * size * 0.7;
    
    const midX = (startX + endX) / 2 + (charRng() - 0.5) * size * 0.5;
    const midY = (startY + endY) / 2 + (charRng() - 0.5) * size * 0.4 - size * 0.1;
    
    const cp1x = startX + (midX - startX) * 0.5 + (charRng() - 0.5) * size * 0.2;
    const cp1y = startY + (midY - startY) * 0.5 + (charRng() - 0.5) * size * 0.15;
    const cp2x = midX + (endX - midX) * 0.5 + (charRng() - 0.5) * size * 0.2;
    const cp2y = midY + (endY - midY) * 0.5 + (charRng() - 0.5) * size * 0.15;
    
    const segCount = 12 + Math.floor(charRng() * 8);
    for (let i = 0; i <= segCount; i++) {
      const t = i / segCount;
      const mt = 1 - t;
      
      const x = mt * mt * mt * startX + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * endX;
      const y = mt * mt * mt * startY + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * endY;
      
      const rotX = baseX + size * 0.45 + (x - baseX - size * 0.45) * Math.cos(tilt) - (y - baseY - size * 0.45) * Math.sin(tilt);
      const rotY = baseY + size * 0.45 + (x - baseX - size * 0.45) * Math.sin(tilt) + (y - baseY - size * 0.45) * Math.cos(tilt);
      
      let pressure = 0.5 + 0.3 * Math.sin(t * Math.PI);
      if (charRng() < 0.25 && t > 0.3 && t < 0.7) {
        pressure *= 0.35 + charRng() * 0.3;
      }
      if (i === 0) pressure = 0.2;
      if (i === segCount) pressure = 0.15;
      
      points.push({ x: rotX, y: rotY, pressure });
    }
    
    strokes.push({ points });
  }
  
  return strokes;
}

function generateConnectingStroke(fromX: number, fromY: number, toX: number, toY: number, rng: () => number): Stroke {
  const points: StrokePoint[] = [];
  const cp1x = fromX + (toX - fromX) * 0.25;
  const cp1y = fromY - 6 - rng() * 8;
  const cp2x = fromX + (toX - fromX) * 0.75;
  const cp2y = toY - 8 - rng() * 6;
  
  const segCount = 10;
  for (let i = 0; i <= segCount; i++) {
    const t = i / segCount;
    const mt = 1 - t;
    const x = mt * mt * mt * fromX + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * toX;
    const y = mt * mt * mt * fromY + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * toY;
    
    let pressure = 0.2 + 0.15 * Math.sin(t * Math.PI);
    if (i === 0) pressure = 0.15;
    if (i === segCount) pressure = 0.2;
    
    points.push({ x, y, pressure });
  }
  
  return { points };
}

function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[], baseWidth: number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1a1a1a';
  
  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;
    
    for (let i = 1; i < stroke.points.length; i++) {
      const p0 = stroke.points[i - 1];
      const p1 = stroke.points[i];
      
      const width = baseWidth * (0.3 + p1.pressure * 0.9);
      ctx.lineWidth = width;
      
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }
}

function generateFancySignature(name: string): string {
  const chars = name.trim();
  if (!chars) return '';
  
  let canvas: HTMLCanvasElement | null = null;
  try {
    canvas = document.createElement('canvas');
  } catch {
    return '';
  }
  
  const width = Math.max(200, chars.length * 70 + 80);
  const height = 90;
  
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  ctx.scale(2, 2);
  ctx.clearRect(0, 0, width, height);
  
  const seed = hashName(name);
  const rng = seededRandom(seed);
  
  const charSize = 48;
  const charSpacing = 52 + rng() * 8;
  const startX = 18 + rng() * 8;
  const baseY = 22 + rng() * 4;
  const overallTilt = -0.18 - rng() * 0.08;
  
  ctx.save();
  ctx.translate(width * 0.08, height * 0.15);
  ctx.rotate(overallTilt);
  ctx.translate(-width * 0.08, -height * 0.15);
  
  const allStrokes: Stroke[] = [];
  const charEndPoints: { x: number; y: number }[] = [];
  
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const charX = startX + i * charSpacing;
    const charStrokes = generateStrokesForChar(ch, rng, charX, baseY, charSize);
    allStrokes.push(...charStrokes);
    
    if (charStrokes.length > 0) {
      const lastStroke = charStrokes[charStrokes.length - 1];
      const lastPoint = lastStroke.points[lastStroke.points.length - 1];
      charEndPoints.push({ x: lastPoint.x, y: lastPoint.y });
    }
  }
  
  for (let i = 0; i < charEndPoints.length - 1; i++) {
    const from = charEndPoints[i];
    const nextFirstStroke = allStrokes.find((s) => s.points.some((p) => p.x > from.x + 10));
    if (!nextFirstStroke) continue;
    const to = nextFirstStroke.points[0];
    
    if (rng() < 0.72) {
      const connector = generateConnectingStroke(from.x, from.y, to.x, to.y, rng);
      allStrokes.push(connector);
    }
  }
  
  if (rng() < 0.6) {
    const lastEp = charEndPoints[charEndPoints.length - 1];
    if (lastEp) {
      const underline: StrokePoint[] = [];
      const uStartX = startX - 5;
      const uEndX = lastEp.x + 20 + rng() * 20;
      const uY = baseY + charSize * 0.85 + rng() * 6;
      const segCount = 16;
      for (let i = 0; i <= segCount; i++) {
        const t = i / segCount;
        const x = uStartX + (uEndX - uStartX) * t;
        const y = uY + Math.sin(t * Math.PI * 1.2) * 4 + (rng() - 0.5) * 1.5;
        let pressure = 0.4 + 0.3 * Math.sin(t * Math.PI);
        if (i === 0 || i === segCount) pressure = 0.2;
        underline.push({ x, y, pressure });
      }
      allStrokes.push({ points: underline });
    }
  }
  
  drawStrokes(ctx, allStrokes, 3.2);
  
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
  const dataUrl = generateFancySignature(safeName);
  signatureCache.set(cacheKey, dataUrl);
  return dataUrl;
}

export function getDoctorHandwrittenSignature(doctorName: string, doctorId?: string): string {
  return getDoctorSignature(doctorName, doctorId);
}

export function hasDoctorSignature(doctorName: string, doctorId?: string): boolean {
  const safeName = doctorName?.trim();
  if (!safeName) return false;
  if (isLekeDoctor(safeName, doctorId)) return true;
  return true;
}
