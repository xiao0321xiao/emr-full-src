import React from 'react';

const BG = '#bfdbfe';
const DARK = '#1e40af';
const MID = '#3b82f6';
const DEEPER = '#1d4ed8';

export const Illust_pcl5 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 盾牌 */}
    <g transform="translate(150, 20)">
      <path d="M50 5 L95 18 L95 65 Q95 100 50 115 Q5 100 5 65 L5 18 Z"
        fill={DARK} />
      <path d="M50 15 L85 25 L85 62 Q85 90 50 103 Q15 90 15 62 L15 25 Z"
        fill={DEEPER} />
      {/* 裂纹 */}
      <path d="M50 20 L45 40 L55 50 L48 65 L58 80 L50 95"
        stroke={BG} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      <path d="M45 40 L35 48" stroke={BG} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
      <path d="M55 50 L68 55" stroke={BG} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
      <path d="M48 65 L38 72" stroke={BG} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
      {/* 盾牌高光 */}
      <path d="M25 30 L25 75" stroke={MID} strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round" />
    </g>
    {/* 装饰碎片 */}
    <polygon points="80,50 88,55 82,62 75,58" fill={MID} opacity="0.6" />
    <polygon points="320,70 328,73 325,82 318,78" fill={MID} opacity="0.6" />
    <circle cx="350" cy="40" r="5" fill={MID} opacity="0.5" />
    <circle cx="50" cy="110" r="6" fill={MID} opacity="0.5" />
    <circle cx="340" cy="115" r="4" fill={DEEPER} opacity="0.4" />
  </svg>
);

export const Illust_ctq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 乌云/阴影 */}
    <g transform="translate(140, 10)">
      <ellipse cx="60" cy="30" rx="50" ry="22" fill={DEEPER} opacity="0.6" />
      <ellipse cx="95" cy="38" rx="35" ry="18" fill={DARK} opacity="0.7" />
      <ellipse cx="30" cy="40" rx="30" ry="15" fill={DARK} opacity="0.5" />
      {/* 垂下的阴影线条 */}
      <line x1="30" y1="55" x2="25" y2="70" stroke={DARK} strokeWidth="2" opacity="0.4" strokeLinecap="round" />
      <line x1="60" y1="52" x2="58" y2="68" stroke={DARK} strokeWidth="2" opacity="0.4" strokeLinecap="round" />
      <line x1="90" y1="55" x2="92" y2="70" stroke={DARK} strokeWidth="2" opacity="0.4" strokeLinecap="round" />
    </g>
    {/* 小小孩 */}
    <g transform="translate(180, 75)">
      <circle cx="20" cy="15" r="12" fill={DARK} />
      {/* 缩着的身体 */}
      <path d="M7 28 Q20 26 33 28 L37 55 L30 58 L26 45 L22 58 L14 55 L8 58 Z" fill={DARK} />
      {/* 忧伤的嘴 */}
      <path d="M15 18 Q20 14 25 18" stroke={MID} strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 地面阴影 */}
    <ellipse cx="200" cy="135" rx="60" ry="6" fill={DEEPER} opacity="0.3" />
    {/* 装饰 */}
    <circle cx="60" cy="60" r="5" fill={MID} opacity="0.5" />
    <circle cx="340" cy="80" r="6" fill={MID} opacity="0.5" />
    <circle cx="320" cy="40" r="3" fill={DEEPER} opacity="0.6" />
  </svg>
);

export const Illust_pss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 压力表 */}
    <g transform="translate(80, 25)">
      {/* 表外圈 */}
      <circle cx="55" cy="55" r="50" fill="white" opacity="0.9" />
      <circle cx="55" cy="55" r="42" fill={BG} />
      {/* 刻度 */}
      <g stroke={DARK} strokeWidth="3" strokeLinecap="round">
        <line x1="55" y1="18" x2="55" y2="26" />
        <line x1="20" y1="55" x2="28" y2="55" />
        <line x1="90" y1="55" x2="82" y2="55" />
        <line x1="30" y1="28" x2="36" y2="34" />
        <line x1="80" y1="28" x2="74" y2="34" />
      </g>
      {/* 压力指针（偏高） */}
      <path d="M55 55 L78 30" stroke={DEEPER} strokeWidth="4" strokeLinecap="round" />
      <circle cx="55" cy="55" r="6" fill={DARK} />
      {/* 压力计底座 */}
      <rect x="40" y="105" width="30" height="10" rx="3" fill={MID} />
    </g>
    {/* 人形剪影（承压状态） */}
    <g transform="translate(260, 40)">
      <circle cx="30" cy="18" r="14" fill={DARK} />
      {/* 肩扛重物 */}
      <rect x="5" y="28" width="50" height="10" rx="3" fill={DEEPER} />
      <path d="M14 38 Q30 36 46 38 L48 75 L42 75 L40 55 L36 75 L28 75 Z" fill={DARK} />
      {/* 汗珠 */}
      <ellipse cx="22" cy="15" rx="3" ry="5" fill={MID} />
      <ellipse cx="50" cy="90" rx="2" ry="3.5" fill={MID} opacity="0.7" />
      <ellipse cx="15" cy="95" rx="2" ry="3.5" fill={MID} opacity="0.7" />
    </g>
    {/* 装饰点 */}
    <circle cx="220" cy="30" r="4" fill={MID} opacity="0.6" />
    <circle cx="360" cy="110" r="6" fill={MID} opacity="0.5" />
    <circle cx="40" cy="120" r="5" fill={DEEPER} opacity="0.4" />
  </svg>
);

