import React from 'react';

export const Illust_ias = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e0e7ff" />
    {/* Interpersonal adjective scale - tag cloud with varied size circles */}
    {/* Large circles */}
    <circle cx="100" cy="50" r="28" fill="#4338ca" />
    <circle cx="220" cy="70" r="32" fill="#6366f1" />
    <circle cx="330" cy="45" r="22" fill="#a5b4fc" />
    {/* Medium circles */}
    <circle cx="160" cy="100" r="18" fill="#6366f1" />
    <circle cx="280" cy="110" r="20" fill="#4338ca" />
    <circle cx="60" cy="110" r="16" fill="#a5b4fc" />
    {/* Small circles */}
    <circle cx="140" cy="35" r="12" fill="#a5b4fc" />
    <circle cx="350" cy="100" r="14" fill="#6366f1" />
    <circle cx="200" cy="30" r="10" fill="#4338ca" />
    {/* Tiny dots */}
    <circle cx="40" cy="60" r="6" fill="#4338ca" />
    <circle cx="255" cy="35" r="7" fill="#a5b4fc" />
    <circle cx="370" cy="70" r="5" fill="#6366f1" />
    {/* Inner accent dots */}
    <circle cx="100" cy="50" r="8" fill="#e0e7ff" />
    <circle cx="220" cy="70" r="10" fill="#e0e7ff" />
    <circle cx="280" cy="110" r="6" fill="#e0e7ff" />
  </svg>
);

export const Illust_ucla = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e0e7ff" />
    {/* Lonely figure back view - foreground left */}
    <circle cx="100" cy="55" r="16" fill="#4338ca" />
    {/* Body from behind - broader shoulders */}
    <path d="M 82 70 L 75 130 L 125 130 L 118 70 Z" fill="#4338ca" />
    {/* Head back detail - slight neck */}
    <rect x="92" y="68" width="16" height="8" fill="#4338ca" />
    {/* Distant group of people - far right, smaller, faded */}
    <g fill="#a5b4fc">
      <circle cx="290" cy="75" r="8" />
      <circle cx="310" cy="72" r="9" />
      <circle cx="330" cy="78" r="7" />
      <path d="M 284 82 L 280 105 L 300 105 L 296 82 Z" />
      <path d="M 303 80 L 299 105 L 321 105 L 317 80 Z" />
      <path d="M 324 84 L 320 105 L 340 105 L 336 84 Z" />
    </g>
    {/* Empty space indicators - void between */}
    <circle cx="180" cy="60" r="3" fill="#6366f1" opacity="0.5" />
    <circle cx="210" cy="90" r="2" fill="#6366f1" opacity="0.4" />
    <circle cx="240" cy="50" r="2.5" fill="#6366f1" opacity="0.3" />
    {/* Ground line */}
    <rect x="50" y="138" width="300" height="3" fill="#a5b4fc" rx="1" />
  </svg>
);

export const Illust_its = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e0e7ff" />
    {/* Two people shaking hands - trust bridge */}
    {/* Person 1 - left */}
    <circle cx="120" cy="45" r="16" fill="#4338ca" />
    <path d="M 106 60 L 98 125 L 142 125 L 134 60 Z" fill="#4338ca" />
    {/* Person 2 - right */}
    <circle cx="280" cy="45" r="16" fill="#6366f1" />
    <path d="M 266 60 L 258 125 L 302 125 L 294 60 Z" fill="#6366f1" />
    {/* Handshake in middle */}
    <g fill="#a5b4fc">
      {/* Left hand/arm reaching */}
      <path d="M 138 65 L 185 80 L 180 92 L 135 78 Z" />
      {/* Right hand/arm reaching */}
      <path d="M 262 65 L 215 80 L 220 92 L 265 78 Z" />
    </g>
    {/* Handshake clasp - center */}
    <ellipse cx="200" cy="82" rx="18" ry="12" fill="#4338ca" />
    {/* Bridge / connection arcs below */}
    <path d="M 80 125 Q 200 95 320 125" stroke="#6366f1" strokeWidth="3" fill="none" />
    <path d="M 100 130 Q 200 110 300 130" stroke="#a5b4fc" strokeWidth="2" fill="none" />
    {/* Trust symbol - small shield shape */}
    <path d="M 350 40 L 370 40 L 368 60 L 360 70 L 352 60 Z" fill="#6366f1" />
  </svg>
);

