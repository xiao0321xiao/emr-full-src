import React from 'react';

const BG = '#e0e7ff';
const INDIGO_DARK = '#4338ca';
const INDIGO = '#6366f1';
const INDIGO_LIGHT = '#a5b4fc';
const INDIGO_DEEP = '#1e1b4b';

const baseSvgProps = {
  viewBox: '0 0 400 150',
  width: '100%',
  height: '100%',
  preserveAspectRatio: 'xMidYMid slice',
  xmlns: 'http://www.w3.org/2000/svg',
};

/*
 * 1. BRMS — 爆炸/星芒能量 + 闪电
 */
export const Illust_brms = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 爆炸中心圆 */}
    <circle cx="200" cy="75" r="28" fill={INDIGO_DARK} />
    {/* 星芒射线 */}
    {Array.from({ length: 12 }).map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x1 = 200 + Math.cos(angle) * 32;
      const y1 = 75 + Math.sin(angle) * 32;
      const x2 = 200 + Math.cos(angle) * (i % 2 === 0 ? 58 : 44);
      const y2 = 75 + Math.sin(angle) * (i % 2 === 0 ? 58 : 44);
      return (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={INDIGO}
          strokeWidth={i % 2 === 0 ? 5 : 3}
          strokeLinecap="round"
        />
      );
    })}
    {/* 闪电 */}
    <polygon
      points="195,48 215,48 203,68 218,68 197,102 205,78 190,78"
      fill={INDIGO_DEEP}
    />
    {/* 装饰小星 */}
    <polygon points="80,50 84,58 92,60 84,62 80,70 76,62 68,60 76,58" fill={INDIGO_LIGHT} />
    <polygon points="320,90 323,96 329,98 323,100 320,106 317,100 311,98 317,96" fill={INDIGO_LIGHT} />
    <polygon points="100,110 102,114 106,115 102,116 100,120 98,116 94,115 98,114" fill={INDIGO} />
    <polygon points="300,40 302,44 306,45 302,46 300,50 298,46 294,45 298,44" fill={INDIGO} />
  </svg>
);

/*
 * 2. SAPS — 大脑 + 阳性符号（加号/放射）
 */
export const Illust_saps = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 大脑轮廓 */}
    <g transform="translate(140, 25)">
      <path
        d="M60,100 C20,100 10,65 30,45 C25,20 65,10 85,25 C95,10 135,15 140,40 C165,50 160,95 125,100 C115,110 80,110 60,100 Z"
        fill={INDIGO_DARK}
      />
      {/* 脑沟回 */}
      <path d="M55,55 Q75,45 95,55" stroke={INDIGO_LIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M45,75 Q75,65 105,75" stroke={INDIGO_LIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M80,40 Q110,35 130,50" stroke={INDIGO_LIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
    {/* 阳性 + 放射符号 */}
    <g transform="translate(280, 75)">
      {/* 放射线 */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * 45 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={Math.cos(angle) * 22}
            y1={Math.sin(angle) * 22}
            x2={Math.cos(angle) * 38}
            y2={Math.sin(angle) * 38}
            stroke={INDIGO}
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      })}
      {/* 圆圈 + 加号 */}
      <circle cx="0" cy="0" r="18" fill={INDIGO_DEEP} />
      <rect x="-2" y="-12" width="4" height="24" fill={BG} />
      <rect x="-12" y="-2" width="24" height="4" fill={BG} />
    </g>
    {/* 左侧装饰点 */}
    <circle cx="70" cy="60" r="6" fill={INDIGO_LIGHT} />
    <circle cx="50" cy="90" r="4" fill={INDIGO} />
  </svg>
);

/*
 * 3. YBOCS — 循环旋转箭头 + 锁（强迫循环）
 */