export const Illust_iesr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 事件中心点 */}
    <g transform="translate(200, 75)">
      {/* 扩散波纹 */}
      <circle cx="0" cy="0" r="12" fill={DARK} />
      <circle cx="0" cy="0" r="25" fill="none" stroke={DEEPER} strokeWidth="3" opacity="0.8" />
      <circle cx="0" cy="0" r="42" fill="none" stroke={MID} strokeWidth="2.5" opacity="0.7" />
      <circle cx="0" cy="0" r="60" fill="none" stroke={MID} strokeWidth="2" opacity="0.5" />
      <circle cx="0" cy="0" r="78" fill="none" stroke="#93c5fd" strokeWidth="1.5" opacity="0.4" />
      {/* 核心亮点 */}
      <circle cx="-3" cy="-3" r="4" fill="white" opacity="0.6" />
    </g>
    {/* 被影响的小点 */}
    <g fill={DARK}>
      <circle cx="290" cy="50" r="5" />
      <circle cx="330" cy="80" r="4" />
      <circle cx="310" cy="110" r="3.5" />
      <circle cx="110" cy="55" r="4" />
      <circle cx="70" cy="85" r="5" />
      <circle cx="90" cy="115" r="3.5" />
    </g>
    {/* 影响连线 */}
    <g stroke={MID} strokeWidth="1" strokeDasharray="3 3" opacity="0.6">
      <line x1="215" y1="60" x2="285" y2="52" />
      <line x1="225" y1="75" x2="326" y2="80" />
      <line x1="220" y1="92" x2="307" y2="108" />
      <line x1="185" y1="62" x2="115" y2="57" />
      <line x1="175" y1="78" x2="75" y2="86" />
      <line x1="182" y1="95" x2="93" y2="113" />
    </g>
    {/* 装饰 */}
    <circle cx="360" cy="30" r="4" fill={DEEPER} opacity="0.5" />
    <circle cx="40" cy="40" r="3" fill={MID} opacity="0.6" />
  </svg>
);

export const Illust_les = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 生活事件图标 - 房子 */}
    <g transform="translate(50, 40)">
      <polygon points="25,0 50,22 0,22" fill={DARK} />
      <rect x="5" y="22" width="40" height="30" fill={MID} />
      <rect x="18" y="32" width="14" height="20" fill={DARK} />
    </g>
    {/* 工作/公文包 */}
    <g transform="translate(160, 55)">
      <rect x="0" y="8" width="40" height="28" rx="3" fill={DARK} />
      <path d="M12 8 L12 2 Q20 -2 28 2 L28 8" stroke={DEEPER} strokeWidth="3" fill="none" />
      <rect x="15" y="18" width="10" height="3" rx="1.5" fill={MID} />
    </g>
    {/* 心形/关系 */}
    <g transform="translate(270, 45)">
      <path d="M20 22 C20 10 8 6 8 14 C8 20 20 28 20 28 C20 28 32 20 32 14 C32 6 20 10 20 22Z"
        fill={DEEPER} />
      <path d="M20 19 C20 12 13 9 13 13 C13 17 20 22 20 22 C20 22 27 17 27 13 C27 9 20 12 20 19Z"
        fill={MID} />
    </g>
    {/* 健康/十字 */}
    <g transform="translate(330, 80)">
      <rect x="-3" y="-15" width="6" height="30" rx="2" fill={DARK} />
      <rect x="-15" y="-3" width="30" height="6" rx="2" fill={DARK} />
    </g>
    {/* 连接虚线 */}
    <g stroke={MID} strokeWidth="2" strokeDasharray="5 4" fill="none" strokeLinecap="round">
      <path d="M90 55 Q130 45 160 68" />
      <path d="M200 70 Q230 55 270 55" />
      <path d="M300 65 Q315 75 327 75" />
    </g>
    {/* 底部图标 - 金钱 */}
    <g transform="translate(100, 100)">
      <circle cx="15" cy="15" r="14" fill={DEEPER} />
      {/* $ 符号（纯路径） */}
      <path d="M15 7 L15 23 M11 9 Q15 5 19 9 Q23 13 19 17 Q15 21 11 17"
        stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* 底部图标 - 学校 */}
    <g transform="translate(220, 100)">
      <path d="M0 15 L15 5 L30 15 L30 28 L0 28 Z" fill={MID} />
      <rect x="11" y="18" width="8" height="10" fill={DARK} />
    </g>
    {/* 更多连接 */}
    <g stroke={MID} strokeWidth="2" strokeDasharray="5 4" fill="none" strokeLinecap="round" opacity="0.7">
      <path d="M75 72 Q90 90 100 100" />
      <path d="M200 90 Q210 95 220 100" />
      <path d="M115 110 Q165 120 220 110" />
    </g>
  </svg>
);

