import React from 'react';

// 配色系统
const BG_LIGHT = '#e6f0ff';
const BG_MID = '#cfe0ff';
const PRIMARY = '#3b82f6';
const DARK = '#1e40af';
const LIGHT = '#93c5fd';
const PALE = '#dbeafe';
const SECONDARY = '#f59e0b';
const SKIN = '#fcd9c4';

const baseSvgProps = {
  viewBox: '0 0 400 150',
  width: '100%',
  height: '100%',
  preserveAspectRatio: 'xMidYMid slice',
  xmlns: 'http://www.w3.org/2000/svg',
};

// 渐变定义辅助（每个组件独立 id 前缀）
const defs = (id: string) => (
  <defs>
    <linearGradient id={`${id}-bg`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor={BG_LIGHT} />
      <stop offset="100%" stopColor={BG_MID} />
    </linearGradient>
  </defs>
);

/*
 * 1. BRMS — Bech-Rafaelsen躁狂量表：能量爆发+星芒+兴奋姿态的人
 */
export const Illust_brms = () => (
  <svg {...baseSvgProps}>
    {defs('brms')}
    <rect width="400" height="150" fill="url(#brms-bg)" />

    {/* 远景装饰圆 */}
    <circle cx="60" cy="30" r="18" fill={PALE} />
    <circle cx="350" cy="120" r="25" fill={PALE} />
    <circle cx="370" cy="40" r="10" fill={LIGHT} opacity="0.6" />

    {/* 中景：星芒爆炸效果 */}
    <g transform="translate(200, 75)">
      {/* 外层爆炸光晕 */}
      <circle cx="0" cy="0" r="50" fill={LIGHT} opacity="0.4" />
      <circle cx="0" cy="0" r="38" fill={PRIMARY} opacity="0.5" />

      {/* 星芒射线 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const len = i % 2 === 0 ? 55 : 40;
        const x2 = Math.cos(angle) * len;
        const y2 = Math.sin(angle) * len;
        return (
          <line
            key={i}
            x1={Math.cos(angle) * 25}
            y1={Math.sin(angle) * 25}
            x2={x2}
            y2={y2}
            stroke={PRIMARY}
            strokeWidth={i % 2 === 0 ? 4 : 2.5}
            strokeLinecap="round"
          />
        );
      })}

      {/* 中心能量球 */}
      <circle cx="0" cy="0" r="22" fill={DARK} />
      <circle cx="-5" cy="-5" r="8" fill={PRIMARY} opacity="0.6" />
    </g>

    {/* 前景左侧：兴奋姿态的小人 */}
    <g transform="translate(75, 45)">
      {/* 头 */}
      <circle cx="20" cy="18" r="14" fill={SKIN} />
      {/* 头发 */}
      <path
        d="M8,12 Q10,0 20,2 Q30,0 32,12 Q28,8 20,10 Q12,8 8,12 Z"
        fill={DARK}
      />
      {/* 身体（张开双臂，兴奋）*/}
      <path
        d="M20,32 L20,70"
        stroke={PRIMARY}
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* 左臂举起 */}
      <path
        d="M20,42 L0,22"
        stroke={PRIMARY}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* 右臂举起（更高）*/}
      <path
        d="M20,40 L42,15"
        stroke={PRIMARY}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* 腿 */}
      <path
        d="M20,70 L8,100"
        stroke={DARK}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M20,70 L32,100"
        stroke={DARK}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </g>

    {/* 前景右侧：小星芒装饰 */}
    <g transform="translate(320, 50)">
      <polygon
        points="0,-12 3,-4 12,-3 5,3 7,12 0,7 -7,12 -5,3 -12,-3 -3,-4"
        fill={PRIMARY}
      />
    </g>
    <g transform="translate(355, 90)">
      <polygon
        points="0,-8 2,-3 8,-2 3,2 5,8 0,4 -5,8 -3,2 -8,-2 -2,-3"
        fill={LIGHT}
      />
    </g>

    {/* 前景底部装饰小星 */}
    <circle cx="120" cy="130" r="3" fill={PRIMARY} opacity="0.7" />
    <circle cx="280" cy="125" r="2" fill={DARK} opacity="0.5" />
  </svg>
);

/*
 * 2. SAPS — 阳性症状量表：破碎的几何体+发散碎片
 */
