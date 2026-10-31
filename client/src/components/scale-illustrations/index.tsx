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

// ========== 分类主题封面 ==========
// 抽象几何风格，无人形图案，医疗蓝为主色调

const IllustCategory_mood: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="mood-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
      <radialGradient id="mood-ripple1" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="160" fill="url(#mood-bg)" />
    <circle cx="200" cy="80" r="70" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.25" />
    <circle cx="200" cy="80" r="50" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.35" />
    <circle cx="200" cy="80" r="30" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.5" />
    <path d="M200 62 C 185 50, 170 60, 170 78 C 170 95, 200 112, 200 112 C 200 112, 230 95, 230 78 C 230 60, 215 50, 200 62 Z" fill="#f472b6" opacity="0.85" />
    <circle cx="340" cy="40" r="35" fill="url(#mood-ripple1)" />
    <circle cx="60" cy="120" r="25" fill="url(#mood-ripple1)" />
  </svg>
);

const IllustCategory_anxiety: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="anx-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0891b2" />
        <stop offset="100%" stopColor="#06b6d4" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#anx-bg)" />
    <circle cx="200" cy="80" r="65" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.2" />
    <circle cx="200" cy="80" r="50" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.3" />
    <circle cx="200" cy="80" r="35" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.45" />
    <circle cx="200" cy="80" r="20" fill="#ffffff" opacity="0.6" />
    <path d="M 280 40 Q 310 60 280 80" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.4" />
    <path d="M 120 80 Q 90 100 120 120" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.4" />
    <circle cx="320" cy="120" r="3" fill="#ffffff" opacity="0.6" />
    <circle cx="80" cy="40" r="2" fill="#ffffff" opacity="0.5" />
    <circle cx="350" cy="70" r="2.5" fill="#ffffff" opacity="0.4" />
  </svg>
);

const IllustCategory_bipolar: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bip-top" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
      <linearGradient id="bip-bot" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fb923c" />
        <stop offset="100%" stopColor="#f97316" />
      </linearGradient>
    </defs>
    <rect width="400" height="80" fill="url(#bip-top)" />
    <rect y="80" width="400" height="80" fill="url(#bip-bot)" />
    <circle cx="200" cy="80" r="50" fill="#1e3a8a" />
    <circle cx="200" cy="80" r="50" fill="url(#bip-bot)" opacity="0" />
    <path d="M 200 30 A 50 50 0 0 1 200 130 A 25 25 0 0 1 200 80 A 25 25 0 0 0 200 30" fill="#fb923c" />
    <circle cx="200" cy="55" r="8" fill="#1e3a8a" />
    <circle cx="200" cy="105" r="8" fill="#fb923c" />
    <circle cx="60" cy="40" r="15" fill="#ffffff" opacity="0.1" />
    <circle cx="340" cy="120" r="20" fill="#ffffff" opacity="0.1" />
  </svg>
);

const IllustCategory_psychotic: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="psy-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#psy-bg)" />
    <circle cx="200" cy="80" r="55" fill="none" stroke="#60a5fa" strokeWidth="1.5" opacity="0.5" />
    <circle cx="200" cy="80" r="40" fill="none" stroke="#60a5fa" strokeWidth="1.5" opacity="0.6" />
    <circle cx="200" cy="80" r="25" fill="none" stroke="#60a5fa" strokeWidth="1.5" opacity="0.7" />
    <circle cx="200" cy="80" r="10" fill="#93c5fd" opacity="0.8" />
    <path d="M 200 25 L 200 15 M 200 145 L 200 135 M 25 80 L 35 80 M 375 80 L 365 80" stroke="#60a5fa" strokeWidth="1.5" opacity="0.4" />
    <path d="M 140 80 m -6 0 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0" fill="#60a5fa" opacity="0.3" />
    <path d="M 260 80 m -6 0 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0" fill="#60a5fa" opacity="0.3" />
    <circle cx="200" cy="30" r="3" fill="#60a5fa" opacity="0.4" />
    <circle cx="200" cy="130" r="3" fill="#60a5fa" opacity="0.4" />
  </svg>
);

