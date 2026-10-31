import React from 'react';

import { Illust_scl90, Illust_sds, Illust_sas, Illust_hrsd, Illust_hama, Illust_mdq, Illust_phq9, Illust_gad7, Illust_epds, Illust_hcl32, Illust_bdi2, Illust_bai, Illust_cesd, Illust_dass21, Illust_maacl, Illust_madrs, Illust_ymrs, Illust_stai } from './batch-mood';
import { Illust_brms, Illust_saps, Illust_ybocs, Illust_panss, Illust_panss_sr, Illust_bprs, Illust_sans, Illust_mmpi2, Illust_ocd, Illust_mssmhs } from './batch-psychotic';
import { Illust_epq, Illust_mbti, Illust_bigfive, Illust_disc, Illust_enneagram, Illust_pf16, Illust_temperament, Illust_typea, Illust_dsq, Illust_bfi, Illust_pdq4, Illust_zan_bpd, Illust_bscs, Illust_defensive, Illust_baidu_search_self_test } from './batch-personality';
import { Illust_cbcl, Illust_ysr, Illust_conners, Illust_cdi, Illust_scared, Illust_rutter, Illust_sei, Illust_ippa } from './batch-children';
import { Illust_pcl5, Illust_ctq, Illust_pss, Illust_iesr, Illust_les, Illust_tcsq, Illust_asrs } from './batch-stress';
import { Illust_iq, Illust_raven, Illust_attention, Illust_memory, Illust_mmse, Illust_moca, Illust_stroop, Illust_wcst, Illust_creativity, Illust_learningstyle, Illust_logicalreasoning, Illust_wais_rc, Illust_wisc_cr } from './batch-cognitive';
import { Illust_adl, Illust_tess, Illust_psqi, Illust_isi, Illust_bss, Illust_ssi, Illust_audit, Illust_dast, Illust_dast_full, Illust_ssri, Illust_srs } from './batch-symptom';
import { Illust_eq, Illust_gaf, Illust_sdss, Illust_sf36, Illust_sf36_full, Illust_whoqol_bref, Illust_ssrs, Illust_lsr, Illust_gwb, Illust_fes } from './batch-social';
import { Illust_relationship, Illust_marriagequality, Illust_attachment, Illust_lovetriangle, Illust_mat, Illust_ecr, Illust_las } from './batch-marriage';
import { Illust_ias, Illust_ucla, Illust_its, Illust_shyness, Illust_iss, Illust_sad, Illust_ics } from './batch-interpersonal';
import { Illust_kinsey, Illust_sexualsatisfaction, Illust_bsri, Illust_sexualattitude, Illust_fsfi, Illust_malesexualconfidence } from './batch-sexual';
import { Illust_mbi, Illust_workstress, Illust_holland, Illust_jobsatisfaction, Illust_turnoverintention, Illust_organizationalcommitment, Illust_pcq24 } from './batch-career';
import { Illust_parentchild, Illust_parentingstyle, Illust_fad, Illust_sei as Illust_sei_p, Illust_ippa as Illust_ippa_p } from './batch-parenting';

