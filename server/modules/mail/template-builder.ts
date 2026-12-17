/**
 * 邮件模板 HTML 构建器
 * 全新邮件结构：院徽院名头部 → 标题 → 问候 → 科室日期行 → 查看详情链接
 * → 左右信息表 → （文书图片） → 双按钮 → 小字链接 → 重要提示 → 落款
 */

import * as fs from 'fs';
import * as path from 'path';

const HOSPITAL_NAME_CN = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_NAME_EN = "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";

const APP_BASE_URL = process.env.APP_BASE_URL || '';

export function getAppBaseUrl(): string {
  return APP_BASE_URL;
}

export function buildViewUrl(recordId: string): string {
  if (!APP_BASE_URL) return '';
  return `${APP_BASE_URL}/clinic/record/${encodeURIComponent(recordId)}`;
}

export function buildLoginUrl(): string {
  if (!APP_BASE_URL) return '';
  return `${APP_BASE_URL}/clinic`;
}

let emblemDataUri: string | null = null;

function loadEmblemDataUri(): string {
  if (emblemDataUri) return emblemDataUri;
  try {
    const emblemPath = path.join(
      __dirname,
      '../../assets/hospital/hospital-emblem-small.webp',
    );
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
  /** 左侧信息表（标签-值对） */
  leftFields: TemplateField[];
  /** 右侧信息表（标签-值对） */
  rightFields: TemplateField[];
  /** 就诊科室（在科室/日期行展示） */
  department?: string;
  /** 就诊/申请日期（YYYY-MM-DD） */
  visitDate?: string;
  /** 查看完整单据 URL */
  viewUrl: string;
  /** 登录医院系统 URL */
  loginUrl: string;
  /** 发送时间 */
  sendTime: string;
  /** 文书图片 URL（可选，有则内嵌显示） */
  documentImageUrl?: string;
  /** 文书图片下载链接（可选） */
  documentDownloadUrl?: string;
  /** 文书整页图片 base64 data URI（可选，有则替换左右信息表为整页图片） */
  documentImageDataUri?: string;
}

/**
 * 构建单张信息表的 HTML（label-value 行结构）
 */
function buildFieldTable(fields: TemplateField[]): string {
  const rows = fields
    .map(
      (f: TemplateField) => `
    <tr>
      <td style="border: 1px solid #e2e8f0; padding: 10px 14px; background: #f7fafc; width: 40%; color: #4a5568; font-size: 14px; text-align: right; word-break: break-all; word-wrap: break-word;">
        ${escapeHtml(f.label)}
      </td>
      <td style="border: 1px solid #e2e8f0; padding: 10px 14px; color: #1a202c; font-size: 14px; word-break: break-all; word-wrap: break-word;">
        ${escapeHtml(f.value)}
      </td>
    </tr>`,
    )
    .join('');
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; table-layout: fixed; word-break: break-all; word-wrap: break-word;">${rows}</table>`;
}

/**
 * 构建邮件模板 HTML
 */
export function buildEmailTemplateHtml(params: BuildTemplateParams): string {
  const {
    title,
    patientName,
    docName,
    leftFields,
    rightFields,
    department,
    visitDate,
    viewUrl,
    loginUrl,
    sendTime,
    documentImageUrl,
    documentDownloadUrl,
    documentImageDataUri,
  } = params;

  const emblemUri = loadEmblemDataUri();
  const emblemHtml = emblemUri
    ? `<img src="${emblemUri}" alt="院徽" style="width: 56px; height: 56px; vertical-align: middle; margin-right: 12px; object-fit: contain;" />`
    : '';

  // 科室 / 日期行
  const deptDateHtml =
    department || visitDate
      ? `<p style="margin: 0 0 12px 0; color: #4a5568; font-size: 14px;">
          ${department ? `就诊科室：<span style="color: #1a202c; font-weight: 500;">${escapeHtml(department)}</span>` : ''}
          ${department && visitDate ? '&nbsp;&nbsp;|&nbsp;&nbsp;' : ''}
          ${visitDate ? `就诊日期：<span style="color: #1a202c; font-weight: 500;">${escapeHtml(visitDate)}</span>` : ''}
        </p>`
      : '';

  // 左右信息表（table 并排，各约 48%）
  const leftTableHtml = buildFieldTable(leftFields);
  const rightTableHtml = buildFieldTable(rightFields);

  const infoTablesHtml = `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
      <tr>
        <td valign="top" width="48%" style="padding-right: 4%;">
          ${leftTableHtml}
        </td>
        <td valign="top" width="48%">
          ${rightTableHtml}
        </td>
      </tr>
    </table>
  `;

  // 文书整页图片（有则替换信息表，显示整页住院证图片）
  const documentFullImageHtml = documentImageDataUri
    ? `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
      <tr>
        <td style="padding: 8px 0 16px 0;">
          <img src="${documentImageDataUri}" style="display:block;width:100%;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:4px;" alt="住院证" />
          ${documentDownloadUrl ? `
          <p style="margin: 8px 0 0 0; text-align: right;">
            <a href="${escapeHtml(documentDownloadUrl)}" style="color: #2b6cb0; text-decoration: underline; font-size: 13px;">下载文书图片</a>
          </p>` : ''}
        </td>
      </tr>
    </table>
  `
    : infoTablesHtml;

  // 文书图片区域（模板模式：用 {{#if documentImageUrl}} 条件包裹）
  // 当 documentImageDataUri 存在时，整页图片已替代信息表，不再需要此区块
  const documentImageHtml = documentImageDataUri
    ? ''
    : `
    {{#if documentImageUrl}}
    <tr>
      <td style="padding: 16px 30px;">
        <img src="{{documentImageUrl}}" alt="文书图片" style="width: 100%; height: auto; border: 1px solid #e2e8f0; border-radius: 4px; display: block;" />
        {{#if documentDownloadUrl}}
        <p style="margin: 8px 0 0 0; text-align: right;">
          <a href="{{documentDownloadUrl}}" style="color: #2b6cb0; text-decoration: underline; font-size: 13px;">下载文书图片</a>
        </p>
        {{/if}}
      </td>
    </tr>
    {{/if}}
  `;

  // 两个按钮（主按钮 + 次按钮）
  const buttonsHtml = viewUrl
    ? `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 8px 6px;">
          <table cellpadding="0" cellspacing="0" style="border-collapse: separate; border-spacing: 0;">
            <tr>
              <td style="background: #2b6cb0; border-radius: 6px; padding: 0;">
                <a href="${escapeHtml(viewUrl)}" style="display: inline-block; padding: 12px 32px; color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 500;">
                  查看完整单据
                </a>
              </td>
            </tr>
          </table>
        </td>
        <td align="center" style="padding: 8px 6px;">
          <table cellpadding="0" cellspacing="0" style="border-collapse: separate; border-spacing: 0;">
            <tr>
              <td style="background: #e2e8f0; border-radius: 6px; padding: 0;">
                <a href="${escapeHtml(loginUrl)}" style="display: inline-block; padding: 12px 32px; color: #4a5568; text-decoration: none; font-size: 15px; font-weight: 500;">
                  登录医院系统
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `
    : '';

  // 小字链接提示
  const tinyLinkHtml = viewUrl
    ? `
    <p style="margin: 0; font-size: 12px; color: #718096; text-align: center; word-break: break-all;">
      如按钮无法点击，请复制链接到浏览器打开：<a href="${escapeHtml(viewUrl)}" style="color: #2b6cb0; text-decoration: underline;">${escapeHtml(viewUrl)}</a>
    </p>
  `
    : '';

  // 重要提示块
  const importantNoticeHtml = `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
      <tr>
        <td style="background: #fef9e7; border-left: 4px solid #dd6b20; padding: 16px; font-size: 13px; color: #744210; line-height: 1.7;">
          <p style="margin: 0 0 8px 0;">
            <strong>【重要提示】</strong>本邮件内容及附件仅供参考，具体以医院实际出具的纸质文书为准
          </p>
          <p style="margin: 0 0 8px 0;">
            如有疑问，请致电医院咨询电话或前往医院现场核实
          </p>
          <p style="margin: 0;">
            请勿直接回复本邮件，回复内容无法被接收
          </p>
        </td>
      </tr>
    </table>
  `;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin: 0; padding: 0; background: #f7fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: #f7fafc; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); max-width: 100%;" role="presentation">

          <!-- 1. 院徽 + 院名 -->
          <tr>
            <td style="padding: 28px 30px 16px 30px; border-bottom: 1px solid #e2e8f0;">
              <table cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
                <tr>
                  <td valign="middle" style="padding-right: 12px;">
                    ${emblemHtml}
                  </td>
                  <td valign="middle">
                    <div style="font-size: 22px; font-weight: bold; color: #2b6cb0; letter-spacing: 2px; line-height: 1.2;">
                      ${HOSPITAL_NAME_CN}
                    </div>
                    <div style="font-size: 11px; color: #718096; letter-spacing: 1px; margin-top: 4px; font-family: 'Times New Roman', serif; line-height: 1.2;">
                      ${HOSPITAL_NAME_EN}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 2. 标题 -->
          <tr>
            <td style="padding: 24px 30px 8px 30px; text-align: center;">
              <h1 style="margin: 0; font-size: 22px; font-weight: bold; color: #1a202c; line-height: 1.4;">
                【奶龙国奶蛙市第一人民医院】${escapeHtml(title)}
              </h1>
            </td>
          </tr>

          <!-- 3. 问候 -->
          <tr>
            <td style="padding: 16px 30px 8px 30px; color: #2d3748; font-size: 15px; line-height: 1.7;">
              <p style="margin: 0;">
                ${escapeHtml(patientName)} 患者，您好：
              </p>
            </td>
          </tr>

          <!-- 4. 就诊科室 / 就诊日期 -->
          <tr>
            <td style="padding: 8px 30px;">
              ${deptDateHtml}
            </td>
          </tr>

          <!-- 5. 点击查看详情 -->
          ${viewUrl ? `<tr>
            <td style="padding: 8px 30px 16px 30px;">
              <p style="margin: 0; font-size: 14px; color: #4a5568;">
                <a href="${escapeHtml(viewUrl)}" style="color: #2b6cb0; text-decoration: underline; font-weight: 500;">点击查看详情 →</a>
              </p>
            </td>
          </tr>` : ''}

          <!-- 6. 信息表 / 文书整页图片 -->
          <tr>
            <td style="padding: 8px 30px 16px 30px;">
              ${documentFullImageHtml}
            </td>
          </tr>

          <!-- 6.5 文书图片（可选） -->
          ${documentImageHtml}

          <!-- 7. 双按钮 -->
          <tr>
            <td style="padding: 20px 30px 12px 30px;">
              ${buttonsHtml}
            </td>
          </tr>

          <!-- 8. 小字链接 -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              ${tinyLinkHtml}
            </td>
          </tr>

          <!-- 9. 重要提示块 -->
          <tr>
            <td style="padding: 8px 30px 16px 30px;">
              ${importantNoticeHtml}
            </td>
          </tr>

          <!-- 10. 落款 -->
          <tr>
            <td style="padding: 20px 30px 28px 30px; text-align: center; border-top: 1px solid #edf2f7;">
              <p style="margin: 0; font-size: 14px; color: #4a5568; font-weight: 500;">
                ${HOSPITAL_NAME_CN}
              </p>
              <p style="margin: 6px 0 0 0; font-size: 13px; color: #a0aec0;">
                发送时间：${escapeHtml(sendTime)}
              </p>
              <p style="margin: 8px 0 0 0; font-size: 12px; color: #cbd5e0;">
                本邮件由系统自动发送，请勿直接回复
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

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
