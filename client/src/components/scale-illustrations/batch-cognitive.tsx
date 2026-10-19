import React from 'react';

/* 认知与神经心理类插画
 * 背景色: #dbeafe
 * 主色: #1e40af (深蓝), #3b82f6 (中蓝), #93c5fd (浅蓝)
 * viewBox: 0 0 400 150
 */

export const Illust_iq = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 大脑轮廓 */}
    <g transform="translate(110 25)" fill="#3b82f6">
      <path d="M40 10 C20 10 5 30 5 55 C5 85 25 100 45 100 L55 100 L55 90 C35 90 20 75 20 55 C20 35 35 20 55 20 C75 20 90 35 90 55 C90 75 75 90 55 90 L55 100 L65 100 C85 100 105 85 105 55 C105 30 90 10 70 10 C65 10 60 12 55 15 C50 12 45 10 40 10 Z" />
    </g>
    {/* 灯泡 */}
    <g transform="translate(230 20)" fill="#1e40af">
      <circle cx="40" cy="35" r="25" fill="#93c5fd" />
      <rect x="30" y="55" width="20" height="10" fill="#1e40af" />
      <rect x="32" y="65" width="16" height="6" fill="#1e40af" />
      <rect x="34" y="71" width="12" height="5" fill="#1e40af" />
      {/* 灯丝 */}
      <path d="M35 32 Q40 25 45 32 Q40 42 35 32" fill="none" stroke="#1e40af" strokeWidth="2" />
      {/* 光芒 */}
      <rect x="38" y="2" width="4" height="8" fill="#3b82f6" />
      <rect x="38" y="60" width="4" height="4" fill="none" />
      <rect x="10" y="31" width="8" height="4" fill="#3b82f6" />
      <rect x="62" y="31" width="8" height="4" fill="#3b82f6" />
    </g>
    {/* 装饰圆点 */}
    <circle cx="50" cy="120" r="4" fill="#93c5fd" />
    <circle cx="70" cy="125" r="3" fill="#3b82f6" />
    <circle cx="340" cy="120" r="5" fill="#93c5fd" />
    <circle cx="360" cy="115" r="3" fill="#3b82f6" />
  </svg>
);

export const Illust_raven = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 3x3 矩阵 */}
    <g transform="translate(70 25)">
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => {
          const isMissing = row === 2 && col === 2;
          const x = col * 36;
          const y = row * 36;
          return (
            <g key={`${row}-${col}`}>
              <rect
                x={x}
                y={y}
                width="32"
                height="32"
                fill={isMissing ? '#f0f9ff' : '#93c5fd'}
                stroke={isMissing ? '#3b82f6' : 'none'}
                strokeDasharray={isMissing ? '3 2' : 'none'}
                strokeWidth="2"
              />
              {!isMissing && (
                <>
                  <circle
                    cx={x + 16}
                    cy={y + 16}
                    r={8 - row * 2}
                    fill="#1e40af"
                  />
                  <rect
                    x={x + 12}
                    y={y + 12 + col * 2}
                    width="8"
                    height="8"
                    fill={col === 0 ? '#3b82f6' : col === 1 ? '#1e40af' : '#93c5fd'}
                  />
                </>
              )}
              {isMissing && (
                <text
                  x={x + 16}
                  y={y + 22}
                  fontSize="20"
                  fill="#3b82f6"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  ?
                </text>
              )}
            </g>
          );
        })
      )}
    </g>
    {/* 选项 */}
    <g transform="translate(240 50)">
      <text x="50" y="-8" fontSize="10" fill="#1e40af" textAnchor="middle">
        {/* 选项标签用图形代替 */}
      </text>
      {[0, 1, 2, 3].map((i) => {
        const x = (i % 2) * 36;
        const y = Math.floor(i / 2) * 36;
        const correct = i === 3;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="30"
              height="30"
              fill={correct ? '#3b82f6' : '#93c5fd'}
              stroke={correct ? '#1e40af' : 'none'}
              strokeWidth="2"
            />
            <circle cx={x + 15} cy={y + 15} r={2} fill={correct ? '#fff' : '#1e40af'} />
            <rect x={x + 11} y={y + 11 + i} width="8" height="8" fill="none" stroke={correct ? '#fff' : '#1e40af'} strokeWidth="1.5" />
          </g>
        );
      })}
    </g>
    {/* 装饰线 */}
    <line x1="40" y1="130" x2="120" y2="130" stroke="#93c5fd" strokeWidth="2" />
    <line x1="300" y1="130" x2="360" y2="130" stroke="#93c5fd" strokeWidth="2" />
    <circle cx="30" cy="130" r="3" fill="#3b82f6" />
    <circle cx="370" cy="130" r="3" fill="#3b82f6" />
  </svg>
);