export const Illust_shyness = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e0e7ff" />
    {/* Wall / barrier */}
    <rect x="50" y="30" width="20" height="105" fill="#4338ca" rx="3" />
    {/* Wall top decoration */}
    <rect x="45" y="25" width="30" height="8" fill="#6366f1" rx="2" />
    {/* Shy person peeking from behind wall */}
    <circle cx="90" cy="60" r="18" fill="#6366f1" />
    {/* One visible eye (peeking) */}
    <circle cx="98" cy="58" r="4" fill="#e0e7ff" />
    <circle cx="98" cy="58" r="2" fill="#4338ca" />
    {/* Body partially hidden behind wall */}
    <path d="M 78 78 L 72 130 L 108 130 L 102 78 Z" fill="#6366f1" />
    {/* Hand covering face partially */}
    <path d="M 88 55 L 78 70 L 88 75 L 95 65 Z" fill="#a5b4fc" />
    {/* Blush marks */}
    <ellipse cx="100" cy="70" rx="5" ry="3" fill="#a5b4fc" />
    {/* Social world outside - distant shapes to the right */}
    <g fill="#a5b4fc">
      <circle cx="280" cy="60" r="12" />
      <circle cx="310" cy="55" r="10" />
      <circle cx="340" cy="65" r="11" />
      <path d="M 270 72 L 265 100 L 295 100 L 290 72 Z" />
      <path d="M 302 65 L 298 100 L 322 100 L 318 65 Z" />
      <path d="M 332 76 L 328 100 L 352 100 L 348 76 Z" />
    </g>
    {/* Ground */}
    <rect x="40" y="138" width="320" height="3" fill="#a5b4fc" rx="1" />
  </svg>
);

export const Illust_iss = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e0e7ff" />
    {/* Anxious person in center */}
    <circle cx="200" cy="55" r="20" fill="#4338ca" />
    {/* Worried eyes */}
    <path d="M 190 50 Q 193 46 196 50" stroke="#e0e7ff" strokeWidth="2" fill="none" />
    <path d="M 204 50 Q 207 46 210 50" stroke="#e0e7ff" strokeWidth="2" fill="none" />
    {/* Tense mouth */}
    <rect x="193" y="68" width="14" height="2.5" rx="1" fill="#e0e7ff" />
    {/* Body - tense posture */}
    <path d="M 183 75 L 175 130 L 225 130 L 217 75 Z" fill="#4338ca" />
    {/* Sweat drops */}
    <path d="M 165 40 L 158 55 L 172 55 Z" fill="#6366f1" />
    <path d="M 235 45 L 228 58 L 242 58 Z" fill="#a5b4fc" />
    {/* Watching eyes / gazes from others */}
    <g fill="#6366f1">
      {/* Eye 1 - left */}
      <ellipse cx="70" cy="50" rx="10" ry="7" />
      <circle cx="70" cy="50" r="3.5" fill="#4338ca" />
      {/* Eye 2 - top */}
      <ellipse cx="140" cy="20" rx="9" ry="6" />
      <circle cx="140" cy="20" r="3" fill="#4338ca" />
      {/* Eye 3 - right top */}
      <ellipse cx="300" cy="30" rx="10" ry="7" />
      <circle cx="300" cy="30" r="3.5" fill="#4338ca" />
      {/* Eye 4 - right */}
      <ellipse cx="340" cy="75" rx="9" ry="6" />
      <circle cx="340" cy="75" r="3" fill="#4338ca" />
      {/* Eye 5 - bottom left */}
      <ellipse cx="90" cy="105" rx="8" ry="5.5" />
      <circle cx="90" cy="105" r="2.5" fill="#4338ca" />
    </g>
    {/* Nervous wiggly lines */}
    <path d="M 130 80 Q 135 75 140 80 Q 145 85 150 80" stroke="#a5b4fc" strokeWidth="2" fill="none" />
    <path d="M 250 85 Q 255 80 260 85 Q 265 90 270 85" stroke="#a5b4fc" strokeWidth="2" fill="none" />
  </svg>
);