const scaleIllustrations: Record<string, React.FC> = {
  scl90: Illust_scl90,
  sds: Illust_sds,
  sas: Illust_sas,
  hrsd: Illust_hrsd,
  hama: Illust_hama,
  mdq: Illust_mdq,
  phq9: Illust_phq9,
  gad7: Illust_gad7,
  epds: Illust_epds,
  hcl32: Illust_hcl32,
  bdi2: Illust_bdi2,
  bai: Illust_bai,
  cesd: Illust_cesd,
  dass21: Illust_dass21,
  maacl: Illust_maacl,
  madrs: Illust_madrs,
  ymrs: Illust_ymrs,
  stai: Illust_stai,
  brms: Illust_brms,
  saps: Illust_saps,
  ybocs: Illust_ybocs,
  panss: Illust_panss,
  panss_sr: Illust_panss_sr,
  bprs: Illust_bprs,
  sans: Illust_sans,
  mmpi2: Illust_mmpi2,
  ocd: Illust_ocd,
  mssmhs: Illust_mssmhs,
  epq: Illust_epq,
  mbti: Illust_mbti,
  bigfive: Illust_bigfive,
  disc: Illust_disc,
  enneagram: Illust_enneagram,
  pf16: Illust_pf16,
  temperament: Illust_temperament,
  typea: Illust_typea,
  dsq: Illust_dsq,
  bfi: Illust_bfi,
  pdq4: Illust_pdq4,
  zan_bpd: Illust_zan_bpd,
  bscs: Illust_bscs,
  defensive: Illust_defensive,
  baidu_search_self_test: Illust_baidu_search_self_test,
  cbcl: Illust_cbcl,
  ysr: Illust_ysr,
  conners: Illust_conners,
  cdi: Illust_cdi,
  scared: Illust_scared,
  rutter: Illust_rutter,
  sei: Illust_sei,
  ippa: Illust_ippa,
  pcl5: Illust_pcl5,
  ctq: Illust_ctq,
  pss: Illust_pss,
  iesr: Illust_iesr,
  les: Illust_les,
  tcsq: Illust_tcsq,
  asrs: Illust_asrs,
  iq: Illust_iq,
  raven: Illust_raven,
  attention: Illust_attention,
  memory: Illust_memory,
  mmse: Illust_mmse,
  moca: Illust_moca,
  stroop: Illust_stroop,
  wcst: Illust_wcst,
  creativity: Illust_creativity,
  learningstyle: Illust_learningstyle,
  logicalreasoning: Illust_logicalreasoning,
  wais_rc: Illust_wais_rc,
  wisc_cr: Illust_wisc_cr,
  adl: Illust_adl,
  tess: Illust_tess,
  psqi: Illust_psqi,
  isi: Illust_isi,
  bss: Illust_bss,
  ssi: Illust_ssi,
  audit: Illust_audit,
  dast: Illust_dast,
  dast_full: Illust_dast_full,
  ssri: Illust_ssri,
  srs: Illust_srs,
  eq: Illust_eq,
  gaf: Illust_gaf,
  sdss: Illust_sdss,
  sf36: Illust_sf36,
  sf36_full: Illust_sf36_full,
  whoqol_bref: Illust_whoqol_bref,
  ssrs: Illust_ssrs,
  lsr: Illust_lsr,
  gwb: Illust_gwb,
  fes: Illust_fes,
  relationship: Illust_relationship,
  marriagequality: Illust_marriagequality,
  attachment: Illust_attachment,
  lovetriangle: Illust_lovetriangle,
  mat: Illust_mat,
  ecr: Illust_ecr,
  las: Illust_las,
  ias: Illust_ias,
  ucla: Illust_ucla,
  its: Illust_its,
  shyness: Illust_shyness,
  iss: Illust_iss,
  sad: Illust_sad,
  ics: Illust_ics,
  kinsey: Illust_kinsey,
  sexualsatisfaction: Illust_sexualsatisfaction,
  bsri: Illust_bsri,
  sexualattitude: Illust_sexualattitude,
  fsfi: Illust_fsfi,
  malesexualconfidence: Illust_malesexualconfidence,
  mbi: Illust_mbi,
  workstress: Illust_workstress,
  holland: Illust_holland,
  jobsatisfaction: Illust_jobsatisfaction,
  turnoverintention: Illust_turnoverintention,
  organizationalcommitment: Illust_organizationalcommitment,
  pcq24: Illust_pcq24,
  parentchild: Illust_parentchild,
  parentingstyle: Illust_parentingstyle,
  fad: Illust_fad,
};

