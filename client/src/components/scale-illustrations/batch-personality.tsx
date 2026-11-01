import React from 'react';

const SVG_BASE = {
  viewBox: '0 0 400 150',
  preserveAspectRatio: 'xMidYMid slice',
  width: '100%',
  height: '100%',
};

const PRIMARY = '#3b82f6';
const DARK = '#1e40af';
const LIGHT = '#93c5fd';
const PALE = '#dbeafe';
const SKIN = '#fcd9c4';

// 辅助：画一个简单的人脸（正面头像）
const Face = ({
  cx,
  cy,
  r,
  expression = 'neutral',
}: {
  cx: number;
  cy: number;
  r: number;
  expression?: 'happy' | 'sad' | 'neutral' | 'angry' | 'surprised' | 'calm';
}) => {
  const eyeY = cy - r * 0.15;
  const mouthY = cy + r * 0.35;
  return (
    <g>
      {/* 脸 */}
      <circle cx={cx} cy={cy} r={r} fill={SKIN} />
      {/* 头发 */}
      <path
        d={`M ${cx - r} ${cy - r * 0.3} Q ${cx - r} ${cy - r * 1.1} ${cx} ${cy - r * 1.1} Q ${cx + r} ${cy - r * 1.1} ${cx + r} ${cy - r * 0.3} L ${cx + r * 0.7} ${cy - r * 0.6} Q ${cx} ${cy - r * 0.8} ${cx - r * 0.7} ${cy - r * 0.6} Z`}
        fill={DARK}
      />
      {/* 眼睛 */}
      <circle cx={cx - r * 0.3} cy={eyeY} r={r * 0.08} fill={DARK} />
      <circle cx={cx + r * 0.3} cy={eyeY} r={r * 0.08} fill={DARK} />
      {/* 嘴巴 */}
      {expression === 'happy' && (
        <path
          d={`M ${cx - r * 0.25} ${mouthY} Q ${cx} ${mouthY + r * 0.15} ${cx + r * 0.25} ${mouthY}`}
          fill="none"
          stroke={DARK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {expression === 'sad' && (
        <path
          d={`M ${cx - r * 0.25} ${mouthY + r * 0.1} Q ${cx} ${mouthY - r * 0.05} ${cx + r * 0.25} ${mouthY + r * 0.1}`}
          fill="none"
          stroke={DARK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {expression === 'neutral' && (
        <line
          x1={cx - r * 0.2}
          y1={mouthY}
          x2={cx + r * 0.2}
          y2={mouthY}
          stroke={DARK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {expression === 'angry' && (
        <path
          d={`M ${cx - r * 0.2} ${mouthY + r * 0.08} L ${cx + r * 0.2} ${mouthY + r * 0.08}`}
          fill="none"
          stroke={DARK}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {expression === 'surprised' && (
        <circle cx={cx} cy={mouthY} r={r * 0.08} fill={DARK} />
      )}
      {expression === 'calm' && (
        <path
          d={`M ${cx - r * 0.2} ${mouthY} Q ${cx} ${mouthY + r * 0.06} ${cx + r * 0.2} ${mouthY}`}
          fill="none"
          stroke={DARK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

// 1. EPQ 艾森克人格 - 四象限人格图谱 + 四个表情头像
export const Illust_epq = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="epq-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#epq-bg)" />
    {/* 背景装饰圆点 */}
    <circle cx="50" cy="30" r="20" fill={PALE} opacity="0.6" />
    <circle cx="360" cy="120" r="25" fill={PALE} opacity="0.5" />
    <circle cx="340" cy="25" r="8" fill={LIGHT} opacity="0.4" />
    {/* 中心十字分割线 */}
    <g transform="translate(200 75)">
      {/* 外圆 */}
      <circle r="58" fill="white" opacity="0.5" />
      <circle r="58" fill="none" stroke={LIGHT} strokeWidth="2" />
      {/* 十字轴 */}
      <line x1="-58" y1="0" x2="58" y2="0" stroke={PRIMARY} strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="0" y1="-58" x2="0" y2="58" stroke={PRIMARY} strokeWidth="1.5" strokeDasharray="4 3" />
      {/* 四个象限头像 */}
      <g>
        <Face cx={-26} cy={-26} r={16} expression="happy" />
      </g>
      <g>
        <Face cx={26} cy={-26} r={16} expression="angry" />
      </g>
      <g>
        <Face cx={-26} cy={26} r={16} expression="calm" />
      </g>
      <g>
        <Face cx={26} cy={26} r={16} expression="sad" />
      </g>
      {/* 中心点 */}
      <circle r="4" fill={DARK} />
      {/* 维度标签点 */}
      <circle cx="0" cy="-58" r="3" fill={PRIMARY} />
      <circle cx="0" cy="58" r="3" fill={PRIMARY} />
      <circle cx="-58" cy="0" r="3" fill={PRIMARY} />
      <circle cx="58" cy="0" r="3" fill={PRIMARY} />
    </g>
  </svg>
);

// 2. MBTI - 4x4 十六型人格格子
export const Illust_mbti = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="mbti-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#mbti-bg)" />
    {/* 背景装饰 */}
    <circle cx="60" cy="120" r="30" fill={PALE} opacity="0.6" />
    <circle cx="350" cy="30" r="18" fill={LIGHT} opacity="0.3" />
    {/* 4x4 格子 */}
    <g transform="translate(136 28)">
      {Array.from({ length: 16 }).map((_, i: number) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = col * 34;
        const y = row * 24;
        const fills = [
          PRIMARY, LIGHT, PALE, DARK,
          LIGHT, DARK, PRIMARY, LIGHT,
          PALE, PRIMARY, DARK, PALE,
          DARK, LIGHT, PRIMARY, DARK,
        ];
        const letters = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P', 'E', 'I', 'S', 'N', 'T', 'F', 'J', 'P'];
        const isDark = fills[i] === DARK || fills[i] === PRIMARY;
        return (
          <g key={i}>
            <rect
              x={x + 2}
              y={y + 2}
              width="28"
              height="20"
              rx="4"
              fill={fills[i]}
              opacity={row === 1 && col === 2 ? 1 : 0.85}
            />
            <text
              x={x + 16}
              y={y + 16}
              textAnchor="middle"
              fill={isDark ? 'white' : DARK}
              fontSize="11"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              {letters[i]}
            </text>
          </g>
        );
      })}
    </g>
    {/* 右侧装饰：大脑轮廓 */}
    <g transform="translate(320 75)" opacity="0.3">
      <path
        d="M -20 -25 Q -30 -15 -28 -5 Q -35 0 -30 10 Q -32 20 -20 25 Q -10 30 0 25 Q 15 28 20 18 Q 28 10 25 -5 Q 28 -18 18 -25 Q 8 -30 -5 -25 Q -12 -30 -20 -25 Z"
        fill={DARK}
      />
      <line x1="0" y1="-25" x2="0" y2="25" stroke="white" strokeWidth="1" />
    </g>
  </svg>
);

// 3. BigFive 大五人格 - 五个维度柱状 + 图标
export const Illust_bigfive = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="bigfive-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bigfive-bg)" />
    {/* 背景装饰 */}
    <circle cx="70" cy="40" r="25" fill={PALE} opacity="0.5" />
    <circle cx="340" cy="100" r="20" fill={LIGHT} opacity="0.3" />
    {/* 五根柱子 */}
    <g transform="translate(100 115)">
      {[
        { h: 55, icon: 'openness', label: 'O' },
        { h: 70, icon: 'conscientious', label: 'C' },
        { h: 48, icon: 'extraversion', label: 'E' },
        { h: 62, icon: 'agreeable', label: 'A' },
        { h: 40, icon: 'neurotic', label: 'N' },
      ].map((item: { h: number; icon: string; label: string }, i: number) => {
        const x = i * 44;
        const colors = [PRIMARY, DARK, LIGHT, PRIMARY, DARK];
        return (
          <g key={i}>
            {/* 柱子 */}
            <rect
              x={x + 6}
              y={-item.h}
              width="28"
              height={item.h}
              rx="4"
              fill={colors[i]}
              opacity={i === 1 ? 1 : 0.85}
            />
            {/* 柱顶图标圆 */}
            <circle cx={x + 20} cy={-item.h - 10} r="10" fill="white" stroke={colors[i]} strokeWidth="2" />
            <text
              x={x + 20}
              y={-item.h - 6}
              textAnchor="middle"
              fill={colors[i]}
              fontSize="10"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              {item.label}
            </text>
          </g>
        );
      })}
      {/* 基线 */}
      <line x1="-5" y1="2" x2="225" y2="2" stroke={LIGHT} strokeWidth="2" />
    </g>
  </svg>
);

// 4. DISC - 四个色块 + 对应图标
export const Illust_disc = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="disc-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#disc-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="100" r="28" fill={PALE} opacity="0.5" />
    <circle cx="360" cy="40" r="22" fill={LIGHT} opacity="0.3" />
    {/* 四个方块 D/I/S/C */}
    <g transform="translate(140 40)">
      {/* D - 支配 王冠/箭头 */}
      <g transform="translate(0 0)">
        <rect width="52" height="52" rx="8" fill={DARK} />
        {/* 向上箭头 */}
        <path d="M 26 12 L 38 28 L 30 28 L 30 42 L 22 42 L 22 28 L 14 28 Z" fill="white" />
        <text x="26" y="50" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" fontFamily="sans-serif">D</text>
      </g>
      {/* I - 影响 星形/对话 */}
      <g transform="translate(60 0)">
        <rect width="52" height="52" rx="8" fill={PRIMARY} />
        {/* 对话气泡 */}
        <circle cx="26" cy="22" r="12" fill="white" />
        <circle cx="20" cy="18" r="2" fill={PRIMARY} />
        <circle cx="26" cy="18" r="2" fill={PRIMARY} />
        <circle cx="32" cy="18" r="2" fill={PRIMARY} />
        <polygon points="20,32 26,32 23,38" fill="white" />
        <text x="26" y="50" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" fontFamily="sans-serif">I</text>
      </g>
      {/* S - 稳健 握手/平稳 */}
      <g transform="translate(0 60)">
        <rect width="52" height="52" rx="8" fill={LIGHT} />
        {/* 波浪平稳线 */}
        <path d="M 10 28 Q 18 22 26 28 T 42 28" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        <text x="26" y="50" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" fontFamily="sans-serif">S</text>
      </g>
      {/* C - 谨慎 放大镜/检查 */}
      <g transform="translate(60 60)">
        <rect width="52" height="52" rx="8" fill={PALE} stroke={PRIMARY} strokeWidth="1.5" />
        {/* 放大镜 */}
        <circle cx="22" cy="22" r="9" fill="none" stroke={DARK} strokeWidth="2.5" />
        <line x1="29" y1="29" x2="38" y2="38" stroke={DARK} strokeWidth="2.5" strokeLinecap="round" />
        <text x="26" y="50" textAnchor="middle" fill={DARK} fontSize="9" fontWeight="600" fontFamily="sans-serif">C</text>
      </g>
    </g>
    {/* 右侧人形剪影 */}
    <g transform="translate(320 75)">
      <circle cx="0" cy="-20" r="14" fill={DARK} opacity="0.25" />
      <path
        d="M -20 -5 Q -28 5 -28 20 L -28 40 L -15 40 L -15 25 Q -15 18 -10 17 Q -5 18 -5 25 L -5 40 L 8 40 L 8 20 Q 8 5 0 -5 Z"
        fill={PRIMARY}
        opacity="0.25"
      />
    </g>
  </svg>
);

// 5. Enneagram 九型人格 - 九角星
export const Illust_enneagram = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="enneagram-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#enneagram-bg)" />
    {/* 背景装饰 */}
    <circle cx="60" cy="30" r="20" fill={PALE} opacity="0.5" />
    <circle cx="350" cy="110" r="25" fill={LIGHT} opacity="0.3" />
    {/* 九角星主体 */}
    <g transform="translate(200 75)">
      {/* 外圆 */}
      <circle r="58" fill="white" opacity="0.5" />
      <circle r="58" fill="none" stroke={LIGHT} strokeWidth="2" />
      {/* 内三角形 */}
      <polygon
        points={(() => {
          const pts: string[] = [];
          for (let i = 0; i < 9; i += 3) {
            const ang = (i * 40 - 90) * (Math.PI / 180);
            pts.push(`${Math.cos(ang) * 38},${Math.sin(ang) * 38}`);
          }
          return pts.join(' ');
        })()}
        fill="none"
        stroke={PRIMARY}
        strokeWidth="2"
        opacity="0.7"
      />
      {/* 九角星连线（1-4-2-8-5-7-1 和 3-6-9-3 组合） */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i: number) => {
        const ang1 = (i * 40 - 90) * (Math.PI / 180);
        const ang2 = ((i + 3) % 9 * 40 - 90) * (Math.PI / 180);
        const x1 = Math.cos(ang1) * 58;
        const y1 = Math.sin(ang1) * 58;
        const x2 = Math.cos(ang2) * 58;
        const y2 = Math.sin(ang2) * 58;
        return (
          <line
            key={`line-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={PRIMARY}
            strokeWidth="1.5"
            opacity="0.5"
          />
        );
      })}
      {/* 九个点 */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i: number) => {
        const ang = (i * 40 - 90) * (Math.PI / 180);
        const x = Math.cos(ang) * 58;
        const y = Math.sin(ang) * 58;
        const isHighlight = i % 3 === 0;
        return (
          <g key={`dot-${i}`}>
            <circle
              cx={x}
              cy={y}
              r={isHighlight ? 6 : 4}
              fill={isHighlight ? DARK : PRIMARY}
            />
            <text
              x={x}
              y={y + 3}
              textAnchor="middle"
              fill="white"
              fontSize="7"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              {i + 1}
            </text>
          </g>
        );
      })}
      {/* 中心小圆 */}
      <circle r="5" fill={DARK} />
    </g>
  </svg>
);

// 6. 16PF - 16因素六边形网格
export const Illust_pf16 = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="pf16-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#pf16-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="110" r="25" fill={PALE} opacity="0.5" />
    <circle cx="360" cy="35" r="20" fill={LIGHT} opacity="0.3" />
    {/* 4x4 网格六边形/圆点 */}
    <g transform="translate(138 26)">
      {Array.from({ length: 16 }).map((_, i: number) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = col * 34;
        const y = row * 26;
        const fills = [
          DARK, PRIMARY, LIGHT, PALE,
          LIGHT, DARK, PRIMARY, LIGHT,
          PRIMARY, LIGHT, DARK, PRIMARY,
          PALE, PRIMARY, LIGHT, DARK,
        ];
        const fill = fills[i];
        const hasStroke = fill === PALE;
        return (
          <g key={i}>
            {/* 六边形 */}
            <polygon
              points={`${x + 16},${y + 2} ${x + 28},${y + 9} ${x + 28},${y + 19} ${x + 16},${y + 26} ${x + 4},${y + 19} ${x + 4},${y + 9}`}
              fill={fill}
              stroke={hasStroke ? PRIMARY : 'none'}
              strokeWidth={hasStroke ? 1.5 : 0}
              opacity={0.9}
            />
            {/* 中心小点 */}
            <circle
              cx={x + 16}
              cy={y + 14}
              r="3"
              fill={fill === PALE || fill === LIGHT ? DARK : 'white'}
              opacity="0.8"
            />
          </g>
        );
      })}
    </g>
    {/* 右侧DNA/连接装饰 */}
    <g transform="translate(330 75)" opacity="0.3">
      <path d="M -10 -40 Q 10 -25 -10 -10 Q -30 5 -10 20 Q 10 35 -10 45" fill="none" stroke={DARK} strokeWidth="2" />
      <path d="M 10 -40 Q -10 -25 10 -10 Q 30 5 10 20 Q -10 35 10 45" fill="none" stroke={PRIMARY} strokeWidth="2" />
      <line x1="-8" y1="-30" x2="8" y2="-28" stroke={LIGHT} strokeWidth="1.5" />
      <line x1="-8" y1="-10" x2="8" y2="-12" stroke={LIGHT} strokeWidth="1.5" />
      <line x1="-8" y1="10" x2="8" y2="8" stroke={LIGHT} strokeWidth="1.5" />
      <line x1="-8" y1="30" x2="8" y2="32" stroke={LIGHT} strokeWidth="1.5" />
    </g>
  </svg>
);

// 7. Temperament 气质类型 - 四个表情头像
export const Illust_temperament = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="temperament-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#temperament-bg)" />
    {/* 背景装饰 */}
    <circle cx="60" cy="30" r="22" fill={PALE} opacity="0.6" />
    <circle cx="350" cy="120" r="28" fill={PALE} opacity="0.5" />
    {/* 四个气质头像 */}
    <g transform="translate(200 75)">
      {/* 胆汁质 - 愤怒/激动 */}
      <g transform="translate(-90 0)">
        <circle r="28" fill="white" opacity="0.6" />
        <Face cx={0} cy={0} r={20} expression="angry" />
        {/* 火焰装饰 */}
        <path d="M -12 -32 Q -8 -22 -10 -15 Q -6 -20 -2 -18 Q -4 -10 0 -6 Q 4 -10 2 -18 Q 6 -20 10 -15 Q 8 -22 12 -32 Q 0 -40 -12 -32 Z" fill="#f97316" opacity="0.8" />
      </g>
      {/* 多血质 - 快乐/活泼 */}
      <g transform="translate(-30 0)">
        <circle r="28" fill="white" opacity="0.6" />
        <Face cx={0} cy={0} r={20} expression="happy" />
        {/* 星星装饰 */}
        <polygon points="-18,-36 -15,-28 -7,-28 -13,-23 -10,-15 -18,-19 -26,-15 -23,-23 -29,-28 -21,-28" fill="#fbbf24" />
      </g>
      {/* 粘液质 - 冷静/平稳 */}
      <g transform="translate(30 0)">
        <circle r="28" fill="white" opacity="0.6" />
        <Face cx={0} cy={0} r={20} expression="calm" />
        {/* 水波装饰 */}
        <path d="M -20 32 Q -10 26 0 32 T 20 32" fill="none" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <path d="M -18 38 Q -8 33 0 38 T 18 38" fill="none" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      </g>
      {/* 抑郁质 - 悲伤/忧郁 */}
      <g transform="translate(90 0)">
        <circle r="28" fill="white" opacity="0.6" />
        <Face cx={0} cy={0} r={20} expression="sad" />
        {/* 雨滴装饰 */}
        <ellipse cx="-12" cy="34" rx="3" ry="5" fill={PRIMARY} opacity="0.6" />
        <ellipse cx="0" cy="38" rx="3" ry="5" fill={LIGHT} opacity="0.7" />
        <ellipse cx="12" cy="34" rx="3" ry="5" fill={PRIMARY} opacity="0.6" />
      </g>
    </g>
  </svg>
);

// 8. Type A A型行为 - 看手表的人 + 时间紧迫
export const Illust_typea = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="typea-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#typea-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="40" r="22" fill={PALE} opacity="0.5" />
    <circle cx="360" cy="110" r="20" fill={LIGHT} opacity="0.3" />
    {/* 左侧：忙碌的人物剪影 */}
    <g transform="translate(130 75)">
      {/* 头 */}
      <circle cx="0" cy="-28" r="16" fill={SKIN} />
      {/* 头发 */}
      <path d="M -16 -30 Q -16 -46 0 -46 Q 16 -46 16 -30 L 12 -34 Q 0 -38 -12 -34 Z" fill={DARK} />
      {/* 身体（前倾姿态） */}
      <path
        d="M -18 -14 Q -26 -5 -24 8 L -20 30 L -8 30 L -6 18 Q -2 14 2 16 L 4 30 L 16 30 L 18 12 Q 22 -2 14 -12 Q 8 -18 0 -18 Q -8 -18 -18 -14 Z"
        fill={PRIMARY}
      />
      {/* 领带 */}
      <polygon points="-2,-16 2,-16 4,0 0,4 -4,0" fill={DARK} />
      {/* 手臂抬起看手表 */}
      <path d="M 14 -8 Q 28 -4 32 -18" fill="none" stroke={PRIMARY} strokeWidth="8" strokeLinecap="round" />
      {/* 手 */}
      <circle cx="32" cy="-22" r="6" fill={SKIN} />
      {/* 手表 */}
      <circle cx="32" cy="-20" r="5" fill={DARK} />
      <circle cx="32" cy="-20" r="3.5" fill="white" />
      <line x1="32" y1="-20" x2="32" y2="-23" stroke={DARK} strokeWidth="1" />
      <line x1="32" y1="-20" x2="34.5" y2="-19" stroke={DARK} strokeWidth="1" />
    </g>
    {/* 右侧：时钟 + 紧迫感线条 */}
    <g transform="translate(290 65)">
      {/* 大时钟 */}
      <circle r="35" fill="white" opacity="0.8" />
      <circle r="35" fill="none" stroke={PRIMARY} strokeWidth="3" />
      {/* 刻度 */}
      {[0, 90, 180, 270].map((ang: number, i: number) => {
        const rad = (ang - 90) * (Math.PI / 180);
        const x1 = Math.cos(rad) * 30;
        const y1 = Math.sin(rad) * 30;
        const x2 = Math.cos(rad) * 35;
        const y2 = Math.sin(rad) * 35;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={DARK} strokeWidth="2" />;
      })}
      {/* 指针（表示时间紧迫）*/}
      <line x1="0" y1="0" x2="0" y2="-22" stroke={DARK} strokeWidth="3" strokeLinecap="round" />
      <line x1="0" y1="0" x2="20" y2="8" stroke={PRIMARY} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="0" cy="0" r="4" fill={DARK} />
    </g>
    {/* 速度线 */}
    <g stroke={LIGHT} strokeWidth="2" strokeLinecap="round" opacity="0.6">
      <line x1="50" y1="50" x2="80" y2="50" />
      <line x1="45" y1="70" x2="75" y2="70" />
      <line x1="55" y1="90" x2="85" y2="90" />
    </g>
    {/* 感叹号 */}
    <g transform="translate(350 40)">
      <rect x="-3" y="-12" width="6" height="16" rx="3" fill="#ef4444" />
      <circle cx="0" cy="10" r="3" fill="#ef4444" />
    </g>
  </svg>
);

// 9. DSQ 防御方式问卷 - 盾牌 + 防御姿态的人
export const Illust_dsq = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="dsq-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#dsq-bg)" />
    {/* 背景装饰 */}
    <circle cx="60" cy="110" r="28" fill={PALE} opacity="0.5" />
    <circle cx="350" cy="30" r="20" fill={LIGHT} opacity="0.3" />
    {/* 盾牌 */}
    <g transform="translate(150 75)">
      {/* 外盾 */}
      <path
        d="M 0 -52 L 42 -38 L 42 8 Q 42 36 0 52 Q -42 36 -42 8 L -42 -38 Z"
        fill="white"
        opacity="0.7"
      />
      <path
        d="M 0 -52 L 42 -38 L 42 8 Q 42 36 0 52 Q -42 36 -42 8 L -42 -38 Z"
        fill="none"
        stroke={PRIMARY}
        strokeWidth="3"
      />
      {/* 中盾 */}
      <path
        d="M 0 -36 L 30 -26 L 30 6 Q 30 24 0 36 Q -30 24 -30 6 L -30 -26 Z"
        fill={PRIMARY}
        opacity="0.8"
      />
      {/* 内盾十字（防御标志）*/}
      <g>
        <rect x="-5" y="-18" width="10" height="30" rx="2" fill="white" />
        <rect x="-15" y="-8" width="30" height="10" rx="2" fill="white" />
      </g>
    </g>
    {/* 防御姿态的人（站在盾后）*/}
    <g transform="translate(270 80)">
      {/* 头 */}
      <circle cx="0" cy="-30" r="14" fill={SKIN} />
      {/* 头发 */}
      <path d="M -14 -32 Q -14 -46 0 -46 Q 14 -46 14 -32 L 10 -36 Q 0 -40 -10 -36 Z" fill={DARK} />
      {/* 身体 */}
      <path
        d="M -16 -16 Q -22 -6 -20 10 L -16 35 L -6 35 L -4 20 Q -2 15 0 15 Q 2 15 4 20 L 6 35 L 16 35 L 20 10 Q 22 -6 16 -16 Q 8 -22 0 -22 Q -8 -22 -16 -16 Z"
        fill={PRIMARY}
      />
      {/* 手臂交叉在胸前（防御姿态）*/}
      <path d="M -12 -4 Q -4 2 0 0 Q 8 -2 12 4" fill="none" stroke={DARK} strokeWidth="4" strokeLinecap="round" />
    </g>
    {/* 防护波纹 */}
    <g transform="translate(90 75)" opacity="0.4">
      <path d="M 0 -30 Q 15 0 0 30" fill="none" stroke={DARK} strokeWidth="2" />
      <path d="M 8 -24 Q 22 0 8 24" fill="none" stroke={PRIMARY} strokeWidth="2" />
    </g>
  </svg>
);

// 10. BFI 大五人格量表 - 五个人格特质图标
export const Illust_bfi = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="bfi-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bfi-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="35" r="20" fill={PALE} opacity="0.5" />
    <circle cx="360" cy="115" r="25" fill={PALE} opacity="0.5" />
    {/* 五个圆形图标 */}
    <g transform="translate(100 75)">
      {/* O - 开放性：灯泡/想法 */}
      <g transform="translate(0 0)">
        <circle r="28" fill="white" opacity="0.7" />
        <circle r="28" fill="none" stroke={LIGHT} strokeWidth="2" />
        <circle r="16" fill={DARK} />
        {/* 灯泡灯丝 */}
        <path d="M 0 -6 Q -5 0 -3 5 L -2 6 L 2 6 L 3 5 Q 5 0 0 -6 M 0 -8 L 0 -10 M -2 6 L -3 8 M 2 6 L 3 8" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        <text x="0" y="26" textAnchor="middle" fill={DARK} fontSize="10" fontWeight="700" fontFamily="sans-serif">O</text>
      </g>
      {/* C - 尽责性：勾选列表 */}
      <g transform="translate(60 0)">
        <circle r="28" fill="white" opacity="0.7" />
        <circle r="28" fill="none" stroke={LIGHT} strokeWidth="2" />
        <circle r="16" fill={PRIMARY} />
        {/* 勾选 */}
        <path d="M -7 0 L -2 5 L 7 -6" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="0" y="26" textAnchor="middle" fill={DARK} fontSize="10" fontWeight="700" fontFamily="sans-serif">C</text>
      </g>
      {/* E - 外向性：人群 */}
      <g transform="translate(120 0)">
        <circle r="28" fill="white" opacity="0.7" />
        <circle r="28" fill="none" stroke={LIGHT} strokeWidth="2" />
        <circle r="16" fill={LIGHT} />
        {/* 三个人形 */}
        <circle cx="-5" cy="-3" r="4" fill={DARK} />
        <path d="M -8 2 Q -10 8 -8 12 L -2 12 L 0 8 Q 0 4 -5 -3 Z" fill={DARK} />
        <circle cx="5" cy="-3" r="4" fill={PRIMARY} />
        <path d="M 2 2 Q 0 8 2 12 L 8 12 L 10 8 Q 10 4 5 -3 Z" fill={PRIMARY} />
        <circle cx="0" cy="-8" r="3" fill={DARK} opacity="0.6" />
        <text x="0" y="26" textAnchor="middle" fill={DARK} fontSize="10" fontWeight="700" fontFamily="sans-serif">E</text>
      </g>
      {/* A - 宜人性：心形 */}
      <g transform="translate(180 0)">
        <circle r="28" fill="white" opacity="0.7" />
        <circle r="28" fill="none" stroke={LIGHT} strokeWidth="2" />
        <circle r="16" fill={DARK} />
        {/* 心形 */}
        <path d="M 0 6 Q -8 -2 -8 -8 Q -8 -14 -4 -14 Q -1 -14 0 -10 Q 1 -14 4 -14 Q 8 -14 8 -8 Q 8 -2 0 6 Z" fill="#f87171" />
        <text x="0" y="26" textAnchor="middle" fill={DARK} fontSize="10" fontWeight="700" fontFamily="sans-serif">A</text>
      </g>
      {/* N - 神经质：情绪波动 */}
      <g transform="translate(240 0)">
        <circle r="28" fill="white" opacity="0.7" />
        <circle r="28" fill="none" stroke={LIGHT} strokeWidth="2" />
        <circle r="16" fill={PRIMARY} />
        {/* 波浪线 */}
        <path d="M -10 4 Q -6 -8 -2 0 Q 2 8 6 -2 Q 10 -8 12 -4" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <text x="0" y="26" textAnchor="middle" fill={DARK} fontSize="10" fontWeight="700" fontFamily="sans-serif">N</text>
      </g>
    </g>
  </svg>
);

// 11. PDQ-4 人格障碍问卷 - 一排不同表情的面具
export const Illust_pdq4 = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="pdq4-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#pdq4-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="110" r="25" fill={PALE} opacity="0.5" />
    <circle cx="350" cy="30" r="20" fill={LIGHT} opacity="0.3" />
    {/* 五个面具 */}
    <g transform="translate(200 75)">
      {/* 面具1 - 快乐 */}
      <g transform="translate(-100 0)">
        {/* 面具形状 */}
        <ellipse cx="0" cy="0" rx="22" ry="28" fill={PRIMARY} />
        {/* 眼洞 */}
        <ellipse cx="-8" cy="-8" rx="4" ry="5" fill="white" />
        <ellipse cx="8" cy="-8" rx="4" ry="5" fill="white" />
        {/* 嘴 - 笑 */}
        <path d="M -10 10 Q 0 20 10 10" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
        {/* 面具绑带 */}
        <path d="M -22 -8 Q -28 -10 -28 -2 Q -28 6 -22 4" fill="none" stroke={DARK} strokeWidth="2" />
        <path d="M 22 -8 Q 28 -10 28 -2 Q 28 6 22 4" fill="none" stroke={DARK} strokeWidth="2" />
      </g>
      {/* 面具2 - 悲伤 */}
      <g transform="translate(-50 8)">
        <ellipse cx="0" cy="0" rx="20" ry="26" fill={LIGHT} stroke={PRIMARY} strokeWidth="1.5" />
        <ellipse cx="-7" cy="-6" rx="3.5" ry="4.5" fill={DARK} />
        <ellipse cx="7" cy="-6" rx="3.5" ry="4.5" fill={DARK} />
        <path d="M -8 10 Q 0 4 8 10" fill="none" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* 面具3 - 愤怒（中间最大）*/}
      <g transform="translate(0 0)">
        <ellipse cx="0" cy="0" rx="26" ry="32" fill={DARK} />
        {/* 愤怒的眉毛 */}
        <path d="M -14 -14 L -6 -10" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <path d="M 14 -14 L 6 -10" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="-9" cy="-4" rx="4" ry="5" fill="white" />
        <ellipse cx="9" cy="-4" rx="4" ry="5" fill="white" />
        {/* 怒目小点 */}
        <circle cx="-9" cy="-3" r="1.5" fill={DARK} />
        <circle cx="9" cy="-3" r="1.5" fill={DARK} />
        {/* 嘴 - 抿紧 */}
        <line x1="-10" y1="14" x2="10" y2="14" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* 面具4 - 惊讶 */}
      <g transform="translate(55 8)">
        <ellipse cx="0" cy="0" rx="20" ry="26" fill={PRIMARY} opacity="0.7" />
        <ellipse cx="-7" cy="-6" rx="4" ry="5" fill="white" />
        <ellipse cx="7" cy="-6" rx="4" ry="5" fill="white" />
        <ellipse cx="0" cy="12" rx="4" ry="5" fill="white" />
      </g>
      {/* 面具5 - 平静 */}
      <g transform="translate(105 0)">
        <ellipse cx="0" cy="0" rx="22" ry="28" fill={PALE} stroke={PRIMARY} strokeWidth="2" />
        <ellipse cx="-8" cy="-8" rx="4" ry="5" fill={PRIMARY} />
        <ellipse cx="8" cy="-8" rx="4" ry="5" fill={PRIMARY} />
        <line x1="-8" y1="10" x2="8" y2="10" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
  </svg>
);

// 12. zan_bpd 边缘型人格障碍 - 情绪波动曲线 + 分裂的脸
export const Illust_zan_bpd = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="bpd-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bpd-bg)" />
    {/* 背景装饰 */}
    <circle cx="60" cy="30" r="22" fill={PALE} opacity="0.5" />
    <circle cx="350" cy="120" r="25" fill={LIGHT} opacity="0.3" />
    {/* 左侧：分裂的脸 */}
    <g transform="translate(130 75)">
      {/* 左半脸 - 冷色（悲伤/平静）*/}
      <path
        d="M -35 0 Q -35 -35 -15 -42 L 0 -42 L 0 42 L -15 42 Q -35 35 -35 0 Z"
        fill={PRIMARY}
      />
      {/* 左脸眼睛 - 下垂 */}
      <ellipse cx="-18" cy="-12" rx="4" ry="5" fill="white" />
      <circle cx="-18" cy="-10" r="2" fill={DARK} />
      {/* 左脸眉毛 - 平 */}
      <line x1="-24" y1="-22" x2="-12" y2="-22" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      {/* 左嘴角 - 下弯 */}
      <path d="M -24 18 Q -16 12 -8 18" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" />

      {/* 右半脸 - 暖色/深色（愤怒/激动）*/}
      <path
        d="M 35 0 Q 35 -35 15 -42 L 0 -42 L 0 42 L 15 42 Q 35 35 35 0 Z"
        fill={DARK}
      />
      {/* 右脸眼睛 - 睁大 */}
      <ellipse cx="18" cy="-12" rx="5" ry="6" fill="white" />
      <circle cx="18" cy="-11" r="2.5" fill="#ef4444" />
      {/* 右脸眉毛 - 上扬 */}
      <path d="M 12 -22 L 24 -26" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      {/* 右嘴角 - 紧绷 */}
      <line x1="8" y1="18" x2="24" y2="16" stroke="white" strokeWidth="1.5" strokeLinecap="round" />

      {/* 中间分裂线（锯齿/裂纹）*/}
      <path
        d="M 0 -42 L -3 -35 L 3 -28 L -3 -20 L 3 -12 L -2 -4 L 4 4 L -3 12 L 2 20 L -4 28 L 3 36 L 0 42"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
    {/* 右侧：剧烈波动的情绪曲线 */}
    <g transform="translate(290 75)">
      {/* 背景圆 */}
      <circle r="45" fill="white" opacity="0.6" />
      {/* 中心参考线 */}
      <line x1="-40" y1="0" x2="40" y2="0" stroke={LIGHT} strokeWidth="1" strokeDasharray="3 3" />
      {/* 剧烈波动曲线 */}
      <path
        d="M -38 -20 Q -30 -40 -22 -15 Q -14 10 -6 -25 Q 2 -40 10 -5 Q 18 30 28 -10 Q 34 -30 38 -15"
        fill="none"
        stroke={PRIMARY}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* 波峰波谷点 */}
      <circle cx="-30" cy="-40" r="3" fill={DARK} />
      <circle cx="-22" cy="-15" r="3" fill={PRIMARY} />
      <circle cx="-6" cy="-25" r="3" fill={DARK} />
      <circle cx="10" cy="-5" r="3" fill={PRIMARY} />
      <circle cx="18" cy="30" r="3" fill="#ef4444" />
      <circle cx="28" cy="-10" r="3" fill={DARK} />
    </g>
  </svg>
);

// 13. BSCS 冲动性量表 - 闪电 + 动作迅速的人物姿态
export const Illust_bscs = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="bscs-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bscs-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="40" r="22" fill={PALE} opacity="0.5" />
    <circle cx="360" cy="110" r="25" fill={LIGHT} opacity="0.3" />
    {/* 左侧：大闪电 */}
    <g transform="translate(110 70)">
      {/* 闪电外发光 */}
      <polygon points="-8,-45 12,-10 -2,-10 10,40 -10,8 2,8 -8,-45" fill={PALE} opacity="0.8" />
      {/* 闪电主体 */}
      <polygon points="-4,-40 8,-12 -2,-12 7,35 -8,5 0,5 -4,-40" fill={DARK} />
      {/* 闪电高光 */}
      <polygon points="-2,-35 4,-14 -1,-14 3,25 -6,2 -1,2 -2,-35" fill={PRIMARY} />
    </g>
    {/* 中间：动作姿态的人（奔跑/冲刺）*/}
    <g transform="translate(220 80)">
      {/* 头 */}
      <circle cx="0" cy="-35" r="13" fill={SKIN} />
      {/* 头发（向后飘动）*/}
      <path d="M -13 -37 Q -18 -48 -10 -50 Q 0 -52 10 -48 Q 16 -44 13 -37 L 8 -40 Q 0 -44 -8 -40 Z" fill={DARK} />
      {/* 身体（前倾冲刺）*/}
      <path
        d="M -6 -22 Q -16 -15 -14 0 L -10 18 L -2 18 L 0 5 Q 4 0 8 2 L 10 18 L 18 18 L 20 -2 Q 22 -15 12 -22 Q 4 -26 -2 -24 Q -4 -24 -6 -22 Z"
        fill={PRIMARY}
      />
      {/* 前伸的手臂 */}
      <path d="M 8 -10 Q 20 -15 32 -20" fill="none" stroke={PRIMARY} strokeWidth="7" strokeLinecap="round" />
      <circle cx="32" cy="-22" r="5" fill={SKIN} />
      {/* 后摆的手臂 */}
      <path d="M -8 -8 Q -20 -2 -28 5" fill="none" stroke={DARK} strokeWidth="6" strokeLinecap="round" />
      {/* 前伸的腿 */}
      <path d="M 6 18 Q 14 25 22 35" fill="none" stroke={DARK} strokeWidth="7" strokeLinecap="round" />
      {/* 后蹬的腿 */}
      <path d="M -4 18 Q -12 25 -20 32" fill="none" stroke={PRIMARY} strokeWidth="7" strokeLinecap="round" />
    </g>
    {/* 速度线/冲刺轨迹 */}
    <g stroke={LIGHT} strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
      <line x1="50" y1="70" x2="80" y2="70" />
      <line x1="45" y1="85" x2="75" y2="85" />
      <line x1="55" y1="100" x2="80" y2="100" />
    </g>
    {/* 右侧小闪电装饰 */}
    <g transform="translate(340 50)" opacity="0.6">
      <polygon points="-3,-20 5,-5 -1,-5 4,15 -6,2 -1,2 -3,-20" fill={PRIMARY} />
    </g>
    <g transform="translate(350 90)" opacity="0.4">
      <polygon points="-3,-18 5,-4 -1,-4 4,13 -5,2 -1,2 -3,-18" fill={DARK} />
    </g>
  </svg>
);

// 14. Defensive 防御机制 - 盾牌 + 堡垒
export const Illust_defensive = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="defensive-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#defensive-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="30" r="20" fill={PALE} opacity="0.5" />
    <circle cx="360" cy="120" r="25" fill={PALE} opacity="0.5" />
    {/* 堡垒城墙（背景层）*/}
    <g transform="translate(200 95)">
      {/* 城墙主体 */}
      <rect x="-120" y="-10" width="240" height="35" fill={LIGHT} opacity="0.7" />
      {/* 城垛（锯齿）*/}
      {Array.from({ length: 10 }).map((_, i: number) => {
        const x = -115 + i * 25;
        return <rect key={i} x={x} y="-22" width="15" height="14" fill={LIGHT} opacity="0.7" />;
      })}
      {/* 城墙底边线 */}
      <line x1="-120" y1="25" x2="120" y2="25" stroke={PRIMARY} strokeWidth="1.5" opacity="0.5" />
      {/* 中间城门 */}
      <path
        d="M -20 -10 L -20 15 Q -20 25 -10 25 L 10 25 Q 20 25 20 15 L 20 -10 Z"
        fill={DARK}
        opacity="0.6"
      />
      {/* 两侧塔楼 */}
      <rect x="-130" y="-35" width="18" height="60" fill={PRIMARY} opacity="0.6" />
      <rect x="112" y="-35" width="18" height="60" fill={PRIMARY} opacity="0.6" />
      {/* 塔顶 */}
      <polygon points="-130,-35 -121,-50 -112,-35" fill={DARK} opacity="0.6" />
      <polygon points="112,-35 121,-50 130,-35" fill={DARK} opacity="0.6" />
    </g>
    {/* 前景盾牌 */}
    <g transform="translate(200 55)">
      {/* 外盾 */}
      <path
        d="M 0 -45 L 35 -32 L 35 5 Q 35 32 0 48 Q -35 32 -35 5 L -35 -32 Z"
        fill="white"
        opacity="0.9"
      />
      <path
        d="M 0 -45 L 35 -32 L 35 5 Q 35 32 0 48 Q -35 32 -35 5 L -35 -32 Z"
        fill="none"
        stroke={DARK}
        strokeWidth="2.5"
      />
      {/* 盾面图案：城堡剪影 */}
      <g transform="translate(0 5)">
        <rect x="-22" y="5" width="44" height="20" fill={PRIMARY} />
        {/* 城垛 */}
        <rect x="-22" y="-2" width="6" height="8" fill={PRIMARY} />
        <rect x="-12" y="-2" width="6" height="8" fill={PRIMARY} />
        <rect x="-2" y="-2" width="6" height="8" fill={PRIMARY} />
        <rect x="8" y="-2" width="6" height="8" fill={PRIMARY} />
        <rect x="16" y="-2" width="6" height="8" fill={PRIMARY} />
        {/* 中央塔 */}
        <rect x="-6" y="-15" width="12" height="22" fill={DARK} />
        <polygon points="-6,-15 0,-24 6,-15" fill="#fbbf24" />
      </g>
      {/* 盾顶装饰 */}
      <circle cx="0" cy="-40" r="4" fill={DARK} />
    </g>
  </svg>
);

// 15. baidu_search_self_test 搜索 + 自我检查（保留不动）
export const Illust_baidu_search_self_test = () => (
  <svg {...SVG_BASE}>
    <defs>
      <linearGradient id="baidu-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#baidu-bg)" />
    {/* 背景装饰 */}
    <circle cx="50" cy="30" r="20" fill={PALE} opacity="0.6" />
    <circle cx="360" cy="120" r="22" fill={PALE} opacity="0.5" />
    <g transform="translate(200 75)">
      {/* 人形 */}
      <circle cx="-25" cy="-25" r="14" fill={SKIN} />
      <path d="M -25 -39 Q -14 -46 -6 -42 L -10 -36 Q -20 -38 -28 -32 Z" fill={DARK} />
      <path
        d="M -25 -11 Q -45 0 -45 20 L -45 40 L -30 40 L -30 22 Q -30 15 -25 14 Q -20 15 -20 22 L -20 40 L -5 40 L -5 20 Q -5 0 -25 -11 Z"
        fill={PRIMARY}
      />
      {/* 放大镜 */}
      <circle cx="35" cy="-15" r="22" fill="none" stroke={DARK} strokeWidth="4" />
      <line x1="52" y1="3" x2="70" y2="25" stroke={DARK} strokeWidth="5" strokeLinecap="round" />
      {/* 放大镜内部十字（检查） */}
      <line x1="35" y1="-25" x2="35" y2="-5" stroke={LIGHT} strokeWidth="2" />
      <line x1="25" y1="-15" x2="45" y2="-15" stroke={LIGHT} strokeWidth="2" />
      {/* 搜索框底纹 */}
      <rect x="10" y="30" width="60" height="22" rx="4" fill={PALE} stroke={PRIMARY} strokeWidth="1.5" />
      <circle cx="58" cy="41" r="5" fill="none" stroke={DARK} strokeWidth="1.5" />
      <line x1="61" y1="44" x2="67" y2="50" stroke={DARK} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </svg>
);

// 16. Rorschach 罗夏墨迹测验：对称墨迹图 + 紫灰渐变背景
export const Illust_rorschach = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="rorschach-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ede9fe" />
        <stop offset="100%" stopColor="#ddd6fe" />
      </linearGradient>
      <radialGradient id="rorschach-card" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="85%" stopColor="#f8fafc" />
        <stop offset="100%" stopColor="#e2e8f0" />
      </radialGradient>
    </defs>
    <rect width="400" height="150" fill="url(#rorschach-bg)" />
    {/* 远景装饰：散落的墨迹点 */}
    <circle cx="35" cy="25" r="8" fill="#a78bfa" opacity="0.3" />
    <circle cx="65" cy="120" r="5" fill="#8b5cf6" opacity="0.25" />
    <circle cx="370" cy="30" r="6" fill="#c4b5fd" opacity="0.35" />
    <circle cx="345" cy="125" r="4" fill="#a78bfa" opacity="0.3" />
    <circle cx="25" cy="80" r="3" fill="#8b5cf6" opacity="0.2" />
    <circle cx="380" cy="85" r="3.5" fill="#c4b5fd" opacity="0.25" />
    {/* 中央卡片背景 */}
    <rect x="120" y="15" width="160" height="120" rx="6" fill="url(#rorschach-card)" />
    <rect x="120" y="15" width="160" height="120" rx="6" fill="none" stroke="#cbd5e1" strokeWidth="1" />
    {/* 中央墨迹（对称）- 左半侧 */}
    <g transform="translate(200, 75)">
      {/* 主体墨迹 - 左半边 */}
      <path
        d="M 0 -50 Q -20 -45 -30 -35 Q -45 -20 -40 -5 Q -35 5 -45 15 Q -50 25 -40 35 Q -28 45 -15 42 Q -8 40 -5 48 Q -2 52 0 50"
        fill="#1f2937"
        opacity="0.85"
      />
      {/* 主体墨迹 - 右半边（镜像） */}
      <path
        d="M 0 -50 Q 20 -45 30 -35 Q 45 -20 40 -5 Q 35 5 45 15 Q 50 25 40 35 Q 28 45 15 42 Q 8 40 5 48 Q 2 52 0 50"
        fill="#1f2937"
        opacity="0.85"
      />
      {/* 上部触角/翅膀 - 左 */}
      <path
        d="M -5 -45 Q -25 -50 -35 -40 Q -30 -35 -20 -30 Q -12 -28 -8 -35"
        fill="#374151"
        opacity="0.7"
      />
      {/* 上部触角/翅膀 - 右 */}
      <path
        d="M 5 -45 Q 25 -50 35 -40 Q 30 -35 20 -30 Q 12 -28 8 -35"
        fill="#374151"
        opacity="0.7"
      />
      {/* 中部空白/穿透 - 左 */}
      <ellipse cx="-18" cy="0" rx="6" ry="10" fill="#f8fafc" opacity="0.9" />
      {/* 中部空白/穿透 - 右 */}
      <ellipse cx="18" cy="0" rx="6" ry="10" fill="#f8fafc" opacity="0.9" />
      {/* 下部飞溅 - 左 */}
      <circle cx="-35" cy="42" r="4" fill="#6b7280" opacity="0.6" />
      <circle cx="-42" cy="38" r="2" fill="#4b5563" opacity="0.5" />
      {/* 下部飞溅 - 右 */}
      <circle cx="35" cy="42" r="4" fill="#6b7280" opacity="0.6" />
      <circle cx="42" cy="38" r="2" fill="#4b5563" opacity="0.5" />
      {/* 中心对称轴（极淡） */}
      <line x1="0" y1="-52" x2="0" y2="52" stroke="#8b5cf6" strokeWidth="0.5" opacity="0.3" strokeDasharray="2 3" />
    </g>
    {/* 紫色光晕装饰 */}
    <circle cx="80" cy="75" r="25" fill="#8b5cf6" opacity="0.08" />
    <circle cx="320" cy="75" r="25" fill="#8b5cf6" opacity="0.08" />
    {/* 前景点缀 */}
    <circle cx="15" cy="135" r="2" fill="#8b5cf6" opacity="0.3" />
    <circle cx="385" cy="132" r="2.5" fill="#a78bfa" opacity="0.35" />
  </svg>
);

// 17. BIS-11 巴瑞特冲动量表：闪电 + 速度线 + 暖橙红渐变
export const Illust_bis_11 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bis11-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="50%" stopColor="#fed7aa" />
        <stop offset="100%" stopColor="#fecaca" />
      </linearGradient>
      <radialGradient id="bis11-burst" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bis11-bg)" />
    {/* 背景速度线（斜向发散） */}
    <line x1="0" y1="80" x2="80" y2="30" stroke="#fcd34d" strokeWidth="2" opacity="0.3" />
    <line x1="0" y1="100" x2="100" y2="60" stroke="#fb923c" strokeWidth="2.5" opacity="0.35" />
    <line x1="20" y1="140" x2="120" y2="100" stroke="#fcd34d" strokeWidth="2" opacity="0.25" />
    <line x1="400" y1="70" x2="320" y2="120" stroke="#f87171" strokeWidth="2" opacity="0.25" />
    <line x1="400" y1="50" x2="300" y2="95" stroke="#fb923c" strokeWidth="2.5" opacity="0.3" />
    <line x1="380" y1="15" x2="280" y2="55" stroke="#fcd34d" strokeWidth="2" opacity="0.3" />
    {/* 远景装饰：橙色圆点（飞溅感） */}
    <circle cx="40" cy="25" r="4" fill="#f97316" opacity="0.4" />
    <circle cx="70" cy="130" r="3" fill="#ef4444" opacity="0.35" />
    <circle cx="360" cy="20" r="5" fill="#fbbf24" opacity="0.4" />
    <circle cx="350" cy="130" r="3.5" fill="#f97316" opacity="0.35" />
    <circle cx="25" cy="60" r="2.5" fill="#ef4444" opacity="0.3" />
    <circle cx="375" cy="70" r="2" fill="#fbbf24" opacity="0.4" />
    {/* 中心：爆炸状闪电核心 */}
    <g transform="translate(200, 75)">
      {/* 光晕 */}
      <circle cx="0" cy="0" r="55" fill="url(#bis11-burst)" />
      {/* 主闪电 */}
      <polygon
        points="0,-50 -20,-10 0,-10 -15,35 15,-5 0,-5 10,-50"
        fill="#f97316"
      />
      <polygon
        points="0,-40 -10,-10 0,-10 -8,25 8,-5 0,-5 5,-40"
        fill="#fbbf24"
        opacity="0.8"
      />
      {/* 周围飞溅的能量碎片 */}
      <polygon points="-45,-15 -55,-5 -48,5 -38,-5" fill="#ef4444" opacity="0.7" />
      <polygon points="45,-10 55,0 48,10 38,0" fill="#f97316" opacity="0.7" />
      <polygon points="-35,35 -45,45 -38,52 -28,45" fill="#fbbf24" opacity="0.75" />
      <polygon points="40,30 50,40 43,48 33,40" fill="#ef4444" opacity="0.65" />
      <circle cx="-50" cy="10" r="4" fill="#f97316" opacity="0.6" />
      <circle cx="48" cy="-25" r="3" fill="#fbbf24" opacity="0.7" />
      <circle cx="-42" cy="-30" r="2.5" fill="#ef4444" opacity="0.5" />
      <circle cx="52" cy="25" r="3.5" fill="#fbbf24" opacity="0.6" />
    </g>
    {/* 左侧：冲动小人（向前冲的姿态） */}
    <g transform="translate(70, 85)">
      {/* 身体（前倾冲刺） */}
      <path d="M 0 25 Q -5 0 10 -5 L 20 0 L 15 25 L 25 45 L 10 45 Z" fill="#ef4444" />
      {/* 头 */}
      <circle cx="12" cy="-12" r="10" fill="#fcd9c4" />
      {/* 头发（被风吹起） */}
      <path d="M 2 -15 Q 5 -28 15 -25 Q 25 -22 22 -12 Q 18 -16 12 -18 Q 6 -18 2 -15 Z" fill="#dc2626" />
      {/* 表情：紧张/兴奋 */}
      <circle cx="15" cy="-12" r="1.5" fill="#dc2626" />
      <path d="M 10 -6 Q 14 -4 18 -6" stroke="#dc2626" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      {/* 手臂（前冲） */}
      <path d="M 15 5 L 35 -5 L 32 2 L 18 10 Z" fill="#f97316" />
      {/* 速度线（身后） */}
      <line x1="-15" y1="10" x2="-30" y2="8" stroke="#fbbf24" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
      <line x1="-12" y1="20" x2="-28" y2="20" stroke="#f97316" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
      <line x1="-10" y1="30" x2="-25" y2="32" stroke="#fbbf24" strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
    </g>
    {/* 右侧：问号/冲动决策符号 */}
    <g transform="translate(320, 60)">
      {/* 大问号 */}
      <text x="0" y="0" fontSize="48" fontWeight="bold" fill="#dc2626" opacity="0.8" textAnchor="middle">?</text>
      {/* 周围小问号 */}
      <text x="-25" y="-20" fontSize="18" fontWeight="bold" fill="#f97316" opacity="0.6" textAnchor="middle">?</text>
      <text x="25" y="-15" fontSize="14" fontWeight="bold" fill="#fbbf24" opacity="0.7" textAnchor="middle">?</text>
      <text x="-20" y="25" fontSize="12" fontWeight="bold" fill="#ef4444" opacity="0.5" textAnchor="middle">!</text>
      <text x="22" y="30" fontSize="16" fontWeight="bold" fill="#f97316" opacity="0.6" textAnchor="middle">!</text>
    </g>
    {/* 底部装饰 */}
    <circle cx="30" cy="138" r="2" fill="#ef4444" opacity="0.4" />
    <circle cx="370" cy="140" r="2.5" fill="#f97316" opacity="0.4" />
  </svg>
);