const IllustCategory_ocd: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ocd-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4338ca" />
        <stop offset="100%" stopColor="#6366f1" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#ocd-bg)" />
    <circle cx="200" cy="80" r="50" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.25" />
    <circle cx="200" cy="80" r="35" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.4" />
    <circle cx="200" cy="80" r="20" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.6" />
    <path d="M 200 60 A 20 20 0 0 1 220 80" stroke="#fbbf24" strokeWidth="3" fill="none" strokeLinecap="round" />
    <polygon points="218,74 225,80 218,86" fill="#fbbf24" />
    <circle cx="100" cy="50" r="4" fill="#ffffff" opacity="0.4" />
    <circle cx="300" cy="110" r="5" fill="#ffffff" opacity="0.3" />
    <circle cx="350" cy="40" r="3" fill="#ffffff" opacity="0.5" />
  </svg>
);

const IllustCategory_personality: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="per-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6d28d9" />
        <stop offset="100%" stopColor="#8b5cf6" />
      </linearGradient>
      <linearGradient id="per-dia" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#c4b5fd" />
        <stop offset="100%" stopColor="#a78bfa" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#per-bg)" />
    <polygon points="200,30 260,60 260,100 200,130 140,100 140,60" fill="url(#per-dia)" opacity="0.85" />
    <line x1="200" y1="30" x2="200" y2="130" stroke="#ffffff" strokeWidth="1" opacity="0.4" />
    <line x1="140" y1="60" x2="260" y2="100" stroke="#ffffff" strokeWidth="1" opacity="0.3" />
    <line x1="260" y1="60" x2="140" y2="100" stroke="#ffffff" strokeWidth="1" opacity="0.3" />
    <polygon points="200,30 230,45 200,60 170,45" fill="#ffffff" opacity="0.15" />
    <circle cx="70" cy="40" r="20" fill="#ffffff" opacity="0.1" />
    <circle cx="330" cy="120" r="25" fill="#ffffff" opacity="0.08" />
  </svg>
);

const IllustCategory_stress: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="str-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#064e3b" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#str-bg)" />
    <path d="M 0 120 L 80 60 L 140 100 L 200 40 L 260 85 L 320 50 L 400 110 L 400 160 L 0 160 Z" fill="#10b981" opacity="0.4" />
    <path d="M 0 135 L 70 90 L 130 115 L 200 70 L 270 100 L 340 80 L 400 125 L 400 160 L 0 160 Z" fill="#34d399" opacity="0.5" />
    <polygon points="200,35 225,75 175,75" fill="#fbbf24" opacity="0.6" />
    <circle cx="200" cy="60" r="5" fill="#ffffff" opacity="0.8" />
    <circle cx="60" cy="50" r="8" fill="#ffffff" opacity="0.15" />
    <circle cx="340" cy="35" r="12" fill="#ffffff" opacity="0.1" />
  </svg>
);

const IllustCategory_sleep: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="slp-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1e1b4b" />
        <stop offset="100%" stopColor="#312e81" />
      </linearGradient>
      <radialGradient id="slp-moon" cx="30%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="100%" stopColor="#fcd34d" />
      </radialGradient>
    </defs>
    <rect width="400" height="160" fill="url(#slp-bg)" />
    <circle cx="150" cy="75" r="35" fill="url(#slp-moon)" />
    <circle cx="165" cy="65" r="30" fill="#312e81" />
    <circle cx="290" cy="50" r="3" fill="#fef3c7" opacity="0.8" />
    <circle cx="330" cy="90" r="2" fill="#fef3c7" opacity="0.6" />
    <circle cx="270" cy="110" r="2.5" fill="#fef3c7" opacity="0.7" />
    <circle cx="350" cy="35" r="2" fill="#fef3c7" opacity="0.5" />
    <circle cx="80" cy="40" r="2" fill="#fef3c7" opacity="0.6" />
    <circle cx="50" cy="100" r="1.5" fill="#fef3c7" opacity="0.5" />
    <text x="300" y="95" fontFamily="serif" fontSize="28" fontWeight="bold" fill="#fbbf24" opacity="0.8">Z</text>
    <text x="325" y="60" fontFamily="serif" fontSize="20" fontWeight="bold" fill="#fbbf24" opacity="0.6">z</text>
  </svg>
);

