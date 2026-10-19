import React from 'react';

/* 专项症状类插画
 * 背景色: #bfdbfe
 * 主色: #1e3a8a (深蓝), #2563eb (中蓝), #f87171 (警示红)
 * viewBox: 0 0 400 150
 */

export const Illust_adl = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 洗漱杯 */}
    <g transform="translate(40 40)">
      <path d="M5 5 L7 55 Q7 65 18 65 L32 65 Q43 65 43 55 L45 5 Z" fill="#2563eb" />
      <ellipse cx="25" cy="5" rx="20" ry="5" fill="#1e3a8a" />
      <rect x="10" y="20" width="30" height="4" rx="1" fill="#bfdbfe" />
      <rect x="10" y="30" width="25" height="4" rx="1" fill="#bfdbfe" />
      {/* 牙刷 */}
      <rect x="18" y="-15" width="4" height="25" fill="#1e3a8a" />
      <rect x="15" y="-18" width="10" height="5" rx="1" fill="#f87171" />
    </g>
    {/* 衣服 */}
    <g transform="translate(130 45)">
      <path d="M25 0 L0 15 L8 25 L8 50 L42 50 L42 25 L50 15 Z" fill="#1e3a8a" />
      <rect x="18" y="8" width="14" height="8" rx="3" fill="#bfdbfe" />
      <rect x="15" y="30" width="20" height="4" rx="1" fill="#bfdbfe" />
    </g>
    {/* 餐具 */}
    <g transform="translate(230 40)">
      {/* 盘子 */}
      <ellipse cx="35" cy="55" rx="30" ry="8" fill="#1e3a8a" />
      <ellipse cx="35" cy="52" rx="25" ry="6" fill="#2563eb" />
      <ellipse cx="35" cy="50" rx="18" ry="4" fill="#bfdbfe" />
      {/* 叉子 */}
      <rect x="0" y="5" width="3" height="40" fill="#1e3a8a" />
      <rect x="0" y="2" width="3" height="6" fill="#1e3a8a" />
      <rect x="5" y="2" width="3" height="6" fill="#1e3a8a" />
      <rect x="-5" y="2" width="3" height="6" fill="#1e3a8a" />
      {/* 勺子 */}
      <rect x="70" y="10" width="3" height="35" fill="#1e3a8a" />
      <ellipse cx="71.5" cy="8" rx="6" ry="8" fill="#1e3a8a" />
    </g>
    {/* 房子/家 */}
    <g transform="translate(320 45)">
      <rect x="5" y="25" width="50" height="35" fill="#2563eb" />
      <polygon points="30,0 0,28 60,28" fill="#1e3a8a" />
      <rect x="22" y="40" width="16" height="20" fill="#bfdbfe" />
      <rect x="42" y="32" width="8" height="10" fill="#bfdbfe" />
    </g>
    {/* 底部装饰 */}
    <circle cx="30" cy="125" r="4" fill="#2563eb" />
    <circle cx="100" cy="130" r="3" fill="#1e3a8a" />
    <circle cx="200" cy="128" r="4" fill="#2563eb" />
    <circle cx="300" cy="130" r="3" fill="#1e3a8a" />
    <circle cx="370" cy="125" r="4" fill="#2563eb" />
  </svg>
);

