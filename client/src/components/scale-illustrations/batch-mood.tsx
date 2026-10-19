import React from 'react';

export const Illust_scl90 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Head silhouette - right side */}
    <circle cx="280" cy="75" r="42" fill="#1e40af" />
    {/* Neck */}
    <rect x="270" y="112" width="20" height="20" fill="#1e40af" />
    {/* Symptom dots radiating around head */}
    <circle cx="210" cy="45" r="5" fill="#3b82f6" />
    <circle cx="230" cy="28" r="4" fill="#93c5fd" />
    <circle cx="260" cy="20" r="6" fill="#3b82f6" />
    <circle cx="300" cy="18" r="5" fill="#93c5fd" />
    <circle cx="335" cy="35" r="4" fill="#3b82f6" />
    <circle cx="350" cy="65" r="6" fill="#1e40af" />
    <circle cx="355" cy="100" r="5" fill="#3b82f6" />
    <circle cx="330" cy="125" r="4" fill="#93c5fd" />
    <circle cx="200" cy="75" r="4" fill="#3b82f6" />
    <circle cx="215" cy="105" r="5" fill="#93c5fd" />
    <circle cx="190" cy="55" r="3" fill="#1e40af" />
    <circle cx="225" cy="120" r="3" fill="#3b82f6" />
  </svg>
);

export const Illust_sds = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Rain drops */}
    <ellipse cx="60" cy="30" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="90" cy="50" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="120" cy="25" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="150" cy="45" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="75" cy="65" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="110" cy="75" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="45" cy="55" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="135" cy="60" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="55" cy="90" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="100" cy="100" rx="2" ry="5" fill="#93c5fd" />
    {/* Person silhouette - head down, hand on forehead */}
    <circle cx="290" cy="65" r="22" fill="#1e40af" />
    {/* Body */}
    <path d="M 270 85 L 260 140 L 320 140 L 310 85 Z" fill="#1e40af" />
    {/* Arm raised to forehead */}
    <path d="M 270 90 L 255 60 L 275 55 L 285 82 Z" fill="#1e40af" />
    {/* Ground line */}
    <rect x="240" y="138" width="120" height="4" fill="#93c5fd" rx="2" />
  </svg>
);

export const Illust_sas = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Anxious face - front view */}
    <circle cx="280" cy="70" r="40" fill="#1e40af" />
    {/* Worried eyes (squiggly) */}
    <path d="M 262 62 Q 265 58 268 62" stroke="#dbeafe" strokeWidth="2" fill="none" />
    <path d="M 292 62 Q 295 58 298 62" stroke="#dbeafe" strokeWidth="2" fill="none" />
    {/* Frowning mouth */}
    <path d="M 265 88 Q 280 78 295 88" stroke="#dbeafe" strokeWidth="2.5" fill="none" />
    {/* Sweat drops */}
    <path d="M 325 50 L 320 62 L 330 62 Z" fill="#3b82f6" />
    <path d="M 235 55 L 230 67 L 240 67 Z" fill="#93c5fd" />
    {/* Wavy lines around */}
    <path d="M 200 30 Q 210 25 220 30 Q 230 35 240 30" stroke="#3b82f6" strokeWidth="2" fill="none" />
    <path d="M 180 70 Q 190 65 200 70 Q 210 75 220 70" stroke="#93c5fd" strokeWidth="2" fill="none" />
    <path d="M 195 110 Q 205 105 215 110 Q 225 115 235 110" stroke="#3b82f6" strokeWidth="2" fill="none" />
    <path d="M 340 100 Q 350 95 360 100 Q 370 105 380 100" stroke="#93c5fd" strokeWidth="2" fill="none" />
  </svg>
);

