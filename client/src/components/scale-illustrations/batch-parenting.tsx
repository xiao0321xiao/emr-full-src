import React from 'react';

export const Illust_parentchild = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="parentchild-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#parentchild-bg)" />
    {/* Parent - left */}
    <circle cx="130" cy="50" r="18" fill="#fcd9c4" />
    {/* Parent hair */}
    <path d="M 114 42 Q 117 26 130 22 Q 145 22 149 42 Q 149 48 147 48 Q 145 32 130 29 Q 115 29 114 45 Z" fill="#1e40af" />
    {/* Smiling face */}
    <path d="M 120 48 Q 123 45 126 48" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 134 48 Q 137 45 140 48" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 122 58 Q 130 65 138 58" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Parent body */}
    <path d="M 114 68 L 104 135 L 156 135 L 146 68 Z" fill="#3b82f6" />
    {/* Parent arm reaching to child */}
    <path d="M 146 72 L 172 95 L 178 90 L 152 70 Z" fill="#3b82f6" />
    {/* Parent hand */}
    <circle cx="175" cy="92" r="5" fill="#fcd9c4" />

    {/* Child - right, smaller */}
    <circle cx="220" cy="75" r="14" fill="#fcd9c4" />
    {/* Child hair */}
    <path d="M 208 68 Q 210 56 220 53 Q 232 53 234 66 Q 234 72 232 72 Q 230 60 220 58 Q 209 58 208 70 Z" fill="#1e40af" />
    {/* Child happy face */}
    <path d="M 213 72 Q 215 70 217 72" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 223 72 Q 225 70 227 72" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 214 80 Q 220 85 226 80" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* Child body */}
    <path d="M 208 88 L 202 135 L 238 135 L 232 88 Z" fill="#93c5fd" />
    {/* Child arm reaching up to parent */}
    <path d="M 208 92 L 185 98 L 187 105 L 212 100 Z" fill="#93c5fd" />
    {/* Child hand */}
    <circle cx="185" cy="100" r="4.5" fill="#fcd9c4" />
    {/* Child other arm out for balance */}
    <path d="M 232 92 L 248 98 L 245 105 L 228 100 Z" fill="#93c5fd" />

    {/* Heart above them */}
    <path d="M 310 40
             Q 300 30 288 33
             Q 275 36 278 52
             Q 281 70 310 85
             Q 339 70 342 52
             Q 345 36 332 33
             Q 320 30 310 40 Z"
      fill="#93c5fd" opacity="0.6" />
    <path d="M 310 45
             Q 302 38 292 40
             Q 282 43 285 53
             Q 288 66 310 78
             Q 332 66 335 53
             Q 338 43 328 40
             Q 318 38 310 45 Z"
      fill="#3b82f6" />
    {/* Heart shine */}
    <ellipse cx="298" cy="48" rx="6" ry="4" fill="#dbeafe" opacity="0.4" transform="rotate(-25 298 48)" />

    {/* Ground */}
    <ellipse cx="175" cy="140" rx="100" ry="5" fill="#93c5fd" opacity="0.5" />
    {/* Decorative */}
    <circle cx="50" cy="35" r="3.5" fill="#93c5fd" opacity="0.6" />
    <circle cx="355" cy="110" r="3" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_parentingstyle = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="parentingstyle-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#parentingstyle-bg)" />
    {/* Style 1: Authoritative (supportive) - parent kneeling, child equal */}
    <g transform="translate(55, 30)">
      {/* Parent (kneeling = shorter) */}
      <circle cx="15" cy="25" r="9" fill="#fcd9c4" />
      <path d="M 7 22 Q 9 12 15 10 Q 22 10 24 20 Q 24 24 23 24 Q 22 14 15 13 Q 8 13 7 23 Z" fill="#1e40af" />
      {/* Parent body - kneeling */}
      <path d="M 8 34 L 4 80 L 26 80 L 22 34 Z" fill="#3b82f6" />
      {/* Parent arm around child */}
      <path d="M 22 36 L 35 45 L 33 52 L 20 42 Z" fill="#3b82f6" />
      {/* Child */}
      <circle cx="38" cy="42" r="7" fill="#fcd9c4" />
      <path d="M 32 38 Q 33 30 38 28 Q 44 28 45 36 Q 45 40 44 40 Q 43 32 38 31 Q 32 31 32 39 Z" fill="#1e40af" />
      <path d="M 33 50 L 31 80 L 45 80 L 43 50 Z" fill="#93c5fd" />
      {/* Check mark badge = good */}
      <circle cx="15" cy="8" r="6" fill="#3b82f6" />
      <path d="M 12 8 L 14 10 L 18 6" stroke="#dbeafe" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Style 2: Authoritarian (strict) - parent tall, pointing, child small below */}
    <g transform="translate(145, 20)">
      {/* Tall parent */}
      <circle cx="15" cy="20" r="10" fill="#fcd9c4" />
      <path d="M 6 16 Q 8 4 15 2 Q 23 2 25 15 Q 25 20 24 20 Q 23 7 15 5 Q 7 5 6 17 Z" fill="#1e40af" />
      {/* Stern eyebrows */}
      <path d="M 10 18 L 15 16" stroke="#1e40af" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 20 16 L 15 18" stroke="#1e40af" strokeWidth="1.8" strokeLinecap="round" />
      {/* Stern mouth */}
      <rect x="12" y="26" width="6" height="1.5" rx="0.7" fill="#1e40af" />
      {/* Tall rigid body */}
      <path d="M 7 30 L 2 100 L 28 100 L 23 30 Z" fill="#1e40af" />
      {/* Pointing finger */}
      <path d="M 23 33 L 38 40 L 37 46 L 24 40 Z" fill="#1e40af" />
      <circle cx="38" cy="42" r="3" fill="#fcd9c4" />
      {/* Small child below */}
      <circle cx="40" cy="65" r="6" fill="#fcd9c4" />
      <path d="M 37 72 L 36 95 L 44 95 L 43 72 Z" fill="#93c5fd" />
      {/* Slumped posture */}
      <path d="M 37 73 L 32 82 L 35 86 L 40 77 Z" fill="#93c5fd" />
    </g>

    {/* Style 3: Permissive (indulgent) - relaxed parent, child on top */}
    <g transform="translate(235, 35)">
      {/* Parent - relaxed, sitting pose */}
      <circle cx="25" cy="20" r="10" fill="#fcd9c4" />
      <path d="M 16 16 Q 18 4 25 2 Q 33 2 35 15 Q 35 20 34 20 Q 33 7 25 5 Q 17 5 16 17 Z" fill="#1e40af" />
      {/* Happy face */}
      <path d="M 20 18 Q 22 16 24 18" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 26 18 Q 28 16 30 18" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 20 26 Q 25 30 30 26" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Body - wide/relaxed */}
      <path d="M 15 30 L 8 90 L 42 90 L 35 30 Z" fill="#3b82f6" />
      {/* Open arms */}
      <path d="M 15 32 L 2 50 L 6 56 L 19 38 Z" fill="#3b82f6" />
      <path d="M 35 32 L 48 50 L 44 56 L 31 38 Z" fill="#3b82f6" />
      {/* Child on top/front - free */}
      <circle cx="25" cy="0" r="7" fill="#fcd9c4" />
      <path d="M 19 -4 Q 20 -12 25 -14 Q 31 -14 32 -6 Q 32 -2 31 -2 Q 30 -9 25 -10 Q 19 -10 19 -3 Z" fill="#1e40af" />
      <path d="M 20 8 L 19 28 L 31 28 L 30 8 Z" fill="#93c5fd" />
    </g>

    {/* Style 4: Neglectful (uninvolved) - parent turned away, child distant */}
    <g transform="translate(335, 35)">
      {/* Parent - back turned, far */}
      <circle cx="10" cy="18" r="9" fill="#93c5fd" />
      {/* Back of head hair */}
      <ellipse cx="10" cy="12" rx="8" ry="6" fill="#3b82f6" />
      {/* Body from behind */}
      <path d="M 3 27 L 0 80 L 20 80 L 17 27 Z" fill="#93c5fd" />
      {/* Looking away - phone/distraction */}
      <rect x="18" y="28" width="8" height="12" rx="1.5" fill="#3b82f6" />
      {/* Child - small, far right, alone */}
      <circle cx="45" cy="55" r="6" fill="#fcd9c4" />
      <path d="M 42 62 L 41 85 L 49 85 L 48 62 Z" fill="#3b82f6" />
      {/* Sad child */}
      <path d="M 43 52 Q 44.5 50 46 52" stroke="#1e40af" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M 42 57 Q 44.5 55 47 57" stroke="#1e40af" strokeWidth="1" fill="none" strokeLinecap="round" />
      {/* Distance gap */}
      <line x1="25" y1="65" x2="38" y2="70" stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="3 3" />
    </g>

    {/* Ground */}
    <rect x="40" y="138" width="330" height="3" fill="#93c5fd" opacity="0.5" rx="1" />
    {/* Dividers between styles */}
    <line x1="115" y1="30" x2="115" y2="120" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 4" opacity="0.4" />
    <line x1="215" y1="30" x2="215" y2="120" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 4" opacity="0.4" />
    <line x1="305" y1="30" x2="305" y2="120" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 4" opacity="0.4" />
  </svg>
);

