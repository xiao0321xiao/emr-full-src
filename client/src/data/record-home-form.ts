/* 住院病案首页：数据模型 + 表格生成器。
   院名抬头与标题由 DocumentPrintHeader 提供；组织机构代码/医疗付费方式/健康卡号
   三行是表格外的普通文字（与原件一致）；表格本体采用 40 列 × 2.5% 固定栅格。 */
import { splitDiagnosisNames, joinDiagnosisNames, lookupDiagnosisCode } from '@client/src/utils/diagnosis-split';
import { normalizeDepartmentName } from '@client/src/utils/patient-info';
import { canonicalWardName } from '@client/src/utils/ward-order';

export interface RecordHomePatientLike {
  name?: string;
  gender?: string;
  age?: number | string;
  inpatientNo?: string;
  ward?: string;
  department?: string;
  admissionDate?: string;
  dischargeDate?: string;
  diagnosis?: string;
  outpatientDiagnosis?: string;
  admissionDiagnosis?: string;
  dischargeDiagnosis?: string;
  idCard?: string;
  birthDate?: string;
  nativePlace?: string;
  nation?: string;
  maritalStatus?: string;
  occupation?: string;
  workUnit?: string;
  address?: string;
  phone?: string;
  contactName?: string;
  contactPhone?: string;
  contactRelation?: string;
  /* 住院记录上的医师/护士分工，用于病案首页签名栏默认值 */
  superiorDoctor?: string;
  director?: string;
  attendingDoctor?: string;
  primaryDoctor?: string;
  primaryNurse?: string;
  admissionRoute?: string;
}

export interface RecordHomeSurgery {
  code?: string;
  date?: string;
  level?: string;
  name?: string;
  surgeon?: string;
  a1?: string;
  a2?: string;
  cut?: string;
  anesthesia?: string;
  anesthesiologist?: string;
}

export interface RecordHomeOtherDiag {
  name?: string;
  code?: string;
  status?: string;
}

export interface RecordHomeValues {
  /* 抬头区（表格外） */
  recordNo?: string;
  payType?: string;
  healthCardNo?: string;
  admitCount?: string;
  /* 基本信息 */
  name?: string;
  gender?: string;
  birthDate?: string;
  age?: string;
  ageUnder1?: string;
  birthWeight?: string;
  admitWeight?: string;
  nationality?: string;
  birthPlace?: string;
  nativePlace?: string;
  nation?: string;
  idCard?: string;
  occupation?: string;
  marriage?: string;
  address?: string;
  phone?: string;
  zip?: string;
  hukouAddress?: string;
  hukouZip?: string;
  workUnit?: string;
  workPhone?: string;
  workZip?: string;
  contactName?: string;
  contactRelation?: string;
  contactAddress?: string;
  contactPhone?: string;
  /* 住院信息 */
  admitRoute?: string;
  admitDate?: string;
  admitHour?: string;
  admitDept?: string;
  admitWard?: string;
  transferDept?: string;
  dischargeDate?: string;
  dischargeHour?: string;
  dischargeDept?: string;
  dischargeWard?: string;
  stayDays?: string;
  /* 诊断 */
  visitDiag?: string;
  visitDiagCode?: string;
  mainDiag?: string;
  mainDiagCode?: string;
  mainStatus?: string;
  otherDiags?: RecordHomeOtherDiag[];
  injury?: string;
  injuryCode?: string;
  pathology?: string;
  pathologyCode?: string;
  pathologyNo?: string;
  allergy?: string;
  allergyDrug?: string;
  autopsy?: string;
  bloodType?: string;
  rh?: string;
  /* 签名与离院 */
  signChief?: string;
  signDirector?: string;
  signAttending?: string;
  signResident?: string;
  signNurse?: string;
  signTrainee?: string;
  signIntern?: string;
  signCoder?: string;
  quality?: string;
  qcDoctor?: string;
  qcNurse?: string;
  qcDate?: string;
  surgeries?: RecordHomeSurgery[];
  leaveType?: string;
  leaveName?: string;
  reAdmit?: string;
  reAdmitPurpose?: string;
  comaPreD?: string;
  comaPreH?: string;
  comaPreM?: string;
  comaPostD?: string;
  comaPostH?: string;
  comaPostM?: string;
  totalFee?: string;
  selfFee?: string;
  generalServiceFee?: string;
  treatmentOpFee?: string;
  nursingFee?: string;
  otherServiceFee?: string;
  labFee?: string;
  imagingFee?: string;
  clinicalDiagFee?: string;
  nonSurgeryFee?: string;
  surgeryFee?: string;
  westernDrugFee?: string;
  otherFee?: string;
}