export const Illust_ybocs = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 循环箭头 */}
    <g transform="translate(130, 35)">
      {/* 圆形路径箭头（顺时针循环）*/}
      <path
        d="M40,80 A40,40 0 1,1 80,40"
        fill="none"
        stroke={INDIGO_DARK}
        strokeWidth="8"
        strokeLinecap="round"
      />
      {/* 箭头头部 */}
      <polygon points="78,30 92,40 74,50" fill={INDIGO_DARK} />
      {/* 内圈 */}
      <circle cx="60" cy="60" r="28" fill="none" stroke={INDIGO_LIGHT} strokeWidth="3" strokeDasharray="6 6" />
    </g>
    {/* 锁 */}
    <g transform="translate(260, 45)">
      {/* 锁身 */}
      <rect x="0" y="25" width="50" height="40" rx="6" fill={INDIGO_DEEP} />
      {/* 锁梁 */}
      <path d="M12,25 L12,15 A13,13 0 0,1 38,15 L38,25" fill="none" stroke={INDIGO} strokeWidth="5" strokeLinecap="round" />
      {/* 锁孔 */}
      <circle cx="25" cy="45" r="5" fill={INDIGO_LIGHT} />
      <rect x="23" y="48" width="4" height="10" fill={INDIGO_LIGHT} />
    </g>
    {/* 装饰小圆点 */}
    <circle cx="60" cy="75" r="5" fill={INDIGO_LIGHT} />
    <circle cx="350" cy="120" r="4" fill={INDIGO} />
    <circle cx="80" cy="120" r="3" fill={INDIGO} />
  </svg>
);

/*
 * 4. PANSS — 天平 一侧阳性(+) 一侧阴性(-)
 */
export const Illust_panss = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 天平支柱 */}
    <rect x="197" y="50" width="6" height="80" fill={INDIGO_DEEP} />
    {/* 天平底座 */}
    <rect x="170" y="125" width="60" height="8" rx="3" fill={INDIGO_DEEP} />
    {/* 横梁 */}
    <rect x="100" y="45" width="200" height="6" rx="3" fill={INDIGO_DARK} />
    {/* 支点三角 */}
    <polygon points="190,45 210,45 200,35" fill={INDIGO_DARK} />
    {/* 左盘（阳性 +）*/}
    <line x1="130" y1="51" x2="130" y2="75" stroke={INDIGO} strokeWidth="3" />
    <ellipse cx="130" cy="82" rx="35" ry="7" fill={INDIGO_DARK} />
    <rect x="125" y="68" width="4" height="20" fill={BG} />
    <rect x="117" y="76" width="20" height="4" fill={BG} />
    {/* 右盘（阴性 -）*/}
    <line x1="270" y1="51" x2="270" y2="75" stroke={INDIGO} strokeWidth="3" />
    <ellipse cx="270" cy="82" rx="35" ry="7" fill={INDIGO} />
    <rect x="260" y="76" width="20" height="4" fill={BG} />
    {/* 装饰 */}
    <circle cx="60" cy="60" r="5" fill={INDIGO_LIGHT} />
    <circle cx="340" cy="100" r="4" fill={INDIGO_LIGHT} />
  </svg>
);

/*
 * 5. PANSS_SR — 人形 + 自我评估勾选框
 */