export const Illust_attention = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 靶心 */}
    <g transform="translate(110 30)">
      <circle cx="45" cy="45" r="45" fill="#93c5fd" />
      <circle cx="45" cy="45" r="32" fill="#dbeafe" />
      <circle cx="45" cy="45" r="20" fill="#3b82f6" />
      <circle cx="45" cy="45" r="10" fill="#1e40af" />
      <circle cx="45" cy="45" r="3" fill="#fff" />
    </g>
    {/* 放大镜/瞄准镜 */}
    <g transform="translate(230 35)" fill="none" stroke="#1e40af" strokeWidth="3">
      <circle cx="50" cy="40" r="30" fill="#93c5fd" fillOpacity="0.5" />
      <line x1="72" y1="62" x2="90" y2="80" strokeWidth="6" strokeLinecap="round" />
      <circle cx="50" cy="40" r="18" fill="none" stroke="#3b82f6" strokeWidth="2" />
      {/* 十字准星 */}
      <line x1="50" y1="15" x2="50" y2="25" strokeWidth="2" />
      <line x1="50" y1="55" x2="50" y2="65" strokeWidth="2" />
      <line x1="25" y1="40" x2="35" y2="40" strokeWidth="2" />
      <line x1="65" y1="40" x2="75" y2="40" strokeWidth="2" />
    </g>
    {/* 聚焦波纹 */}
    <circle cx="200" cy="75" r="2" fill="#3b82f6" />
    <circle cx="215" cy="70" r="1.5" fill="#3b82f6" />
    <circle cx="205" cy="85" r="2" fill="#93c5fd" />
    <circle cx="50" cy="125" r="4" fill="#93c5fd" />
    <circle cx="350" cy="120" r="5" fill="#93c5fd" />
    <circle cx="370" cy="130" r="3" fill="#3b82f6" />
  </svg>
);

