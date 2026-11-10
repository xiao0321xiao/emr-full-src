/**
 * 邮件模板 HTML 骨架构建器
 * 所有模板共用同一套骨架，只有三处替换：标题、正文一句、字段表
 */

const HOSPITAL_NAME_CN = '乃龙国第一人民医院';
const HOSPITAL_NAME_EN = 'NAILONGGUO FIRST PEOPLE\'S HOSPITAL';

// 内联 SVG 院徽（医疗十字风格），base64
const EMBLEM_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="64" height="64">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#2b6cb0;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#2c5282;stop-opacity:1" />
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="56" fill="url(#g)" stroke="#ffffff" stroke-width="3"/>
  <path d="M60 28 L60 92 M28 60 L92 60" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
  <text x="60" y="108" text-anchor="middle" font-family="serif" font-size="12" fill="#2b6cb0" font-weight="bold">+</text>
</svg>
`.trim();

function svgToDataUri(svg: string): string {
  const base64 = Buffer.from(svg, 'utf-8').toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
}

const EMBLEM_DATA_URI = svgToDataUri(EMBLEM_SVG);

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
              <img src="${EMBLEM_DATA_URI}" alt="院徽" style="width: 56px; height: 56px; vertical-align: middle; margin-right: 12px;" />
              <div style="display: inline-block; vertical-align: middle; text-align: left;">
                <div style="font-size: 20px; font-weight: bold; color: #2b6cb0; letter-spacing: 2px;">
                  ${HOSPITAL_NAME_CN}
                </div>
                <div style="font-size: 11px; color: #718096; letter-spacing: 1px; margin-top: 2px; font-family: 'Times New Roman', serif;">
                  ${HOSPITAL_NAME_EN}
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
