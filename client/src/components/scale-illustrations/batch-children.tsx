import React from 'react';

const BG = '#cffafe';
const DARK = '#0e7490';
const MID = '#06b6d4';
const LIGHT = '#67e8f9';

export const Illust_cbcl = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 儿童剪影 */}
    <g transform="translate(90, 30)">
      <circle cx="35" cy="18" r="14" fill={DARK} />
      <path d="M20 35 Q35 32 50 35 L52 85 L42 85 L40 65 L38 85 L28 85 Z" fill={DARK} />
      <path d="M42 50 L55 45 L54 50 L43 55 Z" fill={MID} />
    </g>
    {/* 清单勾选框 */}
    <g transform="translate(190, 35)">
      <rect x="0" y="0" width="140" height="90" rx="4" fill="white" opacity="0.8" />
      <rect x="10" y="12" width="12" height="12" rx="2" fill={DARK} />
      <path d="M12 18 L15 21 L20 14" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="14" width="80" height="3" rx="1.5" fill={MID} />
      <rect x="10" y="32" width="12" height="12" rx="2" fill={MID} />
      <rect x="30" y="36" width="70" height="3" rx="1.5" fill={LIGHT} />
      <rect x="10" y="52" width="12" height="12" rx="2" fill="white" stroke={DARK} strokeWidth="1.5" />
      <rect x="30" y="56" width="90" height="3" rx="1.5" fill={LIGHT} />
      <rect x="10" y="72" width="12" height="12" rx="2" fill="white" stroke={MID} strokeWidth="1.5" />
      <rect x="30" y="76" width="60" height="3" rx="1.5" fill={LIGHT} />
    </g>
    {/* 装饰圆点 */}
    <circle cx="30" cy="120" r="6" fill={LIGHT} />
    <circle cx="50" cy="105" r="4" fill={MID} />
    <circle cx="350" cy="30" r="8" fill={LIGHT} />
    <circle cx="370" cy="55" r="5" fill={MID} />
  </svg>
);

export const Illust_ysr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 青少年剪影 */}
    <g transform="translate(80, 25)">
      <circle cx="32" cy="20" r="15" fill={DARK} />
      <path d="M18 38 Q32 35 46 38 L50 90 L42 90 L40 70 L38 90 L28 90 Z" fill={DARK} />
      <path d="M46 55 L60 50 L58 55 L47 60 Z" fill={MID} />
    </g>
    {/* 日记本 */}
    <g transform="translate(200, 30)">
      <rect x="0" y="0" width="130" height="95" rx="4" fill="white" opacity="0.9" />
      <rect x="0" y="0" width="14" height="95" rx="2" fill={DARK} />
      <rect x="22" y="15" width="100" height="3" rx="1.5" fill={MID} />
      <rect x="22" y="25" width="85" height="2.5" rx="1.25" fill={LIGHT} />
      <rect x="22" y="35" width="95" height="2.5" rx="1.25" fill={LIGHT} />
      <rect x="22" y="45" width="75" height="2.5" rx="1.25" fill={LIGHT} />
      {/* 勾选 */}
      <circle cx="28" cy="65" r="10" fill={MID} />
      <path d="M24 65 L27 68 L33 61" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="44" y="63" width="70" height="3" rx="1.5" fill={DARK} />
      <rect x="22" y="82" width="90" height="2.5" rx="1.25" fill={LIGHT} />
    </g>
    {/* 装饰 */}
    <circle cx="30" cy="30" r="5" fill={LIGHT} />
    <circle cx="360" cy="120" r="7" fill={LIGHT} />
    <path d="M40 110 L60 105 L55 115 Z" fill={MID} />
  </svg>
);

export const Illust_conners = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 运动轨迹线 */}
    <path d="M60 120 Q100 40 180 70 Q260 100 320 50"
      stroke={LIGHT} strokeWidth="4" fill="none" strokeDasharray="8 6" strokeLinecap="round" />
    {/* 跳起来的小孩 */}
    <g transform="translate(170, 35)">
      <circle cx="20" cy="18" r="14" fill={DARK} />
      <path d="M8 35 Q20 32 32 35 L36 60 L30 65 L25 50 L20 65 L12 60 Z" fill={DARK} />
      {/* 伸展的手臂 */}
      <path d="M8 42 L-5 30 L-2 28 L10 38 Z" fill={DARK} />
      <path d="M32 42 L45 28 L48 32 L36 44 Z" fill={MID} />
    </g>
    {/* 能量星星 */}
    <polygon points="90,55 94,65 104,65 96,72 100,82 90,75 80,82 84,72 76,65 86,65" fill={MID} />
    <polygon points="310,80 313,87 320,87 314,92 317,99 310,94 303,99 306,92 300,87 307,87" fill={LIGHT} />
    <circle cx="280" cy="30" r="4" fill={DARK} />
    <circle cx="60" cy="75" r="3" fill={MID} />
    <circle cx="350" cy="110" r="6" fill={LIGHT} />
  </svg>
);

