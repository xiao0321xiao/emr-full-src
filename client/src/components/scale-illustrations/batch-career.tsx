import React from 'react';

export const Illust_mbi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="mbi-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#mbi-bg)" />
    {/* Coffee cup - left */}
    <g transform="translate(65, 55)">
      {/* Cup body */}
      <path d="M 0 10 L 5 55 Q 8 65 20 65 L 35 65 Q 47 65 50 55 L 55 10 Z" fill="#3b82f6" />
      {/* Cup rim */}
      <ellipse cx="27.5" cy="10" rx="27.5" ry="8" fill="#1e40af" />
      {/* Coffee surface */}
      <ellipse cx="27.5" cy="12" rx="22" ry="5" fill="#93c5fd" opacity="0.6" />
      {/* Handle */}
      <path d="M 52 20 Q 70 22 68 40 Q 66 52 52 48" fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
      {/* Steam */}
      <path d="M 15 0 Q 10 -10 18 -18 Q 26 -26 20 -36" stroke="#93c5fd" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M 30 -2 Q 25 -12 33 -20 Q 41 -28 35 -38" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M 42 2 Q 38 -8 45 -15 Q 52 -22 48 -30" stroke="#93c5fd" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5" />
    </g>
    {/* Drained battery icon */}
    <g transform="translate(50, 105)">
      <rect x="0" y="0" width="35" height="16" rx="3" fill="none" stroke="#1e40af" strokeWidth="2" />
      <rect x="35" y="4" width="4" height="8" fill="#1e40af" rx="1" />
      {/* Low charge */}
      <rect x="2" y="2" width="8" height="12" rx="1" fill="#93c5fd" />
    </g>
    {/* Exhausted worker - right */}
    <circle cx="280" cy="58" r="18" fill="#fcd9c4" />
    {/* Messy/tired hair */}
    <path d="M 264 50 Q 266 32 280 28 Q 296 28 299 48 Q 299 54 297 54 Q 295 38 280 35 Q 265 35 264 52 Z" fill="#1e40af" />
    {/* Droopy/sleepy eyes */}
    <path d="M 270 55 L 278 56" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    <path d="M 283 56 L 291 55" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    {/* Tired mouth */}
    <path d="M 273 68 Q 280 65 287 68" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* Body - slumped over desk */}
    <path d="M 265 76 L 255 130 L 305 130 L 295 76 Z" fill="#3b82f6" />
    {/* Head resting on hand / drooping forward */}
    <ellipse cx="280" cy="65" rx="15" ry="8" fill="#fcd9c4" opacity="0" />
    {/* Drooping arms */}
    <path d="M 265 80 L 245 108 L 255 115 L 272 88 Z" fill="#1e40af" />
    <path d="M 295 80 L 315 108 L 305 115 L 288 88 Z" fill="#1e40af" />
    {/* ZZZ - tired */}
    <text x="335" y="45" fill="#93c5fd" fontSize="12" fontWeight="bold">z</text>
    <text x="345" y="35" fill="#3b82f6" fontSize="15" fontWeight="bold">z</text>
    <text x="357" y="25" fill="#1e40af" fontSize="18" fontWeight="bold">Z</text>
    {/* Desk line */}
    <rect x="240" y="130" width="90" height="5" fill="#1e40af" rx="2" />
    <rect x="235" y="135" width="100" height="5" fill="#3b82f6" opacity="0.5" rx="2" />
    {/* Decorative dots */}
    <circle cx="350" cy="100" r="3" fill="#93c5fd" opacity="0.5" />
    <circle cx="180" cy="30" r="2.5" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_workstress = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="workstress-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#workstress-bg)" />
    {/* Stacked files/papers - left */}
    <g>
      {/* Bottom stack */}
      <rect x="40" y="95" width="70" height="8" fill="#3b82f6" rx="2" />
      <rect x="45" y="82" width="65" height="15" fill="#93c5fd" rx="2" />
      <rect x="50" y="65" width="60" height="20" fill="#1e40af" rx="2" />
      <rect x="42" y="48" width="70" height="20" fill="#3b82f6" rx="2" />
      <rect x="55" y="32" width="55" height="18" fill="#1e40af" rx="2" />
      {/* Paper fold corners */}
      <path d="M 95 32 L 105 32 L 105 42 L 95 48 Z" fill="#93c5fd" />
      <path d="M 92 48 L 100 48 L 100 56 L 92 62 Z" fill="#dbeafe" />
      {/* Lines on paper */}
      <line x1="58" y1="42" x2="95" y2="42" stroke="#dbeafe" strokeWidth="1.5" />
      <line x1="58" y1="48" x2="85" y2="48" stroke="#dbeafe" strokeWidth="1.5" />
      <line x1="55" y1="72" x2="95" y2="72" stroke="#dbeafe" strokeWidth="1.5" opacity="0.6" />
      <line x1="55" y1="78" x2="88" y2="78" stroke="#dbeafe" strokeWidth="1.5" opacity="0.6" />
    </g>
    {/* Stressed person - right */}
    <circle cx="270" cy="55" r="17" fill="#fcd9c4" />
    {/* Disheveled hair */}
    <path d="M 255 48 Q 257 28 270 25 Q 286 25 289 46 Q 289 52 287 52 Q 285 35 270 32 Q 255 32 255 50 Z" fill="#1e40af" />
    {/* Stress strands sticking out */}
    <path d="M 260 28 L 258 20 M 270 22 L 270 14 M 280 26 L 282 18" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    {/* Worried eyes - squeezed shut */}
    <path d="M 260 52 Q 264 48 268 52" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 272 52 Q 276 48 280 52" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Stressed open mouth */}
    <ellipse cx="270" cy="65" rx="4" ry="5" fill="#1e40af" />
    {/* Body - bent over carrying load */}
    <path d="M 256 72 L 248 125 L 290 125 L 284 72 Z" fill="#3b82f6" />
    {/* Heavy stack on head/shoulders */}
    <rect x="245" y="40" width="55" height="12" fill="#1e40af" rx="2" />
    <rect x="252" y="28" width="42" height="14" fill="#3b82f6" rx="2" />
    <rect x="260" y="18" width="28" height="12" fill="#93c5fd" rx="2" />
    {/* Arms straining to hold stack */}
    <path d="M 256 75 L 235 55 L 240 48 L 262 68 Z" fill="#1e40af" />
    <path d="M 284 75 L 305 55 L 300 48 L 278 68 Z" fill="#1e40af" />
    {/* Sweat drops */}
    <path d="M 235 40 Q 230 50 235 55 Q 240 50 235 40 Z" fill="#93c5fd" />
    <path d="M 310 45 Q 305 55 310 60 Q 315 55 310 45 Z" fill="#93c5fd" />
    {/* Stress zigzag lines */}
    <path d="M 325 55 L 330 60 L 325 65 L 330 70" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 340 70 L 345 75 L 340 80 L 345 85" stroke="#3b82f6" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Desk */}
    <rect x="240" y="130" width="90" height="5" fill="#1e40af" rx="2" />
    {/* Ground */}
    <rect x="35" y="138" width="300" height="3" fill="#93c5fd" opacity="0.4" rx="1" />
  </svg>
);

