import React from 'react';

const SVG_BASE = {
  viewBox: '0 0 400 150',
  preserveAspectRatio: 'xMidYMid slice',
  width: '100%',
  height: '100%',
};

const BG = '#ddd6fe';
const DEEP = '#6d28d9';
const MID = '#8b5cf6';
const LIGHT = '#c4b5fd';

// 1. EPQ 艾森克人格 - 三维圆环维恩图
export const Illust_epq = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      <circle cx="-35" cy="-20" r="42" fill={DEEP} opacity="0.75" />
      <circle cx="35" cy="-20" r="42" fill={MID} opacity="0.75" />
      <circle cx="0" cy="28" r="42" fill={LIGHT} opacity="0.85" />
      <circle cx="0" cy="0" r="14" fill={DEEP} />
      <circle cx="-50" cy="-40" r="6" fill={DEEP} />
      <circle cx="50" cy="-40" r="6" fill={MID} />
      <circle cx="0" cy="55" r="6" fill={LIGHT} stroke={DEEP} strokeWidth="2" />
    </g>
  </svg>
);

// 2. MBTI - 四象限拼图
export const Illust_mbti = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(140 35)">
      <rect x="0" y="0" width="58" height="58" rx="6" fill={DEEP} />
      <rect x="62" y="0" width="58" height="58" rx="6" fill={MID} />
      <rect x="0" y="62" width="58" height="58" rx="6" fill={LIGHT} />
      <rect x="62" y="62" width="58" height="58" rx="6" fill={DEEP} opacity="0.6" />
      <path d="M58 20 l8 0 l0 18 l-8 0 z" fill={BG} />
      <path d="M58 92 l8 0 l0 -18 l-8 0 z" fill={BG} />
      <path d="M20 58 l0 8 l18 0 l0 -8 z" fill={BG} />
      <path d="M82 58 l0 8 l18 0 l0 -8 z" fill={BG} />
      <circle cx="29" cy="29" r="5" fill={BG} />
      <circle cx="91" cy="29" r="5" fill={BG} />
      <circle cx="29" cy="91" r="5" fill={DEEP} />
      <circle cx="91" cy="91" r="5" fill={MID} />
    </g>
  </svg>
);

// 3. BigFive 大五人格 - 五边形雷达图
export const Illust_bigfive = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      <polygon
        points="0,-55 52,-17 32,45 -32,45 -52,-17"
        fill="none"
        stroke={LIGHT}
        strokeWidth="2"
      />
      <polygon
        points="0,-38 36,-12 22,31 -22,31 -36,-12"
        fill="none"
        stroke={LIGHT}
        strokeWidth="1.5"
      />
      <polygon
        points="0,-22 20,-7 13,18 -13,18 -20,-7"
        fill="none"
        stroke={LIGHT}
        strokeWidth="1"
      />
      <polygon
        points="0,-50 45,-10 28,40 -28,40 -45,-10"
        fill={DEEP}
        opacity="0.4"
        stroke={DEEP}
        strokeWidth="2"
      />
      {[0, 72, 144, 216, 288].map((ang: number, i: number) => {
        const r = 55;
        const rad = (ang - 90) * (Math.PI / 180);
        const x = Math.cos(rad) * r;
        const y = Math.sin(rad) * r;
        return <circle key={i} cx={x} cy={y} r="4" fill={MID} />;
      })}
    </g>
  </svg>
);

// 4. DISC - 四色圆/方
export const Illust_disc = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      <circle cx="-40" cy="-30" r="26" fill={DEEP} />
      <circle cx="40" cy="-30" r="26" fill={MID} opacity="0.9" />
      <circle cx="-40" cy="30" r="26" fill={LIGHT} stroke={DEEP} strokeWidth="2" />
      <circle cx="40" cy="30" r="26" fill={DEEP} opacity="0.5" />
      <rect x="-10" y="-10" width="20" height="20" rx="4" fill={BG} />
      <rect x="-5" y="-5" width="10" height="10" rx="2" fill={DEEP} />
    </g>
  </svg>
);

// 5. Enneagram 九型人格 - 九角星
export const Illust_enneagram = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      <circle r="52" fill="none" stroke={LIGHT} strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i: number) => {
        const ang = (i * 40 - 90) * (Math.PI / 180);
        const x = Math.cos(ang) * 52;
        const y = Math.sin(ang) * 52;
        return <circle key={i} cx={x} cy={y} r="5" fill={DEEP} />;
      })}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i: number) => {
        const ang1 = (i * 40 - 90) * (Math.PI / 180);
        const ang2 = ((i + 3) % 9 * 40 - 90) * (Math.PI / 180);
        const x1 = Math.cos(ang1) * 52;
        const y1 = Math.sin(ang1) * 52;
        const x2 = Math.cos(ang2) * 52;
        const y2 = Math.sin(ang2) * 52;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={MID}
            strokeWidth="1.5"
            opacity="0.7"
          />
        );
      })}
      <polygon
        points={(() => {
          const pts: string[] = [];
          for (let i = 0; i < 9; i += 3) {
            const ang = (i * 40 - 90) * (Math.PI / 180);
            pts.push(`${Math.cos(ang) * 30},${Math.sin(ang) * 30}`);
          }
          return pts.join(' ');
        })()}
        fill={LIGHT}
        opacity="0.6"
      />
    </g>
  </svg>
);