export const Illust_memory = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 大脑 */}
    <g transform="translate(100 25)" fill="#3b82f6">
      <path d="M45 10 C25 10 10 28 10 52 C10 80 28 98 50 98 L55 98 L55 88 C38 88 25 74 25 54 C25 34 38 22 55 22 C72 22 85 34 85 54 C85 74 72 88 55 88 L55 98 L60 98 C82 98 100 80 100 52 C100 28 85 10 65 10 C60 10 55 12 52.5 15 C50 12 47.5 10 45 10 Z" />
      {/* 脑回纹理 */}
      <path d="M35 35 Q45 30 55 35 Q65 30 75 35" fill="none" stroke="#1e40af" strokeWidth="2" />
      <path d="M32 50 Q45 45 55 50 Q65 45 78 50" fill="none" stroke="#1e40af" strokeWidth="2" />
      <path d="M32 65 Q45 60 55 65 Q65 60 78 65" fill="none" stroke="#1e40af" strokeWidth="2" />
    </g>
    {/* 神经回路节点 */}
    <g transform="translate(240 30)">
      {/* 节点 */}
      <circle cx="20" cy="20" r="6" fill="#1e40af" />
      <circle cx="70" cy="15" r="6" fill="#1e40af" />
      <circle cx="95" cy="50" r="6" fill="#1e40af" />
      <circle cx="55" cy="70" r="6" fill="#1e40af" />
      <circle cx="15" cy="55" r="6" fill="#1e40af" />
      <circle cx="45" cy="40" r="5" fill="#3b82f6" />
      {/* 连线 */}
      <line x1="20" y1="20" x2="70" y2="15" stroke="#3b82f6" strokeWidth="2" />
      <line x1="70" y1="15" x2="95" y2="50" stroke="#3b82f6" strokeWidth="2" />
      <line x1="95" y1="50" x2="55" y2="70" stroke="#3b82f6" strokeWidth="2" />
      <line x1="55" y1="70" x2="15" y2="55" stroke="#3b82f6" strokeWidth="2" />
      <line x1="15" y1="55" x2="20" y2="20" stroke="#3b82f6" strokeWidth="2" />
      <line x1="45" y1="40" x2="70" y2="15" stroke="#93c5fd" strokeWidth="2" />
      <line x1="45" y1="40" x2="55" y2="70" stroke="#93c5fd" strokeWidth="2" />
      <line x1="45" y1="40" x2="20" y2="20" stroke="#93c5fd" strokeWidth="2" strokeDasharray="3 2" />
      <line x1="45" y1="40" x2="95" y2="50" stroke="#93c5fd" strokeWidth="2" strokeDasharray="3 2" />
    </g>
    <circle cx="40" cy="120" r="3" fill="#93c5fd" />
    <circle cx="60" cy="128" r="4" fill="#3b82f6" />
    <circle cx="340" cy="125" r="3" fill="#93c5fd" />
    <circle cx="365" cy="118" r="4" fill="#3b82f6" />
  </svg>
);

export const Illust_mmse = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 时钟 */}
    <g transform="translate(110 20)">
      <circle cx="55" cy="55" r="55" fill="#93c5fd" />
      <circle cx="55" cy="55" r="48" fill="#dbeafe" />
      <circle cx="55" cy="55" r="45" fill="none" stroke="#1e40af" strokeWidth="3" />
      {/* 刻度 */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const x1 = 55 + Math.cos(angle) * 40;
        const y1 = 55 + Math.sin(angle) * 40;
        const x2 = 55 + Math.cos(angle) * 45;
        const y2 = 55 + Math.sin(angle) * 45;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e40af" strokeWidth="2" />;
      })}
      {/* 时针 */}
      <line x1="55" y1="55" x2="55" y2="25" stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />
      {/* 分针 */}
      <line x1="55" y1="55" x2="80" y2="55" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
      {/* 中心点 */}
      <circle cx="55" cy="55" r="4" fill="#1e40af" />
    </g>
    {/* 检查表/问卷 */}
    <g transform="translate(250 35)">
      <rect x="0" y="0" width="90" height="80" rx="4" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
      <rect x="8" y="12" width="50" height="6" rx="2" fill="#93c5fd" />
      <rect x="8" y="26" width="70" height="3" rx="1" fill="#dbeafe" />
      <rect x="8" y="34" width="65" height="3" rx="1" fill="#dbeafe" />
      <rect x="8" y="42" width="72" height="3" rx="1" fill="#dbeafe" />
      {/* 勾选框 */}
      <rect x="10" y="52" width="10" height="10" fill="#3b82f6" />
      <rect x="28" y="55" width="40" height="4" rx="1" fill="#93c5fd" />
      <rect x="10" y="66" width="10" height="10" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1" />
      <rect x="28" y="69" width="50" height="4" rx="1" fill="#dbeafe" />
    </g>
    <circle cx="40" cy="125" r="4" fill="#93c5fd" />
    <circle cx="350" cy="122" r="5" fill="#93c5fd" />
  </svg>
);

