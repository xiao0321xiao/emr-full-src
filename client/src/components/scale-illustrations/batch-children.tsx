import React from 'react';

const MAIN = '#3b82f6';
const DARK = '#1e40af';
const LIGHT = '#93c5fd';
const VLIGHT = '#dbeafe';
const SKIN = '#fcd9c4';

export const Illust_cbcl = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="cbcl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#cbcl-bg)" />
    {/* 校园建筑 */}
    <g transform="translate(220, 30)">
      {/* 主楼 */}
      <rect x="10" y="25" width="100" height="70" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 屋顶三角 */}
      <polygon points="0,25 60,0 120,25" fill={DARK} />
      {/* 门 */}
      <rect x="50" y="55" width="20" height="40" rx="2" fill={MAIN} />
      {/* 窗户 */}
      <rect x="22" y="40" width="16" height="16" rx="2" fill={LIGHT} />
      <rect x="82" y="40" width="16" height="16" rx="2" fill={LIGHT} />
      {/* 旗杆 */}
      <line x1="60" y1="0" x2="60" y2="-15" stroke={DARK} strokeWidth="2" />
      <polygon points="60,-15 75,-10 60,-5" fill={MAIN} />
      {/* 草地 */}
      <ellipse cx="60" cy="100" rx="70" ry="6" fill={LIGHT} opacity="0.5" />
    </g>
    {/* 小朋友 */}
    <g transform="translate(70, 45)">
      {/* 头 */}
      <circle cx="22" cy="18" r="16" fill={SKIN} />
      {/* 头发 */}
      <path d="M6 12 Q22 -2 38 12 Q38 8 34 6 Q22 -2 10 6 Q6 8 6 12" fill={DARK} />
      {/* 眼睛 */}
      <circle cx="16" cy="18" r="2.5" fill={DARK} />
      <circle cx="28" cy="18" r="2.5" fill={DARK} />
      {/* 微笑 */}
      <path d="M17 24 Q22 28 27 24" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 身体 */}
      <path d="M10 34 Q22 32 34 34 L38 70 L32 70 L30 52 L26 70 L14 70 L12 54 Z" fill={MAIN} />
      {/* 手臂 */}
      <path d="M10 38 L0 48 L4 52 L14 42 Z" fill={MAIN} />
      <path d="M34 38 L44 48 L40 52 L30 42 Z" fill={MAIN} />
      {/* 书包带子 */}
      <line x1="14" y1="36" x2="16" y2="52" stroke={DARK} strokeWidth="2" />
      <line x1="30" y1="36" x2="28" y2="52" stroke={DARK} strokeWidth="2" />
    </g>
    {/* 装饰云朵 */}
    <g fill="white" opacity="0.7">
      <ellipse cx="50" cy="25" rx="20" ry="8" />
      <ellipse cx="65" cy="22" rx="14" ry="6" />
    </g>
    {/* 装饰圆点 */}
    <circle cx="30" cy="120" r="5" fill={LIGHT} opacity="0.7" />
    <circle cx="360" cy="125" r="4" fill={LIGHT} opacity="0.6" />
  </svg>
);