const esc = (s?: string | number | null) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const L = (n: number) => '＿'.repeat(n);

/** 已填写的值统一加下划线，与空白占位的全角下划线保持同一条基线 */
const U = (s: string) => `<span class="rh-u">${esc(s)}</span>`;

/** 有值就用值，无值用 n 个全角下划线占位 */
const f = (v: string | undefined, n: number) => {
  const s = String(v ?? '').trim();
  return s ? U(s) : L(n);
};

/** 地址栏：有值时直接显示完整地址，不再拼接“省（区、市）…市…县”占位后缀，避免“张家界市省（区、市）” */
function areaText(v: string | undefined, provinceN: number, cityN: number, countyN: number | null = 2): string {
  const s = String(v ?? '').trim().replace(/\s+/g, '');
  if (s) return U(s);
  return `${L(provinceN)}省（区、市）${L(cityN)}市${countyN === null ? '' : `${L(countyN)}县`}`;
}

/** 职业、联系人关系等选项值形如“11.国家公务员”：打印只取前面的编码，避免截成“11.”；
    兼容只存了中文标签（如患者资料里的“国家公务员”“配偶”）的情况，按标准编码表回填序号。 */
const OCCUPATION_CODES: Record<string, string> = {
  国家公务员: '11',
  专业技术人员: '13',
  职员: '17',
  企业管理人员: '21',
  工人: '24',
  农民: '27',
  学生: '31',
  现役军人: '37',
  自由职业者: '51',
  个体经营者: '54',
  无业人员: '70',
  '退（离）休人员': '80',
  其他: '90',
};
const RELATION_CODES: Record<string, string> = {
  配偶: '1',
  子: '2',
  女: '3',
  '孙子、孙女或外孙子、外孙女': '4',
  父母: '5',
  祖父母或外祖父母: '6',
  '兄、弟、姐、妹': '7',
  其他: '8',
};
/** 入院途径（病案首页 1 急诊 / 2 门诊 / 3 其他医疗机构转入 / 9 其他） */
const ADMIT_ROUTE_CODES: Record<string, string> = {
  急诊: '1',
  门诊: '2',
  其他医疗机构转入: '3',
  '其他医院转入': '3',
  其他: '9',
};
function codeText(v: string | undefined, n: number, table?: Record<string, string>): string {
  const s = String(v ?? '').trim();
  const lead = s.match(/^(\d+)/);
  if (lead) return f(lead[1], n);
  const label = s.replace(/^\d+\./, '').trim();
  return f((table && table[label]) || s, n);
}

/* 入院病情：只填数字编码 1–4（1 有 / 2 临床未确定 / 3 情况不明 / 4 无），打印也只出数字 */
function diagStatusText(v?: string): string {
  const raw = String(v ?? '').trim();
  if (!raw) return '';
  const code = raw.match(/^([1-4])/)?.[1];
  return code || raw;
}

/** 联系人关系等要求「数字 + 汉字」的项：输出 1.配偶 这种形式 */
function codeLabel(v: string | undefined, n: number, table: Record<string, string>): string {
  const s = String(v ?? '').trim();
  if (!s) return L(n);
  const lead = s.match(/^(\d+)\s*[.．、]?\s*(.*)$/);
  if (lead) {
    const code = lead[1];
    const name = (lead[2] || '').trim() || Object.keys(table).find((k) => table[k] === code) || '';
    return U(name ? `${code}.${name}` : code);
  }
  return U(`${table[s] || ''}.${s}`);
}

/** 患者资料里可能只存了中文标签（“国家公务员”“配偶”），补成下拉选项值，编辑弹窗才能正常回显 */
function codedOption(v: string | undefined, table: Record<string, string>): string {
  const s = String(v ?? '').trim();
  if (!s) return '';
  if (/^\d+\./.test(s)) return s;
  const code = table[s];
  return code ? `${code}.${s}` : s;
}

