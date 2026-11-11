import { execFile } from 'child_process';
import * as fs from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { Logger } from '@nestjs/common';

export interface GenerateDocumentImageParams {
  docType: string;
  recordNo: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  doctorName: string;
  date: string;
  diagnosis?: string;
  visitDate?: string;
  address?: string;
  phone?: string;
  stampEnabled?: boolean;
}

const DOC_NAME_MAP: Record<string, string> = {
  inpatient_cert: '住院证',
  outpatient_emr: '门诊病历',
  discharge_summary: '出院小结',
  exam_request: '检查申请单',
  lab_request: '检验申请单',
  consultation: '会诊单',
  scale_report: '量表报告',
  critical_value: '危急值提醒',
};

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadEmblemBase64(): string {
  try {
    const emblemPath = join(
      __dirname,
      '../../assets/hospital/hospital-emblem-small.webp',
    );
    const buffer = fs.readFileSync(emblemPath);
    const base64 = buffer.toString('base64');
    return `data:image/webp;base64,${base64}`;
  } catch {
    return '';
  }
}

function loadSignatureBase64(): string {
  try {
    const sigPath = join(
      __dirname,
      '../../../client/src/assets/doctor-signatures/leke-real.png',
    );
    if (!fs.existsSync(sigPath)) return '';
    const buffer = fs.readFileSync(sigPath);
    const base64 = buffer.toString('base64');
    return `data:image/png;base64,${base64}`;
  } catch {
    return '';
  }
}

function buildHospitalNameChars(name: string): string {
  return name
    .split('')
    .map((ch) => `<span style="flex:1;text-align:center;display:inline-block;">${escapeHtml(ch)}</span>`)
    .join('');
}