export const Illust_moca = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 时钟 */}
    <g transform="translate(60 25)">
      <circle cx="45" cy="45" r="42" fill="#93c5fd" />
      <circle cx="45" cy="45" r="35" fill="#dbeafe" />
      <circle cx="45" cy="45" r="33" fill="none" stroke="#1e40af" strokeWidth="2.5" />
      {/* 刻度点 */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const angle = (i * 30 - 90) * (Math.PI / 180);
        const x = 45 + Math.cos(angle) * 28;
        const y = 45 + Math.sin(angle) * 28;
        return <circle key={i} cx={x} cy={y} r="2" fill="#1e40af" />;
      })}
      <line x1="45" y1="45" x2="45" y2="22" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="45" y1="45" x2="65" y2="50" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="45" cy="45" r="3.5" fill="#1e40af" />
    </g>
    {/* 立方体临摹 */}
    <g transform="translate(200 35)" fill="none" stroke="#1e40af" strokeWidth="2.5">
      {/* 立方体正面 */}
      <rect x="0" y="15" width="50" height="50" fill="#93c5fd" fillOpacity="0.4" />
      {/* 顶面 */}
      <path d="M0 15 L18 0 L68 0 L50 15 Z" fill="#3b82f6" fillOpacity="0.5" />
      {/* 侧面 */}
      <path d="M50 15 L68 0 L68 50 L50 65 Z" fill="#dbeafe" fillOpacity="0.5" />
    </g>
    {/* 连接点/轨迹 */}
    <g transform="translate(310 40)">
      <circle cx="10" cy="10" r="4" fill="#1e40af" />
      <circle cx="50" cy="15" r="4" fill="#1e40af" />
      <circle cx="30" cy="35" r="4" fill="#1e40af" />
      <circle cx="60" cy="45" r="4" fill="#1e40af" />
      <circle cx="20" cy="55" r="4" fill="#1e40af" />
      <path d="M10 10 L30 35 L20 55" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="4 2" />
      <path d="M50 15 L30 35 L60 45" stroke="#93c5fd" strokeWidth="2" fill="none" strokeDasharray="4 2" />
    </g>
    <circle cx="40" cy="130" r="3" fill="#93c5fd" />
    <circle cx="150" cy="128" r="4" fill="#3b82f6" />
    <circle cx="360" cy="125" r="3" fill="#93c5fd" />
  </svg>
);

export const Illust_stroop = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 彩色方块交错 - 代表颜色字干扰 */}
    <g transform="translate(60 35)">
      {/* 第一行 */}
      <rect x="0" y="0" width="50" height="30" fill="#ef4444" rx="4" />
      <rect x="60" y="0" width="50" height="30" fill="#3b82f6" rx="4" />
      <rect x="120" y="0" width="50" height="30" fill="#22c55e" rx="4" />
      <rect x="180" y="0" width="50" height="30" fill="#ef4444" rx="4" />
      <rect x="240" y="0" width="50" height="30" fill="#3b82f6" rx="4" />
      {/* 第二行 */}
      <rect x="25" y="40" width="50" height="30" fill="#22c55e" rx="4" />
      <rect x="85" y="40" width="50" height="30" fill="#ef4444" rx="4" />
      <rect x="145" y="40" width="50" height="30" fill="#3b82f6" rx="4" />
      <rect x="205" y="40" width="50" height="30" fill="#22c55e" rx="4" />
      {/* 第三行 */}
      <rect x="0" y="80" width="50" height="30" fill="#3b82f6" rx="4" />
      <rect x="60" y="80" width="50" height="30" fill="#22c55e" rx="4" />
      <rect x="120" y="80" width="50" height="30" fill="#ef4444" rx="4" />
      <rect x="180" y="80" width="50" height="30" fill="#3b82f6" rx="4" />
      <rect x="240" y="80" width="50" height="30" fill="#22c55e" rx="4" />
    </g>
    {/* 眼睛图标 - 观察 */}
    <g transform="translate(340 60)" fill="none" stroke="#1e40af" strokeWidth="2.5">
      <path d="M0 10 Q20 -10 40 10 Q20 30 0 10 Z" fill="#93c5fd" />
      <circle cx="20" cy="10" r="6" fill="#1e40af" />
      <circle cx="22" cy="8" r="2" fill="#fff" />
    </g>
    {/* 问号 - 干扰 */}
    <g transform="translate(30 100)">
      <circle cx="15" cy="15" r="14" fill="#1e40af" />
      <text x="15" y="21" fontSize="18" fill="#fff" textAnchor="middle" fontFamily="sans-serif" fontWeight="bold">
        ?
      </text>
    </g>
    <circle cx="370" cy="130" r="4" fill="#93c5fd" />
  </svg>
);

