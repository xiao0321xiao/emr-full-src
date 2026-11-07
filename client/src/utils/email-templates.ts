export interface EmailLetterData {
  patientName: string;
  title: string;
  greeting: string;
  bodyParagraphs: string[];
  infoRows: Array<{ label: string; value: string }>;
  actionText?: string;
  actionUrl?: string;
  footerNote?: string;
  sendTime?: string;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_NAME_EN = 'NAILONGGUO FIRST PEOPLE\'S HOSPITAL';

export function buildEmailLetterHtml(data: EmailLetterData): string {
  const {
    patientName,
    title,
    greeting,
    bodyParagraphs,
    infoRows,
    actionText,
    actionUrl,
    footerNote,
    sendTime,
  } = data;

  const paragraphsHtml = bodyParagraphs
    .map((p) => `<p style="margin: 0 0 16px 0; line-height: 1.8; color: #374151; font-size: 15px;">${p}</p>`)
    .join('');

  const infoRowsHtml = infoRows
    .map(
      (row) => `
        <tr>
          <td style="padding: 10px 16px; background-color: #f9fafb; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; width: 140px; white-space: nowrap;">${row.label}</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #1f2937; font-size: 14px; font-weight: 500;">${row.value}</td>
        </tr>
      `,
    )
    .join('');

  const actionHtml = actionText
    ? `
        <div style="margin: 24px 0; padding: 16px 20px; background-color: #eff6ff; border-left: 4px solid #2b6cb0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; color: #1e40af; font-size: 14px; font-weight: 500;">
            ${actionUrl
              ? `<a href="${actionUrl}" style="color: #2b6cb0; text-decoration: underline;">${actionText}</a>`
              : actionText}
          </p>
        </div>
      `
    : '';

  const footerNoteText = footerNote || '本邮件由系统自动发送，请勿直接回复。';

  return `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 24px 0;">
        <tr>
          <td align="center">
            <table width="680" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); overflow: hidden;">
              <!-- 品牌条 -->
              <tr>
                <td style="background: linear-gradient(135deg, #2b6cb0 0%, #2c5282 100%); padding: 20px 32px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td>
                        <div style="color: #ffffff; font-size: 18px; font-weight: 600; margin: 0;">${HOSPITAL_NAME}</div>
                        <div style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 1px; margin-top: 2px;">${HOSPITAL_NAME_EN}</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <!-- 正文 -->
              <tr>
                <td style="padding: 32px 40px 24px 40px;">
                  <!-- 标题 -->
                  <h1 style="margin: 0 0 24px 0; font-size: 20px; color: #1f2937; text-align: center; font-weight: 600;">${title}</h1>
                  <!-- 称谓 -->
                  <p style="margin: 0 0 16px 0; color: #1f2937; font-size: 16px; font-weight: 500;">${patientName}您好！</p>
                  <!-- 正文段落 -->
                  ${paragraphsHtml}
                  <!-- 信息表 -->
                  ${infoRows.length > 0 ? `
                  <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden; margin: 20px 0;">
                    ${infoRowsHtml}
                  </table>
                  ` : ''}
                  <!-- 行动提示 -->
                  ${actionHtml}
                  <!-- 落款 -->
                  <div style="margin-top: 32px; text-align: right; color: #4b5563;">
                    <p style="margin: 0 0 4px 0; font-size: 15px; font-weight: 500;">${HOSPITAL_NAME}</p>
                    ${sendTime ? `<p style="margin: 0; font-size: 13px; color: #9ca3af;">${sendTime}</p>` : ''}
                  </div>
                </td>
              </tr>
              <!-- 页脚 -->
              <tr>
                <td style="padding: 16px 40px 24px 40px; border-top: 1px solid #f3f4f6;">
                  <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">${footerNoteText}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

export interface AdmissionCertEmailData {
  patientName: string;
  inpatientNo: string;
  department: string;
  ward: string;
  bedNo: string;
  deposit: string;
  doctorName: string;
  issueTime: string;
  admissionDate?: string;
}

export function buildAdmissionCertEmail(data: AdmissionCertEmailData): {
  subject: string;
  html: string;
} {
  const subject = '【奶龙国第一人民医院】住院证已开具通知';
  const now = new Date().toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const infoRows: Array<{ label: string; value: string }> = [];
  if (data.inpatientNo) infoRows.push({ label: '住院证号', value: data.inpatientNo });
  if (data.department) infoRows.push({ label: '科室', value: data.department });
  if (data.ward) infoRows.push({ label: '病区', value: data.ward });
  if (data.bedNo) infoRows.push({ label: '床号', value: data.bedNo });
  if (data.deposit) infoRows.push({ label: '预交押金', value: data.deposit });
  if (data.doctorName) infoRows.push({ label: '开具医师', value: data.doctorName });
  if (data.issueTime) infoRows.push({ label: '开具时间', value: data.issueTime });
  if (data.admissionDate) infoRows.push({ label: '入院日期', value: data.admissionDate });

  const html = buildEmailLetterHtml({
    patientName: data.patientName,
    title: subject,
    greeting: `${data.patientName}您好！`,
    bodyParagraphs: [
      '医生已为您开具《住院证》，请携带本通知与住院证按时到院办理入院手续。',
      '入院时请携带身份证、医保卡及既往病历资料。如有疑问请致电我院导诊台。',
    ],
    infoRows,
    actionText: '请按时到院办理入院手续，如有特殊情况请提前与病区联系。',
    sendTime: now,
  });

  return { subject, html };
}

export interface ExamRequestEmailItem {
  examName: string;
  examDept: string;
  appointmentTime?: string;
  notes?: string;
}

export interface ExamRequestEmailData {
  patientName: string;
  examItems: ExamRequestEmailItem[];
  doctorName: string;
  issueTime: string;
  requestNo?: string;
}

export function buildExamRequestEmail(data: ExamRequestEmailData): {
  subject: string;
  html: string;
} {
  const subject = '【奶龙国第一人民医院】检查申请单已开具通知';
  const now = new Date().toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const itemsHtml = data.examItems
    .map(
      (item, idx) => `
        <div style="padding: 12px 16px; background-color: #f9fafb; border-radius: 6px; margin-bottom: 8px;">
          <div style="font-weight: 600; color: #1f2937; margin-bottom: 6px; font-size: 15px;">${idx + 1}. ${item.examName}</div>
          <div style="font-size: 13px; color: #6b7280; margin-bottom: 4px;">
            检查科室：<span style="color: #374151;">${item.examDept || '-'}</span>
          </div>
          ${item.appointmentTime
            ? `<div style="font-size: 13px; color: #6b7280; margin-bottom: 4px;">预约时间：<span style="color: #d97706; font-weight: 500;">${item.appointmentTime}</span></div>`
            : ''}
          ${item.notes
            ? `<div style="font-size: 13px; color: #6b7280;">注意事项：<span style="color: #dc2626;">${item.notes}</span></div>`
            : ''}
        </div>
      `,
    )
    .join('');

  const bodyParagraphs = [
    `医生已为您开具 ${data.examItems.length} 项检查申请，请根据检查项目的预约时间和注意事项按时到相关科室检查。`,
  ];

  const infoRows: Array<{ label: string; value: string }> = [];
  if (data.requestNo) infoRows.push({ label: '申请单号', value: data.requestNo });
  if (data.doctorName) infoRows.push({ label: '开具医师', value: data.doctorName });
  if (data.issueTime) infoRows.push({ label: '开具时间', value: data.issueTime });

  const html = buildEmailLetterHtml({
    patientName: data.patientName,
    title: subject,
    greeting: `${data.patientName}您好！`,
    bodyParagraphs,
    infoRows,
  });

  let finalHtml = html;
  if (data.examItems.length > 0) {
    const sectionTitle = `<h3 style="margin: 20px 0 12px 0; font-size: 16px; color: #1f2937; font-weight: 600;">检查项目明细</h3>`;
    finalHtml = html.replace('<!-- 行动提示 -->', `${sectionTitle}${itemsHtml}\n                  <!-- 行动提示 -->`);
  }

  const actionText = '检查前请仔细阅读各项检查的注意事项，按时到达检查科室；如需取消或改期请提前联系。';
  if (finalHtml.includes('<!-- 行动提示 -->')) {
    const actionBlock = `
        <div style="margin: 24px 0; padding: 16px 20px; background-color: #eff6ff; border-left: 4px solid #2b6cb0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; color: #1e40af; font-size: 14px; font-weight: 500;">${actionText}</p>
        </div>
    `;
    finalHtml = finalHtml.replace('<!-- 行动提示 -->', actionBlock);
  }

  return { subject, html: finalHtml };
}

export function buildEmailSubject(docName: string, patientName: string): string {
  return `【奶龙国第一人民医院】${patientName} - ${docName}`;
}

export function formatSendTime(date?: Date): string {
  const d = date || new Date();
  return d.toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
