/**
 * 心理量表检查单（开单凭条）HTML 生成
 * 版式照《心理评估申请单》纸质单据复刻：抬头院徽+院名、执行科室与标题在框线外、
 * 表头三行字段网格、病历摘要 / 检查 / 检查理由 / 检查部位及要求 / 注意事项 / 申请医师 / 地址。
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

export interface ScaleOrderOptions {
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
  /** 诊断（多个用分号连接） */
  diagnosis?: string;
  /** 床号，门诊单一般为空 */
  bedNo?: string;
  /** 费别，默认「自费」 */
  feeType?: string;
  /** 申请单编号，不传则按就诊日期 + 病案号派生 */
  applyNo?: string;
  /** 病历摘要 */
  summary?: string;
  /** 检查内容 */
  exam?: string;
  /** 检查理由，默认「检查」 */
  examReason?: string;
  /** 检查地址（如「新综合楼4楼东」） */
  location?: string;
  /** 注意事项，不传写「无」 */
  notice?: string;
  /** 申请时间，默认取打印时刻 */
  applyTime?: string;
  /** 签名取图方式，默认走医生签名库 */
  signatureFor?: (name: string) => string;
  /** 邮件专用：已栅格化的二维码 PNG data URL（邮箱不支持 SVG） */
  qrDataUrl?: string;
  /** 邮件专用：患者在线作答网址 */
  assessmentUrl?: string;
}

/** 量表检查单对应的患者作答网址（无待作答项时返回空字符串） */
export function getScaleOrderAssessmentUrl(opts: ScaleOrderOptions): string {
  const pending = opts.rows
    .filter((r) => !r.done && !r.external && r.self)
    .map((r) => r.key);
  if (pending.length === 0) return '';
  const params = new URLSearchParams();
  params.set('scales', pending.join(','));
  if (opts.clinicRecordId) params.set('clinicRecordId', opts.clinicRecordId);
  if (opts.patientName) params.set('name', opts.patientName);
  if (opts.gender) params.set('gender', opts.gender);
  if (opts.age) params.set('age', opts.age);
  if (opts.department) params.set('department', opts.department);
  const convertedKeys = opts.rows
    .filter((r) => !r.done && !r.external && r.self && r.converted)
    .map((r) => r.key);
  if (convertedKeys.length > 0) params.set('self', convertedKeys.join(','));
  return resolveShareUrl(`/clinic/assessment-task?${params.toString()}`);
}