export const Illust_hrsd = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Balance scale */}
    <rect x="200" y="25" width="4" height="60" fill="#1e40af" />
    {/* Top beam */}
    <rect x="140" y="22" width="124" height="4" fill="#1e40af" rx="2" />
    {/* Left pan (heavier - depression side) */}
    <path d="M 140 26 L 120 55 L 170 55 L 150 26 Z" fill="#3b82f6" />
    {/* Right pan (lighter) */}
    <path d="M 300 26 L 285 50 L 315 50 L 310 26 Z" fill="#93c5fd" />
    {/* Base */}
    <rect x="175" y="85" width="54" height="8" fill="#1e40af" rx="2" />
    <rect x="190" y="93" width="24" height="25" fill="#1e40af" />
    {/* Downward mood curve below */}
    <path d="M 50 115 Q 100 130 150 105 Q 200 80 250 120 Q 300 140 350 95"
      stroke="#3b82f6" strokeWidth="3" fill="none" strokeLinecap="round" />
    {/* Arrow pointing down at lowest point */}
    <path d="M 300 125 L 300 140 L 293 133 M 300 140 L 307 133" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Illust_hama = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Tense person silhouette */}
    <circle cx="200" cy="45" r="18" fill="#1e40af" />
    {/* Body - hunched / tense posture */}
    <path d="M 182 63 L 175 110 L 200 105 L 225 110 L 218 63 Z" fill="#1e40af" />
    {/* Arms up (tense/raised) */}
    <path d="M 182 70 L 160 50 L 170 42 L 190 62 Z" fill="#3b82f6" />
    <path d="M 218 70 L 240 50 L 230 42 L 210 62 Z" fill="#3b82f6" />
    {/* Question mark shapes */}
    <path d="M 282 35 Q 290 30 295 38 Q 300 46 292 52 L 288 52 Q 294 46 291 40 Q 288 36 282 38 Q 276 40 277 46 L 273 47 Q 270 38 282 35 Z" fill="#1e40af" />
    <circle cx="285" cy="60" r="3" fill="#1e40af" />
    <path d="M 313 62 Q 319 58 323 65 Q 327 72 320 77 L 317 77 Q 322 72 320 67 Q 317 63 313 65 Q 309 67 310 72 L 307 73 Q 304 65 313 62 Z" fill="#3b82f6" />
    <circle cx="315" cy="84" r="2.5" fill="#3b82f6" />
    <path d="M 350 45 Q 354 42 357 46 Q 360 50 356 53 L 354 53 Q 357 51 355 48 Q 353 46 350 47 Q 347 49 348 52 L 346 53 Q 344 47 350 45 Z" fill="#3b82f6" />
    <circle cx="352" cy="60" r="2" fill="#3b82f6" />
    {/* Exclamation mark shapes */}
    <rect x="265" y="86" width="5" height="14" fill="#93c5fd" rx="1" />
    <circle cx="267" cy="106" r="2.5" fill="#93c5fd" />
    <rect x="332" y="100" width="6" height="18" fill="#1e40af" rx="1" />
    <circle cx="335" cy="126" r="3" fill="#1e40af" />
  </svg>
);

export const Illust_mdq = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Left side - sad/depressed */}
    <circle cx="130" cy="75" r="38" fill="#3b82f6" />
    {/* Sad eyes */}
    <circle cx="115" cy="68" r="2.5" fill="#dbeafe" />
    <circle cx="145" cy="68" r="2.5" fill="#dbeafe" />
    {/* Sad mouth */}
    <path d="M 112 92 Q 130 80 148 92" stroke="#dbeafe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Rain clouds on left */}
    <ellipse cx="90" cy="35" rx="22" ry="12" fill="#1e40af" />
    <ellipse cx="100" cy="30" rx="18" ry="10" fill="#1e40af" />
    {/* Right side - happy/manic */}
    <circle cx="270" cy="75" r="38" fill="#93c5fd" />
    {/* Happy eyes */}
    <circle cx="255" cy="68" r="2.5" fill="#1e40af" />
    <circle cx="285" cy="68" r="2.5" fill="#1e40af" />
    {/* Happy big smile */}
    <path d="M 252 88 Q 270 108 288 88" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    {/* Sun rays on right */}
    <circle cx="320" cy="35" r="10" fill="#3b82f6" />
    <line x1="320" y1="15" x2="320" y2="20" stroke="#3b82f6" strokeWidth="2" />
    <line x1="340" y1="35" x2="345" y2="35" stroke="#3b82f6" strokeWidth="2" />
    <line x1="300" y1="35" x2="295" y2="35" stroke="#3b82f6" strokeWidth="2" />
    <line x1="335" y1="20" x2="338" y2="17" stroke="#3b82f6" strokeWidth="2" />
    <line x1="305" y1="20" x2="302" y2="17" stroke="#3b82f6" strokeWidth="2" />
    {/* Divider line */}
    <line x1="200" y1="20" x2="200" y2="130" stroke="#1e40af" strokeWidth="1.5" strokeDasharray="5,4" />
  </svg>
);

