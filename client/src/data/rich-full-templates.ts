// 富文本完整模板（含表头 + 信息栏 + 分节 + 落款）
// key 与 docTemplates 的 id 对齐
// 模板结构：院徽+中英文院名居中 → 文书标题 → 患者信息栏 → 分节内容 → 签名落款

const FIELD_STYLE =
  'color:#475569;background-color:#f8fafc;padding:0 2px;cursor:pointer;' +
  'white-space:nowrap;vertical-align:baseline;font-size:inherit;' +
  'line-height:inherit;font-family:inherit;display:inline;';

function field(key: string, label: string): string {
  return `<span class="field-placeholder" data-field="${key}" data-label="${label}" style="${FIELD_STYLE}">{${label}}</span>`;
}

// 居中表头（院徽 + 中文院名 + 英文院名 整体水平居中，英文动态 letter-spacing 等宽）
function buildHeader(title: string, titleColor = '#000'): string {
  const cnTitle = title;
  const enTitle = SECTION_EN_MAP[title] || SECTION_EN_MAP[title.replace(/\s+/g, '')] || '';
  const enTitleLine = enTitle
    ? `<div style="font-family:'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif;font-style:italic;font-size:11px;color:#000;letter-spacing:0.08em;white-space:nowrap;margin-top:2px;height:14px;line-height:1.3;text-align:center;">${enTitle}</div>`
    : '';
  return `
<div class="doc-header" style="text-align:center;margin-bottom:16px;page-break-inside:avoid;">
  <div style="display:flex;align-items:center;justify-content:center;gap:10px;">
    <img src="__EMBLEM_URL__" alt="院徽" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;display:block;" />
    <div style="display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:2px;text-align:center;">
      <div class="header-hospital-cn" style="font-family:SimHei,'Microsoft YaHei','黑体',sans-serif;font-size:28px;font-weight:bold;letter-spacing:2px;color:#000;white-space:nowrap;display:inline-block;height:34px;line-height:1.2;">
        奶龙国第一人民医院
      </div>
      <div class="header-hospital-en" style="font-family:'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif;font-style:italic;font-size:13px;color:#000;letter-spacing:0;white-space:nowrap;display:inline-block;height:18px;line-height:1.25;">
        NAILONGGUO FIRST PEOPLE'S HOSPITAL
      </div>
    </div>
  </div>
  <div style="font-family:SimHei,'Microsoft YaHei',sans-serif;font-size:20px;font-weight:bold;letter-spacing:0.15em;color:${titleColor};margin-top:8px;margin-bottom:2px;">
    ${cnTitle}
  </div>
  ${enTitleLine}
  <div style="border-bottom:1.5px solid #000;margin:4px 0 10px 0;"></div>
</div>
<script>
(function() {
  function fitHospitalEn() {
    var headers = document.querySelectorAll('.doc-header');
    for (var i = 0; i < headers.length; i++) {
      var cn = headers[i].querySelector('.header-hospital-cn');
      var en = headers[i].querySelector('.header-hospital-en');
      if (!cn || !en) continue;
      en.style.letterSpacing = '0';
      en.style.fontSize = '';
      var cnW = cn.getBoundingClientRect().width;
      var enW = en.getBoundingClientRect().width;
      if (enW <= 0 || cnW <= 0) continue;
      var text = en.textContent || '';
      var gapCount = text.replace(/\s/g, '').length - 1;
      if (gapCount <= 0) continue;
      var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 13;
      var targetLs = (cnW - enW) / gapCount;
      var minLs = -fontSize * 0.2;
      if (targetLs < minLs) {
        var maxCompress = enW + minLs * gapCount;
        var scale = cnW / maxCompress;
        en.style.fontSize = (fontSize * scale) + 'px';
        en.style.letterSpacing = (minLs * scale) + 'px';
      } else {
        en.style.letterSpacing = targetLs + 'px';
      }
    }
  }
  if (document.readyState === 'complete') {
    setTimeout(fitHospitalEn, 0);
  } else {
    window.addEventListener('load', function () { setTimeout(fitHospitalEn, 0); });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { setTimeout(fitHospitalEn, 0); }).catch(function(){});
  }
})();
<\/script>`;
}

// 患者信息栏（两行 flex + space-between 布局，底部一条横线，无表格感）
function buildPatientInfoBar(fields: Array<[string, string, string]>): string {
  // fields: [label, fieldKey, minWidth]
  // 第一行最多 6 项，第二行最多 3 项，不足的用占位保持 space-between 两端对齐效果
  const row1 = fields.slice(0, 6);
  const row2 = fields.slice(6, 9);

  const buildItem = (label: string, key: string): string => `
    <div style="display:flex;align-items:baseline;gap:2px;white-space:nowrap;font-size:14px;color:#000;line-height:1.6;">
      <span style="flex-shrink:0;font-weight:400;">${label}：</span>
      <span style="flex-shrink:0;color:#000;">${key ? field(key, label) : '—'}</span>
    </div>
  `;

  const row1Items = row1.map(([label, key]) => buildItem(label, key)).join('');
  let row2Items = row2.map(([label, key]) => buildItem(label, key)).join('');
  // 第二行不足 3 项时，用空占位保持两端对齐
  if (row2.length === 1) {
    row2Items = row2Items + '<div></div><div></div>';
  } else if (row2.length === 2) {
    row2Items = row2Items + '<div></div>';
  }

  return `
<div style="margin-bottom:12px;font-family:SimSun,'宋体',serif;width:100%;box-sizing:border-box;border-bottom:1px solid #000;padding-bottom:8px;">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;width:100%;margin-bottom:6px;">
    ${row1Items}
  </div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;width:100%;">
    ${row2Items}
  </div>
</div>`;
}

// 英文标题映射（用于中英等长标题）
// 仅一级文书标题有英文，小节标题不加英文（sectionTitle 函数找不到即纯中文）
const SECTION_EN_MAP: Record<string, string> = {
  // 住院文书
  '入　院　记　录': 'ADMISSION RECORD',
  '入 院 记 录': 'ADMISSION RECORD',
  '再 次 入 院 记 录': 'READMISSION RECORD',
  '首 次 病 程 记 录': 'FIRST COURSE NOTE',
  '日 常 病 程 记 录': 'DAILY COURSE NOTE',
  '上级医师查房记录': "SENIOR PHYSICIAN'S ROUND NOTE",
  '术　前　小　结': 'PREOPERATIVE SUMMARY',
  '术 前 讨 论 记 录': 'PREOPERATIVE DISCUSSION NOTE',
  '术后首次病程记录': 'FIRST POSTOPERATIVE COURSE NOTE',
  '疑 难 病 例 讨 论 记 录': 'DIFFICULT CASE DISCUSSION NOTE',
  '疑难病例讨论记录': 'DIFFICULT CASE DISCUSSION NOTE',
  '手 术 记 录': 'OPERATION RECORD',
  '麻 醉 术 前 访 视 记 录': 'PREANESTHESIA VISIT NOTE',
  '麻 醉 术 后 访 视 记 录': 'POSTANESTHESIA VISIT NOTE',
  '麻 醉 恢 复 室（PACU）记 录': 'POSTANESTHESIA CARE UNIT RECORD',
  '会 诊 记 录': 'CONSULTATION NOTE',
  '交 接 班 记 录': 'SHIFT HANDOVER NOTE',
  '转 科 记 录': 'TRANSFER NOTE',
  '出　院　记　录': 'DISCHARGE RECORD',
  '出 院 记 录': 'DISCHARGE RECORD',
  '阶 段 小 结': 'STAGE SUMMARY',
  '病 历 质 控 意 见 单': 'MEDICAL RECORD QC FEEDBACK',

  // 专科记录
  '产 科 专 科 记 录': 'OBSTETRIC SPECIALIST NOTE',
  '儿 科 专 科 记 录': 'PEDIATRIC SPECIALIST NOTE',
  '眼 科 专 科 记 录': 'OPHTHALMOLOGY SPECIALIST NOTE',

  // 同意书
  '手 术 知 情 同 意 书': 'INFORMED CONSENT FOR OPERATION',
  '麻 醉 知 情 同 意 书': 'INFORMED CONSENT FOR ANESTHESIA',
  '特 殊 检 查 知 情 同 意 书': 'INFORMED CONSENT FOR SPECIAL EXAMINATION',
  '特殊检查知情同意书': 'INFORMED CONSENT FOR SPECIAL EXAMINATION',
  '特 殊 治 疗 知 情 同 意 书': 'INFORMED CONSENT FOR SPECIAL TREATMENT',
  '特殊治疗知情同意书': 'INFORMED CONSENT FOR SPECIAL TREATMENT',
  '自 费 项 目 知 情 同 意 书': 'INFORMED CONSENT FOR SELF-PAY ITEMS',
  '自费项目知情同意书': 'INFORMED CONSENT FOR SELF-PAY ITEMS',
  '输 血 知 情 同 意 书': 'INFORMED CONSENT FOR BLOOD TRANSFUSION',
  '输 血 治 疗 知 情 同 意 书': 'INFORMED CONSENT FOR TRANSFUSION THERAPY',
  '危重病人知情同意书': 'INFORMED CONSENT FOR CRITICAL PATIENTS',

  // 门诊
  '门诊初诊记录': 'OUTPATIENT FIRST VISIT NOTE',
  '门诊复诊记录': 'OUTPATIENT FOLLOW-UP VISIT NOTE',
  '心 理 门 诊 病 历': 'PSYCHOLOGICAL OUTPATIENT RECORD',
  'LEKE 心理门诊病历': 'PSYCHOLOGICAL OUTPATIENT RECORD',

  // 申请单/证明/其他
  '住 院 证': 'ADMISSION CERTIFICATE',
  '住　院　证': 'ADMISSION CERTIFICATE',
  '手 术 申 请 单': 'OPERATION REQUEST FORM',
  '手 术 风 险 评 估 表': 'OPERATION RISK ASSESSMENT FORM',
  '手 术 安 全 核 查 表': 'OPERATION SAFETY CHECKLIST',
  '转　诊　单': 'REFERRAL FORM',
  '诊 断 证 明 书': 'DIAGNOSIS CERTIFICATE',
  '病 假 证 明 书': 'MEDICAL CERTIFICATE FOR LEAVE',
  '精 神 残 疾 鉴 定 证 明 书': 'MENTAL DISABILITY ASSESSMENT CERTIFICATE',
  '护 理 记 录': 'NURSING RECORD',
};

// 清理标题序号（"一、" "二、" "1." "2、" 等）
function stripTitleNumber(text: string): string {
  return text.replace(/^[一二三四五六七八九十百]+[、.．]/, '').replace(/^\d+[、.．]\s*/, '').trim();
}

// 归一化标题文本用于查找英文翻译（去除全角/半角空格）
function normalizeTitleKey(text: string): string {
  return text.replace(/[\s\u3000]/g, '');
}

// 分节标题（中文标题 + 英文副标题，居中，中英行等宽）
function sectionTitle(text: string): string {
  const cnText = stripTitleNumber(text);
  const enText = SECTION_EN_MAP[cnText] || '';
  const enLine = enText
    ? `<div class="emr-section-title-en" style="font-size:11px;font-weight:400;line-height:1.3;color:#000;letter-spacing:-0.02em;white-space:nowrap;margin-top:2px;display:inline-block;font-style:normal;">${enText}</div>`
    : '';
  return `
<div class="emr-section-title" style="margin:18px 0 8px 0;color:#000;text-align:center;">
  <div class="emr-section-title-cn" style="font-weight:bold;font-size:15px;line-height:1.4;text-align:center;color:#000;display:inline-block;white-space:nowrap;">${cnText}</div>
  ${enText ? `<div style="text-align:center;line-height:0;">${enLine}</div>` : ''}
</div>`;
}

// 内容段落（首行缩进）
function contentParagraph(text: string): string {
  return `<p style="text-indent:2em;line-height:1.8;margin:4px 0;min-height:24px;">${text}</p>`;
}

// 带标签的内容行（标签左对齐，内容下划线）
function labeledLine(label: string, key: string, content: string): string {
  if (!label) return '';
  return `
<div style="display:flex;align-items:flex-end;gap:4px;line-height:1.8;margin:4px 0;">
  <span style="font-weight:bold;white-space:nowrap;flex-shrink:0;">${label}：</span>
  <span style="flex:1;min-width:0;">
    ${key ? field(key, label) : content}
  </span>
</div>`;
}

// 带标签的子字段行（标签左对齐顶部，内容可多行，用于section内的结构化子字段）
function subFieldLine(label: string, key: string, placeholder = ''): string {
  if (!label) return '';
  return `
<div style="display:flex;align-items:flex-start;gap:4px;line-height:1.8;margin:4px 0;">
  <span style="font-weight:bold;white-space:nowrap;flex-shrink:0;">${label}：</span>
  <span style="flex:1;min-width:0;">
    ${key ? field(key, placeholder || label) : ''}
  </span>
</div>`;
}

// 签名落款区（右下角，标签左对齐，值紧随其后）
function signatureBlock(lines: Array<[string, string]>, dateKey = 'recordDate'): string {
  // lines: [[label, fieldKey]]
  const sigLines = lines.map(([label, key]) => `
    <div style="display:flex;align-items:flex-end;gap:4px;font-size:14px;">
      <span style="flex-shrink:0;text-align:left;font-weight:500;padding-bottom:2px;white-space:nowrap;">${label}：</span>
      <span style="flex:1;min-width:120px;border-bottom:1px solid #000;padding-bottom:2px;text-align:left;padding-left:4px;min-height:28px;">
        ${key ? field(key, label) : ''}
      </span>
    </div>
  `).join('');
  return `
<div style="margin-top:40px;display:flex;justify-content:flex-end;page-break-inside:avoid;">
  <div style="min-width:260px;">
    ${sigLines}
    <div style="display:flex;align-items:flex-end;gap:4px;font-size:12px;margin-top:6px;">
      <span style="flex-shrink:0;text-align:left;padding-bottom:2px;color:#555;white-space:nowrap;">日　　期：</span>
      <span style="flex:1;min-width:120px;border-bottom:1px solid #000;padding-bottom:2px;text-align:left;padding-left:4px;color:#000;font-size:14px;">
        ${field(dateKey, '记录日期')}
      </span>
    </div>
  </div>
</div>`;
}

// ========== 模板定义 ==========

