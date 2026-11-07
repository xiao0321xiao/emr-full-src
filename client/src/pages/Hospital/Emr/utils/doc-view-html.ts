import { getSignatureByName } from '@client/src/utils/signature-utils';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import type { DocTemplate, DocField } from '@client/src/data/doc-templates';
import type { DocRecord } from '@client/src/utils/doc-storage';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

// ============================================================
// 日期格式化工具函数
// ============================================================

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDateTime = (d: Date): string => {
  const datePart = formatDate(d);
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${datePart} ${h}:${min}:${s}`;
};

export const formatDateTimeFull = (dtStr: string): string => {
  if (!dtStr) return '';
  const d = new Date(dtStr);
  if (isNaN(d.getTime())) {
    // 尝试直接解析 yyyy-MM-dd HH:mm:ss 格式
    const m = dtStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
    if (m) {
      const y = m[1];
      const mo = String(m[2]).padStart(2, '0');
      const day = String(m[3]).padStart(2, '0');
      const h = String(m[4]).padStart(2, '0');
      const mi = String(m[5]).padStart(2, '0');
      const se = m[6] !== undefined ? String(m[6]).padStart(2, '0') : '00';
      return `${y}-${mo}-${day} ${h}:${mi}:${se}`;
    }
    return dtStr;
  }
  return formatDateTime(d);
};

// ============================================================
// 中英文 section 名称映射（view 版：混合大小写标题风格）
// ============================================================

const SECTION_ENGLISH_MAP: Record<string, string> = {
  '基本信息': 'Basic Information',
  '主诉': 'Chief Complaint',
  '现病史': 'History of Present Illness',
  '既往史': 'Past Medical History',
  '个人史': 'Personal History',
  '家族史': 'Family History',
  '月经史': 'Menstrual History',
  '婚育史': 'Obstetrical History',
  '体格检查': 'Physical Examination',
  '专科检查': 'Specialist Examination',
  '辅助检查': 'Auxiliary Examination',
  '实验室检查': 'Laboratory Examination',
  '影像学检查': 'Imaging Examination',
  '初步诊断': 'Preliminary Diagnosis',
  '诊断': 'Diagnosis',
  '入院诊断': 'Admission Diagnosis',
  '出院诊断': 'Discharge Diagnosis',
  '诊疗计划': 'Treatment Plan',
  '治疗计划': 'Treatment Plan',
  '处理意见': 'Treatment Advice',
  '手术记录': 'Operation Record',
  '手术名称': 'Operation Name',
  '麻醉记录': 'Anesthesia Record',
  '麻醉方式': 'Anesthesia Method',
  '术前小结': 'Preoperative Summary',
  '术前诊断': 'Preoperative Diagnosis',
  '术后诊断': 'Postoperative Diagnosis',
  '会诊单': 'Consultation Note',
  '会诊意见': 'Consultation Opinion',
  '转诊单': 'Referral Note',
  '转诊原因': 'Reason for Referral',
  '知情同意书': 'Informed Consent Form',
  '门诊病历': 'Outpatient Medical Record',
  '住院证': 'Admission Certificate',
  '日常病程记录': 'Daily Progress Note',
  '首次病程记录': 'First Progress Note',
  '入院记录': 'Admission Note',
  '出院记录': 'Discharge Summary',
  '死亡记录': 'Death Record',
  '病例讨论': 'Case Discussion',
  '讨论意见': 'Discussion Opinion',
  '医师查房': 'Physician Ward Round',
  '上级医师查房记录': 'Senior Physician Ward Round Note',
  '交接记录': 'Handover Note',
  '交班记录': 'Shift Handover Note',
  '接班记录': 'Shift Takeover Note',
  '转科记录': 'Transfer Note',
  '转入记录': 'Transfer In Note',
  '转出记录': 'Transfer Out Note',
  'LEEP刀门诊手术记录': 'LEEP Outpatient Operation Record',
  '签名': 'Signature',
  '三方签名': 'Tripartite Signature',
  '第一次核查': 'First Verification',
  '第二次核查': 'Second Verification',
  '第三次核查': 'Third Verification',
  '三次安全核查': 'Three Safety Verifications',
  '病情信息': 'Condition Information',
  '病情告知': 'Condition Notification',
  '拒绝治疗后果': 'Consequences of Refusing Treatment',
  '目前诊断和病情严重程度': 'Current Diagnosis and Severity',
  '医师建议的治疗方案及其必要性和预期效果': 'Recommended Treatment Plan and Its Necessity and Expected Outcome',
  '病情加重/恶化': 'Condition Worsening/Aggravation',
  '并发症发生/加重': 'Complications Occurrence/Aggravation',
  '手术/治疗窗口期丧失': 'Loss of Surgical/Treatment Window',
  '签字确认': 'Signature Confirmation',
  '医师信息': 'Physician Information',
  '替代方案': 'Alternatives',
  '知情同意': 'Informed Consent',
  '自费项目说明': 'Self-Pay Item Description',
  '自费项目明细': 'Self-Pay Item Details',
  '患者/家属意见': 'Patient/Family Opinion',
};

export const getSectionEnglish = (name: string): string => {
  if (SECTION_ENGLISH_MAP[name]) return SECTION_ENGLISH_MAP[name];
  const directMatch = Object.keys(SECTION_ENGLISH_MAP).find(
    (k) => name.includes(k) || k.includes(name)
  );
  return directMatch ? SECTION_ENGLISH_MAP[directMatch] : '';
};

// ============================================================
// 患者信息行 HTML 构建
// ============================================================

export interface PatientInfoRowOptions {
  patientName: string;
  patientGender: string;
  patientAge: string;
  patientDepartment: string;
  patientWard: string;
  patientBedNo: string;
  patientInpatientNo: string;
  patientAdmissionDate: string;
}

export function buildPatientInfoRowHtml(opts: PatientInfoRowOptions): string {
  const {
    patientName,
    patientGender,
    patientAge,
    patientDepartment,
    patientWard,
    patientBedNo,
    patientInpatientNo,
    patientAdmissionDate,
  } = opts;
  const dash = '—';

  // 入院日期格式化：ISO 字符串 → YYYY-MM-DD HH:mm（去掉秒）
  const formattedAdmissionDate = patientAdmissionDate && patientAdmissionDate.includes('T')
    ? formatDateTimeFull(patientAdmissionDate).replace(/:\d{2}$/, '')
    : patientAdmissionDate;

  const fields: { label: string; value: string; isDate: boolean }[] = [
    { label: '姓名', value: patientName, isDate: false },
    { label: '性别', value: patientGender, isDate: false },
    { label: '年龄', value: patientAge, isDate: false },
    { label: '科别', value: patientDepartment, isDate: false },
    { label: '病区', value: patientWard, isDate: false },
    { label: '床号', value: patientBedNo, isDate: false },
    { label: '住院号', value: patientInpatientNo, isDate: false },
    { label: '入院日期', value: formattedAdmissionDate, isDate: true },
  ];
  const cols = 4;
  const cells = fields.map((f) => {
    const valueStyle = f.isDate
      ? 'flex:1;min-width:0;border-bottom:1px solid #94a3b8;text-align:center;padding:0 4px;line-height:1.6;min-height:22px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'
      : 'flex:1;min-width:0;border-bottom:1px solid #94a3b8;text-align:center;padding:0 4px;line-height:1.6;min-height:22px;font-size:12px;word-break:break-all;overflow-wrap:break-word;';
    return `
    <div style="display:flex;align-items:baseline;gap:2px;min-width:0;flex:1 1 calc(25% - 12px);padding:2px 0;">
      <span style="flex-shrink:0;white-space:nowrap;font-size:12px;text-align:left;">${f.label}：</span>
      <span style="${valueStyle}">${f.value || dash}</span>
    </div>
  `;
  }).join('');
  return `
    <div style="margin-top:8px;width:100%;box-sizing:border-box;padding:0 2px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 16px;font-size:12px;font-family:SimSun,'Songti SC',serif;color:#000;line-height:1.6;width:100%;">
        ${cells}
      </div>
    </div>
  `;
}

// ============================================================
// 手术安全核查打印（特殊模板 id=79）
// ============================================================

function buildSurgerySafetyPrint(
  template: DocTemplate,
  formData: Record<string, string | string[]>
): string {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of template.fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const basicSection = sections.find((s) => s.name === '基本信息');
  const phase1 = sections.find((s) => s.name.includes('第一次核查'));
  const phase2 = sections.find((s) => s.name.includes('第二次核查'));
  const phase3 = sections.find((s) => s.name.includes('第三次核查'));

  let basicHtml = '';
  if (basicSection) {
    const shortFields = basicSection.fields.filter(
      (f) => f.type !== 'textarea' && (f.span || 1) === 1
    );
    const longFields = basicSection.fields.filter(
      (f) => f.type === 'textarea' || (f.span || 1) === 2
    );
    const shortRows: string[] = [];
    for (let i = 0; i < shortFields.length; i += 2) {
      const a = shortFields[i];
      const b = shortFields[i + 1];
      if (!b) {
        shortRows.push(`<div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${String(formData[a.key] || '')}</span></div>`);
      } else {
        shortRows.push(`<div class="grid-row grid-2"><div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${String(formData[a.key] || '')}</span></div><div class="form-row"><span class="form-label">${b.label}：</span><span class="form-value">${String(formData[b.key] || '')}</span></div></div>`);
      }
    }
    const longRows = longFields.map((f) =>
      `<div class="form-row full"><span class="form-label">${f.label}：</span><span class="form-value">${String(formData[f.key] || '')}</span></div>`
    ).join('');
    basicHtml = `<div class="section-title">基本信息</div>${shortRows.join('')}${longRows}`;
  }

  const renderPhaseCol = (phase: { name: string; fields: DocField[] } | undefined, headerBg: string): string => {
    if (!phase) return '<div></div>';
    const rows = phase.fields.map((f) => {
      const val = String(formData[f.key] || '');
      const isGood = val && val !== '有误' && val !== '未执行' && val !== '未签署' && val !== '未完成' && val !== '不合格' && val !== '不齐全' && val !== '未建立';
      return `<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid #000;font-size:12px;">
        <span style="flex:1;color:#000;">${f.label}</span>
        <span style="flex-shrink:0;margin-left:8px;text-align:right;max-width:45%;word-break:break-all;color:#000;">${val || '-'}</span>
      </div>`;
    }).join('');
    return `<div style="background:#fafafa;display:flex;flex-direction:column;page-break-inside:avoid;">
      <div style="color:#000;text-align:center;padding:6px 8px;font-weight:bold;font-size:13px;border-bottom:2px solid #000;">${phase.name}</div>
      <div style="padding:6px 8px;">${rows}</div>
    </div>`;
  };

  const signRows = [
    { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
    { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
    { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
  ].map((row) => `<tr style="border-bottom:1px solid #000;">
    <td style="padding:8px;text-align:center;font-size:13px;font-weight:bold;width:18%;">${row.label}</td>
    ${row.keys.map((key) => `<td style="padding:8px;height:40px;font-size:13px;text-align:center;">${String(formData[key] || '')}</td>`).join('')}
  </tr>`).join('');

  const signTable = `<div class="section-title">三方签名</div>
  <table style="width:100%;border-collapse:collapse;margin-top:6px;">
    <thead>
      <tr style="border-bottom:2px solid #000;">
        <th style="padding:6px;font-size:12px;color:#000;width:18%;font-weight:bold;text-align:center;">签名人员</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">麻醉实施前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">切皮前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">离室前</th>
      </tr>
    </thead>
    <tbody>${signRows}</tbody>
  </table>`;

  return `${basicHtml}
    <div class="section-title">三次安全核查</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:6px;page-break-inside:avoid;">
      ${renderPhaseCol(phase1, '#2563eb')}
      ${renderPhaseCol(phase2, '#d97706')}
      ${renderPhaseCol(phase3, '#059669')}
    </div>
    ${signTable}
  `;
}

// ============================================================
// 打印 sections 构建（按 section 分组渲染字段）
// ============================================================

export function buildPrintSections(
  template: DocTemplate,
  formData: Record<string, string | string[]>,
  patientInfoHtml = ''
): string {
  if (template.id === 79) {
    return buildSurgerySafetyPrint(template, formData);
  }
  const fields = template.fields;
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const isNarcotic = template.id === 54;
  const isPsychotropic = template.id === 55;
  const sectionBodyClass = isNarcotic
    ? 'print-section-narcotic'
    : isPsychotropic
    ? 'print-section-psychotropic'
    : '';

  // 获取打印值：日期字段格式化
  const getPrintValue = (field: DocField): string => {
    const raw = formData[field.key];
    const val = Array.isArray(raw) ? raw.join('、') : (raw || '');
    if (field.type === 'date' && val) {
      // 纯日期字段按 yyyy-MM-dd 展示
      const d = new Date(val);
      if (!isNaN(d.getTime()) && !/\d+:\d+/.test(val)) {
        return formatDate(d);
      }
      return formatDateTimeFull(val).replace(/:\d{2}$/, '');
    }
    // 字段 key 含 Date/Time/date/time 且值是 ISO 日期格式，格式化为 YYYY-MM-DD HH:mm
    if (val && /Date|Time|date|time/.test(field.key) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(val)) {
      const formatted = formatDateTimeFull(val);
      // 去掉秒
      return formatted.replace(/:\d{2}$/, '');
    }
    return val;
  };

  const isSignField = (f: DocField): boolean =>
    f.type === 'doctor' || f.label.includes('签名');

  const numToCn = (n: number): string => {
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (n <= 10) return digits[n];
    if (n < 20) return '十' + digits[n - 10];
    if (n < 100) {
      const tens = Math.floor(n / 10);
      const ones = n % 10;
      return digits[tens] + '十' + digits[ones];
    }
    return String(n);
  };

  // 计算可见分节标题序号（跳过与模板同名的第一节）
  const getVisibleSecIndex = (si: number): number => {
    let count = 0;
    for (let i = 0; i <= si; i++) {
      const isFirstSame = i === 0 && sections[i].name === template.name;
      if (!isFirstSame) count++;
    }
    return count;
  };

  return sections
    .map((section, si) => {
      const rows = section.fields
        .filter((f) => !isSignField(f))
        .map((field) => {
        const span = field.span || 1;
        const value = getPrintValue(field);
        const isLong = field.type === 'textarea' || span === 2 || field.fullWidth;
        if (isLong) {
          return `<div class="form-row full">
            <span class="form-label">${field.label}：</span>
            <span class="form-value print-rich-value">${value || ''}</span>
          </div>`;
        }
        return null;
      }).filter(Boolean);

      const shortFields = section.fields.filter(
        (f) => f.type !== 'textarea' && (f.span || 1) === 1 && !f.fullWidth && !isSignField(f)
      );
      const isScaleSection = shortFields.length > 6 && shortFields.every((f) => /^\d+[.．、]/.test(f.label));
      const shortRows: string[] = [];
      if (isScaleSection) {
        for (let i = 0; i < shortFields.length; i++) {
          const f = shortFields[i];
          shortRows.push(`<div class="form-row scale-print-item">
            <span class="form-label">${f.label}：</span>
            <span class="form-value">${getPrintValue(f)}</span>
          </div>`);
        }
      } else {
      for (let i = 0; i < shortFields.length; i += 2) {
        const a = shortFields[i];
        const b = shortFields[i + 1];
        if (!b) {
          shortRows.push(`<div class="form-row">
            <span class="form-label">${a.label}：</span>
            <span class="form-value">${getPrintValue(a)}</span>
          </div>`);
        } else {
          shortRows.push(`<div class="grid-row grid-2">
            <div class="form-row">
              <span class="form-label">${a.label}：</span>
              <span class="form-value">${getPrintValue(a)}</span>
            </div>
            <div class="form-row">
              <span class="form-label">${b.label}：</span>
              <span class="form-value">${getPrintValue(b)}</span>
            </div>
          </div>`);
        }
      }
      }

      const isFirstSameName = si === 0 && section.name === template.name;
      // 去掉序号前缀（一、二、1. 2、等）
      const titleText = section.name.replace(/^[一二三四五六七八九十百]+、|^\d+\.\s+|^\d+、/, '').trim();
      const enTitle = getSectionEnglish(section.name);
      const enTitleHtml = enTitle
        ? `<div class="section-title-en" style="font-size:11px;font-style:normal;color:#475569;letter-spacing:0;margin-top:2px;margin-bottom:6px;text-align:left;display:inline-block;white-space:nowrap;line-height:1.2;font-family:'Times New Roman',Times,serif;text-transform:uppercase;transform-origin:left;">${enTitle.toUpperCase()}</div>`
        : '';
      const sectionBodyClass = isScaleSection ? 'scale-print-section' : '';
      return `
        ${isFirstSameName ? '' : `<div class="section-title ${sectionBodyClass}">${titleText}</div>${enTitleHtml}`}
        <div class="section-body ${sectionBodyClass}">
          ${shortRows.join('')}
          ${rows.join('')}
        </div>
      `;
    })
    .join('');
}

// ============================================================
// 主函数：构建 A4 文档视图 HTML
// ============================================================

export function buildViewDocumentHtml(
  template: DocTemplate,
  formData: Record<string, string | string[]>,
  doctorName: string,
  doctorSigned: boolean,
  hospitalName: string,
  hospitalEnName: string,
  stamped = false,
  stampUrl = '',
  firstCourseRecord: DocRecord | null = null,
): string {
  const dateField = template.fields.find(
    (f) => f.key === 'issueDate' || f.key === 'visitDate' || f.key === 'admissionDate' || f.key === 'startTime' || f.key === 'noticeDateTime'
  );
  const dateVal = dateField ? String(formData[dateField.key] || '') : '';
  const signDateStr = formatDateTimeFull(dateVal || formatDateTime(new Date()));

  const isNarcotic = template.id === 54;
  const isPsychotropic = template.id === 55;

  const titleColor = isNarcotic ? '#b91c1c' : isPsychotropic ? '#be185d' : '#000';

  const subtitleHtml = isNarcotic
    ? `<div style="text-align:center;color:#dc2626;font-size:13px;font-weight:bold;margin-top:4px;">麻醉药品专用处方 处方编号：${formData.prescriptionNo || '____________'}</div>`
    : isPsychotropic
    ? `<div style="text-align:center;color:#db2777;font-size:13px;font-weight:bold;margin-top:4px;">${formData.psychotropicCategory || '精神药品'}专用处方 处方编号：${formData.prescriptionNo || '____________'}</div>`
    : `<div style="text-align:center;color:#666;font-size:12px;margin-bottom:12px;">${template.desc}</div>`;

  const cornerBadge = isNarcotic
    ? '<div style="position:absolute;top:20px;right:20px;width:48px;height:48px;border:3px solid #dc2626;color:#dc2626;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold;font-family:SimSun,serif;">麻</div>'
    : isPsychotropic
    ? `<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid ${formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#f472b6'};color:${formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#ec4899'};display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;padding:0 8px;font-family:SimSun,serif;">${formData.psychotropicCategory?.includes('第一类') ? '精一' : '精二'}</div>`
    : '';

  const signatureImgUrl = doctorSigned && doctorName
    ? getSignatureByName(doctorName, 'doctor')
    : '';

  // 判断是否为知情同意书类（居中布局）还是病程记录类（左缘竖排布局）
  const isConsent = (() => {
    if (template.cat && (template.cat.includes('知情') || template.cat.includes('同意'))) return true;
    if (/知情|同意书|告知书/.test(template.name)) return true;
    return false;
  })();

  const patientName = String(formData.patientName || '');
  const patientGender = String(formData.gender || '');
  const patientAge = formData.age
    ? `${Array.isArray(formData.age) ? formData.age.join('') : formData.age}岁`
    : '';
  const patientDepartment = String(formData.department || formData.dept || '');
  const patientWard = String(formData.ward || '');
  const patientBedNo = String(formData.bedNo || '');
  const patientInpatientNo = String(formData.inpatientNo || formData.patientNo || '');
  const patientAdmissionDate = String(formData.admissionDate || '');
  const hasPatientInfo = !!(patientName || patientWard || patientInpatientNo);
  const patientRowHtml = hasPatientInfo
    ? buildPatientInfoRowHtml({
        patientName,
        patientGender,
        patientAge,
        patientDepartment,
        patientWard,
        patientBedNo,
        patientInpatientNo,
        patientAdmissionDate,
      })
    : '';
  const sections = buildPrintSections(template, formData, '');
  const viewStyles = `
    ${PRINT_HEADER_CSS}
    @page {
      size: A4 portrait;
      margin: 0 0 15mm 0;
      @bottom-center {
        content: "第 " counter(page) " 页";
        font-size: 10pt;
        color: #666;
        font-family: SimSun, serif;
      }
    }
    table { table-layout: fixed; width: 100%; border-collapse: collapse; }
    th, td { text-align: center; vertical-align: middle; word-break: break-all; overflow-wrap: break-word; padding: 4px 6px; }
    .section-title {
      font-weight: 700;
      font-size: 16px;
      margin: 16px 0 8px;
      padding: 0;
      border: none;
      page-break-after: avoid;
      break-after: avoid;
      color: #000;
      letter-spacing: 1px;
      text-align: left;
    }
    .consent-doc .section-title { text-align: left; font-size: 16px; letter-spacing: 2px; margin-top: 14px; margin-bottom: 4px; border-top: 1px solid #cbd5e1; padding-top: 10px; }
    .consent-doc .section-body + .section-title { margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 10px; }
    .consent-doc .sign-grid th,
    .consent-doc .sign-grid td { text-align: center; vertical-align: middle; }
    .print-section-narcotic .section-title { color: #000; }
    .print-section-psychotropic .section-title { color: #000; }
    .section-body {
      padding: 4px 0 12px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .form-row {
      display: flex;
      align-items: flex-end;
      margin: 6px 0;
      page-break-inside: auto;
      break-inside: avoid;
    }
    .form-row.full { margin: 8px 0; }
    .form-label {
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
      line-height: 26px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
    }
    .form-value {
      flex: 1;
      border-bottom: 1px solid #000;
      margin: 0 4px 0 6px;
      min-height: 26px;
      line-height: 26px;
      padding: 0 2px;
      word-break: break-all;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      display: inline-block;
      vertical-align: bottom;
    }
    .form-value:empty::after { content: ''; }
    .form-row.full .form-value {
      border-bottom: 1px solid #000;
      border-top: none;
      border-left: none;
      border-right: none;
      padding: 4px 2px 8px;
      background: #fff;
      min-height: 60px;
      line-height: 1.8;
      white-space: pre-wrap;
      display: block;
    }
    .grid-row { display: grid; gap: 16px 24px; }
    .grid-2 { grid-template-columns: 1fr 1fr; }
    .grid-3 { grid-template-columns: 1fr 1fr 1fr; }
    .scale-print-section {
      column-count: 2;
      column-gap: 24px;
    }
    .scale-print-section .scale-print-item {
      break-inside: avoid;
      page-break-inside: avoid;
      margin: 3px 0;
    }
    .sign-line {
      min-height: 42px;
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .sign-line img {
      max-height: 40px;
      max-width: 120px;
      width: auto;
      height: auto;
      object-fit: contain;
      background: transparent;
      display: block;
    }
    .date-inline {
      line-height: 26px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
    }
    .sign-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 32px;
      margin-top: 36px;
      page-break-inside: auto;
      break-inside: avoid;
    }
    .sign-item {
      display: flex;
      align-items: flex-end;
    }
    .sign-item-label {
      font-size: 14px;
      white-space: nowrap;
      flex-shrink: 0;
      line-height: 28px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
    }
    .sign-item-line {
      flex: 1;
      margin-left: 6px;
      min-height: 42px;
      display: flex;
      align-items: center;
    }
    .sign-item-line img {
      max-height: 40px;
      max-width: 120px;
      width: auto;
      height: auto;
      object-fit: contain;
      background: transparent;
      display: block;
    }
    /* 两行签名布局：第1行 固定宽度标签 + 签名区（横线+姓名+签名图）；第2行 同宽标签 + 日期横线（左端对齐） */
    .sign-block {
      margin-top: 36px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      page-break-inside: avoid;
      break-inside: avoid;
      position: relative;
      width: 100%;
    }
    .sign-block-inner {
      display: flex;
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
      width: 100%;
      position: relative;
      z-index: 1;
      gap: 40px;
    }
    .sign-line-item {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      flex: 1;
    }
    .sign-label {
      width: 80px;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
      text-align: left;
      white-space: nowrap;
      line-height: 1;
      padding-bottom: 2px;
    }
    .sign-names {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
      padding-left: 4px;
    }
    .sign-name {
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
    }
    .sign-sep {
      font-size: 14px;
      color: #000;
      margin: 0 2px;
    }
    .sign-img-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 48px;
      flex: 1;
      min-width: 180px;
      overflow: hidden;
      position: relative;
      border-bottom: 1px solid #000;
      padding-bottom: 2px;
      box-sizing: border-box;
    }
    .sign-img {
      max-width: 140px;
      max-height: 48px;
      width: auto;
      height: auto;
      object-fit: contain;
      opacity: 0.9;
      display: block;
      background: transparent;
    }
    .sign-img-fallback {
      font-family: 'Ma Shan Zheng', KaiTi, 楷体, cursive;
      font-weight: bold;
      font-size: 18px;
      color: #000;
      line-height: 1;
      text-align: center;
    }
    .sign-text {
      font-family: 'Ma Shan Zheng', KaiTi, 楷体, cursive;
      font-weight: bold;
      font-size: 18px;
      color: #000;
      line-height: 1;
      text-align: center;
    }
    .sign-date-line {
      display: flex;
      align-items: flex-end;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      font-weight: normal;
      flex-shrink: 0;
    }
    .sign-date-label {
      width: 80px;
      flex-shrink: 0;
      color: #000;
      font-weight: normal;
      text-align: left;
      white-space: nowrap;
      line-height: 1;
      padding-bottom: 2px;
    }
    .sign-date-val {
      flex: 1;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      white-space: nowrap;
      font-weight: normal;
      min-width: 180px;
      border-bottom: 1px solid #000;
      padding-bottom: 2px;
      text-align: center;
    }

  `;

  const signFields = template.fields.filter(
    (f: DocField) => f.type === 'doctor' || f.label.includes('签名')
  );

  let signatureAreaHtml: string;
  if (signFields.length > 0) {
    const signBlocksHtml = signFields.map((f: DocField) => {
      const rawVal = formData[f.key];
      const names: string[] = rawVal
        ? (Array.isArray(rawVal) ? rawVal : [rawVal])
        : [];
      // 第1行：标签 + 打印体姓名 + 紧跟其后的签名图
      const namesHtml = names.length > 0
        ? names.map((n, i) => i > 0 ? `<span class="sign-sep">/</span><span class="sign-name">${n}</span>` : `<span class="sign-name">${n}</span>`).join('')
        : '';
      const sigsHtml = names.length > 0
        ? names.map((name) => {
            const imgUrl = getSignatureByName(name, 'doctor');
             return `<span class="sign-img-wrap">${imgUrl ? `<img src="${imgUrl}" alt="${name}签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='flex';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:18px;color:#000;align-items:center;justify-content:center;width:100%;height:100%;">${name}</span>` : `<span class="sign-text">${name}</span>`}</span>`;
          }).join('')
        : '';
      return `<div class="sign-block">
        <div class="sign-block-inner">
          <div class="sign-line-item">
            <span class="sign-label">${f.label}：</span>
            <span class="sign-names">${namesHtml}</span>
            ${sigsHtml}
          </div>
          <div class="sign-date-line">
            <span class="sign-date-label">日期：</span>
            <span class="sign-date-val">${signDateStr}</span>
          </div>
        </div>
      </div>`;
    }).join('');
    signatureAreaHtml = signBlocksHtml;
  } else {
    signatureAreaHtml = `<div class="sign-block">
        <div class="sign-block-inner">
          <div class="sign-line-item">
            <span class="sign-label">医师签名：</span>
            <span class="sign-names">
              <span class="sign-name">${doctorName || ''}</span>
            </span>
            <span class="sign-img-wrap">
              ${signatureImgUrl
                ? `<img src="${signatureImgUrl}" alt="医师签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='flex';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:18px;color:#000;align-items:center;justify-content:center;width:100%;height:100%;">${doctorName || ''}</span>`
                : ''}
            </span>
          </div>
          <div class="sign-date-line">
            <span class="sign-date-label">日期：</span>
            <span class="sign-date-val">${signDateStr}</span>
          </div>
        </div>
      </div>`;
  }

  const emblemUrl = new URL(nailongEmblem, window.location.href).href;

  // 构建表头 HTML
  let headerHtml: string;

  // 统一表头：使用 buildPrintHeaderHtml 共享工具（整体水平居中 + 中英文等宽 justify + 标题在横线上方）
  headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title: template.name,
    titleEn: getSectionEnglish(template.name),
    cnFontSize: 24,
    enFontSize: 13,
    titleFontSize: 20,
    cnLetterSpacing: '3px',
    enLetterSpacing: '1.5px',
    titleLetterSpacing: '0.15em',
    hospitalBlockWidth: 420,
    titleMarginTop: 10,
    titleMarginBottom: 6,
    showDivider: true,
    dividerWidth: '2px',
    titleFontFamily: `SimHei, 'Microsoft YaHei', sans-serif`,
    bottomInfoHtml: patientRowHtml,
  });
  // 麻醉/精神药品处方标题上色
  if (titleColor !== '#000') {
    headerHtml = headerHtml.replace(
      'class="print-title"',
      `class="print-title" style="color:${titleColor};"`
    );
  }

  return `
    <style>
      ${viewStyles}
      * { background: #fff !important; color: #000 !important; }
      /* ===== 打印清理：隐藏装饰横线、花括号、图标、单选圆圈、徽章底色 ===== */
      .input-underline,
      .border-dashed,
      [class*="divider"]:not(table *):not(table),
      .brace-field-trigger > span:first-child,
      .brace-field-trigger > span:last-child,
      .field-placeholder::before,
      .field-placeholder::after,
      input::placeholder,
      textarea::placeholder,
      [class*="calendar-icon"],
      [class*="chevron"]:not(button),
      .select-arrow,
      input[type="radio"],
      .radio-circle,
      .radio-group-item [role="radio"],
      [class*="badge"]:not([class*="sign"]),
      .section-edit-bar,
      .field-toolbar,
      .plus-icon,
      .add-icon,
      .lucide-plus {
        display: none !important;
      }
      input, textarea, select {
        border: none !important;
        background: transparent !important;
        outline: none !important;
        -webkit-appearance: none !important;
        appearance: none !important;
      }
      /* 保留：签名横线 */
      .signature-line,
      .sign-line,
      .consent-sign-line {
        border-bottom: 1px solid #000 !important;
      }
      /* 保留：表格框线 */
      table, th, td {
        border-color: #000 !important;
      }
      /* 徽章去背景去色但保留文字 */
      [class*="badge"] {
        background: transparent !important;
        border: none !important;
        color: #000 !important;
      }
      .bg-red-500, .bg-red-100, .bg-amber-100, .bg-teal-100, .bg-purple-100 {
        background: transparent !important;
      }
      .text-red-600, .text-red-700, .text-amber-600, .text-teal-600, .text-purple-600 {
        color: #000 !important;
      }
    </style>
    <div class="a4-doc-content${isConsent ? ' consent-doc' : ''}" style="position:relative;padding:20mm;box-sizing:border-box;min-height:100%;background:#fff !important;font-family:SimSun,'Songti SC',serif;color:#000 !important;">
      ${stamped && stampUrl ? `<img src="${stampUrl}" alt="医院公章" style="position:absolute;right:40px;top:60px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />` : ''}
      ${cornerBadge}
      ${headerHtml}
      ${isConsent ? subtitleHtml : ''}
      ${firstCourseRecord ? `<div style="margin: 8px 0 16px; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 4px; background: #f8fafc; page-break-inside: avoid; break-inside: avoid;">
        <div style="font-weight: 600; font-size: 14px; margin-bottom: 6px; color: #334155;">首次病程记录</div>
        <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">记录时间：${firstCourseRecord.createdAt ? new Date(firstCourseRecord.createdAt).toLocaleString('zh-CN') : '—'}</div>
        <div style="font-size: 13px; color: #1e293b; line-height: 1.6; white-space: pre-wrap;">${(firstCourseRecord.formData?.caseFeature || '').toString().slice(0, 500)}${(firstCourseRecord.formData?.caseFeature || '').toString().length > 500 ? '...' : ''}</div>
      </div>` : (template.id === 17 ? `<div style="margin: 8px 0 16px; padding: 12px 14px; border: 1px dashed #f59e0b; border-radius: 4px; background: #fffbeb; page-break-inside: avoid;">
        <div style="font-size: 13px; color: #b45309; font-weight: 500;">首次病程记录未完成</div>
      </div>` : '')}
      ${sections}
      ${signatureAreaHtml}
    </div>
    <script>
    (function() {
      function matchEn() {
        var titles = document.querySelectorAll('.section-title');
        titles.forEach(function(title) {
          var en = title.nextElementSibling;
          if (!en || !en.classList.contains('section-title-en')) return;
          var targetW = title.offsetWidth;
          en.style.letterSpacing = '0';
          en.style.transform = 'none';
          var enW = en.offsetWidth;
          var text = en.textContent || '';
          var gaps = text.length - 1;
          var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 11;
          var maxLs = 0.12 * fontSize;
          if (gaps > 0 && enW > 0 && targetW > 0) {
            var diff = targetW - enW;
            var ls = diff / gaps;
            if (ls <= maxLs) {
              en.style.letterSpacing = ls + 'px';
            } else {
              en.style.letterSpacing = maxLs + 'px';
              // re-measure with max letter-spacing
              var newW = en.offsetWidth;
              var scale = targetW / newW;
              en.style.transform = 'scaleX(' + scale + ')';
              en.style.transformOrigin = 'left';
            }
          }
        });
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(matchEn);
      } else {
        matchEn();
      }
      // Also run on next frame in case fonts are already loaded but layout not settled
      requestAnimationFrame(function() { setTimeout(matchEn, 0); });
    })();
    </script>
  `;
}
