/** 类型型量表的人格剖析图（雷达图，纯 SVG，页面/打印/PDF/Word 通用） */
export interface TypeRadarDimension {
  name: string;
  score: number;
  count: number;
  preference: string;
}

export const buildTypeRadarSvg = (
  dimensions: TypeRadarDimension[],
  size = 240,
): string => {
  if (!dimensions.length) return '';
  const pad = 72;
  const width = size + pad * 2;
  const cx = width / 2;
  const cy = size / 2 + 8;
  const radius = size / 2 - 34;
  const n = dimensions.length;
  const at = (i: number, ratio: number): [number, number] => {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + Math.cos(ang) * radius * ratio, cy + Math.sin(ang) * radius * ratio];
  };
  const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rings = [0.25, 0.5, 0.75, 1]
    .map((k) => {
      const pts = dimensions.map((_, i) => at(i, k).map((v) => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#dbe4ee" stroke-width="1"/>`;
    })
    .join('');
  const axes = dimensions
    .map((_, i) => {
      const [x, y] = at(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#dbe4ee" stroke-width="1"/>`;
    })
    .join('');
  const labels = dimensions
    .map((d, i) => {
      const [x, y] = at(i, 1.2);
      const anchor = x > cx + 6 ? 'start' : x < cx - 6 ? 'end' : 'middle';
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="11" fill="#334155" text-anchor="${anchor}" dominant-baseline="middle">${safe(d.name)}</text>`;
    })
    .join('');
  const values = dimensions.map((d, i) => {
    const ratio = d.count > 0 ? Math.min(1, d.score / d.count) : 0;
    return at(i, ratio);
  });
  const poly = values.map((v) => v.map((x) => x.toFixed(1)).join(',')).join(' ');
  const dots = values
    .map((v) => `<circle cx="${v[0].toFixed(1)}" cy="${v[1].toFixed(1)}" r="3" fill="#3182ce"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${size}" viewBox="0 0 ${width} ${size}">${rings}${axes}<polygon points="${poly}" fill="rgba(49,130,206,0.18)" stroke="#3182ce" stroke-width="2"/>${dots}${labels}</svg>`;
};
