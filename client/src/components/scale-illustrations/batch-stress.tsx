import React from 'react';

const MAIN = '#3b82f6';
const DARK = '#1e40af';
const LIGHT = '#93c5fd';
const VLIGHT = '#dbeafe';
const SKIN = '#fcd9c4';

export const Illust_pcl5 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="pcl5-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#pcl5-bg)" />
    {/* 破碎的盾牌 */}
    <g transform="translate(140, 15)">
      {/* 盾牌外轮廓 */}
      <path d="M55 5 L105 20 L105 70 Q105 105 55 120 Q5 105 5 70 L5 20 Z"
        fill={DARK} />
      {/* 盾牌内层面 */}
      <path d="M55 15 L92 26 L92 68 Q92 92 55 105 Q18 92 18 68 L18 26 Z"
        fill={MAIN} />
      {/* 盾牌高光 */}
      <path d="M28 35 L28 70" stroke={LIGHT} strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
      {/* 主裂纹 */}
      <path d="M55 22 L48 42 L60 55 L50 72 L62 88 L52 102"
        stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      {/* 裂纹分支 */}
      <path d="M48 42 L35 50" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M60 55 L75 60" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M50 72 L38 80" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M62 88 L72 92" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
    </g>
    {/* 左侧压力波形 */}
    <g transform="translate(40, 65)" stroke={MAIN} strokeWidth="2.5" fill="none" strokeLinecap="round">
      <path d="M0 15 Q10 -5 20 15 Q30 35 40 15 Q50 -5 60 15" />
      <path d="M0 15 Q10 35 20 15 Q30 -5 40 15 Q50 35 60 15" opacity="0.6" />
    </g>
    {/* 右侧压力波形 */}
    <g transform="translate(300, 65)" stroke={LIGHT} strokeWidth="2.5" fill="none" strokeLinecap="round">
      <path d="M0 15 Q10 -5 20 15 Q30 35 40 15 Q50 -5 60 15" />
      <path d="M0 15 Q10 35 20 15 Q30 -5 40 15 Q50 35 60 15" opacity="0.6" />
    </g>
    {/* 碎片装饰 */}
    <polygon points="80,40 88,45 82,52 76,48" fill={LIGHT} opacity="0.7" />
    <polygon points="315,55 322,58 318,66 312,62" fill={LIGHT} opacity="0.6" />
    <polygon points="90,100 95,105 88,110 84,104" fill={MAIN} opacity="0.5" />
    <polygon points="305,105 312,110 306,115 300,110" fill={MAIN} opacity="0.5" />
    {/* 装饰圆点 */}
    <circle cx="30" cy="30" r="5" fill={LIGHT} opacity="0.5" />
    <circle cx="370" cy="35" r="4" fill={LIGHT} opacity="0.5" />
    <circle cx="350" cy="120" r="6" fill={LIGHT} opacity="0.4" />
  </svg>
);

