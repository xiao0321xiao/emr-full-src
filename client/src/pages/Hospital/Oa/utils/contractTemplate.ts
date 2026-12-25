// OA 合同管理 —— 劳务合同正文模板（按职位目录逐岗位生成，每个职位一份独立模板）
import emblemPng from '@client/src/assets/hospital/nailong-emblem.png';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import type { OaContract, PositionFamily } from './contractTypes';
import { findPosition, seriesOfPosition, SERIES_SPECIAL_TERMS } from './positionCatalog';

const BLANK = '　　　　　　';

export function esc(v: string): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 下划线填空：填了内容也保留横线（打印后能看到待填位置与填写内容的分界） */
const UNDERLINE = 'border-bottom:1px solid #111;padding:0 2px;';

/** 可点编辑字段：正文里所有横线都带 data-field，点开弹窗即可改 */
function f(c: OaContract, key: string, fallback = BLANK): string {
  const raw = (c as unknown as Record<string, unknown>)[key];
  const t = typeof raw === 'string' ? raw.trim() : '';
  const inner = t ? esc(t) : fallback;
  return `<span class="cf" data-field="${key}" style="${UNDERLINE}cursor:pointer;">${inner}</span>`;
}

/** 可点编辑的日期字段，按“YYYY年M月D日”显示 */
function dateField(c: OaContract, key: string, empty = '＿＿＿＿年＿＿月＿＿日'): string {
  const raw = String(((c as unknown as Record<string, unknown>)[key] as string) || '').trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  const inner = m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : empty;
  return `<span class="cf" data-field="${key}" style="${UNDERLINE}cursor:pointer;">${inner}</span>`;
}

/** 金额字段：填纯数字时自动补中文大写，填文字说明（如“夜班80奶币/个”）时原样显示 */
function moneyField(c: OaContract, key: string, fallback = BLANK): string {
  const raw = String(((c as unknown as Record<string, unknown>)[key] as string) || '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return f(c, key, fallback);
  const upper = amountToChineseUpper(raw);
  const shown = `奶币 ${groupDigits(raw)} 元（大写：奶币${upper}）`;
  return `<span class="cf" data-field="${key}" style="${UNDERLINE}cursor:pointer;">${esc(shown)}</span>`;
}

/** 字段中文名（弹窗标题）与输入类型 */
export const CONTRACT_FIELD_META: Record<string, { label: string; kind: 'text' | 'number' | 'date' | 'textarea' }> = {
  name: { label: '乙方姓名', kind: 'text' },
  gender: { label: '性别', kind: 'text' },
  idCard: { label: '乙方身份证号', kind: 'text' },
  address: { label: '乙方住址', kind: 'text' },
  phone: { label: '乙方联系电话', kind: 'text' },
  title: { label: '职称', kind: 'text' },
  certNo: { label: '执业（专业）证书编号', kind: 'text' },
  position: { label: '聘用岗位', kind: 'text' },
  dept: { label: '科室', kind: 'text' },
  startDate: { label: '起始日期', kind: 'date' },
  endDate: { label: '结束日期', kind: 'date' },
  signDate: { label: '签订日期', kind: 'date' },
  probationMonths: { label: '考察期（月）', kind: 'number' },
  weeklyHours: { label: '每周工时（小时）', kind: 'number' },
  payAmount: { label: '月劳务报酬（奶币）', kind: 'number' },
  payDay: { label: '每月支付日', kind: 'number' },
  penaltyMonths: { label: '违约金（月报酬）', kind: 'number' },
  insurance: { label: '保险险种与保额', kind: 'text' },
  partyAAddress: { label: '甲方住所', kind: 'text' },
  partyALegal: { label: '甲方法定代表人', kind: 'text' },
  partyAContact: { label: '甲方联系人', kind: 'text' },
  partyAPhone: { label: '甲方联系电话', kind: 'text' },
  feeBearer: { label: '培训/继续教育费用承担方（甲/乙）', kind: 'text' },
  noticeDays: { label: '提前通知天数', kind: 'number' },
  shiftSubsidy: { label: '夜班/值班/节假日补贴标准', kind: 'text' },
  extraWorkPay: { label: '延长工作时间或额外任务报酬', kind: 'text' },
  failTimes: { label: '连续月度考核不合格次数', kind: 'number' },
  cureDays: { label: '催告后仍未支付的天数', kind: 'number' },
  customTerms: { label: '其他约定（一行一条）', kind: 'textarea' },
};

function v(text: string | undefined, fallback = BLANK): string {
  const t = (text ?? '').trim();
  if (t) return `<span style="${UNDERLINE}">${esc(t)}</span>`;
  return fallback;
}

function dateV(d: string): string {
  if (!d) return '＿＿＿＿年＿＿月＿＿日';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) return `<span style="${UNDERLINE}">${esc(d)}</span>`;
  return `<span style="${UNDERLINE}">${m[1]}年${Number(m[2])}月${Number(m[3])}日</span>`;
}

const DIGITS = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
const SMALL_UNITS = ['', '拾', '佰', '仟'];
const GROUP_UNITS = ['', '万', '亿', '万亿', '亿亿'];

/** 四位一组的数字串（可含前导零）转大写，零位只保留一个“零” */
function groupToChinese(group: string): string {
  let out = '';
  let zeroPending = false;
  for (let i = 0; i < group.length; i += 1) {
    const d = Number(group[i]);
    const unit = SMALL_UNITS[group.length - 1 - i];
    if (!d) {
      if (out) zeroPending = true;
      continue;
    }
    if (zeroPending) {
      out += '零';
      zeroPending = false;
    }
    out += DIGITS[d] + unit;
  }
  return out;
}

/**
 * 整数金额转中文大写（奶币）。
 * 按字符串逐位处理，不受 JS 数字精度限制：奶币数字再大也能换算（远超 1 亿、1 万亿）。
 * 无有效数字返回空串。
 */
