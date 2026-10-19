import React from 'react';

export const Illust_eq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Heart - emotional side (left) */}
    <path d="M 110 60 C 110 50 100 42 90 42 C 78 42 68 52 68 65 C 68 82 90 98 110 110 C 130 98 152 82 152 65 C 152 52 142 42 130 42 C 120 42 110 50 110 60"
      fill="#0e7490" />
    {/* Brain - rational side (right) */}
    <path d="M 250 55 C 250 40 265 30 280 30 C 295 30 310 40 310 55 C 310 65 305 70 305 75 C 305 85 315 90 315 100 C 315 115 300 125 280 125 C 260 125 245 115 245 100 C 245 90 255 85 255 75 C 255 70 250 65 250 55 Z"
      fill="#06b6d4" />
    {/* Connecting line between heart and brain */}
    <path d="M 155 75 Q 200 60 245 70" stroke="#a5f3fc" strokeWidth="3" fill="none" strokeLinecap="round" />
    {/* Small dots along the connection */}
    <circle cx="180" cy="68" r="3" fill="#0e7490" />
    <circle cx="200" cy="63" r="3" fill="#06b6d4" />
    <circle cx="225" cy="66" r="3" fill="#a5f3fc" />
  </svg>
);

export const Illust_gaf = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Ruler / scale */}
    <rect x="50" y="65" width="300" height="20" fill="#0e7490" rx="3" />
    {/* Ruler markings */}
    <rect x="70" y="65" width="2" height="10" fill="#a5f3fc" />
    <rect x="100" y="65" width="2" height="15" fill="#a5f3fc" />
    <rect x="130" y="65" width="2" height="10" fill="#a5f3fc" />
    <rect x="160" y="65" width="2" height="15" fill="#a5f3fc" />
    <rect x="190" y="65" width="2" height="10" fill="#a5f3fc" />
    <rect x="220" y="65" width="2" height="15" fill="#a5f3fc" />
    <rect x="250" y="65" width="2" height="10" fill="#a5f3fc" />
    <rect x="280" y="65" width="2" height="15" fill="#a5f3fc" />
    <rect x="310" y="65" width="2" height="10" fill="#a5f3fc" />
    {/* Person silhouette standing on the scale */}
    <circle cx="200" cy="40" r="14" fill="#06b6d4" />
    {/* Body */}
    <path d="M 188 54 L 182 100 L 200 95 L 218 100 L 212 54 Z" fill="#06b6d4" />
    {/* Indicator arrow pointing to scale */}
    <path d="M 200 65 L 195 75 L 205 75 Z" fill="#a5f3fc" />
    {/* Decorative circles */}
    <circle cx="80" cy="115" r="6" fill="#06b6d4" />
    <circle cx="320" cy="35" r="5" fill="#a5f3fc" />
  </svg>
);

export const Illust_sdss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Social network nodes */}
    <circle cx="80" cy="50" r="12" fill="#0e7490" />
    <circle cx="150" cy="35" r="10" fill="#06b6d4" />
    <circle cx="220" cy="55" r="14" fill="#0e7490" />
    <circle cx="300" cy="40" r="11" fill="#06b6d4" />
    <circle cx="350" cy="80" r="9" fill="#a5f3fc" />
    <circle cx="120" cy="100" r="11" fill="#06b6d4" />
    <circle cx="200" cy="115" r="13" fill="#0e7490" />
    <circle cx="280" cy="105" r="10" fill="#06b6d4" />
    {/* Connecting lines (social network) */}
    <line x1="92" y1="50" x2="140" y2="38" stroke="#a5f3fc" strokeWidth="2" />
    <line x1="160" y1="38" x2="206" y2="55" stroke="#a5f3fc" strokeWidth="2" />
    <line x1="234" y1="58" x2="289" y2="44" stroke="#a5f3fc" strokeWidth="2" />
    <line x1="308" y1="46" x2="342" y2="76" stroke="#a5f3fc" strokeWidth="2" />
    <line x1="88" y1="58" x2="112" y2="92" stroke="#a5f3fc" strokeWidth="2" />
    <line x1="128" y1="103" x2="188" y2="113" stroke="#a5f3fc" strokeWidth="2" />
    <line x1="213" y1="112" x2="270" y2="107" stroke="#a5f3fc" strokeWidth="2" />
    <line x1="290" y1="100" x2="345" y2="86" stroke="#a5f3fc" strokeWidth="2" />
    {/* Broken / disconnected node (defect) */}
    <circle cx="50" cy="110" r="10" fill="#a5f3fc" stroke="#0e7490" strokeWidth="2" strokeDasharray="4 3" />
    {/* Broken connection line */}
    <path d="M 60 105 L 70 95" stroke="#0e7490" strokeWidth="2" strokeDasharray="3 4" />
  </svg>
);

