import React from 'react';

export const Illust_parentchild = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* Adult holding child's hand */}
    {/* Adult body */}
    <path d="M 120 55 L 110 140 L 150 140 L 140 55 Z" fill="#1e40af" />
    {/* Adult head */}
    <circle cx="130" cy="40" r="18" fill="#1e40af" />
    {/* Adult arm extended down */}
    <path d="M 140 60 L 155 95 L 162 93 L 148 62 Z" fill="#1e40af" />
    {/* Child body */}
    <path d="M 190 85 L 185 135 L 215 135 L 210 85 Z" fill="#3b82f6" />
    {/* Child head */}
    <circle cx="200" cy="70" r="15" fill="#3b82f6" />
    {/* Child arm up holding hand */}
    <path d="M 190 88 L 170 95 L 173 102 L 195 95 Z" fill="#3b82f6" />
    {/* Hand connection point */}
    <circle cx="163" cy="95" r="6" fill="#1e40af" />
    <circle cx="173" cy="97" r="5" fill="#3b82f6" />
    {/* Heart shape */}
    <path d="M 290 50
             Q 280 38 265 42
             Q 252 46 255 62
             Q 258 80 290 100
             Q 322 80 325 62
             Q 328 46 315 42
             Q 300 38 290 50 Z"
      fill="#93c5fd" />
    <path d="M 290 55
             Q 283 48 273 50
             Q 265 53 267 62
             Q 269 73 290 88
             Q 311 73 313 62
             Q 315 53 307 50
             Q 297 48 290 55 Z"
      fill="#3b82f6" />
    {/* Ground */}
    <rect x="100" y="138" width="130" height="4" fill="#93c5fd" rx="2" />
  </svg>
);

export const Illust_parentingstyle = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* Four parenting styles - four parent-child pairs in different poses */}
    {/* Pair 1 - Authoritative (nurturing, supportive) - parent leaning in */}
    {/* Parent 1 */}
    <circle cx="55" cy="50" r="10" fill="#1e40af" />
    <path d="M 48 60 L 44 100 L 62 100 L 58 60 Z" fill="#1e40af" />
    {/* Arm around child */}
    <path d="M 58 62 L 70 75 L 73 72 L 62 60 Z" fill="#1e40af" />
    {/* Child 1 */}
    <circle cx="75" cy="70" r="8" fill="#3b82f6" />
    <path d="M 70 78 L 68 100 L 82 100 L 80 78 Z" fill="#3b82f6" />

    {/* Pair 2 - Authoritarian (strict, standing over) - parent tall, rigid */}
    {/* Parent 2 */}
    <circle cx="130" cy="40" r="10" fill="#1e40af" />
    <path d="M 122 50 L 118 110 L 138 110 L 134 50 Z" fill="#1e40af" />
    {/* Finger pointing */}
    <path d="M 138 55 L 148 60 L 146 64 L 137 60 Z" fill="#1e40af" />
    {/* Child 2 - small, huddled */}
    <circle cx="150" cy="80" r="7" fill="#3b82f6" />
    <path d="M 145 87 L 143 105 L 157 105 L 155 87 Z" fill="#3b82f6" />

    {/* Pair 3 - Permissive (indulgent, child on lap) - relaxed parent */}
    {/* Parent 3 - sitting */}
    <circle cx="215" cy="55" r="10" fill="#1e40af" />
    <path d="M 205 65 L 200 110 L 240 110 L 235 65 Z" fill="#1e40af" />
    {/* Arms open */}
    <path d="M 205 68 L 195 85 L 200 88 L 210 73 Z" fill="#1e40af" />
    <path d="M 235 68 L 245 85 L 240 88 L 230 73 Z" fill="#1e40af" />
    {/* Child 3 - on top/front */}
    <circle cx="220" cy="80" r="8" fill="#93c5fd" />
    <path d="M 215 88 L 212 105 L 228 105 L 225 88 Z" fill="#93c5fd" />

    {/* Pair 4 - Neglectful (distant, turned away) - parent facing away */}
    {/* Parent 4 - back turned */}
    <circle cx="310" cy="50" r="10" fill="#93c5fd" />
    <path d="M 300 60 L 297 105 L 320 105 L 317 60 Z" fill="#93c5fd" />
    {/* Child 4 - far away */}
    <circle cx="355" cy="85" r="7" fill="#3b82f6" />
    <path d="M 350 92 L 348 110 L 362 110 L 360 92 Z" fill="#3b82f6" />
    {/* Distance indicator */}
    <line x1="325" y1="85" x2="345" y2="90" stroke="#93c5fd" strokeWidth="2" strokeDasharray="3,3" />

    {/* Ground line */}
    <rect x="35" y="138" width="330" height="4" fill="#93c5fd" rx="2" />
  </svg>
);

