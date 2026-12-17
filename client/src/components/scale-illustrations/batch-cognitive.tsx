import React from 'react';

/* 认知与神经心理类插画
 * 风格: 精美蓝色扁平插画
 * 背景渐变: #e6f0ff → #cfe0ff
 * 主色: #3b82f6, 深色: #1e40af, 浅色: #93c5fd, 极浅: #dbeafe
 * viewBox: 0 0 400 150
 */

/* ========== 1. IQ 智力测验 ========== */
export const Illust_iq = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="iq-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#iq-bg)" />
    {/* 装饰圆点 */}
    <circle cx="50" cy="30" r="4" fill="#93c5fd" opacity="0.5" />
    <circle cx="350" cy="40" r="6" fill="#93c5fd" opacity="0.4" />
    <circle cx="370" cy="110" r="3" fill="#3b82f6" opacity="0.3" />
    {/* 大脑主体 */}
    <g transform="translate(100 20)">
      <path
        d="M50 8 C28 8 12 26 12 50 C12 78 30 96 52 96 L58 96 L58 86 C40 86 28 72 28 52 C28 32 40 20 58 20 C76 20 88 32 88 52 C88 72 76 86 58 86 L58 96 L64 96 C86 96 104 78 104 50 C104 26 88 8 66 8 C60 8 55 10 52 13 C49 10 45 8 40 8 Z"
        fill="#3b82f6"
      />
      {/* 脑回纹理 */}
      <path d="M36 32 Q48 26 60 32 Q72 26 82 32" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32 50 Q48 42 60 48 Q72 42 84 50" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32 68 Q48 60 60 66 Q72 60 84 68" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    {/* 拼图块1 - 嵌入大脑 */}
    <g transform="translate(135 35)">
      <rect x="0" y="0" width="35" height="35" rx="3" fill="#93c5fd" />
      <circle cx="17.5" cy="0" r="6" fill="#93c5fd" />
      <rect x="11.5" y="-6" width="12" height="6" fill="#93c5fd" />
      <circle cx="35" cy="17.5" r="6" fill="#1e40af" />
      <rect x="35" y="11.5" width="6" height="12" fill="#1e40af" />
    </g>
    {/* 拼图块2 - 悬浮 */}
    <g transform="translate(230 50)">
      <rect x="0" y="0" width="40" height="40" rx="4" fill="#1e40af" />
      <circle cx="20" cy="0" r="7" fill="#1e40af" />
      <rect x="13" y="-7" width="14" height="7" fill="#1e40af" />
      <circle cx="40" cy="20" r="7" fill="#3b82f6" />
      <rect x="40" y="13" width="7" height="14" fill="#3b82f6" />
      {/* 拼图纹理 */}
      <circle cx="20" cy="20" r="5" fill="#dbeafe" />
    </g>
    {/* 拼图块3 - 小 */}
    <g transform="translate(300 30)">
      <rect x="0" y="0" width="28" height="28" rx="3" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" />
      <circle cx="14" cy="0" r="5" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" />
      <rect x="9" y="-5" width="10" height="5" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" />
      <circle cx="28" cy="14" r="5" fill="#3b82f6" />
      <rect x="28" y="9" width="5" height="10" fill="#3b82f6" />
    </g>
    {/* 底部装饰 */}
    <circle cx="40" cy="128" r="4" fill="#93c5fd" />
    <circle cx="60" cy="120" r="2" fill="#3b82f6" />
    <circle cx="360" cy="130" r="3" fill="#93c5fd" />
  </svg>
);

/* ========== 2. 瑞文推理测验 ========== */
export const Illust_raven = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="raven-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#raven-bg)" />
    {/* 3x3 矩阵 - 更大更精致 */}
    <g transform="translate(55 20)">
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => {
          const isMissing = row === 2 && col === 2;
          const x = col * 40;
          const y = row * 40;
          return (
            <g key={`${row}-${col}`}>
              <rect
                x={x}
                y={y}
                width="36"
                height="36"
                rx="4"
                fill={isMissing ? '#fff' : '#93c5fd'}
                stroke={isMissing ? '#3b82f6' : 'none'}
                strokeDasharray={isMissing ? '4 3' : 'none'}
                strokeWidth="2"
              />
              {!isMissing && (
                <>
                  {/* 外圆环 */}
                  <circle
                    cx={x + 18}
                    cy={y + 18}
                    r={10 - row * 1.5}
                    fill="none"
                    stroke="#1e40af"
                    strokeWidth="2"
                  />
                  {/* 内方块 - 列递增 */}
                  <rect
                    x={x + 18 - (4 + col)}
                    y={y + 18 - (4 + col)}
                    width={(4 + col) * 2}
                    height={(4 + col) * 2}
                    rx="1"
                    fill={col === 0 ? '#1e40af' : col === 1 ? '#3b82f6' : '#dbeafe'}
                    stroke={col === 2 ? '#3b82f6' : 'none'}
                    strokeWidth="1.5"
                  />
                </>
              )}
              {isMissing && (
                <text
                  x={x + 18}
                  y={y + 25}
                  fontSize="24"
                  fill="#3b82f6"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                  fontWeight="bold"
                >
                  ?
                </text>
              )}
            </g>
          );
        })
      )}
    </g>
    {/* 分隔线 */}
    <line x1="190" y1="25" x2="190" y2="125" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.4" />
    {/* 选项区 - 4个选项 */}
    <g transform="translate(225 35)">
      <text x="45" y="-8" fontSize="11" fill="#1e40af" textAnchor="middle" fontWeight="bold">
        选项
      </text>
      {[0, 1, 2, 3].map((i) => {
        const x = (i % 2) * 40;
        const y = Math.floor(i / 2) * 40;
        const correct = i === 2;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="36"
              height="36"
              rx="4"
              fill={correct ? '#3b82f6' : '#dbeafe'}
              stroke={correct ? '#1e40af' : '#93c5fd'}
              strokeWidth="2"
            />
            <circle
              cx={x + 18}
              cy={y + 18}
              r={correct ? 5.5 : 7}
              fill="none"
              stroke={correct ? '#fff' : '#1e40af'}
              strokeWidth="1.5"
            />
            <rect
              x={x + 18 - (correct ? 6 : 5)}
              y={y + 18 - (correct ? 6 : 5)}
              width={(correct ? 6 : 5) * 2}
              height={(correct ? 6 : 5) * 2}
              rx="1"
              fill={correct ? '#93c5fd' : '#3b82f6'}
            />
          </g>
        );
      })}
      {/* 正确标记 */}
      <g transform="translate(83 43)">
        <circle cx="0" cy="0" r="10" fill="#1e40af" />
        <path d="M-4 0 L-1 3 L5 -4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
    {/* 底部装饰线 */}
    <line x1="30" y1="135" x2="100" y2="135" stroke="#93c5fd" strokeWidth="2" />
    <circle cx="30" cy="135" r="3" fill="#3b82f6" />
    <line x1="300" y1="135" x2="370" y2="135" stroke="#93c5fd" strokeWidth="2" />
    <circle cx="370" cy="135" r="3" fill="#3b82f6" />
  </svg>
);

