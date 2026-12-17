import React from 'react';

// 1. SCL-90 - 90项症状清单：多症状多维度综合画面
export const Illust_scl90 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="scl90-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#scl90-bg)" />
    {/* 远景装饰 */}
    <circle cx="60" cy="30" r="20" fill="#dbeafe" />
    <circle cx="100" cy="120" r="15" fill="#dbeafe" />
    <circle cx="350" cy="25" r="12" fill="#93c5fd" opacity="0.5" />
    {/* 中景：人物主体（偏右） */}
    {/* 身体 */}
    <path d="M 260 75 L 245 140 L 310 140 L 298 75 Z" fill="#3b82f6" />
    {/* 头 */}
    <circle cx="278" cy="55" r="26" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 252 48 Q 255 25 278 22 Q 305 22 308 48 Q 306 40 295 38 Q 285 32 275 35 Q 262 38 256 48 Z" fill="#1e40af" />
    {/* 表情：忧虑（皱眉 + 嘴角平） */}
    <path d="M 265 55 L 272 53" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    <path d="M 284 53 L 291 55" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    <circle cx="268" cy="60" r="1.8" fill="#1e40af" />
    <circle cx="288" cy="60" r="1.8" fill="#1e40af" />
    <path d="M 268 70 Q 278 68 288 70" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* 症状符号环绕（水滴/闪电/心/脑/波浪/感叹） */}
    {/* 水滴 */}
    <path d="M 140 35 Q 132 50 140 58 Q 148 50 140 35 Z" fill="#3b82f6" />
    {/* 闪电 */}
    <path d="M 180 25 L 170 42 L 180 42 L 172 60 L 188 40 L 178 40 L 185 25 Z" fill="#1e40af" />
    {/* 心 */}
    <path d="M 100 70 Q 93 62 85 65 Q 77 68 79 78 Q 83 88 100 98 Q 117 88 121 78 Q 123 68 115 65 Q 107 62 100 70 Z" fill="#93c5fd" />
    {/* 脑形简化 */}
    <path d="M 210 20 Q 195 22 192 35 Q 190 48 200 55 Q 208 60 220 58 Q 230 55 232 45 Q 235 35 228 28 Q 222 22 210 20 Z" fill="#1e40af" />
    {/* 波浪符号 */}
    <path d="M 90 110 Q 100 103 110 110 Q 120 117 130 110" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 感叹号 */}
    <rect x="170" y="100" width="4" height="14" fill="#1e40af" rx="2" />
    <circle cx="172" cy="122" r="2.5" fill="#1e40af" />
    {/* 星星 */}
    <path d="M 118 40 L 121 47 L 128 48 L 123 53 L 124 60 L 118 56 L 112 60 L 113 53 L 108 48 L 115 47 Z" fill="#93c5fd" />
    {/* 前景装饰点 */}
    <circle cx="50" cy="135" r="3" fill="#3b82f6" opacity="0.6" />
    <circle cx="370" cy="130" r="2" fill="#1e40af" opacity="0.4" />
  </svg>
);

// 2. SDS - 抑郁自评量表：雨天低头撑伞的人
export const Illust_sds = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sds-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
      <linearGradient id="sds-umbrella" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1e40af" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sds-bg)" />
    {/* 远景：乌云 */}
    <ellipse cx="80" cy="28" rx="35" ry="14" fill="#93c5fd" opacity="0.8" />
    <ellipse cx="115" cy="22" rx="28" ry="12" fill="#93c5fd" opacity="0.8" />
    <ellipse cx="50" cy="30" rx="22" ry="10" fill="#93c5fd" opacity="0.6" />
    {/* 雨丝（远景） */}
    <line x1="60" y1="50" x2="57" y2="62" stroke="#3b82f6" strokeWidth="1.5" opacity="0.5" />
    <line x1="85" y1="45" x2="82" y2="58" stroke="#3b82f6" strokeWidth="1.5" opacity="0.5" />
    <line x1="110" y1="40" x2="107" y2="52" stroke="#3b82f6" strokeWidth="1.5" opacity="0.5" />
    <line x1="135" y1="48" x2="132" y2="60" stroke="#3b82f6" strokeWidth="1.5" opacity="0.5" />
    <line x1="40" y1="60" x2="37" y2="72" stroke="#3b82f6" strokeWidth="1.5" opacity="0.5" />
    {/* 中景：人物 + 雨伞（偏右） */}
    {/* 雨伞 */}
    <path d="M 230 55 Q 275 15 320 55 Z" fill="url(#sds-umbrella)" />
    <path d="M 230 55 Q 275 40 320 55" fill="#1e40af" opacity="0.3" />
    {/* 伞柄 */}
    <line x1="275" y1="55" x2="275" y2="90" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 275 90 Q 275 100 268 100" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 身体（低头垂肩） */}
    <path d="M 255 92 L 248 140 L 305 140 L 298 92 Z" fill="#3b82f6" />
    {/* 头（低垂） */}
    <ellipse cx="275" cy="78" rx="16" ry="15" fill="#fcd9c4" />
    {/* 头发（侧视） */}
    <path d="M 259 72 Q 260 60 272 58 Q 288 58 292 72 Q 290 68 282 67 Q 275 65 268 68 Q 262 70 259 76 Z" fill="#1e40af" />
    {/* 眼睛（闭着/向下看） */}
    <path d="M 266 80 Q 270 82 273 80" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* 嘴角向下 */}
    <path d="M 268 88 Q 272 92 276 88" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" transform="rotate(180 272 90)" />
    {/* 手（撑伞的手） */}
    <ellipse cx="275" cy="90" rx="4" ry="3" fill="#fcd9c4" />
    {/* 雨丝（前景） */}
    <line x1="340" y1="60" x2="336" y2="75" stroke="#93c5fd" strokeWidth="1.5" />
    <line x1="360" y1="80" x2="356" y2="95" stroke="#93c5fd" strokeWidth="1.5" />
    <line x1="325" y1="100" x2="321" y2="115" stroke="#93c5fd" strokeWidth="1.5" />
    <line x1="355" y1="115" x2="351" y2="130" stroke="#93c5fd" strokeWidth="1.5" />
    {/* 地面积水 */}
    <ellipse cx="280" cy="142" rx="45" ry="3" fill="#93c5fd" opacity="0.6" />
  </svg>
);

// 3. SAS - 焦虑自评量表：焦虑的人脸 + 汗珠
export const Illust_sas = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sas-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sas-bg)" />
    {/* 远景：不安的波浪线 */}
    <path d="M 30 40 Q 45 35 60 40 Q 75 45 90 40" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 20 80 Q 35 75 50 80 Q 65 85 80 80" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 40 120 Q 55 115 70 120 Q 85 125 100 120" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="50" cy="25" r="6" fill="#dbeafe" />
    <circle cx="85" cy="110" r="4" fill="#dbeafe" />
    {/* 中景：焦虑人脸（偏右，正面） */}
    {/* 头 */}
    <circle cx="280" cy="75" r="42" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 240 62 Q 242 35 280 30 Q 320 30 322 62 Q 318 52 305 48 Q 290 44 278 48 Q 260 52 248 60 Z" fill="#1e40af" />
    {/* 皱眉 */}
    <path d="M 258 60 Q 265 55 272 62" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 288 62 Q 295 55 302 60" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 眉心间竖纹 */}
    <line x1="278" y1="58" x2="280" y2="65" stroke="#e8b89a" strokeWidth="2" strokeLinecap="round" />
    {/* 眼睛（睁大焦虑） */}
    <ellipse cx="265" cy="72" rx="4" ry="5" fill="#1e40af" />
    <ellipse cx="295" cy="72" rx="4" ry="5" fill="#1e40af" />
    <circle cx="266" cy="70" r="1.2" fill="#fff" />
    <circle cx="296" cy="70" r="1.2" fill="#fff" />
    {/* 嘴巴（张开） */}
    <ellipse cx="280" cy="95" rx="8" ry="6" fill="#1e40af" />
    <ellipse cx="280" cy="94" rx="5" ry="3" fill="#e8b89a" opacity="0.5" />
    {/* 汗珠 */}
    <path d="M 330 50 Q 322 65 330 72 Q 338 65 330 50 Z" fill="#3b82f6" />
    <path d="M 225 55 Q 218 68 225 75 Q 232 68 225 55 Z" fill="#93c5fd" />
    <path d="M 345 85 Q 340 95 345 102 Q 350 95 345 85 Z" fill="#3b82f6" />
    {/* 周围波浪（不安感） */}
    <path d="M 180 35 Q 195 30 210 35 Q 225 40 238 35" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 160 75 Q 175 70 190 75 Q 205 80 220 75" stroke="#93c5fd" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 175 115 Q 190 110 205 115 Q 220 120 235 115" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 前景装饰 */}
    <circle cx="370" cy="35" r="3" fill="#1e40af" opacity="0.3" />
    <circle cx="360" cy="125" r="2.5" fill="#3b82f6" opacity="0.4" />
  </svg>
);