export const Illust_fad = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* House shape */}
    {/* Roof */}
    <path d="M 130 55 L 200 15 L 270 55 Z" fill="#1e40af" />
    {/* House body */}
    <rect x="140" y="55" width="120" height="75" fill="#3b82f6" />
    {/* Door */}
    <rect x="185" y="85" width="30" height="45" fill="#1e40af" rx="2" />
    <circle cx="208" cy="108" r="2" fill="#93c5fd" />
    {/* Window - left */}
    <rect x="155" y="70" width="20" height="20" fill="#93c5fd" rx="1" />
    <line x1="165" y1="70" x2="165" y2="90" stroke="#3b82f6" strokeWidth="1.5" />
    <line x1="155" y1="80" x2="175" y2="80" stroke="#3b82f6" strokeWidth="1.5" />
    {/* Window - right */}
    <rect x="225" y="70" width="20" height="20" fill="#93c5fd" rx="1" />
    <line x1="235" y1="70" x2="235" y2="90" stroke="#3b82f6" strokeWidth="1.5" />
    <line x1="225" y1="80" x2="245" y2="80" stroke="#3b82f6" strokeWidth="1.5" />
    {/* Gears / cogs - representing family functioning */}
    {/* Large gear */}
    <circle cx="310" cy="70" r="20" fill="#1e40af" />
    <circle cx="310" cy="70" r="12" fill="#bfdbfe" />
    <circle cx="310" cy="70" r="5" fill="#1e40af" />
    {/* Gear teeth */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <rect key={angle} x="308" y="48" width="4" height="6" fill="#1e40af"
        transform={`rotate(${angle} 310 70)`} />
    ))}
    {/* Smaller gear - interlocking */}
    <circle cx="345" cy="100" r="12" fill="#3b82f6" />
    <circle cx="345" cy="100" r="7" fill="#bfdbfe" />
    <circle cx="345" cy="100" r="3" fill="#3b82f6" />
    {/* Small gear teeth */}
    {[0, 60, 120, 180, 240, 300].map((angle) => (
      <rect key={angle} x="343" y="87" width="3" height="4" fill="#3b82f6"
        transform={`rotate(${angle} 345 100)`} />
    ))}
    {/* Tiny gear on other side */}
    <circle cx="60" cy="50" r="10" fill="#93c5fd" />
    <circle cx="60" cy="50" r="5" fill="#bfdbfe" />
    {[0, 90, 180, 270].map((angle) => (
      <rect key={angle} x="59" y="39" width="2.5" height="3" fill="#93c5fd"
        transform={`rotate(${angle} 60 50)`} />
    ))}
    {/* Ground */}
    <rect x="130" y="138" width="140" height="4" fill="#93c5fd" rx="2" />
  </svg>
);

export const Illust_sei = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* Confident child silhouette */}
    <circle cx="150" cy="55" r="18" fill="#1e40af" />
    {/* Child body - confident stance (chest out) */}
    <path d="M 135 72 L 128 130 L 145 130 L 148 85 L 152 85 L 155 130 L 172 130 L 165 72 Z"
      fill="#1e40af" />
    {/* Arms on hips / confident pose */}
    <path d="M 135 75 L 120 90 L 125 95 L 140 82 Z" fill="#3b82f6" />
    <path d="M 165 75 L 180 90 L 175 95 L 160 82 Z" fill="#3b82f6" />
    {/* Glowing heart */}
    {/* Outer glow rings */}
    <circle cx="290" cy="70" r="35" fill="none" stroke="#93c5fd" strokeWidth="2" opacity="0.5" />
    <circle cx="290" cy="70" r="28" fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.6" />
    {/* Heart shape */}
    <path d="M 290 55
             Q 280 45 268 48
             Q 258 52 260 65
             Q 262 78 290 95
             Q 318 78 320 65
             Q 322 52 312 48
             Q 300 45 290 55 Z"
      fill="#3b82f6" />
    {/* Inner heart shine */}
    <path d="M 290 60
             Q 284 54 276 56
             Q 270 58 272 66
             Q 273 73 290 85
             Q 307 73 308 66
             Q 310 58 304 56
             Q 296 54 290 60 Z"
      fill="#93c5fd" />
    {/* Rays of confidence */}
    <line x1="290" y1="20" x2="290" y2="28" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="255" y1="35" x2="262" y2="41" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="325" y1="35" x2="318" y2="41" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="240" y1="70" x2="248" y2="70" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="340" y1="70" x2="332" y2="70" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="255" y1="105" x2="262" y2="99" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    <line x1="325" y1="105" x2="318" y2="99" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    {/* Ground */}
    <rect x="120" y="138" width="70" height="4" fill="#93c5fd" rx="2" />
  </svg>
);

export const Illust_ippa = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#bfdbfe" />
    {/* Adolescent in center */}
    <circle cx="200" cy="70" r="16" fill="#1e40af" />
    {/* Teen body */}
    <path d="M 187 85 L 180 130 L 220 130 L 213 85 Z" fill="#1e40af" />
    {/* Arms */}
    <path d="M 187 88 L 175 100 L 178 105 L 190 95 Z" fill="#3b82f6" />
    <path d="M 213 88 L 225 100 L 222 105 L 210 95 Z" fill="#3b82f6" />
    {/* Protective arc above - parent attachment */}
    <path d="M 130 80 Q 200 10 270 80"
      stroke="#3b82f6" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Inner arc */}
    <path d="M 145 80 Q 200 25 255 80"
      stroke="#93c5fd" strokeWidth="3" fill="none" strokeLinecap="round" />
    {/* Parent figure left */}
    <circle cx="100" cy="75" r="10" fill="#3b82f6" />
    <path d="M 92 85 L 88 120 L 108 120 L 104 85 Z" fill="#3b82f6" />
    {/* Parent figure right */}
    <circle cx="300" cy="75" r="10" fill="#3b82f6" />
    <path d="M 292 85 L 288 120 L 308 120 L 304 85 Z" fill="#3b82f6" />
    {/* Bonding lines from parents to teen */}
    <path d="M 110 80 Q 145 75 184 72" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="4,3" />
    <path d="M 290 80 Q 255 75 216 72" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="4,3" />
    {/* Peer connection - bottom right area */}
    <circle cx="345" cy="100" r="8" fill="#93c5fd" />
    <path d="M 340 108 L 338 125 L 352 125 L 350 108 Z" fill="#93c5fd" />
    {/* Peer bond line */}
    <path d="M 220 100 Q 280 105 337 108" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="3,3" />
    {/* Ground */}
    <rect x="75" y="138" width="260" height="4" fill="#93c5fd" rx="2" />
  </svg>
);