const IllustCategory_cognitive: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="cog-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0c4a6e" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#cog-bg)" />
    <circle cx="120" cy="60" r="6" fill="#7dd3fc" />
    <circle cx="200" cy="40" r="7" fill="#7dd3fc" />
    <circle cx="280" cy="65" r="5" fill="#7dd3fc" />
    <circle cx="150" cy="100" r="5" fill="#7dd3fc" />
    <circle cx="220" cy="115" r="6" fill="#7dd3fc" />
    <circle cx="290" cy="100" r="7" fill="#7dd3fc" />
    <circle cx="340" cy="80" r="4" fill="#7dd3fc" />
    <circle cx="70" cy="90" r="4" fill="#7dd3fc" />
    <circle cx="200" cy="80" r="8" fill="#38bdf8" />
    <line x1="120" y1="60" x2="200" y2="40" stroke="#7dd3fc" strokeWidth="1" opacity="0.5" />
    <line x1="200" y1="40" x2="280" y2="65" stroke="#7dd3fc" strokeWidth="1" opacity="0.5" />
    <line x1="120" y1="60" x2="150" y2="100" stroke="#7dd3fc" strokeWidth="1" opacity="0.4" />
    <line x1="150" y1="100" x2="220" y2="115" stroke="#7dd3fc" strokeWidth="1" opacity="0.5" />
    <line x1="220" y1="115" x2="290" y2="100" stroke="#7dd3fc" strokeWidth="1" opacity="0.5" />
    <line x1="290" y1="100" x2="280" y2="65" stroke="#7dd3fc" strokeWidth="1" opacity="0.4" />
    <line x1="200" y1="80" x2="200" y2="40" stroke="#7dd3fc" strokeWidth="1" opacity="0.6" />
    <line x1="200" y1="80" x2="220" y2="115" stroke="#7dd3fc" strokeWidth="1" opacity="0.6" />
    <line x1="200" y1="80" x2="280" y2="65" stroke="#7dd3fc" strokeWidth="1" opacity="0.5" />
    <line x1="70" y1="90" x2="120" y2="60" stroke="#7dd3fc" strokeWidth="1" opacity="0.3" />
    <line x1="290" y1="100" x2="340" y2="80" stroke="#7dd3fc" strokeWidth="1" opacity="0.4" />
  </svg>
);

const IllustCategory_children: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="chd-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="100%" stopColor="#bae6fd" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#chd-bg)" />
    <path d="M 60 100 Q 100 40 160 100" stroke="#ef4444" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M 90 100 Q 130 50 190 100" stroke="#f97316" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M 120 100 Q 170 60 220 100" stroke="#eab308" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M 150 100 Q 200 70 250 100" stroke="#22c55e" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M 180 100 Q 230 55 280 100" stroke="#3b82f6" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M 210 100 Q 260 45 310 100" stroke="#8b5cf6" strokeWidth="6" fill="none" strokeLinecap="round" />
    <polygon points="340,50 347,65 363,65 350,74 355,90 340,80 325,90 330,74 317,65 333,65" fill="#fbbf24" />
    <circle cx="55" cy="50" r="12" fill="#f87171" opacity="0.7" />
    <rect x="320" y="110" width="18" height="18" rx="3" fill="#4ade80" opacity="0.8" transform="rotate(15 329 119)" />
    <circle cx="80" cy="125" r="8" fill="#60a5fa" opacity="0.7" />
  </svg>
);

const IllustCategory_addiction: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="add-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#581c87" />
        <stop offset="100%" stopColor="#7e22ce" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#add-bg)" />
    <path d="M 200 80 m -55 0 a 55 55 0 1 1 110 0 a 55 55 0 1 1 -110 0" fill="none" stroke="#c084fc" strokeWidth="2" opacity="0.3" strokeDasharray="4 4" />
    <path d="M 200 80 m -40 0 a 40 40 0 1 1 80 0 a 40 40 0 1 1 -80 0" fill="none" stroke="#c084fc" strokeWidth="2" opacity="0.45" />
    <path d="M 200 80 m -25 0 a 25 25 0 1 1 50 0 a 25 25 0 1 1 -50 0" fill="none" stroke="#e9d5ff" strokeWidth="2.5" opacity="0.6" />
    <path d="M 200 80 m -10 0 a 10 10 0 1 1 20 0 a 10 10 0 1 1 -20 0" fill="#f0abfc" opacity="0.8" />
    <path d="M 200 30 Q 280 50 260 100 Q 240 135 200 130 Q 170 125 180 95 Q 190 70 210 70 Q 225 70 220 85 Q 215 95 205 90" stroke="#f0abfc" strokeWidth="2" fill="none" opacity="0.5" />
    <circle cx="70" cy="50" r="15" fill="#ffffff" opacity="0.08" />
    <circle cx="330" cy="110" r="20" fill="#ffffff" opacity="0.06" />
  </svg>
);