// 4. BRMS - 躁狂量表：爆炸星芒 + 向上冲的能量感
export const Illust_brms = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="brms-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
      <radialGradient id="brms-burst" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#93c5fd" />
        <stop offset="100%" stopColor="#3b82f6" />
      </radialGradient>
    </defs>
    <rect width="400" height="150" fill="url(#brms-bg)" />
    {/* 远景：装饰圆 */}
    <circle cx="60" cy="30" r="18" fill="#dbeafe" />
    <circle cx="80" cy="120" r="12" fill="#dbeafe" />
    <circle cx="30" cy="90" r="6" fill="#93c5fd" opacity="0.5" />
    {/* 中景：主爆炸星芒（居中偏右） */}
    {/* 星芒射线 */}
    <g transform="translate(250, 75)">
      {/* 外层星芒 */}
      <path d="M 0 -65 L 8 -20 L 55 -35 L 25 0 L 60 25 L 20 20 L 30 60 L 0 30 L -30 60 L -20 20 L -60 25 L -25 0 L -55 -35 L -8 -20 Z"
        fill="#1e40af" opacity="0.8" />
      {/* 中层星芒 */}
      <path d="M 0 -45 L 6 -15 L 38 -25 L 17 0 L 42 18 L 14 14 L 20 42 L 0 21 L -20 42 L -14 14 L -42 18 L -17 0 L -38 -25 L -6 -15 Z"
        fill="#3b82f6" />
      {/* 内圈核心 */}
      <circle cx="0" cy="0" r="18" fill="url(#brms-burst)" />
      <circle cx="-4" cy="-4" r="6" fill="#dbeafe" opacity="0.6" />
    </g>
    {/* 飞溅的能量粒子 */}
    <circle cx="160" cy="40" r="4" fill="#1e40af" />
    <circle cx="175" cy="110" r="3" fill="#3b82f6" />
    <circle cx="340" cy="50" r="5" fill="#93c5fd" />
    <circle cx="355" cy="100" r="3.5" fill="#1e40af" />
    {/* 向上冲的线条 */}
    <line x1="100" y1="130" x2="110" y2="90" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="125" y1="130" x2="135" y2="75" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="75" y1="125" x2="82" y2="95" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    {/* 箭头头部 */}
    <path d="M 105 85 L 110 75 L 115 85" fill="#3b82f6" />
    <path d="M 130 70 L 135 60 L 140 70" fill="#1e40af" />
    {/* 前景装饰 */}
    <circle cx="370" cy="125" r="2" fill="#3b82f6" opacity="0.5" />
  </svg>
);

// 5. HRSD - 汉密尔顿抑郁量表（他评）：天平 + 低落的人
export const Illust_hrsd = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="hrsd-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#hrsd-bg)" />
    {/* 远景：云朵 */}
    <ellipse cx="50" cy="25" rx="25" ry="10" fill="#dbeafe" />
    <ellipse cx="75" cy="20" rx="18" ry="8" fill="#dbeafe" />
    <circle cx="360" cy="30" r="10" fill="#dbeafe" />
    {/* 中景左侧：天平 */}
    {/* 底座 */}
    <rect x="70" y="105" width="60" height="6" fill="#1e40af" rx="2" />
    <rect x="92" y="55" width="16" height="52" fill="#3b82f6" />
    {/* 顶部支点 */}
    <circle cx="100" cy="52" r="5" fill="#1e40af" />
    {/* 横梁（向左下沉，表示抑郁更重） */}
    <line x1="50" y1="68" x2="150" y2="42" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
    {/* 左托盘（下沉侧 - 抑郁） */}
    <path d="M 40 75 L 35 90 L 65 90 L 60 75 Z" fill="#3b82f6" />
    <line x1="45" y1="72" x2="50" y2="68" stroke="#1e40af" strokeWidth="1.5" />
    <line x1="55" y1="72" x2="50" y2="68" stroke="#1e40af" strokeWidth="1.5" />
    {/* 右托盘（上扬侧） */}
    <path d="M 135 48 L 132 60 L 162 60 L 158 48 Z" fill="#93c5fd" />
    <line x1="140" y1="46" x2="145" y2="42" stroke="#1e40af" strokeWidth="1.5" />
    <line x1="152" y1="46" x2="148" y2="42" stroke="#1e40af" strokeWidth="1.5" />
    {/* 中景右侧：坐着低头的人 */}
    {/* 身体 */}
    <path d="M 275 90 L 268 140 L 325 140 L 320 90 Z" fill="#3b82f6" />
    {/* 头（低垂） */}
    <ellipse cx="295" cy="75" rx="18" ry="17" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 277 70 Q 278 55 293 52 Q 310 52 315 68 Q 312 62 305 60 Q 297 58 290 60 Q 282 62 278 68 Z" fill="#1e40af" />
    {/* 眼睛（闭着） */}
    <path d="M 286 78 Q 290 80 294 78" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* 嘴角向下 */}
    <path d="M 288 88 Q 292 92 296 88" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" transform="rotate(180 292 90)" />
    {/* 手放在腿上 */}
    <ellipse cx="285" cy="110" rx="6" ry="4" fill="#fcd9c4" />
    {/* 地面 */}
    <rect x="250" y="140" width="120" height="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景：低落情绪的小圆点 */}
    <circle cx="200" cy="130" r="3" fill="#3b82f6" opacity="0.4" />
    <circle cx="220" cy="125" r="2" fill="#93c5fd" opacity="0.5" />
  </svg>
);

// 6. HAMA - 汉密尔顿焦虑量表：心电图波形 + 抱胸的人
export const Illust_hama = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="hama-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#hama-bg)" />
    {/* 远景：背景小心形和圆点 */}
    <path d="M 45 30 Q 40 24 33 26 Q 26 28 28 36 Q 32 44 45 50 Q 58 44 62 36 Q 64 28 57 26 Q 50 24 45 30 Z" fill="#dbeafe" />
    <circle cx="80" cy="120" r="8" fill="#dbeafe" />
    <circle cx="350" cy="120" r="5" fill="#dbeafe" />
    {/* 中景：心电图波形（背景） */}
    <path d="M 20 75 L 80 75 L 88 75 L 93 50 L 98 100 L 103 30 L 108 115 L 113 75 L 180 75 L 188 75 L 193 50 L 198 100 L 203 30 L 208 115 L 213 75 L 300 75"
      stroke="#93c5fd" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    {/* 中景右侧：抱胸蜷缩的人 */}
    {/* 身体（蜷缩姿态） */}
    <path d="M 280 85 L 270 140 L 340 140 L 335 85 Z" fill="#3b82f6" />
    {/* 头（埋在臂弯里） */}
    <ellipse cx="300" cy="62" rx="20" ry="19" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 280 58 Q 282 38 300 35 Q 320 36 324 56 Q 320 48 312 45 Q 302 43 293 46 Q 285 48 282 55 Z" fill="#1e40af" />
    {/* 表情：忧虑（眉毛上扬，眼睛睁大） */}
    <path d="M 290 58 Q 293 54 297 58" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="293" cy="65" r="2" fill="#1e40af" />
    <circle cx="310" cy="65" r="2" fill="#1e40af" />
    {/* 嘴（微张） */}
    <ellipse cx="301" cy="78" rx="3" ry="2" fill="#1e40af" />
    {/* 手臂（抱胸） */}
    <path d="M 280 88 L 265 95 L 270 108 L 288 100 Z" fill="#1e40af" />
    <path d="M 335 88 L 348 95 L 345 108 L 328 100 Z" fill="#3b82f6" />
    {/* 手 */}
    <ellipse cx="268" cy="98" rx="5" ry="4" fill="#fcd9c4" />
    {/* 前景点缀：小心跳符号 */}
    <path d="M 360 40 Q 355 35 348 37 Q 341 39 343 46 Q 346 53 355 58 Q 364 53 367 46 Q 369 39 362 37 Z" fill="#3b82f6" />
    {/* 底部装饰 */}
    <circle cx="370" cy="130" r="3" fill="#1e40af" opacity="0.3" />
  </svg>
);

