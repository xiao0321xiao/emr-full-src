import React from 'react';

/* 社会功能与生活质量类插画 - 精美蓝色扁平风格
 * 背景渐变: #e6f0ff → #cfe0ff
 * 主色: #3b82f6, 深色: #1e40af, 浅色: #93c5fd, 极浅: #dbeafe
 * 肤色: #fcd9c4
 * viewBox: 0 0 400 150
 */

export const Illust_eq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="eq-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#eq-bg)" />
    {/* 左边爱心 */}
    <g transform="translate(55, 35)">
      <path
        d="M50 18 C38 5 15 8 15 28 C15 52 50 72 50 72 C50 72 85 52 85 28 C85 8 62 5 50 18 Z"
        fill="#3b82f6"
      />
      <path d="M32 22 Q28 25 29 32 Q24 28 26 22" fill="#fff" opacity="0.4" />
    </g>
    {/* 右边爱心 */}
    <g transform="translate(260, 35)">
      <path
        d="M50 18 C38 5 15 8 15 28 C15 52 50 72 50 72 C50 72 85 52 85 28 C85 8 62 5 50 18 Z"
        fill="#1e40af"
      />
      <path d="M32 22 Q28 25 29 32 Q24 28 26 22" fill="#fff" opacity="0.3" />
    </g>
    {/* 连接纽带 */}
    <path d="M145 55 Q175 40 200 55 Q225 70 255 55" stroke="#93c5fd" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* 连接点 */}
    <circle cx="170" cy="46" r="5" fill="#3b82f6" />
    <circle cx="200" cy="55" r="5" fill="#93c5fd" />
    <circle cx="230" cy="48" r="5" fill="#1e40af" />
    {/* 握手下方 - 两只手握 */}
    <g transform="translate(160, 80)">
      {/* 左手 */}
      <path d="M0 20 C0 10 8 3 20 3 L20 20 C16 16 12 18 8 20 L0 20 Z" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <path d="M0 20 L0 40 Q0 50 10 54 L18 46 C15 43 12 40 12 32 C12 27 8 24 4 24 L0 20 Z" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      {/* 右手交握 */}
      <g transform="translate(30 0)">
        <path d="M0 20 C0 10 8 3 20 3 L20 20 C16 16 12 18 8 20 L0 20 Z" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
        <path d="M0 20 L0 40 Q0 50 10 54 L18 46 C15 43 12 40 12 32 C12 27 8 24 4 24 L0 20 Z" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      </g>
    </g>
    {/* 装饰圆点 */}
    <circle cx="30" cy="128" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="100" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="300" cy="130" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="128" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_gaf = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gaf-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#gaf-bg)" />
    {/* 功能标尺 */}
    <rect x="40" y="65" width="320" height="22" fill="#1e40af" rx="4" />
    {/* 刻度 */}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <rect key={i} x={60 + i * 36} y="65" width="2" height={i % 2 === 0 ? 16 : 10} fill="#93c5fd" />
    ))}
    {/* 滑块指示器 */}
    <g transform="translate(200, 55)">
      <circle cx="0" cy="16" r="14" fill="#3b82f6" stroke="#fff" strokeWidth="3" />
      <path d="M0 10 L-5 20 L5 20 Z" fill="#fff" />
    </g>
    {/* 正在活动的人 */}
    <g transform="translate(180, 20)">
      {/* 头 */}
      <circle cx="20" cy="15" r="13" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      {/* 身体 */}
      <path d="M8 28 L2 65 L20 60 L38 65 L32 28 Z" fill="#3b82f6" />
      {/* 手臂 - 活动状态 */}
      <path d="M8 32 Q-8 38 -5 55" stroke="#3b82f6" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M32 32 Q48 28 52 40" stroke="#3b82f6" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* 笑脸 */}
      <path d="M14 16 Q17 13 20 16" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20 16 Q23 13 26 16" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M15 22 Q20 26 25 22" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* 日常活动图标 - 工作 briefcase */}
    <g transform="translate(60, 100)">
      <rect x="0" y="8" width="36" height="25" rx="3" fill="#3b82f6" />
      <rect x="12" y="0" width="12" height="10" rx="3" fill="#1e40af" />
      <rect x="6" y="16" width="24" height="3" rx="1" fill="#dbeafe" />
    </g>
    {/* 家 */}
    <g transform="translate(310, 100)">
      <rect x="4" y="15" width="32" height="20" fill="#3b82f6" rx="2" />
      <polygon points="20,0 0,18 40,18" fill="#1e40af" />
      <rect x="16" y="24" width="8" height="11" fill="#dbeafe" rx="1" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="135" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="138" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="360" cy="135" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_sdss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sdss-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sdss-bg)" />
    {/* 社交网络节点 - 人群 */}
    {/* 第一排 */}
    <circle cx="70" cy="40" r="14" fill="#1e40af" />
    <circle cx="70" cy="40" r="8" fill="#fcd9c4" />
    <circle cx="140" cy="30" r="12" fill="#3b82f6" />
    <circle cx="140" cy="30" r="6.5" fill="#fcd9c4" />
    <circle cx="215" cy="45" r="15" fill="#1e40af" />
    <circle cx="215" cy="45" r="8.5" fill="#fcd9c4" />
    <circle cx="290" cy="35" r="13" fill="#3b82f6" />
    <circle cx="290" cy="35" r="7" fill="#fcd9c4" />
    <circle cx="350" cy="65" r="11" fill="#93c5fd" />
    <circle cx="350" cy="65" r="6" fill="#fcd9c4" />
    {/* 第二排 */}
    <circle cx="110" cy="95" r="12" fill="#3b82f6" />
    <circle cx="110" cy="95" r="6.5" fill="#fcd9c4" />
    <circle cx="195" cy="110" r="14" fill="#1e40af" />
    <circle cx="195" cy="110" r="7.5" fill="#fcd9c4" />
    <circle cx="275" cy="100" r="11" fill="#3b82f6" />
    <circle cx="275" cy="100" r="6" fill="#fcd9c4" />
    {/* 连接线 */}
    <g stroke="#93c5fd" strokeWidth="2.5">
      <line x1="84" y1="40" x2="128" y2="32" />
      <line x1="152" y1="34" x2="200" y2="44" />
      <line x1="230" y1="47" x2="277" y2="38" />
      <line x1="303" y1="40" x2="339" y2="60" />
      <line x1="78" y1="48" x2="98" y2="85" />
      <line x1="118" y1="98" x2="181" y2="108" />
      <line x1="209" y1="107" x2="264" y2="102" />
      <line x1="286" y1="95" x2="339" y2="75" />
    </g>
    {/* 疏离的节点 - 社交缺陷 */}
    <g transform="translate(30, 105)">
      <circle cx="10" cy="10" r="11" fill="#dbeafe" stroke="#93c5fd" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="10" cy="10" r="5.5" fill="#fcd9c4" opacity="0.7" />
      {/* 虚线连接 */}
      <path d="M21 10 L35 5" stroke="#93c5fd" strokeWidth="2" strokeDasharray="3 4" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="35" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="370" cy="25" r="4" fill="#93c5fd" opacity="0.6" />
    <circle cx="175" cy="132" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_sf36 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sf36-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sf36-bg)" />
    {/* 医疗十字 */}
    <g transform="translate(50, 35)">
      <circle cx="35" cy="35" r="32" fill="#1e40af" />
      <rect x="29" y="18" width="12" height="34" fill="#fff" rx="3" />
      <rect x="18" y="29" width="34" height="12" fill="#fff" rx="3" />
    </g>
    {/* 6x6 健康矩阵 - 代表36项 */}
    <g transform="translate(145, 25)">
      {/* Row 1 */}
      <rect x="0" y="0" width="22" height="22" fill="#1e40af" rx="2" />
      <rect x="26" y="0" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="52" y="0" width="22" height="22" fill="#93c5fd" rx="2" />
      <rect x="78" y="0" width="22" height="22" fill="#1e40af" rx="2" />
      <rect x="104" y="0" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="130" y="0" width="22" height="22" fill="#93c5fd" rx="2" />
      {/* Row 2 */}
      <rect x="0" y="26" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="26" y="26" width="22" height="22" fill="#1e40af" rx="2" />
      <rect x="52" y="26" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="78" y="26" width="22" height="22" fill="#93c5fd" rx="2" />
      <rect x="104" y="26" width="22" height="22" fill="#1e40af" rx="2" />
      <rect x="130" y="26" width="22" height="22" fill="#3b82f6" rx="2" />
      {/* Row 3 */}
      <rect x="0" y="52" width="22" height="22" fill="#93c5fd" rx="2" />
      <rect x="26" y="52" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="52" y="52" width="22" height="22" fill="#1e40af" rx="2" />
      <rect x="78" y="52" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="104" y="52" width="22" height="22" fill="#93c5fd" rx="2" />
      <rect x="130" y="52" width="22" height="22" fill="#1e40af" rx="2" />
      {/* Row 4 */}
      <rect x="0" y="78" width="22" height="22" fill="#1e40af" rx="2" />
      <rect x="26" y="78" width="22" height="22" fill="#93c5fd" rx="2" />
      <rect x="52" y="78" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="78" y="78" width="22" height="22" fill="#1e40af" rx="2" />
      <rect x="104" y="78" width="22" height="22" fill="#3b82f6" rx="2" />
      <rect x="130" y="78" width="22" height="22" fill="#93c5fd" rx="2" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="128" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="200" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="350" cy="128" r="4" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_sf36_full = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sf36Full-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sf36Full-bg)" />
    {/* 八维度柱状图 */}
    <g transform="translate(30, 110)">
      {/* 基线 */}
      <rect x="-5" y="0" width="235" height="4" fill="#1e40af" rx="2" />
      {/* Bar 1 - 生理功能 */}
      <rect x="5" y="-75" width="20" height="75" fill="#1e40af" rx="3" />
      {/* Bar 2 - 生理职能 */}
      <rect x="32" y="-50" width="20" height="50" fill="#3b82f6" rx="3" />
      {/* Bar 3 - 躯体疼痛 */}
      <rect x="59" y="-65" width="20" height="65" fill="#93c5fd" rx="3" />
      {/* Bar 4 - 总体健康 */}
      <rect x="86" y="-60" width="20" height="60" fill="#1e40af" rx="3" />
      {/* Bar 5 - 活力 */}
      <rect x="113" y="-45" width="20" height="45" fill="#3b82f6" rx="3" />
      {/* Bar 6 - 社会功能 */}
      <rect x="140" y="-70" width="20" height="70" fill="#93c5fd" rx="3" />
      {/* Bar 7 - 情感职能 */}
      <rect x="167" y="-55" width="20" height="55" fill="#1e40af" rx="3" />
      {/* Bar 8 - 精神健康 */}
      <rect x="194" y="-80" width="20" height="80" fill="#3b82f6" rx="3" />
    </g>
    {/* 右侧环形图 - 综合评分 */}
    <g transform="translate(310, 50)">
      <circle cx="30" cy="30" r="32" fill="none" stroke="#93c5fd" strokeWidth="6" />
      <circle cx="30" cy="30" r="32" fill="none" stroke="#1e40af" strokeWidth="6"
        strokeDasharray="150 200" strokeLinecap="round" transform="rotate(-90 30 30)" />
      <circle cx="30" cy="30" r="20" fill="none" stroke="#3b82f6" strokeWidth="4" />
      <circle cx="30" cy="30" r="10" fill="#dbeafe" />
      {/* 小图标 */}
      <rect x="26" y="26" width="8" height="8" rx="1" fill="#1e40af" />
    </g>
    {/* 散落健康小图标 */}
    <g fill="#93c5fd">
      <circle cx="60" cy="25" r="5" />
      <circle cx="150" cy="18" r="4" />
      <circle cx="250" cy="22" r="6" />
    </g>
    <g fill="#3b82f6">
      <circle cx="100" cy="15" r="3" />
      <circle cx="200" cy="12" r="4" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="135" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="132" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_whoqol_bref = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="whoqol-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#whoqol-bg)" />
    {/* 地球/世界 */}
    <g transform="translate(50, 25)">
      <circle cx="45" cy="45" r="40" fill="#3b82f6" />
      {/* 经纬线 */}
      <ellipse cx="45" cy="45" rx="40" ry="15" fill="none" stroke="#93c5fd" strokeWidth="1.5" />
      <ellipse cx="45" cy="45" rx="40" ry="28" fill="none" stroke="#93c5fd" strokeWidth="1.5" />
      <line x1="45" y1="5" x2="45" y2="85" stroke="#93c5fd" strokeWidth="1.5" />
      {/* 大陆 - 简化 */}
      <path d="M25 30 Q30 20 45 22 Q55 20 60 28 Q65 35 58 40 Q50 38 42 42 Q32 45 28 38 Q22 34 25 30 Z" fill="#1e40af" />
      <path d="M30 55 Q40 50 55 55 Q65 58 60 68 Q50 72 40 68 Q30 65 30 55 Z" fill="#1e40af" />
    </g>
    {/* 四个生活领域 */}
    <g transform="translate(200, 25)">
      {/* 生理 - 心形 */}
      <rect x="0" y="0" width="40" height="40" fill="#1e40af" rx="5" />
      <path
        d="M20 14 C16 10 10 11 10 18 C10 24 16 28 20 32 C24 28 30 24 30 18 C30 11 24 10 20 14 Z"
        fill="#fff"
      />
      {/* 心理 - 大脑/头脑 */}
      <rect x="50" y="0" width="40" height="40" fill="#3b82f6" rx="5" />
      <circle cx="70" cy="20" r="10" fill="#fff" />
      <path d="M63 20 Q70 15 77 20" stroke="#3b82f6" strokeWidth="1.5" fill="none" />
      <path d="M63 25 Q70 20 77 25" stroke="#3b82f6" strokeWidth="1.5" fill="none" />
      {/* 社会 - 人群 */}
      <rect x="0" y="50" width="40" height="40" fill="#3b82f6" rx="5" />
      <circle cx="15" cy="68" r="6" fill="#fff" />
      <circle cx="25" cy="68" r="6" fill="#fff" />
      <rect x="10" y="74" width="10" height="10" rx="2" fill="#fff" />
      <rect x="20" y="74" width="10" height="10" rx="2" fill="#fff" />
      {/* 环境 - 房子 */}
      <rect x="50" y="50" width="40" height="40" fill="#93c5fd" rx="5" />
      <path d="M70 60 L58 72 L82 72 Z" fill="#1e40af" />
      <rect x="62" y="72" width="16" height="12" fill="#1e40af" rx="1" />
    </g>
    {/* 右侧笑脸 */}
    <g transform="translate(320, 45)">
      <circle cx="30" cy="30" r="28" fill="#1e40af" />
      {/* 眼睛 */}
      <circle cx="20" cy="24" r="4" fill="#fff" />
      <circle cx="40" cy="24" r="4" fill="#fff" />
      {/* 笑嘴 */}
      <path d="M17 38 Q30 50 43 38" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="128" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="170" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="280" cy="130" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="128" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_ssrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ssrs-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ssrs-bg)" />
    {/* 中心人物 */}
    <g transform="translate(180, 55)">
      <circle cx="20" cy="15" r="16" fill="#fcd9c4" stroke="#1e40af" strokeWidth="2" />
      <path d="M6 31 L0 70 L40 70 L34 31 Z" fill="#1e40af" />
      {/* 笑脸 */}
      <path d="M12 14 Q15 11 18 14" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 14 Q25 11 28 14" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M13 22 Q20 27 27 22" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* 支持网络节点 */}
    {/* 左上 - 家人 */}
    <g transform="translate(70, 25)">
      <circle cx="18" cy="18" r="18" fill="#3b82f6" />
      <circle cx="12" cy="16" r="6" fill="#fcd9c4" />
      <circle cx="24" cy="16" r="6" fill="#fcd9c4" />
      <rect x="7" y="22" width="8" height="8" rx="2" fill="#fcd9c4" />
      <rect x="21" y="22" width="8" height="8" rx="2" fill="#fcd9c4" />
    </g>
    {/* 左 - 朋友 */}
    <g transform="translate(40, 75)">
      <circle cx="20" cy="20" r="20" fill="#93c5fd" />
      <circle cx="14" cy="18" r="7" fill="#fcd9c4" />
      <circle cx="26" cy="18" r="7" fill="#fcd9c4" />
      <rect x="9" y="25" width="10" height="10" rx="2" fill="#fcd9c4" />
      <rect x="21" y="25" width="10" height="10" rx="2" fill="#fcd9c4" />
    </g>
    {/* 右上 - 同事 */}
    <g transform="translate(300, 22)">
      <circle cx="20" cy="20" r="18" fill="#3b82f6" />
      <rect x="8" y="28" width="24" height="8" rx="3" fill="#fcd9c4" />
      <circle cx="20" cy="18" r="7" fill="#fcd9c4" />
    </g>
    {/* 右 - 社区 */}
    <g transform="translate(320, 75)">
      <circle cx="20" cy="20" r="18" fill="#93c5fd" />
      <circle cx="20" cy="16" r="7" fill="#fcd9c4" />
      <rect x="12" y="23" width="16" height="12" rx="3" fill="#fcd9c4" />
    </g>
    {/* 左下 - 支持团体 */}
    <g transform="translate(80, 110)">
      <circle cx="15" cy="15" r="13" fill="#1e40af" />
      <circle cx="15" cy="13" r="5" fill="#fcd9c4" />
      <rect x="9" y="18" width="12" height="8" rx="2" fill="#fcd9c4" />
    </g>
    {/* 右下 - 心理咨询 */}
    <g transform="translate(290, 110)">
      <circle cx="15" cy="15" r="13" fill="#1e40af" />
      <circle cx="15" cy="13" r="5" fill="#fcd9c4" />
      <rect x="9" y="18" width="12" height="8" rx="2" fill="#fcd9c4" />
    </g>
    {/* 连接线 - 支持网络 */}
    <g stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round">
      <line x1="175" y1="62" x2="92" y2="42" />
      <line x1="175" y1="70" x2="62" y2="92" />
      <line x1="182" y1="100" x2="95" y2="120" />
      <line x1="225" y1="62" x2="302" y2="42" />
      <line x1="225" y1="70" x2="340" y2="92" />
      <line x1="218" y1="100" x2="305" y2="120" />
    </g>
    {/* 装饰 */}
    <circle cx="30" cy="40" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="370" cy="40" r="3" fill="#93c5fd" opacity="0.6" />
  </svg>
);