export function toChineseAmount(input: number | string): string {
  const raw = typeof input === 'number' ? (Number.isFinite(input) ? Math.floor(input).toFixed(0) : '') : String(input ?? '');
  const digits = raw.replace(/[^\d]/g, '').replace(/^0+/, '');
  if (!digits) return '';
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= 4) {
    groups.unshift(digits.slice(Math.max(0, end - 4), end));
  }
  if (groups.length > GROUP_UNITS.length) return '';
  let out = '';
  let pendingZero = false;
  for (let i = 0; i < groups.length; i += 1) {
    const group = groups[i];
    const groupIndex = groups.length - 1 - i;
    if (/^0+$/.test(group)) {
      if (out) pendingZero = true;
      continue;
    }
    if (out && Number(group) < 1000) pendingZero = true;
    if (pendingZero && out) out += '零';
    pendingZero = false;
    out += groupToChinese(group) + GROUP_UNITS[groupIndex];
  }
  return out.replace(/零+$/, '');
}

/** 金额（含角分）转大写，如 12345.6 → 壹万贰仟叁佰肆拾伍元陆角；无有效金额返回空串 */
export function amountToChineseUpper(input: string | number): string {
  const raw = String(input ?? '').replace(/[^\d.]/g, '');
  if (!raw) return '';
  const [intRaw, decRaw = ''] = raw.split('.');
  const intDigits = intRaw.replace(/^0+/, '');
  const jiao = Number(decRaw[0] || 0);
  const fen = Number(decRaw[1] || 0);
  const intUpper = intDigits ? toChineseAmount(intDigits) : '';
  if (!intUpper && !jiao && !fen) return '';
  let out = intUpper ? `${intUpper}元` : '';
  if (!jiao && !fen) return `${out || '零元'}整`;
  if (jiao) out += `${DIGITS[jiao]}角`;
  if (fen) out += `${DIGITS[fen]}分`;
  else if (jiao) out += '整';
  return out;
}

/** 千分位显示（按字符串分组，避免超大数字精度丢失） */
export function groupDigits(raw: string): string {
  const digits = String(raw ?? '').replace(/[^\d.]/g, '');
  if (!digits) return '';
  const [intRaw, decRaw = ''] = digits.split('.');
  const intDigits = intRaw.replace(/^0+/, '') || '0';
  const grouped = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = decRaw.replace(/0+$/, '');
  return frac ? `${grouped}.${frac}` : grouped;
}

/** 签订日期显示：YYYY年M月D日，未填返回下划线 */
function signDateV(d: string | undefined): string {
  const date = (d || '').trim();
  if (!date) return '＿＿＿＿年＿＿月＿＿日';
  return dateV(date);
}


// ---------------- 岗位职责 ----------------

const NURSE_CHIEF_DUTIES = [
  '负责本护理单元护理质量与患者安全的日常管理，组织落实分级护理、查对、交接班、消毒隔离等护理核心制度。',
  '根据患者数量、病情轻重和护理工作量编排班次，合理调配护理人力，保证各班次护理力量满足临床需要。',
  '组织护理查房、护理会诊和疑难病例讨论，指导危重患者、大手术患者的护理方案制定与实施。',
  '检查护理文书书写质量，督促护理记录及时、准确、完整，纠正不规范记录。',
  '负责护理不良事件的登记、上报、原因分析与整改落实，组织护理安全隐患排查。',
  '组织护理人员业务培训、技术操作考核、新入职护士带教与实习护生临床教学。',
  '负责护理耗材、急救药品、抢救车及仪器设备的请领、保管、检查与维护，保证处于备用状态。',
  '配合医院感染管理、医疗质量管理、等级评审及各类专项检查，落实整改要求。',
  '参与医护协同，协调护患关系，处理护理服务投诉并提出改进措施。',
  '完成甲方交办的其他护理管理事项。',
];

const NURSE_HEAD_DUTIES = [
  '负责本病区护理工作的组织与实施，落实分级护理、查对、交接班、消毒隔离等护理核心制度。',
  '按患者数量与病情编排班次，合理调配护理人力，遇抢救、突发事件及时调整人员。',
  '组织病区护理查房与业务学习，指导危重、疑难患者的护理，审核护理计划。',
  '检查护理文书与医嘱执行情况，督促护理记录及时、准确、完整。',
  '负责病区护理不良事件的登记、上报、分析与整改，组织护理安全隐患排查。',
  '负责病区药品、耗材、抢救车及仪器设备的清点、保管与检查，保证处于备用状态。',
  '组织病区护士技术操作考核、带教与实习护生临床教学。',
  '协调医护、护患关系，处理护理服务投诉，完成护理部及科室交办的其他工作。',
];

const NURSE_STAFF_DUTIES = [
  '按照护理常规和技术操作规范，为患者提供基础护理、专科护理与生活照护。',
  '严格执行查对制度，准确执行医嘱，按时完成给药、输液、注射、输血等治疗操作。',
  '巡视病房，观察患者病情变化及治疗反应，发现异常及时报告医师并配合处理。',
  '规范书写护理记录、体温单及各类评估表单，做到及时、准确、完整。',
  '落实消毒隔离与医院感染防控措施，规范处置医疗废物。',
  '开展患者及家属的健康宣教、康复指导与心理护理。',
  '参与危重患者抢救，做好抢救记录与抢救车、仪器的班班交接。',
  '严格执行交接班制度，完成护士长交办的其他护理工作。',
];

const DOCTOR_SENIOR_DUTIES = [
  '负责本专业组疑难、危重患者的查房、会诊与诊疗方案制定，指导下级医师开展诊疗工作。',
  '主持或者参与三级查房、疑难病例讨论、术前讨论与死亡病例讨论，提出诊疗意见。',
  '决定患者的入院、转科、转院、手术及特殊检查治疗，审核重要诊疗措施的必要性与风险。',
  '审核下级医师书写的病历、医嘱、出院记录等医疗文书，督促病历质量持续改进。',
  '组织本专业医疗质量与安全管理，落实首诊负责、三级查房、会诊、危重患者抢救、值班交接班等核心制度。',
  '坚持合理检查、合理用药、合理治疗，执行临床路径、医保政策与抗菌药物分级管理规定。',
  '承担教学、科研及住院医师规范化培训带教任务，组织开展业务学习与新技术应用。',
  '参与医院感染防控、传染病报告、医疗不良事件上报与整改。',
  '完成甲方交办的其他医疗管理事项。',
];

