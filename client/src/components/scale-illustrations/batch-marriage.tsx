import React from 'react';

/* 婚恋情感类插画 - 精美蓝色扁平风格
 * 背景渐变: #e6f0ff → #cfe0ff
 * 主色: #3b82f6, 深色: #1e40af, 浅色: #93c5fd, 极浅: #dbeafe
 * 肤色: #fcd9c4
 * viewBox: 0 0 400 150
 */

export const Illust_relationship = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="relationship-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#relationship-bg)" />
    {/* 左边人物 */}
    <g transform="translate(95, 30)">
      <circle cx="20" cy="18" r="16" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      {/* 头发 */}
      <path d="M5 15 Q5 3 20 3 Q35 3 35 15 Q30 10 20 10 Q10 10 5 15 Z" fill="#1e40af" />
      {/* 身体 */}
      <path d="M6 34 L0 85 L40 85 L34 34 Z" fill="#1e40af" />
      {/* 笑眼 */}
      <path d="M12 18 Q15 15 18 18" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 18 Q25 15 28 18" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 26 Q20 30 26 26" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      {/* 伸出的手 */}
      <path d="M40 42 Q60 50 65 60" stroke="#fcd9c4" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="65" cy="60" r="5" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1" />
    </g>
    {/* 右边人物 */}
    <g transform="translate(245, 30)">
      <circle cx="20" cy="18" r="16" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      {/* 头发 - 长发 */}
      <path d="M4 15 Q4 2 20 2 Q36 2 36 15 Q36 25 36 35 L32 35 Q32 20 20 15 Q8 20 8 35 L4 35 Z" fill="#3b82f6" />
      {/* 身体 */}
      <path d="M6 34 L0 85 L40 85 L34 34 Z" fill="#3b82f6" />
      {/* 笑眼 */}
      <path d="M12 18 Q15 15 18 18" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 18 Q25 15 28 18" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 26 Q20 30 26 26" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      {/* 伸出的手 */}
      <path d="M0 42 Q-20 50 -25 60" stroke="#fcd9c4" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="-25" cy="60" r="5" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1" />
    </g>
    {/* 中间相握的手 + 爱心 */}
    <g transform="translate(170, 55)">
      <path
        d="M30 10 C24 5 14 7 14 18 C14 28 22 34 30 40 C38 34 46 28 46 18 C46 7 36 5 30 10 Z"
        fill="#3b82f6"
      />
      <path d="M22 13 Q19 15 20 20 Q16 17 17 13" fill="#fff" opacity="0.4" />
    </g>
    {/* 上方漂浮小心心 */}
    <g fill="#93c5fd">
      <path d="M70 25 C67 22 62 23 62 28 C62 32 65 35 70 38 C75 35 78 32 78 28 C78 23 73 22 70 25 Z" />
      <path d="M330 20 C327 17 322 18 322 23 C322 27 325 30 330 33 C335 30 338 27 338 23 C338 18 333 17 330 20 Z" />
      <circle cx="60" cy="60" r="4" />
      <circle cx="340" cy="55" r="5" />
    </g>
    {/* 地平线 */}
    <rect x="60" y="120" width="280" height="5" fill="#93c5fd" rx="2" opacity="0.6" />
    {/* 装饰 */}
    <circle cx="40" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="200" cy="135" r="4" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_marriagequality = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="marriagequality-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#marriagequality-bg)" />
    {/* 戒指 */}
    <g transform="translate(60, 30)">
      <circle cx="30" cy="35" r="25" fill="none" stroke="#1e40af" strokeWidth="7" />
      <circle cx="30" cy="35" r="12" fill="#dbeafe" />
      {/* 钻石 */}
      <polygon points="30,5 38,15 22,15" fill="#3b82f6" />
      <polygon points="30,5 38,15 30,20 22,15" fill="#fff" opacity="0.5" />
    </g>
    {/* 房子 - 家庭 */}
    <g transform="translate(280, 35)">
      <rect x="10" y="40" width="70" height="50" fill="#3b82f6" rx="3" />
      <polygon points="45,5 0,45 90,45" fill="#1e40af" />
      <rect x="35" y="60" width="20" height="30" fill="#dbeafe" rx="2" />
      <rect x="18" y="50" width="15" height="14" fill="#dbeafe" rx="1" />
      <rect x="57" y="50" width="15" height="14" fill="#dbeafe" rx="1" />
      {/* 烟囱 + 烟 */}
      <rect x="58" y="15" width="10" height="20" fill="#1e40af" />
      <g fill="#93c5fd" opacity="0.7">
        <circle cx="63" cy="10" r="3.5" />
        <circle cx="67" cy="4" r="4" />
      </g>
    </g>
    {/* 两个人 - 夫妻 */}
    <g transform="translate(160, 60)">
      {/* 左边人 */}
      <circle cx="15" cy="12" r="11" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <path d="M5 9 Q5 0 15 0 Q25 0 25 9 Q22 5 15 5 Q8 5 5 9 Z" fill="#1e40af" />
      <path d="M5 23 L0 60 L30 60 L25 23 Z" fill="#1e40af" />
      {/* 右边人 */}
      <circle cx="55" cy="12" r="11" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <path d="M45 2 Q70 2 65 15 Q60 8 55 9 Q48 8 45 15 Z" fill="#3b82f6" />
      <path d="M45 23 L40 60 L70 60 L65 23 Z" fill="#3b82f6" />
      {/* 相靠 */}
      <path d="M30 30 L40 30" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* 连接爱心 */}
    <g transform="translate(195, 30)">
      <path
        d="M15 8 C11 5 5 6 5 14 C5 20 10 25 15 28 C20 25 25 20 25 14 C25 6 19 5 15 8 Z"
        fill="#3b82f6"
      />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="130" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="135" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_attachment = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="attachment-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#attachment-bg)" />
    {/* 大人拥抱小孩 */}
    <g transform="translate(130, 25)">
      {/* 大人身体 */}
      <path d="M25 40 L10 110 L65 110 L55 40 Z" fill="#3b82f6" />
      {/* 大人头 */}
      <circle cx="37" cy="25" r="18" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      {/* 大人头发 */}
      <path d="M20 20 Q20 5 37 5 Q54 5 54 20 Q50 14 37 13 Q24 14 20 20 Z" fill="#1e40af" />
      {/* 大人脸 - 温柔微笑 */}
      <path d="M28 26 Q32 23 36 26" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M38 26 Q42 23 46 26" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M30 35 Q37 40 44 35" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      {/* 小孩 */}
      <g transform="translate(40, 50)">
        <circle cx="12" cy="12" r="12" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
        {/* 小孩头发 */}
        <path d="M2 10 Q2 0 12 0 Q22 0 22 10 Q18 5 12 5 Q6 5 2 10 Z" fill="#3b82f6" />
        {/* 小孩笑脸 */}
        <path d="M7 12 Q9 10 11 12" fill="none" stroke="#1e40af" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M13 12 Q15 10 17 12" fill="none" stroke="#1e40af" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M8 17 Q12 20 16 17" fill="none" stroke="#1e40af" strokeWidth="1.2" strokeLinecap="round" />
        {/* 小孩身体 */}
        <path d="M3 24 L-2 55 L26 55 L21 24 Z" fill="#93c5fd" />
      </g>
      {/* 拥抱的手臂 */}
      <path d="M20 50 Q0 55 10 80" stroke="#3b82f6" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M60 50 Q85 55 78 82" stroke="#3b82f6" strokeWidth="9" fill="none" strokeLinecap="round" />
    </g>
    {/* 安全基地 - 心形保护罩 */}
    <g transform="translate(50, 45)">
      <path
        d="M40 12 C30 3 12 6 12 25 C12 48 40 68 40 68 C40 68 68 48 68 25 C68 6 50 3 40 12 Z"
        fill="none"
        stroke="#93c5fd"
        strokeWidth="2.5"
        strokeDasharray="5 4"
        opacity="0.7"
      />
    </g>
    {/* 右侧探索 - 向外的虚线 */}
    <path d="M260 75 Q290 50 320 60 Q350 70 370 50"
      stroke="#3b82f6" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="6 5" />
    <circle cx="370" cy="50" r="6" fill="#1e40af" />
    {/* 返回路径 */}
    <path d="M270 95 Q300 110 340 100 Q360 95 375 80"
      stroke="#93c5fd" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="375" cy="80" r="5" fill="#3b82f6" />
    {/* 装饰 */}
    <circle cx="30" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="200" cy="135" r="4" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_lovetriangle = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lovetriangle-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#lovetriangle-bg)" />
    {/* 三角形框架 */}
    <polygon points="200,20 80,120 320,120" fill="none" stroke="#93c5fd" strokeWidth="3" strokeDasharray="6 5" />
    {/* 顶部顶点 - 亲密/心 */}
    <g transform="translate(178, 18)">
      <circle cx="22" cy="20" r="20" fill="#1e40af" />
      <path
        d="M22 14 C18 11 13 12 13 18 C13 24 18 28 22 31 C26 28 31 24 31 18 C31 12 26 11 22 14 Z"
        fill="#fff"
      />
    </g>
    {/* 左下顶点 - 激情/火焰 */}
    <g transform="translate(65, 90)">
      <circle cx="22" cy="22" r="22" fill="#3b82f6" />
      {/* 火焰图形 */}
      <path d="M22 8 L16 22 Q12 32 22 38 Q32 32 28 22 Z" fill="#fff" />
      <path d="M22 14 L19 22 Q17 28 22 32" stroke="#93c5fd" strokeWidth="2" fill="none" />
    </g>
    {/* 右下顶点 - 承诺/戒指 */}
    <g transform="translate(295, 90)">
      <circle cx="22" cy="22" r="22" fill="#93c5fd" />
      <circle cx="22" cy="22" r="10" fill="none" stroke="#1e40af" strokeWidth="4" />
      <circle cx="22" cy="22" r="4" fill="#dbeafe" />
    </g>
    {/* 中心 - 完整爱情 */}
    <g transform="translate(178, 70)">
      <path
        d="M22 10 C16 5 7 8 7 20 C7 34 22 45 22 45 C22 45 37 34 37 20 C37 8 28 5 22 10 Z"
        fill="#3b82f6"
      />
      <path d="M15 14 Q12 17 13 23 Q9 19 11 14" fill="#fff" opacity="0.4" />
    </g>
    {/* 装饰光点 */}
    <g fill="#93c5fd">
      <circle cx="40" cy="40" r="4" />
      <circle cx="60" cy="25" r="3" />
      <circle cx="360" cy="40" r="5" />
      <circle cx="340" cy="20" r="3" />
      <circle cx="200" cy="135" r="4" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_mat = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mat-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#mat-bg)" />
    {/* 天平支架 */}
    <rect x="196" y="55" width="8" height="55" fill="#1e40af" />
    {/* 天平底座 */}
    <rect x="170" y="110" width="60" height="8" fill="#1e40af" rx="3" />
    {/* 天平横梁 - 平衡状态 */}
    <rect x="110" y="50" width="180" height="7" fill="#3b82f6" rx="3" />
    {/* 支点 */}
    <polygon points="200,40 190,55 210,55" fill="#1e40af" />
    {/* 左盘 - 一个人 */}
    <g transform="translate(85, 60)">
      {/* 吊绳 */}
      <line x1="20" y1="0" x2="15" y2="18" stroke="#1e40af" strokeWidth="2" />
      <line x1="60" y1="0" x2="65" y2="18" stroke="#1e40af" strokeWidth="2" />
      {/* 托盘 */}
      <ellipse cx="40" cy="25" rx="30" ry="7" fill="#3b82f6" />
      <ellipse cx="40" cy="23" rx="25" ry="5" fill="#93c5fd" />
      {/* 小人 */}
      <g transform="translate(22, -8)">
        <circle cx="18" cy="14" r="10" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.2" />
        <path d="M8 12 Q8 3 18 3 Q28 3 28 12 Q24 7 18 7 Q12 7 8 12 Z" fill="#1e40af" />
        <path d="M10 24 L6 40 L30 40 L26 24 Z" fill="#1e40af" />
      </g>
    </g>
    {/* 右盘 - 另一个人 */}
    <g transform="translate(255, 60)">
      <line x1="20" y1="0" x2="15" y2="18" stroke="#1e40af" strokeWidth="2" />
      <line x1="60" y1="0" x2="65" y2="18" stroke="#1e40af" strokeWidth="2" />
      <ellipse cx="40" cy="25" rx="30" ry="7" fill="#3b82f6" />
      <ellipse cx="40" cy="23" rx="25" ry="5" fill="#93c5fd" />
      {/* 小人 */}
      <g transform="translate(22, -8)">
        <circle cx="18" cy="14" r="10" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.2" />
        <path d="M7 4 Q30 4 28 14 Q24 7 18 8 Q10 8 7 14 Z" fill="#3b82f6" />
        <path d="M10 24 L6 40 L30 40 L26 24 Z" fill="#3b82f6" />
      </g>
    </g>
    {/* 爱心 - 婚姻的核心 */}
    <g transform="translate(180, 10)">
      <path
        d="M20 8 C15 4 8 6 8 15 C8 24 15 30 20 34 C25 30 32 24 32 15 C32 6 25 4 20 8 Z"
        fill="#3b82f6"
      />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="130" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="135" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_ecr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ecr-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ecr-bg)" />
    {/* 坐标轴 - 焦虑 vs 回避 四象限图 */}
    {/* X轴 (回避) */}
    <line x1="70" y1="90" x2="330" y2="90" stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />
    {/* Y轴 (焦虑) */}
    <line x1="200" y1="15" x2="200" y2="130" stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />
    {/* X轴箭头 */}
    <path d="M330 90 L320 84 L320 96 Z" fill="#1e40af" />
    {/* Y轴箭头 */}
    <path d="M200 15 L194 25 L206 25 Z" fill="#1e40af" />
    {/* 左上 - 高焦虑低回避 (专注型) - 聚集的心 */}
    <g transform="translate(100, 35)">
      <path d="M25 12 C20 8 13 10 13 17 C13 24 20 29 25 33 C30 29 37 24 37 17 C37 10 30 8 25 12 Z" fill="#3b82f6" />
      <circle cx="10" cy="20" r="4" fill="#93c5fd" />
      <circle cx="40" cy="22" r="3" fill="#93c5fd" />
      <circle cx="25" cy="5" r="3" fill="#93c5fd" />
    </g>
    {/* 右上 - 高焦虑高回避 (恐惧型) - 分散的形状 */}
    <g fill="#93c5fd">
      <rect x="260" y="30" width="9" height="9" rx="2" />
      <rect x="280" y="45" width="7" height="7" rx="1" />
      <rect x="295" y="32" width="8" height="8" rx="2" />
      <rect x="270" y="55" width="6" height="6" rx="1" />
    </g>
    {/* 左下 - 低焦虑低回避 (安全型) - 稳固大心 */}
    <g transform="translate(110, 100)">
      <path
        d="M30 10 C24 5 15 7 15 18 C15 32 30 44 30 44 C30 44 45 32 45 18 C45 7 36 5 30 10 Z"
        fill="#1e40af"
      />
      <path d="M22 14 Q18 17 19 24 Q14 20 16 14" fill="#fff" opacity="0.3" />
    </g>
    {/* 右下 - 低焦虑高回避 (冷漠型) - 独立圆形 */}
    <g fill="#3b82f6">
      <circle cx="260" cy="112" r="8" />
      <circle cx="285" cy="108" r="6" />
      <circle cx="305" cy="115" r="7" />
    </g>
    {/* 中心点 */}
    <circle cx="200" cy="90" r="4" fill="#1e40af" />
    {/* 装饰漂浮心 */}
    <g fill="#93c5fd">
      <path d="M50 25 C48 22 44 23 44 26 C44 29 46 32 50 34 C54 32 56 29 56 26 C56 23 52 22 50 25 Z" />
      <path d="M350 25 C348 22 344 23 344 26 C344 29 346 32 350 34 C354 32 356 29 356 26 C356 23 352 22 350 25 Z" />
    </g>
  </svg>
);

