import React from 'react';

export const Illust_ias = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ias-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ias-bg)" />
    {/* Ground */}
    <ellipse cx="200" cy="140" rx="180" ry="8" fill="#93c5fd" opacity="0.4" />
    {/* Person 1 - left */}
    <circle cx="130" cy="52" r="16" fill="#fcd9c4" />
    <path d="M 116 68 L 108 130 L 148 130 L 140 68 Z" fill="#3b82f6" />
    <path d="M 138 70 L 175 85 L 172 95 L 136 82 Z" fill="#3b82f6" />
    {/* Person 1 hair */}
    <path d="M 116 45 Q 120 32 130 30 Q 142 30 146 42 Q 146 48 144 48 Q 142 40 130 38 Q 120 38 116 48 Z" fill="#1e40af" />
    {/* Person 2 - right */}
    <circle cx="270" cy="52" r="16" fill="#fcd9c4" />
    <path d="M 256 68 L 248 130 L 288 130 L 280 68 Z" fill="#1e40af" />
    <path d="M 262 70 L 225 85 L 228 95 L 264 82 Z" fill="#1e40af" />
    {/* Person 2 hair */}
    <path d="M 256 45 Q 260 32 270 30 Q 282 30 286 42 Q 286 48 284 48 Q 282 40 270 38 Q 260 38 256 48 Z" fill="#3b82f6" />
    {/* Handshake center */}
    <ellipse cx="200" cy="88" rx="22" ry="12" fill="#fcd9c4" />
    <path d="M 180 88 Q 185 78 200 80 Q 215 78 220 88" stroke="#dbeafe" strokeWidth="1.5" fill="none" />
    {/* Trust shield */}
    <path d="M 330 35 L 355 42 L 355 65 Q 355 85 342 95 Q 330 85 330 65 Z"
      fill="#93c5fd" opacity="0.6" />
    <path d="M 335 45 L 350 50 L 350 65 Q 350 78 342 85 Q 335 78 335 65 Z"
      fill="#3b82f6" />
    <path d="M 338 60 L 342 65 L 348 58" stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Decorative dots */}
    <circle cx="50" cy="40" r="4" fill="#93c5fd" opacity="0.6" />
    <circle cx="70" cy="25" r="2.5" fill="#3b82f6" opacity="0.4" />
    <circle cx="360" cy="110" r="3" fill="#93c5fd" opacity="0.5" />
  </svg>
);

export const Illust_ucla = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ucla-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ucla-bg)" />
    {/* Vast empty space - distant horizon */}
    <path d="M 0 100 Q 100 95 200 100 Q 300 105 400 98 L 400 150 L 0 150 Z" fill="#93c5fd" opacity="0.3" />
    <path d="M 0 115 Q 150 110 300 118 Q 350 120 400 116 L 400 150 L 0 150 Z" fill="#3b82f6" opacity="0.2" />
    {/* Lonely person - center left */}
    <circle cx="160" cy="60" r="15" fill="#fcd9c4" />
    {/* Hair - messy/unkept */}
    <path d="M 147 52 Q 150 40 160 38 Q 172 38 175 50 Q 175 55 173 55 Q 172 46 160 45 Q 150 45 147 55 Z" fill="#1e40af" />
    {/* Slumped body */}
    <path d="M 147 75 L 138 130 L 182 130 L 173 75 Z" fill="#3b82f6" />
    {/* Head down */}
    <ellipse cx="160" cy="65" rx="13" ry="8" fill="#fcd9c4" opacity="0" />
    {/* Drooping shoulders */}
    <path d="M 147 78 L 130 100 L 138 105 L 152 85 Z" fill="#1e40af" />
    <path d="M 173 78 L 190 100 L 182 105 L 168 85 Z" fill="#1e40af" />
    {/* Sad expression */}
    <path d="M 154 62 Q 157 59 160 62" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 162 62 Q 165 59 168 62" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 155 72 Q 160 68 165 72" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* Distant faint group of people - far right */}
    <g opacity="0.3">
      <circle cx="300" cy="85" r="6" fill="#3b82f6" />
      <circle cx="318" cy="82" r="7" fill="#3b82f6" />
      <circle cx="336" cy="86" r="5" fill="#3b82f6" />
      <path d="M 295 92 L 292 110 L 308 110 L 305 92 Z" fill="#3b82f6" />
      <path d="M 312 90 L 308 110 L 326 110 L 322 90 Z" fill="#3b82f6" />
      <path d="M 332 93 L 330 110 L 344 110 L 342 93 Z" fill="#3b82f6" />
    </g>
    {/* Floating dots - emptiness */}
    <circle cx="60" cy="45" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="90" cy="30" r="2" fill="#3b82f6" opacity="0.4" />
    <circle cx="240" cy="40" r="2.5" fill="#93c5fd" opacity="0.5" />
    <circle cx="260" cy="25" r="1.5" fill="#3b82f6" opacity="0.3" />
    {/* Ground */}
    <ellipse cx="160" cy="135" rx="50" ry="5" fill="#93c5fd" opacity="0.5" />
  </svg>
);

