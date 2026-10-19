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

export const DefaultIllustration = () => (
  <svg viewBox="0 0 400 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="150" fill="#dbeafe" />
    <circle cx="300" cy="75" r="50" fill="#93c5fd" opacity="0.5" />
    <circle cx="120" cy="50" r="30" fill="#bfdbfe" opacity="0.6" />
    <path d="M 180 55 Q 200 35 220 55 Q 240 75 220 95 Q 200 115 180 95 Q 160 75 180 55" fill="#3b82f6" />
    <path d="M 220 70 L 245 85 L 245 115 L 195 115 L 195 85 Z" fill="#1e40af" />
    <circle cx="207" cy="50" r="6" fill="#1e40af" />
    <circle cx="233" cy="50" r="6" fill="#1e40af" />
    <path d="M 210 62 Q 220 58 230 62" stroke="#1e40af" strokeWidth="2" fill="none" />
  </svg>
);

export function getScaleIllustration(key: string): React.FC {
  return scaleIllustrations[key] || DefaultIllustration;
}

export default scaleIllustrations;