const IllustCategory_impulse: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="imp-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9a3412" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
      <linearGradient id="imp-bolt" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#fbbf24" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#imp-bg)" />
    <polygon points="200,20 170,85 200,85 185,140 240,70 210,70 225,20" fill="url(#imp-bolt)" />
    <polygon points="200,20 185,65 215,65 225,20" fill="#fef9c3" opacity="0.6" />
    <circle cx="100" cy="40" r="20" fill="#ffffff" opacity="0.1" />
    <circle cx="300" cy="120" r="25" fill="#ffffff" opacity="0.08" />
    <line x1="60" y1="80" x2="80" y2="80" stroke="#fde047" strokeWidth="2" opacity="0.5" />
    <line x1="55" y1="70" x2="70" y2="70" stroke="#fde047" strokeWidth="1.5" opacity="0.4" />
    <line x1="330" y1="60" x2="350" y2="60" stroke="#fde047" strokeWidth="2" opacity="0.5" />
    <line x1="340" y1="45" x2="355" y2="45" stroke="#fde047" strokeWidth="1.5" opacity="0.4" />
  </svg>
);

const IllustCategory_eating: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="eat-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0d9488" />
        <stop offset="100%" stopColor="#2dd4bf" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#eat-bg)" />
    <ellipse cx="200" cy="95" rx="70" ry="20" fill="#ffffff" opacity="0.9" />
    <ellipse cx="200" cy="90" rx="70" ry="20" fill="#ccfbf1" opacity="0.95" />
    <line x1="200" y1="30" x2="200" y2="70" stroke="#ffffff" strokeWidth="3" opacity="0.7" />
    <circle cx="200" cy="25" r="10" fill="#ffffff" opacity="0.8" />
    <circle cx="170" cy="88" r="6" fill="#5eead4" opacity="0.8" />
    <circle cx="215" cy="85" r="5" fill="#2dd4bf" opacity="0.7" />
    <circle cx="235" cy="90" r="4" fill="#14b8a6" opacity="0.6" />
    <path d="M 80 60 L 80 100 M 60 80 L 100 80" stroke="#ffffff" strokeWidth="2" opacity="0.5" />
    <circle cx="80" cy="80" r="22" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.35" />
    <circle cx="320" cy="80" r="22" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.35" />
    <path d="M 300 80 L 340 80" stroke="#ffffff" strokeWidth="2" opacity="0.5" />
  </svg>
);

const IllustCategory_suicide: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sui-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="100%" stopColor="#f87171" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#sui-bg)" />
    <circle cx="200" cy="80" r="45" fill="none" stroke="#fef3c7" strokeWidth="6" opacity="0.9" />
    <circle cx="200" cy="80" r="35" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.5" />
    <path d="M 200 55 L 200 105 M 175 80 L 225 80" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
    <path d="M 130 60 Q 100 80 130 100" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.6" />
    <path d="M 270 60 Q 300 80 270 100" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.6" />
    <circle cx="70" cy="50" r="15" fill="#fef3c7" opacity="0.2" />
    <circle cx="330" cy="110" r="18" fill="#fef3c7" opacity="0.15" />
  </svg>
);