export const Illust_wcst = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 卡片 */}
    <g transform="translate(40 30)">
      {/* 卡片1 - 圆形 */}
      <rect x="0" y="0" width="80" height="60" rx="4" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <circle cx="40" cy="30" r="15" fill="#3b82f6" />
      {/* 卡片2 - 三角 */}
      <rect x="90" y="0" width="80" height="60" rx="4" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <polygon points="130,15 115,45 145,45" fill="#93c5fd" stroke="#1e40af" strokeWidth="2" />
      {/* 卡片3 - 方块 */}
      <rect x="180" y="0" width="80" height="60" rx="4" fill="#fff" stroke="#1e40af" strokeWidth="2" />
      <rect x="205" y="15" width="30" height="30" fill="#1e40af" />
    </g>
    {/* 分类堆 */}
    <g transform="translate(310 25)">
      {/* 堆1 */}
      <rect x="0" y="60" width="60" height="8" rx="2" fill="#93c5fd" />
      <rect x="3" y="52" width="60" height="8" rx="2" fill="#3b82f6" />
      <rect x="6" y="44" width="60" height="8" rx="2" fill="#1e40af" />
      <circle cx="30" cy="28" r="12" fill="#dbeafe" stroke="#1e40af" strokeWidth="2" strokeDasharray="3 2" />
      {/* 向下箭头 */}
      <path d="M30 5 L30 16 M25 11 L30 16 L35 11" stroke="#1e40af" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    {/* 底部装饰 */}
    <g transform="translate(40 110)">
      <rect x="0" y="0" width="30" height="20" rx="3" fill="#93c5fd" />
      <rect x="40" y="0" width="30" height="20" rx="3" fill="#3b82f6" />
      <circle cx="95" cy="10" r="10" fill="#93c5fd" />
      <polygon points="130,0 115,20 145,20" fill="#3b82f6" />
    </g>
    <circle cx="360" cy="130" r="4" fill="#93c5fd" />
    <circle cx="380" cy="120" r="3" fill="#3b82f6" />
  </svg>
);

export const Illust_creativity = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 大灯泡 */}
    <g transform="translate(160 15)">
      <circle cx="40" cy="40" r="35" fill="#93c5fd" />
      <circle cx="40" cy="40" r="28" fill="#3b82f6" />
      {/* 灯丝 */}
      <path d="M32 35 Q40 25 48 35 Q40 48 32 35" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M35 42 Q40 35 45 42" fill="none" stroke="#fff" strokeWidth="1.5" />
      {/* 灯座 */}
      <rect x="30" y="72" width="20" height="8" fill="#1e40af" />
      <rect x="32" y="80" width="16" height="5" fill="#1e40af" />
      <rect x="34" y="85" width="12" height="4" fill="#1e40af" />
    </g>
    {/* 发散光线/创意迸发 */}
    <g stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round">
      <line x1="200" y1="10" x2="200" y2="-2" />
      <line x1="200" y1="105" x2="200" y2="117" />
      <line x1="110" y1="57" x2="98" y2="57" />
      <line x1="290" y1="57" x2="302" y2="57" />
      {/* 对角光线 */}
      <line x1="145" y1="15" x2="137" y2="7" />
      <line x1="255" y1="15" x2="263" y2="7" />
      <line x1="145" y1="99" x2="137" y2="107" />
      <line x1="255" y1="99" x2="263" y2="107" />
    </g>
    {/* 小创意元素 */}
    <g fill="#3b82f6">
      <circle cx="80" cy="50" r="5" />
      <circle cx="320" cy="45" r="6" />
      <rect x="60" y="90" width="8" height="8" />
      <rect x="330" y="95" width="10" height="10" />
    </g>
    <g fill="#93c5fd">
      <circle cx="70" cy="80" r="4" />
      <circle cx="310" cy="100" r="5" />
    </g>
    {/* 星星点缀 */}
    <g fill="#1e40af">
      <path d="M50 40 L52 46 L58 46 L53 50 L55 56 L50 52 L45 56 L47 50 L42 46 L48 46 Z" />
      <path d="M350 70 L31.5 76 L37 76 L32.5 80 L34.5 86 L30 82 L25.5 86 L27.5 80 L23 76 L28.5 76 Z" transform="translate(320 0)" />
    </g>
  </svg>
);