// 7. MDQ - 心境障碍问卷：双向波浪 + 两张侧脸
export const Illust_mdq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="mdq-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
      <linearGradient id="mdq-wave" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#93c5fd" />
        <stop offset="50%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1e40af" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#mdq-bg)" />
    {/* 远景装饰 */}
    <circle cx="50" cy="30" r="12" fill="#dbeafe" />
    <circle cx="350" cy="120" r="10" fill="#dbeafe" />
    <circle cx="70" cy="115" r="5" fill="#93c5fd" opacity="0.5" />
    {/* 中景：双向波浪贯穿画面 */}
    <path d="M 20 75 Q 70 30 120 75 Q 170 120 220 75 Q 270 30 320 75 Q 350 100 380 75"
      stroke="url(#mdq-wave)" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* 左侧：高兴脸（上扬侧） */}
    <circle cx="110" cy="50" r="28" fill="#93c5fd" />
    {/* 笑脸眼睛（弯月形） */}
    <path d="M 95 45 Q 100 38 105 45" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 115 45 Q 120 38 125 45" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 大笑嘴 */}
    <path d="M 92 60 Q 110 78 128 60" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 太阳光芒（左侧兴奋） */}
    <line x1="60" y1="25" x2="68" y2="28" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
    <line x1="50" y1="50" x2="58" y2="52" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
    <line x1="55" y1="75" x2="63" y2="72" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
    {/* 右侧：低落脸（下沉侧） */}
    <circle cx="300" cy="95" r="28" fill="#3b82f6" />
    {/* 悲伤眼睛 */}
    <circle cx="288" cy="92" r="2.5" fill="#dbeafe" />
    <circle cx="312" cy="92" r="2.5" fill="#dbeafe" />
    {/* 嘴角向下 */}
    <path d="M 285 110 Q 300 100 315 110" stroke="#dbeafe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 雨点（右侧悲伤） */}
    <ellipse cx="345" cy="75" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="355" cy="95" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="340" cy="110" rx="2" ry="5" fill="#93c5fd" />
    {/* 前景装饰点 */}
    <circle cx="200" cy="130" r="3" fill="#1e40af" opacity="0.3" />
    <circle cx="30" cy="125" r="2.5" fill="#3b82f6" opacity="0.4" />
  </svg>
);

// 8. PHQ-9 - 患者健康问卷（抑郁筛查）：医疗十字 + 悲伤的人
export const Illust_phq9 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="phq9-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#phq9-bg)" />
    {/* 远景：云朵 */}
    <ellipse cx="60" cy="28" rx="30" ry="12" fill="#dbeafe" />
    <ellipse cx="90" cy="22" rx="22" ry="10" fill="#dbeafe" />
    <circle cx="360" cy="25" r="12" fill="#dbeafe" />
    {/* 中景左侧：医疗十字 */}
    <g transform="translate(100, 75)">
      {/* 十字外圆 */}
      <circle cx="0" cy="0" r="38" fill="#93c5fd" opacity="0.4" />
      {/* 十字 */}
      <rect x="-8" y="-28" width="16" height="56" fill="#3b82f6" rx="3" />
      <rect x="-28" y="-8" width="56" height="16" fill="#3b82f6" rx="3" />
      {/* 十字高光 */}
      <rect x="-5" y="-25" width="4" height="50" fill="#93c5fd" opacity="0.5" rx="2" />
    </g>
    {/* 中景右侧：悲伤低头的人 */}
    {/* 身体 */}
    <path d="M 270 90 L 262 140 L 320 140 L 312 90 Z" fill="#1e40af" />
    {/* 头（低垂） */}
    <ellipse cx="292" cy="75" rx="17" ry="16" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 275 70 Q 276 55 290 52 Q 306 53 310 68 Q 307 62 300 60 Q 292 58 285 60 Q 278 62 276 68 Z" fill="#1e40af" />
    {/* 眼睛（闭着向下） */}
    <path d="M 284 78 Q 288 80 292 78" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* 嘴角向下 */}
    <path d="M 286 88 Q 290 92 294 88" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" transform="rotate(180 290 90)" />
    {/* 手在身侧 */}
    <ellipse cx="272" cy="105" rx="5" ry="4" fill="#fcd9c4" />
    {/* 地面 */}
    <rect x="250" y="140" width="110" height="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景：掉落的花瓣/水滴 */}
    <ellipse cx="230" cy="120" rx="3" ry="5" fill="#3b82f6" opacity="0.6" />
    <circle cx="350" cy="125" r="3" fill="#93c5fd" opacity="0.5" />
  </svg>
);

// 9. GAD-7 - 广泛性焦虑量表：蓝色圆环环绕 + 忧虑的人
export const Illust_gad7 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="gad7-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#gad7-bg)" />
    {/* 远景：装饰圆点 */}
    <circle cx="40" cy="30" r="8" fill="#dbeafe" />
    <circle cx="60" cy="120" r="5" fill="#dbeafe" />
    <circle cx="370" cy="30" r="6" fill="#dbeafe" />
    {/* 中景：多层同心圆环（表示广泛性担忧） */}
    <circle cx="280" cy="75" r="60" fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="4,3" opacity="0.7" />
    <circle cx="280" cy="75" r="48" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeDasharray="6,4" opacity="0.8" />
    <circle cx="280" cy="75" r="36" fill="#dbeafe" opacity="0.5" />
    {/* 圆环上的装饰点 */}
    <circle cx="280" cy="15" r="3" fill="#93c5fd" />
    <circle cx="340" cy="75" r="2.5" fill="#3b82f6" />
    <circle cx="220" cy="75" r="2.5" fill="#93c5fd" />
    <circle cx="280" cy="135" r="3" fill="#1e40af" />
    {/* 中间的忧虑的人 */}
    {/* 身体 */}
    <path d="M 262 90 L 258 118 L 302 118 L 298 90 Z" fill="#3b82f6" />
    {/* 头 */}
    <ellipse cx="280" cy="72" rx="15" ry="14" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 265 68 Q 267 55 280 53 Q 293 54 296 66 Q 293 61 288 60 Q 280 58 273 60 Q 268 61 266 66 Z" fill="#1e40af" />
    {/* 忧虑表情（皱眉+圆眼） */}
    <path d="M 272 66 Q 274 62 276 66" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 284 66 Q 286 62 288 66" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="274" cy="72" r="1.8" fill="#1e40af" />
    <circle cx="286" cy="72" r="1.8" fill="#1e40af" />
    {/* 嘴角向下 */}
    <path d="M 275 82 Q 280 86 285 82" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" transform="rotate(180 280 84)" />
    {/* 手（放在身前，焦虑姿态） */}
    <ellipse cx="272" cy="100" rx="4" ry="3" fill="#fcd9c4" />
    <ellipse cx="288" cy="100" rx="4" ry="3" fill="#fcd9c4" />
    {/* 左侧装饰：漂浮的小圆点（担忧思绪） */}
    <circle cx="120" cy="45" r="6" fill="#93c5fd" />
    <circle cx="150" cy="70" r="4" fill="#3b82f6" />
    <circle cx="100" cy="90" r="5" fill="#3b82f6" />
    <circle cx="140" cy="115" r="3" fill="#1e40af" />
    <circle cx="80" cy="60" r="3" fill="#1e40af" />
    {/* 前景装饰 */}
    <circle cx="30" cy="130" r="2" fill="#93c5fd" opacity="0.5" />
  </svg>
);

// 10. EPDS - 爱丁堡产后抑郁量表：妈妈抱婴儿 + 心电图
export const Illust_epds = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="epds-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#epds-bg)" />
    {/* 远景：心电图波形（背景淡色） */}
    <path d="M 20 35 L 60 35 L 66 35 L 70 22 L 74 48 L 78 15 L 82 55 L 86 35 L 140 35"
      stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
    <circle cx="50" cy="120" r="10" fill="#dbeafe" />
    <circle cx="80" cy="105" r="5" fill="#dbeafe" />
    {/* 中景右侧：妈妈抱婴儿 */}
    {/* 妈妈身体 */}
    <path d="M 250 75 L 242 140 L 325 140 L 318 75 Z" fill="#3b82f6" />
    {/* 妈妈的头（微低，看向婴儿） */}
    <ellipse cx="278" cy="55" rx="20" ry="19" fill="#fcd9c4" />
    {/* 妈妈的头发 */}
    <path d="M 258 50 Q 260 30 278 28 Q 298 30 302 50 Q 298 42 290 40 Q 280 38 272 40 Q 263 42 260 48 Z" fill="#1e40af" />
    {/* 妈妈表情：略带忧虑 */}
    <path d="M 268 55 Q 272 52 276 55" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="272" cy="62" r="1.8" fill="#1e40af" />
    {/* 嘴角微平 */}
    <path d="M 270 72 Q 276 74 282 72" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* 婴儿 */}
    <ellipse cx="310" cy="95" rx="14" ry="12" fill="#fcd9c4" />
    {/* 婴儿身体（襁褓） */}
    <path d="M 298 105 L 295 135 L 330 135 L 327 105 Z" fill="#93c5fd" />
    {/* 婴儿的脸（闭眼睡觉） */}
    <path d="M 303 93 Q 306 91 309 93" stroke="#1e40af" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    <path d="M 313 93 Q 316 91 319 93" stroke="#1e40af" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    {/* 婴儿小嘴 */}
    <ellipse cx="311" cy="100" rx="2" ry="1.2" fill="#e8b89a" />
    {/* 妈妈的手臂抱着婴儿 */}
    <path d="M 290 80 L 298 110 L 308 108 L 300 82 Z" fill="#3b82f6" />
    {/* 妈妈的手 */}
    <ellipse cx="303" cy="110" rx="5" ry="3.5" fill="#fcd9c4" />
    {/* 左侧小心形（温暖但有忧虑） */}
    <path d="M 100 80 Q 93 72 85 75 Q 77 78 79 88 Q 83 98 100 108 Q 117 98 121 88 Q 123 78 115 75 Q 107 72 100 80 Z" fill="#93c5fd" opacity="0.7" />
    {/* 小泪珠（妈妈的忧虑） */}
    <path d="M 262 68 Q 258 76 262 80 Q 266 76 262 68 Z" fill="#3b82f6" opacity="0.7" />
    {/* 前景装饰 */}
    <circle cx="360" cy="130" r="3" fill="#93c5fd" opacity="0.5" />
  </svg>
);