export const Illust_fad = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="fad-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#fad-bg)" />
    {/* House - center left */}
    {/* Roof */}
    <path d="M 130 55 L 195 15 L 260 55 Z" fill="#1e40af" />
    {/* Roof trim */}
    <path d="M 125 55 L 195 12 L 265 55 L 260 55 L 195 20 L 130 55 Z" fill="#3b82f6" />
    {/* Chimney */}
    <rect x="225" y="22" width="12" height="20" fill="#3b82f6" />
    <rect x="223" y="18" width="16" height="6" rx="2" fill="#1e40af" />
    {/* House body */}
    <rect x="140" y="55" width="110" height="75" fill="#3b82f6" />
    {/* Door */}
    <rect x="185" y="85" width="28" height="45" fill="#1e40af" rx="2" />
    <circle cx="206" cy="108" r="2" fill="#93c5fd" />
    <rect x="187" y="87" width="24" height="4" fill="#3b82f6" opacity="0.5" />
    {/* Window - left */}
    <rect x="155" y="70" width="22" height="22" fill="#93c5fd" rx="1" />
    <line x1="166" y1="70" x2="166" y2="92" stroke="#3b82f6" strokeWidth="1.5" />
    <line x1="155" y1="81" x2="177" y2="81" stroke="#3b82f6" strokeWidth="1.5" />
    {/* Window - right */}
    <rect x="223" y="70" width="22" height="22" fill="#93c5fd" rx="1" />
    <line x1="234" y1="70" x2="234" y2="92" stroke="#3b82f6" strokeWidth="1.5" />
    <line x1="223" y1="81" x2="245" y2="81" stroke="#3b82f6" strokeWidth="1.5" />

    {/* Family inside (silhouettes in window) */}
    <g transform="translate(158, 75)">
      <circle cx="4" cy="6" r="3" fill="#1e40af" />
      <circle cx="11" cy="4" r="3.5" fill="#1e40af" />
      <circle cx="18" cy="6" r="2.5" fill="#1e40af" />
    </g>

    {/* Gears / functional elements - right */}
    {/* Large gear */}
    <g transform="translate(310, 75)">
      <circle cx="0" cy="0" r="22" fill="#1e40af" />
      <circle cx="0" cy="0" r="14" fill="#93c5fd" />
      <circle cx="0" cy="0" r="6" fill="#1e40af" />
      {/* Gear teeth */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle: number) => (
        <rect key={angle} x="-3" y="-26" width="6" height="7" rx="2" fill="#1e40af"
          transform={`rotate(${angle})`} />
      ))}
    </g>
    {/* Medium gear - interlocking */}
    <g transform="translate(345, 105)">
      <circle cx="0" cy="0" r="15" fill="#3b82f6" />
      <circle cx="0" cy="0" r="9" fill="#dbeafe" />
      <circle cx="0" cy="0" r="4" fill="#3b82f6" />
      {/* Gear teeth */}
      {[0, 60, 120, 180, 240, 300].map((angle: number) => (
        <rect key={angle} x="-2.5" y="-18" width="5" height="5" rx="1" fill="#3b82f6"
          transform={`rotate(${angle})`} />
      ))}
    </g>
    {/* Small gear - top */}
    <g transform="translate(330, 35)">
      <circle cx="0" cy="0" r="10" fill="#93c5fd" />
      <circle cx="0" cy="0" r="5" fill="#dbeafe" />
      {[0, 90, 180, 270].map((angle: number) => (
        <rect key={angle} x="-2" y="-12" width="4" height="4" rx="1" fill="#93c5fd"
          transform={`rotate(${angle})`} />
      ))}
    </g>

    {/* Heart with pulse line = family health/function */}
    <g transform="translate(60, 60)">
      {/* Heart */}
      <path d="M 0 15
               Q -8 5 -18 8
               Q -28 12 -25 25
               Q -22 38 0 50
               Q 22 38 25 25
               Q 28 12 18 8
               Q 8 5 0 15 Z"
        fill="#93c5fd" opacity="0.6" />
      <path d="M 0 18
               Q -6 10 -14 13
               Q -22 16 -20 25
               Q -18 36 0 45
               Q 18 36 20 25
               Q 22 16 14 13
               Q 6 10 0 18 Z"
        fill="#3b82f6" />
      {/* Pulse / ECG line */}
      <path d="M -20 30 L -10 30 L -6 20 L -2 40 L 2 20 L 6 35 L 10 28 L 20 28"
        stroke="#dbeafe" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Ground */}
    <rect x="130" y="138" width="140" height="3" fill="#93c5fd" opacity="0.5" rx="1" />
    {/* Grass patches */}
    <ellipse cx="155" cy="138" rx="12" ry="3" fill="#93c5fd" opacity="0.3" />
    <ellipse cx="245" cy="138" rx="10" ry="2.5" fill="#93c5fd" opacity="0.3" />
  </svg>
);