export const Illust_sad = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e0e7ff" />
    {/* Social group on the left */}
    <g fill="#a5b4fc">
      {/* Person 1 */}
      <circle cx="70" cy="50" r="12" />
      <path d="M 60 62 L 55 100 L 85 100 L 80 62 Z" />
      {/* Person 2 */}
      <circle cx="105" cy="45" r="13" />
      <path d="M 94 58 L 88 100 L 122 100 L 116 58 Z" />
      {/* Person 3 */}
      <circle cx="140" cy="52" r="11" />
      <path d="M 131 63 L 126 100 L 154 100 L 149 63 Z" />
    </g>
    {/* Speech bubbles between group */}
    <ellipse cx="105" cy="25" rx="25" ry="12" fill="#6366f1" />
    <ellipse cx="75" cy="30" rx="15" ry="8" fill="#4338ca" />
    {/* Person walking away / avoiding on the right */}
    <circle cx="310" cy="60" r="16" fill="#4338ca" />
    {/* Head down posture */}
    <path d="M 295 76 L 285 125 L 330 125 L 325 76 Z" fill="#4338ca" />
    {/* Turning away - shoulder angle */}
    <path d="M 295 78 L 275 95 L 282 100 L 300 85 Z" fill="#4338ca" />
    {/* Arrow showing direction away */}
    <path d="M 340 90 L 365 75 L 360 82 L 370 85 L 360 88 L 365 95 Z" fill="#6366f1" />
    {/* Dividing line / distance */}
    <line x1="200" y1="20" x2="200" y2="130" stroke="#6366f1" strokeWidth="2" strokeDasharray="6 6" opacity="0.5" />
    {/* Ground */}
    <rect x="40" y="138" width="320" height="3" fill="#a5b4fc" rx="1" />
  </svg>
);

export const Illust_ics = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#e0e7ff" />
    {/* Confident social person - center */}
    <circle cx="150" cy="50" r="20" fill="#4338ca" />
    {/* Confident smile */}
    <path d="M 140 58 Q 150 68 160 58" stroke="#e0e7ff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Eyes */}
    <circle cx="142" cy="47" r="2.5" fill="#e0e7ff" />
    <circle cx="158" cy="47" r="2.5" fill="#e0e7ff" />
    {/* Body - open confident posture */}
    <path d="M 133 68 L 125 125 L 175 125 L 167 68 Z" fill="#4338ca" />
    {/* Arms open */}
    <path d="M 135 72 L 100 85 L 103 95 L 138 82 Z" fill="#4338ca" />
    <path d="M 165 72 L 200 85 L 197 95 L 162 82 Z" fill="#4338ca" />
    {/* Speech bubbles showing social competence */}
    <g fill="#6366f1">
      <rect x="230" y="25" width="50" height="25" rx="8" />
      <path d="M 230 45 L 220 55 L 230 50 Z" />
    </g>
    <g fill="#a5b4fc">
      <rect x="290" y="45" width="60" height="25" rx="8" />
      <path d="M 290 60 L 282 70 L 290 65 Z" />
    </g>
    <g fill="#6366f1">
      <rect x="260" y="80" width="55" height="25" rx="8" />
      <path d="M 260 98 L 252 108 L 260 102 Z" />
    </g>
    {/* Competence markers - stars/check marks */}
    <g fill="#4338ca">
      <path d="M 330 105 L 338 115 L 352 100" stroke="#4338ca" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* Social ability badge */}
    <circle cx="345" cy="25" r="18" fill="#4338ca" />
    <circle cx="345" cy="25" r="12" fill="#a5b4fc" />
    <path d="M 340 25 L 343 28 L 352 19" stroke="#4338ca" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Ground */}
    <rect x="80" y="138" width="200" height="3" fill="#a5b4fc" rx="1" />
  </svg>
);