const IllustCategory_symptom: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sym-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7f1d1d" />
        <stop offset="100%" stopColor="#b91c1c" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#sym-bg)" />
    <circle cx="200" cy="80" r="50" fill="none" stroke="#fca5a5" strokeWidth="2" opacity="0.4" />
    <circle cx="200" cy="80" r="35" fill="none" stroke="#fca5a5" strokeWidth="2" opacity="0.6" />
    <circle cx="200" cy="80" r="20" fill="#fecaca" opacity="0.85" />
    <circle cx="200" cy="80" r="8" fill="#dc2626" opacity="0.9" />
    <line x1="200" y1="25" x2="200" y2="15" stroke="#fca5a5" strokeWidth="2" opacity="0.5" />
    <line x1="200" y1="145" x2="200" y2="135" stroke="#fca5a5" strokeWidth="2" opacity="0.5" />
    <line x1="385" y1="80" x2="375" y2="80" stroke="#fca5a5" strokeWidth="2" opacity="0.5" />
    <line x1="15" y1="80" x2="25" y2="80" stroke="#fca5a5" strokeWidth="2" opacity="0.5" />
    <circle cx="80" cy="50" r="4" fill="#fecaca" opacity="0.5" />
    <circle cx="320" cy="110" r="5" fill="#fecaca" opacity="0.4" />
    <circle cx="340" cy="45" r="3" fill="#fecaca" opacity="0.6" />
  </svg>
);

const IllustCategory_social: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="soc-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0f766e" />
        <stop offset="100%" stopColor="#14b8a6" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#soc-bg)" />
    <circle cx="100" cy="70" r="8" fill="#99f6e4" />
    <circle cx="180" cy="50" r="6" fill="#99f6e4" />
    <circle cx="250" cy="65" r="7" fill="#99f6e4" />
    <circle cx="320" cy="55" r="5" fill="#99f6e4" />
    <circle cx="140" cy="105" r="6" fill="#99f6e4" />
    <circle cx="210" cy="115" r="7" fill="#99f6e4" />
    <circle cx="290" cy="105" r="8" fill="#99f6e4" />
    <circle cx="350" cy="100" r="5" fill="#99f6e4" />
    <circle cx="60" cy="100" r="5" fill="#99f6e4" />
    <line x1="100" y1="70" x2="180" y2="50" stroke="#99f6e4" strokeWidth="1" opacity="0.5" />
    <line x1="180" y1="50" x2="250" y2="65" stroke="#99f6e4" strokeWidth="1" opacity="0.5" />
    <line x1="250" y1="65" x2="320" y2="55" stroke="#99f6e4" strokeWidth="1" opacity="0.4" />
    <line x1="100" y1="70" x2="140" y2="105" stroke="#99f6e4" strokeWidth="1" opacity="0.4" />
    <line x1="140" y1="105" x2="210" y2="115" stroke="#99f6e4" strokeWidth="1" opacity="0.5" />
    <line x1="210" y1="115" x2="290" y2="105" stroke="#99f6e4" strokeWidth="1" opacity="0.5" />
    <line x1="290" y1="105" x2="350" y2="100" stroke="#99f6e4" strokeWidth="1" opacity="0.4" />
    <line x1="180" y1="50" x2="210" y2="115" stroke="#99f6e4" strokeWidth="1" opacity="0.3" />
    <line x1="250" y1="65" x2="290" y2="105" stroke="#99f6e4" strokeWidth="1" opacity="0.4" />
    <line x1="100" y1="70" x2="60" y2="100" stroke="#99f6e4" strokeWidth="1" opacity="0.3" />
    <line x1="60" y1="100" x2="140" y2="105" stroke="#99f6e4" strokeWidth="1" opacity="0.3" />
  </svg>
);

const IllustCategory_marriage: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="mar-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#be185d" />
        <stop offset="100%" stopColor="#f472b6" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#mar-bg)" />
    <circle cx="165" cy="80" r="38" fill="none" stroke="#fbcfe8" strokeWidth="5" opacity="0.85" />
    <circle cx="235" cy="80" r="38" fill="none" stroke="#fce7f3" strokeWidth="5" opacity="0.85" />
    <path d="M 200 45 Q 215 65 200 80 Q 185 65 200 45" fill="#ffffff" opacity="0.25" />
    <path d="M 200 115 Q 215 95 200 80 Q 185 95 200 115" fill="#ffffff" opacity="0.25" />
    <circle cx="165" cy="80" r="25" fill="#ffffff" opacity="0.08" />
    <circle cx="235" cy="80" r="25" fill="#ffffff" opacity="0.08" />
    <circle cx="70" cy="45" r="15" fill="#ffffff" opacity="0.15" />
    <circle cx="330" cy="115" r="20" fill="#ffffff" opacity="0.1" />
    <circle cx="350" cy="40" r="5" fill="#fbcfe8" opacity="0.6" />
    <circle cx="50" cy="120" r="4" fill="#fbcfe8" opacity="0.5" />
  </svg>
);