/* ========== 3. 注意力测试 ========== */
export const Illust_attention = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="attention-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#attention-bg)" />
    {/* 靶心 - 左侧大靶 */}
    <g transform="translate(70 20)">
      <circle cx="55" cy="55" r="55" fill="#93c5fd" />
      <circle cx="55" cy="55" r="42" fill="#dbeafe" />
      <circle cx="55" cy="55" r="28" fill="#3b82f6" />
      <circle cx="55" cy="55" r="15" fill="#1e40af" />
      <circle cx="55" cy="55" r="5" fill="#fff" />
      {/* 外环刻度 */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i * 45) * (Math.PI / 180);
        const x1 = 55 + Math.cos(angle) * 48;
        const y1 = 55 + Math.sin(angle) * 48;
        const x2 = 55 + Math.cos(angle) * 55;
        const y2 = 55 + Math.sin(angle) * 55;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />;
      })}
    </g>
    {/* 瞄准镜/放大镜 */}
    <g transform="translate(220 25)">
      {/* 镜身 */}
      <circle cx="55" cy="50" r="38" fill="none" stroke="#1e40af" strokeWidth="4" />
      <circle cx="55" cy="50" r="30" fill="#93c5fd" fillOpacity="0.3" />
      {/* 镜柄 */}
      <line x1="82" y1="77" x2="105" y2="100" stroke="#1e40af" strokeWidth="8" strokeLinecap="round" />
      <line x1="82" y1="77" x2="105" y2="100" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
      {/* 十字准星 */}
      <line x1="55" y1="25" x2="55" y2="38" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="55" y1="62" x2="55" y2="75" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="30" y1="50" x2="43" y2="50" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="67" y1="50" x2="80" y2="50" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      {/* 中心点 */}
      <circle cx="55" cy="50" r="3" fill="#1e40af" />
    </g>
    {/* 聚焦波纹 */}
    <g fill="none" stroke="#3b82f6" strokeWidth="1.5" opacity="0.6">
      <circle cx="330" cy="35" r="8" />
      <circle cx="330" cy="35" r="15" opacity="0.4" />
      <circle cx="330" cy="35" r="22" opacity="0.2" />
    </g>
    {/* 小靶心装饰 */}
    <g transform="translate(310 95)">
      <circle cx="20" cy="15" r="15" fill="#93c5fd" />
      <circle cx="20" cy="15" r="9" fill="#dbeafe" />
      <circle cx="20" cy="15" r="4" fill="#1e40af" />
    </g>
    {/* 底部装饰 */}
    <circle cx="40" cy="130" r="4" fill="#93c5fd" />
    <circle cx="360" cy="128" r="3" fill="#3b82f6" />
  </svg>
);

/* ========== 4. 记忆力测试 ========== */
export const Illust_memory = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="memory-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#memory-bg)" />
    {/* 大脑 - 左侧 */}
    <g transform="translate(70 25)">
      <path
        d="M45 8 C25 8 10 26 10 50 C10 76 28 94 50 94 L55 94 L55 84 C38 84 25 70 25 52 C25 34 38 22 55 22 C72 22 85 34 85 52 C85 70 72 84 55 84 L55 94 L60 94 C82 94 100 76 100 50 C100 26 85 8 65 8 C60 8 55 10 52.5 13 C50 10 47.5 8 45 8 Z"
        fill="#3b82f6"
      />
      {/* 脑回 */}
      <path d="M30 30 Q42 24 55 30 Q68 24 80 30" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M28 48 Q42 40 55 46 Q68 40 82 48" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M28 66 Q42 58 55 64 Q68 58 82 66" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    {/* 日历页 - 右侧 */}
    <g transform="translate(220 25)">
      {/* 日历主体 */}
      <rect x="0" y="5" width="100" height="90" rx="6" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
      {/* 日历顶部 - 蓝色栏 */}
      <rect x="0" y="5" width="100" height="22" rx="6" fill="#3b82f6" />
      <rect x="0" y="20" width="100" height="7" fill="#3b82f6" />
      {/* 月份文字 */}
      <text x="50" y="20" fontSize="11" fill="#fff" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
        OCTOBER
      </text>
      {/* 日历格子 */}
      <g transform="translate(8 35)">
        {[0, 1, 2, 3, 4].map((row) =>
          [0, 1, 2, 3, 4, 5, 6].map((col) => {
            const x = col * 12;
            const y = row * 12;
            const isToday = row === 2 && col === 2;
            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={x}
                  y={y}
                  width="10"
                  height="10"
                  rx="1"
                  fill={isToday ? '#1e40af' : '#dbeafe'}
                />
                {isToday && (
                  <text x={x + 5} y={y + 8} fontSize="7" fill="#fff" textAnchor="middle" fontWeight="bold">
                    15
                  </text>
                )}
              </g>
            );
          })
        )}
      </g>
      {/* 日历挂环 */}
      <circle cx="25" cy="5" r="4" fill="#1e40af" />
      <circle cx="75" cy="5" r="4" fill="#1e40af" />
    </g>
    {/* 时钟小图标 - 记忆与时间 */}
    <g transform="translate(320 25)">
      <circle cx="20" cy="20" r="18" fill="#93c5fd" />
      <circle cx="20" cy="20" r="14" fill="#fff" />
      <circle cx="20" cy="20" r="12" fill="none" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="20" y1="20" x2="20" y2="10" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <line x1="20" y1="20" x2="28" y2="22" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="20" cy="20" r="2" fill="#1e40af" />
    </g>
    {/* 神经连接点装饰 */}
    <g fill="#93c5fd">
      <circle cx="200" cy="40" r="3" />
      <circle cx="210" cy="55" r="2" />
      <circle cx="195" cy="65" r="2.5" />
    </g>
    <path d="M200 40 L210 55 L195 65" stroke="#3b82f6" strokeWidth="1.5" fill="none" strokeDasharray="3 2" />
    {/* 底部装饰 */}
    <circle cx="35" cy="130" r="4" fill="#93c5fd" />
    <circle cx="55" cy="122" r="2" fill="#3b82f6" />
    <circle cx="365" cy="130" r="3" fill="#93c5fd" />
  </svg>
);