export const Illust_its = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="its-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#its-bg)" />
    {/* Central person - tense/sensitive */}
    <circle cx="200" cy="60" r="18" fill="#fcd9c4" />
    {/* Hair */}
    <path d="M 185 52 Q 188 36 200 33 Q 214 33 217 50 Q 217 56 215 56 Q 213 42 200 40 Q 188 40 185 55 Z" fill="#1e40af" />
    {/* Worried eyes - looking sideways */}
    <path d="M 190 55 Q 193 51 196 55" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 204 55 Q 207 51 210 55" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Small pupils darting */}
    <circle cx="193" cy="55" r="1.5" fill="#1e40af" />
    <circle cx="207" cy="55" r="1.5" fill="#1e40af" />
    {/* Tense mouth */}
    <rect x="194" cy="70" width="12" height="2" rx="1" fill="#1e40af" />
    {/* Body - hunched posture */}
    <path d="M 184 78 L 175 130 L 225 130 L 216 78 Z" fill="#3b82f6" />
    {/* Arms crossed / self-protective */}
    <path d="M 184 82 L 165 100 L 172 108 L 190 90 Z" fill="#1e40af" />
    <path d="M 216 82 L 235 100 L 228 108 L 210 90 Z" fill="#1e40af" />
    {/* Surrounding eyes - watching gazes */}
    {/* Top left eye */}
    <ellipse cx="80" cy="35" rx="11" ry="7" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1.5" />
    <circle cx="80" cy="35" r="4" fill="#3b82f6" />
    <circle cx="81" cy="34" r="1.5" fill="#fff" />
    {/* Top right eye */}
    <ellipse cx="320" cy="30" rx="12" ry="8" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1.5" />
    <circle cx="320" cy="30" r="4.5" fill="#3b82f6" />
    <circle cx="321" cy="29" r="1.5" fill="#fff" />
    {/* Left eye */}
    <ellipse cx="60" cy="80" rx="10" ry="6.5" fill="#dbeafe" stroke="#1e40af" strokeWidth="1.5" />
    <circle cx="60" cy="80" r="3.5" fill="#1e40af" />
    {/* Right eye */}
    <ellipse cx="345" cy="75" rx="10" ry="7" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1.5" />
    <circle cx="345" cy="75" r="4" fill="#3b82f6" />
    {/* Bottom left eye */}
    <ellipse cx="100" cy="115" rx="8" ry="5.5" fill="#dbeafe" stroke="#1e40af" strokeWidth="1.5" />
    <circle cx="100" cy="115" r="3" fill="#1e40af" />
    {/* Bottom right eye */}
    <ellipse cx="300" cy="110" rx="9" ry="6" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1.5" />
    <circle cx="300" cy="110" r="3.5" fill="#3b82f6" />
    {/* Nervous vibration lines */}
    <path d="M 155 50 Q 150 45 155 40" stroke="#93c5fd" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M 245 50 Q 250 45 245 40" stroke="#93c5fd" strokeWidth="1.5" fill="none" strokeLinecap="round" />
  </svg>
);