export const Illust_sf36 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* 36-cell health matrix: 6x6 grid */}
    <g transform="translate(60, 30)">
      {/* Row 1 */}
      <rect x="0" y="0" width="24" height="24" fill="#0e7490" />
      <rect x="28" y="0" width="24" height="24" fill="#06b6d4" />
      <rect x="56" y="0" width="24" height="24" fill="#a5f3fc" />
      <rect x="84" y="0" width="24" height="24" fill="#0e7490" />
      <rect x="112" y="0" width="24" height="24" fill="#06b6d4" />
      <rect x="140" y="0" width="24" height="24" fill="#a5f3fc" />
      {/* Row 2 */}
      <rect x="0" y="28" width="24" height="24" fill="#06b6d4" />
      <rect x="28" y="28" width="24" height="24" fill="#0e7490" />
      <rect x="56" y="28" width="24" height="24" fill="#06b6d4" />
      <rect x="84" y="28" width="24" height="24" fill="#a5f3fc" />
      <rect x="112" y="28" width="24" height="24" fill="#0e7490" />
      <rect x="140" y="28" width="24" height="24" fill="#06b6d4" />
      {/* Row 3 */}
      <rect x="0" y="56" width="24" height="24" fill="#a5f3fc" />
      <rect x="28" y="56" width="24" height="24" fill="#06b6d4" />
      <rect x="56" y="56" width="24" height="24" fill="#0e7490" />
      <rect x="84" y="56" width="24" height="24" fill="#06b6d4" />
      <rect x="112" y="56" width="24" height="24" fill="#a5f3fc" />
      <rect x="140" y="56" width="24" height="24" fill="#0e7490" />
      {/* Row 4 */}
      <rect x="0" y="84" width="24" height="24" fill="#0e7490" />
      <rect x="28" y="84" width="24" height="24" fill="#a5f3fc" />
      <rect x="56" y="84" width="24" height="24" fill="#06b6d4" />
      <rect x="84" y="84" width="24" height="24" fill="#0e7490" />
      <rect x="112" y="84" width="24" height="24" fill="#06b6d4" />
      <rect x="140" y="84" width="24" height="24" fill="#a5f3fc" />
    </g>
    {/* Plus sign decorative */}
    <circle cx="320" cy="75" r="25" fill="#0e7490" />
    <rect x="315" y="65" width="10" height="20" fill="#cffafe" rx="2" />
    <rect x="310" y="70" width="20" height="10" fill="#cffafe" rx="2" />
  </svg>
);

export const Illust_sf36_full = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Multi-dimensional bar chart - 8 bars of different heights */}
    <g transform="translate(40, 110)">
      {/* Bar 1 - physical functioning */}
      <rect x="0" y="-80" width="18" height="80" fill="#0e7490" rx="2" />
      {/* Bar 2 - role physical */}
      <rect x="28" y="-55" width="18" height="55" fill="#06b6d4" rx="2" />
      {/* Bar 3 - bodily pain */}
      <rect x="56" y="-70" width="18" height="70" fill="#a5f3fc" rx="2" />
      {/* Bar 4 - general health */}
      <rect x="84" y="-65" width="18" height="65" fill="#0e7490" rx="2" />
      {/* Bar 5 - vitality */}
      <rect x="112" y="-50" width="18" height="50" fill="#06b6d4" rx="2" />
      {/* Bar 6 - social functioning */}
      <rect x="140" y="-75" width="18" height="75" fill="#a5f3fc" rx="2" />
      {/* Bar 7 - role emotional */}
      <rect x="168" y="-60" width="18" height="60" fill="#0e7490" rx="2" />
      {/* Bar 8 - mental health */}
      <rect x="196" y="-85" width="18" height="85" fill="#06b6d4" rx="2" />
      {/* Baseline */}
      <rect x="-5" y="0" width="225" height="3" fill="#0e7490" rx="1" />
    </g>
    {/* Detailed indicator rings */}
    <circle cx="320" cy="60" r="30" fill="none" stroke="#0e7490" strokeWidth="4" />
    <circle cx="320" cy="60" r="20" fill="none" stroke="#06b6d4" strokeWidth="3" />
    <circle cx="320" cy="60" r="10" fill="#a5f3fc" />
  </svg>
);

