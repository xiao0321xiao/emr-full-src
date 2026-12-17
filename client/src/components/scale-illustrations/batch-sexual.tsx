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

export const Illust_sps = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sps-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ede9fe" />
        <stop offset="100%" stopColor="#c4b5fd" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sps-bg)" />
    {/* Central prism / spectrum shape */}
    <polygon points="200,25 260,75 230,120 170,120 140,75" fill="#7c3aed" opacity="0.25" />
    <polygon points="200,35 248,75 226,112 174,112 152,75" fill="#8b5cf6" opacity="0.3" />
    <polygon points="200,48 236,78 220,105 180,105 164,78" fill="#a78bfa" opacity="0.4" />
    {/* Light beam splits */}
    <line x1="200" y1="35" x2="200" y2="110" stroke="#ddd6fe" strokeWidth="1.5" opacity="0.6" />
    <line x1="170" y1="50" x2="230" y2="50" stroke="#ddd6fe" strokeWidth="1" opacity="0.4" />
    {/* Left side - question marks / exploration */}
    <circle cx="90" cy="55" r="20" fill="none" stroke="#6d28d9" strokeWidth="2.5" />
    <path d="M 83 48 Q 90 40 97 48 Q 100 55 95 60 L 93 65" stroke="#6d28d9" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="94" cy="72" r="3" fill="#6d28d9" />
    {/* Right side - puzzle / pattern */}
    <g transform="translate(290, 50)">
      <rect x="0" y="0" width="25" height="25" rx="4" fill="#7c3aed" opacity="0.4" />
      <rect x="28" y="0" width="20" height="25" rx="4" fill="#8b5cf6" opacity="0.5" />
      <rect x="0" y="28" width="20" height="22" rx="4" fill="#a78bfa" opacity="0.5" />
      <circle cx="12" cy="12" r="4" fill="#ede9fe" opacity="0.8" />
      <circle cx="38" cy="12" r="3" fill="#ede9fe" opacity="0.6" />
    </g>
    {/* Floating dots */}
    <circle cx="50" cy="30" r="3" fill="#a78bfa" opacity="0.6" />
    <circle cx="350" cy="120" r="3" fill="#8b5cf6" opacity="0.5" />
    <circle cx="60" cy="110" r="2" fill="#7c3aed" opacity="0.4" />
    <circle cx="360" cy="35" r="2.5" fill="#a78bfa" opacity="0.5" />
  </svg>
);

export const Illust_sast = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sast-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fce7f3" />
        <stop offset="100%" stopColor="#f9a8d4" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sast-bg)" />
    {/* Spiral / addiction vortex */}
    <g transform="translate(200, 75)">
      <path d="M 0 0
               m -40 0
               a 40 40 0 1 0 80 0
               a 30 30 0 1 0 -60 0
               a 20 20 0 1 0 40 0
               a 10 10 0 1 0 -20 0"
        stroke="#be185d" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5" />
      <circle r="5" fill="#be185d" />
    </g>
    {/* Left - warning sign */}
    <g transform="translate(70, 45)">
      <polygon points="25,0 50,45 0,45" fill="none" stroke="#be185d" strokeWidth="3" strokeLinejoin="round" />
      <line x1="25" y1="15" x2="25" y2="30" stroke="#be185d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="25" cy="38" r="3" fill="#be185d" />
    </g>
    {/* Right - bar chart rising */}
    <g transform="translate(290, 50)">
      <rect x="0" y="40" width="12" height="10" rx="3" fill="#f472b6" />
      <rect x="18" y="28" width="12" height="22" rx="3" fill="#ec4899" />
      <rect x="36" y="15" width="12" height="35" rx="3" fill="#db2777" />
      <rect x="54" y="0" width="12" height="50" rx="3" fill="#be185d" />
    </g>
    {/* Bottom - chain / trapped feeling */}
    <g transform="translate(130, 115)">
      <ellipse cx="0" cy="0" rx="10" ry="6" fill="none" stroke="#be185d" strokeWidth="2" opacity="0.6" />
      <ellipse cx="22" cy="0" rx="10" ry="6" fill="none" stroke="#be185d" strokeWidth="2" opacity="0.6" />
      <ellipse cx="44" cy="0" rx="10" ry="6" fill="none" stroke="#be185d" strokeWidth="2" opacity="0.6" />
      <ellipse cx="66" cy="0" rx="10" ry="6" fill="none" stroke="#be185d" strokeWidth="2" opacity="0.6" />
      <ellipse cx="88" cy="0" rx="10" ry="6" fill="none" stroke="#be185d" strokeWidth="2" opacity="0.6" />
    </g>
    {/* Floating dots */}
    <circle cx="40" cy="30" r="3" fill="#f472b6" opacity="0.6" />
    <circle cx="360" cy="40" r="2.5" fill="#ec4899" opacity="0.5" />
    <circle cx="50" cy="120" r="2" fill="#be185d" opacity="0.4" />
  </svg>
);

