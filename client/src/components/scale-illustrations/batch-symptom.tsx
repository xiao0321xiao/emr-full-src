import React from 'react';

/* 专项症状类插画 - 精美蓝色扁平风格
 * 背景渐变: #e6f0ff → #cfe0ff
 * 主色: #3b82f6, 深色: #1e40af, 浅色: #93c5fd, 极浅: #dbeafe
 * 肤色: #fcd9c4
 * viewBox: 0 0 400 150
 */

export const Illust_adl = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="adl-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#adl-bg)" />
    {/* 洗漱杯+牙刷 */}
    <g transform="translate(35, 35)">
      {/* 杯子 */}
      <path d="M8 8 L12 52 Q12 60 22 60 L38 60 Q48 60 48 52 L52 8 Z" fill="#3b82f6" />
      <ellipse cx="30" cy="8" rx="22" ry="5" fill="#1e40af" />
      <rect x="14" y="22" width="32" height="4" rx="2" fill="#dbeafe" />
      <rect x="14" y="32" width="26" height="4" rx="2" fill="#dbeafe" />
      {/* 牙刷 */}
      <rect x="26" y="-18" width="6" height="30" rx="2" fill="#1e40af" />
      <rect x="22" y="-22" width="14" height="6" rx="2" fill="#93c5fd" />
    </g>
    {/* 衣服 */}
    <g transform="translate(125, 40)">
      <path d="M28 0 L0 18 L10 28 L10 55 L46 55 L46 28 L56 18 Z" fill="#1e40af" />
      <rect x="20" y="10" width="16" height="10" rx="4" fill="#dbeafe" />
      <rect x="16" y="34" width="24" height="5" rx="2" fill="#93c5fd" />
    </g>
    {/* 餐具：盘子+刀叉 */}
    <g transform="translate(220, 35)">
      {/* 盘子 */}
      <ellipse cx="40" cy="60" rx="35" ry="9" fill="#1e40af" />
      <ellipse cx="40" cy="56" rx="28" ry="7" fill="#3b82f6" />
      <ellipse cx="40" cy="54" rx="20" ry="4" fill="#dbeafe" />
      {/* 叉子 */}
      <rect x="2" y="8" width="3" height="42" rx="1" fill="#1e40af" />
      <rect x="-2" y="4" width="3" height="8" rx="1" fill="#1e40af" />
      <rect x="2" y="4" width="3" height="8" rx="1" fill="#1e40af" />
      <rect x="6" y="4" width="3" height="8" rx="1" fill="#1e40af" />
      {/* 勺子 */}
      <rect x="75" y="12" width="3" height="38" rx="1" fill="#1e40af" />
      <ellipse cx="76.5" cy="10" rx="7" ry="9" fill="#1e40af" />
    </g>
    {/* 小房子 */}
    <g transform="translate(315, 42)">
      <rect x="8" y="28" width="54" height="38" fill="#3b82f6" rx="2" />
      <polygon points="35,0 0,30 70,30" fill="#1e40af" />
      <rect x="26" y="44" width="18" height="22" fill="#dbeafe" rx="1" />
      <rect x="46" y="36" width="10" height="12" fill="#dbeafe" rx="1" />
    </g>
    {/* 装饰圆点 */}
    <circle cx="30" cy="128" r="4" fill="#3b82f6" opacity="0.6" />
    <circle cx="95" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="130" r="4" fill="#3b82f6" opacity="0.6" />
    <circle cx="300" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="128" r="4" fill="#3b82f6" opacity="0.6" />
  </svg>
);

