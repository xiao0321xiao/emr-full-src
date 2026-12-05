/**
 * 心理量表检查单（开单凭条）HTML 生成
 * 门诊编辑页与病历查看页共用同一份版式，避免两处样式跑偏。
 */
import { QRCodeSVG } from 'qrcode.react';
import { renderToStaticMarkup } from 'react-dom/server';
import { resolveShareUrl } from './share-url';
import { NAILONG_EMBLEM_DATA_URL } from './emblem-data-url';
import { getDoctorSignature } from './doctor-signature';

export interface ScaleOrderRow {
  key: string;
  name: string;
  /** 已完成（有报告或已录入结果） */
  done: boolean;
  /** 无本地题本，需外部施测 */
  external: boolean;
  /** 患者自评/已转患者作答 */
  self: boolean;
  /** 原本是医师/护士他评，被医生「转患者作答」后由患者在手机上完成 */
  converted?: boolean;
}

const escapeHtml = (str: unknown): string =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function buildScaleOrderHtml(opts: {
  rows: ScaleOrderRow[];
  patientName: string;
  gender: string;
  age: string;
  department: string;
  recordNo: string;
  visitDate: string;
  clinicRecordId?: string;
  hospitalName?: string;
  hospitalEnName?: string;
  doctorNames?: string[];
}): string {
  const {
    rows,
    patientName,
    gender,
    age,
    department,
    recordNo,
    visitDate,
    clinicRecordId,
    hospitalName = '奶龙国第一人民医院',
    hospitalEnName = "NAILONGUO FIRST PEOPLE'S HOSPITAL",
    doctorNames = [],
  } = opts;

  const pending = rows.filter((r) => !r.done && !r.external && r.self).map((r) => r.key);
  /** 其中由医生从「他评」转成患者作答的项，状态与说明都要和纯自评区分开 */
  const convertedPending = rows.filter((r) => !r.done && !r.external && r.self && r.converted).length;

  let qrSvg = '';
  if (pending.length > 0) {
    const params = new URLSearchParams();
    params.set('scales', pending.join(','));
    if (clinicRecordId) params.set('clinicRecordId', clinicRecordId);
    if (patientName) params.set('name', patientName);
    if (gender) params.set('gender', gender);
    if (age) params.set('age', age);
    if (department) params.set('department', department);
    const url = resolveShareUrl(`/clinic/assessment-task?${params.toString()}`);
    qrSvg = renderToStaticMarkup(
      <QRCodeSVG value={url} size={150} level="M" includeMargin={false} />,
    );
  }

  const tableRows = rows.length > 0
    ? rows
        .map((it, idx) => {
          const status = it.done ? '已完成' : it.external ? '需外部施测' : it.self ? '待患者作答' : '待医护评定';
          const color = it.done ? '#2f855a' : it.external ? '#b7791f' : '#1a202c';
          // 「（自评）/（他评）」由状态列说明，名称里去掉可少折行；他评转作答的另标「原他评·已转作答」
          const baseName = it.name.replace(/（他评）|\(他评\)|（自评）|\(自评\)/g, '').trim();
          const rowName = it.converted ? `${baseName}（原他评·已转作答）` : baseName;
          return `
        <tr>
          <td style="text-align:center;width:3em;">${idx + 1}</td>
          <td>${escapeHtml(rowName)}</td>
          <td style="text-align:center;width:8em;color:${color};">${status}</td>
        </tr>`;
        })
        .join('')
    : '<tr><td colspan="3" style="text-align:center;color:#94a3b8;padding:16px 0;">暂未选择心理量表</td></tr>';

  const doctorsHtml = doctorNames
    .filter(Boolean)
    .map((name) => {
      const sig = getDoctorSignature(name);
      return `<div class="print-sign-doctor">
        <span>${escapeHtml(name)}</span>
        ${sig ? `<img src="${sig}" alt="${escapeHtml(name)}签名" />` : ''}
      </div>`;
    })
    .join('');

  const hName = hospitalName || '奶龙国第一人民医院';
  const hEn = hospitalEnName || '';

  // 底部说明：只要不是“全部待患者扫码”，就说明清楚“几项能扫、其余为什么不用扫”
  // 有“他评转患者作答”的项时，即使全部待扫也要写说明，避免表格里出现（他评）却标成可扫码自评而无解释。
  const convertedNote = convertedPending > 0
    ? `；含 ${convertedPending} 项原为他评、已由医生转为患者作答`
    : '';
  const noteHtml =
    rows.length === 0 || (pending.length === rows.length && convertedPending === 0)
      ? ''
      : pending.length === 0
        ? `<div style="margin-top:8px;font-size:12px;line-height:1.6;color:#64748b;">说明：共 ${rows.length} 项，本单没有需要患者扫码作答的量表；标注「待医护评定」的项由医师或护士在病历页完成，已完成的项无需重复作答。</div>`
        : `<div style="margin-top:8px;font-size:12px;line-height:1.6;color:#64748b;">说明：共 ${rows.length} 项，其中 ${pending.length} 项可在手机上扫码作答（未完成、需患者作答${convertedNote}）；已完成项无需重做，标「待医护评定」的项由医师或护士在病历页完成。</div>`;

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>心理量表检查单</title>
<style>
  @page {
    size: A4 portrait;
    margin: 15mm;
    @bottom-center {
      content: "第 " counter(page) " 页 共 " counter(pages) " 页";
      font-family: "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif;
      font-size: 10px;
      color: #94a3b8;
    }
  }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 16mm 15mm; }
  .print-header { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .print-logo-wrap { display: flex; align-items: center; justify-content: center; gap: 6px; }
  .print-logo { width: 64px; height: 64px; flex: 0 0 auto; border-radius: 50%; object-fit: cover; }
  .print-hospital-text { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; min-width: 0; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1a365d; line-height: 1.2; white-space: nowrap; text-align: left; letter-spacing: 1px; }
  .print-hospital-en { font-size: 10px; color: #64748b; margin-top: 2px; font-family: Georgia, serif; white-space: nowrap; text-align: left; letter-spacing: 0.12em; width: 100%; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 12px 0 18px 0; letter-spacing: 0.2em; }
  .print-info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px 16px; font-size: 13px; margin-bottom: 16px; }
  .print-info-item { display: flex; }
  .print-info-label { color: #64748b; flex-shrink: 0; }
  .print-info-value { color: #1a202c; flex: 1; }
  .scale-table { width: 100%; border-collapse: collapse; font-size: 14px; }
  .scale-table th, .scale-table td { border: 1px solid #cbd5e0; padding: 8px 10px; }
  .scale-table th { background: #edf2f7; font-weight: bold; color: #1e293b; white-space: nowrap; }
  .order-body { display: flex; gap: 20px; align-items: flex-start; }
  .order-table-wrap { flex: 1 1 auto; min-width: 0; }
  .order-qr { flex: 0 0 170px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .order-qr .qr-box { border: 1px solid #e2e8f0; padding: 8px; background: #fff; }
  .order-qr .qr-text { font-size: 12px; color: #2c5282; text-align: center; }
  .print-sign-area { margin-top: 36px; position: relative; }
  .print-sign-block { display: flex; align-items: center; justify-content: flex-end; }
  .print-sign-label { font-size: 14px; color: #1a202c; flex: 0 0 auto; margin-right: 12px; }
  .print-sign-doctors { display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; gap: 18px; flex: 0 0 auto; min-height: 60px; }
  .print-sign-doctor { display: inline-flex; flex-direction: row; align-items: center; gap: 8px; }
  .print-sign-doctor span { font-size: 13px; color: #1a202c; }
  .print-sign-doctor img { height: 42px; width: auto; object-fit: contain; background: transparent; image-rendering: auto; filter: contrast(1.15) brightness(0.95); }
  .print-date { text-align: right; font-size: 13px; color: #475569; margin-top: 12px; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${NAILONG_EMBLEM_DATA_URL}" class="print-logo" alt="院徽" />
      <div class="print-hospital-text">
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
  </div>
  <h1 class="print-title">心理量表检查单</h1>
  <div class="print-info-grid">
    <div class="print-info-item"><span class="print-info-label">姓&#12288;&#12288;名：</span><span class="print-info-value">${escapeHtml(patientName)}</span></div>
    <div class="print-info-item"><span class="print-info-label">性&#12288;&#12288;别：</span><span class="print-info-value">${escapeHtml(gender)}</span></div>
    <div class="print-info-item"><span class="print-info-label">年&#12288;&#12288;龄：</span><span class="print-info-value">${escapeHtml(age)}岁</span></div>
    <div class="print-info-item"><span class="print-info-label">科&#12288;&#12288;室：</span><span class="print-info-value">${escapeHtml(department)}</span></div>
    <div class="print-info-item"><span class="print-info-label">病&#12288;历&#12288;号：</span><span class="print-info-value">${escapeHtml(recordNo)}</span></div>
    <div class="print-info-item"><span class="print-info-label">就诊日期：</span><span class="print-info-value">${escapeHtml(visitDate)}</span></div>
  </div>
  <div class="order-body">
    <div class="order-table-wrap">
      <table class="scale-table">
        <thead><tr><th>序号</th><th>量表名称</th><th>状态</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
      ${rows.some((i) => i.external) ? '<div style="margin-top:8px;font-size:12px;line-height:1.6;color:#b7791f;">备注：标注「需外部施测」的量表暂无本地题本，请在纸质或外部系统完成后由医师录入结果。</div>' : ''}
      ${noteHtml}
    </div>
    ${qrSvg ? `<div class="order-qr"><div class="qr-box">${qrSvg}</div><div class="qr-text">扫码作答 ${pending.length} 项<br/>（${convertedPending > 0 ? '含已转患者作答的他评量表' : '仅未完成、需患者作答'}）</div></div>` : ''}
  </div>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">医师签名：</div>
      <div class="print-sign-doctors">${doctorsHtml}</div>
    </div>
    <div class="print-date">就诊日期：${escapeHtml(visitDate)}</div>
  </div>
</body></html>`;
}