export const Illust_csbs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="csbs-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fce7f3" />
        <stop offset="100%" stopColor="#fbcfe8" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#csbs-bg)" />
    {/* Obsessive loop - repeating circles */}
    <g transform="translate(200, 75)">
      <circle r="45" fill="none" stroke="#be185d" strokeWidth="2" strokeDasharray="4 4" opacity="0.3" />
      <circle r="35" fill="none" stroke="#db2777" strokeWidth="2.5" strokeDasharray="3 3" opacity="0.45" />
      <circle r="25" fill="none" stroke="#ec4899" strokeWidth="3" strokeDasharray="2 2" opacity="0.6" />
      <circle r="15" fill="none" stroke="#f472b6" strokeWidth="3.5" opacity="0.8" />
      <circle r="6" fill="#be185d" opacity="0.7" />
    </g>
    {/* Left side - compulsion arrow loop */}
    <g transform="translate(80, 60)">
      <path d="M 0 30 Q -10 0 20 0 Q 50 0 40 30 Q 35 45 50 55"
        stroke="#be185d" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M 50 55 L 44 48 M 50 55 L 56 48" stroke="#be185d" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* Right side - breaking free / scissors concept */}
    <g transform="translate(310, 55)">
      <line x1="0" y1="0" x2="0" y2="50" stroke="#f472b6" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M -15 -5 L 15 5 M -15 15 L 15 25 M -15 35 L 15 45" stroke="#fbcfe8" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <circle cx="-8" cy="-10" r="6" fill="none" stroke="#be185d" strokeWidth="2" />
      <circle cx="8" cy="-10" r="6" fill="none" stroke="#be185d" strokeWidth="2" />
    </g>
    {/* Bottom wave - disturbance */}
    <path d="M 50 120 Q 80 110 110 120 Q 140 130 170 120 Q 200 110 230 120 Q 260 130 290 120 Q 320 110 350 120"
      stroke="#ec4899" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.5" />
    {/* Decorative dots */}
    <circle cx="50" cy="30" r="3" fill="#f472b6" opacity="0.6" />
    <circle cx="350" cy="120" r="2.5" fill="#be185d" opacity="0.5" />
    <circle cx="360" cy="25" r="2" fill="#db2777" opacity="0.4" />
  </svg>
);

export const Illust_dsfi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="dsfi-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fce7f3" />
        <stop offset="100%" stopColor="#c7d2fe" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#dsfi-bg)" />
    {/* Flame / desire shape - center */}
    <g transform="translate(200, 35)">
      <path d="M 0 80
               Q -35 60 -30 30
               Q -25 0 -10 -5
               Q -5 -20 0 -30
               Q 5 -20 10 -5
               Q 25 0 30 30
               Q 35 60 0 80 Z"
        fill="#f472b6" opacity="0.5" />
      <path d="M 0 70
               Q -22 55 -18 28
               Q -14 5 -5 0
               Q 0 -12 0 -20
               Q 0 -12 5 0
               Q 14 5 18 28
               Q 22 55 0 70 Z"
        fill="#ec4899" opacity="0.7" />
      <path d="M 0 55
               Q -12 45 -10 25
               Q -7 8 -2 5
               Q 0 -2 0 -8
               Q 0 -2 2 5
               Q 7 8 10 25
               Q 12 45 0 55 Z"
        fill="#be185d" />
    </g>
    {/* Left - gauge / level meter */}
    <g transform="translate(80, 60)">
      <path d="M 0 40 A 40 40 0 0 1 80 40" fill="none" stroke="#fbcfe8" strokeWidth="6" strokeLinecap="round" />
      <path d="M 0 40 A 40 40 0 0 1 55 5" fill="none" stroke="#ec4899" strokeWidth="6" strokeLinecap="round" />
      {/* Needle */}
      <line x1="40" y1="40" x2="40" y2="10" stroke="#be185d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="40" r="5" fill="#be185d" />
    </g>
    {/* Right - heartbeat / pulse */}
    <g transform="translate(270, 80)">
      <path d="M 0 20 L 15 20 L 22 5 L 30 35 L 38 15 L 45 25 L 55 25 L 65 10 L 75 30 L 90 20"
        stroke="#ec4899" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* Floating sparkles */}
    <circle cx="50" cy="25" r="3" fill="#f472b6" opacity="0.6" />
    <circle cx="350" cy="30" r="2.5" fill="#ec4899" opacity="0.5" />
    <circle cx="60" cy="125" r="2" fill="#be185d" opacity="0.4" />
    <circle cx="340" cy="120" r="3" fill="#f472b6" opacity="0.5" />
  </svg>
);