export const Illust_tess = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="tess-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#tess-bg)" />
    {/* 药瓶 */}
    <g transform="translate(65, 22)">
      {/* 瓶盖 */}
      <rect x="20" y="0" width="30" height="16" rx="3" fill="#1e40af" />
      <rect x="24" y="4" width="22" height="8" rx="2" fill="#3b82f6" />
      {/* 瓶身 */}
      <rect x="12" y="16" width="46" height="70" rx="5" fill="#3b82f6" />
      <rect x="12" y="16" width="46" height="22" rx="5" fill="#1e40af" />
      {/* 标签 */}
      <rect x="18" y="42" width="34" height="34" rx="3" fill="#fff" />
      <rect x="22" y="48" width="26" height="4" rx="1" fill="#3b82f6" />
      <rect x="22" y="56" width="22" height="4" rx="1" fill="#93c5fd" />
      <rect x="22" y="64" width="26" height="4" rx="1" fill="#93c5fd" />
    </g>
    {/* 警示三角 */}
    <g transform="translate(185, 30)">
      <polygon points="35,0 70,60 0,60" fill="#3b82f6" />
      <rect x="31" y="18" width="8" height="25" rx="2" fill="#fff" />
      <circle cx="35" cy="50" r="3.5" fill="#fff" />
      {/* 外发光圆环 */}
      <circle cx="35" cy="30" r="40" fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="5 4" opacity="0.7" />
    </g>
    {/* 波浪线表示副反应 */}
    <g transform="translate(290, 35)" fill="none" stroke="#1e40af" strokeLinecap="round">
      <path d="M0 15 Q12 5 24 15 T48 15" strokeWidth="3" />
      <path d="M0 30 Q12 20 24 30 T48 30" strokeWidth="2.5" />
      <path d="M0 45 Q12 35 24 45 T48 45" strokeWidth="2" />
    </g>
    {/* 散落药片 */}
    <g transform="translate(295, 80)">
      <ellipse cx="10" cy="12" rx="12" ry="7" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <line x1="-2" y1="12" x2="22" y2="12" stroke="#1e40af" strokeWidth="1.5" />
      <ellipse cx="42" cy="22" rx="12" ry="7" fill="#3b82f6" />
      <ellipse cx="25" cy="45" rx="13" ry="8" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <line x1="12" y1="45" x2="38" y2="45" stroke="#1e40af" strokeWidth="1.5" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="130" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="160" cy="128" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="280" cy="130" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="128" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_psqi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="psqi-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#psqi-bg)" />
    {/* 月亮 */}
    <g transform="translate(60, 20)">
      <circle cx="40" cy="40" r="35" fill="#1e40af" />
      <circle cx="52" cy="32" r="30" fill="#cfe0ff" />
      {/* 月亮纹理 */}
      <circle cx="32" cy="38" r="5" fill="#3b82f6" opacity="0.4" />
      <circle cx="26" cy="55" r="3" fill="#3b82f6" opacity="0.4" />
      <circle cx="38" cy="52" r="2" fill="#3b82f6" opacity="0.4" />
    </g>
    {/* 星星 */}
    <g fill="#1e40af">
      <path d="M170 28 L172.5 35 L180 35 L174 40 L176.5 47 L170 42 L163.5 47 L166 40 L160 35 L167.5 35 Z" />
      <path d="M220 18 L222 24 L228 24 L223.5 28 L225.5 34 L220 30 L214.5 34 L216.5 28 L212 24 L218 24 Z" />
      <path d="M285 32 L287 39 L294 39 L289 43 L291 50 L285 46 L279 50 L281 43 L276 39 L283 39 Z" />
      <circle cx="200" cy="22" r="2" />
      <circle cx="250" cy="48" r="1.5" />
      <circle cx="320" cy="22" r="2" />
      <circle cx="350" cy="40" r="1.5" />
    </g>
    {/* 床 + 睡觉的人 */}
    <g transform="translate(240, 70)">
      {/* 床架 */}
      <rect x="0" y="45" width="120" height="22" rx="4" fill="#1e40af" />
      <rect x="0" y="42" width="120" height="6" rx="2" fill="#3b82f6" />
      {/* 枕头 */}
      <rect x="10" y="28" width="44" height="20" rx="10" fill="#fff" stroke="#3b82f6" strokeWidth="1.5" />
      {/* 被子 */}
      <path d="M55 32 L115 32 L120 62 L60 62 Z" fill="#3b82f6" />
      <path d="M55 32 L115 32 L112 42 L60 42 Z" fill="#1e40af" />
      {/* 头 - 闭眼睡眠 */}
      <circle cx="32" cy="28" r="14" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      {/* 闭眼 - 弯线 */}
      <path d="M25 27 Q28 24 31 27" fill="none" stroke="#1e40af" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M33 27 Q36 24 39 27" fill="none" stroke="#1e40af" strokeWidth="1.8" strokeLinecap="round" />
      {/* 嘴 */}
      <path d="M28 36 Q32 33 36 36" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      {/* Z 睡眠符号 */}
      <text x="80" y="22" fontSize="22" fill="#3b82f6" fontWeight="bold" fontFamily="sans-serif">Z</text>
      <text x="95" y="15" fontSize="14" fill="#93c5fd" fontWeight="bold" fontFamily="sans-serif">z</text>
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="128" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="180" cy="130" r="4" fill="#1e40af" opacity="0.5" />
    <circle cx="350" cy="128" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_isi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="isi-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#isi-bg)" />
    {/* 月亮 - 深夜 */}
    <g transform="translate(45, 18)">
      <circle cx="30" cy="30" r="25" fill="#1e40af" />
      <circle cx="38" cy="24" r="21" fill="#cfe0ff" />
    </g>
    {/* 大睁的眼睛 - 失眠 */}
    <g transform="translate(120, 45)">
      <ellipse cx="25" cy="25" rx="22" ry="18" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      <circle cx="25" cy="25" r="10" fill="#3b82f6" />
      <circle cx="25" cy="25" r="5" fill="#1e40af" />
      <circle cx="22" cy="22" r="2" fill="#fff" />
      {/* 睫毛 */}
      <path d="M8 12 L5 6" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 8 L16 2" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M32 8 L34 2" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M42 12 L45 6" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* 第二只眼 */}
    <g transform="translate(200, 45)">
      <ellipse cx="25" cy="25" rx="22" ry="18" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      <circle cx="25" cy="25" r="10" fill="#3b82f6" />
      <circle cx="25" cy="25" r="5" fill="#1e40af" />
      <circle cx="22" cy="22" r="2" fill="#fff" />
      <path d="M8 12 L5 6" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 8 L16 2" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M32 8 L34 2" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M42 12 L45 6" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* 时钟 - 凌晨 */}
    <g transform="translate(290, 35)">
      <circle cx="35" cy="35" r="28" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      {/* 刻度 */}
      {[0, 3, 6, 9].map((i) => {
        const angle = (i * 90 - 90) * (Math.PI / 180);
        const x1 = 35 + Math.cos(angle) * 20;
        const y1 = 35 + Math.sin(angle) * 20;
        const x2 = 35 + Math.cos(angle) * 25;
        const y2 = 35 + Math.sin(angle) * 25;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e40af" strokeWidth="2" />;
      })}
      {/* 时针 */}
      <line x1="35" y1="35" x2="35" y2="18" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      {/* 分针 - 凌晨3点 */}
      <line x1="35" y1="35" x2="50" y2="35" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="35" cy="35" r="3" fill="#1e40af" />
    </g>
    {/* 烦恼思绪 - 波浪线 */}
    <g stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round">
      <path d="M50 105 Q58 100 66 105 T82 105" />
      <path d="M45 115 Q55 110 65 115 T85 115" />
    </g>
    {/* 打叉的Z */}
    <g transform="translate(345, 90)">
      <text x="0" y="20" fontSize="24" fill="#3b82f6" fontWeight="bold" fontFamily="sans-serif">Z</text>
      <line x1="-5" y1="0" x2="28" y2="30" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="135" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="132" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="360" cy="135" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_bss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bss-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bss-bg)" />
    {/* 守护的双手托着心 */}
    <g transform="translate(140, 30)">
      {/* 心形 */}
      <path
        d="M60 18 C48 5 25 8 25 28 C25 52 60 72 60 72 C60 72 95 52 95 28 C95 8 72 5 60 18 Z"
        fill="#3b82f6"
      />
      {/* 心内高光 */}
      <path d="M40 22 Q35 25 37 33 Q30 28 32 22" fill="#fff" opacity="0.4" />
    </g>
    {/* 左手 */}
    <g transform="translate(100, 75)" fill="#1e40af">
      <path d="M0 25 C0 12 10 3 25 3 L25 25 C20 20 14 23 9 25 C7 26 4 28 2 30 L0 25 Z" />
      <path d="M0 25 L0 48 Q0 60 14 65 L24 56 C20 52 15 48 15 38 C15 32 10 28 5 28 L0 25 Z" />
    </g>
    {/* 右手 */}
    <g transform="translate(200, 75)" fill="#1e40af">
      <g transform="translate(50 0) scale(-1 1)">
        <path d="M0 25 C0 12 10 3 25 3 L25 25 C20 20 14 23 9 25 C7 26 4 28 2 30 L0 25 Z" />
        <path d="M0 25 L0 48 Q0 60 14 65 L24 56 C20 52 15 48 15 38 C15 32 10 28 5 28 L0 25 Z" />
      </g>
    </g>
    {/* 托起的弧线 */}
    <path d="M120 95 Q175 115 230 95" fill="none" stroke="#1e40af" strokeWidth="3.5" strokeLinecap="round" />
    {/* 希望光芒 */}
    <g transform="translate(175, 8)" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.8">
      <line x1="0" y1="25" x2="0" y2="35" />
      <line x1="18" y1="12" x2="18" y2="22" />
      <line x1="36" y1="8" x2="36" y2="18" />
      <line x1="54" y1="12" x2="54" y2="22" />
      <line x1="72" y1="25" x2="72" y2="35" />
    </g>
    {/* 右侧嫩芽/希望之花 */}
    <g transform="translate(310, 55)">
      <path d="M20 65 L20 28" stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 42 Q10 37 5 27 Q15 32 20 37" fill="#3b82f6" />
      <path d="M20 32 Q30 27 35 17 Q25 22 20 27" fill="#3b82f6" />
      <circle cx="20" cy="20" r="6" fill="#93c5fd" />
      <circle cx="20" cy="20" r="3" fill="#fff" />
      {/* 花盆 */}
      <path d="M5 65 L35 65 L30 78 L10 78 Z" fill="#1e40af" />
    </g>
    {/* 手拉手小人 - 支持 */}
    <g transform="translate(30, 95)">
      <circle cx="10" cy="8" r="6" fill="#3b82f6" />
      <rect x="4" y="14" width="12" height="18" rx="3" fill="#3b82f6" />
      <circle cx="35" cy="8" r="6" fill="#1e40af" />
      <rect x="29" y="14" width="12" height="18" rx="3" fill="#1e40af" />
      <circle cx="60" cy="8" r="6" fill="#3b82f6" />
      <rect x="54" y="14" width="12" height="18" rx="3" fill="#3b82f6" />
      <line x1="16" y1="20" x2="29" y2="20" stroke="#93c5fd" strokeWidth="2" />
      <line x1="41" y1="20" x2="54" y2="20" stroke="#93c5fd" strokeWidth="2" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="270" cy="130" r="4" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="132" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_ssi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ssi-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ssi-bg)" />
    {/* 生命丝带 - 无限符号 */}
    <g transform="translate(100, 35)">
      <path
        d="M0 30 C0 10 25 10 35 30 C45 50 70 50 70 30 C70 10 45 10 35 30 C25 50 0 50 0 30 Z"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M70 30 C70 10 95 10 105 30 C115 50 140 50 140 30 C140 10 115 10 105 30 C95 50 70 50 70 30 Z"
        fill="none"
        stroke="#1e40af"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </g>
    {/* 守护之手 - 从下方托起 */}
    <g transform="translate(170, 85)" fill="#1e40af">
      <path d="M0 18 C0 10 8 3 20 3 L20 18 C16 14 12 16 8 18 L0 18 Z" />
      <path d="M0 18 L0 38 Q0 48 10 52 L18 45 C15 42 12 38 12 30 C12 25 8 22 4 22 L0 18 Z" />
      <g transform="translate(60 0) scale(-1 1)">
        <path d="M0 18 C0 10 8 3 20 3 L20 18 C16 14 12 16 8 18 L0 18 Z" />
        <path d="M0 18 L0 38 Q0 48 10 52 L18 45 C15 42 12 38 12 30 C12 25 8 22 4 22 L0 18 Z" />
      </g>
    </g>
    <path d="M170 105 Q200 118 230 105" fill="none" stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />
    {/* 三个人手拉手 - 社会支持 */}
    <g transform="translate(280, 45)">
      <circle cx="12" cy="10" r="8" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="4" y="18" width="16" height="25" rx="4" fill="#3b82f6" />
      <circle cx="40" cy="10" r="8" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="32" y="18" width="16" height="25" rx="4" fill="#1e40af" />
      <circle cx="68" cy="10" r="8" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="60" y="18" width="16" height="25" rx="4" fill="#3b82f6" />
      <line x1="20" y1="25" x2="32" y2="25" stroke="#93c5fd" strokeWidth="2.5" />
      <line x1="48" y1="25" x2="60" y2="25" stroke="#93c5fd" strokeWidth="2.5" />
    </g>
    {/* 左上方希望光点 */}
    <g fill="#93c5fd">
      <circle cx="50" cy="30" r="6" />
      <circle cx="70" cy="20" r="4" />
      <circle cx="35" cy="50" r="3" />
    </g>
    {/* 右侧星星 */}
    <path d="M350 40 L352.5 47 L360 47 L354.5 51 L357 58 L350 54 L343 58 L345.5 51 L340 47 L347.5 47 Z" fill="#1e40af" opacity="0.6" />
    {/* 装饰 */}
    <circle cx="40" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="200" cy="132" r="4" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_audit = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="audit-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#audit-bg)" />
    {/* 酒瓶 */}
    <g transform="translate(70, 18)">
      {/* 瓶颈 */}
      <rect x="24" y="0" width="18" height="22" fill="#1e40af" rx="2" />
      <rect x="22" y="6" width="22" height="6" fill="#3b82f6" />
      {/* 瓶肩 */}
      <path d="M20 22 L46 22 L54 38 L12 38 Z" fill="#1e40af" />
      {/* 瓶身 */}
      <rect x="12" y="38" width="44" height="70" rx="6" fill="#3b82f6" />
      <rect x="12" y="38" width="44" height="18" rx="6" fill="#1e40af" />
      {/* 标签 */}
      <rect x="16" y="60" width="36" height="38" rx="3" fill="#fff" />
      <rect x="20" y="68" width="28" height="5" rx="1" fill="#3b82f6" />
      <rect x="20" y="78" width="24" height="4" rx="1" fill="#93c5fd" />
      <rect x="20" y="86" width="28" height="4" rx="1" fill="#93c5fd" />
    </g>
    {/* 酒杯 */}
    <g transform="translate(180, 35)">
      {/* 杯身 */}
      <path d="M5 0 L45 0 L38 35 Q25 45 12 35 Z" fill="#3b82f6" />
      <path d="M10 5 L40 5 L35 30 Q25 38 15 30 Z" fill="#dbeafe" opacity="0.6" />
      {/* 杯脚 */}
      <rect x="22" y="40" width="6" height="20" fill="#1e40af" />
      {/* 杯底 */}
      <ellipse cx="25" cy="64" rx="14" ry="4" fill="#1e40af" />
    </g>
    {/* 禁止符号 */}
    <g transform="translate(260, 35)">
      <circle cx="30" cy="30" r="28" fill="none" stroke="#1e40af" strokeWidth="5" />
      <line x1="10" y1="50" x2="50" y2="10" stroke="#1e40af" strokeWidth="5" strokeLinecap="round" />
    </g>
    {/* 警示三角 */}
    <g transform="translate(325, 55)">
      <polygon points="25,0 50,44 0,44" fill="#3b82f6" />
      <rect x="21" y="12" width="8" height="20" rx="2" fill="#fff" />
      <circle cx="25" cy="36" r="3" fill="#fff" />
    </g>
    {/* 底部酒瓶横躺 */}
    <g transform="translate(40, 110)" opacity="0.6">
      <ellipse cx="8" cy="8" rx="6" ry="5" fill="#1e40af" />
      <rect x="8" y="3" width="50" height="10" rx="4" fill="#3b82f6" />
      <rect x="20" y="5" width="25" height="6" rx="2" fill="#dbeafe" />
    </g>
    {/* 装饰 */}
    <circle cx="160" cy="130" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="250" cy="128" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="350" cy="130" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_dast = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="dast-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#dast-bg)" />
    {/* 大药片 */}
    <g transform="translate(60, 42)">
      <ellipse cx="45" cy="28" rx="38" ry="24" fill="#fff" stroke="#1e40af" strokeWidth="3" />
      <line x1="7" y1="28" x2="83" y2="28" stroke="#1e40af" strokeWidth="2.5" />
      <circle cx="28" cy="18" r="3" fill="#dbeafe" />
      <circle cx="55" cy="14" r="2" fill="#dbeafe" />
      <circle cx="60" cy="38" r="2.5" fill="#dbeafe" />
    </g>
    {/* 警示三角 */}
    <g transform="translate(195, 28)">
      <polygon points="35,0 70,60 0,60" fill="#3b82f6" />
      <rect x="31" y="18" width="8" height="26" rx="2" fill="#fff" />
      <circle cx="35" cy="50" r="3.5" fill="#fff" />
      {/* 外光圈 */}
      <circle cx="35" cy="30" r="40" fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="5 4" opacity="0.6" />
    </g>
    {/* 散落药片 */}
    <g transform="translate(300, 50)">
      <ellipse cx="15" cy="18" rx="16" ry="10" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
      <line x1="-1" y1="18" x2="31" y2="18" stroke="#3b82f6" strokeWidth="1.5" />
      <ellipse cx="55" cy="38" rx="14" ry="9" fill="#3b82f6" />
      <ellipse cx="30" cy="60" rx="15" ry="10" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <line x1="15" y1="60" x2="45" y2="60" stroke="#1e40af" strokeWidth="1.5" />
    </g>
    {/* 胶囊 */}
    <g transform="translate(45, 110)">
      <rect x="0" y="0" width="40" height="16" rx="8" fill="#3b82f6" />
      <rect x="20" y="0" width="20" height="16" rx="8" fill="#1e40af" />
      <rect x="5" y="3" width="12" height="3" rx="1" fill="#fff" opacity="0.4" />
    </g>
    {/* 装饰 */}
    <circle cx="170" cy="130" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="260" cy="128" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="360" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_dast_full = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="dastFull-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#dastFull-bg)" />
    {/* 第一排药片 */}
    <g transform="translate(25, 25)">
      {/* 圆形药片 1 */}
      <ellipse cx="20" cy="16" rx="20" ry="13" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      <line x1="0" y1="16" x2="40" y2="16" stroke="#1e40af" strokeWidth="2" />
      {/* 胶囊 1 */}
      <g transform="translate(60 6)">
        <rect x="0" y="6" width="40" height="16" rx="8" fill="#3b82f6" />
        <rect x="20" y="6" width="20" height="16" rx="8" fill="#1e40af" />
      </g>
      {/* 方形药片 */}
      <rect x="120" y="5" width="32" height="22" rx="5" fill="#3b82f6" />
      <rect x="128" y="11" width="16" height="4" rx="1" fill="#fff" />
      {/* 椭圆药片 */}
      <ellipse cx="195" cy="16" rx="22" ry="13" fill="#fff" stroke="#3b82f6" strokeWidth="2.5" />
      <line x1="195" y1="3" x2="195" y2="29" stroke="#3b82f6" strokeWidth="2" />
    </g>
    {/* 检测杯 */}
    <g transform="translate(260, 22)">
      {/* 杯身 */}
      <path d="M5 5 L45 5 L40 55 Q35 65 25 65 Q15 65 10 55 Z" fill="#93c5fd" opacity="0.6" stroke="#1e40af" strokeWidth="2" />
      {/* 液体 */}
      <path d="M10 30 L40 30 L37 55 Q32 60 25 60 Q18 60 13 55 Z" fill="#3b82f6" opacity="0.5" />
      {/* 刻度线 */}
      <line x1="40" y1="20" x2="45" y2="20" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="40" y1="32" x2="46" y2="32" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="40" y1="44" x2="45" y2="44" stroke="#1e40af" strokeWidth="1.5" />
    </g>
    {/* 第二排 */}
    <g transform="translate(25, 75)">
      {/* 胶囊 2 */}
      <g transform="translate(0 0)">
        <rect x="0" y="8" width="44" height="18" rx="9" fill="#1e40af" />
        <rect x="22" y="8" width="22" height="18" rx="9" fill="#3b82f6" />
      </g>
      {/* 圆形药片 2 */}
      <ellipse cx="80" cy="17" rx="18" ry="12" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <circle cx="80" cy="17" r="5" fill="#93c5fd" />
      {/* 长椭圆 */}
      <ellipse cx="135" cy="17" rx="25" ry="11" fill="#3b82f6" />
      <rect x="123" y="14" width="24" height="4" rx="2" fill="#fff" />
      {/* 菱形片 */}
      <g transform="translate(185 5)">
        <polygon points="16,0 32,18 16,36 0,18" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
        <polygon points="16,7 23,18 16,29 9,18" fill="#93c5fd" />
      </g>
    </g>
    {/* 药瓶 */}
    <g transform="translate(320, 75)">
      <rect x="12" y="0" width="22" height="12" rx="2" fill="#1e40af" />
      <rect x="6" y="12" width="34" height="45" rx="4" fill="#3b82f6" />
      <rect x="10" y="22" width="26" height="24" rx="2" fill="#fff" />
      <rect x="14" y="28" width="18" height="3" rx="1" fill="#1e40af" />
      <rect x="14" y="35" width="18" height="3" rx="1" fill="#93c5fd" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="150" cy="130" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="270" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_ssri = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ssri-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ssri-bg)" />
    {/* 大脑轮廓 */}
    <g transform="translate(40, 25)">
      <path d="M50 10 C30 10 15 25 15 45 C15 55 20 62 20 68 C20 78 10 82 10 92 C10 108 28 118 50 118 C72 118 90 108 90 92 C90 82 80 78 80 68 C80 62 85 55 85 45 C85 25 70 10 50 10 Z" fill="#3b82f6" />
      {/* 脑沟回 */}
      <path d="M30 40 Q40 35 50 40 Q60 35 70 40" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M25 58 Q40 52 55 58 Q70 52 80 58" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M30 78 Q45 72 60 78 Q72 72 78 78" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M35 98 Q50 92 65 98" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* 药盒 */}
    <g transform="translate(230, 35)">
      {/* 盒身 */}
      <rect x="0" y="10" width="90" height="70" rx="5" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      {/* 盒盖 */}
      <rect x="-5" y="0" width="100" height="18" rx="4" fill="#1e40af" />
      <rect x="0" y="4" width="90" height="10" rx="3" fill="#3b82f6" />
      {/* 标签文字行 */}
      <rect x="12" y="30" width="66" height="5" rx="2" fill="#3b82f6" />
      <rect x="12" y="42" width="50" height="4" rx="1" fill="#93c5fd" />
      <rect x="12" y="52" width="60" height="4" rx="1" fill="#93c5fd" />
      <rect x="12" y="62" width="40" height="4" rx="1" fill="#93c5fd" />
      {/* SSRI 字样用图形表示 */}
      <g transform="translate(12, 72)">
        <circle cx="4" cy="4" r="3" fill="#1e40af" />
        <circle cx="14" cy="4" r="3" fill="#3b82f6" />
        <circle cx="24" cy="4" r="3" fill="#1e40af" />
        <circle cx="34" cy="4" r="3" fill="#3b82f6" />
      </g>
    </g>
    {/* 药片飘出 */}
    <g transform="translate(200, 20)">
      <ellipse cx="0" cy="0" rx="8" ry="5" fill="#fff" stroke="#3b82f6" strokeWidth="1.5" />
      <ellipse cx="20" cy="12" rx="7" ry="4" fill="#93c5fd" />
      <ellipse cx="-5" cy="25" rx="6" ry="4" fill="#3b82f6" />
    </g>
    {/* 神经递质分子（小圆点表示血清素）*/}
    <g fill="#93c5fd">
      <circle cx="180" cy="50" r="4" />
      <circle cx="195" cy="40" r="3" />
      <circle cx="185" cy="65" r="3" />
      <circle cx="210" cy="55" r="2.5" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="130" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="180" cy="132" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="360" cy="130" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_srs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="srs-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#srs-bg)" />
    {/* 生命线 - 心电图波形 */}
    <g transform="translate(30, 50)">
      <path
        d="M0 28 L28 28 L38 28 L42 10 L47 46 L52 5 L57 50 L62 28 L90 28"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M100 28 L128 28 L138 28 L142 12 L147 44 L152 8 L157 48 L162 28 L190 28"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M200 28 L228 28 L238 28 L242 15 L247 40 L252 10 L257 45 L262 28 L290 28"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    {/* 守护之手 - 从左侧伸出 */}
    <g transform="translate(55, 78)">
      {/* 手臂 */}
      <rect x="0" y="12" width="55" height="20" rx="10" fill="#1e40af" />
      {/* 手掌 */}
      <path d="M55 6 L64 6 C69 6 72 11 72 16 L72 28 C72 36 64 42 55 42 L50 42 L50 30 L55 30 L55 6 Z" fill="#3b82f6" />
      {/* 手指 */}
      <rect x="68" y="8" width="5" height="11" rx="2" fill="#3b82f6" />
      <rect x="74" y="10" width="4" height="10" rx="2" fill="#3b82f6" />
      <rect x="78" y="14" width="4" height="9" rx="2" fill="#3b82f6" />
      {/* 拇指 */}
      <ellipse cx="58" cy="8" rx="4" ry="6" fill="#3b82f6" transform="rotate(-30 58 8)" />
    </g>
    {/* 右侧守护之手 */}
    <g transform="translate(290, 78) scale(-1 1)">
      <rect x="0" y="12" width="55" height="20" rx="10" fill="#1e40af" />
      <path d="M55 6 L64 6 C69 6 72 11 72 16 L72 28 C72 36 64 42 55 42 L50 42 L50 30 L55 30 L55 6 Z" fill="#3b82f6" />
      <rect x="68" y="8" width="5" height="11" rx="2" fill="#3b82f6" />
      <rect x="74" y="10" width="4" height="10" rx="2" fill="#3b82f6" />
      <rect x="78" y="14" width="4" height="9" rx="2" fill="#3b82f6" />
      <ellipse cx="58" cy="8" rx="4" ry="6" fill="#3b82f6" transform="rotate(-30 58 8)" />
    </g>
    {/* 中间心形 - 生命核心 */}
    <g transform="translate(180, 90)">
      <path
        d="M20 8 C12 2 0 6 0 20 C0 38 20 50 20 50 C20 50 40 38 40 20 C40 6 28 2 20 8 Z"
        fill="#3b82f6"
      />
      <path d="M12 15 Q9 18 10 25 Q6 20 8 15" fill="#fff" opacity="0.3" />
    </g>
    {/* 上方太阳/希望 */}
    <g transform="translate(340, 22)">
      <circle cx="15" cy="15" r="12" fill="#93c5fd" />
      <circle cx="15" cy="15" r="6" fill="#fff" opacity="0.6" />
      <g stroke="#93c5fd" strokeWidth="2" strokeLinecap="round">
        <line x1="15" y1="-2" x2="15" y2="2" />
        <line x1="15" y1="28" x2="15" y2="32" />
        <line x1="-2" y1="15" x2="2" y2="15" />
        <line x1="28" y1="15" x2="32" y2="15" />
      </g>
    </g>
  </svg>
);

