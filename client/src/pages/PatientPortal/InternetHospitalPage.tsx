/**
 * 互联网医院（患者端）
 * ------------------------------------------------------------
 * 按湘雅二院互联网医院小程序的路子做：青绿主题、白卡片、宫格入口。
 * 覆盖：专区首页 → 科室列表（科室介绍弹层）→ 医生列表 → 医生主页
 *      → 病情描述（上传图片/症状/既往史/家族史/过敏史）→ 风险告知 → 提交 → 已提交
 * 图文复诊、视频诊复用同一条链路，只是入口文案与提示不同。
 * 提交记录落到本机 localStorage，刷新后「我的问诊」仍能看到。
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  FileSearch,
  FlaskConical,
  HeartPulse,
  Home,
  Hospital,
  MessageSquareText,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
  Upload,
  User,
  Video,
  ChevronDown,
} from 'lucide-react';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { formatIsoDateTimeFull } from '@client/src/utils/format-cn-datetime';
import { createPortalServiceRequest } from '@client/src/api/patientPortal';
import { useNavigate } from 'react-router-dom';
import { listFeeRecords, listInpatients } from '@client/src/api/his';
import type { HisFeeRecord, HisInpatient } from '@shared/api.interface';
import {
  createConsultThread,
  getConsultThread,
  listConsultThreads,
  sendConsultMessage,
  type ConsultThread,
} from '@client/src/api/portalConsult';
import { notifyIfRestricted } from '@client/src/utils/portal-account-guard';
/* 首页图标全部取自患者端录屏截图裁切（720px 原图 1:1 裁出），保证图案与录屏一致 */
import ihBanner from '@client/src/assets/patient-portal/ih/banner_manual.jpg';
import ihPsychBanner from '@client/src/assets/patient-portal/ih/banner_psych.jpg';
import ihQr from '@client/src/assets/patient-portal/ih/qr_icon.jpg';
import ihIcKf from '@client/src/assets/patient-portal/ih/ih2_q_kf.png';
import ihIcFz from '@client/src/assets/patient-portal/ih/ih2_q_fz.png';
import ihIcZj from '@client/src/assets/patient-portal/ih/ih2_q_zj.png';
import ihIcZd from '@client/src/assets/patient-portal/ih/ih2_q_zd.png';
import ihIcJf from '@client/src/assets/patient-portal/ih/ih2_q_jf.png';
import ihGZjtd from '@client/src/assets/patient-portal/ih/ih2_g_zjtd.png';
import ihGZyzyj from '@client/src/assets/patient-portal/ih/ih2_g_zyzj.png';
import ihGZzkd from '@client/src/assets/patient-portal/ih/ih2_g_zzkd.png';
import ihGBgcx from '@client/src/assets/patient-portal/ih/ih2_g_bgcx.png';
import ihGWdcf from '@client/src/assets/patient-portal/ih/ih2_g_wdcf.png';
import ihGJf from '@client/src/assets/patient-portal/ih/ih2_g_jf.png';
import ihGTjzx from '@client/src/assets/patient-portal/ih/ih2_g_tjzx.png';
import ihGGjyl from '@client/src/assets/patient-portal/ih/ih2_g_gjyl.png';
import ihGZxf from '@client/src/assets/patient-portal/ih/ih2_g_zxf.png';
import ihGYyzx from '@client/src/assets/patient-portal/ih/ih2_g_yyzx.png';
import ihGMbgl from '@client/src/assets/patient-portal/ih/ih2_g_mbgl.png';
import ihGKffz from '@client/src/assets/patient-portal/ih/ih2_g_kffz.png';
import ihGBgdb from '@client/src/assets/patient-portal/ih/ih2_g_bgdb.png';
import ihGZndz from '@client/src/assets/patient-portal/ih/ih2_g_zndz.png';
import ihGYjyy from '@client/src/assets/patient-portal/ih/ih2_g_yjyy.png';
import ihWZheng from '@client/src/assets/patient-portal/ih/w_zheng.jpg';
import ihWRuyuan from '@client/src/assets/patient-portal/ih/w_ruyuan.jpg';
import ihWChongzhi from '@client/src/assets/patient-portal/ih/w_chongzhi.jpg';
import ihWRiqingdan from '@client/src/assets/patient-portal/ih/w_riqingdan.jpg';
import ihWChuyuan from '@client/src/assets/patient-portal/ih/w_chuyuan.jpg';
import ihWYibao from '@client/src/assets/patient-portal/ih/w_yibao.jpg';
import ihWDaiyao from '@client/src/assets/patient-portal/ih/w_daiyao.jpg';
import ihBDzpj from '@client/src/assets/patient-portal/ih/b_dzpj.jpg';
import ihBYjfk from '@client/src/assets/patient-portal/ih/b_yjfk.jpg';
import ihBGxly from '@client/src/assets/patient-portal/ih/b_gxly.jpg';
import ihBTcc from '@client/src/assets/patient-portal/ih/b_tcc.jpg';
/* 「就诊记录」「我的」两页图片：直接从录屏截图上 1:1 裁出（图标 54-66px 原尺寸，显示时等比缩小） */
import ihRecEmpty from '@client/src/assets/patient-portal/ih/rec_empty.png';
import ihMineAvatar from '@client/src/assets/patient-portal/ih/m_avatar.png';
import ihMPay from '@client/src/assets/patient-portal/ih/m_pay.png';
import ihMPatient from '@client/src/assets/patient-portal/ih/m_patient.png';
import ihMRx from '@client/src/assets/patient-portal/ih/m_rx.png';
import ihMFav from '@client/src/assets/patient-portal/ih/m_fav.png';
import ihMAddr from '@client/src/assets/patient-portal/ih/m_addr.png';
import ihMFeedback from '@client/src/assets/patient-portal/ih/m_feedback.png';
import ihMClear from '@client/src/assets/patient-portal/ih/m_clear.png';

const TEAL = '#18b7ad';
/* 科室页筛选下拉（对齐参考 App 的「全部服务 / 全部职称」） */
const INTRO_SERVICE_OPTIONS = ['全部服务', '图文咨询', '图文复诊', '视频问诊', '团队问诊'];
const INTRO_TITLE_OPTIONS = ['全部职称', '主任医师', '副主任医师', '主治医师', '医师'];
const TEAL_DARK = '#0f9c93';
const TEAL_LIGHT = '#e7f8f6';

/* 医生在图文咨询里开的量表：消息正文尾部带 [[scales:key1,key2]] 标记，患者端渲染成「开始作答」按钮 */
const SCALE_MARKER_RE = /\s*\[\[scales:([^\]]+)\]\]\s*/g;
const SCALE_MARKER_PICK = /\[\[scales:([^\]]+)\]\]/;

const pickScaleKeys = (text?: string): string[] => {
  if (!text) return [];
  const match = text.match(SCALE_MARKER_PICK);
  if (!match) return [];
  return match[1].split(',').map((item) => item.trim()).filter(Boolean);
};

const stripScaleMarker = (text?: string): string => (text ? text.replace(SCALE_MARKER_RE, '').trim() : '');

type IhService = 'consult' | 'followup' | 'video' | 'nursing' | 'self-order' | 'reports';

interface IhPatient {
  name?: string;
  patientNo?: string;
  gender?: string;
  age?: number | string;
  phone?: string;
}

interface IhDoctor {
  id: string;
  name: string;
  title?: string;
  department?: string;
  specialty?: string;
  bio?: string;
  avatar?: string;
  level?: string;
}

interface InternetHospitalProps {
  patient: IhPatient | null;
  onBack: () => void;
  onOpenReports?: () => void;
  onOpenPrescriptions?: () => void;
  /* 从患者端「在线咨询」等入口进来时，可直接落到该服务的科室列表 */
  initialService?: IhService;
  /* 从患者端底部「就诊记录」进来时，直接落到就诊记录整页 */
  initialView?: IhView;
  /* 互联网医院内部底部导航的「首页」：回到患者端大首页，而不是只回到专区首页 */
  onOpenHome?: () => void;
  /* 医院制剂：自助选药 / 医师处方（跳到患者端制剂页） */
  onOpenPreparations?: () => void;
  /* 指定科室：从「医院制剂-医师处方」「用药咨询」等入口进来时直接落到该科室页 */
  initialDept?: string;
}

type IhView =
  | 'home'
  | 'dept'
  | 'deptIntro'
  | 'deptIntroDetail'
  | 'notice'
  | 'doctors'
  | 'doctor'
  | 'quick'
  | 'form'
  | 'done'
  | 'records'
  | 'mine'
  | 'chat'
  | 'inpatientList'
  | 'settlement'
  | 'dailyList'
  | 'selfOrderNotice'
  | 'convenience';

interface ConsultRecord {
  id: string;
  service: IhService;
  dept: string;
  doctorName: string;
  patientName: string;
  symptom: string;
  createdAt: string;
  appointmentDate?: string;
  threadId?: string;
}

const CONSULT_STORE_KEY = 'ih_consult_records';

/* 护理服务可预约项目（上门类） */
const NURSING_ITEMS = [
  '上门采血',
  '伤口换药',
  'PICC / 输液港维护',
  '导尿管护理',
  '压疮护理',
  '鼻饲（胃管）护理',
  '居家康复指导',
  '母婴护理',
];

/* 自助开单可预约的检验检查项目 */
const SELF_ORDER_ITEMS = [
  '血常规',
  '尿常规',
  '肝功能',
  '肾功能',
  '血糖',
  '血脂',
  '甲状腺功能',
  '心电图',
  '胸部 CT',
  '腹部彩超',
];

/* 自助开单须知（按互联网医院录屏逐条复刻，院名换成本院） */
const SELF_ORDER_NOTICE: string[] = [
  '1、适用范围：自助开单仅为检验、检查或超声项目明确的患者提供自助服务，是为患者就诊及复诊提供便捷预约渠道。可开具常规检验或检查项目，相关检验/检查以线下开放时间为准。检验/检查结果如有异常，请及时来医院就诊于线下诊断明确的复诊病人。',
  '2、根据国家互联网在线诊疗要求，在线开单只适用于线下诊断明确的复诊病人。',
  '3、可通过奶龙国奶蛙市第一人民医院互联网医院首页「报告查询」查看结果。',
  '4、自助开单不提供看诊服务。检查或检验结果出具后，为能全面了解自身健康状况及不延误病情，请及时线下或线上预约专科医生就诊。',
  '5、请您认真阅读自助开单须知和注意事项，充分理解同意后再开单，申请人对所开具项目的合理性及正确性负责。自助开单项目可能非必要进行，或者遗漏项目未检查，由此造成相关责任由本人承担。',
  '6、自助开单流程：确认自助开单须知⇒选择相应检验检查项目⇒支付互联网问诊费⇒填写就诊信息⇒开单医生接诊并审核项目⇒患者确认并在线缴费⇒根据导诊单就诊提示来院完成项目（部分项目需您本人到相应窗口由工作人员补打申请单签字）⇒报告出具后可线上或线下预约专科医生就诊。',
  '7、就诊信息：请如实填写症状、既往病史等，提供或上传本院或者外院相关病历资料图片。',
];

/* 单次图文咨询默认可发送条数，医生可赠送叠加 */
const DEFAULT_CONSULT_LIMIT = 20;

const SERVICE_META: Record<IhService, { label: string; tip: string }> = {  consult: { label: '图文咨询', tip: '向医生发送图文消息，医生在 24 小时内回复' },
  followup: { label: '图文复诊', tip: '需 3 个月内在本院同一科室有线下就诊记录' },
  video: { label: '视频问诊', tip: '医生确认接诊后，按约定时间进入视频诊室' },
  nursing: { label: '护理服务', tip: '上门护理、换药、导管维护等' },
  'self-order': { label: '自助开单', tip: '检验检查项目自助开单，到院直接做检查' },
  reports: { label: '报告查询', tip: '查看检验、检查与影像报告' },
};