const DOCTOR_ATTENDING_DUTIES = [
  '承担分管患者的日常诊疗工作，独立完成本专业常见病、多发病的诊断、治疗与病情评估。',
  '按时查房，及时掌握患者病情变化，调整诊疗方案，遇疑难危重患者及时请示上级医师。',
  '规范书写入院记录、病程记录、手术记录、出院记录等医疗文书，审核下级医师书写的病历。',
  '参加会诊、抢救、值班及交接班，负责分管患者的术前准备、术后观察与并发症处理。',
  '开展本专业常规操作与手术，严格执行手术分级管理与术前讨论、知情同意制度。',
  '参与临床路径、单病种质控、医保费用控制与医疗质量持续改进工作。',
  '承担实习医师、住院医师的临床带教与业务指导。',
  '完成科室交办的其他医疗工作。',
];

const DOCTOR_RESIDENT_DUTIES = [
  '在上级医师指导下负责分管患者的诊疗工作，按时完成查房、病程记录与医嘱执行。',
  '采集病史、进行体格检查，按规定时限完成入院记录、首次病程记录等医疗文书。',
  '观察患者病情变化，及时报告上级医师，配合完成危重患者抢救。',
  '参加科室查房、病例讨论、值班与交接班，做好交接班记录。',
  '在上级医师指导下完成本专业常规操作，落实查对与知情同意制度。',
  '规范粘贴检查报告、整理病历资料，保证病历完整、可追溯。',
  '做好医患沟通与健康宣教，及时回应患者及家属的合理诉求。',
  '完成科室交办的其他医疗工作。',
];

const PHARMACIST_DUTIES = [
  '负责处方审核与调配，对不合理处方提出干预意见并记录。',
  '为患者提供用药交代与用药咨询，开展合理用药宣教。',
  '负责药品的请领、验收、储存、养护与效期管理，保证药品质量。',
  '执行麻醉药品、精神药品及高警示药品的专管制度，做到账物相符。',
  '开展抗菌药物、重点监控药品的专项点评与用药监测。',
  '收集、上报药品不良反应，配合临床处理用药差错。',
  '参与临床药学查房、会诊与用药方案制定。',
  '完成科室交办的其他药学工作。',
];

const TECHNICIAN_DUTIES = [
  '按照操作规程完成标本采集、接收、处理与检测，严格执行查对与标识制度。',
  '负责本岗位仪器设备的日常操作、校准、维护与故障报修，保证设备处于可用状态。',
  '开展室内质量控制与室间质评，对失控结果及时分析、纠正并记录。',
  '审核检验、检查报告，保证结果准确、及时，按规定报告危急值。',
  '落实生物安全与消毒隔离要求，规范处置标本、废弃物与污染物。',
  '负责试剂、耗材的请领、验收、储存与效期管理。',
  '配合临床开展新项目，参与技术培训与业务学习。',
  '完成科室交办的其他技术工作。',
];

export function dutiesFor(contract: OaContract): string[] {
  const hit = findPosition(contract.position);
  if (hit) return hit.duties;
  const pos = contract.position || '';
  if (pos.includes('护师') || pos.includes('护士') || pos.includes('助产')) {
    if (pos.includes('主任')) return NURSE_CHIEF_DUTIES;
    if (pos.includes('长') || pos.includes('主管')) return NURSE_HEAD_DUTIES;
    return NURSE_STAFF_DUTIES;
  }
  if (pos.includes('医师')) {
    if (pos.includes('主任') || pos.includes('副主任')) return DOCTOR_SENIOR_DUTIES;
    if (pos.includes('主治')) return DOCTOR_ATTENDING_DUTIES;
    return DOCTOR_RESIDENT_DUTIES;
  }
  if (pos.includes('药师')) return PHARMACIST_DUTIES;
  if (pos.includes('技师') || pos.includes('检验') || pos.includes('影像')) return TECHNICIAN_DUTIES;
  return NURSE_STAFF_DUTIES;
}

/** 该职位的考核要点（写入合同考核条款） */
export function assessmentFor(contract: OaContract): string[] {
  return findPosition(contract.position)?.assessment ?? [];
}

/** 该职位要求的资质文字（写入第五条） */
export function certFor(contract: OaContract): string {
  return findPosition(contract.position)?.cert ?? '';
}

function familyOf(contract: OaContract): PositionFamily {
  const series = seriesOfPosition(contract.position);
  if (series === 'medical') return 'doctor';
  if (series === 'nursing') return 'nurse';
  if (series === 'pharmacy' || series === 'tech') return 'tech';
  if (series === 'admin') return 'admin';
  if (series === 'publichealth') return 'publichealth';
  return 'support';
}

// ---------------- 条款 ----------------

export interface ContractBlock {
  title: string;
  items: string[];
  bold?: boolean;
}

/** 第十五条「其他约定」手工补充条款：一行一条，自动编号（七）（八）…… */
const CUSTOM_TERM_NUMS = ['七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'];

function customTermItems(c: OaContract): string[] {
  const raw = String(c.customTerms || '');
  const lines = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  return lines.map((t, i) => {
    const label = CUSTOM_TERM_NUMS[i] || String(i + 7);
    const body = t.replace(/^（[一二三四五六七八九十]+）\s*/, '');
    return `（${label}）${esc(body)}`;
  });
}

