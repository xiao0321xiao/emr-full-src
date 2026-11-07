import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import { Image } from '@client/src/components/ui/image';

// ============================================================
// 常量
// ============================================================
const LABEL_FONT = '"SimHei", "微软雅黑", "黑体", sans-serif';
const VALUE_FONT = '"SimSun", "宋体", serif';
const FONT_SIZE = 15;
const LINE_HEIGHT = 2.0;
const COLOR = '#000';

// ============================================================
// 工具函数
// ============================================================
const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const conditionLabel = (condition?: string): string => {
  if (condition === 'urgent') return '紧急';
  return '普通';
};

const formatDiagnosis = (raw?: string): string => {
  if (!raw?.trim()) return '';
  const stripped = stripIcdCodeFromText(raw);
  // 按换行拆分，保留分隔符格式（原件是整段多行）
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

// ============================================================
// buildHospitalCertHtml —— 字符串 HTML 模板（用于打印 / 导出图片）
// ============================================================
export interface BuildHospitalCertHtmlOptions {
  stamped?: boolean;
  /** 是否为打印窗口（about:blank）—— 资源路径需转绝对 URL */
  forPrint?: boolean;
}

export function buildHospitalCertHtml(
  data: HospitalCertificate,
  options: BuildHospitalCertHtmlOptions = {},
): string {
  const { stamped = false, forPrint = false } = options;

  const emblemUrl = forPrint ? toAbsoluteUrl(nailongEmblem) : nailongEmblem;
  const stampUrl = forPrint ? toAbsoluteUrl(stampImg) : stampImg;
  const sigUrl = resolveDoctorSig(data);
  const sigAbsUrl = forPrint ? toAbsoluteUrl(sigUrl) : sigUrl;

  const patientName = data.patientName || '';
  const patientGender = data.patientGender || '';
  const patientAge = data.patientAge ? `${data.patientAge}岁` : '';
  const contactPhone = data.contactPhone || '';
  const contactPerson = data.contactPerson || '';
  const contactPersonPhone = data.contactPersonPhone || '';
  const diagnosis = formatDiagnosis(data.preliminaryDiagnosis);
  const appointmentDepartment = data.appointmentDepartment || '';
  const appointmentWard = data.appointmentWard
    ? `${data.appointmentWard}${data.appointmentBed ? ` ${data.appointmentBed}床` : ''}`
    : '';
  const outpatientDate = formatDate(data.outpatientDate);
  const condition = conditionLabel(data.condition);
  const isDaycare = data.isDaycare ? '是' : '否';
  const depositAmount = data.depositAmount != null ? String(data.depositAmount) : '';
  const applyDepartment = data.applyDepartment || '';
  const prescribingDoctorName = data.prescribingDoctorName || '';
  const registrationNo = data.registrationNo || '';

  // 诊断行 HTML：第二行起悬挂缩进（缩进至「初」字右侧，即 4 个汉字宽度）
  const diagnosisHtml = diagnosis
    ? diagnosis.replace(/\n/g, '<br/>')
    : '&nbsp;';

  // 签名 HTML：有签名图显示图，否则楷体打印体姓名兜底
  let signatureHtml = '';
  if (sigAbsUrl) {
    signatureHtml = `<img src="${sigAbsUrl}" alt="医生签字" style="max-width:80%;max-height:34px;width:auto;height:auto;object-fit:contain;background:transparent;" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}" /><span class="sig-kai-fallback" style="display:none;font-family:'KaiTi','STKaiti','楷体',serif;font-size:18px;color:#000;line-height:1;white-space:nowrap;">${prescribingDoctorName}</span>`;
  } else if (prescribingDoctorName) {
    signatureHtml = `<span style="font-family:'KaiTi','STKaiti','楷体',serif;font-size:18px;color:#000;line-height:1;white-space:nowrap;">${prescribingDoctorName}</span>`;
  }

  // 页眉 HTML（用 buildPrintHeaderHtml）
  const headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    title: '住　院　证',
    titleFontSize: 26,
    titleLetterSpacing: '0.35em',
    cnFontSize: 36,
    cnLetterSpacing: '0.3em',
    enFontSize: 11,
    showDivider: false, // 标题下方横线我们自己画
    titleRightHtml: `<span style="font-family:'SimSun','宋体',serif;font-size:15px;color:#000;white-space:nowrap;">登记号：${registrationNo}</span>`,
    titleMarginTop: 6,
    titleMarginBottom: 4,
    cnEnGap: 2,
  });

  // 印章 HTML（绝对定位在右下签名区上方）
  const stampHtml = stamped
    ? `<img src="${stampUrl}" alt="医院业务专用章" style="position:absolute;right:10mm;bottom:30mm;width:42mm;height:42mm;z-index:0;opacity:0.9;pointer-events:none;object-fit:contain;" />`
    : '';

  return `
<div class="hospital-cert-page" style="
  width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  font-family: ${VALUE_FONT};
  font-size: ${FONT_SIZE}px;
  line-height: ${LINE_HEIGHT};
  color: ${COLOR};
  position: relative;
">
  ${stampHtml}

  <!-- 页眉 -->
  ${headerHtml}

  <!-- 标题下通栏横线 -->
  <div style="border-bottom:1px solid #000;margin-bottom:8px;"></div>

  <!-- 字段区（flex:1 撑开，让底部横线落在页底） -->
  <div style="flex:1;min-height:0;font-size:${FONT_SIZE}px;line-height:${LINE_HEIGHT};color:${COLOR};">

    <!-- 第1行：姓名 / 性别 / 年龄 -->
    <div style="display:flex;align-items:baseline;gap:2em;">
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">姓名：</span>
        <span style="font-family:${VALUE_FONT};">${patientName || '&nbsp;'}</span>
      </div>
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">性别：</span>
        <span style="font-family:${VALUE_FONT};">${patientGender || '&nbsp;'}</span>
      </div>
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">年龄：</span>
        <span style="font-family:${VALUE_FONT};">${patientAge || '&nbsp;'}</span>
      </div>
    </div>

    <!-- 第2行：联系电话 -->
    <div style="display:flex;align-items:baseline;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">联系电话：</span>
      <span style="font-family:${VALUE_FONT};">${contactPhone || '&nbsp;'}</span>
    </div>

    <!-- 第3行：联系人 / 联系人电话 -->
    <div style="display:flex;align-items:baseline;gap:3em;">
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">联系人：</span>
        <span style="font-family:${VALUE_FONT};">${contactPerson || '&nbsp;'}</span>
      </div>
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">联系人电话：</span>
        <span style="font-family:${VALUE_FONT};">${contactPersonPhone || '&nbsp;'}</span>
      </div>
    </div>

    <!-- 第4行：初步诊断（多行，第二行起悬挂缩进 4em） -->
    <div style="display:flex;align-items:flex-start;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;align-self:flex-start;">初步诊断：</span>
      <div style="
        flex:1;min-width:0;
        font-family:${VALUE_FONT};
        padding-left:4em;
        text-indent:-4em;
        line-height:${LINE_HEIGHT};
        white-space:pre-wrap;
        word-break:normal;
        overflow-wrap:normal;
      ">${diagnosisHtml}</div>
    </div>

    <!-- 第5行：预约科室 -->
    <div style="display:flex;align-items:baseline;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">预约科室：</span>
      <span style="font-family:${VALUE_FONT};">${appointmentDepartment || '&nbsp;'}</span>
    </div>

    <!-- 第6行：预约病区 -->
    <div style="display:flex;align-items:baseline;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">预约病区：</span>
      <span style="font-family:${VALUE_FONT};">${appointmentWard || '&nbsp;'}</span>
    </div>

    <!-- 第7行：门诊日期 / 病情 / 是否日间（一行不折行） -->
    <div style="display:flex;align-items:baseline;gap:2em;white-space:nowrap;flex-wrap:nowrap;">
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">门诊日期：</span>
        <span style="font-family:${VALUE_FONT};white-space:nowrap;">${outpatientDate || '&nbsp;'}</span>
      </div>
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">病情：</span>
        <span style="font-family:${VALUE_FONT};">${condition || '&nbsp;'}</span>
      </div>
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">是否日间：</span>
        <span style="font-family:${VALUE_FONT};">${isDaycare}</span>
      </div>
    </div>

    <!-- 第8行：住院押金（数字下划线） -->
    <div style="display:flex;align-items:baseline;">
      <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">住院押金：</span>
      <span style="
        display:inline-block;
        width:120px;
        text-align:center;
        border-bottom:1px solid #000;
        padding-bottom:2px;
        line-height:${LINE_HEIGHT};
        font-family:${VALUE_FONT};
        vertical-align:baseline;
      ">${depositAmount || '&nbsp;'}</span>
      <span style="margin-left:6px;white-space:nowrap;font-family:${VALUE_FONT};">元</span>
    </div>

    <!-- 第9行：申请科室 / 开证医师 -->
    <div style="display:flex;align-items:baseline;gap:3em;">
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">申请科室：</span>
        <span style="font-family:${VALUE_FONT};">${applyDepartment || '&nbsp;'}</span>
      </div>
      <div style="display:flex;align-items:baseline;">
        <span style="font-family:${LABEL_FONT};white-space:nowrap;flex-shrink:0;">开证医师：</span>
        <span style="font-family:${VALUE_FONT};">${prescribingDoctorName || '&nbsp;'}</span>
      </div>
    </div>

    <!-- 医生签字（左下对齐，横线约 180px） -->
    <div style="margin-top:40px;display:flex;align-items:flex-end;">
      <div style="position:relative;width:180px;text-align:center;">
        <!-- 签名图 / 楷体姓名，居中于横线上方、坐落在横线上不压线 -->
        <div style="height:42px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px;">
          ${signatureHtml}
        </div>
        <!-- 签字横线 -->
        <div style="border-bottom:1px solid #000;width:180px;"></div>
        <!-- 标签在横线下 -->
        <div style="font-family:${LABEL_FONT};font-size:${FONT_SIZE}px;text-align:left;margin-top:2px;">医生签字：</div>
      </div>
    </div>
  </div>

    <!-- 页尾通栏横线 -->
    <div style="border-top:1px solid #000;margin-top:16px;"></div>
</div>
<style>${PRINT_HEADER_CSS}</style>
`;
}