export const Illust_tess = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 药瓶 */}
    <g transform="translate(70 25)">
      {/* 瓶盖 */}
      <rect x="18" y="0" width="28" height="15" rx="2" fill="#1e3a8a" />
      <rect x="22" y="4" width="20" height="7" rx="1" fill="#2563eb" />
      {/* 瓶身 */}
      <rect x="10" y="15" width="44" height="65" rx="4" fill="#2563eb" />
      <rect x="10" y="15" width="44" height="20" rx="4" fill="#1e3a8a" />
      {/* 标签 */}
      <rect x="16" y="38" width="32" height="30" rx="2" fill="#fff" />
      <rect x="20" y="44" width="24" height="3" rx="1" fill="#2563eb" />
      <rect x="20" y="50" width="20" height="3" rx="1" fill="#bfdbfe" />
      <rect x="20" y="56" width="24" height="3" rx="1" fill="#bfdbfe" />
    </g>
    {/* 反应符号 - 副作用 */}
    <g transform="translate(200 30)">
      {/* 波浪线表示不适 */}
      <path d="M0 20 Q15 10 30 20 T60 20" fill="none" stroke="#f87171" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 35 Q15 25 30 35 T60 35" fill="none" stroke="#f87171" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M0 50 Q15 40 30 50 T60 50" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
      {/* 小圆点 */}
      <circle cx="10" cy="70" r="4" fill="#1e3a8a" />
      <circle cx="30" cy="75" r="5" fill="#2563eb" />
      <circle cx="55" cy="72" r="3.5" fill="#1e3a8a" />
      {/* 警示符号 */}
      <g transform="translate(80 10)">
        <polygon points="20,0 40,35 0,35" fill="#f87171" />
        <rect x="17" y="10" width="6" height="15" rx="1" fill="#fff" />
        <circle cx="20" cy="28" r="2" fill="#fff" />
      </g>
    </g>
    {/* 药片散落 */}
    <g transform="translate(320 70)">
      <ellipse cx="10" cy="10" rx="10" ry="6" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
      <line x1="0" y1="10" x2="20" y2="10" stroke="#1e3a8a" strokeWidth="1.5" />
      <ellipse cx="40" cy="20" rx="10" ry="6" fill="#f87171" />
      <ellipse cx="25" cy="40" rx="10" ry="6" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
    </g>
    <circle cx="40" cy="128" r="4" fill="#2563eb" />
    <circle cx="150" cy="130" r="3" fill="#1e3a8a" />
    <circle cx="280" cy="128" r="3" fill="#f87171" />
  </svg>
);

export const Illust_psqi = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 月亮 */}
    <g transform="translate(70 25)">
      <circle cx="40" cy="40" r="35" fill="#1e3a8a" />
      <circle cx="52" cy="32" r="30" fill="#bfdbfe" />
      {/* 月亮纹理 */}
      <circle cx="30" cy="35" r="5" fill="#2563eb" opacity="0.5" />
      <circle cx="25" cy="55" r="3" fill="#2563eb" opacity="0.5" />
    </g>
    {/* 星星 */}
    <g fill="#1e3a8a">
      <path d="M170 25 L173 33 L181 33 L175 38 L177 46 L170 41 L163 46 L165 38 L159 33 L167 33 Z" />
      <path d="M220 15 L222 22 L229 22 L224 26 L226 33 L220 29 L214 33 L216 26 L211 22 L218 22 Z" />
      <path d="M290 30 L293 38 L301 38 L295 43 L297 51 L290 46 L283 51 L285 43 L279 38 L287 38 Z" />
      <circle cx="200" cy="20" r="2" />
      <circle cx="250" cy="45" r="1.5" />
      <circle cx="320" cy="20" r="2" />
      <circle cx="350" cy="40" r="1.5" />
    </g>
    {/* 枕头 + 闭眼 */}
    <g transform="translate(240 70)">
      {/* 枕头 */}
      <rect x="0" y="20" width="110" height="30" rx="15" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
      <rect x="10" y="25" width="90" height="20" rx="10" fill="#bfdbfe" />
      {/* 闭眼的脸 */}
      <circle cx="55" cy="15" r="18" fill="#fde68a" opacity="0.8" />
      <circle cx="55" cy="15" r="18" fill="none" stroke="#1e3a8a" strokeWidth="1.5" />
      {/* 闭眼 - 弯线 */}
      <path d="M44 15 Q48 12 52 15" fill="none" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round" />
      <path d="M58 15 Q62 12 66 15" fill="none" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round" />
      {/* Z符号 - 睡眠 */}
      <text x="90" y="15" fontSize="20" fill="#2563eb" fontWeight="bold" fontFamily="sans-serif">
        Z
      </text>
      <text x="102" y="8" fontSize="14" fill="#2563eb" fontWeight="bold" fontFamily="sans-serif">
        z
      </text>
    </g>
    <circle cx="40" cy="125" r="3" fill="#2563eb" />
    <circle cx="180" cy="128" r="4" fill="#1e3a8a" />
    <circle cx="350" cy="125" r="3" fill="#2563eb" />
  </svg>
);

