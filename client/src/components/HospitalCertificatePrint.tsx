import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import {
  HOSPITAL_CN_NAME,
  HOSPITAL_EN_NAME,
} from '@client/src/utils/hospital-constants';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import { Image } from '@client/src/components/ui/image';

const LABEL_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';
const VALUE_FONT = '"SimSun", "宋体", serif';
const EN_FONT = '"Times New Roman", Times, serif';
const FONT_SIZE = 15;
const LINE_HEIGHT = 2.0;
const COLOR = '#000';

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatDateTime = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
};

const conditionLabel = (condition?: string): string => {
  if (condition === 'urgent') return '紧急';
  return '普通';
};

const formatDiagnosis = (raw?: string): string => {
  if (!raw?.trim()) return '';
  const stripped = stripIcdCodeFromText(raw);
  const parts = stripped.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  return parts.join('\n');
};

const resolveDoctorSig = (data: HospitalCertificate): string => {
  if (data.doctorSignature) return data.doctorSignature;
  if (data.prescribingDoctorName) {
    return getSignatureByName(data.prescribingDoctorName, 'doctor');
  }
  return '';
};

const toAbsoluteUrl = (url: string): string => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('//')) return url;
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return url;
    }
  }
  return url;
};

const getDisplayRegistrationNo = (data: HospitalCertificate): string => {
  if (data.registrationNo?.trim()) return data.registrationNo;
  const today = new Date();
  const ymd = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
  return `ZY${ymd}0000`;
};

/**
 * 住院证数据格式归一化
 * 系统中存在两种字段命名体系：
 *   1. HospitalCertificate（后端 API / 打印组件标准格式）：
 *      patientName / patientGender / patientAge / preliminaryDiagnosis /
 *      appointmentDepartment / appointmentWard / outpatientDate / prescribingDoctorName
 *   2. AdmissionCertificate（localStorage / 旧版入院登记格式）：
 *      patientName / gender / age / diagnosis /
 *      targetDepartment / targetWard / admissionDate / doctorName
 * 本函数检测输入格式并统一转换为 HospitalCertificate 格式，避免字段名不匹配导致预览空白。
 */
function normalizeHospitalCertData(
  data: HospitalCertificate | Record<string, unknown>,
): HospitalCertificate {
  if (!data || typeof data !== 'object') {
    return {
      id: '',
      patientName: '',
      registrationNo: '',
      createdAt: '',
      updatedAt: '',
    };
  }

  const d = data as Record<string, unknown>;

  // 检测是否为 AdmissionCertificate 格式（含 diagnosis / targetDepartment / gender 等旧字段，且不含 preliminaryDiagnosis）
  const isOldFormat =
    (d.diagnosis !== undefined && d.preliminaryDiagnosis === undefined) ||
    (d.targetDepartment !== undefined && d.appointmentDepartment === undefined) ||
    (d.gender !== undefined && d.patientGender === undefined) ||
    (d.age !== undefined && d.patientAge === undefined);

  if (!isOldFormat) {
    return data as HospitalCertificate;
  }

  return {
    id: String(d.id ?? ''),
    clinicRecordId: d.clinicRecordId ? String(d.clinicRecordId) : undefined,
    patientName: String(d.patientName ?? ''),
    patientGender: d.gender !== undefined ? String(d.gender) : undefined,
    patientAge: d.age !== undefined ? String(d.age) : undefined,
    contactPhone: d.contactPhone !== undefined ? String(d.contactPhone) : undefined,
    contactPerson: d.contactPerson !== undefined ? String(d.contactPerson) : undefined,
    contactPersonPhone:
      d.contactPersonPhone !== undefined ? String(d.contactPersonPhone) : undefined,
    preliminaryDiagnosis:
      d.diagnosis !== undefined ? String(d.diagnosis) : undefined,
    appointmentDepartment:
      d.targetDepartment !== undefined ? String(d.targetDepartment) : undefined,
    appointmentWard:
      d.targetWard !== undefined ? String(d.targetWard) : undefined,
    appointmentBed:
      d.targetBed !== undefined ? String(d.targetBed) : undefined,
    outpatientDate:
      d.admissionDate !== undefined ? String(d.admissionDate) : undefined,
    condition: (d.condition as 'normal' | 'urgent') ?? 'normal',
    isDaycare: Boolean(d.isDaycare ?? false),
    depositAmount:
      d.depositAmount !== undefined ? Number(d.depositAmount) : undefined,
    applyDepartment:
      d.targetDepartment !== undefined ? String(d.targetDepartment) : undefined,
    prescribingDoctorId:
      d.doctorId !== undefined ? String(d.doctorId) : undefined,
    prescribingDoctorName:
      d.doctorName !== undefined ? String(d.doctorName) : undefined,
    doctorSignature:
      d.doctorSignature !== undefined ? String(d.doctorSignature) : undefined,
    registrationNo: String(d.registrationNo ?? ''),
    createdAt: d.createdAt ? String(d.createdAt) : '',
    updatedAt: d.updatedAt ? String(d.updatedAt) : '',
  };
}