// 6. 16PF - 4x4 16格矩阵
export const Illust_pf16 = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(140 32)">
      {Array.from({ length: 16 }).map((_, i: number) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = col * 30;
        const y = row * 22;
        const colors = [DEEP, MID, LIGHT, DEEP, MID, LIGHT, DEEP, MID, LIGHT, DEEP, MID, LIGHT, DEEP, MID, LIGHT, DEEP];
        const shapes = ['rect', 'circle', 'diamond', 'rect'];
        const shape = shapes[i % 4];
        if (shape === 'circle') {
          return <circle key={i} cx={x + 15} cy={y + 11} r="8" fill={colors[i]} opacity={0.7 + (i % 3) * 0.1} />;
        }
        if (shape === 'diamond') {
          return (
            <polygon
              key={i}
              points={`${x + 15},${y + 3} ${x + 23},${y + 11} ${x + 15},${y + 19} ${x + 7},${y + 11}`}
              fill={colors[i]}
              opacity={0.7 + (i % 3) * 0.1}
            />
          );
        }
        return <rect key={i} x={x + 7} y={y + 3} width="16" height="16" rx="3" fill={colors[i]} opacity={0.7 + (i % 3) * 0.1} />;
      })}
    </g>
  </svg>
);

// 7. Temperament 气质类型 - 四元素抽象符号
export const Illust_temperament = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 胆汁质 - 火焰 */}
      <g transform="translate(-75 0)">
        <path
          d="M0 -28 C -8 -18, -14 -8, -10 4 C -14 12, -6 22, 0 26 C 6 22, 14 12, 10 4 C 14 -8, 8 -18, 0 -28 Z"
          fill={DEEP}
        />
        <path
          d="M0 -14 C -4 -8, -6 -2, -4 4 C -6 8, -2 14, 0 16 C 2 14, 6 8, 4 4 C 6 -2, 4 -8, 0 -14 Z"
          fill={MID}
        />
      </g>
      {/* 多血质 - 风/旋涡 */}
      <g transform="translate(-25 0)">
        <path
          d="M-20 -12 Q 0 -20 20 -8 Q 18 -2 -10 2 Q -20 6 -18 12 Q -10 18 15 10"
          fill="none"
          stroke={DEEP}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M-14 -4 Q 0 -10 12 -4"
          fill="none"
          stroke={MID}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      {/* 粘液质 - 水/波浪 */}
      <g transform="translate(25 0)">
        <path
          d="M-22 6 Q -11 -6 0 6 T 22 6 L 22 22 L -22 22 Z"
          fill={MID}
        />
        <path
          d="M-22 12 Q -11 2 0 12 T 22 12"
          fill="none"
          stroke={DEEP}
          strokeWidth="2"
        />
      </g>
      {/* 抑郁质 - 土/方块山 */}
      <g transform="translate(75 0)">
        <rect x="-20" y="4" width="40" height="20" fill={LIGHT} stroke={DEEP} strokeWidth="2" />
        <polygon points="-20,4 0,-18 20,4" fill={DEEP} />
        <rect x="-6" y="10" width="12" height="8" fill={MID} />
      </g>
    </g>
  </svg>
);

// 8. Type A A型行为 - 闪电 + 时钟 + 竞争箭头
export const Illust_typea = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 闪电 */}
      <polygon points="-10,-40 6,-10 -4,-10 10,40 -6,6 4,6 -10,-40" fill={DEEP} />
      {/* 时钟 */}
      <circle cx="-65" cy="0" r="28" fill={MID} opacity="0.8" />
      <circle cx="-65" cy="0" r="22" fill={BG} />
      <line x1="-65" y1="0" x2="-65" y2="-16" stroke={DEEP} strokeWidth="3" strokeLinecap="round" />
      <line x1="-65" y1="0" x2="-52" y2="2" stroke={DEEP} strokeWidth="3" strokeLinecap="round" />
      <circle cx="-65" cy="0" r="3" fill={DEEP} />
      {/* 竞争箭头 */}
      <path d="M30 -20 L 70 -20 L 70 -26 L 85 -14 L 70 -2 L 70 -8 L 30 -8 Z" fill={LIGHT} stroke={DEEP} strokeWidth="1.5" />
      <path d="M30 10 L 70 10 L 70 4 L 85 16 L 70 28 L 70 22 L 30 22 Z" fill={DEEP} opacity="0.7" />
    </g>
  </svg>
);