export const Illust_saps = () => (
  <svg {...baseSvgProps}>
    {defs('saps')}
    <rect width="400" height="150" fill="url(#saps-bg)" />

    {/* 远景装饰 */}
    <circle cx="50" cy="120" r="30" fill={PALE} />
    <circle cx="360" cy="25" r="20" fill={PALE} />
    <circle cx="80" cy="30" r="8" fill={LIGHT} opacity="0.5" />

    {/* 中景：中心破碎核心 */}
    <g transform="translate(200, 75)">
      {/* 光晕 */}
      <circle cx="0" cy="0" r="35" fill={LIGHT} opacity="0.3" />

      {/* 中心碎片（主块）*/}
      <polygon points="-15,-18 10,-22 18,5 -5,18 -20,0" fill={DARK} />
      <polygon points="5,-15 20,-10 15,8 0,5" fill={PRIMARY} />

      {/* 向外发散的碎片 */}
      <polygon points="-45,-30 -30,-25 -35,-10" fill={PRIMARY} opacity="0.8" />
      <polygon points="-50,5 -35,0 -38,15" fill={LIGHT} />
      <rect x="-55" y="20" width="14" height="10" rx="1" transform="rotate(-15 -48 25)" fill={DARK} opacity="0.7" />

      <polygon points="40,-35 55,-25 48,-10" fill={PRIMARY} />
      <rect x="45" y="5" width="12" height="12" rx="1" transform="rotate(20 51 11)" fill={DARK} />
      <polygon points="50,25 65,20 60,35" fill={LIGHT} />

      <polygon points="-10,-55 5,-50 0,-35" fill={DARK} opacity="0.8" />
      <circle cx="-5" cy="-50" r="3" fill={PRIMARY} />
      <polygon points="10,-55 25,-50 18,-38" fill={LIGHT} />

      <polygon points="-30,45 -15,40 -20,55" fill={PRIMARY} opacity="0.7" />
      <polygon points="20,45 35,50 25,60" fill={DARK} opacity="0.6" />
      <circle cx="0" cy="55" r="4" fill={LIGHT} />

      {/* 更小的碎片点缀 */}
      <circle cx="-65" cy="-15" r="3" fill={PRIMARY} />
      <circle cx="65" cy="-10" r="2.5" fill={DARK} />
      <rect x="-70" y="35" width="6" height="6" rx="1" fill={LIGHT} />
      <rect x="68" y="40" width="5" height="5" fill={PRIMARY} opacity="0.6" />
    </g>

    {/* 前景装饰 */}
    <polygon points="30,60 38,58 36,66 28,68" fill={DARK} opacity="0.5" />
    <polygon points="370,100 380,98 378,108 368,110" fill={PRIMARY} opacity="0.5" />
  </svg>
);

/*
 * 3. YBOCS — 耶鲁布朗强迫量表：重复循环的圆环+手+检查标记
 */
export const Illust_ybocs = () => (
  <svg {...baseSvgProps}>
    {defs('ybocs')}
    <rect width="400" height="150" fill="url(#ybocs-bg)" />

    {/* 远景装饰 */}
    <circle cx="50" cy="40" r="22" fill={PALE} />
    <circle cx="360" cy="110" r="28" fill={PALE} />
    <circle cx="340" cy="30" r="8" fill={LIGHT} opacity="0.5" />

    {/* 中景左侧：多层同心圆环（循环）*/}
    <g transform="translate(140, 75)">
      {/* 最大圆环 */}
      <circle
        cx="0"
        cy="0"
        r="55"
        fill="none"
        stroke={LIGHT}
        strokeWidth="3"
        strokeDasharray="4 6"
        opacity="0.7"
      />
      {/* 中圆环 */}
      <circle
        cx="0"
        cy="0"
        r="42"
        fill="none"
        stroke={PRIMARY}
        strokeWidth="4"
      />
      {/* 内圆环（带箭头缺口的循环感）*/}
      <path
        d="M-28,-20 A35,35 0 1,1 -20,28"
        fill="none"
        stroke={DARK}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* 箭头 */}
      <polygon points="-28,20 -18,28 -24,34" fill={DARK} />

      {/* 中心检查标记 */}
      <circle cx="0" cy="0" r="18" fill={DARK} />
      <path
        d="M-7,1 L-1,7 L8,-6"
        stroke={PALE}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    {/* 中景右侧：手（检查/反复确认）*/}
    <g transform="translate(280, 55)">
      {/* 手腕 */}
      <rect x="15" y="60" width="20" height="30" rx="4" fill={PRIMARY} />
      {/* 手掌 */}
      <path
        d="M10,30 Q5,50 10,62 L15,62 L15,35 Q15,28 20,28 Q25,28 25,35 L25,60 L30,60 L30,38 Q30,32 35,32 Q40,32 40,38 L40,58 L45,58 L45,45 Q45,40 50,40 Q55,40 55,48 Q58,55 55,62 Q50,70 40,72 L20,72 Q10,70 10,60 Z"
        fill={SKIN}
        stroke={DARK}
        strokeWidth="1.5"
      />
      {/* 手指上的检查点 */}
      <circle cx="20" cy="30" r="2" fill={DARK} />
      <circle cx="30" cy="33" r="2" fill={DARK} />
    </g>

    {/* 前景：小的循环标记 */}
    <g transform="translate(60, 100)">
      <circle cx="0" cy="0" r="10" fill="none" stroke={DARK} strokeWidth="2" />
      <path d="M-6,-5 A8,8 0 1,0 6,5" fill="none" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" />
    </g>
    <circle cx="340" cy="130" r="3" fill={PRIMARY} />
    <circle cx="355" cy="125" r="2" fill={DARK} />
  </svg>
);