export const Illust_shyness = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="shyness-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#shyness-bg)" />
    {/* Wall / barrier on left */}
    <rect x="50" y="25" width="22" height="105" fill="#3b82f6" rx="4" />
    <rect x="45" y="20" width="32" height="10" fill="#1e40af" rx="3" />
    {/* Wall texture lines */}
    <line x1="55" y1="50" x2="67" y2="50" stroke="#1e40af" strokeWidth="1" opacity="0.3" />
    <line x1="55" y1="75" x2="67" y2="75" stroke="#1e40af" strokeWidth="1" opacity="0.3" />
    <line x1="55" y1="100" x2="67" y2="100" stroke="#1e40af" strokeWidth="1" opacity="0.3" />
    {/* Shy person peeking from behind wall */}
    <circle cx="95" cy="62" r="17" fill="#fcd9c4" />
    {/* Hair */}
    <path d="M 80 55 Q 82 38 95 35 Q 108 35 112 48 Q 112 58 110 58 Q 108 45 95 43 Q 82 43 80 55 Z" fill="#1e40af" />
    {/* One visible eye (peeking, looking down) */}
    <path d="M 100 60 Q 103 57 106 60" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="103" cy="60" r="1.5" fill="#1e40af" />
    {/* Other eye hidden */}
    {/* Blush */}
    <ellipse cx="108" cy="70" rx="5" ry="3" fill="#fcd9c4" />
    <ellipse cx="108" cy="70" rx="4" ry="2.5" fill="#f9b8a0" opacity="0.5" />
    {/* Body partially hidden */}
    <path d="M 82 79 L 75 130 L 115 130 L 108 79 Z" fill="#3b82f6" />
    {/* Hand partially covering face */}
    <path d="M 85 58 L 78 72 L 88 78 L 95 68 Z" fill="#fcd9c4" />
    {/* Social world outside - to the right (faded) */}
    <g opacity="0.35">
      {/* Group of people silhouettes */}
      <circle cx="270" cy="65" r="10" fill="#3b82f6" />
      <path d="M 262 75 L 258 105 L 282 105 L 278 75 Z" fill="#3b82f6" />
      <circle cx="300" cy="58" r="11" fill="#1e40af" />
      <path d="M 290 70 L 285 105 L 315 105 L 310 70 Z" fill="#1e40af" />
      <circle cx="335" cy="68" r="9" fill="#3b82f6" />
      <path d="M 328 77 L 325 105 L 345 105 L 342 77 Z" fill="#3b82f6" />
      {/* Speech bubble */}
      <ellipse cx="300" cy="35" rx="20" ry="10" fill="#93c5fd" />
    </g>
    {/* Ground */}
    <rect x="40" y="138" width="320" height="3" fill="#93c5fd" opacity="0.5" rx="1" />
    {/* Decorative */}
    <circle cx="360" cy="30" r="3" fill="#93c5fd" opacity="0.6" />
    <circle cx="240" cy="25" r="2" fill="#3b82f6" opacity="0.4" />
  </svg>
);

export const Illust_iss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="iss-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#iss-bg)" />
    {/* Three people supporting each other in a circle */}
    {/* Person 1 - left */}
    <circle cx="140" cy="55" r="14" fill="#fcd9c4" />
    <path d="M 128 68 L 120 125 L 160 125 L 152 68 Z" fill="#3b82f6" />
    <path d="M 152 72 L 175 80 L 172 90 L 150 82 Z" fill="#3b82f6" />
    {/* Hair 1 */}
    <path d="M 128 48 Q 130 36 140 34 Q 150 34 152 45 Q 152 50 150 50 Q 149 40 140 39 Q 130 39 128 48 Z" fill="#1e40af" />
    {/* Person 2 - center */}
    <circle cx="200" cy="48" r="15" fill="#fcd9c4" />
    <path d="M 187 63 L 180 125 L 220 125 L 213 63 Z" fill="#1e40af" />
    {/* Arms out to both sides (supporting) */}
    <path d="M 187 68 L 160 78 L 162 88 L 188 78 Z" fill="#1e40af" />
    <path d="M 213 68 L 240 78 L 238 88 L 212 78 Z" fill="#1e40af" />
    {/* Hair 2 */}
    <path d="M 187 40 Q 190 28 200 26 Q 212 26 215 40 Q 215 46 213 46 Q 212 34 200 32 Q 188 32 187 43 Z" fill="#3b82f6" />
    {/* Person 3 - right */}
    <circle cx="260" cy="55" r="14" fill="#fcd9c4" />
    <path d="M 248 68 L 240 125 L 280 125 L 272 68 Z" fill="#3b82f6" />
    <path d="M 248 72 L 225 80 L 228 90 L 250 82 Z" fill="#3b82f6" />
    {/* Hair 3 */}
    <path d="M 248 48 Q 250 36 260 34 Q 270 34 272 45 Q 272 50 270 50 Q 269 40 260 39 Q 250 39 248 48 Z" fill="#1e40af" />
    {/* Heart above - symbol of support */}
    <path d="M 200 20
             Q 192 12 182 14
             Q 172 16 174 26
             Q 176 36 200 48
             Q 224 36 226 26
             Q 228 16 218 14
             Q 208 12 200 20 Z"
      fill="#93c5fd" opacity="0.7" />
    <path d="M 200 23
             Q 194 17 186 19
             Q 178 21 180 28
             Q 182 36 200 45
             Q 218 36 220 28
             Q 222 21 214 19
             Q 206 17 200 23 Z"
      fill="#3b82f6" />
    {/* Connection arcs between people */}
    <path d="M 155 75 Q 177 65 195 70" stroke="#93c5fd" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M 205 70 Q 223 65 245 75" stroke="#93c5fd" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M 165 115 Q 200 100 235 115" stroke="#dbeafe" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
    {/* Ground */}
    <ellipse cx="200" cy="138" rx="120" ry="6" fill="#93c5fd" opacity="0.4" />
    {/* Decorative dots */}
    <circle cx="60" cy="40" r="4" fill="#93c5fd" opacity="0.6" />
    <circle cx="340" cy="50" r="3" fill="#3b82f6" opacity="0.4" />
    <circle cx="350" cy="100" r="2.5" fill="#93c5fd" opacity="0.5" />
  </svg>
);