export const Illust_ysr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ysr-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ysr-bg)" />
    {/* 思考气泡 */}
    <g transform="translate(220, 15)">
      {/* 大气泡 */}
      <ellipse cx="60" cy="40" rx="55" ry="32" fill="white" stroke={MAIN} strokeWidth="2" />
      {/* 气泡内问号 */}
      <text x="60" y="52" textAnchor="middle" fontSize="32" fontWeight="bold" fill={MAIN} fontFamily="sans-serif">?</text>
      {/* 小气泡尾巴 */}
      <circle cx="20" cy="75" r="8" fill="white" stroke={MAIN} strokeWidth="2" />
      <circle cx="8" cy="90" r="5" fill="white" stroke={MAIN} strokeWidth="2" />
    </g>
    {/* 青少年形象 */}
    <g transform="translate(90, 35)">
      {/* 头 */}
      <circle cx="28" cy="22" r="18" fill={SKIN} />
      {/* 发型 */}
      <path d="M10 18 Q28 -4 46 18 Q44 12 40 8 Q28 -4 16 8 Q12 12 10 18" fill={DARK} />
      {/* 眉毛 - 思考状 */}
      <path d="M18 18 Q21 16 24 18" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M32 18 Q35 16 38 18" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 眼睛 */}
      <circle cx="21" cy="22" r="2.5" fill={DARK} />
      <circle cx="35" cy="22" r="2.5" fill={DARK} />
      {/* 嘴 - 思考状微抿 */}
      <line x1="24" y1="30" x2="32" y2="30" stroke={DARK} strokeWidth="1.5" strokeLinecap="round" />
      {/* 身体 */}
      <path d="M12 40 Q28 38 44 40 L48 80 L40 80 L38 60 L32 80 L20 80 L18 62 Z" fill={MAIN} />
      {/* 手托下巴 */}
      <path d="M12 45 L2 60 L6 64 L16 50 Z" fill={SKIN} />
      <path d="M44 45 L54 60 L50 64 L40 50 Z" fill={SKIN} />
    </g>
    {/* 散落的想法小点 */}
    <circle cx="180" cy="30" r="4" fill={LIGHT} />
    <circle cx="200" cy="50" r="3" fill={LIGHT} opacity="0.7" />
    <circle cx="50" cy="120" r="5" fill={LIGHT} opacity="0.6" />
    <circle cx="350" cy="115" r="6" fill={LIGHT} opacity="0.5" />
  </svg>
);

export const Illust_conners = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="conners-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#conners-bg)" />
    {/* 运动轨迹 */}
    <path d="M30 120 Q80 50 160 70 Q240 90 310 40"
      stroke={LIGHT} strokeWidth="3" fill="none" strokeDasharray="8 6" strokeLinecap="round" opacity="0.8" />
    {/* 奔跑的小孩 */}
    <g transform="translate(165, 30)">
      {/* 头 */}
      <circle cx="22" cy="16" r="14" fill={SKIN} />
      {/* 头发 - 被风吹起 */}
      <path d="M8 10 Q22 -6 36 10 Q34 4 30 2 Q22 -6 14 2 Q10 4 8 10" fill={DARK} />
      <path d="M36 8 Q42 6 44 10" stroke={DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* 眼睛 */}
      <circle cx="17" cy="16" r="2" fill={DARK} />
      <circle cx="27" cy="16" r="2" fill={DARK} />
      {/* 开心的嘴 */}
      <path d="M17 22 Q22 27 27 22" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 身体 - 前倾 */}
      <path d="M10 30 Q22 28 34 30 L38 55 L32 58 L28 45 L24 58 L16 55 L12 42 Z" fill={MAIN} />
      {/* 手臂 - 前摆 */}
      <path d="M30 32 L48 25 L46 30 L32 38 Z" fill={MAIN} />
      {/* 手臂 - 后摆 */}
      <path d="M14 32 L-2 28 L0 33 L16 38 Z" fill={MAIN} />
      {/* 腿 - 前迈 */}
      <path d="M28 55 L42 72 L38 76 L26 62 Z" fill={DARK} />
      {/* 腿 - 后蹬 */}
      <path d="M16 55 L2 70 L6 74 L18 62 Z" fill={DARK} />
    </g>
    {/* 能量符号 */}
    <g fill={MAIN} opacity="0.7">
      <polygon points="70,60 73,68 81,68 74,74 77,82 70,77 63,82 66,74 59,68 67,68" />
      <polygon points="320,90 323,96 329,96 324,100 327,106 320,102 313,106 316,100 311,96 317,96" />
    </g>
    {/* 速度线 */}
    <g stroke={LIGHT} strokeWidth="2" strokeLinecap="round" opacity="0.6">
      <line x1="40" y1="80" x2="70" y2="80" />
      <line x1="45" y1="95" x2="75" y2="95" />
      <line x1="320" y1="50" x2="350" y2="50" />
      <line x1="310" y1="65" x2="340" y2="65" />
    </g>
    {/* 装饰 */}
    <circle cx="370" cy="30" r="5" fill={LIGHT} opacity="0.6" />
    <circle cx="30" cy="125" r="4" fill={LIGHT} opacity="0.5" />
  </svg>
);