// 11. HCL-32 - 轻躁狂自评量表：向上的箭头 + 兴奋的人
export const Illust_hcl32 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="hcl32-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#hcl32-bg)" />
    {/* 远景：放射状光芒 */}
    <g opacity="0.3">
      <line x1="320" y1="75" x2="360" y2="40" stroke="#93c5fd" strokeWidth="2" />
      <line x1="320" y1="75" x2="370" y2="75" stroke="#93c5fd" strokeWidth="2" />
      <line x1="320" y1="75" x2="355" y2="115" stroke="#93c5fd" strokeWidth="2" />
    </g>
    <circle cx="50" cy="30" r="10" fill="#dbeafe" />
    <circle cx="70" cy="120" r="6" fill="#dbeafe" />
    {/* 中景左侧：多个向上箭头 */}
    <path d="M 80 130 L 80 60 L 70 60 L 90 35 L 110 60 L 100 60 L 100 130 Z" fill="#1e40af" />
    <path d="M 130 130 L 130 75 L 122 75 L 138 50 L 154 75 L 146 75 L 146 130 Z" fill="#3b82f6" />
    <path d="M 175 130 L 175 90 L 168 90 L 180 70 L 192 90 L 185 90 L 185 130 Z" fill="#93c5fd" />
    {/* 中景右侧：兴奋的人（双臂高举） */}
    {/* 身体 */}
    <path d="M 285 85 L 278 140 L 328 140 L 322 85 Z" fill="#3b82f6" />
    {/* 头 */}
    <circle cx="303" cy="65" r="22" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 281 58 Q 283 38 303 35 Q 325 36 327 58 Q 323 50 315 47 Q 305 45 295 48 Q 287 50 283 56 Z" fill="#1e40af" />
    {/* 兴奋表情：睁大眼睛 + 大笑 */}
    <ellipse cx="294" cy="62" rx="3.5" ry="4" fill="#1e40af" />
    <ellipse cx="312" cy="62" rx="3.5" ry="4" fill="#1e40af" />
    <circle cx="295" cy="60" r="1" fill="#fff" />
    <circle cx="313" cy="60" r="1" fill="#fff" />
    {/* 大笑嘴 */}
    <path d="M 292 75 Q 303 88 314 75" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 双臂高举 */}
    <path d="M 285 88 L 265 45 L 278 42 L 295 80 Z" fill="#3b82f6" />
    <path d="M 322 88 L 342 45 L 330 42 L 313 80 Z" fill="#3b82f6" />
    {/* 拳头 */}
    <circle cx="268" cy="43" r="5" fill="#fcd9c4" />
    <circle cx="340" cy="43" r="5" fill="#fcd9c4" />
    {/* 地面 */}
    <rect x="260" y="140" width="90" height="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景点缀：小星星 */}
    <path d="M 360 55 L 362 60 L 367 61 L 363 65 L 364 70 L 360 67 L 356 70 L 357 65 L 353 61 L 358 60 Z" fill="#93c5fd" />
    <path d="M 250 30 L 251 34 L 255 35 L 252 38 L 253 42 L 250 40 L 247 42 L 248 38 L 245 35 L 249 34 Z" fill="#3b82f6" />
  </svg>
);

// 12. BDI-II - 贝克抑郁量表第二版：哭泣的人 + 阴暗房间
export const Illust_bdi2 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bdi2-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d6e4ff" />
        <stop offset="100%" stopColor="#b3c7f5" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bdi2-bg)" />
    {/* 远景：阴暗房间的窗户/墙 */}
    <rect x="20" y="20" width="80" height="110" fill="#93c5fd" opacity="0.4" rx="3" />
    {/* 窗户阴影条纹 */}
    <line x1="45" y1="20" x2="45" y2="130" stroke="#3b82f6" strokeWidth="2" opacity="0.3" />
    <line x1="75" y1="20" x2="75" y2="130" stroke="#3b82f6" strokeWidth="2" opacity="0.3" />
    <line x1="20" y1="55" x2="100" y2="55" stroke="#3b82f6" strokeWidth="2" opacity="0.3" />
    <line x1="20" y1="95" x2="100" y2="95" stroke="#3b82f6" strokeWidth="2" opacity="0.3" />
    {/* 中景右侧：坐着抱膝哭泣的人 */}
    {/* 身体（蜷缩） */}
    <path d="M 260 90 L 250 140 L 340 140 L 330 90 Z" fill="#1e40af" />
    {/* 膝盖 */}
    <ellipse cx="295" cy="88" rx="45" ry="18" fill="#3b82f6" />
    {/* 头（埋在膝盖上） */}
    <ellipse cx="290" cy="65" rx="22" ry="21" fill="#fcd9c4" />
    {/* 头发（凌乱感） */}
    <path d="M 268 60 Q 270 38 290 35 Q 312 36 316 58 Q 312 50 305 48 Q 295 46 285 48 Q 275 50 271 56 Z" fill="#1e40af" />
    {/* 几缕乱发 */}
    <path d="M 272 48 Q 265 42 260 48" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 312 50 Q 320 45 325 52" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* 眼睛（闭着哭） */}
    <path d="M 280 68 Q 285 72 290 68" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* 泪珠 */}
    <path d="M 282 75 Q 278 88 282 93 Q 286 88 282 75 Z" fill="#3b82f6" />
    <path d="M 300 78 Q 297 88 300 93 Q 303 88 300 78 Z" fill="#3b82f6" />
    {/* 手臂抱着膝盖 */}
    <path d="M 262 95 L 255 78 L 268 75 L 278 92 Z" fill="#1e40af" />
    <path d="M 328 95 L 338 78 L 325 75 L 315 92 Z" fill="#1e40af" />
    {/* 手 */}
    <ellipse cx="260" cy="78" rx="5" ry="4" fill="#fcd9c4" />
    {/* 地面 */}
    <rect x="240" y="140" width="130" height="3" fill="#93c5fd" opacity="0.5" />
    {/* 前景：落下的泪滴形状 */}
    <ellipse cx="275" cy="120" rx="2.5" ry="4" fill="#93c5fd" opacity="0.7" />
    <ellipse cx="310" cy="125" rx="2" ry="3.5" fill="#93c5fd" opacity="0.6" />
    {/* 角落阴影感 */}
    <circle cx="370" cy="30" r="4" fill="#1e40af" opacity="0.2" />
  </svg>
);