/* ========== 5. MMSE 简易精神状态检查 ========== */
export const Illust_mmse = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="mmse-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#mmse-bg)" />
    {/* 大脑 - 左侧小 */}
    <g transform="translate(55 30)">
      <path
        d="M35 6 C20 6 8 20 8 38 C8 58 22 72 38 72 L42 72 L42 65 C30 65 20 55 20 42 C20 29 30 20 42 20 C54 20 64 29 64 42 C64 55 54 65 42 65 L42 72 L46 72 C62 72 76 58 76 38 C76 20 64 6 50 6 C46 6 42 7 40 9 C38 7 37 6 35 6 Z"
        fill="#3b82f6"
      />
      <path d="M22 22 Q30 18 40 22 Q50 18 58 22" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 35 Q30 30 40 34 Q50 30 60 35" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 48 Q30 44 40 48 Q50 44 60 48" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* 检查清单/剪贴板 */}
    <g transform="translate(170 20)">
      {/* 剪贴板主体 */}
      <rect x="0" y="10" width="120" height="100" rx="6" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
      {/* 夹子 */}
      <rect x="35" y="3" width="50" height="14" rx="3" fill="#1e40af" />
      <rect x="40" y="0" width="40" height="8" rx="2" fill="#3b82f6" />
      {/* 标题行 */}
      <rect x="12" y="28" width="60" height="8" rx="2" fill="#1e40af" />
      <rect x="12" y="42" width="96" height="2" rx="1" fill="#dbeafe" />
      {/* 检查项 - 勾选的 */}
      <g transform="translate(12 52)">
        <rect x="0" y="0" width="12" height="12" rx="2" fill="#3b82f6" />
        <path d="M2 6 L5 9 L10 3" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="20" y="3" width="70" height="6" rx="1" fill="#93c5fd" />
      </g>
      <g transform="translate(12 70)">
        <rect x="0" y="0" width="12" height="12" rx="2" fill="#3b82f6" />
        <path d="M2 6 L5 9 L10 3" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="20" y="3" width="80" height="6" rx="1" fill="#93c5fd" />
      </g>
      <g transform="translate(12 88)">
        <rect x="0" y="0" width="12" height="12" rx="2" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" />
        <rect x="20" y="3" width="60" height="6" rx="1" fill="#dbeafe" />
      </g>
    </g>
    {/* 放大镜检查 */}
    <g transform="translate(310 40)">
      <circle cx="25" cy="25" r="22" fill="none" stroke="#1e40af" strokeWidth="3" />
      <circle cx="25" cy="25" r="16" fill="#93c5fd" fillOpacity="0.4" />
      <line x1="41" y1="41" x2="55" y2="55" stroke="#1e40af" strokeWidth="6" strokeLinecap="round" />
      <line x1="41" y1="41" x2="55" y2="55" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      {/* 检查刻度 */}
      <line x1="25" y1="12" x2="25" y2="18" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="25" y1="32" x2="25" y2="38" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="12" y1="25" x2="18" y2="25" stroke="#1e40af" strokeWidth="1.5" />
      <line x1="32" y1="25" x2="38" y2="25" stroke="#1e40af" strokeWidth="1.5" />
    </g>
    {/* 底部装饰 */}
    <circle cx="35" cy="128" r="4" fill="#93c5fd" />
    <circle cx="355" cy="130" r="3" fill="#3b82f6" />
    <circle cx="160" cy="135" r="2" fill="#93c5fd" />
  </svg>
);

/* ========== 6. MoCA 蒙特利尔认知评估 ========== */
export const Illust_moca = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="moca-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#moca-bg)" />
    {/* 中心大脑 */}
    <g transform="translate(150 35)">
      <path
        d="M40 6 C22 6 8 22 8 42 C8 64 24 80 44 80 L48 80 L48 72 C33 72 22 60 22 44 C22 28 33 20 48 20 C63 20 74 28 74 44 C74 60 63 72 48 72 L48 80 L52 80 C72 80 88 64 88 42 C88 22 74 6 58 6 C53 6 48 8 46 10 C43 8 41 6 40 6 Z"
        fill="#3b82f6"
      />
      <path d="M24 22 Q35 17 46 22 Q57 17 68 22" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 38 Q35 32 46 37 Q57 32 70 38" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 54 Q35 48 46 53 Q57 48 70 54" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* 时钟图标 - 左上 */}
    <g transform="translate(40 20)">
      <circle cx="28" cy="28" r="26" fill="#93c5fd" />
      <circle cx="28" cy="28" r="20" fill="#fff" />
      <circle cx="28" cy="28" r="18" fill="none" stroke="#1e40af" strokeWidth="2" />
      {/* 刻度点 */}
      {[0, 3, 6, 9].map((i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const x = 28 + Math.cos(angle) * 14;
        const y = 28 + Math.sin(angle) * 14;
        return <circle key={i} cx={x} cy={y} r="1.5" fill="#1e40af" />;
      })}
      <line x1="28" y1="28" x2="28" y2="14" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="28" y1="28" x2="40" y2="32" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="28" cy="28" r="2.5" fill="#1e40af" />
    </g>
    {/* 动物/文字图标 - 右上 (用脚印代表动物) */}
    <g transform="translate(310 15)">
      <circle cx="25" cy="25" r="25" fill="#93c5fd" />
      {/* 简化动物脸 - 猫耳 */}
      <polygon points="15,22 12,8 22,16" fill="#1e40af" />
      <polygon points="35,22 38,8 28,16" fill="#1e40af" />
      <ellipse cx="25" cy="28" rx="12" ry="10" fill="#fff" />
      {/* 眼睛 */}
      <circle cx="20" cy="26" r="2" fill="#1e40af" />
      <circle cx="30" cy="26" r="2" fill="#1e40af" />
      {/* 鼻子 */}
      <polygon points="25,29 22,32 28,32" fill="#3b82f6" />
      {/* 嘴 */}
      <path d="M22 34 Q25 36 28 34" stroke="#1e40af" strokeWidth="1.5" fill="none" />
    </g>
    {/* 文字/语言图标 - 左下 */}
    <g transform="translate(35 90)">
      <rect x="0" y="0" width="60" height="35" rx="4" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
      {/* ABC 文字 */}
      <text x="30" y="16" fontSize="12" fill="#1e40af" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
        ABC
      </text>
      <line x1="8" y1="24" x2="52" y2="24" stroke="#93c5fd" strokeWidth="1.5" />
      <text x="30" y="31" fontSize="7" fill="#3b82f6" textAnchor="middle" fontFamily="sans-serif">
        文字语言
      </text>
    </g>
    {/* 立方体/空间图标 - 右下 */}
    <g transform="translate(305 80)">
      {/* 立方体 */}
      <rect x="5" y="15" width="35" height="35" fill="#93c5fd" stroke="#1e40af" strokeWidth="2" />
      <path d="M5 15 L18 2 L53 2 L40 15 Z" fill="#3b82f6" stroke="#1e40af" strokeWidth="2" />
      <path d="M40 15 L53 2 L53 37 L40 50 Z" fill="#dbeafe" stroke="#1e40af" strokeWidth="2" />
    </g>
    {/* 连接线 - 大脑到各图标 */}
    <path d="M160 45 Q100 40 70 45" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="3 3" opacity="0.6" />
    <path d="M230 45 Q270 35 310 40" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="3 3" opacity="0.6" />
    <path d="M170 100 Q120 100 80 100" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="3 3" opacity="0.6" />
    <path d="M220 100 Q260 95 305 95" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="3 3" opacity="0.6" />
    {/* 底部装饰 */}
    <circle cx="25" cy="130" r="3" fill="#93c5fd" />
    <circle cx="375" cy="130" r="3" fill="#93c5fd" />
  </svg>
);

