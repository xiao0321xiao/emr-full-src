import React from 'react';

export const Illust_relationship = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Two silhouettes holding hands */}
    {/* Person 1 - left */}
    <circle cx="130" cy="50" r="18" fill="#7c3aed" />
    <path d="M 115 68 L 108 130 L 152 130 L 145 68 Z" fill="#7c3aed" />
    {/* Person 2 - right */}
    <circle cx="270" cy="50" r="18" fill="#a78bfa" />
    <path d="M 255 68 L 248 130 L 292 130 L 285 68 Z" fill="#a78bfa" />
    {/* Arms meeting / holding hands in the middle */}
    <path d="M 148 72 L 185 90 L 188 80 L 152 64 Z" fill="#7c3aed" />
    <path d="M 252 72 L 215 90 L 212 80 L 248 64 Z" fill="#a78bfa" />
    {/* Heart above them */}
    <path d="M 200 30 C 200 22 192 16 185 16 C 177 16 170 22 170 30 C 170 40 182 48 200 58 C 218 48 230 40 230 30 C 230 22 223 16 215 16 C 208 16 200 22 200 30"
      fill="#ddd6fe" />
    {/* Ground line */}
    <rect x="80" y="138" width="240" height="4" fill="#ddd6fe" rx="2" />
  </svg>
);

export const Illust_marriagequality = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Balance scale */}
    {/* Stand */}
    <rect x="195" y="50" width="10" height="70" fill="#7c3aed" />
    {/* Base */}
    <rect x="170" y="120" width="60" height="8" fill="#7c3aed" rx="2" />
    {/* Beam */}
    <rect x="120" y="45" width="160" height="6" fill="#7c3aed" rx="3" />
    {/* Left pan - wedding ring */}
    <circle cx="150" cy="70" r="16" fill="none" stroke="#a78bfa" strokeWidth="5" />
    <circle cx="150" cy="70" r="7" fill="#e9d5ff" />
    {/* Right pan - wedding ring */}
    <circle cx="250" cy="70" r="16" fill="none" stroke="#ddd6fe" strokeWidth="5" />
    <circle cx="250" cy="70" r="7" fill="#e9d5ff" />
    {/* Pan strings */}
    <line x1="135" y1="50" x2="138" y2="65" stroke="#7c3aed" strokeWidth="2" />
    <line x1="165" y1="50" x2="162" y2="65" stroke="#7c3aed" strokeWidth="2" />
    <line x1="235" y1="50" x2="238" y2="65" stroke="#7c3aed" strokeWidth="2" />
    <line x1="265" y1="50" x2="262" y2="65" stroke="#7c3aed" strokeWidth="2" />
    {/* Heart shape accent */}
    <path d="M 70 90 C 70 82 62 76 55 76 C 47 76 40 82 40 90 C 40 100 52 108 70 115 C 88 108 100 100 100 90 C 100 82 93 76 85 76 C 78 76 70 82 70 90"
      fill="#ddd6fe" />
    {/* Small decorative dots */}
    <circle cx="330" cy="40" r="5" fill="#a78bfa" />
    <circle cx="350" cy="80" r="4" fill="#ddd6fe" />
    <circle cx="340" cy="115" r="6" fill="#a78bfa" />
  </svg>
);

export const Illust_attachment = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Secure base - home/base shape on left */}
    <g transform="translate(50, 40)">
      {/* Base circle */}
      <circle cx="30" cy="55" r="30" fill="#7c3aed" />
      {/* Heart inside base */}
      <path d="M 30 45 C 30 40 25 36 21 37 C 17 38 14 42 14 47 C 14 54 22 60 30 65 C 38 60 46 54 46 47 C 46 42 43 38 39 37 C 35 36 30 40 30 45"
        fill="#ddd6fe" />
    </g>
    {/* Exploration path - curved line */}
    <path d="M 110 75 Q 160 40 220 60 Q 280 80 340 50"
      stroke="#a78bfa" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="8 5" />
    {/* Exploring person */}
    <circle cx="340" cy="50" r="14" fill="#7c3aed" />
    <path d="M 328 64 L 322 100 L 358 100 L 352 64 Z" fill="#7c3aed" />
    {/* Return path - dashed line going back */}
    <path d="M 130 95 Q 180 115 240 100 Q 300 85 330 70"
      stroke="#ddd6fe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Small marker on path */}
    <circle cx="220" cy="60" r="5" fill="#ddd6fe" />
    <circle cx="240" cy="100" r="4" fill="#a78bfa" />
  </svg>
);