export const Illust_ctq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ctq-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ctq-bg)" />
    {/* 破碎的房子 */}
    <g transform="translate(140, 25)">
      {/* 屋顶 */}
      <polygon points="55,0 110,32 0,32" fill={DARK} />
      {/* 屋顶裂缝 */}
      <path d="M55 5 L50 18 L58 25 L52 30" stroke={VLIGHT} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
      {/* 房身 */}
      <rect x="10" y="32" width="90" height="70" fill={MAIN} />
      {/* 门 */}
      <rect x="42" y="58" width="25" height="44" rx="2" fill={DARK} />
      {/* 门把手 */}
      <circle cx="60" cy="80" r="2" fill={VLIGHT} />
      {/* 窗户 */}
      <rect x="20" y="45" width="18" height="18" rx="2" fill={VLIGHT} stroke={DARK} strokeWidth="1.5" />
      <line x1="29" y1="45" x2="29" y2="63" stroke={DARK} strokeWidth="1.5" />
      <line x1="20" y1="54" x2="38" y2="54" stroke={DARK} strokeWidth="1.5" />
      <rect x="72" y="45" width="18" height="18" rx="2" fill={VLIGHT} stroke={DARK} strokeWidth="1.5" />
      <line x1="81" y1="45" x2="81" y2="63" stroke={DARK} strokeWidth="1.5" />
      <line x1="72" y1="54" x2="90" y2="54" stroke={DARK} strokeWidth="1.5" />
      {/* 墙身裂缝 */}
      <path d="M75 40 L70 55 L78 70 L72 88 L80 100"
        stroke={VLIGHT} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M70 55 L60 62" stroke={VLIGHT} strokeWidth="1.5" fill="none" opacity="0.7" />
      <path d="M78 70 L88 75" stroke={VLIGHT} strokeWidth="1.5" fill="none" opacity="0.7" />
      {/* 地基 */}
      <rect x="5" y="102" width="100" height="8" rx="2" fill={DARK} opacity="0.7" />
    </g>
    {/* 乌云 */}
    <g transform="translate(30, 15)" opacity="0.6">
      <ellipse cx="35" cy="20" rx="28" ry="12" fill={DARK} />
      <ellipse cx="55" cy="25" rx="20" ry="10" fill={MAIN} />
    </g>
    <g transform="translate(290, 10)" opacity="0.5">
      <ellipse cx="40" cy="20" rx="30" ry="13" fill={DARK} />
      <ellipse cx="65" cy="26" rx="22" ry="10" fill={MAIN} />
    </g>
    {/* 地面阴影 */}
    <ellipse cx="200" cy="138" rx="90" ry="7" fill={DARK} opacity="0.2" />
    {/* 飘落的碎片 */}
    <polygon points="50,90 55,95 50,100 45,95" fill={LIGHT} opacity="0.6" />
    <polygon points="350,85 355,90 350,95 345,90" fill={LIGHT} opacity="0.6" />
    <circle cx="80" cy="120" r="4" fill={LIGHT} opacity="0.5" />
    <circle cx="320" cy="125" r="5" fill={LIGHT} opacity="0.4" />
  </svg>
);

export const Illust_pss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="pss-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#pss-bg)" />
    {/* 重物（巨石/铁块） */}
    <g transform="translate(130, 15)">
      {/* 重物主体 */}
      <path d="M10 45 L20 15 Q70 0 120 15 L130 45 Q135 60 120 65 L20 65 Q5 60 10 45Z"
        fill={DARK} />
      {/* 重物高光 */}
      <path d="M25 25 Q70 12 115 25" stroke={MAIN} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
      {/* 纹理线条 */}
      <line x1="30" y1="40" x2="55" y2="40" stroke={MAIN} strokeWidth="2" opacity="0.5" />
      <line x1="70" y1="45" x2="100" y2="45" stroke={MAIN} strokeWidth="2" opacity="0.5" />
      <line x1="45" y1="55" x2="75" y2="55" stroke={MAIN} strokeWidth="2" opacity="0.5" />
    </g>
    {/* 被压的人 */}
    <g transform="translate(155, 65)">
      {/* 头 */}
      <circle cx="45" cy="15" r="14" fill={SKIN} />
      {/* 头发 */}
      <path d="M31 9 Q45 -5 59 9 Q57 3 52 2 Q45 -5 38 2 Q33 3 31 9" fill={DARK} />
      {/* 紧闭的眼（用力） */}
      <path d="M38 15 L44 15" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      <path d="M46 15 L52 15" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      {/* 咬紧的嘴 */}
      <path d="M40 22 Q45 20 50 22" stroke={DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* 身体 - 弯着腰扛重物 */}
      <path d="M15 30 Q45 27 75 30 L80 55 L72 58 L65 45 L55 58 L40 58 L30 48 L22 58 Z" fill={MAIN} />
      {/* 手臂支撑 */}
      <path d="M15 32 L5 50 L2 55 L15 38 Z" fill={MAIN} />
      <path d="M75 32 L85 50 L82 55 L70 38 Z" fill={MAIN} />
      {/* 汗珠 */}
      <ellipse cx="32" cy="8" rx="2.5" ry="4" fill={LIGHT} />
      <ellipse cx="58" cy="5" rx="2" ry="3.5" fill={LIGHT} />
    </g>
    {/* 压力刻度/指示器 */}
    <g transform="translate(20, 85)">
      {/* 刻度条 */}
      <rect x="0" y="0" width="80" height="12" rx="6" fill={VLIGHT} stroke={MAIN} strokeWidth="1.5" />
      <rect x="0" y="0" width="65" height="12" rx="6" fill={MAIN} />
      {/* 刻度线 */}
      <line x1="20" y1="0" x2="20" y2="12" stroke="white" strokeWidth="1" opacity="0.5" />
      <line x1="40" y1="0" x2="40" y2="12" stroke="white" strokeWidth="1" opacity="0.5" />
      <line x1="60" y1="0" x2="60" y2="12" stroke="white" strokeWidth="1" opacity="0.5" />
    </g>
    {/* 向下的压力箭头 */}
    <g transform="translate(320, 60)" fill={DARK} opacity="0.7">
      <path d="M15 0 L15 25 L25 25 L10 45 L-5 25 L5 25 L5 0 Z" />
    </g>
    {/* 装饰 */}
    <circle cx="370" cy="120" r="5" fill={LIGHT} opacity="0.5" />
    <circle cx="30" cy="40" r="4" fill={LIGHT} opacity="0.4" />
  </svg>
);