export const Illust_isi = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 床上的人 - 睁眼失眠 */}
    <g transform="translate(50 50)">
      {/* 床 */}
      <rect x="0" y="50" width="160" height="25" rx="4" fill="#1e3a8a" />
      <rect x="0" y="45" width="160" height="8" rx="2" fill="#2563eb" />
      {/* 枕头 */}
      <rect x="10" y="30" width="40" height="20" rx="8" fill="#fff" stroke="#2563eb" strokeWidth="1.5" />
      {/* 被子 */}
      <path d="M50 35 L155 35 L160 70 L55 70 Z" fill="#2563eb" />
      <path d="M50 35 L155 35 L152 45 L55 45 Z" fill="#1e3a8a" />
      {/* 头 - 睁眼 */}
      <circle cx="30" cy="30" r="15" fill="#fde68a" stroke="#1e3a8a" strokeWidth="1.5" />
      {/* 睁大眼睛 */}
      <ellipse cx="24" cy="28" rx="4" ry="5" fill="#fff" stroke="#1e3a8a" strokeWidth="1" />
      <ellipse cx="36" cy="28" rx="4" ry="5" fill="#fff" stroke="#1e3a8a" strokeWidth="1" />
      <circle cx="24" cy="29" r="2.5" fill="#1e3a8a" />
      <circle cx="36" cy="29" r="2.5" fill="#1e3a8a" />
      {/* 眉毛 - 皱着 */}
      <path d="M19 20 Q24 17 29 21" fill="none" stroke="#1e3a8a" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M31 21 Q36 17 41 20" fill="none" stroke="#1e3a8a" strokeWidth="1.5" strokeLinecap="round" />
      {/* 嘴 - 苦恼 */}
      <path d="M25 38 Q30 35 35 38" fill="none" stroke="#1e3a8a" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* 时钟 - 深夜 */}
    <g transform="translate(260 35)">
      <circle cx="35" cy="35" r="30" fill="#fff" stroke="#1e3a8a" strokeWidth="2.5" />
      {/* 刻度 */}
      {[0, 3, 6, 9].map((i) => {
        const angle = (i * 90 - 90) * (Math.PI / 180);
        const x1 = 35 + Math.cos(angle) * 22;
        const y1 = 35 + Math.sin(angle) * 22;
        const x2 = 35 + Math.cos(angle) * 27;
        const y2 = 35 + Math.sin(angle) * 27;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e3a8a" strokeWidth="2" />;
      })}
      {/* 时针 - 3点 */}
      <line x1="35" y1="35" x2="35" y2="15" stroke="#1e3a8a" strokeWidth="2.5" strokeLinecap="round" />
      {/* 分针 - 指向凌晨 */}
      <line x1="35" y1="35" x2="55" y2="35" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
      <circle cx="35" cy="35" r="3" fill="#1e3a8a" />
    </g>
    {/* Z 打叉 */}
    <g transform="translate(330 75)">
      <text x="15" y="30" fontSize="30" fill="#2563eb" fontWeight="bold" fontFamily="sans-serif">
        Z
      </text>
      <line x1="0" y1="5" x2="40" y2="45" stroke="#f87171" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* 烦恼的思绪线 */}
    <g stroke="#f87171" strokeWidth="2" fill="none">
      <path d="M250 90 Q255 85 260 90 T270 90" />
      <path d="M245 100 Q252 95 259 100 T273 100" />
    </g>
    <circle cx="40" cy="130" r="3" fill="#1e3a8a" />
    <circle cx="200" cy="128" r="4" fill="#2563eb" />
    <circle cx="360" cy="130" r="3" fill="#f87171" />
  </svg>
);