// 13. BAI - 贝克焦虑量表：烦躁的人 + 乱线团
export const Illust_bai = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bai-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bai-bg)" />
    {/* 远景装饰 */}
    <circle cx="40" cy="25" r="8" fill="#dbeafe" />
    <circle cx="360" cy="125" r="6" fill="#dbeafe" />
    <path d="M 30 120 Q 45 115 60 120" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* 中景左侧：乱线团（混乱思绪） */}
    <g transform="translate(110, 75)">
      {/* 大线团 */}
      <circle cx="0" cy="0" r="32" fill="none" stroke="#93c5fd" strokeWidth="3" />
      <path d="M -25 -15 Q -10 -25 10 -15 Q 25 -5 20 15 Q 10 28 -10 22 Q -28 15 -25 -5"
        stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M -18 -8 Q -5 -18 15 -8 Q 25 2 18 18 Q 5 25 -12 18"
        stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M -12 0 Q 0 -10 12 0 Q 18 10 8 16 Q -2 18 -10 10"
        stroke="#3b82f6" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* 散出来的线头 */}
      <path d="M -30 -20 Q -40 -25 -45 -15" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M 28 22 Q 38 28 42 18" stroke="#3b82f6" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M -20 28 Q -25 38 -15 42" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* 小线团 */}
      <circle cx="-50" cy="25" r="12" fill="none" stroke="#3b82f6" strokeWidth="2.5" />
      <path d="M -55 22 Q -48 18 -45 25 Q -43 32 -50 35" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 中景右侧：烦躁抓头的人 */}
    {/* 身体 */}
    <path d="M 270 90 L 262 140 L 325 140 L 318 90 Z" fill="#3b82f6" />
    {/* 头 */}
    <circle cx="295" cy="65" r="23" fill="#fcd9c4" />
    {/* 头发（凌乱竖起） */}
    <path d="M 272 60 Q 274 35 295 32 Q 316 33 320 58 Q 316 48 308 46 Q 300 44 292 46 Q 282 48 276 56 Z" fill="#1e40af" />
    {/* 竖起的乱发 */}
    <path d="M 278 42 L 272 22" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 290 38 L 288 18" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 302 38 L 305 18" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 314 42 L 322 25" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    {/* 烦躁表情：皱眉 + 眼睛睁大 + 张嘴 */}
    <path d="M 282 58 Q 286 53 290 58" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 300 58 Q 304 53 308 58" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="286" cy="65" r="2.5" fill="#1e40af" />
    <circle cx="304" cy="65" r="2.5" fill="#1e40af" />
    {/* 张嘴（烦躁） */}
    <ellipse cx="295" cy="80" rx="5" ry="4" fill="#1e40af" />
    {/* 双手抓头 */}
    <path d="M 272 62 L 260 50 L 268 42 L 282 55 Z" fill="#3b82f6" />
    <path d="M 318 62 L 330 50 L 322 42 L 308 55 Z" fill="#3b82f6" />
    {/* 手 */}
    <ellipse cx="263" cy="48" r="5" ry="4" fill="#fcd9c4" />
    <ellipse cx="327" cy="48" r="5" ry="4" fill="#fcd9c4" />
    {/* 汗珠 */}
    <path d="M 325 65 Q 321 75 325 80 Q 329 75 325 65 Z" fill="#3b82f6" />
    {/* 地面 */}
    <rect x="250" y="140" width="100" height="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景装饰 */}
    <circle cx="370" cy="35" r="3" fill="#1e40af" opacity="0.3" />
  </svg>
);

// 14. CESD - 流调中心抑郁量表：人群剪影 + 低头的人
export const Illust_cesd = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="cesd-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#cesd-bg)" />
    {/* 远景：云/太阳 */}
    <ellipse cx="50" cy="25" rx="28" ry="11" fill="#dbeafe" />
    <ellipse cx="78" cy="20" rx="20" ry="9" fill="#dbeafe" />
    <circle cx="350" cy="30" r="12" fill="#93c5fd" opacity="0.6" />
    {/* 中景：一排人的剪影（都低着头） */}
    {/* 第1个人（最左，最远，最浅） */}
    <circle cx="80" cy="80" r="10" fill="#93c5fd" />
    <path d="M 71 90 L 67 130 L 93 130 L 89 90 Z" fill="#93c5fd" />
    <ellipse cx="80" cy="82" rx="9" ry="8" fill="#93c5fd" />
    {/* 第2个人 */}
    <circle cx="120" cy="78" r="12" fill="#93c5fd" />
    <path d="M 109 90 L 104 130 L 134 130 L 130 90 Z" fill="#93c5fd" />
    <ellipse cx="120" cy="80" rx="11" ry="9" fill="#93c5fd" />
    {/* 第3个人 */}
    <circle cx="165" cy="75" r="14" fill="#3b82f6" />
    <path d="M 152 89 L 147 130 L 180 130 L 176 89 Z" fill="#3b82f6" />
    <ellipse cx="165" cy="77" rx="13" ry="11" fill="#3b82f6" />
    {/* 第4个人（主人物，最突出，低头最深） */}
    <circle cx="220" cy="72" r="17" fill="#1e40af" />
    <path d="M 204 89 L 198 130 L 238 130 L 232 89 Z" fill="#1e40af" />
    <ellipse cx="220" cy="75" rx="16" ry="13" fill="#1e40af" />
    {/* 第5个人 */}
    <circle cx="275" cy="78" r="14" fill="#3b82f6" />
    <path d="M 262 92 L 258 130 L 290 130 L 286 92 Z" fill="#3b82f6" />
    <ellipse cx="275" cy="80" rx="13" ry="10" fill="#3b82f6" />
    {/* 第6个人 */}
    <circle cx="320" cy="82" r="12" fill="#93c5fd" />
    <path d="M 309 94 L 306 130 L 334 130 L 331 94 Z" fill="#93c5fd" />
    <ellipse cx="320" cy="84" rx="11" ry="9" fill="#93c5fd" />
    {/* 第7个人（最右） */}
    <circle cx="360" cy="85" r="10" fill="#93c5fd" />
    <path d="M 351 95 L 349 130 L 371 130 L 369 95 Z" fill="#93c5fd" />
    <ellipse cx="360" cy="87" rx="9" ry="7" fill="#93c5fd" />
    {/* 地面线 */}
    <rect x="50" y="130" width="320" height="3" fill="#93c5fd" opacity="0.6" rx="1.5" />
    {/* 前景装饰点 */}
    <circle cx="30" cy="135" r="2" fill="#3b82f6" opacity="0.4" />
    <circle cx="380" cy="125" r="2.5" fill="#1e40af" opacity="0.3" />
  </svg>
);

// 15. DASS-21 - 抑郁焦虑压力量表：三个圆环 + 连线
export const Illust_dass21 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="dass21-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#dass21-bg)" />
    {/* 远景装饰 */}
    <circle cx="30" cy="30" r="10" fill="#dbeafe" />
    <circle cx="370" cy="125" r="8" fill="#dbeafe" />
    <path d="M 25 110 Q 40 105 55 110" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* 连线（连接三个圆环） */}
    <path d="M 115 75 L 185 75" stroke="#93c5fd" strokeWidth="2.5" strokeDasharray="4,3" strokeLinecap="round" />
    <path d="M 235 75 L 305 75" stroke="#93c5fd" strokeWidth="2.5" strokeDasharray="4,3" strokeLinecap="round" />
    {/* 圆环1：抑郁（深色，占比高） */}
    <g transform="translate(95, 75)">
      <circle cx="0" cy="0" r="32" fill="#dbeafe" />
      {/* 环形分段 */}
      <path d="M 0 -32 A 32 32 0 1 1 -28 -15 Z" fill="#1e40af" />
      <path d="M -28 -15 A 32 32 0 0 1 -32 0 Z" fill="#3b82f6" />
      {/* 内圈 */}
      <circle cx="0" cy="0" r="18" fill="#e6f0ff" />
      {/* 中心图标：向下箭头（抑郁） */}
      <path d="M 0 -8 L 0 8 L -5 3 M 0 8 L 5 3" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* 圆环2：焦虑（中色） */}
    <g transform="translate(200, 75)">
      <circle cx="0" cy="0" r="32" fill="#dbeafe" />
      {/* 环形分段 */}
      <path d="M 0 -32 A 32 32 0 1 1 -18 26 Z" fill="#3b82f6" />
      <path d="M -18 26 A 32 32 0 0 1 -32 0 Z" fill="#93c5fd" />
      <circle cx="0" cy="0" r="18" fill="#e6f0ff" />
      {/* 中心图标：波浪（焦虑） */}
      <path d="M -8 0 Q -4 -5 0 0 Q 4 5 8 0" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
    {/* 圆环3：压力（浅色） */}
    <g transform="translate(305, 75)">
      <circle cx="0" cy="0" r="32" fill="#dbeafe" />
      {/* 环形分段 */}
      <path d="M 0 -32 A 32 32 0 1 1 10 30 Z" fill="#93c5fd" />
      <path d="M 10 30 A 32 32 0 0 1 -20 25 Z" fill="#3b82f6" />
      <circle cx="0" cy="0" r="18" fill="#e6f0ff" />
      {/* 中心图标：闪电（压力） */}
      <path d="M 2 -10 L -5 2 L 0 2 L -3 10 L 6 -2 L 1 -2 Z" fill="#93c5fd" stroke="#1e40af" strokeWidth="1" />
    </g>
    {/* 标签小圆点 */}
    <circle cx="95" cy="120" r="4" fill="#1e40af" />
    <circle cx="200" cy="120" r="4" fill="#3b82f6" />
    <circle cx="305" cy="120" r="4" fill="#93c5fd" />
    {/* 前景点缀 */}
    <circle cx="370" cy="40" r="3" fill="#1e40af" opacity="0.3" />
    <circle cx="50" cy="125" r="2.5" fill="#3b82f6" opacity="0.4" />
  </svg>
);