/* ========== 7. Stroop 斯特鲁普效应 ========== */
export const Illust_stroop = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="stroop-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#stroop-bg)" />
    {/* 颜色文字块 - 交错排列 */}
    <g transform="translate(45 25)">
      {/* 行1 */}
      <g transform="translate(0 0)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#3b82f6" />
        <text x="27.5" y="21" fontSize="13" fill="#93c5fd" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          红色
        </text>
      </g>
      <g transform="translate(65 0)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#1e40af" />
        <text x="27.5" y="21" fontSize="13" fill="#dbeafe" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          蓝色
        </text>
      </g>
      <g transform="translate(130 0)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#93c5fd" />
        <text x="27.5" y="21" fontSize="13" fill="#1e40af" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          绿色
        </text>
      </g>
      <g transform="translate(195 0)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#dbeafe" stroke="#3b82f6" strokeWidth="2" />
        <text x="27.5" y="21" fontSize="13" fill="#3b82f6" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          黄色
        </text>
      </g>
      {/* 行2 - 错开 */}
      <g transform="translate(30 42)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#dbeafe" stroke="#93c5fd" strokeWidth="2" />
        <text x="27.5" y="21" fontSize="13" fill="#1e40af" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          蓝色
        </text>
      </g>
      <g transform="translate(95 42)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#3b82f6" />
        <text x="27.5" y="21" fontSize="13" fill="#dbeafe" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          绿色
        </text>
      </g>
      <g transform="translate(160 42)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#93c5fd" />
        <text x="27.5" y="21" fontSize="13" fill="#3b82f6" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          红色
        </text>
      </g>
      {/* 行3 */}
      <g transform="translate(0 84)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#1e40af" />
        <text x="27.5" y="21" fontSize="13" fill="#93c5fd" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          黄色
        </text>
      </g>
      <g transform="translate(65 84)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#dbeafe" stroke="#1e40af" strokeWidth="2" />
        <text x="27.5" y="21" fontSize="13" fill="#3b82f6" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          红色
        </text>
      </g>
      <g transform="translate(130 84)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#3b82f6" />
        <text x="27.5" y="21" fontSize="13" fill="#1e40af" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          蓝色
        </text>
      </g>
      <g transform="translate(195 84)">
        <rect x="0" y="0" width="55" height="32" rx="5" fill="#93c5fd" />
        <text x="27.5" y="21" fontSize="13" fill="#dbeafe" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
          绿色
        </text>
      </g>
    </g>
    {/* 右侧 - 大脑思考冲突 */}
    <g transform="translate(300 35)">
      {/* 问号气泡 */}
      <path d="M0 20 Q0 0 25 0 Q50 0 50 20 Q50 35 35 38 L30 45 L28 38 Q10 38 0 20 Z" fill="#1e40af" />
      <text x="25" y="25" fontSize="20" fill="#fff" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
        ?
      </text>
      {/* 小问号 */}
      <text x="5" y="55" fontSize="14" fill="#3b82f6" fontWeight="bold" fontFamily="sans-serif">
        ?
      </text>
      <text x="40" y="60" fontSize="12" fill="#93c5fd" fontWeight="bold" fontFamily="sans-serif">
        ?
      </text>
    </g>
    {/* 眼睛观察 - 右下角 */}
    <g transform="translate(285 100)">
      <ellipse cx="15" cy="10" rx="15" ry="10" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <circle cx="15" cy="10" r="5" fill="#3b82f6" />
      <circle cx="15" cy="10" r="3" fill="#1e40af" />
      <circle cx="16" cy="9" r="1" fill="#fff" />
    </g>
    {/* 底部装饰 */}
    <circle cx="30" cy="130" r="4" fill="#93c5fd" />
    <circle cx="370" cy="125" r="3" fill="#3b82f6" />
  </svg>
);

/* ========== 8. WCST 威斯康星卡片分类 ========== */
export const Illust_wcst = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="wcst-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#wcst-bg)" />
    {/* 三张分类卡片 */}
    <g transform="translate(35 25)">
      {/* 卡片1 - 圆形图案 */}
      <rect x="0" y="0" width="85" height="65" rx="6" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <circle cx="25" cy="32" r="12" fill="#3b82f6" />
      <circle cx="50" cy="32" r="12" fill="#93c5fd" />
      <circle cx="65" cy="20" r="8" fill="#1e40af" />
      {/* 卡片标签 */}
      <rect x="8" y="52" width="30" height="6" rx="2" fill="#dbeafe" />
    </g>
    <g transform="translate(145 35)">
      {/* 卡片2 - 方形图案 */}
      <rect x="0" y="0" width="85" height="65" rx="6" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
      <rect x="10" y="12" width="18" height="18" rx="2" fill="#93c5fd" />
      <rect x="35" y="15" width="15" height="15" rx="2" fill="#1e40af" />
      <rect x="55" y="10" width="20" height="20" rx="2" fill="#3b82f6" />
      <rect x="22" y="35" width="14" height="14" rx="2" fill="#3b82f6" />
      <rect x="45" y="38" width="16" height="12" rx="2" fill="#93c5fd" />
      <rect x="8" y="52" width="35" height="6" rx="2" fill="#dbeafe" />
    </g>
    <g transform="translate(255 25)">
      {/* 卡片3 - 三角形图案 */}
      <rect x="0" y="0" width="85" height="65" rx="6" fill="#fff" stroke="#93c5fd" strokeWidth="2" />
      <polygon points="20,40 8,20 32,20" fill="#1e40af" />
      <polygon points="45,42 33,22 57,22" fill="#3b82f6" />
      <polygon points="68,38 58,22 78,22" fill="#93c5fd" stroke="#1e40af" strokeWidth="1" />
      <rect x="8" y="52" width="25" height="6" rx="2" fill="#dbeafe" />
    </g>
    {/* 向下箭头 - 分类 */}
    <g transform="translate(80 95)" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round">
      <line x1="20" y1="0" x2="20" y2="18" />
      <polyline points="14,10 20,18 26,10" />
    </g>
    <g transform="translate(188 95)" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round">
      <line x1="20" y1="0" x2="20" y2="18" />
      <polyline points="14,10 20,18 26,10" />
    </g>
    <g transform="translate(298 95)" fill="none" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round">
      <line x1="20" y1="0" x2="20" y2="18" />
      <polyline points="14,10 20,18 26,10" />
    </g>
    {/* 底部分类堆 */}
    <g transform="translate(55 120)">
      <circle cx="15" cy="8" r="8" fill="#3b82f6" />
      <rect x="35" y="0" width="16" height="16" rx="2" fill="#1e40af" />
      <polygon points="70,0 60,16 80,16" fill="#93c5fd" stroke="#1e40af" strokeWidth="1.5" />
    </g>
    {/* 右侧装饰 - 星星/正确 */}
    <g transform="translate(350 95)">
      <circle cx="15" cy="15" r="15" fill="#1e40af" />
      <path d="M8 15 L13 20 L22 10" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <circle cx="360" cy="40" r="3" fill="#93c5fd" />
    <circle cx="40" cy="30" r="4" fill="#93c5fd" opacity="0.6" />
  </svg>
);