// 9. DSQ 防御方式问卷 - 盾牌+多层防御
export const Illust_dsq = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 外圈防御层 */}
      <path
        d="M0 -52 L 42 -38 L 42 10 Q 42 40 0 58 Q -42 40 -42 10 L -42 -38 Z"
        fill="none"
        stroke={LIGHT}
        strokeWidth="3"
      />
      {/* 中圈 */}
      <path
        d="M0 -38 L 30 -28 L 30 8 Q 30 28 0 42 Q -30 28 -30 8 L -30 -28 Z"
        fill={MID}
        opacity="0.7"
      />
      {/* 内盾 */}
      <path
        d="M0 -22 L 18 -14 L 18 6 Q 18 18 0 28 Q -18 18 -18 6 L -18 -14 Z"
        fill={DEEP}
      />
      {/* 盾顶装饰 */}
      <circle cx="0" cy="-44" r="5" fill={DEEP} />
      <line x1="-48" y1="-30" x2="-36" y2="-26" stroke={MID} strokeWidth="2" />
      <line x1="48" y1="-30" x2="36" y2="-26" stroke={MID} strokeWidth="2" />
    </g>
  </svg>
);

// 10. BFI 大五人格量表 - 五根柱子
export const Illust_bfi = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(120 110)">
      {[42, 60, 38, 70, 52].map((h: number, i: number) => {
        const x = i * 36;
        const colors = [DEEP, MID, LIGHT, DEEP, MID];
        return (
          <g key={i}>
            <rect x={x} y={-h} width="24" height={h} rx="3" fill={colors[i]} opacity={i === 3 ? 1 : 0.85} />
            <circle cx={x + 12} cy={-h - 6} r="4" fill={colors[i]} />
          </g>
        );
      })}
      <line x1="-10" y1="4" x2="186" y2="4" stroke={LIGHT} strokeWidth="2" />
    </g>
  </svg>
);

// 11. PDQ-4 人格诊断问卷 - 破碎面具/多面镜
export const Illust_pdq4 = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 左半面具 */}
      <path
        d="M-50 -40 Q -50 -50 -40 -50 L -5 -50 Q -5 -40 -10 -30 L -10 -10 Q -20 -5 -30 0 L -30 20 Q -35 40 -50 35 Z"
        fill={DEEP}
        opacity="0.9"
      />
      <circle cx="-30" cy="-20" r="5" fill={BG} />
      <path d="M-38 10 Q -30 14 -22 10" fill="none" stroke={BG} strokeWidth="2" strokeLinecap="round" />
      {/* 右上面碎块 */}
      <path
        d="M10 -48 L 45 -35 L 40 -15 L 15 -28 Z"
        fill={MID}
        opacity="0.9"
      />
      {/* 右中碎块 */}
      <path
        d="M20 -10 L 48 0 L 45 20 L 18 15 Z"
        fill={LIGHT}
        stroke={DEEP}
        strokeWidth="1.5"
      />
      <circle cx="33" cy="5" r="4" fill={DEEP} />
      {/* 右下碎块 */}
      <path
        d="M25 25 L 48 30 L 42 48 L 20 42 Z"
        fill={DEEP}
        opacity="0.5"
      />
      {/* 裂纹线 */}
      <path d="M-5 -30 L 10 -48" stroke={LIGHT} strokeWidth="1.5" />
      <path d="M-10 -5 L 20 -10" stroke={LIGHT} strokeWidth="1.5" />
      <path d="M-20 18 L 25 25" stroke={LIGHT} strokeWidth="1.5" />
    </g>
  </svg>
);

// 12. zan_bpd 边缘型人格障碍 - 边界线+波动情绪曲线+破碎自我
export const Illust_zan_bpd = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 虚线边界 */}
      <line x1="-100" y1="-40" x2="100" y2="-40" stroke={DEEP} strokeWidth="2" strokeDasharray="6 4" />
      {/* 波动情绪曲线 */}
      <path
        d="M-90 -20 Q -70 -50 -50 -20 Q -30 10 -10 -30 Q 10 -50 30 0 Q 50 30 70 -10 Q 85 -30 90 -20"
        fill="none"
        stroke={MID}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* 破碎的自我（下方碎片） */}
      <polygon points="-70,20 -50,28 -55,45 -75,38" fill={DEEP} opacity="0.7" />
      <polygon points="-30,30 -10,25 -15,50 -35,42" fill={LIGHT} stroke={DEEP} strokeWidth="1.5" />
      <polygon points="20,28 40,32 35,50 15,44" fill={MID} opacity="0.8" />
      <polygon points="60,22 80,26 75,45 55,38" fill={DEEP} opacity="0.5" />
      {/* 中心点 */}
      <circle cx="0" cy="5" r="6" fill={DEEP} />
    </g>
  </svg>
);