export const Illust_learningstyle = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 视觉 - 眼睛 */}
    <g transform="translate(60 45)">
      <circle cx="35" cy="30" r="28" fill="#93c5fd" />
      <path d="M8 30 Q35 5 62 30 Q35 55 8 30 Z" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      <circle cx="35" cy="30" r="12" fill="#3b82f6" />
      <circle cx="35" cy="30" r="6" fill="#1e40af" />
      <circle cx="38" cy="27" r="2" fill="#fff" />
    </g>
    {/* 听觉 - 耳朵 */}
    <g transform="translate(175 35)">
      <circle cx="30" cy="40" r="30" fill="#93c5fd" />
      <path d="M30 15 C15 15 10 35 18 55 C25 70 42 72 48 60 C52 52 50 42 45 40 C42 38 40 42 42 48 C44 54 40 58 35 55 C28 50 28 35 35 30 C40 27 45 28 48 32 C48 22 42 15 30 15 Z" fill="#3b82f6" />
      <path d="M35 32 C32 34 31 40 33 46" fill="none" stroke="#1e40af" strokeWidth="2" />
    </g>
    {/* 动觉 - 手 */}
    <g transform="translate(290 40)">
      <circle cx="35" cy="35" r="30" fill="#93c5fd" />
      <path d="M20 50 L20 30 C20 26 23 24 25 28 L25 40 L25 20 C25 16 28 14 30 18 L30 38 L30 15 C30 11 33 9 35 13 L35 35 L35 18 C35 14 38 12 40 16 L40 36 L40 25 C40 21 43 19 45 23 L45 42 C45 52 38 58 30 58 C25 58 21 55 20 50 Z" fill="#3b82f6" />
      <path d="M28 50 L40 50" stroke="#1e40af" strokeWidth="2" />
    </g>
    {/* 连接线 */}
    <line x1="125" y1="75" x2="170" y2="75" stroke="#1e40af" strokeWidth="2" strokeDasharray="4 3" />
    <line x1="235" y1="75" x2="285" y2="75" stroke="#1e40af" strokeWidth="2" strokeDasharray="4 3" />
    <circle cx="40" cy="125" r="3" fill="#93c5fd" />
    <circle cx="200" cy="128" r="4" fill="#3b82f6" />
    <circle cx="360" cy="125" r="3" fill="#93c5fd" />
  </svg>
);

