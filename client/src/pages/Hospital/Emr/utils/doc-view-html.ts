import { getSignatureByName } from '@client/src/utils/signature-utils';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { fmtDateCn as fmtDate, fmtDateTimeCn as fmtDateTime } from '@client/src/utils/date-format';
import type { DocTemplate, DocField } from '@client/src/data/doc-templates';
import type { DocRecord } from '@client/src/utils/doc-storage';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';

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

/** 剥去标题的序号前缀和括号包裹：一、/ 1. / （一）/ 【】等 */
function stripTitlePrefix(name: string): string {
  let s = name.trim();
  // 去掉首尾【】
  s = s.replace(/^【/, '').replace(/】$/, '').trim();
  // 去掉中文数字序号：一、二、十、十一 等 + 顿号
  s = s.replace(/^[一二三四五六七八九十百零两]+、/, '').trim();
  // 去掉括号序号：（一）/ (一) / （1）/ (1)
  s = s.replace(/^[（(][一二三四五六七八九十百\d]+[）)]\s*/, '').trim();
  // 去掉阿拉伯数字序号：1. / 1、 / 1．
  s = s.replace(/^\d+[.、．]\s*/, '').trim();
  return s;
}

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

  const formattedAdmissionDate = fmtDate(patientAdmissionDate);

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
    return `
    <div style="display:flex;align-items:center;gap:2px;min-width:0;flex:1 1 calc(25% - 12px);border:1px solid #cbd5e1;background:#f8fafc;border-radius:2px;padding:4px 10px;box-sizing:border-box;">
      <span style="flex-shrink:0;white-space:nowrap;font-size:13px;text-align:right;color:#64748b;width:4em;">${f.label}：</span>
      <span style="flex:1;min-width:0;text-align:left;padding:0 4px 0 6px;line-height:1.6;font-size:13px;color:#0f172a;word-break:break-all;overflow-wrap:break-word;">${f.value || dash}</span>
    </div>
  `;
  }).join('');
  return `
    <div style="margin-top:8px;margin-bottom:8px;width:100%;box-sizing:border-box;padding:0 2px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 12px;font-size:13px;font-family:SimSun,'Songti SC',serif;color:#000;line-height:1.6;width:100%;">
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
  const stripBraces = (v: string): string =>
    v.replace(/^\{\{/, '').replace(/\}\}$/, '');
  const safeVal = (key: string): string => {
    const raw = formData[key];
    const s = Array.isArray(raw) ? raw.join('、') : (raw || '');
    return stripBraces(s);
  };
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
        shortRows.push(`<div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${safeVal(a.key)}</span></div>`);
      } else {
        shortRows.push(`<div class="grid-row grid-2"><div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${safeVal(a.key)}</span></div><div class="form-row"><span class="form-label">${b.label}：</span><span class="form-value">${safeVal(b.key)}</span></div></div>`);
      }
    }
    const longRows = longFields.map((f) =>
      `<div class="form-row full"><span class="form-label">${f.label}：</span><span class="form-value">${safeVal(f.key)}</span></div>`
    ).join('');
    basicHtml = `<div class="section-title">基本信息</div>${shortRows.join('')}${longRows}`;
  }

  const renderPhaseCol = (phase: { name: string; fields: DocField[] } | undefined, headerBg: string): string => {
    if (!phase) return '<div></div>';
    const rows = phase.fields.map((f) => {
      const val = safeVal(f.key);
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
    ${row.keys.map((key) => `<td style="padding:8px;height:40px;font-size:13px;text-align:center;">${safeVal(key)}</td>`).join('')}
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

function numberToChineseAmount(n: number): string {
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const units = ['', '拾', '佰', '仟'];
  const bigUnits = ['', '万', '亿'];
  const fixed = Math.round(n * 100);
  const yuan = Math.floor(fixed / 100);
  const jiao = Math.floor((fixed % 100) / 10);
  const fen = fixed % 10;

  const intPart = (num: number): string => {
    if (num === 0) return '零';
    let result = '';
    let unitIdx = 0;
    let bigIdx = 0;
    let section = '';
    while (num > 0 || bigIdx < 3) {
      const d = num % 10;
      if (d === 0) {
        if (section && !section.startsWith('零')) section = '零' + section;
      } else {
        section = digits[d] + units[unitIdx] + section;
      }
      num = Math.floor(num / 10);
      unitIdx += 1;
      if (unitIdx === 4) {
        if (section && section !== '零') {
          result = section + bigUnits[bigIdx] + result;
        } else if (result && !result.startsWith('零')) {
          result = '零' + result;
        }
        section = '';
        unitIdx = 0;
        bigIdx += 1;
      }
    }
    return result || '零';
  };

  let result = intPart(yuan) + '元';
  if (jiao === 0 && fen === 0) {
    result += '整';
  } else {
    if (jiao > 0) result += digits[jiao] + '角';
    if (fen > 0) result += digits[fen] + '分';
  }
  return result;
}

function buildPsychotropicPrint(
  template: DocTemplate,
  formData: Record<string, string | string[]>
): string {
  const dash = '—';
  const val = (key: string): string => {
    const raw = formData[key];
    const s = Array.isArray(raw) ? raw.join('、') : (raw || '');
    return s.replace(/^\{\{/, '').replace(/\}\}$/, '');
  };
  const show = (key: string): string => val(key) || dash;
  const fmtDateField = (key: string): string => {
    const v = val(key);
    if (!v) return dash;
    const d = new Date(v);
    if (isNaN(d.getTime())) return v;
    return fmtDate(d);
  };

  const total = Number(val('totalAmount') || '0');
  const totalCN = numberToChineseAmount(total);

  const drugRows = [1, 2, 3].map((idx) => {
    const p = `drug${idx}`;
    const name = val(`${p}Name`) || '&nbsp;';
    const form = val(`${p}Form`) || '&nbsp;';
    const spec = val(`${p}Spec`) || '&nbsp;';
    const qty = val(`${p}Qty`) || '&nbsp;';
    const price = val(`${p}Price`) || '&nbsp;';
    const amount = val(`${p}Amount`) || '&nbsp;';
    const usage = val(`${p}Usage`) || '&nbsp;';
    return `<tr>
      <td style="border:1px solid #000;padding:4px 2px;text-align:center;width:40px;">${idx}</td>
      <td style="border:1px solid #000;padding:4px 6px;text-align:left;">${name}</td>
      <td style="border:1px solid #000;padding:4px 2px;text-align:center;width:70px;">${form}</td>
      <td style="border:1px solid #000;padding:4px 2px;text-align:center;width:90px;">${spec}</td>
      <td style="border:1px solid #000;padding:4px 2px;text-align:center;width:60px;">${qty}</td>
      <td style="border:1px solid #000;padding:4px 2px;text-align:right;width:70px;">${price}</td>
      <td style="border:1px solid #000;padding:4px 6px;text-align:right;width:70px;font-family:monospace;">${amount}</td>
      <td style="border:1px solid #000;padding:4px 2px;text-align:center;">${usage}</td>
    </tr>`;
  }).join('');

  return `
    <div style="font-family:SimSun,'Songti SC',serif;font-size:14px;line-height:1.8;color:#000;">
      <!-- 患者信息行1 -->
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:0 16px;margin-bottom:4px;font-size:13px;">
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">姓名：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('patientName')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">性别：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('gender')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">年龄：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('age')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">科别：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('department')}</span></div>
      </div>
      <!-- 患者信息行2 -->
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:0 16px;margin-bottom:4px;font-size:13px;">
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">身份证号：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;font-size:12px;">${show('idCard')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">门诊/住院号：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('patientNo')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">床号：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('bedNo')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">处方日期：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${fmtDateField('prescriptionDate')}</span></div>
      </div>
      <!-- 临床诊断 + 过敏史 -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-bottom:4px;font-size:13px;">
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">临床诊断：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('clinicalDiagnosis')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">过敏史：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('allergies')}</span></div>
      </div>
      <!-- 代办人信息 -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-bottom:6px;font-size:13px;">
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">代办人姓名：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('agentName')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;">代办人身份证：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;font-size:12px;">${show('agentIdCard')}</span></div>
      </div>
      <!-- 诊断 + 适应症 -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-bottom:10px;font-size:13px;">
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;font-weight:bold;">诊断：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('diagnosis')}</span></div>
        <div style="display:flex;align-items:flex-end;gap:2px;"><span style="flex-shrink:0;color:#000;font-weight:bold;">适应症：</span><span style="flex:1;border-bottom:1px solid #000;padding:0 2px;min-height:24px;">${show('indication')}</span></div>
      </div>

      <!-- 药品明细表格 -->
      <div style="margin-bottom:10px;">
        <table style="width:100%;border-collapse:collapse;border:1px solid #000;font-size:12px;">
          <thead>
            <tr style="background:#f8fafc;">
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;width:40px;font-weight:bold;">序号</th>
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;font-weight:bold;">药品名称（通用名）</th>
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;width:70px;font-weight:bold;">剂型</th>
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;width:90px;font-weight:bold;">规格</th>
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;width:60px;font-weight:bold;">数量</th>
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;width:70px;font-weight:bold;">单价(元)</th>
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;width:70px;font-weight:bold;">金额(元)</th>
              <th style="border:1px solid #000;padding:4px 2px;text-align:center;font-weight:bold;">用法用量</th>
            </tr>
          </thead>
          <tbody>
            ${drugRows}
          </tbody>
        </table>
      </div>

      <!-- 用药指导 -->
      <div style="margin-bottom:10px;font-size:13px;">
        <div style="display:flex;align-items:flex-start;gap:4px;">
          <span style="flex-shrink:0;color:#000;font-weight:bold;padding-top:2px;">用药指导/注意事项：</span>
          <span style="flex:1;border-bottom:1px solid #000;padding:0 4px;min-height:40px;line-height:1.8;white-space:pre-wrap;">${val('medicationGuidance') || '&nbsp;'}</span>
        </div>
      </div>

      <!-- 合计金额 -->
      <div style="margin-bottom:16px;display:flex;justify-content:flex-end;align-items:center;gap:24px;font-size:14px;">
        <div style="display:flex;align-items:center;gap:4px;">
          <span style="font-weight:bold;">金额大写：</span>
          <span style="color:#000;font-weight:bold;min-width:200px;text-align:right;">${totalCN}</span>
        </div>
        <div style="display:flex;align-items:center;gap:4px;">
          <span style="font-weight:bold;">合计：</span>
          <span style="color:#000;font-weight:bold;min-width:100px;text-align:right;">¥${total.toFixed(2)}</span>
        </div>
      </div>

      <!-- 签名区 -->
      <div style="margin-top:20px;page-break-inside:avoid;">
        <div style="display:flex;justify-content:flex-end;margin-bottom:20px;">
          <div style="display:flex;align-items:flex-end;gap:4px;min-width:200px;">
            <span style="flex-shrink:0;color:#000;">医师签名：</span>
            <span style="flex:1;border-bottom:1px solid #000;padding-bottom:2px;min-height:28px;text-align:center;">${val('doctorSignature') || '&nbsp;'}</span>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 24px;">
          <div style="display:flex;align-items:flex-end;gap:4px;">
            <span style="flex-shrink:0;color:#000;">审核药师：</span>
            <span style="flex:1;border-bottom:1px solid #000;padding-bottom:2px;min-height:28px;text-align:center;">${val('reviewPharmacist') || '&nbsp;'}</span>
          </div>
          <div style="display:flex;align-items:flex-end;gap:4px;">
            <span style="flex-shrink:0;color:#000;">调配药师：</span>
            <span style="flex:1;border-bottom:1px solid #000;padding-bottom:2px;min-height:28px;text-align:center;">${val('dispensePharmacist') || '&nbsp;'}</span>
          </div>
          <div style="display:flex;align-items:flex-end;gap:4px;">
            <span style="flex-shrink:0;color:#000;">发药药师：</span>
            <span style="flex:1;border-bottom:1px solid #000;padding-bottom:2px;min-height:28px;text-align:center;">${val('deliveryPharmacist') || '&nbsp;'}</span>
          </div>
        </div>
      </div>
    </div>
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
  if (template.id === 55) {
    return buildPsychotropicPrint(template, formData);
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

  // 获取打印值：日期字段格式化（任何看起来像 ISO 日期的值都统一格式化，去除 T/Z）
  const getPrintValue = (field: DocField): string => {
    const raw = formData[field.key];
    let val: string | string[] = Array.isArray(raw) ? raw.join('、') : (raw || '');
    if (typeof val === 'string') {
      // 剥除值周围的 {{}} 双层花括号占位符
      val = val.replace(/^\{\{/, '').replace(/\}\}$/, '');
    }
    if (typeof val === 'string' && val) {
      // 值本身看起来是 ISO 日期（带 T 和 Z/T），强制格式化
      if (/^\d{4}-\d{2}-\d{2}T/.test(val)) {
        return fmtDateTime(val);
      }
    }
    if (field.type === 'date' && val) {
      const d = new Date(val);
      if (!isNaN(d.getTime()) && !/\d+:\d+/.test(val)) {
        return fmtDate(d);
      }
      return fmtDateTime(val);
    }
    if (val && /Date|Time|date|time/.test(field.key) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(val)) {
      return fmtDateTime(val);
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

  // 计算可见分节标题序号（跳过与模板同名的第一节，剥去序号和括号后比较）
  const getVisibleSecIndex = (si: number): number => {
    let count = 0;
    for (let i = 0; i <= si; i++) {
      const isFirstSame = i === 0 && stripTitlePrefix(sections[i].name) === stripTitlePrefix(template.name);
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

      // 剥去序号前缀和【】括号后再比较，避免"一、住院知情同意书"/"【病程记录】"匹配不上
      const titleText = stripTitlePrefix(section.name);
      const isFirstSameName = si === 0 && titleText === stripTitlePrefix(template.name);
      const sectionBodyClass = isScaleSection ? 'scale-print-section' : '';
      return `
        ${isFirstSameName ? '' : `<div class="section-title ${sectionBodyClass}">${titleText}</div>${getSectionEnglish(titleText) ? `<div class="section-title-en-wrap"><div class="section-title-en">${getSectionEnglish(titleText)}</div></div>` : ''}`}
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
  const signDateStr = fmtDateTime(dateVal || new Date());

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
      margin: 20mm 20mm 15mm 20mm;
      @bottom-center {
        content: "第 " counter(page) " 页";
        font-size: 10pt;
        color: #666;
        font-family: SimSun, serif;
      }
    }
    @media print {
      .a4-doc-content { padding: 0 !important; }
    }
    table { table-layout: fixed; width: 100%; border-collapse: collapse; border: 1px solid #000; }
    th, td { text-align: center; vertical-align: middle; word-break: break-all; overflow-wrap: break-word; padding: 4px 6px; border: 1px solid #000; }
    .section-title {
      font-weight: 700;
      font-size: 16px;
      margin: 16px 0 2px;
      padding: 0;
      border: none;
      page-break-after: avoid;
      break-after: avoid;
      color: #000;
      letter-spacing: 1px;
      text-align: center;
    }
    .section-title-en {
      text-align: center;
      font-size: 11px;
      font-weight: 400;
      color: #64748b;
      letter-spacing: 0;
      margin-bottom: 6px;
      text-transform: uppercase;
      font-family: SimSun, 'Songti SC', serif;
      white-space: nowrap;
      page-break-before: avoid;
      break-before: avoid;
      display: inline-block;
      transform-origin: center center;
    }
    .section-title-en-wrap {
      text-align: center;
      line-height: 0;
      overflow: visible;
    }
    .consent-doc .section-title { text-align: left; font-size: 16px; letter-spacing: 2px; margin-top: 14px; margin-bottom: 4px; }
    .consent-doc .section-body + .section-title { margin-top: 14px; }
    .consent-doc .sign-grid th,
    .consent-doc .sign-grid td { text-align: center; vertical-align: middle; }
    .print-section-narcotic .section-title { color: #000; }
    .print-section-psychotropic .section-title { color: #000; }
    .section-body {
      padding: 4px 0 12px;
      page-break-inside: auto;
      break-inside: auto;
      word-break: break-word;
      overflow-wrap: anywhere;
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
    /* 两行签名布局：第1行 固定宽度标签 + 签名区（姓名+签名图，无横线）；第2行 同宽标签 + 日期横线（左端对齐，value 等宽通栏） */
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
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-end;
      width: 100%;
      position: relative;
      z-index: 1;
      gap: 4px;
    }
    .sign-line-item {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      flex: 1;
      min-height: 48px;
      box-sizing: border-box;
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
      min-width: 0;
      overflow: hidden;
      position: relative;
      padding-bottom: 2px;
      box-sizing: border-box;
      border-bottom: none;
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
      flex: 1;
      min-height: 36px;
      box-sizing: border-box;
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
      color: #1e293b;
      white-space: nowrap;
      font-weight: normal;
      min-width: 0;
      border-bottom: 1px solid #1e293b;
      padding-bottom: 2px;
      text-align: center;
    }

  `;

  const hasCustomPrint = template.id === 55 || template.id === 79;
  const signFields = hasCustomPrint
    ? []
    : template.fields.filter(
        (f: DocField) => f.type === 'doctor' || f.label.includes('签名')
      );

  let signatureAreaHtml: string;
  if (signFields.length > 0) {
    const signBlocksHtml = signFields.map((f: DocField) => {
      const rawVal = formData[f.key];
      const names: string[] = rawVal
        ? (Array.isArray(rawVal) ? rawVal : [rawVal])
        : [];
      // 只取第一位医师（避免数组全量渲染造成重复）
      const firstDoctor = names[0] || '';
      const imgUrl = firstDoctor ? getSignatureByName(firstDoctor, 'doctor') : '';
      // 有签名图时只显示图，不显示打印体姓名；无图时显示空横线（不显示姓名文字）
      const signValueHtml = imgUrl
        ? `<span class="sign-img-wrap"><img src="${imgUrl}" alt="医师签名" class="sign-img" onerror="this.style.display='none'"/></span>`
        : `<span class="sign-img-wrap">&nbsp;</span>`;
      return `<div class="sign-block">
        <div class="sign-block-inner">
          <div class="sign-line-item">
            <span class="sign-label">${f.label}：</span>
            ${signValueHtml}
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
    // 兜底分支：有签名图只显示签名图，不显示"医师签名：姓名"文字行；无图显示空横线
    const signValueHtml = signatureImgUrl
      ? `<span class="sign-img-wrap"><img src="${signatureImgUrl}" alt="医师签名" class="sign-img" onerror="this.style.display='none'"/></span>`
      : `<span class="sign-img-wrap">&nbsp;</span>`;
    signatureAreaHtml = `<div class="sign-block">
        <div class="sign-block-inner">
          <div class="sign-line-item">
            <span class="sign-label">医师签名：</span>
            ${signValueHtml}
          </div>
          <div class="sign-date-line">
            <span class="sign-date-label">日期：</span>
            <span class="sign-date-val">${signDateStr}</span>
          </div>
        </div>
      </div>`;
  }

  const emblemUrl = new URL(hospitalEmblem, window.location.href).href;

  // 构建表头 HTML
  let headerHtml: string;

  // 统一表头：使用 buildPrintHeaderHtml 共享工具（整体水平居中 + 中英文等宽 justify + 标题在横线上方）
  headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title: template.name,
    titleEn: getSectionEnglish(template.name),
    cnFontSize: 40,
    enFontSize: 17,
    titleFontSize: 22,
    cnLetterSpacing: '4px',
    enLetterSpacing: '1.5px',
    titleLetterSpacing: '0.15em',
    hospitalBlockWidth: 580,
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
      [class*="divider"]:not(table *):not(table):not(.print-header-divider),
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
        <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">记录时间：${firstCourseRecord.createdAt ? fmtDateTime(firstCourseRecord.createdAt) : '—'}</div>
        <div style="font-size: 13px; color: #1e293b; line-height: 1.6; white-space: pre-wrap;">${(firstCourseRecord.formData?.caseFeature || '').toString().slice(0, 500)}${(firstCourseRecord.formData?.caseFeature || '').toString().length > 500 ? '...' : ''}</div>
      </div>` : (template.id === 17 ? `<div style="margin: 8px 0 16px; padding: 12px 14px; border: 1px dashed #f59e0b; border-radius: 4px; background: #fffbeb; page-break-inside: avoid;">
        <div style="font-size: 13px; color: #b45309; font-weight: 500;">首次病程记录未完成</div>
      </div>` : '')}
      ${sections}
      ${signatureAreaHtml}
    </div>
    <script>
    (function() {
      function fitSectionEn() {
        var titles = document.querySelectorAll('.section-title');
        for (var i = 0; i < titles.length; i++) {
          var cn = titles[i];
          var en = cn.nextElementSibling;
          if (!en || !en.classList.contains('section-title-en')) continue;
          en.style.letterSpacing = '0';
          en.style.transform = 'none';
          var cnW = cn.getBoundingClientRect().width;
          var enW = en.getBoundingClientRect().width;
          var text = en.textContent || '';
          var gapCount = text.length - 1;
          if (enW <= 0 || cnW <= 0) continue;
          // 英文比中文宽 → 保持原宽、居中（不压缩变形）
          if (enW >= cnW) {
            en.style.textAlign = 'center';
            continue;
          }
          if (gapCount <= 0) continue;
          var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 11;
          var targetLs = (cnW - enW) / gapCount;
          var maxLs = fontSize * 0.6;
          if (targetLs <= maxLs) {
            en.style.letterSpacing = targetLs + 'px';
            en.style.textAlign = 'center';
          } else {
            // 字距太大 → 保持原宽、居中
            en.style.letterSpacing = '0';
            en.style.textAlign = 'center';
          }
        }
      }
      function run() { fitSectionEn(); }
      if (document.readyState === 'complete') {
        setTimeout(run, 0);
      } else {
        window.addEventListener('load', function () { setTimeout(run, 0); });
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { setTimeout(run, 0); }).catch(function(){});
      }
    })();
    <\/script>
  `;
}