export const Illust_cdi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="cdi-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#cdi-bg)" />
    {/* 乌云 */}
    <g transform="translate(120, 10)">
      <ellipse cx="50" cy="28" rx="40" ry="18" fill={MAIN} opacity="0.7" />
      <ellipse cx="80" cy="32" rx="30" ry="15" fill={DARK} opacity="0.6" />
      <ellipse cx="25" cy="35" rx="24" ry="12" fill={DARK} opacity="0.5" />
    </g>
    {/* 雨滴 */}
    <g fill={LIGHT}>
      <ellipse cx="110" cy="60" rx="2.5" ry="5" />
      <ellipse cx="140" cy="65" rx="2.5" ry="5" />
      <ellipse cx="170" cy="62" rx="2.5" ry="5" />
      <ellipse cx="200" cy="68" rx="2.5" ry="5" />
      <ellipse cx="230" cy="63" rx="2.5" ry="5" />
      <ellipse cx="260" cy="66" rx="2.5" ry="5" />
      <ellipse cx="290" cy="60" rx="2.5" ry="5" />
    </g>
    {/* 低头难过的小朋友 */}
    <g transform="translate(170, 65)">
      {/* 身体 - 蹲着 */}
      <path d="M10 30 Q25 28 40 30 L45 58 L40 65 L30 60 L25 68 L18 60 L10 65 Z" fill={MAIN} />
      {/* 头 - 低着 */}
      <circle cx="25" cy="18" r="14" fill={SKIN} />
      {/* 头发 */}
      <path d="M11 12 Q25 -2 39 12 Q37 6 32 4 Q25 -2 18 4 Q13 6 11 12" fill={DARK} />
      {/* 眼睛 - 闭眼难过 */}
      <path d="M18 20 Q20 18 22 20" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M28 20 Q30 18 32 20" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 难过的嘴 */}
      <path d="M20 26 Q25 22 30 26" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 眼泪 */}
      <ellipse cx="21" cy="23" rx="1.5" ry="3" fill={LIGHT} />
      {/* 手臂抱膝 */}
      <path d="M12 32 L0 45 L4 48 L16 38 Z" fill={MAIN} />
      <path d="M38 32 L50 45 L46 48 L34 38 Z" fill={MAIN} />
    </g>
    {/* 地面 */}
    <rect x="0" y="138" width="400" height="12" fill={LIGHT} opacity="0.4" />
    {/* 水坑 */}
    <ellipse cx="80" cy="140" rx="35" ry="4" fill={MAIN} opacity="0.3" />
    <ellipse cx="310" cy="140" rx="45" ry="5" fill={MAIN} opacity="0.3" />
  </svg>
);

