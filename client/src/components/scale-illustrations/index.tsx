import React from 'react';

import { Illust_scl90, Illust_sds, Illust_sas, Illust_hrsd, Illust_hama, Illust_mdq, Illust_phq9, Illust_gad7, Illust_epds, Illust_hcl32, Illust_bdi2, Illust_bai, Illust_cesd, Illust_dass21, Illust_maacl, Illust_madrs, Illust_ymrs, Illust_stai, Illust_mrs, Illust_panic_pdss, Illust_hamd_24 } from './batch-mood';
import { Illust_brms, Illust_saps, Illust_ybocs, Illust_panss, Illust_panss_sr, Illust_bprs, Illust_sans, Illust_mmpi2, Illust_ocd, Illust_mssmhs, Illust_foci } from './batch-psychotic';
import { Illust_epq, Illust_mbti, Illust_bigfive, Illust_disc, Illust_enneagram, Illust_pf16, Illust_temperament, Illust_typea, Illust_dsq, Illust_bfi, Illust_pdq4, Illust_zan_bpd, Illust_bscs, Illust_defensive, Illust_baidu_search_self_test, Illust_rorschach, Illust_bis_11 } from './batch-personality';
import { Illust_cbcl, Illust_ysr, Illust_conners, Illust_cdi, Illust_scared, Illust_rutter, Illust_sei, Illust_ippa } from './batch-children';
import { Illust_pcl5, Illust_ctq, Illust_pss, Illust_iesr, Illust_les, Illust_tcsq, Illust_asrs } from './batch-stress';
import { Illust_iq, Illust_raven, Illust_attention, Illust_memory, Illust_mmse, Illust_moca, Illust_stroop, Illust_wcst, Illust_creativity, Illust_learningstyle, Illust_logicalreasoning, Illust_wais_rc, Illust_wisc_cr, Illust_cdr } from './batch-cognitive';
import { Illust_adl, Illust_tess, Illust_psqi, Illust_isi, Illust_bss, Illust_ssi, Illust_audit, Illust_dast, Illust_dast_full, Illust_ssri, Illust_srs, Illust_cssrs, Illust_edi_s } from './batch-symptom';
import { Illust_eq, Illust_gaf, Illust_sdss, Illust_sf36, Illust_sf36_full, Illust_whoqol_bref, Illust_ssrs, Illust_lsr, Illust_gwb, Illust_fes } from './batch-social';
import { Illust_relationship, Illust_marriagequality, Illust_attachment, Illust_lovetriangle, Illust_mat, Illust_ecr, Illust_las } from './batch-marriage';
import { Illust_ias, Illust_ucla, Illust_its, Illust_shyness, Illust_iss, Illust_sad, Illust_ics } from './batch-interpersonal';
import { Illust_kinsey, Illust_sexualsatisfaction, Illust_bsri, Illust_sexualattitude, Illust_fsfi, Illust_malesexualconfidence, Illust_sps, Illust_sast, Illust_csbs, Illust_dsfi, Illust_gidyq, Illust_iief5, Illust_sf_brief } from './batch-sexual';
import { Illust_mbi, Illust_workstress, Illust_holland, Illust_jobsatisfaction, Illust_turnoverintention, Illust_organizationalcommitment, Illust_pcq24 } from './batch-career';
import { Illust_parentchild, Illust_parentingstyle, Illust_fad, Illust_sei as Illust_sei_p, Illust_ippa as Illust_ippa_p } from './batch-parenting';
import { Image } from '@client/src/components/ui/image';