export function buildSections(c: OaContract): ContractBlock[] {
  const family = familyOf(c);
  const isRehire = c.type === 'rehire';
  const payRaw = (c.payAmount || '').replace(/[^\d.]/g, '');
  const payUpperRaw = amountToChineseUpper(payRaw);
  const payUpper = payUpperRaw ? `奶币${payUpperRaw}` : '奶币＿＿＿＿＿＿＿＿元整';
  const payText =
    payRaw && Number(payRaw) > 0
      ? `奶币 ${f(c, 'payAmount', groupDigits(payRaw))} 元（大写：${payUpper}）`
      : `奶币${f(c, 'payAmount', BLANK)}元（大写：${payUpper}）`;
  const hours = `${f(c, 'weeklyHours', '40')} 小时`;
  const probation = f(c, 'probationMonths', '＿＿');
  const payDay = f(c, 'payDay', '＿＿');
  const penalty = f(c, 'penaltyMonths', '＿＿');

  const series = seriesOfPosition(c.position);
  const certText = certFor(c);
  const certClause =
    series === 'medical'
      ? [
          '（一）乙方应当持有有效的《医师资格证书》《医师执业证书》，并在本合同期限内保持执业注册有效、执业范围与所聘岗位相符、执业地点与甲方一致。',
          ...(certText ? [`（二）本岗位要求的资质为：${certText}，乙方应当在提供劳务前提交原件核验并留复印件备查。`] : []),
          '（三）乙方应当按照奶龙国规定参加继续医学教育、医师定期考核与业务培训；相关费用由' + `${f(c, 'feeBearer', '＿')}方承担。`,
          '（四）乙方的职称、学历、健康证明等资料发生变化的，应当在10日内书面告知甲方。',
          '（五）乙方不再具备相应执业资格的，本合同自资格失效之日起终止，双方按实际提供劳务的时间结算费用。',
        ]
      : series === 'nursing'
        ? [
            '（一）乙方应当持有有效的《护士执业证书》，并在本合同期限内保持执业注册有效、执业地点与甲方一致。',
            ...(certText ? [`（二）本岗位要求的资质为：${certText}，乙方应当在提供劳务前提交原件核验并留复印件备查。`] : []),
            '（三）乙方应当按照奶龙国规定参加继续教育、业务培训与考核，取得规定的学分；相关费用由' + `${f(c, 'feeBearer', '＿')}方承担。`,
            '（四）乙方的职称、学历、健康证明等资料发生变化的，应当在10日内书面告知甲方。',
            '（五）乙方不再具备相应执业资格的，本合同自资格失效之日起终止，双方按实际提供劳务的时间结算费用。',
          ]
        : series === 'pharmacy' || series === 'tech'
          ? [
              '（一）乙方应当持有与所聘岗位相符的专业技术资格证书或者执业证书，并在本合同期限内保持有效。',
              ...(certText ? [`（二）本岗位要求的资质为：${certText}，乙方应当在提供劳务前提交原件核验并留复印件备查。`] : []),
              '（三）乙方应当按照奶龙国规定参加继续教育、岗位培训与技能考核；相关费用由' + `${f(c, 'feeBearer', '＿')}方承担。`,
              '（四）乙方的职称、学历、健康证明等资料发生变化的，应当在10日内书面告知甲方。',
              '（五）乙方不再具备相应岗位资格的，本合同自资格失效之日起终止，双方按实际提供劳务的时间结算费用。',
            ]
          : [
              `（一）乙方应当具备履行${f(c, 'position', '本岗位')}职责所需的身体条件、职业素养与相应资格，并如实提供学历、职称、资格证书等材料。`,
              ...(certText ? [`（二）本岗位要求的资质为：${certText}，乙方应当在提供劳务前提交原件核验并留复印件备查。`] : []),
              '（三）乙方应当按照甲方安排参加岗位培训、继续教育与考核；相关费用由' + `${f(c, 'feeBearer', '＿')}方承担。`,
              '（四）乙方的学历、职称、健康证明等资料发生变化的，应当在10日内书面告知甲方。',
              '（五）乙方不符合岗位资质要求或者提供虚假材料的，甲方可以解除本合同，不承担违约责任。',
            ];

  const guideDept =
    series === 'nursing'
      ? '护理部'
      : series === 'medical'
        ? '医务科'
        : series === 'pharmacy'
          ? '药剂科'
          : series === 'tech'
            ? '医技科室'
            : series === 'publichealth'
              ? '院感科或者公共卫生科'
              : series === 'admin'
                ? '院办'
                : '后勤科';

  const safetyFirst =
    family === 'tech'
      ? '（一）乙方应当严格执行查对、标本标识、报告审核与危急值报告等制度，按照技术操作规范提供劳务。'
      : family === 'doctor'
        ? '（一）乙方应当严格执行首诊负责、三级查房、会诊、危重患者抢救、术前讨论、查对、病历书写、值班交接班等医疗核心制度，按照诊疗规范提供劳务。'
        : '（一）乙方应当严格执行查对制度、交接班制度、分级护理制度、消毒隔离制度等护理核心制度，按照护理常规和技术规范提供劳务。';

  const duties = dutiesFor(c);
  const dutyItems = duties.slice(0, 8).map((d, i) => `${i + 1}.${d}`);
  const assessItems = assessmentFor(c);
  const seriesTerms = SERIES_SPECIAL_TERMS[series];

  const sections: ContractBlock[] = [
    {
      title: '第一条　服务内容与岗位职责',
      items: [
        `（一）甲方聘用乙方担任${f(c, 'position', '＿＿＿＿')}，工作部门为${f(c, 'dept', '＿＿＿＿＿＿')}，业务上接受${guideDept}指导，日常向所在科室负责人报告工作。`,
        '（二）乙方的岗位职责包括：',
        ...dutyItems,
        '（三）乙方应当亲自提供本合同约定的劳务，未经甲方书面同意，不得将劳务转由他人完成或者由他人代为履行。',
      ],
    },
    {
      title: '第二条　服务期限',
      items: [
        `（一）本合同服务期限自${dateField(c, 'startDate')}起至${dateField(c, 'endDate')}止。`,
        isRehire
          ? `（二）乙方系甲方退休返聘人员，本合同不设考察期。甲方认为乙方不能胜任岗位要求的，可以提前${f(c, 'noticeDays', '＿＿')}日书面通知乙方终止本合同，并按乙方实际提供劳务的时间结算劳务报酬。`
          : `（二）前${probation}个月为考察期。考察期内甲方认为乙方不能胜任岗位要求的，可以提前${f(c, 'noticeDays', '＿＿')}日书面通知乙方终止本合同，并按乙方实际提供劳务的时间结算劳务报酬。`,
        '（三）服务期限届满前30日，双方可以协商续签；未续签的，本合同于期限届满之日终止。',
      ],
    },
    {
      title: '第三条　服务地点与工作时间',
      items: [
        '（一）服务地点为甲方院区及所属科室。因工作需要，甲方可以安排乙方在甲方分支机构或者协作单位短期提供劳务，乙方应当服从。',
        `（二）乙方按甲方排班表提供劳务，原则上每周不超过${hours}。因抢救、突发公共卫生事件、危重患者救治等需要延长工作时间的，乙方应当配合，甲方按第四条第（四）项支付相应报酬或者安排调休。`,
        '（三）乙方享有奶龙国规定的休息休假权利，具体休息时间由甲方结合排班确定；乙方因个人事务需要请假的，应当提前向甲方提出书面申请。',
      ],
    },
    {
      title: '第四条　劳务报酬与支付',
      items: [
        `（一）甲方按月向乙方支付劳务报酬，标准为每月${payText}。`,
        '（二）上述金额为税前金额，乙方应当缴纳的个人所得税及其他法定税费，由甲方依法代扣代缴。',
        `（三）甲方于每月${payDay}日前，将上月劳务报酬支付至乙方指定的收款账户；遇法定节假日顺延。乙方收款账户信息变更的，应当提前书面告知甲方。`,
        `（四）夜班、值班、节假日值班补贴按甲方现行标准执行：${moneyField(c, 'shiftSubsidy', '＿＿＿＿＿＿＿＿＿＿＿＿')}；因工作需要延长工作时间或者承担额外任务的，报酬按${moneyField(c, 'extraWorkPay', '＿＿＿＿＿＿＿＿＿＿＿＿')}执行。`,
        '（五）乙方对劳务报酬结算有异议的，应当在收到款项后10日内书面提出，甲方应当在收到异议后10个工作日内核对并书面答复。',
      ],
    },
    { title: '第五条　执业资格与资质维持', items: certClause },
    {
      title: '第六条　甲方的权利与义务',
      items: [
        '（一）甲方有权对乙方提供劳务的质量、岗位履职情况进行检查、考核，并依据考核结果调整岗位、扣减相应报酬或者终止本合同。',
        '（二）甲方应当为乙方提供必要的工作条件、防护用品、业务培训和职业健康检查。',
        '（三）甲方应当按本合同约定支付劳务报酬，不得无故拖欠。',
        '（四）甲方应当依法保护乙方在提供劳务过程中的人格尊严和人身安全，不得安排乙方从事超出其执业范围的工作。',
        ...(assessItems.length
          ? [
              `（五）甲方按下列要点对乙方进行月度考核，考核结果作为报酬调整、岗位调整与合同解除的依据：${assessItems.map((a, i) => `${i + 1}.${a}`).join('；')}。`,
            ]
          : []),
      ],
    },
    {
      title: '第七条　乙方的权利与义务',
      items: [
        '（一）乙方有权按约定获取劳务报酬，有权就科室管理、患者安全等工作向甲方提出建议。',
        '（二）乙方应当遵守奶龙国法律法规、技术规范和甲方的规章制度，服从甲方的管理与工作安排。',
        '（三）乙方应当恪守职业道德，尊重、关心、爱护患者，保护患者隐私。',
        '（四）乙方不得利用工作便利收受患者及其家属的财物，不得私自介绍患者到其他机构就诊，不得向患者推销药品、器械、保健品。',
        '（五）本合同期限内，乙方不得同时在与甲方存在竞争关系的医疗机构提供同类劳务，但事先书面告知并取得甲方同意的除外。',
        ...seriesTerms.map((t, i) => `（${['六', '七', '八', '九', '十'][i] || String(i + 6)}）${t}`),
      ],
    },
    {
      title: '第八条　医疗安全与责任',
      items: [
        safetyFirst,
        '（二）发生医疗（护理）不良事件、差错或者患者投诉的，乙方应当立即采取补救措施并向甲方报告，不得隐瞒、拖延或者伪造、篡改记录。',
        '（三）因乙方故意或者重大过失造成患者损害、甲方损失或者第三方索赔的，乙方应当承担相应赔偿责任；甲方对外承担责任后，有权就其承担的部分向乙方追偿。',
        '（四）因甲方管理原因、医疗条件限制或者患者自身原因造成的损害，由甲方依法处理，乙方不承担超出其过错范围的责任。',
      ],
      bold: false,
    },
    {
      title: '第九条　保密义务',
      items: [
        '（一）乙方对提供劳务过程中知悉的患者信息、病历资料、医院经营管理信息等负有保密义务，不得泄露、公开或者用于本合同以外的目的，且不得擅自复制、拍摄、携带、传输患者病历与检查资料。',
        '（二）本条约定在本合同终止后继续有效，直至相关信息依法公开或者不再具备保密价值。',
      ],
    },
    {
      title: '第十条　成果归属',
      items: [
        '（一）乙方在提供劳务过程中完成的管理方案、制度文本、培训课件、质量改进项目等成果归甲方所有；乙方经甲方书面同意可用于学术交流、论文发表。',
      ],
    },
    {
      title: '第十一条　合同的变更与解除',
      items: [
        '（一）双方协商一致，可以书面变更本合同内容。',
        '（二）有下列情形之一的，甲方可以书面通知乙方解除本合同：',
        '1.乙方严重违反技术操作规范或者甲方规章制度，造成不良后果；',
        '2.乙方的执业资格被吊销、注销或者注册失效；',
        isRehire ? '3.乙方因健康原因不能继续提供劳务，经协商无法调整岗位；' : '3.乙方在考察期内被认定不能胜任岗位要求；',
        '4.乙方因健康原因不能继续提供劳务，经协商无法调整岗位；',
        '5.乙方被依法追究刑事责任，或者受到影响正常履职的行政处罚；',
        `6.乙方连续${f(c, 'failTimes', '＿＿')}次月度考核不合格，经书面提醒后仍未改善。`,
        '（三）有下列情形之一的，乙方可以书面通知甲方解除本合同：',
        `1.甲方未按约定支付劳务报酬，经催告后${f(c, 'cureDays', '＿＿')}日仍未支付；`,
        '2.甲方以暴力、威胁或者非法限制人身自由的手段强迫乙方提供劳务；',
        '3.甲方违章指挥、强令冒险作业，危及乙方人身安全。',
        '（四）除本条第（二）项、第（三）项情形外，任何一方解除本合同，应当提前30日书面通知对方；未提前通知的，按第十二条承担违约责任。',
      ],
    },
    {
      title: '第十二条　违约责任',
      items: [
        '（一）甲方未按约定支付劳务报酬的，应当自应付之日起，按应付未付金额的0.05%/日向乙方支付违约金。',
        `（二）乙方未提前30日书面通知即停止提供劳务的，应当向甲方支付相当于${penalty}个月劳务报酬的违约金；给甲方造成损失的，还应当赔偿损失。`,
        '（三）乙方违反第九条保密义务或者第十条成果归属约定的，应当立即停止侵害、消除影响，并赔偿甲方因此遭受的损失。',
        '（四）违约金不足以弥补实际损失的，守约方有权就差额部分请求赔偿。',
      ],
      bold: true,
    },
    {
      title: '第十三条　不可抗力',
      items: [
        '（一）因不可抗力致使本合同不能履行的，遭遇一方应当在事件发生后5日内书面通知对方，并在15日内提供有效证明；已经履行的部分，按实际提供劳务的情况结算。',
        '（二）一方迟延履行后发生不可抗力的，不免除其违约责任。',
      ],
    },
    {
      title: '第十四条　争议解决',
      items: [
        '（一）因本合同发生的争议，双方应当先行协商解决；协商不成的，任何一方可以向甲方所在地有管辖权的奶龙国法院提起诉讼。',
        '（二）争议解决期间，不影响本合同其他条款的继续履行。',
      ],
    },
    {
      title: '第十五条　其他约定',
      items: [
        isRehire
          ? '（一）双方确认，乙方已达到法定退休年龄并依法享受基本养老保险待遇，本合同为劳务合同，双方之间不建立劳动关系。乙方的人事关系、社会保险及住房公积金由乙方自行处理，甲方不承担缴纳义务。'
          : '（一）双方确认，本合同为劳务合同，双方之间不建立劳动关系。乙方的人事关系、社会保险及住房公积金由乙方自行处理，甲方不承担缴纳义务。',
        `（二）甲方为乙方投保雇主责任险或者团体意外伤害保险，具体险种与保额：${f(c, 'insurance', '　　　　')}。`,
        '（三）本合同首部载明的地址、联系电话为双方有效的通知与送达地址。一方变更的，应当在变更后5日内书面告知对方；未告知的，按原地址送达即视为送达。',
        '（四）本合同未尽事宜，双方可以另行签订补充协议，补充协议与本合同具有同等法律效力；补充协议与本合同不一致的，以补充协议为准。',
        '（五）本合同自双方签字、盖章之日起生效。',
        '（六）本合同一式两份，甲乙双方各持一份，具有同等法律效力。',
        ...customTermItems(c),
      ],
    },
  ];

  return sections;
}