/* ========== 9. Creativity 创造力测试 ========== */
export const Illust_creativity = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="creativity-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#creativity-bg)" />
    {/* 大脑 - 左下 */}
    <g transform="translate(50 40)">
      <path
        d="M38 6 C22 6 10 20 10 38 C10 58 24 72 42 72 L46 72 L46 65 C32 65 22 55 22 42 C22 29 32 20 46 20 C60 20 70 29 70 42 C70 55 60 65 46 65 L46 72 L50 72 C68 72 84 58 84 38 C84 20 70 6 56 6 C51 6 47 8 44 10 C41 8 39 6 38 6 Z"
        fill="#3b82f6"
      />
      <path d="M24 22 Q35 17 46 22 Q57 17 66 22" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 38 Q35 32 46 37 Q57 32 66 38" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 54 Q35 48 46 53 Q57 48 66 54" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* 齿轮 - 中间 */}
    <g transform="translate(165 45)">
      <circle cx="30" cy="30" r="25" fill="#1e40af" />
      {/* 齿轮齿 */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i * 45) * (Math.PI / 180);
        const x = 30 + Math.cos(angle) * 25;
        const y = 30 + Math.sin(angle) * 25;
        return (
          <rect
            key={i}
            x={x - 4}
            y={y - 4}
            width="8"
            height="8"
            rx="1"
            fill="#1e40af"
            transform={`rotate(${i * 45} ${x} ${y})`}
          />
        );
      })}
      <circle cx="30" cy="30" r="12" fill="#dbeafe" />
      <circle cx="30" cy="30" r="5" fill="#3b82f6" />
    </g>
    {/* 大灯泡 - 右上 */}
    <g transform="translate(260 15)">
      {/* 灯泡玻璃 */}
      <circle cx="40" cy="38" r="32" fill="#93c5fd" />
      <circle cx="40" cy="38" r="26" fill="#3b82f6" />
      {/* 灯丝 */}
      <path d="M32 32 Q40 22 48 32 Q40 46 32 32" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M34 42 Q40 34 46 42" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      {/* 灯座 */}
      <rect x="28" y="66" width="24" height="8" rx="2" fill="#1e40af" />
      <rect x="31" y="74" width="18" height="5" rx="1" fill="#1e40af" />
      <rect x="33" y="79" width="14" height="4" rx="1" fill="#1e40af" />
    </g>
    {/* 创意迸发光线 */}
    <g stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round">
      <line x1="300" y1="10" x2="300" y2="-2" />
      <line x1="255" y1="20" x2="247" y2="12" />
      <line x1="345" y1="20" x2="353" y2="12" />
    </g>
    {/* 小星星 */}
    <g fill="#3b82f6">
      <path d="M60 25 L62 31 L68 31 L63 35 L65 41 L60 37 L55 41 L57 35 L52 31 L58 31 Z" />
      <path d="M350 85 L351.5 90 L356 90 L352.5 93 L354 98 L350 95 L346 98 L347.5 93 L344 90 L348.5 90 Z" fill="#93c5fd" />
    </g>
    {/* 连接点 */}
    <circle cx="155" cy="60" r="3" fill="#1e40af" />
    <circle cx="160" cy="75" r="2" fill="#3b82f6" />
    <path d="M130 70 Q145 65 155 60" stroke="#3b82f6" strokeWidth="1.5" fill="none" strokeDasharray="3 2" />
    <path d="M195 60 Q220 50 260 45" stroke="#3b82f6" strokeWidth="1.5" fill="none" strokeDasharray="3 2" />
    {/* 底部装饰 */}
    <circle cx="35" cy="130" r="4" fill="#93c5fd" />
    <circle cx="200" cy="132" r="3" fill="#3b82f6" />
    <circle cx="365" cy="128" r="4" fill="#93c5fd" />
  </svg>
);

/* ========== 10. Learning Style 学习风格 ========== */
export const Illust_learningstyle = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="learningstyle-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#learningstyle-bg)" />
    {/* 书本底部 */}
    <g transform="translate(100 90)">
      <path d="M0 15 Q0 0 30 0 L100 0 Q130 0 130 15 L130 30 L0 30 Z" fill="#3b82f6" />
      <path d="M0 15 Q0 0 30 0 L65 0 L65 30 L0 30 Z" fill="#1e40af" />
      <line x1="65" y1="0" x2="65" y2="30" stroke="#dbeafe" strokeWidth="1.5" strokeDasharray="2 2" />
      {/* 书页线条 */}
      <line x1="15" y1="10" x2="55" y2="10" stroke="#93c5fd" strokeWidth="1.5" />
      <line x1="15" y1="18" x2="50" y2="18" stroke="#93c5fd" strokeWidth="1.5" />
      <line x1="15" y1="25" x2="45" y2="25" stroke="#93c5fd" strokeWidth="1.5" />
      <line x1="75" y1="10" x2="115" y2="10" stroke="#93c5fd" strokeWidth="1.5" />
      <line x1="75" y1="18" x2="120" y2="18" stroke="#93c5fd" strokeWidth="1.5" />
      <line x1="75" y1="25" x2="110" y2="25" stroke="#93c5fd" strokeWidth="1.5" />
    </g>
    {/* 大脑 - 书本上方中心 */}
    <g transform="translate(160 25)">
      <path
        d="M40 8 C24 8 12 22 12 42 C12 62 26 76 46 76 L50 76 L50 68 C36 68 25 58 25 44 C25 30 36 22 50 22 C64 22 75 30 75 44 C75 58 64 68 50 68 L50 76 L54 76 C74 76 90 62 90 42 C90 22 74 8 58 8 C53 8 48 10 45 12 C42 10 41 8 40 8 Z"
        fill="#3b82f6"
      />
      <path d="M26 26 Q38 20 50 26 Q62 20 74 26" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 42 Q38 35 50 41 Q62 35 76 42" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 58 Q38 52 50 57 Q62 52 76 58" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    {/* 眼睛 - 视觉学习 (左上) */}
    <g transform="translate(40 25)">
      <circle cx="28" cy="28" r="26" fill="#93c5fd" />
      <ellipse cx="28" cy="28" rx="22" ry="15" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      <circle cx="28" cy="28" r="10" fill="#3b82f6" />
      <circle cx="28" cy="28" r="5" fill="#1e40af" />
      <circle cx="31" cy="26" r="2" fill="#fff" />
    </g>
    {/* 耳朵 - 听觉学习 (右上) */}
    <g transform="translate(295 20)">
      <circle cx="28" cy="30" r="28" fill="#93c5fd" />
      <path
        d="M28 10 C14 10 8 28 15 46 C22 60 38 62 44 50 C48 42 46 34 42 32 C39 30 37 34 39 40 C41 45 37 49 32 46 C26 42 26 28 33 23 C38 21 42 22 45 26 C45 17 40 10 28 10 Z"
        fill="#3b82f6"
      />
      <path d="M33 26 C30 28 29 34 31 40" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
      {/* 声波 */}
      <path d="M52 30 Q58 22 52 14" stroke="#1e40af" strokeWidth="2" fill="none" />
      <path d="M58 30 Q68 20 58 10" stroke="#3b82f6" strokeWidth="1.5" fill="none" />
    </g>
    {/* 手 - 动觉学习 (右下) */}
    <g transform="translate(310 80)">
      <circle cx="25" cy="25" r="25" fill="#93c5fd" />
      <path
        d="M12 35 L12 18 C12 14 15 12 17 16 L17 26 L17 10 C17 6 20 5 22 9 L22 25 L22 7 C22 3 25 2 27 6 L27 23 L27 9 C27 5 30 4 32 8 L32 24 L32 14 C32 10 35 9 37 13 L37 30 C37 40 30 45 22 45 C18 45 14 42 12 35 Z"
        fill="#3b82f6"
      />
      <path d="M18 35 L30 35" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* 连接线 */}
    <path d="M70 50 Q100 55 155 50" stroke="#1e40af" strokeWidth="2" fill="none" strokeDasharray="4 3" opacity="0.5" />
    <path d="M250 45 Q270 45 290 45" stroke="#1e40af" strokeWidth="2" fill="none" strokeDasharray="4 3" opacity="0.5" />
    <path d="M250 80 Q275 82 300 85" stroke="#1e40af" strokeWidth="2" fill="none" strokeDasharray="4 3" opacity="0.5" />
    {/* 底部装饰 */}
    <circle cx="30" cy="135" r="3" fill="#93c5fd" />
    <circle cx="200" cy="135" r="3" fill="#3b82f6" />
    <circle cx="370" cy="135" r="3" fill="#93c5fd" />
  </svg>
);