export const Illust_iesr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="iesr-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#iesr-bg)" />
    {/* 破碎的记忆画面 - 碎片1 */}
    <g transform="translate(50, 25)">
      <polygon points="0,0 45,0 50,40 5,50" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 画面内容 - 简单场景 */}
      <rect x="10" y="10" width="20" height="20" fill={LIGHT} />
      <circle cx="35" cy="20" r="8" fill={LIGHT} />
    </g>
    {/* 碎片2 */}
    <g transform="translate(170, 15)">
      <polygon points="5,0 55,5 60,50 0,45" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 画面内容 */}
      <path d="M15 30 Q30 10 45 30" stroke={DARK} strokeWidth="2" fill="none" />
      <circle cx="30" cy="20" r="5" fill={MAIN} />
    </g>
    {/* 碎片3 */}
    <g transform="translate(290, 20)">
      <polygon points="0,5 50,0 55,45 5,50" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 画面内容 */}
      <rect x="15" y="15" width="25" height="25" rx="2" fill={LIGHT} />
      <line x1="15" y1="25" x2="40" y2="25" stroke={MAIN} strokeWidth="2" />
    </g>
    {/* 下方碎片4 */}
    <g transform="translate(80, 85)">
      <polygon points="5,0 45,5 40,40 0,35" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      <circle cx="22" cy="18" r="10" fill={LIGHT} />
      <path d="M18 16 Q22 22 26 16" stroke={DARK} strokeWidth="1.5" fill="none" />
    </g>
    {/* 下方碎片5 */}
    <g transform="translate(280, 80)">
      <polygon points="0,5 45,0 50,38 5,42" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      <path d="M10 25 L40 10" stroke={DARK} strokeWidth="2" />
      <path d="M15 30 L42 18" stroke={LIGHT} strokeWidth="2" />
    </g>
    {/* 闪回光线效果 */}
    <g stroke={LIGHT} strokeWidth="2" strokeLinecap="round" opacity="0.6">
      <line x1="200" y1="60" x2="150" y2="55" />
      <line x1="200" y1="65" x2="250" y2="58" />
      <line x1="200" y1="70" x2="160" y2="90" />
      <line x1="200" y1="75" x2="240" y2="95" />
    </g>
    {/* 中心闪光 */}
    <circle cx="200" cy="70" r="15" fill="white" opacity="0.4" />
    <circle cx="200" cy="70" r="8" fill="white" opacity="0.6" />
    {/* 细小碎片 */}
    <polygon points="145,75 150,80 145,85 140,80" fill={LIGHT} opacity="0.7" />
    <polygon points="255,72 260,78 255,84 250,78" fill={LIGHT} opacity="0.7" />
    <circle cx="120" cy="70" r="3" fill={LIGHT} opacity="0.6" />
    <circle cx="280" cy="65" r="3" fill={LIGHT} opacity="0.6" />
  </svg>
);