export const Illust_cdi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 雨云 */}
    <g transform="translate(140, 15)">
      <ellipse cx="40" cy="25" rx="35" ry="18" fill={MID} />
      <ellipse cx="65" cy="30" rx="28" ry="15" fill={MID} />
      <ellipse cx="20" cy="32" rx="22" ry="12" fill={DARK} opacity="0.7" />
    </g>
    {/* 雨滴 */}
    <ellipse cx="130" cy="65" rx="3" ry="6" fill={LIGHT} />
    <ellipse cx="160" cy="70" rx="3" ry="6" fill={LIGHT} />
    <ellipse cx="190" cy="68" rx="3" ry="6" fill={LIGHT} />
    <ellipse cx="220" cy="72" rx="3" ry="6" fill={LIGHT} />
    <ellipse cx="250" cy="66" rx="3" ry="6" fill={LIGHT} />
    {/* 下蹲的小孩剪影 */}
    <g transform="translate(175, 70)">
      <circle cx="25" cy="15" r="13" fill={DARK} />
      <path d="M10 30 Q25 28 40 30 L45 55 L40 62 L32 55 L28 62 L18 55 L10 60 Z" fill={DARK} />
      {/* 头低下 */}
      <path d="M20 18 Q25 22 30 18" stroke={LIGHT} strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 地面 */}
    <rect x="0" y="135" width="400" height="15" fill={LIGHT} opacity="0.5" />
    {/* 水坑 */}
    <ellipse cx="100" cy="138" rx="30" ry="4" fill={MID} opacity="0.5" />
    <ellipse cx="320" cy="138" rx="40" ry="5" fill={MID} opacity="0.5" />
  </svg>
);

export const Illust_scared = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 紧张波浪线圈 */}
    <g transform="translate(200, 75)">
      <path d="M-80 0 Q-60 -20 -40 0 Q-20 20 0 0 Q20 -20 40 0 Q60 20 80 0"
        stroke={LIGHT} strokeWidth="2" fill="none" />
      <path d="M-90 -15 Q-60 -40 -30 -15 Q0 10 30 -15 Q60 -40 90 -15"
        stroke={MID} strokeWidth="2" fill="none" opacity="0.7" />
      <path d="M-90 15 Q-60 40 -30 15 Q0 -10 30 15 Q60 40 90 15"
        stroke={MID} strokeWidth="2" fill="none" opacity="0.7" />
    </g>
    {/* 受惊的小孩 */}
    <g transform="translate(180, 45)">
      <circle cx="20" cy="18" r="15" fill={DARK} />
      {/* 举起的手臂（受惊姿态） */}
      <path d="M6 35 L-5 20 L0 17 L10 32 Z" fill={DARK} />
      <path d="M34 35 L45 20 L40 17 L30 32 Z" fill={DARK} />
      <path d="M8 35 Q20 32 32 35 L36 70 L28 70 L26 55 L24 70 L16 70 Z" fill={DARK} />
      {/* 惊讶的眼睛 */}
      <circle cx="15" cy="16" r="3" fill="white" />
      <circle cx="25" cy="16" r="3" fill="white" />
    </g>
    {/* 感叹号装饰 */}
    <g transform="translate(60, 50)">
      <rect x="0" y="0" width="6" height="25" rx="3" fill={MID} />
      <circle cx="3" cy="35" r="4" fill={MID} />
    </g>
    <g transform="translate(330, 60)">
      <rect x="0" y="0" width="5" height="20" rx="2.5" fill={LIGHT} />
      <circle cx="2.5" cy="28" r="3" fill={LIGHT} />
    </g>
    <circle cx="80" cy="110" r="6" fill={LIGHT} />
    <circle cx="320" cy="115" r="5" fill={MID} />
  </svg>
);

export const Illust_rutter = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 儿童剪影 */}
    <g transform="translate(70, 30)">
      <circle cx="28" cy="18" r="13" fill={DARK} />
      <path d="M15 33 Q28 30 41 33 L44 85 L36 85 L34 62 L30 85 L22 85 Z" fill={DARK} />
    </g>
    {/* 行为分级标尺 */}
    <g transform="translate(160, 40)">
      {/* 标尺底座 */}
      <rect x="0" y="40" width="180" height="12" rx="6" fill="white" opacity="0.8" />
      {/* 刻度 */}
      <line x1="10" y1="40" x2="10" y2="60" stroke={DARK} strokeWidth="2" />
      <line x1="50" y1="42" x2="50" y2="56" stroke={MID} strokeWidth="1.5" />
      <line x1="90" y1="40" x2="90" y2="60" stroke={DARK} strokeWidth="2" />
      <line x1="130" y1="42" x2="130" y2="56" stroke={MID} strokeWidth="1.5" />
      <line x1="170" y1="40" x2="170" y2="60" stroke={DARK} strokeWidth="2" />
      {/* 滑块 */}
      <circle cx="110" cy="46" r="12" fill={MID} stroke="white" strokeWidth="3" />
      <rect x="106" y="42" width="8" height="8" rx="1" fill="white" />
      {/* 分级标签点 */}
      <circle cx="10" cy="20" r="5" fill={LIGHT} />
      <circle cx="50" cy="10" r="5" fill={LIGHT} />
      <circle cx="90" cy="20" r="6" fill={MID} />
      <circle cx="130" cy="8" r="6" fill={DARK} />
      <circle cx="170" cy="20" r="5" fill={DARK} />
      {/* 连接线 */}
      <path d="M10 20 L50 10 L90 20 L130 8 L170 20" stroke={MID} strokeWidth="2" fill="none" opacity="0.5" />
    </g>
    {/* 装饰 */}
    <circle cx="30" cy="115" r="6" fill={LIGHT} />
    <circle cx="360" cy="25" r="7" fill={LIGHT} />
    <polygon points="340,120 345,130 355,130 347,137 350,147 340,140 330,147 333,137 325,130 335,130" fill={MID} />
  </svg>
);