/** ISO 日期转中文；withHour 为真时补“时” */
function cnDate(v?: string, hour?: string): string {
  const s = String(v || '').trim();
  if (!s) return '';
  const m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return s;
  const d = `${Number(m[1])}年${Number(m[2])}月${Number(m[3])}日`;
  const h = String(hour ?? '').trim();
  return h ? `${d}${Number(h)}时` : d;
}

function daysBetween(a?: string, b?: string): string {
  const pa = String(a || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  const pb = String(b || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!pa || !pb) return '';
  const t1 = Date.UTC(Number(pa[1]), Number(pa[2]) - 1, Number(pa[3]));
  const t2 = Date.UTC(Number(pb[1]), Number(pb[2]) - 1, Number(pb[3]));
  const n = Math.round((t2 - t1) / 86400000);
  return n >= 0 ? String(n) : '';
}

/** 由患者信息生成默认值（可在编辑面板里再改） */
export function defaultRecordHomeValues(p?: RecordHomePatientLike | null): RecordHomeValues {
  const admission = String(p?.admissionDate || '');
  const discharge = String(p?.dischargeDate || '');
  const dm = admission.match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
  const out = discharge.match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
  const iso = (m: RegExpMatchArray | null) =>
    m ? `${m[1]}-${String(Number(m[2])).padStart(2, '0')}-${String(Number(m[3])).padStart(2, '0')}` : '';
  /* 科别统一为父科室“精神病学科”，病房写完整病区名（如「临床心理一病区」） */
  const deptRaw = String(p?.department || '').trim();
  const wardRaw = String(p?.ward || '').trim();
  const deptName = normalizeDepartmentName(deptRaw) || normalizeDepartmentName(wardRaw) || deptRaw || wardRaw;
  const stripHierarchy = (value: string): string => {
    const parts = String(value || '').split(/[·・]/).map((item) => item.trim()).filter(Boolean);
    return parts.length > 1 ? parts[parts.length - 1] : String(value || '').trim();
  };
  const wardName = (() => {
    const w = stripHierarchy(wardRaw || deptRaw);
    if (!w) return '';
    /* 历史数据只存了裸「一病区」时无法判断属于哪个病区，改用科别全称（科别本身是病区名） */
    if (/^[一二三四五六七八九十百0-9]*病区$/.test(w)) {
      const d = stripHierarchy(deptRaw);
      if (d && d !== w && /病区$/.test(d)) return d;
    }
    return w;
  })();
  const diagnosisSource = String(
    p?.dischargeDiagnosis || p?.admissionDiagnosis || p?.outpatientDiagnosis || p?.diagnosis || '',
  );
  const diagnosisTags = splitDiagnosisNames(diagnosisSource);
  const primaryDiag = diagnosisTags[0] || '';
  const otherDiagNames = diagnosisTags.slice(1);
  /* 门（急）诊诊断只取门诊诊断字段，不能拿住院诊断兜底：
     住院诊断含入院后新增的人格障碍等，混进门诊诊断会与设置页诊断库不一致。 */
  const visitDiagTags = splitDiagnosisNames(p?.outpatientDiagnosis || '');
  const visitDiag = joinDiagnosisNames(visitDiagTags);
  return {
    recordNo: p?.inpatientNo || '',
    name: p?.name || '',
    gender: p?.gender || '',
    age: p?.age === undefined || p?.age === null ? '' : String(p?.age),
    nationality: '中国',
    birthDate: p?.birthDate || '',
    nativePlace: p?.nativePlace || '',
    nation: p?.nation || '',
    idCard: p?.idCard || '',
    occupation: codedOption(p?.occupation, OCCUPATION_CODES),
    marriage: p?.maritalStatus || '',
    address: p?.address || '',
    phone: p?.phone || '',
    workUnit: p?.workUnit || '',
    contactName: p?.contactName || '',
    contactPhone: p?.contactPhone || '',
    contactRelation: codedOption(p?.contactRelation, RELATION_CODES),
    admitDate: iso(dm),
    admitHour: dm && dm[4] ? String(Number(dm[4])) : '',
    admitDept: deptName,
    admitWard: wardName,
    dischargeDate: iso(out),
    dischargeHour: out && out[4] ? String(Number(out[4])) : '',
    dischargeDept: deptName,
    dischargeWard: wardName,
    stayDays: daysBetween(iso(dm), iso(out)),
    visitDiag,
    visitDiagCode: lookupDiagnosisCode(visitDiagTags[0]),
    mainDiag: primaryDiag,
    mainDiagCode: lookupDiagnosisCode(primaryDiag),
    otherDiags: Array.from({ length: 9 }, (_, i) => (
      otherDiagNames[i] ? { name: otherDiagNames[i], code: lookupDiagnosisCode(otherDiagNames[i]) } : {}
    )),
    /* 以下为病案首页必填项默认值：全自费 / 首次住院 / 入院途径 / 无过敏 / 非尸检 / 血型未查 / 甲级 / 医嘱离院 / 无再住院计划 */
    payType: '7.全自费',
    healthCardNo: '',
    admitCount: '1',
    admitRoute: ADMIT_ROUTE_CODES[String(p?.admissionRoute || '').trim()] || '',
    allergy: '1.无',
    autopsy: '2.否',
    bloodType: '6.未查',
    rh: '4.未查',
    quality: '1.甲',
    leaveType: '1.医嘱离院',
    reAdmit: '1.无',
    /* 三级医师签名与质控默认取住院记录上的分工医生 */
    signChief: p?.superiorDoctor || '乐可',
    signDirector: p?.director || '奶蛙',
    signAttending: p?.attendingDoctor || '乐漂',
    signResident: p?.primaryDoctor || '乐乐',
    signNurse: p?.primaryNurse || '',
    qcDoctor: p?.superiorDoctor || '乐可',
    qcNurse: p?.primaryNurse || '',
    qcDate: iso(out),
    surgeries: [{}, {}, {}, {}, {}, {}, {}, {}, {}],
  };
}

type Cell = [number, string, string?];

function row(cells: Cell[], cls = ''): string {
  const tds = cells
    .map(([span, text, c]) => {
      const klass = ['c', c].filter(Boolean).join(' ');
      return `<td colspan="${span}" class="${klass}">${text}</td>`;
    })
    .join('');
  return `<tr${cls ? ` class="${cls}"` : ''}>${tds}</tr>`;
}

/** 手术级别只保留「一级/二级/三级/四级」，兼容历史上带序号前缀的「2.二级」或纯数字「2」 */
export function normalizeSurgeryLevel(level?: string): string {
  const s = String(level || '').trim();
  if (!s) return '';
  const hit = s.match(/[一二三四]级/);
  if (hit) return hit[0];
  const digit = s.match(/^[1-4](?![0-9])/);
  if (digit) return ['', '一级', '二级', '三级', '四级'][Number(digit[0])] || '';
  return s.replace(/^\s*\d+\s*[.．、]\s*/, '');
}

/** 带方框的选项组：[序号, 选项文字] */
type BoxEntry = [string, string];

/** 按填写说明：有选择值时把序号填进「□」，不再在末尾追加「［…］」 */
function box(value: string | undefined, entries: BoxEntry[]): string {
  const s = String(value || '').trim();
  let no = '';
  if (s) {
    const lead = s.match(/^(\d+)/);
    if (lead && entries.some(([n]) => n === lead[1])) no = lead[1];
    else {
      const exact = entries.find(([, label]) => s === label);
      if (exact) no = exact[0];
      else {
        /* 长标签优先，避免「AB」被「A」抢先命中 */
        const hit = entries
          .filter(([, label]) => label && s.includes(label))
          .sort((a, b) => b[1].length - a[1].length)[0];
        if (hit) no = hit[0];
      }
    }
  }
  return no ? `<span class="rh-box">${no}</span>` : '□';
}

const BOX_ADMIT: BoxEntry[] = [['1', '急诊'], ['2', '门诊'], ['3', '其他医疗机构转入'], ['3', '其他医院转入'], ['9', '其他']];
const BOX_GENDER: BoxEntry[] = [['1', '男'], ['2', '女']];const BOX_MARRIAGE: BoxEntry[] = [['1', '未婚'], ['2', '已婚'], ['3', '丧偶'], ['4', '离婚'], ['9', '其他']];
const BOX_ALLERGY: BoxEntry[] = [['1', '无'], ['2', '有']];
const BOX_AUTOPSY: BoxEntry[] = [['1', '是'], ['2', '否']];
const BOX_BLOOD: BoxEntry[] = [['1', 'A'], ['2', 'B'], ['3', 'O'], ['4', 'AB'], ['5', '不详'], ['6', '未查']];
const BOX_RH: BoxEntry[] = [['1', '阴'], ['2', '阳'], ['3', '不详'], ['4', '未查']];
const BOX_QUALITY: BoxEntry[] = [['1', '甲'], ['2', '乙'], ['3', '丙']];
const BOX_LEAVE: BoxEntry[] = [['1', '医嘱离院'], ['2', '医嘱转院'], ['3', '社区'], ['4', '非医嘱离院'], ['5', '死亡'], ['9', '其他']];
const BOX_READMIT: BoxEntry[] = [['1', '无'], ['2', '有']];
const BOX_PAY: BoxEntry[] = [
  ['1', '城镇职工基本医疗保险'],
  ['2', '城镇居民基本医疗保险'],
  ['3', '新型农村合作医疗'],
  ['4', '贫困救助'],
  ['5', '商业医疗保险'],
  ['6', '全公费'],
  ['7', '全自费'],
  ['8', '其他社会保险'],
  ['9', '其他'],
];

/** 病案首页 HTML；v 为空时全部留空供手写 */
export function buildRecordHomeFormHtml(v?: RecordHomeValues | null): string {
  const d = v ?? {};
  const rows: string[] = [];

  const metaHtml = [
    '<div class="rh-meta">',
    `<div class="rh-meta-line">组织机构代码：NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>`,
    `<div class="rh-meta-line">医疗付费方式：${box(d.payType, BOX_PAY)}</div>`,
    '<div class="rh-meta-line rh-meta-line3">',
    `<span>健康卡号：${f(d.healthCardNo, 11)}</span>`,
    `<span>第${f(d.admitCount, 2)}次住院</span>`,
    `<span>病案号：${f(d.recordNo, 10)}</span>`,
    '</div>',
    '</div>',
  ].join('');

  rows.push(row([
    [8, `姓名　${f(d.name, 6)}`, 'lab'],
    [12, `性别　${box(d.gender, BOX_GENDER)} 1.男 2.女`, 'lab sm'],
    [10, `出生日期　${d.birthDate ? cnDate(d.birthDate) : `${L(2)}年${L(1)}月${L(1)}日`}`, 'lab sm'],
    [5, `年龄　${f(d.age, 3)}`, 'lab sm'],
    [5, `国籍　${f(d.nationality, 3)}`, 'lab sm'],
  ]));
  rows.push(row([
    [16, `（年龄不足1周岁的）年龄　${f(d.ageUnder1, 3)}月${L(2)}`, 'lab sm'],
    [16, `新生儿出生体重　${f(d.birthWeight, 4)}克`, 'lab sm'],
    [8, `新生儿入院体重　${f(d.admitWeight, 4)}克`, 'lab sm'],
  ]));
  rows.push(row([
    [16, `出生地　${areaText(d.birthPlace, 4, 3, 2)}`, 'lab sm'],
    [16, `籍贯　${areaText(d.nativePlace, 4, 3, null)}`, 'lab sm'],
    [8, `民族　${f(d.nation, 3)}`, 'lab sm'],
  ]));
  rows.push(row([
    [11, `身份证号　${f(d.idCard, 8)}`, 'lab sm'],
    [5, `职业　${codeText(d.occupation, 2, OCCUPATION_CODES)}`, 'lab sm'],
    [24, `婚姻　${box(d.marriage, BOX_MARRIAGE)} 1.未婚 2.已婚 3.丧偶 4.离婚 9.其他`, 'lab sm'],
  ]));
  rows.push(row([
    [20, `现住址　${areaText(d.address, 4, 3, 2)}`, 'lab sm'],
    [12, `电话　${f(d.phone, 5)}`, 'lab sm'],
    [8, `邮编　${f(d.zip, 4)}`, 'lab sm'],
  ]));
  rows.push(row([
    [32, `户口地址　${areaText(d.hukouAddress, 4, 3, 2)}`, 'lab sm'],
    [8, `邮编　${f(d.hukouZip, 4)}`, 'lab sm'],
  ]));
  rows.push(row([
    [20, `工作单位及地址　${f(d.workUnit, 8)}`, 'lab sm'],
    [12, `单位电话　${f(d.workPhone, 5)}`, 'lab sm'],
    [8, `邮编　${f(d.workZip, 4)}`, 'lab sm'],
  ]));
  rows.push(row([
    [10, `联系人姓名　${f(d.contactName, 5)}`, 'lab sm'],
    [10, `关系　${codeLabel(d.contactRelation, 1, RELATION_CODES)}`, 'lab sm'],
    [12, `地址　${f(d.contactAddress, 8)}`, 'lab sm'],
    [8, `电话　${f(d.contactPhone, 4)}`, 'lab sm'],
  ]));
  /* 入院途径：方框内填序号，不再在末尾追加「［…］」 */
  rows.push(row([[40,
    `入院途径　${box(d.admitRoute, BOX_ADMIT)} 1.急诊　2.门诊　3.其他医疗机构转入　9.其他`,
    'lab sm']]));
  rows.push(row([
    [12, `入院时间　${f(cnDate(d.admitDate, d.admitHour), 0) || `${L(4)}年${L(2)}月${L(2)}日${L(2)}时`}`, 'lab sm'],
    [8, `入院科别　${f(d.admitDept, 4)}`, 'lab sm'],
    [8, `病房　${f(canonicalWardName(d.admitWard) && canonicalWardName(d.admitWard) !== d.admitDept ? canonicalWardName(d.admitWard) : '', 4)}`, 'lab sm wrap'],
    [12, `转科科别　${f(d.transferDept, 3)}`, 'lab sm wrap'],
  ]));
  rows.push(row([
    [14, `出院时间　${f(cnDate(d.dischargeDate, d.dischargeHour), 0) || `${L(4)}年${L(2)}月${L(2)}日${L(2)}时`}`, 'lab sm'],
    [8, `出院科别　${f(d.dischargeDept, 4)}`, 'lab sm'],
    [10, `病房　${f(canonicalWardName(d.dischargeWard) && canonicalWardName(d.dischargeWard) !== d.dischargeDept ? canonicalWardName(d.dischargeWard) : '', 4)}`, 'lab sm'],
    [8, `实际住院　${f(d.stayDays, 2)}天`, 'lab sm'],
  ]));
  rows.push(row([
    [34, `门（急）诊诊断　${f(d.visitDiag, 10)}`, 'lab sm diag'],
    [6, `疾病编码　${f(d.visitDiagCode, 6)}`, 'lab sm'],
  ]));
  rows.push(row([
    [14, '出院诊断', 'hdr'],
    [3, '疾病编码', 'hdr'],
    [3, '入院病情', 'hdr'],
    [14, '出院诊断', 'hdr'],
    [3, '疾病编码', 'hdr'],
    [3, '入院病情', 'hdr'],
  ]));
  const others: RecordHomeOtherDiag[] = Array.isArray(d.otherDiags) ? d.otherDiags : [];
  /* 出院诊断 5 行 × 2 栏：左栏为 主要诊断 + 其他诊断 1–4，右栏为 其他诊断 5–9 */
  for (let i = 0; i < 5; i += 1) {
    const leftLabel = i === 0 ? '主要诊断：' : '其他诊断：';
    const leftName = i === 0 ? esc(d.mainDiag || '') : esc(others[i - 1]?.name || '');
    const leftCode = i === 0 ? esc(d.mainDiagCode || '') : esc(others[i - 1]?.code || '');
    const leftStatus = i === 0 ? diagStatusText(d.mainStatus) : diagStatusText(others[i - 1]?.status);
    const r = others[i + 4] || {};
    rows.push(row([
      [14, `${leftLabel}${leftName}`, 'lab sm diag'],
      [3, leftCode, 'ctr sm'],
      [3, leftStatus, 'ctr sm'],
      [14, `其他诊断：${esc(r.name || '')}`, 'lab sm diag'],
      [3, esc(r.code || ''), 'ctr sm'],
      [3, diagStatusText(r.status), 'ctr sm'],
    ]));
  }
  rows.push(row([[40, '入院病情：1.有，2.临床未确定，3.情况不明，4.无', 'lab sm']]));
  rows.push(row([
    [24, `损伤、中毒的外部原因　${f(d.injury, 8)}`, 'lab sm'],
    [16, `疾病编码　${f(d.injuryCode, 6)}`, 'lab sm'],
  ]));
  rows.push(row([
    [24, `病理诊断：${f(d.pathology, 10)}`, 'lab sm'],
    [9, `疾病编码　${f(d.pathologyCode, 5)}`, 'lab sm'],
    [7, `病理号　${f(d.pathologyNo, 3)}`, 'lab sm'],
  ]));
  rows.push(row([
    [24, `药物过敏　${box(d.allergy, BOX_ALLERGY)} 1.无　2.有，过敏药物：${f(d.allergyDrug, 6)}`, 'lab sm'],
    [16, `死亡患者尸检　${box(d.autopsy, BOX_AUTOPSY)} 1.是　2.否`, 'lab sm'],
  ]));
  rows.push(row([
    [24, `血型　${box(d.bloodType, BOX_BLOOD)} 1.A　2.B　3.O　4.AB　5.不详　6.未查`, 'lab sm'],
    [16, `Rh　${box(d.rh, BOX_RH)} 1.阴　2.阳　3.不详　4.未查`, 'lab sm'],
  ]));
  rows.push(row([
    [10, `科主任${d.signChief ? `　${esc(d.signChief)}` : ''}`, 'signc'],
    [10, `主任（副主任）医师${d.signDirector ? `　${esc(d.signDirector)}` : ''}`, 'signc'],
    [10, `主治医师${d.signAttending ? `　${esc(d.signAttending)}` : ''}`, 'signc'],
    [10, `住院医师${d.signResident ? `　${esc(d.signResident)}` : ''}`, 'signc'],
  ]));
  rows.push(row([
    [10, `责任护士${d.signNurse ? `　${esc(d.signNurse)}` : ''}`, 'signc'],
    [10, `进修医师${d.signTrainee ? `　${esc(d.signTrainee)}` : ''}`, 'signc'],
    [10, `实习医师${d.signIntern ? `　${esc(d.signIntern)}` : ''}`, 'signc'],
    [10, `编码员${d.signCoder ? `　${esc(d.signCoder)}` : ''}`, 'signc'],
  ]));
  rows.push(row([
    [15, `病案质量　${box(d.quality, BOX_QUALITY)} 1.甲　2.乙　3.丙`, 'lab sm'],
    [7, `质控医师${d.qcDoctor ? `　${esc(d.qcDoctor)}` : ''}`, 'signc'],
    [9, `质控护士${d.qcNurse ? `　${esc(d.qcNurse)}` : ''}`, 'signc sm wrap'],
    [9, `质控日期　${d.qcDate ? cnDate(d.qcDate) : '年　月　日'}`, 'signc sm wrap'],
  ]));
  rows.push(row([
    [5, '手术及<br>操作编码', 'hdr'],
    [6, '手术及<br>操作日期', 'hdr'],
    [4, '手术级别', 'hdr'],
    [7, '手术及操作名称', 'hdr'],
    [3, '术者', 'hdr'],
    [3, 'Ⅰ助', 'hdr'],
    [3, 'Ⅱ助', 'hdr'],
    [4, '切口愈合<br>等级', 'hdr'],
    [2, '麻醉<br>方式', 'hdr'],
    [3, '麻醉医师', 'hdr'],
  ]));
  const surs: RecordHomeSurgery[] = Array.isArray(d.surgeries) ? d.surgeries : [];
  for (let i = 0; i < 9; i += 1) {
    const s = surs[i] ?? {};
    rows.push(row([
      [5, esc(s.code || ''), 'ctr'],
      [6, s.date ? cnDate(s.date) : '', 'ctr sm'],
      [4, esc(normalizeSurgeryLevel(s.level)), 'ctr'],
      [7, esc(s.name || ''), 'lab sm'],
      [3, esc(s.surgeon || ''), 'ctr sm'],
      [3, esc(s.a1 || ''), 'ctr sm'],
      [3, esc(s.a2 || ''), 'ctr sm'],
      [4, esc(s.cut || ''), 'ctr sm'],
      [2, esc(s.anesthesia || ''), 'ctr sm'],
      [3, esc(s.anesthesiologist || ''), 'ctr sm'],
    ]));
  }
  rows.push(row([[40,
    `离院方式　${box(d.leaveType, BOX_LEAVE)} 1.医嘱离院　2.医嘱转院，拟接收医疗机构名称：${f(d.leaveName, 8)}` +
    '<br>3.医嘱转社区卫生服务机构/乡镇卫生院，拟接收医疗机构名称：' + L(6) +
    '　4.非医嘱离院　5.死亡　9.其他', 'lab sm']]));
  rows.push(row([[40, `是否有出院31天内再住院计划　${box(d.reAdmit, BOX_READMIT)} 1.无　2.有，目的：${f(d.reAdmitPurpose, 8)}`, 'lab sm']]));
  rows.push(row([[40,
    `颅脑损伤患者昏迷时间：　入院前　${f(d.comaPreD, 1)}天　${f(d.comaPreH, 1)}小时　${f(d.comaPreM, 1)}分钟　　入院后　${f(d.comaPostD, 1)}天　${f(d.comaPostH, 1)}小时　${f(d.comaPostM, 1)}分钟`,
    'lab sm']]));
  rows.push(row([[40, `住院费用（元）：总费用${f(d.totalFee, 6)}（自付金额：${f(d.selfFee, 5)}）`, 'lab']]));
  rows.push(row([[40, [
    `1. 综合医疗服务类：　（1）一般医疗服务费：${f(d.generalServiceFee, 2)}　（2）一般治疗操作费：${f(d.treatmentOpFee, 2)}　（3）护理费：${f(d.nursingFee, 2)}`,
    `　　（4）其他费用：${f(d.otherServiceFee, 2)}`,
    `2. 诊断类：　（5）病理诊断费：${L(2)}　（6）实验室诊断费：${f(d.labFee, 2)}　（7）影像学诊断费：${f(d.imagingFee, 2)}`,
    `　　（8）临床诊断项目费：${f(d.clinicalDiagFee, 2)}`,
    `3. 治疗类：　（9）非手术治疗项目费：${f(d.nonSurgeryFee, 2)}（临床物理治疗费：${L(2)}）`,
    `　　（10）手术治疗费：${f(d.surgeryFee, 2)}（麻醉费：${L(2)}　手术费：${L(2)}）`,
    `4. 康复类：　（11）康复费：${L(2)}`,
    `5. 中医类：　（12）中医治疗费：${L(2)}`,
  ].join('<br>'), 'val fee-cell sm']], 'fee-head'));
  /* 中医类与西药类同属住院费用明细的连续内容，第二行不画上边框 */
  rows.push(row([[40, [
    `6. 西药类：　（13）西药费：${f(d.westernDrugFee, 2)}（抗菌药物费用：${L(2)}）`,
    `7. 中药类：　（14）中成药费：${L(2)}　（15）中草药费：${L(2)}`,
    `8. 血液和血液制品类：　（16）血费：${L(2)}　（17）白蛋白类制品费：${L(2)}　（18）球蛋白类制品费：${L(2)}`,
    `　　（19）凝血因子类制品费：${L(2)}　（20）细胞因子类制品费：${L(2)}`,
    `9. 耗材类：　（21）检查用一次性医用材料费：${L(2)}　（22）治疗用一次性医用材料费：${L(2)}`,
    `　　（23）手术用一次性医用材料费：${L(2)}`,
    `10. 其他类：　（24）其他费：${f(d.otherFee, 2)}`,
  ].join('<br>'), 'val fee-cell sm']], 'fee-cont'));
  rows.push(row([[40, [
    '说明：　（一）医疗付费方式　1.城镇职工基本医疗保险　2.城镇居民基本医疗保险　3.新型农村合作医疗　4.贫困救助　5.商业医疗保险　6.全公费　7.全自费　8.其他社会保险　9.其他',
    '（二）凡可由医院信息系统提供住院费用清单的，住院病案首页中可不填写“住院费用”。',
  ].join('<br>'), 'val fee-cell tiny']]));

  const table = `<div class="rh-frame"><table class="rh-form"><colgroup>${'<col style="width:2.5%">'.repeat(40)}</colgroup><tbody>${rows.join('')}</tbody></table></div>`;
  return metaHtml + table;
}