export const Illust_sei = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sei-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sei-bg)" />
    {/* Parent - left, encouraging pose */}
    <circle cx="130" cy="55" r="17" fill="#fcd9c4" />
    {/* Parent hair */}
    <path d="M 115 48 Q 118 30 130 26 Q 144 26 148 46 Q 148 52 146 52 Q 144 34 130 31 Q 116 31 115 50 Z" fill="#1e40af" />
    {/* Kind face */}
    <path d="M 120 50 Q 123 47 126 50" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 134 50 Q 137 47 140 50" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 122 60 Q 130 67 138 60" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Parent body */}
    <path d="M 115 72 L 105 135 L 155 135 L 145 72 Z" fill="#3b82f6" />
    {/* Parent arms - open/encouraging */}
    <path d="M 115 75 L 90 90 L 95 98 L 120 82 Z" fill="#1e40af" />
    <path d="M 145 75 L 170 90 L 165 98 L 140 82 Z" fill="#1e40af" />
    {/* Parent hands */}
    <circle cx="88" cy="93" r="5" fill="#fcd9c4" />
    <circle cx="172" cy="93" r="5" fill="#fcd9c4" />

    {/* Child - right, proud/confident pose */}
    <circle cx="260" cy="60" r="15" fill="#fcd9c4" />
    {/* Child hair */}
    <path d="M 247 53 Q 249 38 260 35 Q 272 35 275 50 Q 275 56 273 56 Q 271 42 260 39 Q 248 39 247 55 Z" fill="#1e40af" />
    {/* Confident/proud face */}
    <path d="M 252 55 Q 255 52 258 55" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 262 55 Q 265 52 268 55" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* Big proud smile */}
    <path d="M 252 65 Q 260 73 268 65" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Child body - chest out, hands on hips */}
    <path d="M 247 75 L 238 135 L 282 135 L 273 75 Z" fill="#93c5fd" />
    {/* Child arms - hands on hips (confident) */}
    <path d="M 247 78 L 230 95 L 237 103 L 252 86 Z" fill="#3b82f6" />
    <path d="M 273 78 L 290 95 L 283 103 L 268 86 Z" fill="#3b82f6" />
    {/* Child hands on hips */}
    <circle cx="230" cy="98" r="4" fill="#fcd9c4" />
    <circle cx="290" cy="98" r="4" fill="#fcd9c4" />

    {/* Encouragement lines / sparkles between them */}
    <path d="M 175 50 L 180 55 L 185 50 L 180 60 Z" fill="#93c5fd" />
    <path d="M 195 40 L 198 47 L 205 47 L 200 52 L 202 59 L 195 55 L 188 59 L 190 52 L 185 47 L 192 47 Z"
      fill="#3b82f6" />
    <path d="M 215 55 L 218 50 L 221 55 L 218 60 Z" fill="#93c5fd" />

    {/* Glowing heart / self-esteem above child */}
    <g transform="translate(260, 15)">
      <circle cx="0" cy="0" r="20" fill="none" stroke="#93c5fd" strokeWidth="2" opacity="0.4" />
      <circle cx="0" cy="0" r="14" fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.5" />
      <path d="M 0 0
               Q -6 -8 -14 -5
               Q -22 -2 -20 8
               Q -18 20 0 30
               Q 18 20 20 8
               Q 22 -2 14 -5
               Q 6 -8 0 0 Z"
        fill="#3b82f6" />
      {/* Heart shine */}
      <ellipse cx="-6" cy="3" rx="5" ry="3" fill="#dbeafe" opacity="0.4" transform="rotate(-25 -6 3)" />
    </g>

    {/* Growth arrows / upward trend */}
    <path d="M 320 100 L 330 85 L 340 100" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="330" y1="85" x2="330" y2="115" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 350 110 L 357 100 L 364 110" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="357" y1="100" x2="357" y2="120" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />

    {/* Ground */}
    <ellipse cx="200" cy="140" rx="160" ry="5" fill="#93c5fd" opacity="0.4" />
  </svg>
);