export const Illust_holland = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="holland-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#holland-bg)" />
    {/* Hexagon outline - Holland RIASEC model */}
    <polygon points="200,25 250,55 250,105 200,135 150,105 150,55"
      fill="none" stroke="#1e40af" strokeWidth="3" strokeLinejoin="round" />
    {/* Inner hexagon */}
    <polygon points="200,45 230,63 230,97 200,115 170,97 170,63"
      fill="#93c5fd" opacity="0.3" />
    {/* Lines from center to vertices */}
    <g stroke="#3b82f6" strokeWidth="1.5" opacity="0.6">
      <line x1="200" y1="75" x2="200" y2="35" />
      <line x1="200" y1="75" x2="238" y2="58" />
      <line x1="200" y1="75" x2="238" y2="92" />
      <line x1="200" y1="75" x2="200" y2="115" />
      <line x1="200" y1="75" x2="162" y2="92" />
      <line x1="200" y1="75" x2="162" y2="58" />
    </g>
    {/* Center dot */}
    <circle cx="200" cy="75" r="6" fill="#1e40af" />
    <circle cx="200" cy="75" r="3" fill="#dbeafe" />

    {/* R - Realistic (top) - wrench/tool icon */}
    <g transform="translate(200, 20)">
      <circle cx="0" cy="0" r="14" fill="#1e40af" />
      {/* Wrench symbol */}
      <path d="M -5 5 L 5 -5 M -3 3 Q -6 0 -3 -3 M 3 -3 Q 6 0 3 3"
        stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>

    {/* I - Investigative (top-right) - magnifying glass */}
    <g transform="translate(248, 50)">
      <circle cx="0" cy="0" r="13" fill="#3b82f6" />
      {/* Magnifying glass */}
      <circle cx="-2" cy="-2" r="5" fill="none" stroke="#dbeafe" strokeWidth="2" />
      <line x1="2" y1="2" x2="6" y2="6" stroke="#dbeafe" strokeWidth="2" strokeLinecap="round" />
    </g>

    {/* A - Artistic (bottom-right) - brush/palette */}
    <g transform="translate(248, 100)">
      <circle cx="0" cy="0" r="13" fill="#93c5fd" />
      {/* Paint brush */}
      <rect x="-2" y="-6" width="4" height="10" rx="1" fill="#1e40af" transform="rotate(-30)" />
      <ellipse cx="-4" cy="-5" rx="4" ry="3" fill="#3b82f6" transform="rotate(-30 -4 -5)" />
    </g>

    {/* S - Social (bottom) - people/heart */}
    <g transform="translate(200, 130)">
      <circle cx="0" cy="0" r="14" fill="#1e40af" />
      {/* Two people */}
      <circle cx="-4" cy="-3" r="2.5" fill="#dbeafe" />
      <circle cx="4" cy="-3" r="2.5" fill="#dbeafe" />
      <path d="M -6 2 Q -4 -1 -2 2 M 6 2 Q 4 -1 2 2" stroke="#dbeafe" strokeWidth="1.5" fill="none" />
      <path d="M 0 3 Q -3 6 -5 4 M 0 3 Q 3 6 5 4" stroke="#dbeafe" strokeWidth="1.5" fill="none" />
    </g>

    {/* E - Enterprising (bottom-left) - briefcase */}
    <g transform="translate(152, 100)">
      <circle cx="0" cy="0" r="13" fill="#3b82f6" />
      {/* Briefcase */}
      <rect x="-7" y="-3" width="14" height="9" rx="2" fill="#dbeafe" />
      <rect x="-4" y="-6" width="8" height="4" rx="1" fill="none" stroke="#dbeafe" strokeWidth="1.5" />
      <rect x="-1" y="0" width="2" height="3" rx="0.5" fill="#1e40af" />
    </g>

    {/* C - Conventional (top-left) - gear/settings */}
    <g transform="translate(152, 50)">
      <circle cx="0" cy="0" r="13" fill="#93c5fd" />
      {/* Gear icon */}
      <circle cx="0" cy="0" r="5" fill="#1e40af" />
      <circle cx="0" cy="0" r="2" fill="#dbeafe" />
      {/* Gear teeth */}
      {[0, 60, 120, 180, 240, 300].map((angle: number) => (
        <rect key={angle} x="-1.5" y="-10" width="3" height="4" rx="1" fill="#1e40af"
          transform={`rotate(${angle})`} />
      ))}
    </g>

    {/* Side decorative elements */}
    <circle cx="50" cy="75" r="5" fill="#1e40af" opacity="0.3" />
    <circle cx="50" cy="50" r="3" fill="#3b82f6" opacity="0.4" />
    <circle cx="50" cy="100" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="350" cy="75" r="5" fill="#1e40af" opacity="0.3" />
    <circle cx="350" cy="45" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="350" cy="105" r="3" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_jobsatisfaction = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="jobsatisfaction-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#jobsatisfaction-bg)" />
    {/* Happy employee - left */}
    <circle cx="130" cy="55" r="17" fill="#fcd9c4" />
    {/* Neat hair */}
    <path d="M 115 48 Q 118 32 130 28 Q 144 28 148 46 Q 148 52 146 52 Q 144 38 130 35 Q 116 35 115 50 Z" fill="#1e40af" />
    {/* Happy closed eyes */}
    <path d="M 120 52 Q 125 47 130 52" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M 130 52 Q 135 47 140 52" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Big smile */}
    <path d="M 118 63 Q 130 75 142 63" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Body - confident pose */}
    <path d="M 115 72 L 105 130 L 155 130 L 145 72 Z" fill="#3b82f6" />
    {/* Arms - one up thumbs up, one on hip */}
    <path d="M 115 75 L 95 55 L 103 50 L 120 70 Z" fill="#1e40af" />
    <path d="M 145 75 L 165 85 L 158 92 L 142 82 Z" fill="#1e40af" />
    {/* Thumb up hand */}
    <circle cx="95" cy="50" r="6" fill="#fcd9c4" />
    <path d="M 92 44 L 95 38 Q 98 36 100 40 L 98 48 Z" fill="#fcd9c4" />
    {/* Briefcase - right side */}
    <g transform="translate(270, 65)">
      <rect x="0" y="10" width="55" height="40" fill="#1e40af" rx="4" />
      {/* Handle */}
      <rect x="15" y="0" width="25" height="15" fill="none" stroke="#1e40af" strokeWidth="4" rx="4" />
      {/* Lock */}
      <rect x="23" y="22" width="9" height="8" rx="2" fill="#93c5fd" />
      {/* Shine */}
      <rect x="5" y="18" width="15" height="4" rx="2" fill="#3b82f6" opacity="0.5" />
    </g>
    {/* Smiley badge */}
    <circle cx="330" cy="45" r="20" fill="#93c5fd" />
    <circle cx="330" cy="45" r="16" fill="#3b82f6" />
    {/* Happy face inside badge */}
    <path d="M 322 40 Q 325 37 328 40" stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 332 40 Q 335 37 338 40" stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 322 50 Q 330 58 338 50" stroke="#dbeafe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Badge pin */}
    <circle cx="330" cy="22" r="4" fill="#1e40af" />
    {/* Stars / sparkles of satisfaction */}
    <path d="M 60 30 L 62 36 L 68 36 L 63 40 L 65 46 L 60 42 L 55 46 L 57 40 L 52 36 L 58 36 Z"
      fill="#1e40af" />
    <path d="M 200 25 L 202 30 L 207 30 L 203 33 L 205 38 L 200 35 L 195 38 L 197 33 L 193 30 L 198 30 Z"
      fill="#93c5fd" />
    <path d="M 365 90 L 367 95 L 372 95 L 368 98 L 370 103 L 365 100 L 360 103 L 362 98 L 358 95 L 363 95 Z"
      fill="#3b82f6" />
    {/* Ground */}
    <rect x="90" y="138" width="120" height="3" fill="#93c5fd" opacity="0.5" rx="1" />
  </svg>
);