export const Illust_logicalreasoning = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 逻辑链条 - 三段论 */}
    <g transform="translate(40 35)">
      {/* 大前提 */}
      <rect x="0" y="0" width="100" height="28" rx="4" fill="#93c5fd" stroke="#1e40af" strokeWidth="2" />
      <circle cx="15" cy="14" r="6" fill="#1e40af" />
      <rect x="28" y="10" width="60" height="8" rx="2" fill="#1e40af" />
      {/* 箭头 */}
      <path d="M50 35 L50 48 M44 42 L50 48 L56 42" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 小前提 */}
      <rect x="0" y="56" width="100" height="28" rx="4" fill="#3b82f6" stroke="#1e40af" strokeWidth="2" />
      <rect x="15" y="66" width="70" height="8" rx="2" fill="#fff" />
      {/* 箭头 */}
      <path d="M50 91 L50 104 M44 98 L50 104 L56 98" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 结论 */}
      <rect x="0" y="112" width="100" height="28" rx="4" fill="#1e40af" />
      <rect x="15" y="122" width="70" height="8" rx="2" fill="#93c5fd" />
    </g>
    {/* 右侧逻辑符号 */}
    <g transform="translate(220 30)">
      {/* ∴ 因此符号风格 */}
      <circle cx="50" cy="20" r="6" fill="#1e40af" />
      <circle cx="30" cy="40" r="6" fill="#3b82f6" />
      <circle cx="70" cy="40" r="6" fill="#93c5fd" />
      {/* 逻辑链 */}
      <g transform="translate(10 60)">
        <rect x="0" y="0" width="120" height="4" rx="2" fill="#93c5fd" />
        <circle cx="0" cy="2" r="6" fill="#1e40af" />
        <circle cx="40" cy="2" r="6" fill="#3b82f6" />
        <circle cx="80" cy="2" r="6" fill="#3b82f6" />
        <circle cx="120" cy="2" r="6" fill="#1e40af" />
      </g>
      {/* 箭头 */}
      <path d="M100 25 L120 25 L115 20 M120 25 L115 30" stroke="#1e40af" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
    {/* 底部装饰 */}
    <g transform="translate(300 100)">
      <polygon points="0,15 15,0 30,15 15,30" fill="#3b82f6" />
      <rect x="45" y="8" width="20" height="20" fill="#93c5fd" />
      <circle cx="90" cy="18" r="10" fill="#1e40af" />
    </g>
    <circle cx="40" cy="128" r="3" fill="#93c5fd" />
  </svg>
);

export const Illust_wais_rc = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 成人头像 */}
    <g transform="translate(80 20)">
      {/* 头 */}
      <circle cx="45" cy="45" r="40" fill="#93c5fd" />
      {/* 头发 */}
      <path d="M15 35 Q20 10 45 8 Q70 10 75 35 Q70 25 60 22 Q50 18 45 22 Q35 18 25 22 Q20 25 15 35 Z" fill="#1e40af" />
      {/* 眼睛 */}
      <ellipse cx="32" cy="45" rx="4" ry="5" fill="#1e40af" />
      <ellipse cx="58" cy="45" rx="4" ry="5" fill="#1e40af" />
      {/* 鼻子 */}
      <path d="M45 50 L43 60 L47 60 Z" fill="#3b82f6" />
      {/* 嘴 */}
      <path d="M36 68 Q45 73 54 68" fill="none" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* 齿轮 */}
    <g transform="translate(230 35)">
      <circle cx="35" cy="35" r="28" fill="#3b82f6" />
      {/* 齿 */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i * 45) * (Math.PI / 180);
        const x = 35 + Math.cos(angle) * 28;
        const y = 35 + Math.sin(angle) * 28;
        return (
          <rect
            key={i}
            x={x - 4}
            y={y - 4}
            width="8"
            height="8"
            fill="#1e40af"
            transform={`rotate(${i * 45} ${x} ${y})`}
          />
        );
      })}
      <circle cx="35" cy="35" r="14" fill="#dbeafe" />
      <circle cx="35" cy="35" r="6" fill="#1e40af" />
    </g>
    {/* 拼图块 */}
    <g transform="translate(310 70)">
      <rect x="0" y="0" width="40" height="40" rx="3" fill="#93c5fd" />
      <circle cx="20" cy="0" r="7" fill="#93c5fd" />
      <rect x="13" y="-7" width="14" height="7" fill="#93c5fd" />
      <circle cx="40" cy="20" r="7" fill="#1e40af" />
      <rect x="40" y="13" width="7" height="14" fill="#1e40af" />
      {/* 拼图纹理 */}
      <path d="M8 30 L30 8" stroke="#3b82f6" strokeWidth="2" />
      <circle cx="12" cy="25" r="2" fill="#3b82f6" />
      <circle cx="28" cy="15" r="2" fill="#3b82f6" />
    </g>
    <circle cx="40" cy="128" r="4" fill="#93c5fd" />
    <circle cx="170" cy="125" r="3" fill="#3b82f6" />
  </svg>
);