// ---------------- HTML 生成 ----------------

const FONT = "font-family:'宋体',SimSun,serif;";
const HEI = "font-family:'黑体',SimHei,sans-serif;";

/** 医院名称（封面与正文统一） */
export const HOSPITAL_NAME_CN = '奶龙国奶蛙市第一人民医院';
export const HOSPITAL_NAME_EN = "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";

/** 院徽地址：用打包进来的院徽图（本地构建会内联成 data URI，打印窗口同样能显示） */
function emblemSrc(): string {
  const fallbackOrigin =
    typeof window !== 'undefined' && window.location && window.location.origin ? window.location.origin : '';
  if (emblemPng) {
    try {
      return new URL(emblemPng, `${fallbackOrigin}/`).href;
    } catch {
      return emblemPng;
    }
  }
  return `${fallbackOrigin}/emblem.png`;
}

/** 合同封面：院徽 + 中文院名 + 英文院名 + 合同名称 + 双方与编号 */
export function buildContractCoverHtml(c: OaContract): string {
  const lines: string[] = [];
  lines.push(
    '<div style="page-break-after:always;break-after:page;height:257mm;display:flex;flex-direction:column;align-items:center;box-sizing:border-box;padding-top:26mm;">',
  );
  lines.push(
    `<img src="${emblemSrc()}" alt="医院院徽" style="width:42mm;height:42mm;border-radius:50%;object-fit:cover;display:block;" />`,
  );
  lines.push(
    `<div style="${HEI}font-size:24pt;font-weight:bold;letter-spacing:2px;color:#111;margin-top:10mm;white-space:nowrap;">${HOSPITAL_NAME_CN}</div>`,
  );
  lines.push(
    `<div style="font-family:'Palatino','Palatino Linotype',Georgia,'Times New Roman',serif;font-style:italic;font-size:10.5pt;color:#4a5568;margin-top:3mm;white-space:nowrap;">${HOSPITAL_NAME_EN}</div>`,
  );
  lines.push(
    '<div style="width:64mm;height:1px;background:#111;margin:14mm 0 16mm;"></div>',
  );
  lines.push(
    `<div style="${HEI}font-size:34pt;font-weight:bold;letter-spacing:10px;color:#111;white-space:nowrap;">${c.type === 'rehire' ? '返聘劳务协议' : '劳务合同'}</div>`,
  );
  lines.push(
    '<div style="font-family:Georgia,\'Times New Roman\',serif;font-size:11pt;color:#666;letter-spacing:2px;margin-top:4mm;">LABOR SERVICE CONTRACT</div>',
  );

  const rows: string[] = [];
  rows.push('<table style="margin-top:22mm;border-collapse:collapse;">');
  const row = (label: string, value: string) => {
    // 封面的横线由单元格下边框提供，字段 span 自带的下划线会与边框叠成双线，这里去掉
    const shown = value.replace(/style="border-bottom:1px solid #111;padding:0 2px;(cursor:pointer;)?"/g, 'style="padding:0;"');
    rows.push(
      `<tr><td style="padding:3.2mm 0;${FONT}font-size:12pt;color:#333;white-space:nowrap;">${label}</td>` +
        `<td style="padding:3.2mm 0 3.2mm 6mm;${FONT}font-size:12pt;color:#111;min-width:62mm;white-space:nowrap;border-bottom:1px solid #111;">${shown}</td></tr>`,
    );
  };
  row('合同编号', esc(c.no || '＿＿＿＿＿＿＿＿＿＿'));
  row('甲方（聘用单位）', HOSPITAL_NAME_CN);
  row('乙方（受聘人）', esc(c.name || '＿＿＿＿＿＿＿＿＿＿'));
  row('聘用岗位', esc(c.position || '＿＿＿＿＿＿＿＿'));
  row('服务期限', `${dateField(c, 'startDate')} 至 ${dateField(c, 'endDate')}`);
  rows.push('</table>');
  lines.push(rows.join(''));

  lines.push(
    `<div style="margin-top:auto;${FONT}font-size:12pt;color:#333;letter-spacing:2px;">签订地点：${HOSPITAL_NAME_CN}</div>`,
  );
  lines.push(
    `<div style="${FONT}font-size:12pt;color:#333;letter-spacing:2px;margin-top:4mm;">签订日期：${dateField(c, 'signDate')}</div>`,
  );
  lines.push('</div>');
  return lines.join('');
}