export const Illust_panss_sr = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 人形 */}
    <g transform="translate(110, 25)">
      {/* 头 */}
      <circle cx="50" cy="25" r="18" fill={INDIGO_DARK} />
      {/* 身体 */}
      <path d="M50,43 L50,90" stroke={INDIGO_DARK} strokeWidth="8" strokeLinecap="round" />
      {/* 手臂 */}
      <path d="M50,55 L25,75" stroke={INDIGO_DARK} strokeWidth="7" strokeLinecap="round" />
      <path d="M50,55 L75,60" stroke={INDIGO_DARK} strokeWidth="7" strokeLinecap="round" />
      {/* 腿 */}
      <path d="M50,90 L30,115" stroke={INDIGO_DARK} strokeWidth="7" strokeLinecap="round" />
      <path d="M50,90 L70,115" stroke={INDIGO_DARK} strokeWidth="7" strokeLinecap="round" />
    </g>
    {/* 勾选框列表 */}
    <g transform="translate(210, 30)">
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0, ${i * 26})`}>
          <rect x="0" y="0" width="22" height="22" rx="3" fill={i < 3 ? INDIGO : INDIGO_LIGHT} />
          {i < 3 && (
            <path
              d="M5,11 L9,15 L17,6"
              stroke={BG}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {/* 选项条 */}
          <rect x="32" y="6" width="120" height="10" rx="5" fill={i < 2 ? INDIGO_DEEP : INDIGO_LIGHT} />
        </g>
      ))}
    </g>
    {/* 装饰 */}
    <circle cx="50" cy="120" r="5" fill={INDIGO_LIGHT} />
  </svg>
);

/*
 * 6. BPRS — 大脑 + 破碎的思维碎片
 */
export const Illust_bprs = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 大脑（部分）*/}
    <g transform="translate(90, 30)">
      <path
        d="M50,90 C15,90 5,55 25,35 C20,10 60,0 80,15"
        fill="none"
        stroke={INDIGO_DARK}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M80,15 C90,0 130,5 135,30 C155,35 155,75 130,90 C120,100 70,100 50,90 Z"
        fill={INDIGO_DARK}
      />
      <path d="M45,45 Q65,35 85,45" stroke={INDIGO_LIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M40,65 Q70,55 100,65" stroke={INDIGO_LIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
    {/* 散碎的几何块 */}
    <polygon points="250,30 265,25 270,40 255,45" fill={INDIGO} />
    <rect x="290" y="50" width="18" height="18" rx="2" fill={INDIGO_DEEP} />
    <circle cx="280" cy="90" r="10" fill={INDIGO_LIGHT} />
    <polygon points="320,80 340,80 330,65" fill={INDIGO_DARK} />
    <rect x="310" y="100" width="14" height="14" transform="rotate(15 317 107)" fill={INDIGO} />
    <polygon points="230,100 245,95 250,110 235,115" fill={INDIGO_LIGHT} />
    <circle cx="350" cy="40" r="6" fill={INDIGO} />
    <polygon points="355,110 370,115 365,125 350,120" fill={INDIGO_DEEP} />
  </svg>
);

/*
 * 7. SANS — 阴性症状：大脑轮廓但内部空虚/扁平线
 */
export const Illust_sans = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 大脑轮廓（虚线描边，空内部）*/}
    <g transform="translate(110, 20)">
      <path
        d="M60,100 C20,100 10,65 30,45 C25,20 65,10 85,25 C95,10 135,15 140,40 C165,50 160,95 125,100 C115,110 80,110 60,100 Z"
        fill="none"
        stroke={INDIGO_DARK}
        strokeWidth="5"
        strokeDasharray="8 6"
      />
      {/* 内部扁平线（缺失感）*/}
      <line x1="40" y1="55" x2="140" y2="55" stroke={INDIGO_LIGHT} strokeWidth="3" strokeLinecap="round" />
      <line x1="50" y1="75" x2="130" y2="75" stroke={INDIGO_LIGHT} strokeWidth="3" strokeLinecap="round" />
      <line x1="60" y1="95" x2="120" y2="95" stroke={INDIGO_LIGHT} strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* 右侧负号符号 */}
    <g transform="translate(290, 60)">
      <circle cx="0" cy="0" r="22" fill="none" stroke={INDIGO_DEEP} strokeWidth="4" />
      <rect x="-12" y="-2" width="24" height="4" fill={INDIGO_DEEP} />
    </g>
    {/* 装饰 */}
    <circle cx="50" cy="50" r="4" fill={INDIGO_LIGHT} />
    <circle cx="70" cy="110" r="3" fill={INDIGO} />
  </svg>
);

/*
 * 8. MMPI2 — 多层同心圆/雷达图
 */
export const Illust_mmpi2 = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 雷达图 */}
    <g transform="translate(200, 75)">
      {/* 同心圆 */}
      <circle cx="0" cy="0" r="55" fill="none" stroke={INDIGO_LIGHT} strokeWidth="2" />
      <circle cx="0" cy="0" r="40" fill="none" stroke={INDIGO_LIGHT} strokeWidth="2" />
      <circle cx="0" cy="0" r="25" fill="none" stroke={INDIGO} strokeWidth="2" />
      {/* 放射轴（8轴）*/}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * 45 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={Math.cos(angle) * 8}
            y1={Math.sin(angle) * 8}
            x2={Math.cos(angle) * 55}
            y2={Math.sin(angle) * 55}
            stroke={INDIGO_LIGHT}
            strokeWidth="2"
          />
        );
      })}
      {/* 雷达多边形（不规则，表示人格图谱）*/}
      <polygon
        points="0,-50 35,-25 45,10 20,40 -15,45 -45,20 -40,-20 -15,-40"
        fill={INDIGO_DARK}
        fillOpacity="0.3"
        stroke={INDIGO_DARK}
        strokeWidth="3"
      />
      {/* 顶点 */}
      {[
        [0, -50],
        [35, -25],
        [45, 10],
        [20, 40],
        [-15, 45],
        [-45, 20],
        [-40, -20],
        [-15, -40],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill={INDIGO_DEEP} />
      ))}
      {/* 中心点 */}
      <circle cx="0" cy="0" r="5" fill={INDIGO_DEEP} />
    </g>
    {/* 左侧柱状装饰 */}
    <g transform="translate(45, 40)">
      <rect x="0" y="30" width="12" height="40" fill={INDIGO_LIGHT} />
      <rect x="20" y="15" width="12" height="55" fill={INDIGO} />
      <rect x="40" y="40" width="12" height="30" fill={INDIGO_LIGHT} />
    </g>
    {/* 右侧柱状装饰 */}
    <g transform="translate(330, 40)">
      <rect x="0" y="20" width="12" height="50" fill={INDIGO} />
      <rect x="20" y="45" width="12" height="25" fill={INDIGO_LIGHT} />
    </g>
  </svg>
);

/*
 * 9. OCD — 重复排列的方块 + 检查标记
 */
export const Illust_ocd = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 重复排列的方块 */}
    <g transform="translate(55, 40)">
      {Array.from({ length: 6 }).map((_, col) =>
        Array.from({ length: 3 }).map((_, row) => (
          <rect
            key={`${col}-${row}`}
            x={col * 48}
            y={row * 26}
            width="38"
            height="20"
            rx="3"
            fill={col < 4 ? INDIGO_DARK : INDIGO_LIGHT}
          />
        )),
      )}
    </g>
    {/* 检查标记（大勾）*/}
    <g transform="translate(310, 45)">
      <circle cx="25" cy="30" r="28" fill={INDIGO_DEEP} />
      <path
        d="M10,32 L22,45 L42,18"
        stroke={BG}
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    {/* 小装饰勾 */}
    <g transform="translate(180, 115)">
      <circle cx="0" cy="0" r="10" fill={INDIGO} />
      <path
        d="M-4,1 L-1,4 L5,-3"
        stroke={BG}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

/*
 * 10. MSSMHS — 中学生剪影 + 心 + 脑
 */
export const Illust_mssmhs = () => (
  <svg {...baseSvgProps}>
    <rect width="400" height="150" fill={BG} />
    {/* 中学生剪影 */}
    <g transform="translate(70, 20)">
      {/* 头 */}
      <circle cx="40" cy="28" r="18" fill={INDIGO_DARK} />
      {/* 身体（校服风：肩宽）*/}
      <path d="M40,46 L40,95" stroke={INDIGO_DARK} strokeWidth="9" strokeLinecap="round" />
      {/* 手臂（背包带感）*/}
      <path d="M40,58 L15,80" stroke={INDIGO_DARK} strokeWidth="8" strokeLinecap="round" />
      <path d="M40,58 L65,80" stroke={INDIGO_DARK} strokeWidth="8" strokeLinecap="round" />
      {/* 腿 */}
      <path d="M40,95 L25,120" stroke={INDIGO_DARK} strokeWidth="8" strokeLinecap="round" />
      <path d="M40,95 L55,120" stroke={INDIGO_DARK} strokeWidth="8" strokeLinecap="round" />
      {/* 书包（方形在背后）*/}
      <rect x="-5" y="55" width="20" height="28" rx="3" fill={INDIGO} />
    </g>
    {/* 心 */}
    <g transform="translate(200, 50)">
      <path
        d="M20,35 C0,20 0,0 20,10 C40,0 40,20 20,35 Z"
        fill={INDIGO_DEEP}
      />
    </g>
    {/* 大脑（简化）*/}
    <g transform="translate(280, 40)">
      <path
        d="M30,55 C5,55 0,30 12,15 C10,0 35,-5 50,10 C60,0 85,5 85,25 C95,30 90,55 70,55 C65,65 40,65 30,55 Z"
        fill={INDIGO_DARK}
      />
      <path d="M22,28 Q40,20 58,28" stroke={INDIGO_LIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M20,42 Q45,35 70,42" stroke={INDIGO_LIGHT} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
    {/* 加号连接 */}
    <g transform="translate(188, 72)">
      <rect x="-2" y="-10" width="4" height="20" fill={INDIGO} />
      <rect x="-10" y="-2" width="20" height="4" fill={INDIGO} />
    </g>
    {/* 装饰星 */}
    <polygon points="350,30 353,36 359,38 353,40 350,46 347,40 341,38 347,36" fill={INDIGO_LIGHT} />
    <circle cx="50" cy="125" r="4" fill={INDIGO_LIGHT} />
  </svg>
);