export function buildDocumentHtml(params: GenerateDocumentImageParams): string {
  const {
    docType,
    recordNo,
    patientName,
    patientGender,
    patientAge,
    department,
    doctorName,
    date,
    diagnosis = '',
    visitDate = '',
    address = '',
    phone = '',
    stampEnabled = false,
  } = params;

  const docName = DOC_NAME_MAP[docType] || '医疗文书';
  const emblemUri = loadEmblemBase64();
  const signatureUri = loadSignatureBase64();

  const hospitalCn = '奶龙国第一人民医院';
  const hospitalEn = 'NAILONGGUO FIRST PEOPLE\'S HOSPITAL';

  const infoRows: Array<{ label: string; value: string }> = [];
  infoRows.push({ label: '患者姓名', value: patientName });
  infoRows.push({ label: '性别', value: patientGender });
  infoRows.push({ label: '年龄', value: patientAge });
  infoRows.push({ label: '科室', value: department });

  if (docType === 'inpatient_cert') {
    infoRows.push({ label: '住院号', value: recordNo });
    infoRows.push({ label: '预约日期', value: visitDate || date });
    infoRows.push({ label: '初步诊断', value: diagnosis || '—' });
    infoRows.push({ label: '开证医生', value: doctorName });
  } else if (docType === 'outpatient_emr') {
    infoRows.push({ label: '就诊日期', value: visitDate || date });
    infoRows.push({ label: '病历号', value: recordNo });
    infoRows.push({ label: '诊断', value: diagnosis || '—' });
    infoRows.push({ label: '接诊医生', value: doctorName });
  } else if (docType === 'discharge_summary') {
    infoRows.push({ label: '住院号', value: recordNo });
    infoRows.push({ label: '出院日期', value: date });
    infoRows.push({ label: '出院诊断', value: diagnosis || '—' });
    infoRows.push({ label: '主管医生', value: doctorName });
  } else {
    infoRows.push({ label: '单据编号', value: recordNo });
    infoRows.push({ label: '日期', value: date });
    infoRows.push({ label: '诊断', value: diagnosis || '—' });
    infoRows.push({ label: '医师', value: doctorName });
  }

  if (phone) infoRows.push({ label: '联系电话', value: phone });
  if (address) infoRows.push({ label: '住址', value: address });

  const rowsPerCol = Math.ceil(infoRows.length / 2);
  const leftRows = infoRows.slice(0, rowsPerCol);
  const rightRows = infoRows.slice(rowsPerCol);

  const leftTableRows = leftRows
    .map(
      (row) => `
        <tr>
          <td class="info-label">${escapeHtml(row.label)}</td>
          <td class="info-value">${escapeHtml(row.value)}</td>
        </tr>`,
    )
    .join('');

  const rightTableRows = rightRows
    .map(
      (row) => `
        <tr>
          <td class="info-label">${escapeHtml(row.label)}</td>
          <td class="info-value">${escapeHtml(row.value)}</td>
        </tr>`,
    )
    .join('');

  const emblemImg = emblemUri
    ? `<img src="${emblemUri}" class="hospital-logo" alt="院徽" />`
    : '<div class="hospital-logo-placeholder"></div>';

  const signatureImg = signatureUri
    ? `<img src="${signatureUri}" class="doc-signature-img" alt="医师签名" />`
    : `<span class="doc-signature-text">${escapeHtml(doctorName)}</span>`;

  const stampHtml = stampEnabled
    ? '<div class="stamp-overlay">诊断专用章</div>'
    : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=794" />
<title>${escapeHtml(docName)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 794px;
    background: #fff;
    font-family: "SimSun", "宋体", "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #1a202c;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .a4-page {
    width: 794px;
    min-height: 1123px;
    padding: 40px 50px;
    position: relative;
    background: #fff;
  }

  /* ===== 表头 ===== */
  .record-header {
    margin-bottom: 16px;
    position: relative;
  }
  .hospital-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: 80%;
    margin: 0 auto;
  }
  .hospital-logo {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    object-fit: cover;
    flex: 0 0 auto;
  }
  .hospital-logo-placeholder {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #e2e8f0;
    flex: 0 0 auto;
  }
  .hospital-text {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: stretch;
    flex: 1;
    min-width: 0;
  }
  .hospital-name {
    font-size: 26px;
    font-weight: bold;
    color: #1a202c;
    line-height: 1.2;
    display: flex;
    justify-content: space-between;
    width: 100%;
    white-space: nowrap;
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
  }
  .hospital-name span {
    flex: 1;
    text-align: center;
    display: inline-block;
  }
  .hospital-en {
    font-size: 12px;
    color: #4a5568;
    font-family: Georgia, 'Times New Roman', serif;
    margin-top: 4px;
    line-height: 1.2;
    display: flex;
    justify-content: space-between;
    width: 100%;
    white-space: nowrap;
    letter-spacing: 0.02em;
  }
  .hospital-en span {
    flex: 1;
    text-align: center;
    display: inline-block;
  }

  /* ===== 标题 ===== */
  .record-title {
    text-align: center;
    font-size: 26px;
    font-weight: bold;
    letter-spacing: 0.3em;
    color: #1a202c;
    margin-top: 12px;
    margin-bottom: 4px;
    font-family: "SimHei", "黑体", "STHeiti", sans-serif;
  }
  .record-no-top {
    text-align: right;
    font-size: 12px;
    color: #718096;
    margin-bottom: 8px;
  }

  /* ===== 分隔线 ===== */
  .divider {
    border: none;
    border-top: 1px solid #e2e8f0;
    margin: 8px 0 20px 0;
  }

  /* ===== 信息表格 ===== */
  .info-tables {
    display: flex;
    gap: 20px;
    margin-bottom: 40px;
  }
  .info-table {
    flex: 1;
    border-collapse: collapse;
    width: 100%;
    table-layout: fixed;
  }
  .info-table td {
    border: 1px solid #cbd5e0;
    padding: 8px 12px;
    font-size: 14px;
    vertical-align: middle;
  }
  .info-label {
    background: #f7fafc;
    color: #4a5568;
    width: 100px;
    text-align: right;
    font-weight: 500;
  }
  .info-value {
    background: #fff;
    color: #1a202c;
  }

  /* ===== 正文占位 ===== */
  .doc-body {
    margin-top: 12px;
    margin-bottom: 60px;
    font-size: 14px;
    line-height: 1.8;
    color: #2d3748;
    min-height: 300px;
  }
  .doc-body .placeholder-line {
    height: 1px;
    background: #e2e8f0;
    margin: 12px 0;
  }

  /* ===== 签名区 ===== */
  .signature-section {
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
    margin-top: auto;
    padding-top: 40px;
  }
  .signature-block {
    text-align: right;
    min-width: 200px;
  }
  .signature-block .sig-label {
    font-size: 14px;
    color: #4a5568;
    margin-bottom: 4px;
  }
  .doc-signature-img {
    height: 48px;
    width: auto;
    max-width: 160px;
    object-fit: contain;
    display: inline-block;
    vertical-align: middle;
  }
  .doc-signature-text {
    font-size: 20px;
    font-family: "STKaiti", "KaiTi", "楷体", serif;
    color: #1a202c;
  }
  .signature-block .sig-date {
    font-size: 14px;
    color: #4a5568;
    margin-top: 6px;
  }

  /* ===== 印章 ===== */
  .stamp-overlay {
    position: absolute;
    right: 80px;
    bottom: 180px;
    width: 110px;
    height: 110px;
    border: 3px solid #c53030;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #c53030;
    font-size: 16px;
    font-weight: bold;
    font-family: "SimHei", "黑体", sans-serif;
    opacity: 0.85;
    transform: rotate(-12deg);
  }

  /* ===== 底部 ===== */
  .doc-footer {
    position: absolute;
    bottom: 40px;
    left: 50px;
    right: 50px;
    text-align: center;
    padding-top: 12px;
    border-top: 1px solid #e2e8f0;
  }
  .doc-footer .footer-hospital {
    font-size: 13px;
    color: #4a5568;
  }
  .doc-footer .footer-note {
    font-size: 11px;
    color: #a0aec0;
    margin-top: 4px;
  }
