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
  weather?: { temp: string; desc: string; icon: string };
  subtitle?: string;
  attachments?: Array<{ name: string; size: string; url?: string }>;
  stats?: Array<{ label: string; value: string; color: string }>;
  bottomButtonText?: string;
  bottomButtonUrl?: string;
  hospitalCnName?: string;
  hospitalEnName?: string;
}

import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';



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
    weather,
    subtitle,
    attachments,
    stats,
    bottomButtonText,
    bottomButtonUrl,
    hospitalCnName,
    hospitalEnName,
  } = data;

  const cnName = hospitalCnName || HOSPITAL_CN_NAME;
  const enName = hospitalEnName || HOSPITAL_EN_NAME;
  const footerNoteText = footerNote || '本邮件由系统自动发送，请勿直接回复。';

  // 正文段落
  const paragraphsHtml = bodyParagraphs
    .map(
      (p: string) =>
        `<p style="margin: 0 0 14px 0; line-height: 1.8; color: #374151; font-size: 15px;">${p}</p>`,
    )
    .join('');

  // 信息行 — 卡片式，左侧彩色 accent 条
  const infoRowsHtml = infoRows
    .map(
      (row: { label: string; value: string }) => `
        <tr>
          <td style="padding: 0;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background: #f7fafc; border-radius: 8px; overflow: hidden; border-left: 3px solid #2b6cb0;">
              <tr>
                <td style="padding: 12px 18px; color: #6b7280; font-size: 14px; width: 150px; white-space: nowrap; font-weight: 500; vertical-align: middle;">${row.label}</td>
                <td style="padding: 12px 18px; color: #1f2937; font-size: 14px; font-weight: 600; text-align: right; vertical-align: middle;">${row.value}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td height="8"></td></tr>
      `,
    )
    .join('');

  // 天气卡片（放在问候栏右侧）
  const weatherTd = weather
    ? `<td align="right" style="vertical-align: middle;">
         <table cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 10px; padding: 8px 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.06);">
           <tr>
             <td style="font-size: 22px; padding-right: 10px; vertical-align: middle; line-height: 1;">${weather.icon}</td>
             <td style="vertical-align: middle;">
               <div style="font-size: 16px; font-weight: 700; color: #1f2937; line-height: 1.2;">${weather.temp}</div>
               <div style="font-size: 12px; color: #718096; line-height: 1.2; margin-top: 3px;">${weather.desc}</div>
             </td>
           </tr>
         </table>
       </td>`
    : '';

  // Section 5: 通知横幅（蓝底渐变）
  const actionBannerRow = actionText
    ? `<tr>
         <td style="padding: 4px 40px 0 40px;">
           <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #2b6cb0 0%, #2c5282 100%); border-radius: 10px; overflow: hidden;">
             <tr>
               <td style="padding: 18px 24px; vertical-align: middle;">
                 <table width="100%" cellpadding="0" cellspacing="0">
                   <tr>
                     <td style="vertical-align: middle;">
                       <div style="font-size: 15px; color: #ffffff; font-weight: 600; line-height: 1.5;">
                         <span style="margin-right: 8px; font-size: 18px;">📢</span>${actionText}
                       </div>
                     </td>
                     ${actionUrl
                       ? `<td align="right" style="vertical-align: middle; white-space: nowrap; padding-left: 16px;">
                            <a href="${actionUrl}" style="display: inline-block; background: #ffffff; color: #2b6cb0; text-decoration: none; padding: 8px 22px; border-radius: 20px; font-size: 13px; font-weight: 700;">查看详情</a>
                          </td>`
                       : ''}
                   </tr>
                 </table>
               </td>
             </tr>
           </table>
         </td>
       </tr>`
    : '';

  // Section 6: 附件区
  const attachmentsRow =
    attachments && attachments.length > 0
      ? `<tr>
           <td style="padding: 20px 40px 0 40px;">
             <div style="font-size: 16px; font-weight: 700; color: #1f2937; margin-bottom: 12px;">📎 附件下载</div>
             <table width="100%" cellpadding="0" cellspacing="0">
               ${attachments
                 .map(
                   (att: { name: string; size: string; url?: string }) => `
                     <tr>
                       <td style="padding: 0; background: #f7fafc; border-radius: 8px;">
                         <table width="100%" cellpadding="0" cellspacing="0">
                           <tr>
                             <td style="padding: 12px 14px; font-size: 20px; vertical-align: middle; line-height: 1;">📄</td>
                             <td style="padding: 12px 0; vertical-align: middle;">
                               <div style="font-size: 14px; font-weight: 600; color: #1f2937; line-height: 1.3;">${att.name}</div>
                               <div style="font-size: 12px; color: #a0aec0; margin-top: 3px;">${att.size}</div>
                             </td>
                             ${att.url
                               ? `<td style="padding: 12px 16px; vertical-align: middle; white-space: nowrap;">
                                    <a href="${att.url}" style="display: inline-block; background: #2b6cb0; color: #ffffff; text-decoration: none; padding: 6px 18px; border-radius: 16px; font-size: 12px; font-weight: 600;">下载</a>
                                  </td>`
                               : ''}
                           </tr>
                         </table>
                       </td>
                     </tr>
                     <tr><td height="8"></td></tr>
                   `,
                 )
                 .join('')}
             </table>
           </td>
         </tr>`
      : '';

  // Section 7: 统计卡片
  const statsRow =
    stats && stats.length > 0
      ? `<tr>
           <td style="padding: 20px 40px 0 40px;">
             <table width="100%" cellpadding="0" cellspacing="0">
               <tr>
                 ${stats
                   .map(
                     (s: { label: string; value: string; color: string }, idx: number) =>
                       `${idx > 0 ? '<td width="12"></td>' : ''}
                        <td style="vertical-align: top;">
                          <table width="100%" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 10px; box-shadow: 0 1px 4px rgba(0,0,0,0.07); overflow: hidden;">
                            <tr><td style="height: 4px; background: ${s.color}; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                            <tr><td style="padding: 16px 12px; text-align: center;">
                              <div style="font-size: 26px; font-weight: 800; color: ${s.color}; line-height: 1.2;">${s.value}</div>
                              <div style="font-size: 13px; color: #718096; margin-top: 6px; font-weight: 500;">${s.label}</div>
                            </td></tr>
                          </table>
                        </td>`,
                   )
                   .join('')}
               </tr>
             </table>
           </td>
         </tr>`
      : '';

  // 底部右侧操作按钮
  const bottomButtonTd =
    bottomButtonText && bottomButtonUrl
      ? `<td align="right" style="vertical-align: middle;">
           <a href="${bottomButtonUrl}" style="display: inline-block; background: linear-gradient(135deg, #2b6cb0 0%, #38a169 100%); color: #ffffff; text-decoration: none; padding: 10px 30px; border-radius: 24px; font-size: 14px; font-weight: 700; box-shadow: 0 2px 8px rgba(43, 108, 176, 0.3);">${bottomButtonText}</a>
         </td>`
      : '';

  return `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f0f4f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0f4f8; padding: 32px 0;">
        <tr>
          <td align="center">
            <table width="800" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); overflow: hidden;">

              <!-- ===== Section 1: 顶部医院名区（蓝条） ===== -->
              <tr>
                <td style="background: linear-gradient(135deg, #2b6cb0 0%, #2c5282 100%); padding: 20px 32px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="vertical-align: middle;">
                        <table cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="vertical-align: middle; padding-right: 14px;">
                              <!-- 院徽：红色圆形 + 白色"医"字 -->
                              <div style="width: 44px; height: 44px; border-radius: 50%; background: #c53030; color: #ffffff; font-size: 22px; font-weight: bold; text-align: center; line-height: 44px; font-family: SimSun, '宋体', 'Songti SC', serif;">医</div>
                            </td>
                            <td style="vertical-align: middle;">
                              <div style="color: #ffffff; font-size: 20px; font-weight: 700; line-height: 1.2;">${cnName}</div>
                              <div style="color: rgba(255,255,255,0.6); font-size: 12px; letter-spacing: 0.5px; margin-top: 4px; font-family: 'Courier New', Courier, monospace;">${enName}</div>
                            </td>
                          </tr>
                        </table>
                      </td>
                      <td align="right" style="vertical-align: middle;">
                        <!-- 装饰性医院建筑剪影（纯 CSS table 绘制） -->
                        <table cellpadding="0" cellspacing="0" align="right" style="opacity: 0.18;">
                          <tr>
                            <td width="14"></td>
                            <td width="22" align="center" style="color: #ffffff; font-size: 14px; font-weight: bold; line-height: 1; padding-bottom: 2px;">+</td>
                            <td width="14"></td>
                          </tr>
                          <tr valign="bottom">
                            <td width="14" height="24" style="background: #ffffff; border-radius: 2px 2px 0 0;"></td>
                            <td width="4"></td>
                            <td width="22" height="44" style="background: #ffffff; border-radius: 2px 2px 0 0;"></td>
                            <td width="4"></td>
                            <td width="14" height="30" style="background: #ffffff; border-radius: 2px 2px 0 0;"></td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- ===== Section 2: 问候与天气条 ===== -->
              <tr>
                <td style="background-color: #f7fafc; padding: 16px 32px; border-bottom: 1px solid #e2e8f0;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="vertical-align: middle; color: #4a5568; font-size: 15px; font-weight: 500;">
                        ${greeting}
                      </td>
                      ${weatherTd}
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- ===== Section 3: 标题区 ===== -->
              <tr>
                <td style="padding: 30px 40px 16px 40px; background: #ffffff;">
                  <h1 style="margin: 0; font-size: 22px; color: #1e3a5f; text-align: center; font-weight: 700; line-height: 1.4;">${title}</h1>
                  ${subtitle ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #718096; text-align: center;">${subtitle}</p>` : ''}
                </td>
              </tr>

              <!-- ===== Section 4: 正文相关板块 ===== -->
              <tr>
                <td style="padding: 8px 40px 20px 40px; background: #ffffff;">
                  <!-- 称谓 -->
                  <p style="margin: 0 0 16px 0; color: #1f2937; font-size: 16px; font-weight: 600;">${patientName}您好！</p>
                  <!-- 正文段落 -->
                  ${paragraphsHtml}
                  <!-- 信息表（卡片式） -->
                  ${infoRows.length > 0
                    ? `<table width="100%" cellpadding="0" cellspacing="0" style="margin: 16px 0 8px 0;">
                         ${infoRowsHtml}
                       </table>`
                    : ''}
                  <!-- 行动提示（兼容 buildExamRequestEmail 字符串替换） -->
                  <!-- 行动提示 -->
                </td>
              </tr>

              <!-- ===== Section 5: 通知横幅 ===== -->
              ${actionBannerRow}

              <!-- ===== Section 6: 附件区 ===== -->
              ${attachmentsRow}

              <!-- ===== Section 7: 统计/进度卡片区 ===== -->
              ${statsRow}

              <!-- ===== Section 8: 底部说明与操作按钮 ===== -->
              <tr>
                <td style="padding: 24px 40px 20px 40px; background: #ffffff;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="vertical-align: middle; color: #4a5568;">
                        <p style="margin: 0 0 4px 0; font-size: 15px; font-weight: 600;">${cnName}</p>
                        ${sendTime ? `<p style="margin: 0; font-size: 13px; color: #a0aec0;">${sendTime}</p>` : ''}
                      </td>
                      ${bottomButtonTd}
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- 底部版权/免责声明条 -->
              <tr>
                <td style="padding: 16px 40px; background: #f7fafc; border-top: 1px solid #e2e8f0;">
                  <p style="margin: 0; font-size: 12px; color: #a0aec0; text-align: center; line-height: 1.6;">${footerNoteText}</p>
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
  const subject = `【${HOSPITAL_CN_NAME}】住院证已开具通知`;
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
  const subject = `【${HOSPITAL_CN_NAME}】检查申请单已开具通知`;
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
  return `【${HOSPITAL_CN_NAME}】${patientName} - ${docName}`;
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