export const Illust_phq9 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Dark clouds */}
    <ellipse cx="140" cy="40" rx="40" ry="18" fill="#1e40af" />
    <ellipse cx="165" cy="32" rx="28" ry="15" fill="#1e40af" />
    <ellipse cx="115" cy="35" rx="25" ry="14" fill="#3b82f6" />
    {/* Rain */}
    <ellipse cx="105" cy="65" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="125" cy="72" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="145" cy="68" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="165" cy="75" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="185" cy="70" rx="2" ry="5" fill="#3b82f6" />
    <ellipse cx="115" cy="85" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="155" cy="88" rx="2" ry="5" fill="#3b82f6" />
    {/* Person sitting with head down */}
    <circle cx="290" cy="85" r="16" fill="#1e40af" />
    {/* Body slouched */}
    <path d="M 275 100 L 265 135 L 320 135 L 310 100 Z" fill="#1e40af" />
    {/* Head tilted down */}
    <rect x="282" y="90" width="16" height="12" fill="#1e40af" />
    {/* Ground */}
    <rect x="250" y="138" width="100" height="4" fill="#93c5fd" rx="2" />
  </svg>
);

export const Illust_gad7 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Brain silhouette */}
    <path d="M 240 40
             Q 210 40 200 60
             Q 195 80 205 100
             Q 220 115 260 115
             Q 300 115 310 95
             Q 320 75 310 55
             Q 300 35 270 38
             Q 260 32 240 40 Z"
      fill="#1e40af" />
    {/* Brain folds */}
    <path d="M 225 60 Q 240 50 255 60" stroke="#dbeafe" strokeWidth="2" fill="none" />
    <path d="M 225 80 Q 240 70 255 80" stroke="#dbeafe" strokeWidth="2" fill="none" />
    <path d="M 275 55 Q 290 45 295 60" stroke="#dbeafe" strokeWidth="2" fill="none" />
    <path d="M 275 75 Q 290 65 295 80" stroke="#dbeafe" strokeWidth="2" fill="none" />
    {/* Worry bubbles with question dot patterns */}
    <circle cx="150" cy="40" r="15" fill="#3b82f6" />
    <circle cx="150" cy="36" r="4" fill="#dbeafe" />
    <circle cx="146" cy="35" r="1.5" fill="#3b82f6" />
    <circle cx="150" cy="46" r="2" fill="#dbeafe" />
    <circle cx="350" cy="35" r="12" fill="#93c5fd" />
    <circle cx="350" cy="31" r="3.5" fill="#1e40af" />
    <circle cx="347" cy="30" r="1.2" fill="#93c5fd" />
    <circle cx="350" cy="41" r="1.8" fill="#1e40af" />
    <circle cx="170" cy="110" r="13" fill="#93c5fd" />
    <circle cx="170" cy="105" r="3.5" fill="#1e40af" />
    <circle cx="167" cy="104" r="1.2" fill="#93c5fd" />
    <circle cx="170" cy="115" r="1.8" fill="#1e40af" />
    <circle cx="340" cy="115" r="14" fill="#3b82f6" />
    <circle cx="340" cy="110" r="4" fill="#dbeafe" />
    <circle cx="336" cy="109" r="1.5" fill="#3b82f6" />
    <circle cx="340" cy="120" r="2" fill="#dbeafe" />
    <circle cx="130" cy="80" r="10" fill="#3b82f6" />
    <circle cx="130" cy="76" r="2.5" fill="#dbeafe" />
    <circle cx="128" cy="75" r="1" fill="#3b82f6" />
    <circle cx="130" cy="83" r="1.5" fill="#dbeafe" />
    <circle cx="360" cy="75" r="9" fill="#93c5fd" />
    <circle cx="360" cy="71" r="2.5" fill="#1e40af" />
    <circle cx="358" cy="70" r="0.8" fill="#93c5fd" />
    <circle cx="360" cy="78" r="1.2" fill="#1e40af" />
  </svg>
);