// ============================================================
// Props
// ============================================================
export interface HospitalCertificatePrintProps {
  data: HospitalCertificate;
  mode?: 'view' | 'edit';
  className?: string;
  stamped?: boolean;
  embedded?: boolean;
  onFieldChange?: (field: keyof HospitalCertificate, value: string | number | boolean) => void;
}

// ============================================================
// 编辑态输入框样式（宋体，下划线，与静态文字视觉一致）
// ============================================================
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

// ============================================================
// HospitalCertificatePrint 组件
// ============================================================
export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  mode = 'view',
  className = '',
  stamped = false,
  embedded = false,
  onFieldChange,
}) => {
  const isEdit = mode === 'edit';

  const sigUrl = resolveDoctorSig(data);

  const change = (field: keyof HospitalCertificate, value: string | number | boolean) => {
    onFieldChange?.(field, value);
  };

  // ===== view 模式：直接渲染 HTML（与打印同源） =====
  if (!isEdit) {
    return (
      <div
        className={className}
        dangerouslySetInnerHTML={{
          __html: buildHospitalCertHtml(data, { stamped }),
        }}
      />
    );
  }

  // ===== edit 模式：可编辑表单 =====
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
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 印章 */}
      {stamped && (
        <Image
          src={stampImg}
          alt="医院业务专用章"
          placeholder="empty"
          style={{
            position: 'absolute',
            right: '10mm',
            bottom: '30mm',
            width: '42mm',
            height: '42mm',
            zIndex: 0,
            opacity: 0.9,
            pointerEvents: 'none',
            objectFit: 'contain',
          }}
        />
      )}

      {/* 页眉（用 buildPrintHeaderHtml 生成） */}
      <div
        dangerouslySetInnerHTML={{
          __html: buildPrintHeaderHtml({
            emblemUrl: nailongEmblem,
            title: '住　院　证',
            titleFontSize: 26,
            titleLetterSpacing: '0.35em',
            cnFontSize: 36,
            cnLetterSpacing: '0.3em',
            enFontSize: 11,
            showDivider: false,
            titleRightHtml: `<span style="font-family:'SimSun','宋体',serif;font-size:15px;color:#000;white-space:nowrap;">登记号：${data.registrationNo || ''}</span>`,
            titleMarginTop: 6,
            titleMarginBottom: 4,
            cnEnGap: 2,
          }),
        }}
      />

      {/* 标题下通栏横线 */}
      <div style={{ borderBottom: '1px solid #000', marginBottom: 8 }} />

      {/* 字段区（flex:1 撑开，让底部横线落在页底） */}
      <div style={{ flex: 1, minHeight: 0, fontSize: FONT_SIZE, lineHeight: LINE_HEIGHT, color: COLOR }}>
        {/* 第1行：姓名 / 性别 / 年龄 */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2em' }}>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>姓名：</span>
            <input
              type="text"
              value={data.patientName}
              onChange={(e) => change('patientName', e.target.value)}
              style={{ ...editInputStyle, width: '6em' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>性别：</span>
            <select
              value={data.patientGender || ''}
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
              value={data.patientAge || ''}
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
            value={data.contactPhone || ''}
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
              value={data.contactPerson || ''}
              onChange={(e) => change('contactPerson', e.target.value)}
              style={{ ...editInputStyle, width: '6em' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>联系人电话：</span>
            <input
              type="text"
              value={data.contactPersonPhone || ''}
              onChange={(e) => change('contactPersonPhone', e.target.value)}
              style={{ ...editInputStyle, width: '10em' }}
            />
          </div>
        </div>

        {/* 第4行：初步诊断（多行，第二行起悬挂缩进） */}
        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
          <span style={{ ...labelStyle, alignSelf: 'flex-start' }}>初步诊断：</span>
          <textarea
            value={formatDiagnosis(data.preliminaryDiagnosis)}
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
            value={data.appointmentDepartment || ''}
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
              data.appointmentWard
                ? `${data.appointmentWard}${data.appointmentBed ? ` ${data.appointmentBed}床` : ''}`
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
              value={data.outpatientDate ? data.outpatientDate.split(' ')[0] : ''}
              onChange={(e) => change('outpatientDate', e.target.value)}
              style={{ ...editInputStyle, width: '10em', whiteSpace: 'nowrap' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>病情：</span>
            <select
              value={data.condition || 'normal'}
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
              value={data.isDaycare ? 'yes' : 'no'}
              onChange={(e) => change('isDaycare', e.target.value === 'yes')}
              style={{ ...editSelectStyle, width: '4em' }}
            >
              <option value="no">否</option>
              <option value="yes">是</option>
            </select>
          </div>
        </div>

        {/* 第8行：住院押金（数字下划线） */}
        <div style={{ display: 'flex', alignItems: 'baseline' }}>
          <span style={labelStyle}>住院押金：</span>
          <input
            type="number"
            value={data.depositAmount != null ? String(data.depositAmount) : ''}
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
              value={data.applyDepartment || ''}
              onChange={(e) => change('applyDepartment', e.target.value)}
              style={{ ...editInputStyle, width: '10em' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline' }}>
            <span style={labelStyle}>开证医师：</span>
            <input
              type="text"
              value={data.prescribingDoctorName || ''}
              onChange={(e) => change('prescribingDoctorName', e.target.value)}
              style={{ ...editInputStyle, width: '8em' }}
            />
          </div>
        </div>

        {/* 医生签字（左下对齐，横线约 180px） */}
        <div style={{ marginTop: 40, display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ position: 'relative', width: 180, textAlign: 'center' }}>
            <div style={{ height: 42, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 2 }}>
              {sigUrl ? (
                <Image
                  src={sigUrl}
                  alt="医生签字"
                  placeholder="empty"
                  style={{
                    maxWidth: '80%',
                    maxHeight: 34,
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    background: 'transparent',
                  }}
                />
              ) : data.prescribingDoctorName ? (
                <span
                  style={{
                    fontFamily: '"KaiTi", "STKaiti", "楷体", serif',
                    fontSize: 18,
                    color: '#000',
                    lineHeight: 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {data.prescribingDoctorName}
                </span>
              ) : null}
            </div>
            <div style={{ borderBottom: '1px solid #000', width: 180 }} />
            <div style={{ ...labelStyle, fontSize: FONT_SIZE, textAlign: 'left', marginTop: 2 }}>医生签字：</div>
          </div>
        </div>
      </div>

      {/* 页尾通栏横线 */}
      <div style={{ borderTop: '1px solid #000', marginTop: 16 }} />
      <style>{PRINT_HEADER_CSS}</style>
    </div>
  );
};

export default HospitalCertificatePrint;