function headerHtml(c: OaContract): string {
  const party: string[] = [];
  party.push(
    `<div style="text-align:right;${FONT}font-size:12pt;margin:0 0 10pt;">合同编号：${v(c.no, '＿＿＿＿＿＿＿＿＿＿')}</div>`,
  );
  party.push(
    `<div style="text-align:center;${HEI}font-size:18pt;font-weight:bold;letter-spacing:6px;margin:0 0 14pt;">劳务合同</div>`,
  );
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;font-weight:bold;">甲方（聘用单位）：奶龙国奶蛙市第一人民医院</p>`);
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;">住所：${f(c, 'partyAAddress', '奶龙国奶蛙市奶蛙大道1号')}</p>`);
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;">法定代表人：${f(c, 'partyALegal', '奶蛙')}</p>`);
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;">联系人：${f(c, 'partyAContact', '奶蛙')}　　联系电话：${f(c, 'partyAPhone', '＿＿＿＿＿＿＿＿＿＿')}</p>`);
  party.push(`<p style="margin:8pt 0 0;${FONT}font-size:12pt;line-height:1.75;font-weight:bold;">乙方（受聘人）：${f(c, 'name', '＿＿＿＿＿＿＿＿＿＿')}</p>`);
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;">性别：${f(c, 'gender', '＿＿＿＿')}　　身份证号：${f(c, 'idCard', '＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿')}</p>`);
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;">住址：${f(c, 'address', '＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿')}</p>`);
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;">联系电话：${f(c, 'phone', '＿＿＿＿＿＿＿＿＿＿＿＿')}　　职称：${f(c, 'title', '＿＿＿＿＿＿＿＿')}</p>`);
  party.push(`<p style="margin:0;${FONT}font-size:12pt;line-height:1.75;">${familyOf(c) === 'doctor' ? '医师执业证书编号' : familyOf(c) === 'tech' ? '专业技术资格证书编号' : '护士执业证书编号'}：${f(c, 'certNo', '＿＿＿＿＿＿＿＿＿＿＿＿＿＿')}</p>`);

  const recital =
    c.type === 'rehire'
      ? `甲方因${c.dept ? esc(c.dept) : '科室'}工作需要，拟返聘乙方担任${f(c, 'position', '＿＿＿＿')}；乙方已达到法定退休年龄并依法享受基本养老保险待遇，具备相应执业资格与工作经验。根据《奶龙国民法典》等法律、行政法规的规定，甲乙双方在平等自愿、协商一致的基础上，就甲方返聘乙方提供劳务事宜订立本合同，共同遵守。`
      : `甲方因${c.dept ? esc(c.dept) : '科室'}工作需要，拟聘用乙方担任${f(c, 'position', '＿＿＿＿')}；乙方具备相应执业资格及岗位工作经验。根据《奶龙国民法典》《奶龙国基本医疗卫生与健康促进法》《奶龙国护士执业管理条例》等法律、行政法规的规定，甲乙双方在平等自愿、协商一致的基础上，就甲方聘用乙方提供劳务事宜订立本合同，共同遵守。`;

  party.push(`<p style="margin:10pt 0 0;${FONT}font-size:12pt;line-height:1.75;text-indent:2em;text-align:justify;">${recital}</p>`);
  return party.join('');
}