export const Illust_epds = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Gray clouds above */}
    <ellipse cx="100" cy="40" rx="30" ry="12" fill="#93c5fd" />
    <ellipse cx="130" cy="35" rx="22" ry="10" fill="#93c5fd" />
    <ellipse cx="75" cy="38" rx="18" ry="9" fill="#93c5fd" />
    {/* Mother holding baby silhouette */}
    {/* Mother body */}
    <path d="M 250 70 L 240 140 L 310 140 L 300 70 Z" fill="#1e40af" />
    {/* Mother head (looking down) */}
    <circle cx="275" cy="55" r="20" fill="#1e40af" />
    {/* Head tilted down */}
    <ellipse cx="275" cy="60" rx="18" ry="12" fill="#1e40af" />
    {/* Baby */}
    <circle cx="305" cy="85" r="12" fill="#3b82f6" />
    {/* Baby body wrapped */}
    <path d="M 295 95 L 290 115 L 325 115 L 320 95 Z" fill="#3b82f6" />
    {/* Mother's arm around baby */}
    <path d="M 290 75 L 300 100 L 310 100 L 302 78 Z" fill="#1e40af" />
    {/* Small tear drop */}
    <ellipse cx="268" cy="65" rx="2" ry="4" fill="#93c5fd" />
  </svg>
);

export const Illust_hcl32 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Sun */}
    <circle cx="280" cy="60" r="25" fill="#3b82f6" />
    {/* Sun rays */}
    <line x1="280" y1="20" x2="280" y2="28" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    <line x1="280" y1="92" x2="280" y2="100" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    <line x1="235" y1="60" x2="243" y2="60" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    <line x1="317" y1="60" x2="325" y2="60" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    <line x1="247" y1="27" x2="253" y2="33" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    <line x1="307" y1="87" x2="313" y2="93" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    <line x1="313" y1="27" x2="307" y2="33" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    <line x1="253" y1="87" x2="247" y2="93" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
    {/* Rising energy curve */}
    <path d="M 60 130 Q 120 110 150 85 Q 180 60 210 40 Q 230 25 255 20"
      stroke="#1e40af" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Up arrow at end */}
    <path d="M 245 15 L 255 5 L 265 15" stroke="#1e40af" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="255" y1="5" x2="255" y2="35" stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />
    {/* Smaller decorative curves */}
    <path d="M 40 125 Q 100 115 140 100" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 50 135 Q 110 130 150 120" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
  </svg>
);

export const Illust_bdi2 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Broken heart */}
    {/* Left half */}
    <path d="M 160 50
             Q 145 30 120 35
             Q 95 40 100 70
             Q 105 95 150 125
             L 165 128
             L 170 115
             L 175 90
             L 168 75
             L 180 55
             Z"
      fill="#1e40af" />
    {/* Right half (slightly separated) */}
    <path d="M 185 45
             Q 200 30 220 33
             Q 245 38 240 70
             Q 235 95 195 128
             L 178 125
             L 183 112
             L 190 88
             L 182 72
             L 175 55
             Z"
      fill="#3b82f6" />
    {/* Crack line details */}
    <path d="M 170 60 L 175 75 L 168 85 L 175 100 L 168 120" stroke="#dbeafe" strokeWidth="1.5" fill="none" />
    {/* Rain drops */}
    <ellipse cx="100" cy="30" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="130" cy="20" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="80" cy="50" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="280" cy="40" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="310" cy="55" rx="2" ry="5" fill="#93c5fd" />
    <ellipse cx="340" cy="35" rx="2" ry="5" fill="#93c5fd" />
    {/* Small puddle at bottom */}
    <ellipse cx="170" cy="138" rx="40" ry="4" fill="#93c5fd" />
  </svg>
);

export const Illust_bai = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* ECG / heartbeat waveform */}
    <path d="M 30 75
             L 100 75
             L 115 75
             L 120 50
             L 125 100
             L 130 35
             L 135 110
             L 140 75
             L 220 75
             L 235 75
             L 240 50
             L 245 100
             L 250 35
             L 255 110
             L 260 75
             L 370 75"
      stroke="#1e40af" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Person silhouette on right */}
    <circle cx="340" cy="120" r="10" fill="#3b82f6" />
    {/* Body */}
    <path d="M 332 128 L 328 145 L 352 145 L 348 128 Z" fill="#3b82f6" />
    {/* Arms raised - anxious posture */}
    <path d="M 332 130 L 322 115 L 328 110 L 338 125 Z" fill="#3b82f6" />
    <path d="M 348 130 L 358 115 L 352 110 L 342 125 Z" fill="#3b82f6" />
    {/* Heart symbol */}
    <path d="M 70 40 Q 62 30 52 35 Q 42 40 45 55 Q 55 70 70 80 Q 85 70 95 55 Q 98 40 88 35 Q 78 30 70 40 Z" fill="#3b82f6" />
  </svg>
);