export interface BuildHospitalCertHtmlOptions {
  stamped?: boolean;
  forPrint?: boolean;
}

/**
 * 构建住院证完整 HTML 模板（单页 A4，四边 20mm）
 * 同一份 HTML 用于：屏幕预览、打印、导出图片、导出 PDF、A4堆叠预览
 */
export function buildHospitalCertHtml(
  data: HospitalCertificate,
  options: BuildHospitalCertHtmlOptions = {},
): string {
  const { stamped = false, forPrint = false } = options;
  // 归一化字段格式，兼容 AdmissionCertificate 旧格式，避免字段名不匹配导致正文空白
  const cert = normalizeHospitalCertData(data);

  const emblemUrl = forPrint ? toAbsoluteUrl(hospitalEmblem) : hospitalEmblem;
  const stampUrl = forPrint ? toAbsoluteUrl(stampImg) : stampImg;
  const sigUrl = resolveDoctorSig(cert);
  const sigAbsUrl = forPrint ? toAbsoluteUrl(sigUrl) : sigUrl;

  const patientName = cert.patientName || '';
  const patientGender = cert.patientGender || '';
  const patientAge = cert.patientAge ? `${cert.patientAge}岁` : '';
  const contactPhone = cert.contactPhone || '';
  const contactPerson = cert.contactPerson || '';
  const contactPersonPhone = cert.contactPersonPhone || '';
  const diagnosis = formatDiagnosis(cert.preliminaryDiagnosis);
  const appointmentDepartment = cert.appointmentDepartment || '';
  const appointmentWard = cert.appointmentWard
    ? `${cert.appointmentWard}${cert.appointmentBed ? ` ${cert.appointmentBed}床` : ''}`
    : '';
  const outpatientDate = formatDateTime(cert.outpatientDate) || formatDateTime(cert.createdAt) || formatDateTime(cert.updatedAt);
  const condition = conditionLabel(cert.condition);
  const isDaycare = cert.isDaycare ? '是' : '否';
  const depositAmount = cert.depositAmount != null ? String(cert.depositAmount) : '';
  const applyDepartment = cert.applyDepartment || '';
  const prescribingDoctorName = cert.prescribingDoctorName || '';
  const registrationNo = getDisplayRegistrationNo(cert);

  const diagnosisHtml = diagnosis
    ? diagnosis.replace(/\n/g, '<br/>')
    : '&nbsp;';

  // 签名：手写体风格（优先图片签名，否则楷体）
  let signatureHtml = '';
  if (sigAbsUrl) {
    signatureHtml = `<img src="${sigAbsUrl}" alt="医生签字" style="max-width:100%;max-height:36px;width:auto;height:auto;object-fit:contain;background:transparent;" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}" /><span class="sig-kai-fallback" style="display:none;font-family:'KaiTi','STKaiti','楷体',serif;font-size:20px;color:#000;line-height:1;white-space:nowrap;">${prescribingDoctorName}</span>`;
  } else if (prescribingDoctorName) {
    signatureHtml = `<span style="font-family:'KaiTi','STKaiti','楷体',serif;font-size:20px;color:#000;line-height:1;white-space:nowrap;">${prescribingDoctorName}</span>`;
  } else {
    signatureHtml = '&nbsp;';
  }

  const stampHtml = stamped
    ? `<img src="${stampUrl}" alt="医院业务专用章" style="position:absolute;right:18mm;bottom:32mm;width:42mm;height:42mm;z-index:0;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(45deg);transform-origin:center center;" />`
    : '';

  // ===== 住院证自定义页眉 =====
  // 结构：院徽 + 中英文院名（并排居中，两行等宽） → 「住院证」标题（居中，院名正下方） + 登记号（右上） → 通栏横线
  // 注意：住院证页眉与其他文书不同，标题在分隔线上方、院名正下方，因此不使用通用 buildPrintHeaderHtml
  const CN_NAME_FONT = `"SimHei", "微软雅黑", "黑体", sans-serif`;
  const EN_NAME_FONT = `"Times New Roman", Times, serif`;
  const TITLE_FONT = `"SimHei", "微软雅黑", "黑体", sans-serif`;
  const TITLE_LS = '2em';  // 「住 院 证」字距很宽
  const CN_LS = '0.3em';
  const HEADER_BLOCK_W = 460;  // 中英文院名块宽度
  const EMBLEM_SIZE = 72;      // 院徽直径
  const CN_FONT_SIZE = 36;
  const EN_FONT_SIZE = 14;
  const TITLE_FONT_SIZE = 26;

  // 英文院名 letter-spacing 计算：使英文行与中文院名（经 justify 后）视觉等宽
  // 中文 12 字 × 36px × (1 + 0.3 字距) ≈ 英文在 14px 下需要约 6px 字距来拉宽
  const EN_LETTER_SPACING = '4.5px';

  const headerHtml = `
    <!-- 页眉：院徽 + 中英文院名，整体水平居中 -->
    <div style="display:flex;align-items:center;justify-content:center;gap:16px;margin-bottom:8px;">
      <img src="${emblemUrl}" alt="院徽" style="width:${EMBLEM_SIZE}px;height:${EMBLEM_SIZE}px;object-fit:contain;display:block;border-radius:50%;background:transparent;" />
      <div style="width:${HEADER_BLOCK_W}px;min-width:${HEADER_BLOCK_W}px;display:flex;flex-direction:column;justify-content:center;align-items:center;">
        <div style="font-family:${CN_NAME_FONT};font-size:${CN_FONT_SIZE}px;font-weight:bold;letter-spacing:${CN_LS};color:#000;line-height:1.2;text-align:justify;text-align-last:justify;text-justify:inter-character;width:100%;white-space:nowrap;">
          ${HOSPITAL_CN_NAME}
        </div>
        <div style="font-family:${EN_NAME_FONT};font-size:${EN_FONT_SIZE}px;letter-spacing:${EN_LETTER_SPACING};color:#000;line-height:1.2;margin-top:3px;text-align:center;width:100%;white-space:nowrap;font-style:normal;">
          ${HOSPITAL_EN_NAME}
        </div>
      </div>
    </div>
    <!-- 标题 + 登记号行：住院证居中，登记号右对齐（均在横线上方） -->
    <div style="position:relative;width:100%;margin-top:6px;margin-bottom:10px;">
      <div style="font-family:${TITLE_FONT};font-size:${TITLE_FONT_SIZE}px;font-weight:bold;letter-spacing:${TITLE_LS};color:#000;line-height:1.3;text-align:center;padding-left:${TITLE_LS};">
        住院证
      </div>
      <div style="position:absolute;right:0;bottom:2px;font-family:${VALUE_FONT};font-size:13px;color:#000;white-space:nowrap;">
        登记号：${registrationNo}
      </div>
    </div>
    <!-- 通栏横线 -->
    <div style="border-bottom:1px solid #000;margin-bottom:14px;"></div>
  `;

  // 字段行工具函数：标签左、值右，分散对齐，无下划线
  const fieldRow = (label: string, valueHtml: string, extraLabelStyle = ''): string => `
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;${extraLabelStyle}">${label}</span>
      <span style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;text-align:right;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;">${valueHtml}</span>
    </div>
  `;
  const emptyDash = '<span style="color:#000;font-family:' + VALUE_FONT + ';">—</span>';

  return `
<style>
.hospital-cert-page {
  width: 100%;
  min-height: 100%;
  display: block;
  font-family: ${VALUE_FONT};
  font-size: ${FONT_SIZE}px;
  line-height: ${LINE_HEIGHT};
  color: ${COLOR};
  position: relative;
  box-sizing: border-box;
}
.hospital-cert-page * { box-sizing: border-box; }
.hospital-cert-page .cert-body { font-size: ${FONT_SIZE}px; line-height: ${LINE_HEIGHT}; color: #000; min-height: 100%; display: block; }
.hospital-cert-page .cert-field-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 4px 0; }
.hospital-cert-page .cert-label { font-family: ${LABEL_FONT}; white-space: nowrap; flex-shrink: 0; color: #000; }
.hospital-cert-page .cert-value { font-family: ${VALUE_FONT}; flex: 1 1 auto; min-width: 0; line-height: ${LINE_HEIGHT}; color: #000; word-break: break-all; text-align: right; }
.hospital-cert-page .cert-value-blank { color: #000; }
.hospital-cert-page .cert-deposit-input { display: inline-block; width: 120px; text-align: right; line-height: ${LINE_HEIGHT}; font-family: ${VALUE_FONT}; vertical-align: baseline; color: #000; }
.hospital-cert-page .cert-diagnosis { font-family: ${VALUE_FONT}; line-height: ${LINE_HEIGHT}; white-space: pre-wrap; word-break: normal; overflow-wrap: normal; color: #000; min-height: ${FONT_SIZE * LINE_HEIGHT * 2}px; text-align: right; }
.hospital-cert-page .cert-signature-block { margin-top: 60px; margin-bottom: 40px; display: flex; justify-content: flex-end; align-items: flex-end; }
.hospital-cert-page .cert-signature-label { font-family: ${LABEL_FONT}; white-space: nowrap; flex-shrink: 0; padding-bottom: 2px; color: #000; }
.hospital-cert-page .cert-signature-line { position: relative; width: 180px; }
.hospital-cert-page .cert-signature-content { height: 44px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 2px; }
.hospital-cert-page .cert-signature-underline { border-bottom: 1px solid #000; width: 180px; }
.hospital-cert-page .cert-bottom-divider { border-top: 1px solid #000; margin-top: 8px; }
</style>
<div class="hospital-cert-page" style="width:100%;min-height:100%;display:block;color:#000;font-family:${VALUE_FONT};font-size:${FONT_SIZE}px;line-height:${LINE_HEIGHT};position:relative;box-sizing:border-box;">
  ${stampHtml}

  <!-- 页眉 + 标题（住院证自定义版式） -->
  ${headerHtml}

  <!-- 正文字段区 -->
  <div class="cert-body" style="min-height:100%;display:block;font-size:${FONT_SIZE}px;line-height:${LINE_HEIGHT};color:#000;">

    <!-- 第1行：姓名 / 性别 / 年龄（三列均分，分散对齐） -->
    <div style="display:flex;align-items:baseline;gap:24px;">
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">姓名：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${patientName || emptyDash}</span>
      </div>
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">性别：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${patientGender || emptyDash}</span>
      </div>
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">年龄：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${patientAge || emptyDash}</span>
      </div>
    </div>

    <!-- 第2行：联系电话（整行） -->
    ${fieldRow('联系电话：', contactPhone || emptyDash)}

    <!-- 第3行：联系人 / 联系人电话（两列） -->
    <div style="display:flex;align-items:baseline;gap:24px;">
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">联系人：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${contactPerson || emptyDash}</span>
      </div>
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">联系人电话：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${contactPersonPhone || emptyDash}</span>
      </div>
    </div>

    <!-- 第4行：初步诊断（多行文本） -->
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:4px 0;">
      <span class="cert-label" style="align-self:flex-start;padding-top:2px;font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">初步诊断：</span>
      <div style="flex:1;min-width:0;margin-left:0;text-align:right;">
        <div class="cert-diagnosis" style="font-family:${VALUE_FONT};line-height:${LINE_HEIGHT};white-space:pre-wrap;word-break:normal;overflow-wrap:normal;color:#000;min-height:${FONT_SIZE * LINE_HEIGHT * 2}px;text-align:right;">${diagnosis || emptyDash}</div>
      </div>
    </div>

    <!-- 第5行：预约科室 -->
    ${fieldRow('预约科室：', appointmentDepartment || emptyDash)}

    <!-- 第6行：预约病区 -->
    ${fieldRow('预约病区：', appointmentWard || emptyDash)}

    <!-- 第7行：门诊日期 / 病情 / 是否日间 -->
    <div style="display:flex;align-items:baseline;gap:24px;">
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">门诊日期：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${outpatientDate || emptyDash}</span>
      </div>
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">病情：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${condition || emptyDash}</span>
      </div>
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">是否日间：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${isDaycare || emptyDash}</span>
      </div>
    </div>

    <!-- 第8行：住院押金 -->
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
      <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">住院押金：</span>
      <span style="display:flex;align-items:baseline;gap:6px;">
        <span class="cert-deposit-input" style="display:inline-block;min-width:120px;text-align:right;line-height:${LINE_HEIGHT};font-family:${VALUE_FONT};vertical-align:baseline;color:#000;">${depositAmount != null && depositAmount !== '' ? depositAmount : '—'}</span>
        <span style="white-space:nowrap;font-family:${VALUE_FONT};color:#000;">元</span>
      </span>
    </div>

    <!-- 第9行：申请科室 / 开证医师 -->
    <div style="display:flex;align-items:baseline;gap:24px;">
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">申请科室：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${applyDepartment || emptyDash}</span>
      </div>
      <div class="cert-field-row" style="flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
        <span class="cert-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;color:#000;">开证医师：</span>
        <span class="cert-value" style="font-family:${VALUE_FONT};flex:1 1 auto;min-width:0;line-height:${LINE_HEIGHT};color:#000;word-break:break-all;text-align:right;">${prescribingDoctorName || emptyDash}</span>
      </div>
    </div>

    <!-- 底部签字区：右下角医生签字（手写体），与底部分隔线留≥40px -->
    <div class="cert-signature-block" style="margin-top:60px;margin-bottom:40px;display:flex;justify-content:flex-end;align-items:flex-end;">
      <span class="cert-signature-label" style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;padding-bottom:2px;color:#000;">医生签字：</span>
      <div class="cert-signature-line" style="position:relative;width:180px;">
        <div class="cert-signature-content" style="height:44px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px;">
          ${signatureHtml}
        </div>
        <div class="cert-signature-underline" style="border-bottom:1px solid #000;width:180px;"></div>
      </div>
    </div>

    <!-- 底部分隔横线 -->
    <div class="cert-bottom-divider" style="border-top:1px solid #000;margin-top:0;"></div>
  </div>
</div>
`;
}