const IllustCategory_interpersonal: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="int-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#38bdf8" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#int-bg)" />
    <path d="M 80 50 Q 140 30 200 55 Q 195 75 200 95 Q 140 120 80 100 Q 75 75 80 50" fill="#e0f2fe" opacity="0.9" />
    <path d="M 320 50 Q 260 30 200 55 Q 205 75 200 95 Q 260 120 320 100 Q 325 75 320 50" fill="#e0f2fe" opacity="0.9" />
    <path d="M 130 60 L 160 60" stroke="#ffffff" strokeWidth="2" opacity="0.5" />
    <path d="M 130 75 L 170 75" stroke="#ffffff" strokeWidth="2" opacity="0.4" />
    <path d="M 240 60 L 270 60" stroke="#ffffff" strokeWidth="2" opacity="0.5" />
    <path d="M 230 75 L 270 75" stroke="#ffffff" strokeWidth="2" opacity="0.4" />
    <path d="M 185 72 L 215 72" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    <circle cx="200" cy="72" r="4" fill="#bae6fd" opacity="0.8" />
    <circle cx="60" cy="40" r="10" fill="#ffffff" opacity="0.15" />
    <circle cx="340" cy="120" r="15" fill="#ffffff" opacity="0.1" />
  </svg>
);

const IllustCategory_sexual: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sex-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9d174d" />
        <stop offset="100%" stopColor="#e879f9" />
      </linearGradient>
      <radialGradient id="sex-center" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#fce7f3" />
        <stop offset="100%" stopColor="#f0abfc" />
      </radialGradient>
    </defs>
    <rect width="400" height="160" fill="url(#sex-bg)" />
    <ellipse cx="200" cy="110" rx="12" ry="30" fill="url(#sex-center)" opacity="0.8" />
    <ellipse cx="165" cy="80" rx="25" ry="15" fill="url(#sex-center)" opacity="0.75" transform="rotate(-30 165 80)" />
    <ellipse cx="235" cy="80" rx="25" ry="15" fill="url(#sex-center)" opacity="0.75" transform="rotate(30 235 80)" />
    <ellipse cx="145" cy="55" rx="18" ry="10" fill="#fbcfe8" opacity="0.6" transform="rotate(-45 145 55)" />
    <ellipse cx="255" cy="55" rx="18" ry="10" fill="#fbcfe8" opacity="0.6" transform="rotate(45 255 55)" />
    <circle cx="200" cy="55" r="8" fill="#fdf4ff" opacity="0.9" />
    <circle cx="70" cy="60" r="20" fill="#ffffff" opacity="0.08" />
    <circle cx="330" cy="100" r="25" fill="#ffffff" opacity="0.06" />
  </svg>
);

const IllustCategory_career: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="car-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0c1a3b" />
        <stop offset="100%" stopColor="#1e3a5f" />
      </linearGradient>
      <linearGradient id="car-gold" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#car-bg)" />
    <rect x="80" y="120" width="60" height="10" fill="url(#car-gold)" opacity="0.85" rx="2" />
    <rect x="150" y="95" width="60" height="10" fill="url(#car-gold)" opacity="0.85" rx="2" />
    <rect x="220" y="70" width="60" height="10" fill="url(#car-gold)" opacity="0.85" rx="2" />
    <rect x="290" y="45" width="40" height="10" fill="url(#car-gold)" opacity="0.85" rx="2" />
    <polygon points="310,25 325,45 295,45" fill="url(#car-gold)" opacity="0.9" />
    <line x1="110" y1="120" x2="180" y2="100" stroke="#fbbf24" strokeWidth="2" opacity="0.5" strokeDasharray="3 4" />
    <line x1="180" y1="95" x2="250" y2="75" stroke="#fbbf24" strokeWidth="2" opacity="0.5" strokeDasharray="3 4" />
    <line x1="250" y1="70" x2="310" y2="50" stroke="#fbbf24" strokeWidth="2" opacity="0.5" strokeDasharray="3 4" />
    <circle cx="60" cy="40" r="2" fill="#fde047" opacity="0.7" />
    <circle cx="350" cy="120" r="2.5" fill="#fde047" opacity="0.6" />
    <circle cx="200" cy="30" r="1.5" fill="#fde047" opacity="0.5" />
  </svg>
);