export const Illust_las = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="las-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#las-bg)" />
    {/* 1. Eros 激情之爱 - 经典实心心 */}
    <g transform="translate(30, 28)">
      <path
        d="M28 12 C22 6 12 8 12 22 C12 36 28 48 28 48 C28 48 44 36 44 22 C44 8 34 6 28 12 Z"
        fill="#1e40af"
      />
      <path d="M20 16 Q17 19 18 26 Q13 21 15 16" fill="#fff" opacity="0.3" />
    </g>
    {/* 2. Ludus 游戏之爱 - 空心线条心 */}
    <g transform="translate(105, 32)">
      <path
        d="M22 10 C17 5 9 7 9 18 C9 30 18 40 22 44 C26 40 35 30 35 18 C35 7 27 5 22 10 Z"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
    {/* 3. Storge 友谊之爱 - 圆润融合形 */}
    <g transform="translate(180, 25)">
      <circle cx="20" cy="22" r="20" fill="#93c5fd" />
      <circle cx="28" cy="26" r="17" fill="#93c5fd" />
      <path d="M18 20 Q22 16 26 20" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 28 Q26 24 30 28" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* 4. Pragma 现实之爱 - 几何棱形 */}
    <g transform="translate(255, 28)">
      <path d="M0 20 L25 0 L50 20 L50 42 L25 58 L0 42 Z" fill="#1e40af" />
      <path d="M8 22 L25 10 L42 22 L42 36 L25 46 L8 36 Z" fill="#3b82f6" />
      <path d="M16 26 L25 20 L34 26 L34 32 L25 38 L16 32 Z" fill="#dbeafe" />
    </g>
    {/* 5. Mania 占有之爱 - 星形尖刺 */}
    <g transform="translate(35, 85)">
      <path d="M22 2 L25 15 L40 10 L30 22 L38 38 L22 28 L6 38 L14 22 L4 10 L19 15 Z"
        fill="#3b82f6" />
    </g>
    {/* 6. Agape 奉献之爱 - 大心套小心 */}
    <g transform="translate(120, 82)">
      <path
        d="M30 10 C24 4 14 6 14 20 C14 36 30 50 30 50 C30 50 46 36 46 20 C46 6 36 4 30 10 Z"
        fill="#1e40af"
      />
      <path
        d="M30 18 C26 14 20 16 20 23 C20 32 27 39 30 42 C33 39 40 32 40 23 C40 16 34 14 30 18 Z"
        fill="#93c5fd"
      />
    </g>
    {/* 右侧装饰 - 漂浮小心心 */}
    <g fill="#3b82f6">
      <path d="M300 90 C297 87 292 88 292 93 C292 97 295 100 300 102 C305 100 308 97 308 93 C308 88 303 87 300 90 Z" />
    </g>
    <g fill="#93c5fd">
      <path d="M340 75 C337 72 332 73 332 78 C332 82 335 85 340 87 C345 85 348 82 348 78 C348 73 343 72 340 75 Z" />
      <circle cx="350" cy="110" r="7" />
      <circle cx="320" cy="115" r="5" />
      <circle cx="360" cy="100" r="4" />
    </g>
    {/* 装饰 */}
    <circle cx="30" cy="135" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="138" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="380" cy="135" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);