export const Illust_cesd = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Bar chart going down */}
    <rect x="60" y="40" width="25" height="70" fill="#93c5fd" rx="2" />
    <rect x="95" y="55" width="25" height="55" fill="#3b82f6" rx="2" />
    <rect x="130" y="70" width="25" height="40" fill="#3b82f6" rx="2" />
    <rect x="165" y="85" width="25" height="25" fill="#1e40af" rx="2" />
    <rect x="200" y="100" width="25" height="10" fill="#1e40af" rx="2" />
    {/* Down arrow */}
    <path d="M 260 40 L 260 100 L 250 90 M 260 100 L 270 90"
      stroke="#1e40af" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* Person looking down at chart */}
    <circle cx="320" cy="70" r="12" fill="#1e40af" />
    <path d="M 310 82 L 305 120 L 335 120 L 330 82 Z" fill="#1e40af" />
    {/* Head tilted down */}
    <ellipse cx="320" cy="72" rx="11" ry="10" fill="#1e40af" />
    {/* Base line */}
    <rect x="40" y="110" width="190" height="2" fill="#93c5fd" />
  </svg>
);

export const Illust_dass21 = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Three column bars: Depression, Anxiety, Stress */}
    {/* Depression bar - tallest */}
    <rect x="70" y="30" width="35" height="90" fill="#1e40af" rx="3" />
    {/* Anxiety bar - medium */}
    <rect x="130" y="50" width="35" height="70" fill="#3b82f6" rx="3" />
    {/* Stress bar - shorter */}
    <rect x="190" y="70" width="35" height="50" fill="#93c5fd" rx="3" />
    {/* Base line */}
    <rect x="55" y="120" width="185" height="3" fill="#93c5fd" rx="1" />
    {/* Person silhouette on right with hands on head */}
    <circle cx="320" cy="50" r="15" fill="#1e40af" />
    {/* Body */}
    <path d="M 308 65 L 300 120 L 340 120 L 332 65 Z" fill="#1e40af" />
    {/* Arms up to head (stressed) */}
    <path d="M 308 68 L 295 45 L 305 40 L 318 60 Z" fill="#3b82f6" />
    <path d="M 332 68 L 345 45 L 335 40 L 322 60 Z" fill="#3b82f6" />
    {/* Label markers (small dots under bars) */}
    <circle cx="87" cy="130" r="3" fill="#1e40af" />
    <circle cx="147" cy="130" r="3" fill="#3b82f6" />
    <circle cx="207" cy="130" r="3" fill="#93c5fd" />
  </svg>
);

export const Illust_maacl = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Word bubbles - different sizes, representing emotion words */}
    {/* Large circles */}
    <circle cx="90" cy="45" r="25" fill="#1e40af" />
    <circle cx="200" cy="60" r="30" fill="#3b82f6" />
    <circle cx="310" cy="40" r="22" fill="#93c5fd" />
    {/* Medium circles */}
    <circle cx="150" cy="95" r="18" fill="#3b82f6" />
    <circle cx="260" cy="105" r="20" fill="#1e40af" />
    <circle cx="350" cy="95" r="16" fill="#3b82f6" />
    {/* Squares (different shape for variety) */}
    <rect x="45" y="85" width="20" height="20" fill="#93c5fd" rx="3" />
    <rect x="340" y="120" width="16" height="16" fill="#1e40af" rx="2" />
    {/* Small circles */}
    <circle cx="70" cy="120" r="8" fill="#3b82f6" />
    <circle cx="195" cy="125" r="10" fill="#93c5fd" />
    <circle cx="290" cy="130" r="7" fill="#1e40af" />
    {/* Tiny filler dots */}
    <circle cx="30" cy="60" r="5" fill="#93c5fd" />
    <circle cx="370" cy="60" r="6" fill="#93c5fd" />
  </svg>
);