/*
 * 4. PANSS — 阳性与阴性症状量表：左右两个半脑+阴阳对比
 */
export const Illust_panss = () => (
  <svg {...baseSvgProps}>
    {defs('panss')}
    <rect width="400" height="150" fill="url(#panss-bg)" />

    {/* 远景装饰 */}
    <circle cx="45" cy="30" r="18" fill={PALE} />
    <circle cx="360" cy="120" r="22" fill={PALE} />
    <circle cx="80" cy="125" r="6" fill={LIGHT} opacity="0.6" />

    {/* 中景：大脑整体（左右对比）*/}
    <g transform="translate(100, 25)">
      {/* 左半脑（阳性：亮、碎片飞散）- 完整路径左半 */}
      <defs>
        <clipPath id="panss-left">
          <rect x="0" y="0" width="100" height="110" />
        </clipPath>
        <clipPath id="panss-right">
          <rect x="100" y="0" width="100" height="110" />
        </clipPath>
      </defs>

      {/* 完整大脑形状（作为参考路径）*/}
      <g clipPath="url(#panss-left)">
        <path
          d="M100,100 C60,100 50,65 70,45 C65,20 105,10 125,25 C135,10 175,15 180,40 C205,50 200,95 165,100 C155,110 120,110 100,100 Z"
          fill={PRIMARY}
        />
        {/* 脑沟回（左脑 - 活跃）*/}
        <path
          d="M75,50 Q95,40 115,50"
          stroke={PALE}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M70,70 Q95,60 120,70"
          stroke={PALE}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M100,35 Q125,30 140,42"
          stroke={PALE}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </g>

      <g clipPath="url(#panss-right)">
        <path
          d="M100,100 C60,100 50,65 70,45 C65,20 105,10 125,25 C135,10 175,15 180,40 C205,50 200,95 165,100 C155,110 120,110 100,100 Z"
          fill={DARK}
          opacity="0.4"
        />
        {/* 右脑（阴性）- 扁平空洞 */}
        <line
          x1="120"
          y1="50"
          x2="180"
          y2="50"
          stroke={PALE}
          strokeWidth="2"
          strokeDasharray="4 4"
          opacity="0.5"
        />
        <line
          x1="125"
          y1="70"
          x2="175"
          y2="70"
          stroke={PALE}
          strokeWidth="2"
          strokeDasharray="4 4"
          opacity="0.5"
        />
        {/* 缺失的拼图块空缺 */}
        <rect x="145" y="55" width="22" height="22" rx="2" fill={BG_MID} opacity="0.6" />
      </g>

      {/* 中间分割线 */}
      <line
        x1="100"
        y1="15"
        x2="100"
        y2="105"
        stroke={DARK}
        strokeWidth="2"
        strokeDasharray="3 3"
      />
    </g>

    {/* 左脑飞散碎片（阳性）*/}
    <polygon points="50,30 65,25 60,40" fill={PRIMARY} />
    <polygon points="30,50 45,55 38,68" fill={LIGHT} />
    <circle cx="40" cy="80" r="4" fill={PRIMARY} opacity="0.7" />
    <rect x="20" y="40" width="8" height="8" rx="1" fill={DARK} opacity="0.6" />

    {/* 右侧（阴性）：空旷、少量点 */}
    <circle cx="340" cy="50" r="3" fill={LIGHT} opacity="0.5" />
    <circle cx="360" cy="80" r="2" fill={LIGHT} opacity="0.4" />
    <circle cx="320" cy="100" r="2.5" fill={LIGHT} opacity="0.3" />

    {/* 标签指示 */}
    <g transform="translate(40, 115)">
      <circle cx="0" cy="0" r="5" fill={PRIMARY} />
      <text x="10" y="4" fontSize="10" fill={DARK} fontWeight="600">阳性</text>
    </g>
    <g transform="translate(320, 115)">
      <circle cx="0" cy="0" r="5" fill={DARK} opacity="0.4" />
      <text x="10" y="4" fontSize="10" fill={DARK} fontWeight="600">阴性</text>
    </g>
  </svg>
);