// 16. MAACL - 多项情感形容词检核表：多张人脸表情排列
export const Illust_maacl = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="maacl-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#maacl-bg)" />
    {/* 远景装饰 */}
    <circle cx="40" cy="25" r="8" fill="#dbeafe" />
    <circle cx="365" cy="125" r="6" fill="#dbeafe" />
    <path d="M 25 115 Q 40 110 55 115" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* 第一排脸（4个） */}
    {/* 脸1：开心（左上） */}
    <g transform="translate(75, 48)">
      <circle cx="0" cy="0" r="20" fill="#93c5fd" />
      <path d="M -8 -5 Q -4 -10 0 -5 Q 4 -10 8 -5" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M -7 8 Q 0 15 7 8" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 脸2：悲伤（中上） */}
    <g transform="translate(145, 45)">
      <circle cx="0" cy="0" r="22" fill="#3b82f6" />
      <circle cx="-7" cy="-3" r="2" fill="#dbeafe" />
      <circle cx="7" cy="-3" r="2" fill="#dbeafe" />
      <path d="M -6 10 Q 0 5 6 10" stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 脸3：愤怒/紧张（右上偏左） */}
    <g transform="translate(220, 48)">
      <circle cx="0" cy="0" r="20" fill="#1e40af" />
      <path d="M -8 -5 L -3 -3" stroke="#dbeafe" strokeWidth="2" strokeLinecap="round" />
      <path d="M 8 -5 L 3 -3" stroke="#dbeafe" strokeWidth="2" strokeLinecap="round" />
      <path d="M -5 8 L 0 6 L 5 8" stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 脸4：惊讶（右上） */}
    <g transform="translate(295, 52)">
      <circle cx="0" cy="0" r="18" fill="#93c5fd" />
      <circle cx="-6" cy="-3" r="2.5" fill="#1e40af" />
      <circle cx="6" cy="-3" r="2.5" fill="#1e40af" />
      <ellipse cx="0" cy="8" rx="3" ry="4" fill="#1e40af" />
    </g>
    {/* 第二排脸（3个） */}
    {/* 脸5：平静（左下） */}
    <g transform="translate(110, 105)">
      <circle cx="0" cy="0" r="18" fill="#3b82f6" />
      <circle cx="-6" cy="-3" r="1.8" fill="#dbeafe" />
      <circle cx="6" cy="-3" r="1.8" fill="#dbeafe" />
      <line x1="-5" y1="7" x2="5" y2="7" stroke="#dbeafe" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* 脸6：厌恶/不满（中下） */}
    <g transform="translate(185, 105)">
      <circle cx="0" cy="0" r="18" fill="#1e40af" />
      <path d="M -7 -3 L -2 -1" stroke="#dbeafe" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 7 -3 L 2 -1" stroke="#dbeafe" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M -5 9 Q 0 5 5 9" stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 脸7：疲惫/困倦（右下） */}
    <g transform="translate(260, 102)">
      <circle cx="0" cy="0" r="20" fill="#93c5fd" />
      <path d="M -8 -3 L -2 -2" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M 8 -3 L 2 -2" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M -5 8 Q 0 10 5 8" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
    {/* 装饰小点 */}
    <circle cx="345" cy="95" r="5" fill="#3b82f6" />
    <circle cx="55" cy="75" r="4" fill="#1e40af" opacity="0.7" />
    <circle cx="350" cy="35" r="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景装饰 */}
    <circle cx="25" cy="130" r="2" fill="#3b82f6" opacity="0.4" />
  </svg>
);

// 17. MADRS - 蒙哥马利抑郁量表（他评）：低落的人 + 量表标尺
export const Illust_madrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="madrs-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#madrs-bg)" />
    {/* 远景装饰 */}
    <ellipse cx="60" cy="28" rx="25" ry="10" fill="#dbeafe" />
    <ellipse cx="85" cy="22" rx="18" ry="8" fill="#dbeafe" />
    <circle cx="360" cy="125" r="6" fill="#dbeafe" />
    {/* 中景左侧：低头坐着的人 */}
    {/* 身体 */}
    <path d="M 115 85 L 108 140 L 165 140 L 158 85 Z" fill="#3b82f6" />
    {/* 头（低垂，偏向一侧） */}
    <ellipse cx="138" cy="65" rx="19" ry="18" fill="#fcd9c4" />
    {/* 头发 */}
    <path d="M 119 60 Q 120 42 138 38 Q 157 40 162 58 Q 158 50 150 48 Q 140 46 132 48 Q 124 50 121 57 Z" fill="#1e40af" />
    {/* 眼睛（闭着） */}
    <path d="M 129 68 Q 134 70 139 68" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* 嘴角向下 */}
    <path d="M 130 78 Q 135 82 140 78" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" transform="rotate(180 135 80)" />
    {/* 手放在腿上 */}
    <ellipse cx="122" cy="105" rx="6" ry="4" fill="#fcd9c4" />
    {/* 中景右侧：评估标尺 */}
    <g transform="translate(300, 30)">
      {/* 标尺外框 */}
      <rect x="0" y="0" width="16" height="90" fill="#dbeafe" rx="4" />
      {/* 刻度线 */}
      <line x1="0" y1="15" x2="16" y2="15" stroke="#93c5fd" strokeWidth="1" />
      <line x1="0" y1="30" x2="16" y2="30" stroke="#93c5fd" strokeWidth="1" />
      <line x1="0" y1="45" x2="16" y2="45" stroke="#93c5fd" strokeWidth="1" />
      <line x1="0" y1="60" x2="16" y2="60" stroke="#93c5fd" strokeWidth="1" />
      <line x1="0" y1="75" x2="16" y2="75" stroke="#93c5fd" strokeWidth="1" />
      {/* 填充进度（表示抑郁程度约60%） */}
      <rect x="0" y="50" width="16" height="40" fill="#3b82f6" rx="0" />
      <rect x="0" y="75" width="16" height="15" fill="#1e40af" rx="0 0 4 4" />
      {/* 游标/指示器 */}
      <circle cx="8" cy="50" r="6" fill="#fff" stroke="#1e40af" strokeWidth="2" />
    </g>
    {/* 评分数字标记 */}
    <text x="330" y="45" fill="#1e40af" fontSize="10" fontFamily="sans-serif" fontWeight="bold">0</text>
    <text x="330" y="90" fill="#1e40af" fontSize="10" fontFamily="sans-serif" fontWeight="bold">6</text>
    <text x="330" y="120" fill="#1e40af" fontSize="10" fontFamily="sans-serif" fontWeight="bold">10</text>
    {/* 地面 */}
    <rect x="95" y="140" width="100" height="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景点缀 */}
    <circle cx="230" cy="130" r="3" fill="#3b82f6" opacity="0.4" />
    <circle cx="250" cy="125" r="2" fill="#93c5fd" opacity="0.5" />
  </svg>
);

// 18. YMRS - 杨氏躁狂量表（他评）：能量迸发的人 + 星芒
export const Illust_ymrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ymrs-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
      <radialGradient id="ymrs-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ymrs-bg)" />
    {/* 远景：光晕 */}
    <ellipse cx="280" cy="65" rx="80" ry="60" fill="url(#ymrs-glow)" />
    <circle cx="50" cy="30" r="10" fill="#dbeafe" />
    <circle cx="75" cy="120" r="6" fill="#dbeafe" />
    {/* 星芒射线（背景层） */}
    <g stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
      <line x1="280" y1="10" x2="280" y2="25" />
      <line x1="280" y1="125" x2="280" y2="140" />
      <line x1="210" y1="65" x2="225" y2="65" />
      <line x1="335" y1="65" x2="350" y2="65" />
      <line x1="230" y1="25" x2="240" y2="35" />
      <line x1="320" y1="25" x2="330" y2="35" />
      <line x1="230" y1="105" x2="240" y2="95" />
      <line x1="320" y1="105" x2="330" y2="95" />
    </g>
    {/* 中景：向上伸展双臂的人 */}
    {/* 身体 */}
    <path d="M 262 90 L 255 140 L 305 140 L 298 90 Z" fill="#3b82f6" />
    {/* 头 */}
    <circle cx="282" cy="70" r="22" fill="#fcd9c4" />
    {/* 头发（飞扬感） */}
    <path d="M 260 62 Q 262 38 282 35 Q 304 36 308 60 Q 304 50 295 48 Q 285 46 276 48 Q 267 50 263 58 Z" fill="#1e40af" />
    {/* 兴奋表情：大笑 */}
    <ellipse cx="273" cy="67" r="3.5" ry="4" fill="#1e40af" />
    <ellipse cx="291" cy="67" r="3.5" ry="4" fill="#1e40af" />
    <circle cx="274" cy="65" r="1" fill="#fff" />
    <circle cx="292" cy="65" r="1" fill="#fff" />
    {/* 大笑嘴 */}
    <path d="M 272 80 Q 282 92 292 80" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* 双臂向上伸展 */}
    <path d="M 262 92 L 245 35 L 258 32 L 275 85 Z" fill="#3b82f6" />
    <path d="M 298 92 L 315 35 L 302 32 L 285 85 Z" fill="#3b82f6" />
    {/* 张开的手 */}
    <ellipse cx="248" cy="33" r="6" ry="5" fill="#fcd9c4" />
    <ellipse cx="312" cy="33" r="6" ry="5" fill="#fcd9c4" />
    {/* 手指（简化） */}
    <line x1="244" y1="28" x2="240" y2="24" stroke="#fcd9c4" strokeWidth="2" strokeLinecap="round" />
    <line x1="248" y1="27" x2="247" y2="22" stroke="#fcd9c4" strokeWidth="2" strokeLinecap="round" />
    <line x1="252" y1="28" x2="253" y2="23" stroke="#fcd9c4" strokeWidth="2" strokeLinecap="round" />
    <line x1="308" y1="28" x2="307" y2="23" stroke="#fcd9c4" strokeWidth="2" strokeLinecap="round" />
    <line x1="312" y1="27" x2="313" y2="22" stroke="#fcd9c4" strokeWidth="2" strokeLinecap="round" />
    <line x1="316" y1="28" x2="320" y2="24" stroke="#fcd9c4" strokeWidth="2" strokeLinecap="round" />
    {/* 星芒（前景层，更亮） */}
    <g fill="#1e40af">
      <path d="M 340 45 L 342 50 L 347 51 L 343 54 L 344 59 L 340 56 L 336 59 L 337 54 L 333 51 L 338 50 Z" />
    </g>
    <g fill="#3b82f6">
      <path d="M 220 30 L 222 34 L 226 35 L 223 38 L 224 42 L 220 40 L 216 42 L 217 38 L 214 35 L 218 34 Z" />
    </g>
    <g fill="#93c5fd">
      <path d="M 360 110 L 362 114 L 366 115 L 363 118 L 364 122 L 360 120 L 356 122 L 357 118 L 354 115 L 358 114 Z" />
    </g>
    {/* 地面 */}
    <rect x="240" y="140" width="80" height="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景点缀 */}
    <circle cx="30" cy="130" r="3" fill="#3b82f6" opacity="0.4" />
  </svg>
);