export const Illust_bss = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 守护的手 + 心形 - 生命守护主题 */}
    <g transform="translate(100 25)">
      {/* 心形 */}
      <path
        d="M60 20 C45 5 20 10 20 35 C20 65 60 85 60 85 C60 85 100 65 100 35 C100 10 75 5 60 20 Z"
        fill="#f87171"
      />
      {/* 心内高光 */}
      <path d="M35 25 Q30 28 32 38 Q25 32 28 25" fill="#fff" opacity="0.4" />
      {/* 心形上的守护光 */}
      <circle cx="60" cy="50" r="8" fill="#fff" opacity="0.3" />
    </g>
    {/* 守护的手 - 双手捧着 */}
    <g transform="translate(120 60)" fill="#1e3a8a">
      {/* 左手 */}
      <path d="M0 30 C0 15 10 5 25 5 L25 30 C20 25 15 28 10 30 C8 31 5 33 3 35 L0 30 Z" />
      <path d="M0 30 L0 50 Q0 65 15 70 L25 60 C20 55 15 50 15 40 C15 35 10 32 5 33 L0 30 Z" />
      {/* 右手 */}
      <g transform="translate(80 0) scale(-1 1)">
        <path d="M0 30 C0 15 10 5 25 5 L25 30 C20 25 15 28 10 30 C8 31 5 33 3 35 L0 30 Z" />
        <path d="M0 30 L0 50 Q0 65 15 70 L25 60 C20 55 15 50 15 40 C15 35 10 32 5 33 L0 30 Z" />
      </g>
      {/* 连接底部 - 托起 */}
      <path d="M20 70 Q50 85 80 70" fill="none" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
    </g>
    {/* 希望/光芒 */}
    <g transform="translate(160 8)" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7">
      <line x1="0" y1="30" x2="0" y2="40" />
      <line x1="20" y1="15" x2="20" y2="25" />
      <line x1="40" y1="10" x2="40" y2="20" />
      <line x1="60" y1="15" x2="60" y2="25" />
      <line x1="80" y1="30" x2="80" y2="40" />
    </g>
    {/* 右侧嫩芽/希望 */}
    <g transform="translate(300 60)">
      <path d="M20 60 L20 25" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 40 Q10 35 5 25 Q15 30 20 35" fill="#2563eb" />
      <path d="M20 30 Q30 25 35 15 Q25 20 20 25" fill="#2563eb" />
      <circle cx="20" cy="18" r="6" fill="#f87171" />
      <circle cx="20" cy="18" r="3" fill="#fff" />
      {/* 花盆 */}
      <path d="M5 60 L35 60 L30 75 L10 75 Z" fill="#1e3a8a" />
    </g>
    <circle cx="40" cy="128" r="4" fill="#2563eb" />
    <circle cx="100" cy="130" r="3" fill="#1e3a8a" />
    <circle cx="360" cy="128" r="3" fill="#f87171" />
  </svg>
);