export const Illust_gidyq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="gidyq-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ede9fe" />
        <stop offset="100%" stopColor="#fce7f3" />
      </linearGradient>
      <linearGradient id="gidyq-rainbow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#ec4899" />
        <stop offset="25%" stopColor="#f59e0b" />
        <stop offset="50%" stopColor="#facc15" />
        <stop offset="75%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#gidyq-bg)" />
    {/* Central butterfly / transformation symbol */}
    <g transform="translate(200, 75)">
      {/* Left wing */}
      <path d="M 0 0
               Q -35 -35 -50 -20
               Q -65 -5 -50 15
               Q -40 30 -15 25
               Q -5 15 0 0 Z"
        fill="url(#gidyq-rainbow)" opacity="0.55" />
      {/* Right wing */}
      <path d="M 0 0
               Q 35 -35 50 -20
               Q 65 -5 50 15
               Q 40 30 15 25
               Q 5 15 0 0 Z"
        fill="url(#gidyq-rainbow)" opacity="0.55" />
      {/* Body */}
      <ellipse cx="0" cy="5" rx="4" ry="22" fill="#7c3aed" />
      <circle cx="0" cy="-15" r="6" fill="#6d28d9" />
      {/* Antennae */}
      <path d="M -2 -18 Q -8 -28 -5 -35" stroke="#7c3aed" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 2 -18 Q 8 -28 5 -35" stroke="#7c3aed" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="-5" cy="-35" r="2" fill="#7c3aed" />
      <circle cx="5" cy="-35" r="2" fill="#7c3aed" />
    </g>
    {/* Left - question / self-reflection */}
    <g transform="translate(70, 55)">
      <circle r="22" fill="none" stroke="#7c3aed" strokeWidth="2.5" />
      <circle r="16" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="3 3" />
      <path d="M -5 -5 Q 0 -12 5 -5 Q 8 -2 5 3 L 3 8" stroke="#7c3aed" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="4" cy="12" r="2.5" fill="#7c3aed" />
    </g>
    {/* Right - mirror / self-image */}
    <g transform="translate(320, 40)">
      <ellipse cx="0" cy="35" rx="25" ry="35" fill="none" stroke="#ec4899" strokeWidth="3" />
      <ellipse cx="0" cy="35" rx="18" ry="28" fill="#fbcfe8" opacity="0.5" />
      {/* Reflection hints */}
      <ellipse cx="-5" cy="25" rx="4" ry="2" fill="#fff" opacity="0.4" />
    </g>
    {/* Bottom dots */}
    <circle cx="50" cy="120" r="3" fill="#a78bfa" opacity="0.6" />
    <circle cx="350" cy="125" r="2.5" fill="#f472b6" opacity="0.5" />
    <circle cx="100" cy="25" r="2" fill="#ec4899" opacity="0.4" />
  </svg>
);