export const Illust_les = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="les-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#les-bg)" />
    {/* 房子图标 */}
    <g transform="translate(25, 35)">
      <polygon points="22,0 44,22 0,22" fill={DARK} />
      <rect x="5" y="22" width="34" height="28" fill={MAIN} />
      <rect x="16" y="32" width="12" height="18" rx="1" fill={VLIGHT} />
      {/* 烟囱 */}
      <rect x="30" y="4" width="7" height="12" fill={DARK} />
    </g>
    {/* 公文包/工作 */}
    <g transform="translate(125, 45)">
      <rect x="0" y="8" width="42" height="30" rx="3" fill={DARK} />
      <path d="M12 8 L12 2 Q21 -2 30 2 L30 8" stroke={MAIN} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="16" y="18" width="10" height="3" rx="1.5" fill={VLIGHT} />
      {/* 锁扣 */}
      <rect x="19" y="8" width="4" height="5" fill={MAIN} />
    </g>
    {/* 家庭/人形 */}
    <g transform="translate(215, 30)">
      {/* 大人 */}
      <circle cx="18" cy="10" r="8" fill={SKIN} />
      <path d="M10 18 Q18 16 26 18 L28 40 L22 40 L21 30 L18 40 L14 40 L13 30 Z" fill={MAIN} />
      {/* 小孩 */}
      <circle cx="35" cy="18" r="6" fill={SKIN} />
      <path d="M29 24 Q35 22 41 24 L43 38 L39 38 L38 32 L35 38 L32 38 L31 32 Z" fill={LIGHT} />
    </g>
    {/* 健康十字 */}
    <g transform="translate(310, 45)">
      <circle cx="18" cy="18" r="20" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      <rect x="15" y="8" width="6" height="20" rx="2" fill={MAIN} />
      <rect x="8" y="15" width="20" height="6" rx="2" fill={MAIN} />
    </g>
    {/* 金钱 */}
    <g transform="translate(60, 95)">
      <circle cx="15" cy="15" r="14" fill={DARK} />
      <circle cx="15" cy="15" r="10" fill={MAIN} />
      <text x="15" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill={VLIGHT} fontFamily="sans-serif">$</text>
    </g>
    {/* 学校 */}
    <g transform="translate(165, 90)">
      <path d="M0 18 L20 5 L40 18 L40 35 L0 35 Z" fill={MAIN} />
      <rect x="15" y="22" width="10" height="13" fill={VLIGHT} />
      {/* 小旗子 */}
      <line x1="20" y1="5" x2="20" y2="-5" stroke={DARK} strokeWidth="2" />
      <polygon points="20,-5 28,-2 20,1" fill={DARK} />
    </g>
    {/* 心形/关系 */}
    <g transform="translate(280, 95)">
      <path d="M18 20 C18 10 8 6 8 12 C8 18 18 26 18 26 C18 26 28 18 28 12 C28 6 18 10 18 20Z"
        fill={MAIN} />
      <path d="M18 17 C18 11 12 8 12 12 C12 16 18 20 18 20 C18 20 24 16 24 12 C24 8 18 11 18 17Z"
        fill={VLIGHT} />
    </g>
    {/* 连接线 */}
    <g stroke={LIGHT} strokeWidth="2" strokeDasharray="5 4" fill="none" strokeLinecap="round" opacity="0.7">
      <path d="M65 50 Q95 60 125 55" />
      <path d="M167 55 Q185 45 215 40" />
      <path d="M260 45 Q280 50 310 50" />
      <path d="M75 65 Q100 80 165 92" />
      <path d="M205 70 Q240 85 280 95" />
      <path d="M100 105 Q150 110 165 108" />
      <path d="M205 110 Q240 105 280 105" />
    </g>
    {/* 装饰 */}
    <circle cx="370" cy="120" r="5" fill={LIGHT} opacity="0.5" />
    <circle cx="30" cy="130" r="4" fill={LIGHT} opacity="0.4" />
  </svg>
);