export const Illust_ssi = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 生命线 - 心电图样式 */}
    <g transform="translate(40 55)">
      <path
        d="M0 25 L30 25 L40 25 L45 10 L50 40 L55 5 L60 45 L65 25 L85 25"
        fill="none"
        stroke="#f87171"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M95 25 L120 25 L130 25 L135 12 L140 38 L145 8 L150 42 L155 25 L180 25"
        fill="none"
        stroke="#f87171"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M190 25 L215 25 L225 25 L230 15 L235 35 L240 10 L245 40 L250 25 L275 25"
        fill="none"
        stroke="#f87171"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    {/* 伸出的援手 */}
    <g transform="translate(60 80)">
      {/* 手臂 */}
      <rect x="0" y="10" width="50" height="18" rx="9" fill="#1e3a8a" />
      {/* 手掌 */}
      <path d="M50 5 L58 5 C63 5 65 9 65 14 L65 25 C65 32 58 38 50 38 L45 38 L45 28 L50 28 L50 5 Z" fill="#2563eb" />
      {/* 手指 */}
      <rect x="62" y="6" width="5" height="10" rx="2" fill="#2563eb" />
      <rect x="68" y="8" width="4" height="9" rx="2" fill="#2563eb" />
      <rect x="72" y="12" width="4" height="8" rx="2" fill="#2563eb" />
      {/* 拇指 */}
      <ellipse cx="52" cy="7" rx="4" ry="6" fill="#2563eb" transform="rotate(-30 52 7)" />
    </g>
    {/* 另一只伸出的手 - 从右侧 */}
    <g transform="translate(290 80) scale(-1 1)">
      <rect x="0" y="10" width="50" height="18" rx="9" fill="#1e3a8a" />
      <path d="M50 5 L58 5 C63 5 65 9 65 14 L65 25 C65 32 58 38 50 38 L45 38 L45 28 L50 28 L50 5 Z" fill="#2563eb" />
      <rect x="62" y="6" width="5" height="10" rx="2" fill="#2563eb" />
      <rect x="68" y="8" width="4" height="9" rx="2" fill="#2563eb" />
      <rect x="72" y="12" width="4" height="8" rx="2" fill="#2563eb" />
      <ellipse cx="52" cy="7" rx="4" ry="6" fill="#2563eb" transform="rotate(-30 52 7)" />
    </g>
    {/* 中间的心/连接 */}
    <g transform="translate(185 90)">
      <path
        d="M15 5 C8 0 0 5 0 15 C0 30 15 40 15 40 C15 40 30 30 30 15 C30 5 22 0 15 5 Z"
        fill="#f87171"
      />
    </g>
    {/* 顶部太阳/希望 */}
    <g transform="translate(340 25)">
      <circle cx="15" cy="15" r="12" fill="#f87171" />
      <g stroke="#f87171" strokeWidth="2" strokeLinecap="round">
        <line x1="15" y1="-2" x2="15" y2="3" />
        <line x1="15" y1="27" x2="15" y2="32" />
        <line x1="-2" y1="15" x2="3" y2="15" />
        <line x1="27" y1="15" x2="32" y2="15" />
      </g>
    </g>
    <circle cx="30" cy="130" r="3" fill="#2563eb" />
    <circle cx="200" cy="128" r="4" fill="#1e3a8a" />
    <circle cx="370" cy="130" r="3" fill="#f87171" />
  </svg>
);

export const Illust_audit = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 酒瓶 */}
    <g transform="translate(80 20)">
      {/* 瓶颈 */}
      <rect x="22" y="0" width="16" height="20" fill="#1e3a8a" />
      <rect x="20" y="5" width="20" height="5" fill="#2563eb" />
      {/* 瓶肩 */}
      <path d="M18 20 L42 20 L50 35 L10 35 Z" fill="#1e3a8a" />
      {/* 瓶身 */}
      <rect x="10" y="35" width="40" height="65" rx="6" fill="#2563eb" />
      <rect x="10" y="35" width="40" height="15" rx="6" fill="#1e3a8a" />
      {/* 标签 */}
      <rect x="14" y="55" width="32" height="35" rx="2" fill="#fff" />
      <rect x="18" y="62" width="24" height="4" rx="1" fill="#2563eb" />
      <rect x="18" y="70" width="20" height="4" rx="1" fill="#bfdbfe" />
      <rect x="18" y="78" width="24" height="4" rx="1" fill="#bfdbfe" />
      {/* 液体 */}
      <rect x="12" y="38" width="36" height="12" rx="4" fill="#f87171" opacity="0.5" />
    </g>
    {/* 禁止符号 */}
    <g transform="translate(200 35)">
      <circle cx="35" cy="35" r="32" fill="none" stroke="#f87171" strokeWidth="5" />
      <line x1="12" y1="58" x2="58" y2="12" stroke="#f87171" strokeWidth="5" strokeLinecap="round" />
      {/* 警示三角 */}
      <polygon points="35,18 52,50 18,50" fill="#fff" opacity="0.8" />
    </g>
    {/* 警示三角 */}
    <g transform="translate(300 45)">
      <polygon points="30,0 60,52 0,52" fill="#f87171" />
      <rect x="26" y="15" width="8" height="22" rx="2" fill="#fff" />
      <circle cx="30" cy="42" r="3" fill="#fff" />
    </g>
    {/* 底部酒杯 */}
    <g transform="translate(60 110)" opacity="0.7">
      <path d="M0 0 L20 0 L16 15 Q10 20 4 15 Z" fill="#2563eb" />
      <rect x="8" y="15" width="4" height="10" fill="#1e3a8a" />
      <ellipse cx="10" cy="26" rx="8" ry="2" fill="#1e3a8a" />
    </g>
    <circle cx="160" cy="128" r="3" fill="#1e3a8a" />
    <circle cx="250" cy="130" r="4" fill="#f87171" />
    <circle cx="350" cy="128" r="3" fill="#2563eb" />
  </svg>
);