export const Illust_sad = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sad-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#sad-bg)" />
    {/* Social group on left (party/ gathering) */}
    <g>
      {/* Person A */}
      <circle cx="70" cy="55" r="11" fill="#fcd9c4" />
      <path d="M 61 66 L 56 105 L 84 105 L 79 66 Z" fill="#3b82f6" />
      <path d="M 68 38 Q 70 42 72 38" stroke="#1e40af" strokeWidth="5" strokeLinecap="round" />
      {/* Person B */}
      <circle cx="105" cy="48" r="12" fill="#fcd9c4" />
      <path d="M 95 60 L 89 105 L 121 105 L 115 60 Z" fill="#1e40af" />
      <path d="M 103 32 Q 105 36 107 32" stroke="#1e40af" strokeWidth="5" strokeLinecap="round" />
      {/* Person C */}
      <circle cx="140" cy="55" r="10" fill="#fcd9c4" />
      <path d="M 132 65 L 128 105 L 152 105 L 148 65 Z" fill="#3b82f6" />
      <path d="M 138 40 Q 140 44 142 40" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
    </g>
    {/* Speech bubbles / chatter */}
    <ellipse cx="105" cy="22" rx="22" ry="10" fill="#93c5fd" opacity="0.7" />
    <ellipse cx="78" cy="30" rx="12" ry="6" fill="#dbeafe" />
    <ellipse cx="135" cy="28" rx="14" ry="7" fill="#93c5fd" opacity="0.5" />
    {/* Divider */}
    <line x1="180" y1="15" x2="180" y2="130" stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />
    {/* Anxious person on right - alone in social setting */}
    <circle cx="290" cy="60" r="17" fill="#fcd9c4" />
    {/* Hair - messy from stress */}
    <path d="M 275 52 Q 278 35 290 32 Q 304 32 307 50 Q 307 56 305 56 Q 303 40 290 38 Q 277 38 275 55 Z" fill="#1e40af" />
    {/* Worried eyes */}
    <path d="M 282 55 Q 285 51 288 55" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 292 55 Q 295 51 298 55" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Tense/sad mouth */}
    <path d="M 284 70 Q 290 66 296 70" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* Body - tense posture */}
    <path d="M 275 77 L 265 130 L 315 130 L 305 77 Z" fill="#3b82f6" />
    {/* Arms holding self / fidgeting */}
    <path d="M 275 80 L 260 98 L 268 105 L 282 88 Z" fill="#1e40af" />
    <path d="M 305 80 L 320 98 L 312 105 L 298 88 Z" fill="#1e40af" />
    {/* Sweat drop */}
    <path d="M 315 40 Q 312 48 315 52 Q 318 48 315 40 Z" fill="#93c5fd" />
    {/* Anxiety wiggly lines */}
    <path d="M 330 60 Q 335 55 340 60 Q 345 65 350 60" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 335 80 Q 340 75 345 80 Q 350 85 355 80" stroke="#93c5fd" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    {/* Ground */}
    <rect x="50" y="138" width="300" height="3" fill="#93c5fd" opacity="0.5" rx="1" />
  </svg>
);