export const Illust_whoqol_bref = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Smiley face - left side */}
    <circle cx="100" cy="75" r="40" fill="#0e7490" />
    {/* Eyes */}
    <circle cx="85" cy="65" r="5" fill="#cffafe" />
    <circle cx="115" cy="65" r="5" fill="#cffafe" />
    {/* Smile */}
    <path d="M 80 85 Q 100 100 120 85" stroke="#cffafe" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Four quadrants of life quality - right side */}
    <g transform="translate(210, 35)">
      {/* Quadrant 1 - physical (top-left) */}
      <rect x="0" y="0" width="35" height="35" fill="#0e7490" rx="4" />
      {/* Heart icon in quadrant */}
      <path d="M 17.5 14 C 17.5 10 14 8 12 9 C 10 10 8 13 8 16 C 8 20 12 24 17.5 28 C 23 24 27 20 27 16 C 27 13 25 10 23 9 C 21 8 17.5 10 17.5 14" fill="#cffafe" />
      {/* Quadrant 2 - psychological (top-right) */}
      <rect x="45" y="0" width="35" height="35" fill="#06b6d4" rx="4" />
      {/* Brain dots */}
      <circle cx="62.5" cy="17.5" r="8" fill="#cffafe" />
      {/* Quadrant 3 - social (bottom-left) */}
      <rect x="0" y="45" width="35" height="35" fill="#06b6d4" rx="4" />
      {/* People icons */}
      <circle cx="12" cy="17" r="4" fill="#cffafe" />
      <circle cx="23" cy="17" r="4" fill="#cffafe" />
      <rect x="8" y="22" width="8" height="8" fill="#cffafe" rx="1" />
      <rect x="19" y="22" width="8" height="8" fill="#cffafe" rx="1" />
      {/* Quadrant 4 - environment (bottom-right) */}
      <rect x="45" y="45" width="35" height="35" fill="#a5f3fc" rx="4" />
      {/* House shape */}
      <path d="M 62.5 12 L 52 22 L 73 22 Z" fill="#0e7490" />
      <rect x="54" y="22" width="17" height="13" fill="#0e7490" rx="1" />
    </g>
  </svg>
);

export const Illust_ssrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Center person - main subject */}
    <circle cx="200" cy="75" r="22" fill="#0e7490" />
    {/* Body simplified */}
    <path d="M 185 95 L 180 130 L 220 130 L 215 95 Z" fill="#0e7490" />
    {/* Support network nodes around */}
    <circle cx="100" cy="35" r="10" fill="#06b6d4" />
    <circle cx="60" cy="80" r="12" fill="#a5f3fc" />
    <circle cx="100" cy="120" r="9" fill="#06b6d4" />
    <circle cx="300" cy="30" r="11" fill="#a5f3fc" />
    <circle cx="340" cy="75" r="10" fill="#06b6d4" />
    <circle cx="300" cy="120" r="12" fill="#06b6d4" />
    {/* Connecting lines from center to support points */}
    <line x1="182" y1="58" x2="108" y2="42" stroke="#a5f3fc" strokeWidth="2.5" />
    <line x1="178" y1="75" x2="72" y2="80" stroke="#a5f3fc" strokeWidth="2.5" />
    <line x1="185" y1="100" x2="107" y2="118" stroke="#a5f3fc" strokeWidth="2.5" />
    <line x1="218" y1="58" x2="293" y2="38" stroke="#a5f3fc" strokeWidth="2.5" />
    <line x1="222" y1="75" x2="330" y2="75" stroke="#a5f3fc" strokeWidth="2.5" />
    <line x1="215" y1="100" x2="292" y2="116" stroke="#a5f3fc" strokeWidth="2.5" />
  </svg>
);

