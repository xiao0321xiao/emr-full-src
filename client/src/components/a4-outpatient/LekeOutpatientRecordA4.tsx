import React, { useEffect, useRef } from 'react';
import {
  buildLekeOutpatientHtml,
  extractA4opBodyHtml,
  extractA4opStyles,
  injectA4opStyles,
} from '@client/src/utils/leke-outpatient-html';
import { getHospitalName, getHospitalEnName } from '@client/src/hooks/useHospitalName';
import type {
  ClinicRecord,
  ClinicDiagnosisItem,
  ClinicTreatmentItem,
  ClinicPhysicalExam,
} from '@shared/api.interface';

import '@client/src/components/a4-stacking.css';

export interface LekeOutpatientRecordA4Props {
  patientName: string;
  gender?: string;
  age?: string | number;
  patientNo?: string;
  department?: string;
  visitDate?: string;
  idCard?: string;
  phone?: string;
  address?: string;
  visitMethod?: string;
  cooperation?: string;
  occupation?: string;
  ethnicity?: string;
  nativePlace?: string;
  chiefComplaint?: string;
  presentIllness?: string;
  pastHistory?: string;
  personalHistory?: string;
  familyHistory?: string;
  physicalExam?: string;
  auxiliaryExam?: string;
  preliminaryDiagnosis?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  doctorName?: string;
  showSeal?: boolean;
  campusId?: string;
  /** 多页时是否渲染全部（导出/打印用），默认 true */
  allPages?: boolean;
}

/** 将诊断文本拆为 ClinicDiagnosisItem 数组（每行一条） */
function parseDiagnosisText(text: string): ClinicDiagnosisItem[] {
  if (!text) return [];
  return text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((line) => {
      // 去掉行首已有的 "1. " "2. " 等编号，避免重复编号
      const cleaned = line.replace(/^\d+[.、\s]+/, '');
      return {
        diseaseKey: cleaned,
        displayName: cleaned,
      };
    });
}

/**
 * 将扁平 props 构造为 buildLekeOutpatientHtml 所需的 ClinicRecord 形态。
 * 对于复杂字段（physicalExam / diagnoses / treatmentPlan），用扁平字符串做合理转换。
 */
function buildRecordFromProps(
  props: LekeOutpatientRecordA4Props,
): ClinicRecord {
  const {
    patientName,
    gender = '',
    age = '',
    patientNo = '',
    department = '',
    visitDate = '',
    phone = '',
    address = '',
    visitMethod = '门诊',
    cooperation = '合作',
    occupation = '',
    ethnicity = '汉族',
    nativePlace = '',
    chiefComplaint = '',
    presentIllness = '',
    pastHistory = '',
    personalHistory = '',
    familyHistory = '',
    physicalExam: physicalExamStr = '',
    auxiliaryExam = '',
    preliminaryDiagnosis = '',
    diagnosis: diagnosisStr = '',
    treatmentPlan: treatmentPlanStr = '',
    doctorName = '乐可',
  } = props;

  // 体格检查：字符串 → 对象（文本放入 general 字段）
  const physicalExam: ClinicPhysicalExam = {
    consciousness: [],
    orientation: [],
    perception: [],
    thinking: [],
    emotion: [],
    cognition: [],
    behavior: [],
    general: physicalExamStr,
    notes: '',
  };

  // 诊断：字符串 → ClinicDiagnosisItem[]
  const diagRaw = diagnosisStr || preliminaryDiagnosis || '';
  const diagnoses: ClinicDiagnosisItem[] = parseDiagnosisText(diagRaw);

  // 治疗计划：字符串 → ClinicTreatmentItem[]（每行一项）
  const treatmentPlan: ClinicTreatmentItem[] = treatmentPlanStr
    ? treatmentPlanStr
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        // 过滤以 "用法：" 开头的行（Rx 格式，HTML 模板会重新解析）
        .filter((s) => !/^用法[：:]/.test(s))
        .map((line, i) => ({
          key: `tx-${i}`,
          name: line,
        }))
    : [];

  return {
    id: '',
    recordNo: patientNo,
    patientName,
    gender,
    age: String(age ?? ''),
    phone,
    visitMethod,
    cooperation,
    occupation,
    ethnicity,
    nativePlace,
    address,
    department,
    departments: department ? [department] : [],
    visitDate: visitDate || new Date().toISOString(),
    chiefComplaint,
    presentIllness,
    pastHistory,
    personalHistory,
    familyHistory,
    physicalExam,
    auxiliaryExam,
    diagnoses,
    treatmentPlan,
    nonDrugTreatment: '',
    healthEducation: '',
    prescriptions: [],
    doctorName,
    signatureHidden: [],
    userId: '',
    createdAt: '',
    updatedAt: '',
  };
}