export const Illust_ippa = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ippa-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ippa-bg)" />
    {/* Protective arc / umbrella above family */}
    <path d="M 80 85 Q 200 5 320 85"
      stroke="#93c5fd" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M 100 85 Q 200 20 300 85"
      stroke="#3b82f6" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M 120 85 Q 200 35 280 85"
      stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />

    {/* Father - left */}
    <circle cx="140" cy="65" r="16" fill="#fcd9c4" />
    <path d="M 126 58 Q 128 40 140 36 Q 154 36 158 54 Q 158 60 156 60 Q 154 44 140 40 Q 126 40 126 60 Z" fill="#1e40af" />
    {/* Smiling face */}
    <path d="M 132 60 Q 135 57 138 60" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 142 60 Q 145 57 148 60" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 133 70 Q 140 76 147 70" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* Father body */}
    <path d="M 126 81 L 118 135 L 162 135 L 154 81 Z" fill="#1e40af" />
    {/* Father arm - holding child's hand */}
    <path d="M 154 85 L 180 100 L 177 108 L 150 92 Z" fill="#1e40af" />
    {/* Father hand */}
    <circle cx="178" cy="103" r="5" fill="#fcd9c4" />
    {/* Father other arm around */}
    <path d="M 126 85 L 110 95 L 115 103 L 132 92 Z" fill="#1e40af" />

    {/* Child - center (between parents) */}
    <circle cx="200" cy="75" r="13" fill="#fcd9c4" />
    <path d="M 189 68 Q 190 56 200 53 Q 211 53 212 66 Q 212 72 210 72 Q 209 60 200 58 Q 190 58 189 70 Z" fill="#3b82f6" />
    {/* Happy child face */}
    <path d="M 193 71 Q 195 68 197 71" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 203 71 Q 205 68 207 71" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 194 79 Q 200 84 206 79" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* Child body */}
    <path d="M 189 88 L 184 135 L 216 135 L 211 88 Z" fill="#93c5fd" />
    {/* Child arms out holding both parents' hands */}
    <path d="M 189 92 L 175 102 L 178 110 L 192 98 Z" fill="#93c5fd" />
    <path d="M 211 92 L 225 102 L 222 110 L 208 98 Z" fill="#93c5fd" />
    {/* Child hands */}
    <circle cx="175" cy="105" r="4" fill="#fcd9c4" />
    <circle cx="225" cy="105" r="4" fill="#fcd9c4" />

    {/* Mother - right */}
    <circle cx="260" cy="65" r="16" fill="#fcd9c4" />
    <path d="M 246 58 Q 248 38 260 34 Q 274 34 278 54 Q 278 60 276 60 Q 274 42 260 38 Q 246 38 246 60 Z" fill="#3b82f6" />
    {/* Longer hair */}
    <path d="M 246 60 Q 242 80 248 95 L 254 95 Q 252 80 254 62 Z" fill="#3b82f6" />
    {/* Smiling face */}
    <path d="M 252 60 Q 255 57 258 60" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 262 60 Q 265 57 268 60" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 253 70 Q 260 76 267 70" stroke="#1e40af" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* Mother body */}
    <path d="M 246 81 L 238 135 L 282 135 L 274 81 Z" fill="#3b82f6" />
    {/* Mother arm - holding child's hand */}
    <path d="M 246 85 L 220 100 L 223 108 L 250 92 Z" fill="#3b82f6" />
    {/* Mother hand */}
    <circle cx="222" cy="103" r="5" fill="#fcd9c4" />
    {/* Mother other arm around */}
    <path d="M 274 85 L 290 95 L 285 103 L 268 92 Z" fill="#3b82f6" />

    {/* Hearts floating above */}
    <path d="M 200 20
             Q 195 14 187 16
             Q 178 18 180 26
             Q 182 35 200 45
             Q 218 35 220 26
             Q 222 18 213 16
             Q 205 14 200 20 Z"
      fill="#93c5fd" opacity="0.5" />
    <path d="M 200 23
             Q 195 17 189 18
             Q 182 20 184 26
             Q 186 33 200 42
             Q 214 33 216 26
             Q 218 20 211 18
             Q 205 17 200 23 Z"
      fill="#3b82f6" />

    {/* Small side hearts */}
    <path d="M 70 55 Q 66 50 60 52 Q 52 55 54 62 Q 56 70 70 78 Q 84 70 86 62 Q 88 55 80 52 Q 74 50 70 55 Z" fill="#93c5fd" opacity="0.5" />
    <path d="M 330 50 Q 326 45 320 47 Q 312 50 314 57 Q 316 65 330 73 Q 344 65 346 57 Q 348 50 340 47 Q 334 45 330 50 Z" fill="#93c5fd" opacity="0.5" />

    {/* Ground */}
    <ellipse cx="200" cy="140" rx="150" ry="5" fill="#93c5fd" opacity="0.5" />
  </svg>
);