const escapeHtml = (str: unknown): string =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** 申请时间：yyyy-MM-dd HH:mm:ss */
const formatApplyTime = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes(),
  )}:${pad2(d.getSeconds())}`;
};

/** 申请单编号：03 + YYMMDD + 病案号后 8 位（缺位补 0），无病案号时用时间戳后 8 位 */
const buildApplyNo = (visitDate: string, recordNo: string): string => {
  const parsed = new Date(String(visitDate || '').replace(/\./g, '-').replace(/年|月/g, '-').replace(/日/g, ''));
  const base = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const ymd = `${pad2(base.getFullYear() % 100)}${pad2(base.getMonth() + 1)}${pad2(base.getDate())}`;
  const digits = String(recordNo || '').replace(/[^0-9]/g, '');
  const tail = digits ? digits.slice(-8).padStart(8, '0') : String(Date.now()).slice(-8);
  return `03${ymd}${tail}`;
};

/** 姓名/年龄等字段值留空时保持格子空白，不塞占位符 */
const val = (v?: string): string => escapeHtml(String(v ?? '').trim());

const endWithDot = (text: string): string => (/[。！？.!?]$/.test(text) ? text : `${text}。`);

/** 病历摘要：按纸质申请单的写法把主诉、现病史、既往史串成一段 */
export const buildClinicSummary = (rec: {
  chiefComplaint?: string;
  presentIllness?: string;
  pastHistory?: string;
}): string => {
  const cc = String(rec.chiefComplaint || '').trim().replace(/^主诉[:：]\s*/, '');
  const pi = String(rec.presentIllness || '').trim().replace(/^现病史[:：]\s*/, '');
  const ph = String(rec.pastHistory || '').trim().replace(/^既往史[:：]\s*/, '');
  const parts: string[] = [];
  if (cc) parts.push(`患者以“${cc.replace(/[。.]$/, '')}”来诊。`);
  if (pi) parts.push(`现病史：${endWithDot(pi)}`);
  if (ph) parts.push(`既往史：${endWithDot(ph)}`);
  return parts.join('');
};

/** 诊断：取各项诊断名，疑似诊断前加「疑似」
 * 兼容三种历史数据：数组、单个对象、已拼好的字符串。旧病历里 diagnoses /
 * preliminary_impressions 可能是对象而不是数组，直接 .map 会让检查单整页报错。 */
export const buildDiagnosisText = (items?: unknown): string => {
  if (typeof items === 'string') {
    const text = items.trim();
    if (!text || text === '[]' || text === '{}' || text === 'null') return '';
    // 旧数据把诊断数组序列化后存成了字符串，先还原再取名
    if ((text.startsWith('[') && text.endsWith(']')) || (text.startsWith('{') && text.endsWith('}'))) {
      try {
        return buildDiagnosisText(JSON.parse(text));
      } catch {
        return text;
      }
    }
    return text;
  }
  const list = Array.isArray(items) ? items : items ? [items] : [];
  return list
    .map((rawItem) => {
      const d = (rawItem || {}) as {
        displayName?: string;
        customName?: string;
        diseaseName?: string;
        name?: string;
        isSuspected?: boolean;
      };
      // 不同来源的诊断条目字段不统一（displayName / customName / diseaseName / name），逐个兜底
      const raw = d.customName || d.displayName || d.diseaseName || d.name || '';
      const name = String(raw).trim();
      if (!name) return '';
      return `${d.isSuspected ? '疑似' : ''}${name}`;
    })
    .filter(Boolean)
    .join('；');
};

export function buildScaleOrderHtml(opts: ScaleOrderOptions): string {
  const {
    rows,
    patientName,
    gender,
    age,
    department,
    recordNo,
    visitDate,
    clinicRecordId,
    doctorNames = [],
    hospitalName = '奶龙国奶蛙市第一人民医院',
    hospitalEnName = "NAILONGUO FIRST PEOPLE'S HOSPITAL",
    diagnosis = '',
    bedNo = '',
    feeType = '自费',
    summary = '',
    exam = '',
    examReason = '检查',
    location = '',
    signatureFor = getDoctorSignature,
  } = opts;

  const applyNo = (opts.applyNo || '').trim() || buildApplyNo(visitDate, recordNo);
  const applyTime = (opts.applyTime || '').trim() || formatApplyTime();
  const deptName = (department || '').trim();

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
    // 患者扫码时通常未登录，读不到病历详情；把「他评转患者作答」的 key 带进链接
    const convertedKeys = rows
      .filter((r) => !r.done && !r.external && r.self && r.converted)
      .map((r) => r.key);
    if (convertedKeys.length > 0) params.set('self', convertedKeys.join(','));
    const url = resolveShareUrl(`/clinic/assessment-task?${params.toString()}`);
    qrSvg = renderToStaticMarkup(
      <QRCodeSVG value={url} size={150} level="M" includeMargin={false} />,
    );
  }

  // 「（自评）/（他评）」由状态标注说明，名称里去掉可少折行
  const cleanName = (it: ScaleOrderRow): string =>
    it.name.replace(/（他评）|\(他评\)|（自评）|\(自评\)/g, '').trim();

  const statusOf = (it: ScaleOrderRow): string =>
    it.done ? '已完成' : it.external ? '需外部施测' : it.self ? '待患者扫码作答' : '待医护评定';

  // 「检查」栏按 rows 的实时完成状态重排，避免沿用病历里旧的【待查】文本，
  // 出现「检查栏全待查、下方清单已显示完成」的矛盾。
  const examLine = rows.length > 0
    ? rows.map((it) => `${it.done ? '【已查】' : '【待查】'}${cleanName(it)}`).join(' ')
    : exam;

  const orderLines = rows.length > 0
    ? rows
        .map((it, idx) => {
          const baseName = cleanName(it);
          const name = it.converted ? `${baseName}（原他评·已转作答）` : baseName;
          const badge = it.done ? '' : `〔${statusOf(it)}〕`;
          return `<div class="item">${idx + 1}. ${escapeHtml(name)}${badge}</div>`;
        })
        .join('')
    : '<div class="item">暂未选择心理量表</div>';

  // 注意事项没有专门内容时按纸质单据习惯写「无」，不留空冒号
  const noticeText = (opts.notice || '').trim() || '无';

  const doctorsHtml = doctorNames
    .filter(Boolean)
    .map((name) => {
      const sig = signatureFor(name);
      return `<span class="doc">${escapeHtml(name)}${sig ? `<img src="${sig}" alt="${escapeHtml(name)}签名" />` : ''}</span>`;
    })
    .join('');

  const summaryHtml = summary
    ? `<p>${escapeHtml(summary)}</p>`
    : '<p style="text-indent:0;color:#000">&nbsp;</p>';

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>心理评估申请单</title>
<style>
  @page { size: A4 portrait; margin: 13mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; background: #fff; }
  /* 屏幕预览靠 body padding 留边，打印时交给 @page 的 13mm，避免双层留白 */
  @media screen { body { padding: 13mm; } }
  @media print { body { padding: 0; } }
  .sheet {
    width: 100%; max-width: 184mm; margin: 0 auto; padding-bottom: 8px;
    font-family: "SimSun", "宋体", "Noto Serif CJK SC", serif;
    font-size: 9pt; line-height: 1.55; color: #000;
  }
  .hdr { display: flex; align-items: center; justify-content: center; gap: 2.6mm; margin-bottom: 2.4mm; }
  .hdr img { width: 13.5mm; height: 13.5mm; border-radius: 50%; object-fit: cover; }
  .hdr .cn { font-size: 26pt; font-weight: bold; letter-spacing: 2.2px; line-height: 1.1; }
  .hdr .en { display: block; width: 100%; font-size: 8.5pt; font-family: Georgia, "Times New Roman", serif; letter-spacing: 0.1em; line-height: 1.2; margin-top: 0.6mm; text-align: justify; text-align-last: justify; white-space: nowrap; }
  .top { position: relative; height: 17mm; }
  .top .dept { position: absolute; left: 1mm; top: 5.4mm; }
  .top .ttl { text-align: center; padding-top: 1.4mm; font-size: 22pt; font-weight: bold; letter-spacing: 1.6px; }
  /* border-collapse: separate + 逐格画右边/下边：
     collapse 模式下外框那一 1px 会落在节点边界外，导出图片（html-to-image 抓节点尺寸）
     时整圈外框会被裁掉；separate 时所有线都在节点内，导出、打印都不丢边。 */
  /* 右边/下边留 1~2px 余量：导出图片时节点边界按像素取整会吃掉最外 1px，
     表格宽度比试卷纸略窄，右侧竖线和最下面横线就不会被裁掉。 */
  table.form { width: calc(100% - 2px); border-collapse: separate; border-spacing: 0; table-layout: fixed;
    border-top: 1px solid #000; border-left: 1px solid #000; border-bottom: 1px solid #000; }
  table.form td { border-right: 1px solid #000; border-bottom: 1px solid #000; padding: 1.2mm 2mm; vertical-align: middle; white-space: nowrap; }
  table.form td.para { vertical-align: top; padding: 1.8mm 2.2mm; white-space: normal; }
  /* 诊断可能很长（双相障碍+亚型+鉴别），这一格必须能换行，不能压到右侧「科别」格里 */
  table.form td.dx { white-space: normal; word-break: break-all; overflow-wrap: anywhere; line-height: 1.45; vertical-align: middle; }
  table.form td.para p { margin: 0; text-indent: 2em; }
  table.form td.para .item { display: block; text-indent: 2em; }
  table.form td.sign { border-right: 1px solid #000; }
  table.form td.sign .t { display: inline-block; margin-left: 62mm; }
  table.form td.sign .doc { display: inline-flex; align-items: center; gap: 1mm; }
  table.form td.sign .doc img { height: 7mm; width: auto; object-fit: contain; vertical-align: middle; }
  .fld { display: inline-block; }
  .fld.w32 { width: 32mm; }
  /* 性别 / 年龄 同占申请单编号那一列的宽度：内嵌表格撑出中间竖线，
     两格各占一半、文字都靠左留 2mm，外框线仍由外层单元格给 */
  table.form td.pair { padding: 0; }
  table.form table.pair-t { width: 100%; height: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
  table.form table.pair-t td { border-right: 0; border-bottom: 0; padding: 1.2mm 2mm; }
  table.form table.pair-t td.sex { width: 50%; border-right: 1px solid #000; }
  table.form table.pair-t td.age { width: 50%; }
  .qr-box { display: flex; flex-direction: column; align-items: center; width: 24mm; margin: 3mm auto 1mm auto; }
  .qr-box svg { width: 24mm; height: 24mm; display: block; }
  .qr-box .cap { font-size: 7.5pt; line-height: 1.25; margin-top: 0.8mm; }
  @media print { html, body { background: #fff; } }
</style></head>
<body><div class="sheet">

  <div class="hdr">
    <img src="${NAILONG_EMBLEM_DATA_URL}" alt="院徽" />
    <div>
      <div class="cn">${escapeHtml(hospitalName)}</div>
      <div class="en">${escapeHtml(hospitalEnName)}</div>
    </div>
  </div>

  <div class="top">
    <span class="dept">执行科室：${val(deptName)}</span>
    <div class="ttl">心理评估申请单</div>
  </div>

  <table class="form">
    <colgroup><col style="width:35%"><col style="width:24%"><col style="width:41%"></colgroup>

    <tr>
      <td>病案号：${val(recordNo)}</td>
      <td>姓&#12288;名：${val(patientName)}</td>
      <td>申请单编号：${val(applyNo)}</td>
    </tr>
    <tr>
      <td>床&#12288;号：${val(bedNo)}</td>
      <td>费&#12288;别：${val(feeType)}</td>
      <td class="pair">
        <table class="pair-t"><tr>
          <td class="sex">性&#12288;别：${val(gender)}</td>
          <td class="age">年&#12288;龄：${val(age)}${age ? '岁' : ''}</td>
        </tr></table>
      </td>
    </tr>
    <tr>
      <td colspan="2" class="dx">诊&#12288;断：${val(diagnosis)}</td>
      <td>科&#12288;别：${val(deptName)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:61mm">
        <span>病历摘要：</span>
        ${summaryHtml}
      </td>
    </tr>

    <tr>
      <td class="para" colspan="3"><span>检查：</span>${escapeHtml(examLine)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3"><span>检查理由：</span>${escapeHtml(examReason)}</td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:52mm">
        <span>检查部位及要求：</span>
        ${orderLines}
        ${rows.some((i) => i.external) ? '<div class="item">注：标〔需外部施测〕的量表暂无本地题本，需在纸质或外部系统完成后由医师录入结果。</div>' : ''}
        ${pending.length > 0 ? `<div class="item">注：标〔待患者扫码作答〕的共 ${pending.length} 项${convertedPending > 0 ? `（含 ${convertedPending} 项原为他评、已由医生转为患者作答）` : ''}，患者扫码后在线作答；标〔待医护评定〕的由医师或护士在病历页录入。</div>` : ''}
        ${qrSvg ? `<div class="qr-box">${qrSvg}<div class="cap">扫码作答 ${pending.length} 项</div></div>` : ''}
      </td>
    </tr>

    <tr>
      <td class="para" colspan="3">注意事项：${escapeHtml(noticeText)}</td>
    </tr>

    <tr>
      <td class="sign" colspan="3">申请医师：${doctorsHtml}<span class="t">申请时间：${val(applyTime)}</span></td>
    </tr>

    <tr>
      <td class="para" colspan="3" style="height:11mm">地&#12288;&#12288;址：${val(location)}</td>
    </tr>
  </table>

</div></body></html>`;
}
/**
 * 手机邮件版检查单：全部样式内联，不依赖 <style> 类选择器。
 * 163/QQ 等邮箱会清洗 head 样式，只有内联样式能稳定保留，宽度全部用百分比，避免横向滚动。
 */