export const Illust_lovetriangle = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Love triangle - three vertices */}
    {/* Intimacy - top vertex */}
    <circle cx="200" cy="30" r="20" fill="#7c3aed" />
    {/* Heart icon inside top */}
    <path d="M 200 22 C 200 18 195 15 192 16 C 189 17 187 20 187 24 C 187 29 193 34 200 37 C 207 34 213 29 213 24 C 213 20 211 17 208 16 C 205 15 200 18 200 22"
      fill="#e9d5ff" />
    {/* Passion - bottom-left vertex */}
    <circle cx="100" cy="115" r="20" fill="#a78bfa" />
    {/* Flame icon inside bottom-left */}
    <path d="M 100 100 L 95 110 Q 93 120 100 125 Q 107 120 105 110 Z" fill="#e9d5ff" />
    <path d="M 100 105 L 97 112 Q 96 118 100 122" stroke="#7c3aed" strokeWidth="1.5" fill="none" />
    {/* Commitment - bottom-right vertex */}
    <circle cx="300" cy="115" r="20" fill="#ddd6fe" />
    {/* Ring icon inside bottom-right */}
    <circle cx="300" cy="115" r="8" fill="none" stroke="#7c3aed" strokeWidth="3" />
    {/* Triangle connecting lines */}
    <line x1="190" y1="45" x2="115" y2="100" stroke="#7c3aed" strokeWidth="3" />
    <line x1="210" y1="45" x2="285" y2="100" stroke="#7c3aed" strokeWidth="3" />
    <line x1="120" y1="115" x2="280" y2="115" stroke="#7c3aed" strokeWidth="3" />
    {/* Center heart - complete love */}
    <path d="M 200 75 C 200 68 193 62 186 62 C 179 62 172 68 172 75 C 172 85 184 93 200 100 C 216 93 228 85 228 75 C 228 68 221 62 214 62 C 207 62 200 68 200 75"
      fill="#7c3aed" />
  </svg>
);

export const Illust_mat = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Two puzzle piece people fitting together */}
    {/* Left puzzle piece - person 1 */}
    <g transform="translate(80, 25)">
      {/* Puzzle base */}
      <rect x="0" y="30" width="100" height="80" fill="#7c3aed" rx="6" />
      {/* Puzzle tab on right side */}
      <circle cx="100" cy="70" r="18" fill="#7c3aed" />
      {/* Person silhouette on left piece */}
      <circle cx="50" cy="50" r="15" fill="#e9d5ff" />
      <path d="M 38 65 L 32 105 L 68 105 L 62 65 Z" fill="#e9d5ff" />
    </g>
    {/* Right puzzle piece - person 2 */}
    <g transform="translate(220, 25)">
      {/* Puzzle base with notch on left */}
      <rect x="18" y="30" width="100" height="80" fill="#a78bfa" rx="6" />
      {/* Notch on left side */}
      <circle cx="18" cy="70" r="18" fill="#e9d5ff" />
      {/* Person silhouette on right piece */}
      <circle cx="68" cy="50" r="15" fill="#7c3aed" />
      <path d="M 56 65 L 50 105 L 86 105 L 80 65 Z" fill="#7c3aed" />
    </g>
    {/* Small hearts showing fit/compatibility */}
    <circle cx="195" cy="70" r="6" fill="#ddd6fe" />
    <circle cx="195" cy="95" r="4" fill="#ddd6fe" />
    {/* Connection arrow */}
    <path d="M 175 50 L 200 45" stroke="#ddd6fe" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const Illust_ecr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Four-quadrant graph - anxiety vs avoidance */}
    {/* X axis (avoidance) */}
    <line x1="80" y1="100" x2="320" y2="100" stroke="#7c3aed" strokeWidth="3" />
    {/* Y axis (anxiety) */}
    <line x1="200" y1="20" x2="200" y2="130" stroke="#7c3aed" strokeWidth="3" />
    {/* Arrow on X */}
    <path d="M 320 100 L 310 95 L 310 105 Z" fill="#7c3aed" />
    {/* Arrow on Y */}
    <path d="M 200 20 L 195 30 L 205 30 Z" fill="#7c3aed" />
    {/* Quadrant labels - using shapes instead of text */}
    {/* Top-left: high anxiety, low avoidance (preoccupied) - many small hearts cluster */}
    <g fill="#a78bfa">
      <circle cx="150" cy="50" r="6" />
      <circle cx="165" cy="42" r="4" />
      <circle cx="140" cy="65" r="5" />
      <circle cx="170" cy="60" r="3" />
      <circle cx="155" cy="72" r="4" />
    </g>
    {/* Top-right: high anxiety, high avoidance (fearful) - broken/distant shapes */}
    <g fill="#ddd6fe">
      <rect x="240" y="35" width="8" height="8" rx="1" />
      <rect x="260" y="50" width="6" height="6" rx="1" />
      <rect x="275" y="38" width="7" height="7" rx="1" />
      <rect x="250" y="65" width="5" height="5" rx="1" />
    </g>
    {/* Bottom-left: low anxiety, low avoidance (secure) - single strong heart */}
    <path d="M 150 110 C 150 103 143 98 138 98 C 132 98 125 103 125 110 C 125 117 134 123 145 127 C 156 123 165 117 165 110 C 165 103 158 98 152 98 C 147 98 150 103 150 110"
      fill="#7c3aed" />
    {/* Bottom-right: low anxiety, high avoidance (dismissing) - independent shapes */}
    <g fill="#a78bfa">
      <circle cx="250" cy="115" r="7" />
      <circle cx="275" cy="110" r="5" />
      <circle cx="295" cy="118" r="6" />
    </g>
    {/* Center point */}
    <circle cx="200" cy="100" r="4" fill="#7c3aed" />
  </svg>
);