// ========== 程序化生成封面 ==========
// 基于量表 key + name + category 生成唯一的 SVG 封面
// 多层次渐变 + 抽象几何装饰 + 名称缩写，风格向真实质感插画靠拢

const categoryColors: Record<string, { primary: string; secondary: string; accent: string }> = {
  mood:       { primary: '#6366f1', secondary: '#8b5cf6', accent: '#ec4899' },
  anxiety:    { primary: '#0ea5e9', secondary: '#06b6d4', accent: '#22d3ee' },
  bipolar:    { primary: '#8b5cf6', secondary: '#f59e0b', accent: '#c084fc' },
  psychotic:  { primary: '#4f46e5', secondary: '#3730a3', accent: '#818cf8' },
  ocd:        { primary: '#7c3aed', secondary: '#5b21b6', accent: '#a78bfa' },
  personality:{ primary: '#8b5cf6', secondary: '#6366f1', accent: '#c4b5fd' },
  stress:     { primary: '#0d9488', secondary: '#14b8a6', accent: '#2dd4bf' },
  sleep:      { primary: '#1e3a8a', secondary: '#312e81', accent: '#fbbf24' },
  cognitive:  { primary: '#2563eb', secondary: '#1d4ed8', accent: '#60a5fa' },
  children:   { primary: '#f472b6', secondary: '#fb923c', accent: '#facc15' },
  addiction:  { primary: '#be185d', secondary: '#9d174d', accent: '#ec4899' },
  impulse:    { primary: '#dc2626', secondary: '#ea580c', accent: '#f97316' },
  eating:     { primary: '#059669', secondary: '#10b981', accent: '#34d399' },
  suicide:    { primary: '#dc2626', secondary: '#f87171', accent: '#fca5a5' },
  symptom:    { primary: '#b91c1c', secondary: '#991b1b', accent: '#f87171' },
  social:     { primary: '#0891b2', secondary: '#06b6d4', accent: '#67e8f9' },
  marriage:   { primary: '#ec4899', secondary: '#f472b6', accent: '#fbcfe8' },
  interpersonal:{ primary: '#0284c7', secondary: '#38bdf8', accent: '#7dd3fc' },
  sexual:     { primary: '#c026d3', secondary: '#d946ef', accent: '#f0abfc' },
  career:     { primary: '#1e40af', secondary: '#1d4ed8', accent: '#fbbf24' },
  parenting:  { primary: '#059669', secondary: '#34d399', accent: '#a3e635' },
};

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function extractShortName(name: string): string {
  const bracketMatch = name.match(/[（(]([A-Za-z0-9\-]+)[)）]/);
  if (bracketMatch) return bracketMatch[1].slice(0, 6);

  const chineseChars = name.match(/[\u4e00-\u9fa5]/g);
  if (chineseChars && chineseChars.length >= 2) return chineseChars.slice(0, 2).join('');

  return name.slice(0, 4);
}