/** 给 paper 元素添加页码（"第 N 页 / 共 M 页"） */
function applyPageNumbers(paperEl: HTMLElement): void {
  try {
    const PAGE_CONTENT_HEIGHT = 971;
    // 清除已有的页码（避免重复注入）
    paperEl
      .querySelectorAll('.a4op-page-number')
      .forEach((el) => el.remove());

    const contentHeight = paperEl.scrollHeight || 0;
    const pages = Math.max(1, Math.ceil(contentHeight / PAGE_CONTENT_HEIGHT));
    for (let i = 0; i < pages; i++) {
      const el = document.createElement('div');
      el.className = 'a4op-page-number';
      el.style.top = `${(i + 1) * PAGE_CONTENT_HEIGHT - 16}px`;
      el.textContent = `第 ${i + 1} 页 / 共 ${pages} 页`;
      paperEl.appendChild(el);
    }
  } catch {
    /* 页码注入失败不影响显示 */
  }
}

/** 让英文院名宽度与中文院名对齐（scaleX 拉伸） */
function applyEnMatch(paperEl: HTMLElement): void {
  try {
    const cn = paperEl.querySelector('.a4op-hospital-cn');
    const en = paperEl.querySelector('.a4op-hospital-en');
    if (!cn || !en) return;
    const cnEl = cn as HTMLElement;
    const enEl = en as HTMLElement;
    enEl.style.transform = 'none';
    const cnW = cnEl.getBoundingClientRect().width;
    const enW = enEl.getBoundingClientRect().width;
    if (enW > 0 && cnW > 0) {
      let ratio = cnW / enW;
      ratio = Math.max(0.6, Math.min(1.6, ratio));
      enEl.style.transform = `scaleX(${ratio})`;
    }
  } catch {
    /* 英文对齐失败不影响显示 */
  }
}

/**
 * A4 门诊病历打印/导出组件（纯展示，无交互）
 *
 * 基于 buildLekeOutpatientHtml 生成的 HTML 字符串渲染，
 * 与打印、导出图片共用同一份模板，保证三者版式完全一致。
 */
export const LekeOutpatientRecordA4: React.FC<LekeOutpatientRecordA4Props> = ({
  showSeal = false,
  campusId = '',
  doctorName = '乐可',
  allPages = true,
  ...restProps
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const hospitalName = getHospitalName(campusId);
  const hospitalEnName = getHospitalEnName(campusId);

  const record = buildRecordFromProps({ ...restProps, doctorName });
  const fullHtml = buildLekeOutpatientHtml(record, {
    hospitalName,
    hospitalEnName,
    showSeal,
    doctorName,
    showPrintScript: false,
  });
  const bodyHtml = extractA4opBodyHtml(fullHtml);
  const cssText = extractA4opStyles(fullHtml);

  // 注入 CSS（全局只注入一次）
  useEffect(() => {
    if (cssText) injectA4opStyles(cssText);
  }, [cssText]);

  // DOM 渲染后：页码 + 英文院名对齐
  useEffect(() => {
    const paperEl = containerRef.current?.querySelector('.a4-paper');
    if (!paperEl) return;
    const target = paperEl as HTMLElement;

    // 等一帧让图片/字体加载后再测量
    const timer = window.setTimeout(() => {
      applyEnMatch(target);
      applyPageNumbers(target);
    }, 0);

    // 窗口尺寸变化时重新计算英文对齐
    const handleResize = () => applyEnMatch(target);
    window.addEventListener('resize', handleResize);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [bodyHtml]);

  return (
    <div
      ref={containerRef}
      className="a4-canvas"
      data-a4-pages={allPages ? 'auto' : '1'}
      dangerouslySetInnerHTML={{ __html: bodyHtml }}
    />
  );
};

export default LekeOutpatientRecordA4;