export const Illust_tcsq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="tcsq-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#tcsq-bg)" />
    {/* 中央盾牌 */}
    <g transform="translate(165, 25)">
      <path d="M35 5 L70 15 L70 50 Q70 75 35 85 Q0 75 0 50 L0 15 Z"
        fill={DARK} />
      <path d="M35 14 L60 22 L60 48 Q60 68 35 76 Q10 68 10 48 L10 22 Z"
        fill={MAIN} />
      {/* 盾牌上的十字 */}
      <rect x="31" y="28" width="8" height="30" rx="2" fill={VLIGHT} />
      <rect x="20" y="37" width="30" height="8" rx="2" fill={VLIGHT} />
      {/* 盾牌高光 */}
      <path d="M16 35 L16 60" stroke={LIGHT} strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round" />
    </g>
    {/* 工具1 - 左侧（呼吸/冥想） */}
    <g transform="translate(40, 50)">
      <circle cx="20" cy="20" r="22" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 呼吸波纹 */}
      <ellipse cx="20" cy="20" rx="12" ry="6" fill="none" stroke={MAIN} strokeWidth="2" />
      <ellipse cx="20" cy="20" rx="6" ry="3" fill={MAIN} />
    </g>
    {/* 工具2 - 右上（运动/跑步） */}
    <g transform="translate(290, 25)">
      <circle cx="22" cy="22" r="22" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 人形运动 */}
      <circle cx="22" cy="14" r="5" fill={MAIN} />
      <path d="M17 20 Q22 19 27 20 L29 32 L24 34 L22 28 L20 34 L15 32 Z" fill={MAIN} />
      <path d="M17 22 L10 18 L8 22 L14 25 Z" fill={MAIN} />
      <path d="M27 22 L34 18 L36 22 L30 25 Z" fill={MAIN} />
    </g>
    {/* 工具3 - 左下（社交/对话） */}
    <g transform="translate(45, 95)">
      <circle cx="20" cy="15" r="18" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 对话气泡 */}
      <ellipse cx="14" cy="14" rx="8" ry="5" fill={MAIN} />
      <polygon points="20,18 26,18 22,24" fill={MAIN} />
      <ellipse cx="24" cy="22" rx="5" ry="3" fill={LIGHT} />
    </g>
    {/* 工具4 - 右下（认知/大脑） */}
    <g transform="translate(295, 85)">
      <circle cx="22" cy="18" r="20" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 大脑简化 */}
      <path d="M12 18 Q12 10 22 10 Q32 10 32 18 Q34 22 30 24 Q28 28 22 26 Q16 28 14 24 Q10 22 12 18Z"
        fill={MAIN} />
      <path d="M22 12 L22 24" stroke={VLIGHT} strokeWidth="1.5" />
      <path d="M16 16 L20 18 M24 18 L28 16 M16 22 L20 20 M24 20 L28 22" stroke={VLIGHT} strokeWidth="1" />
    </g>
    {/* 连接线 */}
    <g stroke={LIGHT} strokeWidth="2" strokeDasharray="4 4" fill="none" opacity="0.6">
      <path d="M75 65 Q120 55 165 50" />
      <path d="M285 45 Q240 48 205 45" />
      <path d="M80 100 Q130 85 165 75" />
      <path d="M295 100 Q250 85 210 75" />
    </g>
    {/* 装饰星点 */}
    <circle cx="20" cy="30" r="4" fill={LIGHT} opacity="0.5" />
    <circle cx="380" cy="60" r="3" fill={LIGHT} opacity="0.5" />
    <circle cx="200" cy="130" r="5" fill={LIGHT} opacity="0.4" />
  </svg>
);