/* ========== 11. Logical Reasoning 逻辑推理 ========== */
export const Illust_logicalreasoning = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="logical-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#logical-bg)" />
    {/* 逻辑链条 - 横向 */}
    <g transform="translate(30 55)">
      {/* 节点1 - 前提 */}
      <g>
        <rect x="0" y="0" width="80" height="40" rx="8" fill="#93c5fd" stroke="#1e40af" strokeWidth="2.5" />
        <circle cx="20" cy="20" r="8" fill="#1e40af" />
        <rect x="35" y="14" width="35" height="5" rx="2" fill="#1e40af" />
        <rect x="35" y="22" width="28" height="5" rx="2" fill="#3b82f6" />
      </g>
      {/* 箭头1 */}
      <g transform="translate(85 15)">
        <line x1="0" y1="5" x2="20" y2="5" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="20,0 28,5 20,10" fill="#1e40af" />
      </g>
      {/* 节点2 - 推理 */}
      <g transform="translate(113 0)">
        <rect x="0" y="0" width="80" height="40" rx="8" fill="#3b82f6" stroke="#1e40af" strokeWidth="2.5" />
        {/* 逻辑门符号 AND */}
        <path d="M15 10 L15 30 Q25 30 25 20 Q25 10 15 10" fill="none" stroke="#fff" strokeWidth="2" />
        <line x1="10" y1="15" x2="15" y2="15" stroke="#fff" strokeWidth="2" />
        <line x1="10" y1="25" x2="15" y2="25" stroke="#fff" strokeWidth="2" />
        <line x1="25" y1="20" x2="30" y2="20" stroke="#fff" strokeWidth="2" />
        <rect x="42" y="14" width="30" height="5" rx="2" fill="#fff" />
        <rect x="42" y="22" width="22" height="5" rx="2" fill="#93c5fd" />
      </g>
      {/* 箭头2 */}
      <g transform="translate(198 15)">
        <line x1="0" y1="5" x2="20" y2="5" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="20,0 28,5 20,10" fill="#1e40af" />
      </g>
      {/* 节点3 - 结论 */}
      <g transform="translate(226 0)">
        <rect x="0" y="0" width="80" height="40" rx="8" fill="#1e40af" />
        <path d="M15 10 L15 30 M10 20 L20 20" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="15" cy="20" r="5" fill="none" stroke="#93c5fd" strokeWidth="2" />
        <rect x="32" y="14" width="38" height="5" rx="2" fill="#93c5fd" />
        <rect x="32" y="22" width="30" height="5" rx="2" fill="#3b82f6" />
      </g>
      {/* 箭头3 - 指向结果 */}
      <g transform="translate(311 15)">
        <line x1="0" y1="5" x2="20" y2="5" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="20,0 28,5 20,10" fill="#1e40af" />
      </g>
      {/* 结果节点 */}
      <g transform="translate(339 5)">
        <circle cx="15" cy="15" r="18" fill="#dbeafe" stroke="#1e40af" strokeWidth="2.5" />
        <path d="M8 15 L13 20 L22 9" stroke="#1e40af" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
    {/* 上方装饰 - ∴ 因此符号 */}
    <g transform="translate(180 20)">
      <circle cx="0" cy="0" r="4" fill="#1e40af" />
      <circle cx="-12" cy="12" r="4" fill="#3b82f6" />
      <circle cx="12" cy="12" r="4" fill="#93c5fd" />
    </g>
    {/* 底部装饰 - 逻辑真值表风格 */}
    <g transform="translate(50 110)">
      <rect x="0" y="0" width="12" height="12" rx="2" fill="#1e40af" />
      <rect x="18" y="0" width="12" height="12" rx="2" fill="#3b82f6" />
      <rect x="36" y="0" width="12" height="12" rx="2" fill="#93c5fd" />
      <rect x="54" y="0" width="12" height="12" rx="2" fill="#1e40af" />
    </g>
    <g transform="translate(300 110)">
      <rect x="0" y="0" width="12" height="12" rx="2" fill="#93c5fd" />
      <rect x="18" y="0" width="12" height="12" rx="2" fill="#1e40af" />
      <rect x="36" y="0" width="12" height="12" rx="2" fill="#3b82f6" />
    </g>
    <circle cx="20" cy="25" r="3" fill="#93c5fd" />
    <circle cx="380" cy="30" r="4" fill="#93c5fd" opacity="0.6" />
  </svg>
);