// 19. STAI - 状态特质焦虑问卷：几何图形 + 波浪 + 圆
export const Illust_stai = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="stai-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#stai-bg)" />
    {/* 远景装饰 */}
    <circle cx="40" cy="25" r="8" fill="#dbeafe" />
    <circle cx="370" cy="125" r="7" fill="#dbeafe" />
    {/* 背景波浪（横向贯穿，淡色） */}
    <path d="M 20 60 Q 50 50 80 60 Q 110 70 140 60 Q 170 50 200 60 Q 230 70 260 60 Q 290 50 320 60 Q 350 70 380 60"
      stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
    <path d="M 20 100 Q 50 90 80 100 Q 110 110 140 100 Q 170 90 200 100 Q 230 110 260 100 Q 290 90 320 100 Q 350 110 380 100"
      stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" />
    {/* 几何图形组合（偏右为主） */}
    {/* 大圆（状态焦虑 - 当下） */}
    <circle cx="290" cy="55" r="28" fill="#1e40af" opacity="0.9" />
    <circle cx="290" cy="55" r="20" fill="#3b82f6" />
    <circle cx="285" cy="50" r="6" fill="#dbeafe" opacity="0.7" />
    {/* 正方形（特质焦虑 - 稳定） */}
    <rect x="230" y="80" width="35" height="35" fill="#3b82f6" rx="4" transform="rotate(15 247 97)" />
    <rect x="237" y="87" width="21" height="21" fill="#93c5fd" rx="2" transform="rotate(15 247 97)" />
    {/* 三角形（另一个维度） */}
    <path d="M 330 115 L 355 115 L 342 90 Z" fill="#93c5fd" />
    <path d="M 336 110 L 348 110 L 342 98 Z" fill="#dbeafe" />
    {/* 左侧小几何体 */}
    {/* 小圆 */}
    <circle cx="100" cy="45" r="15" fill="#93c5fd" />
    <circle cx="100" cy="45" r="8" fill="#3b82f6" opacity="0.6" />
    {/* 小方块 */}
    <rect x="70" y="85" width="20" height="20" fill="#3b82f6" rx="3" />
    <rect x="75" y="90" width="10" height="10" fill="#dbeafe" rx="2" />
    {/* 小三角 */}
    <path d="M 130 100 L 150 100 L 140 82 Z" fill="#1e40af" />
    <path d="M 135 95 L 145 95 L 140 87 Z" fill="#93c5fd" />
    {/* 中间连接线（虚线，维度关联） */}
    <path d="M 165 70 Q 200 60 240 70" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4,3" fill="none" strokeLinecap="round" />
    <path d="M 180 110 Q 210 105 245 105" stroke="#93c5fd" strokeWidth="2" strokeDasharray="4,3" fill="none" strokeLinecap="round" />
    {/* 装饰小点 */}
    <circle cx="200" cy="40" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="220" cy="130" r="2.5" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="45" r="3" fill="#93c5fd" opacity="0.6" />
    {/* 前景装饰 */}
    <circle cx="30" cy="130" r="2" fill="#3b82f6" opacity="0.4" />
  </svg>
);

// 20. MRS - 躁狂状态评定量表：爆炸能量 + 向上箭头 + 火花
const PRIMARY_BLUE = '#3b82f6';
const DARK_BLUE = '#1e40af';
const LIGHT_BLUE = '#93c5fd';
const PALE_BLUE = '#dbeafe';

export const Illust_mrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mrs-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#mrs-bg)" />

    {/* 远景装饰点 */}
    <circle cx="30" cy="25" r="12" fill="#fde68a" />
    <circle cx="370" cy="125" r="15" fill="#fcd34d" opacity="0.5" />
    <circle cx="350" cy="20" r="4" fill="#f59e0b" opacity="0.4" />

    {/* 左侧：太阳/能量爆发 */}
    <g transform="translate(60, 35)">
      <circle cx="25" cy="25" r="22" fill="#f59e0b" />
      <circle cx="25" cy="25" r="15" fill="#fbbf24" />
      <circle cx="25" cy="25" r="8" fill="#fef3c7" />
      {/* 光芒 */}
      {Array.from({ length: 8 }).map((_, i: number) => {
        const angle = (i * 360) / 8;
        const rad = (angle * Math.PI) / 180;
        const x1 = 25 + 26 * Math.cos(rad);
        const y1 = 25 + 26 * Math.sin(rad);
        const x2 = 25 + 35 * Math.cos(rad);
        const y2 = 25 + 35 * Math.sin(rad);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />;
      })}
    </g>

    {/* 中间：向上能量箭头 */}
    <g transform="translate(155, 25)">
      {/* 箭头 */}
      <polygon points="40,5 65,40 50,40 50,80 30,80 30,40 15,40" fill="#ef4444" />
      <polygon points="40,15 56,38 48,38 48,72 32,72 32,38 24,38" fill="#f97316" opacity="0.6" />
      {/* 尾部能量波 */}
      <path d="M20 90 Q40 85 60 90" stroke="#ef4444" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M15 100 Q40 95 65 100" stroke="#f97316" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M22 108 Q40 105 58 108" stroke="#fbbf24" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>

    {/* 右侧：躁狂活动——思维奔逸的意念气泡 */}
    <g transform="translate(270, 30)">
      {/* 大脑轮廓简化：两个圆 */}
      <circle cx="25" cy="35" r="20" fill={PRIMARY_BLUE} />
      <circle cx="55" cy="35" r="20" fill={PRIMARY_BLUE} />
      <rect x="20" y="25" width="40" height="25" fill={PRIMARY_BLUE} />
      <ellipse cx="40" cy="50" rx="28" ry="12" fill={PRIMARY_BLUE} />
      {/* 大脑内部活跃线条 */}
      <path d="M28 32 Q40 25 52 32" stroke="#fff" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M25 42 Q40 35 55 42" stroke={LIGHT_BLUE} strokeWidth="2" fill="none" opacity="0.9" />
      <path d="M30 50 Q40 45 50 50" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.7" />
      {/* 飞散的意念符号 */}
      <circle cx="5" cy="15" r="4" fill="#ef4444" />
      <circle cx="80" cy="10" r="3" fill="#f97316" />
      <polygon points="90,55 95,45 100,55" fill="#f59e0b" />
      <rect x="-5" y="60" width="6" height="6" fill="#3b82f6" rx="1" />
    </g>

    {/* 底部装饰 */}
    <circle cx="50" cy="130" r="4" fill="#f59e0b" opacity="0.6" />
    <circle cx="150" cy="132" r="3" fill="#ef4444" opacity="0.5" />
    <circle cx="250" cy="130" r="4" fill="#f59e0b" opacity="0.6" />
    <circle cx="350" cy="132" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

// 21. PDSS - 惊恐障碍严重度量表：心跳 + 闪电 + 波浪
const ANXIETY_PRIMARY = '#3b82f6';
const ANXIETY_DARK = '#1e40af';
const ANXIETY_LIGHT = '#93c5fd';
const ANXIETY_PALE = '#dbeafe';