function loadConsultRecords(): ConsultRecord[] {  try {
    const raw = localStorage.getItem(CONSULT_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveConsultRecord(record: ConsultRecord) {
  try {
    const list = loadConsultRecords();
    list.unshift(record);
    localStorage.setItem(CONSULT_STORE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* 本机存储不可用时不影响提交流程 */
  }
}

/* 图文咨询对话规则：医生回复后 24 小时内有效，患者侧最多发送 20 条消息 */
const CONSULT_PATIENT_MSG_LIMIT = 20;
const CONSULT_VALID_HOURS = 24;

function attachThreadToRecord(recordId: string, threadId: string) {
  try {
    const list = loadConsultRecords();
    const idx = list.findIndex((item) => item.id === recordId);
    if (idx < 0) return;
    list[idx] = { ...list[idx], threadId };
    localStorage.setItem(CONSULT_STORE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* 本机存储不可用时忽略 */
  }
}

function normalizeDeptName(name?: string): string {
  const value = (name || '').trim();
  if (!value) return '全科医学科';
  return value;
}

/* 就诊卡号兜底：还没回填 patientNo 的就诊人按姓名/性别/年龄派生一条稳定卡号，
   与患者端首页、电子健康卡显示的卡号口径一致，避免这里显示空白。 */
function resolveIhCardNo(patient: IhPatient | null): string {
  if (!patient) return '—';
  const seed = [patient.name || '', patient.gender || '', String(patient.age ?? '')].join('|');
  if (!seed.replace(/\|/g, '')) return '—';
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 131 + seed.charCodeAt(i)) % 10000000000;
  }
  return `MZ${String(hash).padStart(10, '0')}`;
}


/* 湘雅风格全量科室树：本院实际开通在线问诊只有「精神病学科」，
   其余科室照湘雅二院互联网医院科室列表补齐，进入后提示暂未开通 */
const IH_DEPT_GROUPS: { name: string; children: string[] }[] = [
  { name: '全科医学科', children: ['全科医学门诊', '多病共存', '未分化疾病', '教学门诊', '免疫力（免疫调节/疫苗咨询）'] },
  { name: '内科', children: ['心血管内科', '呼吸内科', '消化内科', '肾内科', '血液内科', '风湿免疫科', '神经内科', '代谢内分泌科'] },
  { name: '老年医学科', children: ['老年医学科门诊', '老年记忆门诊', '老年综合评估门诊'] },
  { name: '外科', children: ['普通外科', '骨科', '泌尿外科', '神经外科', '胸外科', '心脏大血管外科', '烧伤整形外科'] },
  { name: '体重管理门诊（肥胖/减重）', children: ['体重管理门诊', '减重代谢外科门诊'] },
  { name: '妇科、产科、生殖医学中心', children: ['妇科门诊', '产科门诊', '生殖医学中心', '计划生育门诊'] },
  { name: '儿科', children: ['儿科门诊', '新生儿门诊', '儿童保健门诊'] },
  { name: '感染/肝病科', children: ['感染科门诊', '肝病门诊', '发热门诊'] },
  { name: '康复医学科', children: ['康复医学科门诊', '理疗门诊'] },
  { name: '皮肤性病科', children: ['皮肤科门诊', '性病门诊', '医学美容门诊'] },
  { name: '肿瘤科', children: ['肿瘤内科门诊', '肿瘤放疗门诊'] },
  { name: '眼科', children: ['眼科门诊', '眼底病门诊'] },
  { name: '耳鼻喉科', children: ['耳鼻喉科门诊', '听力门诊'] },
  { name: '口腔科', children: ['口腔内科', '口腔颌面外科', '口腔正畸科'] },
  { name: '疼痛科', children: ['疼痛科门诊'] },
  { name: '麻醉科', children: ['麻醉评估门诊'] },
  { name: '精神病学科', children: ['精神科门诊', '心理咨询门诊', '情感障碍门诊', '睡眠门诊', '青少年心理门诊', '成瘾医学门诊', '老年精神科门诊'] },
];

const IH_EXTRA_DEPARTMENTS = [
  '检验医学科', '放射科', '超声医学科', '输血科', '麻醉科', '药学科', '皮肤性病科', '神经病学科',
  '代谢内分泌科', '耳鼻喉科', '眼科', '心血管内科', '呼吸内科', '消化内科', '肾内科', '血液内科',
  '风湿免疫科', '感染科', '普通外科', '骨科', '泌尿外科', '神经外科', '胸外科', '心脏大血管外科',
  '烧伤整形外科', '妇产科', '儿科', '口腔科', '中医科', '康复医学科', '肿瘤科', '急诊医学科',
  '疼痛科', '营养科', '病理科', '核医学科',
];

export default function InternetHospitalPage({ patient, onBack, onOpenReports, onOpenPrescriptions, initialService, initialView, onOpenHome, onOpenPreparations, initialDept }: InternetHospitalProps) {
  const { doctors: rawDoctors } = useDoctors();
  const IH_VIEW_KEYS: IhView[] = ['home', 'dept', 'deptIntro', 'notice', 'doctors', 'doctor', 'quick', 'form', 'done', 'records', 'mine', 'chat'];
  const [view, setViewRaw] = useState<IhView>(() => {
    if (initialDept) return 'deptIntro';
    if (initialView) return initialView;
    /* 只恢复可回看的浏览页；「提交成功」「病情描述」「聊天」属于过程页，
       缓存恢复会把用户重新带回上一次的提交成功页 */
    const restorable: IhView[] = ['home', 'dept', 'deptIntro', 'doctors', 'doctor', 'quick', 'records', 'mine'];
    try {
      const seg = (window.location.hash || '').match(/#\/patient\/internet-hospital\/([a-zA-Z]+)/)?.[1] as IhView | undefined;
      if (seg && restorable.includes(seg)) return seg;
      const cached = window.sessionStorage.getItem('ih_last_view') as IhView | null;
      if (cached && restorable.includes(cached)) return cached;
    } catch {}
    return initialService === 'consult' || initialService === 'followup' || initialService === 'video' ? 'dept' : 'home';
  });
  const [service, setService] = useState<IhService>(initialService || 'consult');
  const [activeDept, setActiveDept] = useState(initialDept || '');
  const [activeDoctor, setActiveDoctor] = useState<IhDoctor | null>(null);
  const [deptIntroOpen, setDeptIntroOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [toast, setToast] = useState('');
  const [records, setRecords] = useState<ConsultRecord[]>(() => loadConsultRecords());
  /* 图文咨询会话：与门诊工作站共用后端线程，医生回复后在患者端「就诊记录 → 线上问诊」里直接看对话 */
  const [threads, setThreads] = useState<ConsultThread[]>([]);
  const [activeThread, setActiveThread] = useState<ConsultThread | null>(null);
  const [chatText, setChatText] = useState('');
  const [chatSending, setChatSending] = useState(false);
  /* 批量发送：图片最多 9 张，视频最多 3 个（不限单个大小） */
  const [chatImages, setChatImages] = useState<string[]>([]);
  const [chatVideos, setChatVideos] = useState<string[]>([]);
  /* 图片放大预览：data:URL 在浏览器里新窗口打开会被拦截，改为页内全屏预览 */
  const [previewImage, setPreviewImage] = useState('');
  /* 一次性发送上限：图片 9 张、视频 3 个；视频不限制单个大小 */
  const CHAT_MAX_IMAGES = 9;
  const CHAT_MAX_VIDEOS = 3;
  /* 「就诊记录」页四个 tab 与「我的」页共用的界面状态 */
  const [recordsTab, setRecordsTab] = useState<'consult' | 'video' | 'team' | 'refund'>('consult');
  /* 护理服务 / 自助开单：先选项目，再填预约信息 */
  const [quickItem, setQuickItem] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [quickAddress, setQuickAddress] = useState('');
  /* 自助开单须知是否已勾选同意 */
  const [quickAgree, setQuickAgree] = useState(false);
  /* 便民服务当前子页：dzpj 电子票据 / yjfk 意见反馈 / gxly 共享轮椅 / tcc 停车缴费 */
  const [convKey, setConvKey] = useState('dzpj');
  const [convText, setConvText] = useState('');
  const [convPhone, setConvPhone] = useState('');
  const [convPlate, setConvPlate] = useState('');
  const [convWheel, setConvWheel] = useState(1);
  const [convBusy, setConvBusy] = useState(false);
  /* 首页：服务分组 tab、名医/科室 tab、操作手册弹层 */
  const [homeTab, setHomeTab] = useState<'clinic' | 'inpatient' | 'convenience'>('clinic');
  const [famousTab, setFamousTab] = useState<'doctor' | 'dept'>('doctor');
  const [homeIntroOpen, setHomeIntroOpen] = useState(false);
  const [deptTab, setDeptTab] = useState<'expert' | 'dept' | 'doctor'>('dept');
  const [introDay, setIntroDay] = useState(0);
  const [scheduleCollapsed, setScheduleCollapsed] = useState(false);
  /* 从医生排班点进来的预约日期，带入图文咨询表单并落库 */
  const [appointmentDate, setAppointmentDate] = useState('');
  /* 须知页底部勾选框：未勾选不允许进入病情描述 */
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  /* 科室页「全部服务 / 全部职称」真实下拉筛选（录屏里是可点的下拉，不是提示） */
  const [introFilterOpen, setIntroFilterOpen] = useState<'' | 'service' | 'title'>('');
  const [introService, setIntroService] = useState('全部服务');
  const [introTitle, setIntroTitle] = useState('全部职称');
  /* 住院服务：住院列表 / 日清单 / 医保结算单 */
  const [inpatientList, setInpatientList] = useState<HisInpatient[]>([]);
  const [inpatientLoading, setInpatientLoading] = useState(false);
  const [activeInpatient, setActiveInpatient] = useState<HisInpatient | null>(null);
  const [settleFees, setSettleFees] = useState<HisFeeRecord[]>([]);
  const [settleLoading, setSettleLoading] = useState(false);

  /* ---------- 互联网医院内部路由：每页一个 #/patient/internet-hospital/<view> ---------- */
  const ihViewRef = useRef<IhView>(view);
  /* 对话页底部锚点：进入会话 / 收发消息后必须停在最新一条 */
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  ihViewRef.current = view;
  const ihDepthRef = useRef(0);
  /* 真实返回栈：记住从哪个页面点进来的，返回就回那个页面（就诊记录→医生主页→返回仍是就诊记录） */
  const ihStackRef = useRef<IhView[]>([]);
  const setView = useCallback((next: IhView) => {
    if (next === ihViewRef.current) return;
    /* 回互联网医院首页清空返回栈，避免和挂号详情/咨询页互相横跳 */
    if (next === 'home') {
      ihStackRef.current = [];
    } else {
      const st = ihStackRef.current;
      if (st[st.length - 1] !== ihViewRef.current) ihStackRef.current = [...st, ihViewRef.current].slice(-30);
    }
    ihViewRef.current = next;
    try {
      ihDepthRef.current += 1;
      window.history.replaceState({ ihView: next }, '', `#/patient/internet-hospital/${next}`);
    } catch {}
    setViewRaw(next);
  }, []);
  /* 返回：优先回到进入当前页之前的那一页；栈空时才用兜底页（直接打开链接/刷新后的入口） */
  const ihGoBack = useCallback((fallback: IhView = 'home') => {
    const stack = ihStackRef.current;
    if (stack.length > 0) {
      const prev = stack[stack.length - 1];
      ihStackRef.current = stack.slice(0, -1);
      ihViewRef.current = prev;
      try {
        window.history.replaceState({ ihView: prev }, '', `#/patient/internet-hospital/${prev}`);
      } catch {}
      setViewRaw(prev);
      return;
    }
    setView(fallback);
  }, [setView]);
  /* 底部三栏（首页/就诊记录/我的）属于顶级页面：切换时清空返回栈 */
  const switchTab = useCallback((next: IhView) => {
    ihStackRef.current = [];
    setView(next);
  }, [setView]);
  useEffect(() => {
    try {
      window.sessionStorage.setItem('ih_last_view', view);
    } catch {}
  }, [view]);
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const state = event.state as { ihView?: string } | null;
      ihDepthRef.current = Math.max(0, ihDepthRef.current - 1);
      if (ihStackRef.current.length > 0) ihStackRef.current = ihStackRef.current.slice(0, -1);
      if (state && typeof state.ihView === 'string') {
        ihViewRef.current = state.ihView as IhView;
        setViewRaw(state.ihView as IhView);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);


  /* 科室与医生全量展示：除本院 3 位主诊医生外，接口里的其余医生（含演示用合成医生）也要出现在科室列表与医生列表 */
  const doctors = useMemo(() => rawDoctors as unknown as IhDoctor[], [rawDoctors]);

  /* 科室聚合：湘雅式 17 个大类为主，按医生实际科室回填每个大类下的医生数量 */
  const departments = useMemo(() => {
    const groupCount = (group: { name: string; children: string[] }) => doctors.filter((doctor) => {
      const raw = normalizeDeptName(doctor.department);
      if (/精神|心理/.test(group.name)) return /精神|心理/.test(raw);
      return raw === group.name || group.children.includes(raw);
    }).length;
    const own = IH_DEPT_GROUPS.map((group) => ({ name: group.name, count: groupCount(group) }));
    /* 医生档案里存在、但不在 17 大类里的科室，追加在末尾，保证一个都不漏 */
    const covered = new Set<string>();
    IH_DEPT_GROUPS.forEach((group) => group.children.forEach((child) => covered.add(child)));
    const extra = new Set<string>();
    doctors.forEach((doctor) => {
      const raw = normalizeDeptName(doctor.department);
      if (!raw) return;
      const inGroup = IH_DEPT_GROUPS.some((group) => group.name === raw || group.children.includes(raw) || (/精神|心理/.test(group.name) && /精神|心理/.test(raw)));
      if (!inGroup) extra.add(raw);
    });
    const extraRows = Array.from(extra).map((name) => ({
      name,
      count: doctors.filter((doctor) => normalizeDeptName(doctor.department) === name).length,
    }));
    return own.concat(extraRows.length ? extraRows : IH_EXTRA_DEPARTMENTS.map((name) => ({ name, count: 0 })));
  }, [doctors]);

  const deptDoctors = useMemo(() => {
    /* 科室树分「大类 → 子门诊」两级，子门诊（如精神科门诊、心理咨询门诊）下也要能挂到
       该大类对应的医生，不能只按子门诊名严格相等匹配，否则进入科室页后医生列表为空 */
    const activeGroup = IH_DEPT_GROUPS.find((group) => group.name === activeDept)
      || IH_DEPT_GROUPS.find((group) => group.children.includes(activeDept));
    const groupName = activeGroup?.name || activeDept;
    const list = doctors.filter((doctor) => {
      const raw = normalizeDeptName(doctor.department);
      if (/精神|心理/.test(groupName)) return /精神|心理/.test(raw);
      if (raw === activeDept) return true;
      if (raw === groupName) return true;
      return !!activeGroup && activeGroup.children.includes(raw);
    });
    const kw = keyword.trim();
    if (!kw) return list;
    return list.filter((doctor) =>
      `${doctor.name}${doctor.title || ''}${doctor.specialty || ''}`.includes(kw),
    );
  }, [doctors, activeDept, keyword]);

  /* 名医推荐：乐可 → 奶蛙 → 黄昕柔 → 小乖 置顶，其余医生顺延在后，保证名医区也看到全部医生 */
  const famousDoctors = useMemo(() => {
    const pinned = ['乐可', '奶蛙', '黄昕柔', '小乖'];
    return doctors.slice().sort((a, b) => {
      const ai = pinned.indexOf(String(a.name || '').trim());
      const bi = pinned.indexOf(String(b.name || '').trim());
      if (ai >= 0 || bi >= 0) return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
      return 0;
    });
  }, [doctors]);

  const navigate = useNavigate();

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2200);
  };

  /* 进入对话/收到新消息时停在最新一条：外层容器可能才是滚动容器，逐级推到底并保持校正到高度稳定 */
  useEffect(() => {
    if (view !== 'chat') return undefined;
    const toBottom = () => {
      const anchor = chatBottomRef.current;
      if (!anchor) return;
      anchor.scrollIntoView({ block: 'end' });
      let node: HTMLElement | null = anchor.parentElement;
      while (node && node !== document.body) {
        if (node.scrollHeight > node.clientHeight + 4) node.scrollTop = node.scrollHeight;
        node = node.parentElement;
      }
      const scroller = document.scrollingElement as HTMLElement | null;
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) scroller.scrollTop = scroller.scrollHeight;
      window.scrollTo(0, Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
    };
    let last = -1;
    let same = 0;
    let ticks = 0;
    const timer = window.setInterval(() => {
      toBottom();
      const anchor = chatBottomRef.current;
      const height = anchor && anchor.parentElement ? anchor.parentElement.scrollHeight : 0;
      ticks += 1;
      if (height === last) same += 1;
      else same = 0;
      last = height;
      if ((same >= 3 && ticks > 6) || ticks >= 25) window.clearInterval(timer);
    }, 60);
    toBottom();
    return () => window.clearInterval(timer);
  }, [view, activeThread?.id, activeThread?.messages?.length]);

  /* 就诊记录 / 对话页轮询会话：医生在门诊工作站回复后，患者端 5 秒内可见 */
  useEffect(() => {
    if (view !== 'records' && view !== 'chat') return undefined;
    let cancelled = false;
    const load = async () => {
      try {
        const list = await listConsultThreads(patient?.name ? { patientName: patient.name } : {});
        if (cancelled) return;
        setThreads(list);
        if (view === 'chat' && activeThread) {
          /* 列表里的会话可能不带消息明细，轮询时用详情接口刷新对话内容 */
          let fresh: ConsultThread | null = null;
          try {
            fresh = await getConsultThread(activeThread.id);
          } catch {
            fresh = null;
          }
          if (!fresh) fresh = list.find((item) => item.id === activeThread.id) || null;
          if (fresh) setActiveThread(fresh);
        }
      } catch {
        /* 后端不可达时回退到本机记录，不影响页面使用 */
      }
    };
    void load();
    const timer = window.setInterval(load, 5000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [view, patient?.name, activeThread?.id]);

  /* 底部三栏导航（首页 / 就诊记录 / 我的），三页共用，高亮当前页 */
  const ihNav = (active: 'home' | 'records' | 'mine') => (
    <div className="fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2 border-t border-[#eceff2] bg-white" style={{ maxWidth: 460 }}>
      <div className="grid grid-cols-3">
        {([
          { key: 'home', label: '首页', icon: <Home size={20} /> },
          { key: 'records', label: '就诊记录', icon: <ClipboardList size={20} /> },
          { key: 'mine', label: '我的', icon: <User size={20} /> },
        ] as Array<{ key: 'home' | 'records' | 'mine'; label: string; icon: ReactNode }>).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              /* 底部「首页」只回互联网医院首页；患者端大首页由左上角箭头返回 */
              if (active === item.key) return;
              switchTab(item.key);
            }}
            className="flex flex-col items-center gap-[3px] py-[6px] text-[10.5px]"
            style={{ color: active === item.key ? TEAL : '#8a94a6' }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );

  const openService = (next: IhService) => {
    setService(next);
    setKeyword('');
    if (next === 'reports') {
      if (onOpenReports) {
        onOpenReports();
      } else {
        showToast('报告查询暂未开放');
      }
      return;
    }
    if (next === 'self-order') {
      /* 自助开单：先看「自助开单须知」，勾选同意后再选检验检查项目 */
      setActiveDept('');
      setQuickItem('');
      setQuickNote('');
      setQuickAddress('');
      setQuickAgree(false);
      setView('selfOrderNotice');
      return;
    }
    if (next === 'nursing') {
      /* 护理服务：先选服务项目，再填预约信息 */
      setActiveDept('');
      setQuickItem('');
      setQuickNote('');
      setQuickAddress('');
      setView('quick');
      return;
    }
    setView('dept');
  };

  const pickDept = (dept: string) => {
    setActiveDept(dept);
    setDeptIntroOpen(false);
    setIntroDay(0);
    setView('deptIntro');
  };

  const confirmDept = () => {
    setDeptIntroOpen(false);
    setView('doctors');
  };

  const pickDoctor = (doctor: IhDoctor) => {
    setActiveDoctor(doctor);
    setView('doctor');
  };

  const startForm = () => {
    setView('notice');
  };

  /* 住院服务：按当前就诊人姓名拉住院记录（后端已有 /api/his/inpatients） */
  const loadInpatients = useCallback(async () => {
    const name = String(patient?.name || '').trim();
    if (!name) {
      setInpatientList([]);
      return;
    }
    setInpatientLoading(true);
    try {
      const res = await listInpatients({ page: 1, pageSize: 50, patientName: name });
      const items = Array.isArray(res.items) ? res.items : [];
      const mine = items.filter((item) => String(item.patientName || '').trim() === name);
      setInpatientList(mine.length ? mine : items);
    } catch {
      setInpatientList([]);
    } finally {
      setInpatientLoading(false);
    }
  }, [patient?.name]);

  /* 医保结算单：先取该次住院的全部费用明细，再按结算单口径汇总 */
  const openSettlement = useCallback(async (item: HisInpatient) => {
    setActiveInpatient(item);
    setView('settlement');
    setSettleLoading(true);
    try {
      const fees = await listFeeRecords({ sourceType: 'inpatient', inpatientId: item.id });
      setSettleFees(Array.isArray(fees) ? fees : []);
    } catch {
      setSettleFees([]);
    } finally {
      setSettleLoading(false);
    }
  }, []);

  const submitConsult = async (payload: { symptom: string; onset: string; past: string; family: string; allergy: string; appointmentDate?: string }) => {
    const record: ConsultRecord = {
      id: `IH${Date.now()}`,
      service,
      dept: activeDept,
      doctorName: activeDoctor?.name || '',
      patientName: patient?.name || '',
      symptom: payload.symptom,
      createdAt: new Date().toISOString(),
      appointmentDate: payload.appointmentDate || appointmentDate || undefined,
    };
    /* 先建后端会话线程：账号被「永久拒诊图文咨询」时服务端返回 403，
       这里直接弹「你已被限制使用在线问诊」并中止提交，不再写入本机记录 */
    try {
      const thread = await createConsultThread({
        patientName: patient?.name || '',
        patientNo: patient?.patientNo || '',
        phone: (patient as (IhPatient & { phone?: string }) | null)?.phone || '',
        dept: activeDept,
        service,
        doctorName: activeDoctor?.name || '',
      subject: `${SERVICE_META[service]?.label || '图文咨询'} · ${activeDept}${appointmentDate ? ` · 预约 ${appointmentDate}` : ''}`,
        symptom: payload.symptom,
      });
      setThreads((prev) => [thread, ...prev.filter((item) => item.id !== thread.id)]);
      saveConsultRecord(record);
      attachThreadToRecord(record.id, thread.id);
      setRecords(loadConsultRecords());
      setView('done');
    } catch (error) {
      if (notifyIfRestricted(error)) return;
      /* 后端不可用时仍保留本机记录，门诊工作站下次同步会补上 */
      saveConsultRecord(record);
      setRecords(loadConsultRecords());
      setView('done');
    }
  };

  const goHome = () => {
    setView('home');
    setActiveDoctor(null);
    setActiveDept('');
    setKeyword('');
  };

  const header = (title: string, onBackClick: () => void) => (
    <div
      className="sticky top-0 z-30 flex h-[46px] items-center px-2 text-white"
      style={{ background: `linear-gradient(180deg, ${TEAL} 0%, ${TEAL_DARK} 100%)` }}
    >
      <button type="button" onClick={onBackClick} className="flex h-9 w-9 items-center justify-center">
        <ArrowLeft size={20} />
      </button>
      <div className="flex-1 text-center text-[17px] font-medium">{title}</div>
      <div className="h-9 w-9" />
    </div>
  );

  /* ---------------- 首页 ---------------- */
  if (view === 'home') {
    const homeTabs: Array<{ key: 'clinic' | 'inpatient' | 'convenience'; label: string }> = [
      { key: 'clinic', label: '互联网诊疗' },
      { key: 'inpatient', label: '住院服务' },
      { key: 'convenience', label: '便民服务' },
    ];
    const quickEntries: Array<{ key: string; label: string; img: string; onClick: () => void }> = [
      { key: 'kf', label: '图文咨询', img: ihIcKf, onClick: () => openService('consult') },
      { key: 'fz', label: '图文复诊', img: ihIcFz, onClick: () => openService('followup') },
      { key: 'zj', label: '医院制剂', img: ihIcZj, onClick: () => (onOpenPreparations ? onOpenPreparations() : showToast('医院制剂暂未开放线上开具，请到院自取')) },
      { key: 'zd', label: '自助开单', img: ihIcZd, onClick: () => openService('self-order') },
      { key: 'jf', label: '缴费', img: ihIcJf, onClick: () => showToast('缴费请在患者端首页「门诊缴费」办理') },
    ];
    const clinicEntries: Array<{ key: string; label: string; img: string; onClick: () => void }> = [
      { key: 'zjtd', label: '专家团队', img: ihGZjtd, onClick: () => openService('consult') },
      { key: 'kffz', label: '图文复诊', img: ihGKffz, onClick: () => openService('followup') },
      { key: 'zyzj', label: '医院制剂', img: ihGZyzyj, onClick: () => (onOpenPreparations ? onOpenPreparations() : showToast('医院制剂暂未开放线上开具，请到院自取')) },
      { key: 'zzkd', label: '自助开单', img: ihGZzkd, onClick: () => openService('self-order') },
      { key: 'gjyl', label: '国际医疗', img: ihGGjyl, onClick: () => openService('consult') },
      { key: 'zxf', label: '在线续方', img: ihGZxf, onClick: () => showToast('在线续方：请在同科室复诊时由医生开具') },
      { key: 'jf', label: '缴费', img: ihGJf, onClick: () => showToast('缴费请在患者端首页「门诊缴费」办理') },
      { key: 'bgcx', label: '报告查询', img: ihGBgcx, onClick: () => openService('reports') },
      { key: 'wdcf', label: '我的处方', img: ihGWdcf, onClick: () => (onOpenPrescriptions ? onOpenPrescriptions() : showToast('暂无处方信息')) },
      { key: 'tjzx', label: '体检中心', img: ihGTjzx, onClick: () => showToast('体检中心：请到院体检中心前台登记') },
      { key: 'yyzx', label: '用药咨询', img: ihGYyzx, onClick: () => pickDept('药学科') },
      { key: 'mbgl', label: '慢病管理', img: ihGMbgl, onClick: () => openService('consult') },
      { key: 'bgdb', label: '报告对比', img: ihGBgdb, onClick: () => showToast('报告对比：选择两次检验报告即可对比指标变化') },
      { key: 'zndz', label: '智能导诊', img: ihGZndz, onClick: () => showToast('智能导诊：请描述症状，系统将推荐就诊科室') },
      { key: 'yjyy', label: '医技预约', img: ihGYjyy, onClick: () => showToast('医技预约：CT、核磁、超声等项目请到院预约') },
    ];
    const inpatientEntries: Array<{ key: string; label: string; img: string }> = [
      { key: 'zheng', label: '住院证信息', img: ihWZheng },
      { key: 'ruyuan', label: '入院登记', img: ihWRuyuan },
      { key: 'chongzhi', label: '住院充值', img: ihWChongzhi },
      { key: 'riqingdan', label: '日清单', img: ihWRiqingdan },
      { key: 'chuyuan', label: '出院结算', img: ihWChuyuan },
      { key: 'yibao', label: '住院医保结算单', img: ihWYibao },
      { key: 'daiyao', label: '出院带药', img: ihWDaiyao },
    ];
    const convenienceEntries: Array<{ key: string; label: string; img: string }> = [
      { key: 'dzpj', label: '电子票据', img: ihBDzpj },
      { key: 'yjfk', label: '意见反馈', img: ihBYjfk },
      { key: 'gxly', label: '共享轮椅', img: ihBGxly },
      { key: 'tcc', label: '停车缴费', img: ihBTcc },
    ];
    const activeGrid = homeTab === 'clinic' ? clinicEntries : homeTab === 'inpatient' ? inpatientEntries : convenienceEntries;
    const tileCls = 'flex w-full flex-col items-center gap-[5px] py-[5px]';
    const tileImg = 'h-[36px] w-[36px] object-contain';
    const tileText = 'max-w-[68px] text-center text-[11px] leading-[1.3] text-[#333]';

    return (
      <div className="patient-portal min-h-screen overflow-x-hidden bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen overflow-x-hidden bg-[#f5f7f9] pb-[70px]" style={{ maxWidth: 460, margin: "0 auto" }}>
          {/* 头部：医院标识 + 搜索（对齐录屏首屏） */}
          <div>
            <div className="px-2 pb-3 pt-2" style={{ background: 'linear-gradient(165deg,#4fd2c6 0%,#31bfb4 45%,#1faea3 100%)' }}>
              <div className="flex items-center gap-1 text-white">
                <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center">
                  <ArrowLeft size={20} />
                </button>
                <div className="min-w-0 flex-1 text-center">
                  <div className="truncate text-[16px] font-semibold tracking-wide">奶龙国奶蛙市第一人民医院</div>
                  <div className="mt-[1px] truncate text-[7.5px] uppercase tracking-[0.06em] text-white/80">
                    NAILONGGUO NAWASHI FIRST PEOPLE&apos;S HOSPITAL
                  </div>
                </div>
                <span className="flex h-8 w-[62px] items-center justify-center rounded-full bg-white/20 text-[15px] tracking-[0.1em] text-white/90">
                  ···
                </span>
              </div>
              <div className="mt-2 flex h-[36px] items-center gap-2 rounded-[5px] bg-white px-3">
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && keyword.trim()) openService('consult');
                  }}
                  placeholder="搜索医生、科室、功能"
                  className="h-full flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#b6bec9]"
                />
                <Search size={16} className="text-[#c5ccd6]" />
              </div>
            </div>
          </div>

          {/* 轮播：互联网医院操作手册 */}
          <div className="px-[10px] pt-[10px]">
            <button type="button" onClick={() => setHomeIntroOpen(true)} className="block w-full overflow-hidden rounded-[8px]">
              <img src={ihBanner} alt="互联网医院操作手册" className="block w-full" />
            </button>
          </div>

          {/* 快捷入口：5 宫格 */}
          <section className="mx-[10px] mt-[10px] rounded-[8px] bg-white px-2 pb-1 pt-3">
            <div className="grid w-full grid-cols-5 justify-items-center">
              {quickEntries.map((item) => (
                <button key={item.key} type="button" onClick={item.onClick} className="flex w-full flex-col items-center gap-[6px] pb-2">
                  <img src={item.img} alt="" className="h-[36px] w-[36px] object-contain" />
                  <span className="text-[11.5px] leading-none text-[#333]">{item.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* 就诊人 + 就诊卡号 */}
          <section className="mx-[10px] mt-[10px] rounded-[8px] bg-white px-4 py-[14px]">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[13.5px] text-[#333]">
                  <User size={15} className="text-[#8a94a6]" />
                  <span>就诊人：{patient?.name || '未选择'}</span>
                </div>
                <div className="mt-[9px] flex items-center gap-2 text-[13.5px] text-[#333]">
                  <span className="flex h-[15px] w-[15px] items-center justify-center rounded-[3px] bg-[#18b7ad] text-[9px] text-white">卡</span>
                  <span>就诊卡号：{patient?.patientNo || resolveIhCardNo(patient)}</span>
                </div>
              </div>
              <button type="button" onClick={() => showToast('请在患者端首页「就诊码」出示二维码')} className="shrink-0">
                <img src={ihQr} alt="就诊码" className="h-[34px] w-[34px] object-contain" />
              </button>
            </div>
          </section>

          {/* 国际医疗部精神心理专区 */}
          <div className="mx-[10px] mt-[10px]">
            <button type="button" onClick={() => openService('consult')} className="block w-full overflow-hidden rounded-[6px]">
              <img src={ihPsychBanner} alt="国际医疗部精神心理专区" className="block w-full" />
            </button>
          </div>

          {/* 三个服务分组 */}
          <section className="mx-[10px] mt-[10px] rounded-[8px] bg-white px-1 pb-2">
            <div className="flex items-center">
              {homeTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setHomeTab(tab.key)}
                  className="relative flex-1 pb-2 pt-3 text-center text-[14px]"
                  style={{ color: homeTab === tab.key ? '#1f2937' : '#9aa4b2', fontWeight: homeTab === tab.key ? 600 : 400 }}
                >
                  {tab.label}
                  {homeTab === tab.key && (
                    <span className="absolute bottom-[2px] left-1/2 h-[3px] w-[26px] -translate-x-1/2 rounded-full" style={{ background: TEAL }} />
                  )}
                </button>
              ))}
            </div>
            <div className="mt-1 grid w-full grid-cols-4 gap-y-2 px-1">
              {homeTab === 'clinic'
                ? clinicEntries.map((item) => (
                    <button key={item.key} type="button" onClick={item.onClick} className={tileCls}>
                      <img src={item.img} alt="" className={tileImg} />
                      <span className={tileText}>{item.label}</span>
                    </button>
                  ))
                : homeTab === 'inpatient'
                  ? inpatientEntries.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          void loadInpatients();
                          setView('inpatientList');
                        }}
                        className={tileCls}
                      >
                        <img src={item.img} alt="" className={tileImg} />
                        <span className={tileText}>{item.label}</span>
                      </button>
                    ))
                  : convenienceEntries.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setConvKey(item.key);
                          setConvText('');
                          setConvPhone('');
                          setConvPlate('');
                          setConvWheel(1);
                          setView('convenience');
                        }}
                        className={tileCls}
                      >
                        <img src={item.img} alt="" className={tileImg} />
                        <span className={tileText}>{item.label}</span>
                      </button>
                    ))}
            </div>
          </section>

          {/* 名医推荐 / 科室推荐 */}
          <section className="mx-[10px] mt-[10px] rounded-[8px] bg-white px-3 pb-3 pt-3">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setFamousTab('doctor')}
                className="relative flex-1 pb-2 text-center text-[14px]"
                style={{ color: famousTab === 'doctor' ? '#1f2937' : '#9aa4b2', fontWeight: famousTab === 'doctor' ? 600 : 400 }}
              >
                名医推荐
                {famousTab === 'doctor' && (
                  <span className="absolute bottom-[2px] left-1/2 h-[3px] w-[24px] -translate-x-1/2 rounded-full" style={{ background: TEAL }} />
                )}
              </button>
              <button
                type="button"
                onClick={() => setFamousTab('dept')}
                className="relative flex-1 pb-2 text-center text-[14px]"
                style={{ color: famousTab === 'dept' ? '#1f2937' : '#9aa4b2', fontWeight: famousTab === 'dept' ? 600 : 400 }}
              >
                科室推荐
                {famousTab === 'dept' && (
                  <span className="absolute bottom-[2px] left-1/2 h-[3px] w-[24px] -translate-x-1/2 rounded-full" style={{ background: TEAL }} />
                )}
              </button>
            </div>

            {famousTab === 'doctor' ? (
              <div className="mt-1 space-y-2">
                {famousDoctors.map((doctor) => (
                  <button
                    key={doctor.id}
                    type="button"
                    onClick={() => {
                      setActiveDept(normalizeDeptName(doctor.department));
                      setService('consult');
                      pickDoctor(doctor);
                    }}
                    className="relative flex w-full items-start gap-3 rounded-[6px] border border-[#d9f0ec] bg-[#f8fdfc] px-3 py-3 text-left"
                  >
                    {doctor.avatar ? (
                      <img src={doctor.avatar} alt="" className="h-[48px] w-[48px] shrink-0 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#e7f8f6] text-[13px] text-[#0f9c93]">
                        {doctor.name?.slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0 flex-1 pr-10">
                      <div className="text-[15px] font-medium text-[#1f2937]">
                        {doctor.name}
                        <span className="ml-2 text-[12px] font-normal text-[#5b6472]">{doctor.title}</span>
                      </div>
                      <div className="mt-[5px] truncate text-[12px] text-[#5b6472]">{normalizeDeptName(doctor.department)}门诊</div>
                      <div className="mt-[5px] line-clamp-1 text-[11.5px] text-[#8a94a6]">{doctor.specialty}</div>
                    </div>
                    <span className="absolute right-2 top-2 flex items-center gap-[3px] rounded-[3px] bg-[#fdf0dd] px-[5px] py-[1px] text-[11px] text-[#e08b2a]">
                      <span>★</span>
                      <span>5</span>
                    </span>
                  </button>
                ))}
                {famousDoctors.length === 0 && (
                  <div className="py-6 text-center text-[12.5px] text-[#9aa4b2]">医生信息加载中…</div>
                )}
              </div>
            ) : (
              <div className="mt-1 space-y-2">
                {departments.slice(0, 6).map((dept) => (
                  <button
                    key={dept.name}
                    type="button"
                    onClick={() => {
                      setActiveDept(dept.name);
                      setService('consult');
                      setView('doctors');
                    }}
                    className="flex w-full items-center justify-between rounded-[6px] border border-[#d9f0ec] bg-[#f8fdfc] px-3 py-3 text-left"
                  >
                    <span className="text-[14px] text-[#1f2937]">{dept.name}</span>
                    <span className="flex items-center gap-1 text-[12px] text-[#8a94a6]">
                      {dept.count} 位医生
                      <ChevronRight size={14} />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <p className="mx-4 mb-6 mt-4 text-[11.5px] leading-[1.9] text-[#9aa4b2]">
            互联网医院为复诊患者提供线上诊疗服务，初诊、急危重症请到院就诊。
            线上开具的处方经药师审核后可在院内药房取药或选择配送。
          </p>
        </div>

        {ihNav('home')}

        {/* 客服助手悬浮按钮 */}
        <div className="pointer-events-none fixed bottom-[64px] left-1/2 z-30 w-full -translate-x-1/2 px-2" style={{ maxWidth: 460 }}>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => showToast('客服助手：请拨打电话 0731-85295000 咨询')}
              className="pointer-events-auto flex h-[52px] w-[52px] flex-col items-center justify-center rounded-full text-white shadow-[0_6px_16px_-6px_rgba(24,183,173,0.9)]"
              style={{ background: `linear-gradient(160deg,#3fd0c4 0%,${TEAL} 60%,#12a79d 100%)` }}
            >
              <span className="text-[20px] leading-none">＋</span>
              <span className="mt-[1px] text-[8px] leading-none">客服助手</span>
            </button>
          </div>
        </div>

        {homeIntroOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-6" onClick={() => setHomeIntroOpen(false)}>
            <div className="w-full max-w-[330px] overflow-hidden rounded-[10px] bg-white" onClick={(event) => event.stopPropagation()}>
              <div className="px-4 pb-2 pt-4 text-center text-[15px] font-medium text-[#1f2937]">互联网医院操作手册</div>
              <div className="max-h-[46vh] overflow-y-auto px-4 text-[12.5px] leading-[1.95] text-[#5b6472]">
                <p>1. 图文咨询：选择科室与医生，填写病情描述并上传检查资料，医生 24 小时内回复；咨询为非实时服务，急诊请立即到院。</p>
                <p className="mt-2">2. 图文复诊：需 3 个月内在同一科室有线下就诊记录，可开具处方与检查申请。</p>
                <p className="mt-2">3. 自助开单：选择检验检查项目后直接到院检查，结果在「报告查询」查看。</p>
                <p className="mt-2">4. 护理服务：上门采血、换药、导管维护等，提交后由护理部联系确认上门时间。</p>
                <p className="mt-2">5. 线上问诊不替代线下面诊，出现病情变化请及时到院就诊。</p>
              </div>
              <button
                type="button"
                onClick={() => setHomeIntroOpen(false)}
                className="mt-3 block w-full py-3 text-[15px] font-medium text-white"
                style={{ background: TEAL }}
              >
                我知道了
              </button>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-[12.5px] text-white">
            {toast}
          </div>
        )}
      </div>
    );
  }

  /* ---------------- 就诊记录（底部导航第二个 tab，独立整页，不再用弹层） ---------------- */
  if (view === 'records') {
    const recordTabs: Array<{ key: 'consult' | 'video' | 'team' | 'refund'; label: string }> = [
      { key: 'consult', label: '线上问诊' },
      { key: 'video', label: '视频诊疗' },
      { key: 'team', label: '团队问诊' },
      { key: 'refund', label: '退号记录' },
    ];
    const list = recordsTab === 'consult' ? records : [];
    const threadList = recordsTab === 'consult' ? threads : [];
    const emptyText =
      recordsTab === 'video'
        ? '暂无视频诊疗记录'
        : recordsTab === 'team'
          ? '暂无团队问诊记录'
          : recordsTab === 'refund'
            ? '暂无退号记录'
            : '暂无线上问诊记录';
    /* 会话与本地记录合并成一条列表：医生已回复的会话一定可点进去继续对话；
       早期只存了本机记录、没有对应会话的，点开时自动补建会话，避免「点不进去」 */
    const leftover = list.slice();
    const rows: Array<{ thread?: ConsultThread; record?: ConsultRecord }> = [];
    threadList.forEach((thread) => {
      let idx = leftover.findIndex((item) => item.threadId === thread.id);
      if (idx < 0) {
        idx = leftover.findIndex((item) => {
          if ((item.dept || '') !== (thread.dept || '')) return false;
          if (item.doctorName && thread.doctorName && item.doctorName !== thread.doctorName) return false;
          const a = new Date(item.createdAt || '').getTime();
          const b = new Date(thread.createdAt || '').getTime();
          return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 30 * 60 * 1000;
        });
      }
      const record = idx >= 0 ? leftover.splice(idx, 1)[0] : undefined;
      rows.push({ thread, record });
    });
    leftover.forEach((record) => rows.push({ record }));

    const openRecordChat = async (record?: ConsultRecord, thread?: ConsultThread) => {
      let target: ConsultThread | null = thread || null;
      if (!target && record) {
        target = threads.find((item) => record.threadId && item.id === record.threadId)
          || threads.find((item) => (item.dept || '') === (record.dept || '')
            && (!record.doctorName || !item.doctorName || item.doctorName === record.doctorName))
          || null;
      }
      if (!target && record) {
        try {
          const created = await createConsultThread({
            patientName: patient?.name || record.patientName || '',
            patientNo: patient?.patientNo || '',
            phone: (patient as (IhPatient & { phone?: string }) | null)?.phone || '',
            dept: record.dept,
            service: record.service,
            doctorName: record.doctorName,
            subject: `${SERVICE_META[record.service]?.label || '图文咨询'} · ${record.dept}`,
            symptom: record.symptom,
          });
          target = created;
          setThreads((prev) => [created, ...prev.filter((item) => item.id !== created.id)]);
          attachThreadToRecord(record.id, created.id);
        } catch (error) {
          if (notifyIfRestricted(error)) return;
          showToast('打开对话失败，请检查网络后重试');
          return;
        }
      }
      if (!target) return;
      /* 列表接口可能不带消息明细，进对话前按 id 取一次详情，保证能看到医生回复 */
      try {
        const detail = await getConsultThread(target.id);
        if (detail) target = detail;
      } catch {
        /* 详情取不到时用列表里的数据兜底 */
      }
      setActiveThread(target);
      setView('chat');
    };
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen bg-[#f5f7f9] pb-[70px]" style={{ maxWidth: 460 }}>
          <div className="flex items-center justify-center bg-white" style={{ height: 46, fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>
            就诊记录
          </div>

          <div className="px-3" style={{ paddingTop: 12 }}>
            <div className="flex items-center rounded-[10px] bg-white px-3" style={{ paddingTop: 14, paddingBottom: 14 }}>
              <User size={16} style={{ color: '#2f3a45' }} />
              <span className="ml-2 text-[15px] text-[#1f2937]">{patient?.name || '未选择就诊人'}</span>
              <span className="ml-2 font-medium text-[#1f2937]" style={{ fontSize: 15 }}>{patient?.patientNo || resolveIhCardNo(patient)}</span>
              <button
                type="button"
                onClick={() => showToast('切换就诊人：请在患者端「我的 → 就诊人管理」切换')}
                className="ml-auto flex items-center gap-1"
                style={{ color: '#2aa896', fontSize: 14 }}
              >
                切换就诊人
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M21 12a9 9 0 1 1-3.5-7.1" />
                  <path d="M21 3v6h-6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mt-2 flex border-b border-[#f0f2f5] bg-white">
            {recordTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRecordsTab(tab.key)}
                className="relative flex-1 text-center"
                style={{
                  paddingTop: 14,
                  paddingBottom: 11,
                  fontSize: 14.5,
                  color: recordsTab === tab.key ? '#2aa896' : '#333333',
                  fontWeight: recordsTab === tab.key ? 500 : 400,
                }}
              >
                {tab.label}
                {recordsTab === tab.key && (
                  <span className="absolute left-1/2" style={{ bottom: 0, height: 3, width: 46, marginLeft: -23, borderRadius: 2, background: '#2aa896' }} />
                )}
              </button>
            ))}
          </div>

          {threadList.length === 0 && list.length === 0 ? (
            <div className="flex flex-col items-center" style={{ paddingTop: 92 }}>
              <img src={ihRecEmpty} alt="" style={{ width: 172, height: 'auto' }} />
              <div style={{ marginTop: 20, fontSize: 13.5, color: '#c2c8d0' }}>{emptyText}</div>
            </div>
          ) : (
            <div className="space-y-2 px-3 pt-3">
              {rows.map(({ thread, record }) => {
                const last = thread?.messages && thread.messages.length ? thread.messages[thread.messages.length - 1] : null;
                const replied = thread?.status === '已回复';
                const title = record ? `${SERVICE_META[record.service]?.label || '图文咨询'} · ${record.dept || ''}` : (thread?.subject || '图文咨询');
                const doctorName = thread?.doctorName || record?.doctorName || '待分配';
                const dept = thread?.dept || record?.dept || '';
                const dateText = formatIsoDateTimeFull(thread?.updatedAt || thread?.createdAt || record?.createdAt).slice(0, 10);
                return (
                  <button
                    key={thread?.id || record?.id}
                    type="button"
                    onClick={() => void openRecordChat(record, thread)}
                    className="w-full rounded-[10px] bg-white px-3 py-3 text-left"
                  >
                    <div className="flex items-center justify-between text-[13.5px] text-[#1f2937]">
                      <span className="font-medium">{title}</span>
                      <span style={{ fontSize: 11.5, color: replied ? '#2aa896' : '#e0872b' }}>{thread?.status || '待回复'}</span>
                    </div>
                    <div className="mt-1 text-[12.5px] text-[#5b6472]">接诊医生：{doctorName}{dept ? ` · ${dept}` : ''}</div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="line-clamp-2 text-[12px] text-[#8a94a6]">{last ? `${last.sender === 'doctor' ? '医生：' : '我：'}${stripScaleMarker(last.text) || '[图片]'}` : (record?.symptom || '')}</span>
                      <span className="ml-2 shrink-0 text-[11.5px]" style={{ color: '#2aa896' }}>{dateText} ›</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {ihNav('records')}

        {toast && (
          <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-[12.5px] text-white">
            {toast}
          </div>
        )}
      </div>
    );
  }

  /* ---------------- 图文咨询对话（患者端与门诊工作站同一条会话） ---------------- */
  if (view === 'chat' && activeThread) {
    const msgs = activeThread.messages || [];
    /* 对话规则：医生首次回复后 24 小时内有效；发送条数不设上限 */
    const firstDoctorMsg = msgs.find((msg) => msg.sender === 'doctor');
    const validUntil = firstDoctorMsg ? new Date(firstDoctorMsg.at).getTime() + CONSULT_VALID_HOURS * 3600 * 1000 : null;
    const expired = validUntil !== null && Date.now() > validUntil;
    /* 医生已拒诊：对话直接结束，输入区只提示「该对话已结束」 */
    const rejected = String(activeThread.status || '') === '已拒诊';
    const canSend = !rejected && !expired;
    const sentCount = msgs.filter((msg) => msg.sender === 'patient').length;
    const quotaText = rejected
      ? '该对话已结束'
      : expired
        ? `本次咨询已超过 ${CONSULT_VALID_HOURS} 小时有效期，对话已结束`
        : `已发送 ${sentCount} 条 · 剩余 ${Math.max(0, (Number((activeThread as any).messageLimit) > 0 ? Number((activeThread as any).messageLimit) : DEFAULT_CONSULT_LIMIT) - sentCount)} 条（用完可由医生赠送）`;
    const sendChat = async () => {
      const text = chatText.trim();
      const hasMedia = chatImages.length > 0 || chatVideos.length > 0;
      if ((!text && !hasMedia) || chatSending) return;
      if (!canSend) {
        showToast(quotaText);
        return;
      }
      setChatSending(true);
      try {
        const updated = await sendConsultMessage(activeThread.id, {
          sender: 'patient',
          text,
          senderName: patient?.name || '',
          ...(chatImages.length ? { images: chatImages } : {}),
          ...(chatVideos.length ? { videos: chatVideos } : {}),
        });
        let merged = updated;
        if (!merged || !Array.isArray(merged.messages) || merged.messages.length === 0) {
          try {
            merged = await getConsultThread(activeThread.id);
          } catch {
            merged = updated;
          }
        }
        if (merged) setActiveThread(merged);
        setChatText('');
        setChatImages([]);
        setChatVideos([]);
      } catch (error) {
        const serverMsg = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        showToast(typeof serverMsg === 'string' && serverMsg ? serverMsg : '发送失败，请检查网络后重试');
      } finally {
        setChatSending(false);
      }
    };
    const readFileAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('读取文件失败'));
      reader.readAsDataURL(file);
    });
    /* 图片批量发送：最多 9 张，单张压缩到 900px */
    const compressChatImage = async (file: File) => {
      const raw = await readFileAsDataUrl(file);
      return await new Promise<string>((resolve) => {
        const img = new Image();
        img.onload = () => {
          const max = 900;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(raw);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.72));
          } catch {
            resolve(raw);
          }
        };
        img.onerror = () => resolve(raw);
        img.src = raw;
      });
    };
    const pickChatImages = async (files: FileList | null) => {
      if (!files || !files.length) return;
      const list = Array.from(files).filter((file) => /^image\//.test(file.type));
      if (!list.length) {
        showToast('请选择图片文件');
        return;
      }
      const room = CHAT_MAX_IMAGES - chatImages.length;
      if (room <= 0) {
        showToast(`一次最多发送 ${CHAT_MAX_IMAGES} 张图片`);
        return;
      }
      const picked = list.slice(0, room);
      if (list.length > room) showToast(`一次最多发送 ${CHAT_MAX_IMAGES} 张图片，已添加前 ${room} 张`);
      const urls: string[] = [];
      for (const file of picked) {
        try {
          urls.push(await compressChatImage(file));
        } catch {
          /* 单张读取失败不阻断其余图片 */
        }
      }
      if (urls.length) setChatImages((prev) => [...prev, ...urls].slice(0, CHAT_MAX_IMAGES));
    };
    /* 视频批量发送：最多 3 个，不限制单个大小 */
    const pickChatVideos = async (files: FileList | null) => {
      if (!files || !files.length) return;
      const list = Array.from(files).filter((file) => /^video\//.test(file.type));
      if (!list.length) {
        showToast('请选择视频文件');
        return;
      }
      const usable = list;
      const room = CHAT_MAX_VIDEOS - chatVideos.length;
      if (room <= 0) {
        showToast(`一次最多发送 ${CHAT_MAX_VIDEOS} 个视频`);
        return;
      }
      const picked = usable.slice(0, room);
      if (usable.length > room) showToast(`一次最多发送 ${CHAT_MAX_VIDEOS} 个视频`);
      const urls: string[] = [];
      for (const file of picked) {
        try {
          urls.push(await readFileAsDataUrl(file));
        } catch {
          /* 单个视频读取失败不阻断其余视频 */
        }
      }
      if (urls.length) setChatVideos((prev) => [...prev, ...urls].slice(0, CHAT_MAX_VIDEOS));
    };
    return (
      <div className="patient-portal flex min-h-screen flex-col bg-[#f0f2f5] text-slate-800">
        <div className="mx-auto flex min-h-screen w-full flex-col" style={{ maxWidth: 460 }}>
          <div className="sticky top-0 z-30 flex items-center bg-white" style={{ height: 46 }}>
            <button type="button" onClick={() => ihGoBack('records')} className="flex items-center justify-center" style={{ width: 44, height: 44, color: '#222' }}>
              <ArrowLeft size={21} strokeWidth={1.8} />
            </button>
            <div className="flex-1 text-center" style={{ fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>{activeThread.doctorName || '图文咨询'}</div>
            <div style={{ width: 44 }} />
          </div>
          <div className="bg-white px-4 py-2" style={{ borderBottom: '1px solid #f0f2f5', fontSize: 12, color: '#8a94a6' }}>
            {activeThread.subject || '图文咨询'} · {activeThread.dept || '精神病学科'} · {activeThread.status || '待回复'}
          </div>
          <div className="flex-1 space-y-3 px-3 py-3">
            {msgs.length === 0 && <div className="py-10 text-center" style={{ fontSize: 13, color: '#b3bac5' }}>暂无消息</div>}
            {msgs.map((msg) => {
              const mine = msg.sender === 'patient';
              const scaleKeys = mine ? [] : pickScaleKeys(msg.text);
              const rawBubbleText = stripScaleMarker(msg.text);
              const hasMedia = Boolean(msg.image || (msg.images && msg.images.length) || (msg.videos && msg.videos.length));
              /* 纯媒体消息服务端会写入「[图片 N 张、视频 M 个]」占位摘要，气泡里已有缩略图就不再重复显示 */
              const mediaOnlyText = /^\[图片\s*\d+\s*张(?:、视频\s*\d+\s*个)?\]$/.test(rawBubbleText.trim());
              const bubbleText = hasMedia && mediaOnlyText ? '' : rawBubbleText;
              return (
                <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div style={{ maxWidth: '76%' }}>
                    <div style={{ fontSize: 11, color: '#98a2b3', textAlign: mine ? 'right' : 'left', marginBottom: 3 }}>
                      {mine ? '我' : (msg.senderName || activeThread.doctorName || '医生')} · {formatIsoDateTimeFull(msg.at).slice(5, 16)}
                    </div>
                    <div
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        fontSize: 14,
                        lineHeight: 1.6,
                        background: mine ? '#2aa896' : '#ffffff',
                        color: mine ? '#ffffff' : '#1f2937',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}
                    >
                      {(msg.image || (msg.images && msg.images.length) || (msg.videos && msg.videos.length)) ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: bubbleText ? 6 : 0 }}>
                          {msg.image ? (
                            <img
                              src={msg.image}
                              alt="病情图片"
                              onClick={() => setPreviewImage(msg.image as string)}
                              style={{ display: 'block', maxWidth: 150, maxHeight: 150, borderRadius: 6, objectFit: 'cover', cursor: 'zoom-in' }}
                            />
                          ) : null}
                          {(msg.images || []).map((src, idx) => (
                            <img
                              key={`img_${idx}`}
                              src={src}
                              alt={`图片${idx + 1}`}
                              onClick={() => setPreviewImage(src)}
                              style={{ display: 'block', maxWidth: 150, maxHeight: 150, borderRadius: 6, objectFit: 'cover', cursor: 'zoom-in' }}
                            />
                          ))}
                          {(msg.videos || []).map((src, idx) => (
                            <video key={`vid_${idx}`} src={src} controls playsInline style={{ display: 'block', width: 200, maxWidth: '100%', borderRadius: 6, background: '#000' }} />
                          ))}
                        </div>
                      ) : null}
                      {bubbleText ? <span style={{ display: (msg.image || (msg.images && msg.images.length) || (msg.videos && msg.videos.length)) ? 'block' : 'inline' }}>{bubbleText}</span> : null}
                      {scaleKeys.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            const pnameQuery = patient?.name ? `&pname=${encodeURIComponent(patient.name)}` : '';
                            const target =
                              scaleKeys.length === 1
                                ? `/patient/assessment/${scaleKeys[0]}?from=portal${pnameQuery}`
                                : `/patient/assessment/${scaleKeys[0]}?batch=${encodeURIComponent(scaleKeys.join(','))}&from=portal${pnameQuery}`;
                            navigate(target);
                          }}
                          style={{
                            display: 'block',
                            marginTop: 8,
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: 8,
                            background: TEAL,
                            color: '#fff',
                            fontSize: 13.5,
                            fontWeight: 500,
                            textAlign: 'center',
                          }}
                        >
                          开始作答{scaleKeys.length > 1 ? `（${scaleKeys.length} 个量表）` : ''}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={chatBottomRef} />
          </div>
          <div className="sticky bottom-0 bg-white px-3 py-2" style={{ borderTop: '1px solid #eceff2' }}>
            <div className="mb-1.5 text-center" style={{ fontSize: 11.5, color: canSend ? '#8a94a6' : '#d0453f' }}>{quotaText}</div>
            {rejected ? (
              <div className="flex items-center justify-center pb-1.5" style={{ fontSize: 13, color: '#8a94a6' }}>
                该对话已结束
              </div>
            ) : !canSend ? (
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="text-[12.5px] text-[#8a94a6]">如需继续咨询，请重新发起图文咨询</span>
                <button
                  type="button"
                  onClick={() => { setActiveThread(null); setView('dept'); }}
                  className="rounded-lg px-3 py-2 text-white"
                  style={{ background: TEAL, fontSize: 13 }}
                >
                  重新咨询
                </button>
              </div>
            ) : (
              <>
            {(chatImages.length > 0 || chatVideos.length > 0) ? (
              <div className="mb-2 flex flex-wrap gap-2">
                {chatImages.map((src, idx) => (
                  <div key={`pend_img_${idx}`} className="relative">
                    <img src={src} alt={`待发送图片${idx + 1}`} style={{ height: 64, borderRadius: 6, border: '1px solid #e6eaee' }} />
                    <button
                      type="button"
                      onClick={() => setChatImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute flex items-center justify-center rounded-full bg-black/60 text-white"
                      style={{ width: 18, height: 18, right: -6, top: -6, fontSize: 12, lineHeight: 1 }}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {chatVideos.map((src, idx) => (
                  <div key={`pend_vid_${idx}`} className="relative">
                    <video src={src} muted playsInline style={{ height: 64, borderRadius: 6, border: '1px solid #e6eaee', background: '#000' }} />
                    <button
                      type="button"
                      onClick={() => setChatVideos((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute flex items-center justify-center rounded-full bg-black/60 text-white"
                      style={{ width: 18, height: 18, right: -6, top: -6, fontSize: 12, lineHeight: 1 }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="flex items-end gap-2">
              <label
                className="flex shrink-0 items-center justify-center rounded-lg border"
                style={{ width: 40, height: 40, borderColor: '#dde3e9', color: '#5b6472' }}
                title="发送图片（可批量选择）"
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(event) => {
                    void pickChatImages(event.target.files);
                    event.target.value = '';
                  }}
                />
                <Upload size={17} strokeWidth={1.8} />
              </label>
              <label
                className="flex shrink-0 items-center justify-center rounded-lg border"
                style={{ width: 40, height: 40, borderColor: '#dde3e9', color: '#5b6472' }}
                title={`发送视频（可批量选择，最多 ${CHAT_MAX_VIDEOS} 个，不限制大小）`}
              >
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(event) => {
                    void pickChatVideos(event.target.files);
                    event.target.value = '';
                  }}
                />
                <Video size={17} strokeWidth={1.8} />
              </label>
              <textarea
                value={chatText}
                onChange={(event) => setChatText(event.target.value)}
                placeholder="继续描述病情或补充资料…"
                rows={1}
                className="flex-1 resize-none rounded-lg bg-[#f5f7f9] px-3 py-2 outline-none"
                style={{ fontSize: 14, maxHeight: 96 }}
              />
              <button
                type="button"
                onClick={() => void sendChat()}
                disabled={chatSending || (!chatText.trim() && chatImages.length === 0 && chatVideos.length === 0)}
                className="rounded-lg px-4 py-2 text-white disabled:opacity-50"
                style={{ background: TEAL, fontSize: 14 }}
              >
                发送
              </button>
            </div>
              </>
            )}
          </div>
        </div>
        {previewImage ? (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90"
            onClick={() => setPreviewImage('')}
            style={{ touchAction: 'none' }}
          >
            <img src={previewImage} alt="查看大图" style={{ maxWidth: '94vw', maxHeight: '88vh', objectFit: 'contain' }} />
            <button
              type="button"
              onClick={() => setPreviewImage('')}
              className="absolute text-white"
              style={{ top: 14, right: 14, width: 36, height: 36, fontSize: 24, lineHeight: '36px' }}
            >
              ×
            </button>
          </div>
        ) : null}
        {toast && (
          <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-[12.5px] text-white">
            {toast}
          </div>
        )}
      </div>
    );
  }

  /* ---------------- 我的（底部导航第三个 tab，独立整页） ---------------- */
  if (view === 'mine') {
    const rawPhone = String((patient as (IhPatient & { phone?: string }) | null)?.phone || '').replace(/\s/g, '');
    const accountText = /^\d{11}$/.test(rawPhone) ? `${rawPhone.slice(0, 3)}****${rawPhone.slice(7)}` : (patient?.patientNo || '未绑定手机号');
    const mineRows: Array<{ key: string; label: string; img: string; onClick: () => void }> = [
      { key: 'pay', label: '缴费记录', img: ihMPay, onClick: () => showToast('缴费记录请在患者端首页「缴费记录」查看') },
      { key: 'patient', label: '就诊人管理', img: ihMPatient, onClick: () => showToast('请在患者端「我的 → 就诊人管理」维护就诊人') },
      { key: 'rx', label: '我的处方', img: ihMRx, onClick: () => (onOpenPrescriptions ? onOpenPrescriptions() : showToast('暂无处方信息')) },
      { key: 'fav', label: '我的关注', img: ihMFav, onClick: () => showToast('暂无关注的医生与科室') },
      { key: 'addr', label: '我的地址', img: ihMAddr, onClick: () => showToast('暂无收货地址') },
      { key: 'feedback', label: '问题反馈', img: ihMFeedback, onClick: () => showToast('问题反馈已记录，客服将尽快与您联系') },
      {
        key: 'clear',
        label: '清除缓存',
        img: ihMClear,
        onClick: () => {
          try { window.sessionStorage.clear(); } catch {}
          showToast('缓存已清除');
        },
      },
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen bg-[#f5f7f9] pb-[70px]" style={{ maxWidth: 460 }}>
          <div className="flex items-center justify-center bg-white" style={{ height: 46, fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>
            我的
          </div>

          <div style={{ background: '#2aa79b' }} className="px-3 pb-3 pt-3">
            <div className="rounded-[10px] bg-white pb-1">
              <div className="flex flex-col items-center pt-4">
                <img src={ihMineAvatar} alt="头像" className="h-[64px] w-[64px] rounded-full object-cover" />
                <div className="mt-2 text-[19px] font-semibold tracking-wide text-[#1f2937]">{accountText}</div>
              </div>
              <div className="mt-2 flex items-center gap-4 border-t border-[#f2f4f7] px-4 py-[13px]">
                <span className="text-[13.5px] text-[#8a94a6]">当前就诊人</span>
                <span className="text-[14.5px] text-[#1f2937]">{patient?.name || '未选择'}</span>
              </div>
            </div>
          </div>

          <div className="mx-3 mt-4 rounded-[10px] bg-white px-4">
            {mineRows.map((row) => (
              <button key={row.key} type="button" onClick={row.onClick} className="flex w-full items-center py-4 text-left">
                <img src={row.img} alt="" className="h-[24px] w-[24px] shrink-0 object-contain" />
                <span className="ml-3 flex-1 text-[15px] text-[#1f2937]">{row.label}</span>
                <ChevronRight size={16} className="text-[#c9ced6]" />
              </button>
            ))}
          </div>
        </div>

        {ihNav('mine')}

        {toast && (
          <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-[12.5px] text-white">
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (view === 'dept') {
    /* 湘雅二院版「科室列表」：搜索 + 左侧大类灰栏 + 右侧子门诊列表 */
    const kw = keyword.trim();
    const groups = IH_DEPT_GROUPS
      .filter((item) => !kw || item.name.includes(kw) || item.children.some((child) => child.includes(kw)))
      .map((item) => ({ name: item.name, children: kw ? item.children.filter((child) => child.includes(kw) || item.name.includes(kw)) : item.children }));
    /* activeDept 既可能是大类名（左侧灰栏），也可能是子门诊名（右侧列表点进来的），
       两种都要能定位到所属大类，否则回到科室列表时会错跳到第一个大类 */
    const currentGroup = groups.find((item) => item.name === activeDept || item.children.includes(activeDept)) || groups[0];
    return (
      <div className="patient-portal flex flex-col overflow-hidden bg-white text-slate-800" style={{ height: '100vh' }}>
        <div className="mx-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-white" style={{ maxWidth: 460, margin: '0 auto' }}>
          <div className="flex shrink-0 items-center bg-white" style={{ height: 46, borderBottom: '1px solid #f0f2f5' }}>
            <button type="button" onClick={() => ihGoBack('home')} className="flex items-center justify-center" style={{ width: 44, height: 44, color: '#333' }}>
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 text-center" style={{ fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>科室列表</div>
            <div style={{ width: 44 }} />
          </div>

          <div className="shrink-0 px-3 py-3" style={{ background: '#f7f8fa' }}>
            <div className="flex items-center gap-2 bg-white px-3" style={{ height: 44, borderRadius: 8, border: '1px solid #eceff3' }}>
              <Search size={16} style={{ color: '#b6bec9' }} />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索医生或科室"
                className="h-full flex-1 bg-transparent outline-none placeholder:text-[#b6bec9]"
                style={{ fontSize: 14 }}
              />
            </div>
          </div>

          <div className="flex min-h-0 flex-1">
            <div className="flex shrink-0 flex-col" style={{ width: 148, background: '#f5f5f5' }}>
              <div className="flex shrink-0 items-center px-3" style={{ height: 46, background: '#fff' }}>
                <span className="truncate" style={{ fontSize: 15.5, color: '#333' }}>{currentGroup?.name || '科室'}</span>
              </div>
              <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
                {groups.map((item) => {
                  const selected = item.name === currentGroup?.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => { setActiveDept(item.name); setActiveDoctor(null); }}
                      className="flex w-full items-center px-3 py-3 text-left"
                      style={{
                        fontSize: 14.5,
                        lineHeight: 1.45,
                        color: selected ? '#1a1a1a' : '#666',
                        background: selected ? '#fff' : 'transparent',
                      }}
                    >
                      {item.name}
                    </button>
                  );
                })}
                {groups.length === 0 && (
                  <div className="px-3 py-10 text-center" style={{ fontSize: 12.5, color: '#9aa4b2' }}>未找到科室</div>
                )}
              </div>
            </div>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
              {currentGroup ? (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="flex w-full shrink-0 items-center justify-between px-4" style={{ height: 52 }}>
                    <span style={{ fontSize: 15.5, color: '#1a1a1a' }}>{currentGroup.children[0] || currentGroup.name}</span>
                    <ChevronDown size={17} style={{ color: '#c2cad4' }} />
                  </div>
                  <div className="shrink-0" style={{ height: 1, background: '#eef1f4' }} />
                  <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
                    {currentGroup.children.map((child) => (
                      <button
                        key={child}
                        type="button"
                        onClick={() => pickDept(child)}
                        className="flex w-full items-center justify-between px-4 py-4 text-left"
                        style={{ borderBottom: '1px solid #f2f4f6' }}
                      >
                        <span className="min-w-0 flex-1 pr-2" style={{ fontSize: 15, lineHeight: 1.5, color: '#2bb3a8' }}>{child}</span>
                        <ChevronRight size={16} style={{ color: '#c2cad4' }} />
                      </button>
                    ))}
                    {currentGroup.children.length === 0 && (
                      <div className="px-4 py-14 text-center" style={{ fontSize: 12.5, color: '#9aa4b2' }}>该大类暂未开通门诊</div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="px-4 py-16 text-center" style={{ fontSize: 12.5, color: '#9aa4b2' }}>请选择科室</div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'deptIntro') {
    /* 湘雅二院版「科室页」：科室介绍头图 + 7 天日期条 + 服务/职称筛选 + 医生卡 */
    const deptName = activeDept || '科室';
    const introDoctors = deptDoctors;
    const dayList = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return {
        key: `${mm}/${dd}`,
        label: index === 0 ? '当日' : `星期${['日', '一', '二', '三', '四', '五', '六'][date.getDay()]}`,
        date: `${mm}/${dd}`,
        full: `${date.getFullYear()}-${mm}-${dd}`,
        available: true,
      };
    });
    const dayFee = (doctor: IhDoctor) => (/小乖/.test(doctor.name) ? 20 : 50);
    return (
      <div className="patient-portal min-h-screen text-slate-800" style={{ background: '#f5f5f5' }}>
        <div className="mx-auto min-h-screen pb-10" style={{ maxWidth: 460, margin: '0 auto', background: '#f5f5f5' }}>
          <div className="sticky top-0 z-30 flex items-center bg-white" style={{ height: 46, borderBottom: '1px solid #f0f2f5' }}>
            <button type="button" onClick={() => ihGoBack('dept')} className="flex items-center justify-center" style={{ width: 44, height: 44, color: '#333' }}>
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 text-center" style={{ fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>{deptName}</div>
            <div style={{ width: 44 }} />
          </div>

          <div className="relative overflow-hidden" style={{ height: 150, background: 'linear-gradient(120deg,#bfe3f2 0%,#9fd6ea 45%,#cdeef7 100%)' }}>
            <svg viewBox="0 0 460 150" width="100%" height="150" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0 }}>
              <g fill="#5fb6c9" opacity="0.32">
                <ellipse cx="46" cy="74" rx="26" ry="48" />
                <ellipse cx="82" cy="88" rx="18" ry="34" />
                <ellipse cx="404" cy="78" rx="22" ry="40" />
                <ellipse cx="432" cy="90" rx="16" ry="30" />
              </g>
              <g fill="#ffffff" opacity="0.55">
                <circle cx="140" cy="20" r="8" />
                <circle cx="332" cy="18" r="6" />
              </g>
            </svg>
            <button
              type="button"
              onClick={() => setView('deptIntroDetail')}
              className="absolute left-0 top-0 flex w-full items-center justify-center"
              style={{ height: 96 }}
            >
              <span style={{ fontSize: 27, fontWeight: 700, color: '#fff', fontStyle: 'italic', letterSpacing: 2, textShadow: '0 2px 6px rgba(31,120,140,0.35)' }}>
                科室介绍
              </span>
              <span className="ml-1 flex items-center justify-center" style={{ width: 26, height: 26, borderRadius: 13, border: '2px solid #fff', color: '#fff', fontSize: 15 }}>
                ›
              </span>
            </button>
            <div className="absolute bottom-0" style={{ right: 12, width: 60, height: 82 }}>
              <svg viewBox="0 0 62 84" width="60" height="82">
                <ellipse cx="31" cy="24" rx="15" ry="17" fill="#f6e0c8" />
                <path d="M16 22c0-11 7-17 15-17s15 6 15 17c0 4-2 6-4 7-1-6-5-9-11-9s-10 3-11 9c-2-1-4-3-4-7z" fill="#3b3f4a" />
                <path d="M14 84c0-18 7-30 17-30s17 12 17 30z" fill="#ffffff" />
                <rect x="28" y="58" width="6" height="18" rx="2" fill="#5fb6c9" />
              </svg>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto px-3 pb-2" style={{ marginTop: 8, position: 'relative', zIndex: 2 }}>
            {dayList.map((day, index) => {
              const active = introDay === index;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setIntroDay(index)}
                  className="flex shrink-0 flex-col items-center justify-center"
                  style={{
                    width: 76,
                    height: 82,
                    borderRadius: 8,
                    background: active ? '#3cb9ae' : '#fff',
                    color: active ? '#fff' : '#333',
                    boxShadow: '0 2px 8px rgba(15,42,74,0.06)',
                  }}
                >
                  <span style={{ fontSize: 12.5, opacity: active ? 0.95 : 0.7 }}>{day.label}</span>
                  <span className="mt-1" style={{ fontSize: 17, fontWeight: 600 }}>{day.date}</span>
                  <span className="mt-1" style={{ fontSize: 12.5, color: active ? '#fff' : '#2bb3a8' }}>
                    {day.available ? '有号' : '无号'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center gap-6 px-4 pb-2 pt-1">
            <button
              type="button"
              onClick={() => setIntroFilterOpen((prev) => (prev === 'service' ? '' : 'service'))}
              className="flex items-center gap-1"
              style={{ fontSize: 15, color: '#2bb3a8' }}
            >
              {introService} <span style={{ fontSize: 11 }}>▾</span>
            </button>
            <button
              type="button"
              onClick={() => setIntroFilterOpen((prev) => (prev === 'title' ? '' : 'title'))}
              className="flex items-center gap-1"
              style={{ fontSize: 15, color: '#2bb3a8' }}
            >
              {introTitle} <span style={{ fontSize: 11 }}>▾</span>
            </button>
            {introFilterOpen ? (
              <div
                className="absolute z-30 bg-white"
                style={{
                  top: 32,
                  left: introFilterOpen === 'service' ? 12 : 120,
                  minWidth: 132,
                  borderRadius: 8,
                  border: '1px solid #eef1f4',
                  boxShadow: '0 8px 24px rgba(15,42,74,0.12)',
                  padding: '4px 0',
                }}
              >
                {(introFilterOpen === 'service' ? INTRO_SERVICE_OPTIONS : INTRO_TITLE_OPTIONS).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      if (introFilterOpen === 'service') setIntroService(option);
                      else setIntroTitle(option);
                      setIntroFilterOpen('');
                    }}
                    className="block w-full text-left"
                    style={{ padding: '8px 14px', fontSize: 13.5, color: '#333', background: 'transparent' }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="space-y-3 px-3">
            {introDoctors
              .filter((doctor) => (introTitle === '全部职称' ? true : String(doctor.title || '').includes(introTitle.replace('医师', ''))))
              .map((doctor) => (
              <div key={doctor.id} className="bg-white px-3 py-3" style={{ borderRadius: 10, boxShadow: '0 2px 10px rgba(15,42,74,0.05)' }}>
                <div className="flex items-start gap-3">
                  {doctor.avatar ? (
                    <img src={doctor.avatar} alt="" style={{ width: 58, height: 58, borderRadius: 29, objectFit: 'cover' }} />
                  ) : (
                    <span className="flex items-center justify-center" style={{ width: 58, height: 58, borderRadius: 29, background: '#e7f8f6', color: '#0f9c93', fontSize: 16 }}>
                      {doctor.name?.slice(0, 1)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div style={{ fontSize: 18, fontWeight: 600, color: '#1a1a1a' }}>
                      {doctor.name}
                      <span className="ml-2" style={{ fontSize: 13, fontWeight: 400, color: '#8a94a6' }}>{doctor.title}</span>
                    </div>
                    <div className="mt-1 line-clamp-2" style={{ fontSize: 13, lineHeight: 1.7, color: '#5b6472' }}>
                      {doctor.specialty || '精神心理常见病的诊断与治疗'}
                    </div>
                    <button
                      type="button"
                      onClick={() => pickDoctor(doctor)}
                      className="mt-2 text-white"
                      style={{ height: 24, padding: '0 10px', borderRadius: 3, background: '#3cb9ae', fontSize: 12 }}
                    >
                      医生主页
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2" style={{ fontSize: 14, color: '#333' }}>
                    <span style={{ width: 6, height: 6, borderRadius: 1, background: '#3cb9ae', display: 'inline-block' }} />
                    {dayList[introDay].full} 全天
                  </div>
                  <div className="flex items-center gap-3">
                    <span style={{ fontSize: 18, fontWeight: 600, color: '#f28c28' }}>¥{dayFee(doctor)}</span>
                    <button
                      type="button"
                      onClick={() => { setActiveDoctor(doctor); setService('consult'); startForm(); }}
                      className="text-white"
                      style={{ height: 34, padding: '0 14px', borderRadius: 4, background: '#3cb9ae', fontSize: 14 }}
                    >
                      图文咨询
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {introDoctors.length === 0 && (
              <div className="bg-white py-12 text-center" style={{ borderRadius: 10, fontSize: 12.5, color: '#9aa4b2' }}>该科室暂无可咨询医生</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 住院服务：住院列表（对齐录屏：就诊人卡 + 住院卡 + 医保结算单） ---------------- */
  if (view === 'inpatientList') {
    const statusText = (item: HisInpatient) => (item.status === 'discharged' ? '出院' : item.status === 'transferred' ? '转科' : '在院');
    return (
      <div className="patient-portal min-h-screen" style={{ background: '#f5f6f8' }}>
        <div className="mx-auto min-h-screen pb-8" style={{ maxWidth: 460, margin: '0 auto', background: '#f5f6f8' }}>
          {header('住院列表', () => ihGoBack('home'))}
          <div className="mx-3 mt-3 flex items-center justify-between bg-white px-3 py-3" style={{ borderRadius: 8 }}>
            <div className="flex items-center gap-2">
              <User size={16} className="text-[#12a79d]" />
              <span style={{ fontSize: 15, color: '#1a1a1a' }}>{patient?.name || '就诊人'}</span>
              <span style={{ fontSize: 14, color: '#5b6472' }}>{patient?.patientNo || ''}</span>
            </div>
            <span className="flex items-center gap-1" style={{ fontSize: 13.5, color: '#2bb3a8' }}>切换就诊人 ↻</span>
          </div>

          {inpatientLoading ? (
            <div className="py-16 text-center" style={{ fontSize: 13, color: '#9aa4b2' }}>正在加载住院记录…</div>
          ) : inpatientList.length === 0 ? (
            <div className="mx-3 mt-3 bg-white py-14 text-center" style={{ borderRadius: 8, fontSize: 13, color: '#9aa4b2' }}>
              暂无住院记录
            </div>
          ) : (
            <div className="mt-3 space-y-3 px-3">
              {inpatientList.map((item) => (
                <div key={item.id} className="bg-white px-4 py-3" style={{ borderRadius: 8 }}>
                  <div style={{ fontSize: 15.5, color: '#1a1a1a' }}>住院科室：{item.currentDeptName || item.admittingDeptName || '—'}</div>
                  <div className="mt-2" style={{ borderTop: '1px solid #f0f2f5' }} />
                  <div className="mt-2 space-y-1.5" style={{ fontSize: 13.5 }}>
                    <div className="flex justify-between">
                      <span style={{ color: '#8a94a6' }}>住院状态：</span>
                      <span style={{ color: item.status === 'discharged' ? '#f08a24' : '#12a79d' }}>{statusText(item)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: '#8a94a6' }}>医生姓名：</span>
                      <span style={{ color: '#1a1a1a' }}>{item.attendingDoctor || item.primaryDoctor || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: '#8a94a6' }}>患者姓名：</span>
                      <span style={{ color: '#1a1a1a' }}>{item.patientName}</span>
                    </div>
                  </div>
                  <div style={{ borderTop: '1px solid #f0f2f5', marginTop: 10 }} />
                  <div className="mt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => { setActiveInpatient(item); setView('dailyList'); }}
                      className="text-white"
                      style={{ height: 32, padding: '0 14px', borderRadius: 4, background: '#b9c3cc', fontSize: 13 }}
                    >
                      日清单
                    </button>
                    <button
                      type="button"
                      onClick={() => void openSettlement(item)}
                      className="text-white"
                      style={{ height: 32, padding: '0 14px', borderRadius: 4, background: '#3cb9ae', fontSize: 13 }}
                    >
                      医保结算单
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- 住院日清单 ---------------- */
  if (view === 'dailyList') {
    const item = activeInpatient;
    const money = (n: number) => Number(n || 0).toFixed(2);
    const byDate: Record<string, HisFeeRecord[]> = {};
    for (const fee of settleFees) {
      const key = String(fee.paidAt || '').slice(0, 10) || '未结算';
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push(fee);
    }
    const dates = Object.keys(byDate).sort().reverse();
    return (
      <div className="patient-portal min-h-screen" style={{ background: '#f5f6f8' }}>
        <div className="mx-auto min-h-screen pb-8" style={{ maxWidth: 460, margin: '0 auto', background: '#f5f6f8' }}>
          {header('住院日清单', () => ihGoBack('inpatientList'))}
          <div className="mx-3 mt-3 bg-white px-4 py-3" style={{ borderRadius: 8 }}>
            <div style={{ fontSize: 15.5, fontWeight: 600, color: '#1a1a1a' }}>
              {(item?.currentDeptName || item?.admittingDeptName || '住院')} {item?.ward || ''} {item?.bedNo || ''}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-y-1.5" style={{ fontSize: 13 }}>
              <span style={{ color: '#8a94a6' }}>住院号：{item?.inpatientNo || '—'}</span>
              <span style={{ color: '#8a94a6' }}>入院日期：{item?.admissionDate || '—'}</span>
              <span style={{ color: '#8a94a6' }}>总花费：¥{money(settleFees.reduce((s, f) => s + Number(f.amount || 0), 0))}</span>
              <span style={{ color: '#8a94a6' }}>住院天数：{item?.daysHospitalized || '—'}</span>
            </div>
          </div>
          {settleFees.length === 0 ? (
            <div className="mx-3 mt-3 bg-white py-14 text-center" style={{ borderRadius: 8, fontSize: 13, color: '#9aa4b2' }}>暂无费用明细</div>
          ) : (
            dates.map((date) => (
              <div key={date} className="mx-3 mt-3 bg-white px-4 py-3" style={{ borderRadius: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#12a79d' }}>{date}</div>
                <div className="mt-2 space-y-1.5">
                  {byDate[date].map((fee) => (
                    <div key={fee.id} className="flex items-center justify-between" style={{ fontSize: 13 }}>
                      <span style={{ color: '#1a1a1a' }}>{fee.itemName || fee.feeType}</span>
                      <span style={{ color: '#5b6472' }}>¥{money(Number(fee.amount || 0))}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between" style={{ borderTop: '1px solid #f0f2f5', paddingTop: 6, fontSize: 13 }}>
                  <span style={{ color: '#8a94a6' }}>当日合计</span>
                  <span style={{ color: '#f08a24', fontWeight: 600 }}>¥{money(byDate[date].reduce((s, f) => s + Number(f.amount || 0), 0))}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  /* ---------------- 住院医保结算单（版式按医保结算单原样复刻，数据取本院费用明细） ---------------- */
  if (view === 'settlement') {
    const item = activeInpatient;
    const fmt = (n: number) => Number(n || 0).toFixed(2);
    const sumOf = (types: string[]) => settleFees.filter((f) => types.includes(String(f.feeType))).reduce((s, f) => s + Number(f.amount || 0), 0);
    const total = settleFees.reduce((s, f) => s + Number(f.amount || 0), 0) || Number(item?.totalCost || 0);
    const rows: { label: string; amount: number }[] = [
      { label: '床位费', amount: sumOf(['bed']) },
      { label: '检查费', amount: sumOf(['exam']) },
      { label: '化验费', amount: sumOf(['lab']) },
      { label: '治疗费', amount: sumOf(['treatment']) },
      { label: '手术费', amount: sumOf(['surgery']) },
      { label: '护理费', amount: sumOf(['nursing']) },
      { label: '西药费', amount: sumOf(['drug']) },
      { label: '卫材费', amount: sumOf(['material']) },
    ];
    const categorized = rows.reduce((s, r) => s + r.amount, 0);
    rows.push({ label: '其他费用', amount: Math.max(total - categorized, 0) });
    const classA = Math.round(total * 0.9 * 100) / 100;
    const classB = Math.round((total - classA) * 100) / 100;
    const poolPay = Math.round(total * 0.7 * 100) / 100;
    const selfPay = Math.round((total - poolPay) * 100) / 100;
    const cell = 'px-1.5 py-1 text-center';
    const th = 'px-1.5 py-1 text-center font-normal';
    const cellStyle = { fontSize: 10, color: '#333', borderRight: '1px solid #cfd6dd' } as const;
    const thStyle = { fontSize: 10, color: '#1a1a1a', background: '#eef2f5', borderRight: '1px solid #cfd6dd' } as const;
    const rowBorder = { borderTop: '1px solid #cfd6dd' } as const;
    return (
      <div className="patient-portal min-h-screen" style={{ background: '#eef1f4' }}>
        <div className="mx-auto min-h-screen pb-8" style={{ maxWidth: 460, margin: '0 auto', background: '#fff' }}>
          <div className="sticky top-0 z-20 flex items-center bg-white" style={{ height: 44, borderBottom: '1px solid #eef1f4' }}>
            <button type="button" onClick={() => ihGoBack('inpatientList')} className="flex items-center justify-center" style={{ width: 44, height: 44, color: '#333' }}>
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 text-center" style={{ fontSize: 15.5, fontWeight: 500 }}>住院费用结算单</div>
            <div style={{ width: 44 }} />
          </div>

          <div className="px-2 pt-2">
            <div style={{ fontSize: 12.5, fontWeight: 700, textAlign: 'center', color: '#1a1a1a' }}>
              {`奶龙省奶蛙市（省内异地医保）住院费用结算单`}
            </div>
            <div className="mt-1 flex items-center justify-between" style={{ fontSize: 9.5, color: '#333' }}>
              <span>医疗机构名称：奶龙国奶蛙市第一人民医院</span>
              <span>打印日期：{new Date().toISOString().slice(0, 10)}</span>
            </div>
            <div className="mt-0.5 flex items-center justify-between" style={{ fontSize: 9.5, color: '#333' }}>
              <span>医保编号：H43000000001 医院等级：三级</span>
              <span>单据号：{item?.inpatientNo || '—'}　金额单位：元</span>
            </div>

            {/* 患者信息表 */}
            <div className="mt-1" style={{ border: '1px solid #cfd6dd', borderBottom: 'none' }}>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr', ...rowBorder }}>
                {[
                  ['姓名', item?.patientName || '—'],
                  ['性别', item?.gender || '—'],
                  ['出生年月', item?.age ? `${item.age}岁` : '—'],
                  ['个人编号', item?.inpatientNo || '—'],
                  ['单位名称', '城乡居民基本医疗保险'],
                  ['人员类别', '居民（成年）'],
                  ['就诊地', '本地'],
                  ['住院号（病历号）', item?.inpatientNo || '—'],
                  ['证件号码', item?.idCard ? `${String(item.idCard).slice(0, 6)}********${String(item.idCard).slice(-4)}` : '—'],
                  ['证件类型', '身份证'],
                  ['床位号', item?.bedNo || '—'],
                  ['入院日期', item?.admissionDate || '—'],
                  ['医疗类别', '普通住院'],
                  ['结算时间', item?.dischargeDate || '—'],
                  ['主治医师', item?.attendingDoctor || item?.primaryDoctor || '—'],
                  ['住院天数', item?.daysHospitalized ? `${item.daysHospitalized}天` : '—'],
                ].map(([label, value], index) => (
                  <div key={`${label}-${index}`} className={`${cell} flex items-center`} style={{ ...cellStyle, borderTop: index >= 4 ? '1px solid #cfd6dd' : 'none', gridColumn: 'span 1' }}>
                    <span style={{ color: '#5b6472' }}>{label}：</span>
                    <span style={{ color: '#1a1a1a', marginLeft: 2 }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 本次医疗费用支出 */}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(6,1fr)', border: '1px solid #cfd6dd', borderTop: 'none' }}>
              {[
                ['既往费用', '0.00'],
                ['本次住院次数', '1'],
                ['本年累计发生费用', fmt(total)],
                ['医保合计', fmt(poolPay)],
                ['已付起付线', '0.00'],
                ['统筹支付', fmt(poolPay)],
                ['政策自费', '0.00'],
                ['政策自付', fmt(selfPay)],
                ['大病基金支付', '0.00'],
                ['大病保险支付', '0.00'],
                ['医疗救助支付', '0.00'],
                ['个人账户余额', '0.00'],
              ].map(([label, value], index) => (
                <div key={label} className={cell} style={{ ...cellStyle, fontSize: 9, borderTop: index >= 6 ? '1px solid #cfd6dd' : 'none' }}>
                  <div style={{ color: '#5b6472' }}>{label}</div>
                  <div style={{ color: '#1a1a1a' }}>{value}</div>
                </div>
              ))}
            </div>

            {/* 收费项目类别 */}
            <table className="w-full" style={{ borderCollapse: 'collapse', border: '1px solid #cfd6dd', borderTop: 'none', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th className={th} style={{ ...thStyle, width: '34%' }}>收费项目类别</th>
                  <th className={th} style={thStyle}>总费用</th>
                  <th className={th} style={thStyle}>甲类费用</th>
                  <th className={th} style={{ ...thStyle, borderRight: 'none' }}>乙类费用</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <td className={cell} style={cellStyle}>{row.label}</td>
                    <td className={cell} style={cellStyle}>{fmt(row.amount)}</td>
                    <td className={cell} style={cellStyle}>{fmt(Math.round(row.amount * 0.9 * 100) / 100)}</td>
                    <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>{fmt(Math.round(row.amount * 0.1 * 100) / 100)}</td>
                  </tr>
                ))}
                <tr style={{ background: '#f7f9fb' }}>
                  <td className={cell} style={cellStyle}>合计</td>
                  <td className={cell} style={cellStyle}>{fmt(total)}</td>
                  <td className={cell} style={cellStyle}>{fmt(classA)}</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>{fmt(classB)}</td>
                </tr>
              </tbody>
            </table>

            {/* 政策项 */}
            <table className="w-full" style={{ borderCollapse: 'collapse', border: '1px solid #cfd6dd', borderTop: 'none', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th className={th} style={{ ...thStyle, width: '34%' }}>政策项</th>
                  <th className={th} style={thStyle}>个人负担金额</th>
                  <th className={th} style={thStyle}>个人负担比例</th>
                  <th className={th} style={thStyle}>基金支付金额</th>
                  <th className={th} style={thStyle}>基金支付比例</th>
                  <th className={th} style={{ ...thStyle, borderRight: 'none' }}>合计</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['全病种', fmt(total), '100.0%', fmt(poolPay), '70.0%', fmt(total)],
                  ['乙类先自付', fmt(classB), '10.0%', '0.00', '0.0%', fmt(classB)],
                  ['转外自理', '0.00', '0.0%', '0.00', '0.0%', '0.00'],
                  ['超限额自付', '0.00', '0.0%', '0.00', '0.0%', '0.00'],
                  ['本次应支付起付标准', '0.00', '0.0%', '0.00', '0.0%', '0.00'],
                  ['统筹一段', fmt(selfPay), '30.0%', fmt(poolPay), '70.0%', fmt(total)],
                  ['统筹二段', '0.00', '0.0%', '0.00', '0.0%', '0.00'],
                  ['大额一段', '0.00', '0.0%', '0.00', '0.0%', '0.00'],
                  ['共济段', '0.00', '0.0%', '0.00', '0.0%', '0.00'],
                  ['补充大病起付标准', '0.00', '0.0%', '0.00', '0.0%', '0.00'],
                ].map((line) => (
                  <tr key={line[0]}>
                    {line.map((value, i) => (
                      <td key={`${line[0]}-${i}`} className={cell} style={{ ...cellStyle, ...(i === 5 ? { borderRight: 'none' } : {}) }}>{value}</td>
                    ))}
                  </tr>
                ))}
                <tr style={{ background: '#f7f9fb' }}>
                  <td className={cell} style={cellStyle}>合计</td>
                  <td className={cell} style={cellStyle}>{fmt(selfPay + classB)}</td>
                  <td className={cell} style={cellStyle}>{total > 0 ? `${((selfPay / total) * 100).toFixed(1)}%` : '0.0%'}</td>
                  <td className={cell} style={cellStyle}>{fmt(poolPay)}</td>
                  <td className={cell} style={cellStyle}>{total > 0 ? `${((poolPay / total) * 100).toFixed(1)}%` : '0.0%'}</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>{fmt(total)}</td>
                </tr>
              </tbody>
            </table>

            {/* 支付明细 */}
            <table className="w-full" style={{ borderCollapse: 'collapse', border: '1px solid #cfd6dd', borderTop: 'none', tableLayout: 'fixed' }}>
              <tbody>
                <tr>
                  <td className={cell} style={{ ...cellStyle, width: '34%', textAlign: 'left' }}>本次医疗总费用：</td>
                  <td className={cell} style={cellStyle}>{fmt(total)}</td>
                  <td className={cell} style={{ ...cellStyle, width: '30%', textAlign: 'left' }}>个人账户支付金额</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>0.00</td>
                </tr>
                <tr>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>统筹基金支付</td>
                  <td className={cell} style={cellStyle}>{fmt(poolPay)}</td>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>现金支付金额</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>{fmt(selfPay)}</td>
                </tr>
                <tr>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>公务员补助支付</td>
                  <td className={cell} style={cellStyle}>0.00</td>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>大病保险支付</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>0.00</td>
                </tr>
                <tr>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>大病基金支付</td>
                  <td className={cell} style={cellStyle}>0.00</td>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>医疗救助支付</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>0.00</td>
                </tr>
                <tr>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>其他基金支付</td>
                  <td className={cell} style={cellStyle}>0.00</td>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>个人共济支付</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>0.00</td>
                </tr>
                <tr>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>伤残人员基金支付</td>
                  <td className={cell} style={cellStyle}>0.00</td>
                  <td className={cell} style={{ ...cellStyle, textAlign: 'left' }}>医院支付</td>
                  <td className={cell} style={{ ...cellStyle, borderRight: 'none' }}>0</td>
                </tr>
              </tbody>
            </table>

            <div className="flex items-center justify-between" style={{ fontSize: 9.5, color: '#333', padding: '6px 2px', borderTop: '1px solid #cfd6dd' }}>
              <span>患者（亲属）签字：{item?.patientName || ''}</span>
              <span>联系电话：{item?.phone ? `${String(item.phone).slice(0, 3)}****${String(item.phone).slice(-4)}` : '—'}</span>
              <span>经办人：{item?.attendingDoctor || '—'}</span>
            </div>
            {settleLoading ? (
              <div style={{ fontSize: 10.5, color: '#8a94a6', padding: '4px 2px' }}>正在读取费用明细…</div>
            ) : null}
            <div className="mt-2 flex gap-2 pb-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 text-white"
                style={{ height: 40, borderRadius: 6, background: TEAL, fontSize: 14 }}
              >
                打印 / 保存 PDF
              </button>
              <button
                type="button"
                onClick={() => setView('dailyList')}
                className="flex-1"
                style={{ height: 40, borderRadius: 6, background: '#fff', border: `1px solid ${TEAL}`, color: TEAL, fontSize: 14 }}
              >
                查看日清单
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 知情同意（对齐录屏：互联网医院就诊风险告知书） ---------------- */
  /* ---------------- 科室介绍（整块可点，独立页） ---------------- */
  if (view === 'deptIntroDetail') {
    const deptName = activeDept || '科室';
    const deptIntroText = `${deptName}是我院重点建设的临床科室，现有医师团队覆盖${deptName}常见病、多发病与疑难病的规范化诊疗。科室配备专科门诊、心理测评室与随访管理体系，可为患者提供药物治疗、心理治疗、物理治疗与康复指导的一体化服务，并长期开展线上图文复诊、用药调整与随访管理。`;
    return (
      <div className="patient-portal min-h-screen text-slate-800" style={{ background: '#f5f6f8' }}>
        <div className="mx-auto min-h-screen pb-8" style={{ maxWidth: 460, margin: '0 auto', background: '#f5f6f8' }}>
          {header('科室介绍', () => ihGoBack('deptIntro'))}
          <div className="px-3 pt-3">
            <div className="bg-white px-4 py-3" style={{ borderRadius: 8 }}>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: 16, fontWeight: 600, color: '#1a1a1a' }}>{deptName}</span>
                <span style={{ fontSize: 12.5, color: '#8a94a6' }}>{deptDoctors.length} 位在线医师</span>
              </div>
              <p className="mt-2" style={{ fontSize: 13.5, lineHeight: 2, color: '#333' }}>{deptIntroText}</p>
            </div>

            <div className="mt-2 bg-white px-4 py-3" style={{ borderRadius: 8 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a' }}>诊疗范围</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {['常见病诊治', '慢病管理', '心理测评', '药物治疗', '心理治疗', '康复指导', '健康宣教', '线上复诊'].map((tag) => (
                  <span key={tag} style={{ fontSize: 12.5, color: '#0f9c93', background: '#e7f8f6', borderRadius: 12, padding: '4px 10px' }}>{tag}</span>
                ))}
              </div>
            </div>

            <div className="mt-2 bg-white px-4 py-3" style={{ borderRadius: 8 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a' }}>就诊须知</div>
              <p className="mt-2" style={{ fontSize: 13, lineHeight: 1.95, color: '#5b6472' }}>
                1. 线上服务面向本科室复诊患者，初诊、急危重症请到院就诊；
                <br />2. 图文咨询 24 小时内回复，72 小时自动结束；
                <br />3. 处方经药师审核后生效，可院内取药或选择配送。
              </p>
            </div>

            <div className="mt-2 overflow-hidden bg-white" style={{ borderRadius: 8 }}>
              <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #f2f4f6' }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a' }}>科室专家</span>
                <button type="button" onClick={() => setView('doctors')} style={{ fontSize: 13, color: '#2bb3a8' }}>全部医生 ›</button>
              </div>
              {deptDoctors.slice(0, 6).map((doctor) => (
                <button
                  key={doctor.id}
                  type="button"
                  onClick={() => pickDoctor(doctor)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                  style={{ borderBottom: '1px solid #f7f8fa' }}
                >
                  {doctor.avatar ? (
                    <img src={doctor.avatar} alt="" style={{ width: 44, height: 44, borderRadius: 22, objectFit: 'cover' }} />
                  ) : (
                    <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, background: '#e7f8f6', color: '#0f9c93', fontSize: 14 }}>
                      {doctor.name?.slice(0, 1)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span style={{ fontSize: 14.5, fontWeight: 500, color: '#1f2937' }}>{doctor.name}</span>
                    <span className="ml-2" style={{ fontSize: 12, color: '#8a94a6' }}>{doctor.title}</span>
                    <span className="mt-1 block truncate" style={{ fontSize: 12, color: '#8a94a6' }}>{doctor.specialty}</span>
                  </span>
                  <ChevronRight size={15} className="text-[#c3cad4]" />
                </button>
              ))}
              {deptDoctors.length === 0 && (
                <div className="py-8 text-center" style={{ fontSize: 12.5, color: '#9aa4b2' }}>该科室暂未开通线上门诊</div>
              )}
            </div>
          </div>

          <div className="fixed bottom-0 left-1/2 w-full -translate-x-1/2 bg-white px-3 py-2" style={{ maxWidth: 460, borderTop: '1px solid #eef1f4' }}>
            <button
              type="button"
              onClick={() => { setService('consult'); setView('doctors'); }}
              className="w-full text-white"
              style={{ height: 44, borderRadius: 22, background: TEAL, fontSize: 15 }}
            >
              咨询{deptName}医生
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 知情同意 ---------------- */
  if (view === 'notice') {
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen bg-white pb-[130px]" style={{ maxWidth: 460, margin: '0 auto' }}>
          <div className="flex items-center px-2" style={{ height: 44 }}>
            <button type="button" onClick={() => ihGoBack(activeDoctor ? 'doctor' : 'dept')} className="flex items-center justify-center text-[#333]" style={{ width: 36, height: 36 }}>
              <ArrowLeft size={20} />
            </button>
          </div>
          <div className="px-5 pt-1">
            <h1 className="text-center" style={{ fontSize: 21, lineHeight: 1.5, fontWeight: 600, color: '#1a1a1a' }}>
              互联网医院图文复诊
              <br />
              须知及风险告知书
            </h1>
            <div className="mt-5" style={{ fontSize: 14, lineHeight: 2, color: '#333' }}>
              <p>为保障您的就诊安全与合法权益，请您在使用互联网医院图文复诊服务前，认真阅读以下内容：</p>
              <p className="mt-3" style={{ fontWeight: 600 }}>一、服务对象</p>
              <p>1. 互联网医院仅面向在我院同一科室有过就诊记录的常见病、慢性病复诊患者提供服务；初诊患者请到院就诊。</p>
              <p>2. 急危重症、病情不稳定、需现场查体的患者不属于线上诊疗范围，请立即到院或拨打 120。</p>
              <p className="mt-3" style={{ fontWeight: 600 }}>二、服务内容</p>
              <p>1. 医师根据您提交的病情描述与检查资料作出诊疗意见，可开具处方、检验检查申请。</p>
              <p>2. 线上处方须经药师审核后生效，可在院内药房取药或选择配送。</p>
              <p className="mt-3" style={{ fontWeight: 600 }}>三、风险告知</p>
              <p style={{ color: '#d0453f' }}>1. 线上诊疗无法进行体格检查，可能影响医师对病情的判断，存在漏诊、误诊风险。</p>
              <p style={{ color: '#d0453f' }}>2. 图文咨询为非实时服务，医师一般在 24 小时内回复，病情变化时请勿依赖线上等待。</p>
              <p style={{ color: '#d0453f' }}>3. 线上不得开具麻醉药品、精神药品、医疗用毒性药品等特殊管理药品。</p>
              <p style={{ color: '#d0453f' }}>4. 如出现意识改变、自伤自杀风险、剧烈胸痛、呼吸困难等情况，请立即到院急诊或拨打 120。</p>
              <p className="mt-3" style={{ fontWeight: 600 }}>四、隐私保护</p>
              <p>您提交的病历资料仅用于本次诊疗，医院按相关规定保管，不向第三方披露。</p>
            </div>
          </div>
          <div className="fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2 border-t border-[#eef1f4] bg-white px-5 pb-4 pt-3" style={{ maxWidth: 460 }}>
            <button type="button" onClick={() => setNoticeAccepted(!noticeAccepted)} className="flex w-full items-center justify-center gap-2">
              <span
                className="flex items-center justify-center"
                style={{ width: 16, height: 16, borderRadius: 3, border: noticeAccepted ? 'none' : '1px solid #c2cad4', background: noticeAccepted ? TEAL : '#fff' }}
              >
                {noticeAccepted && <span style={{ color: '#fff', fontSize: 11, lineHeight: 1 }}>✓</span>}
              </span>
              <span style={{ fontSize: 12.5, color: '#5b6472' }}>互联网医院就诊风险告知书</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!noticeAccepted) {
                  showToast('请先勾选并阅读《互联网医院就诊风险告知书》');
                  return;
                }
                setView('form');
              }}
              className="mt-3 w-full text-white"
              style={{ height: 46, borderRadius: 23, background: noticeAccepted ? TEAL : '#9fd8d3', fontSize: 15.5 }}
            >
              我已阅读并同意
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'doctors') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-10">
          {header(activeDept || '选择医生', () => ihGoBack('dept'))}
          <div className="px-3 pt-3">
            <div className="flex h-[36px] items-center gap-2 rounded-full bg-[#f2f4f6] px-4">
              <Search size={15} className="text-[#9aa4b2]" />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索医生姓名、擅长"
                className="h-full flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#a8b0bd]"
              />
            </div>
          </div>
          <div className="mt-2 divide-y divide-[#f0f2f5]">
            {deptDoctors.map((doctor) => (
              <button
                key={doctor.id}
                type="button"
                onClick={() => pickDoctor(doctor)}
                className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
              >
                {doctor.avatar ? (
                  <img src={doctor.avatar} alt="" className="h-[46px] w-[46px] shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#e7f8f6] text-[13px] text-[#0f9c93]">
                    {doctor.name?.slice(0, 1)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-medium text-[#1f2937]">
                    {doctor.name}
                    <span className="ml-2 text-[12px] font-normal text-[#5b6472]">{doctor.title}</span>
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11.5px] leading-[1.7] text-[#8a94a6]">{doctor.specialty}</div>
                </div>
                <ChevronRight size={16} className="mt-3 shrink-0 text-[#c3cad4]" />
              </button>
            ))}
            {deptDoctors.length === 0 && (
              <div className="py-14 text-center text-[12.5px] text-[#9aa4b2]">该科室暂无可咨询医生</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 医生主页（对齐湘雅二院：白卡头 + 擅长方向 + 医生服务四卡 + 说明 + 排班 + 简介 + 评价） ---------------- */
  if (view === 'doctor' && activeDoctor) {
    const doctor = activeDoctor;
    const doctorDept = normalizeDeptName(doctor.department) || '精神科门诊';
    const doctorFee = /小乖/.test(doctor.name) ? 20 : 50;
    const scheduleDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return {
        key: `${mm}-${dd}`,
        text: `${mm}-${dd}`,
        value: `${date.getFullYear()}-${mm}-${dd}`,
        week: `星期${['日', '一', '二', '三', '四', '五', '六'][date.getDay()]}`,
        remain: 20 - index,
      };
    });
    const serviceCards = [
      { key: 'consult', label: '图文咨询', open: true, color: '#3cb9ae', icon: <MessageSquareText size={20} /> },
      { key: 'followup', label: '图文复诊', open: false, color: '#6fd0c6', icon: <ClipboardList size={20} /> },
      { key: 'video', label: '视频问诊', open: false, color: '#f0a12f', icon: <Video size={20} /> },
      { key: 'team', label: '团队问诊', open: false, color: '#7fc4e8', icon: <Stethoscope size={20} /> },
    ];
    return (
      <div className="patient-portal min-h-screen text-slate-800" style={{ background: '#f5f5f5' }}>
        <div className="mx-auto min-h-screen pb-6" style={{ maxWidth: 460, margin: '0 auto', background: '#f5f5f5' }}>
          <div className="sticky top-0 z-30 flex items-center bg-white" style={{ height: 46 }}>
            <button type="button" onClick={() => ihGoBack('dept')} className="flex items-center justify-center" style={{ width: 44, height: 44, color: '#333' }}>
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 text-center" style={{ fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>医生主页</div>
            <div style={{ width: 44 }} />
          </div>

          <div className="mx-3 mt-3 bg-white px-4 py-4" style={{ borderRadius: 8 }}>
            <div className="flex items-start gap-4">
              {doctor.avatar ? (
                <img src={doctor.avatar} alt="" style={{ width: 76, height: 76, borderRadius: 38, objectFit: 'cover', background: '#eaf7fb' }} />
              ) : (
                <span className="flex items-center justify-center" style={{ width: 76, height: 76, borderRadius: 38, background: '#e7f8f6', color: '#0f9c93', fontSize: 20 }}>
                  {doctor.name?.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between">
                  <div style={{ fontSize: 21, fontWeight: 700, color: '#1a1a1a' }}>
                    {doctor.name}
                    <span className="ml-2" style={{ fontSize: 14, fontWeight: 400, color: '#7a8699' }}>{doctor.title}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <button type="button" onClick={() => showToast(`已关注 ${doctor.name} 医生`)} className="flex flex-col items-center" style={{ color: '#f28c28' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f28c28" strokeWidth="1.7">
                        <path d="M12 20s-7-4.6-7-9.4A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7 3.6C19 15.4 12 20 12 20z" />
                      </svg>
                      <span style={{ fontSize: 11.5, color: '#5b6472' }}>关注</span>
                    </button>
                    <button type="button" onClick={() => showToast('已复制医生主页链接')} className="flex flex-col items-center">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f28c28" strokeWidth="1.7">
                        <path d="M14 4h6v6" />
                        <path d="M20 4l-8.5 8.5" />
                        <path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4" />
                      </svg>
                      <span style={{ fontSize: 11.5, color: '#5b6472' }}>分享</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3">
              <div style={{ fontSize: 15, fontWeight: 600, color: '#3cb9ae' }}>擅长方向</div>
              <p className="mt-1" style={{ fontSize: 14, lineHeight: 1.9, color: '#333' }}>
                {doctor.specialty || '精神心理常见疾病（抑郁障碍、焦虑障碍、睡眠障碍等）的诊断与治疗；青少年情绪与行为问题的评估与干预。'}
              </p>
            </div>
          </div>

          <div className="px-3 pb-2 pt-4" style={{ fontSize: 19, fontWeight: 700, color: '#1a1a1a' }}>医生服务</div>
          <div className="flex gap-2 px-3">
            {serviceCards.map((card) => {
              const active = card.key === 'consult';
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => {
                    if (card.key !== 'consult') {
                      showToast(`${card.label}暂未开通`);
                      return;
                    }
                    setService('consult');
                    startForm();
                  }}
                  className="relative flex flex-1 flex-col items-center justify-center bg-white"
                  style={{
                    height: 96,
                    borderRadius: 6,
                    border: active ? '1.5px solid #3cb9ae' : '1px solid #eceff3',
                    overflow: 'hidden',
                  }}
                >
                  <span className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: 8, background: card.color, color: '#fff' }}>
                    {card.icon}
                  </span>
                  <span className="mt-2" style={{ fontSize: 14, color: active ? '#1a1a1a' : '#8a94a6' }}>{card.label}</span>
                  <span className="mt-1" style={{ fontSize: 12, color: card.open ? '#2bb3a8' : '#e05252' }}>
                    {card.open ? '已开通' : '暂未开通'}
                  </span>
                  {active && (
                    <span className="absolute right-0 top-0" style={{ width: 0, height: 0, borderTop: '26px solid #3cb9ae', borderLeft: '26px solid transparent' }}>
                      <span className="absolute" style={{ right: 3, top: -22, color: '#fff', fontSize: 11 }}>✓</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mx-3 mt-2 bg-white px-4 py-3" style={{ border: '1px solid #3cb9ae', borderRadius: 6 }}>
            <ul style={{ fontSize: 13.5, lineHeight: 2, color: '#333' }}>
              <li className="flex items-start gap-2">
                <span className="mt-[9px] shrink-0" style={{ width: 4, height: 4, borderRadius: 2, background: '#4a90d9' }} />
                医生碎片化时间接诊
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-[9px] shrink-0" style={{ width: 4, height: 4, borderRadius: 2, background: '#4a90d9' }} />
                ¥{doctorFee}元/72小时(8条)
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-[9px] shrink-0" style={{ width: 4, height: 4, borderRadius: 2, background: '#4a90d9' }} />
                医生48小时内未回复，自动退款
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-[9px] shrink-0" style={{ width: 4, height: 4, borderRadius: 2, background: '#4a90d9' }} />
                咨询将会在医生接诊后72小时自动结束
              </li>
              <li className="flex items-start gap-2" style={{ color: '#7a8699', fontSize: 12.5 }}>
                <span className="mt-[9px] shrink-0" style={{ width: 4, height: 4, borderRadius: 2, background: '#4a90d9' }} />
                温馨提示:仅提供线上咨询服务，无法替代线下诊疗。如病情变化，请及时线下就医。
              </li>
            </ul>
          </div>

          <div className="mx-3 mt-2 bg-white px-3 py-3" style={{ borderRadius: 6 }}>
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 16, fontWeight: 600, color: '#1a1a1a' }}>{doctorDept}</span>
              <button type="button" onClick={() => setScheduleCollapsed((prev) => !prev)} style={{ fontSize: 13, color: '#2bb3a8', background: 'transparent' }}>{scheduleCollapsed ? '展开 ⌄' : '收起 ⌃'}</button>
            </div>
            {!scheduleCollapsed && (
              <>
                <div className="mt-2 flex items-center justify-between px-6" style={{ fontSize: 13.5, color: '#333' }}>
                  <span style={{ color: '#b6bec9' }}>‹</span>
                  <span>{`${scheduleDays[0].text.replace('-', '-')}至${scheduleDays[6].text}`}</span>
                  <span style={{ color: '#b6bec9' }}>›</span>
                </div>
                <div className="mt-2 flex">
                  <div className="flex w-[30px] shrink-0 items-center justify-center" style={{ fontSize: 11, color: '#8a94a6', borderRight: '1px solid #f2f4f6' }}>
                    <span style={{ writingMode: 'vertical-rl' }}>全天</span>
                  </div>
                  {scheduleDays.map((day) => (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => {
                        setActiveDept(doctorDept);
                        setAppointmentDate(day.value);
                        setNoticeAccepted(false);
                        /* 顺序对齐参考 App：先知情同意书 → 再填就诊信息 → 再进入对话 */
                        setView('notice');
                      }}
                      className="flex flex-1 flex-col items-center py-1 active:bg-[#f3fbf9]"
                      style={{ borderRight: '1px solid #f2f4f6', background: 'transparent' }}
                    >
                      <span style={{ fontSize: 11, color: '#5b6472' }}>{day.text}</span>
                      <span style={{ fontSize: 10, color: '#9aa4b2' }}>{day.week}</span>
                      <span className="mt-1" style={{ fontSize: 10.5, color: '#9aa4b2' }}>剩余</span>
                      <span style={{ fontSize: 19, fontWeight: 600, color: '#f28c28' }}>{day.remain}</span>
                      <span style={{ fontSize: 10.5, color: '#2bb3a8' }}>可预约</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="px-3 pb-2 pt-4" style={{ fontSize: 19, fontWeight: 700, color: '#1a1a1a' }}>医生简介</div>
          <p className="px-3" style={{ fontSize: 14, lineHeight: 1.95, color: '#333' }}>
            {doctor.bio || `${doctor.name}，${doctor.title || '医师'}，${doctorDept}。从事精神心理科临床工作多年，擅长常见精神心理疾病的规范化诊疗、药物治疗管理与随访。`}
          </p>

          <div className="mt-4 flex items-center justify-between px-3 pb-2">
            <span style={{ fontSize: 19, fontWeight: 700, color: '#1a1a1a' }}>患者评价</span>
            <button type="button" onClick={() => showToast('暂无更多评价')} style={{ fontSize: 13.5, color: '#2bb3a8' }}>全部评价</button>
          </div>
          <div className="px-3" style={{ fontSize: 14, color: '#5b6472' }}>暂无患者评价</div>
        </div>
      </div>
    );
  }

  /* ---------------- 病情描述 ---------------- */
  /* ---------------- 护理服务 / 自助开单：选项目 + 预约信息 ---------------- */
  /* ---------------- 自助开单须知（录屏 044 帧原文） ---------------- */
  if (view === 'selfOrderNotice') {
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-[92px]">
          {header('自助开单须知', () => setView('home'))}
          <div className="px-4 pb-4 pt-3 text-[13px] leading-[1.9] text-[#333]">
            {SELF_ORDER_NOTICE.map((line, index) => (
              <p
                key={`self-order-notice-${index}`}
                className="mb-2"
                style={index === 1 ? { color: '#e0483c', fontWeight: 600 } : undefined}
              >
                {line}
              </p>
            ))}
          </div>
          <div className="fixed bottom-0 left-1/2 w-full max-w-[460px] -translate-x-1/2 border-t border-[#e8edf2] bg-white px-3 py-2.5">
            <label className="mb-2 flex items-center gap-2 text-[12.5px] text-[#4b5563]">
              <input
                type="checkbox"
                checked={quickAgree}
                onChange={(event) => setQuickAgree(event.target.checked)}
                className="h-4 w-4 accent-[#18b7ad]"
              />
              我已阅读并同意《自助开单须知》
            </label>
            <button
              type="button"
              disabled={!quickAgree}
              onClick={() => setView('quick')}
              className="h-[42px] w-full rounded-full text-[14px] text-white disabled:opacity-40"
              style={{ background: TEAL }}
            >
              下一步，选择项目
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 便民服务：电子票据 / 意见反馈 / 共享轮椅 / 停车缴费 ---------------- */
  if (view === 'convenience') {
    const submitConv = async (serviceKey: string, title: string, values: Record<string, string>, doneText: string) => {
      setConvBusy(true);
      try {
        await createPortalServiceRequest({
          serviceKey,
          serviceTitle: title,
          patientName: patient?.name || '',
          patientNo: patient?.patientNo || undefined,
          values,
        });
        showToast(doneText);
      } catch {
        showToast('提交失败，请稍后重试');
      } finally {
        setConvBusy(false);
      }
    };
    const titleOf: Record<string, string> = {
      dzpj: '电子票据',
      yjfk: '意见反馈',
      gxly: '共享轮椅',
      tcc: '停车缴费',
    };
    const inputCls = 'h-[38px] w-full rounded-[8px] border border-[#e2e8f0] px-3 text-[12.5px] outline-none focus:border-[#18b7ad]';
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-[90px]">
          {header(titleOf[convKey] || '便民服务', () => setView('home'))}

          {convKey === 'dzpj' && (
            <div className="px-3 pt-3">
              <div className="rounded-[12px] bg-white px-4 py-6 text-center">
                <div className="text-[14px] text-[#4b5563]">暂无电子票据</div>
                <div className="mt-2 text-[12px] leading-[1.8] text-[#9aa4b2]">
                  挂号、门诊缴费完成后，可在此查看并下载医疗收费电子票据；
                  <br />
                  发票抬头与就诊人一致，如需单位抬头请到院收费窗口办理。
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast('请到「我的-缴费记录」查看已完成缴费')}
                className="mt-3 h-[42px] w-full rounded-full border text-[13.5px]"
                style={{ borderColor: TEAL, color: TEAL }}
              >
                查看缴费记录
              </button>
            </div>
          )}

          {convKey === 'yjfk' && (
            <div className="px-3 pt-3">
              <div className="rounded-[12px] bg-white px-4 py-3">
                <div className="text-[13.5px] font-medium text-[#1f2937]">意见与建议</div>
                <textarea
                  value={convText}
                  onChange={(event) => setConvText(event.target.value)}
                  rows={6}
                  placeholder="请描述您遇到的问题或建议，我们会在 3 个工作日内回复"
                  className="mt-2 w-full rounded-[8px] border border-[#e2e8f0] px-3 py-2 text-[12.5px] outline-none focus:border-[#18b7ad]"
                />
                <label className="mt-3 block">
                  <span className="mb-1 block text-[12.5px] text-[#8a94a6]">联系方式</span>
                  <input value={convPhone} onChange={(event) => setConvPhone(event.target.value)} placeholder="手机号或邮箱，便于回复" className={inputCls} />
                </label>
              </div>
              <button
                type="button"
                disabled={convBusy}
                onClick={() => {
                  if (!convText.trim()) {
                    showToast('请先填写意见内容');
                    return;
                  }
                  void submitConv('feedback', '意见反馈', { 内容: convText.trim(), 联系方式: convPhone.trim() }, '反馈已提交，感谢您的建议');
                }}
                className="mt-3 h-[42px] w-full rounded-full text-[14px] text-white disabled:opacity-50"
                style={{ background: TEAL }}
              >
                提交反馈
              </button>
            </div>
          )}

          {convKey === 'gxly' && (
            <div className="px-3 pt-3">
              <div className="rounded-[12px] bg-white px-4 py-3 text-[12.5px] leading-[1.9] text-[#4b5563]">
                <div className="text-[13.5px] font-medium text-[#1f2937]">共享轮椅借用</div>
                <p className="mt-1">1、门诊一楼大厅「便民服务点」提供共享轮椅，凭就诊卡/身份证借用。</p>
                <p>2、借用免费，需缴纳押金 200 元，归还后原路退回。</p>
                <p>3、借用时长不超过 4 小时，超时按 5 元/小时计费。</p>
                <p>4、线上申请后，请到便民服务点出示申请单领取。</p>
                <div className="mt-3 flex items-center justify-between">
                  <span>借用数量</span>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setConvWheel(Math.max(1, convWheel - 1))} className="h-7 w-7 rounded-[6px] border border-[#e2e8f0] text-[15px]">−</button>
                    <span className="w-6 text-center text-[14px]">{convWheel}</span>
                    <button type="button" onClick={() => setConvWheel(Math.min(3, convWheel + 1))} className="h-7 w-7 rounded-[6px] border border-[#e2e8f0] text-[15px]">+</button>
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={convBusy}
                onClick={() => void submitConv('wheelchair', '共享轮椅借用', { 数量: String(convWheel) }, '借用申请已提交，请到便民服务点领取')}
                className="mt-3 h-[42px] w-full rounded-full text-[14px] text-white disabled:opacity-50"
                style={{ background: TEAL }}
              >
                提交借用申请
              </button>
            </div>
          )}

          {convKey === 'tcc' && (
            <div className="px-3 pt-3">
              <div className="rounded-[12px] bg-white px-4 py-3">
                <div className="text-[13.5px] font-medium text-[#1f2937]">停车缴费</div>
                <label className="mt-3 block">
                  <span className="mb-1 block text-[12.5px] text-[#8a94a6]">车牌号码</span>
                  <input value={convPlate} onChange={(event) => setConvPlate(event.target.value.toUpperCase())} placeholder="如：湘A12345" className={inputCls} />
                </label>
                <div className="mt-3 rounded-[8px] bg-[#f3fbf9] px-3 py-2 text-[12px] leading-[1.8] text-[#2f8f80]">
                  当日在本院挂号或缴费的患者，凭就诊记录免收当日停车费；未就诊车辆按 5 元/小时计费，24 小时内最高 30 元。
                </div>
              </div>
              <button
                type="button"
                disabled={convBusy}
                onClick={() => {
                  if (convPlate.trim().length < 5) {
                    showToast('请输入完整车牌号');
                    return;
                  }
                  void submitConv('parking', '停车缴费', { 车牌: convPlate.trim() }, '已提交，就诊患者当日停车免费，请出示就诊记录');
                }}
                className="mt-3 h-[42px] w-full rounded-full text-[14px] text-white disabled:opacity-50"
                style={{ background: TEAL }}
              >
                提交并核验就诊记录
              </button>
            </div>
          )}

          {toast && (
            <div className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-[8px] bg-black/75 px-4 py-3 text-center text-[13px] text-white">
              {toast}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === 'quick') {
    const isNursing = service === 'nursing';
    const items = isNursing ? NURSING_ITEMS : SELF_ORDER_ITEMS;
    const submitQuick = () => {
      if (!quickItem) {
        showToast('请先选择服务项目');
        return;
      }
      if (isNursing && !quickAddress.trim()) {
        showToast('上门护理请填写上门地址');
        return;
      }
      const submitKeys = isNursing ? 'nursing' : 'self-order';
      setConvBusy(true);
      void createPortalServiceRequest({
        serviceKey: submitKeys,
        serviceTitle: isNursing ? '护理服务预约' : '自助开单',
        patientName: patient?.name || '',
        patientNo: patient?.patientNo || undefined,
        values: {
          项目: quickItem,
          备注: quickNote,
          上门地址: isNursing ? quickAddress : '',
        },
      })
        .catch(() => {
          showToast(isNursing ? '护理服务已记录，网络恢复后自动补传' : '自助开单已记录，网络恢复后自动补传');
        })
        .finally(() => setConvBusy(false));
      try {
        const raw = localStorage.getItem('ih_quick_records');
        const list = raw ? JSON.parse(raw) : [];
        list.unshift({
          id: `IHQ${Date.now()}`,
          kind: isNursing ? '护理服务' : '自助开单',
          item: quickItem,
          note: quickNote,
          address: quickAddress,
          patientName: patient?.name || '',
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem('ih_quick_records', JSON.stringify(list.slice(0, 50)));
      } catch {
        /* 本机存储不可用时不影响提交提示 */
      }
      showToast(isNursing ? '护理服务已预约，护士将与您联系确认时间' : '自助开单已提交，请按预约时间到院检查');
      goHome();
    };

    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-24">
          {header(SERVICE_META[service].label, goHome)}
          <div className="px-3 pt-3">
            <div className="rounded-[12px] bg-white px-4 py-3">
              <div className="text-[13.5px] font-medium text-[#1f2937]">{isNursing ? '选择护理项目' : '选择检查项目'}</div>
              <div className="mt-1 text-[11.5px] text-[#8a94a6]">{SERVICE_META[service].tip}</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {items.map((item) => {
                  const active = quickItem === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setQuickItem(item)}
                      className={`rounded-[8px] border px-3 py-2.5 text-left text-[12.5px] ${active ? 'font-medium' : 'text-[#4b5563]'}`}
                      style={{
                        borderColor: active ? TEAL : '#e6eaee',
                        background: active ? TEAL_LIGHT : '#fff',
                        color: active ? TEAL_DARK : undefined,
                      }}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 rounded-[12px] bg-white px-4 py-3">
              <div className="text-[13.5px] font-medium text-[#1f2937]">就诊人信息</div>
              <div className="mt-2 space-y-1 text-[12.5px] text-[#4b5563]">
                <div className="flex justify-between"><span className="text-[#8a94a6]">就诊人</span><span>{patient?.name || '未选择'}</span></div>
                <div className="flex justify-between"><span className="text-[#8a94a6]">卡号</span><span>{patient?.patientNo || '—'}</span></div>
              </div>
              {isNursing && (
                <label className="mt-3 block">
                  <span className="mb-1 block text-[12.5px] text-[#8a94a6]">上门地址 *</span>
                  <input
                    value={quickAddress}
                    onChange={(event) => setQuickAddress(event.target.value)}
                    placeholder="请填写上门护理的详细地址"
                    className="h-[38px] w-full rounded-[8px] border border-[#e2e8f0] px-3 text-[12.5px] outline-none focus:border-[#18b7ad]"
                  />
                </label>
              )}
              <label className="mt-3 block">
                <span className="mb-1 block text-[12.5px] text-[#8a94a6]">备注</span>
                <textarea
                  value={quickNote}
                  onChange={(event) => setQuickNote(event.target.value)}
                  rows={3}
                  placeholder={isNursing ? '如：需携带导尿包、行动不便需家属陪同' : '如：是否需要空腹、既往检查异常'}
                  className="w-full rounded-[8px] border border-[#e2e8f0] px-3 py-2 text-[12.5px] outline-none focus:border-[#18b7ad]"
                />
              </label>
            </div>
          </div>

          <div className="fixed bottom-0 left-1/2 w-full max-w-[460px] -translate-x-1/2 border-t border-[#e8edf2] bg-white px-3 py-2.5">
            <button
              type="button"
              onClick={submitQuick}
              className="h-[42px] w-full rounded-full text-[14px] text-white"
              style={{ background: TEAL }}
            >
              {isNursing ? '提交护理预约' : '提交自助开单'}
            </button>
          </div>

          {toast && (
            <div className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-[8px] bg-black/75 px-4 py-3 text-center text-[13px] text-white">
              {toast}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === 'form') {
    return (
      <ConsultForm
        dept={activeDept}
        doctorName={activeDoctor?.name || ''}
        service={service}
        patient={patient}
        appointmentDate={appointmentDate}
        initialConsent={noticeAccepted}
        onBack={() => ihGoBack('notice')}
        onToast={showToast}
        onSubmit={submitConsult}
      />
    );
  }


  /* ---------------- 已提交 ---------------- */
  return (
    <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
      <div className="mx-auto min-h-screen max-w-[460px] bg-white">
        {header('提交成功', goHome)}
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-[64px] w-[64px] items-center justify-center rounded-full" style={{ background: TEAL_LIGHT }}>
            <ShieldCheck size={30} style={{ color: TEAL_DARK }} />
          </div>
          <div className="mt-4 text-[16px] font-medium text-[#1f2937]">咨询已提交</div>
          <p className="mt-3 text-[12.5px] leading-[1.9] text-[#5b6472]">
            {activeDoctor?.name ? `${activeDoctor.name}医生` : '接诊医生'}将在 24 小时内回复。
            医生接诊前可补充资料，接诊后可在「我的问诊记录」查看对话。
          </p>
          <div className="mt-8 space-y-3">
            <button
              type="button"
              onClick={() => ihGoBack('records')}
              className="h-[42px] w-full rounded-full text-[14px] text-white"
              style={{ background: TEAL }}
            >
              查看我的问诊
            </button>
            <button
              type="button"
              onClick={goHome}
              className="h-[42px] w-full rounded-full border border-[#dfe4ea] text-[14px] text-[#5b6472]"
            >
              返回互联网医院首页
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 病情描述表单（对齐湘雅二院：大文本域 + 虚线上传 + 七行病史） ---------------- */
interface ConsultFormProps {
  dept: string;
  doctorName: string;
  service: IhService;
  patient: IhPatient | null;
  appointmentDate?: string;
  initialConsent?: boolean;
  onBack: () => void;
  onToast?: (text: string) => void;
  onSubmit: (payload: { symptom: string; onset: string; past: string; family: string; allergy: string; appointmentDate?: string }) => void;
}

function ConsultForm({ dept, doctorName, service, patient, appointmentDate, initialConsent, onBack, onToast, onSubmit }: ConsultFormProps) {
  const [symptom, setSymptom] = useState('');
  const [purpose, setPurpose] = useState('');
  const [disease, setDisease] = useState('');
  const [surgery, setSurgery] = useState('');
  const [trauma, setTrauma] = useState('');
  const [marriage, setMarriage] = useState('');
  const [family, setFamily] = useState('');
  const [allergy, setAllergy] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [consent, setConsent] = useState(Boolean(initialConsent));
  const [expanded, setExpanded] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  /* 点击展开某一行输入框，点其他区域自动收起（对齐录屏交互） */
  useEffect(() => {
    if (!expanded) return undefined;
    const handleDown = (event: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(event.target as Node)) setExpanded(null);
    };
    document.addEventListener('mousedown', handleDown);
    return () => document.removeEventListener('mousedown', handleDown);
  }, [expanded]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next: string[] = [];
    for (let i = 0; i < Math.min(files.length, 9 - images.length); i += 1) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      next.push(URL.createObjectURL(file));
    }
    if (next.length) setImages((prev) => [...prev, ...next].slice(0, 9));
  };

  const submit = () => {
    if (!consent) {
      setError('请先阅读并勾选《互联网医院图文复诊须知及风险告知书》');
      return;
    }
    if (!purpose.trim()) {
      setError('请填写咨询目的');
      setExpanded('purpose');
      return;
    }
    if (!marriage.trim()) {
      setError('请填写婚育史');
      setExpanded('marriage');
      return;
    }
    setError('');
    onSubmit({
      symptom: symptom.trim() || purpose.trim(),
      onset: purpose.trim(),
      past: [
        disease ? `疾病史：${disease}` : '',
        surgery ? `手术史：${surgery}` : '',
        trauma ? `外伤史：${trauma}` : '',
        family ? `家族史：${family}` : '',
        images.length ? `已上传 ${images.length} 张图片` : '',
      ]
        .filter(Boolean)
        .join('；'),
      family: marriage.trim(),
      allergy,
      appointmentDate: appointmentDate || undefined,
    });
  };

  const fields: Array<{ key: string; label: string; required?: boolean; value: string; set: (value: string) => void; placeholder: string }> = [
    { key: 'purpose', label: '咨询目的', required: true, value: purpose, set: setPurpose, placeholder: '如：复诊开药 / 调整用药方案 / 症状反复需要帮助' },
    { key: 'disease', label: '疾病史', value: disease, set: setDisease, placeholder: '如：抑郁症 2021 年确诊（无则填“无”）' },
    { key: 'surgery', label: '手术史', value: surgery, set: setSurgery, placeholder: '如：2019 年阑尾切除术（无则填“无”）' },
    { key: 'trauma', label: '外伤史', value: trauma, set: setTrauma, placeholder: '如：2020 年头部外伤（无则填“无”）' },
    { key: 'marriage', label: '婚育史', required: true, value: marriage, set: setMarriage, placeholder: '如：未婚未育 / 已婚已育一子' },
    { key: 'family', label: '家族史', value: family, set: setFamily, placeholder: '如：母亲有抑郁症病史（无则填“无”）' },
    { key: 'allergy', label: '过敏史', value: allergy, set: setAllergy, placeholder: '如：青霉素过敏（无则填“无”）' },
  ];

  return (
    <div className="patient-portal min-h-screen bg-white text-slate-800">
      <div className="mx-auto min-h-screen bg-white pb-24" style={{ maxWidth: 460, margin: '0 auto' }}>
        <div className="sticky top-0 z-30 flex items-center bg-white" style={{ height: 46, borderBottom: '1px solid #f0f2f5' }}>
          <button type="button" onClick={onBack} className="flex items-center justify-center" style={{ width: 44, height: 44, color: '#333' }}>
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 text-center" style={{ fontSize: 17, fontWeight: 500, color: '#1a1a1a' }}>病情描述</div>
          <div style={{ width: 44 }} />
        </div>

        <div className="px-4 pt-3">
          {appointmentDate && (
            <div className="mb-3 flex items-center justify-between rounded-[8px] bg-[#f2fbf9] px-3 py-2.5">
              <span className="text-[12.5px] text-[#5b6472]">预约就诊日期</span>
              <span className="text-[13px] font-medium" style={{ color: '#159b90' }}>{appointmentDate} · 全天</span>
            </div>
          )}
          <textarea
            value={symptom}
            onChange={(event) => setSymptom(event.target.value.slice(0, 500))}
            rows={6}
            placeholder="在此输入(500字以内)"
            className="w-full resize-none bg-transparent outline-none placeholder:text-[#c2cad4]"
            style={{ fontSize: 15, lineHeight: 1.9, color: '#1a1a1a', minHeight: 132 }}
          />
          <div className="text-right" style={{ fontSize: 11.5, color: '#c2cad4' }}>{symptom.length}/500</div>

          <div className="mt-2 flex flex-wrap gap-2">
            {images.map((src) => (
              <span key={src} className="relative overflow-hidden" style={{ width: 88, height: 88, borderRadius: 4 }}>
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((item) => item !== src))}
                  className="absolute right-0 top-0 flex items-center justify-center bg-black/55 text-white"
                  style={{ width: 18, height: 18, fontSize: 11 }}
                >
                  ×
                </button>
              </span>
            ))}
            {images.length < 9 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center"
                style={{ width: 96, height: 96, border: '1px dashed #cfd6de', borderRadius: 4, color: '#3cb9ae' }}
              >
                <span style={{ fontSize: 26, lineHeight: 1 }}>＋</span>
                <span className="mt-1" style={{ fontSize: 12.5 }}>上传图片</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(event) => handleFiles(event.target.files)}
            />
          </div>

          <div className="mt-2" style={{ fontSize: 12, lineHeight: 1.85, color: '#9aa4b2' }}>
            请上传与本次咨询相关的检查报告、门诊病历或患处照片，便于医生判断。
          </div>
          <div style={{ fontSize: 12, lineHeight: 1.85, color: '#3cb9ae' }}>
            点击一次“＋”可上传一张图片，再次点击“＋”可继续上传图片。
          </div>
        </div>

        <div className="mt-3" style={{ borderTop: '1px solid #f0f2f5' }} ref={formRef}>
          {fields.map((field) => {
            const open = expanded === field.key;
            return (
              <div key={field.key} style={{ borderBottom: '1px solid #f4f6f8' }}>
                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : field.key)}
                  className="flex w-full items-center px-4 text-left"
                  style={{ height: 50 }}
                >
                  <span className="shrink-0" style={{ width: 96, fontSize: 14.5, color: '#3cb9ae' }}>
                    {field.required && <span style={{ marginRight: 2 }}>*</span>}
                    {field.label}
                  </span>
                  <span className="min-w-0 flex-1 truncate" style={{ fontSize: 14, color: field.value ? '#1a1a1a' : '#c2cad4' }}>
                    {field.value || '请填写'}
                  </span>
                  <ChevronRight
                    size={15}
                    style={{ color: '#c2cad4', transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}
                  />
                </button>
                {open && (
                  <div className="px-4 pb-3">
                    <input
                      autoFocus
                      value={field.value}
                      onChange={(event) => field.set(event.target.value)}
                      placeholder={field.placeholder}
                      className="w-full px-3 outline-none placeholder:text-[#c2cad4]"
                      style={{ height: 38, background: '#f6f8fa', fontSize: 13, border: '1px solid #e6eaee', borderRadius: 6 }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-4 pt-3" style={{ fontSize: 11.5, lineHeight: 1.9, color: '#9aa4b2' }}>
          {SERVICE_META[service].label}
          {dept ? ` · ${dept}` : ''}
          {doctorName ? ` · ${doctorName}` : ''}
          {patient?.name ? ` · ${patient.name}` : ''}
          <br />
          线上咨询仅面向复诊患者，急危重症请立即到院急诊。
        </div>

        <div className="mx-4 mt-3 rounded-[8px] border border-[#e6f4f2] bg-[#f7fdfc] px-3 py-2.5">
          <button
            type="button"
            onClick={() => {
              setConsent((prev) => !prev);
              if (error) setError('');
            }}
            className="flex w-full items-start gap-2 text-left"
          >
            <span
              className="mt-[2px] flex shrink-0 items-center justify-center"
              style={{ width: 16, height: 16, borderRadius: 3, border: consent ? 'none' : '1px solid #c2cad4', background: consent ? '#3cb9ae' : '#fff' }}
            >
              {consent && <span style={{ color: '#fff', fontSize: 11, lineHeight: 1 }}>✓</span>}
            </span>
            <span style={{ fontSize: 12.5, lineHeight: 1.8, color: '#5b6472' }}>
              我已阅读并同意
              <span
                role="link"
                tabIndex={0}
                onClick={(event) => {
                  event.stopPropagation();
                  const base = window.location.href.split('#')[0];
                  window.open(`${base}#/patient/internet-hospital/notice`, '_blank', 'noopener');
                }}
                style={{ color: '#159b90', textDecoration: 'underline' }}
              >
                《互联网医院图文复诊须知及风险告知书》
              </span>
            </span>
          </button>
        </div>

        {error && (
          <div
            className="mx-4 mt-3 px-3 py-2"
            style={{ fontSize: 12.5, color: '#e05252', background: '#fff5f5', borderRadius: 6 }}
            onClick={() => onToast?.(error)}
          >
            {error}
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2 bg-white px-4 py-3" style={{ maxWidth: 460, boxShadow: '0 -2px 10px rgba(15,42,74,0.06)' }}>
        <button
          type="button"
          onClick={submit}
          className="w-full text-white"
          style={{ height: 46, borderRadius: 8, background: '#3cb9ae', fontSize: 16 }}
        >
          提交咨询
        </button>
      </div>
    </div>
  );
}