export interface HospitalCertificatePrintProps {
  data: HospitalCertificate;
  mode?: 'view' | 'edit';
  className?: string;
  stamped?: boolean;
  embedded?: boolean;
  onFieldChange?: (field: keyof HospitalCertificate, value: string | number | boolean) => void;
}

const editInputStyle: React.CSSProperties = {
  fontFamily: VALUE_FONT,
  fontSize: FONT_SIZE,
  color: COLOR,
  border: 'none',
  borderBottom: '1px solid #3182ce',
  outline: 'none',
  background: 'transparent',
  padding: '0 2px 2px 2px',
  lineHeight: LINE_HEIGHT,
  minWidth: '6em',
  verticalAlign: 'baseline',
  borderRadius: 0,
};

const editTextareaStyle: React.CSSProperties = {
  fontFamily: VALUE_FONT,
  fontSize: FONT_SIZE,
  color: COLOR,
  border: 'none',
  borderBottom: '1px solid #3182ce',
  outline: 'none',
  background: 'transparent',
  padding: '0 2px 2px 2px',
  lineHeight: LINE_HEIGHT,
  width: '100%',
  resize: 'vertical',
  minHeight: FONT_SIZE * LINE_HEIGHT * 2,
  borderRadius: 0,
};

const editSelectStyle: React.CSSProperties = {
  fontFamily: VALUE_FONT,
  fontSize: FONT_SIZE,
  color: COLOR,
  border: 'none',
  borderBottom: '1px solid #3182ce',
  outline: 'none',
  background: 'transparent',
  padding: '0 2px 2px 2px',
  lineHeight: LINE_HEIGHT,
  minWidth: '6em',
  verticalAlign: 'baseline',
  borderRadius: 0,
  cursor: 'pointer',
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%233182ce' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right center',
  backgroundSize: '12px',
  paddingRight: '16px',
};