export const Illust_dast = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 大药片 */}
    <g transform="translate(70 45)">
      <ellipse cx="40" cy="25" rx="35" ry="22" fill="#fff" stroke="#1e3a8a" strokeWidth="3" />
      <line x1="5" y1="25" x2="75" y2="25" stroke="#1e3a8a" strokeWidth="2.5" />
      <text x="40" y="18" fontSize="14" fill="#2563eb" textAnchor="middle" fontFamily="sans-serif" fontWeight="bold">
        {/* 用图形表示 */}
      </text>
      <circle cx="25" cy="15" r="3" fill="#bfdbfe" />
      <circle cx="50" cy="12" r="2" fill="#bfdbfe" />
      <circle cx="55" cy="35" r="2.5" fill="#bfdbfe" />
    </g>
    {/* 警示符号 */}
    <g transform="translate(210 30)">
      <polygon points="35,0 70,60 0,60" fill="#f87171" />
      <rect x="30" y="18" width="10" height="28" rx="3" fill="#fff" />
      <circle cx="35" cy="48" r="4" fill="#fff" />
      {/* 感叹号外发光效果 - 用同心圆表示 */}
      <circle cx="35" cy="30" r="38" fill="none" stroke="#f87171" strokeWidth="2" strokeDasharray="4 3" opacity="0.6" />
    </g>
    {/* 散落药片 */}
    <g transform="translate(310 50)">
      <ellipse cx="15" cy="15" rx="15" ry="10" fill="#fff" stroke="#2563eb" strokeWidth="2" />
      <line x1="0" y1="15" x2="30" y2="15" stroke="#2563eb" strokeWidth="1.5" />
      <ellipse cx="50" cy="35" rx="12" ry="8" fill="#2563eb" />
      <ellipse cx="30" cy="55" rx="14" ry="9" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
      <line x1="16" y1="55" x2="44" y2="55" stroke="#1e3a8a" strokeWidth="1.5" />
    </g>
    {/* 胶囊 */}
    <g transform="translate(50 110)">
      <rect x="0" y="0" width="36" height="14" rx="7" fill="#f87171" />
      <rect x="18" y="0" width="18" height="14" rx="7" fill="#1e3a8a" />
    </g>
    <circle cx="170" cy="128" r="4" fill="#2563eb" />
    <circle cx="260" cy="130" r="3" fill="#f87171" />
    <circle cx="360" cy="128" r="3" fill="#1e3a8a" />
  </svg>
);

