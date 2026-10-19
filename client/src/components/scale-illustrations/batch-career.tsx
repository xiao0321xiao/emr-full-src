import React from 'react';

export const Illust_mbi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Drained battery */}
    <rect x="60" y="45" width="70" height="35" rx="4" fill="none" stroke="#0e7490" strokeWidth="3" />
    <rect x="130" y="55" width="8" height="15" fill="#0e7490" rx="2" />
    {/* Low battery level (only 1/4 full) */}
    <rect x="65" y="50" width="15" height="25" rx="2" fill="#67e8f9" />
    {/* Empty space indicator */}
    <rect x="82" y="50" width="43" height="25" rx="2" fill="#cffafe" stroke="#0e7490" strokeWidth="1" strokeDasharray="3,3" />
    {/* Exhausted worker silhouette */}
    <circle cx="270" cy="55" r="18" fill="#0e7490" />
    {/* Body slumping */}
    <path d="M 255 72 L 248 130 L 295 130 L 288 72 Z" fill="#0e7490" />
    {/* Head tilted forward */}
    <ellipse cx="270" cy="58" rx="16" ry="10" fill="#0e7490" />
    {/* Drooping shoulders / arms */}
    <path d="M 255 75 L 240 100 L 250 103 L 260 82 Z" fill="#0891b2" />
    <path d="M 288 75 L 303 100 L 293 103 L 283 82 Z" fill="#0891b2" />
    {/* ZZZ - tired */}
    <text x="330" y="40" fill="#67e8f9" fontSize="14" fontWeight="bold">z</text>
    <text x="340" y="30" fill="#0891b2" fontSize="18" fontWeight="bold">z</text>
    <text x="352" y="20" fill="#0e7490" fontSize="22" fontWeight="bold">Z</text>
    {/* Ground */}
    <rect x="230" y="138" width="100" height="4" fill="#67e8f9" rx="2" />
  </svg>
);

export const Illust_workstress = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Stacked files/papers */}
    <rect x="50" y="70" width="60" height="8" fill="#0e7490" rx="1" />
    <rect x="55" y="58" width="55" height="14" fill="#0891b2" rx="1" />
    <rect x="60" y="45" width="50" height="15" fill="#67e8f9" rx="1" />
    <rect x="52" y="32" width="58" height="15" fill="#0e7490" rx="1" />
    {/* Paper corners */}
    <path d="M 100 32 L 110 32 L 110 42 L 100 47 Z" fill="#cffafe" />
    {/* Person carrying heavy load */}
    <circle cx="260" cy="50" r="15" fill="#0e7490" />
    {/* Body bent over */}
    <path d="M 248 65 L 240 120 L 275 120 L 272 65 Z" fill="#0e7490" />
    {/* Heavy block on shoulders/back */}
    <rect x="230" y="50" width="65" height="18" fill="#0891b2" rx="2" />
    <rect x="240" y="40" width="50" height="12" fill="#0e7490" rx="2" />
    <rect x="250" y="32" width="35" height="10" fill="#67e8f9" rx="2" />
    {/* Arms straining */}
    <path d="M 248 68 L 220 80 L 225 90 L 253 78 Z" fill="#0891b2" />
    <path d="M 272 68 L 300 80 L 295 90 L 267 78 Z" fill="#0891b2" />
    {/* Stress lines */}
    <path d="M 320 45 Q 325 40 330 45" stroke="#0e7490" strokeWidth="2" fill="none" />
    <path d="M 340 55 Q 345 50 350 55" stroke="#0891b2" strokeWidth="2" fill="none" />
    <path d="M 330 70 Q 335 65 340 70" stroke="#67e8f9" strokeWidth="2" fill="none" />
    {/* Ground */}
    <rect x="220" y="138" width="100" height="4" fill="#67e8f9" rx="2" />
  </svg>
);