export const Illust_scared = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="scared-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#scared-bg)" />
    {/* 怪物影子 */}
    <g transform="translate(240, 25)" opacity="0.6">
      {/* 影子主体 */}
      <path d="M30 100 Q50 20 70 100 L85 110 Q70 115 50 115 Q30 115 15 110 Z" fill={DARK} />
      {/* 尖角 */}
      <polygon points="40,25 45,5 50,25" fill={DARK} />
      <polygon points="55,20 62,0 68,20" fill={DARK} />
      {/* 怪物眼睛 */}
      <circle cx="45" cy="50" r="5" fill={VLIGHT} />
      <circle cx="60" cy="50" r="5" fill={VLIGHT} />
      <circle cx="45" cy="50" r="2.5" fill={DARK} />
      <circle cx="60" cy="50" r="2.5" fill={DARK} />
      {/* 尖牙嘴巴 */}
      <path d="M42 70 L48 65 L52 72 L56 66 L60 70 L58 75 L44 75 Z" fill={VLIGHT} />
    </g>
    {/* 害怕的小朋友 */}
    <g transform="translate(80, 45)">
      {/* 头 */}
      <circle cx="25" cy="22" r="17" fill={SKIN} />
      {/* 头发 - 炸毛 */}
      <path d="M8 15 Q25 -8 42 15" fill={DARK} />
      <path d="M12 10 L10 0 M20 6 L18 -4 M28 6 L30 -4 M38 10 L40 0" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      {/* 睁大的眼睛 */}
      <circle cx="18" cy="22" r="4" fill="white" />
      <circle cx="32" cy="22" r="4" fill="white" />
      <circle cx="18" cy="22" r="2" fill={DARK} />
      <circle cx="32" cy="22" r="2" fill={DARK} />
      {/* 张开的嘴 */}
      <ellipse cx="25" cy="32" rx="4" ry="5" fill={DARK} />
      {/* 身体 */}
      <path d="M10 39 Q25 37 40 39 L44 75 L36 75 L34 56 L30 75 L20 75 L16 58 Z" fill={MAIN} />
      {/* 举起的手臂（害怕） */}
      <path d="M10 42 L-5 22 L0 18 L14 36 Z" fill={MAIN} />
      <path d="M40 42 L55 22 L50 18 L36 36 Z" fill={MAIN} />
      {/* 手 */}
      <circle cx="-3" cy="20" r="5" fill={SKIN} />
      <circle cx="53" cy="20" r="5" fill={SKIN} />
    </g>
    {/* 紧张符号 */}
    <g transform="translate(150, 30)">
      <path d="M0 0 L8 -5 L6 3 Z" fill={DARK} />
      <path d="M15 5 L23 0 L21 8 Z" fill={MAIN} />
    </g>
    {/* 装饰 */}
    <circle cx="30" cy="120" r="5" fill={LIGHT} opacity="0.5" />
    <circle cx="370" cy="125" r="4" fill={LIGHT} opacity="0.5" />
  </svg>
);

export const Illust_rutter = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="rutter-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#rutter-bg)" />
    {/* 中心儿童 */}
    <g transform="translate(175, 55)">
      {/* 头 */}
      <circle cx="25" cy="18" r="15" fill={SKIN} />
      <path d="M10 12 Q25 -4 40 12 Q38 6 32 4 Q25 -4 18 4 Q12 6 10 12" fill={DARK} />
      <circle cx="20" cy="18" r="2" fill={DARK} />
      <circle cx="30" cy="18" r="2" fill={DARK} />
      <path d="M20 24 Q25 27 30 24" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 身体 */}
      <path d="M10 33 Q25 31 40 33 L44 70 L36 70 L34 52 L30 70 L20 70 L16 54 Z" fill={MAIN} />
    </g>
    {/* 学习图标 - 书本（左上） */}
    <g transform="translate(50, 25)">
      <rect x="0" y="0" width="45" height="35" rx="3" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      <line x1="22" y1="0" x2="22" y2="35" stroke={MAIN} strokeWidth="1.5" />
      <line x1="6" y1="10" x2="18" y2="10" stroke={LIGHT} strokeWidth="2" />
      <line x1="6" y1="18" x2="18" y2="18" stroke={LIGHT} strokeWidth="2" />
      <line x1="26" y1="10" x2="38" y2="10" stroke={LIGHT} strokeWidth="2" />
      <line x1="26" y1="18" x2="38" y2="18" stroke={LIGHT} strokeWidth="2" />
    </g>
    {/* 社交图标 - 对话气泡（右上） */}
    <g transform="translate(300, 20)">
      <rect x="0" y="0" width="50" height="32" rx="8" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      <polygon points="15,32 25,32 20,42" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      <circle cx="15" cy="16" r="3" fill={LIGHT} />
      <circle cx="28" cy="16" r="3" fill={LIGHT} />
      <circle cx="41" cy="16" r="3" fill={LIGHT} />
    </g>
    {/* 情绪图标 - 心形（左下） */}
    <g transform="translate(55, 90)">
      <path d="M20 22 C20 10 8 6 8 14 C8 20 20 28 20 28 C20 28 32 20 32 14 C32 6 20 10 20 22Z"
        fill={MAIN} />
      <path d="M20 19 C20 12 13 9 13 13 C13 17 20 22 20 22 C20 22 27 17 27 13 C27 9 20 12 20 19Z"
        fill={VLIGHT} />
    </g>
    {/* 行为图标 - 星星（右下） */}
    <g transform="translate(310, 95)">
      <polygon points="20,0 24,14 38,14 27,22 31,36 20,27 9,36 13,22 2,14 16,14" fill={MAIN} />
    </g>
    {/* 连接线 */}
    <g stroke={LIGHT} strokeWidth="2" strokeDasharray="5 4" fill="none" opacity="0.7">
      <path d="M95 42 Q140 55 180 65" />
      <path d="M300 36 Q250 55 210 65" />
      <path d="M75 102 Q130 95 175 85" />
      <path d="M310 110 Q260 100 220 90" />
    </g>
  </svg>
);