export const Illust_ics = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ics-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#ics-bg)" />
    {/* Person 1 - left, angry/arguing */}
    <circle cx="120" cy="55" r="16" fill="#fcd9c4" />
    {/* Hair - spiky/angry */}
    <path d="M 106 48 L 108 30 L 114 42 L 118 28 L 122 42 L 128 30 L 130 48 Z" fill="#1e40af" />
    <path d="M 106 48 Q 108 38 115 36 Q 125 36 130 48" fill="#1e40af" />
    {/* Angry eyebrows */}
    <path d="M 110 48 L 118 52" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 130 52 L 122 48" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    {/* Angry eyes */}
    <circle cx="114" cy="55" r="2" fill="#1e40af" />
    <circle cx="126" cy="55" r="2" fill="#1e40af" />
    {/* Shouting mouth */}
    <ellipse cx="120" cy="66" rx="4" ry="5" fill="#1e40af" />
    {/* Body */}
    <path d="M 106 70 L 98 130 L 142 130 L 134 70 Z" fill="#3b82f6" />
    {/* Pointing arm */}
    <path d="M 134 73 L 170 65 L 172 75 L 136 82 Z" fill="#3b82f6" />
    {/* Person 2 - right, defensive/arguing back */}
    <circle cx="280" cy="55" r="16" fill="#fcd9c4" />
    {/* Hair */}
    <path d="M 266 48 Q 268 32 280 28 Q 294 28 298 46 Q 298 52 296 52 Q 294 38 280 35 Q 268 35 266 50 Z" fill="#1e40af" />
    {/* Angry eyebrows */}
    <path d="M 270 52 L 278 48" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 290 48 L 282 52" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    {/* Angry eyes */}
    <circle cx="274" cy="55" r="2" fill="#1e40af" />
    <circle cx="286" cy="55" r="2" fill="#1e40af" />
    {/* Shouting mouth */}
    <ellipse cx="280" cy="66" rx="4" ry="5" fill="#1e40af" />
    {/* Body */}
    <path d="M 266 70 L 258 130 L 302 130 L 294 70 Z" fill="#1e40af" />
    {/* Pointing arm */}
    <path d="M 266 73 L 230 65 L 228 75 L 264 82 Z" fill="#1e40af" />
    {/* Conflict / clash symbols in middle */}
    {/* Lightning bolt / zigzag */}
    <path d="M 200 35 L 190 55 L 205 55 L 195 75 L 210 60 L 198 60 Z"
      fill="#3b82f6" opacity="0.6" />
    {/* Anger/shout lines */}
    <path d="M 150 45 L 160 42" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <path d="M 152 55 L 162 53" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M 250 42 L 240 45" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <path d="M 248 53 L 238 55" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
    {/* X / disagreement symbol */}
    <g transform="translate(200, 95)">
      <line x1="-8" y1="-8" x2="8" y2="8" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <line x1="8" y1="-8" x2="-8" y2="8" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* Speech bubbles with exclamation */}
    <g>
      <path d="M 70 20 L 55 10 L 55 22 L 70 32 L 90 32 L 95 25 L 90 18 L 70 18 Z" fill="#93c5fd" opacity="0.7" />
      <rect x="72" y="22" width="3" height="8" rx="1" fill="#1e40af" />
      <circle cx="73.5" cy="33" r="1.5" fill="#1e40af" />
    </g>
    <g>
      <path d="M 330 20 L 345 10 L 345 22 L 330 32 L 310 32 L 305 25 L 310 18 L 330 18 Z" fill="#93c5fd" opacity="0.7" />
      <rect x="322" y="22" width="3" height="8" rx="1" fill="#1e40af" />
      <circle cx="323.5" cy="33" r="1.5" fill="#1e40af" />
    </g>
    {/* Ground */}
    <ellipse cx="200" cy="140" rx="150" ry="6" fill="#93c5fd" opacity="0.4" />
  </svg>
);
