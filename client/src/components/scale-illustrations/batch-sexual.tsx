import React from 'react';

export const Illust_kinsey = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="kinsey-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
      <linearGradient id="kinsey-spectrum" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#1e40af" />
        <stop offset="25%" stopColor="#3b82f6" />
        <stop offset="50%" stopColor="#93c5fd" />
        <stop offset="75%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1e40af" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#kinsey-bg)" />
    {/* Spectrum bar */}
    <rect x="50" y="60" width="300" height="28" rx="14" fill="url(#kinsey-spectrum)" />
    {/* Scale markers 0-6 */}
    {[0, 1, 2, 3, 4, 5, 6].map((_, i) => (
      <g key={i}>
        <line x1={70 + i * 46} y1="52" x2={70 + i * 46} y2="58"
          stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
        <circle cx={70 + i * 46} cy="60" r="3" fill="#dbeafe" opacity="0.6" />
      </g>
    ))}
    {/* Sliding indicator / marker */}
    <circle cx="185" cy="74" r="14" fill="#1e40af" />
    <circle cx="185" cy="74" r="8" fill="#dbeafe" />
    <circle cx="185" cy="74" r="4" fill="#3b82f6" />
    {/* Arrow above indicator */}
    <path d="M 185 38 L 176 52 L 194 52 Z" fill="#1e40af" />
    <line x1="185" y1="52" x2="185" y2="58" stroke="#1e40af" strokeWidth="2" />
    {/* Abstract chart bars below */}
    <g transform="translate(60, 105)">
      <rect x="0" y="10" width="12" height="20" rx="3" fill="#93c5fd" opacity="0.6" />
      <rect x="20" y="5" width="12" height="25" rx="3" fill="#3b82f6" opacity="0.5" />
      <rect x="40" y="0" width="12" height="30" rx="3" fill="#1e40af" opacity="0.4" />
      <rect x="60" y="-2" width="12" height="32" rx="3" fill="#1e40af" opacity="0.4" />
      <rect x="80" y="0" width="12" height="30" rx="3" fill="#3b82f6" opacity="0.5" />
      <rect x="100" y="5" width="12" height="25" rx="3" fill="#93c5fd" opacity="0.6" />
    </g>
    {/* Right side decorative circles */}
    <circle cx="320" cy="110" r="15" fill="#93c5fd" opacity="0.3" />
    <circle cx="340" cy="115" r="10" fill="#3b82f6" opacity="0.3" />
    {/* Floating dots */}
    <circle cx="50" cy="30" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="360" cy="35" r="2.5" fill="#3b82f6" opacity="0.5" />
  </svg>
);

export const Illust_sexualsatisfaction = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sexualsatisfaction-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sexualsatisfaction-bg)" />
    {/* Rising satisfaction curve */}
    <path d="M 40 115 Q 90 100 140 85 Q 190 70 240 60 Q 290 52 340 45"
      stroke="#3b82f6" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Area under curve */}
    <path d="M 40 115 Q 90 100 140 85 Q 190 70 240 60 Q 290 52 340 45 L 340 115 Z"
      fill="#93c5fd" opacity="0.3" />
    {/* Large heart - center right */}
    <path d="M 290 50
             Q 278 36 260 40
             Q 242 44 245 65
             Q 248 88 290 108
             Q 332 88 335 65
             Q 338 44 320 40
             Q 302 36 290 50 Z"
      fill="#93c5fd" opacity="0.5" />
    <path d="M 290 55
             Q 280 45 265 48
             Q 252 52 255 65
             Q 258 82 290 98
             Q 322 82 325 65
             Q 328 52 315 48
             Q 300 45 290 55 Z"
      fill="#3b82f6" />
    {/* Heart shine */}
    <ellipse cx="278" cy="58" rx="8" ry="5" fill="#dbeafe" opacity="0.4" transform="rotate(-30 278 58)" />
    {/* Small heart accent - left */}
    <path d="M 100 55
             Q 94 48 84 50
             Q 74 53 76 62
             Q 78 72 100 85
             Q 122 72 124 62
             Q 126 53 116 50
             Q 106 48 100 55 Z"
      fill="#93c5fd" opacity="0.7" />
    {/* Star sparkles */}
    <path d="M 60 30 L 62 36 L 68 36 L 63 40 L 65 46 L 60 42 L 55 46 L 57 40 L 52 36 L 58 36 Z"
      fill="#1e40af" opacity="0.6" />
    <path d="M 350 25 L 352 31 L 358 31 L 353 35 L 355 41 L 350 37 L 345 41 L 347 35 L 342 31 L 348 31 Z"
      fill="#93c5fd" />
    <path d="M 370 80 L 371 84 L 375 84 L 372 87 L 373 91 L 370 89 L 367 91 L 368 87 L 365 84 L 369 84 Z"
      fill="#3b82f6" opacity="0.6" />
    {/* Bottom decorative dots */}
    <circle cx="80" cy="125" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="200" cy="120" r="4" fill="#3b82f6" opacity="0.3" />
    <circle cx="320" cy="125" r="3" fill="#93c5fd" opacity="0.6" />
  </svg>
);

