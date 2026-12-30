import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock,
  CreditCard,
  FileCheck2,
  FileText,
  FlaskConical,
  Headphones,
  HeartPulse,
  Home,
  Hospital,
  Building2,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Microscope,
  Phone,
  QrCode,
  ReceiptText,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import * as api from '@client/src/api/his';
import type { HisRegistrationRecord } from '@client/src/api/his';
import InternetHospitalPage from '@client/src/pages/PatientPortal/InternetHospitalPage';
import PortalClinicRecords from '@client/src/pages/PatientPortal/PortalClinicRecords';
import { loginPortalAccount, registerPortalAccount, sendRegisterCode, listPortalServiceRequests, createPortalServiceRequest, portalErrorMessage, listPortalAccountPatients, bindPortalPatient, getAccountSessionState } from '@client/src/api/patientPortal';
import type { PortalAccount } from '@client/src/api/patientPortal';
import { blockIfPortalRestricted, installPortalAccountGuard, notifyIfRestricted } from '@client/src/utils/portal-account-guard';
import { invalidateDoctorsCache, resolveDoctorAvatar, useDoctors } from '@client/src/hooks/useDoctors';
import { loadPortalConfig } from '@client/src/data/patient-portal-config';
import type { Doctor } from '@client/src/data/doctors';
import { LEADERSHIP_LAYERS } from '@client/src/data/leadership';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { searchAssessments } from '@client/src/api';
import { useNavigate } from 'react-router-dom';
import { SCALE_LIST_FOR_EXAM, SCALE_CATEGORIES, SCALE_ASSESSOR_LABEL, scales as scaleLibrary, getScaleAssessor } from '@client/src/data/scales';
import type { HospitalCertificate, PatientSearchItem, HisExamRequest, HisPrescription, ClinicAssessmentResult } from '@shared/api.interface';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import inpatientInfoIcon from '@client/src/assets/patient-portal/inpatient-info.png';
import hospitalHero from '@client/src/assets/patient-portal/hospital-hero.jpg';
import doctorBannerPattern from '@client/src/assets/patient-portal/doctor-banner-pattern.png';
import icAppoint from '@client/src/assets/patient-portal/ic-appoint.png';
import icPay from '@client/src/assets/patient-portal/ic-pay.png';
import icReport from '@client/src/assets/patient-portal/ic-report.png';
import icInternet from '@client/src/assets/patient-portal/ic-internet.png';
import icAddPatient from '@client/src/assets/patient-portal/ic-add-patient.png';
import icClinicRecords from '@client/src/assets/patient-portal/portal-clinic-records.png';
import icRecords from '@client/src/assets/patient-portal/ic-records.png';
import icPayrecords from '@client/src/assets/patient-portal/ic-payrecords.png';
import icClinical from '@client/src/assets/patient-portal/ic-clinical.png';
import icSchedule from '@client/src/assets/patient-portal/ic-schedule.png';
import icCert from '@client/src/assets/patient-portal/ic-cert.png';
import icCheckup from '@client/src/assets/patient-portal/ic-checkup.png';
import icConsult from '@client/src/assets/patient-portal/ic-consult.png';
import icTech from '@client/src/assets/patient-portal/ic-tech.png';
import icInvoice from '@client/src/assets/patient-portal/ic-invoice.png';
import icInsurance from '@client/src/assets/patient-portal/ic-insurance.png';
import icPathology from '@client/src/assets/patient-portal/ic-pathology.png';
import icPrescription from '@client/src/assets/patient-portal/ic-prescription.png';
import { ADD_CARD_MASCOT_DATA_URI as addCardMascot } from '@client/src/assets/patient-portal/add-card-mascot-data';
import { HEALTH_CARD_FACE_DATA_URI as healthCardFace } from '@client/src/assets/patient-portal/health-card-face-data';
import { InvoiceImageCard } from './InvoiceImageCard';
import {
  PortalCopyRecordsPage,
  PortalFeedbackPage,
  PortalNoticePage,
} from './PortalExtraPages';
import { PortalPreparationsFlow } from './PortalPreparationPages';
import InvoiceVerifyPage from './InvoiceVerifyPage';
import { buildPortalInvoices, encodeInvoicePayload, type PortalInvoice } from './invoice-builder';
import labWatermark from '@client/src/assets/patient-portal/lab-watermark.png';
import { buildAssessReportHtml } from '@client/src/utils/portalAssessReport';
import { formatIsoDateTimeFull } from '@client/src/utils/format-cn-datetime';
import type { PortalReportItem } from '@client/src/utils/portalAssessReport';
import { printHtml } from '@client/src/utils/print-iframe';
import { buildTypeResult, isTypeScale } from '@client/src/utils/scale-type-report';
import { buildFactorLines } from '@client/src/utils/scale-factor-report';
import { portalFieldLabel } from '@client/src/utils/portal-field-labels';

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const TEAL = '#18b7ad';

/* 底部导航图标：未选中=线框（灰），选中=实心（主题绿），切换带缩放/颜色过渡动画 */
function PortalNavGlyph({ kind, active, size = 22 }: { kind: 'home' | 'hospital' | 'person'; active: boolean; size?: number }) {
  const base = active
    ? { fill: 'currentColor', stroke: 'none' as const }
    : { fill: 'none' as const, stroke: 'currentColor', strokeWidth: 1.7 };
  if (kind === 'home') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" strokeLinejoin="round" strokeLinecap="round" {...base}>
        <path d="M12 3.15 20.6 10.7v9.45a.85.85 0 0 1-.85.85H4.25a.85.85 0 0 1-.85-.85V10.7z" />
        <path
          d="M9.5 21v-6.6a2.5 2.5 0 0 1 5 0V21"
          fill={active ? '#ffffff' : 'none'}
          stroke={active ? 'none' : 'currentColor'}
          strokeWidth={1.7}
        />
      </svg>
    );
  }
  if (kind === 'hospital') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" strokeLinejoin="round" strokeLinecap="round" strokeWidth={1.7} {...base}>
        <path d="M4 20.6V6.4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v14.2" />
        <path d="M3 20.8h17.4" />
        <path d="M14 10.7h4.9a1 1 0 0 1 1 1v9.1" />
        <path d="M9 8.4v4M7 10.4h4" stroke={active ? '#ffffff' : 'currentColor'} strokeWidth={1.8} />
        <path
          d="M15.6 13.6h2.3v2.3h-2.3z"
          fill={active ? '#ffffff' : 'none'}
          stroke={active ? 'none' : 'currentColor'}
          strokeWidth={1.2}
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeLinejoin="round" strokeLinecap="round" strokeWidth={1.7} {...base}>
      <circle cx="12" cy="7.9" r="3.6" />
      <path d="M4.9 20.3c0-3.6 3.2-6.2 7.1-6.2s7.1 2.6 7.1 6.2z" />
    </svg>
  );
}

/* 患者端三 tab 底部导航：首页 / 医院信息 / 个人中心 */
function PortalBottomNav({
  active,
  onHome,
  onHospital,
  onMine,
}: {
  active: 'home' | 'hospital' | 'person' | 'none';
  onHome: () => void;
  onHospital: () => void;
  onMine: () => void;
}) {
  const items: Array<{ key: 'home' | 'hospital' | 'person'; label: string; onClick: () => void }> = [
    { key: 'home', label: '首页', onClick: onHome },
    { key: 'hospital', label: '医院信息', onClick: onHospital },
    { key: 'person', label: '个人中心', onClick: onMine },
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[460px] -translate-x-1/2 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-3">
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 py-2 transition-colors duration-300 ${isActive ? '' : 'text-slate-400'}`}
              style={isActive ? { color: TEAL } : undefined}
            >
              <span className={`transition-transform duration-300 ease-out ${isActive ? 'scale-110' : 'scale-100'}`}>
                <PortalNavGlyph kind={item.key} active={isActive} />
              </span>
              <span className={`text-[10px] transition-colors duration-300 ${isActive ? 'font-medium' : ''}`}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
const HOSPITAL_ADDRESS = '奶蛙市奶蛙大道一号';
/* 就诊卡号兜底：测试账号/新建就诊人可能还没回填 patientNo，
   这里按就诊人 id 派生一个稳定的 MZ 卡号（同一人每次一致），
   保证首页、电子健康卡、就诊码的条码内容都等于这条卡号。 */
function resolvePortalCardNo(patient: { id?: string; name?: string; idCard?: string; phone?: string; patientNo?: string; inpatientNo?: string } | null): string {
  const raw = String(patient?.patientNo || '').trim();
  if (raw) return raw;
  const inpatient = String(patient?.inpatientNo || '').trim();
  if (inpatient) return inpatient;
  const id = String(patient?.id || '');
  /* 测试账号等手工建的就诊人可能没有 id，改用身份四要素派生出稳定卡号，
     保证首页、电子健康卡、就诊码三处条码内容一致且每次打开都不变。 */
  const seed = id || [
    String(patient?.name || '').replace(/\s+/g, ''),
    String(patient?.idCard || ''),
    String(patient?.phone || ''),
  ].join('|');
  if (!seed || seed === '||') return '';
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 131 + seed.charCodeAt(i)) % 10000000000;
  }
  return `MZ${String(hash).padStart(10, '0')}`;
}

/* 姓名归一：去掉所有空白（含全角空格）、中点与不可见字符，避免「测试账号 」「测试 账号」被当成两个人 */
function normalizePortalName(value?: string | null): string {
  return String(value || '')
    .replace(/[\s\u3000\u00a0\u200b-\u200d\ufeff]/g, '')
    .replace(/[·・.．]/g, '')
    .trim();
}

function samePortalName(a?: string | null, b?: string | null): boolean {
  const left = normalizePortalName(a);
  const right = normalizePortalName(b);
  if (!left || !right) return false;
  return left === right;
}

/* 待缴金额兜底：处方 totalAmount 可能未落库（历史数据/旧接口为 0），
   此时按明细行 subtotal（缺失则 单价×数量）汇总，避免患者端显示 ¥0.00 且无法缴费 */
/** 缴费时间统一成 2026-12-16 08:44:58，兼容「2026-12-20 上午 10:00」这类本地化字符串 */
function formatPaymentTime(raw?: string | null): string {
  const text = String(raw || '').trim();
  if (!text) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  /* 后端把 paidAt 存成 UTC ISO（带 Z），必须换算成浏览器本地时区；
     否则凌晨缴费会被显示成前一天，例如 2026-12-20T16:30:00Z 应为 2026-12-21 00:30 */
  if (/^\d{4}-\d{2}-\d{2}T/.test(text) && /(?:Z|[+-]\d{2}:?\d{2})$/.test(text)) {
    const utc = new Date(text);
    if (!Number.isNaN(utc.getTime())) {
      return `${utc.getFullYear()}-${pad(utc.getMonth() + 1)}-${pad(utc.getDate())} ${pad(utc.getHours())}:${pad(utc.getMinutes())}:${pad(utc.getSeconds())}`;
    }
  }
  const iso = text.replace('T', ' ');
  const plain = iso.match(/^(\d{4})-(\d{2})-(\d{2})[ ]?(\d{2}):(\d{2})(?::(\d{2}))?/);
  if (plain) {
    return `${plain[1]}-${plain[2]}-${plain[3]} ${plain[4]}:${plain[5]}:${plain[6] || '00'}`;
  }
  const localized = iso.match(/^(\d{4})-(\d{2})-(\d{2})\s*(上午|下午)?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (localized) {
    let hour = Number(localized[5]);
    if (localized[4] === '下午' && hour < 12) hour += 12;
    if (localized[4] === '上午' && hour === 12) hour = 0;
    return `${localized[1]}-${localized[2]}-${localized[3]} ${String(hour).padStart(2, '0')}:${localized[6]}:${localized[7] || '00'}`;
  }
  const date = new Date(text.replace(' ', 'T'));
  if (!Number.isNaN(date.getTime())) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
  return text;
}

/* 历史处方的明细单价可能是 0（早前用医保目录选药时未回填价格），
   阅读时按药品通用名回本院规格库取价，避免患者端一直显示 ¥0.00 无法缴费 */
function resolvePortalListedPrice(drugName?: string | null): number {
  const name = String(drugName || '').replace(/^【[^】]*】/, '').trim();
  if (!name) return 0;
  const candidates = DRUG_SPEC_LIST.filter((row) => String(row.genericName || '').trim() === name);
  const picked = candidates.find((row) => Number(row.price) > 0);
  return Number(picked?.price) || 0;
}

function portalPrescriptionAmount(item: { totalAmount?: number | string | null; items?: Array<{ drugName?: string | null; subtotal?: number | string | null; unitPrice?: number | string | null; quantity?: number | string | null }> | null }): number {
  const total = Number(item.totalAmount || 0);
  if (total > 0) return total;
  const rows = item.items || [];
  const sum = rows.reduce((acc, row) => {
    const subtotal = Number(row.subtotal || 0);
    if (subtotal > 0) return acc + subtotal;
    const qty = Number(row.quantity || 0);
    const price = Number(row.unitPrice || 0) || resolvePortalListedPrice(row.drugName);
    return acc + price * qty;
  }, 0);
  return Number(sum.toFixed(2));
}

/* 患者端住院证筛选：按就诊人姓名匹配（去空格、忽略大小写）。
   服务端历史上只返回“已归属现存门诊病历”的证，开证时若没带 clinicRecordId 就会被过滤掉，
   这里再由前端按姓名兜底一次，避免医生明明开了证、患者端却显示“暂无电子住院证”。 */
function filterPatientCertificates(
  rows: import('@shared/api.interface').HospitalCertificate[],
  patient: { name?: string; phone?: string; patientNo?: string } | null,
): import('@shared/api.interface').HospitalCertificate[] {
  const target = normalizePortalName(patient?.name);
  const phone = String(patient?.phone || '').replace(/\D/g, '');
  const registrationNo = String(patient?.patientNo || '').replace(/\s+/g, '').trim();
  if (!target && !phone && !registrationNo) return rows;
  return rows.filter((row) => {
    const rowName = normalizePortalName(row.patientName);
    if (target && rowName === target) return true;
    /* 登记号（健康卡号/就诊卡号）兜底：医生开证时手填的登记号与患者本人卡号一致 */
    const rowReg = String(row.registrationNo || '').replace(/\s+/g, '').trim();
    if (registrationNo && rowReg && rowReg === registrationNo) return true;
    /* 姓名口径不一致时（开证用了登记名、卡主是另一写法），再按预留手机号兜底匹配 */
    const rowPhone = String(row.contactPhone || row.contactPersonPhone || '').replace(/\D/g, '');
    return Boolean(phone && rowPhone && (rowPhone === phone || rowPhone.endsWith(phone.slice(-11)) || phone.endsWith(rowPhone.slice(-11))));
  });
}

/* 精神心理专科固定条目：云端科室表里病区名带“精神病学科·”前缀、且没有单独的
   精神病学科条目，只靠接口拉取会出现“找不到精神病学科”的情况，这里做兜底固定项。 */
const PORTAL_PSY_DEPARTMENTS: PortalDepartment[] = [
  {
    id: 'portal-dept-psychiatry',
    name: '精神病学科',
    description:
      '精神病学科是医院的重点学科与市级精神卫生中心依托科室，下设精神科一病区、精神科二病区及临床心理一至四病区，开放住院床位与日间病房，承担精神分裂症、双相情感障碍、抑郁障碍、焦虑障碍、强迫症、创伤后应激障碍、物质与行为成瘾、睡眠障碍等疾病的规范化诊疗，开展无抽搐电休克（MECT）、重复经颅磁刺激（rTMS）、生物反馈、团体与个体心理治疗等综合干预。',
  },
  {
    id: 'portal-dept-psychiatry-w1',
    name: '精神病学科一病区',
    description:
      '精神病学科一病区为封闭式管理病区，主要收治精神分裂症、双相情感障碍急性期、伴冲动攻击或自伤风险的重性精神障碍患者。病区实行三级医师查房与个案管理，常规开展药物治疗、MECT、rTMS、康复训练与家属健康教育，并建立出院随访与社区转介机制。',
  },
  {
    id: 'portal-dept-psychiatry-w2',
    name: '精神病学科二病区',
    description:
      '精神病学科二病区主要收治慢性精神分裂症、器质性精神障碍、老年期精神障碍及伴发躯体疾病的精神障碍患者。病区注重躯体共病管理与药物安全性监测，开展生活技能训练、社交技能训练与职业康复，帮助患者恢复社会功能。',
  },
  {
    id: 'portal-dept-clpsych1',
    name: '临床心理一病区',
    description:
      '临床心理一病区为开放式管理病区，收治抑郁障碍、焦虑障碍、强迫症、躯体形式障碍、进食障碍及青少年情绪行为问题患者。病区以药物治疗联合认知行为治疗、正念减压、家庭治疗为特色，实行开放式管理与家属共同参与的治疗模式。',
  },
  {
    id: 'portal-dept-clpsych2',
    name: '临床心理二病区',
    description:
      '临床心理二病区面向轻中度精神心理障碍患者，开展短程住院治疗与强化门诊治疗，提供个体心理治疗、团体心理治疗、艺术与音乐治疗、睡眠管理等服务，兼顾疗效与回归社会需求。',
  },
  {
    id: 'portal-dept-clpsych3',
    name: '临床心理三病区',
    description:
      '临床心理三病区以心身疾病与慢性疼痛、功能性胃肠病、更年期综合征等心身相关障碍的综合诊疗为特色，实行精神科医师与内科、中医科医师联合查房，开展生物反馈、放松训练与中医适宜技术。',
  },
  {
    id: 'portal-dept-clpsych4',
    name: '临床心理四病区',
    description:
      '临床心理四病区重点服务儿童青少年及学生群体，开展儿童青少年情绪障碍、注意缺陷多动障碍、网络成瘾、学习困难与亲子关系问题的评估与干预，设有家庭治疗室与青少年团体治疗室。',
  },
];

const HOSPITAL_INTRO_PARAGRAPHS: string[] = [
  '奶龙国奶蛙市第一人民医院始建于 1958 年，坐落于奶蛙市奶蛙大道一号，是奶龙国卫生健康委预算管理医院、奶蛙市精神卫生中心依托单位，也是奶蛙市精神心理疾病临床医学研究中心、住院医师规范化培训精神科专业基地。医院历经六十余年发展，已由建院初期的精神专科防治机构，成长为集医疗、教学、科研、预防、康复、健康管理与公共卫生服务于一体的三级甲等专科特色综合医院，承担全市及周边地区精神障碍防治、心理健康促进、危机干预与技术指导任务。',
  '医院现开放床位 1200 余张，设有精神病学科、临床心理科、心身医学科、老年精神科、儿童青少年心理科、物质依赖科、睡眠医学科、神经内科、内科、中医科、康复医学科、医学检验科、医学影像科、心理测评中心等 40 余个临床与医技科室，其中精神病学科下设精神科一病区、精神科二病区以及临床心理一至四病区，形成覆盖急性期干预、亚急性期治疗、慢性期康复与社区随访的全病程服务体系。医院年门诊量 40 余万人次，年出院患者 1.6 万余人次。',
  '在学科建设方面，医院精神病学科为奶龙国临床重点专科建设项目单位、奶蛙市医学重点学科，临床心理科为奶蛙市临床重点专科，心身医学科为市级特色专科。医院建有心理测评中心、神经电生理检查中心、精神药理实验室与临床心理研究实验室，配备 3.0T 磁共振、64 排螺旋 CT、数字脑电图、事件相关电位、重复经颅磁刺激仪、无抽搐电休克治疗系统、多导睡眠监测系统、生物反馈治疗系统等专科设备，可开展从临床评估、影像与电生理检查到物理治疗、心理治疗、康复训练的全链条服务。',
  '医院坚持“以患者为中心”的服务理念，全面推行预约诊疗、日间病房、多学科联合诊疗（MDT）、临床路径管理与优质护理服务，开设心理援助热线与 24 小时危机干预绿色通道，建立市—县—乡三级精神卫生防治网络，长期承担全市严重精神障碍患者管理治疗、心理健康筛查、校园与企业心理服务、重大突发事件心理救援等公共卫生任务。',
  '近年来，医院先后荣获奶龙国全国文明单位、全国卫生健康系统先进集体、全国改善医疗服务示范医院、全国优质护理服务先进病区、全国医院文化建设先进单位、国家三级公立医院绩效考核 A 级等国家级荣誉；荣获奶龙国省级文明单位、省级卫生健康系统先进集体、省级“五一劳动奖状”、省级科技进步奖二等奖与三等奖、省级临床重点专科建设单位、省级优质服务示范医院、省级平安医院示范单位、省级卫生健康行业党建工作示范点等省级荣誉；荣获奶蛙市市级文明单位、市级先进基层党组织、市级“五一劳动奖状”、市级模范职工之家、市级医德医风建设先进单位、市级卫生健康工作先进集体、市级青年文明号、市级敬老文明号、市级价格诚信单位、市级医保定点医疗机构考核优秀单位等市级荣誉，并连续多年获评奶蛙市卫生健康系统目标责任考核优秀单位。',
  '医院高度重视教学科研与人才培养，与多所高等院校建立教学合作关系，承担精神医学、临床心理学、护理学等专业本科与研究生临床教学任务，每年培养进修医师、规范化培训医师与心理治疗师数百名。近五年承担国家级、省级、市级科研课题 80 余项，发表学术论文 500 余篇，主编、参编专著与教材 30 余部，获省级医学科技奖、市级科技进步奖多项，主办或承办全国性、区域性学术会议，推动区域精神卫生服务能力整体提升。',
  '医院积极推进智慧医院建设，建成覆盖诊前、诊中、诊后的线上线下一体化服务平台，患者可通过手机完成预约挂号、门诊缴费、报告查询、自助量表检查、住院清单查询与在线咨询；院内实现电子病历、医嘱、检验检查、影像与药房系统互联互通，用信息化手段缩短就医流程、提升服务效率。',
  '面向未来，医院将坚持“精医、厚德、敬业、创新”的院训精神，以建设奶龙国一流的精神心理专科医院为目标，持续强化学科内涵、优化服务流程、深化医教研协同，努力为奶蛙市及周边地区群众提供更加优质、便捷、有温度的精神卫生与心理健康服务。',
];

interface PortalPatient {
  id: string;
  name: string;
  gender: string;
  age: string;
  patientNo: string;
  inpatientNo?: string;
  idCard?: string;
  phone?: string;
  department?: string;
  bedNo?: string;
  diagnosis?: string;
}

interface PortalDepartment {
  id: string;
  name: string;
  description?: string;
}

interface PortalClinic {
  name: string;
  children?: string[];
}

const PSY_CLINIC_TREE: PortalClinic[] = [
  {
    name: '精神科门诊',
    /* 儿童青少年、老年精神科统一合并到精神病学科（精神科门诊）下，不再单列一级门诊 */
    children: ['儿童情绪障碍门诊', '青少年心理门诊', '学习困难门诊', '老年认知障碍门诊', '老年情绪障碍门诊'],
  },
  {
    name: '焦虑抑郁专科门诊',
    children: ['焦虑抑郁专科门诊', '焦虑抑郁中西医联合门诊', '围产期心理健康门诊', '强迫症门诊', '国际医疗部心理咨询/治疗门诊'],
  },
  {
    name: '自闭症专病门诊',
    children: ['儿童孤独症门诊', '孤独症谱系障碍门诊', '成人孤独症门诊'],
  },
  {
    name: '睡眠门诊',
    children: ['失眠专病门诊', '睡眠呼吸障碍门诊', '昼夜节律门诊'],
  },
  {
    name: '心身医学门诊',
    children: ['心身疾病门诊', '躯体化障碍门诊', '慢性疼痛心理门诊'],
  },
  {
    name: '精神康复护理门诊',
    children: ['精神康复护理门诊', '精神康复护理专科门诊'],
  },
  {
    name: '物质依赖门诊',
    children: ['酒精依赖门诊', '行为成瘾门诊'],
  },
  {
    name: '心理咨询门诊',
    children: ['个体心理咨询', '家庭治疗门诊', '团体心理治疗门诊'],
  },
];

const CLINIC_LIBRARY: Array<[RegExp, string[]]> = [
  [/国际医疗/, ['国际医疗部门诊', '国际医疗部专家门诊', '国际医疗部特需门诊', '国际医疗部健康管理门诊']],
  [/特需/, ['特需专家门诊', '特需综合门诊', '知名专家门诊']],
  [/全科/, ['全科医学科门诊', '全科医学专家门诊', '未分化疾病门诊', '慢病综合管理门诊', '健康管理门诊']],
  [/老年/, ['老年医学科门诊', '老年心血管内科门诊', '老年神经内科门诊', '老年呼吸内科门诊', '老年消化内科门诊', '老年内分泌科门诊', '老年肾脏内科门诊', '老年肿瘤内科门诊', '老年精神心理门诊']],
  [/心血管/, ['心血管内科门诊', '心血管内科专家门诊', '高血压门诊', '冠心病门诊', '心律失常门诊', '心力衰竭门诊', '心脏康复门诊', '结构性心脏病门诊', '心血管内科国际医疗门诊']],
  [/呼吸/, ['呼吸内科门诊', '呼吸内科专家门诊', '慢性阻塞性肺疾病门诊', '哮喘门诊', '肺部感染门诊', '肺结节门诊', '睡眠呼吸障碍门诊', '戒烟门诊']],
  [/内分泌|糖尿病/, ['内分泌科门诊', '内分泌科专家门诊', '糖尿病门诊', '糖尿病足门诊', '甲状腺疾病门诊', '骨质疏松门诊', '肥胖代谢门诊', '垂体肾上腺门诊']],
  [/肾内科|肾脏/, ['肾内科门诊', '肾内科专家门诊', '慢性肾脏病门诊', '糖尿病肾病门诊', '高血压肾损害门诊', '血液透析门诊', '腹膜透析门诊']],
  [/血液/, ['血液内科门诊', '血液内科专家门诊', '贫血门诊', '白血病门诊', '淋巴瘤门诊', '骨髓瘤门诊', '出凝血疾病门诊']],
  [/消化/, ['消化内科门诊', '消化内科专家门诊', '胃肠疾病门诊', '肝胆疾病门诊', '胰腺疾病门诊', '炎症性肠病门诊', '幽门螺杆菌门诊', '消化内镜门诊']],
  [/风湿/, ['风湿免疫科门诊', '风湿免疫科专家门诊', '类风湿关节炎门诊', '系统性红斑狼疮门诊', '痛风门诊', '强直性脊柱炎门诊', '干燥综合征门诊']],
  [/感染|肝病/, ['感染科门诊', '感染科专家门诊', '肝病门诊', '乙肝门诊', '丙肝门诊', '脂肪肝门诊', '发热门诊', '虫媒传染病门诊']],
  [/肿瘤内科/, ['肿瘤内科门诊', '肿瘤内科专家门诊', '肺癌门诊', '乳腺癌门诊', '消化道肿瘤门诊', '肿瘤靶向治疗门诊', '肿瘤免疫治疗门诊', '肿瘤安宁疗护门诊']],
  [/肿瘤外科|胃肠肿瘤/, ['肿瘤外科门诊', '胃肠肿瘤外科门诊', '肝胆肿瘤外科门诊', '乳腺肿瘤外科门诊', '甲状腺肿瘤外科门诊', '肿瘤微创外科门诊']],
  [/肿瘤/, ['肿瘤科门诊', '肿瘤科专家门诊', '肿瘤综合治疗门诊', '肿瘤放疗门诊', '肿瘤介入门诊', '肿瘤疼痛门诊', '肿瘤营养门诊']],
  [/骨科|关节|脊柱|创伤骨/, ['骨科门诊', '骨科专家门诊', '关节外科门诊', '脊柱外科门诊', '创伤骨科门诊', '运动医学科门诊', '骨肿瘤门诊', '骨质疏松门诊', '足踝外科门诊']],
  [/神经外科/, ['神经外科门诊', '神经外科专家门诊', '脑肿瘤门诊', '脑血管病外科门诊', '脊柱脊髓门诊', '功能神经外科门诊', '颅脑创伤门诊']],
  [/心胸|胸外科/, ['心胸外科门诊', '心胸外科专家门诊', '肺结节外科门诊', '食管疾病门诊', '纵隔肿瘤门诊', '心脏大血管外科门诊']],
  [/泌尿/, ['泌尿外科门诊', '泌尿外科专家门诊', '前列腺疾病门诊', '泌尿系结石门诊', '泌尿系肿瘤门诊', '男科门诊', '女性泌尿外科门诊']],
  [/肝胆|胰脾/, ['肝胆胰脾外科门诊', '肝胆外科专家门诊', '胆道疾病门诊', '胰腺疾病门诊', '肝脏肿瘤门诊', '门静脉高压门诊']],
  [/甲乳|甲状腺乳腺/, ['甲状腺外科门诊', '乳腺外科门诊', '甲状腺结节门诊', '乳腺结节门诊', '乳腺癌综合治疗门诊', '甲状腺癌随访门诊']],
  [/肛肠/, ['肛肠外科门诊', '肛肠外科专家门诊', '痔病门诊', '肛瘘门诊', '便秘门诊', '结直肠肛门疾病门诊']],
  [/血管外科/, ['血管外科门诊', '血管外科专家门诊', '下肢静脉曲张门诊', '动脉硬化闭塞症门诊', '主动脉疾病门诊', '血栓门诊', '糖尿病足血管门诊']],
  [/整形|美容/, ['整形美容门诊', '整形外科专家门诊', '瘢痕门诊', '面部年轻化门诊', '乳房整形门诊', '体表肿物门诊', '创面修复门诊']],
  [/烧伤/, ['烧伤科门诊', '烧伤整形门诊', '瘢痕修复门诊', '慢性创面门诊']],
  [/妇科/, ['妇科门诊', '妇科专家门诊', '妇科肿瘤门诊', '妇科内分泌门诊', '宫颈疾病门诊', '盆底功能障碍门诊', '更年期门诊']],
  [/产科|产前/, ['产科门诊', '产科专家门诊', '高危妊娠门诊', '产前诊断门诊', '遗传咨询门诊', '孕期营养门诊', '产后康复门诊']],
  [/生殖/, ['生殖医学中心门诊', '不孕不育门诊', '复发性流产门诊', '生殖内分泌门诊', '男科生育门诊', '辅助生殖咨询门诊']],
  [/儿科|新生儿|儿童/, ['儿科门诊', '儿科专家门诊', '儿童呼吸门诊', '儿童消化门诊', '儿童神经门诊', '儿童保健门诊', '新生儿门诊', '儿童生长发育门诊']],
  [/眼科/, ['眼科门诊', '眼科专家门诊', '白内障门诊', '青光眼门诊', '眼底病门诊', '干眼门诊', '屈光门诊', '斜弱视门诊']],
  [/耳鼻喉/, ['耳鼻喉科门诊', '耳鼻喉科专家门诊', '耳科门诊', '鼻科门诊', '咽喉科门诊', '头颈外科门诊', '眩晕门诊', '鼾症门诊']],
  [/口腔/, ['口腔科门诊', '口腔颌面外科门诊', '牙体牙髓门诊', '牙周门诊', '口腔修复门诊', '口腔正畸门诊', '种植牙门诊']],
  [/皮肤/, ['皮肤科门诊', '皮肤科专家门诊', '湿疹皮炎门诊', '银屑病门诊', '痤疮门诊', '皮肤肿瘤门诊', '医学美容门诊', '脱发门诊']],
  [/中医|针灸|中西医/, ['中医科门诊', '中医专家门诊', '中西医结合门诊', '针灸门诊', '推拿门诊', '中医肿瘤门诊', '中医妇科门诊']],
  [/康复/, ['康复医学科门诊', '康复专家门诊', '神经康复门诊', '骨科康复门诊', '疼痛康复门诊', '心肺康复门诊', '吞咽障碍康复门诊']],
  [/疼痛/, ['疼痛科门诊', '疼痛科专家门诊', '颈肩腰腿痛门诊', '神经病理性疼痛门诊', '癌痛门诊', '带状疱疹后神经痛门诊']],
  [/麻醉/, ['麻醉科门诊', '麻醉评估门诊', '疼痛麻醉门诊', '无痛诊疗门诊']],
  [/重症/, ['重症医学科门诊', '重症康复门诊', '疑难危重症门诊']],
  [/营养/, ['临床营养科门诊', '营养咨询门诊', '减重营养门诊', '糖尿病营养门诊', '肿瘤营养门诊', '孕产营养门诊']],
  [/核医学/, ['核医学科门诊', '核素治疗门诊', '甲状腺核素治疗门诊', 'PET/CT咨询门诊']],
  [/放射/, ['放射科门诊', '影像会诊门诊', '介入放射门诊']],
  [/输血/, ['输血科门诊', '输血咨询门诊', '血液制品咨询门诊']],
  [/检验|药物咨询|护理/, ['检验咨询门诊', '用药咨询门诊', '护理专科门诊', 'PICC护理门诊', '伤口造口护理门诊']],
  [/##PLACEHOLDER##/, []],
];

/* 科室归口：像湘雅一样，把同类专科集中到一个大类下面（内科、外科等），
   左侧只显示大类，右侧显示该大类下所有门诊 */
const DEPT_CATEGORY_RULES: Array<[RegExp, string]> = [
  [/精神|心理|成瘾|睡眠医学|精神药理|情感障碍|焦虑障碍|进食障碍|精神康复/, '精神病学科'],
  [/神经内科|心血管|呼吸|消化|内分泌|糖尿病|肾内科|肾脏|血液|风湿|感染|肝病|肿瘤内科|胃肠肿瘤内科|老年医学|全科医学|^内科$|综合内科/, '内科'],
  [/外科|骨科|关节|脊柱|创伤骨|普外|胃肠|肝胆|胰脾|甲乳|甲状腺乳腺|肛肠|疝|血管外科|泌尿|心胸|胸外科|神经外科|烧伤|整形|美容|手术室|麻醉/, '外科'],
  [/妇|产|生殖/, '妇科、产科、生殖医学中心'],
  [/儿/, '儿科'],
  [/康复/, '康复医学科'],
  [/皮肤/, '皮肤科'],
  [/眼科/, '眼科'],
  [/耳鼻喉/, '耳鼻喉科'],
  [/口腔/, '口腔科'],
  [/中医|针灸|中西医/, '中医科'],
  [/肿瘤/, '肿瘤科'],
  [/急诊/, '急诊科'],
  [/重症|ICU/, '重症医学科'],
  [/体检|健康管理/, '健康管理中心'],
  [/检验|病理|影像|放射|超声|心电|药剂|核医学|PET|内镜|输血|消毒供应/, '医技科室'],
];

function portalDeptCategory(name: string): string {
  const raw = String(name || '').trim();
  if (!raw) return raw;
  const matched = DEPT_CATEGORY_RULES.find(([pattern]) => pattern.test(raw));
  return matched ? matched[1] : raw;
}

function clinicTreeForDepartment(name: string): PortalClinic[] {
  if (/精神|临床心理/.test(name)) return PSY_CLINIC_TREE;
  const matched = CLINIC_LIBRARY.find(([pattern]) => pattern.test(name));
  if (matched) return matched[1].map((clinic) => ({ name: clinic }));
  const base = name.replace(/科$/, '');
  return [
    { name: `${base}普通门诊` },
    { name: `${base}专家门诊` },
    { name: `${base}专病门诊` },
    { name: `${base}专科门诊` },
  ];
}

interface PortalFloorGuide {
  floor: string;
  depts: string[];
}

interface PortalBuildingGuide {
  name: string;
  floors: PortalFloorGuide[];
}

const DEPT_MAP_BUILDINGS: PortalBuildingGuide[] = [
  {
    name: '精神科楼',
    floors: [
      { floor: '1F', depts: ['精神科急诊', '入院处置室', '家属接待区', '住院收费处'] },
      { floor: '2F', depts: ['精神病学科一病区'] },
      { floor: '3F', depts: ['精神病学科二病区'] },
      { floor: '4F', depts: ['临床心理一病区'] },
      { floor: '5F', depts: ['临床心理二病区'] },
      { floor: '6F', depts: ['临床心理三病区', '临床心理四病区'] },
    ],
  },
  {
    name: '门诊楼',
    floors: [
      { floor: '1F', depts: ['门诊大厅', '挂号收费处', '门诊药房', '一站式服务中心'] },
      { floor: '2F', depts: ['精神科门诊', '临床心理科门诊', '心身医学科门诊', '心理测评室'] },
      { floor: '3F', depts: ['儿童青少年心理门诊', '睡眠门诊', '心理咨询与治疗室', 'rTMS治疗室'] },
      { floor: '4F', depts: ['MECT治疗室', '脑电图室', '精神心理检查室'] },
    ],
  },
  {
    name: '综合楼',
    floors: [
      { floor: '1F', depts: ['内科门诊', '外科门诊', '检验科', '超声科', '心电图室'] },
      { floor: '2F', depts: ['神经内科', '心血管内科', '呼吸内科', '消化内科', '内分泌科'] },
      { floor: '3F', depts: ['骨科', '普外科', '泌尿外科', '妇产科', '儿科'] },
      { floor: '4F', depts: ['中医科', '康复医学科', '皮肤科', '眼科', '耳鼻喉科', '口腔科'] },
    ],
  },
  {
    name: '医技楼',
    floors: [
      { floor: '1F', depts: ['医学影像科（DR/CT）', '磁共振（MRI）室'] },
      { floor: '2F', depts: ['检验科', '病理科', '输血科'] },
      { floor: '3F', depts: ['药剂科', '临床药学室', '病案室'] },
    ],
  },
];

interface ClinicalTrialSection {
  title: string;
  paragraphs: string[];
}

interface ClinicalTrialItem {
  title: string;
  indication: string;
  type: string;
  phase: string;
  productLabel: string;
  product: string;
  department: string;
  summary?: string[];
  sections?: ClinicalTrialSection[];
}

const CLINICAL_TRIALS: ClinicalTrialItem[] = [
  {
    title: '评价经皮纳米诱导转化剂用于高危人体奶蛙化诱导的安全性、耐受性与有效性的前瞻性、多中心、随机对照、平行分组注册临床试验',
    indication: '自愿接受人体奶蛙化诱导、经评估符合转化耐受条件的成年受试者',
    type: '治疗用生物制品注册临床试验',
    phase: 'Ⅲ期',
    productLabel: '试验产品名称',
    product: '经皮纳米诱导奶蛙化转化剂（代号：MilkFrog-T1）',
    department: '转化医学科（生物诱导组）',
    summary: [
      '本研究为Ⅲ期治疗用生物制品注册临床试验，研究对象为自愿接受人体奶蛙化诱导、经临床评估符合转化耐受条件的成年受试者。研究用产品为经皮纳米诱导奶蛙化转化剂，由转化医学科（生物诱导组）牵头开展。试验主要观察受试者在给药后皮肤乳白化、蛙蹼肢体分化、两栖代谢节律重塑等指标的完成度，以及体温调节、呼吸模式、肢体活动和心理适应情况。',
      '是否适合参加本研究，需由研究医生结合您的基础体征、既往病史、过敏史及检查结果综合评估后确定。',
      '参加临床试验前，研究医生会向您详细说明研究目的、给药流程、可能的风险与获益，并签署知情同意书；您可在任何阶段自愿退出，退出后不会影响您的常规医疗权益。',
    ],
    sections: [
      {
        title: '一、试验目的',
        paragraphs: [
          '1. 主要目的：评价高危人群使用 MilkFrog-T1 后达到稳定奶蛙表型（乳白皮肤、指蹼形成、水陆两栖代谢）的成功率，确证转化有效性。',
          '2. 次要目的：评估产品经皮给药后的安全性、耐受性，记录转化过程中的不良反应、可逆性恢复情况及长期表型稳定性。',
        ],
      },
      {
        title: '二、主要入选标准（摘要）',
        paragraphs: [
          '1. 年龄 18 至 60 周岁，知情同意书签署自愿；',
          '2. 心肺、肝肾功能基线检查无严重异常；',
          '3. 无皮肤严重过敏史、无自身免疫性疾病；',
          '4. 自愿配合完成全部随访与表型评估。',
        ],
      },
      {
        title: '三、主要排除标准（摘要）',
        paragraphs: [
          '1. 妊娠、哺乳期女性；',
          '2. 有严重心肺疾病、皮肤破损或感染未愈；',
          '3. 既往有精神类疾病史，无法配合随访；',
          '4. 过敏体质或对试验成分已知过敏。',
        ],
      },
      {
        title: '四、主要观察指标',
        paragraphs: [
          '有效性指标：皮肤乳白变率、指/趾蹼分化完成度、两栖代谢转换达标率、表型维持周期。',
          '安全性指标：生命体征、实验室检查、不良事件发生率与严重程度、停药后可逆性。',
        ],
      },
      {
        title: '五、随访安排',
        paragraphs: [
          '筛选期：知情同意、基线体检、实验室检查、既往病史核对。',
          '给药期：经皮给药、即时体征观察、早期转化反应记录。',
          '短期随访（1 周、2 周、4 周）：表型进度、不良反应、心理适应评估。',
          '长期随访（3 个月、6 个月）：表型稳定性、代谢指标、可逆性追踪。',
        ],
      },
      {
        title: '六、风险提示',
        paragraphs: [
          '转化过程中可能出现局部皮肤刺激、蹼部肿胀、体温波动、呼吸节律短暂异常等反应；严重情况下可能出现转化不完全、表型退化或过敏反应。所有不良事件均会由研究团队及时记录与处理，必要时启动解救恢复方案。',
        ],
      },
      {
        title: '七、受试者权益',
        paragraphs: [
          '1. 试验全程免费接受相关检查与试验用产品；',
          '2. 个人信息严格保密，仅用于本研究注册申报与统计分析；',
          '3. 可随时无理由退出，不影响后续常规诊疗；',
          '4. 如发生与试验相关的损害，可按方案及相关规定获得相应医疗保障。',
        ],
      },
    ],
  },
];

interface PortalServiceField {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'date' | 'number' | 'select';
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

interface PortalServiceDef {
  key: string;
  title: string;
  intro: string;
  fields: PortalServiceField[];
}

const PORTAL_SERVICES: Record<string, PortalServiceDef> = {
  'medical-copy': {
    key: 'medical-copy',
    title: '病历复印',
    intro: '提交复印申请后，请携带本人身份证到病案室领取复印件；委托他人办理需同时提供委托书及代办人身份证。',
    fields: [
      { name: 'purpose', label: '复印用途', type: 'select', options: ['医保报销', '复诊', '转院', '商业保险', '其他'], required: true },
      { name: 'copies', label: '复印份数', type: 'number', placeholder: '如 1', required: true },
      { name: 'remark', label: '备注', type: 'textarea', placeholder: '需要复印的病历类型或时间范围' },
    ],
  },
  'pathology-loan': {
    key: 'pathology-loan',
    title: '借病理切片会诊',
    intro: '借出病理切片需缴纳押金，并按约定时间归还；会诊结束后请及时送回病理科。',
    fields: [
      { name: 'hospital', label: '会诊医院', placeholder: '请输入会诊医院名称', required: true },
      { name: 'slides', label: '借出片数', type: 'number', placeholder: '如 3', required: true },
      { name: 'returnDate', label: '预计归还日期', type: 'date', required: true },
      { name: 'remark', label: '备注', type: 'textarea', placeholder: '其他说明' },
    ],
  },
  caregiver: {
    key: 'caregiver',
    title: '住院陪护',
    intro: '每位住院患者可申请陪护证，陪护人员需配合病区管理并遵守探视陪护制度。',
    fields: [
      { name: 'caregiverName', label: '陪护人姓名', placeholder: '请输入陪护人姓名', required: true },
      { name: 'caregiverPhone', label: '联系电话', placeholder: '请输入手机号', required: true },
      { name: 'relation', label: '与患者关系', type: 'select', options: ['配偶', '子女', '父母', '兄弟姐妹', '其他'], required: true },
      { name: 'remark', label: '备注', type: 'textarea', placeholder: '其他说明' },
    ],
  },
  einvoice: {
    key: 'einvoice',
    title: '电子发票',
    intro: '提交开票信息后，电子发票将发送至您填写的邮箱，也可在门诊收费窗口查询。',
    fields: [
      { name: 'invoiceTitle', label: '发票抬头', placeholder: '个人姓名或单位名称', required: true },
      { name: 'taxNo', label: '纳税人识别号', placeholder: '单位报销时填写' },
      { name: 'email', label: '接收邮箱', placeholder: '用于接收电子发票', required: true },
    ],
  },
  insurance: {
    key: 'insurance',
    title: '电子医保凭证',
    intro: '电子医保凭证由国家医保服务平台统一签发。就诊、购药时出示医保码即可结算。',
    fields: [
      { name: 'insuranceType', label: '参保类型', type: 'select', options: ['职工医保', '城乡居民医保', '异地就医备案'], required: true },
      { name: 'remark', label: '问题描述', type: 'textarea', placeholder: '如医保码无法出示、结算失败等' },
    ],
  },
  'prepay-refund': {
    key: 'prepay-refund',
    title: '门诊预交金退款',
    intro: '预交金余额可申请原路退回，审核通过后 1-3 个工作日到账。',
    fields: [
      { name: 'amount', label: '退款金额', type: 'number', placeholder: '请输入退款金额', required: true },
      { name: 'refundMethod', label: '退款方式', type: 'select', options: ['原路退回', '银行卡退回'], required: true },
      { name: 'remark', label: '备注', type: 'textarea', placeholder: '其他说明' },
    ],
  },
  'tech-appointment': {
    key: 'tech-appointment',
    title: '医技预约',
    intro: '选择检查项目和期望时间后提交预约，具体检查时间以科室电话通知为准。',
    fields: [
      { name: 'item', label: '预约项目', type: 'select', options: ['检验', '放射', '超声', '心电', '内镜', '心理测评'], required: true },
      { name: 'date', label: '期望日期', type: 'date', required: true },
      { name: 'period', label: '时段', type: 'select', options: ['上午', '下午'], required: true },
      { name: 'remark', label: '备注', type: 'textarea', placeholder: '其他说明' },
    ],
  },
  checkup: {
    key: 'checkup',
    title: '健康体检',
    intro: '选择体检套餐并预约日期，体检当日请空腹前往体检中心。',
    fields: [
      { name: 'package', label: '体检套餐', type: 'select', options: ['基础健康体检', '心理专项体检', '入职体检', '老年健康体检'], required: true },
      { name: 'date', label: '预约日期', type: 'date', required: true },
      { name: 'remark', label: '备注', type: 'textarea', placeholder: '其他说明' },
    ],
  },
  'online-consult': {
    key: 'online-consult',
    title: '在线咨询',
    intro: '提交病情描述后，医生将在工作时间内接诊回复；急危重症请立即到急诊就诊。',
    fields: [
      { name: 'department', label: '咨询科室', type: 'select', options: ['精神科门诊', '焦虑抑郁专科门诊', '睡眠门诊', '心理咨询门诊', '其他'], required: true },
      { name: 'description', label: '病情描述', type: 'textarea', placeholder: '请描述主要症状、持续时间及用药情况', required: true },
      { name: 'phone', label: '联系电话', placeholder: '便于医生联系您', required: true },
    ],
  },
};

interface PortalServiceRequest {
  id: string;
  requestNo?: string;
  serviceKey: string;
  serviceTitle: string;
  values: Record<string, string>;
  createdAt: string;
  status: string;
  reply?: string;
}

interface PortalIconItem {
  label: string;
  icon?: ReactNode;
  image?: string | null;
  from?: string;
  to?: string;
  action: () => void;
}

/* 英文院名按容器宽度整体横向缩放，与中文院名等宽，不允许从中间截断 */
function FitEnglishName({ text, className }: { text: string; className?: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const node = textRef.current;
    if (!wrap || !node) return;
    const boxWidth = wrap.clientWidth;
    const textWidth = node.scrollWidth || node.offsetWidth;
    if (boxWidth > 0 && textWidth > 0) setScale(Math.min(1, boxWidth / textWidth));
  }, [text]);
  return (
    <div ref={wrapRef} className={className} style={{ overflow: 'hidden' }}>
      <span
        ref={textRef}
        className="inline-block whitespace-nowrap"
        style={{ transform: `scaleX(${scale})`, transformOrigin: 'left center' }}
      >
        {text}
      </span>
    </div>
  );
}

type PortalView =
  | 'home'
  | 'login'
  | 'bind'
  | 'patients'
  | 'add-patient'
  | 'patient-detail'
  | 'health-card-auth'
  | 'checkup-center'
  | 'checkup-orders'
  | 'einvoice'
  | 'departments'
  | 'dept-intro'
  | 'dept-info'
  | 'dept-map'
  | 'doctors'
  | 'schedule-dept'
  | 'schedule-clinic'
  | 'schedule-query'
  | 'doctor-intro'
  | 'doctor-intro-detail'
  | 'leader-layers'
  | 'leader-list'
  | 'leader-detail'
  | 'doctor'
  | 'records'
  | 'record-detail'
  | 'payments'
  | 'payment-detail'
  | 'favorites'
  | 'payment'
  | 'cert-list'
  | 'cert-card'
  | 'cert-info'
  | 'hospital'
  | 'internet-hospital'
  | 'visits'
  | 'clinical-trials'
  | 'clinical-trial-detail'
  | 'reports'
  | 'report-detail'
  | 'report-pdf'
  | 'report-pdf-assess'
  | 'einvoice-detail'
  | 'prescriptions'
  | 'service-form'
  | 'copy-notice'
  | 'copy-form'
  | 'copy-detail'
  | 'payment-center'
  | 'unpaid-rx-detail'
  | 'triage'
  | 'long-term'
  | 'messages'
  | 'agreement'
  | 'self-scales'
  | 'invoice-verify'
  | 'feedback'
  | 'ih-notice'
  | 'preparations'
  | 'copy-records'
  | 'clinic-records'
  | 'accounts'
  | 'profile';

interface SlotItem {
  label: string;
  remaining: number;
  /** 当前就诊人已挂过该时段：只允许挂一次，退号后自动释放 */
  bookedByMe?: boolean;
}

/* 门诊号源口径：上午 4 个时段、下午 4 个时段，每个时段放号 6 个。
   医生列表的「剩余号源」与挂号详情页的时段剩余必须用同一份数据计算，避免内外不一致。 */
const PORTAL_SLOT_MORNING = [
  '上午 08:30-09:00',
  '上午 09:00-09:30',
  '上午 09:30-10:00',
  '上午 10:00-10:30',
];
const PORTAL_SLOT_AFTERNOON = [
  '下午 14:00-14:30',
  '下午 14:30-15:00',
  '下午 15:00-15:30',
  '下午 15:30-16:00',
];
const PORTAL_SLOT_CAPACITY = 6;

/* 同一量表在 2 分钟内重复落库只留最新一条（提交重复触发造成的历史脏数据也一并折叠） */
function dedupeAssessments(items: ClinicAssessmentResult[]): ClinicAssessmentResult[] {
  const kept: Array<{ key: string; time: number }> = [];
  return [...items]
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .filter((item) => {
      const time = new Date(item.createdAt || 0).getTime();
      const dup = kept.some((prev) => prev.key === item.scaleKey && Math.abs(prev.time - time) <= 2 * 60 * 1000);
      if (dup) return false;
      kept.push({ key: item.scaleKey, time });
      return true;
    });
}

function toPortalPatient(item: PatientSearchItem): PortalPatient {
  const raw = item as PatientSearchItem & {
    inpatientNos?: string[];
    admissions?: Array<{ inpatientNo?: string; department?: string; bedNo?: string }>;
    bedNo?: string;
  };
  const inpatientNo = item.inpatientNo || raw.inpatientNos?.[0] || raw.admissions?.[0]?.inpatientNo || '';
  return {
    id: item.id,
    name: item.name,
    gender: item.gender || '—',
    age: item.age ? `${item.age}岁` : '—',
    patientNo: item.patientNo || item.outpatientNo || inpatientNo || '',
    inpatientNo,
    idCard: item.idCard || '',
    phone: item.phone || '',
    department: item.department || raw.admissions?.[0]?.department || '',
    bedNo: item.bedNo || raw.bedNo || raw.admissions?.[0]?.bedNo || '',
    diagnosis: item.diagnosis || '',
  };
}

function NoticeLine({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <p>
      {parts.map((part, index) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <span key={index} className="text-[#f0533d]">{part.slice(1, -1)}</span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </p>
  );
}

function maskIdCard(value?: string): string {
  if (!value) return '—';
  const clean = value.replace(/\s/g, '');
  if (clean.length <= 8) return clean;
  return `${clean.slice(0, 4)}***********${clean.slice(-4)}`;
}

function maskPhone(value?: string): string {
  if (!value) return '—';
  if (value.length < 7) return value;
  return `${value.slice(0, 3)}****${value.slice(-2)}`;
}

function normalizeDeptName(value?: string): string {
  const raw = (value || '').split('·').pop() || value || '';
  return raw.replace(/[一二三四五六七八九十]+病区$/u, '').replace(/病区$/u, '');
}

/** 患者端科室展示名：只去掉云端“精神病学科·”前缀，保留“一病区/二病区”层级 */
function portalDeptLabel(value?: string): string {
  return ((value || '').split('·').pop() || value || '').trim();
}

/** 病区级比对键：只去掉“精神病学科·”前缀与“病区”字样，保留“一/二/三/四”层级，
    避免 normalizeDeptName 把“精神病学科二病区”削成“精神病学科”导致各病区共用同一批医师 */
const PORTAL_WARD_ALIAS: Record<string, string> = {
  '精神科一': '精神病学科一',
  '精神科二': '精神病学科二',
  '精神科三': '精神病学科三',
  '精神科四': '精神病学科四',
};

function portalWardKey(value?: string): string {
  const label = portalDeptLabel(value).replace(/\s+/g, '');
  const stripped = label.replace(/病区$/g, '');
  return PORTAL_WARD_ALIAS[stripped] || stripped;
}

/** 判断医师是否归属目标科室；“精神病学科”是病区汇总条目，医师实际挂在各病区下 */
function doctorInPortalDept(
  doctor: { department?: string; departments?: string[] },
  deptName: string,
): boolean {
  const names = doctor.departments && doctor.departments.length > 0 ? doctor.departments : [doctor.department];
  return names.some((name) => {
    if (deptName === '精神病学科') return /精神|心理|心身|psych/i.test(String(name || ''));
    return portalWardKey(name) === portalWardKey(deptName);
  });
}

/** 精神科亚专科条目统一归并到「精神病学科」，患者端只保留一个入口 */
const PSYCH_MERGE_DEPT_NAMES = [
  '精神分裂症科',
  '精神康复科',
  '精神围产期科',
  '精神心理科',
  '精神药理学',
  '心理咨询科',
];

function mergePortalDeptName(name?: string): string {
  const clean = String(name || '').trim();
  return PSYCH_MERGE_DEPT_NAMES.includes(clean) ? '精神病学科' : clean;
}

function formatDateLabel(value?: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatMoney(value?: number): string {
  return Number(value || 0).toFixed(2);
}

/** 把“上午 09:00-10:00”补成参考图里的“上午 09:00:00~10:00:00” */
function formatSlotDisplay(slot?: string): string {
  return (slot || '')
    .replace(/(\d{2}:\d{2})-(\d{2}:\d{2})/, '$1:00~$2:00')
    .replace(/(\d{2}:\d{2})-(\d{2}:\d{2}:\d{2})/, '$1:00~$2');
}

function todayAtMidnight(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function nextDays(count: number): Date[] {
  const start = todayAtMidnight();
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

function weekdayLabel(date: Date): string {
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function registrationFee(doctor: Doctor): number {
  /* 乐可：科主任、全科室专家，挂号费按 1 万元计 */
  if (String(doctor.name || '').trim() === '乐可') return 10000;
  if (/主任/.test(doctor.title || '')) return 50;
  if (/副主任/.test(doctor.title || '')) return 30;
  if (/主治/.test(doctor.title || '')) return 20;
  if (/住院/.test(doctor.title || '')) return 10;
  return 20;
}

function feeType(fee: number): HisRegistrationRecord['regType'] {
  if (fee >= 20) return '专家号';
  if (fee >= 12) return '副主任号';
  return '普通号';
}

function HealthCard({ patient }: { patient: PortalPatient }) {
  const cells = useMemo(() => {
    let seed = Number((patient.patientNo || '700006').replace(/\D/g, '').slice(-8)) || 20261208;
    return Array.from({ length: 21 * 21 }, () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed % 100 < 46;
    });
  }, [patient.patientNo]);
  return (
    <div className="relative mx-4 mt-3 h-[188px] overflow-hidden rounded-[7px]" style={{ background: 'linear-gradient(135deg, #dbeab0 0%, #e9f0bd 55%, #d5e79a 100%)' }}>
      <div className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: 'repeating-linear-gradient(38deg, rgba(255,255,255,.55) 0 2px, transparent 2px 26px), repeating-linear-gradient(-38deg, rgba(255,255,255,.4) 0 2px, transparent 2px 34px)' }} />
      <div className="relative flex items-start justify-between px-4 pt-3">
        <div>
          <div className="text-[13px] font-medium text-[#4d5a2c]">奶龙国卫生健康委委员会</div>
          <div className="mt-0.5 text-[8px] text-[#6a7550]">NAILONGGUO HEALTH COMMISSION</div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[4px] bg-[#df3b38] text-[19px] font-bold leading-none text-white">+</span>
          <span className="text-[14px] font-medium text-[#3f4a24]">电子健康卡</span>
        </div>
      </div>
      <div className="relative mt-2 px-4">
        <div className="text-[25px] font-semibold tracking-wide text-[#3e4722]">{patient.name}</div>
        <div className="mt-1 font-mono text-[16px] text-[#4b552d]">{maskIdCard(patient.idCard || patient.patientNo)}</div>
        <div className="mt-1 font-mono text-[15px] text-[#4b552d]">{maskPhone(patient.phone || '191****3392')}</div>
      </div>
      <div className="absolute bottom-11 right-4 h-[88px] w-[88px] rounded-[4px] border border-[#9fb877] bg-white p-[5px]">
        <div className="grid h-full w-full gap-0" style={{ gridTemplateColumns: 'repeat(21, minmax(0, 1fr))' }}>
          {cells.map((on, index) => <span key={index} style={{ background: on ? '#233018' : 'transparent' }} />)}
        </div>
        <span className="absolute left-1/2 top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[3px] bg-[#df3b38] text-[12px] font-bold text-white">+</span>
      </div>
      <div className="absolute bottom-3 left-0 right-0 text-center text-[10px] text-[#59633c]">奶龙国卫生健康委委员会监制</div>
    </div>
  );
}

/* Code128B 标准编码表：索引即符号值，串中 1=黑条、0=空白，长度 6（STOP 为 7） */
const CODE128_WIDTHS: string[] = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];

/* 把卡号真正编成 Code128-B 条码模块串（含起始符、校验位、终止符），不再用随机条 */
function encodeCode128B(raw: string): string {
  const text = String(raw || '').trim();
  if (!text) return '';
  const values: number[] = [];
  for (const ch of text) {
    const code = ch.charCodeAt(0) - 32;
    values.push(code >= 0 && code <= 94 ? code : 0);
  }
  let sum = 104; // START B
  values.forEach((code, index) => { sum += code * (index + 1); });
  const sequence = [104, ...values, sum % 103, 106];
  return sequence.map((code) => CODE128_WIDTHS[code] || '212222').join('');
}

function Barcode({ value, height = 104 }: { value: string; height?: number }) {
  const modules = useMemo(() => encodeCode128B(value), [value]);

  const rects = useMemo(() => {
    const list: Array<{ x: number; width: number }> = [];
    let x = 0;
    let prevDark = false;
    for (let index = 0; index < modules.length; index += 1) {
      const width = Number(modules[index]) || 0;
      /* 偶数位是黑条；相邻黑模块合并成一根，避免出现多余缝隙 */
      const dark = index % 2 === 0;
      if (dark) {
        if (prevDark && list.length > 0) list[list.length - 1].width += width;
        else list.push({ x, width });
      }
      prevDark = dark;
      x += width;
    }
    return { list, total: x };
  }, [modules]);

  if (!rects.total) {
    return <div className="flex items-center justify-center px-5 text-[12px] text-[#999]" style={{ height }}>暂无卡号，无法生成条码</div>;
  }

  return (
    <div className="flex items-center justify-center overflow-hidden px-5" style={{ height }}>
      <svg
        viewBox={`0 0 ${rects.total} 100`}
        preserveAspectRatio="none"
        style={{ width: '100%', height: '100%' }}
        role="img"
        aria-label={`条码 ${value}`}
      >
        {rects.list.map((bar, index) => (
          <rect key={index} x={bar.x} y={0} width={bar.width} height={100} fill="#000" />
        ))}
      </svg>
    </div>
  );
}

function GradientIcon({
  children,
  from,
  to,
}: {
  children: ReactNode;
  from: string;
  to: string;
}) {
  return (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] text-white shadow-[0_8px_16px_-10px_rgba(16,74,92,0.75)]"
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      {children}
    </span>
  );
}

function PhoneHeader({
  title,
  onBack,
  greenLine = true,
}: {
  title: string;
  onBack?: () => void;
  greenLine?: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur">
      <div className="flex h-[54px] items-center justify-between px-3">
        <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 active:bg-slate-100">
          <ArrowLeft size={22} strokeWidth={1.8} />
        </button>
        <div className="text-[17px] font-medium tracking-wide text-slate-900">{title}</div>
        <div className="h-9 w-9" />
      </div>
      {greenLine && <div className="h-[2px] w-full" style={{ background: TEAL }} />}
    </header>
  );
}

function PatientStrip({
  patient,
  onSwitch,
}: {
  patient: PortalPatient | null;
  onSwitch: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <button type="button" onClick={onSwitch} className="flex min-w-0 items-center gap-2 text-left">
        <UserRound size={18} className="shrink-0" style={{ color: TEAL }} />
        <span className="truncate text-[16px] font-semibold text-slate-900">{patient?.name || '请选择就诊人'}</span>
        <span className="shrink-0 text-[14px] text-slate-700">{patient?.patientNo || ''}</span>
      </button>
      <button type="button" onClick={onSwitch} className="flex shrink-0 items-center gap-1 text-[14px] font-medium" style={{ color: TEAL }}>
        切换就诊人 <RefreshCw size={14} />
      </button>
    </div>
  );
}

function SwitchPatientSheet({
  open,
  patients,
  loading,
  currentId,
  onSelect,
  onClose,
  onAdd,
  onManage,
}: {
  open: boolean;
  patients: PortalPatient[];
  loading: boolean;
  currentId?: string;
  onSelect: (patient: PortalPatient) => void;
  onClose: () => void;
  onAdd?: () => void;
  onManage?: () => void;
  onAccounts?: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45" onClick={onClose}>
      <section
        className="w-full max-w-[460px] rounded-t-[14px] bg-white pb-[max(0px,env(safe-area-inset-bottom))]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative px-5 pb-2 pt-5 text-center text-[19px] font-medium text-[#222]">
          切换就诊人
          <button type="button" onClick={onClose} className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-[#f3f3f3] text-[#999]">
            <X size={16} />
          </button>
        </div>
        <div className="pb-3 text-center text-[12.5px] text-[#999]">每个账号最多可绑定五张就诊卡</div>
        <div className="max-h-[42vh] overflow-y-auto border-t border-[#f0f0f0]">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-[13px] text-[#999]"><Loader2 size={15} className="animate-spin" /> 正在加载…</div>
          ) : patients.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#999]">暂无可切换的就诊人</div>
          ) : (
            patients.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { onSelect(item); onClose(); }}
                className="flex w-full items-center justify-between border-b border-[#f2f2f2] px-5 py-4 text-left active:bg-[#fafafa]"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[20px] text-[#222]">{item.name}</span>
                  <span className="mt-1 block truncate text-[13px] text-[#999]">电子健康卡：{item.patientNo}</span>
                </span>
                {item.id === currentId && <Check size={22} style={{ color: TEAL }} />}
              </button>
            ))
          )}
        </div>
        <div className="grid grid-cols-3 border-t border-[#ededed] text-[16px]">
          <button type="button" onClick={() => { onClose(); onAdd?.(); }} className="py-4" style={{ color: '#35c6b1' }}>添加就诊人</button>
          <button type="button" onClick={() => { onClose(); onManage?.(); }} className="border-l border-[#ededed] py-4" style={{ color: '#35c6b1' }}>管理就诊人</button>
          <button type="button" onClick={() => { onClose(); onAccounts?.(); }} className="border-l border-[#ededed] py-4" style={{ color: '#35c6b1' }}>账号</button>
        </div>
      </section>
    </div>
  );
}
const inputDateText = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const defaultInvoiceRange = (): { from: string; to: string } => {
  const to = new Date();
  const from = new Date(to);
  from.setMonth(from.getMonth() - 3);
  return { from: inputDateText(from), to: inputDateText(to) };
};

export default function PatientPortalPage() {
  /* 刷新后停留在原来的页面，而不是被打回首页 */
  const [view, setViewRaw] = useState<PortalView>(() => {
    try {
      const hashSeg = (window.location.hash || '').match(/#\/patient\/([a-zA-Z-]+)/)?.[1];
      if (hashSeg && hashSeg !== 'login') return hashSeg as PortalView;
    } catch {}
    try {
      const queryView = new URLSearchParams(window.location.search).get('view');
      if (queryView === 'reports') return 'reports';
      if (queryView === 'self-scales') return 'self-scales';
    } catch {}
    try {
      const saved = window.sessionStorage.getItem('portal_last_view');
      if (saved && saved !== 'login') return saved as PortalView;
    } catch {}
    return 'home';
  });
  const navigate = useNavigate();

  /* ---------- 页面路由：每个页面一个 hash 路由，返回时回到进入前的页面 ---------- */
  const viewRef = useRef<PortalView>(view);
  viewRef.current = view;
  const navDepthRef = useRef(0);
  /* 真实返回栈：记住从哪个页面点进来的，返回就回那一页（就诊记录→报告详情→返回仍是就诊记录） */
  const navStackRef = useRef<PortalView[]>([]);
  const setView = useCallback((next: PortalView | ((prev: PortalView) => PortalView)) => {
    const target = typeof next === 'function' ? (next as (prev: PortalView) => PortalView)(viewRef.current) : next;
    if (target === viewRef.current) return;
    /* 回到首页就清空返回栈：否则「首页→返回」会被拽回上一页（挂号详情等）来回横跳 */
    if (target === 'home') {
      navStackRef.current = [];
    } else {
      /* 同一个页面连续进入两次不重复压栈，避免「返回」在原地打转 */
      const stack = navStackRef.current;
      if (stack[stack.length - 1] !== viewRef.current) {
        navStackRef.current = [...stack, viewRef.current].slice(-30);
      }
    }
    viewRef.current = target;
    try {
      navDepthRef.current += 1;
      window.history.replaceState({ portalView: target }, '', `#/patient/${target}`);
    } catch {}
    setViewRaw(target);
  }, []);
  /* 返回：优先回到进入当前页之前的那一页；栈空时才用兜底页 */
  const goBack = useCallback((fallback: PortalView = 'home') => {
    const stack = navStackRef.current;
    if (stack.length > 0) {
      const prev = stack[stack.length - 1];
      navStackRef.current = stack.slice(0, -1);
      viewRef.current = prev;
      try {
        window.history.replaceState({ portalView: prev }, '', `#/patient/${prev}`);
      } catch {}
      setViewRaw(prev);
      return;
    }
    setView(fallback);
  }, [setView]);
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const state = event.state as { portalView?: PortalView; ihView?: string } | null;
      navDepthRef.current = Math.max(0, navDepthRef.current - 1);
      if (navStackRef.current.length > 0) navStackRef.current = navStackRef.current.slice(0, -1);
      if (state && typeof state.portalView === 'string') {
        viewRef.current = state.portalView;
        setViewRaw(state.portalView);
        return;
      }
      /* 从互联网医院内部页返回时，仍停在互联网医院，不跳回患者端首页 */
      if (state && typeof state.ihView === 'string') {
        viewRef.current = 'internet-hospital';
        setViewRaw('internet-hospital');
        return;
      }
      viewRef.current = 'home';
      setViewRaw('home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [selfScaleSelected, setSelfScaleSelected] = useState<string[]>([]);
  const [selfScaleCategory, setSelfScaleCategory] = useState<string>('all');
  const [selfScaleKeyword, setSelfScaleKeyword] = useState('');
  const selfScaleCatRef = useRef<HTMLDivElement | null>(null);
  /* 分类条每次进入自助量表页都回到最左侧，避免浏览器恢复上次滚动位置后左边留白 */
  useEffect(() => {
    const el = selfScaleCatRef.current;
    if (el) el.scrollLeft = 0;
  }, [view]);
  /* 切换页面时统一回到顶部：避免沿用上一页的滚动位置，导致进入自助量表检查时首屏不在最上面 */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const scrollTopNow = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      const portal = document.querySelector('.patient-portal') as HTMLElement | null;
      if (portal) portal.scrollTop = 0;
    };
    scrollTopNow();
    // 视图内容高度变化后浏览器可能再次修正滚动位置，下一帧再兜底一次
    const raf = window.requestAnimationFrame(scrollTopNow);
    return () => window.cancelAnimationFrame(raf);
  }, [view]);
  /* 自助量表检查：量表库全量条目（290+），分类标签 + 关键词检索定位；
     无题本条目仍展示但不可勾选，避免进入空作答页。 */
  const selfScaleList = useMemo(() => SCALE_LIST_FOR_EXAM.slice(), []);
  const selfScaleFiltered = useMemo(() => {
    const kw = selfScaleKeyword.trim().toLowerCase();
    return selfScaleList.filter((item) => {
      if (selfScaleCategory !== 'all' && item.category !== selfScaleCategory) return false;
      if (!kw) return true;
      const hay = [item.name, ...(item.aliases || [])].join(' ').toLowerCase();
      return hay.includes(kw);
    });
  }, [selfScaleList, selfScaleCategory, selfScaleKeyword]);
  const [doctorBackView, setDoctorBackView] = useState<'doctors' | 'doctor-intro' | 'departments' | 'schedule-query'>('doctors');
  /* 缴费记录从哪个页面点进来，返回就回到那个页面（首页常驻入口 / 个人中心） */
  const [paymentsBackView, setPaymentsBackView] = useState<PortalView>('profile');
  /* 门诊缴费详情：从缴费记录列表点进来，返回一律回列表 */
  const [activePaymentRecord, setActivePaymentRecord] = useState<HisRegistrationRecord | null>(null);
  const [activeUnpaidRx, setActiveUnpaidRx] = useState<HisPrescription | null>(null);
  /* 同一次就诊可能拆成药品/治疗/手术多张处方，详情页合并展示、一并缴费 */
  const [activeUnpaidRxGroup, setActiveUnpaidRxGroup] = useState<HisPrescription[]>([]);
  const [paymentRxItems, setPaymentRxItems] = useState<Array<{ name: string; spec?: string; qty: number; unitPrice: number; amount: number }>>([]);
  /* 报告查询 / 我的处方同理：从互联网医院进来，返回就回互联网医院首页，不跳回患者端首页 */
  const [reportsBackView, setReportsBackView] = useState<PortalView>('home');
  const [prescriptionsBackView, setPrescriptionsBackView] = useState<PortalView>('home');
  const [introDept, setIntroDept] = useState<PortalDepartment | null>(null);
  const [introDoctor, setIntroDoctor] = useState<Doctor | null>(null);
  const [deptMapBuilding, setDeptMapBuilding] = useState(DEPT_MAP_BUILDINGS[0].name);
  const [doctorFilterDept, setDoctorFilterDept] = useState('精神病学科');
  const [deptListMode, setDeptListMode] = useState<'intro' | 'doctor'>('intro');
  const [leaderLayerKey, setLeaderLayerKey] = useState('high');
  const [leaderName, setLeaderName] = useState('');
  const [clinicalIntroOpen, setClinicalIntroOpen] = useState(true);
  const [clinicalKeyword, setClinicalKeyword] = useState('');
  const [clinicalFilter, setClinicalFilter] = useState<'type' | 'phase' | 'dept' | null>(null);
  const [activeTrial, setActiveTrial] = useState<ClinicalTrialItem | null>(null);
  const [activeService, setActiveService] = useState<string | null>(null);
  /* 从患者端各入口进互联网医院时指定的服务（在线咨询→图文咨询；home=进专区首页） */
  const [ihEntryService, setIhEntryService] = useState<'consult' | 'followup' | 'video' | 'home'>('home');
  /* 底部「就诊记录」直接进互联网医院的就诊记录整页，其它入口保持各自默认页 */
  const [ihEntryView, setIhEntryView] = useState<'records' | 'mine' | undefined>(undefined);
  /* 从「医院制剂-医师处方」进来时直接落到该科室的科室页 */
  const [ihEntryDept, setIhEntryDept] = useState<string | undefined>(undefined);
  /* 每次从患者端入口进入互联网医院时递增，用于重置专区内页（否则会停在上次停留的「我的」） */
  const [ihEntrySeq, setIhEntrySeq] = useState(0);
  /* 底部「就诊记录」统一落到互联网医院的就诊记录整页（线上问诊/视频诊疗/团队问诊/退号记录） */
  const openVisitRecords = () => {
    setIhEntryView('records');
    setIhEntryService('home');
    setIhEntrySeq((n) => n + 1);
    setView('internet-hospital');
  };
  /* 底部「个人中心」落到患者端自己的个人中心（就诊卡+挂号/缴费/报告/收藏/消息/协议） */
  const openMine = () => {
    setView('profile');
  };
  const [serviceValues, setServiceValues] = useState<Record<string, string>>({});
  /* 病历复印（按参考录屏：申请须知 → 复印申请单 → 预约详情/缴费） */
  const [copyForm, setCopyForm] = useState({
    applicantName: '',
    idNo: '',
    phone: '',
    recordNo: '',
    delivery: '到院自取' as '到院自取' | '快递邮寄',
    receiver: '',
    receiverPhone: '',
    address: '',
    zipCode: '',
    remark: '',
  });
  const [copyItems, setCopyItems] = useState<string[]>(['住院病历']);
  const [copyRequests, setCopyRequests] = useState<Array<{
    id: string;
    no: string;
    createdAt: string;
    items: string[];
    delivery: string;
    receiver: string;
    address: string;
    fee: number;
    status: string;
  }>>([]);
  const [activeCopyId, setActiveCopyId] = useState<string | null>(null);
  const [serviceRequests, setServiceRequests] = useState<PortalServiceRequest[]>(() => {
    try {
      const raw = localStorage.getItem('portal_service_requests');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  });
  const [examReports, setExamReports] = useState<HisExamRequest[]>([]);
  const [activeExamReport, setActiveExamReport] = useState<HisExamRequest | null>(null);
  const [activeAssessmentReport, setActiveAssessmentReport] = useState<ClinicAssessmentResult | null>(null);
  const [assessmentReports, setAssessmentReports] = useState<ClinicAssessmentResult[]>([]);
  /* 同一份病历里一次开出多个量表时，合并成一份综合报告查看 */
  const [activeAssessmentGroup, setActiveAssessmentGroup] = useState<ClinicAssessmentResult[] | null>(null);
  const [reportsLoading, setReportsLoading] = useState(false);
  /* 批量量表全部答完时会带回 ?view=reports&ids=a,b：加载完报告后直接展开这一批次的详情 */
  const [pendingReportIds, setPendingReportIds] = useState<string[] | null>(null);
  const [reportQuery, setReportQuery] = useState('');
  const [boundReportIds, setBoundReportIds] = useState<string[]>([]);
  const [prescriptions, setPrescriptions] = useState<HisPrescription[]>([]);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false);
  const [expandedPrescriptionId, setExpandedPrescriptionId] = useState<string | null>(null);
  const [unpaidPrescriptions, setUnpaidPrescriptions] = useState<HisPrescription[]>([]);
  const [unpaidExams, setUnpaidExams] = useState<HisExamRequest[]>([]);
  const [paying, setPaying] = useState(false);
  const [paymentCenterLoading, setPaymentCenterLoading] = useState(false);
  const [triageSymptom, setTriageSymptom] = useState('');
  const [activeAgreement, setActiveAgreement] = useState<'service' | 'privacy'>('service');
  /* 体检订单：待预约 / 已预约 / 已完成 / 已取消 */
  const [checkupOrderTab, setCheckupOrderTab] = useState<'all' | 'pending' | 'booked' | 'completed' | 'canceled'>('all');
  const [medReminder, setMedReminder] = useState<{ enabled: boolean; time: string }>(() => {
    try {
      const raw = localStorage.getItem('portal_med_reminder');
      return raw ? JSON.parse(raw) : { enabled: false, time: '08:00' };
    } catch { return { enabled: false, time: '08:00' }; }
  });
  const [clinicalType, setClinicalType] = useState('全部');
  const [clinicalPhase, setClinicalPhase] = useState('全部');
  const [clinicalDept, setClinicalDept] = useState('全部');
  const [doctorTab, setDoctorTab] = useState<'booking' | 'intro'>('booking');
  const [portalConfig] = useState(() => loadPortalConfig());
  /* 账号被管理员停用：轮询/接口 403 命中后立即清登录态并弹窗拦截全站功能 */
  useEffect(() => {
    installPortalAccountGuard();
  }, []);

  const [patient, setPatient] = useState<PortalPatient | null>(() => {
    try {
      const raw = localStorage.getItem('portal_current_patient');
      return raw ? JSON.parse(raw) as PortalPatient : null;
    } catch { return null; }
  });
  const [account, setAccount] = useState<PortalAccount | null>(() => {
    try {
      const raw = localStorage.getItem('portal_current_account');
      return raw ? JSON.parse(raw) as PortalAccount : null;
    } catch { return null; }
  });
  /* 多账号：一个手机可同时登录多个账号（本人 + 家人），切换时只需点一下，不用重新输密码；
     新增账号必须走「注册」或「登录已有账号」，绝不允许直接从患者花名册里挑人绑定 */
  const [loggedAccounts, setLoggedAccounts] = useState<PortalAccount[]>(() => {
    try {
      const raw = localStorage.getItem('portal_logged_accounts');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item) => item && item.id) : [];
    } catch { return []; }
  });
  /* 每个已登录账号各自绑定的就诊人缓存，切换账号时立即还原，不用等接口 */
  const [accountPatients, setAccountPatients] = useState<Record<string, PortalPatient[]>>(() => {
    try {
      const raw = localStorage.getItem('portal_account_patients');
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed as Record<string, PortalPatient[]> : {};
    } catch { return {}; }
  });
  /* 记录本次会话里被手动删除的就诊人，避免同步逻辑把它又补回来 */
  const removedPatientKeys = useRef<Set<string>>(new Set());
  const [boundPatients, setBoundPatients] = useState<PortalPatient[]>(() => {
    try {
      const raw = localStorage.getItem('portal_bound_patients');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item) => item && item.name) : [];
    } catch { return []; }
  });
  /* 添加就诊人：实名申领电子健康卡，不再按姓名搜索院内档案 */
  const [addName, setAddName] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addRelation, setAddRelation] = useState('本人');
  const [addAgreed, setAddAgreed] = useState(false);
  const [addError, setAddError] = useState('');
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addNoId, setAddNoId] = useState(false);
  const [bindName, setBindName] = useState('');
  const [bindIdCard, setBindIdCard] = useState('');
  const [bindEmail, setBindEmail] = useState('');
  const [bindAddress, setBindAddress] = useState('');
  const [bindCode, setBindCode] = useState('');
  const [bindPassword, setBindPassword] = useState('');
  const [bindRelation, setBindRelation] = useState('本人');
  const [bindAgreed, setBindAgreed] = useState(false);
  const [bindSending, setBindSending] = useState(false);
  const [bindCountdown, setBindCountdown] = useState(0);
  const [bindError, setBindError] = useState('');
  const [bindSubmit, setBindSubmit] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [patients, setPatients] = useState<PortalPatient[]>([]);
  const [deptSideMode, setDeptSideMode] = useState<'dept' | 'history'>('history');
  const [favoriteDoctorIds, setFavoriteDoctorIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('portal_favorite_doctors');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
    } catch { return []; }
  });
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [departments, setDepartments] = useState<PortalDepartment[]>([]);
  const [departmentKeyword, setDepartmentKeyword] = useState('');
  const [activeDept, setActiveDept] = useState<PortalDepartment | null>(null);
  /* 门诊文件夹可同时展开多个：用数组记录已展开的文件夹名 */
  const [expandedClinics, setExpandedClinics] = useState<string[]>(['焦虑抑郁专科门诊']);
  const toggleClinicFolder = (name: string) => {
    setExpandedClinics((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]));
  };
  const [regDept, setRegDept] = useState<PortalDepartment | null>(null);
  const [regDoctor, setRegDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    try {
      const saved = window.sessionStorage.getItem('portal_reg_date');
      if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) return saved;
    } catch {}
    return dateKey(todayAtMidnight());
  });
  const [scheduleOpen, setScheduleOpen] = useState(false);
  /* 点「互联网医院」先弹微信式「即将打开小程序」确认框，确认后才进入 */
  const [ihJumpConfirm, setIhJumpConfirm] = useState<'none' | 'hospital' | 'consult'>('none');
  /* 排班查询独立页：按科室 + 日期看当日出诊与余号，不直接跳到挂号流程 */
  const [scheduleDept, setScheduleDept] = useState('精神病学科');
  /* 排班查询三步：科室列表 → 门诊（该科室下的门诊/专科） → 排班结果 */
  const [scheduleClinic, setScheduleClinic] = useState('');
  /* 排班查询：右栏门诊按「文件夹」分组，记录已展开的文件夹名 */
  const [scheduleFolderOpen, setScheduleFolderOpen] = useState<string[]>([]);
  /* 我的票夹：筛选 / 勾选后才展开票据 / 票据详情 / 全屏查看 */
  const [invoiceFilter, setInvoiceFilter] = useState<'all' | 'outpatient' | 'inpatient'>('all');
  const [invoiceRows, setInvoiceRows] = useState<PortalInvoice[]>([]);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoiceChecked, setInvoiceChecked] = useState('');
  const [invoiceDetail, setInvoiceDetail] = useState('');
  const [invoiceFrom, setInvoiceFrom] = useState(() => defaultInvoiceRange().from);
  const [invoiceTo, setInvoiceTo] = useState(() => defaultInvoiceRange().to);
  const [invoiceFull, setInvoiceFull] = useState(false);
  const [scheduleQueryLoading, setScheduleQueryLoading] = useState(false);
  const [dateStripOpen, setDateStripOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('上午 08:30-09:00');
  const [doctorRegs, setDoctorRegs] = useState<HisRegistrationRecord[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [paymentRecord, setPaymentRecord] = useState<HisRegistrationRecord | null>(null);
  /* 挂号详情页「缴费详情」折叠态：默认收起，点右侧箭头展开（参考小程序一致） */
  const [payDetailOpen, setPayDetailOpen] = useState(false);
  const [paymentRxOpen, setPaymentRxOpen] = useState(true);
  const [paymentPayOpen, setPaymentPayOpen] = useState(true);
  const [paymentSeconds, setPaymentSeconds] = useState(471);
  const [toast, setToast] = useState('');
  const [records, setRecords] = useState<HisRegistrationRecord[]>([]);
  /* 已缴费处方单独成一条缴费记录：不再借用挂号记录的位置，避免把大额挂号费顶掉 */
  const [paidRxRecords, setPaidRxRecords] = useState<Array<HisRegistrationRecord & { source?: 'prescription'; prescriptionId?: string }>>([]);
  const [paidRxLoading, setPaidRxLoading] = useState(false);
  const [historyDoctorNames, setHistoryDoctorNames] = useState<string[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [certificates, setCertificates] = useState<HospitalCertificate[]>([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState<HospitalCertificate | null>(null);
  const [activeRecord, setActiveRecord] = useState<HisRegistrationRecord | null>(null);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [noticeStage, setNoticeStage] = useState<0 | 1 | 2>(0);
  const [freeTestChecked, setFreeTestChecked] = useState(false);

  useEffect(() => {
    /* 医生档案在 HIS 端修改后，患者端每次进入都重新拉取，避免模块缓存导致介绍长期不更新 */
    invalidateDoctorsCache();
  }, []);

  const { doctors, loading: doctorsLoading } = useDoctors(regDept?.name || '');
  const { doctors: allDoctors, loading: allDoctorsLoading } = useDoctors();

  /* 记住停留位置：刷新后回到同一页、同一科室、同一日期、同一医生 */
  useEffect(() => {
    try {
      window.sessionStorage.setItem('portal_last_view', view === 'login' ? 'home' : view);
      window.sessionStorage.setItem('portal_reg_date', selectedDate);
      if (regDept) window.sessionStorage.setItem('portal_reg_dept_id', regDept.id);
      if (regDoctor) window.sessionStorage.setItem('portal_reg_doctor_id', regDoctor.id);
    } catch {}
  }, [view, selectedDate, regDept, regDoctor]);

  /* 只有从首页进入科室列表时，左侧才默认落在「历史挂号」；
     从医生列表返回科室列表时保留刚才选中的科室，不再跳回历史挂号 */
  const prevPortalViewRef = useRef<string>('');
  useEffect(() => {
    const prev = prevPortalViewRef.current;
    if (view === 'departments' && (prev === '' || prev === 'home')) {
      setDeptSideMode('history');
    }
    prevPortalViewRef.current = view;
  }, [view]);

  useEffect(() => {
    if (regDept || departments.length === 0) return;
    let foundId = '';
    try {
      foundId = window.sessionStorage.getItem('portal_reg_dept_id') || '';
      if (!foundId) return;
      const found = departments.find((dept) => dept.id === foundId);
      if (found) setRegDept(found);
      else if (view === 'doctors') setView('home');
    } catch {}
  }, [departments, regDept, view]);

  useEffect(() => {
    if (regDoctor || allDoctors.length === 0) return;
    try {
      const id = window.sessionStorage.getItem('portal_reg_doctor_id');
      if (!id) return;
      const found = allDoctors.find((doctor) => doctor.id === id);
      if (found) setRegDoctor(found);
    } catch {}
  }, [allDoctors, regDoctor]);

  useEffect(() => {
    if (patient) localStorage.setItem('portal_current_patient', JSON.stringify(patient));
  }, [patient]);

  useEffect(() => {
    if (!patient) return;
    const key = `${patient.id || ''}|${patient.patientNo || ''}`;
    /* 刚被删除的就诊人不能被这条自动补录逻辑又塞回列表 */
    if (removedPatientKeys.current.has(key)) return;
    setBoundPatients((prev) => {
      const exists = prev.some((item) => (item.id && item.id === patient.id) || (item.patientNo && item.patientNo === patient.patientNo));
      return exists ? prev : [...prev, patient];
    });
  }, [patient]);

  useEffect(() => {
    try { localStorage.setItem('portal_bound_patients', JSON.stringify(boundPatients)); } catch { /* ignore */ }
  }, [boundPatients]);

  useEffect(() => {
    if (!patient?.name) return;
    listPortalServiceRequests({ patientName: patient.name })
      .then((rows) => setServiceRequests(rows.map((row) => ({
        id: row.id,
        requestNo: row.requestNo,
        serviceKey: row.serviceKey,
        serviceTitle: row.serviceTitle,
        values: row.values || {},
        createdAt: row.createdAt,
        status: row.status,
        reply: row.reply,
      }))))
      .catch(() => { /* 服务申请服务未启动时保留本地记录 */ });
  }, [patient?.name, view]);

  useEffect(() => {
    try { localStorage.setItem('portal_favorite_doctors', JSON.stringify(favoriteDoctorIds)); } catch { /* ignore */ }
  }, [favoriteDoctorIds]);

  useEffect(() => {
    /* 正常情况下已登录不再进登录页；只有用户主动点“登录已有账号”切换账号时才放行 */
    if (patient && view === 'login' && !switchingAccount) setView('home');
  }, [patient, view, switchingAccount]);

  useEffect(() => {
    if (view !== 'payment') return;
    setPaymentSeconds(471);
    const timer = window.setInterval(() => setPaymentSeconds((seconds) => (seconds > 0 ? seconds - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, [view]);

  useEffect(() => {
    api.listDepartments('clinical')
      .then((rows) => {
        const clinical = rows as unknown as Array<{ id: string; name: string; description?: string }>;
        const skip = /手术室|麻醉科|ICU|门诊部|住院部|健康管理中心|体检中心/;
        const seen = new Set<string>();
        const normalized = clinical
          .filter((item) => Boolean(item.name) && !skip.test(item.name || ''))
          .map((item) => ({ id: item.id, name: portalDeptLabel(item.name), description: item.description }))
          .filter((item) => {
            if (!item.name || seen.has(item.name)) return false;
            seen.add(item.name);
            return true;
          });
        /* 同一病区存在多种写法（精神科二病区 / 精神病学科二病区 / 精神病学科·精神科二病区）时合并为一条 */
        const merged: Array<{ id: string; name: string; description?: string }> = [];
        const indexByKey = new Map<string, number>();
        normalized.forEach((item) => {
          const key = portalWardKey(item.name);
          const at = indexByKey.get(key);
          if (at === undefined) {
            indexByKey.set(key, merged.length);
            merged.push(item);
            return;
          }
          const prev = merged[at];
          const preferNew =
            (!/^精神病学科/.test(prev.name) && /^精神病学科/.test(item.name)) ||
            String(item.description || '').length > String(prev.description || '').length;
          if (preferNew) merged[at] = item;
        });
        const base = merged;
        /* 精神心理专科固定条目兜底：接口里没有（云端科室名带前缀、或病区名被过滤）也要显示 */
        PORTAL_PSY_DEPARTMENTS.forEach((seed) => {
          if (indexByKey.has(portalWardKey(seed.name))) return;
          indexByKey.set(portalWardKey(seed.name), base.length);
          base.push(seed);
        });
        const deduped = base;
        /* 精神心理类科室始终排在最前，其余按名称排序 */
        deduped.sort((a, b) => {
          const rank = (name: string) => (/^精神病学科/.test(name) ? 0 : /精神|心理|心身/.test(name) ? 1 : 2);
          const diff = rank(a.name) - rank(b.name);
          return diff !== 0 ? diff : a.name.localeCompare(b.name, 'zh-CN');
        });
        setDepartments(deduped);
      })
      .catch(() => setDepartments([...PORTAL_PSY_DEPARTMENTS]));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (bindCountdown <= 0) return;
    const timer = window.setInterval(() => setBindCountdown((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, [bindCountdown]);

  const refreshPortalAccounts = () => {
    /* 只展示当前账号已绑定的就诊人，不拉取全站账号或其他患者 */
    setPatientsLoading(false);
    const list = [...boundPatients];
    if (patient && !list.some((item) => (item.id && item.id === patient.id) || (item.patientNo && item.patientNo === patient.patientNo))) {
      list.unshift(patient);
    }
    setPatients(list);
  };

  const logoutPortal = () => {
    try {
      localStorage.removeItem('portal_current_patient');
      localStorage.removeItem('portal_current_account');
      localStorage.removeItem('portal_bound_patients');
    } catch { /* ignore */ }
    setPatient(null);
    setAccount(null);
    setPatients([]);
    setBoundPatients([]);
    setPickerOpen(false);
    setView('home');
    setToast('已退出当前账号');
  };

  const toBoundPortalPatient = (item: {
    id: string; name: string; gender?: string; age?: string; patientNo?: string;
    inpatientNo?: string; idCard?: string; phone?: string; department?: string; bedNo?: string;
  }): PortalPatient => ({
    id: item.id,
    name: item.name,
    gender: item.gender || '—',
    age: item.age ? (/岁$/.test(String(item.age)) ? String(item.age) : `${item.age}岁`) : '—',
    patientNo: item.patientNo || '',
    inpatientNo: item.inpatientNo || '',
    idCard: item.idCard || '',
    phone: item.phone || '',
    department: item.department || '',
    bedNo: item.bedNo || '',
  });

  const reloadBoundPatients = async (accountId: string, seed?: PortalPatient | null) => {
    try {
      const res = await listPortalAccountPatients(accountId);
      const list = (res.items || []).map(toBoundPortalPatient);
      if (seed && !list.some((item) => item.id === seed.id)) list.unshift(seed);
      setBoundPatients(list);
      try { localStorage.setItem('portal_bound_patients', JSON.stringify(list)); } catch { /* ignore */ }
      /* 按账号各存一份，切换账号时直接还原，避免把 A 账号的就诊人显示给 B 账号 */
      setAccountPatients((prev) => {
        const merged = { ...prev, [accountId]: list };
        try { localStorage.setItem('portal_account_patients', JSON.stringify(merged)); } catch { /* ignore */ }
        return merged;
      });
      return list;
    } catch {
      return null;
    }
  };

  /* 多账号：把刚登录/注册成功的账号记进「已登录账号」，并缓存该账号绑定的就诊人 */
  const rememberAccount = (next: PortalAccount, list?: PortalPatient[]) => {
    setLoggedAccounts((prev) => {
      const rest = prev.filter((item) => item.id !== next.id);
      const merged = [next, ...rest];
      try { localStorage.setItem('portal_logged_accounts', JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    });
    if (list && list.length > 0) {
      setAccountPatients((prev) => {
        const merged = { ...prev, [next.id]: list };
        try { localStorage.setItem('portal_account_patients', JSON.stringify(merged)); } catch { /* ignore */ }
        return merged;
      });
    }
  };

  /* 切换账号：直接用已登录的账号身份，不再要求重新输密码 */
  const switchToAccount = async (target: PortalAccount) => {
    if (target.status === 'disabled') { setToast('该账号已被停用，请联系门诊服务台'); return; }
    setAccount(target);
    try { localStorage.setItem('portal_current_account', JSON.stringify(target)); } catch { /* ignore */ }
    let list = accountPatients[target.id] || [];
    if (list.length === 0) {
      const loaded = await reloadBoundPatients(target.id);
      if (loaded) list = loaded;
    }
    setBoundPatients(list);
    try { localStorage.setItem('portal_bound_patients', JSON.stringify(list)); } catch { /* ignore */ }
    const next = list[0] || null;
    setPatient(next);
    try {
      if (next) localStorage.setItem('portal_current_patient', JSON.stringify(next));
      else localStorage.removeItem('portal_current_patient');
    } catch { /* ignore */ }
    setView('home');
    setToast(next ? `已切换到 ${target.name || target.email} 的账号` : `已切换到 ${target.name || target.email} 的账号，请先绑定就诊人`);
  };

  /* 从已登录账号里移除（只是退出这台手机上的登录状态，不删账号） */
  const forgetAccount = (target: PortalAccount) => {
    const rest = loggedAccounts.filter((item) => item.id !== target.id);
    setLoggedAccounts(rest);
    try { localStorage.setItem('portal_logged_accounts', JSON.stringify(rest)); } catch { /* ignore */ }
    setAccountPatients((prev) => {
      const nextMap = { ...prev };
      delete nextMap[target.id];
      try { localStorage.setItem('portal_account_patients', JSON.stringify(nextMap)); } catch { /* ignore */ }
      return nextMap;
    });
    setToast('已退出该账号');
  };

  const openAddPatient = (noId = false) => {
    if (!account) {
      setView('login');
      setToast('请先登录账号后添加就诊人');
      return;
    }
    if (boundPatients.length >= 5) {
      setToast('每个账号最多可绑定五张就诊卡');
      return;
    }
    setAddName('');
    setAddEmail('');
    setAddRelation('本人');
    setAddAgreed(true);
    setAddError('');
    setAddNoId(noId);
    setView('add-patient');
  };

  const submitAddPatient = async () => {
    if (!account) { setView('login'); return; }
    const name = addName.trim();
    const email = addEmail.trim().toLowerCase();
    if (!name) { setAddError('请填写就诊人姓名'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setAddError('请填写正确的邮箱地址'); return; }
    if (!addAgreed) { setAddError('请先阅读并同意服务协议与隐私授权协议'); return; }
    if (boundPatients.length >= 5) { setAddError('每个账号最多可绑定五张就诊卡'); return; }
    setAddSubmitting(true);
    setAddError('');
    try {
      const result = await bindPortalPatient(account.id, {
        name,
        email,
        relation: addRelation,
        noId: true,
      });
      if (!result.success) throw new Error(result.error || '绑定失败');
      const next = toBoundPortalPatient(result.patient);
      setPatient(next);
      const list = result.items?.map(toBoundPortalPatient) || [...boundPatients, next];
      setBoundPatients(list);
      try {
        localStorage.setItem('portal_bound_patients', JSON.stringify(list));
        localStorage.setItem('portal_current_patient', JSON.stringify(next));
      } catch { /* ignore */ }
      setView('patients');
      setToast(`电子健康卡绑定成功：${next.name}`);
    } catch (error) {
      setAddError(portalErrorMessage(error, '绑定失败，请核对信息后重试'));
    } finally {
      setAddSubmitting(false);
    }
  };

  useEffect(() => {
    if (!account?.id) return;
    void reloadBoundPatients(account.id, patient);
  }, [account?.id]);

  const removeBoundPatient = (target: PortalPatient) => {
    const targetKey = `${target.id || ''}|${target.patientNo || ''}`;
    removedPatientKeys.current.add(targetKey);
    const next = boundPatients.filter((item) => !((item.id && item.id === target.id) || (item.patientNo && item.patientNo === target.patientNo)));
    setBoundPatients(next);
    setPatients((prev) => prev.filter((item) => !((item.id && item.id === target.id) || (item.patientNo && item.patientNo === target.patientNo))));
    /* 删除必须立即落盘，否则重新打开又会被 localStorage 里的旧数据恢复回来 */
    try { localStorage.setItem('portal_bound_patients', JSON.stringify(next)); } catch { /* ignore */ }
    const isCurrent = !!patient && ((!!patient.id && patient.id === target.id) || (!!patient.patientNo && patient.patientNo === target.patientNo));
    if (isCurrent) {
      const fallback = next[0] || null;
      if (fallback) {
        setPatient(fallback);
        try { localStorage.setItem('portal_current_patient', JSON.stringify(fallback)); } catch { /* ignore */ }
        setView('patients');
        setToast(`已删除就诊人，已切换到 ${fallback.name}`);
      } else {
        /* 删掉最后一位就诊人：清掉当前身份，但账号保持登录状态，可继续添加就诊人 */
        setPatient(null);
        try { localStorage.removeItem('portal_current_patient'); } catch { /* ignore */ }
        setToast('已删除就诊人，账号仍在线，可继续添加就诊人');
        setView('patients');
      }
      return;
    }
    setView('patients');
    setToast('已删除就诊人');
  };

  const toggleFavoriteDoctor = (doctor: Doctor) => {
    const isFavorite = favoriteDoctorIds.includes(doctor.id);
    setFavoriteDoctorIds(isFavorite
      ? favoriteDoctorIds.filter((id) => id !== doctor.id)
      : [...favoriteDoctorIds, doctor.id]);
    setToast(isFavorite ? `已取消收藏 ${doctor.name}` : `已收藏 ${doctor.name}`);
  };

  const shareDoctor = async (doctor: Doctor) => {
    const dept = normalizeDeptName(doctor.department) || '临床科室';
    const text = `${doctor.name} ${doctor.title}（${dept}）`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: '医生介绍', text });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setToast('医生信息已复制，可直接粘贴分享');
        return;
      }
      setToast(text);
    } catch {
      /* 用户取消系统分享时不再提示 */
    }
  };

  const openBind = () => {
    if (patient) {
      setToast('已登录账号需先退出，才能绑定其他就诊人');
      return;
    }
    setBindError('');
    setBindCode('');
    setBindPassword('');
    setBindAgreed(false);
    setView('bind');
  };

  const sendBindCode = async () => {
    if (!bindName.trim()) { setBindError('请先填写姓名'); return; }
    if (!bindEmail.trim()) { setBindError('请先填写邮箱'); return; }
    setBindSending(true);
    setBindError('');
    try {
      const result = await sendRegisterCode({ email: bindEmail.trim(), name: bindName.trim() });
      if (!result.success) throw new Error(result.error || '验证码发送失败');
      setBindCountdown(60);
      setToast(result.message || '验证码已发送至邮箱，请查收');
    } catch (error) {
      setBindError(portalErrorMessage(error, '验证码发送失败，请稍后重试'));
    } finally {
      setBindSending(false);
    }
  };

  const submitLogin = async () => {
    if (!loginEmail.trim() || !loginPassword.trim()) { setLoginError('请输入邮箱和密码'); return; }
    setLoginSubmitting(true);
    setLoginError('');
    try {
      const result = await loginPortalAccount({ email: loginEmail.trim(), password: loginPassword.trim() });
      if (!result.success || !result.account) throw new Error(result.error || '登录失败');
      setAccount(result.account);
      rememberAccount(result.account, (result.patients || []).map(toBoundPortalPatient));
      try { localStorage.setItem('portal_current_account', JSON.stringify(result.account)); } catch { /* ignore */ }
      if (result.patient) {
        const next: PortalPatient = {
          id: result.patient.id,
          name: result.patient.name,
          gender: result.patient.gender || '—',
          age: result.patient.age ? `${String(result.patient.age).replace(/岁$/, '')}岁` : '—',
          patientNo: result.patient.patientNo,
          inpatientNo: result.patient.inpatientNo,
          idCard: result.patient.idCard,
          phone: result.patient.phone,
          department: result.patient.department,
          bedNo: result.patient.bedNo,
        };
        setPatient(next);
        localStorage.setItem('portal_current_patient', JSON.stringify(next));
        const loginPatients = (result.patients || []).map(toBoundPortalPatient);
        if (loginPatients.length) {
          setBoundPatients(loginPatients);
          try { localStorage.setItem('portal_bound_patients', JSON.stringify(loginPatients)); } catch { /* ignore */ }
        } else {
          void reloadBoundPatients(result.account.id, next);
        }
      } else {
        /* 切换到未绑定就诊人的账号：清掉上一个账号的患者，避免首页继续显示前一个账号的人 */
        setPatient(null);
        setBoundPatients([]);
        try {
          localStorage.removeItem('portal_current_patient');
          localStorage.removeItem('portal_bound_patients');
        } catch { /* ignore */ }
        void reloadBoundPatients(result.account.id);
      }
      setView('home');
      setSwitchingAccount(false);
      setToast('登录成功，已切换到该账号');
    } catch (error) {
      /* 账号被管理员停用（违规）：必须明确告知，不能笼统提示邮箱密码不对 */
      const err = error as { response?: { status?: number; data?: { error?: { message?: string }; message?: string } }; message?: string };
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.error?.message || err?.response?.data?.message || '';
      const disabled = status === 403 && /停用|禁用/.test(String(serverMsg));
      if (disabled) {
        setLoginError('你的账号因违规已被停用，无法登录；如有疑问请联系门诊服务台');
      } else {
        setLoginError(portalErrorMessage(error, '登录失败，请检查邮箱和密码'));
      }
    } finally {
      setLoginSubmitting(false);
    }
  };

  const submitBind = async () => {
    if (!bindName.trim() || !bindEmail.trim() || !bindCode.trim() || !bindPassword.trim()) {
      setBindError('请完整填写关系、姓名、邮箱、验证码和密码（身份证号可不填）');
      return;
    }
    if (!bindAgreed) { setBindError('请先阅读并同意服务协议与隐私授权协议'); return; }
    if (bindPassword.trim().length < 6) { setBindError('密码至少 6 位'); return; }
    setBindSubmit(true);
    setBindError('');
    try {
      const result = await registerPortalAccount({
        name: bindName.trim(),
        idCard: bindIdCard.trim(),
        email: bindEmail.trim(),
        code: bindCode.trim(),
        password: bindPassword.trim(),
        relation: bindRelation,
      });
      if (!result.success) throw new Error(result.error || '注册失败');
      const next: PortalPatient = {
        id: result.patient.id,
        name: result.patient.name,
        gender: result.patient.gender || '—',
        age: result.patient.age ? `${String(result.patient.age).replace(/岁$/, '')}岁` : '—',
        patientNo: result.patient.patientNo,
        inpatientNo: result.patient.inpatientNo,
        idCard: result.patient.idCard,
        phone: result.patient.phone,
        department: result.patient.department,
        bedNo: result.patient.bedNo,
      };
      setAccount(result.account);
      setPatient(next);
      rememberAccount(result.account, [next]);
      try { localStorage.setItem('portal_current_account', JSON.stringify(result.account)); } catch { /* ignore */ }
      setView('patients');
      setToast('电子健康卡绑定成功');
    } catch (error) {
      setBindError(portalErrorMessage(error, '注册失败，请稍后重试'));
    } finally {
      setBindSubmit(false);
    }
  };

  const selectPatient = (next: PortalPatient) => {
    setPatient(next);
    setPickerOpen(false);
    setToast(`已切换就诊人：${next.name}`);
  };

  const openPicker = () => {
    refreshPortalAccounts();
    setPickerOpen(true);
  };

  const openRegistration = () => {
    setRegDept(null);
    setRegDoctor(null);
    setDepartmentKeyword('');
    setActiveDept(null);
    setExpandedClinics(['焦虑抑郁专科门诊']);
    setNoticeStage(1);
    setFreeTestChecked(false);
    /* 只默认放主诊医生（乐可），患者挂过谁的号才把那位医生加进可选列表 */
    api.listRegistrations()
      .then((rows) => {
        const names = (rows || [])
          .map((item) => String(item.doctor || '').trim())
          .filter(Boolean);
        setHistoryDoctorNames(Array.from(new Set(names)));
      })
      .catch(() => setHistoryDoctorNames([]));
    setView('departments');
  };

  const openDoctor = (doctor: Doctor, from: 'doctors' | 'doctor-intro' | 'departments' | 'schedule-query' = 'doctors') => {
    if (from === 'doctor-intro') {
      setIntroDoctor(doctor);
      setView('doctor-intro-detail');
      return;
    }
    setDoctorBackView(from);
    setDoctorTab('booking');
    setRegDept((prev) => (prev && prev.name ? prev : { id: doctor.department || normalizeDeptName(doctor.department) || '精神科门诊', name: normalizeDeptName(doctor.department) || '精神科门诊' }));
    setRegDoctor(doctor);
    setSelectedDate(dateKey(todayAtMidnight()));
    setSelectedSlot('上午 08:30-09:00');
    api.listRegistrations().then((rows) => setDoctorRegs(rows || [])).catch(() => setDoctorRegs([]));
    setView('doctor');
  };

  const submitRegistration = async () => {
    if (!regDept || !regDoctor) return;
    if (!patient) {
      setPickerOpen(true);
      setToast('请先选择就诊人');
      return;
    }
    /* 挂号前先自查永久拒诊：命中直接弹窗，绝不往下发请求 */
    if (await blockIfPortalRestricted('registration', {
      patientName: patient.name,
      patientNo: patient.patientNo,
    })) {
      setBookingOpen(false);
      return;
    }
    setSubmitting(true);
    try {
      // 同一就诊人同一时段只允许挂一次号（退号后自动释放名额）
      const duplicated = doctorRegs.some((item) => (
        String(item.doctor || '') === String(regDoctor.name || '')
        && String(item.appointmentDate || '') === `${selectedDate} ${selectedSlot}`
        && String(item.patientName || '') === String(patient.name || '')
        && !/退|取消/.test(String(item.status || ''))
      ));
      if (duplicated) {
        setToast('您已挂过该时段的号，每个时段只能预约一次；如需改约请先在挂号记录里退号');
        setBookingOpen(false);
        return;
      }
      const fee = registrationFee(regDoctor);
      const record = await api.createRegistration({
        patientName: patient.name,
        gender: patient.gender === '女' ? '女' : '男',
        age: Number(String(patient.age).replace(/[^\d]/g, '')) || 0,
        department: regDept.name,
        doctor: regDoctor.name,
        regType: feeType(fee),
        fee,
        isAppointment: true,
        appointmentDate: `${selectedDate} ${selectedSlot}`,
        outpatientNo: patient.patientNo,
        visitNo: '',
        room: '',
      });
      setPaymentRecord(record);
      api.listRegistrations().then((rows) => setDoctorRegs(rows || [])).catch(() => { /* ignore */ });
      setBookingOpen(false);
      setView('payment');
    } catch (error) {
      /* 账号被「挂号永久拒诊」：服务端返回 403，直接弹「你已被限制自助挂号」 */
      if (notifyIfRestricted(error)) {
        setBookingOpen(false);
        return;
      }
      const message = portalErrorMessage(error, '挂号失败，请稍后重试');
      setToast(message || '挂号失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const cancelRegistration = async (record: HisRegistrationRecord) => {
    if (!window.confirm('确认取消本次预约挂号？挂号费将原路退回。')) return;
    setCancelling(true);
    try {
      const updated = await api.refundRegistration(record.id);
      const next = { ...record, ...updated } as HisRegistrationRecord;
      setRecords((prev) => prev.map((item) => (item.id === record.id ? next : item)));
      setActiveRecord((prev) => (prev && prev.id === record.id ? next : prev));
      api.listRegistrations().then((rows) => setDoctorRegs(rows || [])).catch(() => { /* ignore */ });
      setToast('已取消挂号，挂号费将原路退回');
    } catch {
      setToast('取消失败，请稍后重试');
    } finally {
      setCancelling(false);
    }
  };

  const openRecords = () => {
    setView('records');
    setRecordsLoading(true);
    api.listRegistrations()
      .then((rows) => setRecords(rows || []))
      .catch(() => setRecords([]))
      .finally(() => setRecordsLoading(false));
  };

  const openService = (key: string) => {
    if (key === 'medical-copy') {
      setCopyForm({
        applicantName: patient?.name || '',
        idNo: '',
        phone: patient?.phone || '',
        recordNo: patient?.patientNo || '',
        delivery: '到院自取',
        receiver: '',
        receiverPhone: '',
        address: '',
        zipCode: '',
        remark: '',
      });
      setView('copy-notice');
      return;
    }
    setActiveService(key);
    setServiceValues({});
    setView('service-form');
  };

  const submitService = async () => {
    const def = activeService ? PORTAL_SERVICES[activeService] : null;
    if (!def) return;
    const missing = def.fields.find((field) => field.required && !String(serviceValues[field.name] || '').trim());
    if (missing) {
      setToast(`请填写${missing.label}`);
      return;
    }
    try {
      const saved = await createPortalServiceRequest({
        serviceKey: def.key,
        serviceTitle: def.title,
        patientName: patient?.name || '',
        patientNo: patient?.patientNo || '',
        phone: patient?.phone || '',
        values: { ...serviceValues },
      });
      const record: PortalServiceRequest = {
        id: saved.id,
        requestNo: saved.requestNo,
        serviceKey: saved.serviceKey,
        serviceTitle: saved.serviceTitle,
        values: saved.values || { ...serviceValues },
        createdAt: saved.createdAt,
        status: saved.status || '待处理',
        reply: saved.reply,
      };
      setServiceRequests((prev) => [record, ...prev]);
      try { localStorage.setItem('portal_service_requests', JSON.stringify([record, ...serviceRequests])); } catch { /* ignore */ }
      setServiceValues({});
      setToast('提交成功，医院后台已收到，可在下方查看进度');
    } catch {
      setToast('提交失败，请检查网络后重试');
    }
  };

  const openReports = (backTo: PortalView = 'home') => {
    setReportsBackView(backTo);
    setView('reports');
    setReportsLoading(true);
    setReportQuery('');
    try {
      const raw = localStorage.getItem(`portal_bound_reports_${patient?.name || 'guest'}`);
      setBoundReportIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch { setBoundReportIds([]); }
    const assessmentTask = patient?.name
      ? searchAssessments({ userName: patient.name, page: 1, pageSize: 50 })
          .then((res) => setAssessmentReports(dedupeAssessments(res.items || [])))
          .catch(() => setAssessmentReports([]))
      : Promise.resolve(setAssessmentReports([]));
    Promise.all([
      api.listExamRequests()
        .then((rows) => setExamReports(rows || []))
        .catch(() => setExamReports([])),
      assessmentTask,
    ]).finally(() => setReportsLoading(false));
  };

  /** 票夹：按该账号真实缴费记录（处方/检查）生成票据，不再套用示例发票 */
  useEffect(() => {
    if (view !== 'einvoice' && view !== 'einvoice-detail') return;
    const name = patient?.name;
    if (!name) {
      setInvoiceRows([]);
      return;
    }
    let alive = true;
    setInvoiceLoading(true);
    void Promise.all([
      api.listPrescriptions({ page: 1, pageSize: 200, patientName: name }).catch(() => ({ items: [] as HisPrescription[] })),
      api.listExamRequests().catch(() => [] as HisExamRequest[]),
      api.listRegistrations().catch(() => [] as Awaited<ReturnType<typeof api.listRegistrations>>),
    ])
      .then(([rx, exams, regs]) => {
        if (!alive) return;
        /* 本地 mock 的处方接口会忽略查询参数，这里再按就诊人过滤一次，避免串号看到别人的票据 */
        const rxRows = (rx?.items || []).filter((row) => !row.patientName || row.patientName === name);
        const examRows = (exams || []).filter((row) => {
          const raw = row as unknown as Record<string, unknown>;
          const owner = String(raw.patientName || '');
          return !owner || owner === name;
        });
        /* 挂号费：挂号即缴费，退号的排除 */
        const regRows = (regs || []).filter((row) => row.patientName === name);
        setInvoiceRows(buildPortalInvoices(rxRows, examRows, regRows));
      })
      .finally(() => {
        if (alive) setInvoiceLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [view, patient?.name]);

  /** 量表作答完成后会带回 /patient?view=reports（批量作答还会带 ids），这里识别并直接落到报告查询页 */
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') !== 'reports') return;
      if (!patient?.name) return;
      const ids = (params.get('ids') || '').split(',').map((s) => s.trim()).filter(Boolean);
      setPendingReportIds(ids.length > 0 ? ids : null);
      openReports();
      window.history.replaceState(null, '', window.location.pathname);
    } catch {
      /* ignore */
    }
  }, [patient?.name]);

  /** 报告列表加载完成后，按 ids 打开刚答完那一批（多个量表=综合报告详情，单个=该量表详情） */
  useEffect(() => {
    if (!pendingReportIds || pendingReportIds.length === 0) return;
    if (reportsLoading) return;
    const picked = dedupeAssessments(
      pendingReportIds
        .map((id) => assessmentReports.find((item) => String(item.id) === id))
        .filter((item): item is ClinicAssessmentResult => Boolean(item)),
    );
    setPendingReportIds(null);
    if (picked.length === 0) return;
    if (picked.length > 1) {
      setActiveAssessmentGroup(picked);
      setActiveAssessmentReport(null);
    } else {
      setActiveAssessmentReport(picked[0]);
      setActiveAssessmentGroup(null);
    }
    setActiveExamReport(null);
    setView('report-detail');
  }, [pendingReportIds, reportsLoading, assessmentReports]);

  /** 按检查/申请单号查找并绑定报告 */
  const bindReportByNo = () => {
    const kw = reportQuery.trim().toUpperCase();
    if (!kw) { setToast('请输入检查单 / 申请单号'); return; }
    const pool = examReports || [];
    const hit = pool.find((item) => {
      const id = String(item.id || '').toUpperCase();
      return id === kw || id.startsWith(kw) || (kw.length >= 4 && id.includes(kw));
    });
    if (!hit) {
      setToast('未找到该申请单，请核对单号后重试');
      return;
    }
    const hitId = String(hit.id);
    const owner = String(hit.patientName || '');
    if (owner && patient?.name && owner !== patient.name) {
      setToast(`该申请单登记患者为「${owner}」，已绑定到当前账号，请核对是否为本人报告`);
    } else {
      setToast('绑定成功，报告已加入列表');
    }
    const next = Array.from(new Set([...boundReportIds, hitId]));
    setBoundReportIds(next);
    try { localStorage.setItem(`portal_bound_reports_${patient?.name || 'guest'}`, JSON.stringify(next)); } catch { /* ignore */ }
    setReportQuery('');
  };

  const openPrescriptions = (backTo: PortalView = 'home') => {
    setPrescriptionsBackView(backTo);
    setView('prescriptions');
    setPrescriptionsLoading(true);
    api.listPrescriptions({ page: 1, pageSize: 100, patientName: patient?.name })
      .then((res) => {
        /* 姓名口径可能差一个空格/全角符号（开单用登记名、门户用就诊人名），
           统一归一化后再比对，避免本人处方被判成别人的而不显示 */
        const rows = res.items || [];
        const mine = rows.filter((item) => samePortalName(item.patientName, patient?.name));
        setPrescriptions(mine);
      })
      .catch(() => setPrescriptions([]))
      .finally(() => setPrescriptionsLoading(false));
  };

  const updateMedReminder = (next: { enabled: boolean; time: string }) => {
    setMedReminder(next);
    try { localStorage.setItem('portal_med_reminder', JSON.stringify(next)); } catch { /* ignore */ }
  };

  /* 下载票据整图：详情页的发票是 <img>（整图渲染结果），直接落成本地 PNG；
     拿不到图（仍在校验/渲染）时返回 false，由调用方回退到全屏预览让用户长按保存 */
  const downloadInvoiceImage = (fileName: string): boolean => {
    const img = document.querySelector('img[alt="医疗电子票据"]') as HTMLImageElement | null;
    const src = img?.src || '';
    if (!src) return false;
    try {
      const link = document.createElement('a');
      link.href = src;
      link.download = fileName;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      return true;
    } catch {
      return false;
    }
  };

  const openPaymentCenter = () => {
    setView('payment-center');
    setPaymentCenterLoading(true);
    Promise.all([
      /* 不带 status 查询：不同后端把待缴分别落在 status / billingStatus 上，
         统一在前端按两个字段判断，避免治疗、手术等单据漏掉 */
      api.listPrescriptions({ page: 1, pageSize: 100, patientName: patient?.name }),
      api.listExamRequests(),
    ])
      .then(([prescriptionRes, examRows]) => {
        /* 服务端状态过滤不可靠时（本地接口忽略 status 查询）再兜一层前端过滤：
           只把「待缴费」处方放进缴费中心，避免已缴费单据重复出现、点不动 */
        setUnpaidPrescriptions((prescriptionRes.items || []).filter((item) => {
          if (patient && !samePortalName(item.patientName, patient.name)) return false;
          const status = String(item.status || '');
          const billing = String(item.billingStatus || '');
          if (status === 'paid' || status === 'cancelled' || status === 'dispensed' || billing === 'paid') return false;
          return status === 'pending_payment' || billing === 'billed' || billing === 'pending_payment';
        }));
        setUnpaidExams((examRows || []).filter((item) => (!patient || samePortalName(item.patientName, patient.name)) && item.status !== 'cancelled' && item.billingStatus !== 'paid' && Number(item.amount || 0) > 0));
      })
      .catch(() => { setUnpaidPrescriptions([]); setUnpaidExams([]); })
      .finally(() => setPaymentCenterLoading(false));
  };

  const openPayments = (backTo: PortalView = 'profile') => {
    setPaymentsBackView(backTo);
    setView('payments');
    setRecordsLoading(true);
    setPaidRxLoading(true);
    api.listRegistrations()
      .then((rows) => setRecords(rows || []))
      .catch(() => setRecords([]))
      .finally(() => setRecordsLoading(false));
    /* 已缴处方按“一条处方 = 一条缴费记录”补进列表，和挂号费记录互不覆盖 */
    api.listPrescriptions({ page: 1, pageSize: 200, patientName: patient?.name })
      .then((res) => {
        const rows = (res.items || [])
          .filter((item) => {
            if (patient && !samePortalName(item.patientName, patient.name)) return false;
            const paid = String(item.status) === 'paid' || String(item.billingStatus) === 'paid';
            return paid && (item.items || []).length > 0;
          })
          .map((item) => ({
            id: `RX-${item.id}`,
            patientName: item.patientName || patient?.name || '',
            fee: portalPrescriptionAmount(item),
            /* 保留完整 ISO 时间（含 Z/时区），交给 formatPaymentTime 转本地时区；
               之前截成 "YYYY-MM-DD HH:mm:ss" 会丢掉时区，凌晨缴费被显示成前一天 */
            regTime: String((item as unknown as Record<string, unknown>).paidAt || (item as unknown as Record<string, unknown>).updatedAt || item.createdAt || ''),
            status: '已缴费',
            source: 'prescription' as const,
            prescriptionId: item.id,
          } as HisRegistrationRecord & { source?: 'prescription'; prescriptionId?: string }));
        setPaidRxRecords(rows);
      })
      .catch(() => setPaidRxRecords([]))
      .finally(() => setPaidRxLoading(false));
  };

  /* 缴费记录详情：进入时按姓名拉一次已缴费处方，金额与本次缴费一致的即视为该次缴费的处方明细 */
  const openPaymentDetail = (record: HisRegistrationRecord) => {
    const rxRecord = record as HisRegistrationRecord & { source?: 'prescription'; prescriptionId?: string };
    setActivePaymentRecord(record);
    setPaymentRxItems([]);
    setPaymentRxOpen(true);
    setPaymentPayOpen(true);
    setView('payment-detail');
    /* 只有「处方缴费记录」才去取处方明细；挂号费记录必须保持挂号本身的内容，
       不能因为金额相近就把别人的处方单塞进这条历史记录里 */
    if (rxRecord.source !== 'prescription' || !rxRecord.prescriptionId) {
      setPaymentRxItems([]);
      return;
    }
    const targetId = rxRecord.prescriptionId;
    api.listPrescriptions({ page: 1, pageSize: 200, patientName: patient?.name })
      .then((res) => {
        const hit = (res.items || []).find((item) => item.id === targetId);
        if (!hit) return;
        const rows = (hit.items || []).map((item) => ({
          name: item.drugName,
          spec: [item.manufacturer, item.specLabel || item.spec].filter(Boolean).join(']['),
          qty: Number(item.quantity || 0),
          unitPrice: Number(item.unitPrice || 0),
          amount: Number(item.subtotal || Number(item.unitPrice || 0) * Number(item.quantity || 0)),
        }));
        setPaymentRxItems(rows);
      })
      .catch(() => setPaymentRxItems([]));
  };
  const openCertificateList = () => {
    setView('cert-list');
    setCertificatesLoading(true);
    /* 必须带 patientName：服务端在没有姓名/病历号时会过滤掉“未归属门诊病历”的证，
       而图文咨询/互联网医院开出的住院证本身就没有门诊病历号，不带姓名永远查不到 */
    api.listHospitalCertificates({ page: 1, pageSize: 200, patientName: patient?.name })
      .then((response) => {
        const rows = response.items || [];
        setCertificates(filterPatientCertificates(rows, patient));
      })
      .catch(() => setCertificates([]))
      .finally(() => setCertificatesLoading(false));
  };

  const openCertificateCard = (certificate: HospitalCertificate) => {
    setActiveCertificate(certificate);
    setView('cert-card');
  };

  const openCertificateInfo = (certificate?: HospitalCertificate) => {
    if (certificate) {
      setActiveCertificate(certificate);
      setView('cert-info');
      return;
    }
    if (activeCertificate) {
      setView('cert-info');
      return;
    }
    setView('cert-list');
    setCertificatesLoading(true);
    api.listHospitalCertificates({ page: 1, pageSize: 200 })
      .then((response) => {
        const rows = response.items || [];
        const filtered = filterPatientCertificates(rows, patient);
        setCertificates(filtered);
        if (filtered[0]) {
          setActiveCertificate(filtered[0]);
          setView('cert-info');
        } else {
          setToast('暂无住院证信息');
        }
      })
      .catch(() => {
        setToast('住院证信息加载失败');
        setView('home');
      })
      .finally(() => setCertificatesLoading(false));
  };

  const days = useMemo(() => nextDays(7), []);
  const slots = useMemo<SlotItem[]>(() => {
    const base = [...PORTAL_SLOT_MORNING, ...PORTAL_SLOT_AFTERNOON];
    const doctorName = regDoctor?.name || '';
    // 每名医生每个时段放号 6 个；已挂号/已就诊占用名额，已退号释放名额
    const capacity = PORTAL_SLOT_CAPACITY;
    const myName = patient?.name || '';
    return base.map((label) => {
      const active = doctorRegs.filter((item) => (
        String(item.doctor || '') === doctorName
        && String(item.appointmentDate || '') === `${selectedDate} ${label}`
        && !/退|取消/.test(String(item.status || ''))
      ));
      // 同一个就诊人在同一时段只能挂一次号；退号后该时段自动释放
      const bookedByMe = Boolean(myName) && active.some((item) => String(item.patientName || '') === myName);
      return { label, remaining: Math.max(capacity - active.length, 0), bookedByMe };
    });
  }, [doctorRegs, regDoctor?.name, selectedDate, patient?.name]);

  /* 医生列表卡片的上午/下午剩余号源：与详情页同一份排班记录、同一放号数 */
  const remainingByPeriod = (doctorName: string, labels: string[]): number => labels.reduce((sum, label) => {
    const used = doctorRegs.filter((item) => (
      String(item.doctor || '') === String(doctorName || '')
      && String(item.appointmentDate || '') === `${selectedDate} ${label}`
      && !/退|取消/.test(String(item.status || ''))
    )).length;
    return sum + Math.max(PORTAL_SLOT_CAPACITY - used, 0);
  }, 0);

  /* 进入医生列表/排班查询就在客户端拉取排班占用，保证卡片剩余号源不是假数据 */
  useEffect(() => {
    if (view !== 'doctors' && view !== 'schedule-query') return;
    let cancelled = false;
    if (view === 'schedule-query') setScheduleQueryLoading(true);
    api.listRegistrations()
      .then((rows) => { if (!cancelled) setDoctorRegs(rows || []); })
      .catch(() => { if (!cancelled) setDoctorRegs([]); })
      .finally(() => { if (!cancelled) setScheduleQueryLoading(false); });
    return () => { cancelled = true; };
  }, [view, selectedDate]);

  const filteredDepartments = useMemo(() => {
    const kw = departmentKeyword.trim();
    const seen = new Set<string>();
    const clinical = departments.filter((dept) => {
      const name = dept.name || '';
      if (!name || name.includes('病区')) return false;
      const normalized = normalizeDeptName(name);
      if (seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
    if (!kw) return clinical;
    return clinical.filter((dept) => dept.name.includes(kw) || (dept.description || '').includes(kw));
  }, [departmentKeyword, departments]);

  const patientCertificates = useMemo(() => {
    if (!patient) return certificates;
    return certificates.filter((item) => item.patientName === patient.name);
  }, [certificates, patient]);

  const patientRecords = useMemo(() => {
    if (!patient) return records;
    return records.filter((item) => item.patientName === patient.name);
  }, [patient, records]);

  const toastNode = (
    <>
      {toast ? (
        <div className="pointer-events-none fixed left-1/2 top-[18%] z-[70] -translate-x-1/2 rounded-xl bg-slate-900/85 px-4 py-2.5 text-[13px] text-white shadow-lg">
          {toast}
        </div>
      ) : null}
      {ihJumpConfirm !== 'none' ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-10"
          style={{ zIndex: 80 }}
          onClick={() => setIhJumpConfirm('none')}
        >
          <div className="w-full max-w-[300px] overflow-hidden rounded-[8px] bg-white" onClick={(event) => event.stopPropagation()}>
            <div className="px-5 pb-4 pt-5 text-center text-[15px] leading-[1.7] text-[#222]">
              即将打开「奶龙国奶蛙市第一人民医院互联网医院」小程序
            </div>
            <div className="flex border-t border-[#ededed]">
              <button type="button" onClick={() => setIhJumpConfirm('none')} className="flex-1 border-r border-[#ededed] py-3 text-center text-[16px] text-[#576b95]">
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setIhEntryService(ihJumpConfirm === 'consult' ? 'consult' : 'home');
                  setIhEntryView(undefined);
                  setIhEntrySeq((n) => n + 1);
                  setIhJumpConfirm('none');
                  try {
                    window.history.replaceState(
                      null,
                      '',
                      ihJumpConfirm === 'consult' ? '#/patient/internet-hospital/dept' : '#/patient/internet-hospital/home',
                    );
                  } catch {}
                  setView('internet-hospital');
                }}
                className="flex-1 py-3 text-center text-[16px] text-[#576b95]"
              >
                允许
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );

  const homeHeader = (
    <div className="relative h-[168px] overflow-hidden bg-[#a8dcf1]">
      <img src={hospitalHero} alt="" className="absolute left-0 top-0 h-[168px] w-full object-cover object-bottom" />
    </div>
  );

  if (view === 'login') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <header className="sticky top-0 z-20 bg-white">
            <div className="flex h-[54px] items-center justify-between px-3">
              <button type="button" onClick={() => { setSwitchingAccount(false); setView('home'); }} className="flex h-9 w-9 items-center justify-center text-slate-700">
                <ArrowLeft size={22} strokeWidth={1.8} />
              </button>
              <div className="text-[18px] font-medium">{switchingAccount ? '切换账号' : '患者登录'}</div>
              <span className="h-9 w-9" />
            </div>
          </header>
          <div className="px-5 pt-8">
            <div className="flex flex-col items-center">
              <img src={nailongEmblem} alt="院徽" className="h-[64px] w-[64px] object-contain" />
              <h1 className="mt-3 text-center text-[20px] font-semibold text-[#222]">{HOSPITAL_NAME}</h1>
              <p className="mt-1 text-[12px] text-[#999]">患者挂号端 · 账号登录</p>
            </div>
            <div className="mt-8">
              <label className="flex h-[56px] items-center border-b border-[#ececec]">
                <span className="w-[72px] shrink-0 text-[15px] text-[#666]">邮箱</span>
                <input value={loginEmail} onChange={(event) => { setLoginEmail(event.target.value); setLoginError(''); }} placeholder="请输入注册邮箱" inputMode="email" className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#c9c9c9]" />
              </label>
              <label className="flex h-[56px] items-center border-b border-[#ececec]">
                <span className="w-[72px] shrink-0 text-[15px] text-[#666]">密码</span>
                <input value={loginPassword} onChange={(event) => { setLoginPassword(event.target.value); setLoginError(''); }} onKeyDown={(event) => { if (event.key === 'Enter') void submitLogin(); }} placeholder="请输入登录密码" type="password" className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#c9c9c9]" />
              </label>
            </div>
            {loginError && <div className="mt-4 rounded bg-red-50 px-3 py-2 text-[13px] text-red-500">{loginError}</div>}
            <button type="button" disabled={loginSubmitting} onClick={() => void submitLogin()} className="mt-7 flex h-[50px] w-full items-center justify-center rounded-[3px] text-[18px] text-white disabled:opacity-60" style={{ background: '#38cbb5' }}>
              {loginSubmitting ? <Loader2 size={20} className="animate-spin" /> : '登录'}
            </button>
            <div className="mt-6 flex items-center justify-center gap-2 text-[13px] text-[#999]">
              还没有账号？
              <button type="button" onClick={openBind} style={{ color: TEAL }}>申领电子健康卡</button>
            </div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }
  if (view === 'bind') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <header className="sticky top-0 z-20 bg-white">
            <div className="flex h-[54px] items-center justify-between px-3">
              <button type="button" onClick={() => setView('home')} className="flex h-9 w-9 items-center justify-center text-slate-700">
                <ArrowLeft size={22} strokeWidth={1.8} />
              </button>
              <div className="text-[18px] font-medium">申领电子健康卡</div>
              <span className="h-9 w-9" />
            </div>
          </header>
          <div className="bg-[#fff6e8] px-5 py-4 text-[14px] leading-[1.75] text-[#e08b25]">
            请确保您填写的信息与医院登记的信息一致以便完成绑定，就诊卡号为您诊疗卡上的号码，若初次就医或没有就诊卡，请选择无，我们为您新建卡。
          </div>
          <div className="px-5 pb-10 pt-1">
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">关系</span>
              <select value={bindRelation} onChange={(event) => setBindRelation(event.target.value)} className="h-full flex-1 bg-transparent text-[17px] outline-none">
                {['本人', '配偶', '子女', '父母', '其他'].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">姓名</span>
              <input value={bindName} onChange={(event) => { setBindName(event.target.value); setBindError(''); }} placeholder="请输入姓名" className="h-full flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]" />
            </label>
            <div className="border-b border-[#ececec]">
              <label className="flex h-[62px] items-center">
                <span className="w-[92px] shrink-0 text-[17px]">身份证</span>
                <input value={bindIdCard} onChange={(event) => { setBindIdCard(event.target.value); setBindError(''); }} placeholder="可不填" className="h-full flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]" />
              </label>
              <div className="pb-3 text-[13px] text-[#9aa4ae]">身份证号可以不填，不填也能完成申领（儿童、暂无身份证的患者可直接留空）</div>
            </div>
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">住址</span>
              <input value={bindAddress} onChange={(event) => setBindAddress(event.target.value)} placeholder="请输入住址" className="h-full flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]" />
            </label>
            <div className="border-b border-[#ececec]">
              <label className="flex h-[62px] items-center">
                <span className="w-[92px] shrink-0 text-[17px]">邮箱</span>
                <input value={bindEmail} onChange={(event) => { setBindEmail(event.target.value); setBindError(''); }} placeholder="请输入院内登记邮箱" inputMode="email" className="h-full flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]" />
              </label>
              <div className="pb-3 text-[13px] text-[#ee4d4d]">如需修改邮箱，请联系医院挂号窗口更新登记邮箱</div>
            </div>
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">验证码</span>
              <input value={bindCode} onChange={(event) => { setBindCode(event.target.value); setBindError(''); }} placeholder="请输入验证码" inputMode="numeric" className="h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]" />
              <button type="button" disabled={bindSending || bindCountdown > 0} onClick={() => void sendBindCode()} className="shrink-0 text-[16px] disabled:text-[#bdbdbd]">
                {bindSending ? '发送中…' : bindCountdown > 0 ? `${bindCountdown}s 后重发` : '获取验证码'}
              </button>
            </label>
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">密码</span>
              <input value={bindPassword} onChange={(event) => { setBindPassword(event.target.value); setBindError(''); }} placeholder="请设置登录密码（至少6位）" type="password" className="h-full flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]" />
            </label>
            <button type="button" onClick={() => setBindAgreed(!bindAgreed)} className="mt-5 flex w-full items-start gap-2 text-left">
              <span className={`mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${bindAgreed ? 'border-transparent' : 'border-[#20c7b2]'}`} style={{ background: bindAgreed ? TEAL : '#fff' }}>
                {bindAgreed && <CheckCircle2 size={15} className="text-white" />}
              </span>
              <span className="text-[13px] leading-[1.75] text-[#777]">
                请您务必审慎阅读、充分理解“服务协议”和“隐私授权协议”各条款，包括但不限于：为了向您提供良好的就医服务，我们需要收集您的设备信息、个人信息、手机号码、身份证号码等。您可阅读<span className="text-[#20c7b2]">《服务协议》</span>和<span className="text-[#20c7b2]">《隐私授权协议》</span>了解详细信息。
              </span>
            </button>
            {!bindAgreed && <div className="mt-2 text-[12px] text-[#20c7b2]">请点击左侧圆圈勾选同意协议后再提交</div>}
            {bindError && <div className="mt-3 rounded bg-red-50 px-3 py-2 text-[13px] text-red-500">{bindError}</div>}
            <button
              type="button"
              disabled={bindSubmit}
              onClick={() => void submitBind()}
              className="mt-6 flex h-[56px] w-full items-center justify-center rounded-[3px] text-[21px] text-white disabled:opacity-50"
              style={{ background: '#38cbb5' }}
            >
              {bindSubmit ? <Loader2 size={20} className="animate-spin" /> : '立即绑定'}
            </button>
            <button
              type="button"
              onClick={() => setView('login')}
              className="mt-3 flex h-[52px] w-full items-center justify-center rounded-[3px] border text-[16px]"
              style={{ borderColor: '#38cbb5', color: '#1f9e8c' }}
            >
              已有账号，直接登录
            </button>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'add-patient') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <header className="sticky top-0 z-20 bg-white">
            <div className="flex h-[54px] items-center justify-between px-3">
              <button type="button" onClick={() => goBack('patients')} className="flex h-9 w-9 items-center justify-center text-slate-700">
                <ArrowLeft size={22} strokeWidth={1.8} />
              </button>
              <div className="text-[18px] font-medium">添加就诊人</div>
              <span className="h-9 w-9" />
            </div>
          </header>
          <div className="bg-[#f3fbf9] px-5 py-4 text-[14px] leading-[1.75] text-[#2f8f80]">
            填写就诊人姓名和常用邮箱即可完成绑定，绑定后可在“我的就诊人”里随时切换。每个账号最多绑定五张电子健康卡。
          </div>
          <div className="px-5 pb-10 pt-1">
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">姓名 <span className="text-[#ee4d4d]">*</span></span>
              <input
                value={addName}
                onChange={(event) => { setAddName(event.target.value); setAddError(''); }}
                placeholder="请输入就诊人姓名"
                className="h-full flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]"
              />
            </label>
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">邮箱 <span className="text-[#ee4d4d]">*</span></span>
              <input
                value={addEmail}
                onChange={(event) => { setAddEmail(event.target.value); setAddError(''); }}
                placeholder="请输入常用邮箱"
                inputMode="email"
                className="h-full flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#c9c9c9]"
              />
            </label>
            <label className="flex h-[62px] items-center border-b border-[#ececec]">
              <span className="w-[92px] shrink-0 text-[17px]">关系</span>
              <select
                value={addRelation}
                onChange={(event) => setAddRelation(event.target.value)}
                className="h-full flex-1 bg-transparent text-[17px] outline-none"
              >
                {['本人', '配偶', '子女', '父母', '其他'].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => setAddAgreed(!addAgreed)} className="mt-5 flex w-full items-start gap-2 text-left">
              <span className={`mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${addAgreed ? 'border-transparent' : 'border-[#20c7b2]'}`} style={{ background: addAgreed ? TEAL : '#fff' }}>
                {addAgreed && <CheckCircle2 size={15} className="text-white" />}
              </span>
              <span className="text-[13px] leading-[1.75] text-[#777]">
                我已阅读并同意<span className="text-[#20c7b2]">《服务协议》</span>和<span className="text-[#20c7b2]">《隐私授权协议》</span>，授权医院使用姓名与邮箱完成就诊人绑定。
              </span>
            </button>
            {addError && <div className="mt-3 rounded bg-red-50 px-3 py-2 text-[13px] text-red-500">{addError}</div>}
            <button
              type="button"
              disabled={addSubmitting}
              onClick={() => void submitAddPatient()}
              className="mt-6 flex h-[56px] w-full items-center justify-center rounded-[3px] text-[21px] text-white disabled:opacity-50"
              style={{ background: '#38cbb5' }}
            >
              {addSubmitting ? <Loader2 size={20} className="animate-spin" /> : '立即绑定'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSwitchingAccount(true);
                setLoginError('');
                setView('login');
              }}
              className="mt-3 flex h-[52px] w-full items-center justify-center rounded-[3px] border text-[16px]"
              style={{ borderColor: '#38cbb5', color: '#1f9e8c' }}
            >
              登录已有账号
            </button>
            <div className="mt-4 text-center text-[12px] leading-[1.7] text-[#aaa]">一人一码 · 邮箱绑定 · 绑定后可在“我的就诊人”切换</div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'patients' && patient) {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8]">
          <header className="sticky top-0 z-20 bg-white">
            <div className="flex h-[54px] items-center justify-between px-3">
              <button type="button" onClick={() => setView('home')} className="flex h-10 w-10 items-center justify-center text-[#222]">
                <Home size={24} strokeWidth={1.7} />
              </button>
              <div className="text-[18px] font-medium">我的就诊人</div>
              <span className="h-9 w-9" />
            </div>
          </header>
          <div className="mt-3 space-y-2 px-3">
            {(boundPatients.length > 0 ? boundPatients : (patient ? [patient] : [])).map((item) => {
              const active = Boolean(patient && ((patient.id && patient.id === item.id) || (patient.patientNo && patient.patientNo === item.patientNo)));
              return (
                <button
                  key={item.id || item.patientNo || item.name}
                  type="button"
                  onClick={() => { setPatient(item); setView('patient-detail'); }}
                  className="relative block w-full text-left"
                >
                  <HealthCard patient={item} />
                  <span className="pointer-events-none absolute right-3 top-3 flex items-center gap-1">
                    {active && <span className="rounded-[2px] bg-white/90 px-1.5 py-0.5 text-[11px] text-[#2aa896]">当前使用</span>}
                    <ChevronRight size={16} className="text-white/90" />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mx-4 mt-4 rounded-[3px] border border-dashed border-[#bdbdbd] pb-5 pt-4">
            <div className="text-center text-[38px] font-light leading-none text-[#35c6b1]">+</div>
            <div className="mt-3 text-center text-[15px] text-[#888]">还可添加 <span className="text-[#f0a33a]">{Math.max(0, 5 - Math.max(boundPatients.length, 1))}</span> 张</div>
            <div className="mt-4 flex justify-center gap-4">
              <button type="button" onClick={() => openAddPatient()} className="h-[42px] rounded-[3px] px-8 text-[17px] text-white" style={{ background: '#38cbb5' }}>添加健康卡</button>
              <button type="button" onClick={() => openAddPatient(true)} className="h-[42px] rounded-[3px] px-6 text-[17px] text-white" style={{ background: '#38cbb5' }}>儿童无证件绑卡</button>
            </div>
          </div>
          <div className="mt-5 text-center text-[14px] text-[#999]">每个账号最多可绑定五张就诊卡</div>
          {account && (
            <button
              type="button"
              onClick={() => setView('accounts')}
              className="mx-4 mt-6 flex w-[calc(100%-32px)] items-center justify-between rounded bg-white px-4 py-3 text-left"
            >
              <span className="min-w-0">
                <span className="block truncate text-[13px] text-[#333]">当前账号：{account.name || account.email}</span>
                <span className="mt-0.5 block truncate text-[11.5px] text-[#999]">{account.email} · 已登录 {Math.max(loggedAccounts.length, 1)} 个账号</span>
              </span>
              <span className="shrink-0 text-[12px]" style={{ color: TEAL }}>切换/添加</span>
            </button>
          )}
          <button type="button" onClick={logoutPortal} className="mx-4 mb-10 mt-4 h-[46px] w-[calc(100%-32px)] rounded-[3px] bg-white text-[16px] text-[#e15b5b]">退出登录</button>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'clinic-records' && patient) {
    return (
      <PortalClinicRecords
        patient={{ name: patient.name, idCard: patient.idCard, patientNo: patient.patientNo }}
        onBack={() => goBack('home')}
      />
    );
  }

  /* 账号中心：这台手机上已登录的账号全部列出来，点一下即切换；
     添加账号必须走「注册新账号」或「登录已有账号」验证，绝不允许直接翻患者花名册绑定 */
  if (view === 'accounts') {
    const list = loggedAccounts.length > 0 ? loggedAccounts : (account ? [account] : []);
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8]">
          <header className="sticky top-0 z-20 bg-white">
            <div className="flex h-[54px] items-center justify-between px-3">
              <button type="button" onClick={() => goBack('home')} className="flex h-9 w-9 items-center justify-center text-slate-700">
                <ArrowLeft size={22} strokeWidth={1.8} />
              </button>
              <div className="text-[18px] font-medium">账号管理</div>
              <span className="h-9 w-9" />
            </div>
          </header>
          <div className="mt-3 space-y-2 px-3">
            {list.length === 0 && (
              <div className="rounded-[4px] bg-white px-4 py-10 text-center text-[14px] text-[#999]">还没有登录任何账号</div>
            )}
            {list.map((item) => {
              const active = account?.id === item.id;
              const boundCount = (accountPatients[item.id] || []).length;
              return (
                <div key={item.id} className="rounded-[4px] bg-white px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[16px] font-medium text-[#222]">{item.name || item.email}</span>
                        {active && <span className="shrink-0 rounded-[2px] px-1 py-0.5 text-[10px] text-white" style={{ background: TEAL }}>当前</span>}
                      </div>
                      <div className="mt-1 truncate text-[12.5px] text-[#888]">{item.email}</div>
                      <div className="mt-0.5 text-[12px] text-[#aaa]">{boundCount > 0 ? `已绑定 ${boundCount} 位就诊人` : '尚未绑定就诊人'}</div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      {active ? (
                        <span className="text-[12px] text-[#bbb]">使用中</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void switchToAccount(item)}
                          className="h-[30px] rounded-[3px] px-3 text-[13px] text-white"
                          style={{ background: '#38cbb5' }}
                        >
                          切换登录
                        </button>
                      )}
                      <button type="button" onClick={() => forgetAccount(item)} className="text-[12px] text-[#e15b5b]">退出该账号</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="px-3 pt-4">
            <button
              type="button"
              onClick={() => { setBindError(''); setBindCode(''); setBindPassword(''); setBindAgreed(false); setView('bind'); }}
              className="h-[48px] w-full rounded-[3px] text-[16px] text-white"
              style={{ background: '#38cbb5' }}
            >
              注册新账号
            </button>
            <button
              type="button"
              onClick={() => { setSwitchingAccount(true); setLoginError(''); setView('login'); }}
              className="mt-3 h-[48px] w-full rounded-[3px] border text-[16px]"
              style={{ borderColor: '#38cbb5', color: '#1f9e8c' }}
            >
              登录已有账号
            </button>
            <div className="mt-4 pb-8 text-center text-[12px] leading-[1.8] text-[#aaa]">
              同一台手机可同时登录多个账号（本人、家人），切换时无需重新输入密码；
              新账号必须通过注册或登录验证，不能从患者名单里直接挑人绑定。
            </div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'health-card-auth') {
    return (
      <div className="patient-portal min-h-screen bg-white text-[#1f1f1f]">
        <div className="mx-auto flex min-h-screen max-w-[460px] flex-col bg-white">
          <PhoneHeader title="授权健康卡" onBack={() => goBack('home')} />
          <div className="mt-9 px-[13px]">
            <img src={healthCardFace} alt="" draggable={false} className="block w-full select-none" />
          </div>
          <div className="px-[21px] pt-8">
            <div className="text-[15px] leading-[1.7] text-[#1f1f1f]">{HOSPITAL_NAME} 申请</div>
            <div className="mt-3 text-[18px] font-semibold leading-[1.55] text-[#111]">获取以下信息用于就医服务，需要你同意授权</div>
            <ul className="mt-5 space-y-[13px]">
              {['电子健康卡信息', '电子健康卡使用及授权记录', '就诊提醒及账户变动提醒'].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[15px] leading-[1.6] text-[#2b2b2b]">
                  <span className="mt-[7px] h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: '#b5b5b5' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-auto px-[21px] pb-3">
            <button type="button" onClick={openBind} className="h-[52px] w-full rounded-[5px] text-[18px] font-medium text-white" style={{ background: '#0d6efd' }}>同意</button>
            <button type="button" onClick={() => goBack('home')} className="mt-6 w-full text-center text-[15px] text-[#666]">拒绝</button>
          </div>
          <div className="pb-7 pt-9 text-center text-[12px] text-[#b8b8b8]">一人一码 · 全国通用 · 快速就医</div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'checkup-orders') {
    const tabs: Array<{ key: 'all' | 'pending' | 'booked' | 'completed' | 'canceled'; label: string }> = [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待预约' },
      { key: 'booked', label: '已预约' },
      { key: 'completed', label: '已完成' },
      { key: 'canceled', label: '已取消' },
    ];
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const statusOf = (row: PortalServiceRequest): 'pending' | 'booked' | 'completed' | 'canceled' => {
      if (row.status === 'canceled' || row.status === 'cancelled') return 'canceled';
      const date = String(row.values?.date || '').slice(0, 10);
      if (!date) return 'pending';
      if (date >= today) return 'booked';
      return 'completed';
    };
    const statusMeta = {
      pending: { label: '待预约', color: '#b26a00', bg: '#fff4e5' },
      booked: { label: '已预约', color: '#0f7b6c', bg: '#e8f8f5' },
      completed: { label: '已完成', color: '#4b5563', bg: '#f1f3f5' },
      canceled: { label: '已取消', color: '#9aa4ae', bg: '#f5f6f8' },
    } as const;
    const orders = serviceRequests.filter((row) => row.serviceKey === 'checkup');
    const visibleOrders = checkupOrderTab === 'all' ? orders : orders.filter((row) => statusOf(row) === checkupOrderTab);
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-10">
          <PhoneHeader title="我的订单" onBack={() => goBack('checkup-center')} />
          <div className="sticky top-0 z-20 flex gap-2 overflow-x-auto bg-white px-4 py-3">
            {tabs.map((tab) => {
              const active = checkupOrderTab === tab.key;
              const count = tab.key === 'all' ? orders.length : orders.filter((row) => statusOf(row) === tab.key).length;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCheckupOrderTab(tab.key)}
                  className="shrink-0 rounded-full px-3 py-1.5 text-[13px]"
                  style={active ? { background: TEAL, color: '#fff' } : { background: '#f2f4f6', color: '#5f6b76' }}
                >
                  {tab.label}{count ? ` ${count}` : ''}
                </button>
              );
            })}
          </div>
          {visibleOrders.length === 0 ? (
            <div className="mx-4 mt-8 rounded-[10px] bg-white px-5 py-10 text-center">
              <ClipboardList size={42} className="mx-auto text-[#c9d2db]" />
              <div className="mt-3 text-[15px] text-[#6b7280]">暂无{checkupOrderTab === 'all' ? '' : statusMeta[checkupOrderTab].label}体检订单</div>
              <button
                type="button"
                onClick={() => openService('checkup')}
                className="mt-5 rounded-full px-6 py-2.5 text-[14px] font-medium text-white"
                style={{ background: TEAL }}
              >
                去预约体检
              </button>
            </div>
          ) : (
            <div className="space-y-3 px-4 pt-3">
              {visibleOrders.map((row) => {
                const status = statusOf(row);
                const meta = statusMeta[status];
                return (
                  <div key={row.id} className="rounded-[10px] bg-white px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[9px]" style={{ background: '#e8f8f5', color: TEAL }}>
                        <HeartPulse size={21} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="truncate text-[15px] font-medium text-[#222]">{row.values?.package || row.serviceTitle || '健康体检'}</div>
                          <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px]" style={{ color: meta.color, background: meta.bg }}>{meta.label}</span>
                        </div>
                        <div className="mt-1 truncate text-[12px] text-[#9aa4ae]">订单号：{row.requestNo || row.id}</div>
                        <div className="mt-2 space-y-1 text-[13px] text-[#5f6b76]">
                          <div className="flex justify-between gap-3"><span className="text-[#9aa4ae]">预约日期</span><span>{row.values?.date || '待选择'}</span></div>
                          <div className="flex justify-between gap-3"><span className="text-[#9aa4ae]">体检人</span><span>{patient?.name || '—'}</span></div>
                          {row.values?.remark ? <div className="truncate text-[12px] text-[#9aa4ae]">备注：{row.values.remark}</div> : null}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end gap-2 border-t border-[#f2f3f5] pt-3">
                      {status === 'pending' ? (
                        <button type="button" onClick={() => openService('checkup')} className="rounded-full px-4 py-1.5 text-[13px] text-white" style={{ background: TEAL }}>去预约</button>
                      ) : null}
                      {status === 'booked' ? (
                        <button type="button" onClick={() => setToast(`已预约 ${row.values?.date || ''}，请空腹到体检中心前台报到`)} className="rounded-full border px-4 py-1.5 text-[13px]" style={{ borderColor: '#d7dde3', color: '#5f6b76' }}>查看预约</button>
                      ) : null}
                      {status === 'completed' ? (
                        <button type="button" onClick={() => openReports('home')} className="rounded-full px-4 py-1.5 text-[13px] text-white" style={{ background: TEAL }}>查看报告</button>
                      ) : null}
                      {status === 'canceled' ? (
                        <button type="button" onClick={() => openService('checkup')} className="rounded-full px-4 py-1.5 text-[13px] text-white" style={{ background: TEAL }}>重新预约</button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'checkup-center') {
    const checkupRows = [
      { label: '个检预约', remark: '个人体检套餐预约' },
      { label: '团体预约', remark: '单位团体体检预约' },
      { label: '我的报告', remark: '查看本人体检报告' },
      { label: '亲友报告', remark: '代亲友查询体检报告' },
      { label: '检前问卷', remark: '填写检前健康问卷' },
      { label: '订单查询', remark: '体检订单与发票' },
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-10">
          <PhoneHeader title="健康体检" onBack={() => goBack('home')} />
          <div className="px-4 pt-3">
            <div className="rounded-[10px] px-4 py-4 text-white" style={{ background: `linear-gradient(135deg,${TEAL} 0%,#0f9a89 100%)` }}>
              <div className="text-[17px] font-semibold">体检中心</div>
              <div className="mt-1 text-[12px] leading-[1.7] text-white/85">个检、团检在线预约，体检报告手机可查</div>
            </div>
          </div>
          <div className="mx-4 mt-3 divide-y divide-[#f0f0f0] overflow-hidden rounded-[10px] bg-white">
            {checkupRows.map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => {
                  if (row.label === '我的报告') { openReports('home'); return; }
                  if (row.label === '个检预约' || row.label === '团体预约') { openService('checkup'); return; }
                  if (row.label === '订单查询') { setCheckupOrderTab('all'); setView('checkup-orders'); return; }
                  setToast(`${row.label}：请到体检中心前台或电话预约`);
                }}
                className="flex w-full items-center gap-3 px-4 py-4 text-left"
              >
                <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full" style={{ background: '#e8f8f5', color: TEAL }}>
                  <ClipboardList size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] text-[#222]">{row.label}</span>
                  <span className="mt-0.5 block truncate text-[12px] text-[#9aa4ae]">{row.remark}</span>
                </span>
                <ChevronRight size={17} className="shrink-0 text-[#c4ccd4]" />
              </button>
            ))}
          </div>
          <div className="mx-4 mt-4 text-[12px] leading-[1.8] text-[#9aa4ae]">体检报告一般在体检完成后 3–7 个工作日出具，可在「我的报告」中查看。</div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'invoice-verify') {
    return <InvoiceVerifyPage />;
  }

  if (view === 'einvoice' || view === 'einvoice-detail') {
    const invoiceName = patient?.name || '就诊人';
    const payerIdMasked = patient?.idCard
      ? maskIdCard(patient.idCard)
      : patient
        ? maskIdCard(resolvePortalCardNo(patient))
        : '—';
    const invoiceList = invoiceRows;
    const rangeFrom = invoiceFrom && invoiceTo && invoiceFrom > invoiceTo ? invoiceTo : invoiceFrom;
    const rangeTo = invoiceFrom && invoiceTo && invoiceFrom > invoiceTo ? invoiceFrom : invoiceTo;
    const dateFiltered = invoiceList.filter((item) => {
      const date = (item.date || '').slice(0, 10);
      if (rangeFrom && date && date < rangeFrom) return false;
      if (rangeTo && date && date > rangeTo) return false;
      return true;
    });
    const shown = invoiceFilter === 'all'
      ? dateFiltered
      : dateFiltered.filter((item) => (invoiceFilter === 'outpatient' ? item.type === '门诊' : item.type === '住院'));
    const checkedItem = invoiceList.find((item) => item.id === invoiceChecked) || null;
    const detailItem = invoiceList.find((item) => item.id === invoiceDetail) || checkedItem || invoiceList[0];
    // 扫码查验必须落到真实路由（BrowserRouter + 部署基路径），不能拼 # 片段，否则云端会 404
    const verifyUrlOf = (invoice: (typeof invoiceList)[number]) => {
      let base = '';
      try {
        base = new URL('.', document.baseURI).pathname.replace(/\/$/, '');
        if (/\/patient$/.test(base)) base = base.replace(/\/patient$/, '');
      } catch {
        base = '';
      }
      // 票面要素随二维码带给查验页：扫码方无需登录也能看到核对信息
      const payload = encodeInvoicePayload(invoice, invoiceName);
      return `${window.location.origin}${base}/invoice-verify?no=${encodeURIComponent(invoice.no)}&d=${payload}`;
    };
    if (view === 'einvoice-detail' && detailItem) {
      return (
        <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
          <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-8">
            <PhoneHeader title="医疗电子票据详情" onBack={() => goBack('einvoice')} />
            <div style={{ background: '#e6f0fd', padding: '12px 14px', fontSize: 15, color: '#1a56d6', letterSpacing: 0.3 }}>
              温馨提示：长按发票图片可保存到相册
            </div>
            <div style={{ padding: '10px 10px 0' }}>
              <div
                className="cursor-zoom-in"
                onClick={() => setInvoiceFull(true)}
                role="button"
                tabIndex={0}
                onKeyDown={() => undefined}
              >
                <InvoiceImageCard
                  invoice={detailItem}
                  patientName={invoiceName}
                  payerIdMasked={payerIdMasked}
                  patientGender={patient?.gender}
                  verifyUrl={verifyUrlOf(detailItem)}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const name = `医疗电子票据_${detailItem.no}.png`;
                  if (downloadInvoiceImage(name)) {
                    setToast('发票已保存到下载目录');
                  } else {
                    setToast('发票图仍在生成，请稍后点击或长按图片保存');
                    setInvoiceFull(true);
                  }
                }}
                style={{ marginTop: 22, height: 58, width: '100%', borderRadius: 8, background: '#1a56d6', color: '#fff', fontSize: 21, letterSpacing: 1 }}
              >
                下载发票及明细
              </button>
            </div>
          </div>
          {invoiceFull ? (
            <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.92)', overflowY: 'auto' }} onClick={() => setInvoiceFull(false)} role="presentation">
              <div style={{ display: 'flex', height: '100%', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', fontSize: 14, color: '#fff' }}>
                  <span>1/1</span>
                  <span onClick={() => setInvoiceFull(false)} role="presentation" style={{ fontSize: 22, lineHeight: 1 }}>×</span>
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '0 8px 24px' }} onClick={(event) => event.stopPropagation()} role="presentation">
                  <div style={{ width: '100%', background: '#fff' }}>
                    <InvoiceImageCard
                      invoice={detailItem}
                      patientName={invoiceName}
                      payerIdMasked={payerIdMasked}
                      patientGender={patient?.gender}
                      verifyUrl={verifyUrlOf(detailItem)}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          {toastNode}
        </div>
      );
    }

    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-10">
          <PhoneHeader title="我的票夹" onBack={() => goBack('home')} />
          <div>
          <div style={{ background: '#fff', padding: '10px 12px 9px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 15, color: '#333', flex: '0 0 auto' }}>日期：</span>
              <div style={{ flex: '1 1 0', minWidth: 0, height: 38, position: 'relative' }}>
                <input
                  type="date"
                  aria-label="开始日期"
                  value={invoiceFrom}
                  max={invoiceTo || undefined}
                  onChange={(event) => setInvoiceFrom(event.target.value)}
                  onClick={(event) => {
                    try { event.currentTarget.showPicker?.(); } catch { /* 浏览器不支持时保留原生输入 */ }
                  }}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 2 }}
                />
                <div aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #c4c4c4', borderRadius: 3, background: '#fff', color: '#333', fontSize: 14.5, pointerEvents: 'none' }}>{invoiceFrom}</div>
              </div>
              <span style={{ fontSize: 14, color: '#666', margin: '0 1px', flex: '0 0 auto' }}>-</span>
              <div style={{ flex: '1 1 0', minWidth: 0, height: 38, position: 'relative' }}>
                <input
                  type="date"
                  aria-label="结束日期"
                  value={invoiceTo}
                  min={invoiceFrom || undefined}
                  onChange={(event) => setInvoiceTo(event.target.value)}
                  onClick={(event) => {
                    try { event.currentTarget.showPicker?.(); } catch { /* 浏览器不支持时保留原生输入 */ }
                  }}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 2 }}
                />
                <div aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #c4c4c4', borderRadius: 3, background: '#fff', color: '#333', fontSize: 14.5, pointerEvents: 'none' }}>{invoiceTo}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (invoiceFrom && invoiceTo && invoiceFrom > invoiceTo) {
                    setInvoiceFrom(invoiceTo);
                    setInvoiceTo(invoiceFrom);
                  }
                  setToast('已按所选日期重新查询');
                }}
                style={{ flex: '0 0 92px', height: 38, borderRadius: 3, background: '#2661c4', color: '#fff', fontSize: 14.5 }}
              >
                查询
              </button>
            </div>
          </div>
            <div style={{ background: '#fff', display: 'flex', alignItems: 'center', gap: 18, padding: '5px 12px 12px', fontSize: 15, color: '#333' }}>
              {(['all', 'outpatient', 'inpatient'] as const).map((key) => {
                const active = invoiceFilter === key;
                return (
                  <button key={key} type="button" onClick={() => setInvoiceFilter(key)} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#333', fontSize: 15 }}>
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: active ? '1px solid #1a56d6' : '1px solid #c4c4c4',
                        background: active ? '#1a56d6' : 'transparent',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 10,
                        lineHeight: 1,
                      }}
                    >
                      {active ? '✓' : ''}
                    </span>
                    {key === 'all' ? '全部' : key === 'outpatient' ? '门诊' : '住院'}
                  </button>
                );
              })}
            </div>

            <div style={{ background: '#f1f2f4', padding: '10px 0 12px' }}>
              {invoiceLoading && (
                <div style={{ margin: '0 10px 10px', background: '#fff', borderRadius: 5, padding: '18px 12px', textAlign: 'center', fontSize: 13.5, color: '#9aa4ae' }}>
                  正在加载票据…
                </div>
              )}
              {!invoiceLoading && shown.length === 0 && (
                <div style={{ margin: '0 10px 10px', background: '#fff', borderRadius: 5, padding: '26px 16px', textAlign: 'center', fontSize: 13.5, color: '#9aa4ae', lineHeight: 1.9 }}>
                  {invoiceList.length === 0 ? '该账号暂无已缴费的电子票据' : '所选日期范围内没有票据'}
                  <br />
                  {invoiceList.length === 0 ? '完成门诊缴费后，票据会自动出现在这里' : '可调整日期范围后重新查询'}
                </div>
              )}
              {shown.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setInvoiceChecked(item.id);
                    setInvoiceDetail(item.id);
                    setInvoiceFull(false);
                    setView('einvoice-detail');
                  }}
                  onKeyDown={() => undefined}
                  style={{ display: 'block', margin: '0 10px 10px', background: '#fff', borderRadius: 5, overflow: 'hidden', cursor: 'pointer' }}
                >
                  <div style={{ background: '#e7f0fd', padding: '11px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 15.5, fontWeight: 600, color: '#1c1c1c' }}>奶龙国奶蛙市第一人民医院</span>
                    <span style={{ fontSize: 13.5, color: '#8d8d8d' }}>{item.date}</span>
                  </div>
                  <div style={{ position: 'relative', padding: '11px 12px 13px' }}>
                    <div style={{ fontSize: 14, lineHeight: '1.95', color: '#8a8a8a' }}>收款人：{item.payee}</div>
                    <div style={{ fontSize: 14, lineHeight: '1.95', color: '#8a8a8a' }}>票据号码：{item.no}</div>
                    <div style={{ fontSize: 14, lineHeight: '1.95', color: '#8a8a8a' }}>票据类型：{item.type}</div>
                    <span style={{ position: 'absolute', right: 12, bottom: 11, fontSize: 19, fontWeight: 700, color: '#1a4fd6', letterSpacing: 0.3 }}>
                      ¥ {item.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'patient-detail' && patient) {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-8">
          <PhoneHeader title="就诊人详情" onBack={() => goBack('patients')} />
          <div className="bg-[#fff6e8] px-5 py-4 text-[14px] leading-[1.75] text-[#e08b25]">
            同一个账号在一个月内最多解绑次数不超过三次，请不要随意重复多次解绑，谨慎操作。
          </div>
          <section className="bg-white px-5 py-4">
            <div className="flex items-center gap-2">
              <span className="text-[22px] font-semibold text-[#222]">{patient.name}</span>
              <span className="rounded-[2px] border border-[#bfbfbf] px-1.5 py-0.5 text-[11px] text-[#888]">默认</span>
            </div>
            <div className="mt-2 text-[16px] text-[#999]">院内就诊卡：{resolvePortalCardNo(patient)}</div>
          </section>
          <div className="mt-2 bg-white">
            <div className="grid grid-cols-2 text-center text-[16px]">
              <button type="button" className="relative py-3 font-medium" style={{ color: TEAL }}>电子就诊卡<span className="absolute bottom-0 left-1/2 h-[2px] w-14 -translate-x-1/2" style={{ background: TEAL }} /></button>
              <button type="button" onClick={() => setToast('电子健康卡已展示')} className="py-3 text-[#555]">电子健康卡</button>
            </div>
            <div className="px-4 pb-6 pt-8">
              <Barcode value={resolvePortalCardNo(patient)} height={90} />
              <div className="mt-1 text-center font-mono text-[20px] text-[#222]">{resolvePortalCardNo(patient)}</div>
            </div>
          </div>
          <div className="mt-2 divide-y divide-[#f0f0f0] bg-white px-5">
            <div className="flex items-center justify-between py-4 text-[16px]"><span className="text-[#999]">身份证</span><span>{maskIdCard(patient.idCard)}</span></div>
            <div className="flex items-center justify-between py-4 text-[16px]"><span className="text-[#999]">手机号</span><span>{maskPhone(patient.phone)}</span></div>
          </div>
          <div className="mt-2 flex items-center justify-between bg-white px-5 py-4 text-[16px]">
            <span>设为默认就诊人</span>
            <span className="flex h-[30px] w-[52px] items-center rounded-full p-[2px]" style={{ background: TEAL }}>
              <span className="ml-auto h-[26px] w-[26px] rounded-full bg-white" />
            </span>
          </div>
          <button type="button" onClick={() => removeBoundPatient(patient)} className="mt-12 h-[48px] w-full bg-white text-[17px] text-[#e15b5b]">删除就诊人</button>
        </div>
        {toastNode}
      </div>
    );
  }

  /* 未登录也可以看自助量表清单（作答页本身不需要账号），所以 self-scales 不拦在未登录分支里 */
  if (!patient) {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="relative mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9]">
          {homeHeader}
          <main className="-mt-10 space-y-2.5 px-0 pb-24">
            <section className="relative z-10 mx-3 overflow-hidden rounded-[12px] bg-white shadow-[0_10px_30px_-24px_rgba(15,42,74,0.55)]" style={{ height: 'clamp(100px, 26vw, 148px)' }}>
              <div className="flex h-full">
                <div className="flex h-full min-w-0 flex-1 flex-col justify-center gap-1.5 px-1.5">
                  <button type="button" onClick={() => setView('health-card-auth')} className="flex h-[42px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-[4px] border text-[14px] font-medium" style={{ borderColor: '#6fbfc9', color: '#128f82' }}>
                    <span className="text-[14px] leading-none">✎</span> 申领电子健康卡
                  </button>
                  <button type="button" onClick={() => setView('login')} className="flex h-[38px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-[4px] text-[13px] font-medium text-white" style={{ background: '#2fc7b4' }}>
                    <ShieldCheck size={14} /> 已有账号登录
                  </button>
                </div>
                <div className="h-full shrink-0" style={{ aspectRatio: '780 / 403' }}>
                  <img src={addCardMascot} alt="" className="block h-full w-full object-contain" />
                </div>
              </div>
            </section>
            <section className="grid grid-cols-4 gap-1 bg-white px-1 py-5">
              {[
                { label: '预约挂号', image: icAppoint, action: openBind },
                { label: '门诊缴费', image: icPay, action: openBind },
                { label: '报告查询', image: icReport, action: openBind },
                { label: '互联网医院', image: icInternet, action: openBind },
              ].map((item) => (
                <button key={item.label} type="button" onClick={item.action} className="flex flex-col items-center gap-2 py-1">
                  <img src={item.image} alt="" className="h-[54px] w-[54px] object-contain" />
                  <span className="text-[13px] leading-none text-[#333]">{item.label}</span>
                </button>
              ))}
            </section>
            <section className="bg-white px-4 pb-5 pt-5">
              <h2 className="mb-4 text-[20px] font-bold leading-none text-[#111]">常用功能</h2>
              <div className="grid grid-cols-4 gap-x-1 gap-y-5">
                {([
                  { label: '添加就诊人', image: icAddPatient, action: openAddPatient },
                  { label: '挂号记录', image: icRecords, action: openBind },
                  { label: '缴费记录', image: icPayrecords, action: openBind },
                  { label: '临床试验专区', image: icClinical, action: openBind },
                  { label: '排班查询', image: icSchedule, action: openBind },
                  { label: '电子住院证', image: icCert, action: openBind },
                  { label: '自助量表检查', image: null, icon: <ClipboardList size={22} />, from: '#6fe0c2', to: '#1fac93', action: openBind },
                  { label: '健康体检', image: icCheckup, action: openBind },
                  { label: '在线咨询', image: icConsult, action: openBind },
                  { label: '医技预约', image: icTech, action: openBind },
                  { label: '电子发票', image: icInvoice, action: openBind },
                  { label: '电子医保凭证', image: icInsurance, action: openBind },
                  { label: '借病理切片会诊', image: icPathology, action: openBind },
                  { label: '病历复印', image: null, icon: <FileText size={22} />, from: '#ffd57a', to: '#efa21b', action: openBind },
                  { label: '住院陪护', image: null, icon: <HeartPulse size={22} />, from: '#f9a6b6', to: '#ea5c74', action: openBind },
                  { label: '门诊预交金退款', image: null, icon: <Wallet size={22} />, from: '#ffd57a', to: '#efa21b', action: openBind },
                  { label: '停车导航', image: null, icon: <MapPin size={22} />, from: '#8eb7ff', to: '#5c8cf0', action: openBind },
                ] as PortalIconItem[]).map((item) => (
                  <button key={item.label} type="button" onClick={item.action} className="flex min-h-[78px] flex-col items-center gap-2">
                    <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center">
                      {item.image ? (
                        <img src={item.image} alt="" className="h-[52px] w-[52px] object-contain" />
                      ) : (
                        <GradientIcon from={item.from || '#64ddbc'} to={item.to || '#17b89a'}>{item.icon}</GradientIcon>
                      )}
                    </span>
                    <span className="text-center text-[11px] leading-tight text-[#333]">{item.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </main>
          <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[460px] -translate-x-1/2 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
            <div className="grid grid-cols-3">
              <button type="button" className="flex flex-col items-center gap-1 py-2" style={{ color: TEAL }}><Home size={22} /><span className="text-[11px] font-medium">首页</span></button>
              <button type="button" onClick={openBind} className="flex flex-col items-center gap-1 py-2 text-slate-400"><Building2 size={22} /><span className="text-[11px]">医院信息</span></button>
              <button type="button" onClick={openBind} className="flex flex-col items-center gap-1 py-2 text-slate-400"><UserRound size={22} /><span className="text-[11px]">个人中心</span></button>
            </div>
          </nav>
          <SwitchPatientSheet
            open={pickerOpen}
            patients={patient ? [patient] : []}
            loading={patientsLoading}
            currentId={patient?.id}
            onSelect={selectPatient}
            onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
          />
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'home') {
    return (
      <div className="patient-portal min-h-screen bg-[#f1f5f7] text-slate-800">
        <div className="relative mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] shadow-[0_0_60px_-24px_rgba(15,42,74,0.45)]">
          {homeHeader}
          <main className="relative z-10 -mt-5 space-y-2.5 px-0 pb-24 pt-0">
            <section className="relative z-10 mx-3 overflow-hidden rounded-[12px] bg-white shadow-[0_10px_30px_-24px_rgba(15,42,74,0.55)]">
              <div className="relative z-10 px-4 pt-3 pr-[45%]">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
                    <img src={nailongEmblem} alt="" className="h-[20px] w-[20px] object-contain" />
                  </span>
                  <div className="relative h-[22px] min-w-0 leading-none">
                    <div className="truncate text-[10px] font-semibold text-[#1c5b9e]">{HOSPITAL_NAME}</div>
                    {/* 英文院名与中文名等宽：超出即整体横向压缩，不截断 */}
                    <FitEnglishName
                      text="NAILONGGUO NAWASHI FIRST PEOPLE'S HOSPITAL"
                      className="absolute inset-x-0 top-[13px] text-[6.4px] font-medium leading-[1.2] text-[#3d7cb5]"
                    />
                  </div>
                </div>
                <button type="button" onClick={openPicker} className="mt-2 block w-full text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="max-w-[120px] truncate text-[17px] font-bold" style={{ color: TEAL }}>{patient.name}</span>
                    <span className="shrink-0 rounded-[3px] border px-1 py-0.5 text-[9px] leading-none" style={{ color: TEAL, borderColor: `${TEAL}80` }}>电子健康卡</span>
                  </div>
                  <div className="mt-[5px] truncate text-[12px] text-[#5d6b78]">
                    电子健康卡：{maskIdCard(patient.idCard || resolvePortalCardNo(patient))}
                  </div>
                </button>
              </div>
              <div className="pointer-events-none absolute right-0 top-0 z-0 h-[88px] w-[47%] overflow-hidden rounded-tr-[12px]">
                <svg viewBox="0 0 164 88" preserveAspectRatio="none" className="h-full w-full">
                  <defs>
                    <linearGradient id="portalCardBlue" x1="0" y1="0" x2="0.35" y2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#ffffff" />
                    </linearGradient>
                  </defs>
                  <path d="M44 0 H152 Q164 0 164 12 V88 H14 C24 72 26 60 24 46 C21 28 30 12 44 0 Z" fill="url(#portalCardBlue)" />
                  <path d="M50 0 C38 12 33 26 33 38 C33 42 32 45 31 47" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                  <ellipse cx="24" cy="54" rx="4.2" ry="4.2" fill="#ffffff" />
                </svg>
              </div>
              <button
                type="button"
                onClick={openPicker}
                className="absolute right-3 top-3 z-20 flex h-[31px] items-center rounded-full border px-4 text-[12.5px] font-medium text-white" style={{ background: 'transparent', color: TEAL, borderColor: TEAL }}
              >
                切换就诊人
              </button>
              <button type="button" onClick={() => setView('patient-detail')} className="relative z-10 mt-[6px] w-full text-left">
                {resolvePortalCardNo(patient) ? (
                  <>
                    <Barcode value={resolvePortalCardNo(patient)} height={62} />
                    <div className="pb-2 pt-0.5 text-center font-mono text-[15px] tracking-[0.04em] text-[#222]">
                      {resolvePortalCardNo(patient)}
                    </div>
                  </>
                ) : (
                  <div className="py-9 text-center text-[13px] text-slate-400">暂无就诊卡号</div>
                )}
              </button>
            </section>
            <section className="mx-3 overflow-hidden rounded-[10px] bg-white">
              <div className="grid grid-cols-3">
                <button type="button" onClick={() => openRecords()} className="flex items-center justify-center gap-1 py-2.5 text-[12px] text-[#333]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: TEAL }} /> 挂号记录
                </button>
                <button type="button" onClick={() => openPayments('home')} className="flex items-center justify-center gap-1 border-x border-slate-100 py-2.5 text-[12px] text-[#333]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: TEAL }} /> 缴费记录
                </button>
                <button type="button" onClick={() => setView('patient-detail')} className="flex items-center justify-center gap-1 py-2.5 text-[12px] text-[#333]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: TEAL }} /> 就诊码
                </button>
              </div>
            </section>

            <section className="grid grid-cols-4 gap-1 bg-white px-1 py-5">
              {[
                { label: '预约挂号', image: icAppoint, action: openRegistration },
                { label: '门诊缴费', image: icPay, action: openPaymentCenter },
                { label: '报告查询', image: icReport, action: () => openReports('home') },
                { label: '互联网医院', image: icInternet, action: () => setIhJumpConfirm('hospital') },
              ].filter((item) => portalConfig.quickFunctions.includes(item.label)).map((item) => (
                <button key={item.label} type="button" onClick={item.action} className="flex flex-col items-center gap-2 py-1">
                  <img src={item.image} alt="" className="h-[54px] w-[54px] object-contain" />
                  <span className="text-[13px] leading-none text-[#333]">{item.label}</span>
                </button>
              ))}
            </section>

            <section className="bg-white px-4 pb-5 pt-5">
              <h2 className="mb-4 text-[20px] font-bold leading-none text-[#111]">常用功能</h2>
              <div className="grid grid-cols-4 gap-x-1 gap-y-5">
                {([
                  { label: '添加就诊人', image: icAddPatient, action: openPicker },
                  { label: '挂号记录', image: icRecords, action: openRecords },
                  { label: '缴费记录', image: icPayrecords, action: () => openPayments('home') },
                  { label: '临床试验专区', image: icClinical, action: () => { setClinicalIntroOpen(true); setView('clinical-trials'); } },
                  { label: '排班查询', image: icSchedule, action: () => setView('schedule-dept') },
                  { label: '电子住院证', image: icCert, action: openCertificateList },
                  { label: '门诊病历', image: icClinicRecords, action: () => setView('clinic-records') },
                  { label: '自助量表检查', icon: <ClipboardList size={22} />, from: '#6fe0c2', to: '#1fac93', action: () => setView('self-scales') },
                  { label: '健康体检', image: icCheckup, action: () => setView('checkup-center') },
                  { label: '在线咨询', image: icConsult, action: () => setIhJumpConfirm('consult') },
                  { label: '医技预约', image: icTech, action: () => openService('tech-appointment') },
                  { label: '电子发票', image: icInvoice, action: () => setView('einvoice') },
                  { label: '电子医保凭证', image: icInsurance, action: () => openService('insurance') },
                  { label: '借病理切片会诊', image: icPathology, action: () => openService('pathology-loan') },
                  { label: '病历复印', icon: <FileText size={22} />, from: '#ffd57a', to: '#efa21b', action: () => openService('medical-copy') },
                  { label: '住院陪护', icon: <HeartPulse size={22} />, from: '#f9a6b6', to: '#ea5c74', action: () => openService('caregiver') },
                  { label: '门诊预交金退款', icon: <Wallet size={22} />, from: '#ffd57a', to: '#efa21b', action: () => openService('prepay-refund') },
                  { label: '停车导航', icon: <MapPin size={22} />, from: '#8eb7ff', to: '#5c8cf0', action: () => setView('hospital') },
                ] as PortalIconItem[]).map((item) => (
                  <button key={item.label} type="button" onClick={item.action} className="flex min-h-[78px] flex-col items-center gap-2">
                    <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center">
                      {item.image ? (
                        <img src={item.image} alt="" className={item.label === '住院信息' ? 'h-[46px] w-[46px] object-contain' : 'h-[52px] w-[52px] object-contain'} />
                      ) : (
                        <GradientIcon from={item.from || '#64ddbc'} to={item.to || '#17b89a'}>{item.icon}</GradientIcon>
                      )}
                    </span>
                    <span className="text-center text-[11px] leading-tight text-[#333]">{item.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="mt-2 bg-white px-4 py-4">
              <button type="button" onClick={() => openPrescriptions('home')} className="flex w-[25%] flex-col items-center gap-2 text-left">
                <img src={icPrescription} alt="" className="h-[52px] w-[52px] object-contain" />
                <span className="text-[11px] leading-tight text-[#333]">我的处方</span>
              </button>
            </section>

            <section className="mt-2 bg-white px-4 pb-5 pt-4">
              <h2 className="mb-4 text-[16px] font-medium text-[#333]">其他服务</h2>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: '智能导诊', icon: <Stethoscope size={24} />, from: '#8fb8ff', to: '#5b8ff0', action: () => setView('triage') },
                  { label: '健康体检', icon: <HeartPulse size={24} />, from: '#7fd9ef', to: '#27a8d0', action: () => openService('checkup') },
                ].map((item) => (
                  <button key={item.label} type="button" onClick={item.action} className="flex flex-col items-center gap-2">
                    <GradientIcon from={item.from} to={item.to}>{item.icon}</GradientIcon>
                    <span className="text-[12px] text-[#333]">{item.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="mt-2 overflow-hidden bg-[#eef7f8] px-4 py-5">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[19px] font-bold text-[#1d2a33]">长期模式</div>
                  <div className="mt-1 text-[13px] text-[#5c7d83]">全新设计，更好用</div>
                  <button type="button" onClick={() => setView('long-term')} className="mt-3 rounded-full bg-[#b9e8e2] px-3 py-1.5 text-[11px] text-[#14796f]">
                    立即体验 →
                  </button>
                </div>
                <div className="flex h-[82px] w-[112px] items-center justify-center rounded-xl bg-white/70 text-[#8bc9c2]">
                  <Users size={46} />
                </div>
              </div>
            </section>
          </main>

          <PortalBottomNav
            active="home"
            onHome={() => setView('home')}
            onHospital={() => setView('hospital')}
            onMine={openMine}
          />

          <SwitchPatientSheet
            open={pickerOpen}
            patients={patient ? [patient] : []}
            loading={patientsLoading}
            currentId={patient?.id}
            onSelect={selectPatient}
            onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
          />
          {toastNode}
        </div>
      </div>
    );
  }

  if (view === 'clinical-trial-detail' && activeTrial) {
    const trial = activeTrial;
    const detailRows: Array<{ label: string; value: string }> = [
      { label: '适应症', value: trial.indication },
      { label: '试验类型', value: trial.type },
      { label: '期别', value: trial.phase },
      { label: trial.productLabel, value: trial.product },
      { label: '试验科室', value: trial.department },
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f5f5] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f5f5] pb-10">
          <PhoneHeader title="项目详情" onBack={() => goBack('clinical-trials')} />
          <div className="bg-white px-4 pb-4 pt-4">
            <div className="flex items-start gap-2">
              <h1 className="min-w-0 flex-1 text-[16px] font-medium leading-[1.55] text-[#333]">{trial.title}</h1>
              <span className="mt-0.5 shrink-0 rounded-full bg-[#e8f8f4] px-2 py-[2px] text-[11.5px]" style={{ color: '#2aa896' }}>招募中</span>
            </div>
          </div>
          <div className="mt-2 bg-white px-4 py-1">
            {detailRows.map((row) => (
              <div key={row.label} className="flex items-start gap-3 border-b border-[#f0f0f0] py-3 last:border-b-0">
                <span className="w-[86px] shrink-0 text-[13.5px] text-[#999]">{row.label}</span>
                <span className="min-w-0 flex-1 text-[13.5px] leading-[1.65] text-[#333]">{row.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 bg-white px-4 py-4">
            <div className="text-[14px] font-medium text-[#333]">项目说明</div>
            {(trial.summary || [`本研究为${trial.phase}${trial.type}，研究对象为${trial.indication}患者，研究用${trial.productLabel}为${trial.product}，由${trial.department}开展。是否适合参加本研究，需由研究医生结合您的病情、既往治疗及检查结果综合评估后确定。`]).map((paragraph, index) => (
              <p key={`summary-${index}`} className="mt-2 text-justify text-[13px] leading-[1.9] text-[#666]">{paragraph}</p>
            ))}
            {!trial.sections?.length && (
              <div className="mt-4 rounded-[4px] bg-[#f7fbfa] px-3 py-3 text-[12.5px] leading-[1.85] text-[#5c8f88]">
                参加临床试验前，研究医生会向您详细说明研究目的、流程、可能的风险与获益，并签署知情同意书；您可在任何阶段自愿退出。
              </div>
            )}
            {trial.sections?.map((section) => (
              <div key={section.title} className="mt-5">
                <div className="text-[13.5px] font-semibold leading-[1.7] text-[#444]">{section.title}</div>
                {section.paragraphs.map((paragraph, index) => (
                  <p key={`${section.title}-${index}`} className="mt-1.5 text-justify text-[13px] leading-[1.9] text-[#666]">{paragraph}</p>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2 bg-white px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[13px] text-[#999]">开展科室</div>
                <div className="mt-1 text-[14.5px] text-[#333]">{trial.department}</div>
              </div>
              <button type="button" onClick={() => setToast(`请前往${trial.department}咨询报名`)} className="rounded-full px-4 py-2 text-[13px] text-white" style={{ background: '#35c6b1' }}>咨询报名</button>
            </div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'clinical-trials') {
    const keyword = clinicalKeyword.trim();
    const filteredTrials = CLINICAL_TRIALS.filter((trial) => {
      const matchKeyword = !keyword || [trial.title, trial.indication, trial.department, trial.product].some((value) => value.includes(keyword));
      const matchType = clinicalType === '全部' || trial.type === clinicalType;
      const matchPhase = clinicalPhase === '全部' || trial.phase === clinicalPhase;
      const matchDept = clinicalDept === '全部' || trial.department.includes(clinicalDept);
      return matchKeyword && matchType && matchPhase && matchDept;
    });
    const trialTypeOptions = ['全部', ...Array.from(new Set(CLINICAL_TRIALS.map((trial) => trial.type)))];
    const trialPhaseOptions = ['全部', ...Array.from(new Set(CLINICAL_TRIALS.map((trial) => trial.phase)))];
    const trialDeptOptions = ['全部', ...Array.from(new Set(CLINICAL_TRIALS.map((trial) => trial.department.replace(/（.*$/, ''))))];
    const filterConfig = clinicalFilter === 'type'
      ? { title: '试验类型', options: trialTypeOptions, value: clinicalType, set: setClinicalType }
      : clinicalFilter === 'phase'
        ? { title: '期别', options: trialPhaseOptions, value: clinicalPhase, set: setClinicalPhase }
        : clinicalFilter === 'dept'
          ? { title: '试验科室', options: trialDeptOptions, value: clinicalDept, set: setClinicalDept }
          : null;
    return (
      <div className="patient-portal min-h-screen bg-[#f5f5f5] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f5f5]">
          <PhoneHeader title="临床试验项目" onBack={() => goBack('home')} />
          <div className="border-b-[3px] border-[#6fd8c7] bg-[#dff6f1] py-2 text-center text-[16px] text-[#35c6b1]">招募中</div>
          <div className="bg-white px-3 pb-3 pt-2.5">
            <div className="flex h-[38px] items-center gap-2 rounded-[4px] bg-[#f5f5f5] px-3">
              <Search size={17} className="shrink-0 text-[#999]" />
              <input
                value={clinicalKeyword}
                onChange={(event) => setClinicalKeyword(event.target.value)}
                placeholder="输入项目名进行搜索"
                className="h-full w-full bg-transparent text-[14px] outline-none placeholder:text-[#b5b5b5]"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 border-y border-[#e8e8e8] bg-white">
            {[
              { key: 'type' as const, label: '试验类型', value: clinicalType },
              { key: 'phase' as const, label: '期别', value: clinicalPhase },
              { key: 'dept' as const, label: '试验科室', value: clinicalDept },
            ].map((item) => (
              <button key={item.key} type="button" onClick={() => setClinicalFilter(item.key)} className="flex h-[46px] items-center justify-center gap-1 text-[15px] text-[#333]">
                <span>{item.value === '全部' ? item.label : item.value}</span>
                <ChevronDown size={15} className="text-[#666]" />
              </button>
            ))}
          </div>
          <div className="space-y-3 px-2.5 py-3 pb-8">
            {filteredTrials.map((trial) => (
              <article key={trial.title} className="overflow-hidden rounded-[2px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <div className="bg-[#eef5f3] px-3 py-2.5 text-[14px] font-medium leading-[1.55] text-[#444]">{trial.title}</div>
                <div className="relative px-3 pb-9 pt-2.5 text-[12px] leading-[1.75] text-[#666]">
                  <p className="pr-14">适应症：{trial.indication}</p>
                  <p>试验类型：{trial.type}</p>
                  <p>期别：{trial.phase}</p>
                  <p>{trial.productLabel}：{trial.product}</p>
                  <p>试验科室：{trial.department}</p>
                  <span className="absolute right-3 top-2.5 text-[12px] text-[#e56b6f]">招募中</span>
                  <button type="button" onClick={() => { setClinicalIntroOpen(false); setActiveTrial(trial); setView('clinical-trial-detail'); }} className="absolute bottom-2 right-2.5 rounded-full bg-[#79d6ca] px-2.5 py-0.5 text-[11px] text-white">了解详情</button>
                </div>
              </article>
            ))}
            {filteredTrials.length === 0 && <div className="py-16 text-center text-[13px] text-[#999]">暂无符合条件的临床试验项目</div>}
          </div>
        </div>

        {clinicalIntroOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/35 px-8">
            <section className="w-full max-w-[360px] rounded-[12px] bg-white px-5 pb-2 pt-6">
              <h2 className="text-center text-[19px] font-medium text-[#333]">什么是临床试验？</h2>
              <div className="mt-4 text-justify text-[13.5px] leading-[1.95] text-[#555]">
                <p>临床试验是一项医学研究，是帮助医生找到改善、控制、治疗疾病最佳方法所进行的研究性工作，目的是确定一种新药/医疗器械或一项治疗方法的疗效与安全性以及潜在的副作用。每个试验都尝试找到更好的方法来预防诊断和治疗疾病。临床试验是细致的研究过程，设计执行良好的临床试验是发现能够提高人类健康的最快和最安全的方法。</p>
                <p className="mt-3 font-semibold text-[#444]">临床试验的重要性：</p>
                <p>1.研究者通过临床试验获得更新更好的治疗方法。</p>
                <p>2.新药物或疗法在普及前，必须被验证是安全、有效的。</p>
                <p>3.设计缜密的临床试验是找到有效新疗法的最快途径。</p>
              </div>
              <button type="button" onClick={() => setClinicalIntroOpen(false)} className="mt-3 w-full py-3 text-center text-[18px]" style={{ color: '#35c6b1' }}>知道了</button>
            </section>
          </div>
        )}

        {filterConfig && (
          <div className="fixed inset-0 z-[70] flex items-end bg-black/35" onClick={() => setClinicalFilter(null)}>
            <section className="w-full rounded-t-[14px] bg-white pb-4" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-[#eee] px-4 py-3.5">
                <div className="text-[16px] text-[#333]">{filterConfig.title}<span className="ml-2 text-[12px] text-[#aaa]">点击选择</span></div>
                <button type="button" onClick={() => setClinicalFilter(null)} aria-label="关闭"><X size={20} className="text-[#666]" /></button>
              </div>
              <div className="max-h-[40vh] overflow-y-auto">
                {filterConfig.options.map((option) => (
                  <button key={option} type="button" onClick={() => { filterConfig.set(option); setClinicalFilter(null); }} className="flex w-full items-center justify-between border-b border-[#f3f3f3] px-5 py-3.5 text-left text-[14px] text-[#444]">
                    <span>{option}</span>
                    {filterConfig.value === option && <Check size={17} style={{ color: '#35c6b1' }} />}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  if (view === 'departments') {
    /* 科室与医生全量：主诊医生（乐可/奶蛙/黄昕柔/小乖）置顶，其余医生（含演示档案）同样列出 */
    const PINNED_DOCTOR_NAMES = ['乐可', '奶蛙', '黄昕柔', '小乖'];
    const sortPinned = <T extends { name?: string }>(list: T[]) => list.slice().sort((a, b) => {
      const ai = PINNED_DOCTOR_NAMES.indexOf(String(a.name || '').trim());
      const bi = PINNED_DOCTOR_NAMES.indexOf(String(b.name || '').trim());
      if (ai >= 0 || bi >= 0) return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
      return 0;
    });
    const allDeptDoctors = sortPinned(doctors);
    const visitedDoctors = sortPinned(doctors.filter(
      (doctor) => PINNED_DOCTOR_NAMES.includes(String(doctor.name || '').trim()) || historyDoctorNames.includes(String(doctor.name || '').trim()),
    ));
    const keyword = departmentKeyword.trim();
    /* 搜索框支持按医生姓名/工号直接找人（只按科室名过滤会搜不到自己熟悉的医生） */
    const keywordUpper = keyword.toUpperCase();
    const matchedDoctors = keyword
      ? allDeptDoctors.filter((doctor) => String(doctor.name || '').includes(keyword)
        || String(doctor.empNo || '').toUpperCase().includes(keywordUpper))
      : [];
    const groupedDepartments = new Map<string, PortalDepartment>();
    departments.forEach((dept) => {
      const rawName = String(dept.name || '').trim();
      if (!rawName) return;
      /* 按大类归口：精神科各亚专科与病区统一进「精神病学科」，心血管/呼吸/消化等统一进「内科」……
         其余没有归口规则的科室按原名保留 */
      const name = portalDeptCategory(rawName);
      if (!groupedDepartments.has(name)) groupedDepartments.set(name, { ...dept, name });
    });
    const allDepartments = Array.from(groupedDepartments.values());
    const leftDepts = keyword
      ? allDepartments.filter((dept) => dept.name.includes(keyword))
      : allDepartments;
    const currentDept = activeDept && leftDepts.some((dept) => dept.name === activeDept.name)
      ? activeDept
      : leftDepts.find((dept) => /精神/.test(dept.name)) || leftDepts[0] || null;
    /* 大类下收纳它所有的专科科室，右侧把它们的门诊合并去重后一起列出 */
    const categoryDeptNames = currentDept
      ? departments
        .map((dept) => String(dept.name || '').trim())
        .filter((name) => Boolean(name) && portalDeptCategory(name) === currentDept.name)
      : [];
    /* 右侧结构：大类下面每个专科科室是一个黑色文件夹，展开后是它的绿色门诊；
       精神科沿用精神科自己的门诊分组（精神科门诊/焦虑抑郁专科门诊…） */
    const buildClinicFolders = (): PortalClinic[] => {
      if (!currentDept) return [];
      if (/精神/.test(currentDept.name)) return PSY_CLINIC_TREE;
      const deptNames = categoryDeptNames.length ? categoryDeptNames : [currentDept.name];
      return deptNames
        .map((deptName) => {
          const children = Array.from(new Set(
            clinicTreeForDepartment(deptName)
              .flatMap((node) => [node.name, ...(node.children || [])])
              .filter(Boolean),
          ));
          return { name: deptName, children };
        })
        .filter((folder) => folder.children.length > 0);
    };
    const clinicTree = buildClinicFolders().filter((clinic) => !keyword
      || clinic.name.includes(keyword)
      || (clinic.children || []).some((child) => child.includes(keyword)));
    const openClinicDoctors = (childClinic?: string) => {
      if (!currentDept) return;
      /* 从二级门诊点进来时，抬头必须是这个二级门诊（如“焦虑抑郁专科门诊”），不能退回一级科室 */
      const pickedName = (childClinic || '').trim();
      if (pickedName) {
        setRegDept({
          id: pickedName,
          name: pickedName.endsWith('门诊') ? pickedName : `${pickedName}门诊`,
        });
      } else {
        setRegDept(currentDept);
      }
      setRegDoctor(null);
      setView('doctors');
    };
    const doctorVisible = (doctor: Doctor) => !keyword || doctor.name.includes(keyword) || (doctor.department || '').includes(keyword);
    return (
      <div className="patient-portal min-h-screen bg-[#f5f5f5] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <PhoneHeader title="科室列表" onBack={() => { setNoticeStage(0); goBack('home'); }} />
          <button type="button" onClick={() => { setClinicalIntroOpen(true); setView('clinical-trials'); }} className="flex h-[31px] w-full items-center justify-center border-b border-slate-100 bg-white text-[13px]" style={{ color: '#35c6b1' }}>
            {portalConfig.announcement || '临床试验一点击查看'}
          </button>
          <div className="bg-white px-4 pb-2.5 pt-2.5">
            <div className="flex h-[37px] items-center gap-2 bg-[#f7f7f7] px-3">
              <Search size={16} className="shrink-0 text-[#999]" />
              <input
                value={departmentKeyword}
                onChange={(event) => setDepartmentKeyword(event.target.value)}
                placeholder="搜索科室、医生"
                className="h-full w-full bg-transparent text-[13px] outline-none placeholder:text-[#bdbdbd]"
              />
            </div>
          </div>
          <div className="flex h-[calc(100vh-150px)] min-h-[420px] items-stretch overflow-hidden">
            <aside className="w-[120px] shrink-0 overflow-y-auto bg-[#f5f5f5] pb-12">
              <button
                type="button"
                onClick={() => { setDeptSideMode('history'); setDepartmentKeyword(''); }}
                className={`w-full px-3 pb-2 pt-3 text-left text-[13px] ${deptSideMode === 'history' ? 'bg-white font-medium text-[#333]' : 'font-medium text-[#333]'}`}
              >历史挂号</button>
              {leftDepts.map((dept) => {
                const selected = deptSideMode === 'dept' && currentDept?.name === dept.name;
                return (
                  <button
                    key={`${dept.id}-${dept.name}`}
                    type="button"
                    onClick={() => { setDeptSideMode('dept'); setActiveDept(dept); setExpandedClinics([]); setDepartmentKeyword(''); }}
                    className={`w-full px-3 py-[9px] text-left text-[13.5px] leading-[1.45] ${selected ? 'bg-white font-medium text-[#333]' : 'text-[#999] active:bg-white'}`}
                  >
                    {dept.name}
                  </button>
                );
              })}
              {leftDepts.length === 0 && matchedDoctors.length === 0 && <div className="px-3 py-10 text-[13px] text-[#aaa]">未找到科室</div>}
            </aside>
            <main className="min-w-0 flex-1 overflow-y-auto pb-12">
              {matchedDoctors.length > 0 && (
                <div>
                  <div className="px-4 pt-3 text-[13px]" style={{ color: '#35c6b1' }}>医生（{matchedDoctors.length}）</div>
                  {matchedDoctors.slice(0, 30).map((doctor) => (
                    <button
                      key={`matched-${doctor.id}`}
                      type="button"
                      onClick={() => { setDepartmentKeyword(''); openDoctor(doctor, 'departments'); }}
                      className="flex w-full items-center gap-2.5 border-b border-[#f0f0f0] px-4 py-2 text-left active:bg-[#fafafa]"
                    >
                      <span className="relative flex h-[46px] w-[46px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#2ea9e8] text-[15px] font-medium text-white">
                        <span>{doctor.name.slice(0, 1)}</span>
                        {doctor.avatar && <img src={doctor.avatar} alt="" className="absolute inset-0 h-full w-full object-cover object-top" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] text-[#333]">{doctor.name} <span className="text-[12px] text-[#999]">{doctor.title}</span></span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-[#999]">{normalizeDeptName(doctor.department) || '精神科门诊'}</span>
                      </span>
                      <ChevronRight size={15} className="shrink-0 text-[#bbb]" />
                    </button>
                  ))}
                </div>
              )}
              {deptSideMode === 'history' && (
                <div>
                  <div className="px-4 pt-4 text-[13px]" style={{ color: '#35c6b1' }}>挂过的医生</div>
                  {visitedDoctors.filter(doctorVisible).map((doctor) => (
                    <button
                      key={`history-${doctor.id}`}
                      type="button"
                      onClick={() => openDoctor(doctor, 'departments')}
                      className="flex w-full items-center gap-2.5 border-b border-[#f0f0f0] px-4 py-2 text-left active:bg-[#fafafa]"
                    >
                      <span className="relative flex h-[46px] w-[46px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#2ea9e8] text-[15px] font-medium text-white">
                        <span>{doctor.name.slice(0, 1)}</span>
                        {doctor.avatar && <img src={doctor.avatar} alt="" className="absolute inset-0 h-full w-full object-cover object-top" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] text-[#333]">{doctor.name}</span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-[#999]">{normalizeDeptName(doctor.department) || '精神科门诊'}</span>
                      </span>
                      <ChevronRight size={15} className="shrink-0 text-[#bbb]" />
                    </button>
                  ))}
                  <div className="px-4 pt-5 text-[13px]" style={{ color: '#35c6b1' }}>收藏的医生</div>
                  {allDoctors.filter((doctor) => favoriteDoctorIds.includes(doctor.id)).map((doctor) => (
                    <button
                      key={`favorite-${doctor.id}`}
                      type="button"
                      onClick={() => openDoctor(doctor, 'departments')}
                      className="flex w-full items-center gap-2.5 border-b border-[#f0f0f0] px-4 py-2 text-left active:bg-[#fafafa]"
                    >
                      <span className="relative flex h-[46px] w-[46px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#2ea9e8] text-[15px] font-medium text-white">
                        <span>{doctor.name.slice(0, 1)}</span>
                        {doctor.avatar && <img src={doctor.avatar} alt="" className="absolute inset-0 h-full w-full object-cover object-top" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] text-[#333]">{doctor.name}</span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-[#999]">{normalizeDeptName(doctor.department) || '精神科门诊'}</span>
                      </span>
                      <ChevronRight size={15} className="shrink-0 text-[#bbb]" />
                    </button>
                  ))}
                  {allDoctors.filter((doctor) => favoriteDoctorIds.includes(doctor.id)).length === 0 && (
                    <div className="px-4 py-8 text-center text-[12.5px] text-[#bbb]">还没有收藏医生</div>
                  )}
                </div>
              )}
              {deptSideMode === 'dept' && (<>
              {clinicTree.map((clinic) => {
                /* 有子门诊的必须作为「文件夹」：点标题只展开/收起，哪怕只有一个子门诊也不直接进挂号页；
                   只有绿色的子门诊才能进挂号页。没有子门诊的本身就是门诊，直接显示为绿色可点行。 */
                const children = (clinic.children || []).filter((item, index, list) => Boolean(item) && list.indexOf(item) === index);
                if (children.length === 0) {
                  return (
                    <button
                      key={clinic.name}
                      type="button"
                      onClick={() => openClinicDoctors(clinic.name)}
                      className="flex min-h-[48px] w-full items-center gap-2 border-b border-[#ececec] px-4 py-2 text-left text-[15px] active:bg-[#fafafa]"
                      style={{ color: '#35c6b1' }}
                    >
                      <span className="min-w-0 flex-1 leading-[1.45]">{clinic.name}</span>
                      <ChevronRight size={15} className="shrink-0 text-[#c9c9c9]" />
                    </button>
                  );
                }
                const expanded = expandedClinics.includes(clinic.name);
                return (
                  <div key={clinic.name}>
                    <button
                      type="button"
                      onClick={() => toggleClinicFolder(clinic.name)}
                      className="flex min-h-[48px] w-full items-center gap-2 border-b border-[#ececec] px-4 py-2 text-left text-[15px] text-[#333] active:bg-[#fafafa]"
                    >
                      <span className="min-w-0 flex-1 leading-[1.45]">{clinic.name}</span>
                      <ChevronDown size={15} className={`shrink-0 text-[#b8b8b8] transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                    {expanded && children.map((child) => (
                      <button
                        key={child}
                        type="button"
                        onClick={() => openClinicDoctors(child)}
                        className="flex min-h-[44px] w-full items-center gap-2 border-b border-[#f0f0f0] py-2 pl-5 pr-4 text-left text-[14.5px] active:bg-[#fafafa]"
                        style={{ color: '#35c6b1' }}
                      >
                        <span className="min-w-0 flex-1 leading-[1.45]">{child}</span>
                        <ChevronRight size={15} className="shrink-0 text-[#c9c9c9]" />
                      </button>
                    ))}
                  </div>
                );
              })}
              {clinicTree.length === 0 && <div className="px-4 py-10 text-[13px] text-[#aaa]">未找到门诊</div>}
              {keyword && (
                <>
                  <div className="px-4 pt-4 text-[13px] text-[#35c6b1]">挂过的医生</div>
                  {visitedDoctors.filter(doctorVisible).map((doctor) => (
                    <button
                      key={doctor.id}
                      type="button"
                      onClick={() => { setRegDept({ id: doctor.department || '精神科门诊', name: normalizeDeptName(doctor.department) || '精神科门诊' }); openDoctor(doctor); }}
                      className="flex w-full items-center gap-2.5 border-b border-[#f0f0f0] px-4 py-2 text-left active:bg-[#fafafa]"
                    >
                      <span className="relative flex h-[34px] w-[34px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#2ea9e8] text-[14px] font-medium text-white"><span>{doctor.name.slice(0, 1)}</span>{doctor.avatar && <img src={doctor.avatar} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] text-[#333]">{doctor.name}</span>
                        <span className="mt-0.5 block truncate text-[11.5px] text-[#999]">{normalizeDeptName(doctor.department) || '精神科门诊'}</span>
                      </span>
                      <ChevronRight size={14} className="shrink-0 text-[#bbb]" />
                    </button>
                  ))}
                </>
              )}
              </>)}
            </main>
          </div>
        </div>
        {toastNode}

        {noticeStage === 1 && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 px-4">
            <section className="w-full max-w-[400px] overflow-hidden rounded-[2px] bg-white shadow-2xl">
              <div className="max-h-[72vh] overflow-y-auto px-7 pb-5 pt-7">
                <h2 className="text-center text-[20px] font-medium text-[#333]">预约挂号须知</h2>
                <div className="mt-4 space-y-1.5 text-[13.5px] leading-[1.9] text-[#333]">{portalConfig.noticeLines.map((line, index) => (<NoticeLine key={index} text={line} />))}</div>
              </div>
              <div className="grid grid-cols-2 border-t border-slate-200">
                <button type="button" onClick={() => { setNoticeStage(0); setView('home'); }} className="py-4 text-[17px] text-[#666]">不接受</button>
                <button type="button" onClick={() => setNoticeStage(2)} className="border-l border-slate-200 py-4 text-[17px]" style={{ color: '#20c7b2' }}>知晓并接受</button>
              </div>
            </section>
          </div>
        )}

        {noticeStage === 2 && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 px-4">
            <section className="w-full max-w-[400px] overflow-hidden rounded-[2px] bg-white shadow-2xl">
              <div className="max-h-[72vh] overflow-y-auto px-6 pb-4 pt-7">
                <h2 className="text-center text-[20px] font-medium text-[#333]">免费检测告知书</h2>
                <div className="mt-4 space-y-1 text-[13.5px] leading-[1.8] text-[#333]">{portalConfig.freeTestLines.map((line, index) => (<p key={index}>{line}</p>))}</div>
              </div>
              <button type="button" onClick={() => setFreeTestChecked(!freeTestChecked)} className="flex w-full items-start gap-2.5 border-t border-slate-100 px-6 py-4 text-left">
                <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border ${freeTestChecked ? 'border-transparent' : 'border-slate-300'}`} style={{ background: freeTestChecked ? TEAL : '#fff' }}>
                  {freeTestChecked && <CheckCircle2 size={14} className="text-white" />}
                </span>
                <span className="text-[13px] leading-[1.7] text-[#555]">本人已阅读并理解上述告知内容，同意参加本次免费检测。</span>
              </button>
              <button
                type="button"
                disabled={!freeTestChecked}
                onClick={() => setNoticeStage(0)}
                className="w-full border-t border-slate-100 py-4 text-[17px] disabled:text-slate-300"
                style={{ color: freeTestChecked ? TEAL : undefined }}
              >
                确认
              </button>
            </section>
          </div>
        )}
      </div>
    );
  }

  /* 排班查询：左「科室列表」+ 右「该科室门诊列表」，点门诊才进排班时间表 */
  if (view === 'schedule-dept' || view === 'schedule-clinic') {
    const deptRows = (() => {
      const merged = new Map<string, PortalDepartment>();
      [...departments]
        .filter((dept) => String(dept.name || '').trim())
        .forEach((dept) => {
          /* 与挂号页一致：同类专科归到一个大类（内科/外科等）下面 */
          const name = portalDeptCategory(dept.name);
          if (!merged.has(name)) merged.set(name, { ...dept, name });
        });
      return Array.from(merged.values()).sort((a, b) => {
        const rank = (name: string) => (/精神/.test(name) ? 0 : /心理|心身/.test(name) ? 1 : 2);
        const diff = rank(a.name) - rank(b.name);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, 'zh-CN');
      });
    })();
    const activeDept = scheduleDept && deptRows.some((dept) => dept.name === scheduleDept)
      ? scheduleDept
      : (deptRows[0]?.name || '');
    const activeMemberDepts = departments
      .map((dept) => String(dept.name || '').trim())
      .filter((name) => Boolean(name) && portalDeptCategory(name) === activeDept);
    const clinicNodes = (activeMemberDepts.length ? activeMemberDepts : [activeDept])
      .map((name) => ({
        name,
        children: Array.from(new Set(
          clinicTreeForDepartment(name)
            .flatMap((node) => [node.name, ...(node.children || [])])
            .filter(Boolean),
        )),
      }))
      .filter((node) => node.children.length > 0);
    /* 右栏按「文件夹」分组：有子门诊的作为可折叠文件夹；平铺门诊归入同一个文件夹 */
    type ClinicFolder = { title: string; items: string[] };
    const folders: ClinicFolder[] = [];
    const hasNestedClinic = clinicNodes.some((node) => (node.children || []).length > 0);
    if (hasNestedClinic) {
      clinicNodes.forEach((node) => {
        const children = (node.children || []).filter(Boolean) as string[];
        folders.push({ title: node.name, items: children.length ? children : [node.name] });
      });
    } else if (clinicNodes.length > 0) {
      const first = String(clinicNodes[0]?.name || '');
      const title = /门诊$/.test(first) ? first : `${activeDept}门诊`;
      folders.push({ title, items: Array.from(new Set(clinicNodes.map((node) => node.name).filter(Boolean))) });
    } else if (activeDept) {
      folders.push({ title: `${activeDept}门诊`, items: [`${activeDept}门诊`] });
    }
    /* null = 还没手动操作过，默认展开第一个文件夹；一旦操作过就以数组为准，
       否则第一个文件夹折叠后又被“默认展开第一个”覆盖，表现为收不起来 */
    const folderOpen = (title: string, index: number) => (
      scheduleFolderOpen === null ? index === 0 : scheduleFolderOpen.includes(title)
    );
    const toggleFolder = (title: string) => {
      setScheduleFolderOpen((prev) => {
        const base = prev === null && folders[0] ? [folders[0].title] : (prev || []);
        return base.includes(title) ? base.filter((item) => item !== title) : [...base, title];
      });
    };
    const pickClinic = (name: string) => { setScheduleClinic(name); setView('schedule-query'); };
    return (
      <div className="patient-portal text-slate-800" style={{ height: '100dvh', overflow: 'hidden', background: '#fff' }}>
        <div className="mx-auto flex h-full max-w-[460px] flex-col bg-white">
          <PhoneHeader title="科室列表" onBack={() => goBack('home')} />
          <div className="flex min-h-0 flex-1">
            <div
              className="shrink-0 overflow-y-auto overscroll-contain"
              style={{ width: 118, background: '#f2f2f4', WebkitOverflowScrolling: 'touch' }}
            >
              {deptRows.map((dept) => {
                const active = dept.name === activeDept;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => { setScheduleDept(dept.name); setScheduleClinic(''); setScheduleFolderOpen([]); }}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '17px 10px',
                      textAlign: 'left',
                      fontSize: 15.5,
                      lineHeight: 1.45,
                      background: active ? '#ffffff' : 'transparent',
                      color: active ? '#1a1a1a' : '#5b6066',
                    }}
                  >
                    {dept.name}
                  </button>
                );
              })}
              {deptRows.length === 0 && <div className="px-3 py-10 text-center text-[12px] text-[#aaa]">暂无科室</div>}
            </div>
            <div
              className="min-w-0 flex-1 overflow-y-auto overscroll-contain bg-white"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {folders.map((folder, index) => {
                const open = folderOpen(folder.title, index);
                return (
                  <div key={folder.title}>
                    <button
                      type="button"
                      onClick={() => toggleFolder(folder.title)}
                      className="flex w-full items-center gap-2"
                      style={{ padding: '16px 14px', borderBottom: '1px solid #eeeeee', textAlign: 'left', background: '#fff' }}
                    >
                      <span className="min-w-0 flex-1 truncate" style={{ fontSize: 15.5, lineHeight: 1.45, color: '#222' }}>
                        {folder.title}
                      </span>
                      <ChevronDown
                        size={16}
                        className="shrink-0"
                        style={{ color: '#c9c9c9', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .18s ease' }}
                      />
                    </button>
                    {open && folder.items.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => pickClinic(name)}
                        className="flex w-full items-center justify-between active:bg-[#fafafa]"
                        style={{ padding: '16px 14px 16px 34px', borderBottom: '1px solid #f0f0f0', textAlign: 'left' }}
                      >
                        <span className="min-w-0 flex-1" style={{ fontSize: 15.5, lineHeight: 1.45, color: '#37a37c' }}>{name}</span>
                        <ChevronRight size={15} className="shrink-0" style={{ color: '#c9c9c9' }} />
                      </button>
                    ))}
                  </div>
                );
              })}
              {folders.length === 0 && <div className="py-16 text-center text-[13px] text-[#aaa]">暂未查询到门诊信息</div>}
            </div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  /* 排班查询：按科室 + 日期看当日出诊医生与上/下午余号，点医生再进挂号详情 */
  if (view === 'schedule-query') {
    /* 湘雅二院版「门诊排班」：左日期列 + 上午/下午 + 医生姓名·职称 的表格版式 */
    const PINNED_SCHEDULE_NAMES = ['乐可', '奶蛙', '黄昕柔', '小乖'];
    /* 先按所选科室/门诊过滤，科室下没维护医生时退回全部医生，避免空页面 */
    const deptDoctors = doctors.filter((doctor) => doctorInPortalDept(doctor, scheduleDept));
    const scopeDoctors = deptDoctors.length ? deptDoctors : doctors;
    const pinnedDoctors = scopeDoctors.filter((doctor) => PINNED_SCHEDULE_NAMES.includes(String(doctor.name || '').trim()));
    /* 置顶医生排前面，其余医生全部跟上，避免排班只出现三位医生 */
    const restDoctors = scopeDoctors.filter((doctor) => !PINNED_SCHEDULE_NAMES.includes(String(doctor.name || '').trim()));
    const mergedPool = [...pinnedDoctors, ...restDoctors];
    const pool = mergedPool.length ? mergedPool : scopeDoctors.slice(0, 3);
    const weekMap = ['日', '一', '二', '三', '四', '五', '六'];
    const dayList = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return { key: `${date.getFullYear()}-${mm}-${dd}`, week: `星期${weekMap[date.getDay()]}`, date: `${date.getFullYear()}-${mm}-${dd}` };
    });
    const pickDoctor = (index: number) => (pool.length ? pool[index % pool.length] : null);
    const loading = Boolean(scheduleQueryLoading || doctorsLoading);
    const doctorCell = (doctor: { name?: string; title?: string } | null) => (
      <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-[10px]" style={{ borderBottom: '1px solid #f0f0f0' }}>
        <span className="shrink-0" style={{ fontSize: 15.5, color: '#222' }}>{String(doctor?.name || '—')}</span>
        <span className="min-w-0 flex-1 truncate" style={{ fontSize: 15, color: '#222' }}>{String(doctor?.title || '')}</span>
      </div>
    );
    return (
      <div className="patient-portal min-h-screen bg-[#f5f5f5] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f5f5] pb-10">
          <div className="sticky top-0 z-20 flex items-center bg-white" style={{ height: 46 }}>
            <button type="button" onClick={() => setView('schedule-dept')} className="flex items-center justify-center" style={{ width: 44, height: 44, color: '#222' }}>
              <ArrowLeft size={21} strokeWidth={1.8} />
            </button>
            <div className="flex-1 text-center" style={{ fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>科室列表</div>
            <div style={{ width: 44 }} />
          </div>
          <div className="border-b border-[#ececec] bg-white px-4 py-2 text-[12.5px] text-[#8a8f95]">{[scheduleDept, scheduleClinic].filter(Boolean).join(' · ')}</div>
          <div style={{ height: 8, background: '#f5f5f5' }} />
          <div className="bg-white">
            {pool.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative flex h-[120px] w-[150px] items-center justify-center">
                  <span className="absolute left-2 top-4 h-[54px] w-[54px] rounded-full" style={{ background: '#f1f3f5' }} />
                  <span className="absolute right-3 top-2 h-[34px] w-[34px] rounded-full" style={{ background: '#eef1f3' }} />
                  <img src={addCardMascot} alt="" className="relative z-10 h-[96px] w-[96px] object-contain" />
                </div>
                <div className="mt-5" style={{ fontSize: 15, color: '#8a8a8a' }}>暂无排班</div>
              </div>
            ) : (
              dayList.map((day, dayIndex) => (
                <div key={day.key} className="flex" style={{ borderBottom: '1px solid #ededed' }}>
                  <div className="flex shrink-0 flex-col items-center justify-center px-2" style={{ width: 96, borderRight: '1px solid #ededed', minHeight: 96 }}>
                    <div style={{ fontSize: 15.5, color: '#222' }}>{day.week}</div>
                    <div className="mt-1" style={{ fontSize: 15, color: '#222' }}>{day.date}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex" style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <div className="flex shrink-0 items-center justify-center" style={{ width: 56, borderRight: '1px solid #ededed' }}>
                        <span style={{ fontSize: 15, color: '#222' }}>上午</span>
                      </div>
                      {doctorCell(pickDoctor(dayIndex * 2))}
                    </div>
                    <div className="flex">
                      <div className="flex shrink-0 items-center justify-center" style={{ width: 56, borderRight: '1px solid #ededed' }}>
                        <span style={{ fontSize: 15, color: '#222' }}>下午</span>
                      </div>
                      {doctorCell(pickDoctor(dayIndex * 2 + 1))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        {loading && (
          <div className="fixed inset-0 z-40 flex items-center justify-center">
            <div className="flex flex-col items-center justify-center" style={{ width: 108, height: 108, borderRadius: 10, background: 'rgba(60,60,60,0.88)' }}>
              <Loader2 size={26} className="animate-spin text-white" />
              <div className="mt-3" style={{ fontSize: 15, color: '#fff' }}>加载中</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'doctors') {
    /* 号源状态：按医生真实排班占用来判定，不再写死「有/无」 */
    const dayHasQuota = (day: Date): boolean => {
      const key = dateKey(day);
      return doctors.some((doctor) => {
        const used = doctorRegs.filter((item) => (
          String(item.doctor || '') === String(doctor.name || '')
          && String(item.appointmentDate || '').startsWith(key)
          && !/退|取消/.test(String(item.status || ''))
        )).length;
        return PORTAL_SLOT_CAPACITY * (PORTAL_SLOT_MORNING.length + PORTAL_SLOT_AFTERNOON.length) - used > 0;
      });
    };
    const visibleDays = dateStripOpen ? days : days.slice(0, 6);
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <style>{`
@keyframes portal-marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
.portal-marquee { display: inline-block; white-space: nowrap; animation: portal-marquee 12s linear infinite; will-change: transform; }
`}</style>
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-20">
          <PhoneHeader title={regDept?.name ? `${regDept.name}门诊`.replace(/门诊门诊/g, '门诊') : '选择医生'} onBack={() => goBack('departments')} />
          <div className="flex h-[30px] items-center overflow-hidden border-b border-[#efefef] bg-white text-[14px]" style={{ color: '#e08a1e' }}>
            <span className="portal-marquee">请通过医院正规渠道挂号！</span>
          </div>
          <div className="bg-white px-1 pb-1.5 pt-2">
            <div className="flex items-start gap-1">
              <div className={dateStripOpen ? 'grid flex-1 grid-cols-4 gap-y-1' : 'flex flex-1 items-start justify-between'}>
                {visibleDays.map((day) => {
                  const key = dateKey(day);
                  const active = key === selectedDate;
                  const has = dayHasQuota(day);
                  return (
                    <button key={key} type="button" onClick={() => setSelectedDate(key)} className="flex w-[52px] flex-col items-center pt-0.5">
                      <span className="text-[12.5px] leading-[18px] text-[#7a7a7a]">{weekdayLabel(day)}</span>
                      {active ? (
                        <span className="mt-[2px] flex h-[40px] w-[40px] flex-col items-center justify-center rounded-full leading-none" style={{ background: '#3ecfc4' }}>
                          <span className="text-[16px] font-medium leading-[17px] text-white">{day.getDate()}</span>
                          <span className="mt-[2px] text-[9px] leading-[10px] text-white">{has ? '有' : '无'}</span>
                        </span>
                      ) : (
                        <span className="mt-[2px] flex h-[40px] flex-col items-center justify-center leading-none">
                          <span className="text-[17px] leading-[18px]" style={{ color: has ? '#3ecfc4' : '#c4c4c4' }}>{day.getDate()}</span>
                          <span className="mt-[3px] text-[10.5px] leading-[11px]" style={{ color: has ? '#8fd5cd' : '#c4c4c4' }}>{has ? '有' : '无'}</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {!dateStripOpen && (
                <button type="button" onClick={() => setDateStripOpen(true)} className="mt-[30px] flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full" style={{ background: '#9fe0d8' }}>
                  <ChevronDown size={13} className="text-white" />
                </button>
              )}
            </div>
            {dateStripOpen && (
              <div className="mt-1 flex justify-center">
                <button type="button" onClick={() => setDateStripOpen(false)} className="flex h-[20px] w-[28px] items-center justify-center rounded-full" style={{ background: '#9fe0d8' }}>
                  <ChevronUp size={12} className="text-white" />
                </button>
              </div>
            )}
          </div>
          <div className="mt-2 bg-white">
            {doctorsLoading ? (
              <div className="flex items-center justify-center gap-2 py-14 text-[13px] text-slate-400">
                <Loader2 size={16} className="animate-spin" /> 正在加载医生…
              </div>
            ) : doctors.length === 0 ? (
              <div className="py-16 text-center text-[13px] text-slate-400">该科室暂未排班</div>
            ) : (
              doctors.map((doctor) => {
                const morning = remainingByPeriod(doctor.name, PORTAL_SLOT_MORNING);
                const afternoon = remainingByPeriod(doctor.name, PORTAL_SLOT_AFTERNOON);
                const fee = registrationFee(doctor);
                const fullDay = morning === 0 && afternoon === 0;
                return (
                  <button
                    key={doctor.id}
                    type="button"
                    onClick={() => openDoctor(doctor)}
                    className="relative flex w-full items-start gap-3 border-b border-[#f0f0f0] px-3 py-3 text-left active:bg-slate-50"
                  >
                    <span className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] bg-gradient-to-br from-[#8fd7d0] to-[#48b8ad] text-[22px] font-semibold text-white">
                      <span>{doctor.name.slice(0, 1)}</span>
                      {doctor.avatar && (
                        <img
                          src={doctor.avatar}
                          alt={doctor.name}
                          className="absolute inset-0 h-full w-full object-cover"
                          onError={(event) => { event.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </span>
                    <span className={`min-w-0 flex-1 ${fullDay ? 'pr-[152px]' : 'pr-[118px]'}`}>
                      <span className="block text-[20px] leading-[25px] text-[#333]">{doctor.name}</span>
                      <span className="mt-[2px] block text-[15px] leading-[19px] text-[#8c8c8c]">{doctor.title}</span>
                      <span className="mt-[2px] block truncate text-[13px] leading-[18px] text-[#b8b8b8]">
                        {doctor.specialty || '精神心理疾病诊治、心理咨询、精神康复'}
                      </span>
                    </span>
                    {fullDay ? (
                      <span className="absolute right-3 top-[44px] flex items-center gap-2">
                        <span className="rounded-[3px] px-2 py-[3px] text-[13px] leading-none text-[#999]" style={{ background: '#ededed' }}>已满诊</span>
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(event) => { event.stopPropagation(); setToast('已提交排队申请，有号源释放将优先通知您'); }}
                          className="rounded-[3px] px-2 py-[3px] text-[13px] leading-none text-white"
                          style={{ background: '#3ecfc4' }}
                        >申请排队</span>
                      </span>
                    ) : (
                      <span className="absolute right-3 top-3 flex items-center gap-2">
                        <span className="flex flex-col items-end leading-[19px]">
                          {morning > 0 ? (
                            <span className="text-[13.5px] text-[#666]">上午剩:<span className="text-[16px] font-medium" style={{ color: '#f5a623' }}>{morning}</span></span>
                          ) : (
                            <span className="text-[13.5px] text-[#bbb]">上午约满</span>
                          )}
                          {afternoon > 0 && (
                            <span className="mt-[3px] text-[13.5px] text-[#666]">下午剩:<span className="text-[16px] font-medium" style={{ color: '#f5a623' }}>{afternoon}</span></span>
                          )}
                        </span>
                        <span className="flex h-[22px] min-w-[40px] items-center justify-center rounded-[4px] px-[6px] text-[13px] leading-none text-white" style={{ background: '#f5a623' }}>¥{fee}</span>
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
        {toastNode}
        <SwitchPatientSheet
          open={pickerOpen}
          patients={patient ? [patient] : []}
          loading={patientsLoading}
          currentId={patient?.id}
          onSelect={selectPatient}
          onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
        />
      </div>
    );
  }

  /* 院领导介绍：先选高层/中层，再点进去看该层有哪些领导，最后进个人介绍页 */
  if (view === 'leader-layers') {
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <PhoneHeader title="院领导介绍" onBack={() => goBack('hospital')} />
          <div>
            {LEADERSHIP_LAYERS.map((layer) => (
              <button
                key={layer.key}
                type="button"
                onClick={() => { setLeaderLayerKey(layer.key); setView('leader-list'); }}
                className="flex min-h-[52px] w-full items-center justify-between gap-3 border-b border-[#ececec] px-4 py-3 text-left active:bg-[#fafafa]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] leading-[1.45] text-[#222]">{layer.name}</span>
                  <span className="mt-1 block text-[12px] leading-[1.5] text-[#999]">{layer.desc}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-[12px] text-[#aaa]">
                  {layer.members.length} 人
                  <ChevronRight size={15} className="text-[#c9c9c9]" />
                </span>
              </button>
            ))}
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'leader-list') {
    const layer = LEADERSHIP_LAYERS.find((item) => item.key === leaderLayerKey) || LEADERSHIP_LAYERS[0];
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-10">
          <PhoneHeader title={layer.name} onBack={() => goBack('leader-layers')} />
          <div className="flex w-full items-center justify-center gap-0.5 border-b border-[#ececec] bg-white py-3 text-[14px]">
            <span className="font-semibold text-[#222]">{layer.name}</span>
            <span className="text-[#555]">共有</span>
            <span className="text-[17px] font-bold text-[#d9363e]">{layer.members.length}</span>
            <span className="text-[#555]">名领导</span>
          </div>
          {layer.members.map((member) => {
            const doctor = allDoctors.find((item) => item.name === member.name);
            const avatar = resolveDoctorAvatar(member.name, doctor?.avatar, member.dept, doctor?.id);
            return (
              <button
                key={member.name}
                type="button"
                onClick={() => { setLeaderName(member.name); setView('leader-detail'); }}
                className="flex w-full items-start gap-3 border-b border-[#ececec] px-4 py-3.5 text-left active:bg-[#fafafa]"
              >
                <span className="relative flex h-[74px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-[#e8f1f2] text-[22px] font-semibold text-[#2aa896]">
                  <span>{member.name.slice(0, 1)}</span>
                  {avatar && (
                    <img src={avatar} alt={member.name} className="absolute inset-0 h-full w-full object-cover object-top" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                  )}
                </span>
                <span className="min-w-0 flex-1 pt-0.5">
                  <span className="block text-[16px] font-medium leading-[1.5] text-[#222]">{member.name}</span>
                  <span className="mt-1 block text-[13px] leading-[1.5] text-[#555]">{member.role}</span>
                  <span className="mt-1 block text-[12px] text-[#999]">{member.dept}　{member.title}</span>
                </span>
                <ChevronRight size={15} className="mt-6 shrink-0 text-[#c9c9c9]" />
              </button>
            );
          })}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'leader-detail') {
    const layer = LEADERSHIP_LAYERS.find((item) => item.key === leaderLayerKey) || LEADERSHIP_LAYERS[0];
    const record = layer.members.find((member) => member.name === leaderName);
    if (!record) return null;
    const doctor = allDoctors.find((item) => item.name === record.name);
    const introParagraphs = (record.intro || doctor?.bio || '').split(/\n+/).filter(Boolean);
    const specialtyText = record.specialty || doctor?.specialty;
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-10">
          <PhoneHeader title="院领导介绍" onBack={() => goBack('leader-list')} greenLine={false} />
          <div className="relative overflow-hidden px-4 pb-5 pt-4 text-white" style={{ background: 'linear-gradient(150deg, #45cec0 0%, #33b8a7 100%)' }}>
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[118px] bg-no-repeat" style={{ backgroundImage: `url(${doctorBannerPattern})`, backgroundSize: '100% 100%' }} />
            <div className="flex items-center gap-4">
              <span className="relative flex h-[92px] w-[70px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] border-2 border-white bg-white text-[26px] font-semibold text-[#2aa896]">
                <span>{record.name.slice(0, 1)}</span>
                {resolveDoctorAvatar(record.name, doctor?.avatar, record.dept, doctor?.id) && (
                  <img src={resolveDoctorAvatar(record.name, doctor?.avatar, record.dept, doctor?.id)} alt={record.name} className="absolute inset-0 h-full w-full object-cover object-top" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[22px] font-semibold leading-tight text-white">{record.name}</div>
                <div className="mt-2 text-[14px] leading-[1.4] text-white">{record.role}</div>
                <div className="mt-1 text-[13px] leading-[1.4] text-white/95">{record.dept}　{record.title}</div>
              </div>
            </div>
          </div>
          <section className="bg-white px-4 pb-6 pt-4">
            <h2 className="text-[16px] font-bold leading-[1.6] text-[#222]">分工</h2>
            <p className="mt-2.5 text-[13.5px] leading-[1.85] text-[#555]">{record.duty}</p>
            {specialtyText && (
              <>
                <div className="my-4 h-px w-full bg-[#ededed]" />
                <h2 className="text-[16px] font-bold leading-[1.6] text-[#222]">擅长</h2>
                <p className="mt-2.5 text-[13.5px] leading-[1.85] text-[#555]">{specialtyText}</p>
              </>
            )}
            <div className="my-4 h-px w-full bg-[#ededed]" />
            <h2 className="text-[16px] font-bold leading-[1.6] text-[#222]">详细介绍</h2>
            <div className="mt-2.5 space-y-3 text-[13.5px] leading-[1.85] text-[#555]">
              {introParagraphs.length > 0
                ? introParagraphs.map((paragraph, index) => (<p key={index}>{paragraph}</p>))
                : (
                  <p>
                    {`${record.name}，${record.title}，现任${record.role}，负责${record.dept}相关工作。${record.duty}。`}
                  </p>
                )}
            </div>
          </section>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'dept-intro') {
    const doctorDeptNames = new Set(allDoctors.map((doctor) => portalWardKey(doctor.department)).filter(Boolean));
    /* 精神科亚专科（精神分裂症科/精神康复科/精神围产期科/精神心理科/精神药理学/心理咨询科）
       都归属精神病学科，入口统一合并为「精神病学科」一条 */
    const mergedDepartments: PortalDepartment[] = [];
    const mergedKeys = new Set<string>();
    const orderedDepartments = [
      ...departments.filter((dept) => dept.name.trim() === '精神病学科'),
      ...departments.filter((dept) => dept.name.trim() !== '精神病学科'),
    ];
    for (const dept of orderedDepartments) {
      const displayName = mergePortalDeptName(dept.name);
      const key = portalWardKey(displayName);
      if (!key || mergedKeys.has(key)) continue;
      mergedKeys.add(key);
      mergedDepartments.push(displayName === dept.name ? dept : { ...dept, name: displayName });
    }
    const introList = mergedDepartments
      .filter((dept) => {
        if (deptListMode !== 'doctor') return true;
        /* 精神病学科是汇总条目，医师挂在各病区下，必须常驻显示 */
        if (dept.name === '精神病学科') return true;
        return doctorDeptNames.has(portalWardKey(dept.name));
      })
      .sort((a, b) => {
      const rank = (name: string) => (/精神/.test(name) ? 0 : /心理|心身/.test(name) ? 1 : 2);
      const diff = rank(a.name) - rank(b.name);
      return diff !== 0 ? diff : a.name.localeCompare(b.name, 'zh-CN');
    });
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <PhoneHeader title="科室列表" onBack={() => goBack('hospital')} />
          <div>
            {introList.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => {
                  if (deptListMode === 'doctor') {
                    setDoctorFilterDept(dept.name);
                    setView('doctor-intro');
                  } else {
                    setIntroDept(dept);
                    setView('dept-info');
                  }
                }}
                className="flex min-h-[46px] w-full items-center justify-between gap-3 border-b border-[#ececec] px-4 py-2.5 text-left active:bg-[#fafafa]"
              >
                <span className="min-w-0 flex-1 text-[16px] leading-[1.45] text-[#222]">{dept.name}</span>
                <ChevronRight size={15} className="shrink-0 text-[#c9c9c9]" />
              </button>
            ))}
            {introList.length === 0 && <div className="py-16 text-center text-[13px] text-[#aaa]">暂未查询到科室信息</div>}
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'dept-info' && introDept) {
    const deptName = introDept.name;
    const deptDoctorsCount = allDoctors.filter((doctor) => doctorInPortalDept(doctor, deptName)).length;
    const clinics = clinicTreeForDepartment(deptName).flatMap((clinic) => [clinic.name, ...(clinic.children || [])]);
    const location = DEPT_MAP_BUILDINGS
      .map((building) => {
        const floor = building.floors.find((item) => item.depts.some((name) => deptName.includes(name) || name.includes(deptName)));
        return floor ? `${building.name} ${floor.floor}` : '';
      })
      .find(Boolean) || '门诊楼';
    const isPsych = /精神|心理|心身/.test(deptName);
    const summary = introDept.description && introDept.description !== deptName
      ? introDept.description
      : isPsych
        ? `${deptName}是${HOSPITAL_NAME}重点建设的临床专科，承担精神心理疾病的门诊诊疗、住院治疗、康复训练与随访管理工作，坚持生物-心理-社会的综合诊疗模式。`
        : `${deptName}是${HOSPITAL_NAME}设置的临床科室，承担本专业常见病、多发病及疑难病例的门诊与住院诊疗工作，为患者提供规范化、个体化的全病程管理。`;
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-10">
          <PhoneHeader title="科室信息" onBack={() => goBack('dept-intro')} />
          <div className="border-b border-[#ececec] px-4 py-3 text-center text-[16px] font-semibold text-[#222]">{deptName}</div>
          <div className="border-b border-[#ececec] px-5 py-3.5">
            <div className="flex gap-4 py-1 text-[13.5px] leading-[1.7]">
              <span className="w-[68px] shrink-0 text-[#8a8f95]">科室地址</span>
              <span className="min-w-0 flex-1 text-[#333]">{HOSPITAL_ADDRESS}（{location}）</span>
            </div>
            <div className="mt-1 flex gap-4 py-1 text-[13.5px] leading-[1.7]">
              <span className="w-[68px] shrink-0 text-[#8a8f95]">科室电话</span>
              <span className="min-w-0 flex-1 text-[#333]">0735-0000000</span>
            </div>
          </div>
          <div className="px-4 pb-8 pt-4 text-[14px] leading-[1.95] text-[#333]">
            <h3 className="mb-2 text-[15px] font-bold text-[#222]">一、科室简介</h3>
            <p className="mb-5">{summary}</p>
            <h3 className="mb-2 text-[15px] font-bold text-[#222]">二、诊疗范围</h3>
            <p className="mb-5">{clinics.length > 0 ? clinics.join('、') : '本专业常见病、多发病的门诊诊治，疑难病例会诊与双向转诊，慢性病长期随访与健康管理。'}</p>
            <h3 className="mb-2 text-[15px] font-bold text-[#222]">三、人才梯队</h3>
            <p className="mb-5">
              {deptDoctorsCount > 0
                ? `科室现有在岗医师 ${deptDoctorsCount} 名，涵盖主任医师、副主任医师、主治医师及住院医师等不同职称层次，形成结构合理的人才梯队。`
                : '科室医师团队以门诊排班为准，可通过“医生介绍”查看在岗医师的职称与擅长方向。'}
            </p>
            <h3 className="mb-2 text-[15px] font-bold text-[#222]">四、学科特色</h3>
            <p>
              科室注重多学科协作与全病程管理，常规开展规范评估、个体化治疗、心理康复和出院后随访；同时承担临床教学、科研与心理健康促进工作，持续提升诊疗质量与服务体验。
            </p>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'dept-map') {
    const building = DEPT_MAP_BUILDINGS.find((item) => item.name === deptMapBuilding) || DEPT_MAP_BUILDINGS[0];
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <PhoneHeader title="科室分布" onBack={() => goBack('hospital')} />
          <div className="sticky top-[56px] z-20 bg-[#f1f2f4] px-2 pb-2 pt-2">
            <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {DEPT_MAP_BUILDINGS.map((item) => {
                const active = item.name === building.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setDeptMapBuilding(item.name)}
                    className={`relative shrink-0 whitespace-nowrap px-3 py-2 text-[13px] ${active ? 'bg-white font-medium text-[#2aa896]' : 'text-[#666]'}`}
                  >
                    {active && <span className="absolute left-0 right-0 top-0 h-[2px] bg-[#2aa896]" />}
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="bg-white">
            {building.floors.map((floor) => (
              <div key={floor.floor} className="flex min-h-[54px] border-b border-[#ececec]">
                <div className="flex w-[68px] shrink-0 items-start justify-center pt-4 text-[15px] font-medium text-[#333]">{floor.floor}</div>
                <div className="min-w-0 flex-1 border-l border-[#ececec] px-4 py-3.5 text-[13px] leading-[1.75] text-[#666]">
                  {floor.depts.length > 0 ? floor.depts.join('、') : '暂无科室'}
                </div>
              </div>
            ))}
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'doctor-intro-detail' && introDoctor) {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-10">
          <PhoneHeader title="医生主页" onBack={() => goBack('doctor-intro')} greenLine={false} />
          <div className="relative overflow-hidden px-4 pb-5 pt-4 text-white" style={{ background: 'linear-gradient(150deg, #45cec0 0%, #33b8a7 100%)' }}>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 w-[118px] bg-no-repeat"
              style={{ backgroundImage: `url(${doctorBannerPattern})`, backgroundSize: '100% 100%' }}
            />
            <div className="flex items-center gap-4">
              <span className="relative flex h-[92px] w-[70px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] border-2 border-white bg-white text-[26px] font-semibold text-[#2aa896]">
                <span>{introDoctor.name.slice(0, 1)}</span>
                {introDoctor.avatar && (
                  <img
                    src={introDoctor.avatar}
                    alt={introDoctor.name}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                    onError={(event) => { event.currentTarget.style.display = 'none'; }}
                  />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[22px] font-semibold leading-tight text-white">{introDoctor.name}</div>
                <div className="mt-2 text-[14px] leading-[1.4] text-white">{portalDeptLabel(introDoctor.department) || '临床科室'}</div>
                <div className="mt-1 text-[14px] leading-[1.4] text-white">{introDoctor.title}</div>
              </div>
            </div>
          </div>
          <section className="bg-white px-4 pb-6 pt-4">
            <h2 className="text-[16px] font-bold leading-[1.6] text-[#222]">擅长</h2>
            <p className="mt-2.5 text-[13.5px] leading-[1.85] text-[#555]">
              {introDoctor.specialty || '精神心理疾病诊治、心理咨询与精神康复。'}
            </p>
            <div className="my-4 h-px w-full bg-[#ededed]" />
            <h2 className="text-[16px] font-bold leading-[1.6] text-[#222]">详细介绍</h2>
            <div className="mt-2.5 space-y-3 text-[13.5px] leading-[1.85] text-[#555]">
              {(introDoctor.bio || '').split(/\n+/).filter(Boolean).length > 0
                ? (introDoctor.bio as string).split(/\n+/).filter(Boolean).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))
                : (
                  <p>
                    {`${introDoctor.name}，${introDoctor.title}，长期从事${portalDeptLabel(introDoctor.department) || '临床'}临床诊疗与教学工作，擅长${introDoctor.specialty || '精神心理疾病的诊治、心理咨询与康复指导'}，注重规范化诊疗与个体化治疗方案相结合。`}
                  </p>
                )}
            </div>
          </section>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'doctor-intro') {
    const introDoctors = doctorFilterDept
      ? allDoctors.filter((doctor) => doctorInPortalDept(doctor, doctorFilterDept))
      : allDoctors;
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-10">
          <PhoneHeader title="医生列表" onBack={() => goBack('dept-intro')} />
          <div className="flex w-full items-center justify-center gap-0.5 border-b border-[#ececec] bg-white py-3 text-[14px]">
            <span className="font-semibold text-[#222]">{doctorFilterDept || '全院'}</span>
            <span className="text-[#555]">共有</span>
            <span className="text-[17px] font-bold text-[#d9363e]">{introDoctors.length}</span>
            <span className="text-[#555]">名医生</span>
          </div>
          {allDoctorsLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-slate-400">
              <Loader2 size={16} className="animate-spin" /> 正在加载医生…
            </div>
          ) : introDoctors.length === 0 ? (
            <div className="py-16 text-center text-[13px] text-slate-400">暂无可展示的医生</div>
          ) : (
            introDoctors.map((doctor) => (
              <button
                key={doctor.id}
                type="button"
                onClick={() => openDoctor(doctor, 'doctor-intro')}
                className="flex w-full items-start gap-3 border-b border-[#ececec] px-4 py-3.5 text-left active:bg-[#fafafa]"
              >
                <span className="relative flex h-[74px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-[#e8f1f2] text-[22px] font-semibold text-[#2aa896]">
                  <span>{doctor.name.slice(0, 1)}</span>
                  {doctor.avatar && (
                    <img
                      src={doctor.avatar}
                      alt={doctor.name}
                      className="absolute inset-0 h-full w-full object-cover object-top"
                      onError={(event) => { event.currentTarget.style.display = 'none'; }}
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1 pt-0.5">
                  <span className="block text-[16px] font-medium leading-[1.5] text-[#222]">{doctor.name}</span>
                  <span className="mt-0.5 block text-[13px] text-[#555]">{doctor.title}</span>
                  <span className="mt-1 block truncate text-[12px] text-[#999]">
                    {doctor.specialty || '精神心理疾病诊治、心理咨询、精神康复'}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'doctor' && regDoctor) {
    const fee = registrationFee(regDoctor);
    const introText = (regDoctor.bio || '').trim();
    const periodSlots = slots.filter((slot) => slot.remaining > 0 && !slot.bookedByMe);
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-10">
          <PhoneHeader title="医生主页" onBack={() => goBack(doctorBackView)} />
          <div className="relative px-3 pb-3 pt-4 text-white" style={{ background: 'linear-gradient(160deg, #4ccfbe 0%, #3cc5b4 100%)' }}>
            <div className="flex items-start gap-3">
              <span className="relative flex h-[60px] w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-[#2ea9e8] text-[26px] font-medium text-white">
                <span>{regDoctor.name.slice(0, 1)}</span>
                {regDoctor.avatar && <img src={regDoctor.avatar} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
              </span>
              <div className="min-w-0 flex-1 pr-[104px]">
                <div className="text-[17px] font-medium leading-[1.15] text-white">{regDoctor.name}</div>
                <div className="mt-1 text-[12px] leading-[1.45] text-white/95">
                  {(regDoctor.departments && regDoctor.departments.length > 1
                    ? regDoctor.departments.map((deptName) => normalizeDeptName(deptName) || deptName).join('、')
                    : normalizeDeptName(regDoctor.department)) || regDept?.name || '精神科门诊'}/{regDoctor.title}{regDoctor.role ? `（${regDoctor.role}）` : ''}(双通道医师)
                </div>
                <div className="mt-1 text-[12px] text-white/95">医保状态：正常</div>
              </div>
            </div>
            <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
              <button type="button" onClick={() => setScheduleOpen(true)} className="flex h-[28px] w-[28px] items-center justify-center rounded-full border border-white/75 text-white" aria-label="医生排班"><CalendarDays size={20} /></button>
              <button type="button" onClick={() => toggleFavoriteDoctor(regDoctor)} className="flex h-[28px] w-[28px] items-center justify-center rounded-full border border-white/75 text-white" aria-label={favoriteDoctorIds.includes(regDoctor.id) ? '取消收藏医生' : '收藏医生'}><Star size={20} fill={favoriteDoctorIds.includes(regDoctor.id) ? '#fff' : 'none'} /></button>
              <button type="button" onClick={() => void shareDoctor(regDoctor)} className="flex h-[28px] w-[28px] items-center justify-center rounded-full border border-white/75 text-white" aria-label="分享医生"><Share2 size={20} /></button>
            </div>
            <div className="mt-2 text-[12px] leading-[1.55] text-white/95">
              擅长:{regDoctor.specialty || '肝硬化、乙肝丙肝、酒精肝及脂肪肝的诊治'}
            </div>
          </div>

          <div className="grid grid-cols-2 border-b border-[#ededed] bg-white text-center text-[15px]">
            <button
              type="button"
              onClick={() => setDoctorTab('booking')}
              className="relative py-3"
              style={{ color: doctorTab === 'booking' ? TEAL : '#333' }}
            >
              挂号
              {doctorTab === 'booking' && <span className="absolute bottom-0 left-1/2 h-[3px] w-[46px] -translate-x-1/2" style={{ background: TEAL }} />}
            </button>
            <button
              type="button"
              onClick={() => setDoctorTab('intro')}
              className="relative py-3"
              style={{ color: doctorTab === 'intro' ? TEAL : '#333' }}
            >
              介绍
              {doctorTab === 'intro' && <span className="absolute bottom-0 left-1/2 h-[3px] w-[46px] -translate-x-1/2" style={{ background: TEAL }} />}
            </button>
          </div>

          {doctorTab === 'booking' ? (
            <section className="bg-white">
              <div className="flex items-center gap-1 border-b border-[#ededed] px-2 py-2">
                {days.map((day) => {
                  const key = dateKey(day);
                  const active = key === selectedDate;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDate(key)}
                      className="flex flex-1 flex-col items-center rounded-md py-1.5"
                      style={{ background: active ? TEAL : 'transparent', color: active ? '#fff' : '#333' }}
                    >
                      <span className="text-[10px] opacity-80">{weekdayLabel(day).replace('周', '')}</span>
                      <span className="mt-0.5 text-[13px] font-medium">{day.getDate()}</span>
                    </button>
                  );
                })}
              </div>
              {periodSlots.length > 0 ? periodSlots.map((slot) => {
                const [period, range] = slot.label.split(' ');
                const [start, end] = (range || '').split('-');
                const text = `${period}${start}:00~${end}:00`;
                return (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={async () => {
                      /* 点挂号先查永久拒诊：命中直接弹窗，连挂号确认页都不进 */
                      if (await blockIfPortalRestricted('registration', {
                        patientName: patient?.name || '',
                        patientNo: patient?.patientNo || '',
                      })) return;
                      setSelectedSlot(slot.label);
                      setBookingOpen(true);
                    }}
                    className="flex h-[42px] w-full items-center justify-between border-b border-[#ededed] px-4 text-left active:bg-[#fafafa]"
                  >
                    <span className="text-[14px] text-[#222]">{text}</span>
                    <span className="flex items-center gap-2 text-[14px] text-[#f0a24a]">
                      ¥ {fee.toFixed(2)} <ChevronRight size={14} className="text-[#c9c9c9]" />
                    </span>
                  </button>
                );
              }) : (
                <div className="flex h-[120px] flex-col items-center justify-center gap-2 text-[13px] text-[#999]">
                  <span>当日号源已约满</span>
                  <span className="text-[12px] text-[#bbb]">请切换到其他日期，或到院现场排队</span>
                </div>
              )}
            </section>
          ) : (
            <section className="bg-white px-4 pb-16">
              <h2 className="pt-5 text-[14px] text-[#333]">擅长</h2>
              <p className="mt-2 text-[13.5px] leading-[1.9] text-[#555]">{regDoctor.specialty || '肝硬化、乙肝丙肝、酒精肝及脂肪肝的诊治'}</p>
              <div className="mt-6 border-t border-[#ededed] pt-5">
                <h2 className="text-[14px] text-[#333]">介绍</h2>
                <div className="mt-2 space-y-3 text-[13.5px] leading-[1.9] text-[#555]">
                  {(introText ? introText.split(/\n+/).filter(Boolean) : [
                    `${regDoctor.name}，${regDoctor.title}，长期从事一线医疗教学工作，具有丰富的临床经验。`,
                    `擅长${regDoctor.specialty || '常见病、慢性病的诊治'}，长期参加院内疑难病例会诊，注重规范化诊疗与个体化方案结合。`,
                  ]).map((paragraph, index) => (<p key={index}>{paragraph}</p>))}
                </div>
              </div>
            </section>
          )}
        </div>
        {toastNode}
        <SwitchPatientSheet
          open={pickerOpen}
          patients={patient ? [patient] : []}
          loading={patientsLoading}
          currentId={patient?.id}
          onSelect={selectPatient}
          onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
        />
        {scheduleOpen && (
          <div className="fixed inset-0 z-[65] flex items-end justify-center bg-black/45" onClick={() => setScheduleOpen(false)}>
            <section className="flex max-h-[80vh] w-full max-w-[460px] flex-col rounded-t-[14px] bg-white" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-[#ededed] px-4 py-3.5">
                <span className="text-[16px] font-medium text-[#222]">医生排班</span>
                <button type="button" onClick={() => setScheduleOpen(false)} className="text-[13px] text-[#999]">关闭</button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-[#e8f1f2] text-[18px] font-semibold text-[#2aa896]">
                    {regDoctor.avatar ? <img src={regDoctor.avatar} alt="" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : regDoctor.name.slice(0, 1)}
                  </span>
                  <div>
                    <div className="text-[15px] font-medium text-[#222]">{regDoctor.name} <span className="ml-1 text-[12px] font-normal text-[#777]">{regDoctor.title}</span></div>
                    <div className="mt-0.5 text-[12px] text-[#999]">{normalizeDeptName(regDoctor.department) || '临床科室'}</div>
                  </div>
                </div>
                {days.map((day) => {
                  const key = dateKey(day);
                  const active = key === selectedDate;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => { setSelectedDate(key); setScheduleOpen(false); setDateStripOpen(false); }}
                      className="mb-2 flex w-full items-center justify-between rounded-[8px] border px-3 py-3 text-left"
                      style={{ borderColor: active ? TEAL : '#ececec', background: active ? '#f2fbf9' : '#fff' }}
                    >
                      <div>
                        <div className="text-[13.5px] font-medium text-[#222]">{formatDateLabel(key)} {weekdayLabel(day)}</div>
                        <div className="mt-1 text-[12px] text-[#777]">上午 08:00-12:00　下午 14:00-17:30</div>
                      </div>
                      <span className="rounded-full px-2 py-[2px] text-[11px]" style={{ background: '#e8f7f4', color: '#1a9c88' }}>{active ? '当前' : '可预约'}</span>
                    </button>
                  );
                })}
                <p className="mt-2 text-[11.5px] leading-relaxed text-[#999]">排班以医院当日实际出诊为准，节假日门诊安排请留意医院公告。</p>
              </div>
            </section>
          </div>
        )}
        {bookingOpen && (
          <div className="fixed inset-0 z-[65] flex items-end justify-center bg-black/45" onClick={() => setBookingOpen(false)}>
            <section className="flex max-h-[88vh] w-full max-w-[460px] flex-col bg-white" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-end px-4 pb-1 pt-4">
                <button type="button" onClick={() => setBookingOpen(false)} className="text-[16px] text-[#333]">返回上一页</button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
                <div className="flex items-start gap-4 pt-2">
                  <span className="flex h-[82px] w-[82px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#eef7f5] text-[26px] font-semibold text-[#35c6b1]">
                    {regDoctor.avatar ? <img src={regDoctor.avatar} alt="" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : regDoctor.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1 pt-1 text-[17px] leading-[1.85] text-[#333]">
                    <div><span className="text-[#555]">医师：</span>{regDoctor.name}</div>
                    <div><span className="text-[#555]">科室：</span>{normalizeDeptName(regDept?.name || regDoctor.department) || '精神科门诊'}</div>
                    <div><span className="text-[#555]">费用：</span><span className="text-[#f0a33a]">{fee}.00</span></div>
                    <div><span className="text-[#555]">时段：</span>{formatDateLabel(selectedDate)} {weekdayLabel(new Date(`${selectedDate}T00:00:00`)).replace('周', '星期')} {(() => { const [period, range] = selectedSlot.split(' '); const [start, end] = (range || '').split('-'); return `${period} ${start}:00~${end}:00`; })()}</div>
                  </div>
                </div>

                <div className="mt-5 text-[13.5px] leading-[1.62] text-[#e64340]">
                  <p>温馨提示：根据奶医保发[2026]1号文件，从2026年1月1日起诊查费(特需和国际专家门诊诊查费除外)，未满七岁儿童在相应价格基础上加收30%。</p>
                  <p className="mt-3">20:00到20:10挂号高峰期，锁号成功后请延迟3到5分钟付款，提高挂号成功率。</p>
                </div>

                <div className="mt-6 flex items-center gap-2 text-[16px] text-[#333]">
                  请选择就诊人
                  <span className="ml-2 text-[13px] text-[#999]">请点击“+”添加新就诊人</span>
                </div>
                <div className="mt-1 text-[13px] text-[#999]">（{patient.name} 卡号:{patient.patientNo}）</div>

                <div className="mt-3 flex items-center gap-4 overflow-x-auto pb-1 pt-5">
                  {(boundPatients.length ? boundPatients : (patient ? [patient] : [])).map((item) => {
                    const active = patient?.patientNo === item.patientNo;
                    return (
                      <div key={item.patientNo} className="relative flex shrink-0 flex-col items-center">
                        <span className="absolute -top-1 right-[-10px] z-10 rounded-full bg-[#f5a623] px-2 py-[2px] text-[10px] leading-none text-white">健康卡</span>
                        <button
                          type="button"
                          onClick={() => setPatient(item)}
                          className="flex h-[58px] w-[58px] items-center justify-center rounded-full text-[15px] font-medium"
                          style={active ? { background: TEAL, color: '#fff' } : { background: '#fff', border: '1px solid #49cbbb', color: TEAL }}
                        >
                          {item.name.slice(-2)}
                        </button>
                      </div>
                    );
                  })}
                  <button type="button" onClick={() => openAddPatient()} className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full border border-[#49cbbb] text-[28px] font-light leading-none" style={{ color: TEAL }}>+</button>
                </div>
              </div>
              <div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitRegistration()}
                  className="flex h-[56px] w-full items-center justify-center text-[19px] font-medium text-white disabled:opacity-60"
                  style={{ background: '#38cbb5' }}
                >
                  {submitting ? <Loader2 size={20} className="animate-spin" /> : '确认挂号'}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  if (view === 'payment' && paymentRecord) {
    const paymentClock = `${String(Math.floor(paymentSeconds / 60)).padStart(2, '0')}:${String(paymentSeconds % 60).padStart(2, '0')}`;
    const paymentDate = formatDateLabel(selectedDate);
    const paymentWeekday = weekdayLabel(new Date(`${selectedDate}T00:00:00`));
    const paymentFee = Number(paymentRecord.fee || 0);
    return (
      <div className="patient-portal min-h-screen bg-[#f4f5f7] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f4f5f7]">
          <header className="relative flex h-[54px] items-center justify-center bg-white">
            <button type="button" onClick={() => { setPaymentRecord(null); setView('doctor'); }} className="absolute left-3 flex h-10 w-10 items-center justify-center text-[#222]">
              <ArrowLeft size={24} strokeWidth={1.7} />
            </button>
            <div className="text-[18px] font-medium">收银台</div>
          </header>
          <div className="flex h-[36px] items-center justify-between bg-[#ffb648] px-4 text-[14px] text-white">
            <span>剩余支付时间</span>
            <span className="font-mono text-[16px] tracking-wide">{paymentClock}</span>
          </div>
          <div className="bg-white pb-5 pt-6 text-center">
            <div className="text-[15px] text-[#8a8a8a]">支付金额(元)</div>
            <div className="mt-1 text-[48px] font-normal leading-[1.15] text-[#f5a623]">{formatMoney(paymentFee)}</div>
          </div>
          <div className="mt-2 bg-white px-5 py-3">
            {[
              ['费用类型', '预约挂号'],
              ['就诊科室', paymentRecord.department],
              ['医生名称', paymentRecord.doctor],
              ['就诊日期', `${paymentDate} ${paymentWeekday}`],
              ['就诊时段', formatSlotDisplay(selectedSlot)],
              ['就诊人', paymentRecord.patientName || patient.name],
              ['就诊卡号', patient.patientNo],
              ['费用说明', ''],
            ].map(([label, value]) => (
              <div key={label} className="flex min-h-[46px] items-center justify-between gap-5 text-[17px]">
                <span className="shrink-0 text-[#9a9a9a]">{label}</span>
                <span className="text-right text-[#333]">{value}</span>
              </div>
            ))}
          </div>
          <div className="px-5 pt-6">
            <button
              type="button"
              disabled={paying}
              onClick={() => {
                setPaying(true);
                window.setTimeout(() => {
                  setPaying(false);
                  const done = paymentRecord;
                  setPaymentRecord(null);
                  setActiveRecord(done);
                  setView('record-detail');
                  setToast('挂号成功');
                }, 900);
              }}
              className="flex h-[54px] w-full items-center justify-center rounded-[4px] text-[19px] font-medium text-white disabled:opacity-70"
              style={{ background: '#35c6b1' }}
            >
              {paying ? <Loader2 size={20} className="animate-spin" /> : (paymentFee > 0 ? `${formatMoney(paymentFee)}元支付` : '0元支付')}
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (view === 'records') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f5f5] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f5f5] pb-10">
          <PhoneHeader title="挂号记录" onBack={() => goBack('home')} />
          <div className="flex h-[42px] items-center bg-[#fff9ef] px-4 text-[15px] font-medium text-[#f0a03c]">暂时只支持查询30天内的挂号记录</div>
          <div className="mt-2 space-y-2">
            {recordsLoading ? (
              <div className="flex items-center justify-center gap-2 bg-white py-20 text-[13px] text-slate-400">
                <Loader2 size={16} className="animate-spin" /> 正在加载挂号记录…
              </div>
            ) : patientRecords.length === 0 ? (
              <div className="bg-white py-16 text-center">
                <CalendarDays size={34} className="mx-auto text-slate-200" />
                <div className="mt-3 text-[13px] text-slate-400">暂无挂号记录</div>
                <button type="button" onClick={openRegistration} className="mt-4 rounded-full px-5 py-2 text-[12px] font-medium text-white" style={{ background: TEAL }}>去预约挂号</button>
              </div>
            ) : (
              patientRecords.map((record) => {
                const cancelled = /退|取消/.test(record.status || '');
                const rawDate = record.appointmentDate || record.regTime || '';
                const datePart = rawDate.slice(0, 10);
                const timePart = rawDate.length > 10 ? rawDate.slice(11).replace(/-/g, ':') : '';
                return (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => { setActiveRecord(record); setView('record-detail'); }}
                    className="flex w-full items-start gap-3 bg-white px-4 py-4 text-left active:bg-[#fafafa]"
                  >
                    <span className={`mt-1 flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-white ${cancelled ? 'bg-[#9e9e9e]' : 'bg-[#3ecfc4]'}`}>
                      {cancelled ? <span className="h-[3px] w-5 rounded bg-white" /> : <CheckCircle2 size={25} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[17px] text-[#222]">{cancelled ? '取消挂号成功' : '预约挂号成功'}</span>
                      <span className="mt-2 block text-[15px] text-[#999]">{record.patientName || patient.name}</span>
                      <span className="mt-1 block text-[14px] leading-[1.5] text-[#999]">{normalizeDeptName(record.department) || record.department}/{record.doctor}</span>
                    </span>
                    <span className="w-[132px] shrink-0 text-right">
                      <span className="block text-[14px] text-[#999]">就诊时间</span>
                      <span className="mt-1 block text-[15px] text-[#999]">{datePart}</span>
                      <span className="mt-0.5 block text-[12px] leading-[1.5] text-[#999]">{timePart || record.regType}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
        {toastNode}
        <SwitchPatientSheet
          open={pickerOpen}
          patients={patient ? [patient] : []}
          loading={patientsLoading}
          currentId={patient?.id}
          onSelect={selectPatient}
          onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
        />
      </div>
    );
  }

  /* ===== 病历复印：申请须知（参考录屏 1:1） ===== */
  if (view === 'copy-notice') {
    const noticeItems = [
      '申请人须为患者本人，或持有患者书面委托书及双方身份证原件的代办人。',
      '请如实填写住院号/门诊号与复印内容，信息不一致将退回重新申请。',
      '复印内容仅限客观病历资料（体温单、医嘱单、化验单、检查报告、手术记录、出院记录等），不含主观病程记录。',
      '线上预审通过后，请在 7 日内完成缴费，逾期系统自动关闭申请。',
      '到院自取请携带身份证原件到病案室领取；选择快递邮寄的按预留地址寄出，费用不含邮费。',
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-10">
          <PhoneHeader title="病历复印" onBack={() => goBack('home')} />
          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="text-[15px] font-semibold text-[#222]">申请须知</div>
            <div className="mt-3 space-y-3">
              {noticeItems.map((text, index) => (
                <div key={text} className="flex gap-2 text-[12.8px] leading-[1.85] text-[#666]">
                  <span className="mt-[2px] flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full text-[11px] text-white" style={{ background: '#35c6b1' }}>{index + 1}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mx-3 mt-3 rounded-[6px] bg-[#fff8e8] px-4 py-3 text-[12.5px] leading-[1.85] text-[#a9762a]">
            依据《医疗机构病历管理规定》，病历复印每页 0.5 元，线上预审通过后按实际页数结算。
          </div>
          <div className="px-3 pt-5">
            <button
              type="button"
              onClick={() => setView('copy-form')}
              className="h-[44px] w-full rounded-full text-[15px] font-medium text-white"
              style={{ background: '#35c6b1' }}
            >
              我已阅读并同意，去申请
            </button>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  /* ===== 病历复印：复印申请单 ===== */
  if (view === 'copy-form') {
    const copyOptions = ['住院病历', '门诊病历', '检查报告', '检验报告', '手术记录', '出院记录', '病理报告', '影像资料'];
    const fee = 6;
    const toggleItem = (item: string) => {
      setCopyItems((prev) => (prev.includes(item) ? prev.filter((one) => one !== item) : [...prev, item]));
    };
    const fieldCls = 'mt-2 h-[40px] w-full rounded-[3px] border border-[#e5e5e5] px-3 text-[13.5px] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]';
    const submitCopy = () => {
      if (!copyForm.applicantName.trim()) { setToast('请填写申请人姓名'); return; }
      if (!copyForm.phone.trim()) { setToast('请填写联系电话'); return; }
      if (copyItems.length === 0) { setToast('请选择复印内容'); return; }
      if (copyForm.delivery === '快递邮寄' && (!copyForm.receiver.trim() || !copyForm.address.trim())) {
        setToast('请填写收件人与收件地址');
        return;
      }
      const now = new Date();
      const pad = (value: number) => String(value).padStart(2, '0');
      const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const record = {
        id: `CP${stamp}`,
        no: `MF${stamp.slice(2)}`,
        createdAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
        items: copyItems,
        delivery: copyForm.delivery,
        receiver: copyForm.delivery === '快递邮寄'
          ? `${copyForm.receiver} ${copyForm.receiverPhone} ${copyForm.address} ${copyForm.zipCode}`
          : '本人到病案室自取',
        fee,
        status: '审核通过',
      };
      setCopyRequests((prev) => [record, ...prev]);
      setActiveCopyId(record.id);
      setView('copy-detail');
    };
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-24">
          <PhoneHeader title="病历复印申请" onBack={() => goBack('copy-notice')} />
          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-1">
            <label className="block border-b border-[#f2f2f2] py-3">
              <span className="text-[13.5px] text-[#333]">申请人姓名<span className="ml-0.5 text-[#e56b6f]">*</span></span>
              <input value={copyForm.applicantName} onChange={(event) => setCopyForm((prev) => ({ ...prev, applicantName: event.target.value }))} className={fieldCls} placeholder="请输入姓名" />
            </label>
            <label className="block border-b border-[#f2f2f2] py-3">
              <span className="text-[13.5px] text-[#333]">身份证号</span>
              <input value={copyForm.idNo} onChange={(event) => setCopyForm((prev) => ({ ...prev, idNo: event.target.value }))} className={fieldCls} placeholder="请输入身份证号" />
            </label>
            <label className="block border-b border-[#f2f2f2] py-3">
              <span className="text-[13.5px] text-[#333]">联系电话<span className="ml-0.5 text-[#e56b6f]">*</span></span>
              <input value={copyForm.phone} onChange={(event) => setCopyForm((prev) => ({ ...prev, phone: event.target.value }))} className={fieldCls} placeholder="请输入手机号" />
            </label>
            <label className="block py-3">
              <span className="text-[13.5px] text-[#333]">住院号 / 门诊号</span>
              <input value={copyForm.recordNo} onChange={(event) => setCopyForm((prev) => ({ ...prev, recordNo: event.target.value }))} className={fieldCls} placeholder="请输入住院号或门诊号" />
            </label>
          </div>

          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="text-[13.5px] text-[#333]">复印内容<span className="ml-0.5 text-[#e56b6f]">*</span></div>
            <div className="mt-3 flex flex-wrap gap-2">
              {copyOptions.map((item) => {
                const active = copyItems.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(item)}
                    className="rounded-full border px-3 py-[6px] text-[12.5px]"
                    style={{ borderColor: active ? '#35c6b1' : '#e5e5e5', color: active ? '#1f9c8a' : '#666', background: active ? '#eafaf7' : '#fff' }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="text-[13.5px] text-[#333]">领取方式</div>
            <div className="mt-3 flex gap-2">
              {(['到院自取', '快递邮寄'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCopyForm((prev) => ({ ...prev, delivery: mode }))}
                  className="flex-1 rounded-[4px] border py-[9px] text-[13px]"
                  style={{ borderColor: copyForm.delivery === mode ? '#35c6b1' : '#e5e5e5', color: copyForm.delivery === mode ? '#1f9c8a' : '#666', background: copyForm.delivery === mode ? '#eafaf7' : '#fff' }}
                >
                  {mode}
                </button>
              ))}
            </div>
            {copyForm.delivery === '快递邮寄' && (
              <div className="mt-3 space-y-3">
                <input value={copyForm.receiver} onChange={(event) => setCopyForm((prev) => ({ ...prev, receiver: event.target.value }))} className="h-[40px] w-full rounded-[3px] border border-[#e5e5e5] px-3 text-[13.5px] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]" placeholder="收件人姓名" />
                <input value={copyForm.receiverPhone} onChange={(event) => setCopyForm((prev) => ({ ...prev, receiverPhone: event.target.value }))} className="h-[40px] w-full rounded-[3px] border border-[#e5e5e5] px-3 text-[13.5px] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]" placeholder="收件人电话" />
                <input value={copyForm.address} onChange={(event) => setCopyForm((prev) => ({ ...prev, address: event.target.value }))} className="h-[40px] w-full rounded-[3px] border border-[#e5e5e5] px-3 text-[13.5px] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]" placeholder="收件地址" />
                <input value={copyForm.zipCode} onChange={(event) => setCopyForm((prev) => ({ ...prev, zipCode: event.target.value }))} className="h-[40px] w-full rounded-[3px] border border-[#e5e5e5] px-3 text-[13.5px] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]" placeholder="邮政编码" />
              </div>
            )}
          </div>

          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-3">
            <span className="text-[13.5px] text-[#333]">备注</span>
            <textarea
              value={copyForm.remark}
              onChange={(event) => setCopyForm((prev) => ({ ...prev, remark: event.target.value }))}
              rows={3}
              placeholder="如需复印指定时间段的病历，请在此说明"
              className="mt-2 w-full resize-none rounded-[3px] border border-[#e5e5e5] px-3 py-2 text-[13.5px] leading-[1.7] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]"
            />
          </div>

          <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-[460px] items-center gap-3 border-t border-[#eee] bg-white px-4 py-3">
            <div className="flex-1 text-[12.5px] text-[#888]">
              预交费用<span className="ml-2 text-[17px] font-semibold text-[#e56b6f]">¥ {fee.toFixed(2)}</span>
            </div>
            <button type="button" onClick={submitCopy} className="h-[40px] rounded-full px-7 text-[14.5px] font-medium text-white" style={{ background: '#35c6b1' }}>提交申请</button>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  /* ===== 病历复印：预约详情 / 待缴费 ===== */
  if (view === 'copy-detail') {
    const record = copyRequests.find((item) => item.id === activeCopyId) || copyRequests[0];
    if (!record) {
      return (
        <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
          <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-10">
            <PhoneHeader title="病历复印预约详情" onBack={() => goBack('home')} />
            <div className="mx-3 mt-4 rounded-[6px] bg-white px-4 py-10 text-center text-[13.5px] text-[#999]">
              暂无复印申请记录
              <button type="button" onClick={() => setView('copy-notice')} className="mt-4 block w-full text-[13.5px] text-[#1f9c8a]">去申请</button>
            </div>
          </div>
          {toastNode}
        </div>
      );
    }
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-10">
          <PhoneHeader title="病历复印预约详情" onBack={() => goBack('home')} />
          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="flex items-center gap-2">
              <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#35c6b1] text-[12px] text-white">✓</span>
              <span className="text-[15px] font-semibold text-[#222]">{record.status}</span>
            </div>
            <div className="mt-2 text-[12.5px] leading-[1.85] text-[#888]">您的病历复印申请已通过审核，请在 7 日内完成缴费并按要求领取复印件。</div>
            <div className="mt-4 space-y-2 border-t border-[#f2f2f2] pt-3 text-[13px] text-[#555]">
              <div className="flex justify-between"><span className="text-[#999]">预约单号</span><span>{record.no}</span></div>
              <div className="flex justify-between"><span className="text-[#999]">申请人</span><span>{patient?.name || '—'}</span></div>
              <div className="flex justify-between"><span className="text-[#999]">复印内容</span><span className="max-w-[62%] text-right">{record.items.join('、')}</span></div>
              <div className="flex justify-between"><span className="text-[#999]">领取方式</span><span>{record.delivery}</span></div>
              <div className="flex justify-between"><span className="text-[#999]">收件信息</span><span className="max-w-[62%] text-right">{record.receiver}</span></div>
              <div className="flex justify-between"><span className="text-[#999]">提交时间</span><span>{record.createdAt}</span></div>
            </div>
          </div>

          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] text-[#333]">支付金额</span>
              <span className="text-[18px] font-semibold text-[#e56b6f]">¥ {record.fee.toFixed(2)}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast('缴费明细：病历复印工本费 6.00 元（每页 0.5 元 × 12 页）')}
              className="mt-3 h-[36px] w-full rounded-full border text-[13.5px]"
              style={{ borderColor: '#35c6b1', color: '#1f9c8a' }}
            >
              查看缴费明细
            </button>
          </div>

          <div className="px-3 pt-5">
            <button
              type="button"
              onClick={() => setToast('已唤起缴费，请选择支付方式')}
              className="h-[44px] w-full rounded-full text-[15px] font-medium text-white"
              style={{ background: '#35c6b1' }}
            >
              立即缴费 ¥ {record.fee.toFixed(2)}
            </button>
            <button type="button" onClick={() => setView('copy-form')} className="mt-3 h-[42px] w-full rounded-full border border-[#e0e0e0] text-[14px] text-[#666]">再申请一份</button>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'service-form' && activeService && PORTAL_SERVICES[activeService]) {
    const def = PORTAL_SERVICES[activeService];
    const myRequests = serviceRequests.filter((item) => item.serviceKey === def.key);
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-10">
          <PhoneHeader title={def.title} onBack={() => goBack('home')} />
          <div className="mx-3 mt-3 rounded-[4px] bg-[#eef8f6] px-4 py-3 text-[12.5px] leading-[1.85] text-[#4f8d85]">{def.intro}</div>
          <div className="mx-3 mt-3 rounded-[4px] bg-white px-4">
            {def.fields.map((field) => (
              <label key={field.name} className="block border-b border-[#f2f2f2] py-3 last:border-b-0">
                <span className="block text-[13.5px] text-[#333]">
                  {field.label}
                  {field.required && <span className="ml-0.5 text-[#e56b6f]">*</span>}
                </span>
                {field.type === 'select' ? (
                  <select
                    value={serviceValues[field.name] || ''}
                    onChange={(event) => setServiceValues((prev) => ({ ...prev, [field.name]: event.target.value }))}
                    className="mt-2 h-[38px] w-full rounded-[3px] border border-[#e5e5e5] bg-white px-3 text-[13.5px] text-[#333] outline-none focus:border-[#35c6b1]"
                  >
                    <option value="">请选择</option>
                    {(field.options || []).map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    value={serviceValues[field.name] || ''}
                    onChange={(event) => setServiceValues((prev) => ({ ...prev, [field.name]: event.target.value }))}
                    placeholder={field.placeholder}
                    rows={3}
                    className="mt-2 w-full resize-none rounded-[3px] border border-[#e5e5e5] px-3 py-2 text-[13.5px] leading-[1.7] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]"
                  />
                ) : (
                  <input
                    type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
                    value={serviceValues[field.name] || ''}
                    onChange={(event) => setServiceValues((prev) => ({ ...prev, [field.name]: event.target.value }))}
                    placeholder={field.placeholder}
                    className="mt-2 h-[38px] w-full rounded-[3px] border border-[#e5e5e5] px-3 text-[13.5px] outline-none placeholder:text-[#bdbdbd] focus:border-[#35c6b1]"
                  />
                )}
              </label>
            ))}
          </div>
          <div className="px-3 pt-4">
            <button type="button" onClick={submitService} className="h-[44px] w-full rounded-full text-[15px] font-medium text-white" style={{ background: '#35c6b1' }}>提交申请</button>
          </div>
          {myRequests.length > 0 && (
            <div className="mx-3 mt-5">
              <div className="text-[13.5px] font-medium text-[#333]">我的申请</div>
              {myRequests.slice(0, 5).map((item) => (
                <div key={item.id} className="mt-2 rounded-[4px] bg-white px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#666]">{formatIsoDateTimeFull(item.createdAt).slice(0, 16)}</span>
                    <span className="text-[12px]" style={{ color: '#2aa896' }}>{item.status}</span>
                  </div>
                  <div className="mt-1 text-[12.5px] leading-[1.8] text-[#999]">
                    {Object.entries(item.values).filter(([, value]) => value).map(([key, value]) => `${def.fields.find((field) => field.name === key)?.label || portalFieldLabel(key)}：${value}`).join('；')}
                  </div>
                  {item.reply ? (
                    <div className="mt-2 rounded-[4px] bg-[#f2fbf9] px-3 py-2 text-[12.5px] leading-[1.8] text-[#2a8f80]">
                      <span className="font-medium">医院回复：</span>{item.reply}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'reports') {
    const ownReports = patient ? examReports.filter((item) => item.patientName === patient.name) : examReports;
    const boundReports = examReports.filter(
      (item) => boundReportIds.includes(String(item.id)) && !ownReports.some((own) => String(own.id) === String(item.id)),
    );
    const mine = [...boundReports, ...ownReports];
    /* 同一次就诊（30 分钟内连续开出）的多个量表合并为一份综合报告 */
    const assessmentGroups: ClinicAssessmentResult[][] = [];
    [...assessmentReports]
      .sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime())
      .forEach((item) => {
        const time = new Date(item.createdAt || 0).getTime();
        const last = assessmentGroups[assessmentGroups.length - 1];
        const lastItem = last && last.length > 0 ? last[last.length - 1] : null;
        const lastTime = lastItem ? new Date(lastItem.createdAt || 0).getTime() : 0;
        if (last && lastItem && Math.abs(time - lastTime) <= 30 * 60 * 1000) {
          /* 同一量表 2 分钟内重复落库（提交按钮重复触发）只留最新一条，避免综合报告里出现两个同名量表 */
          const dupIndex = last.findIndex(
            (prev) =>
              prev.scaleKey === item.scaleKey &&
              Math.abs(time - new Date(prev.createdAt || 0).getTime()) <= 2 * 60 * 1000,
          );
          if (dupIndex >= 0) {
            last.splice(dupIndex, 1, item);
            return;
          }
          last.push(item);
        } else assessmentGroups.push([item]);
      });
    assessmentGroups.reverse();
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title="报告查询" onBack={() => goBack(reportsBackView)} />
          <div className="mb-2 bg-white px-4 py-3.5">
            <div className="text-[14px] font-medium text-[#333]">找不到报告？用申请单号绑定</div>
            <div className="mt-1 text-[12px] leading-[1.6] text-[#8b95a1]">输入检查单 / 申请单号后点击搜索，即可把结果报告绑定到当前账号</div>
            <div className="mt-2.5 flex items-center gap-2">
              <input
                value={reportQuery}
                onChange={(event) => setReportQuery(event.target.value)}
                placeholder="请输入检查单 / 申请单号"
                className="h-10 min-w-0 flex-1 rounded-[4px] border border-[#dcdfe6] bg-white px-3 text-[14px] text-[#333] outline-none focus:border-[#2fc7b4]"
              />
              <button
                type="button"
                onClick={bindReportByNo}
                className="h-10 shrink-0 rounded-[4px] px-4 text-[14px] font-medium text-white"
                style={{ background: '#2fc7b4' }}
              >
                搜索
              </button>
            </div>
          </div>
          {!patient && (
            <div className="mx-0 mb-2 bg-[#fff8e6] px-4 py-2.5 text-[12.5px] leading-[1.7] text-[#a86a00]">
              当前未登录：只能查看已用申请单号绑定的报告。登录后可自动看到本人全部测评与检查报告。
            </div>
          )}
          {reportsLoading ? (
            <div className="flex items-center justify-center gap-2 py-20 text-[13px] text-[#999]">
              <Loader2 size={16} className="animate-spin" /> 正在加载报告…
            </div>
          ) : mine.length === 0 && assessmentReports.length === 0 ? (
            <div className="py-20 text-center">
              <FileText size={34} className="mx-auto text-slate-200" />
              <div className="mt-3 text-[13px] text-[#999]">暂无检查报告</div>
            </div>
          ) : (
            <div className="mt-2 space-y-2">
              {assessmentReports.length > 0 && (
                <>
                  <div className="px-4 pt-1 text-[12.5px] text-[#8b95a1]">测评报告</div>
                  {assessmentGroups.map((group) => {
                    const first = group[0];
                    const createdText = first.createdAt ? formatIsoDateTimeFull(first.createdAt).slice(0, 16) : '';
                    const isGroup = group.length > 1;
                    const groupScales = group.map((item) => item.scaleName).join('\n');
                    return (
                      <button
                        key={isGroup ? `group-${first.id}` : first.id}
                        type="button"
                        onClick={() => {
                          setActiveAssessmentGroup(isGroup ? group : null);
                          setActiveAssessmentReport(isGroup ? null : first);
                          setActiveExamReport(null);
                          setView('report-detail');
                        }}
                        className="flex w-full items-start justify-between gap-3 bg-white px-4 py-3.5 text-left"
                      >
                        <div className="min-w-0">
                          {isGroup ? (
                            <>
                              <div className="text-[15px] leading-[1.5] text-[#333]">综合测评报告<span className="ml-1 text-[12.5px]" style={{ color: '#2aa896' }}>（{group.length} 项量表）</span></div>
                              <div className="mt-1 whitespace-pre-line text-[12px] leading-[1.6] text-[#999]">{groupScales}</div>
                              <div className="mt-1 text-[12px] text-[#999]">{createdText || '—'}</div>
                            </>
                          ) : (
                            <>
                              <div className="text-[15px] leading-[1.5] text-[#333]">{first.scaleName}</div>
                              <div className="mt-1 text-[12px] text-[#999]">{createdText || '—'}{first.resultLevel ? ` · ${first.resultLevel}` : ''}</div>
                            </>
                          )}
                        </div>
                        <span className="shrink-0 rounded-full bg-[#e8f8f4] px-2 py-[2px] text-[11.5px] text-[#2aa896]">{isGroup ? `${group.length} 项` : `${first.totalScore} 分`}</span>
                        <ChevronRight size={16} className="mt-1 shrink-0 text-slate-300" />
                      </button>
                    );
                  })}
                  {mine.length > 0 && <div className="px-4 pt-1 text-[12.5px] text-[#8b95a1]">检查报告</div>}
                </>
              )}
              {mine.map((report) => {
                const done = report.status === 'resulted';
                const openDetail = () => {
                  setActiveExamReport(report);
                  setActiveAssessmentReport(null);
                  setActiveAssessmentGroup(null);
                  setView('report-detail');
                };
                return (
                  <button key={report.id} type="button" onClick={openDetail} className="flex w-full items-start justify-between gap-3 bg-white px-4 py-3.5 text-left">
                    <div className="min-w-0">
                      <div className="text-[15px] leading-[1.5] text-[#333]">{report.examItem}</div>
                      <div className="mt-1 text-[12px] text-[#999]">{report.department || report.departmentTo || '—'} · {report.orderingDoctor || '—'}</div>
                      <div className="mt-0.5 text-[12px] text-[#999]">{report.resultTime ? formatIsoDateTimeFull(report.resultTime).slice(0, 16) : '报告时间待定'}</div>
                    </div>
                    <span className="shrink-0 rounded-full px-2 py-[2px] text-[11.5px]" style={{ background: done ? '#e8f8f4' : '#f3f4f6', color: done ? '#2aa896' : '#8b95a1' }}>{done ? '已出报告' : '待出报告'}</span>
                    <ChevronRight size={16} className="mt-1 shrink-0 text-slate-300" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'report-detail' && activeAssessmentGroup && activeAssessmentGroup.length > 1) {
    const group = [...activeAssessmentGroup].sort(
      (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime(),
    );
    const first = group[0];
    const lastItem = group[group.length - 1];
    const firstRecord = first as unknown as Record<string, unknown>;
    const pickFrom = (record: Record<string, unknown>, keys: string[]): string => {
      for (let i = 0; i < keys.length; i += 1) {
        const value = record[keys[i]];
        if (value !== undefined && value !== null && String(value).trim() !== '') return String(value).trim();
      }
      return '';
    };
    const groupGender = pickFrom(firstRecord, ['gender']) || patient?.gender || '';
    const groupAge = pickFrom(firstRecord, ['age']) || (patient?.age ? String(patient.age) : '');
    const groupDoctor = pickFrom(firstRecord, ['doctorName', 'reportDoctor', 'prescribingDoctor', 'creatorName']) || '乐可';
    const groupDept = pickFrom(firstRecord, ['department', 'deptName', 'departmentName']) || '精神病学科';
    const groupNo = `ZH${String(first.id || '').replace(/-/g, '').slice(0, 10).toUpperCase()}`;
    const groupTime = lastItem?.createdAt ? formatIsoDateTimeFull(lastItem.createdAt).slice(0, 19) : '—';
    const groupSummary = group
      .map((item) => `${item.scaleName.replace(/（[^）]*）/g, '')} ${item.totalScore} 分${item.resultLevel ? `（${item.resultLevel}）` : ''}`)
      .join('；');
    const groupRow = (label: string, value: string) => (
      <div className="flex items-start gap-1 text-[15px] leading-[1.9]">
        <span
          className="shrink-0 whitespace-nowrap text-[#8b95a1]"
          style={{ width: '5em', display: 'inline-block', textAlign: 'justify', textAlignLast: 'justify' }}
        >
          {label.replace(/[：:]\s*$/, '')}
        </span>
        <span className="shrink-0 text-[#8b95a1]">：</span>
        <span className="min-w-0 flex-1 break-words text-[#333]">{value || '—'}</span>
      </div>
    );
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title="综合报告单" onBack={() => goBack('reports')} />
          <div className="bg-[#fff6e9] px-4 py-3 text-[13.5px] font-medium leading-[1.7] text-[#f08a24]">
            此结果仅作参考，最终结果请参看纸质版报告
          </div>
          <div className="m-3 rounded-[4px] bg-white px-4 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="text-center text-[20px] font-semibold leading-[1.45] text-[#222]">综合报告单（{group.length} 项）</div>
            <div className="my-3 border-t border-dashed border-[#d9dde3]" />
            {groupRow('就诊人：', patient?.name || '')}
            {groupRow('性别：', groupGender)}
            {groupRow('年龄：', groupAge)}
            {groupRow('报告医生：', groupDoctor)}
            {groupRow('检查科室：', groupDept)}
            {groupRow('综合检查号：', groupNo)}
            {groupRow('报告时间：', groupTime)}
            <div className="my-3 border-t border-dashed border-[#d9dde3]" />
            <div className="mt-1 text-[17px] font-semibold text-[#222]">测评结果</div>
            <div className="mt-1 text-[14.5px] leading-[1.9] text-[#666]">{groupSummary}</div>
            <div className="mt-3 space-y-2">
              {group.map((item) => (
                <div key={item.id} className="rounded-[4px] bg-[#f8fafb] px-3 py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 text-[14px] leading-[1.6] text-[#333]">{item.scaleName}</div>
                    <div className="shrink-0 text-[13.5px] font-semibold" style={{ color: '#2aa896' }}>
                      {item.totalScore} 分{item.resultLevel ? ` · ${item.resultLevel}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-[17px] font-semibold text-[#222]">诊断意见</div>
            <div className="mt-1 whitespace-pre-wrap text-[14.5px] leading-[1.9] text-[#666]">
              {group.map((item) => `${item.scaleName.replace(/（[^）]*）/g, '')}：${item.resultDiagnosis || '—'}`).join('\n')}
            </div>
            <div className="mt-4 text-[17px] font-semibold text-[#222]">建议</div>
            <div className="mt-1 whitespace-pre-wrap text-[14.5px] leading-[1.9] text-[#666]">
              {Array.from(new Set(group.map((item) => item.resultSuggestion || '—'))).join('\n')}
            </div>
            <div className="mt-5 border-t border-dashed border-[#d9dde3] pt-4">
              <button
                type="button"
                onClick={() => setView('report-pdf-assess')}
                className="flex w-full items-center justify-center rounded-[6px] py-3 text-[15px] font-medium text-white"
                style={{ background: '#33c7ae' }}
              >
                查看PDF报告
              </button>
            </div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'report-detail') {
    const exam = activeExamReport;
    const assess = activeAssessmentReport;
    /* 量表库是「key → 量表」的对象索引，不是数组；按 key 直接取，取不到再按 key 字段兜底查找 */
    const scaleOf = (key?: string) => {
      if (!key) return undefined;
      const map = scaleLibrary as unknown as Record<string, { key?: string } | undefined>;
      if (map[key]) return map[key] as never;
      return (Object.values(map) as Array<{ key?: string } | undefined>).find((item) => item?.key === key) as never;
    };
    /* 类型型量表（MBTI/大五/DISC/九型等）：只出人格类型与维度特质，不参与症状严重度分档。
       对历史记录同样按因子分重算，避免旧数据里残留的「重度」结论继续展示。 */
    const typeReport = assess && isTypeScale({ key: assess.scaleKey, category: 'personality' })
      ? buildTypeResult(
        scaleOf(assess.scaleKey) ?? { key: assess.scaleKey, factors: {} },
        (assess.factorScores || {}) as Record<string, number>,
      )
      : null;
    /* 非类型型量表：按该量表自身的因子与说明展示各维度结果，不用跨量表通用模板 */
    const factorLines = assess && !typeReport
      ? buildFactorLines(
        scaleOf(assess.scaleKey),
        (assess.factorScores || {}) as Record<string, number>,
      )
      : [];
    const plainText = (value?: string | null) => String(value || '').replace(/\\r/g, '').replace(/\\n/g, '\n');
    const dashed = <div className="my-3 border-t border-dashed border-[#d9dde3]" />;
    /* 字段名固定小方框 + 分散对齐（以最长标题为基准），各行冒号与内容左端严格对齐 */
    const justifyLabel = (label: string, chars: number) => (
      <>
        <span
          className="shrink-0 whitespace-nowrap text-[#8b95a1]"
          style={{ width: `${chars}em`, display: 'inline-block', textAlign: 'justify', textAlignLast: 'justify' }}
        >
          {label.replace(/[：:]\s*$/, '')}
        </span>
        <span className="shrink-0 text-[#8b95a1]">：</span>
      </>
    );
    const fieldRow = (label: string, value: string) => (
      <div className="flex items-start gap-1 text-[15px] leading-[1.9]">
        {justifyLabel(label, 4)}
        <span className="min-w-0 flex-1 break-words text-[#333]">{value || '—'}</span>
      </div>
    );
    const titleText = exam ? exam.examItem : assess ? `${assess.scaleName}报告单` : '报告详情';
    const reportTimeText = exam
      ? (exam.resultTime ? formatIsoDateTimeFull(exam.resultTime).slice(0, 19) : '—')
      : (assess?.createdAt ? formatIsoDateTimeFull(assess.createdAt).slice(0, 19) : '—');
    const reportDoctor = exam ? (exam.resultDoctor || exam.orderingDoctor || '—') : '—';
    const reportDept = exam ? (exam.department || exam.departmentTo || '—') : '—';
    /* 量表报告：科室/开单医生取记录自带字段，缺失时按精神心理测评的固定归口显示，不能留空 */
    const assessRecord = assess as unknown as Record<string, unknown> | null;
    const assessPick = (keys: string[]): string => {
      if (!assessRecord) return '';
      for (let i = 0; i < keys.length; i += 1) {
        const value = assessRecord[keys[i]];
        if (value !== undefined && value !== null && String(value).trim() !== '') return String(value).trim();
      }
      return '';
    };
    const reportDoctorFinal = exam ? reportDoctor : (assessPick(['doctorName', 'reportDoctor', 'prescribingDoctor', 'creatorName']) || '乐可');
    const reportDeptFinal = exam ? reportDept : (assessPick(['department', 'deptName', 'departmentName']) || '精神病学科');
    const reportNo = exam ? String(exam.id || '').slice(0, 12).toUpperCase() : (assessPick(['reportNo', 'examNo', 'requestNo']) || String(assess?.id || '').slice(0, 8).toUpperCase() || '—');
    const reportGender = exam ? (patient?.gender || '') : (assessPick(['gender']) || patient?.gender || '');
    const reportAge = exam ? (patient?.age ? String(patient.age) : '') : (assessPick(['age']) || (patient?.age ? String(patient.age) : ''));
    const resultText = exam ? plainText(exam.result) : '';
    /* 三联风险量表（vsr_risk）：患者端报告要与打印件口径一致，逐项列出暴力/自杀/外走三个维度的得分与结论 */
    const riskRows = (() => {
      if (!assess || assess.scaleKey !== 'vsr_risk') return null;
      const scores = (assess.factorScores || {}) as Record<string, number>;
      const dims: Array<{ label: string; keys: string[] }> = [
        { label: '暴力风险', keys: ['暴力攻击风险', '暴力风险'] },
        { label: '自杀风险', keys: ['自杀自伤风险', '自杀风险'] },
        { label: '外走风险', keys: ['外走风险', '擅自离院风险'] },
      ];
      const adviceMap: Record<string, Record<string, string>> = {
        暴力风险: {
          低: '患者目前无明显暴力风险，需继续观察。',
          中: '患者存在中等暴力风险，需采取防范措施，关注情绪变化与冲动控制。',
          高: '患者存在高暴力风险，需采取防范措施，并做出应对攻击的计划。',
          极高: '患者存在极高暴力风险，需采取防范措施，加强监护并评估保护性约束，并做出应对暴力事件的预案。',
        },
        自杀风险: {
          低: '患者目前无明显自杀风险，需继续观察。',
          中: '患者存在中等自杀风险，需采取防范措施，加强危险物品管理。',
          高: '患者存在高自杀风险，需采取防范措施，清除危险物品并加强监护。',
          极高: '患者存在极高自杀风险，需采取防范措施，加强监护，并做出应对相关风险事件的预案。',
        },
        外走风险: {
          低: '患者目前无明显外走风险，需继续观察。',
          中: '患者为外走中等风险，需采取防范措施。',
          高: '患者存在高外走风险，需采取防范措施，加强门禁与陪护管理。',
          极高: '患者存在极高外走风险，需采取防范措施，加强监护，并做出应对擅自离院事件的预案。',
        },
      };
      const gradeOf = (score: number): '低' | '中' | '高' | '极高' => {
        if (score <= 0) return '低';
        const ratio = score / 15;
        if (ratio >= 0.67) return '极高';
        if (ratio >= 0.4) return '高';
        if (ratio >= 0.2) return '中';
        return '低';
      };
      const items = dims.map((dim) => {
        let score = 0;
        dim.keys.forEach((key) => {
          const value = scores[key];
          if (typeof value === 'number' && !Number.isNaN(value) && score === 0) score = value;
        });
        const grade = gradeOf(score);
        return {
          label: dim.label,
          score,
          grade,
          gradeText: grade === '中' ? '中等风险' : `${grade}风险`,
          advice: adviceMap[dim.label][grade],
        };
      });
      return { total: Number(assess.totalScore) || 0, items };
    })();
    /* 检验报告：一行写完一个字段（标签不被折断），短字段两两并排，与院内纸质/微信端报告一致 */
    const labRow = (label: string, value: string) => (
      <div className="flex items-start gap-1 text-[15px] leading-[1.95]">
        {justifyLabel(label, 6)}
        <span className="min-w-0 flex-1 break-words text-[#333]">{value || '—'}</span>
      </div>
    );
    const labRowPair = (label1: string, value1: string, label2: string, value2: string) => (
      <div className="flex items-start">
        <div className="flex w-1/2 min-w-0 items-start gap-1 text-[15px] leading-[1.95]">
          {justifyLabel(label1, 4)}
          <span className="min-w-0 flex-1 break-words text-[#333]">{value1 || '—'}</span>
        </div>
        <div className="flex w-1/2 min-w-0 items-start gap-1 text-[15px] leading-[1.95]">
          {justifyLabel(label2, 4)}
          <span className="min-w-0 flex-1 break-words text-[#333]">{value2 || '—'}</span>
        </div>
      </div>
    );
    const labTimeRaw = exam ? String(exam.resultTime || '') : '';
    const labDate = labTimeRaw ? labTimeRaw.slice(0, 10) : '—';
    const labClock = labTimeRaw.length >= 19 ? labTimeRaw.slice(11, 19) : '—';
    const labItems: { name: string; value: string; ref: string }[] = (() => {
      const raw = exam ? String(exam.result || '') : '';
      const rows: { name: string; value: string; ref: string }[] = [];
      raw.split(/\r?\n/).forEach((line) => {
        const text = line.trim();
        if (!text) return;
        const parts = text.split(/\t|\s{2,}|[|｜]/).map((part) => part.trim()).filter(Boolean);
        if (parts.length >= 2) rows.push({ name: parts[0], value: parts[1], ref: parts.slice(2).join(' ') });
      });
      return rows;
    })();
    const labTitle = exam ? (exam.examItem || '检验报告') : (assess ? `${assess.scaleName}报告单` : '报告详情');
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title={exam ? '检验报告' : '测评报告'} onBack={() => goBack('reports')} />
          <div className="bg-[#fff6e9] px-4 py-3 text-[13.5px] font-medium leading-[1.7] text-[#f08a24]">
            此结果仅作参考，最终结果请参看纸质版报告
          </div>
          {exam ? (
            <div className="m-3 overflow-hidden rounded-[4px] bg-white px-4 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="text-center text-[20px] font-semibold leading-[1.45] text-[#222]">{labTitle}</div>
              {dashed}
              {labRowPair('就诊人：', exam.patientName || patient?.name || '', '性别：', reportGender)}
              {labRowPair('年龄：', reportAge, '开方科室：', reportDeptFinal)}
              {labRow('报告时间：', reportTimeText)}
              {labRow('检查号：', reportNo)}
              {labRow('检验项目名称：', exam.examItem)}
              {labRow('标本类型名称：', exam.examCategory || '血清')}
              {labRow('检验备注：', exam.clinicalIndication || '—')}
              {labRow('报告日期：', labDate)}
              {labRow('报告时间：', labClock)}
              {labRow('审核者姓名：', exam.resultDoctor || '—')}
              {labRow('报告备注：', '—')}
              {labRow('报告号：', reportNo)}
              {labRow('报告科室名称：', exam.departmentTo || exam.department || '医学检验科')}
              {labRow('检验结果：', '—')}
              {dashed}
              <button
                type="button"
                onClick={() => setView('report-pdf')}
                className="mt-1 h-[46px] w-full rounded-[4px] text-[16px] font-medium text-white"
                style={{ background: '#33c7ae' }}
              >
                查看PDF报告
              </button>
              <div className="mt-3 flex items-center justify-between border-b border-[#eef0f3] pb-2 text-[14.5px] text-[#8b95a1]">
                <span className="w-1/2">检查项目</span>
                <span className="w-1/4 text-center">结果</span>
                <span className="w-1/4 text-right">参考值</span>
              </div>
              {labItems.length > 0 ? (
                labItems.map((item, index) => (
                  <div key={`${item.name}-${index}`} className="flex items-start border-b border-[#f2f4f7] py-2.5 text-[15px] text-[#333]">
                    <span className="w-1/2 break-words">{item.name}</span>
                    <span className="w-1/4 text-center font-medium">{item.value || '—'}</span>
                    <span className="w-1/4 break-words text-right text-[#666]">{item.ref || '—'}</span>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-[13px] text-[#999]">
                  {exam.status === 'resulted' ? '明细见PDF报告' : '报告尚未出具'}
                </div>
              )}
              <div className="mt-3 text-center text-[12.5px]" style={{ color: '#2fc7b4' }}>
                点击检查细项可查看历次对比
              </div>
            </div>
          ) : (
          <div className="m-3 rounded-[4px] bg-white px-4 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div
              className="break-words text-center font-semibold leading-[1.45] text-[#222]"
              style={{ fontSize: titleText.length > 26 ? 14 : titleText.length > 20 ? 15 : titleText.length > 15 ? 17 : 20 }}
            >
              {titleText}
            </div>
            {dashed}
            {fieldRow('就诊人：', patient?.name || '')}
            {fieldRow('性别：', reportGender)}
            {fieldRow('年龄：', reportAge)}
            {fieldRow('报告医生：', reportDoctorFinal)}
            {fieldRow('检查科室：', reportDeptFinal)}
            {fieldRow('检查号：', reportNo)}
            {fieldRow('报告时间：', reportTimeText)}
            {dashed}
            {assess ? (
              <>
                <div className="mt-1 text-[17px] font-semibold text-[#222]">测评结果</div>
                {riskRows ? (
                  <>
                    <div className="mt-2 overflow-hidden rounded-[4px] border border-[#e3e7ec]">
                      <div className="flex items-center justify-between bg-[#f5f7f9] px-3 py-2 text-[14px] font-medium text-[#444]">
                        <span>项目</span>
                        <span>项目得分</span>
                      </div>
                      <div className="flex items-center justify-between border-t border-[#eef1f4] px-3 py-2 text-[14.5px] text-[#333]">
                        <span>总分</span>
                        <span className="font-medium">{riskRows.total}</span>
                      </div>
                      {riskRows.items.map((item) => (
                        <div key={item.label} className="flex items-center justify-between border-t border-[#eef1f4] px-3 py-2 text-[14.5px] text-[#333]">
                          <span>{item.label}</span>
                          <span className="font-medium">{item.score}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 text-[14.5px] leading-[1.9] text-[#666]">总分：{riskRows.total}。</div>
                    {riskRows.items.map((item) => (
                      <div key={`${item.label}-text`} className="mt-3">
                        <div className="text-[15px] font-semibold text-[#222]">{item.label}</div>
                        <div className="mt-1 text-[14.5px] leading-[1.9] text-[#666]">
                          {item.score} 分（{item.gradeText}）：{item.advice}
                        </div>
                      </div>
                    ))}
                  </>
                ) : typeReport ? (
                  <>
                    <div className="mt-1 text-[14.5px] leading-[1.9] text-[#666]">人格类型：{typeReport.level}</div>
                    {typeReport.dimensions.length ? (
                      <div className="mt-2 overflow-hidden rounded-[4px] border border-[#e3e7ec]">
                        <div className="flex items-center justify-between bg-[#f5f7f9] px-3 py-2 text-[14px] font-medium text-[#444]">
                          <span>维度</span>
                          <span>偏好</span>
                        </div>
                        {typeReport.dimensions.map((dim) => (
                          <div key={`${dim.name}-type`} className="flex items-center justify-between border-t border-[#eef1f4] px-3 py-2 text-[14.5px] text-[#333]">
                            <span>{dim.name}</span>
                            <span className="font-medium">{dim.preference}{dim.count > 0 ? `（${dim.score}/${dim.count}）` : ''}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="mt-1 text-[14.5px] leading-[1.9] text-[#666]">总分 {assess.totalScore} 分{assess.resultLevel ? `，结果等级：${assess.resultLevel}` : ''}</div>
                )}
                {factorLines.length > 0 ? (
                  <>
                    <div className="mt-4 text-[17px] font-semibold text-[#222]">维度分析</div>
                    <div className="mt-2 overflow-hidden rounded-[4px] border border-[#e3e7ec]">
                      <div className="flex items-center bg-[#f5f7f9] px-3 py-2 text-[14px] font-medium text-[#444]">
                        <span className="w-[38%]">维度</span>
                        <span className="w-[22%] text-center">得分</span>
                        <span className="w-[40%] text-right">评价</span>
                      </div>
                      {factorLines.map((line) => (
                        <div key={`factor-${line.name}`} className="border-t border-[#eef1f4] px-3 py-2 text-[14px] text-[#333]">
                          <div className="flex items-center">
                            <span className="w-[38%] break-words">{line.name}</span>
                            <span className="w-[22%] text-center font-medium">{line.raw}{line.count > 0 ? ` / ${line.count}` : ''}</span>
                            <span className="w-[40%] text-right">{line.position}</span>
                          </div>
                          {line.desc ? <div className="mt-1 text-[13px] leading-[1.7] text-[#8a939f]">{line.desc}</div> : null}
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}
                <div className="mt-4 text-[17px] font-semibold text-[#222]">诊断意见</div>
                <div className="mt-1 whitespace-pre-wrap text-[14.5px] leading-[1.9] text-[#666]">{typeReport ? typeReport.diagnosis : (assess.resultDiagnosis || '—')}</div>
                <div className="mt-4 text-[17px] font-semibold text-[#222]">建议</div>
                <div className="mt-1 whitespace-pre-wrap text-[14.5px] leading-[1.9] text-[#666]">{typeReport ? typeReport.suggestion : (riskRows ? (assess.resultSuggestion || riskRows.items.map((item) => item.advice).join(' ')) : (assess.resultSuggestion || '—'))}</div>
                <div className="mt-5 border-t border-dashed border-[#d9dde3] pt-4">
                  <button
                    type="button"
                    onClick={() => setView('report-pdf-assess')}
                    className="flex w-full items-center justify-center rounded-[6px] py-3 text-[15px] font-medium text-white"
                    style={{ background: '#33c7ae' }}
                  >
                    查看PDF报告
                  </button>
                </div>
              </>
            ) : (
              <div className="py-10 text-center text-[13px] text-[#999]">未找到报告内容</div>
            )}
          </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (
    view === 'report-pdf-assess'
    && (activeAssessmentReport || (activeAssessmentGroup && activeAssessmentGroup.length > 0))
  ) {
    const pdfItems = activeAssessmentReport
      ? [activeAssessmentReport]
      : [...(activeAssessmentGroup || [])].sort(
        (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime(),
      );
    const pdfHtml = buildAssessReportHtml({
      items: pdfItems as unknown as PortalReportItem[],
      patientName: patient?.name || '',
      patientGender: patient?.gender || '',
      patientAge: patient?.age ? String(patient.age) : '',
      signName: '乐可',
    });
    const pdfDocTitle = pdfItems.length > 1 ? '心理测评结果报告单' : '心理测评报告单';
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[860px] bg-[#f5f6f8] pb-6">
          <div className="sticky top-0 z-10 flex items-center gap-2 bg-white px-2 py-3 shadow-sm">
            <button type="button" onClick={() => goBack('report-detail')} className="flex h-8 w-8 items-center justify-center text-[#333]" aria-label="返回">
              <span style={{ fontSize: 22, lineHeight: 1 }}>‹</span>
            </button>
            <div className="flex-1 truncate text-[16px] font-medium text-[#333]">{pdfItems.length > 1 ? '综合报告.pdf' : 'report.pdf'}</div>
            <button
              type="button"
              onClick={() => printHtml(pdfHtml, { title: pdfDocTitle })}
              className="rounded-[4px] px-3 py-1.5 text-[13px] font-medium text-white"
              style={{ background: '#128f82' }}
            >
              打印 / 保存为PDF
            </button>
          </div>
          <iframe
            title={pdfDocTitle}
            srcDoc={pdfHtml}
            className="mx-auto my-3 block w-full max-w-[820px] bg-white"
            style={{ height: 'calc(100vh - 78px)', border: 0 }}
          />
        </div>
        {toastNode}
      </div>
    );
  }
  if (view === 'report-pdf' && activeExamReport) {
    const exam = activeExamReport;
    const timeRaw = String(exam.resultTime || '');
    const reportDate = timeRaw ? timeRaw.slice(0, 10) : '—';
    const reportClock = timeRaw.length >= 19 ? timeRaw.slice(11, 19) : '—';
    const items: { name: string; value: string; ref: string }[] = (() => {
      const rows: { name: string; value: string; ref: string }[] = [];
      String(exam.result || '').split(/\r?\n/).forEach((line) => {
        const text = line.trim();
        if (!text) return;
        const parts = text.split(/\t|\s{2,}|[|｜]/).map((part) => part.trim()).filter(Boolean);
        if (parts.length >= 2) rows.push({ name: parts[0], value: parts[1], ref: parts.slice(2).join(' ') });
      });
      return rows;
    })();
    const headRow = (label1: string, value1: string, label2: string, value2: string) => (
      <div className="flex border-b border-[#dfe3e8] text-[12.5px] leading-[1.9]">
        <div className="flex w-1/2 border-r border-[#dfe3e8] px-2"><span className="w-[64px] shrink-0 text-[#666]">{label1}</span><span className="min-w-0 flex-1 break-words text-[#222]">{value1 || '—'}</span></div>
        <div className="flex w-1/2 px-2"><span className="w-[64px] shrink-0 text-[#666]">{label2}</span><span className="min-w-0 flex-1 break-words text-[#222]">{value2 || '—'}</span></div>
      </div>
    );
    const printableHtml = `<!doctype html><html><head><meta charset="utf-8"><title>${exam.examItem || '检验报告单'}</title>
<style>
@page{size:A4;margin:14mm 12mm}
body{font-family:"SimSun","Songti SC",serif;color:#111;margin:0;padding:0}
.hd{text-align:center;border-bottom:2px solid #111;padding-bottom:6px}
.hd .t{font-size:22px;font-weight:700;letter-spacing:2px}
.hd .e{font-size:9.5px;color:#444;letter-spacing:2px;margin-top:2px}
.h2{text-align:center;font-size:16px;font-weight:700;margin:10px 0 6px;letter-spacing:1px}
table{width:100%;border-collapse:collapse;font-size:11.5px}
th,td{border:1px solid #333;padding:4px 6px;line-height:1.7;text-align:left}
th{background:#f3f4f6;font-weight:600}
.meta td{border:none;padding:2px 0}
.foot{margin-top:10px;font-size:11px;line-height:1.9}
</style></head><body>
<div class="hd"><div class="t">奶龙国奶蛙市第一人民医院</div><div class="e">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div></div>
<div class="h2">临床药学研究室检测报告单</div>
<table class="meta"><tr><td>报告单号：${exam.id || '—'}</td><td>报告日期：${reportDate}</td><td>报告时间：${reportClock}</td></tr></table>
<table>
<tr><td>病人类别：${'住院'}</td><td>姓名：${exam.patientName || patient?.name || ''}</td><td>性别：${patient?.gender || ''}</td><td>年龄：${patient?.age || ''}岁</td></tr>
<tr><td>科室：${exam.department || exam.departmentTo || ''}</td><td>病区：</td><td>床号：</td><td>登记号：${exam.id || ''}</td></tr>
<tr><td colspan="2">申请时间：${reportDate} ${reportClock}</td><td colspan="2">送检医生：${exam.orderingDoctor || ''}</td></tr>
<tr><td colspan="4">申请项目：${exam.examItem || ''}</td></tr>
<tr><td colspan="4">临床诊断：${exam.clinicalIndication || ''}</td></tr>
</table>
<table style="margin-top:8px"><thead><tr><th style="width:34%">检验项目</th><th style="width:14%">缩写</th><th style="width:18%">结果</th><th style="width:14%">单位</th><th style="width:20%">参考值</th></tr></thead><tbody>
${(items.length ? items : [{ name: exam.examItem || '—', value: '—', ref: '—' }]).map((it) => `<tr><td>${it.name}</td><td></td><td><b>${it.value || '—'}</b></td><td></td><td>${it.ref || '—'}</td></tr>`).join('')}
</tbody></table>
<div class="foot">备注：此结果仅作参考，最终结果请参看纸质版报告。<br/>报告科室：${exam.departmentTo || '临床药学研究室'}　　审核者：${exam.resultDoctor || '—'}　　报告时间：${reportDate} ${reportClock}</div>
</body></html>`;
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-24">
          <div className="sticky top-0 z-10 flex items-center gap-2 bg-white px-2 py-3 shadow-sm">
            <button type="button" onClick={() => goBack('report-detail')} className="flex h-8 w-8 items-center justify-center text-[#333]" aria-label="返回">
              <span style={{ fontSize: 22, lineHeight: 1 }}>‹</span>
            </button>
            <div className="flex-1 truncate text-[16px] font-medium text-[#333]">report.pdf</div>
          </div>
          <div className="relative m-3 overflow-hidden rounded-[4px] bg-white px-4 py-5 shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
            <img src={labWatermark} alt="" aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 w-[300px] -translate-x-1/2 -translate-y-1/2 select-none opacity-60" />
            <div className="relative">
              <div className="flex items-center justify-center gap-2 border-b-2 border-[#111] pb-2">
                <img src={nailongEmblem} alt="院徽" className="h-10 w-10 object-contain" />
                <div className="text-center">
                  <div className="text-[17px] font-bold leading-tight tracking-[1px] text-[#111]">奶龙国奶蛙市第一人民医院</div>
                  <div className="mt-[2px] text-[8px] tracking-[0.6px] text-[#6b7280]">NAILONGGUO NAIWA CITY FIRST PEOPLE&apos;S HOSPITAL</div>
                </div>
              </div>
              <div className="mt-3 text-center text-[15px] font-bold text-[#111]">临床药学研究室检测报告单</div>
              <div className="mt-2 border border-[#dfe3e8]">
                {headRow('报告单号：', String(exam.id || '—'), '报告日期：', reportDate)}
                {headRow('姓名：', exam.patientName || patient?.name || '', '性别：', patient?.gender || '')}
                {headRow('年龄：', patient?.age ? `${patient.age}岁` : '', '科室：', exam.department || exam.departmentTo || '')}
                {headRow('申请项目：', exam.examItem || '', '审核者：', exam.resultDoctor || '—')}
                {headRow('报告时间：', `${reportDate} ${reportClock}`, '备注：', '此结果仅作参考')}
              </div>
              <div className="mt-3 border border-[#dfe3e8]">
                <div className="flex border-b border-[#dfe3e8] bg-[#f3f4f6] text-[12.5px] font-medium text-[#333]">
                  <span className="w-[38%] px-2 py-1.5">检验项目</span>
                  <span className="w-[22%] px-2 py-1.5 text-center">结果</span>
                  <span className="w-[40%] px-2 py-1.5 text-right">参考值</span>
                </div>
                {(items.length ? items : [{ name: exam.examItem || '—', value: '—', ref: '—' }]).map((item, index) => (
                  <div key={`${item.name}-${index}`} className="flex border-b border-[#eef0f3] py-1.5 text-[12.5px] text-[#222]">
                    <span className="w-[38%] break-words px-2">{item.name}</span>
                    <span className="w-[22%] break-words px-2 text-center font-medium">{item.value || '—'}</span>
                    <span className="w-[40%] break-words px-2 text-right">{item.ref || '—'}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[11.5px] leading-[1.8] text-[#666]">
                备注：此结果仅作参考，最终结果请参看纸质版报告。
              </div>
            </div>
          </div>
          <div className="fixed bottom-0 left-1/2 w-full max-w-[460px] -translate-x-1/2 bg-white px-4 py-3 shadow-[0_-1px_6px_rgba(0,0,0,0.06)]">
            <button
              type="button"
              onClick={() => printHtml(printableHtml, { title: exam.examItem || '检验报告' })}
              className="h-[46px] w-full rounded-[4px] text-[16px] font-medium text-white"
              style={{ background: '#33c7ae' }}
            >
              打印 / 保存为PDF
            </button>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'prescriptions') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title="我的处方" onBack={() => goBack(prescriptionsBackView)} />
          {prescriptionsLoading ? (
            <div className="flex items-center justify-center gap-2 py-20 text-[13px] text-[#999]">
              <Loader2 size={16} className="animate-spin" /> 正在加载处方…
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="py-20 text-center">
              <ClipboardList size={34} className="mx-auto text-slate-200" />
              <div className="mt-3 text-[13px] text-[#999]">暂无处方记录</div>
            </div>
          ) : (
            <div className="mt-2 space-y-2">
              {prescriptions.map((prescription) => {
                const expanded = expandedPrescriptionId === prescription.id;
                const statusText = prescription.status === 'paid' ? '已缴费' : prescription.status === 'pending_payment' ? '待缴费' : '草稿';
                return (
                  <div key={prescription.id} className="bg-white px-4 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[15px] text-[#333]">{prescription.department || '—'} · {prescription.prescribingDoctor || '—'}</div>
                        <div className="mt-1 text-[12px] text-[#999]">处方号 {prescription.prescriptionNo}</div>
                        <div className="mt-0.5 text-[12px] text-[#999]">{(prescription.items || []).length} 种药品</div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-[15.5px] font-semibold text-[#e08a2e]">¥{Number(prescription.totalAmount || 0).toFixed(2)}</div>
                        <div className="mt-1 text-[11.5px]" style={{ color: prescription.status === 'paid' ? '#2aa896' : '#e08a2e' }}>{statusText}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => setExpandedPrescriptionId(expanded ? null : prescription.id)} className="mt-2 text-[12.5px]" style={{ color: '#2aa896' }}>{expanded ? '收起明细' : '查看明细 ›'}</button>
                    {expanded && (
                      <div className="mt-2 space-y-2 rounded-[3px] bg-[#f8fafb] px-3 py-2">
                        {(prescription.items || []).map((item) => (
                          <div key={item.id} className="flex items-start justify-between gap-3 text-[12.5px] leading-[1.7] text-[#555]">
                            <span className="min-w-0 flex-1">{item.drugName}{item.specLabel ? `（${item.specLabel}）` : ''}<br /><span className="text-[11.5px] text-[#999]">{item.dosage || ''} {item.frequency || ''} {item.route || ''}</span></span>
                            <span className="shrink-0 text-[#999]">×{item.quantity}{item.unit || ''}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'payment-center') {
    const prescriptionTotal = unpaidPrescriptions.reduce((sum, item) => sum + portalPrescriptionAmount(item), 0);
    const examTotal = unpaidExams.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const grandTotal = prescriptionTotal + examTotal;
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title="门诊缴费" onBack={() => goBack('home')} />
          {paymentCenterLoading ? (
            <div className="flex items-center justify-center gap-2 py-20 text-[13px] text-[#999]">
              <Loader2 size={16} className="animate-spin" /> 正在查询待缴费用…
            </div>
          ) : (
            <>
              <div className="mx-3 mt-3 rounded-[6px] bg-gradient-to-r from-[#43d3a2] to-[#2bbf94] px-4 py-4 text-white">
                <div className="text-[12.5px] text-white/85">待缴金额合计</div>
                <div className="mt-1 text-[26px] font-semibold">¥{grandTotal.toFixed(2)}</div>
                <div className="mt-1 text-[11.5px] text-white/80">共 {unpaidPrescriptions.length + unpaidExams.length} 笔待缴项目</div>
              </div>
              {unpaidPrescriptions.length > 0 && (
                <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-2">
                  <div className="py-2 text-[13.5px] font-medium text-[#333]">待缴处方</div>
                  {unpaidPrescriptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        const base = new Date(item.createdAt || Date.now()).getTime();
                        const group = unpaidPrescriptions.filter((other) => {
                          if (other.id === item.id) return true;
                          const sameDept = String(other.department || '') === String(item.department || '');
                          const sameDoctor = String(other.prescribingDoctor || '') === String(item.prescribingDoctor || '');
                          const time = new Date(other.createdAt || 0).getTime();
                          return sameDept && sameDoctor && Math.abs(time - base) <= 3 * 60 * 60 * 1000;
                        });
                        setActiveUnpaidRx(item);
                        setActiveUnpaidRxGroup(group.length ? group : [item]);
                        setView('unpaid-rx-detail');
                      }}
                      className="flex w-full items-center justify-between gap-2 border-t border-[#f2f2f2] py-3 text-left"
                    >
                      <div className="min-w-0">
                        <div className="text-[14px] text-[#333]">{item.department || '门诊'} · {item.prescribingDoctor || '—'}</div>
                        <div className="mt-0.5 text-[12px] text-[#999]">处方号 {item.prescriptionNo} · {item.items?.length || 0} 项</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="text-[15px] font-medium text-[#e08a2e]">¥{portalPrescriptionAmount(item).toFixed(2)}</span>
                        <ChevronRight size={15} className="text-[#c4ccd3]" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {unpaidExams.length > 0 && (
                <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-2">
                  <div className="py-2 text-[13.5px] font-medium text-[#333]">待缴检查</div>
                  {unpaidExams.map((item) => (
                    <div key={item.id} className="flex items-center justify-between border-t border-[#f2f2f2] py-3">
                      <div className="min-w-0">
                        <div className="text-[14px] text-[#333]">{item.examItem}</div>
                        <div className="mt-0.5 text-[12px] text-[#999]">{item.department || item.departmentTo || '—'} · {item.orderingDoctor || '—'}</div>
                      </div>
                      <div className="shrink-0 text-[15px] font-medium text-[#e08a2e]">¥{Number(item.amount || 0).toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              )}
              {unpaidPrescriptions.length === 0 && unpaidExams.length === 0 && (
                <div className="py-16 text-center">
                  <Wallet size={34} className="mx-auto text-slate-200" />
                  <div className="mt-3 text-[13px] text-[#999]">当前没有待缴费用</div>
                </div>
              )}
              <div className="px-3 pt-4">
                <button
                  type="button"
                  disabled={paying || grandTotal <= 0}
                  onClick={async () => {
                    if (grandTotal <= 0) {
                      setToast('当前没有待缴费用');
                      return;
                    }
                    setPaying(true);
                    try {
                      if (unpaidPrescriptions.length) {
                        await api.confirmPrescriptionPayment({ prescriptionIds: unpaidPrescriptions.map((item) => item.id) });
                      }
                      if (unpaidExams.length) {
                        await api.confirmExamPayment(unpaidExams.map((item) => item.id));
                      }
                      setUnpaidPrescriptions([]);
                      setUnpaidExams([]);
                      setToast('缴费成功，可在「缴费记录」查看明细');
                    } catch {
                      setToast('缴费失败，请稍后重试或到收费窗口办理');
                    } finally {
                      setPaying(false);
                    }
                  }}
                  className="h-[44px] w-full rounded-full text-[15px] font-medium text-white disabled:opacity-60"
                  style={{ background: '#35c6b1' }}
                >
                  {paying ? '支付中…' : '去缴费'}
                </button>
              </div>
            </>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'unpaid-rx-detail' && activeUnpaidRx) {
    const rx = activeUnpaidRx;
    const rxGroup = activeUnpaidRxGroup.length ? activeUnpaidRxGroup : [rx];
    const rxItems = rxGroup.flatMap((one) => one.items || []);
    const rxTotal = rxGroup.reduce((sum, one) => sum + portalPrescriptionAmount(one), 0);
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-24">
          <PhoneHeader title="处方详情" onBack={() => goBack('payment-center')} />
          <div className="mt-3 bg-white px-4 py-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[12.5px] text-[#999]">待缴金额</span>
              <span className="text-[24px] font-semibold" style={{ color: '#e08a2e' }}>¥{rxTotal.toFixed(2)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-[#f4f4f4] pt-2 text-[12.5px] text-[#666]">
              <span>处方号 {rxGroup.map((one) => one.prescriptionNo).filter(Boolean).join(' / ')}</span>
              <span className="rounded-full px-2 py-0.5 text-[11px]" style={{ background: '#fff4e6', color: '#d9822b' }}>待缴费</span>
            </div>
          </div>

          <div className="mt-3 bg-white px-4 py-1">
            {[
              { label: '就诊人', value: rx.patientName || patient?.name || '—' },
              { label: '开方科室', value: rx.department || '门诊' },
              { label: '开方医生', value: rx.prescribingDoctor || '—' },
              { label: '开方时间', value: rx.createdAt ? String(rx.createdAt).replace('T', ' ').slice(0, 19) : '—' },
              rx.diagnosis ? { label: '临床诊断', value: rx.diagnosis } : null,
            ].filter(Boolean).map((row) => (
              <div key={(row as { label: string }).label} className="flex items-start justify-between border-b border-[#f4f4f4] py-2.5 text-[13px] last:border-b-0">
                <span className="shrink-0 text-[#999]">{(row as { label: string }).label}</span>
                <span className="ml-4 text-right text-[#333]">{(row as { value: string }).value}</span>
              </div>
            ))}
          </div>

          <div className="mx-3 mt-3 rounded-[6px] bg-white pb-1">
            <div className="px-4 pt-3 text-[13.5px] font-medium text-[#333]">费用明细</div>
            <div className="mt-2 grid grid-cols-[1fr_54px_38px_62px] gap-1 border-b border-[#f4f4f4] px-4 pb-1.5 text-[11.5px] text-[#999]">
              <span>项目名称</span>
              <span className="text-right">单价</span>
              <span className="text-right">数量</span>
              <span className="text-right">金额</span>
            </div>
            {rxItems.map((item) => {
              const qty = Number(item.quantity || 0);
              const unitPrice = Number(item.unitPrice || 0) || resolvePortalListedPrice(item.drugName);
              const amount = Number(item.subtotal || unitPrice * qty);
              return (
                <div key={item.id} className="border-b border-[#f7f7f7] px-4 py-2.5 last:border-b-0">
                  <div className="grid grid-cols-[1fr_54px_38px_62px] gap-1 text-[12.5px] text-[#333]">
                    <span className="min-w-0 break-words">{item.drugName}</span>
                    <span className="text-right text-[#666]">{unitPrice.toFixed(2)}</span>
                    <span className="text-right text-[#666]">{qty}{item.unit || ''}</span>
                    <span className="text-right">{amount.toFixed(2)}</span>
                  </div>
                  {item.specLabel ? <div className="mt-0.5 text-[11px] text-[#aaa]">{item.specLabel}</div> : null}
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px] text-[#777]">
                    {item.dosage ? <span>每次 {item.dosage}</span> : null}
                    {item.frequency ? <span>{item.frequency}</span> : null}
                    {item.route ? <span>{item.route}</span> : null}
                    {item.durationDays ? <span>疗程 {item.durationDays} 天</span> : null}
                  </div>
                  {item.remark ? <div className="mt-0.5 text-[11.5px] text-[#8a8f95]">备注：{item.remark}</div> : null}
                </div>
              );
            })}
            {rxItems.length === 0 && <div className="px-4 py-6 text-center text-[12.5px] text-[#999]">该处方暂无明细</div>}
            <div className="flex items-center justify-between px-4 py-3 text-[13px]">
              <span className="text-[#666]">合计</span>
              <span className="text-[16px] font-medium" style={{ color: '#e08a2e' }}>¥{rxTotal.toFixed(2)}</span>
            </div>
          </div>

          {rx.remark ? (
            <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-3 text-[12.5px] leading-[1.8] text-[#666]">
              <div className="text-[12.5px] text-[#999]">处方备注</div>
              <div className="mt-1 whitespace-pre-wrap">{rx.remark}</div>
            </div>
          ) : null}

          <div className="fixed inset-x-0 bottom-0 mx-auto max-w-[460px] border-t border-[#eee] bg-white px-3 py-2.5">
            <button
              type="button"
              disabled={paying || rxTotal <= 0}
              onClick={async () => {
                if (rxTotal <= 0) {
                  setToast('该处方金额为 0，请到收费窗口核实');
                  return;
                }
                setPaying(true);
                try {
                  await api.confirmPrescriptionPayment({ prescriptionIds: rxGroup.map((one) => one.id) });
                  setToast('缴费成功，可在「缴费记录」查看明细');
                  setActiveUnpaidRx(null);
                  setActiveUnpaidRxGroup([]);
                  openPaymentCenter();
                } catch {
                  setToast('缴费失败，请稍后重试或到收费窗口办理');
                } finally {
                  setPaying(false);
                }
              }}
              className="h-[44px] w-full rounded-full text-[15px] font-medium text-white disabled:opacity-60"
              style={{ background: '#35c6b1' }}
            >
              {paying ? '支付中…' : `立即缴费 ¥${rxTotal.toFixed(2)}`}
            </button>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'triage') {
    const triageOptions = [
      { label: '入睡困难、早醒、睡眠质量差', dept: '睡眠门诊' },
      { label: '情绪低落、兴趣减退、精力差', dept: '焦虑抑郁专科门诊' },
      { label: '紧张担心、心慌、惊恐发作', dept: '焦虑抑郁专科门诊' },
      { label: '儿童青少年情绪、学习或行为问题', dept: '儿童青少年心理门诊' },
      { label: '记忆力下降、老年情绪与睡眠问题', dept: '老年精神科门诊' },
      { label: '反复躯体不适、检查无明显异常', dept: '心身医学门诊' },
      { label: '幻觉、猜疑、言行异常', dept: '精神科门诊' },
    ];
    const recommended = triageOptions.find((item) => item.label === triageSymptom)?.dept || '';
    const matchedDept = recommended ? departments.find((dept) => dept.name.includes(recommended)) : undefined;
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title="智能导诊" onBack={() => goBack('home')} />
          <div className="mx-3 mt-3 rounded-[4px] bg-[#eef8f6] px-4 py-3 text-[12.5px] leading-[1.85] text-[#4f8d85]">请选择最接近您目前情况的一项，系统将为您推荐就诊科室。急危重症请直接到急诊科就诊。</div>
          <div className="mx-3 mt-3 rounded-[4px] bg-white px-4">
            {triageOptions.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setTriageSymptom(option.label)}
                className="flex w-full items-center gap-3 border-b border-[#f2f2f2] py-3.5 text-left last:border-b-0"
              >
                <span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${triageSymptom === option.label ? 'border-transparent' : 'border-[#d5dbe1]'}`} style={{ background: triageSymptom === option.label ? '#35c6b1' : '#fff' }}>
                  {triageSymptom === option.label && <span className="h-[7px] w-[7px] rounded-full bg-white" />}
                </span>
                <span className="text-[13.5px] text-[#333]">{option.label}</span>
              </button>
            ))}
          </div>
          {recommended && (
            <div className="mx-3 mt-3 rounded-[4px] bg-white px-4 py-4">
              <div className="text-[12.5px] text-[#999]">推荐科室</div>
              <div className="mt-1 text-[17px] font-medium" style={{ color: '#2aa896' }}>{recommended}</div>
              <div className="mt-1 text-[12px] leading-[1.7] text-[#999]">以上仅为初步分诊建议，最终以医生评估为准。</div>
              <button
                type="button"
                onClick={() => {
                  if (matchedDept) {
                    setActiveDept(matchedDept);
                    setDeptSideMode('dept');
                    setView('departments');
                  } else {
                    setToast('暂未找到对应科室，请到科室列表选择');
                  }
                }}
                className="mt-3 h-[40px] w-full rounded-full text-[14px] font-medium text-white"
                style={{ background: '#35c6b1' }}
              >去挂号</button>
            </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'long-term') {
    const latestVisit = patientRecords[0];
    const reminderDate = latestVisit?.appointmentDate ? new Date(new Date(latestVisit.appointmentDate).getTime() + 30 * 24 * 3600 * 1000) : null;
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title="长期模式" onBack={() => goBack('home')} />
          <div className="mx-3 mt-3 rounded-[8px] bg-gradient-to-r from-[#43d3a2] to-[#2bbf94] px-4 py-4 text-white">
            <div className="text-[17px] font-semibold">{patient?.name || '未绑定就诊人'}</div>
            <div className="mt-1 text-[12px] text-white/85">{patient ? `${patient.gender} · ${patient.age} · 登记号 ${patient.patientNo}` : '绑定就诊人后可使用长期管理'}</div>
          </div>
          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="text-[14px] font-medium text-[#333]">复诊提醒</div>
            {reminderDate && !Number.isNaN(reminderDate.getTime()) ? (
              <div className="mt-2 text-[13px] leading-[1.8] text-[#666]">根据最近一次就诊记录，建议复诊日期：<span className="font-medium" style={{ color: '#2aa896' }}>{reminderDate.toISOString().slice(0, 10)}</span></div>
            ) : (
              <div className="mt-2 text-[13px] text-[#999]">暂无就诊记录，无法生成复诊提醒</div>
            )}
            <button type="button" onClick={openRegistration} className="mt-3 rounded-full px-4 py-1.5 text-[12.5px] text-white" style={{ background: '#35c6b1' }}>去预约复诊</button>
          </div>
          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[14px] font-medium text-[#333]">用药提醒</div>
                <div className="mt-1 text-[12px] text-[#999]">按设定时间提醒您按时服药</div>
              </div>
              <button
                type="button"
                onClick={() => updateMedReminder({ ...medReminder, enabled: !medReminder.enabled })}
                className={`relative h-[26px] w-[46px] rounded-full transition-colors ${medReminder.enabled ? '' : 'bg-[#dfe4e8]'}`}
                style={medReminder.enabled ? { background: '#35c6b1' } : undefined}
              >
                <span className={`absolute top-[3px] h-[20px] w-[20px] rounded-full bg-white transition-all ${medReminder.enabled ? 'left-[23px]' : 'left-[3px]'}`} />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-[12.5px] text-[#666]">提醒时间</span>
              <input
                type="time"
                value={medReminder.time}
                onChange={(event) => updateMedReminder({ ...medReminder, time: event.target.value })}
                className="h-[34px] rounded-[3px] border border-[#e5e5e5] px-2 text-[13px] outline-none focus:border-[#35c6b1]"
              />
            </div>
          </div>
          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="text-[14px] font-medium text-[#333]">长期处方</div>
            {prescriptions.filter((item) => (item.items || []).length > 0).slice(0, 3).map((item) => (
              <div key={item.id} className="mt-2 flex items-center justify-between border-b border-[#f2f2f2] pb-2 last:border-b-0">
                <span className="min-w-0 flex-1 truncate text-[13px] text-[#555]">{(item.items || []).map((drug) => drug.drugName).join('、')}</span>
                <button type="button" onClick={() => openPrescriptions('long-term')} className="ml-2 shrink-0 text-[12px]" style={{ color: '#2aa896' }}>查看</button>
              </div>
            ))}
            {prescriptions.length === 0 && (
              <div className="mt-2 text-[13px] text-[#999]">
                暂无长期处方
                <button type="button" onClick={() => openPrescriptions('long-term')} className="ml-2 text-[12.5px]" style={{ color: '#2aa896' }}>查看我的处方</button>
              </div>
            )}
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'messages') {
    const messageItems = [
      ...serviceRequests.map((item) => ({
        id: item.id,
        title: `${item.serviceTitle}申请已提交`,
        desc: '我们已收到您的申请，请留意医院通知。',
        time: item.createdAt,
      })),
      ...patientRecords.slice(0, 10).map((record) => ({
        id: `reg-${record.id}`,
        title: '挂号成功',
        desc: `${normalizeDeptName(record.department) || record.department} · ${record.doctor || ''} · ${(record.appointmentDate || '').slice(0, 16).replace('T', ' ')}`,
        time: record.appointmentDate || record.regTime || '',
      })),
    ].filter((item) => item.time).sort((a, b) => String(b.time).localeCompare(String(a.time)));
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title="消息列表" onBack={() => goBack('profile')} />
          {messageItems.length === 0 ? (
            <div className="py-20 text-center">
              <MessageCircle size={34} className="mx-auto text-slate-200" />
              <div className="mt-3 text-[13px] text-[#999]">暂无新消息</div>
            </div>
          ) : (
            <div className="mx-3 mt-3 space-y-2">
              {messageItems.map((item) => (
                <div key={item.id} className="rounded-[6px] bg-white px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[14px] text-[#333]">{item.title}</span>
                    <span className="shrink-0 text-[11.5px] text-[#aaa]">{String(item.time).slice(0, 10)}</span>
                  </div>
                  <div className="mt-1 text-[12.5px] leading-[1.7] text-[#888]">{item.desc}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'agreement') {
    const isService = activeAgreement === 'service';
    const paragraphs = isService
      ? [
          '一、本平台由奶龙国奶蛙市第一人民医院提供，用于预约挂号、报告查询、门诊缴费等便民服务。',
          '二、您应使用本人真实身份信息注册并绑定就诊人，不得冒用他人信息。',
          '三、平台提供的报告、处方等信息仅供参考，具体诊疗以医院现场医疗文书为准。',
          '四、如遇系统故障或号源异常，请以医院现场安排为准。',
          '五、您应遵守平台使用规范，不得利用平台从事任何违法违规活动。',
        ]
      : [
          '一、我们仅收集为您提供挂号、缴费、报告查询等服务所必需的个人信息。',
          '二、您的身份信息、就诊信息仅用于院内诊疗与便民服务，不会用于其他用途。',
          '三、除法律法规要求或您另行授权外，我们不会向第三方提供您的个人信息。',
          '四、您可以在个人中心查看、更正您的就诊人信息，或申请注销账号。',
          '五、我们采取加密传输、访问控制等措施保护您的信息安全。',
        ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-16">
          <PhoneHeader title={isService ? '服务协议' : '隐私授权协议'} onBack={() => goBack('profile')} />
          <div className="mx-3 mt-3 rounded-[6px] bg-white px-4 py-4">
            <div className="text-[15px] font-medium text-[#333]">{isService ? '奶龙国奶蛙市第一人民医院患者服务协议' : '隐私授权协议'}</div>
            <div className="mt-3 space-y-2.5 text-justify text-[13px] leading-[1.9] text-[#555]">
              {paragraphs.map((text) => <p key={text}>{text}</p>)}
            </div>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'payment-detail' && activePaymentRecord) {
    const record = activePaymentRecord as HisRegistrationRecord & {
      payTime?: string;
      payStatus?: string;
      transactionNo?: string;
      hospitalOrderNo?: string;
      platformOrderNo?: string;
    };
    const cardNo = resolvePortalCardNo(patient) || record.outpatientNo || '';
    const payTime = formatPaymentTime(record.payTime || record.regTime || record.appointmentDate);
    const fee = Number(record.fee || 0);
    const seed = String(record.id || record.regNo || '').replace(/\D/g, '') || '0';
    const hospitalOrderNo = record.hospitalOrderNo || record.regNo || '—';
    const platformOrderNo = record.platformOrderNo || `${seed}648265657045952516`.slice(0, 18);
    const transactionNo = record.transactionNo || `45${seed}0601202612161899292606`.slice(0, 28);
    const detailRows: Array<[string, string]> = [
      ['医院名称', HOSPITAL_NAME],
      ['医院单号', hospitalOrderNo],
      ['平台单号', platformOrderNo],
      ['支付流水号', transactionNo],
      ['支付状态', record.payStatus || '已支付'],
      ['支付时间', payTime || '—'],
    ];
    const rxRows = paymentRxItems.length > 0
      ? paymentRxItems
      : [{
          name: `${record.regType || '门诊'}挂号费`,
          spec: [normalizeDeptName(record.department) || record.department, record.doctor].filter(Boolean).join(' · '),
          qty: 1,
          unitPrice: fee,
          amount: fee,
        }];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-10">
          <header className="relative" style={{ background: 'linear-gradient(180deg, #3fd0ab 0%, #2fbf9a 100%)' }}>
            <div className="flex h-[54px] items-center justify-between px-3">
              <button type="button" onClick={() => goBack('payments')} className="flex h-9 w-9 items-center justify-center rounded-full text-white active:bg-white/20">
                <ArrowLeft size={22} strokeWidth={1.8} />
              </button>
              <div className="text-[17px] font-medium tracking-wide text-white">门诊缴费详情</div>
              <div className="h-9 w-9" />
            </div>
            <div className="px-4 pb-5 pt-1">
              <div className="flex items-center gap-2">
                <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white">
                  <Check size={16} className="text-[#2fbf9a]" strokeWidth={3.2} />
                </span>
                <span className="text-[22px] font-semibold text-white">缴费成功</span>
              </div>
              <p className="mt-3 text-[14px] leading-[1.8] text-white/90">缴费成功请携带就诊卡到对应科室执行取药或检查检验。如需发票，请在“小程序—电子发票”中获取。</p>
            </div>
          </header>

          <section className="bg-white px-4 pb-5 pt-4">
            <h2 className="text-[18px] text-[#222]">就诊凭条</h2>
            <div className="mt-2">{cardNo ? <Barcode value={cardNo} height={112} /> : null}</div>
            <div className="mt-1 text-center text-[14px] tracking-[1px] text-[#333]">{cardNo || '—'}</div>
          </section>

          <section className="mt-2 bg-white px-4 py-4">
            <h2 className="text-[18px] text-[#222]">就诊信息</h2>
            <div className="mt-3 space-y-3.5">
              {[
                ['就诊人', record.patientName || patient.name || '—'],
                ['就诊卡号', cardNo || '—'],
                ['医院名称', HOSPITAL_NAME],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 text-[15px] leading-[1.6]">
                  <span className="shrink-0 text-[#999]">{label}</span>
                  <span className="text-right text-[#333]">{value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-2 bg-white px-4 py-4">
            <button
              type="button"
              onClick={() => setPaymentRxOpen((prev) => !prev)}
              className="flex w-full items-center justify-between text-left"
              aria-expanded={paymentRxOpen}
            >
              <h2 className="text-[18px] text-[#222]">处方单</h2>
              {paymentRxOpen ? <ChevronUp size={20} color="#2bbf94" /> : <ChevronDown size={20} color="#2bbf94" />}
            </button>
            {paymentRxOpen ? (
              <div className="mt-2">
                <div className="grid grid-cols-[1fr_62px_42px_72px] items-center gap-1 border-b border-[#eee] pb-2 text-[12.5px] text-[#999]">
                  <span>项目名称</span>
                  <span className="text-right">单价(元)</span>
                  <span className="text-right">数量</span>
                  <span className="text-right">金额(元)</span>
                </div>
                {rxRows.map((item, index) => (
                  <div key={`${item.name}-${index}`} className="grid grid-cols-[1fr_62px_42px_72px] items-start gap-1 border-b border-[#f2f2f2] py-3 text-[14px] leading-[1.6] text-[#333] last:border-b-0">
                    <span className="min-w-0 break-words">{item.name}{item.spec ? <span className="text-[#888]">[{item.spec}]</span> : null}</span>
                    <span className="text-right text-[#666]">{item.unitPrice.toFixed(2)}</span>
                    <span className="text-right text-[#666]">{item.qty}</span>
                    <span className="text-right text-[#333]">{item.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <section className="mt-2 bg-white px-4 py-4">
            <button
              type="button"
              onClick={() => setPaymentPayOpen((prev) => !prev)}
              className="flex w-full items-center justify-between text-left"
              aria-expanded={paymentPayOpen}
            >
              <h2 className="text-[18px] text-[#222]">缴费详情</h2>
              {paymentPayOpen ? <ChevronUp size={20} color="#2bbf94" /> : <ChevronDown size={20} color="#2bbf94" />}
            </button>
            {paymentPayOpen ? (
              <div className="mt-3">
                <div className="flex items-baseline justify-between gap-4 pb-3">
                  <span className="shrink-0 text-[15px] text-[#999]">交易金额</span>
                  <span className="text-[24px] text-[#222]">¥ {formatMoney(fee)}</span>
                </div>
                <div className="space-y-3.5">
                  {detailRows.map(([label, value]) => (
                    <div key={label} className="flex items-start justify-between gap-4">
                      <span className="shrink-0 text-[15px] text-[#999]">{label}</span>
                      <span className="max-w-[72%] break-all text-right text-[15px] leading-[1.6] text-[#666]">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        </div>
        {toastNode}
      </div>
    );
  }
  if (view === 'payments') {
    /* 挂号缴费记录 + 处方缴费记录各自独立成条，按本地时间倒序合并展示（最新一条在最上面） */
    const paidRecords = [...patientRecords, ...paidRxRecords]
      .filter((record) => !/退|取消/.test(record.status || ''))
      .sort((a, b) => {
        const aText = formatPaymentTime((a as HisRegistrationRecord & { payTime?: string }).payTime || a.regTime || a.appointmentDate);
        const bText = formatPaymentTime((b as HisRegistrationRecord & { payTime?: string }).payTime || b.regTime || b.appointmentDate);
        return bText.localeCompare(aText);
      });
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-16">
          <PhoneHeader title="门诊缴费记录" onBack={() => goBack(paymentsBackView)} greenLine={false} />
          <div className="flex items-center bg-[#fff8ec] px-4 py-3.5 text-[14px] font-medium text-[#e8973c]">暂时只支持查询30天内的缴费记录</div>
          {recordsLoading ? (
            <div className="flex items-center justify-center gap-2 py-20 text-[13px] text-slate-400">
              <Loader2 size={16} className="animate-spin" /> 正在加载缴费记录…
            </div>
          ) : paidRecords.length === 0 ? (
            <div className="py-16 text-center">
              <Wallet size={34} className="mx-auto text-slate-200" />
              <div className="mt-3 text-[13px] text-slate-400">暂无门诊缴费记录</div>
            </div>
          ) : (
            paidRecords.map((record) => {
              const withPayTime = record as HisRegistrationRecord & { payTime?: string };
              /* 列表时间必须优先取缴费时间：挂号记录的 appointmentDate 是预约就诊日，
                 凌晨缴费时会被显示成前一天 */
              const rawDate = withPayTime.payTime || record.regTime || record.appointmentDate || '';
              return (
                <button
                  key={record.id}
                  type="button"
                  onClick={() => openPaymentDetail(record)}
                  className="flex w-full items-start gap-3 border-b border-[#f0f0f0] px-4 py-[18px] text-left active:bg-[#fafafa]"
                >
                  <span className="mt-[2px] flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full" style={{ background: '#45d3a6' }}>
                    <Check size={19} className="text-white" strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[17px] text-[#222]">缴费成功</span>
                      <span className="shrink-0 text-[18px] text-[#e09a4a]">¥ {(record.fee || 0).toFixed(2)}</span>
                    </span>
                    <span className="mt-1.5 flex items-baseline justify-between gap-2">
                      <span className="truncate text-[15px] text-[#999]">{record.patientName || patient.name}</span>
                      <span className="shrink-0 text-[14px] text-[#999]">{formatPaymentTime(rawDate)}</span>
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
        {toastNode}
      </div>
    );
  }
  if (view === 'favorites') {
    const favoriteDoctors = allDoctors.filter((doctor) => favoriteDoctorIds.includes(doctor.id));
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-16">
          <PhoneHeader title="我的收藏" onBack={() => goBack('profile')} />
          {favoriteDoctors.length === 0 ? (
            <div className="py-20 text-center">
              <Star size={34} className="mx-auto text-slate-200" />
              <div className="mt-3 text-[13px] text-slate-400">还没有收藏医生</div>
              <button type="button" onClick={() => { setDeptListMode('doctor'); setView('dept-intro'); }} className="mt-4 rounded-full px-5 py-2 text-[12px] font-medium text-white" style={{ background: TEAL }}>去看医生介绍</button>
            </div>
          ) : (
            favoriteDoctors.map((doctor) => (
              <button
                key={doctor.id}
                type="button"
                onClick={() => openDoctor(doctor, 'doctor-intro')}
                className="flex w-full items-start gap-3 border-b border-[#ececec] px-4 py-3.5 text-left active:bg-[#fafafa]"
              >
                <span className="relative flex h-[74px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-[#e8f1f2] text-[22px] font-semibold text-[#2aa896]">
                  <span>{doctor.name.slice(0, 1)}</span>
                  {doctor.avatar && <img src={doctor.avatar} alt={doctor.name} className="absolute inset-0 h-full w-full object-cover object-top" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
                </span>
                <span className="min-w-0 flex-1 pt-0.5">
                  <span className="block text-[16px] font-medium leading-[1.5] text-[#222]">{doctor.name}</span>
                  <span className="mt-0.5 block text-[13px] text-[#555]">{doctor.title}</span>
                  <span className="mt-1 block truncate text-[12px] text-[#999]">{normalizeDeptName(doctor.department)}</span>
                </span>
                <Star size={18} fill="#f4b740" className="mt-1 shrink-0 text-[#f4b740]" />
              </button>
            ))
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'record-detail' && activeRecord) {
    const record = activeRecord as HisRegistrationRecord & {
      doctorTitle?: string;
      location?: string;
      queueNo?: string | number;
      cancelTime?: string;
      cancelReason?: string;
      payTime?: string;
      payStatus?: string;
      transactionNo?: string;
      hospitalOrderNo?: string;
      platformOrderNo?: string;
    };
    const cancelled = /退|取消/.test(record.status || '');
    const rawDate = record.appointmentDate || record.regTime || '';
    const datePart = rawDate.slice(0, 10);
    const timePart = rawDate.length > 10 ? rawDate.slice(11) : record.regType;
    const barValue = resolvePortalCardNo(patient) || record.regNo || '';
    const rows: Array<[string, string]> = [
      ['就诊人', record.patientName || patient.name],
      ['就诊卡号', resolvePortalCardNo(patient) || '—'],
      ['就诊排队号', String(record.queueNo || '1')],
      ['科室位置', record.location || '精卫楼二楼'],
      ['就诊时段', `${datePart} ${timePart}`],
      ['医院名称', HOSPITAL_NAME],
      ['就诊科室', normalizeDeptName(record.department) || record.department],
      ['医生姓名', record.doctor],
      ['医生职称', record.doctorTitle || (allDoctors.find((item) => item.name === record.doctor)?.title) || '医师'],
    ];
    const payRows: Array<[string, string]> = [
      ['交易金额', `¥ ${formatMoney(record.fee)}`],
      ['医院名称', HOSPITAL_NAME],
      ['医院单号', record.hospitalOrderNo || record.regNo || '—'],
      ['平台单号', record.platformOrderNo || record.regNo || '—'],
      [cancelled ? '取消时间' : '支付流水号', cancelled ? (record.cancelTime || record.regTime) : (record.transactionNo || record.regNo || '—')],
      [cancelled ? '取消原因' : '支付状态', cancelled ? (record.cancelReason || '超时取消') : (record.payStatus || '已支付')],
      ...(!cancelled ? ([['支付时间', record.payTime || record.regTime]] as Array<[string, string]>) : []),
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f5f5] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f5f5] pb-8">
          <div className={`px-4 pb-5 pt-3 text-white ${cancelled ? 'bg-[#9e9e9e]' : 'bg-[#3ecfc4]'}`}>
            <div className="flex h-9 items-center justify-between">
              <button type="button" onClick={() => goBack('records')} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/80"><ArrowLeft size={20} /></button>
              <span className="text-[18px]">挂号详情</span>
              <span className="w-9" />
            </div>
            <div className="mt-5 flex items-center gap-2 text-[26px]">
              {cancelled ? <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white"><span className="h-[2px] w-3.5 bg-white" /></span> : <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-white"><Check size={20} strokeWidth={3} className="text-[#3ecfc4]" /></span>}
              {cancelled ? '预约挂号取消成功' : '预约成功'}
            </div>
            {!cancelled && (
              <p className="mt-3 text-[14px] leading-[1.75] text-white/95">
                预约成功，请于就诊当日携带就诊卡提前30分钟到医院报到机报到后前往科室候诊,若您无医院实体就诊卡可直接凭手机上的电子诊疗卡就诊。如您有最近的检查、检验结果，请携带就诊。
                <br />
                <span className="text-[#ffe27a]">注：退号受理时间为就诊当日提前一天8点到22点，就诊当日不允许退号。</span>
              </p>
            )}
          </div>
          <div className="bg-white px-5 pb-2 pt-4">
            <Barcode value={barValue} height={92} />
            <div className="pb-2 text-center font-mono text-[18px] tracking-[0.04em] text-[#222]">{barValue}</div>
          </div>
          <section className="mt-2 bg-white px-4 py-4">
            <h2 className="text-[18px] text-[#222]">就诊信息</h2>
            <div className="mt-3 space-y-3.5">
              {rows.map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 text-[15px] leading-[1.6]">
                  <span className="shrink-0 text-[#999]">{label}</span>
                  <span className={`text-right ${label === '就诊时段' ? 'text-[#222]' : 'text-[#666]'}`}>{value}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="mt-2 bg-white px-4 py-4">
            <button
              type="button"
              onClick={() => setPayDetailOpen((prev) => !prev)}
              className="flex w-full items-center justify-between text-left"
              aria-expanded={payDetailOpen}
            >
              <h2 className="text-[18px] text-[#222]">缴费详情</h2>
              {payDetailOpen ? <ChevronUp size={20} color="#2bbf94" /> : <ChevronDown size={20} color="#2bbf94" />}
            </button>
            {payDetailOpen ? (
              <div className="mt-3 space-y-3.5">
                {payRows.map(([label, value], index) => (
                  <div key={`${label}-${index}`} className="flex items-start justify-between gap-4">
                    <span className="shrink-0 text-[15px] text-[#999]">{label}</span>
                    <span className={index === 0 ? 'text-[26px] text-[#222]' : 'max-w-[68%] text-right text-[15px] leading-[1.6] text-[#666]'}>{value}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
          <p className="mt-3 px-4 text-[13px] leading-[1.8] text-[#999]">如您不能按时前来就诊，就诊前一天可直接在微信取消预约自动退款，就诊当天，不可取消预约退款。</p>
          {!cancelled && (
            <div className="mt-4 px-4">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => void cancelRegistration(record)}
                className="flex h-[44px] w-full items-center justify-center rounded-full border border-[#d9d9d9] bg-white text-[15px] text-[#666] disabled:opacity-60"
              >
                {cancelling ? '正在取消…' : '取消挂号（挂号费原路退回）'}
              </button>
            </div>
          )}
          {cancelled && (
            <div className="mx-4 mt-3 rounded-lg bg-[#eefaf7] px-3 py-2 text-[13px] leading-[1.8] text-[#2a8f80]">
              已退号：挂号费 ¥ {formatMoney(record.fee)} 已提交原路退回，到账时间以支付渠道为准。
            </div>
          )}
        </div>
        {toastNode}
      </div>
    );
  }

  if (view === 'cert-list') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-20">
          <PhoneHeader title="电子住院证" onBack={() => goBack('home')} />
          <PatientStrip patient={patient} onSwitch={openPicker} />
          <div className="px-3 pt-1">
            {certificatesLoading ? (
              <div className="flex items-center justify-center gap-2 py-20 text-[13px] text-slate-400">
                <Loader2 size={16} className="animate-spin" /> 正在加载住院证…
              </div>
            ) : patientCertificates.length === 0 ? (
              <div className="rounded-2xl bg-white py-16 text-center">
                <img src={icCert} alt="住院证信息" className="mx-auto h-16 w-16 object-contain opacity-80" />
                <div className="mt-3 text-[13px] text-slate-400">暂无电子住院证</div>
                <div className="mt-1 text-[11px] text-slate-300">医生开具住院证后可在此查看</div>
              </div>
            ) : (
              <div className="space-y-2">
                {patientCertificates.map((certificate) => (
                  <button
                    key={certificate.id}
                    type="button"
                    onClick={() => openCertificateCard(certificate)}
                    className="w-full rounded-2xl bg-white p-4 text-left shadow-[0_8px_24px_-22px_rgba(15,42,74,0.5)] active:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img src={icCert} alt="电子住院证" className="h-11 w-11 object-contain" />
                        <div>
                          <div className="text-[15px] font-semibold text-slate-900">电子住院证</div>
                          <div className="mt-1 text-[11px] text-slate-400">登记号 {certificate.registrationNo}</div>
                        </div>
                      </div>
                      <ChevronRight size={17} className="mt-2 text-slate-300" />
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-[12px] text-slate-500">
                      <span>{normalizeDeptName(certificate.appointmentDepartment || certificate.applyDepartment) || '精神病学科'}</span>
                      <span>{formatDateLabel(certificate.outpatientDate || certificate.createdAt)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        {toastNode}
        <SwitchPatientSheet
          open={pickerOpen}
          patients={patient ? [patient] : []}
          loading={patientsLoading}
          currentId={patient?.id}
          onSelect={selectPatient}
          onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
        />
      </div>
    );
  }

  if (view === 'cert-card') {
    const certificate = activeCertificate;
    if (!certificate) {
      setView('cert-list');
      return null;
    }
    const dept = normalizeDeptName(certificate.appointmentDepartment || certificate.applyDepartment) || '精神病学科';
    return (
      <div className="patient-portal min-h-screen bg-[#f2f4f6] text-slate-900">
        <div className="mx-auto flex min-h-screen max-w-[460px] flex-col bg-[#f2f4f6]">
          <PhoneHeader title="电子住院证" onBack={() => goBack('home')} />
          <PatientStrip patient={patient} onSwitch={openPicker} />
          <main className="flex-1 px-3 pb-28">
            <section className="rounded-[10px] bg-white px-5 pb-5 pt-6">
              <div className="text-center">
                <div className="text-[12px] text-[#888]">{HOSPITAL_NAME}</div>
                <h1 className="mt-1 text-[23px] font-semibold tracking-[0.16em] text-[#1f2937]">住院证</h1>
                <div className="mt-2 text-[10px] text-[#aaa]">登记号 {certificate.registrationNo}</div>
              </div>
              <div className="mt-6 divide-y divide-slate-100 border-y border-slate-100 text-[14px]">
                {[
                  ['姓名', patient?.name || certificate.patientName],
                  ['性别', patient?.gender || certificate.patientGender || '—'],
                  ['年龄', patient?.age || `${certificate.patientAge || '—'}岁`],
                  ['证件号码', maskIdCard(patient?.idCard)],
                  ['联系电话', maskPhone(patient?.phone || certificate.contactPhone)],
                  ['住院科室', dept],
                  ['住院押金', `¥${Number(certificate.depositAmount || 0).toFixed(2)}`],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-3">
                    <span className="shrink-0 text-[#888]">{label}</span>
                    <span className="min-w-0 text-right font-medium text-[#222]">{value || '—'}</span>
                  </div>
                ))}
              </div>
            </section>
            <button type="button" onClick={() => setView('cert-info')} className="mt-4 flex w-full items-center justify-center gap-1 text-[13px] text-teal-600">
              查看住院证信息 <ChevronRight size={13} />
            </button>
          </main>
          <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[460px] -translate-x-1/2 bg-[#f2f4f6] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setCheckInOpen(true)}
              className="h-12 w-full rounded-full text-[17px] font-medium text-white shadow-[0_10px_24px_-14px_rgba(16,130,123,0.9)]"
              style={{ background: TEAL }}
            >
              入院登记
            </button>
          </div>
        </div>
        {toastNode}
        <SwitchPatientSheet
          open={pickerOpen}
          patients={patient ? [patient] : []}
          loading={patientsLoading}
          currentId={patient?.id}
          onSelect={selectPatient}
          onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
        />
        {checkInOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5">
            <div className="w-full max-w-[330px] overflow-hidden rounded-2xl bg-white text-center">
              <div className="px-5 pb-5 pt-6">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                  <CheckCircle2 size={26} />
                </span>
                <h3 className="mt-3 text-[17px] font-semibold">入院登记已提交</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
                  请携带身份证、住院证前往住院处办理入院手续；床位安排以住院处通知为准。
                </p>
              </div>
              <button type="button" onClick={() => setCheckInOpen(false)} className="w-full border-t border-slate-100 py-3.5 text-[14px] font-semibold text-teal-600">知道了</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'cert-info') {
    const certificate = activeCertificate;
    if (!certificate) {
      setView('cert-list');
      return null;
    }
    const dept = normalizeDeptName(certificate.appointmentDepartment || certificate.applyDepartment) || '精神病学科';
    const rawWard = String(certificate.appointmentWard || '').trim();
    const wardParts = Array.from(new Set(rawWard.split(/[·、,，/]/).map((part) => part.trim()).filter(Boolean)));
    const specificWards = wardParts.filter((part) => part !== '精神病学科');
    const ward = (specificWards.length > 0 ? specificWards : wardParts).join('·') || '—';
    const rows: Array<[string, string]> = [
      ['预约日期', formatDateLabel(certificate.outpatientDate || certificate.createdAt)],
      ['备注', '--'],
      ['住院押金', `${certificate.depositAmount || 0} 元`],
      ['医保类型', '自费'],
      ['病区', ward],
      ['床位', certificate.appointmentBed || '--'],
      ['住院科室', dept],
      ['入院病情', certificate.condition === 'urgent' ? '危重' : '一般'],
      ['操作原因', '办理住院'],
      ['入院途径', '门诊'],
      ['床位类型', certificate.isDaycare ? '日间床位' : '普通床位'],
      ['诊断信息', certificate.preliminaryDiagnosis || '--'],
      ['当前状态描述', '申请'],
      ['住院编号', certificate.registrationNo || '--'],
      ['病人级别', '--'],
      ['医疗单元', '--'],
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f2f4f6] text-slate-900">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f2f4f6] pb-16">
          <PhoneHeader title="住院证信息" onBack={() => goBack('home')} />
          <PatientStrip patient={patient} onSwitch={openPicker} />
          <main className="px-3 pt-1">
            <section className="rounded-[12px] bg-white px-5 pb-4 pt-5">
              <div className="text-[17px] font-semibold text-slate-900">
                {patient?.name || certificate.patientName}
                <span className="ml-2 text-[14px] font-normal text-slate-500">
                  {patient?.gender || certificate.patientGender} &nbsp; {patient?.age || `${certificate.patientAge || '—'}岁`}
                </span>
              </div>
              <div className="mt-1 text-[13px] text-slate-400">登记号：{certificate.registrationNo}</div>
            </section>
            <section className="mt-3 rounded-[12px] bg-white px-5">
              {rows.map(([label, value]) => (
                <div key={label} className="flex min-h-[62px] items-center gap-6 border-b border-[#ececec] py-3 last:border-b-0">
                  <span className="w-[86px] shrink-0 text-[14px] text-slate-400">{label}</span>
                  <span className={`min-w-0 flex-1 text-[14px] text-slate-900 ${label === '诊断信息' ? 'break-words text-right leading-6' : label === '病区' ? 'whitespace-nowrap text-right' : 'text-right'}`} title={label === '病区' ? value : undefined}>
                    {value}
                  </span>
                </div>
              ))}
            </section>
            <div className="mt-3 rounded-[10px] bg-white px-4 py-3 text-center text-[11px] text-slate-400">
              住院证信息由医院 HIS 系统实时同步
            </div>
          </main>
        </div>
        {toastNode}
        <SwitchPatientSheet
          open={pickerOpen}
          patients={patient ? [patient] : []}
          loading={patientsLoading}
          currentId={patient?.id}
          onSelect={selectPatient}
          onClose={() => setPickerOpen(false)}
            onAdd={openAddPatient}
            onManage={() => { setPickerOpen(false); if (patient) setView('patients'); }}
            onAccounts={() => { setPickerOpen(false); setView('accounts'); }}
        />
      </div>
    );
  }

  if (view === 'visits') {
    const visitRecords = (() => {
      try {
        const raw = localStorage.getItem('ih_consult_records');
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })() as Array<{ id: string; service: string; dept: string; doctorName: string; createdAt: string; symptom?: string }>;
    const serviceLabel: Record<string, string> = {
      consult: '图文咨询',
      followup: '图文复诊',
      video: '视频问诊',
      nursing: '护理服务',
      'self-order': '自助开单',
      reports: '报告查询',
    };
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-24">
          <div className="h-[46px] bg-white" />
          <main className="px-3 pt-3">
            <section className="rounded-[12px] bg-white px-4 py-4">
              <h2 className="text-[16px] font-semibold text-[#111]">就诊查询</h2>
              <p className="mt-1 text-[11px] text-slate-400">线上问诊与挂号缴费记录都汇总在这里</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button type="button" onClick={openRecords} className="rounded-[10px] bg-[#f5f8fb] px-2 py-3 text-[12px] text-[#334155]">
                  挂号记录
                </button>
                <button type="button" onClick={() => openPayments('home')} className="rounded-[10px] bg-[#f5f8fb] px-2 py-3 text-[12px] text-[#334155]">
                  缴费记录
                </button>
                <button type="button" onClick={() => { setIhEntryService('consult'); setView('internet-hospital'); }} className="rounded-[10px] bg-[#e7f8f6] px-2 py-3 text-[12px]" style={{ color: TEAL }}>
                  线上问诊
                </button>
              </div>
            </section>

            <section className="mt-3 rounded-[12px] bg-white px-4 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[#111]">线上问诊记录</h3>
                <span className="text-[11px] text-slate-400">{visitRecords.length} 条</span>
              </div>
              {visitRecords.length === 0 ? (
                <p className="py-8 text-center text-[12px] text-slate-400">暂无就诊记录</p>
              ) : (
                <ul className="mt-2 divide-y divide-slate-100">
                  {visitRecords.map((item) => (
                    <li key={item.id} className="py-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-medium text-[#111]">{item.doctorName || '待接诊医生'}</span>
                        <span className="rounded-full bg-[#e7f8f6] px-2 py-[2px] text-[11px]" style={{ color: TEAL }}>
                          {serviceLabel[item.service] || '线上问诊'}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] text-slate-500">{item.dept || '—'}</p>
                      <p className="mt-1 line-clamp-2 text-[12px] text-slate-400">{item.symptom || ''}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{new Date(item.createdAt).toLocaleString('zh-CN')}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </main>
          <PortalBottomNav
            active="none"
            onHome={() => setView('home')}
            onHospital={() => setView('hospital')}
            onMine={openMine}
          />
        </div>
      </div>
    );
  }

  if (view === 'internet-hospital') {
    return (
      <InternetHospitalPage
        key={`ih-${ihEntrySeq}`}
        patient={patient ? { name: patient.name, patientNo: patient.patientNo, gender: patient.gender, age: patient.age, phone: patient.phone } : null}
        onBack={() => goBack('home')}
        onOpenReports={() => openReports('internet-hospital')}
        onOpenPrescriptions={() => openPrescriptions('internet-hospital')}
        initialService={ihEntryService === 'home' ? undefined : ihEntryService}
        initialView={ihEntryView}
        initialDept={ihEntryDept}
        onOpenHome={() => setView('home')}
        onOpenPreparations={() => setView('preparations')}
        onOpenPayments={() => setView('payments')}
      />
    );
  }

  if (view === 'feedback') {
    return (
      <PortalFeedbackPage
        onBack={() => goBack('profile')}
        onSubmit={() => {
          setToast('反馈已提交，感谢您的建议');
          setView('profile');
        }}
      />
    );
  }

  if (view === 'ih-notice') {
    return (
      <PortalNoticePage
        onBack={() => goBack('profile')}
        onAgree={() => {
          setView('internet-hospital');
        }}
      />
    );
  }

  if (view === 'preparations') {
    return (
      <PortalPreparationsFlow
        patient={patient ? { name: patient.name, patientNo: patient.patientNo, gender: patient.gender, age: patient.age } : null}
        onBack={() => goBack('internet-hospital')}
        onDoctorVisit={() => {
          setIhEntryDept('全科医学科');
          setIhEntryView(undefined);
          setIhEntryService('consult');
          setIhEntrySeq((n) => n + 1);
          setView('internet-hospital');
        }}
      />
    );
  }

  if (view === 'copy-records') {
    return (
      <PortalCopyRecordsPage
        onBack={() => goBack('profile')}
        records={copyRequests.map((item) => ({
          id: item.id,
          status: item.status || '审核通过',
          patientName: patient?.name || '',
          createdAt: item.createdAt,
        }))}
        onOpen={(id) => {
          setActiveCopyId(id);
          setView('copy-detail');
        }}
      />
    );
  }

  if (view === 'hospital') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-24">
          <div className="relative">
            <img src={hospitalHero} alt="医院" className="h-[218px] w-full object-cover object-bottom" />
          </div>
          <div className="relative -mt-9 px-3">
            <section className="rounded-[16px] bg-white px-4 pb-5 pt-5 shadow-[0_6px_24px_-18px_rgba(15,42,74,0.45)]">
              <div className="flex items-start gap-3">
                <img src={nailongEmblem} alt="院徽" className="h-[58px] w-[58px] shrink-0 object-contain" />
                <div className="min-w-0 pt-1">
                  <div className="text-[18px] font-bold leading-tight text-[#1f2937]">{HOSPITAL_NAME}</div>
                  <div className="mt-2 inline-flex h-[24px] items-center rounded-[3px] border border-[#39b9a6] px-2 text-[12px] text-[#2aa896]">三级甲等</div>
                </div>
              </div>
              <div className="mt-6 space-y-3.5 text-[14px] text-[#374151]">
                <div className="flex items-center gap-3"><Phone size={17} className="shrink-0 text-[#2aa896]" /> 0735-0000000</div>
                <div className="flex items-center gap-3"><MapPin size={17} className="shrink-0 text-[#2aa896]" /> {HOSPITAL_ADDRESS}（精神卫生中心院区）</div>
              </div>
              <div className="my-5 h-px bg-[#ececec]" />
              <h2 className="flex items-center gap-2 text-[17px] font-bold text-[#1f2937]">
                <span className="h-[7px] w-[7px] rounded-full bg-[#2aa896]" />精医名院
              </h2>
              <div className="mt-4 grid grid-cols-5 gap-1">
                {[
                  { label: '院领导介绍', icon: <Users size={23} />, color: '#8b5cf6', action: () => setView('leader-layers') },
                  { label: '科室介绍', icon: <Building2 size={23} />, color: '#f05a6a', action: () => { setDeptListMode('intro'); setView('dept-intro'); } },
                  { label: '医生介绍', icon: <Stethoscope size={23} />, color: '#3f6fd8', action: () => { setDeptListMode('doctor'); setView('dept-intro'); } },
                  { label: '医院动态', icon: <MessageCircle size={23} />, color: '#20b6d8', action: () => setToast('医院动态：暂无最新公告') },
                  { label: '科室分布', icon: <MapPin size={23} />, color: '#f2994a', action: () => setView('dept-map') },
                ].map((item) => (
                  <button key={item.label} type="button" onClick={item.action} className="flex flex-col items-center gap-2 text-center text-[10.5px] leading-[1.3] text-[#4b5563]">
                    <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-white shadow-[0_4px_16px_-6px_rgba(15,42,74,0.28)]" style={{ color: item.color }}>{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="my-5 h-px bg-[#ececec]" />
              <h2 className="flex items-center gap-2 text-[17px] font-bold text-[#1f2937]">
                <span className="h-[7px] w-[7px] rounded-full bg-[#2aa896]" />本院介绍
              </h2>
              <div className="mt-3 space-y-2.5 text-[13px] leading-[1.9] text-[#4b5563]">
                {HOSPITAL_INTRO_PARAGRAPHS.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          </div>
        </div>
        <PortalBottomNav
          active="hospital"
          onHome={() => setView('home')}
          onHospital={() => setView('hospital')}
          onMine={openMine}
        />
        {toastNode}
      </div>
    );
  }

  if (view === 'self-scales') {
    const toggleSelfScale = (key: string) => {
      setSelfScaleSelected((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
    };
    const patientQuery = patient?.name ? `&pname=${encodeURIComponent(patient.name)}` : '';
    const startSelfScales = () => {
      const picked = selfScaleList.filter((item) => selfScaleSelected.includes(item.key)).map((item) => item.key);
      if (picked.length === 0) return;
      if (picked.length === 1) {
        navigate(`/assessment/${picked[0]}?from=portal${patientQuery}`);
        return;
      }
      navigate(`/assessment/${picked[0]}?batch=${encodeURIComponent(picked.join(','))}&from=portal${patientQuery}`);
    };
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8] pb-24">
          <PhoneHeader title="自助量表检查" onBack={() => goBack('home')} />
          <div className="bg-white px-4 py-3 text-[12.5px] leading-[1.7] text-[#8a949e]">
            可同时勾选多个量表，按提示逐一作答；全部完成后自动进入「报告查询」，多量表会合并为一份综合测评报告。
          </div>
          <div className="px-3 pb-2 pt-2">
            <div className="flex h-[38px] items-center gap-2 rounded-full border border-[#e6eaee] bg-white px-3">
              <Search size={15} className="shrink-0 text-[#9aa4ae]" />
              <input
                value={selfScaleKeyword}
                onChange={(e) => setSelfScaleKeyword(e.target.value)}
                placeholder="搜索量表名称 / 缩写，如 SDS、焦虑"
                className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] text-[#333] outline-none placeholder:text-[#b3bcc4]"
              />
              {selfScaleKeyword && (
                <button type="button" onClick={() => setSelfScaleKeyword('')} className="shrink-0 text-[#9aa4ae]">
                  <X size={15} />
                </button>
              )}
            </div>
            <div ref={selfScaleCatRef} className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
              {[{ key: 'all', name: '全部' }, ...SCALE_CATEGORIES].map((cat) => {
                const active = selfScaleCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setSelfScaleCategory(cat.key)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3 py-[5px] text-[12.5px] ${
                      active ? 'border border-[#2f6bff] bg-[#2f6bff] text-white' : 'border border-[#e6eaee] bg-white text-[#5c6773]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
            <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#9aa4ae]">
              <span>共 {selfScaleList.length} 个量表 · 当前 {selfScaleFiltered.length} 个</span>
              <span>已勾选 {selfScaleSelected.length} 项</span>
            </div>
          </div>
          <div className="mt-2 space-y-2 px-3">
            {selfScaleFiltered.map((item) => {
              const brief = scaleLibrary[item.key]?.briefIntro;
              const checked = selfScaleSelected.includes(item.key);
              const locked = Boolean(item.noQuestions);
              /* 长篇版权人格量表（CPI/MCMI-IV/PAI）无公版替代，标注为「需到院评估」而非「暂未开放」 */
              const referralOnly = locked && ['cpi', 'mcmi-4', 'pai'].includes(item.key);
              const assessor = item.assessor ?? getScaleAssessor(item.name);
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={locked}
                  onClick={() => toggleSelfScale(item.key)}
                  className={`flex w-full items-center gap-3 rounded-[8px] border px-4 py-3.5 text-left transition-colors ${
                    checked ? 'border-[#2f6bff] bg-[#f2f7ff]' : 'border-[#e6eaee] bg-white'
                  } ${locked ? 'opacity-55' : ''}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[15px] font-medium text-[#1f2937]">{item.name}</span>
                      {assessor !== 'self' && (
                        <span className="rounded-[2px] bg-[#eef4f8] px-1 py-[1px] text-[10px] text-[#5c7c93]">
                          {SCALE_ASSESSOR_LABEL[assessor]}
                        </span>
                      )}
                      {locked && (
                        <span className="rounded-[2px] bg-[#f5f6f8] px-1 py-[1px] text-[10px] text-[#9aa4ae]">
                          {referralOnly ? '需到院评估' : '暂未开放'}
                        </span>
                      )}
                    </span>
                    {brief && <span className="mt-1 block text-[12px] leading-[1.6] text-[#9aa4ae]">{brief}</span>}
                  </span>
                  <span
                    className={`flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border ${
                      checked ? 'border-[#2f6bff] bg-[#2f6bff] text-white' : 'border-[#d5dbe1] bg-white text-transparent'
                    }`}
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                </button>
              );
            })}
            {selfScaleFiltered.length === 0 && (
              <div className="py-16 text-center text-[13px] text-[#9aa4ae]">
                {selfScaleList.length === 0 ? '暂无可自助作答的量表' : '没有匹配的量表，换个关键词或分类试试'}
              </div>
            )}
          </div>
        </div>
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#eef1f3] bg-white px-4 py-3">
          <div className="mx-auto flex max-w-[460px] items-center gap-3">
            <span className="text-[12.5px] text-[#8a949e]">
              已选 <b className="text-[#2f6bff]">{selfScaleSelected.length}</b> 项
            </span>
            <button
              type="button"
              disabled={selfScaleSelected.length === 0}
              onClick={startSelfScales}
              className={`ml-auto h-[40px] rounded-full px-6 text-[14px] font-medium text-white ${
                selfScaleSelected.length === 0 ? 'bg-[#c8d3db]' : 'bg-[#1fac93]'
              }`}
            >
              开始测评
            </button>
          </div>
        </div>
        {toastNode}
      </div>
    );
  }

  return (
    <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
      <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-24">
        <div className="sticky top-0 z-30 flex h-[46px] items-center border-b border-[#eef1f3] bg-white px-3">
          <button type="button" onClick={() => setView('home')} className="flex h-9 w-9 items-center justify-center text-[#222]">
            <Home size={20} />
          </button>
          <div className="flex-1 text-center text-[16px] font-medium text-[#222]">个人中心</div>
          <div className="w-9" />
        </div>
        <div className="px-4 pt-4">
          <div className="flex items-center gap-3">
            <img src={nailongEmblem} alt="院徽" className="h-[54px] w-[54px] shrink-0 rounded-full border border-[#e8eef2] bg-white object-contain p-[2px]" />
            <div className="min-w-0">
              <div className="text-[18px] font-semibold text-[#1f2937]">{patient?.name || '暂未登录'}</div>
              <div className="mt-1 text-[12px] text-[#9aa4ae]">{patient ? `${patient.gender} · ${patient.age} · 登记号 ${patient.patientNo}` : '登录后才能更了解你~'}</div>
            </div>
          </div>
          <div className="relative mt-4 overflow-hidden rounded-[10px] bg-gradient-to-r from-[#43d3a2] to-[#2bbf94] px-4 py-3.5 text-white">
            <svg className="pointer-events-none absolute -right-6 top-0 h-full w-[70%] opacity-25" viewBox="0 0 210 96" preserveAspectRatio="none">
              <path d="M0 96 C40 60 60 82 92 56 C124 30 150 54 210 6 V96 Z" fill="#ffffff" opacity="0.18" />
              <path d="M0 96 C50 74 74 90 108 66 C142 42 168 62 210 30 V96 Z" fill="#ffffff" opacity="0.14" />
            </svg>
            <div className="relative flex items-center gap-1.5">
              <span className="text-[17px] font-semibold">{patient?.name || '未绑定就诊人'}</span>
              <span className="rounded-[2px] border border-white/70 px-1 py-[1px] text-[9px] leading-none">默认卡</span>
              <span className="rounded-[2px] border border-white/70 px-1 py-[1px] text-[9px] leading-none">电子健康卡</span>
              <span className="ml-auto flex items-center gap-0.5 text-[11px]"><Stethoscope size={13} />电子健康卡</span>
            </div>
            <div className="relative mt-3 font-mono text-[13.5px] tracking-[0.06em]">{patient?.patientNo || '—'}</div>
          </div>
          <div className="mt-4">
            {[
              { label: '挂号记录', icon: <ClipboardList size={20} />, color: '#2bbf94', action: openRecords },
              { label: '门诊缴费记录', icon: <Wallet size={20} />, color: '#3f8ef0', action: () => openPayments('profile') },
              { label: '我的报告', icon: <FileText size={20} />, color: '#35b9d8', action: () => openReports('profile') },
              { label: '我的收藏', icon: <Star size={20} />, color: '#2bbf94', action: () => setView('favorites') },
              { label: '消息列表', icon: <MessageCircle size={20} />, color: '#3f8ef0', action: () => setView('messages') },
              { label: '病历复印记录', icon: <FileText size={20} />, color: '#35b9d8', action: () => setView('copy-records') },
              { label: '互联网医院就诊须知', icon: <ShieldCheck size={20} />, color: '#2bbf94', action: () => setView('ih-notice') },
              { label: '用户反馈', icon: <MessageCircle size={20} />, color: '#f0a53c', action: () => setView('feedback') },
              { label: '服务协议', icon: <ShieldCheck size={20} />, color: '#3f8ef0', action: () => { setActiveAgreement('service'); setView('agreement'); } },
              { label: '隐私授权协议', icon: <ShieldCheck size={20} />, color: '#3f8ef0', action: () => { setActiveAgreement('privacy'); setView('agreement'); } },
            ].map((item) => (
              <button key={item.label} type="button" onClick={item.action} className="flex w-full items-center gap-3 border-b border-[#f0f2f4] py-4 text-left last:border-b-0 active:bg-slate-50">
                <span style={{ color: item.color }}>{item.icon}</span>
                <span className="flex-1 text-[15px] text-[#333]">{item.label}</span>
                <ChevronRight size={17} className="text-[#b7bec6]" />
              </button>
            ))}
          </div>
        </div>
        <PortalBottomNav
          active="person"
          onHome={() => setView('home')}
          onHospital={() => setView('hospital')}
          onMine={openMine}
        />
      </div>
      {toastNode}
    </div>
  );
}

function TicketGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6V7Z" />
      <path d="M12 6v2M12 11v2M12 16v2" />
    </svg>
  );
}

function ReceiptGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 3h14v18l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2-2 1.2V3Z" />
      <path d="M8 7h8M8 11h8M8 15h5" />
    </svg>
  );
}

function BedGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7" />
      <path d="M3 18h18M6 9V6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v3" />
      <path d="M8 11h8" />
    </svg>
  );
}