/*
 * 5. PANSS_SR — PANSS自评版：双半脑 + 对话气泡/笔
 */
export const Illust_panss_sr = () => (
  <svg {...baseSvgProps}>
    {defs('pansssr')}
    <rect width="400" height="150" fill="url(#pansssr-bg)" />

    {/* 远景装饰 */}
    <circle cx="50" cy="125" r="25" fill={PALE} />
    <circle cx="370" cy="25" r="18" fill={PALE} />
    <circle cx="60" cy="30" r="6" fill={LIGHT} opacity="0.5" />

    {/* 中景：小型双半脑 */}
    <g transform="translate(110, 35)">
      <defs>
        <clipPath id="pssr-left">
          <rect x="0" y="0" width="80" height="90" />
        </clipPath>
        <clipPath id="pssr-right">
          <rect x="80" y="0" width="80" height="90" />
        </clipPath>
      </defs>
      <g clipPath="url(#pssr-left)">
        <path
          d="M80,80 C48,80 40,52 56,36 C52,16 84,8 100,20 C108,8 140,12 144,32 C164,40 160,76 132,80 C124,88 96,88 80,80 Z"
          fill={PRIMARY}
        />
        <path d="M60,42 Q80,34 96,42" stroke={PALE} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
      <g clipPath="url(#pssr-right)">
        <path
          d="M80,80 C48,80 40,52 56,36 C52,16 84,8 100,20 C108,8 140,12 144,32 C164,40 160,76 132,80 C124,88 96,88 80,80 Z"
          fill={DARK}
          opacity="0.4"
        />
      </g>
      <line x1="80" y1="12" x2="80" y2="84" stroke={DARK} strokeWidth="1.5" strokeDasharray="2 3" />
    </g>

    {/* 右侧：对话气泡（自评）*/}
    <g transform="translate(230, 35)">
      {/* 气泡主体 */}
      <rect x="0" y="0" width="130" height="65" rx="10" fill={DARK} />
      {/* 气泡尾巴 */}
      <polygon points="15,65 25,65 10,80" fill={DARK} />
      {/* 气泡内文字行 */}
      <rect x="15" y="15" width="80" height="5" rx="2" fill={PALE} />
      <rect x="15" y="28" width="100" height="5" rx="2" fill={PRIMARY} opacity="0.7" />
      <rect x="15" y="41" width="60" height="5" rx="2" fill={PRIMARY} opacity="0.5" />
      {/* 勾选图标 */}
      <circle cx="108" cy="15" r="9" fill={PRIMARY} />
      <path
        d="M104,14 L107,17 L113,11"
        stroke={PALE}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    {/* 前景：笔的元素（自评 = 自己填写）*/}
    <g transform="translate(290, 105)">
      {/* 笔身 */}
      <rect x="0" y="0" width="60" height="10" rx="3" fill={PRIMARY} />
      {/* 笔尖 */}
      <polygon points="60,0 72,5 60,10" fill={DARK} />
      {/* 笔夹 */}
      <rect x="15" y="-3" width="18" height="3" rx="1" fill={LIGHT} />
    </g>

    {/* 装饰 */}
    <circle cx="50" cy="80" r="4" fill={LIGHT} />
    <polygon points="350,90 356,88 354,96 348,98" fill={PRIMARY} opacity="0.6" />
  </svg>
);

/*
 * 6. BPRS — 简明精神病评定量表：多个症状图标+网格排列
 */