const scaleIllustrations: Record<string, React.FC> = {
  scl90: Illust_scl90,
  sds: Illust_sds,
  sas: Illust_sas,
  hrsd: Illust_hrsd,
  hamd_24: Illust_hamd_24,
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
  rorschach: Illust_rorschach,
  bis_11: Illust_bis_11,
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
  foci: Illust_foci,
  mrs: Illust_mrs,
  cssrs: Illust_cssrs,
  cdr: Illust_cdr,
  edi_s: Illust_edi_s,
  panic_pdss: Illust_panic_pdss,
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
  sps: Illust_sps,
  sast_20: Illust_sast,
  csbs_18: Illust_csbs,
  dsfi_15: Illust_dsfi,
  gidyq_20: Illust_gidyq,
  iief_5: Illust_iief5,
  sf_brief: Illust_sf_brief,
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

// ========== 分类主题插画 ==========
const CATEGORY_ILLUSTRATIONS: Record<string, string[]> = {
  anxiety: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4uxnnmofy_ve_miaoda',
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4tqhbwgbo_ve_miaoda',
  ],
  mood: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4tj4hlihq_ve_miaoda',
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4tkdlswcq_ve_miaoda',
  ],
  sleep: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4vavy4seo_ve_miaoda',
  ],
  children: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4un5zambq_ve_miaoda',
  ],
  personality: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u3wll6ha_ve_miaoda',
  ],
  stress: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4ttwaeygq_ve_miaoda',
  ],
  bipolar: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4tpz3sshq_ve_miaoda',
  ],
  psychotic: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u6blpghi_ve_miaoda',
  ],
  ocd: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u4ra4cfg_ve_miaoda',
  ],
  cognitive: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u5cgdcjg_ve_miaoda',
  ],
  addiction: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4uxoo4sfi_ve_miaoda',
  ],
  eating: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4ufz4pwhq_ve_miaoda',
  ],
  suicide: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u5cgqaey_ve_miaoda',
  ],
  symptom: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u57bqqgi_ve_miaoda',
  ],
  social: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4ug753ebi_ve_miaoda',
  ],
  marriage: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4tzqqfscq_ve_miaoda',
  ],
  interpersonal: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4uxtt34dq_ve_miaoda',
  ],
  sexual: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u64ioobq_ve_miaoda',
  ],
  career: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4u5uujskg_ve_miaoda',
  ],
  parenting: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4t7lynkdo_ve_miaoda',
  ],
  impulse: [
    '/spark/app/app_17g2wq2fxk3/runtime/api/v1/storage/object/bucket_aadk2bm72wsjq_static/static%2Faadk4uyifvaoi_ve_miaoda',
  ],
};

const FALLBACK_ILLUSTRATION = CATEGORY_ILLUSTRATIONS.mood[0];