/* ========== 12. WAIS-RC 韦氏成人智力量表 ========== */
export const Illust_wais_rc = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="wais-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#wais-bg)" />
    {/* 大脑 - 左侧 */}
    <g transform="translate(60 30)">
      <path
        d="M40 8 C24 8 12 22 12 42 C12 62 26 76 46 76 L50 76 L50 68 C36 68 25 58 25 44 C25 30 36 22 50 22 C64 22 75 30 75 44 C75 58 64 68 50 68 L50 76 L54 76 C74 76 90 62 90 42 C90 22 74 8 58 8 C53 8 48 10 45 12 C42 10 41 8 40 8 Z"
        fill="#3b82f6"
      />
      <path d="M26 26 Q38 20 50 26 Q62 20 74 26" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 42 Q38 35 50 41 Q62 35 76 42" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 58 Q38 52 50 57 Q62 52 76 58" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    {/* 积木堆 - 右侧大组 */}
    <g transform="translate(200 20)">
      {/* 第一层 */}
      <rect x="0" y="70" width="40" height="40" rx="4" fill="#1e40af" />
      <rect x="45" y="70" width="40" height="40" rx="4" fill="#3b82f6" />
      <rect x="90" y="70" width="40" height="40" rx="4" fill="#93c5fd" />
      {/* 第二层 */}
      <rect x="20" y="40" width="40" height="40" rx="4" fill="#3b82f6" />
      <rect x="70" y="40" width="40" height="40" rx="4" fill="#93c5fd" stroke="#1e40af" strokeWidth="1.5" />
      {/* 第三层 */}
      <rect x="45" y="10" width="40" height="40" rx="4" fill="#1e40af" />
      {/* 积木装饰图案 */}
      {/* 底层左 - 圆形 */}
      <circle cx="20" cy="90" r="10" fill="#3b82f6" />
      {/* 底层中 - 方块 */}
      <rect x="58" y="83" width="14" height="14" rx="2" fill="#93c5fd" />
      {/* 底层右 - 三角 */}
      <polygon points="110,80 100,100 120,100" fill="#1e40af" />
      {/* 中层左 - 星形 */}
      <path d="M40 52 L42 58 L48 58 L43 62 L45 68 L40 64 L35 68 L37 62 L32 58 L38 58 Z" fill="#93c5fd" />
      {/* 中层右 - 数字 */}
      <text x="90" y="65" fontSize="18" fill="#1e40af" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
        7
      </text>
      {/* 顶层 - 菱形 */}
      <polygon points="65,20 75,30 65,40 55,30" fill="#93c5fd" />
    </g>
    {/* 齿轮装饰 */}
    <g transform="translate(290 15)">
      <circle cx="15" cy="15" r="12" fill="#93c5fd" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i * 60) * (Math.PI / 180);
        const x = 15 + Math.cos(angle) * 12;
        const y = 15 + Math.sin(angle) * 12;
        return (
          <rect
            key={i}
            x={x - 2.5}
            y={y - 2.5}
            width="5"
            height="5"
            fill="#1e40af"
            transform={`rotate(${i * 60} ${x} ${y})`}
          />
        );
      })}
      <circle cx="15" cy="15" r="5" fill="#dbeafe" />
    </g>
    {/* 底部装饰 */}
    <circle cx="30" cy="130" r="4" fill="#93c5fd" />
    <circle cx="50" cy="125" r="2" fill="#3b82f6" />
    <circle cx="360" cy="130" r="4" fill="#93c5fd" />
    <circle cx="375" cy="120" r="2" fill="#3b82f6" />
  </svg>
);

/* ========== 13. WISC-CR 韦氏儿童智力量表 ========== */
export const Illust_wisc_cr = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="wisc-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6f0ff" />
        <stop offset="100%" stopColor="#cfe0ff" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#wisc-bg)" />
    {/* 儿童头像 - 左侧 */}
    <g transform="translate(45 15)">
      {/* 头 */}
      <circle cx="45" cy="50" r="42" fill="#93c5fd" />
      {/* 头发 - 圆润儿童发型 */}
      <path d="M10 40 Q13 8 45 3 Q77 8 80 40 Q72 22 58 20 Q52 12 45 16 Q38 12 32 20 Q18 22 10 40 Z" fill="#1e40af" />
      {/* 刘海 */}
      <path d="M18 32 Q30 20 45 25 Q60 20 72 32 L68 38 Q55 28 45 32 Q35 28 22 38 Z" fill="#3b82f6" />
      {/* 大眼睛 */}
      <ellipse cx="30" cy="50" rx="7" ry="8" fill="#fff" />
      <ellipse cx="60" cy="50" rx="7" ry="8" fill="#fff" />
      <circle cx="31" cy="52" r="4" fill="#1e40af" />
      <circle cx="61" cy="52" r="4" fill="#1e40af" />
      <circle cx="33" cy="50" r="1.5" fill="#fff" />
      <circle cx="63" cy="50" r="1.5" fill="#fff" />
      {/* 小鼻子 */}
      <ellipse cx="45" cy="62" rx="3" ry="2.5" fill="#3b82f6" />
      {/* 笑嘴 */}
      <path d="M33 72 Q45 84 57 72" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      {/* 腮红 */}
      <circle cx="20" cy="65" r="5" fill="#fca5a5" opacity="0.5" />
      <circle cx="70" cy="65" r="5" fill="#fca5a5" opacity="0.5" />
    </g>
    {/* 小大脑图标 - 儿童头上 */}
    <g transform="translate(120 10)">
      <path
        d="M20 4 C12 4 6 11 6 21 C6 32 13 39 23 39 L25 39 L25 35 C18 35 12 30 12 22 C12 15 18 11 25 11 C32 11 38 15 38 22 C38 30 32 35 25 35 L25 39 L27 39 C37 39 44 32 44 21 C44 11 38 4 30 4 C27 4 24 5 23 6 C22 5 21 4 20 4 Z"
        fill="#3b82f6"
      />
      <path d="M13 14 Q20 11 25 14 Q30 11 36 14" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 22 Q20 18 25 21 Q30 18 37 22" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    {/* 积木 - 右侧 */}
    <g transform="translate(220 30)">
      {/* 底层 */}
      <rect x="0" y="70" width="45" height="45" rx="5" fill="#1e40af" />
      <rect x="55" y="70" width="45" height="45" rx="5" fill="#3b82f6" />
      <rect x="110" y="70" width="45" height="45" rx="5" fill="#93c5fd" />
      {/* 中层 */}
      <rect x="25" y="35" width="45" height="45" rx="5" fill="#3b82f6" />
      <rect x="85" y="35" width="45" height="45" rx="5" fill="#93c5fd" stroke="#1e40af" strokeWidth="2" />
      {/* 顶层 */}
      <rect x="55" y="0" width="45" height="45" rx="5" fill="#1e40af" />
      {/* 积木图案 - 字母ABC */}
      <text x="22.5" y="98" fontSize="18" fill="#93c5fd" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
        A
      </text>
      <text x="77.5" y="98" fontSize="18" fill="#fff" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
        B
      </text>
      <text x="132.5" y="98" fontSize="18" fill="#1e40af" textAnchor="middle" fontWeight="bold" fontFamily="sans-serif">
        C
      </text>
      {/* 中层 - 形状 */}
      <circle cx="47.5" cy="57.5" r="10" fill="#93c5fd" />
      <rect x="100" y="50" width="15" height="15" rx="2" fill="#1e40af" />
      {/* 顶层 - 星星 */}
      <path d="M77.5 12 L80.5 21 L90 21 L82 27 L85 36 L77.5 30 L70 36 L73 27 L65 21 L74.5 21 Z" fill="#93c5fd" />
    </g>
    {/* 小球装饰 - 儿童玩具 */}
    <g transform="translate(180 105)">
      <circle cx="10" cy="10" r="10" fill="#3b82f6" />
      <circle cx="6" cy="6" r="3" fill="#93c5fd" />
    </g>
    {/* 小星星 */}
    <path d="M370 25 L372 30 L377 30 L373 33 L375 38 L370 35 L365 38 L367 33 L363 30 L368 30 Z" fill="#93c5fd" />
    <path d="M30 40 L31.5 44 L35 44 L32.5 46 L33.5 50 L30 47 L26.5 50 L27.5 46 L25 44 L28.5 44 Z" fill="#93c5fd" opacity="0.6" />
    {/* 底部装饰 */}
    <circle cx="25" cy="135" r="3" fill="#93c5fd" />
    <circle cx="200" cy="135" r="4" fill="#3b82f6" />
    <circle cx="375" cy="132" r="3" fill="#93c5fd" />
  </svg>
);