export const Illust_turnoverintention = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="turnoverintention-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#turnoverintention-bg)" />
    {/* Office building - left */}
    <g>
      <rect x="50" y="20" width="85" height="95" fill="#3b82f6" rx="3" />
      {/* Roof line */}
      <rect x="45" y="15" width="95" height="8" fill="#1e40af" rx="2" />
      {/* Windows */}
      <rect x="60" y="35" width="18" height="18" fill="#93c5fd" rx="1" />
      <rect x="85" y="35" width="18" height="18" fill="#93c5fd" rx="1" />
      <rect x="110" y="35" width="18" height="18" fill="#93c5fd" rx="1" />
      <rect x="60" y="60" width="18" height="18" fill="#93c5fd" rx="1" />
      <rect x="85" y="60" width="18" height="18" fill="#dbeafe" rx="1" />
      <rect x="110" y="60" width="18" height="18" fill="#93c5fd" rx="1" />
      {/* Door */}
      <rect x="80" y="82" width="25" height="33" fill="#1e40af" rx="2" />
      <circle cx="100" cy="100" r="2" fill="#93c5fd" />
      {/* Door handle */}
      <rect x="82" y="84" width="21" height="3" fill="#3b82f6" opacity="0.5" />
    </g>
    {/* Person walking away (back view) with box */}
    <circle cx="240" cy="62" r="14" fill="#fcd9c4" />
    {/* Hair from back */}
    <ellipse cx="240" cy="55" rx="12" ry="8" fill="#1e40af" />
    {/* Body from behind */}
    <path d="M 228 76 L 220 130 L 260 130 L 252 76 Z" fill="#3b82f6" />
    {/* Arms holding box */}
    <path d="M 228 80 L 218 95 L 225 100 L 234 85 Z" fill="#1e40af" />
    <path d="M 252 80 L 262 95 L 255 100 L 246 85 Z" fill="#1e40af" />
    {/* Cardboard box being carried */}
    <rect x="218" y="40" width="44" height="30" fill="#93c5fd" rx="2" />
    <rect x="218" y="40" width="44" height="8" fill="#3b82f6" rx="2" />
    {/* Box tape/seal */}
    <rect x="237" y="40" width="6" height="30" fill="#dbeafe" opacity="0.5" />
    {/* Walking legs */}
    <path d="M 232 110 L 228 130 L 240 130 L 238 112 Z" fill="#1e40af" />
    <path d="M 248 110 L 252 130 L 240 130 L 242 112 Z" fill="#3b82f6" />
    {/* Arrow showing direction (leaving) */}
    <path d="M 290 80 L 355 80" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
    <path d="M 345 70 L 360 80 L 345 90" stroke="#1e40af" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Small floating items from box */}
    <rect x="300" y="50" width="6" height="8" rx="1" fill="#93c5fd" opacity="0.6" />
    <circle cx="320" cy="40" r="3" fill="#3b82f6" opacity="0.5" />
    {/* Ground */}
    <rect x="210" y="138" width="160" height="3" fill="#93c5fd" opacity="0.5" rx="1" />
    {/* Path line */}
    <path d="M 270 135 Q 310 130 370 135" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="4 4" opacity="0.6" />
  </svg>
);