export const Illust_bprs = () => (
  <svg {...baseSvgProps}>
    {defs('bprs')}
    <rect width="400" height="150" fill="url(#bprs-bg)" />

    {/* 远景装饰 */}
    <circle cx="40" cy="30" r="20" fill={PALE} />
    <circle cx="370" cy="125" r="22" fill={PALE} />
    <circle cx="345" cy="25" r="7" fill={LIGHT} opacity="0.5" />

    {/* 中景：2x3 网格的症状小卡片 */}
    <g transform="translate(70, 22)">
      {/* 卡片背景 */}
      {[0, 1, 2].map((col) =>
        [0, 1].map((row) => (
          <rect
            key={`${col}-${row}`}
            x={col * 90}
            y={row * 55}
            width="75"
            height="45"
            rx="6"
            fill="white"
            stroke={LIGHT}
            strokeWidth="1.5"
          />
        )),
      )}

      {/* 卡片1：大脑图标（思维障碍）*/}
      <g transform="translate(28, 8)">
        <path
          d="M12,32 C2,32 -1,18 6,10 C4,2 18,0 24,6 C27,0 40,2 41,14 C49,18 47,32 38,33 C34,38 20,38 12,32 Z"
          fill={PRIMARY}
        />
        <path d="M8,18 Q18,13 28,18" stroke={PALE} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>

      {/* 卡片2：情绪波动（波浪）*/}
      <g transform="translate(97, 15)">
        <path
          d="M0,20 Q15,5 30,20 T60,20"
          stroke={DARK}
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M0,28 Q15,15 30,28 T60,28"
          stroke={PRIMARY}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </g>

      {/* 卡片3：闪电（激越）*/}
      <g transform="translate(195, 8)">
        <polygon
          points="18,2 28,2 20,14 28,14 15,36 20,22 13,22"
          fill={DARK}
        />
        <circle cx="36" cy="10" r="3" fill={LIGHT} />
        <circle cx="4" cy="30" r="2.5" fill={PRIMARY} opacity="0.6" />
      </g>

      {/* 卡片4：眼睛（幻觉）*/}
      <g transform="translate(22, 68)">
        <path
          d="M0,15 Q19,0 38,15 Q19,30 0,15 Z"
          fill={PRIMARY}
        />
        <circle cx="19" cy="15" r="6" fill={DARK} />
        <circle cx="21" cy="13" r="2" fill="white" />
      </g>

      {/* 卡片5：耳朵（幻听）*/}
      <g transform="translate(105, 62)">
        <path
          d="M15,0 C5,0 -2,12 5,28 C8,34 15,36 18,30 C20,24 22,20 20,15 C18,10 20,5 15,0 Z"
          fill={DARK}
        />
        <path
          d="M22,8 Q35,12 35,20 Q35,28 22,30"
          fill="none"
          stroke={PRIMARY}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* 卡片6：勾选框（评估）*/}
      <g transform="translate(183, 65)">
        <rect x="0" y="0" width="22" height="22" rx="3" fill={DARK} />
        <path
          d="M4,10 L9,16 L18,6"
          stroke={PALE}
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="30" y="4" width="35" height="4" rx="2" fill={LIGHT} />
        <rect x="30" y="12" width="25" height="4" rx="2" fill={PRIMARY} opacity="0.5" />
      </g>
    </g>

    {/* 前景装饰 */}
    <circle cx="30" cy="100" r="3" fill={PRIMARY} opacity="0.7" />
    <circle cx="380" cy="70" r="4" fill={LIGHT} />
  </svg>
);

/*
 * 7. SANS — 阴性症状评定量表：空旷的头部轮廓+缺失的拼图
 */
export const Illust_sans = () => (
  <svg {...baseSvgProps}>
    {defs('sans')}
    <rect width="400" height="150" fill="url(#sans-bg)" />

    {/* 远景装饰 */}
    <circle cx="45" cy="35" r="20" fill={PALE} />
    <circle cx="360" cy="120" r="25" fill={PALE} />
    <circle cx="80" cy="130" r="6" fill={LIGHT} opacity="0.4" />

    {/* 中景：头部侧面轮廓（空旷、空心）*/}
    <g transform="translate(90, 15)">
      {/* 头部轮廓（侧面）*/}
      <path
        d="M40,15 C20,15 5,35 8,60 C10,75 20,85 35,90 L35,110 L60,110 L60,95 C75,98 85,88 88,75 C92,60 90,40 78,25 C72,15 58,12 40,15 Z"
        fill="none"
        stroke={DARK}
        strokeWidth="3"
        strokeDasharray="5 4"
      />

      {/* 里面的拼图格子（大部分空缺）*/}
      <g opacity="0.4">
        {/* 存在的拼图片段（少）*/}
        <rect x="25" y="35" width="18" height="18" rx="2" fill={LIGHT} />
        <rect x="55" y="35" width="18" height="18" rx="2" fill={PRIMARY} />
        <rect x="40" y="60" width="18" height="18" rx="2" fill={LIGHT} />
      </g>

      {/* 缺失的拼图（空位轮廓）*/}
      <rect
        x="43"
        y="33"
        width="18"
        height="18"
        rx="2"
        fill="none"
        stroke={DARK}
        strokeWidth="1.5"
        strokeDasharray="2 2"
        opacity="0.5"
      />
      <rect
        x="25"
        y="58"
        width="18"
        height="18"
        rx="2"
        fill="none"
        stroke={DARK}
        strokeWidth="1.5"
        strokeDasharray="2 2"
        opacity="0.5"
      />
      <rect
        x="62"
        y="58"
        width="18"
        height="18"
        rx="2"
        fill="none"
        stroke={DARK}
        strokeWidth="1.5"
        strokeDasharray="2 2"
        opacity="0.5"
      />

      {/* 鼻子侧面轮廓暗示 */}
      <path
        d="M88,55 Q95,58 90,70"
        fill="none"
        stroke={DARK}
        strokeWidth="2"
        opacity="0.3"
      />
    </g>

    {/* 右侧：掉落的拼图块（缺失的部分）*/}
    <g transform="translate(240, 45)">
      <rect x="0" y="0" width="28" height="28" rx="3" fill={PRIMARY} />
      {/* 拼图凸扣 */}
      <circle cx="14" cy="0" r="5" fill={PRIMARY} />
      <rect x="-5" y="10" width="10" height="8" rx="2" fill={PRIMARY} />
      <rect x="23" y="10" width="10" height="8" rx="2" fill={PRIMARY} />
    </g>

    <g transform="translate(300, 80)">
      <rect x="0" y="0" width="22" height="22" rx="2" fill={DARK} opacity="0.7" />
      <circle cx="11" cy="22" r="4" fill={DARK} opacity="0.7" />
    </g>

    <g transform="translate(340, 50)">
      <rect x="0" y="0" width="16" height="16" rx="2" fill={LIGHT} />
    </g>

    {/* 底部：空旷感装饰 */}
    <line x1="220" y1="130" x2="380" y2="130" stroke={LIGHT} strokeWidth="1" strokeDasharray="4 6" opacity="0.5" />
    <circle cx="260" cy="125" r="2" fill={LIGHT} opacity="0.6" />
  </svg>
);