export const Illust_panic_pdss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="pdss-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#pdss-bg)" />

    {/* 远景装饰 */}
    <circle cx="30" cy="28" r="15" fill={ANXIETY_PALE} />
    <circle cx="375" cy="125" r="18" fill={ANXIETY_PALE} />
    <circle cx="360" cy="22" r="5" fill={ANXIETY_LIGHT} opacity="0.5" />

    {/* 左侧：心脏（心悸/惊恐发作核心症状） */}
    <g transform="translate(50, 30)">
      <path
        d="M25 45 C10 30 0 18 12 8 C20 2 25 10 25 16 C25 10 30 2 38 8 C50 18 40 30 25 45 Z"
        fill="#ef4444"
      />
      <path
        d="M25 38 C14 28 8 20 16 14 C21 10 25 16 25 19"
        fill="none"
        stroke="#fff"
        strokeWidth="1.5"
        opacity="0.6"
      />
      {/* 心跳/脉冲线 */}
      <g transform="translate(5, 55)" stroke="#ef4444" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 8 L10 8 L15 0 L20 16 L25 8 L40 8" />
      </g>
      {/* 脉冲圆圈 */}
      <circle cx="25" cy="25" r="28" fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.3">
        <animate attributeName="r" values="28;35;28" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.3;0;0.3" dur="1.5s" repeatCount="indefinite" />
      </circle>
    </g>

    {/* 中间：闪电 + 波浪（突发惊恐） */}
    <g transform="translate(150, 25)">
      {/* 闪电 */}
      <polygon points="40,0 20,40 35,40 25,75 55,30 40,30 50,0" fill="#f59e0b" />
      <polygon points="40,8 28,35 38,35 32,55 48,32 40,32 47,8" fill="#fbbf24" opacity="0.5" />
      {/* 闪电光晕 */}
      <circle cx="40" cy="38" r="30" fill="#fbbf24" opacity="0.2" />
    </g>

    {/* 右侧：焦虑波浪 + 呼吸急促 */}
    <g transform="translate(265, 40)" fill="none" stroke={ANXIETY_DARK} strokeLinecap="round">
      <path d="M0 30 Q15 10 30 30 T60 30" strokeWidth="3" />
      <path d="M0 45 Q15 25 30 45 T60 45" strokeWidth="2.5" stroke={ANXIETY_PRIMARY} />
      <path d="M0 60 Q15 40 30 60 T60 60" strokeWidth="2" stroke={ANXIETY_LIGHT} />
      <path d="M0 75 Q15 55 30 75 T60 75" strokeWidth="1.5" stroke={ANXIETY_LIGHT} opacity="0.7" />
      {/* 颤抖的小人 */}
      <g transform="translate(70, -5)">
        <circle cx="12" cy="8" r="6" fill={ANXIETY_PRIMARY} />
        <path d="M12 14 L12 30" stroke={ANXIETY_PRIMARY} strokeWidth="3" strokeLinecap="round" />
        <path d="M12 18 L3 26" stroke={ANXIETY_PRIMARY} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 18 L21 26" stroke={ANXIETY_PRIMARY} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 30 L6 42" stroke={ANXIETY_PRIMARY} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 30 L18 42" stroke={ANXIETY_PRIMARY} strokeWidth="2.5" strokeLinecap="round" />
        {/* 紧张的抖动线 */}
        <path d="M0 5 Q6 2 12 5 Q18 8 24 5" stroke="#ef4444" strokeWidth="1.5" fill="none" />
      </g>
    </g>

    {/* 底部装饰 */}
    <circle cx="40" cy="130" r="3.5" fill="#ef4444" opacity="0.5" />
    <circle cx="140" cy="132" r="3" fill={ANXIETY_PRIMARY} opacity="0.5" />
    <circle cx="240" cy="130" r="3.5" fill="#f59e0b" opacity="0.5" />
    <circle cx="340" cy="132" r="3" fill={ANXIETY_DARK} opacity="0.5" />
  </svg>
);

// 23. HAMD-24 汉密尔顿抑郁量表24项：阴雨窗台 + 蜷缩的人 + 24点刻度环
export const Illust_hamd_24 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="hamd24-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="hamd24-window" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <radialGradient id="hamd24-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#64748b" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="150" fill="url(#hamd24-bg)" />
    {/* 远景：冷灰色雨滴 */}
    <line x1="30" y1="20" x2="28" y2="35" stroke="#94a3b8" strokeWidth="1.5" opacity="0.5" />
    <line x1="55" y1="15" x2="52" y2="32" stroke="#94a3b8" strokeWidth="1.5" opacity="0.5" />
    <line x1="80" y1="25" x2="77" y2="40" stroke="#94a3b8" strokeWidth="1.5" opacity="0.5" />
    <line x1="370" y1="30" x2="367" y2="48" stroke="#94a3b8" strokeWidth="1.5" opacity="0.4" />
    <line x1="350" y1="20" x2="347" y2="38" stroke="#94a3b8" strokeWidth="1.5" opacity="0.4" />
    {/* 中景左侧：24刻度圆环（象征24项） */}
    <g transform="translate(70, 75)">
      <circle cx="0" cy="0" r="38" fill="url(#hamd24-glow)" />
      <circle cx="0" cy="0" r="30" fill="none" stroke="#cbd5e1" strokeWidth="2" opacity="0.6" />
      <circle cx="0" cy="0" r="22" fill="none" stroke="#94a3b8" strokeWidth="1.5" opacity="0.5" strokeDasharray="2 4" />
      {/* 24个刻度点 */}
      {[...Array(24)].map((_, i) => {
        const angle = (i * 15 * Math.PI) / 180 - Math.PI / 2;
        const r1 = 28;
        const r2 = 32;
        const x1 = Math.cos(angle) * r1;
        const y1 = Math.sin(angle) * r1;
        const x2 = Math.cos(angle) * r2;
        const y2 = Math.sin(angle) * r2;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#cbd5e1"
            strokeWidth={i % 6 === 0 ? 2 : 1}
            opacity={i % 6 === 0 ? 0.9 : 0.5}
          />
        );
      })}
      {/* 中心抑郁情绪符号（向下的水滴） */}
      <path d="M 0 -12 Q -8 0 0 10 Q 8 0 0 -12 Z" fill="#64748b" opacity="0.8" />
    </g>
    {/* 中景右侧：窗边蜷缩的人 */}
    {/* 窗框 */}
    <rect x="250" y="15" width="120" height="110" fill="url(#hamd24-window)" opacity="0.4" rx="4" />
    <line x1="310" y1="15" x2="310" y2="125" stroke="#475569" strokeWidth="1.5" opacity="0.6" />
    <line x1="250" y1="70" x2="370" y2="70" stroke="#475569" strokeWidth="1.5" opacity="0.6" />
    {/* 窗外雨丝 */}
    <line x1="265" y1="25" x2="262" y2="40" stroke="#cbd5e1" strokeWidth="1" opacity="0.5" />
    <line x1="285" y1="30" x2="282" y2="48" stroke="#cbd5e1" strokeWidth="1" opacity="0.5" />
    <line x1="330" y1="25" x2="327" y2="42" stroke="#cbd5e1" strokeWidth="1" opacity="0.5" />
    <line x1="350" y1="35" x2="347" y2="52" stroke="#cbd5e1" strokeWidth="1" opacity="0.5" />
    <line x1="260" y1="85" x2="257" y2="100" stroke="#cbd5e1" strokeWidth="1" opacity="0.4" />
    <line x1="345" y1="90" x2="342" y2="108" stroke="#cbd5e1" strokeWidth="1" opacity="0.4" />
    {/* 蜷缩的人（坐在窗台前，头埋膝盖） */}
    <g transform="translate(295, 90)">
      {/* 身体（蜷缩） */}
      <ellipse cx="0" cy="25" rx="22" ry="20" fill="#334155" />
      {/* 膝盖 */}
      <ellipse cx="0" cy="15" rx="18" ry="14" fill="#475569" />
      {/* 头（埋在膝盖上） */}
      <ellipse cx="-5" cy="5" rx="12" ry="11" fill="#e2c8b6" />
      {/* 头发 */}
      <path d="M -17 -2 Q -16 -12 -5 -13 Q 8 -12 7 0 Q 5 -4 -2 -5 Q -10 -6 -14 -2 Z" fill="#1e293b" />
      {/* 手臂环抱膝盖 */}
      <path d="M -15 15 Q -20 25 -12 32 L -5 28 Q -10 22 -8 15 Z" fill="#64748b" />
    </g>
    {/* 前景：地面阴影 */}
    <ellipse cx="295" cy="142" rx="30" ry="3" fill="#1e293b" opacity="0.4" />
    <circle cx="20" cy="130" r="2.5" fill="#94a3b8" opacity="0.4" />
    <circle cx="385" cy="128" r="2" fill="#cbd5e1" opacity="0.3" />
  </svg>
);