export function generateProceduralCover(
  key: string,
  _name: string,
  category: string,
): React.FC {
  const h = hashString(key + category);
  const colors = categoryColors[category] || categoryColors.mood;
  const illustrations = CATEGORY_ILLUSTRATIONS[category] || [FALLBACK_ILLUSTRATION];

  // 差异化维度
  const imgIndex = h % illustrations.length;
  const imgSrc = illustrations[imgIndex];

  // 裁切位置：9 种（左/中/右 × 上/中/下）
  const cropVariant = h % 9;
  const cropX = [-10, 0, 10][cropVariant % 3];
  const cropY = [-10, 0, 10][Math.floor(cropVariant / 3)];

  // 缩放比例：1.05 - 1.2
  const imgScale = 1.05 + ((h >> 3) % 16) / 100;

  // 色调叠加：6 种变体
  const tintVariant = (h >> 6) % 6;
  const tintOptions: Array<{ color: string; opacity: number; blend: string }> = [
    { color: colors.primary, opacity: 0.2, blend: 'overlay' },
    { color: colors.secondary, opacity: 0.18, blend: 'soft-light' },
    { color: colors.accent, opacity: 0.15, blend: 'overlay' },
    { color: colors.primary, opacity: 0.15, blend: 'soft-light' },
    { color: colors.secondary, opacity: 0.22, blend: 'overlay' },
    { color: colors.accent, opacity: 0.2, blend: 'soft-light' },
  ];
  const tint = tintOptions[tintVariant];

  // 装饰元素：6 种变体
  const decorVariant = (h >> 9) % 6;
  const decorX = 10 + ((h >> 12) % 80);
  const decorY = 10 + ((h >> 15) % 70);
  const decorOpacity = 0.06 + ((h >> 18) % 5) / 100;

  const CoverComponent = () => (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* 第1层：主题插画 */}
      <Image
        src={imgSrc}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate(${cropX}%, ${cropY}%) scale(${imgScale})`,
        }}
      />

      {/* 第2层：色调叠加 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: tint.color,
          opacity: tint.opacity,
          mixBlendMode: tint.blend as React.CSSProperties['mixBlendMode'],
        }}
      />

      {/* 第3层：SVG 几何装饰元素（低透明度，微妙点缀） */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 400 160"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: 'absolute',
          inset: 0,
        }}
      >
        {/* 光点装饰 */}
        {decorVariant === 0 && (
          <g transform={`translate(${decorX * 4}, ${decorY * 1.6})`}>
            {Array.from({ length: 8 }).map((_, i) => {
              const cx = (i * 47) % 380;
              const cy = ((i * 23) % 140) + 10;
              const r = 2 + (i % 3);
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="white"
                  fillOpacity={decorOpacity + 0.02}
                />
              );
            })}
          </g>
        )}

        {/* 波浪线装饰 */}
        {decorVariant === 1 && (
          <g transform={`translate(0, ${(decorY - 40) * 0.8})`}>
            <path
              d="M 0 80 Q 100 40 200 80 T 400 80"
              fill="none"
              stroke="white"
              strokeOpacity={decorOpacity + 0.04}
              strokeWidth="2"
            />
            <path
              d="M 0 100 Q 100 60 200 100 T 400 100"
              fill="none"
              stroke="white"
              strokeOpacity={decorOpacity + 0.02}
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* 几何边框装饰 */}
        {decorVariant === 2 && (
          <g>
            <rect
              x={decorX * 0.4}
              y={decorY * 0.3}
              width={400 - decorX * 0.8}
              height={160 - decorY * 0.6}
              fill="none"
              stroke="white"
              strokeOpacity={decorOpacity + 0.03}
              strokeWidth="1"
            />
            <rect
              x={decorX * 0.8}
              y={decorY * 0.6}
              width={400 - decorX * 1.6}
              height={160 - decorY * 1.2}
              fill="none"
              stroke="white"
              strokeOpacity={decorOpacity}
              strokeWidth="0.5"
            />
          </g>
        )}

        {/* 放射线条装饰 */}
        {decorVariant === 3 && (
          <g transform={`translate(${decorX * 2}, ${decorY})`}>
            {Array.from({ length: 10 }).map((_, i) => {
              const angle = (i * 36) * (Math.PI / 180);
              const x2 = Math.cos(angle) * 50;
              const y2 = Math.sin(angle) * 50;
              return (
                <line
                  key={i}
                  x1="0"
                  y1="0"
                  x2={x2}
                  y2={y2}
                  stroke="white"
                  strokeOpacity={decorOpacity + 0.03}
                  strokeWidth="1"
                />
              );
            })}
          </g>
        )}

        {/* 气泡装饰 */}
        {decorVariant === 4 && (
          <g transform={`translate(${decorX * 3}, ${decorY})`}>
            <circle cx="0" cy="0" r="20" fill="none" stroke="white" strokeOpacity={decorOpacity + 0.04} strokeWidth="1" />
            <circle cx="35" cy="25" r="12" fill="none" stroke="white" strokeOpacity={decorOpacity + 0.02} strokeWidth="1" />
            <circle cx="-20" cy="40" r="8" fill="none" stroke="white" strokeOpacity={decorOpacity} strokeWidth="0.5" />
            <circle cx="50" cy="-10" r="6" fill="none" stroke="white" strokeOpacity={decorOpacity + 0.03} strokeWidth="0.5" />
          </g>
        )}

        {/* 粒子装饰 */}
        {decorVariant === 5 && (
          <g>
            {Array.from({ length: 15 }).map((_, i) => {
              const cx = ((i * 73 + h) % 380) + 10;
              const cy = ((i * 37 + (h >> 3)) % 140) + 10;
              const r = 1 + (i % 2);
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="white"
                  fillOpacity={decorOpacity + 0.02 + (i % 3) * 0.01}
                />
              );
            })}
          </g>
        )}
      </svg>

      {/* 第4层：光影渐变叠加（顶部高光 + 底部暗角） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.18) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );

  return CoverComponent;
}

// 兜底默认封面（程序化风格，mood 分类基准）
export const DefaultIllustration = generateProceduralCover('default', '心理量表', 'mood');

export function getScaleIllustration(key: string): React.FC {
  return scaleIllustrations[key] || DefaultIllustration;
}

export default scaleIllustrations;