export const Illust_wisc_cr = () => (
  <svg
    viewBox="0 0 400 150"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="400" height="150" fill="#dbeafe" />
    {/* 儿童头像 */}
    <g transform="translate(60 25)">
      <circle cx="40" cy="45" r="38" fill="#93c5fd" />
      {/* 儿童头发 - 更圆润 */}
      <path d="M12 35 Q15 8 40 5 Q65 8 68 35 Q62 20 50 18 Q45 12 40 15 Q35 12 30 18 Q18 20 12 35 Z" fill="#1e40af" />
      {/* 刘海 */}
      <path d="M20 28 Q30 18 40 22 Q50 18 60 28 L55 32 Q45 24 40 27 Q35 24 25 32 Z" fill="#3b82f6" />
      {/* 大眼睛 */}
      <circle cx="28" cy="45" r="6" fill="#fff" />
      <circle cx="52" cy="45" r="6" fill="#fff" />
      <circle cx="29" cy="46" r="3.5" fill="#1e40af" />
      <circle cx="53" cy="46" r="3.5" fill="#1e40af" />
      <circle cx="30" cy="45" r="1.5" fill="#fff" />
      <circle cx="54" cy="45" r="1.5" fill="#fff" />
      {/* 小鼻子 */}
      <circle cx="40" cy="55" r="2.5" fill="#3b82f6" />
      {/* 笑嘴 */}
      <path d="M30 65 Q40 75 50 65" fill="none" stroke="#1e40af" strokeWidth="2.5" strokeLinecap="round" />
      {/* 腮红 */}
      <circle cx="20" cy="58" r="4" fill="#fca5a5" opacity="0.6" />
      <circle cx="60" cy="58" r="4" fill="#fca5a5" opacity="0.6" />
    </g>
    {/* 灯泡 */}
    <g transform="translate(180 30)">
      <circle cx="30" cy="28" r="24" fill="#93c5fd" />
      <circle cx="30" cy="28" r="18" fill="#3b82f6" />
      <path d="M24 24 Q30 16 36 24 Q30 34 24 24" fill="none" stroke="#fff" strokeWidth="2" />
      <rect x="22" y="50" width="16" height="6" fill="#1e40af" />
      <rect x="24" y="56" width="12" height="4" fill="#1e40af" />
      <rect x="26" y="60" width="8" height="3" fill="#1e40af" />
    </g>
    {/* 积木 */}
    <g transform="translate(280 45)">
      {/* 积木1 */}
      <rect x="0" y="35" width="35" height="35" rx="3" fill="#1e40af" />
      <rect x="5" y="40" width="25" height="25" rx="2" fill="#3b82f6" />
      <circle cx="17.5" cy="52.5" r="6" fill="#93c5fd" />
      {/* 积木2 */}
      <rect x="40" y="15" width="35" height="35" rx="3" fill="#3b82f6" />
      <rect x="45" y="20" width="25" height="25" rx="2" fill="#93c5fd" />
      <polygon points="57.5,25 50,40 65,40" fill="#1e40af" />
      {/* 积木3 */}
      <rect x="80" y="40" width="30" height="30" rx="3" fill="#93c5fd" />
      <rect x="85" y="45" width="20" height="20" rx="2" fill="#1e40af" />
      <rect x="92" y="52" width="6" height="6" fill="#fff" />
    </g>
    <circle cx="35" cy="130" r="3" fill="#93c5fd" />
    <circle cx="160" cy="128" r="4" fill="#3b82f6" />
    <circle cx="360" cy="128" r="3" fill="#93c5fd" />
  </svg>
);