export const Illust_dast_full = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 多种药片 - 第一排 */}
    <g transform="translate(30 30)">
      {/* 圆形药片 1 */}
      <ellipse cx="20" cy="15" rx="18" ry="12" fill="#fff" stroke="#1e3a8a" strokeWidth="2.5" />
      <line x1="2" y1="15" x2="38" y2="15" stroke="#1e3a8a" strokeWidth="2" />
      {/* 胶囊 1 */}
      <g transform="translate(55 5)">
        <rect x="0" y="5" width="36" height="14" rx="7" fill="#f87171" />
        <rect x="18" y="5" width="18" height="14" rx="7" fill="#1e3a8a" />
      </g>
      {/* 方形药片 */}
      <rect x="110" y="5" width="28" height="20" rx="4" fill="#2563eb" />
      <rect x="118" y="10" width="12" height="3" rx="1" fill="#fff" />
      {/* 椭圆药片 */}
      <ellipse cx="175" cy="15" rx="20" ry="12" fill="#fff" stroke="#2563eb" strokeWidth="2.5" />
      <line x1="175" y1="3" x2="175" y2="27" stroke="#2563eb" strokeWidth="2" />
    </g>
    {/* 中间警示 */}
    <g transform="translate(230 15)">
      <polygon points="35,0 70,60 0,60" fill="#f87171" />
      <rect x="31" y="15" width="8" height="30" rx="2" fill="#fff" />
      <circle cx="35" cy="50" r="3.5" fill="#fff" />
    </g>
    {/* 第二排 */}
    <g transform="translate(30 75)">
      {/* 胶囊 2 */}
      <g transform="translate(0 0)">
        <rect x="0" y="8" width="40" height="16" rx="8" fill="#1e3a8a" />
        <rect x="20" y="8" width="20" height="16" rx="8" fill="#2563eb" />
      </g>
      {/* 圆形药片 2 */}
      <ellipse cx="75" cy="16" rx="16" ry="11" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
      <circle cx="75" cy="16" r="4" fill="#f87171" />
      {/* 长椭圆 */}
      <ellipse cx="125" cy="16" rx="22" ry="10" fill="#2563eb" />
      <rect x="115" y="13" width="20" height="3" rx="1" fill="#fff" />
      {/* 菱形片 */}
      <g transform="translate(170 6)">
        <polygon points="15,0 30,16 15,32 0,16" fill="#fff" stroke="#1e3a8a" strokeWidth="2.5" />
        <polygon points="15,6 22,16 15,26 8,16" fill="#bfdbfe" />
      </g>
    </g>
    {/* 右侧小药瓶 */}
    <g transform="translate(320 75)">
      <rect x="10" y="0" width="20" height="10" rx="2" fill="#1e3a8a" />
      <rect x="5" y="10" width="30" height="40" rx="3" fill="#2563eb" />
      <rect x="9" y="18" width="22" height="20" rx="2" fill="#fff" />
      <rect x="13" y="23" width="14" height="3" rx="1" fill="#1e3a8a" />
      <rect x="13" y="29" width="14" height="3" rx="1" fill="#bfdbfe" />
    </g>
    <circle cx="40" cy="130" r="3" fill="#1e3a8a" />
    <circle cx="150" cy="128" r="4" fill="#f87171" />
    <circle cx="270" cy="130" r="3" fill="#2563eb" />
    <circle cx="370" cy="128" r="3" fill="#1e3a8a" />
  </svg>
);

export const Illust_ssri = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 神经递质/突触 */}
    <g transform="translate(40 40)">
      {/* 左侧神经元末梢 */}
      <path d="M0 30 Q20 25 35 30 Q50 35 60 30" fill="none" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="30" r="12" fill="#2563eb" />
      <circle cx="55" cy="27" r="3" fill="#fff" />
      <circle cx="63" cy="33" r="2" fill="#fff" />
      {/* 右侧神经元末梢 */}
      <path d="M140 30 Q120 35 105 30 Q90 25 80 30" fill="none" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="30" r="12" fill="#2563eb" />
      <circle cx="85" cy="27" r="3" fill="#fff" />
      <circle cx="77" cy="33" r="2" fill="#fff" />
      {/* 血清素分子（小圆点表示）*/}
      <g fill="#f87171">
        <circle cx="72" cy="20" r="4" />
        <circle cx="85" cy="15" r="3" />
        <circle cx="68" cy="45" r="3.5" />
        <circle cx="90" cy="50" r="3" />
        <circle cx="78" cy="55" r="2.5" />
      </g>
    </g>
    {/* 药物分子结构 */}
    <g transform="translate(230 30)" fill="none" stroke="#1e3a8a" strokeWidth="2.5">
      {/* 苯环 - 六边形 */}
      <polygon points="40,5 65,20 65,50 40,65 15,50 15,20" fill="#2563eb" fillOpacity="0.4" />
      <circle cx="40" cy="5" r="4" fill="#1e3a8a" />
      <circle cx="65" cy="20" r="4" fill="#1e3a8a" />
      <circle cx="65" cy="50" r="4" fill="#1e3a8a" />
      <circle cx="40" cy="65" r="4" fill="#1e3a8a" />
      <circle cx="15" cy="50" r="4" fill="#1e3a8a" />
      <circle cx="15" cy="20" r="4" fill="#1e3a8a" />
      {/* 侧链 */}
      <line x1="65" y1="35" x2="90" y2="35" />
      <circle cx="95" cy="35" r="5" fill="#f87171" stroke="#f87171" />
      <line x1="100" y1="35" x2="120" y2="35" />
      <circle cx="125" cy="35" r="5" fill="#2563eb" />
      <line x1="40" y1="65" x2="40" y2="85" />
      <circle cx="40" cy="90" r="5" fill="#f87171" stroke="#f87171" />
    </g>
    {/* 药片 */}
    <g transform="translate(300 105)">
      <ellipse cx="25" cy="10" rx="25" ry="10" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
      <line x1="0" y1="10" x2="50" y2="10" stroke="#1e3a8a" strokeWidth="1.5" />
      <text x="25" y="14" fontSize="9" fill="#2563eb" textAnchor="middle" fontFamily="monospace" fontWeight="bold">
        SSRI
      </text>
    </g>
    <circle cx="40" cy="125" r="3" fill="#1e3a8a" />
    <circle cx="180" cy="128" r="4" fill="#2563eb" />
    <circle cx="360" cy="125" r="3" fill="#f87171" />
  </svg>
);