export const Illust_sei = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 发光的心形（背后光芒） */}
    <g transform="translate(280, 50)">
      {/* 光芒射线 */}
      <g stroke={LIGHT} strokeWidth="3" strokeLinecap="round">
        <line x1="40" y1="-25" x2="40" y2="-10" />
        <line x1="10" y1="-15" x2="18" y2="-5" />
        <line x1="70" y1="-15" x2="62" y2="-5" />
        <line x1="-5" y1="15" x2="8" y2="18" />
        <line x1="85" y1="15" x2="72" y2="18" />
        <line x1="5" y1="45" x2="15" y2="40" />
        <line x1="75" y1="45" x2="65" y2="40" />
        <line x1="40" y1="60" x2="40" y2="50" />
      </g>
      {/* 心形 */}
      <path d="M40 45 C40 30 20 20 20 35 C20 48 40 58 40 58 C40 58 60 48 60 35 C60 20 40 30 40 45Z"
        fill={DARK} />
      <path d="M40 42 C40 32 28 25 28 34 C28 42 40 50 40 50 C40 50 52 42 52 34 C52 25 40 32 40 42Z"
        fill={MID} />
    </g>
    {/* 自信姿态的儿童 */}
    <g transform="translate(120, 28)">
      <circle cx="28" cy="20" r="14" fill={DARK} />
      {/* 叉腰的手臂（自信姿态） */}
      <path d="M10 38 L-2 45 L2 50 L14 42 Z" fill={DARK} />
      <path d="M46 38 L58 45 L54 50 L42 42 Z" fill={MID} />
      <path d="M14 36 Q28 33 42 36 L46 82 L38 82 L36 60 L32 82 L24 82 Z" fill={DARK} />
      {/* 微笑 */}
      <path d="M22 22 Q28 27 34 22" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 小星星装饰 */}
    <polygon points="60,40 62,47 69,47 63,52 66,59 60,54 54,59 57,52 51,47 58,47" fill={MID} />
    <polygon points="350,100 353,106 359,106 354,110 357,117 350,112 343,117 346,110 341,106 347,106" fill={LIGHT} />
    <circle cx="40" cy="110" r="5" fill={LIGHT} />
    <circle cx="200" cy="30" r="4" fill={MID} />
  </svg>
);

export const Illust_ippa = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill={BG} />
    {/* 安全基地弧形（依恋纽带） */}
    <g transform="translate(80, 20)">
      <path d="M0 110 Q120 -10 240 110" stroke={LIGHT} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M20 110 Q120 10 220 110" stroke={MID} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M50 110 Q120 40 190 110" stroke={DARK} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5" />
    </g>
    {/* 青少年人形（在安全基地中） */}
    <g transform="translate(185, 65)">
      <circle cx="15" cy="15" r="12" fill={DARK} />
      <path d="M3 30 Q15 27 27 30 L30 65 L24 65 L22 48 L18 65 L12 65 Z" fill={DARK} />
    </g>
    {/* 两侧依恋形象简化（父母/朋友） */}
    <g transform="translate(100, 70)">
      <circle cx="12" cy="12" r="10" fill={MID} />
      <path d="M2 22 Q12 20 22 22 L24 45 L18 45 L16 35 L12 45 L8 45 Z" fill={MID} />
      {/* 纽带连线 */}
      <path d="M22 30 Q60 20 85 35" stroke={LIGHT} strokeWidth="2" strokeDasharray="4 3" fill="none" />
    </g>
    <g transform="translate(270, 70)">
      <circle cx="12" cy="12" r="10" fill={MID} />
      <path d="M2 22 Q12 20 22 22 L24 45 L18 45 L16 35 L12 45 L8 45 Z" fill={MID} />
      {/* 纽带连线 */}
      <path d="M2 30 Q-40 20 -75 40" stroke={LIGHT} strokeWidth="2" strokeDasharray="4 3" fill="none" />
    </g>
    {/* 底部装饰 */}
    <rect x="0" y="135" width="400" height="15" fill={LIGHT} opacity="0.4" />
    <circle cx="350" cy="40" r="6" fill={LIGHT} />
    <circle cx="50" cy="50" r="4" fill={MID} />
  </svg>
);
