import React from 'react';

export const Illust_kinsey = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Kinsey spectrum bar - horizontal gradient via solid segments */}
    <rect x="60" y="60" width="40" height="30" fill="#7c3aed" rx="4" />
    <rect x="100" y="60" width="40" height="30" fill="#8b5cf6" rx="0" />
    <rect x="140" y="60" width="40" height="30" fill="#a78bfa" rx="0" />
    <rect x="180" y="60" width="40" height="30" fill="#c4b5fd" rx="0" />
    <rect x="220" y="60" width="40" height="30" fill="#a78bfa" rx="0" />
    <rect x="260" y="60" width="40" height="30" fill="#8b5cf6" rx="0" />
    <rect x="300" y="60" width="40" height="30" fill="#7c3aed" rx="4" />
    {/* Scale markers 0-6 */}
    {[0, 1, 2, 3, 4, 5, 6].map((_, i) => (
      <circle key={i} cx={80 + i * 40} cy="50" r="3" fill="#7c3aed" />
    ))}
    {/* Arrow indicator */}
    <path d="M 160 35 L 160 48 L 155 43 M 160 48 L 165 43"
      stroke="#c4b5fd" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Bottom decorative dots */}
    <circle cx="100" cy="110" r="4" fill="#c4b5fd" />
    <circle cx="200" cy="115" r="5" fill="#a78bfa" />
    <circle cx="300" cy="108" r="4" fill="#c4b5fd" />
  </svg>
);

export const Illust_sexualsatisfaction = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Satisfaction curve - rising */}
    <path d="M 50 110 Q 100 100 140 80 Q 180 60 230 55 Q 280 50 330 40"
      stroke="#7c3aed" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Flower / heart shape */}
    {/* Flower petals */}
    <ellipse cx="320" cy="70" rx="12" ry="8" fill="#c4b5fd" transform="rotate(0 320 70)" />
    <ellipse cx="320" cy="70" rx="12" ry="8" fill="#a78bfa" transform="rotate(72 320 70)" />
    <ellipse cx="320" cy="70" rx="12" ry="8" fill="#c4b5fd" transform="rotate(144 320 70)" />
    <ellipse cx="320" cy="70" rx="12" ry="8" fill="#a78bfa" transform="rotate(216 320 70)" />
    <ellipse cx="320" cy="70" rx="12" ry="8" fill="#c4b5fd" transform="rotate(288 320 70)" />
    {/* Flower center */}
    <circle cx="320" cy="70" r="6" fill="#7c3aed" />
    {/* Small heart accent */}
    <path d="M 120 60
             Q 113 52 105 55
             Q 98 58 100 68
             Q 102 78 120 90
             Q 138 78 140 68
             Q 142 58 135 55
             Q 127 52 120 60 Z"
      fill="#a78bfa" />
    {/* Bottom dots */}
    <circle cx="60" cy="125" r="3" fill="#c4b5fd" />
    <circle cx="180" cy="120" r="4" fill="#a78bfa" />
    <circle cx="260" cy="125" r="3" fill="#c4b5fd" />
  </svg>
);

export const Illust_bsri = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Combined male-female symbol (yin-yang inspired) */}
    {/* Outer circle */}
    <circle cx="200" cy="75" r="45" fill="none" stroke="#7c3aed" strokeWidth="3" />
    {/* Left half - feminine (purple fill) */}
    <path d="M 200 30
             A 45 45 0 0 1 200 120
             A 22.5 22.5 0 0 1 200 75
             A 22.5 22.5 0 0 0 200 30 Z"
      fill="#7c3aed" />
    {/* Right half - masculine (light fill) */}
    <path d="M 200 30
             A 45 45 0 0 0 200 120
             A 22.5 22.5 0 0 0 200 75
             A 22.5 22.5 0 0 1 200 30 Z"
      fill="#c4b5fd" />
    {/* Dot in feminine side */}
    <circle cx="200" cy="52" r="5" fill="#c4b5fd" />
    {/* Dot in masculine side */}
    <circle cx="200" cy="98" r="5" fill="#7c3aed" />
    {/* Female symbol accent - left */}
    <circle cx="80" cy="65" r="15" fill="none" stroke="#a78bfa" strokeWidth="3" />
    <line x1="80" y1="80" x2="80" y2="105" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
    <line x1="68" y1="93" x2="92" y2="93" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
    {/* Male symbol accent - right */}
    <circle cx="320" cy="85" r="15" fill="none" stroke="#a78bfa" strokeWidth="3" />
    <line x1="331" y1="74" x2="345" y2="60" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
    <line x1="335" y1="60" x2="345" y2="60" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
    <line x1="345" y1="60" x2="345" y2="70" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const Illust_sexualattitude = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Attitude spectrum ruler */}
    {/* Ruler base */}
    <rect x="50" y="65" width="300" height="20" rx="10" fill="#c4b5fd" />
    {/* Spectrum segments */}
    <rect x="50" y="65" width="50" height="20" rx="10" fill="#7c3aed" />
    <rect x="100" y="65" width="50" height="20" fill="#8b5cf6" />
    <rect x="150" y="65" width="50" height="20" fill="#a78bfa" />
    <rect x="200" y="65" width="50" height="20" fill="#c4b5fd" />
    <rect x="250" y="65" width="50" height="20" fill="#a78bfa" />
    <rect x="300" y="65" width="50" height="20" rx="10" fill="#8b5cf6" />
    {/* Ruler tick marks */}
    {[0, 1, 2, 3, 4, 5, 6].map((_, i) => (
      <line key={i} x1={70 + i * 45} y1="55" x2={70 + i * 45} y2="65"
        stroke="#7c3aed" strokeWidth="2" />
    ))}
    {/* Sliding indicator */}
    <circle cx="220" cy="75" r="10" fill="#7c3aed" />
    <circle cx="220" cy="75" r="5" fill="#e9d5ff" />
    {/* Arrow above indicator */}
    <path d="M 220 35 L 213 48 L 227 48 Z" fill="#7c3aed" />
    <line x1="220" y1="48" x2="220" y2="62" stroke="#7c3aed" strokeWidth="2" />
    {/* Decorative */}
    <circle cx="80" cy="115" r="4" fill="#a78bfa" />
    <circle cx="180" cy="120" r="3" fill="#c4b5fd" />
    <circle cx="320" cy="115" r="4" fill="#a78bfa" />
  </svg>
);