export const Illust_lsr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lsr-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#lsr-bg)" />
    {/* 大笑脸 */}
    <g transform="translate(40, 28)">
      <circle cx="38" cy="38" r="38" fill="#3b82f6" />
      {/* 眼睛 */}
      <path d="M22 32 Q27 27 32 32" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 32 Q49 27 54 32" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      {/* 大笑嘴 */}
      <path d="M18 50 Q38 70 58 50" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* 腮红 */}
      <circle cx="15" cy="48" r="5" fill="#93c5fd" opacity="0.6" />
      <circle cx="61" cy="48" r="5" fill="#93c5fd" opacity="0.6" />
    </g>
    {/* 满意生活元素 */}
    <g transform="translate(160, 30)">
      {/* 房子 */}
      <rect x="5" y="22" width="35" height="25" fill="#1e40af" rx="2" />
      <polygon points="22.5,0 0,25 45,25" fill="#3b82f6" />
      <rect x="17" y="32" width="11" height="15" fill="#dbeafe" rx="1" />
    </g>
    {/* 工作 briefcase */}
    <g transform="translate(225, 45)">
      <rect x="0" y="12" width="40" height="28" rx="4" fill="#3b82f6" />
      <rect x="13" y="0" width="14" height="14" rx="4" fill="#1e40af" />
      <rect x="6" y="22" width="28" height="4" rx="2" fill="#dbeafe" />
    </g>
    {/* 上升曲线 - 满意度提升 */}
    <path d="M150 125 Q200 110 250 90 Q300 70 360 50"
      stroke="#1e40af" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* 曲线上的点 */}
    <circle cx="200" cy="110" r="5" fill="#93c5fd" />
    <circle cx="280" cy="78" r="6" fill="#3b82f6" />
    <circle cx="340" cy="58" r="5" fill="#93c5fd" />
    {/* 箭头 */}
    <path d="M350 55 L365 45 L355 35" stroke="#1e40af" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* 装饰星星 */}
    <g fill="#93c5fd">
      <circle cx="310" cy="20" r="5" />
      <circle cx="345" cy="25" r="3" />
      <circle cx="280" cy="15" r="4" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="132" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="170" cy="135" r="4" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="132" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_gwb = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gwb-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#gwb-bg)" />
    {/* 幸福的人 - 张开双臂 */}
    <g transform="translate(170, 25)">
      {/* 头 */}
      <circle cx="30" cy="22" r="18" fill="#fcd9c4" stroke="#1e40af" strokeWidth="2" />
      {/* 笑脸 */}
      <path d="M20 20 Q24 16 28 20" fill="none" stroke="#1e40af" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M32 20 Q36 16 40 20" fill="none" stroke="#1e40af" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 30 Q30 40 40 30" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      {/* 腮红 */}
      <circle cx="16" cy="28" r="4" fill="#fcd9c4" stroke="#93c5fd" strokeWidth="1" />
      <circle cx="44" cy="28" r="4" fill="#fcd9c4" stroke="#93c5fd" strokeWidth="1" />
      {/* 身体 */}
      <path d="M15 40 L8 95 L52 95 L45 40 Z" fill="#3b82f6" />
      {/* 张开的手臂 - 拥抱幸福 */}
      <path d="M15 45 Q-10 50 -15 70" stroke="#3b82f6" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M45 45 Q70 50 75 70" stroke="#3b82f6" strokeWidth="8" fill="none" strokeLinecap="round" />
    </g>
    {/* 光芒/星星 - 幸福感 */}
    <g fill="#1e40af">
      <path d="M90 35 L92.5 42 L100 42 L94.5 47 L97 55 L90 50 L83 55 L85.5 47 L80 42 L87.5 42 Z" />
      <path d="M320 25 L322 31 L328 31 L323.5 35 L325.5 41 L320 37 L314.5 41 L316.5 35 L312 31 L318 31 Z" />
    </g>
    <g fill="#3b82f6">
      <path d="M70 80 L71.5 85 L77 85 L73.5 88 L75 94 L70 90 L65 94 L66.5 88 L63 85 L68.5 85 Z" />
      <path d="M340 70 L342 76 L348 76 L344 80 L346 86 L340 82 L334 86 L336 80 L332 76 L338 76 Z" />
    </g>
    <g fill="#93c5fd">
      <circle cx="50" cy="50" r="5" />
      <circle cx="360" cy="45" r="6" />
      <circle cx="120" cy="110" r="4" />
      <circle cx="280" cy="115" r="5" />
      <circle cx="60" cy="110" r="3" />
      <circle cx="340" cy="110" r="4" />
    </g>
    {/* 幸福符号 - 心形漂浮 */}
    <g transform="translate(100, 60)">
      <path d="M12 8 C9 5 4 6 4 12 C4 18 8 22 12 25 C16 22 20 18 20 12 C20 6 15 5 12 8 Z" fill="#93c5fd" />
    </g>
    <g transform="translate(280, 50)">
      <path d="M10 6 C7 3 3 4 3 10 C3 15 7 19 10 21 C13 19 17 15 17 10 C17 4 13 3 10 6 Z" fill="#3b82f6" />
    </g>
    {/* 装饰 */}
    <circle cx="40" cy="132" r="3" fill="#1e40af" opacity="0.5" />
    <circle cx="200" cy="135" r="4" fill="#3b82f6" opacity="0.5" />
    <circle cx="370" cy="132" r="3" fill="#1e40af" opacity="0.5" />
  </svg>
);