export const Illust_bsri = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bsri-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#bsri-bg)" />
    {/* Central yin-yang style merged symbol */}
    {/* Outer circle */}
    <circle cx="200" cy="75" r="45" fill="none" stroke="#1e40af" strokeWidth="3" />
    {/* Left half - feminine / dark fill */}
    <path d="M 200 30
             A 45 45 0 0 1 200 120
             A 22.5 22.5 0 0 1 200 75
             A 22.5 22.5 0 0 0 200 30 Z"
      fill="#1e40af" />
    {/* Right half - masculine / light fill */}
    <path d="M 200 30
             A 45 45 0 0 0 200 120
             A 22.5 22.5 0 0 0 200 75
             A 22.5 22.5 0 0 1 200 30 Z"
      fill="#dbeafe" />
    {/* Dot in dark side (light) */}
    <circle cx="200" cy="52" r="6" fill="#dbeafe" />
    {/* Dot in light side (dark) */}
    <circle cx="200" cy="98" r="6" fill="#1e40af" />
    {/* Female symbol - left */}
    <g transform="translate(80, 70)">
      <circle cx="0" cy="0" r="14" fill="none" stroke="#3b82f6" strokeWidth="3" />
      <line x1="0" y1="14" x2="0" y2="38" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <line x1="-12" y1="26" x2="12" y2="26" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* Male symbol - right */}
    <g transform="translate(320, 60)">
      <circle cx="0" cy="15" r="14" fill="none" stroke="#3b82f6" strokeWidth="3" />
      <line x1="10" y1="5" x2="25" y2="-10" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <line x1="15" y1="-10" x2="25" y2="-10" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <line x1="25" y1="-10" x2="25" y2="0" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* Connecting arrows / balance */}
    <path d="M 110 70 L 145 70" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <path d="M 255 70 L 290 70" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <path d="M 145 70 L 138 66 M 145 70 L 138 74" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <path d="M 255 70 L 262 66 M 255 70 L 262 74" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    {/* Decorative dots */}
    <circle cx="50" cy="30" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="350" cy="115" r="3.5" fill="#93c5fd" opacity="0.5" />
    <circle cx="60" cy="120" r="2" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_sexualattitude = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sexualattitude-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sexualattitude-bg)" />
    {/* Balance scale - central */}
    {/* Top stand */}
    <rect x="197" y="30" width="6" height="55" fill="#1e40af" rx="2" />
    {/* Top pivot */}
    <circle cx="200" cy="28" r="6" fill="#1e40af" />
    {/* Balance beam (slightly tilted) */}
    <line x1="100" y1="50" x2="300" y2="55" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
    {/* Left pan */}
    <path d="M 70 55 L 130 55 L 120 75 L 80 75 Z" fill="#93c5fd" opacity="0.7" />
    <path d="M 75 55 L 125 55 L 116 72 L 84 72 Z" fill="#3b82f6" />
    {/* Left pan strings */}
    <line x1="70" y1="55" x2="90" y2="50" stroke="#93c5fd" strokeWidth="1.5" />
    <line x1="130" y1="55" x2="110" y2="50" stroke="#93c5fd" strokeWidth="1.5" />
    {/* Right pan */}
    <path d="M 270 58 L 330 58 L 320 78 L 280 78 Z" fill="#93c5fd" opacity="0.7" />
    <path d="M 275 58 L 325 58 L 316 75 L 284 75 Z" fill="#1e40af" />
    {/* Right pan strings */}
    <line x1="270" y1="58" x2="290" y2="53" stroke="#93c5fd" strokeWidth="1.5" />
    <line x1="330" y1="58" x2="310" y2="53" stroke="#93c5fd" strokeWidth="1.5" />
    {/* Left side weights - different views */}
    <circle cx="100" cy="65" r="5" fill="#dbeafe" />
    <circle cx="88" cy="68" r="4" fill="#dbeafe" opacity="0.7" />
    {/* Right side weights */}
    <rect x="295" y="62" width="8" height="8" rx="1" fill="#dbeafe" />
    <rect x="308" y="65" width="6" height="6" rx="1" fill="#dbeafe" opacity="0.7" />
    {/* Base stand */}
    <path d="M 180 85 L 220 85 L 220 95 L 230 115 L 170 115 L 180 95 Z" fill="#3b82f6" />
    <path d="M 185 88 L 215 88 L 215 95 L 224 112 L 176 112 L 185 95 Z" fill="#1e40af" opacity="0.3" />
    {/* Base platform */}
    <rect x="160" y="115" width="80" height="8" rx="3" fill="#1e40af" />
    {/* Thought bubbles - differing opinions */}
    <g>
      <circle cx="60" cy="30" r="12" fill="#93c5fd" opacity="0.5" />
      <circle cx="50" cy="20" r="5" fill="#93c5fd" opacity="0.4" />
      <circle cx="44" cy="14" r="3" fill="#93c5fd" opacity="0.3" />
    </g>
    <g>
      <circle cx="340" cy="35" r="14" fill="#93c5fd" opacity="0.5" />
      <circle cx="352" cy="22" r="5" fill="#93c5fd" opacity="0.4" />
      <circle cx="358" cy="14" r="3" fill="#93c5fd" opacity="0.3" />
    </g>
    {/* Bottom decorative dots */}
    <circle cx="80" cy="125" r="3" fill="#93c5fd" opacity="0.5" />
    <circle cx="320" cy="128" r="2.5" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_fsfi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="fsfi-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#fsfi-bg)" />
    {/* Female symbol - left */}
    <g transform="translate(110, 55)">
      <circle cx="0" cy="0" r="22" fill="none" stroke="#1e40af" strokeWidth="4" />
      <line x1="0" y1="22" x2="0" y2="50" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      <line x1="-16" y1="36" x2="16" y2="36" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      {/* Inner circle accent */}
      <circle cx="0" cy="0" r="12" fill="#93c5fd" opacity="0.4" />
    </g>
    {/* Blooming flower - right */}
    <g transform="translate(290, 65)">
      {/* Outer petals */}
      <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#93c5fd" opacity="0.7" />
      <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#3b82f6" opacity="0.5" transform="rotate(72)" />
      <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#93c5fd" opacity="0.7" transform="rotate(144)" />
      <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#3b82f6" opacity="0.5" transform="rotate(216)" />
      <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#93c5fd" opacity="0.7" transform="rotate(288)" />
      {/* Inner petals */}
      <ellipse cx="0" cy="-14" rx="6" ry="12" fill="#3b82f6" />
      <ellipse cx="0" cy="-14" rx="6" ry="12" fill="#1e40af" opacity="0.6" transform="rotate(60)" />
      <ellipse cx="0" cy="-14" rx="6" ry="12" fill="#3b82f6" transform="rotate(120)" />
      <ellipse cx="0" cy="-14" rx="6" ry="12" fill="#1e40af" opacity="0.6" transform="rotate(180)" />
      <ellipse cx="0" cy="-14" rx="6" ry="12" fill="#3b82f6" transform="rotate(240)" />
      <ellipse cx="0" cy="-14" rx="6" ry="12" fill="#1e40af" opacity="0.6" transform="rotate(300)" />
      {/* Flower center */}
      <circle cx="0" cy="0" r="6" fill="#1e40af" />
      <circle cx="0" cy="0" r="3" fill="#dbeafe" />
      {/* Stem */}
      <path d="M 0 10 Q 3 30 0 50 Q -3 55 0 58" stroke="#3b82f6" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Leaf 1 */}
      <ellipse cx="-15" cy="30" rx="12" ry="5" fill="#93c5fd" transform="rotate(-25 -15 30)" />
      <path d="M -25 28 Q -18 28 -10 32" stroke="#3b82f6" strokeWidth="1" fill="none" />
      {/* Leaf 2 */}
      <ellipse cx="15" cy="40" rx="10" ry="4" fill="#93c5fd" transform="rotate(25 15 40)" />
      <path d="M 23 38 Q 16 39 8 42" stroke="#3b82f6" strokeWidth="1" fill="none" />
    </g>
    {/* Floating decorative petals */}
    <ellipse cx="200" cy="30" rx="5" ry="3" fill="#93c5fd" opacity="0.5" transform="rotate(30 200 30)" />
    <ellipse cx="230" cy="100" rx="4" ry="2.5" fill="#3b82f6" opacity="0.4" transform="rotate(-20 230 100)" />
    <ellipse cx="170" cy="110" rx="3.5" ry="2" fill="#93c5fd" opacity="0.5" transform="rotate(45 170 110)" />
    {/* Bottom ground hint */}
    <ellipse cx="290" cy="130" rx="40" ry="4" fill="#93c5fd" opacity="0.3" />
    {/* Dots */}
    <circle cx="50" cy="40" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="70" cy="115" r="2" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_malesexualconfidence = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="malesexualconfidence-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#malesexualconfidence-bg)" />
    {/* Male symbol - left */}
    <g transform="translate(110, 75)">
      <circle cx="0" cy="0" r="22" fill="none" stroke="#1e40af" strokeWidth="4" />
      <line x1="15" y1="-15" x2="32" y2="-32" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      <line x1="22" y1="-32" x2="32" y2="-32" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      <line x1="32" y1="-32" x2="32" y2="-22" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      {/* Inner circle accent */}
      <circle cx="0" cy="0" r="12" fill="#93c5fd" opacity="0.4" />
    </g>
    {/* Shield - strength/confidence - right */}
    <g transform="translate(290, 25)">
      {/* Outer shield */}
      <path d="M 0 0
               L 50 12
               L 50 55
               Q 50 85 25 100
               Q 0 85 0 55 Z"
        fill="none" stroke="#1e40af" strokeWidth="4" />
      {/* Inner shield fill */}
      <path d="M 8 8
               L 42 16
               L 42 55
               Q 42 80 25 92
               Q 8 80 8 55 Z"
        fill="#3b82f6" opacity="0.3" />
      {/* Star symbol inside shield */}
      <path d="M 25 30 L 29 42 L 42 42 L 31 50 L 35 62 L 25 54 L 15 62 L 19 50 L 8 42 L 21 42 Z"
        fill="#1e40af" />
      <path d="M 25 35 L 28 43 L 37 43 L 30 48 L 33 56 L 25 51 L 17 56 L 20 48 L 13 43 L 22 43 Z"
        fill="#dbeafe" />
    </g>
    {/* Confidence rays around shield */}
    <g stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round">
      <line x1="210" y1="80" x2="225" y2="80" />
      <line x1="355" y1="80" x2="370" y2="80" />
      <line x1="225" y1="35" x2="238" y2="45" />
      <line x1="345" y1="35" x2="332" y2="45" />
      <line x1="225" y1="125" x2="238" y2="115" />
      <line x1="345" y1="125" x2="332" y2="115" />
    </g>
    {/* Connecting arrow from symbol to shield */}
    <path d="M 155 65 Q 200 50 245 60" stroke="#93c5fd" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M 245 60 L 238 56 M 245 60 L 239 64" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
    {/* Rising bars - confidence level */}
    <g transform="translate(180, 105)">
      <rect x="0" y="15" width="10" height="15" rx="3" fill="#93c5fd" />
      <rect x="16" y="8" width="10" height="22" rx="3" fill="#3b82f6" />
      <rect x="32" y="0" width="10" height="30" rx="3" fill="#1e40af" />
    </g>
    {/* Decorative dots */}
    <circle cx="50" cy="35" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="360" cy="30" r="2.5" fill="#3b82f6" opacity="0.5" />
    <circle cx="70" cy="120" r="2" fill="#93c5fd" opacity="0.5" />
  </svg>
);