// 11. C-SSRS - 哥伦比亚自杀严重度评定量表：生命守护 + 求助之手 + 希望之光
const SUICIDE_PRIMARY = '#c53030';
const SUICIDE_DARK = '#742a2a';
const SUICIDE_LIGHT = '#fc8181';
const SUICIDE_HOPE = '#38a169';
const SUICIDE_PALE = '#fff5f5';

export const Illust_cssrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cssrs-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff5f5" />
        <stop offset="100%" stopColor="#fed7d7" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#cssrs-bg)" />

    {/* 远景装饰 */}
    <circle cx="35" cy="25" r="12" fill={SUICIDE_PALE} />
    <circle cx="370" cy="125" r="15" fill="#fed7d7" />
    <circle cx="355" cy="20" r="4" fill={SUICIDE_LIGHT} opacity="0.5" />

    {/* 左侧：生命线 / 求助之手 */}
    <g transform="translate(45, 30)">
      {/* 手（掌心向上，求助姿态） */}
      <path
        d="M10 60 L10 40 Q10 30 20 30 L20 15 Q20 10 24 10 Q28 10 28 15 L28 30 L33 30 L33 8 Q33 4 37 4 Q41 4 41 8 L41 30 L46 30 L46 12 Q46 8 50 8 Q54 8 54 12 L54 30 L59 30 L59 18 Q59 14 63 14 Q67 14 67 18 L67 35 Q67 50 55 58 L50 60 Z"
        fill={SUICIDE_PRIMARY}
      />
      {/* 手掌高光 */}
      <path
        d="M22 35 L22 50 Q30 55 40 52"
        fill="none"
        stroke="#fff"
        strokeWidth="1.5"
        opacity="0.4"
      />
      {/* 上方希望之光 */}
      <g transform="translate(25, -8)">
        <circle cx="15" cy="15" r="12" fill={SUICIDE_HOPE} opacity="0.9" />
        <circle cx="15" cy="15" r="6" fill="#fff" opacity="0.7" />
        {/* 光芒 */}
        {Array.from({ length: 6 }).map((_, i: number) => {
          const angle = (i * 360) / 6;
          const rad = (angle * Math.PI) / 180;
          const x1 = 15 + 14 * Math.cos(rad);
          const y1 = 15 + 14 * Math.sin(rad);
          const x2 = 15 + 20 * Math.cos(rad);
          const y2 = 15 + 20 * Math.sin(rad);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={SUICIDE_HOPE} strokeWidth="2" strokeLinecap="round" opacity="0.7" />;
        })}
      </g>
    </g>

    {/* 中间：生命阶梯（向上/希望） */}
    <g transform="translate(150, 30)" fill={SUICIDE_DARK}>
      {/* 阶梯（从左下往右上） */}
      <rect x="0" y="80" width="20" height="8" rx="1" />
      <rect x="18" y="70" width="20" height="8" rx="1" />
      <rect x="36" y="60" width="20" height="8" rx="1" />
      <rect x="54" y="50" width="20" height="8" rx="1" />
      <rect x="72" y="40" width="20" height="8" rx="1" />
      <rect x="90" y="30" width="20" height="8" rx="1" />
      {/* 小人向上走 */}
      <g transform="translate(75, 15)" fill={SUICIDE_HOPE}>
        <circle cx="10" cy="8" r="5" />
        <path d="M10 13 L10 25" stroke={SUICIDE_HOPE} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M10 16 L4 22" stroke={SUICIDE_HOPE} strokeWidth="2" strokeLinecap="round" />
        <path d="M10 16 L16 20" stroke={SUICIDE_HOPE} strokeWidth="2" strokeLinecap="round" />
        <path d="M10 25 L6 35" stroke={SUICIDE_HOPE} strokeWidth="2" strokeLinecap="round" />
        <path d="M10 25 L14 33" stroke={SUICIDE_HOPE} strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* 上方太阳/希望 */}
      <circle cx="95" cy="5" r="8" fill="#f6ad55" />
      <circle cx="95" cy="5" r="4" fill="#fff" opacity="0.6" />
    </g>

    {/* 右侧：盾牌 / 保护（筛查防护） */}
    <g transform="translate(285, 25)">
      {/* 盾牌 */}
      <path
        d="M30 0 L60 12 L60 40 Q60 65 30 80 Q0 65 0 40 L0 12 Z"
        fill={SUICIDE_HOPE}
      />
      <path
        d="M30 8 L52 17 L52 40 Q52 58 30 70 Q8 58 8 40 L8 17 Z"
        fill="#68d391"
        opacity="0.5"
      />
      {/* 十字符号（医疗/保护） */}
      <g transform="translate(22, 25)" fill="#fff">
        <rect x="6" y="0" width="8" height="30" rx="1" />
        <rect x="0" y="11" width="20" height="8" rx="1" />
      </g>
      {/* 盾牌顶部装饰 */}
      <circle cx="30" cy="3" r="3" fill="#f6ad55" />
    </g>

    {/* 底部装饰 */}
    <circle cx="50" cy="130" r="3.5" fill={SUICIDE_HOPE} opacity="0.6" />
    <circle cx="150" cy="132" r="3" fill={SUICIDE_PRIMARY} opacity="0.5" />
    <circle cx="250" cy="130" r="3.5" fill={SUICIDE_HOPE} opacity="0.6" />
    <circle cx="350" cy="132" r="3" fill="#f6ad55" opacity="0.5" />
  </svg>
);