// 13. BSCS 自我控制量表 - 手握缰绳/平衡
export const Illust_bscs = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 天平支柱 */}
      <rect x="-3" y="-5" width="6" height="45" fill={DEEP} />
      <polygon points="-20,42 20,42 12,52 -12,52" fill={MID} />
      {/* 天平横梁 */}
      <line x1="-55" y1="-15" x2="55" y2="-15" stroke={DEEP} strokeWidth="3" strokeLinecap="round" />
      {/* 左盘 */}
      <line x1="-45" y1="-15" x2="-45" y2="-5" stroke={MID} strokeWidth="2" />
      <path d="M-60 -5 Q -45 10 -30 -5 Z" fill={LIGHT} stroke={DEEP} strokeWidth="1.5" />
      {/* 右盘 */}
      <line x1="45" y1="-15" x2="45" y2="-5" stroke={MID} strokeWidth="2" />
      <path d="M30 -5 Q 45 10 60 -5 Z" fill={LIGHT} stroke={DEEP} strokeWidth="1.5" />
      {/* 中间控制点 */}
      <circle cx="0" cy="-15" r="6" fill={DEEP} />
      {/* 两侧缰绳 */}
      <path d="M-55 -15 Q -75 -30 -80 -40" fill="none" stroke={MID} strokeWidth="2" strokeDasharray="3 3" />
      <path d="M55 -15 Q 75 -30 80 -40" fill="none" stroke={MID} strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="-80" cy="-42" r="4" fill={DEEP} />
      <circle cx="80" cy="-42" r="4" fill={DEEP} />
    </g>
  </svg>
);

// 14. Defensive 防御 - 盾牌/防护墙
export const Illust_defensive = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 防护墙（锯齿状） */}
      <path
        d="M-80 40 L -80 10 L -70 10 L -70 0 L -55 0 L -55 10 L -40 10 L -40 0 L -25 0 L -25 10 L -10 10 L -10 0 L 5 0 L 5 10 L 20 10 L 20 0 L 35 0 L 35 10 L 50 10 L 50 0 L 65 0 L 65 10 L 80 10 L 80 40 Z"
        fill={MID}
        stroke={DEEP}
        strokeWidth="2"
      />
      {/* 中央盾牌 */}
      <path
        d="M0 -48 L 28 -38 L 28 -10 Q 28 15 0 32 Q -28 15 -28 -10 L -28 -38 Z"
        fill={DEEP}
      />
      {/* 盾中符号 */}
      <path
        d="M0 -20 L 10 -12 L 10 4 Q 10 14 0 20 Q -10 14 -10 4 L -10 -12 Z"
        fill={LIGHT}
      />
      <circle cx="0" cy="0" r="4" fill={DEEP} />
    </g>
  </svg>
);

// 15. baidu_search_self_test 搜索 + 自我检查
export const Illust_baidu_search_self_test = () => (
  <svg {...SVG_BASE}>
    <rect width="400" height="150" fill={BG} />
    <g transform="translate(200 75)">
      {/* 人形 */}
      <circle cx="-25" cy="-25" r="14" fill={DEEP} />
      <path
        d="M-25 -11 Q -45 0 -45 20 L -45 40 L -30 40 L -30 22 Q -30 15 -25 14 Q -20 15 -20 22 L -20 40 L -5 40 L -5 20 Q -5 0 -25 -11 Z"
        fill={MID}
      />
      {/* 放大镜 */}
      <circle cx="35" cy="-15" r="22" fill="none" stroke={DEEP} strokeWidth="4" />
      <line x1="52" y1="3" x2="70" y2="25" stroke={DEEP} strokeWidth="5" strokeLinecap="round" />
      {/* 放大镜内部十字（检查） */}
      <line x1="35" y1="-25" x2="35" y2="-5" stroke={LIGHT} strokeWidth="2" />
      <line x1="25" y1="-15" x2="45" y2="-15" stroke={LIGHT} strokeWidth="2" />
      {/* 搜索框底纹 */}
      <rect x="10" y="30" width="60" height="22" rx="4" fill={LIGHT} stroke={DEEP} strokeWidth="1.5" />
      <circle cx="58" cy="41" r="5" fill="none" stroke={DEEP} strokeWidth="1.5" />
      <line x1="61" y1="44" x2="67" y2="50" stroke={DEEP} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </svg>
);