const labelStyle: React.CSSProperties = {
  fontFamily: LABEL_FONT,
  whiteSpace: 'nowrap',
  flexShrink: 0,
};

export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  mode = 'view',
  className = '',
  stamped = false,
  embedded = false,
  onFieldChange,
}) => {
  const isEdit = mode === 'edit';
  // 归一化数据：兼容 AdmissionCertificate 旧格式，避免字段名不匹配导致空白
  const normalizedData = normalizeHospitalCertData(data);
  const sigUrl = resolveDoctorSig(normalizedData);
  const registrationNo = getDisplayRegistrationNo(normalizedData);

  const change = (field: keyof HospitalCertificate, value: string | number | boolean) => {
    onFieldChange?.(field, value);
  };

  if (!isEdit) {
    return (
      <div
        className={className}
        style={{ width: '100%', display: 'block' }}
        dangerouslySetInnerHTML={{
          __html: buildHospitalCertHtml(normalizedData, { stamped }),
        }}
      />
    );
  }

  return (
    <div
      className={className}
      style={{
        fontFamily: VALUE_FONT,
        fontSize: FONT_SIZE,
        lineHeight: LINE_HEIGHT,
        color: COLOR,
        position: 'relative',
        width: '100%',
      }}
    >
      {stamped && (
        <Image
          src={stampImg}
          alt="医院业务专用章"
          placeholder="empty"
        style={{
          position: 'absolute',
          right: '18mm',
          bottom: '32mm',
          width: '42mm',
          height: '42mm',
          zIndex: 0,
          opacity: 0.85,
          pointerEvents: 'none',
          objectFit: 'contain',
          transform: 'rotate(45deg)',
          transformOrigin: 'center center',
        }}
        />
      )}

      {/* 页眉：院徽 + 中英文院名，整体居中（两行等宽） */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 8, gap: 16 }}>
        <Image
          src={hospitalEmblem}
          alt="院徽"
          placeholder="empty"
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            objectFit: 'contain',
            display: 'block',
            background: 'transparent',
          }}
        />
        <div style={{ width: 460, minWidth: 460, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{
            fontFamily: LABEL_FONT,
            fontSize: 36,
            fontWeight: 'bold',
            letterSpacing: '0.3em',
            color: '#000',
            lineHeight: 1.2,
            textAlign: 'justify',
            textJustify: 'inter-character',
            textAlignLast: 'justify',
            width: '100%',
            whiteSpace: 'nowrap',
          }}>
            {HOSPITAL_CN_NAME}
          </div>
          <div style={{
            fontFamily: EN_FONT,
            fontSize: 14,
            letterSpacing: '4.5px',
            color: '#000',
            lineHeight: 1.2,
            marginTop: 3,
            textAlign: 'center',
            width: '100%',
            whiteSpace: 'nowrap',
            fontStyle: 'normal',
          }}>
            {HOSPITAL_EN_NAME}
          </div>
        </div>
      </div>

      {/* 标题 + 登记号行：住院证居中（院名正下方），登记号右对齐（均在横线上方） */}
      <div style={{ position: 'relative', width: '100%', marginTop: 6, marginBottom: 10 }}>
        <div style={{
          fontFamily: LABEL_FONT,
          fontSize: 26,
          fontWeight: 'bold',
          letterSpacing: '2em',
          color: '#000',
          lineHeight: 1.3,
          textAlign: 'center',
          paddingLeft: '2em',
        }}>
          住院证
        </div>
        <div style={{
          position: 'absolute',
          right: 0,
          bottom: 2,
          fontFamily: VALUE_FONT,
          fontSize: 13,
          color: '#000',
          whiteSpace: 'nowrap',
        }}>
          登记号：{registrationNo}
        </div>
      </div>

      {/* 通栏横线 */}
      <div style={{ borderBottom: '1px solid #000', marginBottom: 14 }} />

      {/* 正文字段区 */}
      <div style={{ fontSize: FONT_SIZE, lineHeight: LINE_HEIGHT, color: COLOR }}>

        {/* 第1行：姓名 / 性别 / 年龄 */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2em' }}>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>姓名：</span>
            <input
              type="text"
              value={normalizedData.patientName}
              onChange={(e) => change('patientName', e.target.value)}
              style={{ ...editInputStyle, width: '6em' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>性别：</span>
            <select
              value={normalizedData.patientGender || ''}
              onChange={(e) => change('patientGender', e.target.value)}
              style={{ ...editSelectStyle, width: '4em' }}
            >
              <option value="">　</option>
              <option value="男">男</option>
              <option value="女">女</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>年龄：</span>
            <input
              type="text"
              value={normalizedData.patientAge || ''}
              onChange={(e) => change('patientAge', e.target.value)}
              style={{ ...editInputStyle, width: '4em' }}
            />
            <span style={{ fontFamily: VALUE_FONT }}>岁</span>
          </div>
        </div>

        {/* 第2行：联系电话 */}
        <div style={{ display: 'flex', alignItems: 'baseline' }}>
          <span style={labelStyle}>联系电话：</span>
          <input
            type="text"
            value={normalizedData.contactPhone || ''}
            onChange={(e) => change('contactPhone', e.target.value)}
            style={{ ...editInputStyle, width: '10em' }}
          />
        </div>

        {/* 第3行：联系人 / 联系人电话 */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '3em' }}>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>联系人：</span>
            <input
              type="text"
              value={normalizedData.contactPerson || ''}
              onChange={(e) => change('contactPerson', e.target.value)}
              style={{ ...editInputStyle, width: '6em' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>联系人电话：</span>
            <input
              type="text"
              value={normalizedData.contactPersonPhone || ''}
              onChange={(e) => change('contactPersonPhone', e.target.value)}
              style={{ ...editInputStyle, width: '10em' }}
            />
          </div>
        </div>

        {/* 第4行：初步诊断 */}
        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
          <span style={{ ...labelStyle, alignSelf: 'flex-start' }}>初步诊断：</span>
          <textarea
            value={formatDiagnosis(normalizedData.preliminaryDiagnosis)}
            onChange={(e) => change('preliminaryDiagnosis', e.target.value)}
            style={{
              ...editTextareaStyle,
              paddingLeft: '4em',
              textIndent: '-4em',
            }}
            rows={2}
          />
        </div>

        {/* 第5行：预约科室 */}
        <div style={{ display: 'flex', alignItems: 'baseline' }}>
          <span style={labelStyle}>预约科室：</span>
          <input
            type="text"
            value={normalizedData.appointmentDepartment || ''}
            onChange={(e) => change('appointmentDepartment', e.target.value)}
            style={{ ...editInputStyle, width: '12em' }}
          />
        </div>

        {/* 第6行：预约病区 */}
        <div style={{ display: 'flex', alignItems: 'baseline' }}>
          <span style={labelStyle}>预约病区：</span>
          <input
            type="text"
            value={
              normalizedData.appointmentWard
                ? `${normalizedData.appointmentWard}${normalizedData.appointmentBed ? ` ${normalizedData.appointmentBed}床` : ''}`
                : ''
            }
            onChange={(e) => change('appointmentWard', e.target.value)}
            style={{ ...editInputStyle, width: '12em' }}
          />
        </div>

        {/* 第7行：门诊日期 / 病情 / 是否日间 */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2em', whiteSpace: 'nowrap', flexWrap: 'nowrap' }}>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>门诊日期：</span>
            <input
              type="date"
              value={normalizedData.outpatientDate ? normalizedData.outpatientDate.split(' ')[0] : ''}
              onChange={(e) => change('outpatientDate', e.target.value)}
              style={{ ...editInputStyle, width: '10em', whiteSpace: 'nowrap' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>病情：</span>
            <select
              value={normalizedData.condition || 'normal'}
              onChange={(e) => change('condition', e.target.value as 'normal' | 'urgent')}
              style={{ ...editSelectStyle, width: '5em' }}
            >
              <option value="normal">普通</option>
              <option value="urgent">紧急</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>是否日间：</span>
            <select
              value={normalizedData.isDaycare ? 'yes' : 'no'}
              onChange={(e) => change('isDaycare', e.target.value === 'yes')}
              style={{ ...editSelectStyle, width: '4em' }}
            >
              <option value="no">否</option>
              <option value="yes">是</option>
            </select>
          </div>
        </div>

        {/* 第8行：住院押金 */}
        <div style={{ display: 'flex', alignItems: 'baseline' }}>
          <span style={labelStyle}>住院押金：</span>
          <input
            type="number"
            value={normalizedData.depositAmount != null ? String(normalizedData.depositAmount) : ''}
            onChange={(e) => change('depositAmount', e.target.value ? Number(e.target.value) : 0)}
            style={{
              ...editInputStyle,
              width: 120,
              textAlign: 'center',
            }}
          />
          <span style={{ marginLeft: 6, fontFamily: VALUE_FONT }}>元</span>
        </div>

        {/* 第9行：申请科室 / 开证医师 */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '3em' }}>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>申请科室：</span>
            <input
              type="text"
              value={normalizedData.applyDepartment || ''}
              onChange={(e) => change('applyDepartment', e.target.value)}
              style={{ ...editInputStyle, width: '10em' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>开证医师：</span>
            <input
              type="text"
              value={normalizedData.prescribingDoctorName || ''}
              onChange={(e) => change('prescribingDoctorName', e.target.value)}
              style={{ ...editInputStyle, width: '8em' }}
            />
          </div>
        </div>

        {/* 底部签字区：右下角医生签字，与底部分隔线留≥40px */}
        <div style={{ marginTop: 60, marginBottom: 40, display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}>
          <span style={{ ...labelStyle, paddingBottom: 2, color: '#000' }}>医生签字：</span>
          <div style={{ position: 'relative', width: 180 }}>
            <div style={{ height: 44, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 2 }}>
              {sigUrl ? (
                <Image
                  src={sigUrl}
                  alt="医生签字"
                  placeholder="empty"
                  style={{
                    maxWidth: '100%',
                    maxHeight: 36,
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    background: 'transparent',
                  }}
                />
              ) : normalizedData.prescribingDoctorName ? (
                <span
                  style={{
                    fontFamily: '"KaiTi", "STKaiti", "楷体", serif',
                    fontSize: 20,
                    color: '#000',
                    lineHeight: 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {normalizedData.prescribingDoctorName}
                </span>
              ) : null}
            </div>
            <div style={{ borderBottom: '1px solid #000', width: 180 }} />
          </div>
        </div>

        {/* 底部横线分隔 */}
        <div style={{ borderTop: '1px solid #000', marginTop: 8 }} />
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