export const Illust_iief5 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="iief5-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#dbeafe" />
        <stop offset="100%" stopColor="#93c5fd" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#iief5-bg)" />
    {/* Left - male symbol */}
    <g transform="translate(110, 75)">
      <circle cx="0" cy="0" r="24" fill="none" stroke="#1e40af" strokeWidth="4" />
      <line x1="17" y1="-17" x2="35" y2="-35" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      <line x1="24" y1="-35" x2="35" y2="-35" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      <line x1="35" y1="-35" x2="35" y2="-24" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      <circle cx="0" cy="0" r="12" fill="#3b82f6" opacity="0.3" />
    </g>
    {/* Right - bar chart / function level */}
    <g transform="translate(250, 45)">
      <rect x="0" y="50" width="16" height="10" rx="4" fill="#93c5fd" />
      <rect x="22" y="35" width="16" height="25" rx="4" fill="#60a5fa" />
      <rect x="44" y="20" width="16" height="40" rx="4" fill="#3b82f6" />
      <rect x="66" y="5" width="16" height="55" rx="4" fill="#1d4ed8" />
      <rect x="88" y="-5" width="16" height="65" rx="4" fill="#1e40af" />
      {/* Check mark on top */}
      <path d="M 91 -15 L 96 -8 L 104 -20" stroke="#10b981" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* Arrow showing improvement */}
    <path d="M 160 90 Q 195 70 230 55"
      stroke="#3b82f6" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5" strokeDasharray="5 4" />
    <path d="M 230 55 L 220 52 M 230 55 L 225 63" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    {/* Bottom baseline */}
    <line x1="50" y1="125" x2="350" y2="125" stroke="#93c5fd" strokeWidth="2" strokeDasharray="6 4" opacity="0.5" />
    {/* Decorative dots */}
    <circle cx="50" cy="35" r="3" fill="#60a5fa" opacity="0.6" />
    <circle cx="350" cy="120" r="2.5" fill="#3b82f6" opacity="0.5" />
    <circle cx="360" cy="30" r="2" fill="#1e40af" opacity="0.4" />
  </svg>
);

export const Illust_sf_brief = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sfbrief-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fce7f3" />
        <stop offset="100%" stopColor="#ddd6fe" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sfbrief-bg)" />
    {/* Circular segments - dimensions of function */}
    <g transform="translate(200, 75)">
      {/* Outer ring segments */}
      <path d="M 0 -50 A 50 50 0 0 1 43 -25 L 0 0 Z" fill="#ec4899" opacity="0.4" />
      <path d="M 43 -25 A 50 50 0 0 1 43 25 L 0 0 Z" fill="#f472b6" opacity="0.4" />
      <path d="M 43 25 A 50 50 0 0 1 0 50 L 0 0 Z" fill="#c084fc" opacity="0.4" />
      <path d="M 0 50 A 50 50 0 0 1 -43 25 L 0 0 Z" fill="#a78bfa" opacity="0.4" />
      <path d="M -43 25 A 50 50 0 0 1 -43 -25 L 0 0 Z" fill="#8b5cf6" opacity="0.4" />
      <path d="M -43 -25 A 50 50 0 0 1 0 -50 L 0 0 Z" fill="#7c3aed" opacity="0.4" />
      {/* Inner circle */}
      <circle r="22" fill="#fff" opacity="0.7" />
      <circle r="14" fill="#ec4899" opacity="0.5" />
      <circle r="7" fill="#be185d" opacity="0.8" />
    </g>
    {/* Left - checklist */}
    <g transform="translate(60, 45)">
      <rect x="0" y="0" width="50" height="65" rx="5" fill="#fff" opacity="0.7" />
      <rect x="0" y="0" width="50" height="15" rx="5" fill="#7c3aed" opacity="0.6" />
      <line x1="8" y1="25" x2="42" y2="25" stroke="#e9d5ff" strokeWidth="2" strokeLinecap="round" />
      <path d="M 8 35 L 15 42 L 25 30" stroke="#10b981" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="30" y1="35" x2="42" y2="35" stroke="#e9d5ff" strokeWidth="2" strokeLinecap="round" />
      <path d="M 8 48 L 15 55 L 25 43" stroke="#10b981" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="30" y1="48" x2="42" y2="48" stroke="#e9d5ff" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* Right - heart shape */}
    <g transform="translate(310, 55)">
      <path d="M 0 20
               Q -25 0 -20 -18
               Q -15 -30 0 -20
               Q 15 -30 20 -18
               Q 25 0 0 20 Z"
        fill="#f472b6" opacity="0.5" />
      <path d="M 0 12
               Q -16 -2 -12 -14
               Q -8 -22 0 -14
               Q 8 -22 12 -14
               Q 16 -2 0 12 Z"
        fill="#ec4899" opacity="0.8" />
      <ellipse cx="-6" cy="-10" rx="4" ry="2.5" fill="#fff" opacity="0.5" transform="rotate(-30 -6 -10)" />
    </g>
    {/* Bottom arc dots */}
    <circle cx="50" cy="120" r="3" fill="#c084fc" opacity="0.6" />
    <circle cx="350" cy="125" r="2.5" fill="#f472b6" opacity="0.5" />
    <circle cx="60" cy="30" r="2" fill="#ec4899" opacity="0.4" />
  </svg>
);