export const Illust_las = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e9d5ff" />
    {/* Six different love styles - six varied heart shapes */}
    {/* 1. Eros - passionate love (classic heart, deep color) */}
    <g transform="translate(40, 35)">
      <path d="M 25 20 C 25 12 17 6 10 6 C 3 6 -5 12 -5 20 C -5 30 7 40 25 50 C 43 40 55 30 55 20 C 55 12 47 6 40 6 C 33 6 25 12 25 20"
        fill="#7c3aed" />
    </g>
    {/* 2. Ludus - playful love (light, playful - thinner outline) */}
    <g transform="translate(110, 40)">
      <path d="M 20 15 C 20 9 14 4 8 4 C 2 4 -4 9 -4 15 C -4 23 6 32 20 40 C 34 32 44 23 44 15 C 44 9 38 4 32 4 C 26 4 20 9 20 15"
        fill="none" stroke="#a78bfa" strokeWidth="3" />
    </g>
    {/* 3. Storge - friendship love (rounded, soft shape) */}
    <g transform="translate(185, 30)">
      <circle cx="18" cy="18" r="18" fill="#ddd6fe" />
      <circle cx="25" cy="22" r="15" fill="#ddd6fe" />
    </g>
    {/* 4. Pragma - practical love (structured, angular) */}
    <g transform="translate(255, 35)">
      <path d="M 0 15 L 25 0 L 50 15 L 50 35 L 25 50 L 0 35 Z" fill="#7c3aed" />
      <path d="M 10 25 L 25 15 L 40 25 L 40 35 L 25 42 L 10 35 Z" fill="#e9d5ff" />
    </g>
    {/* 5. Mania - obsessive love (spiky, intense) */}
    <g transform="translate(50, 85)">
      <path d="M 25 5 L 28 18 L 42 15 L 32 25 L 40 40 L 25 30 L 10 40 L 18 25 L 8 15 L 22 18 Z"
        fill="#a78bfa" />
    </g>
    {/* 6. Agape - selfless love (large, encompassing) */}
    <g transform="translate(140, 85)">
      <path d="M 30 15 C 30 7 22 0 14 0 C 6 0 -2 7 -2 15 C -2 26 10 38 30 50 C 50 38 62 26 62 15 C 62 7 54 0 46 0 C 38 0 30 7 30 15"
        fill="#7c3aed" />
      {/* Inner lighter heart */}
      <path d="M 30 20 C 30 14 24 10 18 10 C 12 10 6 14 6 20 C 6 28 15 36 30 45 C 45 36 54 28 54 20 C 54 14 48 10 42 10 C 36 10 30 14 30 20"
        fill="#ddd6fe" />
    </g>
    {/* Small decorative element */}
    <circle cx="320" cy="100" r="10" fill="#a78bfa" />
    <circle cx="345" cy="80" r="7" fill="#ddd6fe" />
    <circle cx="355" cy="115" r="5" fill="#7c3aed" />
  </svg>
);