export function generateProceduralCover(
  key: string,
  name: string,
  category: string,
): React.FC {
  const h = hashString(key + name + category);
  const colors = categoryColors[category] || categoryColors.mood;

  const variant = h % 8;
  const rotation = (h % 60) - 30;
  const scale = 0.8 + (h % 40) / 100;
  const gradAngle = h % 180;

  const displayText = extractShortName(name);

  const dotRows = 4 + (h % 3);
  const dotCols = 7 + (h % 4);

  const midCircle1X = 30 + (h % 60);
  const midCircle1Y = 15 + ((h >> 3) % 40);
  const midCircle1R = 6 + ((h >> 6) % 10);

  const midCircle2X = 340 - ((h >> 9) % 60);
  const midCircle2Y = 110 - ((h >> 12) % 30);
  const midCircle2R = 10 + ((h >> 15) % 12);

  const accentCircleX = 360 - ((h >> 4) % 40);
  const accentCircleY = 20 + ((h >> 7) % 30);
  const accentCircleR = 4 + ((h >> 10) % 6);

  const textSize = 40 + (h % 20);
  const textOpacity = 0.1 + ((h >> 5) % 10) / 100;

  const CoverComponent = () => (
    <svg
      viewBox="0 0 400 160"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient
          id={`bg-${key}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
          gradientTransform={`rotate(${gradAngle} 200 80)`}
        >
          <stop offset="0%" stopColor={colors.primary} />
          <stop offset="100%" stopColor={colors.secondary} />
        </linearGradient>
        <radialGradient id={`glow-${key}`} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={colors.accent} stopOpacity="0.25" />
          <stop offset="100%" stopColor={colors.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`toplight-${key}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="white" stopOpacity="0.15" />
          <stop offset="50%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`bottomshade-${key}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="50%" stopColor="black" stopOpacity="0" />
          <stop offset="100%" stopColor="black" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* 第1层：背景渐变 + 辉光 */}
      <rect width="400" height="160" fill={`url(#bg-${key})`} />
      <rect width="400" height="160" fill={`url(#glow-${key})`} />

      {/* 第2层：大型装饰图形（8种变体） */}
      <g
        transform={`translate(200, 80) rotate(${rotation}) scale(${scale})`}
      >
        {variant === 0 && (
          <>
            <circle cx="0" cy="0" r="70" fill="none" stroke="white" strokeOpacity="0.12" strokeWidth="2" />
            <circle cx="0" cy="0" r="52" fill="none" stroke="white" strokeOpacity="0.18" strokeWidth="2" />
            <circle cx="0" cy="0" r="34" fill="none" stroke="white" strokeOpacity="0.25" strokeWidth="2" />
            <circle cx="0" cy="0" r="16" fill="white" fillOpacity="0.08" />
          </>
        )}
        {variant === 1 && (
          <>
            <polygon
              points="0,-60 52,-30 52,30 0,60 -52,30 -52,-30"
              fill="white"
              fillOpacity="0.08"
              stroke="white"
              strokeOpacity="0.18"
              strokeWidth="2"
            />
            <polygon
              points="0,-40 35,-20 35,20 0,40 -35,20 -35,-20"
              fill="white"
              fillOpacity="0.12"
            />
            <polygon
              points="0,-20 17,-10 17,10 0,20 -17,10 -17,-10"
              fill="white"
              fillOpacity="0.15"
            />
          </>
        )}
        {variant === 2 && (
          <>
            <path d="M -160 0 Q -110 -35 -60 0 T 40 0 T 140 0 T 160 0" fill="none" stroke="white" strokeOpacity="0.18" strokeWidth="3" />
            <path d="M -160 25 Q -110 -10 -60 25 T 40 25 T 140 25 T 160 25" fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="2" />
            <path d="M -160 -25 Q -110 -60 -60 -25 T 40 -25 T 140 -25 T 160 -25" fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="2" />
            <path d="M -160 50 Q -110 15 -60 50 T 40 50 T 140 50 T 160 50" fill="none" stroke="white" strokeOpacity="0.1" strokeWidth="2" />
          </>
        )}
        {variant === 3 && (
          <>
            <polygon points="0,-65 50,0 0,65 -50,0" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.18" strokeWidth="2" />
            <polygon points="0,-42 32,0 0,42 -32,0" fill="white" fillOpacity="0.12" />
            <polygon points="0,-22 17,0 0,22 -17,0" fill="white" fillOpacity="0.18" />
            <line x1="-65" y1="0" x2="65" y2="0" stroke="white" strokeOpacity="0.1" strokeWidth="1" />
          </>
        )}
        {variant === 4 && (
          <>
            {Array.from({ length: dotRows }).map((_, i) =>
              Array.from({ length: dotCols }).map((_, j) => {
                const opacity = 0.08 + ((i + j) % 4) * 0.04;
                const cx = -((dotCols - 1) * 20) / 2 + j * 20;
                const cy = -((dotRows - 1) * 22) / 2 + i * 22;
                const r = 2.5 + ((i * 3 + j) % 3);
                return (
                  <circle
                    key={`${i}-${j}`}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="white"
                    fillOpacity={opacity}
                  />
                );
              }),
            )}
          </>
        )}
        {variant === 5 && (
          <>
            <line x1="-130" y1="0" x2="130" y2="0" stroke="white" strokeOpacity="0.12" strokeWidth="2" />
            <line x1="0" y1="-85" x2="0" y2="85" stroke="white" strokeOpacity="0.12" strokeWidth="2" />
            <line x1="-90" y1="-60" x2="90" y2="60" stroke="white" strokeOpacity="0.08" strokeWidth="1.5" />
            <line x1="-90" y1="60" x2="90" y2="-60" stroke="white" strokeOpacity="0.08" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="28" fill="none" stroke="white" strokeOpacity="0.2" strokeWidth="2" />
            <circle cx="0" cy="0" r="14" fill="white" fillOpacity="0.08" />
          </>
        )}
        {variant === 6 && (
          <>
            <polygon points="-120,55 -70,-25 -20,45" fill="white" fillOpacity="0.08" />
            <polygon points="-40,55 10,-35 60,45" fill="white" fillOpacity="0.12" />
            <polygon points="40,65 90,-15 140,55" fill="white" fillOpacity="0.08" />
            <polygon points="100,70 150,5 200,65" fill="white" fillOpacity="0.06" />
            <circle cx="0" cy="-50" r="4" fill="white" fillOpacity="0.4" />
            <circle cx="80" cy="-60" r="3" fill="white" fillOpacity="0.3" />
            <circle cx="-60" cy="-40" r="3" fill="white" fillOpacity="0.25" />
          </>
        )}
        {variant === 7 && (
          <>
            <path d="M 0 0 m 0 -55 a 55 55 0 1 1 -0.1 0" fill="none" stroke="white" strokeOpacity="0.15" strokeWidth="2" />
            <path d="M 0 0 m 0 -40 a 40 40 0 1 1 -0.1 0" fill="none" stroke="white" strokeOpacity="0.2" strokeWidth="2" />
            <path d="M 0 0 m 0 -26 a 26 26 0 1 1 -0.1 0" fill="none" stroke="white" strokeOpacity="0.25" strokeWidth="2" />
            <path d="M 0 0 m 0 -14 a 14 14 0 1 1 -0.1 0" fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="2" />
            <circle cx="0" cy="-55" r="3" fill={colors.accent} fillOpacity="0.6" />
          </>
        )}
      </g>

      {/* 第3层：中型装饰元素 */}
      <circle cx={midCircle1X} cy={midCircle1Y} r={midCircle1R} fill="white" fillOpacity="0.1" />
      <circle cx={midCircle2X} cy={midCircle2Y} r={midCircle2R} fill="white" fillOpacity="0.07" />
      <circle cx={accentCircleX} cy={accentCircleY} r={accentCircleR} fill={colors.accent} fillOpacity="0.35" />

      {/* 第4层：量表名称缩写 */}
      <text
        x="200"
        y="95"
        textAnchor="middle"
        fontSize={textSize}
        fontWeight="700"
        fill="white"
        fillOpacity={textOpacity}
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="2"
      >
        {displayText}
      </text>

      {/* 第5层：光影叠加 */}
      <rect width="400" height="160" fill={`url(#toplight-${key})`} />
      <rect width="400" height="160" fill={`url(#bottomshade-${key})`} />
    </svg>
  );

  return CoverComponent;
}

// 兜底默认封面（程序化风格，mood 分类基准）
export const DefaultIllustration = generateProceduralCover('default', '心理量表', 'mood');

export function getScaleIllustration(key: string): React.FC {
  return scaleIllustrations[key] || DefaultIllustration;
}

export default scaleIllustrations;