/** 合同正文（内联样式，屏幕预览与打印共用同一份 HTML） */
export function buildContractBodyHtml(c: OaContract): string {
  const parts: string[] = [];
  parts.push(headerHtml(c));
  const sections = buildSections(c);
  sections.forEach((sec) => {
    parts.push(
      `<p style="margin:8pt 0 3pt;${HEI}font-size:13pt;font-weight:bold;line-height:1.5;">${esc(sec.title)}</p>`,
    );
    sec.items.forEach((item) => {
      const weight = sec.bold ? 'font-weight:bold;' : '';
      parts.push(
        `<p style="margin:0;${FONT}font-size:11.5pt;line-height:1.62;text-indent:2em;text-align:justify;${weight}">${item}</p>`,
      );
    });
  });

  // 签署区（医院方签字人固定为院长「奶蛙」，自动嵌入其电子签名）
  const hospitalSigner = '奶蛙';
  const hospitalSignImg = getDoctorSignature(hospitalSigner);
  const hospitalSignHtml = hospitalSignImg
    ? `<img src="${hospitalSignImg}" alt="${hospitalSigner}" style="height:38px;vertical-align:-11px;margin-left:2pt;" />`
    : hospitalSigner;
  const sign: string[] = [];
  sign.push(`<p style="margin:22pt 0 8pt;${FONT}font-size:12pt;text-align:center;">（以下为《劳务合同》签署区）</p>`);
  sign.push('<table style="width:100%;border-collapse:collapse;border:none;"><tr>');
  sign.push(
    `<td style="width:50%;border:none;vertical-align:top;padding:0 8pt 0 0;${FONT}font-size:12pt;line-height:2.2;">` +
      `甲方：${HOSPITAL_NAME_CN}<br />（盖章）<br />法定代表人或委托代理人：${hospitalSignHtml}<br />签订日期：${dateField(c, 'signDate')}</td>`,
  );
  sign.push(
    `<td style="width:50%;border:none;vertical-align:top;padding:0 0 0 8pt;${FONT}font-size:12pt;line-height:2.2;">` +
      `乙方（签字或捺印）：<br />${f(c, 'name', '＿＿＿＿＿＿＿＿')}<br /><br />签订日期：${dateField(c, 'signDate')}</td>`,
  );
  sign.push('</tr></table>');
  parts.push(sign.join(''));

  return `<div style="${FONT}font-size:12pt;color:#000;background:#fff;">${parts.join('')}</div>`;
}