export const Illust_holland = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Hexagon - Holland RIASEC */}
    {/* Center point: 200, 75, radius ~50 */}
    {/* Six vertices at 60 degree increments */}
    <polygon points="200,25 243,50 243,100 200,125 157,100 157,50"
      fill="none" stroke="#0e7490" strokeWidth="3" />
    {/* Inner hexagon (smaller) */}
    <polygon points="200,45 226,60 226,90 200,105 174,90 174,60"
      fill="#67e8f9" opacity="0.5" />
    {/* R - Realistic (top) */}
    <circle cx="200" cy="25" r="8" fill="#0e7490" />
    {/* I - Investigative (top-right) */}
    <circle cx="243" cy="50" r="8" fill="#0891b2" />
    {/* A - Artistic (bottom-right) */}
    <circle cx="243" cy="100" r="8" fill="#67e8f9" />
    {/* S - Social (bottom) */}
    <circle cx="200" cy="125" r="8" fill="#0e7490" />
    {/* E - Enterprising (bottom-left) */}
    <circle cx="157" cy="100" r="8" fill="#0891b2" />
    {/* C - Conventional (top-left) */}
    <circle cx="157" cy="50" r="8" fill="#67e8f9" />
    {/* Center dot */}
    <circle cx="200" cy="75" r="5" fill="#0e7490" />
    {/* Lines from center to vertices */}
    <line x1="200" y1="75" x2="200" y2="33" stroke="#0891b2" strokeWidth="1.5" />
    <line x1="200" y1="75" x2="235" y2="58" stroke="#0891b2" strokeWidth="1.5" />
    <line x1="200" y1="75" x2="235" y2="92" stroke="#0891b2" strokeWidth="1.5" />
    <line x1="200" y1="75" x2="200" y2="117" stroke="#0891b2" strokeWidth="1.5" />
    <line x1="200" y1="75" x2="165" y2="92" stroke="#0891b2" strokeWidth="1.5" />
    <line x1="200" y1="75" x2="165" y2="58" stroke="#0891b2" strokeWidth="1.5" />
    {/* Decorative side elements */}
    <circle cx="60" cy="75" r="6" fill="#0e7490" />
    <circle cx="60" cy="50" r="4" fill="#0891b2" />
    <circle cx="60" cy="100" r="4" fill="#67e8f9" />
    <circle cx="340" cy="75" r="6" fill="#0e7490" />
    <circle cx="340" cy="50" r="4" fill="#67e8f9" />
    <circle cx="340" cy="100" r="4" fill="#0891b2" />
  </svg>
);

export const Illust_jobsatisfaction = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Satisfaction curve - upward trend */}
    <path d="M 40 110 Q 80 100 110 85 Q 140 70 170 60 Q 200 50 240 45 Q 280 40 320 35"
      stroke="#0e7490" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Briefcase */}
    <rect x="50" y="70" width="40" height="30" fill="#0891b2" rx="3" />
    {/* Briefcase handle */}
    <rect x="62" y="60" width="16" height="12" fill="none" stroke="#0e7490" strokeWidth="3" rx="3" />
    {/* Briefcase lock */}
    <rect x="66" y="78" width="8" height="6" fill="#67e8f9" rx="1" />
    {/* Smiley face */}
    <circle cx="280" cy="80" r="30" fill="#67e8f9" />
    {/* Happy eyes */}
    <path d="M 265 72 Q 270 67 275 72" stroke="#0e7490" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 285 72 Q 290 67 295 72" stroke="#0e7490" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Smiling mouth */}
    <path d="M 263 88 Q 280 102 297 88" stroke="#0e7490" strokeWidth="3" fill="none" strokeLinecap="round" />
    {/* Stars / sparkles */}
    <path d="M 340 30 L 342 36 L 348 36 L 343 40 L 345 46 L 340 42 L 335 46 L 337 40 L 332 36 L 338 36 Z"
      fill="#0e7490" />
    <path d="M 100 30 L 102 35 L 107 35 L 103 38 L 105 43 L 100 40 L 95 43 L 97 38 L 93 35 L 98 35 Z"
      fill="#0891b2" />
  </svg>
);

export const Illust_turnoverintention = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Office building / door frame on left */}
    <rect x="50" y="25" width="80" height="100" fill="#0891b2" rx="3" />
    {/* Building windows */}
    <rect x="60" y="40" width="20" height="20" fill="#67e8f9" rx="1" />
    <rect x="100" y="40" width="20" height="20" fill="#67e8f9" rx="1" />
    <rect x="60" y="70" width="20" height="20" fill="#67e8f9" rx="1" />
    <rect x="100" y="70" width="20" height="20" fill="#67e8f9" rx="1" />
    {/* Door */}
    <rect x="75" y="95" width="30" height="30" fill="#cffafe" rx="2" />
    <circle cx="100" cy="110" r="2" fill="#0e7490" />
    {/* Person walking away (back view) */}
    <circle cx="220" cy="65" r="14" fill="#0e7490" />
    {/* Body */}
    <path d="M 208 78 L 200 130 L 240 130 L 232 78 Z" fill="#0e7490" />
    {/* Arms swinging */}
    <path d="M 208 80 L 195 95 L 200 100 L 212 88 Z" fill="#0891b2" />
    <path d="M 232 80 L 245 95 L 240 100 L 228 88 Z" fill="#0891b2" />
    {/* Walking legs */}
    <path d="M 212 108 L 208 130 L 220 130 L 218 110 Z" fill="#0e7490" />
    <path d="M 228 108 L 232 130 L 220 130 L 222 110 Z" fill="#0891b2" />
    {/* Arrow pointing right (leaving) */}
    <path d="M 290 75 L 340 75" stroke="#0e7490" strokeWidth="4" strokeLinecap="round" />
    <path d="M 330 65 L 345 75 L 330 85" stroke="#0e7490" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Ground */}
    <rect x="190" y="138" width="160" height="4" fill="#67e8f9" rx="2" />
  </svg>
);