/*
 * 8. MMPI2 — 明尼苏达多相人格测验：复杂的人格图谱+多条波形
 */
export const Illust_mmpi2 = () => (
  <svg {...baseSvgProps}>
    {defs('mmpi2')}
    <rect width="400" height="150" fill="url(#mmpi2-bg)" />

    {/* 远景装饰 */}
    <circle cx="40" cy="25" r="18" fill={PALE} />
    <circle cx="370" cy="130" r="22" fill={PALE} />
    <circle cx="350" cy="20" r="6" fill={LIGHT} opacity="0.5" />

    {/* 中景：网格背景 */}
    <g transform="translate(30, 20)" opacity="0.3">
      {Array.from({ length: 7 }).map((_, i) => (
        <line
          key={`v${i}`}
          x1={i * 50}
          y1="0"
          x2={i * 50}
          y2="110"
          stroke={LIGHT}
          strokeWidth="1"
        />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <line
          key={`h${i}`}
          x1="0"
          y1={i * 27 + 5}
          x2="340"
          y2={i * 27 + 5}
          stroke={LIGHT}
          strokeWidth="1"
        />
      ))}
    </g>

    {/* 波形1（深蓝 - 高位）*/}
    <path
      d="M30,95 Q60,40 90,60 T150,50 T210,30 T270,55 T340,40"
      stroke={DARK}
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
    />
    {/* 波形2（中蓝）*/}
    <path
      d="M30,80 Q60,70 90,85 T150,75 T210,60 T270,80 T340,65"
      stroke={PRIMARY}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
    />
    {/* 波形3（浅蓝）*/}
    <path
      d="M30,60 Q60,50 90,70 T150,60 T210,85 T270,70 T340,85"
      stroke={LIGHT}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      opacity="0.8"
    />
    {/* 波形4（虚线）*/}
    <path
      d="M30,105 Q80,95 130,100 T230,95 T340,100"
      stroke={DARK}
      strokeWidth="2"
      fill="none"
      strokeDasharray="5 4"
      opacity="0.6"
    />

    {/* 波峰标记点 */}
    <circle cx="90" cy="60" r="4" fill={DARK} />
    <circle cx="210" cy="30" r="4" fill={DARK} />
    <circle cx="340" cy="40" r="4" fill={DARK} />

    {/* 左下角图例 */}
    <g transform="translate(40, 125)">
      <rect x="0" y="-4" width="12" height="3" rx="1" fill={DARK} />
      <rect x="25" y="-4" width="12" height="3" rx="1" fill={PRIMARY} />
      <rect x="50" y="-4" width="12" height="3" rx="1" fill={LIGHT} />
    </g>
  </svg>
);

/*
 * 9. OCD — 强迫症：重复的圆圈+排列整齐的方块
 */