export const Illust_srs = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* 两个人形剪影 - 社交互动 */}
    <g transform="translate(100 25)">
      {/* 第一个人 */}
      <circle cx="30" cy="18" r="14" fill="#1e3a8a" />
      <path d="M10 40 Q10 30 30 30 Q50 30 50 40 L50 80 L38 80 L38 55 L30 55 L22 55 L22 80 L10 80 Z" fill="#1e3a8a" />
      {/* 手臂 - 伸出 */}
      <path d="M50 42 Q65 38 72 45" fill="none" stroke="#1e3a8a" strokeWidth="6" strokeLinecap="round" />
    </g>
    <g transform="translate(220 25)">
      {/* 第二个人 */}
      <circle cx="30" cy="18" r="14" fill="#2563eb" />
      <path d="M10 40 Q10 30 30 30 Q50 30 50 40 L50 80 L38 80 L38 55 L30 55 L22 55 L22 80 L10 80 Z" fill="#2563eb" />
      {/* 手臂 - 伸出回应 */}
      <path d="M10 42 Q-5 38 -12 45" fill="none" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" />
    </g>
    {/* 中间的互动符号 - 对话气泡 */}
    <g transform="translate(170 50)">
      <ellipse cx="15" cy="10" rx="18" ry="12" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
      <circle cx="8" cy="10" r="2" fill="#2563eb" />
      <circle cx="15" cy="10" r="2" fill="#2563eb" />
      <circle cx="22" cy="10" r="2" fill="#2563eb" />
      {/* 气泡尾巴 */}
      <polygon points="10,20 15,28 20,20" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
    </g>
    {/* 连接点 - 社交网络 */}
    <g transform="translate(40 110)">
      <circle cx="10" cy="10" r="5" fill="#1e3a8a" />
      <circle cx="50" cy="5" r="4" fill="#2563eb" />
      <circle cx="85" cy="12" r="5" fill="#1e3a8a" />
      <circle cx="30" cy="20" r="3" fill="#f87171" />
      <circle cx="70" cy="22" r="3" fill="#f87171" />
      <line x1="10" y1="10" x2="50" y2="5" stroke="#2563eb" strokeWidth="1.5" />
      <line x1="50" y1="5" x2="85" y2="12" stroke="#2563eb" strokeWidth="1.5" />
      <line x1="30" y1="20" x2="50" y2="5" stroke="#bfdbfe" strokeWidth="1.5" strokeDasharray="2 2" />
      <line x1="70" y1="22" x2="50" y2="5" stroke="#bfdbfe" strokeWidth="1.5" strokeDasharray="2 2" />
    </g>
    {/* 右侧心形 - 社交连接 */}
    <g transform="translate(320 95)">
      <path
        d="M15 5 C8 0 0 5 0 15 C0 28 15 38 15 38 C15 38 30 28 30 15 C30 5 22 0 15 5 Z"
        fill="#f87171"
      />
    </g>
    <circle cx="160" cy="130" r="3" fill="#1e3a8a" />
    <circle cx="280" cy="128" r="4" fill="#2563eb" />
    <circle cx="370" cy="130" r="3" fill="#f87171" />
  </svg>
);