export interface ExamRequestPdfItem {
  name: string;
  category: string;
  quantity?: string | number;
  /** @deprecated 已弃用，新布局不再显示价格 */
  price?: number;
  /** @deprecated 已弃用，新布局不再显示标本 */
  specimen?: string;
}

export interface ExamRequestPdfData {
  requestNo: string;
  patientName: string;
  gender?: string;
  age?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  patientNo?: string;
  doctorName: string;
  items: ExamRequestPdfItem[];
  /** @deprecated 已弃用，新布局不再显示合计金额 */
  totalPrice: number;
  /** @deprecated 已弃用，改用 createdAt */
  issueDate: string;
  createdAt?: string;
  clinicalIndication?: string;
  hospitalName?: string;
}

const getPatientNoLabel = (patientNo?: string): string => {
  if (!patientNo) return '病案号';
  if (patientNo.startsWith('MZ')) return '门诊号';
  if (patientNo.startsWith('ZY')) return '住院号';
  return '病案号';
};

const formatPdfDate = (dateStr?: string): string => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
};

export function buildExamRequestPdfHtml(data: ExamRequestPdfData): string {
  const hospital = data.hospitalName || HOSPITAL_CN_NAME;
  const patientNoLabel = getPatientNoLabel(data.patientNo);
  const applyTime = data.createdAt
    ? formatPdfDate(data.createdAt)
    : (data.issueDate || '—');

  const itemsHtml = data.items.map((item, idx) => `
    <tr>
      <td style="border:1px solid #000;padding:6px 8px;text-align:center;font-size:14px;vertical-align:middle;">${idx + 1}</td>
      <td style="border:1px solid #000;padding:6px 8px;font-size:14px;vertical-align:middle;word-break:break-word;">${item.name}</td>
      <td style="border:1px solid #000;padding:6px 8px;font-size:14px;vertical-align:middle;word-break:break-word;">${item.category || ''}</td>
      <td style="border:1px solid #000;padding:6px 8px;text-align:center;font-size:14px;vertical-align:middle;">${item.quantity !== undefined ? item.quantity : '1次'}</td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    margin: 0;
    padding: 0;
    background: #eee;
  }
  .a4-page {
    width: 210mm;
    min-height: 297mm;
    padding: 20mm;
    box-sizing: border-box;
    background: #fff;
    font-family: SimSun, 'Songti SC', serif;
    font-size: 14px;
    line-height: 1.7;
    color: #000;
    margin: 0 auto;
  }
  /* 页眉 */
  .doc-header {
    margin-bottom: 12px;
  }
  .header-main {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .emblem {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: #c53030;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    font-weight: bold;
    flex-shrink: 0;
    font-family: SimSun, serif;
  }
  .hospital-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
  }
  .hospital-cn {
    font-size: 24px;
    font-weight: bold;
    letter-spacing: 2px;
    color: #000;
    line-height: 1.25;
    font-family: SimSun, '宋体', 'Songti SC', serif;
    white-space: nowrap;
  }
  .hospital-en {
    font-size: 13px;
    font-weight: normal;
    color: #000;
    line-height: 1.25;
    margin-top: 3px;
    font-family: 'Times New Roman', Times, SimSun, serif;
    white-space: nowrap;
    letter-spacing: 0.5px;
  }
  .doc-title {
    text-align: center;
    margin-top: 8px;
    margin-bottom: 6px;
  }
  .doc-title-text {
    font-size: 20px;
    font-weight: bold;
    letter-spacing: 0.15em;
    color: #000;
    line-height: 1.3;
    font-family: SimSun, '宋体', 'Songti SC', serif;
  }
  .divider {
    border-bottom: 2px solid #000;
    margin-bottom: 10px;
    margin-top: 6px;
  }
  .request-no-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-family: SimSun, '宋体', serif;
    color: #000;
    white-space: nowrap;
    margin-bottom: 4px;
  }
  .request-no-row .mono {
    font-family: monospace;
  }
  .request-no-row-en {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 10.5px;
    font-family: 'Palatino', 'Book Antiqua', Georgia, serif;
    font-style: italic;
    color: #000;
    margin-top: 2px;
    white-space: nowrap;
    margin-bottom: 16px;
  }
  .request-no-row-en .mono {
    font-family: monospace;
    font-style: normal;
  }
  /* 患者信息表 */
  .patient-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-bottom: 16px;
    font-size: 14px;
    color: #000;
  }
  .patient-table th,
  .patient-table td {
    border: 1px solid #000;
    padding: 6px 8px;
    vertical-align: middle;
    word-break: break-word;
  }
  .patient-table th {
    background: #f7fafc;
    font-weight: bold;
    white-space: nowrap;
    text-align: right;
    padding-right: 8px;
  }
  /* 段标题 */
  .section-label {
    font-weight: bold;
    margin-bottom: 6px;
    font-size: 14px;
    color: #000;
  }
  .section-block {
    margin-bottom: 16px;
    color: #000;
  }
  .clinical-box {
    border: 1px solid #1a202c;
    min-height: 48px;
    padding: 6px 8px;
    white-space: pre-wrap;
    font-size: 14px;
    color: #000;
    line-height: 1.5;
  }
  /* 检查项目表 */
  .items-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 14px;
    color: #000;
  }
  .items-table thead tr {
    background-color: #f7fafc;
  }
  .items-table th {
    border: 1px solid #000;
    padding: 6px 8px;
    font-weight: bold;
    vertical-align: middle;
    white-space: nowrap;
  }
  .items-table th.item-no,
  .items-table td.item-no { text-align: center; }
  .items-table th.item-name,
  .items-table td.item-name { text-align: left; }
  .items-table th.item-cat,
  .items-table td.item-cat { text-align: left; }
  .items-table th.item-qty,
  .items-table td.item-qty { text-align: center; }
  /* 申请信息 */
  .apply-info {
    display: flex;
    justify-content: space-between;
    margin-bottom: 24px;
    font-size: 14px;
    color: #000;
  }
  .apply-info .value {
    font-weight: bold;
    color: #000;
  }
  /* 底部注意事项 */
  .notes-box {
    margin-top: 32px;
    padding: 10px 12px;
    border: 1px dashed #999;
    font-size: 12px;
    color: #555;
    line-height: 1.8;
  }
  .notes-title {
    font-weight: bold;
    margin-bottom: 4px;
    color: #555;
  }
</style>
</head>
<body>
  <div class="a4-page">
    <!-- 页眉 -->
    <div class="doc-header">
      <div class="header-main">
        <div class="emblem">医</div>
        <div class="hospital-block">
          <div class="hospital-cn">${hospital}</div>
          <div class="hospital-en">${HOSPITAL_EN_NAME}</div>
        </div>
      </div>
      <div class="doc-title">
        <span class="doc-title-text">检查申请单</span>
      </div>
      <div class="divider"></div>
      <div class="request-no-row">
        <div>申请单号：<span class="mono">${data.requestNo}</span></div>
        <div></div>
      </div>
      <div class="request-no-row-en">
        <div>Request No.: <span class="mono">${data.requestNo}</span></div>
        <div></div>
      </div>
    </div>

    <!-- 患者信息表格 -->
    <table class="patient-table">
      <colgroup>
        <col style="width:9%;">
        <col style="width:24%;">
        <col style="width:9%;">
        <col style="width:14%;">
        <col style="width:9%;">
        <col style="width:35%;">
      </colgroup>
      <tbody>
        <tr>
          <th style="width:9%;">姓名</th>
          <td style="width:24%;">${data.patientName || ''}</td>
          <th style="width:9%;">性别</th>
          <td style="width:14%;">${data.gender || ''}</td>
          <th style="width:9%;">年龄</th>
          <td style="width:35%;">${data.age || ''}</td>
        </tr>
        <tr>
          <th>科室</th>
          <td>${data.department || ''}</td>
          <th>病区</th>
          <td>${data.ward || ''}</td>
          <th>床号</th>
          <td>${data.bedNo || ''}</td>
        </tr>
        <tr>
          <th>${patientNoLabel}</th>
          <td style="font-family:monospace;" colspan="2">${data.patientNo || ''}</td>
          <th>申请时间</th>
          <td colspan="2">${applyTime}</td>
        </tr>
      </tbody>
    </table>

    <!-- 临床诊断 -->
    <div class="section-block">
      <div class="section-label">临床诊断：</div>
      <div class="clinical-box">${data.clinicalIndication || '—'}</div>
    </div>

    <!-- 检查项目表格 -->
    <div class="section-block">
      <div class="section-label">检查项目：</div>
      <table class="items-table">
        <colgroup>
          <col style="width:8%;">
          <col style="width:44%;">
          <col style="width:28%;">
          <col style="width:20%;">
        </colgroup>
        <thead>
          <tr>
            <th class="item-no" style="width:8%;">序号</th>
            <th class="item-name" style="width:44%;">项目名称</th>
            <th class="item-cat" style="width:28%;">检查类别</th>
            <th class="item-qty" style="width:20%;">数量</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>

    <!-- 申请信息 -->
    <div class="apply-info">
      <div>申请医生：<span class="value">${data.doctorName || '—'}</span></div>
      <div>申请科室：<span class="value">${data.department || '—'}</span></div>
    </div>

    <!-- 底部备注 / 注意事项 -->
    <div class="notes-box">
      <div class="notes-title">备注 / 注意事项：</div>
      <div>1. 本申请单经医生签字后生效。</div>
      <div>2. 请患者携带申请单前往相应检查科室登记。</div>
      <div>3. 检查前请仔细阅读各检查项目的注意事项说明。</div>
      <div>4. 如有疑问请咨询开单医生或检查科室。</div>
    </div>
  </div>
</body>
</html>
  `;
}