export const Illust_fes = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fes-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#fes-bg)" />
    {/* 房子主体 */}
    <g transform="translate(140, 28)">
      <rect x="10" y="50" width="120" height="72" fill="#3b82f6" rx="3" />
      {/* 屋顶 */}
      <path d="M0 52 L70 0 L140 52 Z" fill="#1e40af" />
      {/* 门 */}
      <rect x="55" y="80" width="30" height="42" fill="#dbeafe" rx="3" />
      <circle cx="78" cy="102" r="2.5" fill="#1e40af" />
      {/* 窗户 */}
      <rect x="22" y="65" width="24" height="22" fill="#dbeafe" rx="2" />
      <line x1="34" y1="65" x2="34" y2="87" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="22" y1="76" x2="46" y2="76" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="94" y="65" width="24" height="22" fill="#dbeafe" rx="2" />
      <line x1="106" y1="65" x2="106" y2="87" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="94" y1="76" x2="118" y2="76" stroke="#1e40af" strokeWidth="1.5" />
      {/* 烟囱 */}
      <rect x="100" y="10" width="14" height="28" fill="#1e40af" />
      {/* 炊烟 */}
      <g fill="#93c5fd" opacity="0.7">
        <circle cx="107" cy="5" r="4" />
        <circle cx="112" cy="-2" r="5" />
        <circle cx="105" cy="-8" r="3.5" />
      </g>
    </g>
    {/* 家人 - 房前三个小人 */}
    <g transform="translate(60, 95)">
      {/* 大人1 */}
      <circle cx="12" cy="10" r="8" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="4" y="18" width="16" height="22" rx="4" fill="#1e40af" />
      {/* 小孩 */}
      <circle cx="40" cy="14" r="6" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="34" y="20" width="12" height="18" rx="3" fill="#3b82f6" />
      {/* 大人2 */}
      <circle cx="65" cy="10" r="8" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="57" y="18" width="16" height="22" rx="4" fill="#3b82f6" />
      {/* 手拉手 */}
      <line x1="20" y1="25" x2="34" y2="25" stroke="#93c5fd" strokeWidth="2" />
      <line x1="46" y1="28" x2="57" y2="25" stroke="#93c5fd" strokeWidth="2" />
    </g>
    {/* 右侧家人 */}
    <g transform="translate(290, 95)">
      <circle cx="12" cy="12" r="7" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="5" y="19" width="14" height="20" rx="3" fill="#1e40af" />
      <circle cx="38" cy="10" r="9" fill="#fcd9c4" stroke="#1e40af" strokeWidth="1.5" />
      <rect x="29" y="19" width="18" height="22" rx="4" fill="#3b82f6" />
      <line x1="19" y1="26" x2="29" y2="26" stroke="#93c5fd" strokeWidth="2" />
    </g>
    {/* 草地 */}
    <rect x="40" y="130" width="320" height="6" fill="#93c5fd" rx="3" opacity="0.6" />
    {/* 太阳 */}
    <g transform="translate(60, 25)">
      <circle cx="15" cy="15" r="14" fill="#93c5fd" />
      <circle cx="15" cy="15" r="7" fill="#fff" opacity="0.7" />
    </g>
    {/* 小树 */}
    <g transform="translate(340, 75)">
      <rect x="8" y="40" width="6" height="20" fill="#1e40af" />
      <circle cx="11" cy="32" r="15" fill="#3b82f6" />
      <circle cx="5" cy="35" r="8" fill="#93c5fd" />
    </g>
    {/* 装饰 */}
    <circle cx="30" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
    <circle cx="200" cy="138" r="4" fill="#1e40af" opacity="0.5" />
    <circle cx="370" cy="130" r="3" fill="#3b82f6" opacity="0.5" />
  </svg>
);