export const Illust_madrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Doctor and patient sitting across from each other */}
    {/* Doctor (left) - sitting */}
    <circle cx="130" cy="55" r="15" fill="#1e40af" />
    <path d="M 118 70 L 110 125 L 150 125 L 142 70 Z" fill="#1e40af" />
    {/* Doctor's arm (gesturing) */}
    <path d="M 142 75 L 165 85 L 162 92 L 140 82 Z" fill="#1e40af" />
    {/* Patient (right) - head down, sitting */}
    <circle cx="280" cy="60" r="15" fill="#3b82f6" />
    {/* Head bowed */}
    <ellipse cx="280" cy="65" rx="14" ry="11" fill="#3b82f6" />
    <path d="M 268 76 L 260 125 L 300 125 L 292 76 Z" fill="#3b82f6" />
    {/* Patient's arms crossed/lap */}
    <path d="M 268 80 L 265 100 L 290 100 L 292 82 Z" fill="#3b82f6" />
    {/* Table/chair between them */}
    <rect x="175" y="105" width="60" height="6" fill="#93c5fd" rx="2" />
    <rect x="180" y="111" width="4" height="20" fill="#93c5fd" />
    <rect x="226" y="111" width="4" height="20" fill="#93c5fd" />
    {/* Rating scale on right */}
    <rect x="345" y="30" width="10" height="90" fill="#93c5fd" rx="3" />
    <rect x="345" y="30" width="10" height="50" fill="#1e40af" rx="3" />
    <circle cx="350" cy="80" r="6" fill="#3b82f6" stroke="#dbeafe" strokeWidth="2" />
  </svg>
);

export const Illust_ymrs = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Explosion / energy burst */}
    <path d="M 260 30
             L 275 50
             L 300 35
             L 295 65
             L 325 70
             L 305 85
             L 320 110
             L 290 105
             L 280 130
             L 265 110
             L 240 120
             L 245 95
             L 220 85
             L 245 75
             L 230 50
             L 255 55
             Z"
      fill="#1e40af" />
    {/* Inner explosion shape */}
    <path d="M 265 55
             L 275 65
             L 290 58
             L 288 75
             L 300 80
             L 285 88
             L 290 100
             L 275 95
             L 270 108
             L 262 95
             L 248 100
             L 252 88
             L 238 80
             L 252 75
             L 245 62
             L 258 65
             Z"
      fill="#3b82f6" />
    {/* Rising arrow */}
    <path d="M 100 110 L 150 50 L 160 50 L 110 110 Z" fill="#3b82f6" />
    <path d="M 150 40 L 150 60 L 130 55 L 150 50" fill="#1e40af" />
    {/* Spark lines */}
    <path d="M 330 40 L 355 25" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <path d="M 340 80 L 370 70" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <path d="M 325 115 L 350 125" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <circle cx="360" cy="30" r="3" fill="#93c5fd" />
    <circle cx="370" cy="95" r="3" fill="#93c5fd" />
  </svg>
);

export const Illust_stai = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    {/* Two overlapping silhouettes - State anxiety (solid) and Trait anxiety (outline) */}
    {/* Back figure - trait anxiety (lighter/outline style) */}
    <circle cx="240" cy="55" r="25" fill="#93c5fd" />
    <path d="M 220 80 L 210 140 L 270 140 L 260 80 Z" fill="#93c5fd" />
    {/* Front figure - state anxiety (darker, offset) */}
    <circle cx="280" cy="60" r="25" fill="#1e40af" />
    <path d="M 262 85 L 255 140 L 310 140 L 303 85 Z" fill="#1e40af" />
    {/* Dividing dashed line between them (vertical) */}
    <line x1="255" y1="25" x2="255" y2="140" stroke="#dbeafe" strokeWidth="2" strokeDasharray="6,5" />
    {/* Worry/Anxiety indicators - small circles around heads */}
    <circle cx="210" cy="35" r="4" fill="#3b82f6" />
    <circle cx="330" cy="40" r="4" fill="#3b82f6" />
    <circle cx="200" cy="75" r="3" fill="#93c5fd" />
    <circle cx="340" cy="80" r="3" fill="#93c5fd" />
    {/* Horizontal dashed line representing the boundary */}
    <line x1="180" y1="145" x2="380" y2="145" stroke="#3b82f6" strokeWidth="1" strokeDasharray="4,4" />
  </svg>
);