export const richFullTemplates: Record<string, string> = {
  // 1. 门（急）诊病历首页 → 保留旧版
  '1': '__SPECIAL_KEEP_OLD__',

  // 2. 门诊初诊记录
  '2': (() => {
    const header = buildHeader('门诊初诊记录');
    const infoBar = buildPatientInfoBar([
      ['就诊日期', 'visitDate', '8em'],
      ['科室', 'department', '5em'],
      ['患者姓名', 'patientName', '4em'],
      ['性别', 'gender', '3em'],
      ['年龄', 'age', '3em'],
      ['门诊号', 'patientNo', '6em'],
    ]);
    const body = `
${sectionTitle('病　史')}
${labeledLine('主　　诉', 'chiefComplaint', '')}
${labeledLine('现 病 史', 'presentIllness', '')}
${labeledLine('既 往 史', 'pastHistory', '')}
${labeledLine('个 人 史', 'personalHistory', '')}
${labeledLine('家 族 史', 'familyHistory', '')}
${sectionTitle('体格检查')}
${labeledLine('生命体征', 'vitalSigns', field('vitalSigns', '生命体征'))}
${contentParagraph(field('generalExam', '一般检查'))}
${contentParagraph(field('systemExam', '系统检查'))}
${labeledLine('专科检查', 'specialExam', '')}
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', '辅助检查'))}
${sectionTitle('诊断与处理')}
${labeledLine('初步诊断', 'preliminaryDiagnosis', '')}
${labeledLine('鉴别诊断', 'differentialDiagnosis', '')}
${labeledLine('处理意见', 'treatmentPlan', '')}
${labeledLine('复诊安排', 'followUp', '')}
`;
    const signature = signatureBlock([['医师签名', 'doctorName']], 'visitDate');
    return header + infoBar + body + signature;
  })(),

  // 3. 门诊复诊记录
  '3': (() => {
    const header = buildHeader('门诊复诊记录');
    const infoBar = buildPatientInfoBar([
      ['复诊日期', 'visitDate', '8em'],
      ['科室', 'department', '5em'],
      ['患者姓名', 'patientName', '4em'],
      ['门诊号', 'patientNo', '6em'],
      ['上次就诊', 'lastVisitDate', '8em'],
      ['原诊断', 'diagnosis', '8em'],
    ]);
    const body = `
${sectionTitle('复诊情况')}
${labeledLine('病情变化', 'conditionChange', '')}
${labeledLine('主诉症状变化', 'symptomReview', '')}
${labeledLine('用药后反应', 'medicationEffect', '')}
${labeledLine('不良反应', 'sideEffects', '')}
${labeledLine('本次查体发现', 'examFindings', '')}
${sectionTitle('辅助检查回报')}
${contentParagraph(field('auxiliaryResults', '辅助检查回报'))}
${sectionTitle('诊断处理')}
${labeledLine('本次诊断', 'currentDiagnosis', '')}
${labeledLine('治疗方案调整', 'treatmentAdjust', '')}
${labeledLine('下一步安排', 'nextPlan', '')}
${labeledLine('复诊时间', 'followUpDate', '')}
`;
    const signature = signatureBlock([['医师签名', 'doctorName']], 'visitDate');
    return header + infoBar + body + signature;
  })(),

  // 7. 转诊单
  '7': (() => {
    const header = buildHeader('转　诊　单');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　室', 'department', '5em'],
      ['住院/门诊号', 'patientNo', '6em'],
      ['开具日期', 'issueDate', '8em'],
    ]);
    const body = `
${sectionTitle('转诊信息')}
${labeledLine('转出机构', 'transferFrom', '')}
${labeledLine('拟转往机构', 'transferTo', '')}
${labeledLine('拟转科室', 'transferDept', '')}
${labeledLine('转诊日期', 'transferDate', '')}
${labeledLine('诊　　断', 'diagnosis', '')}
${sectionTitle('病情摘要')}
${labeledLine('主　　诉', 'chiefComplaint', '')}
${labeledLine('现病史摘要', 'presentIllness', '')}
${labeledLine('主要查体发现', 'examFindings', '')}
${labeledLine('重要辅助检查', 'auxiliaryResults', '')}
${sectionTitle('转诊原因与目的')}
${labeledLine('已给予治疗', 'treatmentGiven', '')}
${labeledLine('转诊原因', 'transferReason', '')}
${labeledLine('转诊目的', 'transferPurpose', '')}
${labeledLine('转送方式', 'transferMode', '')}
${labeledLine('陪同医师', 'accompanyingDoctor', '')}
`;
    const signature = signatureBlock([['转出医师', 'transferringDoctor']], 'issueDate');
    return header + infoBar + body + signature;
  })(),

  // 100. 入院记录
  '100': (() => {
    const header = buildHeader('入　院　记　录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['病　　区', 'ward', '4em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['入院日期', 'admissionDate', '10em'],
    ]);
    const body = `
${sectionTitle('主　　诉')}
${subFieldLine('主要症状', 'chiefSymptom', '请输入主要症状')}
${subFieldLine('持续时间', 'symptomDuration', '如：3天、2周、1个月')}
${subFieldLine('诱　　因', 'symptomCause', '如：劳累后、受凉后、无明显诱因')}
${sectionTitle('现 病 史')}
${subFieldLine('起病情况', 'onsetSituation', '起病时间、诱因、缓急等')}
${subFieldLine('主要症状', 'presentMainSymptom', '部位、性质、程度、持续时间等特点')}
${subFieldLine('病情演变', 'diseaseProgression', '病情发展与变化过程、加重/缓解因素')}
${subFieldLine('伴随症状', 'associatedSymptoms', '有无伴随症状及特点')}
${subFieldLine('诊治经过', 'treatmentHistory', '外院检查结果、诊断、治疗及疗效')}
${subFieldLine('一般情况', 'generalCondition', '饮食、睡眠、二便、体重变化')}
${sectionTitle('既 往 史')}
${subFieldLine('平素健康状况', 'pastHealth', '平素体健/体弱/患慢性病等')}
${subFieldLine('疾病史', 'pastDiseases', '高血压、糖尿病、冠心病等慢性病史')}
${subFieldLine('手术外伤史', 'surgeryHistory', '有无手术、外伤史及详情')}
${subFieldLine('输血史', 'transfusionHistory', '有无输血史')}
${subFieldLine('过敏史', 'allergyHistory', '食物、药物过敏史及具体反应')}
${subFieldLine('预防接种史', 'vaccinationHistory', '预防接种情况')}
${sectionTitle('个 人 史')}
${subFieldLine('出生地/居住地', 'birthResidence', '出生地及长期居住地')}
${subFieldLine('职业及工作', 'occupationHistory', '职业、工种、工作环境')}
${subFieldLine('生活习惯', 'lifeHabits', '烟酒嗜好、饮食习惯、作息等')}
${subFieldLine('冶游史', 'sexualHistory', '有无不洁性生活史')}
${sectionTitle('婚育史')}
${contentParagraph(field('maritalHistory', '婚育史'))}
${sectionTitle('月经史')}
${contentParagraph(field('menstrualHistory', '月经史'))}
${sectionTitle('家 族 史')}
${subFieldLine('父母健康', 'parentsHealth', '父母健康状况或死因')}
${subFieldLine('兄弟姐妹', 'siblingsHealth', '兄弟姐妹健康状况')}
${subFieldLine('遗传病史', 'familyDiseases', '家族中有无遗传性疾病、类似疾病')}
${sectionTitle('体格检查')}
${labeledLine('生命体征', 'vitalSigns', field('vitalSigns', '生命体征'))}
${subFieldLine('一般检查', 'generalExam', '发育、营养、神志、精神状态')}
${subFieldLine('皮肤黏膜', 'skinExam', '皮肤黏膜情况')}
${subFieldLine('淋巴结', 'lymphExam', '全身浅表淋巴结')}
${subFieldLine('头部及其器官', 'headExam', '头颅、眼、耳、鼻、口咽')}
${subFieldLine('颈部', 'neckExam', '柔软度、气管、甲状腺、颈静脉')}
${subFieldLine('胸部肺脏', 'chestLungExam', '胸廓、肺脏视触叩听')}
${subFieldLine('胸部心脏', 'chestHeartExam', '心前区、心尖搏动、心界、心率心律、杂音')}
${subFieldLine('腹部', 'abdomenExam', '腹部视触叩听')}
${subFieldLine('肛门直肠及外生殖器', 'analGenitalExam', '肛门直肠及外生殖器')}
${subFieldLine('脊柱四肢', 'spineLimbExam', '脊柱、四肢、关节')}
${subFieldLine('神经系统', 'neuroExam', '神志、颅神经、肌力肌张力、反射、病理征')}
${sectionTitle('专科检查')}
${contentParagraph(field('specialExam', '专科检查'))}
${sectionTitle('辅助检查')}
${subFieldLine('实验室检查', 'labExamResults', '血、尿、便常规，生化等检查结果')}
${subFieldLine('影像学检查', 'imagingResults', 'X线、CT、MRI、超声等结果')}
${subFieldLine('其他检查', 'otherExamResults', '心电图、病理及其他特殊检查')}
${sectionTitle('初步诊断')}
${contentParagraph(field('preliminaryDiagnosis', '初步诊断'))}
${sectionTitle('诊断依据')}
${contentParagraph(field('diagnosisBasis', '诊断依据'))}
${sectionTitle('鉴别诊断')}
${contentParagraph(field('differentialDiagnosis', '鉴别诊断'))}
${sectionTitle('诊疗计划')}
${subFieldLine('进一步检查', 'furtherExam', '拟行的进一步检查项目')}
${subFieldLine('治疗方案', 'treatmentPlan', '治疗原则、用药方案等')}
${subFieldLine('护理级别', 'nursingLevel', '护理等级及观察要点')}
`;
    const signature = signatureBlock(
      [['经治医师', 'doctorName']],
      'admissionDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 101. 再次入院记录
  '101': (() => {
    const header = buildHeader('再 次 入 院 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['病　　区', 'ward', '4em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['入院次数', 'admissionCount', '3em'],
      ['入院日期', 'admissionDate', '10em'],
    ]);
    const body = `
${sectionTitle('主　　诉')}
${contentParagraph(field('chiefComplaint', '主诉'))}
${sectionTitle('现 病 史')}
${contentParagraph(field('presentIllness', '现病史'))}
${sectionTitle('既往住院史')}
${contentParagraph(field('previousHospitalization', '既往住院史'))}
${sectionTitle('既 往 史')}
${contentParagraph(field('pastHistory', '既往史'))}
${sectionTitle('体格检查')}
${labeledLine('生命体征', 'vitalSigns', field('vitalSigns', '生命体征'))}
${contentParagraph(field('generalExam', '一般检查'))}
${sectionTitle('专科检查')}
${contentParagraph(field('specialExam', '专科检查'))}
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', '辅助检查'))}
${sectionTitle('入院诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断'))}
${sectionTitle('诊疗计划')}
${contentParagraph(field('treatmentPlan', '诊疗计划'))}
`;
    const signature = signatureBlock([['经治医师', 'doctorName']], 'admissionDate');
    return header + infoBar + body + signature;
  })(),

  // 102. 首次病程记录
  '102': (() => {
    const header = buildHeader('首 次 病 程 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['记录日期', 'recordDateTime', '12em'],
      ['记录医师', 'recorder', '6em'],
    ]);
    const body = `
${sectionTitle('一、病例特点')}
${contentParagraph(field('caseFeatures', '病例特点'))}
${sectionTitle('二、拟诊讨论')}
<p style="margin:4px 0 4px 0;font-weight:bold;">（一）初步诊断</p>
${contentParagraph(field('preliminaryDiagnosis', '初步诊断'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">（二）诊断依据</p>
${contentParagraph(field('diagnosisBasis', '诊断依据'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">（三）鉴别诊断</p>
${contentParagraph(field('differentialDiagnosis', '鉴别诊断'))}
${sectionTitle('三、诊疗计划')}
${contentParagraph(field('treatmentPlan', '诊疗计划'))}
`;
    return header + infoBar + body;
  })(),

  // 103. 日常病程记录
  '103': (() => {
    const header = buildHeader('日 常 病 程 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['记录日期', 'recordDateTime', '12em'],
      ['记录医师', 'recorder', '6em'],
    ]);
    const body = `
${sectionTitle('病程记录')}
<p style="margin:4px 0 4px 0;font-weight:bold;">1. 病情变化</p>
${contentParagraph(field('conditionChange', '病情变化'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">2. 症状体征变化</p>
${contentParagraph(field('symptomSignChange', '症状体征变化'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">3. 辅助检查结果</p>
${contentParagraph(field('auxiliaryResults', '辅助检查结果'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">4. 上级医师意见</p>
${contentParagraph(field('superiorDoctorOpinion', '上级医师意见'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">5. 诊疗操作</p>
${contentParagraph(field('treatmentOperation', '诊疗操作'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">6. 治疗调整</p>
${contentParagraph(field('treatmentAdjustment', '治疗调整'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">7. 诊断思路</p>
${contentParagraph(field('diagnosisThought', '诊断思路'))}
<p style="margin:4px 0 4px 0;font-weight:bold;">8. 下一步计划</p>
${contentParagraph(field('nextPlan', '下一步计划'))}
`;
    return header + infoBar + body;
  })(),

  // 104. 上级医师查房记录
  '104': (() => {
    const header = buildHeader('上级医师查房记录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['查房时间', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('查房意见')}
${contentParagraph(field('roundsOpinion', '上级医师查房意见'))}
${labeledLine('查房医师', 'supervisingDoctor', field('supervisingDoctor', '查房医师'))}
${contentParagraph('病情评估：')}
${contentParagraph('诊断分析：')}
${contentParagraph('治疗调整：')}
${contentParagraph('注意事项：')}
${contentParagraph('遵嘱执行。')}
`;
    const signature = signatureBlock(
      [['上级医师', 'supervisingDoctor'], ['经治医师', 'doctorName']],
      'recordDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 105. 术前小结
  '105': (() => {
    const header = buildHeader('术　前　小　结');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['小结日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('术前诊断')}
${contentParagraph(field('preoperativeDiagnosis', '术前诊断'))}
${sectionTitle('手术指征')}
${contentParagraph(field('surgeryIndication', '手术指征'))}
${sectionTitle('拟行手术')}
${contentParagraph(field('plannedSurgery', '拟行手术'))}
${sectionTitle('麻醉方式')}
${contentParagraph(field('anesthesiaType', '麻醉方式'))}
${sectionTitle('术前准备')}
${contentParagraph(field('preoperativePreparation', '术前准备'))}
${sectionTitle('手术风险评估')}
${contentParagraph(field('surgeryRisk', '手术风险评估'))}
${sectionTitle('家属意见')}
${contentParagraph(field('familyOpinion', '家属意见'))}
`;
    const signature = signatureBlock(
      [['术者', 'surgeonName'], ['经治医师', 'doctorName']],
      'recordDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 106. 术前讨论
  '106': (() => {
    const header = buildHeader('术 前 讨 论 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['讨论时间', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('讨论情况')}
${labeledLine('主持人', 'discussionHost', field('discussionHost', '主持人'))}
${labeledLine('参加人员', 'participants', field('participants', '参加人员'))}
${contentParagraph('病历摘要：')}
${contentParagraph(field('caseSummary', '病历摘要'))}
${contentParagraph('诊断讨论：')}
${contentParagraph(field('diagnosisDiscussion', '诊断讨论'))}
${contentParagraph('手术方案讨论：')}
${contentParagraph(field('surgeryDiscussion', '手术方案讨论'))}
${contentParagraph('麻醉方案讨论：')}
${contentParagraph(field('anesthesiaDiscussion', '麻醉方案讨论'))}
${contentParagraph('术后注意事项：')}
${contentParagraph(field('postoperativeNotes', '术后注意事项'))}
${sectionTitle('总结意见')}
${contentParagraph(field('summaryOpinion', '总结意见'))}
`;
    const signature = signatureBlock(
      [['主持人', 'discussionHost'], ['记录医师', 'doctorName']],
      'recordDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 107. 术后首次病程记录
  '107': (() => {
    const header = buildHeader('术后首次病程记录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['手术时间', 'surgeryDate', '12em'],
    ]);
    const body = `
${sectionTitle('手术信息')}
${labeledLine('手术名称', 'surgeryName', field('surgeryName', '手术名称'))}
${labeledLine('麻醉方式', 'anesthesiaType', field('anesthesiaType', '麻醉方式'))}
${labeledLine('术　　者', 'surgeonName', field('surgeonName', '术者'))}
${labeledLine('手术时长', 'surgeryDuration', field('surgeryDuration', '手术时长'))}
${labeledLine('出 血 量', 'bloodLoss', field('bloodLoss', '出血量'))}
${sectionTitle('术中所见')}
${contentParagraph(field('intraoperativeFindings', '术中所见'))}
${sectionTitle('术后诊断')}
${contentParagraph(field('postoperativeDiagnosis', '术后诊断'))}
${sectionTitle('术后处理')}
${contentParagraph(field('postoperativeManagement', '术后处理'))}
${sectionTitle('术后观察要点')}
${contentParagraph(field('postoperativeMonitoring', '术后观察要点'))}
`;
    const signature = signatureBlock(
      [['术者', 'surgeonName'], ['经治医师', 'doctorName']],
      'surgeryDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 108. 阶段小结
  '108': (() => {
    const header = buildHeader('阶 段 小 结');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['小结日期', 'recordDate', '12em'],
    ]);
    const body = `
${labeledLine('入院日期', 'admissionDate', field('admissionDate', '入院日期'))}
${labeledLine('住院天数', 'hospitalizationDays', field('hospitalizationDays', '住院天数'))}
${sectionTitle('入院诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断'))}
${sectionTitle('目前诊断')}
${contentParagraph(field('currentDiagnosis', '目前诊断'))}
${sectionTitle('诊疗经过')}
${contentParagraph(field('treatmentCourse', '诊疗经过'))}
${sectionTitle('目前病情')}
${contentParagraph(field('currentCondition', '目前病情'))}
${sectionTitle('下一步诊疗计划')}
${contentParagraph(field('nextPlan', '下一步诊疗计划'))}
`;
    const signature = signatureBlock([['经治医师', 'doctorName']], 'recordDate');
    return header + infoBar + body + signature;
  })(),

  // 109. 交接班记录
  '109': (() => {
    const header = buildHeader('交 接 班 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['交班时间', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('患者基本情况')}
${contentParagraph(field('patientSummary', '患者基本情况'))}
${sectionTitle('目前诊断')}
${contentParagraph(field('currentDiagnosis', '目前诊断'))}
${sectionTitle('目前病情')}
${contentParagraph(field('currentCondition', '目前病情'))}
${sectionTitle('治疗方案')}
${contentParagraph(field('treatmentPlan', '治疗方案'))}
${sectionTitle('注意事项')}
${contentParagraph(field('notes', '注意事项'))}
${sectionTitle('观察重点')}
${contentParagraph(field('observationFocus', '观察重点'))}
`;
    const signature = signatureBlock(
      [['交班医师', 'outgoingDoctor'], ['接班医师', 'incomingDoctor']],
      'recordDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 110. 转科记录
  '110': (() => {
    const header = buildHeader('转 科 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['转出科室', 'fromDept', '6em'],
      ['转入科室', 'toDept', '6em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['转科日期', 'transferDate', '12em'],
    ]);
    const body = `
${sectionTitle('转科原因')}
${contentParagraph(field('transferReason', '转科原因'))}
${sectionTitle('转科前病情')}
${contentParagraph(field('conditionBeforeTransfer', '转科前病情'))}
${sectionTitle('转科前诊断')}
${contentParagraph(field('diagnosisBeforeTransfer', '转科前诊断'))}
${sectionTitle('转科后诊断')}
${contentParagraph(field('diagnosisAfterTransfer', '转科后诊断'))}
${sectionTitle('转入诊疗计划')}
${contentParagraph(field('transferTreatmentPlan', '转入诊疗计划'))}
${sectionTitle('注意事项')}
${contentParagraph(field('transferNotes', '注意事项'))}
`;
    const signature = signatureBlock(
      [['转出医师', 'outgoingDoctor'], ['转入医师', 'incomingDoctor']],
      'transferDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 111. 疑难病例讨论
  '111': (() => {
    const header = buildHeader('疑难病例讨论记录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['讨论时间', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('讨论信息')}
${labeledLine('讨论时间', 'recordDate', field('recordDate', '讨论时间'))}
${labeledLine('主 持 人', 'discussionHost', field('discussionHost', '主持人'))}
${labeledLine('参加人员', 'participants', field('participants', '参加人员'))}
${sectionTitle('病历摘要')}
${contentParagraph(field('caseSummary', '病历摘要'))}
${sectionTitle('讨论内容')}
${contentParagraph(field('discussionContent', '讨论内容'))}
${sectionTitle('诊断讨论')}
${contentParagraph(field('diagnosisDiscussion', '诊断讨论'))}
${sectionTitle('治疗方案讨论')}
${contentParagraph(field('treatmentDiscussion', '治疗方案讨论'))}
${sectionTitle('总结意见')}
${contentParagraph(field('summaryOpinion', '总结意见'))}
`;
    const signature = signatureBlock(
      [['主持人', 'discussionHost'], ['记录医师', 'doctorName']],
      'recordDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 112. 出院记录
  '112': (() => {
    const header = buildHeader('出　院　记　录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['入院日期', 'admissionDate', '10em'],
      ['出院日期', 'dischargeDate', '10em'],
      ['住院天数', 'hospitalizationDays', '4em'],
    ]);
    const body = `
${sectionTitle('入院诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断'))}
${sectionTitle('出院诊断')}
${contentParagraph(field('dischargeDiagnosis', '出院诊断'))}
${sectionTitle('入院情况')}
${contentParagraph(field('admissionCondition', '入院情况'))}
${sectionTitle('诊疗经过')}
${contentParagraph(field('treatmentCourse', '诊疗经过'))}
${sectionTitle('出院情况')}
${contentParagraph(field('dischargeCondition', '出院情况'))}
${sectionTitle('出院医嘱')}
${contentParagraph(field('dischargeOrders', '出院医嘱'))}
${contentParagraph('1. 出院带药：')}
${contentParagraph('2. 休息与活动：')}
${contentParagraph('3. 饮食指导：')}
${contentParagraph('4. 复诊时间：　　天后门诊复查')}
${contentParagraph('5. 注意事项：')}
`;
    const signature = signatureBlock([['经治医师', 'doctorName']], 'dischargeDate');
    return header + infoBar + body + signature;
  })(),

  // 113. 死亡记录
  '113': (() => {
    const header = buildHeader('死 亡 记 录', '#b91c1c');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['入院日期', 'admissionDate', '10em'],
      ['死亡时间', 'deathTime', '12em'],
      ['住院天数', 'hospitalDays', '4em'],
    ]);
    const body = `
${sectionTitle('入院诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断'))}
${sectionTitle('死亡诊断')}
${contentParagraph(field('deathDiagnosis', '死亡诊断'))}
${sectionTitle('死亡原因')}
${contentParagraph(field('deathCause', '死亡原因'))}
${sectionTitle('诊疗及抢救经过')}
${contentParagraph(field('treatmentRescueTimeline', '诊疗及抢救经过'))}
${sectionTitle('家属意见')}
${contentParagraph(field('familyOpinion', '家属意见'))}
${labeledLine('尸检意见', 'autopsyOpinion', field('autopsyOpinion', '尸检意见'))}
${sectionTitle('参考资料')}
${contentParagraph(field('reference', '参考资料'))}
`;
    const signature = signatureBlock(
      [['记录医师', 'recorder']],
      'deathDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 114. 手术记录
  '114': (() => {
    const header = buildHeader('手 术 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['手术日期', 'surgeryDate', '12em'],
    ]);
    const body = `
${sectionTitle('手术信息')}
${labeledLine('手术名称', 'surgeryName', field('surgeryName', '手术名称'))}
${labeledLine('手术时长', 'surgeryDuration', field('surgeryDuration', '手术时长'))}
${labeledLine('麻醉方式', 'anesthesiaType', field('anesthesiaType', '麻醉方式'))}
${labeledLine('术　　者', 'surgeonName', field('surgeonName', '术者'))}
${labeledLine('', 'assistant', field('assistant', ''))}
${labeledLine('麻醉医师', 'anesthesiologist', field('anesthesiologist', '麻醉医师'))}
${labeledLine('手术体位', 'patientPosition', field('patientPosition', '手术体位'))}
${labeledLine('切口部位', 'incisionLocation', field('incisionLocation', '切口部位'))}
${labeledLine('出 血 量', 'bloodLoss', field('bloodLoss', '出血量'))}
${labeledLine('输 血 量', 'transfusion', field('transfusion', '输血量'))}
${sectionTitle('术前诊断')}
${contentParagraph(field('preoperativeDiagnosis', '术前诊断'))}
${sectionTitle('术后诊断')}
${contentParagraph(field('postoperativeDiagnosis', '术后诊断'))}
${sectionTitle('手术经过')}
${contentParagraph(field('surgeryProcess', '手术经过'))}
${contentParagraph('麻醉成功后，患者取　　位，常规消毒铺巾。')}
${contentParagraph('取　　切口，逐层切开。')}
${contentParagraph('术中所见：')}
${contentParagraph('手术操作：')}
${contentParagraph('清点器械敷料无误，逐层缝合关闭切口。')}
${contentParagraph('术毕安返病房。标本送病理。')}
${sectionTitle('术中出血及处理')}
${contentParagraph(field('intraoperativeBleeding', '术中出血及处理'))}
`;
    const signature = signatureBlock(
      [['术者', 'surgeonName']],
      'surgeryDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 115. 麻醉记录
  '115': (() => {
    const header = buildHeader('麻 醉 记 录', '#b91c1c');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['手术日期', 'surgeryDate', '12em'],
    ]);
    const body = `
${sectionTitle('麻醉信息')}
${labeledLine('手术名称', 'surgeryName', field('surgeryName', '手术名称'))}
${labeledLine('麻醉方式', 'anesthesiaType', field('anesthesiaType', '麻醉方式'))}
${labeledLine('麻醉医师', 'anesthesiologist', field('anesthesiologist', '麻醉医师'))}
${labeledLine('麻醉诱导', 'inductionAgent', field('inductionAgent', '麻醉诱导'))}
${labeledLine('麻醉维持', 'maintenanceAgent', field('maintenanceAgent', '麻醉维持'))}
${labeledLine('术　　者', 'surgeonName', field('surgeonName', '术者'))}
${sectionTitle('术前诊断')}
${contentParagraph(field('preoperativeDiagnosis', '术前诊断'))}
${sectionTitle('术后诊断')}
${contentParagraph(field('postoperativeDiagnosis', '术后诊断'))}
${sectionTitle('麻醉经过')}
${contentParagraph(field('anesthesiaProcess', '麻醉经过'))}
${sectionTitle('术中生命体征')}
${contentParagraph(field('vitalSignsDuring', '术中生命体征'))}
${sectionTitle('术中输液输血量')}
${contentParagraph(field('fluidBalance', '术中输液输血量'))}
${sectionTitle('麻醉并发症')}
${contentParagraph(field('anesthesiaComplications', '麻醉并发症'))}
${sectionTitle('术后镇痛')}
${contentParagraph(field('postoperativeAnalgesia', '术后镇痛'))}
${sectionTitle('麻醉总结')}
${contentParagraph(field('anesthesiaSummary', '麻醉总结'))}
`;
    const signature = signatureBlock(
      [['麻醉医师', 'anesthesiologist']],
      'surgeryDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 116. 手术安全核查
  '116': (() => {
    const header = buildHeader('手 术 安 全 核 查 表');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['手术日期', 'surgeryDate', '12em'],
    ]);
    const body = `
${labeledLine('手术名称', 'surgeryName', field('surgeryName', '手术名称'))}
${sectionTitle('麻醉实施前（三方核查）')}
${contentParagraph('□ 患者身份正确　□ 手术部位正确　□ 手术方式正确')}
${contentParagraph('□ 知情同意已签署　□ 麻醉设备安全')}
${contentParagraph('□ 过敏史确认　□ 气道风险评估　□ 静脉通路建立')}
${sectionTitle('手术开始前（三方核查）')}
${contentParagraph('□ 患者身份正确　□ 手术部位标记确认')}
${contentParagraph('□ 手术器械清点　□ 植入物确认　□ 抗菌药物使用')}
${contentParagraph('□ 影像资料到位　□ 特殊物品准备')}
${sectionTitle('患者离开手术室前（三方核查）')}
${contentParagraph('□ 手术名称核对　□ 标本标签核对')}
${contentParagraph('□ 器械敷料清点正确　□ 术中用药核对')}
${contentParagraph('□ 输液管路检查　□ 皮肤完整性确认')}
${contentParagraph('□ 去向确认（PACU/ICU/病房）')}
`;
    const signature = `
<div style="margin-top:32px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:25%;padding:8px;text-align:center;border-bottom:1px solid #000;">手术医师签名</td>
      <td style="width:25%;padding:8px;text-align:center;border-bottom:1px solid #000;">麻醉医师签名</td>
      <td style="width:25%;padding:8px;text-align:center;border-bottom:1px solid #000;">巡回护士签名</td>
      <td style="width:25%;padding:8px;text-align:center;border-bottom:1px solid #000;">日　期</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('surgeonName', '手术医师签名')}</td>
      <td style="padding:8px;text-align:center;">${field('anesthesiologist', '麻醉医师签名')}</td>
      <td style="padding:8px;text-align:center;">${field('scrubNurse', '巡回护士签名')}</td>
      <td style="padding:8px;text-align:center;">${field('surgeryDate', '日期')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 117. 手术风险评估
  '117': (() => {
    const header = buildHeader('手 术 风 险 评 估 表');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['评估日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('手术信息')}
${labeledLine('拟行手术', 'plannedSurgery', field('plannedSurgery', '拟行手术'))}
${labeledLine('麻醉方式', 'anesthesiaType', field('anesthesiaType', '麻醉方式'))}
${sectionTitle('病情评估')}
${labeledLine('ASA分级', 'asaGrade', field('asaGrade', 'ASA分级'))}
${labeledLine('心功能分级', 'heartFunction', field('heartFunction', '心功能分级'))}
${contentParagraph(field('conditionAssessment', '病情评估'))}
${sectionTitle('手术风险')}
${contentParagraph(field('surgeryRisk', '手术风险'))}
${contentParagraph('1. 麻醉意外、过敏反应、心脑血管意外')}
${contentParagraph('2. 术中出血、损伤周围组织器官')}
${contentParagraph('3. 术后感染、伤口愈合不良')}
${contentParagraph('4. 术后并发症（根据具体手术填写）')}
${contentParagraph('5. 其他不可预知的风险')}
${sectionTitle('风险防范措施')}
${contentParagraph(field('riskPrevention', '风险防范措施'))}
${sectionTitle('评估结论')}
${contentParagraph(field('riskConclusion', '评估结论'))}
`;
    const signature = signatureBlock(
      [['评估医师', 'assessingDoctor']],
      'recordDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 118. 手术申请单
  '118': (() => {
    const header = buildHeader('手 术 申 请 单');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['申请日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('申请信息')}
${labeledLine('拟行手术', 'plannedSurgery', field('plannedSurgery', '拟行手术'))}
${labeledLine('手术指征', 'surgeryIndication', field('surgeryIndication', '手术指征'))}
${labeledLine('拟手术日期', 'plannedDate', field('plannedDate', '拟手术日期'))}
${labeledLine('拟施麻醉', 'anesthesiaType', field('anesthesiaType', '拟施麻醉'))}
${labeledLine('手术医师', 'surgeonName', field('surgeonName', '手术医师'))}
${labeledLine('手术等级', 'surgeryGrade', field('surgeryGrade', '手术等级'))}
${sectionTitle('术前诊断')}
${contentParagraph(field('preoperativeDiagnosis', '术前诊断'))}
${sectionTitle('术前准备情况')}
${contentParagraph(field('preoperativePreparation', '术前准备情况'))}
${sectionTitle('相关检查结果')}
${contentParagraph(field('examResults', '相关检查结果'))}
${sectionTitle('申请理由')}
${contentParagraph(field('applicationReason', '申请理由'))}
${sectionTitle('科室意见')}
${contentParagraph(field('departmentOpinion', '科室意见'))}
`;
    const signature = signatureBlock(
      [['申请医师', 'applicantDoctor'], ['科主任', 'departmentHead']],
      'recordDate'
    );
    return header + infoBar + body + signature;
  })(),

  // 200. 危重病人知情同意书
  '200': (() => {
    const header = buildHeader('危重病人知情同意书');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['谈话日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('病情告知')}
${contentParagraph(field('diseaseIntroduction', '病情介绍'))}
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断'))}
${sectionTitle('治疗方案')}
${contentParagraph(field('treatmentPlan', '治疗方案'))}
${sectionTitle('可能风险及并发症')}
${contentParagraph(field('possibleRisks', '可能风险及并发症'))}
${contentParagraph('1. 病情危重，随时可能危及生命')}
${contentParagraph('2. 多器官功能衰竭')}
${contentParagraph('3. 治疗效果不佳或病情进展')}
${contentParagraph('4. 其他不可预知的风险')}
${sectionTitle('替代方案')}
${contentParagraph(field('alternativeOptions', '替代方案'))}
${sectionTitle('患者及家属意见')}
${contentParagraph(field('patientOpinion', '患者及家属意见'))}
${contentParagraph('患者及家属对病情、治疗方案及风险后果已充分了解，自愿同意/拒绝上述治疗，后果自行承担。')}
`;
    const signature = `
<div style="margin-top:40px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:33%;padding:8px;border-bottom:1px solid #000;">患者签名</td>
      <td style="width:33%;padding:8px;border-bottom:1px solid #000;">家属签名</td>
      <td style="width:34%;padding:8px;border-bottom:1px solid #000;">与患者关系</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('patientSign', '患者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familySign', '家属签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familyRelation', '与患者关系')}</td>
    </tr>
    <tr>
      <td style="padding:8px;border-bottom:1px solid #000;">医师签名</td>
      <td style="padding:8px;border-bottom:1px solid #000;">谈话日期</td>
      <td style="padding:8px;border-bottom:1px solid #000;">谈话时间</td>
    </tr>
    <tr>
      <td style="padding:8px;text-align:center;">${field('doctorName', '医师签名')}</td>
      <td style="padding:8px;text-align:center;">${field('recordDate', '谈话日期')}</td>
      <td style="padding:8px;text-align:center;">${field('recordTime', '谈话时间')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 201. 麻醉知情同意书
  '201': (() => {
    const header = buildHeader('麻 醉 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['手术日期', 'surgeryDate', '12em'],
    ]);
    const body = `
${sectionTitle('拟行手术')}
${contentParagraph(field('surgeryName', '拟行手术'))}
${sectionTitle('拟行麻醉方式')}
${contentParagraph(field('anesthesiaType', '拟行麻醉方式'))}
${sectionTitle('麻醉风险及可能并发症')}
${contentParagraph(field('anesthesiaRisks', '麻醉风险及可能并发症'))}
${contentParagraph('1. 麻醉药物过敏、中毒反应')}
${contentParagraph('2. 循环系统并发症（低血压、心律失常、心跳骤停等）')}
${contentParagraph('3. 呼吸系统并发症（窒息、呼吸道梗阻、吸入性肺炎等）')}
${contentParagraph('4. 椎管内麻醉可能出现头痛、神经损伤等')}
${contentParagraph('5. 其他不可预知的麻醉意外')}
${sectionTitle('患者及家属意见')}
${contentParagraph('我已详细了解以上麻醉风险，同意接受上述麻醉方式，愿意承担相应风险。')}
`;
    const signature = `
<div style="margin-top:40px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">患者签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">家属签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">麻醉医师</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">日　期</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('patientSign', '患者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familySign', '家属签名')}</td>
      <td style="padding:8px;text-align:center;">${field('anesthesiologist', '麻醉医师')}</td>
      <td style="padding:8px;text-align:center;">${field('surgeryDate', '日期')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 202. 手术知情同意书
  '202': (() => {
    const header = buildHeader('手 术 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['手术日期', 'surgeryDate', '12em'],
    ]);
    const body = `
${sectionTitle('术前诊断')}
${contentParagraph(field('preoperativeDiagnosis', '术前诊断'))}
${sectionTitle('拟行手术名称')}
${contentParagraph(field('surgeryName', '拟行手术名称'))}
${sectionTitle('手术指征')}
${contentParagraph(field('surgeryIndication', '手术指征'))}
${sectionTitle('手术风险及可能并发症')}
${contentParagraph(field('surgeryRisks', '手术风险及可能并发症'))}
${contentParagraph('1. 麻醉意外、过敏反应、心脑血管意外')}
${contentParagraph('2. 术中出血、损伤周围组织器官、必要时输血')}
${contentParagraph('3. 术后感染、伤口愈合不良、切口疝')}
${contentParagraph('4. 根据术中情况改变手术方式')}
${contentParagraph('5. 术后并发症（根据具体手术填写）')}
${contentParagraph('6. 其他不可预知的风险')}
${sectionTitle('替代方案')}
${contentParagraph(field('alternativeOptions', '替代方案'))}
${sectionTitle('患者及家属意见')}
${contentParagraph('我已详细了解以上手术风险，同意接受手术治疗，愿意承担相应风险。')}
`;
    const signature = `
<div style="margin-top:40px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">患者签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">家属签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">术者签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">日　期</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('patientSign', '患者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familySign', '家属签名')}</td>
      <td style="padding:8px;text-align:center;">${field('surgeonName', '术者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('surgeryDate', '日期')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 203. 输血知情同意书
  '203': (() => {
    const header = buildHeader('输 血 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['谈话日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断'))}
${sectionTitle('输血指征')}
${contentParagraph(field('transfusionIndication', '输血指征'))}
${sectionTitle('拟输血液成分及量')}
${contentParagraph(field('transfusionPlan', '拟输血液成分及量'))}
${sectionTitle('输血风险')}
${contentParagraph(field('transfusionRisks', '输血风险'))}
${contentParagraph('1. 输血反应（发热、过敏、溶血等）')}
${contentParagraph('2. 经血液传播疾病（肝炎、艾滋病、梅毒等）')}
${contentParagraph('3. 循环超负荷、电解质紊乱')}
${contentParagraph('4. 其他不可预知的输血反应')}
${sectionTitle('患者及家属意见')}
${contentParagraph('我已详细了解以上输血风险，同意接受输血治疗，愿意承担相应风险。')}
`;
    const signature = `
<div style="margin-top:40px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">患者签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">家属签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">经治医师</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">日　期</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('patientSign', '患者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familySign', '家属签名')}</td>
      <td style="padding:8px;text-align:center;">${field('doctorName', '经治医师')}</td>
      <td style="padding:8px;text-align:center;">${field('recordDate', '日期')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 204. 特殊检查知情同意书
  '204': (() => {
    const header = buildHeader('特殊检查知情同意书');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['申请日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断'))}
${sectionTitle('拟行特殊检查')}
${contentParagraph(field('specialExamName', '特殊检查名称'))}
${sectionTitle('检查目的')}
${contentParagraph(field('examPurpose', '检查目的'))}
${sectionTitle('检查风险及可能并发症')}
${contentParagraph(field('examRisks', '检查风险及可能并发症'))}
${contentParagraph('1. 造影剂过敏反应')}
${contentParagraph('2. 局部出血、感染')}
${contentParagraph('3. 器械相关并发症')}
${contentParagraph('4. 其他不可预知的风险')}
${sectionTitle('替代方案')}
${contentParagraph(field('alternativeOptions', '替代方案'))}
${sectionTitle('患者及家属意见')}
${contentParagraph('我已详细了解以上风险，同意接受上述特殊检查，愿意承担相应风险。')}
`;
    const signature = `
<div style="margin-top:40px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">患者签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">家属签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">检查医师</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">日　期</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('patientSign', '患者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familySign', '家属签名')}</td>
      <td style="padding:8px;text-align:center;">${field('examDoctor', '检查医师')}</td>
      <td style="padding:8px;text-align:center;">${field('recordDate', '日期')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 205. 特殊治疗知情同意书
  '205': (() => {
    const header = buildHeader('特殊治疗知情同意书');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['治疗日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断'))}
${sectionTitle('拟行特殊治疗')}
${contentParagraph(field('specialTreatmentName', '特殊治疗名称'))}
${sectionTitle('治疗目的')}
${contentParagraph(field('treatmentPurpose', '治疗目的'))}
${sectionTitle('治疗风险及可能并发症')}
${contentParagraph(field('treatmentRisks', '治疗风险及可能并发症'))}
${contentParagraph('1. 治疗相关不良反应')}
${contentParagraph('2. 治疗效果不佳或病情进展')}
${contentParagraph('3. 其他不可预知的风险')}
${sectionTitle('替代方案')}
${contentParagraph(field('alternativeOptions', '替代方案'))}
${sectionTitle('患者及家属意见')}
${contentParagraph('我已详细了解以上风险，同意接受上述特殊治疗，愿意承担相应风险。')}
`;
    const signature = `
<div style="margin-top:40px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">患者签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">家属签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">经治医师</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">日　期</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('patientSign', '患者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familySign', '家属签名')}</td>
      <td style="padding:8px;text-align:center;">${field('doctorName', '经治医师')}</td>
      <td style="padding:8px;text-align:center;">${field('recordDate', '日期')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 206. 自费项目知情同意书
  '206': (() => {
    const header = buildHeader('自费项目知情同意书');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['床　　号', 'bedNo', '3em'],
      ['住院号', 'inpatientNo', '6em'],
      ['告知日期', 'recordDate', '12em'],
    ]);
    const body = `
${sectionTitle('自费项目名称')}
${contentParagraph(field('selfPayItemName', '自费项目名称'))}
${sectionTitle('使用原因及必要性')}
${contentParagraph(field('selfPayReason', '使用原因及必要性'))}
${sectionTitle('预估费用')}
${contentParagraph(field('estimatedCost', '预估费用'))}
${sectionTitle('医保政策告知')}
${contentParagraph('以上项目属于自费项目，不在医保报销范围内，所需费用由患者自行承担。')}
${sectionTitle('患者及家属意见')}
${contentParagraph('我已充分了解上述自费项目的内容、费用及医保政策，自愿选择使用该自费项目，费用自行承担。')}
`;
    const signature = `
<div style="margin-top:40px;page-break-inside:avoid;">
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <tr>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">患者签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">家属签名</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">经治医师</td>
      <td style="width:25%;padding:8px;border-bottom:1px solid #000;">日　期</td>
    </tr>
    <tr>
      <td style="padding:8px;height:40px;text-align:center;">${field('patientSign', '患者签名')}</td>
      <td style="padding:8px;text-align:center;">${field('familySign', '家属签名')}</td>
      <td style="padding:8px;text-align:center;">${field('doctorName', '经治医师')}</td>
      <td style="padding:8px;text-align:center;">${field('recordDate', '日期')}</td>
    </tr>
  </table>
</div>`;
    return header + infoBar + body + signature;
  })(),

  // 300. LEKE心理门诊病历
  '300': (() => {
    const header = buildHeader('LEKE 心理门诊病历');
    const infoBar = buildPatientInfoBar([
      ['就诊日期', 'visitDate', '8em'],
      ['科室', 'department', '5em'],
      ['患者姓名', 'patientName', '4em'],
      ['性别', 'gender', '3em'],
      ['年龄', 'age', '3em'],
      ['门诊号', 'patientNo', '6em'],
    ]);
    const body = `
${sectionTitle('主诉')}
${contentParagraph(field('chiefComplaint', '主诉'))}
${sectionTitle('现病史')}
${contentParagraph(field('presentIllness', '现病史'))}
${sectionTitle('既往史')}
${contentParagraph(field('pastHistory', '既往史'))}
${sectionTitle('个人史')}
${contentParagraph(field('personalHistory', '个人史'))}
${sectionTitle('家族史')}
${contentParagraph(field('familyHistory', '家族史'))}
${sectionTitle('精神检查')}
${contentParagraph(field('mentalExam', '精神检查'))}
${contentParagraph('一般表现：')}
${contentParagraph('认知活动：')}
${contentParagraph('情感活动：')}
${contentParagraph('意志行为：')}
${contentParagraph('自知力：')}
${sectionTitle('心理评估')}
${contentParagraph(field('psychologicalAssessment', '心理评估'))}
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断'))}
${sectionTitle('治疗方案')}
${contentParagraph(field('treatmentPlan', '治疗方案'))}
${contentParagraph('1. 药物治疗：')}
${contentParagraph('2. 心理治疗：')}
${contentParagraph('3. 随诊计划：')}
`;
    const signature = signatureBlock([['医师签名', 'doctorName']], 'visitDate');
    return header + infoBar + body + signature;
  })(),

  // 301. 住院证
  '301': (() => {
    const header = buildHeader('住　院　证');
    const infoBar = buildPatientInfoBar([
      ['姓　　名', 'patientName', '4em'],
      ['性　　别', 'gender', '3em'],
      ['年　　龄', 'age', '3em'],
      ['科　　别', 'department', '5em'],
      ['门诊号', 'patientNo', '6em'],
      ['开具日期', 'issueDate', '10em'],
    ]);
    const body = `
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断'))}
${sectionTitle('病情摘要')}
${contentParagraph(field('conditionSummary', '病情摘要'))}
${sectionTitle('住院原因')}
${contentParagraph(field('admissionReason', '住院原因'))}
${sectionTitle('入院科室')}
${contentParagraph(field('department', '入院科室'))}
${sectionTitle('注意事项')}
${contentParagraph(field('admissionNotes', '注意事项'))}
${contentParagraph('1. 请持此住院证到住院处办理入院手续')}
${contentParagraph('2. 请携带身份证、医保卡及相关检查资料')}
${contentParagraph('3. 住院期间请遵守医院各项规章制度')}
`;
    const signature = signatureBlock(
      [['经治医师', 'doctorName']],
      'issueDate'
    );
    return header + infoBar + body + signature;
  })(),

  // === 入院记录 ===
  '4': (() => {
    const header = buildHeader('入 院 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['民族', 'ethnicity', '50px'],
      ['婚否', 'maritalStatus', '40px'],
      ['职业', 'occupation', '80px'],
    ]) + buildPatientInfoBar([
      ['籍贯', 'nativePlace', '100px'],
      ['现住址', 'address', '180px'],
      ['入院日期', 'admissionDate', '120px'],
      ['记录日期', 'recordDate', '120px'],
    ]) + buildPatientInfoBar([
      ['病史陈述者', 'informant', '80px'],
      ['可靠程度', 'reliability', '80px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['病区', 'ward', '60px'],
      ['床号', 'bedNo', '40px'],
    ]);
    const body = `
${sectionTitle('主 诉')}
${subFieldLine('主要症状', 'chiefSymptom', '请输入主要症状')}
${subFieldLine('持续时间', 'symptomDuration', '如：3天、2周、1个月')}
${subFieldLine('诱  因', 'symptomCause', '如：劳累后、受凉后、无明显诱因')}
${sectionTitle('现病史')}
${subFieldLine('起病情况', 'onsetSituation', '起病时间、诱因、缓急等')}
${subFieldLine('主要症状', 'presentMainSymptom', '部位、性质、程度、持续时间等特点')}
${subFieldLine('病情演变', 'diseaseProgression', '病情发展与变化过程、加重/缓解因素')}
${subFieldLine('伴随症状', 'associatedSymptoms', '有无伴随症状及特点')}
${subFieldLine('诊治经过', 'treatmentHistory', '外院检查结果、诊断、治疗及疗效')}
${subFieldLine('一般情况', 'generalCondition', '饮食、睡眠、二便、体重变化')}
${sectionTitle('既往史')}
${subFieldLine('平素健康状况', 'pastHealth', '平素体健/体弱/患慢性病等')}
${subFieldLine('疾病史', 'pastDiseases', '高血压、糖尿病、冠心病等慢性病史')}
${subFieldLine('手术外伤史', 'surgeryHistory', '有无手术、外伤史及详情')}
${subFieldLine('输血史', 'transfusionHistory', '有无输血史')}
${subFieldLine('过敏史', 'allergyHistory', '食物、药物过敏史及具体反应')}
${subFieldLine('预防接种史', 'vaccinationHistory', '预防接种情况')}
${sectionTitle('个人史')}
${subFieldLine('出生地/居住地', 'birthResidence', '出生地及长期居住地')}
${subFieldLine('职业及工作', 'occupationHistory', '职业、工种、工作环境')}
${subFieldLine('生活习惯', 'lifeHabits', '烟酒嗜好、饮食习惯、作息等')}
${subFieldLine('冶游史', 'sexualHistory', '有无不洁性生活史')}
${sectionTitle('家族史')}
${subFieldLine('父母健康', 'parentsHealth', '父母健康状况或死因')}
${subFieldLine('兄弟姐妹', 'siblingsHealth', '兄弟姐妹健康状况')}
${subFieldLine('遗传病史', 'familyDiseases', '家族中有无遗传性疾病、类似疾病')}
${sectionTitle('体格检查')}
<div style="line-height:2;margin:4px 0;">
  <div>生命体征：${field('vitalSigns', 'T、P、R、BP')}</div>
  <div>一般状况：${field('generalExam', '发育、营养、神志、精神状态')}</div>
  <div>皮肤黏膜：${field('skinExam', '皮肤黏膜情况')}</div>
  <div>淋巴结：${field('lymphExam', '全身浅表淋巴结')}</div>
  <div>头部及其器官：${field('headExam', '头颅、眼、耳、鼻、口咽')}</div>
  <div>颈部：${field('neckExam', '柔软度、气管、甲状腺、颈静脉')}</div>
  <div>胸部：</div>
  <div style="padding-left:2em;">肺脏：${field('chestLungExam', '胸廓、肺脏视触叩听')}</div>
  <div style="padding-left:2em;">心脏：${field('chestHeartExam', '心前区、心尖搏动、心界、心率心律、杂音')}</div>
  <div>腹部：${field('abdomenExam', '腹部视触叩听')}</div>
  <div>肛门直肠及外生殖器：${field('analGenitalExam', '肛门直肠及外生殖器')}</div>
  <div>脊柱四肢：${field('spineLimbExam', '脊柱、四肢、关节')}</div>
  <div>神经系统：${field('neuroExam', '神志、颅神经、肌力肌张力、反射、病理征')}</div>
</div>
${sectionTitle('辅助检查')}
${subFieldLine('实验室检查', 'labExamResults', '血、尿、便常规，生化等检查结果')}
${subFieldLine('影像学检查', 'imagingResults', 'X线、CT、MRI、超声等结果')}
${subFieldLine('其他检查', 'otherExamResults', '心电图、病理及其他特殊检查')}
${sectionTitle('初步诊断')}
${contentParagraph(field('preliminaryDiagnosis', '初步诊断'))}
${sectionTitle('诊断依据')}
${contentParagraph(field('diagnosisBasis', '诊断依据'))}
${sectionTitle('鉴别诊断')}
${contentParagraph(field('differentialDiagnosis', '鉴别诊断'))}
${sectionTitle('诊疗计划')}
${subFieldLine('进一步检查', 'furtherExam', '拟行的进一步检查项目')}
${subFieldLine('治疗方案', 'treatmentPlan', '治疗原则、用药方案等')}
${subFieldLine('护理级别', 'nursingLevel', '护理等级及观察要点')}
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['实习医师', 'internDoctor'],
      ['住院医师', 'residentDoctor'],
    ]);
    return header + infoBar + body + signature;
  })(),

  // === 再次入院记录 ===
  '5': (() => {
    const header = buildHeader('再 次 入 院 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['入院次数', 'admissionCount', '60px'],
      ['本次入院日期', 'readmissionDate', '120px'],
      ['记录日期', 'recordDate', '120px'],
      ['病史陈述者', 'informant', '80px'],
    ]);
    const body = `
${sectionTitle('主 诉')}
${contentParagraph(field('chiefComplaint', '主诉'))}
${sectionTitle('现病史')}
${contentParagraph(field('presentIllness', '现病史：本次发病情况及前次住院以来病情变化'))}
${sectionTitle('前次住院诊治摘要')}
${contentParagraph(field('previousAdmissionSummary', '前次住院的主要诊断、治疗经过、出院情况'))}
${sectionTitle('既往史')}
${contentParagraph(field('pastHistory', '既往史，参照首次入院，如有变化请详细补充'))}
${sectionTitle('体格检查')}
${contentParagraph(field('physicalExam', '体格检查'))}
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', '辅助检查结果'))}
${sectionTitle('初步诊断')}
${contentParagraph(field('preliminaryDiagnosis', '初步诊断'))}
${sectionTitle('诊疗计划')}
${contentParagraph(field('treatmentPlan', '诊疗计划'))}
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['住院医师', 'residentDoctor'],
    ]);
    return header + infoBar + body + signature;
  })(),

  // === 出院记录 ===
  '6': (() => {
    const header = buildHeader('出 院 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['入院日期', 'admissionDate', '120px'],
      ['出院日期', 'dischargeDate', '120px'],
      ['住院天数', 'hospitalizationDays', '60px'],
      ['入院诊断', 'admissionDiagnosis', '200px'],
    ]);
    const body = `
${sectionTitle('入院情况')}
${contentParagraph(field('admissionSituation', '入院时主要症状、体征、辅助检查结果'))}
${sectionTitle('诊疗经过')}
${contentParagraph(field('treatmentProcess', '住院期间主要诊疗经过：重要检查、治疗措施、手术情况、病情变化'))}
${sectionTitle('出院诊断')}
<div style="line-height:2;margin:4px 0;">
  <div>主要诊断：${field('mainDischargeDiagnosis', '主要诊断')}</div>
  <div>其他诊断：${field('otherDischargeDiagnosis', '其他诊断')}</div>
</div>
${sectionTitle('出院情况')}
${contentParagraph(field('dischargeSituation', '出院时症状、体征、恢复情况'))}
${sectionTitle('出院医嘱')}
<div style="line-height:2;margin:4px 0;">
  <div>1. ${field('dischargeOrder1', '出院医嘱第一条')}</div>
  <div>2. ${field('dischargeOrder2', '出院医嘱第二条')}</div>
  <div>3. ${field('dischargeOrder3', '饮食与生活指导')}</div>
  <div>4. ${field('dischargeOrder4', '用药指导')}</div>
  <div>5. ${field('followUp', '复诊时间与注意事项')}</div>
</div>
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['经治医师', 'attendingDoctor'],
    ]);
    return header + infoBar + body + signature;
  })(),

  // === 死亡记录 ===
  '8': (() => {
    const header = buildHeader('死 亡 记 录', '#b91c1c');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['入院日期', 'admissionDate', '120px'],
      ['死亡日期', 'deathDateTime', '120px'],
      ['住院天数', 'hospitalizationDays', '60px'],
      ['入院诊断', 'admissionDiagnosis', '200px'],
    ]);
    const body = `
${sectionTitle('入院情况')}
${contentParagraph(field('admissionSituation', '入院时主要症状、体征、辅助检查'))}
${sectionTitle('诊疗经过')}
${contentParagraph(field('treatmentProcess', '住院期间诊疗经过、病情演变、抢救经过'))}
${sectionTitle('死亡原因')}
${contentParagraph(field('deathCause', '直接死因及主要死因分析'))}
${sectionTitle('死亡诊断')}
<div style="line-height:2;margin:4px 0;">
  <div>主要诊断：${field('mainDeathDiagnosis', '主要死亡诊断')}</div>
  <div>直接死因：${field('directDeathCause', '直接死亡原因')}</div>
  <div>其他诊断：${field('otherDeathDiagnosis', '其他诊断')}</div>
</div>
${sectionTitle('尸检意见')}
${contentParagraph(field('autopsyOpinion', '是否建议尸检及家属意见'))}
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['主管医师', 'attendingDoctor'],
    ], 'deathDate');
    return header + infoBar + body + signature;
  })(),

  // === 疑难病例讨论 ===
  '15': (() => {
    const header = buildHeader('疑 难 病 例 讨 论 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['讨论日期', 'discussionDate', '120px'],
      ['讨论地点', 'discussionPlace', '100px'],
      ['主持人', 'host', '80px'],
      ['讨论主题', 'topic', '160px'],
    ]);
    const body = `
${sectionTitle('病例摘要')}
${contentParagraph(field('caseSummary', '病史摘要、体格检查、辅助检查、初步诊断、诊疗经过、目前诊断及存在的疑难问题'))}
${sectionTitle('讨论目的')}
${contentParagraph(field('discussionPurpose', '本次讨论需要解决的问题'))}
${sectionTitle('参加人员')}
${contentParagraph(field('participants', '参加讨论的医师名单及职称'))}
${sectionTitle('讨论内容')}
${contentParagraph(field('discussionContent', '各级医师发言要点：诊断分析、鉴别诊断、诊疗方案建议等'))}
${sectionTitle('主持人总结')}
${contentParagraph(field('hostSummary', '主持人总结意见：诊断结论、诊疗方案、进一步检查及治疗措施'))}
`;
    const signature = signatureBlock([
      ['主持人签名', 'hostSignature'],
      ['记录医师', 'recorderDoctor'],
    ], 'discussionDate');
    return header + infoBar + body + signature;
  })(),

  // === 死亡病例讨论 ===
  '16': (() => {
    const header = buildHeader('死 亡 病 例 讨 论 记 录', '#b91c1c');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['死亡日期', 'deathDate', '120px'],
      ['讨论日期', 'discussionDate', '120px'],
      ['讨论地点', 'discussionPlace', '100px'],
      ['主持人', 'host', '80px'],
    ]);
    const body = `
${sectionTitle('病例摘要')}
${contentParagraph(field('caseSummary', '病史摘要、入院诊断、诊疗经过、死亡经过、死亡原因及诊断'))}
${sectionTitle('参加人员')}
${contentParagraph(field('participants', '参加讨论的医师名单及职称'))}
${sectionTitle('讨论内容')}
${contentParagraph(field('discussionContent', '各级医师发言：诊断是否正确、治疗是否及时合理、死亡原因分析、经验教训总结等'))}
${sectionTitle('主持人总结')}
${contentParagraph(field('hostSummary', '主持人总结意见：死亡原因、诊断治疗中存在的问题、经验教训、改进措施'))}
`;
    const signature = signatureBlock([
      ['主持人签名', 'hostSignature'],
      ['记录医师', 'recorderDoctor'],
    ], 'discussionDate');
    return header + infoBar + body + signature;
  })(),

  // === 交接班记录 ===
  '17': (() => {
    const header = buildHeader('交 接 班 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['入院日期', 'admissionDate', '120px'],
      ['交接班日期', 'shiftDate', '120px'],
      ['交班医师', 'shiftFromDoctor', '80px'],
      ['接班医师', 'shiftToDoctor', '80px'],
    ]);
    const body = `
${sectionTitle('入院诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断'))}
${sectionTitle('诊疗经过')}
${contentParagraph(field('treatmentProcess', '入院以来主要诊疗经过、目前病情、重要检查结果'))}
${sectionTitle('目前诊断')}
${contentParagraph(field('currentDiagnosis', '目前诊断'))}
${sectionTitle('目前病情')}
${contentParagraph(field('currentCondition', '当前患者生命体征、症状、体征、治疗效果'))}
${sectionTitle('交班事项')}
${contentParagraph(field('shiftNotes', '需注意事项：观察重点、继续治疗方案、待完成检查、可能的并发症及处理预案'))}
${sectionTitle('接班意见')}
${contentParagraph(field('takeoverOpinion', '接班医师诊察意见及诊疗计划'))}
`;
    const signature = signatureBlock([
      ['交班医师', 'shiftFromDoctor'],
      ['接班医师', 'shiftToDoctor'],
    ], 'shiftDate');
    return header + infoBar + body + signature;
  })(),

  // === 转科记录 ===
  '18': (() => {
    const header = buildHeader('转 科 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['转出科室', 'fromDept', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['入院日期', 'admissionDate', '120px'],
      ['转科日期', 'transferDate', '120px'],
      ['转入科室', 'toDept', '100px'],
      ['转科原因', 'transferReason', '120px'],
    ]);
    const body = `
${sectionTitle('入院诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断'))}
${sectionTitle('诊疗经过')}
${contentParagraph(field('treatmentProcess', '本科室住院期间主要诊疗经过、病情变化'))}
${sectionTitle('目前诊断')}
${contentParagraph(field('currentDiagnosis', '目前诊断'))}
${sectionTitle('目前病情')}
${contentParagraph(field('currentCondition', '转科时患者当前状况：生命体征、症状、体征'))}
${sectionTitle('转科原因')}
${contentParagraph(field('transferReason', '转科原因及依据'))}
${sectionTitle('转科时注意事项')}
${contentParagraph(field('transferNotes', '转科时应注意事项：后续治疗、用药、观察要点、携带资料等'))}
${sectionTitle('转入接收意见')}
${contentParagraph(field('acceptOpinion', '转入科室接收意见及诊疗计划'))}
`;
    const signature = signatureBlock([
      ['转出医师', 'transferOutDoctor'],
      ['转入医师', 'transferInDoctor'],
    ], 'transferDate');
    return header + infoBar + body + signature;
  })(),

  // === 阶段小结 ===
  '14': (() => {
    const header = buildHeader('阶 段 小 结');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['入院日期', 'admissionDate', '120px'],
      ['小结日期', 'summaryDate', '120px'],
      ['住院天数', 'hospitalizationDays', '60px'],
      ['主管医师', 'attendingDoctor', '100px'],
    ]);
    const body = `
${sectionTitle('入院诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断'))}
${sectionTitle('目前诊断')}
${contentParagraph(field('currentDiagnosis', '目前诊断'))}
${sectionTitle('本阶段诊疗经过')}
${contentParagraph(field('stageTreatmentProcess', '本阶段主要诊疗经过：重要检查结果、治疗措施及疗效、病情变化'))}
${sectionTitle('目前病情')}
${contentParagraph(field('currentCondition', '当前病情评估：症状、体征、主要检查指标变化'))}
${sectionTitle('下一步诊疗计划')}
${contentParagraph(field('nextStepPlan', '下一步诊疗计划：进一步检查、治疗方案调整、可能的并发症及预防措施'))}
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['主管医师', 'attendingDoctor'],
    ], 'summaryDate');
    return header + infoBar + body + signature;
  })(),

  // === 会诊记录 ===
  '19': (() => {
    const header = buildHeader('会 诊 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['申请科室', 'requestDept', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['会诊科室', 'consultDept', '100px'],
      ['申请日期', 'requestDate', '120px'],
      ['会诊日期', 'consultDate', '120px'],
      ['会诊医师', 'consultDoctor', '100px'],
    ]);
    const body = `
${sectionTitle('简要病史及诊断')}
${contentParagraph(field('briefHistory', '简要病史、入院诊断、目前诊断及病情'))}
${sectionTitle('会诊目的及要求')}
${contentParagraph(field('consultPurpose', '会诊目的及要求解决的问题'))}
${sectionTitle('会诊意见')}
${contentParagraph(field('consultOpinion', '会诊医师专科查体、分析诊断、处理意见及治疗建议'))}
${sectionTitle('会诊后处理')}
${contentParagraph(field('postConsultHandling', '接受会诊意见后采取的诊疗措施'))}
`;
    const signature = signatureBlock([
      ['会诊医师签名', 'consultDoctorSignature'],
      ['申请医师', 'requestDoctor'],
    ], 'consultDate');
    return header + infoBar + body + signature;
  })(),

  // === 手术申请单 ===
  '400': (() => {
    const header = buildHeader('手 术 申 请 单');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['术前诊断', 'preopDiagnosis', '200px'],
      ['申请日期', 'requestDate', '120px'],
      ['申请医师', 'requestDoctor', '100px'],
    ]);
    const body = `
${sectionTitle('拟施手术')}
<div style="line-height:2;margin:4px 0;">
  <div>手术名称：${field('surgeryName', '拟施手术名称')}</div>
  <div>手术日期：${field('scheduledDate', '拟定手术日期')}</div>
  <div>手术方式：${field('surgeryType', '手术方式（择期/急诊）')}</div>
  <div>麻醉方式：${field('anesthesiaType', '拟定麻醉方式')}</div>
  <div>手术部位：${field('surgerySite', '手术部位')}</div>
  <div>手术指征：${field('surgeryIndications', '手术指征')}</div>
</div>
${sectionTitle('术前准备')}
${contentParagraph(field('preopPreparation', '术前检查完成情况、术前讨论、知情同意签署、特殊准备等'))}
${sectionTitle('术中困难及风险预估')}
${contentParagraph(field('surgeryRisks', '手术中可能遇到的困难、风险及应对措施'))}
${sectionTitle('科室意见')}
${contentParagraph(field('deptOpinion', '科主任意见'))}
${sectionTitle('审批意见')}
${contentParagraph(field('approvalOpinion', '医务科/院领导审批意见'))}
`;
    const signature = signatureBlock([
      ['申请医师签名', 'requestDoctorSignature'],
      ['科主任签名', 'deptDirectorSignature'],
    ], 'requestDate');
    return header + infoBar + body + signature;
  })(),

  // === 手术安全核查 ===
  '401': (() => {
    const header = buildHeader('手 术 安 全 核 查 表');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['手术名称', 'surgeryName', '200px'],
      ['手术日期', 'surgeryDate', '120px'],
      ['手术室', 'operatingRoom', '80px'],
    ]);
    const body = `
${sectionTitle('麻醉实施前（三方共同核查）')}
<div style="line-height:2.2;margin:4px 0;font-size:13px;">
  <div>☐ 患者身份正确 &nbsp;&nbsp; ☐ 手术部位正确 &nbsp;&nbsp; ☐ 手术方式正确</div>
  <div>☐ 知情同意已签署 &nbsp;&nbsp; ☐ 麻醉方式确认 &nbsp;&nbsp; ☐ 术前用药确认</div>
  <div>☐ 过敏史确认 &nbsp;&nbsp; ☐ 血型/备血确认 &nbsp;&nbsp; ☐ 植入物确认</div>
  <div>☐ 影像资料已带 &nbsp;&nbsp; ☐ 术前抗生素皮试 &nbsp;&nbsp; ☐ 其他：${field('preAnesthesiaCheckOther', '其他核查项目')}</div>
</div>
${sectionTitle('手术开始前（三方共同核查）')}
<div style="line-height:2.2;margin:4px 0;font-size:13px;">
  <div>☐ 患者身份再确认 &nbsp;&nbsp; ☐ 手术部位再确认 &nbsp;&nbsp; ☐ 手术方式再确认</div>
  <div>☐ 手术医师确认 &nbsp;&nbsp; ☐ 麻醉医师确认 &nbsp;&nbsp; ☐ 护士人员确认</div>
  <div>☐ 器械敷料清点 &nbsp;&nbsp; ☐ 标本确认 &nbsp;&nbsp; ☐ 仪器设备正常</div>
  <div>☐ 其他：${field('preIncisionCheckOther', '其他核查项目')}</div>
</div>
${sectionTitle('患者离开手术室前（三方共同核查）')}
<div style="line-height:2.2;margin:4px 0;font-size:13px;">
  <div>☐ 手术名称确认 &nbsp;&nbsp; ☐ 标本确认 &nbsp;&nbsp; ☐ 器械敷料清点完成</div>
  <div>☐ 皮肤完整性确认 &nbsp;&nbsp; ☐ 引流管确认 &nbsp;&nbsp; ☐ 植入物确认</div>
  <div>☐ 患者去向确认 &nbsp;&nbsp; ☐ 输液/管路确认 &nbsp;&nbsp; ☐ 生命体征平稳</div>
  <div>☐ 其他：${field('postSurgeryCheckOther', '其他核查项目')}</div>
</div>
`;
    const signature = `
<div style="margin-top:30px;display:flex;justify-content:space-between;font-size:13px;">
  <div style="text-align:center;">
    <div>手术医师签名</div>
    <div style="margin-top:24px;min-width:100px;border-bottom:1px solid #000;">${field('surgeonSignature', '手术医师签名')}</div>
  </div>
  <div style="text-align:center;">
    <div>麻醉医师签名</div>
    <div style="margin-top:24px;min-width:100px;border-bottom:1px solid #000;">${field('anesthesiologistSignature', '麻醉医师签名')}</div>
  </div>
  <div style="text-align:center;">
    <div>巡回护士签名</div>
    <div style="margin-top:24px;min-width:100px;border-bottom:1px solid #000;">${field('scrubNurseSignature', '巡回护士签名')}</div>
  </div>
</div>
<div style="text-align:left;margin-top:10px;">核查日期：${field('checkDate', '核查日期')}</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 手术风险评估 ===
  '402': (() => {
    const header = buildHeader('手 术 风 险 评 估 表');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['术前诊断', 'preopDiagnosis', '200px'],
      ['拟行手术', 'surgeryName', '200px'],
      ['评估日期', 'assessmentDate', '120px'],
    ]);
    const body = `
${sectionTitle('手术切口清洁程度分类')}
<div style="line-height:2;margin:4px 0;">
  <div>☐ Ⅰ类（清洁） &nbsp; ☐ Ⅱ类（清洁-污染） &nbsp; ☐ Ⅲ类（污染） &nbsp; ☐ Ⅳ类（感染）</div>
  <div>说明：${field('incisionTypeNote', '切口分类依据')}</div>
</div>
${sectionTitle('麻醉分级（ASA分级）')}
<div style="line-height:2;margin:4px 0;">
  <div>☐ Ⅰ级 &nbsp; ☐ Ⅱ级 &nbsp; ☐ Ⅲ级 &nbsp; ☐ Ⅳ级 &nbsp; ☐ Ⅴ级 &nbsp; ☐ Ⅵ级</div>
  <div>急诊手术：☐ 是 &nbsp; ☐ 否</div>
  <div>ASA分级依据：${field('asaGradeNote', 'ASA分级依据')}</div>
</div>
${sectionTitle('手术持续时间')}
<div style="line-height:2;margin:4px 0;">
  <div>预计手术时间：${field('estimatedDuration', '预计手术时间（小时）')}</div>
  <div>☐ ≤3小时 &nbsp; ☐ ＞3小时</div>
</div>
${sectionTitle('手术风险等级')}
<div style="line-height:2;margin:4px 0;">
  <div>NNIS风险指数：${field('nnisScore', 'NNIS风险指数（0-3分）')}</div>
  <div>风险等级：${field('riskLevel', '风险等级：低度/中度/高度')}</div>
</div>
${sectionTitle('风险评估与处理措施')}
${contentParagraph(field('riskAssessment', '主要风险因素分析及预防处理措施：出血、感染、脏器功能损害、麻醉意外等'))}
`;
    const signature = signatureBlock([
      ['手术医师签名', 'surgeonSignature'],
      ['麻醉医师签名', 'anesthesiologistSignature'],
    ], 'assessmentDate');
    return header + infoBar + body + signature;
  })(),

  // === 麻醉术前访视 ===
  '403': (() => {
    const header = buildHeader('麻 醉 术 前 访 视 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['术前诊断', 'preopDiagnosis', '200px'],
      ['拟行手术', 'surgeryName', '200px'],
      ['访视日期', 'visitDate', '120px'],
    ]);
    const body = `
${sectionTitle('病史摘要')}
<div style="line-height:2;margin:4px 0;">
  <div>现病史：${field('presentIllness', '现病史摘要')}</div>
  <div>既往史：${field('pastHistory', '既往病史')}</div>
  <div>手术麻醉史：${field('surgeryAnesthesiaHistory', '既往手术麻醉史')}</div>
  <div>药物过敏史：${field('allergyHistory', '药物过敏史')}</div>
  <div>家族遗传病史：${field('familyHistory', '家族遗传病史')}</div>
</div>
${sectionTitle('体格检查')}
<div style="line-height:2;margin:4px 0;">
  <div>一般情况：${field('generalCondition', '身高、体重、精神状态、营养状况')}</div>
  <div>生命体征：BP ${field('bloodPressure', '血压')} mmHg &nbsp; P ${field('pulse', '脉搏')} 次/分 &nbsp; R ${field('respiration', '呼吸')} 次/分 &nbsp; T ${field('temperature', '体温')}℃</div>
  <div>心功能分级：${field('heartFunction', '心功能分级（NYHA）')}</div>
  <div>气道评估：${field('airwayAssessment', '张口度、甲颏间距、颈椎活动度、Mallampati分级')}</div>
  <div>重要脏器情况：${field('organFunction', '心、肺、肝、肾、脑等重要脏器功能')}</div>
</div>
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', '实验室检查、心电图、影像等重要检查结果'))}
${sectionTitle('麻醉前评估')}
${contentParagraph(field('preanesthesiaAssessment', 'ASA分级、麻醉风险评估、特殊情况说明'))}
${sectionTitle('麻醉方案')}
<div style="line-height:2;margin:4px 0;">
  <div>麻醉方式：${field('anesthesiaPlan', '拟行麻醉方式：全麻/椎管内/神经阻滞/复合麻醉等')}</div>
  <div>麻醉用药计划：${field('anesthesiaDrugs', '拟用麻醉药物及监测方案')}</div>
  <div>麻醉风险告知：${field('riskDisclosure', '麻醉风险及注意事项已告知，患者/家属知情同意')}</div>
</div>
`;
    const signature = signatureBlock([
      ['麻醉医师签名', 'anesthesiologistSignature'],
      ['住院医师', 'residentDoctor'],
    ], 'visitDate');
    return header + infoBar + body + signature;
  })(),

  // === 麻醉术后访视 ===
  '404': (() => {
    const header = buildHeader('麻 醉 术 后 访 视 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['手术名称', 'surgeryName', '200px'],
      ['麻醉方式', 'anesthesiaType', '120px'],
      ['术毕时间', 'surgeryEndTime', '100px'],
      ['访视时间', 'visitTime', '120px'],
    ]);
    const body = `
${sectionTitle('全麻术后访视')}
<div style="line-height:2;margin:4px 0;">
  <div>意识状态：${field('consciousness', '清醒/嗜睡/昏睡/昏迷')}</div>
  <div>呼吸道通畅情况：${field('airwayPatency', '呼吸道是否通畅、有无梗阻')}</div>
  <div>呼吸情况：${field('respiratoryStatus', '呼吸频率、深度、SpO2')}</div>
  <div>循环情况：${field('circulatoryStatus', '血压、心率、心律')}</div>
  <div>术后疼痛：${field('postopPain', '疼痛程度、镇痛效果')}</div>
  <div>恶心呕吐：${field('nauseaVomiting', '有无恶心呕吐及处理')}</div>
  <div>其他并发症：${field('otherComplications', '其他麻醉相关并发症')}</div>
</div>
${sectionTitle('椎管内麻醉术后访视')}
<div style="line-height:2;margin:4px 0;">
  <div>感觉阻滞恢复：${field('sensoryRecovery', '感觉阻滞平面及恢复情况')}</div>
  <div>运动阻滞恢复：${field('motorRecovery', '运动阻滞恢复情况')}</div>
  <div>头痛：${field('postopHeadache', '有无头痛、背痛及处理')}</div>
  <div>其他：${field('spinalOther', '其他情况')}</div>
</div>
${sectionTitle('处理措施')}
${contentParagraph(field('postopTreatment', '访视发现的问题及处理措施、随访结果'))}
${sectionTitle('总体评价')}
${contentParagraph(field('overallEvaluation', '麻醉后恢复总体评价、麻醉质量总结'))}
`;
    const signature = signatureBlock([
      ['麻醉医师签名', 'anesthesiologistSignature'],
    ], 'visitDate');
    return header + infoBar + body + signature;
  })(),

  // === PACU 记录 ===
  '405': (() => {
    const header = buildHeader('麻 醉 恢 复 室（PACU）记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['手术名称', 'surgeryName', '180px'],
      ['麻醉方式', 'anesthesiaType', '100px'],
      ['入室时间', 'pacuInTime', '100px'],
      ['出室时间', 'pacuOutTime', '100px'],
    ]);
    const body = `
${sectionTitle('入室评估')}
<div style="line-height:2;margin:4px 0;font-size:13px;">
  <div>意识：${field('admissionConsciousness', '清醒/嗜睡/未醒')}</div>
  <div>呼吸道：${field('admissionAirway', '通畅/辅助通气/气管导管')}</div>
  <div>BP：${field('admissionBp', '入室血压')} mmHg &nbsp; HR：${field('admissionHr', '入室心率')} 次/分 &nbsp; SpO₂：${field('admissionSpo2', '入室血氧')}%</div>
  <div>疼痛评分：${field('admissionPainScore', '入室疼痛评分（VAS）')} 分</div>
</div>
${sectionTitle('恢复期间监测记录')}
<div style="line-height:2;margin:4px 0;">
  <div>生命体征变化：${field('vitalSignsTrend', '生命体征变化及处理')}</div>
  <div>意识恢复情况：${field('consciousnessRecovery', '意识恢复过程及时间')}</div>
  <div>肌力恢复情况：${field('muscleStrength', '肌力恢复情况（如TOF监测）')}</div>
  <div>镇痛处理：${field('analgesiaManagement', '术后镇痛方案及效果')}</div>
  <div>并发症处理：${field('complications', '恶心呕吐、躁动、寒战、呼吸抑制等并发症及处理')}</div>
</div>
${sectionTitle('出室评估（Aldrete评分）')}
<div style="line-height:2;margin:4px 0;font-size:13px;">
  <div>活动力：${field('activityScore', '活动力评分（0-2）')} 分</div>
  <div>呼吸：${field('respirationScore', '呼吸评分（0-2）')} 分</div>
  <div>循环：${field('circulationScore', '循环评分（0-2）')} 分</div>
  <div>意识：${field('consciousnessScore', '意识评分（0-2）')} 分</div>
  <div>血氧：${field('spo2Score', 'SpO2评分（0-2）')} 分</div>
  <div>Aldrete总分：${field('aldreteTotal', 'Aldrete总分（≥9分可出室')} 分</div>
</div>
${sectionTitle('出室去向')}
${contentParagraph(field('dischargeDestination', '出室去向：回病房/ICU/其他；交接情况及注意事项'))}
`;
    const signature = signatureBlock([
      ['PACU医师签名', 'pacuDoctorSignature'],
      ['PACU护士签名', 'pacuNurseSignature'],
    ], 'pacuOutTime');
    return header + infoBar + body + signature;
  })(),

  // === 手术知情同意书 ===
  '406': (() => {
    const header = buildHeader('手 术 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['术前诊断', 'preopDiagnosis', '220px'],
      ['拟定手术', 'surgeryName', '220px'],
    ]);
    const body = `
${sectionTitle('病情及手术必要性')}
${contentParagraph(field('diseaseSituation', '病情介绍、诊断依据、手术治疗的必要性及目的'))}
${sectionTitle('手术方案及替代方案')}
${contentParagraph(field('surgeryPlan', '拟行手术方式、麻醉方式；保守治疗等替代方案及其利弊'))}
${sectionTitle('手术风险及可能并发症')}
<div style="line-height:1.9;margin:4px 0;font-size:13px;">
  <p style="text-indent:2em;">医师已向我详细告知以下风险和并发症（包括但不限于）：</p>
  <div style="padding-left:2em;">1. ${field('risk1', '麻醉意外、过敏、心跳呼吸骤停等麻醉相关风险')}</div>
  <div style="padding-left:2em;">2. ${field('risk2', '术中出血、大出血，必要时输血及输血相关风险')}</div>
  <div style="padding-left:2em;">3. ${field('risk3', '术中损伤周围组织、器官、神经、血管等')}</div>
  <div style="padding-left:2em;">4. ${field('risk4', '术后出血、感染、切口愈合不良、切口疝等')}</div>
  <div style="padding-left:2em;">5. ${field('risk5', '心脑血管意外、心肺肾等重要脏器功能衰竭')}</div>
  <div style="padding-left:2em;">6. ${field('risk6', '根据术中情况变更手术方式，可能无法达到预期效果')}</div>
  <div style="padding-left:2em;">7. ${field('risk7', '肿瘤无法根治切除或术后复发、转移')}</div>
  <div style="padding-left:2em;">8. ${field('risk8', '其他不可预见的意外情况及并发症')}</div>
</div>
${sectionTitle('患者/家属知情选择')}
${contentParagraph(field('informedChoice', '我已充分了解病情和手术风险，经慎重考虑，同意接受手术治疗，愿意承担相应风险。我理解手术中可能出现预料之外的情况，授权医师根据实际情况做出合理处置。'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">患者意见：</div>
    <div>☐ 同意手术 &nbsp; ☐ 不同意手术</div>
    <div style="margin-top:8px;">患者签名：${field('patientSignature', '患者签名')}</div>
    <div style="margin-top:4px;">与患者关系：本人</div>
    <div style="margin-top:4px;">日期：${field('patientSignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">家属意见：</div>
    <div>☐ 同意手术 &nbsp; ☐ 不同意手术</div>
    <div style="margin-top:8px;">家属签名：${field('familySignature', '家属签名')}</div>
    <div style="margin-top:4px;">与患者关系：${field('familyRelation', '与患者关系')}</div>
    <div style="margin-top:4px;">日期：${field('familySignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">医师陈述与签名：</div>
    <div>我已详细告知以上内容。</div>
    <div style="margin-top:8px;">术者签名：${field('surgeonSignature', '术者签名')}</div>
    <div style="margin-top:4px;">经治医师：${field('attendingDoctorSignature', '经治医师签名')}</div>
    <div style="margin-top:4px;">谈话日期：${field('talkDate', '谈话日期')}</div>
  </div>
</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 麻醉知情同意书 ===
  '407': (() => {
    const header = buildHeader('麻 醉 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['手术名称', 'surgeryName', '220px'],
      ['麻醉方式', 'anesthesiaType', '220px'],
    ]);
    const body = `
${sectionTitle('麻醉方式介绍')}
${contentParagraph(field('anesthesiaIntroduction', '拟实施的麻醉方式及选择依据'))}
${sectionTitle('麻醉风险及可能并发症')}
<div style="line-height:1.9;margin:4px 0;font-size:13px;padding-left:2em;">
  <div>1. ${field('risk1', '麻醉药物过敏、高敏反应、局麻药中毒')}</div>
  <div>2. ${field('risk2', '呼吸抑制、缺氧、呼吸道梗阻、误吸')}</div>
  <div>3. ${field('risk3', '低血压、高血压、心律失常、心跳骤停等循环系统并发症')}</div>
  <div>4. ${field('risk4', '气管插管困难、牙齿损伤、声音嘶哑、喉水肿')}</div>
  <div>5. ${field('risk5', '椎管内麻醉相关并发症：头痛、神经损伤、硬膜外血肿等')}</div>
  <div>6. ${field('risk6', '恶心呕吐、术后谵妄、苏醒延迟')}</div>
  <div>7. ${field('risk7', '输血及输液相关并发症')}</div>
  <div>8. ${field('risk8', '其他不可预见的麻醉意外及并发症')}</div>
</div>
${sectionTitle('特殊情况说明')}
${contentParagraph(field('specialInstructions', '患者特殊体质、合并症对麻醉的影响及应对措施'))}
${sectionTitle('知情选择')}
${contentParagraph(field('informedChoice', '我已充分了解麻醉相关风险，同意接受上述麻醉方式。我理解在麻醉过程中可能出现预料之外的情况，授权麻醉医师根据实际情况做出合理处置。'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">患者签名：</div>
    <div>${field('patientSignature', '患者签名')}</div>
    <div style="margin-top:4px;">日期：${field('patientSignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">家属签名：</div>
    <div>${field('familySignature', '家属签名')}</div>
    <div style="margin-top:4px;">与患者关系：${field('familyRelation', '与患者关系')}</div>
    <div style="margin-top:4px;">日期：${field('familySignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">麻醉医师签名：</div>
    <div>${field('anesthesiologistSignature', '麻醉医师签名')}</div>
    <div style="margin-top:4px;">谈话日期：${field('talkDate', '谈话日期')}</div>
  </div>
</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 输血知情同意书 ===
  '408': (() => {
    const header = buildHeader('输 血 治 疗 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['诊断', 'diagnosis', '220px'],
      ['输血目的', 'transfusionPurpose', '220px'],
    ]);
    const body = `
${sectionTitle('输血必要性')}
${contentParagraph(field('transfusionNecessity', '病情需要输血治疗的原因及目的'))}
${sectionTitle('拟输血液成分及剂量')}
${contentParagraph(field('transfusionPlan', '拟输成分：红细胞/血浆/血小板/冷沉淀等；预计输血量'))}
${sectionTitle('输血风险及可能不良反应')}
<div style="line-height:1.9;margin:4px 0;font-size:13px;padding-left:2em;">
  <div>1. ${field('risk1', '非溶血性发热反应、过敏反应')}</div>
  <div>2. ${field('risk2', '溶血反应（急性/迟发性）')}</div>
  <div>3. ${field('risk3', '输血相关传染病：乙肝、丙肝、艾滋病、梅毒等（虽经检测仍有窗口期感染可能）')}</div>
  <div>4. ${field('risk4', '输血相关急性肺损伤（TRALI）、循环超负荷（TACO）')}</div>
  <div>5. ${field('risk5', '输血相关移植物抗宿主病（TA-GVHD）')}</div>
  <div>6. ${field('risk6', '枸橼酸盐中毒、高钾血症、酸碱平衡紊乱等')}</div>
  <div>7. ${field('risk7', '其他不可预见的输血不良反应')}</div>
</div>
${sectionTitle('知情选择')}
${contentParagraph(field('informedChoice', '我已充分了解输血的必要性和风险，经慎重考虑，同意/不同意接受输血治疗。我理解输血存在上述风险，愿意承担相应后果。'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">患者签名：</div>
    <div>${field('patientSignature', '患者签名')}</div>
    <div style="margin-top:4px;">日期：${field('patientSignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">家属签名：</div>
    <div>${field('familySignature', '家属签名')}</div>
    <div style="margin-top:4px;">与患者关系：${field('familyRelation', '与患者关系')}</div>
    <div style="margin-top:4px;">日期：${field('familySignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">医师签名：</div>
    <div>${field('doctorSignature', '医师签名')}</div>
    <div style="margin-top:4px;">谈话日期：${field('talkDate', '谈话日期')}</div>
  </div>
</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 特殊检查知情同意书 ===
  '409': (() => {
    const header = buildHeader('特 殊 检 查 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['检查项目', 'examItem', '220px'],
      ['检查目的', 'examPurpose', '220px'],
    ]);
    const body = `
${sectionTitle('检查目的及必要性')}
${contentParagraph(field('examNecessity', '检查的目的、意义及对诊断治疗的必要性'))}
${sectionTitle('检查方法简述')}
${contentParagraph(field('examMethod', '检查方法、操作过程及注意事项'))}
${sectionTitle('检查风险及可能并发症')}
<div style="line-height:1.9;margin:4px 0;font-size:13px;padding-left:2em;">
  <div>1. ${field('risk1', '造影剂/药物过敏反应')}</div>
  <div>2. ${field('risk2', '出血、血肿、血管损伤')}</div>
  <div>3. ${field('risk3', '感染、发热')}</div>
  <div>4. ${field('risk4', '脏器穿孔、损伤（如内镜检查等）')}</div>
  <div>5. ${field('risk5', '心律失常、心脑血管意外')}</div>
  <div>6. ${field('risk6', '检查失败或结果不明确，可能需要复查或追加检查')}</div>
  <div>7. ${field('risk7', '其他不可预见的意外及并发症')}</div>
</div>
${sectionTitle('知情选择')}
${contentParagraph(field('informedChoice', '我已充分了解该特殊检查的目的、方法和风险，经慎重考虑，同意接受该项检查。我理解检查中可能出现意外情况，授权医师根据实际情况做出合理处置。'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">患者签名：</div>
    <div>${field('patientSignature', '患者签名')}</div>
    <div style="margin-top:4px;">日期：${field('patientSignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">家属签名：</div>
    <div>${field('familySignature', '家属签名')}</div>
    <div style="margin-top:4px;">与患者关系：${field('familyRelation', '与患者关系')}</div>
    <div style="margin-top:4px;">日期：${field('familySignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">医师签名：</div>
    <div>${field('doctorSignature', '医师签名')}</div>
    <div style="margin-top:4px;">谈话日期：${field('talkDate', '谈话日期')}</div>
  </div>
</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 特殊治疗知情同意书 ===
  '410': (() => {
    const header = buildHeader('特 殊 治 疗 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['诊断', 'diagnosis', '220px'],
      ['治疗项目', 'treatmentItem', '220px'],
    ]);
    const body = `
${sectionTitle('治疗目的及必要性')}
${contentParagraph(field('treatmentNecessity', '特殊治疗的目的、意义及必要性'))}
${sectionTitle('治疗方案简介')}
${contentParagraph(field('treatmentPlan', '治疗方法、操作过程、预计疗程及注意事项'))}
${sectionTitle('治疗风险及可能并发症')}
<div style="line-height:1.9;margin:4px 0;font-size:13px;padding-left:2em;">
  <div>1. ${field('risk1', '药物/器械过敏反应、毒性反应')}</div>
  <div>2. ${field('risk2', '治疗效果不确定、病情无明显改善甚至加重')}</div>
  <div>3. ${field('risk3', '出血、感染、组织损伤')}</div>
  <div>4. ${field('risk4', '心脑血管意外、重要脏器功能损害')}</div>
  <div>5. ${field('risk5', '特殊治疗特有的并发症')}</div>
  <div>6. ${field('risk6', '需追加治疗或更换治疗方案')}</div>
  <div>7. ${field('risk7', '其他不可预见的意外及并发症')}</div>
</div>
${sectionTitle('知情选择')}
${contentParagraph(field('informedChoice', '我已充分了解该特殊治疗的目的、方法和风险，经慎重考虑，同意接受该项治疗。我理解治疗效果存在个体差异，愿意配合治疗并承担相应风险。'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">患者签名：</div>
    <div>${field('patientSignature', '患者签名')}</div>
    <div style="margin-top:4px;">日期：${field('patientSignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">家属签名：</div>
    <div>${field('familySignature', '家属签名')}</div>
    <div style="margin-top:4px;">与患者关系：${field('familyRelation', '与患者关系')}</div>
    <div style="margin-top:4px;">日期：${field('familySignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">医师签名：</div>
    <div>${field('doctorSignature', '医师签名')}</div>
    <div style="margin-top:4px;">谈话日期：${field('talkDate', '谈话日期')}</div>
  </div>
</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 病危（重）通知书 ===
  '411': (() => {
    const header = buildHeader('病 危（重）通 知 书', '#b91c1c');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['诊断', 'diagnosis', '220px'],
      ['通知时间', 'noticeDateTime', '220px'],
    ]);
    const body = `
${sectionTitle('病情简介')}
${contentParagraph(field('diseaseBrief', '患者目前主要诊断、病情严重程度、目前生命体征及主要治疗措施'))}
${sectionTitle('病危/病重告知')}
${contentParagraph(field('criticalNotice', '患者目前病情危重，随时可能出现以下危及生命的情况：（具体说明）如呼吸心跳骤停、多器官功能衰竭、DIC、严重感染性休克等。医护人员将积极抢救，但病情进展迅速，预后极差，特此通知。'))}
${sectionTitle('家属意见')}
${contentParagraph(field('familyOpinion', '我已了解患者病情危重，医师已详细告知病情及预后，我表示理解。我同意/拒绝以下抢救措施：（如气管插管、心肺复苏、胸外按压、电除颤等）'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">家属签收：</div>
    <div>签名：${field('familySignature', '家属签名')}</div>
    <div style="margin-top:4px;">与患者关系：${field('familyRelation', '与患者关系')}</div>
    <div style="margin-top:4px;">签收时间：${field('familyReceiveTime', '签收时间')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">主治医师：</div>
    <div>签名：${field('attendingDoctor', '主治医师签名')}</div>
    <div style="margin-top:4px;">通知时间：${field('noticeDateTime', '通知时间')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">值班护士：</div>
    <div>签名：${field('nurseSignature', '值班护士签名')}</div>
    <div style="margin-top:4px;">时间：${field('nurseTime', '记录时间')}</div>
  </div>
</div>
<div style="margin-top:10px;font-size:12px;color:#666;text-align:center;">本通知书一式两份，医院与家属各执一份</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 自付费用知情同意书 ===
  '412': (() => {
    const header = buildHeader('自 费 项 目 知 情 同 意 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['诊断', 'diagnosis', '220px'],
      ['签字日期', 'signDate', '220px'],
    ]);
    const body = `
${sectionTitle('自费项目说明')}
${contentParagraph(field('selfPayDescription', '根据医保政策规定，以下药品/材料/检查/治疗项目不属于医保报销范围，需由患者个人全部承担费用。医师已向我详细告知上述项目的必要性、费用及医保报销政策。'))}
${sectionTitle('自费项目明细')}
<table style="width:100%;border-collapse:collapse;font-size:12px;margin:8px 0;">
  <tr style="border-bottom:1px solid #94a3b8;">
    <th style="text-align:left;padding:4px 6px;">项目类别</th>
    <th style="text-align:left;padding:4px 6px;">项目名称</th>
    <th style="text-align:right;padding:4px 6px;">预计费用</th>
    <th style="text-align:left;padding:4px 6px;">用途说明</th>
  </tr>
  <tr style="border-bottom:1px solid #cbd5e1;">
    <td style="padding:4px 6px;">${field('item1Category', '类别')}</td>
    <td style="padding:4px 6px;">${field('item1Name', '项目名称')}</td>
    <td style="padding:4px 6px;text-align:right;">${field('item1Cost', '费用')}</td>
    <td style="padding:4px 6px;">${field('item1Usage', '用途说明')}</td>
  </tr>
  <tr style="border-bottom:1px solid #cbd5e1;">
    <td style="padding:4px 6px;">${field('item2Category', '类别')}</td>
    <td style="padding:4px 6px;">${field('item2Name', '项目名称')}</td>
    <td style="padding:4px 6px;text-align:right;">${field('item2Cost', '费用')}</td>
    <td style="padding:4px 6px;">${field('item2Usage', '用途说明')}</td>
  </tr>
  <tr style="border-bottom:1px solid #cbd5e1;">
    <td style="padding:4px 6px;">${field('item3Category', '类别')}</td>
    <td style="padding:4px 6px;">${field('item3Name', '项目名称')}</td>
    <td style="padding:4px 6px;text-align:right;">${field('item3Cost', '费用')}</td>
    <td style="padding:4px 6px;">${field('item3Usage', '用途说明')}</td>
  </tr>
</table>
${sectionTitle('患者/家属意见')}
${contentParagraph(field('patientOpinion', '我已了解以上自费项目的用途、费用及医保政策，经慎重考虑，同意使用以上自费项目，费用由我个人承担。'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">患者签名：</div>
    <div>${field('patientSignature', '患者签名')}</div>
    <div style="margin-top:4px;">日期：${field('signDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">家属签名：</div>
    <div>${field('familySignature', '家属签名')}</div>
    <div style="margin-top:4px;">与患者关系：${field('familyRelation', '与患者关系')}</div>
    <div style="margin-top:4px;">日期：${field('familySignDate', '签名日期')}</div>
  </div>
  <div style="min-width:200px;">
    <div style="font-weight:bold;margin-bottom:4px;">经治医师签名：</div>
    <div>${field('doctorSignature', '医师签名')}</div>
    <div style="margin-top:4px;">日期：${field('signDate', '签名日期')}</div>
  </div>
</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 住院证 ===
  '413': (() => {
    const header = buildHeader('住 院 证');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['职业', 'occupation', '80px'],
      ['婚姻', 'maritalStatus', '40px'],
      ['籍贯', 'nativePlace', '80px'],
    ]) + buildPatientInfoBar([
      ['身份证号', 'idCard', '180px'],
      ['联系电话', 'phone', '120px'],
      ['工作单位', 'workUnit', '180px'],
    ]) + buildPatientInfoBar([
      ['住址', 'address', '360px'],
      ['入院科室', 'department', '120px'],
      ['床号', 'bedNo', '60px'],
    ]);
    const body = `
${sectionTitle('诊断')}
${contentParagraph(field('admissionDiagnosis', '入院诊断（主要诊断 + 其他诊断）'))}
${sectionTitle('入院原因')}
${contentParagraph(field('admissionReason', '住院治疗原因及简要病史'))}
${sectionTitle('入院注意事项')}
<div style="line-height:2;margin:4px 0;">
  <div>1. 请携带本人身份证、医保卡、相关检查资料办理入院手续</div>
  <div>2. 预交住院押金：${field('deposit', '押金金额')} 元</div>
  <div>3. ${field('notes', '其他注意事项')}</div>
</div>
`;
    const signature = `
<div style="margin-top:40px;position:relative;">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:20px;">
    <div style="text-align:center;">
      <div>接诊医师签名：</div>
      <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('doctorSignature', '接诊医师签名')}</div>
    </div>
    <div style="text-align:center;">
      <div>签发日期：${field('issueDate', '签发日期')}</div>
      <div style="margin-top:10px;">门诊病历号：${field('outpatientNo', '门诊病历号')}</div>
    </div>
  </div>
</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 诊断证明书 ===
  '414': (() => {
    const header = buildHeader('诊 断 证 明 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号/门诊号', 'patientNo', '120px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['就诊日期', 'visitDate', '120px'],
      ['诊断日期', 'diagnosisDate', '120px'],
      ['工作单位', 'workUnit', '200px'],
    ]);
    const body = `
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断内容（疾病名称、严重程度等）'))}
${sectionTitle('诊疗建议')}
<div style="line-height:2;margin:4px 0;">
  <div>1. ${field('suggestion1', '治疗建议第一条')}</div>
  <div>2. ${field('suggestion2', '休息/全休建议：休息X天')}</div>
  <div>3. ${field('suggestion3', '饮食/活动建议')}</div>
  <div>4. ${field('suggestion4', '复诊时间与注意事项')}</div>
  <div>5. ${field('otherSuggestion', '其他建议')}</div>
</div>
`;
    const signature = `
<div style="margin-top:40px;position:relative;">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:20px;">
    <div style="text-align:center;">
      <div>医师签名：</div>
      <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('doctorSignature', '医师签名')}</div>
    </div>
    <div style="text-align:center;">
      <div>科室盖章：</div>
      <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('deptStamp', '科室盖章')}</div>
    </div>
    <div style="text-align:center;">
      <div>日期：${field('diagnosisDate', '诊断日期')}</div>
    </div>
  </div>
</div>
<div style="margin-top:10px;font-size:12px;color:#666;">注：本证明书须经医师签名并加盖诊断证明专用章方为有效</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 病假证明书 ===
  '415': (() => {
    const header = buildHeader('病 假 证 明 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['工作单位', 'workUnit', '150px'],
      ['科别', 'department', '100px'],
      ['门诊/住院号', 'patientNo', '100px'],
    ]) + buildPatientInfoBar([
      ['诊断', 'diagnosis', '280px'],
      ['就诊日期', 'visitDate', '120px'],
    ]);
    const body = `
${sectionTitle('病情摘要')}
${contentParagraph(field('conditionSummary', '患者主要症状、体征及辅助检查摘要'))}
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断意见'))}
${sectionTitle('病假建议')}
<div style="line-height:2;margin:4px 0;">
  <div>兹证明患者因上述疾病，建议自 ${field('sickLeaveStart', '开始日期')} 起休息 ${field('sickLeaveDays', '病假天数')} 天。</div>
  <div>期满后请复诊，根据病情决定是否续假。</div>
</div>
`;
    const signature = `
<div style="margin-top:40px;position:relative;">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:20px;">
    <div style="text-align:center;">
      <div>医师签名：</div>
      <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('doctorSignature', '医师签名')}</div>
    </div>
    <div style="text-align:center;">
      <div>科室盖章：</div>
      <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('deptStamp', '科室盖章')}</div>
    </div>
    <div style="text-align:center;">
      <div>签发日期：${field('issueDate', '签发日期')}</div>
    </div>
  </div>
</div>
<div style="margin-top:10px;font-size:12px;color:#666;">注：本证明书须经医师签名并加盖专用章方为有效，涂改无效</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 心理门诊病历（LEKE） ===
  '416': (() => {
    const header = buildHeader('心 理 门 诊 病 历');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['职业', 'occupation', '80px'],
      ['婚姻', 'maritalStatus', '40px'],
      ['学历', 'education', '60px'],
    ]) + buildPatientInfoBar([
      ['就诊日期', 'visitDate', '120px'],
      ['联系电话', 'phone', '120px'],
      ['病历号', 'recordNo', '100px'],
      ['第几次就诊', 'visitCount', '60px'],
    ]);
    const body = `
${sectionTitle('主诉')}
${contentParagraph(field('chiefComplaint', '主诉：主要症状及持续时间'))}
${sectionTitle('现病史')}
${contentParagraph(field('presentIllness', '起病时间、诱因、症状演变、诊治经过、目前情况'))}
${sectionTitle('既往史')}
${contentParagraph(field('pastHistory', '既往躯体疾病史、精神疾病史、药物过敏史、治疗史'))}
${sectionTitle('个人史')}
${contentParagraph(field('personalHistory', '成长经历、人格特点、家庭环境、工作学习情况、婚姻家庭、社会支持、烟酒嗜好'))}
${sectionTitle('家族史')}
${contentParagraph(field('familyHistory', '家族中精神疾病史、两系三代遗传病史'))}
${sectionTitle('精神检查')}
<div style="line-height:2;margin:4px 0;">
  <div>一般表现：${field('generalAppearance', '意识、仪态、接触、注意力')}</div>
  <div>感知觉：${field('perception', '感觉、知觉、幻觉、感知综合障碍')}</div>
  <div>思维：${field('thinking', '思维形式、思维内容、妄想、强迫观念')}</div>
  <div>情感：${field('emotion', '情感性质、情感协调性、情感稳定性')}</div>
  <div>意志行为：${field('volition', '意志增强/减退、行为异常、冲动自伤')}</div>
  <div>智能与定向力：${field('cognition', '记忆力、计算力、理解力、自知力、定向力')}</div>
</div>
${sectionTitle('心理评估')}
${contentParagraph(field('psychologicalAssessment', '心理测评结果、量表评分及分析'))}
${sectionTitle('初步诊断')}
${contentParagraph(field('preliminaryDiagnosis', '诊断：按ICD-10/DSM-5标准'))}
${sectionTitle('处理意见')}
<div style="line-height:2;margin:4px 0;">
  <div>1. ${field('treatment1', '心理治疗方案（CBT/精神分析/人本等）')}</div>
  <div>2. ${field('treatment2', '药物治疗（如需要）')}</div>
  <div>3. ${field('treatment3', '社会功能康复建议')}</div>
  <div>4. ${field('followUp', '复诊计划：下周三复诊，如有紧急情况随时就诊')}</div>
</div>
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['心理治疗师', 'therapistSignature'],
    ], 'visitDate');
    return header + infoBar + body + signature;
  })(),

  // === 护理记录 ===
  '207': (() => {
    const header = buildHeader('护 理 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['诊断', 'diagnosis', '200px'],
      ['记录日期时间', 'recordDateTime', '200px'],
    ]);
    const body = `
${sectionTitle('生命体征')}
<div style="line-height:2;margin:4px 0;">
  <div>T：${field('temperature', '体温')}℃ &nbsp; P：${field('pulse', '脉搏')} 次/分 &nbsp; R：${field('respiration', '呼吸')} 次/分</div>
  <div>BP：${field('bloodPressure', '血压')} mmHg &nbsp; SpO₂：${field('spo2', '血氧饱和度')}%</div>
  <div>疼痛评分：${field('painScore', '疼痛评分（NRS）')} 分</div>
</div>
${sectionTitle('病情观察')}
${contentParagraph(field('conditionObservation', '患者意识状态、精神状态、症状变化、治疗反应等'))}
${sectionTitle('护理措施')}
${contentParagraph(field('nursingMeasures', '执行的护理操作、治疗执行情况、基础护理、专科护理、安全护理、健康教育等'))}
${sectionTitle('护理效果评价')}
${contentParagraph(field('nursingEvaluation', '护理措施效果、患者反应、存在问题及改进措施'))}
${sectionTitle('注意事项')}
${contentParagraph(field('notes', '下一步观察重点、需注意事项、交接班重点'))}
`;
    const signature = signatureBlock([
      ['责任护士签名', 'nurseSignature'],
      ['护士长签名', 'headNurseSignature'],
    ], 'recordDateTime');
    return header + infoBar + body + signature;
  })(),

  // === 精神残疾鉴定 ===
  '208': (() => {
    const header = buildHeader('精 神 残 疾 鉴 定 证 明 书');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['身份证号', 'idCard', '180px'],
      ['籍贯', 'nativePlace', '80px'],
      ['民族', 'ethnicity', '40px'],
    ]) + buildPatientInfoBar([
      ['工作单位', 'workUnit', '180px'],
      ['住址', 'address', '220px'],
      ['联系电话', 'phone', '120px'],
    ]);
    const body = `
${sectionTitle('病史摘要')}
${contentParagraph(field('medicalHistory', '起病时间、主要症状、诊疗经过、病情演变、目前诊断及治疗情况（需连续治疗一年以上）'))}
${sectionTitle('精神检查')}
<div style="line-height:2;margin:4px 0;">
  <div>一般表现：${field('generalExam', '意识、仪态、接触合作程度')}</div>
  <div>感知思维：${field('thoughtExam', '感知觉、思维形式及内容')}</div>
  <div>情感反应：${field('emotionExam', '情感表现、情绪稳定性')}</div>
  <div>意志行为：${field('volitionExam', '意志活动、行为表现')}</div>
  <div>智能自知力：${field('insightExam', '记忆力、计算力、定向力、自知力')}</div>
</div>
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', '相关辅助检查结果（脑电、影像、心理测评等）'))}
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '诊断及诊断依据（按ICD-10标准）'))}
${sectionTitle('社会功能评估')}
<div style="line-height:2;margin:4px 0;">
  <div>个人生活自理能力：${field('selfCareAbility', '完全/大部分/部分/不能自理')}</div>
  <div>家庭生活职能表现：${field('familyFunction', '良好/一般/较差/丧失')}</div>
  <div>对家人的关心与责任心：${field('familyResponsibility', '良好/一般/较差/丧失')}</div>
  <div>职业劳动能力：${field('vocationalAbility', '正常/轻度下降/中度下降/重度丧失')}</div>
  <div>社交活动能力：${field('socialAbility', '正常/轻度下降/中度下降/重度丧失')}</div>
</div>
${sectionTitle('鉴定结论')}
<div style="line-height:2;margin:4px 0;">
  <div>精神残疾等级：${field('disabilityLevel', '一级/二级/三级/四级')}</div>
  <div>鉴定依据：${field('鉴定依据', '依据《精神残疾评定标准》评定')}</div>
</div>
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:180px;text-align:center;">
    <div>鉴定医师签名：</div>
    <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('doctor1Signature', '鉴定医师1')}</div>
  </div>
  <div style="min-width:180px;text-align:center;">
    <div>鉴定医师签名：</div>
    <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('doctor2Signature', '鉴定医师2')}</div>
  </div>
  <div style="min-width:180px;text-align:center;">
    <div>科室主任签名：</div>
    <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('directorSignature', '科主任签名')}</div>
  </div>
  <div style="min-width:180px;text-align:center;">
    <div>鉴定机构盖章：</div>
    <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('orgStamp', '鉴定机构公章')}</div>
  </div>
</div>
<div style="text-align:left;margin-top:10px;">鉴定日期：${field('assessmentDate', '鉴定日期')}</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 质控意见 ===
  '209': (() => {
    const header = buildHeader('病 历 质 控 意 见 单');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['质控日期', 'qcDate', '120px'],
      ['质控类型', 'qcType', '100px'],
      ['质控医师', 'qcDoctor', '100px'],
      ['质控评分', 'qcScore', '60px'],
    ]);
    const body = `
${sectionTitle('病历质量评分')}
<div style="line-height:2;margin:4px 0;">
  <div>总分：${field('qcScore', '质控评分')} 分 &nbsp;&nbsp; 等级：${field('qcGrade', '甲级/乙级/丙级')}</div>
  <div>单项扣分：${field('deductions', '各项扣分明细')}</div>
</div>
${sectionTitle('存在问题')}
<div style="line-height:2;margin:4px 0;">
  <div>书写缺陷：${field('writingDefects', '书写方面存在的问题')}</div>
  <div>内容缺陷：${field('contentDefects', '内容方面存在的问题')}</div>
  <div>时限缺陷：${field('timingDefects', '时限方面存在的问题')}</div>
  <div>其他问题：${field('otherDefects', '其他方面问题')}</div>
</div>
${sectionTitle('整改意见')}
${contentParagraph(field('rectificationOpinions', '具体整改意见和要求，限期整改时间'))}
${sectionTitle('整改反馈')}
${contentParagraph(field('rectificationFeedback', '科室整改情况及反馈意见'))}
`;
    const signature = `
<div style="margin-top:40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;">
  <div style="min-width:180px;text-align:center;">
    <div>质控医师签名：</div>
    <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('qcDoctorSignature', '质控医师签名')}</div>
  </div>
  <div style="min-width:180px;text-align:center;">
    <div>科室负责人签名：</div>
    <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('deptHeadSignature', '科室负责人签名')}</div>
  </div>
  <div style="min-width:180px;text-align:center;">
    <div>质控科盖章：</div>
    <div style="margin-top:20px;min-width:120px;border-bottom:1px solid #000;display:inline-block;">${field('qcDeptStamp', '质控科盖章')}</div>
  </div>
</div>
<div style="text-align:left;margin-top:10px;">日期：${field('qcDate', '质控日期')}</div>
`;
    return header + infoBar + body + signature;
  })(),

  // === 产科专科记录 ===
  '210': (() => {
    const header = buildHeader('产 科 专 科 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
      ['孕周', 'gestationalWeek', '50px'],
    ]) + buildPatientInfoBar([
      ['孕产次', 'gravidaPara', '80px'],
      ['末次月经', 'lmp', '100px'],
      ['预产期', 'edc', '100px'],
      ['入院日期', 'admissionDate', '120px'],
    ]);
    const body = `
${sectionTitle('月经婚育史')}
${contentParagraph(field('obstetricHistory', '初潮年龄、月经周期、经期、经量；结婚年龄、配偶健康；孕产史、流产史、难产史、产后出血史；前次分娩方式及新生儿情况'))}
${sectionTitle('本次妊娠经过')}
${contentParagraph(field('pregnancyCourse', '早孕反应、胎动时间、孕期产检情况、孕期并发症（妊高症、糖尿病、贫血等）、孕期用药及感染史'))}
${sectionTitle('产科检查')}
<div style="line-height:2;margin:4px 0;">
  <div>宫高：${field('fundalHeight', '宫高')} cm &nbsp; 腹围：${field('abdominalCircumference', '腹围')} cm</div>
  <div>胎方位：${field('fetalPosition', '胎方位（LOA/ROA等）')} &nbsp; 胎心：${field('fetalHeart', '胎心音')} 次/分</div>
  <div>先露：${field('presentation', '先露（头/臀）及入盆情况')}</div>
  <div>宫缩：${field('contraction', '宫缩情况：有/无、频率、强度')}</div>
  <div>阴道检查：${field('vaginalExam', '宫颈消退、宫口扩张、先露位置、胎膜情况')}</div>
</div>
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', 'B超、胎心监护、血尿常规、凝血功能、生化等重要检查结果'))}
${sectionTitle('初步诊断')}
${contentParagraph(field('preliminaryDiagnosis', '诊断：孕X产X 宫内妊娠X周 胎位 妊娠合并症等'))}
${sectionTitle('处理计划')}
${contentParagraph(field('managementPlan', '分娩方式评估、待产计划、终止妊娠指征及时机、分娩镇痛计划、新生儿复苏准备'))}
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['经治医师', 'attendingDoctor'],
    ]);
    return header + infoBar + body + signature;
  })(),

  // === 儿科专科记录 ===
  '211': (() => {
    const header = buildHeader('儿 科 专 科 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['体重', 'weight', '60px'],
      ['体温', 'temperature', '60px'],
      ['家长姓名', 'parentName', '80px'],
      ['联系电话', 'phone', '100px'],
      ['供史者', 'informant', '80px'],
    ]);
    const body = `
${sectionTitle('出生及喂养史')}
${contentParagraph(field('birthFeedingHistory', '胎龄、出生体重、分娩方式、有无窒息、Apgar评分；喂养方式（母乳/人工/混合）、食欲、大小便情况；生长发育情况'))}
${sectionTitle('既往史及预防接种')}
${contentParagraph(field('pastHistory', '既往患病史、过敏史、手术外伤史、输血史；预防接种完成情况'))}
${sectionTitle('家族史')}
${contentParagraph(field('familyHistory', '父母年龄、健康状况、有无遗传性疾病史；兄弟姐妹健康情况；家族中有无类似疾病患者'))}
${sectionTitle('体格检查')}
<div style="line-height:2;margin:4px 0;">
  <div>一般状况：${field('generalExam', '精神状态、面色、哭声、反应、发育营养')}</div>
  <div>皮肤黏膜：${field('skinExam', '皮肤颜色、弹性、皮疹、黄染、出血点')}</div>
  <div>头颅五官：${field('headExam', '头颅大小、囟门张力、颅缝、眼耳口鼻')}</div>
  <div>颈部：${field('neckExam', '颈部有无抵抗、包块')}</div>
  <div>胸肺：${field('chestLungExam', '胸廓、呼吸频率、节律、罗音')}</div>
  <div>心脏：${field('heartExam', '心率、心律、杂音')}</div>
  <div>腹部：${field('abdomenExam', '腹部外形、肝脾、肠鸣音、脐部')}</div>
  <div>脊柱四肢肛门：${field('spineLimbExam', '脊柱、四肢、关节、肛门')}</div>
  <div>神经系统：${field('neuroExam', '原始反射、肌力肌张力、病理征')}</div>
</div>
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', '相关实验室检查、影像检查结果'))}
${sectionTitle('初步诊断及治疗计划')}
${contentParagraph(field('diagnosisPlan', '初步诊断、诊断依据、鉴别诊断、治疗方案'))}
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
      ['经治医师', 'attendingDoctor'],
    ]);
    return header + infoBar + body + signature;
  })(),

  // === 眼科专科记录 ===
  '212': (() => {
    const header = buildHeader('眼 科 专 科 记 录');
    const infoBar = buildPatientInfoBar([
      ['姓名', 'patientName', '80px'],
      ['性别', 'gender', '40px'],
      ['年龄', 'age', '50px'],
      ['住院号', 'inpatientNo', '100px'],
      ['科别', 'department', '100px'],
      ['床号', 'bedNo', '40px'],
    ]) + buildPatientInfoBar([
      ['诊断', 'diagnosis', '200px'],
      ['就诊日期', 'visitDate', '120px'],
      ['视力（OD/OS）', 'visualAcuity', '120px'],
    ]);
    const body = `
${sectionTitle('主诉')}
${contentParagraph(field('chiefComplaint', '主要症状及持续时间'))}
${sectionTitle('现病史')}
${contentParagraph(field('presentIllness', '疾病发生发展、诊治经过、目前情况'))}
${sectionTitle('眼科专科检查')}
<div style="line-height:2;margin:4px 0;font-size:13px;">
  <div>视力：右眼 ${field('odV', '右眼视力')} &nbsp; 左眼 ${field('osV', '左眼视力')}</div>
  <div>眼压：右眼 ${field('odIop', '右眼眼压')} mmHg &nbsp; 左眼 ${field('osIop', '左眼眼压')} mmHg</div>
  <div>眼睑：${field('eyelid', '眼睑情况')}</div>
  <div>结膜：${field('conjunctiva', '结膜情况')}</div>
  <div>角膜：${field('cornea', '角膜情况')}</div>
  <div>前房：${field('anteriorChamber', '前房深度、房水情况')}</div>
  <div>虹膜：${field('iris', '虹膜形态、纹理')}</div>
  <div>瞳孔：${field('pupil', '瞳孔大小、形状、对光反射')}</div>
  <div>晶状体：${field('lens', '晶状体透明度、位置')}</div>
  <div>玻璃体：${field('vitreous', '玻璃体情况')}</div>
  <div>眼底：${field('fundus', '视盘、黄斑、视网膜血管、周边视网膜')}</div>
</div>
${sectionTitle('辅助检查')}
${contentParagraph(field('auxiliaryExam', '相关专科检查：OCT、视野、眼底造影、B超、角膜内皮计数等'))}
${sectionTitle('诊断')}
${contentParagraph(field('diagnosis', '初步诊断及诊断依据'))}
${sectionTitle('治疗计划')}
${contentParagraph(field('treatmentPlan', '治疗方案：药物/手术/激光等，随访计划'))}
`;
    const signature = signatureBlock([
      ['医师签名', 'doctorSignature'],
    ]);
    return header + infoBar + body + signature;
  })(),

  // 261. 突发公共卫生事件报告表
  '261': (() => {
    const header = buildHeader('突发公共卫生事件报告表', '#b91c1c');
    const infoBar = buildPatientInfoBar([
      ['填报日期', 'reportDate', '8em'],
      ['报告编号', 'reportNo', '7em'],
      ['事件类别', 'eventType', '10em'],
      ['事件分级', 'eventLevel', '8em'],
      ['事件名称', 'eventName', '14em'],
      ['报告类型', 'reportType', '7em'],
      ['第几次报告', 'reportCount', '6em'],
    ]);
    const body = `
${sectionTitle('事件信息')}
${buildPatientInfoBar([
  ['事件发现时间', 'discoverTime', '8em'],
  ['发现人', 'discoverer', '6em'],
  ['事件发生地点', 'discoverLocation', '14em'],
  ['事件起始时间', 'eventStartTime', '8em'],
  ['事件终止时间', 'eventEndTime', '8em'],
  ['涉及范围/区域', 'affectedArea', '14em'],
])}
${sectionTitle('人群影响')}
${buildPatientInfoBar([
  ['发病/受害人数', 'totalCases', '7em'],
  ['其中:重症人数', 'criticalCases', '7em'],
  ['死亡人数', 'deathCount', '6em'],
  ['治愈/出院人数', 'curedCount', '7em'],
  ['密切接触者人数', 'closeContacts', '7em'],
  ['疑似病例数', 'suspectedCases', '7em'],
  ['年龄分布', 'ageDistribution', '12em'],
  ['涉及人群类型', 'populationType', '12em'],
])}
${sectionTitle('临床特征')}
${contentParagraph(field('mainSymptoms', '主要症状/表现'))}
${sectionTitle('原因分析')}
${buildPatientInfoBar([
  ['初步判断原因', 'suspectedCause', '10em'],
])}
${contentParagraph(field('causeAnalysis', '原因分析'))}
${sectionTitle('调查情况')}
${contentParagraph(field('labResults', '实验室检测结果'))}
${contentParagraph(field('epidemiologyFindings', '流行病学调查结果'))}
${buildPatientInfoBar([
  ['临床诊断', 'clinicalDiagnosis', '14em'],
  ['病原体/毒物鉴定', 'pathogen', '14em'],
])}
${sectionTitle('应急处置')}
${buildPatientInfoBar([
  ['应急响应级别', 'responseLevel', '7em'],
  ['响应启动时间', 'startTime', '8em'],
  ['成立指挥机构', 'commandGroup', '7em'],
  ['总指挥', 'commandGroupLeader', '7em'],
])}
${contentParagraph(field('takenMeasures', '已采取的措施'))}
${contentParagraph(field('isolationMeasures', '隔离/控制措施'))}
${contentParagraph(field('treatmentMeasures', '医疗救治措施'))}
${contentParagraph(field('supportAssurance', '物资与后勤保障'))}
${contentParagraph(field('publicityEducation', '健康教育与宣传'))}
${sectionTitle('报告信息')}
${buildPatientInfoBar([
  ['报告单位', 'reportingUnit', '10em'],
  ['报告人', 'reporter', '6em'],
  ['职务/职称', 'reporterTitle', '7em'],
  ['联系电话', 'contactPhone', '8em'],
  ['上报至', 'reportTo', '14em'],
  ['上报时间', 'reportTime', '8em'],
])}
${sectionTitle('签发')}
${buildPatientInfoBar([
  ['单位负责人签字', 'leaderSign', '8em'],
  ['单位公章', 'unitSeal', '8em'],
  ['签发日期', 'signDate', '8em'],
])}
${sectionTitle('结案信息')}
${buildPatientInfoBar([
  ['事件结局', 'eventOutcome', '18em'],
])}
${contentParagraph(field('lessonsLearned', '经验教训'))}
${contentParagraph(field('suggestions', '改进建议'))}
${sectionTitle('备注')}
${contentParagraph(field('remarks', '备注'))}
`;
    const signature = signatureBlock(
      [
        ['报告人', 'reporter'],
        ['审核人', 'leaderSign'],
      ],
      'reportDate'
    );
    return header + infoBar + body + signature;
  })(),
};

const TEMPLATE_ID_MAP: Record<string, string> = {
  '9': '415',
  // 住院病案模板映射
  '12': '100',     // 入院记录 → 100 入院记录
  '15': '101',     // 再次/多次入院记录 → 101 再次入院记录
  '16': '102',     // 首次病程记录 → 102 首次病程记录
  '17': '103',     // 日常病程记录 → 103 日常病程记录
  '18': '104',     // 上级医师查房记录 → 104 上级医师查房记录
  '22': '108',     // 阶段小结 → 108 阶段小结
  '20': '109',     // 交接班记录 → 109 交接班记录
  '21': '110',     // 转科记录 → 110 转科记录
  '23': '401',     // 会诊记录 → 401
  '24': '105',     // 术前小结 → 105 术前小结
  '25': '106',     // 术前讨论 → 106 术前讨论
  '26': '107',     // 术后首次病程 → 107 术后首次病程
  '27': '112',     // 出院记录 → 112 出院记录
  '28': '113',     // 死亡记录 → 113 死亡记录
  '29': '111',     // 死亡病例讨论 → 111 疑难病例讨论（结构相近）
  '30': '411',     // 病危通知书 → 411
  '31': '209',     // 质控意见 → 209
  '35': '300',     // LEKE心理门诊 → 300
  '41': '406',
  '42': '407',
  '43': '408',
  '44': '409',
  '45': '410',
  '46': '412',
  '59': '207',
  '60': '207',
  '79': '400',
  '80': '402',
  '81': '114',     // 手术记录 → 114 手术记录
  '84': '403',
  '85': '115',     // 麻醉记录 → 115 麻醉记录
  '86': '405',
  '87': '404',
  '78': '400',
  '77': '400',
};

export function resolveRichTemplate(templateId: number): string | undefined {
  const idStr = String(templateId);
  if (richFullTemplates[idStr] && richFullTemplates[idStr] !== '__SPECIAL_KEEP_OLD__') {
    return richFullTemplates[idStr];
  }
  const mapped = TEMPLATE_ID_MAP[idStr];
  if (mapped && richFullTemplates[mapped]) {
    return richFullTemplates[mapped];
  }
  return undefined;
}

// 导出字段分组，供字段面板使用
export const FIELD_GROUPS_EXPORT = [
  {
    group: '患者信息',
    fields: [
      { key: 'patientName', label: '患者姓名' },
      { key: 'gender', label: '性别' },
      { key: 'age', label: '年龄' },
      { key: 'birthDate', label: '出生日期' },
      { key: 'idCard', label: '身份证号' },
      { key: 'phone', label: '联系电话' },
      { key: 'address', label: '家庭住址' },
      { key: 'ethnicity', label: '民族' },
      { key: 'nativePlace', label: '籍贯' },
      { key: 'maritalStatus', label: '婚姻状况' },
      { key: 'occupation', label: '职业' },
      { key: 'education', label: '文化程度' },
    ],
  },
  {
    group: '住院信息',
    fields: [
      { key: 'inpatientNo', label: '住院号' },
      { key: 'department', label: '科室' },
      { key: 'ward', label: '病区' },
      { key: 'bedNo', label: '床号' },
      { key: 'admissionDate', label: '入院日期' },
      { key: 'admissionTime', label: '入院时间' },
      { key: 'dischargeDate', label: '出院日期' },
      { key: 'dischargeTime', label: '出院时间' },
      { key: 'hospitalizationDays', label: '住院天数' },
      { key: 'admissionDiagnosis', label: '入院诊断' },
      { key: 'dischargeDiagnosis', label: '出院诊断' },
    ],
  },
  {
    group: '诊断信息',
    fields: [
      { key: 'preliminaryDiagnosis', label: '初步诊断' },
      { key: 'diagnosis', label: '诊断' },
      { key: 'icdCode', label: 'ICD编码' },
    ],
  },
  {
    group: '医嘱信息',
    fields: [
      { key: 'orderingPhysician', label: '开单医师' },
      { key: 'orderTime', label: '开单时间' },
      { key: 'orderContent', label: '医嘱内容' },
    ],
  },
  {
    group: '其他',
    fields: [
      { key: 'recordDate', label: '记录日期' },
      { key: 'recordTime', label: '记录时间' },
      { key: 'doctorName', label: '医师签名' },
      { key: 'departmentName', label: '科室名称' },
    ],
  },
];