export const Illust_organizationalcommitment = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="organizationalcommitment-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#organizationalcommitment-bg)" />
    {/* Company building - left */}
    <g>
      <rect x="55" y="30" width="85" height="88" fill="#1e40af" rx="2" />
      {/* Building top accent */}
      <rect x="50" y="22" width="95" height="10" fill="#3b82f6" rx="2" />
      {/* Flag on top */}
      <line x1="97" y1="8" x2="97" y2="22" stroke="#3b82f6" strokeWidth="2" />
      <path d="M 97 8 L 115 12 L 97 16 Z" fill="#93c5fd" />
      {/* Windows grid */}
      {[0, 1, 2].map((row: number) =>
        [0, 1, 2, 3].map((col: number) => (
          <rect key={`${row}-${col}`}
            x={65 + col * 18} y={40 + row * 20}
            width="12" height="12" fill="#93c5fd" rx="1" />
        ))
      )}
      {/* Door */}
      <rect x="85" y="100" width="25" height="18" fill="#3b82f6" rx="2" />
      <circle cx="105" cy="110" r="1.5" fill="#93c5fd" />
    </g>
    {/* Person standing proudly in front */}
    <circle cx="240" cy="60" r="16" fill="#fcd9c4" />
    {/* Hair */}
    <path d="M 226 52 Q 228 36 240 32 Q 254 32 257 50 Q 257 56 255 56 Q 253 40 240 38 Q 227 38 226 54 Z" fill="#1e40af" />
    {/* Confident smile */}
    <path d="M 232 58 Q 240 66 248 58" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Eyes */}
    <path d="M 232 50 Q 235 47 238 50" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 242 50 Q 245 47 248 50" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* Body - hands on hips / proud */}
    <path d="M 226 76 L 218 130 L 262 130 L 254 76 Z" fill="#3b82f6" />
    {/* Arms - hands on hips */}
    <path d="M 226 80 L 208 95 L 215 102 L 232 86 Z" fill="#1e40af" />
    <path d="M 254 80 L 272 95 L 265 102 L 248 86 Z" fill="#1e40af" />
    {/* Connection / bond lines between building and person */}
    <path d="M 140 60 Q 180 45 224 55" stroke="#93c5fd" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M 140 80 Q 180 85 226 85" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
    <path d="M 140 105 Q 180 120 235 110" stroke="#93c5fd" strokeWidth="3" fill="none" strokeLinecap="round" />
    {/* Bond nodes / hearts */}
    <circle cx="180" cy="50" r="5" fill="#93c5fd" />
    <circle cx="180" cy="83" r="5" fill="#3b82f6" />
    <circle cx="180" cy="112" r="5" fill="#93c5fd" />
    {/* Heart shape on person's chest */}
    <path d="M 240 82
             Q 236 77 231 79
             Q 225 82 227 88
             Q 229 95 240 102
             Q 251 95 253 88
             Q 255 79 249 79
             Q 244 77 240 82 Z"
      fill="#93c5fd" />
    {/* Ground */}
    <rect x="50" y="138" width="230" height="3" fill="#93c5fd" opacity="0.5" rx="1" />
    {/* Decorative */}
    <circle cx="330" cy="40" r="4" fill="#93c5fd" opacity="0.6" />
    <circle cx="350" cy="80" r="3" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_pcq24 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="pcq24-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#pcq24-bg)" />
    {/* Central growth arrow / upward trend */}
    <path d="M 80 115 Q 130 85 180 70 Q 230 55 280 35"
      stroke="#3b82f6" strokeWidth="5" fill="none" strokeLinecap="round" />
    {/* Arrowhead */}
    <path d="M 270 28 L 285 32 L 278 42" fill="#1e40af" />
    {/* Area under curve */}
    <path d="M 80 115 Q 130 85 180 70 Q 230 55 280 35 L 280 120 L 80 120 Z"
      fill="#93c5fd" opacity="0.3" />

    {/* Four pillars/capital elements */}
    {/* Pillar 1 - Hope (hope icon: star/light) */}
    <g transform="translate(100, 45)">
      <rect x="-8" y="20" width="16" height="55" fill="#1e40af" rx="3" />
      <rect x="-12" y="12" width="24" height="10" fill="#3b82f6" rx="3" />
      {/* Star on top = hope */}
      <path d="M 0 0 L 3 7 L 10 7 L 4 11 L 7 18 L 0 14 L -7 18 L -4 11 L -10 7 L -3 7 Z"
        fill="#93c5fd" />
    </g>

    {/* Pillar 2 - Efficacy (efficacy: target/bullseye) */}
    <g transform="translate(170, 35)">
      <rect x="-8" y="30" width="16" height="65" fill="#3b82f6" rx="3" />
      <rect x="-12" y="22" width="24" height="10" fill="#1e40af" rx="3" />
      {/* Target/bullseye = efficacy */}
      <circle cx="0" cy="12" r="10" fill="none" stroke="#93c5fd" strokeWidth="2.5" />
      <circle cx="0" cy="12" r="6" fill="none" stroke="#dbeafe" strokeWidth="1.5" />
      <circle cx="0" cy="12" r="2.5" fill="#1e40af" />
    </g>

    {/* Pillar 3 - Resilience (resilience: shield) */}
    <g transform="translate(240, 40)">
      <rect x="-8" y="25" width="16" height="60" fill="#3b82f6" rx="3" />
      <rect x="-12" y="17" width="24" height="10" fill="#1e40af" rx="3" />
      {/* Shield = resilience */}
      <path d="M 0 2
               L 12 6
               L 12 16
               Q 12 22 0 26
               Q -12 22 -12 16
               L -12 6 Z"
        fill="#93c5fd" />
      <path d="M 0 6
               L 8 9
               L 8 16
               Q 8 20 0 23
               Q -8 20 -8 16
               L -8 9 Z"
        fill="#3b82f6" />
    </g>

    {/* Pillar 4 - Optimism (optimism: sun/smile) */}
    <g transform="translate(310, 50)">
      <rect x="-8" y="15" width="16" height="50" fill="#1e40af" rx="3" />
      <rect x="-12" y="7" width="24" height="10" fill="#3b82f6" rx="3" />
      {/* Sun/smiley = optimism */}
      <circle cx="0" cy="-3" r="10" fill="#93c5fd" />
      <path d="M -4 -5 Q -2 -7 0 -5" stroke="#1e40af" strokeWidth="1.5" fill="none" />
      <path d="M 0 -5 Q 2 -7 4 -5" stroke="#1e40af" strokeWidth="1.5" fill="none" />
      <path d="M -4 0 Q 0 4 4 0" stroke="#1e40af" strokeWidth="1.5" fill="none" />
      {/* Sun rays */}
      <line x1="0" y1="-15" x2="0" y2="-18" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="-12" y1="-8" x2="-15" y2="-10" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="12" y1="-8" x2="15" y2="-10" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
    </g>

    {/* Rising data bars under curve */}
    <g transform="translate(60, 110)">
      <rect x="0" y="8" width="10" height="12" rx="2" fill="#93c5fd" opacity="0.6" />
      <rect x="16" y="4" width="10" height="16" rx="2" fill="#3b82f6" opacity="0.5" />
      <rect x="32" y="0" width="10" height="20" rx="2" fill="#1e40af" opacity="0.4" />
    </g>
    {/* Decorative sparkles */}
    <path d="M 50 40 L 52 45 L 57 45 L 53 48 L 55 53 L 50 50 L 45 53 L 47 48 L 43 45 L 48 45 Z"
      fill="#93c5fd" />
    <path d="M 350 100 L 352 104 L 357 104 L 353 107 L 355 112 L 350 109 L 345 112 L 347 107 L 343 104 L 348 104 Z"
      fill="#3b82f6" opacity="0.7" />
    {/* Ground */}
    <rect x="50" y="138" width="300" height="3" fill="#93c5fd" opacity="0.4" rx="1" />
  </svg>
);