export const Illust_sei = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sei-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sei-bg)" />
    {/* 奖杯 */}
    <g transform="translate(260, 20)">
      {/* 光芒 */}
      <g stroke={LIGHT} strokeWidth="3" strokeLinecap="round" opacity="0.7">
        <line x1="35" y1="-8" x2="35" y2="2" />
        <line x1="5" y1="5" x2="12" y2="12" />
        <line x1="65" y1="5" x2="58" y2="12" />
        <line x1="-2" y1="28" x2="6" y2="30" />
        <line x1="72" y1="28" x2="64" y2="30" />
      </g>
      {/* 奖杯杯身 */}
      <path d="M15 15 L15 45 Q15 65 35 70 Q55 65 55 45 L55 15 Z" fill={MAIN} />
      {/* 杯口 */}
      <ellipse cx="35" cy="15" rx="20" ry="6" fill={DARK} />
      <ellipse cx="35" cy="15" rx="16" ry="4" fill={LIGHT} />
      {/* 左侧把手 */}
      <path d="M15 22 Q2 22 2 35 Q2 48 15 48" stroke={MAIN} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* 右侧把手 */}
      <path d="M55 22 Q68 22 68 35 Q68 48 55 48" stroke={MAIN} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* 底座 */}
      <rect x="22" y="70" width="26" height="6" rx="1" fill={DARK} />
      <rect x="18" y="76" width="34" height="8" rx="2" fill={MAIN} />
      <rect x="14" y="84" width="42" height="6" rx="2" fill={DARK} />
      {/* 星星装饰 */}
      <polygon points="35,28 37,34 43,34 38,38 40,44 35,40 30,44 32,38 27,34 33,34" fill="white" opacity="0.8" />
    </g>
    {/* 自信姿态的儿童 */}
    <g transform="translate(100, 30)">
      {/* 头 */}
      <circle cx="28" cy="22" r="16" fill={SKIN} />
      {/* 头发 */}
      <path d="M12 16 Q28 -2 44 16 Q42 8 36 6 Q28 -2 20 6 Q14 8 12 16" fill={DARK} />
      {/* 自信的眼睛 */}
      <path d="M20 22 Q22 20 24 22" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M32 22 Q34 20 36 22" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 开心的笑 */}
      <path d="M20 28 Q28 36 36 28" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 身体 - 挺胸 */}
      <path d="M12 38 Q28 36 44 38 L48 82 L40 82 L38 60 L32 82 L22 82 L18 60 Z" fill={MAIN} />
      {/* 叉腰的手臂 */}
      <path d="M12 42 L0 52 L4 56 L16 46 Z" fill={MAIN} />
      <path d="M44 42 L56 52 L52 56 L40 46 Z" fill={MAIN} />
      {/* 手 */}
      <circle cx="-2" cy="54" r="5" fill={SKIN} />
      <circle cx="58" cy="54" r="5" fill={SKIN} />
    </g>
    {/* 小星星装饰 */}
    <polygon points="60,30 62,36 68,36 63,40 65,46 60,42 55,46 57,40 52,36 58,36" fill={MAIN} opacity="0.6" />
    <polygon points="360,110 362,115 368,115 363,118 365,124 360,121 355,124 357,118 352,115 358,115" fill={LIGHT} />
    <circle cx="40" cy="120" r="4" fill={LIGHT} opacity="0.6" />
  </svg>
);