export const Illust_tcsq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 人形（中间选择者） */}
    <g transform="translate(180, 35)">
      <circle cx="20" cy="18" r="13" fill={DARK} />
      <path d="M7 32 Q20 30 33 32 L37 70 L31 70 L29 52 L25 70 L18 70 Z" fill={DARK} />
      {/* 思考姿态 - 手托下巴 */}
      <path d="M7 38 L-3 45 L0 50 L10 42 Z" fill={DARK} />
    </g>
    {/* 左箭头 - 消极应对 */}
    <g transform="translate(30, 55)">
      <path d="M80 20 L20 20 L20 8 L0 25 L20 42 L20 30 L80 30 Z" fill={DEEPER} />
      {/* 消极符号 - 向下波浪 */}
      <path d="M45 45 Q50 52 55 45 Q60 38 65 45" stroke={MID} strokeWidth="2" fill="none" />
    </g>
    {/* 右箭头 - 积极应对 */}
    <g transform="translate(290, 55)">
      <path d="M0 20 L60 20 L60 8 L80 25 L60 42 L60 30 L0 30 Z" fill={MID} />
      {/* 积极符号 - 向上微笑 */}
      <path d="M20 45 Q28 38 36 45" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 选择方向指示 */}
    <g stroke="white" strokeWidth="2" strokeDasharray="4 3" fill="none" opacity="0.6">
      <path d="M170 60 Q120 55 110 60" />
      <path d="M230 60 Q280 55 290 60" />
    </g>
    {/* 装饰点 */}
    <circle cx="50" cy="30" r="4" fill={DEEPER} opacity="0.5" />
    <circle cx="350" cy="30" r="4" fill={MID} opacity="0.6" />
    <circle cx="200" cy="120" r="6" fill={MID} opacity="0.5" />
    <circle cx="80" cy="115" r="5" fill={DEEPER} opacity="0.4" />
    <circle cx="320" cy="110" r="4" fill={DARK} opacity="0.4" />
  </svg>
);

export const Illust_asrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 中心人形 */}
    <g transform="translate(180, 50)">
      <circle cx="20" cy="15" r="13" fill={DARK} />
      <path d="M6 28 Q20 26 34 28 L38 60 L32 60 L30 44 L26 60 L18 60 Z" fill={DARK} />
      {/* 慌乱的手臂 */}
      <path d="M6 32 L-8 22 L-5 19 L8 27 Z" fill={MID} />
      <path d="M34 32 L48 20 L45 17 L32 25 Z" fill={DARK} />
    </g>
    {/* 四散的箭头/注意力分散符号 */}
    {/* 左上 */}
    <g transform="translate(50, 20) rotate(-30)">
      <path d="M40 12 L10 12 L10 4 L0 14 L10 24 L10 16 L40 16 Z" fill={MID} />
    </g>
    {/* 正上 */}
    <g transform="translate(185, 8) rotate(-90)">
      <path d="M30 10 L8 10 L8 2 L0 12 L8 22 L8 14 L30 14 Z" fill={DEEPER} />
    </g>
    {/* 右上 */}
    <g transform="translate(310, 20) rotate(30)">
      <path d="M35 12 L8 12 L8 4 L0 14 L8 24 L8 16 L35 16 Z" fill={MID} />
    </g>
    {/* 右 */}
    <g transform="translate(340, 70)">
      <path d="M40 12 L10 12 L10 4 L0 14 L10 24 L10 16 L40 16 Z" fill={DARK} />
    </g>
    {/* 右下 */}
    <g transform="translate(310, 110) rotate(-30)">
      <path d="M35 12 L8 12 L8 4 L0 14 L8 24 L8 16 L35 16 Z" fill={MID} opacity="0.8" />
    </g>
    {/* 左下 */}
    <g transform="translate(60, 110) rotate(30)">
      <path d="M35 12 L8 12 L8 4 L0 14 L8 24 L8 16 L35 16 Z" fill={DEEPER} opacity="0.8" />
    </g>
    {/* 左 */}
    <g transform="translate(20, 70) rotate(180)">
      <path d="M40 12 L10 12 L10 4 L0 14 L10 24 L10 16 L40 16 Z" fill={MID} />
    </g>
    {/* 分散的小符号 */}
    <circle cx="100" cy="70" r="4" fill={DEEPER} opacity="0.6" />
    <circle cx="300" cy="70" r="4" fill={DEEPER} opacity="0.6" />
    <polygon points="140,30 143,37 150,37 144,42 147,49 140,44 133,49 136,42 130,37 137,37" fill={MID} opacity="0.7" />
    <polygon points="260,35 263,42 270,42 264,47 267,54 260,49 253,54 256,47 250,42 257,42" fill={MID} opacity="0.7" />
  </svg>
);