// 14. CDR - 临床痴呆评定量表：记忆碎片 + 时钟 + 拼图消散
const COG_PRIMARY = '#2b6cb0';
const COG_SECONDARY = '#4299e1';
const COG_LIGHT = '#90cdf4';
const COG_PALE = '#bee3f8';

export const Illust_cdr = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cdr-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ebf8ff" />
        <stop offset="100%" stopColor="#bee3f8" />
      </linearGradient>
    </defs>
    <rect width="400" height="150" fill="url(#cdr-bg)" />

    {/* 远景装饰 */}
    <circle cx="30" cy="25" r="14" fill={COG_PALE} />
    <circle cx="375" cy="120" r="18" fill={COG_PALE} />
    <circle cx="355" cy="18" r="5" fill={COG_LIGHT} opacity="0.5" />

    {/* 左侧：时钟（时间感/定向力） */}
    <g transform="translate(50, 28)">
      {/* 钟面 */}
      <circle cx="30" cy="30" r="28" fill="#fff" stroke={COG_PRIMARY} strokeWidth="3" />
      <circle cx="30" cy="30" r="24" fill="none" stroke={COG_LIGHT} strokeWidth="1" strokeDasharray="3,3" />
      {/* 刻度 */}
      {Array.from({ length: 12 }).map((_, i: number) => {
        const angle = (i * 30 - 90) * Math.PI / 180;
        const x1 = 30 + 20 * Math.cos(angle);
        const y1 = 30 + 20 * Math.sin(angle);
        const x2 = 30 + 24 * Math.cos(angle);
        const y2 = 30 + 24 * Math.sin(angle);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COG_PRIMARY} strokeWidth="2" strokeLinecap="round" />;
      })}
      {/* 指针（混乱/模糊的指针，表示定向障碍） */}
      <line x1="30" y1="30" x2="30" y2="10" stroke={COG_PRIMARY} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="30" y1="30" x2="42" y2="22" stroke={COG_SECONDARY} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <line x1="30" y1="30" x2="18" y2="40" stroke={COG_LIGHT} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      {/* 中心点 */}
      <circle cx="30" cy="30" r="3" fill={COG_PRIMARY} />
      {/* 部分刻度消散（认知衰退意象） */}
      <circle cx="45" cy="15" r="8" fill="#bee3f8" opacity="0.6" />
    </g>

    {/* 中间：拼图（记忆碎片） */}
    <g transform="translate(150, 25)">
      {/* 完整拼图块 */}
      <g transform="translate(0, 10)">
        <path d="M0 15 L0 5 Q0 0 5 0 L15 0 L15 -5 Q15 -12 22 -12 Q29 -12 29 -5 L29 0 L39 0 Q44 0 44 5 L44 15 Q44 22 37 22 Q30 22 30 15 L29 15 Q29 22 22 22 Q15 22 15 15 L5 15 Q0 15 0 10 Z" fill={COG_PRIMARY} />
      </g>
      <g transform="translate(42, 10)">
        <path d="M0 15 L0 5 Q0 0 5 0 L15 0 L15 -5 Q15 -12 22 -12 Q29 -12 29 -5 L29 0 L39 0 Q44 0 44 5 L44 15 Q44 22 37 22 Q30 22 30 15 L29 15 Q29 22 22 22 Q15 22 15 15 L5 15 Q0 15 0 10 Z" fill={COG_SECONDARY} />
      </g>
      {/* 掉落/消散的拼图块 */}
      <g transform="translate(10, 50)" opacity="0.7">
        <path d="M0 10 L0 3 Q0 0 3 0 L9 0 L9 -3 Q9 -7 13 -7 Q17 -7 17 -3 L17 0 L23 0 Q26 0 26 3 L26 10 Q26 14 22 14 Q18 14 18 10 L17 10 Q17 14 13 14 Q9 14 9 10 L3 10 Q0 10 0 7 Z" fill={COG_LIGHT} />
      </g>
      <g transform="translate(45, 55)" opacity="0.5">
        <path d="M0 8 L0 2 Q0 0 2 0 L6 0 L6 -2 Q6 -5 9 -5 Q12 -5 12 -2 L12 0 L15 0 Q17 0 17 2 L17 8 Q17 11 14 11 Q11 11 11 8 L10 8 Q10 11 7 11 Q4 11 4 8 L2 8 Q0 8 0 6 Z" fill={COG_LIGHT} />
      </g>
      {/* 飘散的记忆点 */}
      <circle cx="55" cy="5" r="2" fill={COG_PRIMARY} opacity="0.4" />
      <circle cx="65" cy="30" r="1.5" fill={COG_SECONDARY} opacity="0.5" />
      <circle cx="5" cy="5" r="1.5" fill={COG_LIGHT} opacity="0.6" />
    </g>

    {/* 右侧：大脑轮廓 + 6个领域光点（CDR 6领域） */}
    <g transform="translate(270, 25)">
      {/* 简化大脑 */}
      <ellipse cx="40" cy="40" rx="35" ry="30" fill={COG_PALE} stroke={COG_PRIMARY} strokeWidth="2" />
      <ellipse cx="40" cy="40" rx="28" ry="22" fill="none" stroke={COG_LIGHT} strokeWidth="1" strokeDasharray="3,2" />
      {/* 6个领域对应光点 */}
      <circle cx="20" cy="30" r="5" fill={COG_PRIMARY} />
      <circle cx="60" cy="30" r="5" fill={COG_SECONDARY} />
      <circle cx="40" cy="22" r="4.5" fill={COG_PRIMARY} />
      <circle cx="25" cy="52" r="4.5" fill={COG_SECONDARY} />
      <circle cx="55" cy="52" r="4.5" fill={COG_PRIMARY} />
      <circle cx="40" cy="50" r="4" fill={COG_LIGHT} />
      {/* 中心点 */}
      <circle cx="40" cy="40" r="3" fill={COG_PRIMARY} />
      {/* 连接线（神经通路） */}
      <line x1="20" y1="30" x2="40" y2="40" stroke={COG_SECONDARY} strokeWidth="1" opacity="0.5" />
      <line x1="60" y1="30" x2="40" y2="40" stroke={COG_SECONDARY} strokeWidth="1" opacity="0.5" />
      <line x1="40" y1="22" x2="40" y2="40" stroke={COG_SECONDARY} strokeWidth="1" opacity="0.5" />
      <line x1="25" y1="52" x2="40" y2="40" stroke={COG_SECONDARY} strokeWidth="1" opacity="0.5" />
      <line x1="55" y1="52" x2="40" y2="40" stroke={COG_SECONDARY} strokeWidth="1" opacity="0.5" />
    </g>

    {/* 底部装饰 */}
    <circle cx="40" cy="130" r="4" fill={COG_PRIMARY} opacity="0.5" />
    <circle cx="140" cy="132" r="3" fill={COG_SECONDARY} opacity="0.5" />
    <circle cx="240" cy="130" r="4" fill={COG_LIGHT} opacity="0.6" />
    <circle cx="340" cy="132" r="3" fill={COG_PRIMARY} opacity="0.5" />
  </svg>
);