export const Illust_asrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="asrs-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#asrs-bg)" />
    {/* 中心分心的人 */}
    <g transform="translate(170, 55)">
      {/* 头 */}
      <circle cx="25" cy="20" r="16" fill={SKIN} />
      {/* 乱蓬蓬的头发 */}
      <path d="M9 14 Q25 -6 41 14 Q39 6 32 4 Q25 -6 18 4 Q11 6 9 14" fill={DARK} />
      <path d="M15 6 L12 -2 M22 3 L20 -5 M28 3 L30 -5 M35 6 L38 -2" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      {/* 困惑的眼睛 - 看向不同方向 */}
      <circle cx="18" cy="20" r="3" fill="white" />
      <circle cx="32" cy="20" r="3" fill="white" />
      <circle cx="19" cy="20" r="1.5" fill={DARK} />
      <circle cx="31" cy="19" r="1.5" fill={DARK} />
      {/* 微张的嘴 */}
      <ellipse cx="25" cy="28" rx="3" ry="2" fill={DARK} />
      {/* 身体 */}
      <path d="M10 36 Q25 34 40 36 L44 75 L36 75 L34 55 L28 75 L18 75 L16 58 Z" fill={MAIN} />
      {/* 慌乱的手臂 */}
      <path d="M10 38 L-8 28 L-5 24 L12 34 Z" fill={MAIN} />
      <path d="M40 38 L58 30 L55 26 L38 34 Z" fill={MAIN} />
      {/* 手 */}
      <circle cx="-8" cy="26" r="4.5" fill={SKIN} />
      <circle cx="58" cy="28" r="4.5" fill={SKIN} />
    </g>
    {/* 飞散的念头气泡 */}
    {/* 左上 - 念头1 */}
    <g transform="translate(30, 15)">
      <ellipse cx="25" cy="15" rx="24" ry="14" fill="white" stroke={MAIN} strokeWidth="2" />
      {/* 闪电符号 */}
      <polygon points="25,5 18,18 24,18 20,25 32,12 26,12 30,5" fill={MAIN} />
    </g>
    {/* 正上 - 念头2 */}
    <g transform="translate(175, 5)">
      <ellipse cx="25" cy="14" rx="20" ry="12" fill={VLIGHT} stroke={DARK} strokeWidth="2" />
      {/* 星星 */}
      <polygon points="25,4 27,12 35,12 29,17 31,25 25,20 19,25 21,17 15,12 23,12" fill={DARK} />
    </g>
    {/* 右上 - 念头3 */}
    <g transform="translate(305, 12)">
      <ellipse cx="28" cy="16" rx="26" ry="14" fill="white" stroke={MAIN} strokeWidth="2" />
      {/* 问号 */}
      <text x="28" y="21" textAnchor="middle" fontSize="18" fontWeight="bold" fill={MAIN} fontFamily="sans-serif">?</text>
    </g>
    {/* 右 - 念头4 */}
    <g transform="translate(330, 60)">
      <ellipse cx="20" cy="15" rx="18" ry="12" fill={VLIGHT} stroke={LIGHT} strokeWidth="2" />
      {/* 圆圈 - 循环 */}
      <path d="M20 10 A6 6 0 1 1 14 15" stroke={MAIN} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <polygon points="9,11 16,15 11,19" fill={MAIN} />
    </g>
    {/* 左下 - 念头5 */}
    <g transform="translate(35, 95)">
      <ellipse cx="22" cy="15" rx="20" ry="12" fill="white" stroke={LIGHT} strokeWidth="2" />
      {/* 列表点 */}
      <circle cx="14" cy="12" r="2.5" fill={MAIN} />
      <circle cx="14" cy="18" r="2.5" fill={LIGHT} />
      <rect x="20" y="10" width="14" height="3" rx="1.5" fill={MAIN} />
      <rect x="20" y="16" width="12" height="3" rx="1.5" fill={LIGHT} />
    </g>
    {/* 右下 - 念头6 */}
    <g transform="translate(300, 100)">
      <ellipse cx="22" cy="15" rx="22" ry="13" fill={VLIGHT} stroke={MAIN} strokeWidth="2" />
      {/* 心形分心 */}
      <path d="M22 16 C22 9 14 7 14 11 C14 15 22 20 22 20 C22 20 30 15 30 11 C30 7 22 9 22 16Z"
        fill={MAIN} />
    </g>
    {/* 连接线（虚线表示注意力分散） */}
    <g stroke={LIGHT} strokeWidth="1.5" strokeDasharray="3 3" fill="none" opacity="0.5">
      <path d="M95 30 Q140 45 175 60" />
      <path d="M210 20 Q200 45 195 65" />
      <path d="M305 30 Q260 45 225 65" />
      <path d="M330 70 Q270 70 220 72" />
      <path d="M95 105 Q140 90 180 80" />
      <path d="M300 108 Q260 95 220 85" />
    </g>
    {/* 装饰 */}
    <circle cx="20" cy="60" r="4" fill={LIGHT} opacity="0.5" />
    <circle cx="380" cy="40" r="3" fill={LIGHT} opacity="0.5" />
    <circle cx="200" cy="135" r="5" fill={LIGHT} opacity="0.4" />
  </svg>
);