export const Illust_organizationalcommitment = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Company building */}
    <rect x="60" y="40" width="80" height="85" fill="#0e7490" rx="2" />
    {/* Building windows - grid */}
    {[0, 1, 2].map((row) =>
      [0, 1, 2].map((col) => (
        <rect key={`${row}-${col}`} x={70 + col * 22} y={50 + row * 20}
          width="14" height="12" fill="#67e8f9" rx="1" />
      ))
    )}
    {/* Building door */}
    <rect x="85" y="105" width="18" height="20" fill="#0891b2" rx="2" />
    {/* Person figure */}
    <circle cx="240" cy="60" r="14" fill="#0e7490" />
    {/* Person body */}
    <path d="M 228 74 L 220 125 L 260 125 L 252 74 Z" fill="#0e7490" />
    {/* Connection / bond lines between building and person */}
    <path d="M 140 70 Q 180 55 226 62" stroke="#67e8f9" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M 140 90 Q 180 95 228 90" stroke="#0891b2" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M 140 110 Q 180 125 235 115" stroke="#67e8f9" strokeWidth="3" fill="none" strokeLinecap="round" />
    {/* Bond nodes */}
    <circle cx="180" cy="58" r="4" fill="#67e8f9" />
    <circle cx="180" cy="93" r="4" fill="#0891b2" />
    <circle cx="180" cy="118" r="4" fill="#67e8f9" />
    {/* Ground */}
    <rect x="50" y="138" width="230" height="4" fill="#67e8f9" rx="2" />
  </svg>
);

export const Illust_pcq24 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#cffafe" />
    {/* Shield - psychological capital */}
    <path d="M 200 25
             L 240 35
             L 240 75
             Q 240 105 200 120
             Q 160 105 160 75
             L 160 35
             Z"
      fill="#0891b2" />
    {/* Inner shield detail */}
    <path d="M 200 40
             L 225 47
             L 225 75
             Q 225 95 200 105
             Q 175 95 175 75
             L 175 47
             Z"
      fill="#67e8f9" />
    {/* Growth arrow through shield */}
    <path d="M 185 95 L 200 60 L 215 95" stroke="#0e7490" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="200" y1="60" x2="200" y2="100" stroke="#0e7490" strokeWidth="4" strokeLinecap="round" />
    {/* Four pillars around - self-efficacy, hope, resilience, optimism */}
    {/* Left pillar */}
    <rect x="60" y="50" width="12" height="75" fill="#0e7490" rx="2" />
    <rect x="55" y="42" width="22" height="10" fill="#0891b2" rx="2" />
    {/* Left-middle pillar */}
    <rect x="95" y="60" width="12" height="65" fill="#0891b2" rx="2" />
    <rect x="90" y="52" width="22" height="10" fill="#67e8f9" rx="2" />
    {/* Right-middle pillar */}
    <rect x="295" y="60" width="12" height="65" fill="#0891b2" rx="2" />
    <rect x="290" y="52" width="22" height="10" fill="#67e8f9" rx="2" />
    {/* Right pillar */}
    <rect x="330" y="50" width="12" height="75" fill="#0e7490" rx="2" />
    <rect x="325" y="42" width="22" height="10" fill="#0891b2" rx="2" />
    {/* Energy bursts */}
    <circle cx="30" cy="75" r="5" fill="#67e8f9" />
    <circle cx="370" cy="75" r="5" fill="#67e8f9" />
    <circle cx="100" cy="30" r="4" fill="#0e7490" />
    <circle cx="300" cy="30" r="4" fill="#0e7490" />
  </svg>
);