// 12. EDI-S - 进食障碍调查表简化版：身体意象 + 天平 + 餐具
const EDI_PURPLE = '#805ad5';
const EDI_DARK = '#553c9a';
const EDI_LIGHT = '#b794f4';
const EDI_PALE = '#e9d8fd';
const EDI_PINK = '#ed64a6';

export const Illust_edi_s = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="edi-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#faf5ff" />
        <stop offset="100%" stopColor="#e9d8fd" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#edi-bg)" />

    {/* 远景装饰 */}
    <circle cx="30" cy="25" r="12" fill={EDI_PALE} />
    <circle cx="370" cy="125" r="15" fill={EDI_PALE} />
    <circle cx="355" cy="20" r="4" fill={EDI_LIGHT} opacity="0.5" />

    {/* 左侧：身体轮廓剪影（身体意象不满） */}
    <g transform="translate(40, 20)">
      {/* 简化人体侧影 */}
      <circle cx="25" cy="12" r="9" fill={EDI_PURPLE} />
      <path d="M25 21 L25 45" stroke={EDI_PURPLE} strokeWidth="4" strokeLinecap="round" />
      {/* 腰部收紧（节食意象） */}
      <path d="M18 30 L25 28 L32 30 L30 48 L20 48 Z" fill={EDI_PURPLE} />
      <path d="M22 50 L18 70 M28 50 L32 70" stroke={EDI_PURPLE} strokeWidth="3.5" strokeLinecap="round" />
      {/* 手臂 */}
      <path d="M18 32 L8 48" stroke={EDI_PURPLE} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 32 L42 48" stroke={EDI_PURPLE} strokeWidth="3" strokeLinecap="round" />
      {/* 测量卷尺缠绕 */}
      <rect x="12" y="40" width="26" height="4" fill={EDI_PINK} rx="1" />
      <rect x="10" y="42" width="4" height="10" fill={EDI_PINK} rx="1" />
      {/* 镜中倒影（意象扭曲） */}
      <g opacity="0.3" transform="scale(1.3 0.8) translate(-6, 5)">
        <circle cx="25" cy="12" r="9" fill={EDI_DARK} />
        <path d="M18 30 L25 28 L32 30 L30 48 L20 48 Z" fill={EDI_DARK} />
      </g>
    </g>

    {/* 中间：天平（体重/体型评价） */}
    <g transform="translate(150, 30)">
      {/* 支架 */}
      <line x1="45" y1="0" x2="45" y2="70" stroke={EDI_DARK} strokeWidth="3" strokeLinecap="round" />
      <polygon points="25,75 65,75 55,85 35,85" fill={EDI_DARK} />
      {/* 横梁 */}
      <line x1="5" y1="20" x2="85" y2="20" stroke={EDI_PURPLE} strokeWidth="3" strokeLinecap="round" />
      {/* 左侧托盘（食物） */}
      <g transform="translate(0, 22)">
        <line x1="8" y1="0" x2="8" y2="15" stroke={EDI_LIGHT} strokeWidth="2" />
        <ellipse cx="8" cy="18" rx="15" ry="4" fill={EDI_LIGHT} />
        {/* 食物：苹果/水果 */}
        <circle cx="8" cy="14" r="5" fill={EDI_PINK} />
        <path d="M8 9 L8 6" stroke={EDI_DARK} strokeWidth="1.5" strokeLinecap="round" />
      </g>
      {/* 右侧托盘（体重数字） */}
      <g transform="translate(70, 22)">
        <line x1="8" y1="0" x2="8" y2="15" stroke={EDI_LIGHT} strokeWidth="2" />
        <ellipse cx="8" cy="18" rx="15" ry="4" fill={EDI_LIGHT} />
        {/* 体重数字符号 */}
        <rect x="-2" y="8" width="20" height="10" rx="2" fill="#fff" />
        <text x="8" y="16" textAnchor="middle" fontSize="8" fontWeight="bold" fill={EDI_DARK}>kg</text>
      </g>
      {/* 支点 */}
      <polygon points="40,22 50,22 45,28" fill={EDI_PURPLE} />
    </g>

    {/* 右侧：餐具（饮食行为）——叉刀倒置/禁止意象 */}
    <g transform="translate(280, 30)">
      {/* 盘子 */}
      <ellipse cx="40" cy="70" rx="40" ry="8" fill="#fff" stroke={EDI_PURPLE} strokeWidth="2" />
      <ellipse cx="40" cy="70" rx="30" ry="5" fill={EDI_PALE} />
      {/* 叉子 */}
      <g transform="translate(22, 15) rotate(-15 5 30)">
        <rect x="3" y="0" width="4" height="40" rx="2" fill={EDI_DARK} />
        <rect x="0" y="0" width="3" height="12" rx="1" fill={EDI_DARK} />
        <rect x="7" y="0" width="3" height="12" rx="1" fill={EDI_DARK} />
      </g>
      {/* 刀 */}
      <g transform="translate(48, 12) rotate(15 5 30)">
        <rect x="0" y="0" width="4" height="45" rx="2" fill={EDI_DARK} />
        <polygon points="0,0 4,0 4,8 2,12 0,8" fill={EDI_DARK} />
      </g>
      {/* 禁止符号 overlay */}
      <g transform="translate(10, -5)">
        <circle cx="30" cy="45" r="28" fill="none" stroke={EDI_PINK} strokeWidth="3" opacity="0.6" />
        <line x1="10" y1="65" x2="50" y2="25" stroke={EDI_PINK} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      </g>
    </g>

    {/* 底部装饰 */}
    <circle cx="50" cy="130" r="4" fill={EDI_PURPLE} opacity="0.5" />
    <circle cx="150" cy="132" r="3" fill={EDI_PINK} opacity="0.5" />
    <circle cx="250" cy="130" r="4" fill={EDI_LIGHT} opacity="0.6" />
    <circle cx="350" cy="132" r="3" fill={EDI_DARK} opacity="0.5" />
  </svg>
);