</style>
</head>
<body>
  <div class="a4-page">
    <!-- 表头 -->
    <div class="record-header">
      <div class="hospital-row">
        ${emblemImg}
        <div class="hospital-text">
          <div class="hospital-name">
            ${buildHospitalNameChars(hospitalCn)}
          </div>
          <div class="hospital-en">
            ${buildHospitalNameChars(hospitalEn)}
          </div>
        </div>
      </div>
    </div>

    <hr class="divider" />

    <!-- 单据编号 -->
    <div class="record-no-top">编号：${escapeHtml(recordNo)}</div>

    <!-- 标题 -->
    <div class="record-title">${escapeHtml(docName)}</div>

    <hr class="divider" />

    <!-- 患者信息表（两列） -->
    <div class="info-tables">
      <table class="info-table">
        <tbody>
          ${leftTableRows}
        </tbody>
      </table>
      <table class="info-table">
        <tbody>
          ${rightTableRows}
        </tbody>
      </table>
    </div>

    <!-- 签名区 -->
    <div class="signature-section">
      <div class="signature-block">
        <div class="sig-label">医师签名：</div>
        ${signatureImg}
        <div class="sig-date">日期：${escapeHtml(date)}</div>
      </div>
    </div>

    ${stampHtml}

    <!-- 底部 -->
    <div class="doc-footer">
      <div class="footer-hospital">${escapeHtml(hospitalCn)}</div>
      <div class="footer-note">本图片仅供参考，以医院实际出具的纸质文书为准</div>
    </div>
  </div>
</body>
</html>`;
}

export async function screenshotHtml(
  html: string,
  viewportWidth: number,
): Promise<Buffer> {
  const logger = new Logger('DocumentRenderer');
  const tmpDir = tmpdir();
  const rand = Math.random().toString(36).slice(2, 10);
  const htmlPath = join(tmpDir, `doc-${rand}.html`);
  const pngPath = join(tmpDir, `doc-${rand}.png`);

  fs.writeFileSync(htmlPath, html, 'utf-8');

  const chromePath =
    process.env.CHROME_PATH ||
    '/usr/bin/google-chrome' ||
    '/usr/bin/chromium-browser' ||
    'google-chrome';

  return new Promise<Buffer>((resolve, reject) => {
    execFile(
      chromePath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--hide-scrollbars',
        '--virtual-time-budget=2000',
        `--window-size=${viewportWidth},1123`,
        `--screenshot=${pngPath}`,
        `file://${htmlPath}`,
      ],
      { timeout: 30000, maxBuffer: 10 * 1024 * 1024 },
      (err) => {
        try {
          if (err) {
            logger.error(`Chrome screenshot failed: ${err.message}`);
            reject(err);
            return;
          }
          if (!fs.existsSync(pngPath)) {
            reject(new Error('Chrome screenshot output not found'));
            return;
          }
          const buffer = fs.readFileSync(pngPath);
          resolve(buffer);
        } finally {
          try { fs.unlinkSync(htmlPath); } catch { /* ignore */ }
          try { fs.unlinkSync(pngPath); } catch { /* ignore */ }
        }
      },
    );
  });
}

export async function generateDocumentImage(
  params: GenerateDocumentImageParams,
): Promise<Buffer | null> {
  try {
    const html = buildDocumentHtml(params);
    const pngBuffer = await screenshotHtml(html, 794);
    return pngBuffer;
  } catch (err) {
    const logger = new Logger('DocumentRenderer');
    logger.warn(
      `文书图片生成失败: ${params.docType} / ${params.recordNo}`,
      err instanceof Error ? err.message : String(err),
    );
    return null;
  }
}