/** 页眉文字块统一宽度（mm）：中英文两行都用 textLength 撑到同一宽度，保证等长 */
const HEAD_TEXT_W = 48;

/** 打印用页眉：院徽 + 中文院名 + 英文院名（两行等宽），靠左上，每页重复（table thead 在 Chromium 打印中逐页重复） */
function pageHeaderHtml(): string {
  const svg =
    `<svg class="pg-svg" xmlns="http://www.w3.org/2000/svg" width="${HEAD_TEXT_W}mm" height="9.8mm" viewBox="0 0 ${HEAD_TEXT_W} 9.8">` +
    `<text x="0" y="4.2" textLength="${HEAD_TEXT_W}" lengthAdjust="spacing" ` +
    'font-family="SimHei,黑体,sans-serif" font-size="4" font-weight="bold" fill="#111">' +
    `${esc(HOSPITAL_NAME_CN)}</text>` +
    `<text x="0" y="8.6" textLength="${HEAD_TEXT_W}" lengthAdjust="spacing" ` +
    'font-family="Georgia,\'Times New Roman\',serif" font-size="1.78" fill="#333">' +
    `${esc(HOSPITAL_NAME_EN)}</text>` +
    '</svg>';
  return (
    '<div class="pg-head">' +
    `<img class="pg-emblem" src="${emblemSrc()}" alt="院徽" />` +
    svg +
    '</div>'
  );
}

const PAGE_HEADER_CSS = [
  '.doc-tbl{width:100%;border-collapse:collapse;}',
  '.doc-tbl>thead{display:table-header-group;}',
  '.doc-tbl>thead>tr>td,.doc-tbl>tbody>tr>td{padding:0;border:none;vertical-align:top;}',
  '.pg-head{display:flex;align-items:center;gap:3mm;border-bottom:.6pt solid #555;padding-bottom:2mm;}',
  '.pg-emblem{width:11mm;height:11mm;object-fit:contain;flex:0 0 auto;}',
  '.pg-svg{display:block;flex:0 0 auto;}',
].join('');

/** 正文包一层「表头逐页重复」的表格；封面单独一页、不带页眉 */
function bodyWithPageHeader(bodyHtml: string): string {
  return (
    '<table class="doc-tbl"><thead><tr><td>' +
    pageHeaderHtml() +
    '</td></tr></thead><tbody><tr><td>' +
    bodyHtml +
    '</td></tr></tbody></table>'
  );
}

/** 打印用整页 HTML（封面 + 正文，A4，正文每页带页眉） */
export function buildPrintDocument(c: OaContract): string {
  return [
    '<!DOCTYPE html><html><head><meta charset="UTF-8">',
    `<title>劳务合同-${esc(c.name || '')}</title>`,
    '<style>',
    '@page { size: A4; margin: 18mm 20mm 16mm; }',
    'html,body{margin:0;padding:0;background:#fff;}',
    'body{font-family:"宋体",SimSun,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
    'p{margin:0;}',
    'img{max-width:100%;}',
    PAGE_HEADER_CSS,
    '</style></head><body>',
    buildContractCoverHtml(c),
    bodyWithPageHeader(buildContractBodyHtml(c)),
    '</body></html>',
  ].join('');
}

/** 批量打印用整页 HTML：每份合同「封面 + 正文」单独成册，册间分页 */
export function buildBatchPrintDocument(items: OaContract[]): string {
  const pages: string[] = [];
  items.forEach((c, i) => {
    const brk = i < items.length - 1 ? 'page-break-after:always;break-after:page;' : '';
    pages.push(
      `<div style="${brk}">${buildContractCoverHtml(c)}${bodyWithPageHeader(buildContractBodyHtml(c))}</div>`,
    );
  });
  const head: string[] = [];
  head.push('<!DOCTYPE html><html><head><meta charset="UTF-8">');
  head.push(`<title>劳务合同（批量 ${items.length} 份）</title>`);
  head.push('<style>');
  head.push('@page { size: A4; margin: 18mm 20mm 16mm; }');
  head.push('html,body{margin:0;padding:0;background:#fff;}');
  head.push('body{font-family:"宋体",SimSun,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;}');
  head.push('p{margin:0;}');
  head.push(PAGE_HEADER_CSS);
  head.push('</style></head><body>');
  head.push(pages.join(''));
  head.push('</body></html>');
  return head.join('');
}

/** 导出 Word(.doc) 用 HTML —— 用 Word 可识别的 mso 分节控制 A4 与页边距 */
export function buildWordDocument(c: OaContract): string {
  return [
    '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" ',
    'xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">',
    '<head><meta charset="utf-8">',
    `<title>劳务合同-${esc(c.name || '')}</title>`,
    '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View>',
    '<w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->',
    '<style>',
    '@page WordSection1 { size: 21.0cm 29.7cm; margin: 2.5cm 2.5cm 2.5cm 2.5cm; }',
    'div.WordSection1 { page: WordSection1; }',
    'body{font-family:"宋体",SimSun,serif;font-size:12pt;}',
    'p{margin:0;line-height:1.75;}',
    '</style></head><body><div class="WordSection1">',
    buildContractCoverHtml(c),
    buildContractBodyHtml(c),
    '</div></body></html>',
  ].join('');
}