export const Illust_ippa = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ippa-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ippa-bg)" />
    {/* 上方爱心/纽带弧线 */}
    <g stroke={LIGHT} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7">
      <path d="M60 25 Q200 -10 340 25" />
    </g>
    <g stroke={MAIN} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5">
      <path d="M80 25 Q200 0 320 25" />
    </g>
    {/* 家长（大人） */}
    <g transform="translate(110, 35)">
      {/* 头 */}
      <circle cx="25" cy="20" r="17" fill={SKIN} />
      {/* 头发 */}
      <path d="M8 14 Q25 -4 42 14 Q40 8 34 6 Q25 -4 16 6 Q10 8 8 14" fill={DARK} />
      {/* 眼睛 */}
      <circle cx="19" cy="20" r="2.5" fill={DARK} />
      <circle cx="31" cy="20" r="2.5" fill={DARK} />
      {/* 微笑 */}
      <path d="M19 26 Q25 31 31 26" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 身体 */}
      <path d="M8 37 Q25 35 42 37 L48 85 L38 85 L36 60 L30 85 L20 85 L18 60 Z" fill={DARK} />
      {/* 左手（拉孩子的手） */}
      <path d="M42 40 L58 50 L54 56 L40 48 Z" fill={DARK} />
      {/* 右手 */}
      <path d="M8 40 L-4 52 L0 58 L12 46 Z" fill={DARK} />
      {/* 手 */}
      <circle cx="-5" cy="55" r="5" fill={SKIN} />
    </g>
    {/* 孩子 */}
    <g transform="translate(210, 55)">
      {/* 头 */}
      <circle cx="22" cy="16" r="14" fill={SKIN} />
      {/* 头发 */}
      <path d="M8 10 Q22 -4 36 10 Q34 4 28 2 Q22 -4 16 2 Q10 4 8 10" fill={MAIN} />
      {/* 眼睛 */}
      <circle cx="17" cy="16" r="2" fill={DARK} />
      <circle cx="27" cy="16" r="2" fill={DARK} />
      {/* 微笑 */}
      <path d="M17 22 Q22 26 27 22" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 身体 */}
      <path d="M8 30 Q22 28 36 30 L40 68 L32 68 L30 48 L26 68 L18 68 L14 50 Z" fill={MAIN} />
      {/* 右手（拉家长的手） */}
      <path d="M8 33 L-8 40 L-6 46 L10 38 Z" fill={MAIN} />
      {/* 左手 */}
      <path d="M36 33 L48 42 L44 48 L32 40 Z" fill={MAIN} />
      {/* 手 */}
      <circle cx="48" cy="45" r="4.5" fill={SKIN} />
    </g>
    {/* 手拉手的连接处 - 小手 */}
    <g transform="translate(168, 90)">
      <ellipse cx="6" cy="3" rx="10" ry="5" fill={SKIN} stroke={DARK} strokeWidth="1" />
    </g>
    {/* 爱心装饰 */}
    <g transform="translate(185, 25)">
      <path d="M15 16 C15 8 8 5 8 10 C8 14 15 20 15 20 C15 20 22 14 22 10 C22 5 15 8 15 16Z"
        fill={MAIN} opacity="0.6" />
    </g>
    {/* 地面 */}
    <ellipse cx="200" cy="135" rx="180" ry="8" fill={LIGHT} opacity="0.4" />
    {/* 装饰 */}
    <circle cx="40" cy="120" r="5" fill={LIGHT} opacity="0.5" />
    <circle cx="360" cy="115" r="6" fill={LIGHT} opacity="0.5" />
  </svg>
);