export const Illust_ocd = () => (
  <svg {...baseSvgProps}>
    {defs('ocd')}
    <rect width="400" height="150" fill="url(#ocd-bg)" />

    {/* 远景装饰 */}
    <circle cx="50" cy="30" r="20" fill={PALE} />
    <circle cx="360" cy="125" r="22" fill={PALE} />
    <circle cx="340" cy="20" r="7" fill={LIGHT} opacity="0.5" />

    {/* 中景：排列整齐的方块矩阵 */}
    <g transform="translate(50, 30)">
      {Array.from({ length: 5 }).map((_, col) =>
        Array.from({ length: 3 }).map((_, row) => (
          <rect
            key={`${col}-${row}`}
            x={col * 42}
            y={row * 30}
            width="32"
            height="22"
            rx="4"
            fill={col % 2 === 0 ? PRIMARY : DARK}
            opacity={row === 1 ? 0.85 : 1}
          />
        )),
      )}
      {/* 第6列偏出（强迫检查：有一个不一样）*/}
      <rect
        x={5 * 42}
        y={0}
        width="32"
        height="22"
        rx="4"
        fill={LIGHT}
        opacity="0.6"
      />
      <rect
        x={5 * 42}
        y={30}
        width="32"
        height="22"
        rx="4"
        fill={LIGHT}
        opacity="0.6"
      />
      <rect
        x={5 * 42}
        y={60}
        width="32"
        height="22"
        rx="4"
        fill={LIGHT}
        opacity="0.6"
      />
    </g>

    {/* 右侧：放大的检查标记圆圈 */}
    <g transform="translate(290, 35)">
      <circle cx="28" cy="30" r="32" fill={DARK} />
      <circle cx="28" cy="30" r="24" fill={PRIMARY} />
      <path
        d="M15,32 L25,42 L42,22"
        stroke="white"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    {/* 底部装饰：重复的小圆圈 */}
    <g transform="translate(60, 120)">
      {Array.from({ length: 8 }).map((_, i) => (
        <circle
          key={i}
          cx={i * 16}
          cy="0"
          r="4"
          fill={i < 5 ? PRIMARY : LIGHT}
          opacity={i < 5 ? 1 : 0.5}
        />
      ))}
    </g>

    {/* 秩序感装饰线 */}
    <line x1="50" y1="105" x2="250" y2="105" stroke={LIGHT} strokeWidth="1" strokeDasharray="3 4" />
  </svg>
);

/*
 * 10. MSSMHS — 简单版心理健康量表：大脑+十字盾牌
 */
export const Illust_mssmhs = () => (
  <svg {...baseSvgProps}>
    {defs('mssmhs')}
    <rect width="400" height="150" fill="url(#mssmhs-bg)" />

    {/* 远景装饰 */}
    <circle cx="50" cy="125" r="28" fill={PALE} />
    <circle cx="360" cy="25" r="20" fill={PALE} />
    <circle cx="40" cy="40" r="7" fill={LIGHT} opacity="0.5" />
    <circle cx="380" cy="100" r="5" fill={LIGHT} opacity="0.5" />

    {/* 中景左侧：盾牌（医疗保护）*/}
    <g transform="translate(70, 20)">
      {/* 盾牌主体 */}
      <path
        d="M40,5 L75,15 L75,55 Q75,85 40,105 Q5,85 5,55 L5,15 Z"
        fill={PRIMARY}
      />
      {/* 盾牌高光 */}
      <path
        d="M10,20 Q15,35 12,55 Q10,70 18,85"
        stroke={LIGHT}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        opacity="0.6"
      />
      {/* 医疗十字 */}
      <g transform="translate(40, 55)">
        <rect x="-6" y="-20" width="12" height="40" rx="3" fill="white" />
        <rect x="-20" y="-6" width="40" height="12" rx="3" fill="white" />
      </g>
      {/* 盾牌边框 */}
      <path
        d="M40,5 L75,15 L75,55 Q75,85 40,105 Q5,85 5,55 L5,15 Z"
        fill="none"
        stroke={DARK}
        strokeWidth="2"
      />
    </g>

    {/* 中景右侧：大脑（健康状态）*/}
    <g transform="translate(220, 25)">
      {/* 大脑主体 */}
      <path
        d="M60,95 C20,95 10,60 30,40 C25,15 65,5 85,20 C95,5 135,10 140,35 C165,45 160,90 125,95 C115,105 80,105 60,95 Z"
        fill={DARK}
      />
      {/* 脑沟回 */}
      <path
        d="M55,50 Q80,40 105,50"
        stroke={LIGHT}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M45,70 Q80,60 115,70"
        stroke={LIGHT}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M85,30 Q115,25 135,40"
        stroke={LIGHT}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {/* 健康光点 */}
      <circle cx="100" cy="55" r="5" fill={PALE} />
      <circle cx="50" cy="60" r="3" fill={PRIMARY} opacity="0.6" />
    </g>

    {/* 连接：守护关系 */}
    <g transform="translate(170, 70)">
      <path
        d="M0,0 Q15,-5 30,0"
        stroke={LIGHT}
        strokeWidth="2"
        fill="none"
        strokeDasharray="3 3"
      />
      <polygon points="28,-2 35,0 28,2" fill={LIGHT} />
    </g>

    {/* 前景装饰 */}
    <circle cx="160" cy="125" r="3" fill={PRIMARY} opacity="0.7" />
    <circle cx="280" cy="130" r="2.5" fill={DARK} opacity="0.5" />
    <polygon
      points="340,70 343,76 349,78 343,80 340,86 337,80 331,78 337,76"
      fill={PRIMARY}
      opacity="0.6"
    />
  </svg>
);