const IllustCategory_parenting: React.FC = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="par-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#14532d" />
        <stop offset="100%" stopColor="#4ade80" />
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="url(#par-bg)" />
    <path d="M 120 130 L 120 90 L 160 55 L 200 90 L 200 130 Z" fill="#86efac" opacity="0.8" />
    <path d="M 120 130 L 120 100 L 160 75 L 200 100 L 200 130 Z" fill="#bbf7d0" opacity="0.7" />
    <path d="M 240 130 L 240 100 L 280 70 L 320 100 L 320 130 Z" fill="#86efac" opacity="0.75" />
    <path d="M 240 130 L 240 108 L 280 85 L 320 108 L 320 130 Z" fill="#bbf7d0" opacity="0.6" />
    <rect x="155" y="100" width="10" height="30" fill="#166534" opacity="0.6" />
    <rect x="275" y="105" width="10" height="25" fill="#166534" opacity="0.5" />
    <path d="M 80 130 Q 200 30 320 130" fill="none" stroke="#bbf7d0" strokeWidth="3" opacity="0.5" />
    <circle cx="200" cy="35" r="8" fill="#fef3c7" opacity="0.8" />
    <circle cx="60" cy="50" r="15" fill="#ffffff" opacity="0.08" />
    <circle cx="340" cy="60" r="12" fill="#ffffff" opacity="0.1" />
    <rect y="140" width="400" height="20" fill="#166534" opacity="0.3" />
  </svg>
);

const categoryIllustrations: Record<string, React.FC> = {
  mood: IllustCategory_mood,
  anxiety: IllustCategory_anxiety,
  bipolar: IllustCategory_bipolar,
  psychotic: IllustCategory_psychotic,
  ocd: IllustCategory_ocd,
  personality: IllustCategory_personality,
  stress: IllustCategory_stress,
  sleep: IllustCategory_sleep,
  cognitive: IllustCategory_cognitive,
  children: IllustCategory_children,
  addiction: IllustCategory_addiction,
  impulse: IllustCategory_impulse,
  eating: IllustCategory_eating,
  suicide: IllustCategory_suicide,
  symptom: IllustCategory_symptom,
  social: IllustCategory_social,
  marriage: IllustCategory_marriage,
  interpersonal: IllustCategory_interpersonal,
  sexual: IllustCategory_sexual,
  career: IllustCategory_career,
  parenting: IllustCategory_parenting,
};

export function getCategoryIllustration(category: string): React.FC {
  return categoryIllustrations[category] || DefaultIllustration;
}

export const DefaultIllustration = () => (
  <svg viewBox="0 0 400 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="default-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
      <radialGradient id="default-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="160" fill="url(#default-bg)" />
    <circle cx="200" cy="80" r="55" fill="none" stroke="#93c5fd" strokeWidth="2" opacity="0.35" />
    <circle cx="200" cy="80" r="38" fill="none" stroke="#bfdbfe" strokeWidth="2" opacity="0.5" />
    <circle cx="200" cy="80" r="22" fill="#ffffff" opacity="0.15" />
    <circle cx="200" cy="80" r="10" fill="#60a5fa" opacity="0.8" />
    <circle cx="80" cy="50" r="30" fill="url(#default-glow)" />
    <circle cx="320" cy="110" r="40" fill="url(#default-glow)" />
    <circle cx="350" cy="40" r="4" fill="#ffffff" opacity="0.5" />
    <circle cx="50" cy="110" r="3" fill="#ffffff" opacity="0.4" />
    <circle cx="120" cy="130" r="2.5" fill="#ffffff" opacity="0.35" />
    <circle cx="280" cy="30" r="3" fill="#ffffff" opacity="0.4" />
  </svg>
);

export function getScaleIllustration(key: string): React.FC {
  return scaleIllustrations[key] || DefaultIllustration;
}

export default scaleIllustrations;