export function buildScaleOrderMailHtml(opts: ScaleOrderOptions): string {
  const {
    rows,
    patientName = '',
    gender = '',
    age = '',
    department = '',
    recordNo = '',
    visitDate = '',
    doctorNames = [],
    diagnosis = '',
    bedNo = '',
    feeType = '自费',
    summary = '',
    exam = '',
    examReason = '检查',
    location = '',
    notice,
    qrDataUrl = '',
    assessmentUrl = '',
    hospitalName,
    hospitalEnName,
  } = opts;
  const hName = (hospitalName || '').trim() || '奶龙国奶蛙市第一人民医院';
  const hEn = (hospitalEnName || '').trim() || "NAILONG GUO FIRST PEOPLE'S HOSPITAL";
  const applyNo = (opts.applyNo || '').trim() || buildApplyNo(visitDate, recordNo);
  const applyTime = (opts.applyTime || '').trim() || formatApplyTime();
  const deptName = (department || '').trim();
  const cleanName = (it: ScaleOrderRow): string =>
    it.name.replace(/（他评）|\(他评\)|（自评）|\(自评\)/g, '').trim();
  const statusOf = (it: ScaleOrderRow): string =>
    it.done ? '已完成' : it.external ? '需外部施测' : it.self ? '待患者扫码作答' : '待医护评定';
  const examLine = rows.length > 0
    ? rows.map((it) => `${it.done ? '【已查】' : '【待查】'}${cleanName(it)}`).join(' ')
    : exam;
  const noticeText = (notice || '').trim() || '无';
  const cell = 'border:1px solid #000;padding:6px 7px;font-size:12px;line-height:1.5;vertical-align:middle;word-break:break-word;overflow-wrap:anywhere;';
  const para = `${cell}vertical-align:top;white-space:normal;`;
  const items = rows.length > 0
    ? rows
        .map((it, idx) => {
          const baseName = cleanName(it);
          const name = it.converted ? `${baseName}（原他评·已转作答）` : baseName;
          const badge = it.done ? '' : `〔${statusOf(it)}〕`;
          return `<div style="text-indent:2em;font-size:12px;line-height:1.7;">${idx + 1}. ${escapeHtml(name)}${badge}</div>`;
        })
        .join('')
    : `<div style="text-indent:2em;font-size:12px;line-height:1.7;">暂未选择心理量表</div>`;
  const extraItems = [
    rows.some((i) => i.external)
      ? `<div style="text-indent:2em;font-size:11px;line-height:1.7;color:#334155;">注：标〔需外部施测〕的量表暂无本地题本，需在纸质或外部系统完成后由医师录入结果。</div>`
      : '',
    rows.filter((r) => !r.done && !r.external && r.self).length > 0
      ? `<div style="text-indent:2em;font-size:11px;line-height:1.7;color:#334155;">注：标〔待患者扫码作答〕的共 ${rows.filter((r) => !r.done && !r.external && r.self).length} 项，患者点击上方测评网址后在线作答；标〔待医护评定〕的由医师或护士在病历页录入。</div>`
      : '',
  ].join('');
  const doctors = doctorNames.filter(Boolean).map((n) => escapeHtml(n)).join('、') || '—';
  const doctorSigns = doctorNames
    .filter(Boolean)
    .map((n) => {
      const src = opts.signatureFor ? opts.signatureFor(n) : '';
      return src
        ? `<img src="${escapeHtml(src)}" width="70" height="28" alt="${escapeHtml(n)}签名" style="display:inline-block;width:70px;height:28px;object-fit:contain;vertical-align:middle;margin-left:4px;border:0;" />`
        : '';
    })
    .join('');
  const pendingSelf = rows.filter((r) => !r.done && !r.external && r.self).length;
  const qrBlock = qrDataUrl
    ? `<div style="text-align:center;padding:10px 0 2px;">
         <img src="${qrDataUrl}" width="150" height="150" alt="扫码作答" style="display:inline-block;width:150px;height:150px;border:0;" />
         <div style="font-size:11px;line-height:1.6;color:#334155;">扫码作答 ${pendingSelf} 项</div>
       </div>`
    : '';
  const linkBlock = assessmentUrl
    ? `<div style="padding:2px 0 6px;font-size:11px;line-height:1.6;color:#1d4ed8;word-break:break-all;">
         测评链接：<a href="${escapeHtml(assessmentUrl)}" style="color:#1d4ed8;text-decoration:underline;word-break:break-all;">${escapeHtml(assessmentUrl)}</a>
       </div>`
    : '';

  return `<div style="width:100%;max-width:100%;font-family:'SimSun','宋体','Microsoft YaHei',Arial,sans-serif;color:#000;">
  <table align="center" cellpadding="0" cellspacing="0" border="0" style="border:none;border-collapse:collapse;margin:2px auto 8px auto;width:100%;">
    <tr>
      <td valign="middle" align="center" style="border:none;padding:0 10px 0 0;line-height:0;width:62px;"><img src="${NAILONG_EMBLEM_DATA_URL}" width="62" height="62" alt="院徽" style="display:block;width:62px;height:62px;border-radius:50%;border:0;" /></td>
      <td valign="middle" align="center" style="border:none;padding:0;text-align:center;">
        <div style="font-size:17px;font-weight:700;line-height:1.35;letter-spacing:1px;white-space:nowrap;color:#000;">${escapeHtml(hName)}</div>
        <div style="font-size:8px;color:#475569;line-height:1.4;margin-top:3px;letter-spacing:0.3px;white-space:normal;word-break:break-word;">${escapeHtml(hEn)}</div>
      </td>
      <td style="border:none;padding:0;width:62px;"></td>
    </tr>
  </table>
  <div style="text-align:center;font-size:18px;font-weight:700;letter-spacing:1px;padding:4px 0 8px;">心理评估申请单</div>
  <div style="font-size:12px;line-height:1.7;margin:0 0 6px 1px;">
    <span style="display:inline-block;margin-right:8px;">执行科室：${escapeHtml(deptName || '—')}</span>
  </div>
  <table width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:100%;table-layout:fixed;border-collapse:collapse;border:1px solid #000;">
    <colgroup><col style="width:34%"><col style="width:26%"><col style="width:40%"></colgroup>
    <tr>
      <td style="${cell}">病案号：${escapeHtml(recordNo)}</td>
      <td style="${cell}">姓　名：${escapeHtml(patientName)}</td>
      <td style="${cell}">申请单编号：${escapeHtml(applyNo)}</td>
    </tr>
    <tr>
      <td style="${cell}">床　号：${escapeHtml(bedNo)}</td>
      <td style="${cell}">费　别：${escapeHtml(feeType)}</td>
      <td style="${cell}">年　龄：${escapeHtml(age)}${age ? '岁' : ''}</td>
    </tr>
    <tr>
      <td style="${cell}">性　别：${escapeHtml(gender)}</td>
      <td style="${cell}">科　别：${escapeHtml(deptName || '—')}</td>
      <td style="${cell}">就诊日期：${escapeHtml(visitDate)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${cell}white-space:normal;word-break:break-word;">诊　断：${escapeHtml(diagnosis || '—')}</td>
    </tr>
    <tr>
      <td colspan="3" style="${para}min-height:110px;">
        <div style="font-size:12px;line-height:1.7;">病历摘要：</div>
        <div style="font-size:12px;line-height:1.8;text-indent:2em;white-space:pre-wrap;">${escapeHtml(summary || '')}</div>
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${para}"><span style="font-size:12px;">检查：</span>${escapeHtml(examLine)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${para}"><span style="font-size:12px;">检查理由：</span>${escapeHtml(examReason)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${para}">
        <div style="font-size:12px;line-height:1.7;">检查部位及要求：</div>
        ${items}${extraItems}${qrBlock}${linkBlock}
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${para}"><span style="font-size:12px;">注意事项：</span>${escapeHtml(noticeText)}</td>
    </tr>
    <tr>
      <td colspan="3" style="${para}">
        <table width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="font-size:12px;line-height:1.7;word-break:break-word;">申请医师：${doctors}${doctorSigns}</td>
            <td style="font-size:12px;line-height:1.7;text-align:right;word-break:break-word;">申请时间：${escapeHtml(applyTime)}</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td colspan="3" style="${para}"><span style="font-size:12px;">地　址：</span>${escapeHtml(location || '')}</td>
    </tr>
  </table>
</div>`;
}