export const Illust_lsr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Satisfaction stars */}
    <g transform="translate(50, 35)">
      <path d="M 20 0 L 24 14 L 38 14 L 27 23 L 31 37 L 20 29 L 9 37 L 13 23 L 2 14 L 16 14 Z" fill="#0e7490" />
      <path d="M 65 0 L 69 14 L 83 14 L 72 23 L 76 37 L 65 29 L 54 37 L 58 23 L 47 14 L 61 14 Z" fill="#06b6d4" />
      <path d="M 110 0 L 114 14 L 128 14 L 117 23 L 121 37 L 110 29 L 99 37 L 103 23 L 92 14 L 106 14 Z" fill="#a5f3fc" />
      <path d="M 155 0 L 159 14 L 173 14 L 162 23 L 166 37 L 155 29 L 144 37 L 148 23 L 137 14 L 151 14 Z" fill="#06b6d4" />
      <path d="M 200 0 L 204 14 L 218 14 L 207 23 L 211 37 L 200 29 L 189 37 L 193 23 L 182 14 L 196 14 Z" fill="#0e7490" />
    </g>
    {/* Upward life curve */}
    <path d="M 50 130 Q 100 120 150 100 Q 200 80 260 60 Q 310 40 360 30"
      stroke="#0e7490" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Progress dots on the curve */}
    <circle cx="100" cy="120" r="5" fill="#a5f3fc" />
    <circle cx="200" cy="80" r="6" fill="#06b6d4" />
    <circle cx="310" cy="40" r="5" fill="#a5f3fc" />
    {/* Arrow at the end */}
    <path d="M 350 35 L 365 25 L 355 15" stroke="#0e7490" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Illust_gwb = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Happy person silhouette */}
    <circle cx="200" cy="60" r="20" fill="#0e7490" />
    {/* Smiling mouth */}
    <path d="M 190 65 Q 200 75 210 65" stroke="#cffafe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Body with arms open */}
    <path d="M 185 78 L 178 130 L 222 130 L 215 78 Z" fill="#0e7490" />
    {/* Arms outstretched (happy/embracing) */}
    <path d="M 185 82 L 155 95 L 150 85 L 182 75 Z" fill="#0e7490" />
    <path d="M 215 82 L 245 95 L 250 85 L 218 75 Z" fill="#0e7490" />
    {/* Radiating rays / flowers around */}
    <g fill="#06b6d4">
      <circle cx="100" cy="40" r="8" />
      <circle cx="300" cy="35" r="10" />
      <circle cx="80" cy="100" r="6" />
      <circle cx="320" cy="95" r="7" />
      <circle cx="130" cy="120" r="5" />
      <circle cx="270" cy="125" r="8" />
    </g>
    {/* Light / spark accents */}
    <g fill="#a5f3fc">
      <circle cx="60" cy="70" r="4" />
      <circle cx="350" cy="60" r="5" />
      <circle cx="150" cy="25" r="3" />
      <circle cx="250" cy="20" r="4" />
    </g>
  </svg>
);

export const Illust_fes = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* House - main body */}
    <rect x="150" y="60" width="120" height="75" fill="#0e7490" rx="2" />
    {/* Roof */}
    <path d="M 140 60 L 210 15 L 280 60 Z" fill="#06b6d4" />
    {/* Door */}
    <rect x="195" y="95" width="30" height="40" fill="#a5f3fc" rx="2" />
    <circle cx="218" cy="115" r="2.5" fill="#0e7490" />
    {/* Windows */}
    <rect x="165" y="75" width="22" height="20" fill="#a5f3fc" rx="2" />
    <line x1="176" y1="75" x2="176" y2="95" stroke="#0e7490" strokeWidth="1.5" />
    <line x1="165" y1="85" x2="187" y2="85" stroke="#0e7490" strokeWidth="1.5" />
    <rect x="233" y="75" width="22" height="20" fill="#a5f3fc" rx="2" />
    <line x1="244" y1="75" x2="244" y2="95" stroke="#0e7490" strokeWidth="1.5" />
    <line x1="233" y1="85" x2="255" y2="85" stroke="#0e7490" strokeWidth="1.5" />
    {/* Chimney */}
    <rect x="235" y="25" width="12" height="25" fill="#0e7490" />
    {/* Ground / garden */}
    <rect x="120" y="135" width="180" height="5" fill="#06b6d4" rx="2" />
    {/* Garden elements - small plants */}
    <g fill="#06b6d4">
      <path d="M 100 135 L 95 120 L 105 120 Z" />
      <path d="M 305 135 L 300 115 L 310 115 Z" />
      <circle cx="100" cy="118" r="4" fill="#a5f3fc" />
      <circle cx="305" cy="113" r="5" fill="#a5f3fc" />
    </g>
    {/* Sun */}
    <circle cx="70" cy="40" r="12" fill="#a5f3fc" />
  </svg>
);
