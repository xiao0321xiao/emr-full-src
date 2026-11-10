/**
 * 邮件模板 HTML 骨架构建器
 * 所有模板共用同一套骨架，只有三处替换：标题、正文一句、字段表
 */

import * as fs from 'fs';
import * as path from 'path';

const HOSPITAL_NAME_CN = '奶龙国第一人民医院';
const HOSPITAL_NAME_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

let emblemDataUri: string | null = null;

function loadEmblemDataUri(): string {
  if (emblemDataUri) return emblemDataUri;
  try {
    const emblemPath = path.join(__dirname, '../../assets/hospital/hospital-emblem.webp');
    const buffer = fs.readFileSync(emblemPath);
    const base64 = buffer.toString('base64');
    emblemDataUri = `data:image/webp;base64,${base64}`;
  } catch {
    emblemDataUri = '';
  }
  return emblemDataUri;
}

export interface TemplateField {
  label: string;
  value: string;
}

export interface BuildTemplateParams {
  /** 文书标题 */
  title: string;
  /** 患者姓名 */
  patientName: string;
  /** 文书名称 */
  docName: string;
  /** 字段表 */
  fields: TemplateField[];
  /** 查看单据的完整链接（可选） */
  viewUrl?: string;
  /** 发送时间（YYYY-MM-DD HH:mm） */
  sendTime: string;
}

/**
 * 构建邮件模板 HTML（共用骨架）
 */
export function buildEmailTemplateHtml(params: BuildTemplateParams): string {
  const { title, patientName, docName, fields, viewUrl, sendTime } = params;

  const emblemUri = loadEmblemDataUri();
  const emblemHtml = emblemUri
    ? `<img src="${emblemUri}" alt="院徽" style="width: 56px; height: 56px; vertical-align: middle; margin-right: 12px; object-fit: contain;" />`
    : '';

  const fieldRows = fields.map((f: TemplateField) => `
    <tr>
      <td style="border: 1px solid #e2e8f0; padding: 10px 14px; background: #f7fafc; width: 35%; color: #4a5568; font-size: 14px;">
        ${escapeHtml(f.label)}
      </td>
      <td style="border: 1px solid #e2e8f0; padding: 10px 14px; color: #1a202c; font-size: 14px;">
        ${escapeHtml(f.value)}
      </td>
    </tr>
  `).join('');

  const buttonHtml = viewUrl ? `
    <div style="text-align: center; margin: 28px 0;">
      <a href="${viewUrl}" style="display: inline-block; padding: 12px 36px; background: #2b6cb0; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 15px; font-weight: 500;">
        查看完整单据
      </a>
    </div>
  ` : '';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin: 0; padding: 0; background: #f7fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: #f7fafc; padding: 30px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08);">
          <!-- 院徽 + 院名 -->
          <tr>
            <td style="padding: 28px 30px 16px 30px; text-align: center; border-bottom: 1px solid #e2e8f0;">
              <div style="text-align: center;">
                ${emblemHtml}
                <div style="margin-top: 8px;">
                  <div style="font-size: 22px; font-weight: bold; color: #2b6cb0; letter-spacing: 3px;">
                    ${HOSPITAL_NAME_CN}
                  </div>
                  <div style="font-size: 12px; color: #718096; letter-spacing: 1.5px; margin-top: 4px; font-family: 'Times New Roman', serif;">
                    ${HOSPITAL_NAME_EN}
                  </div>
                </div>
              </div>
            </td>
          </tr>

          <!-- 文书标题 -->
          <tr>
            <td style="padding: 24px 30px 8px 30px; text-align: center;">
              <h1 style="margin: 0; font-size: 22px; font-weight: bold; color: #1a202c;">
                ${escapeHtml(title)}
              </h1>
            </td>
          </tr>

          <!-- 正文 -->
          <tr>
            <td style="padding: 16px 30px; color: #2d3748; font-size: 15px; line-height: 1.7;">
              <p style="margin: 0 0 12px 0;">
                ${escapeHtml(patientName)} 患者，您好：
              </p>
              <p style="margin: 0 0 16px 0; text-indent: 2em;">
                您的<span style="color: #2b6cb0; font-weight: 500;">${escapeHtml(docName)}</span>已生成。
              </p>
            </td>
          </tr>

          <!-- 字段表 -->
          <tr>
            <td style="padding: 8px 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
                ${fieldRows}
              </table>
            </td>
          </tr>

          <!-- 查看按钮 -->
          <tr>
            <td>
              ${buttonHtml}
            </td>
          </tr>

          <!-- 底部 -->
          <tr>
            <td style="padding: 20px 30px 28px 30px; text-align: center; border-top: 1px solid #edf2f7;">
              <p style="margin: 0; font-size: 13px; color: #a0aec0;">
                发送时间：${escapeHtml(sendTime)}
              </p>
              <p style="margin: 8px 0 0 0; font-size: 12px; color: #cbd5e0;">
                此邮件由系统自动发送，请勿直接回复
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