export const Illust_fsfi = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Female symbol */}
    <circle cx="130" cy="65" r="25" fill="none" stroke="#7c3aed" strokeWidth="4" />
    <line x1="130" y1="90" x2="130" y2="120" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
    <line x1="112" y1="105" x2="148" y2="105" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
    {/* Blooming flower - right side */}
    {/* Outer petals */}
    <ellipse cx="290" cy="50" rx="10" ry="18" fill="#a78bfa" />
    <ellipse cx="290" cy="50" rx="10" ry="18" fill="#c4b5fd" transform="rotate(72 290 50)" />
    <ellipse cx="290" cy="50" rx="10" ry="18" fill="#a78bfa" transform="rotate(144 290 50)" />
    <ellipse cx="290" cy="50" rx="10" ry="18" fill="#c4b5fd" transform="rotate(216 290 50)" />
    <ellipse cx="290" cy="50" rx="10" ry="18" fill="#a78bfa" transform="rotate(288 290 50)" />
    {/* Inner petals */}
    <ellipse cx="290" cy="50" rx="6" ry="12" fill="#7c3aed" />
    <ellipse cx="290" cy="50" rx="6" ry="12" fill="#a78bfa" transform="rotate(60 290 50)" />
    <ellipse cx="290" cy="50" rx="6" ry="12" fill="#7c3aed" transform="rotate(120 290 50)" />
    <ellipse cx="290" cy="50" rx="6" ry="12" fill="#a78bfa" transform="rotate(180 290 50)" />
    <ellipse cx="290" cy="50" rx="6" ry="12" fill="#7c3aed" transform="rotate(240 290 50)" />
    <ellipse cx="290" cy="50" rx="6" ry="12" fill="#a78bfa" transform="rotate(300 290 50)" />
    {/* Flower center */}
    <circle cx="290" cy="50" r="5" fill="#7c3aed" />
    {/* Stem */}
    <line x1="290" y1="68" x2="290" y2="120" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
    {/* Leaf */}
    <ellipse cx="275" cy="95" rx="10" ry="5" fill="#c4b5fd" transform="rotate(-30 275 95)" />
    <ellipse cx="305" cy="105" rx="10" ry="5" fill="#c4b5fd" transform="rotate(30 305 105)" />
  </svg>
);

export const Illust_malesexualconfidence = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Male symbol */}
    <circle cx="120" cy="80" r="25" fill="none" stroke="#7c3aed" strokeWidth="4" />
    <line x1="138" y1="62" x2="160" y2="40" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
    <line x1="145" y1="40" x2="160" y2="40" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
    <line x1="160" y1="40" x2="160" y2="55" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
    {/* Shield - strength/confidence */}
    <path d="M 290 30
             L 330 40
             L 330 75
             Q 330 105 290 120
             Q 250 105 250 75
             L 250 40
             Z"
      fill="none" stroke="#7c3aed" strokeWidth="4" />
    {/* Inner shield shape */}
    <path d="M 290 42
             L 318 50
             L 318 75
             Q 318 98 290 108
             Q 262 98 262 75
             L 262 50
             Z"
      fill="#a78bfa" />
    {/* Star / power symbol inside shield */}
    <path d="M 290 60 L 295 72 L 308 72 L 297 80 L 301 92 L 290 85 L 279 92 L 283 80 L 272 72 L 285 72 Z"
      fill="#7c3aed" />
    {/* Confidence rays around shield */}
    <line x1="220" y1="75" x2="235" y2="75" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="345" y1="75" x2="360" y2="75" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="230" y1="40" x2="242" y2="48" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="350" y1="40" x2="338" y2="48" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="230" y1="110" x2="242" y2="102" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="350" y1="110" x2="338" y2="102" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