/*
 * 11. FOCI — 佛罗里达强迫清单：循环箭头 + 重复齿轮 + 锁
 */
export const Illust_foci = () => (
  <svg {...baseSvgProps}>
    {defs('foci')}
    <rect width="400" height="150" fill="url(#foci-bg)" />

    {/* 远景装饰点 */}
    <circle cx="30" cy="30" r="15" fill={PALE} />
    <circle cx="380" cy="120" r="20" fill={PALE} />
    <circle cx="360" cy="25" r="5" fill={LIGHT} opacity="0.4" />

    {/* 左侧：循环箭头（强迫重复意象） */}
    <g transform="translate(55, 35)">
      <circle cx="30" cy="30" r="28" fill="none" stroke={PRIMARY} strokeWidth="3" strokeDasharray="5,3" strokeLinecap="round" />
      <circle cx="30" cy="30" r="18" fill="none" stroke={SECONDARY} strokeWidth="2.5" />
      {/* 箭头 */}
      <polygon points="30,3 36,15 24,15" fill={PRIMARY} />
      <polygon points="30,57 36,45 24,45" fill={SECONDARY} />
      {/* 中心点 */}
      <circle cx="30" cy="30" r="4" fill={PRIMARY} />
    </g>

    {/* 中间：齿轮（反复检查/秩序强迫） */}
    <g transform="translate(150, 28)">
      <g transform="translate(20, 20)">
        {/* 大齿轮 */}
        <circle cx="25" cy="25" r="20" fill={SECONDARY} />
        {Array.from({ length: 8 }).map((_, i: number) => {
          const angle = (i * 360) / 8;
          const rad = (angle * Math.PI) / 180;
          const x = 25 + 22 * Math.cos(rad);
          const y = 25 + 22 * Math.sin(rad);
          return <rect key={i} x={x - 3} y={y - 3} width="6" height="6" fill={SECONDARY} transform={`rotate(${angle} ${x} ${y})`} />;
        })}
        <circle cx="25" cy="25" r="10" fill={PRIMARY} />
        <circle cx="25" cy="25" r="4" fill={PALE} />
      </g>
      {/* 小齿轮 */}
      <g transform="translate(58, 48)">
        <circle cx="12" cy="12" r="10" fill={PRIMARY} />
        {Array.from({ length: 6 }).map((_, i: number) => {
          const angle = (i * 360) / 6;
          const rad = (angle * Math.PI) / 180;
          const x = 12 + 11 * Math.cos(rad);
          const y = 12 + 11 * Math.sin(rad);
          return <rect key={i} x={x - 2} y={y - 2} width="4" height="4" fill={PRIMARY} transform={`rotate(${angle} ${x} ${y})`} />;
        })}
        <circle cx="12" cy="12" r="4" fill={PALE} />
      </g>
    </g>

    {/* 右侧：锁 + 钥匙（疑虑/安全检查） */}
    <g transform="translate(290, 35)">
      {/* 锁身 */}
      <rect x="20" y="30" width="45" height="35" rx="4" fill={PRIMARY} />
      <rect x="28" y="38" width="29" height="20" rx="2" fill={PALE} />
      {/* 锁孔 */}
      <circle cx="42.5" cy="46" r="3" fill={PRIMARY} />
      <rect x="41" y="48" width="3" height="6" fill={PRIMARY} />
      {/* 锁梁 */}
      <path d="M28 30 Q28 12 42.5 12 Q57 12 57 30" fill="none" stroke={PRIMARY} strokeWidth="5" strokeLinecap="round" />
      {/* 钥匙 */}
      <g transform="translate(70, 40) rotate(-20)">
        <circle cx="0" cy="0" r="8" fill="none" stroke={SECONDARY} strokeWidth="3" />
        <rect x="5" y="-2" width="20" height="4" fill={SECONDARY} rx="1" />
        <rect x="18" y="2" width="3" height="5" fill={SECONDARY} />
        <rect x="23" y="2" width="3" height="4" fill={SECONDARY} />
      </g>
    </g>

    {/* 底部装饰圆点 */}
    <circle cx="50" cy="130" r="4" fill={PRIMARY} opacity="0.5" />
    <circle cx="150" cy="132" r="3" fill={SECONDARY} opacity="0.5" />
    <circle cx="250" cy="130" r="4" fill={PRIMARY} opacity="0.5" />
    <circle cx="350" cy="132" r="3" fill={SECONDARY} opacity="0.5" />
  </svg>
);
