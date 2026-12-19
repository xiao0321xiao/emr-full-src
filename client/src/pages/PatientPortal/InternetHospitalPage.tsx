/**
 * 互联网医院（患者端）
 * ------------------------------------------------------------
 * 按湘雅二院互联网医院小程序的路子做：青绿主题、白卡片、宫格入口。
 * 覆盖：专区首页 → 科室列表（科室介绍弹层）→ 医生列表 → 医生主页
 *      → 病情描述（上传图片/症状/既往史/家族史/过敏史）→ 风险告知 → 提交 → 已提交
 * 图文复诊、视频诊复用同一条链路，只是入口文案与提示不同。
 * 提交记录落到本机 localStorage，刷新后「我的问诊」仍能看到。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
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
} from 'lucide-react';
import { useDoctors } from '@client/src/hooks/useDoctors';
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

const TEAL = '#18b7ad';
const TEAL_DARK = '#0f9c93';
const TEAL_LIGHT = '#e7f8f6';

type IhService = 'consult' | 'followup' | 'video' | 'nursing' | 'self-order' | 'reports';

interface IhPatient {
  name?: string;
  patientNo?: string;
  gender?: string;
  age?: number | string;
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
}

type IhView = 'home' | 'dept' | 'deptIntro' | 'notice' | 'doctors' | 'doctor' | 'quick' | 'form' | 'done';

interface ConsultRecord {
  id: string;
  service: IhService;
  dept: string;
  doctorName: string;
  patientName: string;
  symptom: string;
  createdAt: string;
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

export default function InternetHospitalPage({ patient, onBack, onOpenReports, onOpenPrescriptions, initialService }: InternetHospitalProps) {
  const { doctors: rawDoctors } = useDoctors();
  const [view, setView] = useState<IhView>(() =>
    initialService === 'consult' || initialService === 'followup' || initialService === 'video' ? 'dept' : 'home',
  );
  const [service, setService] = useState<IhService>(initialService || 'consult');
  const [activeDept, setActiveDept] = useState('');
  const [activeDoctor, setActiveDoctor] = useState<IhDoctor | null>(null);
  const [deptIntroOpen, setDeptIntroOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [toast, setToast] = useState('');
  const [records, setRecords] = useState<ConsultRecord[]>(() => loadConsultRecords());
  const [recordsOpen, setRecordsOpen] = useState(false);
  /* 护理服务 / 自助开单：先选项目，再填预约信息 */
  const [quickItem, setQuickItem] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [quickAddress, setQuickAddress] = useState('');
  /* 首页：服务分组 tab、名医/科室 tab、操作手册弹层 */
  const [homeTab, setHomeTab] = useState<'clinic' | 'inpatient' | 'convenience'>('clinic');
  const [famousTab, setFamousTab] = useState<'doctor' | 'dept'>('doctor');
  const [homeIntroOpen, setHomeIntroOpen] = useState(false);
  const [deptTab, setDeptTab] = useState<'expert' | 'dept' | 'doctor'>('dept');
  const [introDay, setIntroDay] = useState(0);
  /* 须知页底部勾选框：未勾选不允许进入病情描述 */
  const [noticeAccepted, setNoticeAccepted] = useState(false);

  const doctors = rawDoctors as unknown as IhDoctor[];

  /* 科室聚合：按医生所属科室分组，过滤掉空科室 */
  const departments = useMemo(() => {
    const map = new Map<string, number>();
    for (const doctor of doctors) {
      const dept = normalizeDeptName(doctor.department);
      map.set(dept, (map.get(dept) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        /* 本院是精神专科医院：精神/心理相关科室置顶，其余按医生数排序 */
        const psychRe = /精神|心理|心身|睡眠|焦虑|抑郁/;
        const pa = psychRe.test(a.name) ? 0 : 1;
        const pb = psychRe.test(b.name) ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return b.count - a.count;
      });
  }, [doctors]);

  const deptDoctors = useMemo(() => {
    const list = doctors.filter((doctor) => normalizeDeptName(doctor.department) === activeDept);
    const kw = keyword.trim();
    if (!kw) return list;
    return list.filter((doctor) =>
      `${doctor.name}${doctor.title || ''}${doctor.specialty || ''}`.includes(kw),
    );
  }, [doctors, activeDept, keyword]);

  /* 名医推荐保持 useDoctors 的置顶顺序（乐可 → 黄昕柔 → 小乖），不再按擅长字数重排，避免把本院医生挤掉 */
  const famousDoctors = useMemo(() => doctors.slice(0, 3), [doctors]);

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2200);
  };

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
    if (next === 'nursing' || next === 'self-order') {
      /* 护理服务 / 自助开单：先选服务项目，再填预约信息 */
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

  const submitConsult = (payload: { symptom: string; onset: string; past: string; family: string; allergy: string }) => {
    const record: ConsultRecord = {
      id: `IH${Date.now()}`,
      service,
      dept: activeDept,
      doctorName: activeDoctor?.name || '',
      patientName: patient?.name || '',
      symptom: payload.symptom,
      createdAt: new Date().toISOString(),
    };
    saveConsultRecord(record);
    setRecords(loadConsultRecords());
    setView('done');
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
      { key: 'zj', label: '医院制剂', img: ihIcZj, onClick: () => showToast('医院制剂暂未开放线上开具，请到院自取') },
      { key: 'zd', label: '自助开单', img: ihIcZd, onClick: () => openService('self-order') },
      { key: 'jf', label: '缴费', img: ihIcJf, onClick: () => showToast('缴费请在患者端首页「门诊缴费」办理') },
    ];
    const clinicEntries: Array<{ key: string; label: string; img: string; onClick: () => void }> = [
      { key: 'zjtd', label: '专家团队', img: ihGZjtd, onClick: () => openService('consult') },
      { key: 'kf', label: '图文咨询', img: ihIcKf, onClick: () => openService('consult') },
      { key: 'zj', label: '医院制剂', img: ihGZyzyj, onClick: () => showToast('医院制剂暂未开放线上开具，请到院自取') },
      { key: 'zd', label: '自助开单', img: ihGZzkd, onClick: () => openService('self-order') },
      { key: 'bg', label: '报告查询', img: ihGBgcx, onClick: () => openService('reports') },
      { key: 'cf', label: '我的处方', img: ihGWdcf, onClick: () => (onOpenPrescriptions ? onOpenPrescriptions() : showToast('暂无处方信息')) },
      { key: 'hl', label: '护理服务', img: ihGTjzx, onClick: () => openService('nursing') },
      { key: 'jnjf', label: '自助缴费', img: ihGJf, onClick: () => showToast('缴费请在患者端首页「门诊缴费」办理') },
      { key: 'gjy', label: '国际医疗', img: ihGGjyl, onClick: () => openService('consult') },
      { key: 'zxf', label: '在线续方', img: ihGZxf, onClick: () => showToast('在线续方：请在同科室复诊时由医生开具') },
      { key: 'yyzx', label: '用药咨询', img: ihGYyzx, onClick: () => openService('consult') },
      { key: 'mbgl', label: '慢病管理', img: ihGMbgl, onClick: () => openService('consult') },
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
                      <button key={item.key} type="button" onClick={() => showToast(`${item.label}：请到院住院窗口办理`)} className={tileCls}>
                        <img src={item.img} alt="" className={tileImg} />
                        <span className={tileText}>{item.label}</span>
                      </button>
                    ))
                  : convenienceEntries.map((item) => (
                      <button key={item.key} type="button" onClick={() => showToast(`${item.label}：请到院服务中心办理`)} className={tileCls}>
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

        {/* 底部导航（对齐录屏：首页 / 就诊记录 / 我的） */}
        <div className="fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2 border-t border-[#eceff2] bg-white" style={{ maxWidth: 460 }}>
          <div className="grid grid-cols-3">
            <button type="button" className="flex flex-col items-center gap-[3px] py-[6px] text-[10.5px]" style={{ color: TEAL }}>
              <Home size={20} />
              首页
            </button>
            <button type="button" onClick={() => setRecordsOpen(true)} className="flex flex-col items-center gap-[3px] py-[6px] text-[10.5px] text-[#8a94a6]">
              <ClipboardList size={20} />
              就诊记录
            </button>
            <button type="button" onClick={onBack} className="flex flex-col items-center gap-[3px] py-[6px] text-[10.5px] text-[#8a94a6]">
              <User size={20} />
              我的
            </button>
          </div>
        </div>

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

        {recordsOpen && (
          <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40" onClick={() => setRecordsOpen(false)}>
            <div
              className="max-h-[70vh] w-full max-w-[460px] overflow-y-auto rounded-t-[16px] bg-white px-4 pb-6 pt-4"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-3 text-center text-[15px] font-medium text-[#1f2937]">我的问诊记录</div>
              {records.length === 0 ? (
                <div className="py-10 text-center text-[12.5px] text-[#9aa4b2]">暂无问诊记录</div>
              ) : (
                <div className="space-y-2">
                  {records.map((item) => (
                    <div key={item.id} className="rounded-[10px] border border-[#eef1f4] px-3 py-2.5">
                      <div className="flex items-center justify-between text-[13px] text-[#1f2937]">
                        <span>{SERVICE_META[item.service]?.label || '图文咨询'} · {item.dept}</span>
                        <span className="text-[11.5px] text-[#8a94a6]">{item.createdAt.slice(0, 10)}</span>
                      </div>
                      <div className="mt-1 text-[12px] text-[#5b6472]">接诊医生：{item.doctorName || '待分配'}</div>
                      <div className="mt-1 line-clamp-2 text-[11.5px] text-[#8a94a6]">{item.symptom}</div>
                    </div>
                  ))}
                </div>
              )}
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

  /* ---------------- 科室列表（对齐录屏：搜索 + 专家团队/科室/医生 三 tab） ---------------- */
  if (view === 'dept') {
    const kw = keyword.trim();
    const deptRows = departments.filter((item) => !kw || item.name.includes(kw));
    const doctorRows = doctors.filter((doctor) => !kw
      || `${doctor.name}${doctor.title || ''}${doctor.specialty || ''}`.includes(kw));
    const expertRows = (famousDoctors.length ? famousDoctors : doctors).slice(0, 20);
    const tabBtn = (key: 'expert' | 'dept' | 'doctor', label: string) => (
      <button
        key={key}
        type="button"
        onClick={() => setDeptTab(key)}
        className="relative flex-1 pb-2 pt-2 text-center"
        style={{ color: deptTab === key ? '#1f2937' : '#8a94a6', fontSize: 15, fontWeight: deptTab === key ? 600 : 400 }}
      >
        {label}
        {deptTab === key && (
          <span
            className="absolute left-1/2 -translate-x-1/2"
            style={{ bottom: 0, width: 28, height: 3, borderRadius: 2, background: TEAL }}
          />
        )}
      </button>
    );
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen bg-white" style={{ maxWidth: 460, margin: '0 auto' }}>
          <div className="sticky top-0 z-30" style={{ background: 'linear-gradient(165deg,#4fd2c6 0%,#31bfb4 45%,#1faea3 100%)' }}>
            <div className="flex items-center px-2 text-white" style={{ height: 46 }}>
              <button type="button" onClick={() => setView('home')} className="flex items-center justify-center" style={{ width: 36, height: 36 }}>
                <ArrowLeft size={20} />
              </button>
              <div className="flex-1 text-center" style={{ fontSize: 17 }}>科室列表</div>
              <div style={{ width: 36 }} />
            </div>
            <div className="px-3 pb-3">
              <div className="flex items-center gap-2 bg-white px-3" style={{ height: 36, borderRadius: 4 }}>
                <Search size={15} className="text-[#9aa4b2]" />
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="请输入科室/医生名称"
                  className="h-full flex-1 bg-transparent outline-none placeholder:text-[#aab2bd]"
                  style={{ fontSize: 13 }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center border-b border-[#eef1f4] px-2">
            {tabBtn('expert', '专家团队')}
            {tabBtn('dept', '科室')}
            {tabBtn('doctor', '医生')}
          </div>

          {deptTab === 'dept' && (
            <div>
              {deptRows.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => pickDept(item.name)}
                  className="flex w-full items-center justify-between border-b border-[#f2f4f6] px-4 text-left"
                  style={{ height: 46 }}
                >
                  <span style={{ fontSize: 14.5, color: '#1f2937' }}>{item.name}</span>
                  <span className="flex items-center gap-1 text-[#c3cad4]" style={{ fontSize: 11.5 }}>
                    {item.count} 位医生
                    <ChevronRight size={14} />
                  </span>
                </button>
              ))}
              {deptRows.length === 0 && (
                <div className="py-14 text-center text-[12.5px] text-[#9aa4b2]">没有匹配的科室</div>
              )}
            </div>
          )}

          {(deptTab === 'expert' || deptTab === 'doctor') && (
            <div>
              {(deptTab === 'expert' ? expertRows : doctorRows).map((doctor) => (
                <div key={doctor.id} className="flex items-start gap-3 border-b border-[#f2f4f6] px-4 py-3">
                  <button type="button" onClick={() => pickDoctor(doctor)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                    {doctor.avatar ? (
                      <img src={doctor.avatar} alt="" style={{ width: 44, height: 44, borderRadius: 22, objectFit: 'cover' }} />
                    ) : (
                      <span className="flex items-center justify-center text-[13px] text-[#0f9c93]" style={{ width: 44, height: 44, borderRadius: 22, background: TEAL_LIGHT }}>
                        {doctor.name?.slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div style={{ fontSize: 15, color: '#1f2937' }}>
                        {doctor.name}
                        <span className="ml-2" style={{ fontSize: 12, color: '#5b6472' }}>{doctor.title}</span>
                      </div>
                      <div className="mt-[3px] truncate" style={{ fontSize: 12, color: '#5b6472' }}>
                        {normalizeDeptName(doctor.department)}
                      </div>
                      <div className="mt-[3px] line-clamp-2" style={{ fontSize: 11.5, lineHeight: 1.6, color: '#8a94a6' }}>
                        {doctor.specialty || '擅长常见精神心理疾病的诊治'}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDept(normalizeDeptName(doctor.department));
                      setActiveDoctor(doctor);
                      setService('consult');
                      startForm();
                    }}
                    className="shrink-0 text-white"
                    style={{ marginTop: 6, height: 28, padding: '0 12px', borderRadius: 14, background: TEAL, fontSize: 12 }}
                  >
                    图文咨询
                  </button>
                </div>
              ))}
              {(deptTab === 'expert' ? expertRows : doctorRows).length === 0 && (
                <div className="py-14 text-center text-[12.5px] text-[#9aa4b2]">没有匹配的医生</div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- 科室介绍（对齐录屏：科室头图 + 科室介绍 + 日期 + 出诊医生） ---------------- */
  if (view === 'deptIntro') {
    const deptName = activeDept || '科室';
    const introDoctors = doctors.filter((doctor) => normalizeDeptName(doctor.department) === deptName);
    const dayList = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);
      return {
        key: `${date.getMonth() + 1}/${date.getDate()}`,
        label: index === 0 ? '今天' : `${date.getMonth() + 1}/${date.getDate()}`,
        week: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()],
      };
    });
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen bg-[#f5f7f9] pb-10" style={{ maxWidth: 460, margin: '0 auto' }}>
          <div className="relative" style={{ background: 'linear-gradient(165deg,#4fd2c6 0%,#31bfb4 45%,#1faea3 100%)' }}>
            <div className="flex items-center px-2 text-white" style={{ height: 46 }}>
              <button type="button" onClick={() => setView('dept')} className="flex items-center justify-center" style={{ width: 36, height: 36 }}>
                <ArrowLeft size={20} />
              </button>
              <div className="flex-1 text-center" style={{ fontSize: 17 }}>{deptName}</div>
              <div style={{ width: 36 }} />
            </div>
            <div className="flex items-start justify-center" style={{ height: 56, paddingTop: 2 }}>
              <span className="text-white" style={{ fontSize: 12, letterSpacing: 3, opacity: 0.9 }}>科室介绍 · 在线复诊</span>
            </div>
          </div>

          <div className="mx-3 -mt-5 overflow-hidden rounded-[10px] bg-white px-4 py-3" style={{ boxShadow: '0 8px 20px -16px rgba(15,42,74,0.55)' }}>
            <div className="text-center" style={{ fontSize: 15, fontWeight: 600, color: '#1f2937' }}>科室介绍</div>
            <p className="mt-2" style={{ fontSize: 12.5, lineHeight: 1.9, color: '#5b6472' }}>
              {deptName}为我院临床科室，提供门诊、住院与线上复诊服务。线上问诊仅面向已在本科室就诊过的复诊患者；
              初诊、急危重症请到院就诊。线上开具的处方经药师审核后可在院内药房取药或选择配送。
            </p>
          </div>

          <div className="mt-3 bg-white px-3 py-3">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {dayList.map((day, index) => {
                const active = introDay === index;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setIntroDay(index)}
                    className="flex shrink-0 flex-col items-center justify-center"
                    style={{
                      width: 58,
                      height: 54,
                      borderRadius: 6,
                      background: active ? TEAL : '#f6f8fa',
                      color: active ? '#fff' : '#5b6472',
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: active ? 600 : 400 }}>{day.label}</span>
                    <span className="mt-[2px]" style={{ fontSize: 11, opacity: 0.85 }}>{day.week}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2 space-y-2 px-3">
            {introDoctors.map((doctor) => (
              <div key={doctor.id} className="rounded-[8px] bg-white px-3 py-3">
                <div className="flex items-start gap-3">
                  {doctor.avatar ? (
                    <img src={doctor.avatar} alt="" style={{ width: 52, height: 52, borderRadius: 26, objectFit: 'cover' }} />
                  ) : (
                    <span className="flex items-center justify-center text-[15px] text-[#0f9c93]" style={{ width: 52, height: 52, borderRadius: 26, background: TEAL_LIGHT }}>
                      {doctor.name?.slice(0, 1)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div style={{ fontSize: 15.5, color: '#1f2937' }}>
                      {doctor.name}
                      <span className="ml-2" style={{ fontSize: 12.5, color: '#5b6472' }}>{doctor.title}</span>
                    </div>
                    <div className="mt-[3px]" style={{ fontSize: 12, color: '#8a94a6' }}>{normalizeDeptName(doctor.department)}</div>
                    <div className="mt-[4px] line-clamp-2" style={{ fontSize: 12, lineHeight: 1.7, color: '#5b6472' }}>
                      {doctor.specialty || '擅长常见精神心理疾病的诊治'}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div style={{ fontSize: 12, color: '#8a94a6' }}>
                    {dayList[introDay].key} {dayList[introDay].week}
                    <span className="ml-2" style={{ color: '#e8890c', fontWeight: 600 }}>¥20</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDoctor(doctor);
                        setView('doctor');
                      }}
                      className="text-[#5b6472]"
                      style={{ height: 28, padding: '0 12px', borderRadius: 14, border: '1px solid #e2e8f0', fontSize: 12 }}
                    >
                      医生主页
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDoctor(doctor);
                        setService('consult');
                        startForm();
                      }}
                      className="text-white"
                      style={{ height: 28, padding: '0 12px', borderRadius: 14, background: TEAL, fontSize: 12 }}
                    >
                      图文咨询
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {introDoctors.length === 0 && (
              <div className="rounded-[8px] bg-white py-10 text-center text-[12.5px] text-[#9aa4b2]">该科室暂无可咨询医生</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 知情同意（对齐录屏：互联网医院就诊风险告知书） ---------------- */
  if (view === 'notice') {
    return (
      <div className="patient-portal min-h-screen bg-white text-slate-800">
        <div className="mx-auto min-h-screen bg-white pb-[130px]" style={{ maxWidth: 460, margin: '0 auto' }}>
          <div className="flex items-center px-2" style={{ height: 44 }}>
            <button type="button" onClick={() => setView(activeDoctor ? 'doctor' : 'dept')} className="flex items-center justify-center text-[#333]" style={{ width: 36, height: 36 }}>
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
          {header(activeDept || '选择医生', () => setView('dept'))}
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

  /* ---------------- 医生主页（对齐录屏：头图 + 医生服务四卡 + 擅长/介绍/评价） ---------------- */
  if (view === 'doctor' && activeDoctor) {
    const doctor = activeDoctor;
    const doctorDept = normalizeDeptName(doctor.department);
    const serviceCards: Array<{ key: string; label: string; desc: string; icon: JSX.Element; onClick: () => void }> = [
      {
        key: 'consult',
        label: '图文咨询',
        desc: '图文交流，24 小时内回复',
        icon: <MessageSquareText size={18} />,
        onClick: () => {
          setService('consult');
          startForm();
        },
      },
      {
        key: 'followup',
        label: '图文复诊',
        desc: '复诊开药，需 3 个月内有就诊记录',
        icon: <ClipboardList size={18} />,
        onClick: () => {
          setService('followup');
          startForm();
        },
      },
      {
        key: 'reports',
        label: '报告解读',
        desc: '上传检查报告，医生为您解读',
        icon: <FileSearch size={18} />,
        onClick: () => {
          setService('consult');
          startForm();
        },
      },
      {
        key: 'nursing',
        label: '护理咨询',
        desc: '居家护理与康复指导',
        icon: <HeartPulse size={18} />,
        onClick: () => {
          setService('nursing');
          setView('quick');
        },
      },
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen bg-[#f5f7f9] pb-24" style={{ maxWidth: 460, margin: '0 auto' }}>
          <div style={{ background: 'linear-gradient(165deg,#4fd2c6 0%,#31bfb4 50%,#1faea3 100%)' }}>
            <div className="flex items-center px-2 text-white" style={{ height: 46 }}>
              <button type="button" onClick={() => setView('deptIntro')} className="flex items-center justify-center" style={{ width: 36, height: 36 }}>
                <ArrowLeft size={20} />
              </button>
              <div className="flex-1 text-center" style={{ fontSize: 17 }}>{doctorDept}</div>
              <button
                type="button"
                onClick={() => showToast('已关注该医生')}
                className="text-white"
                style={{ height: 26, padding: '0 10px', borderRadius: 13, border: '1px solid rgba(255,255,255,0.75)', fontSize: 12 }}
              >
                + 关注
              </button>
            </div>
            <div style={{ height: 74 }} />
          </div>

          <div className="mx-3 -mt-8 rounded-[10px] bg-white px-4 py-3" style={{ boxShadow: '0 8px 20px -16px rgba(15,42,74,0.55)' }}>
            <div className="flex items-start gap-3">
              {doctor.avatar ? (
                <img src={doctor.avatar} alt="" style={{ width: 58, height: 58, borderRadius: 29, objectFit: 'cover' }} />
              ) : (
                <span className="flex items-center justify-center text-[17px] text-[#0f9c93]" style={{ width: 58, height: 58, borderRadius: 29, background: TEAL_LIGHT }}>
                  {doctor.name?.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div style={{ fontSize: 18, fontWeight: 600, color: '#1f2937' }}>{doctor.name}</div>
                <div className="mt-[2px]" style={{ fontSize: 12.5, color: '#5b6472' }}>
                  {doctor.title}
                  <span className="mx-1 text-[#c3cad4]">|</span>
                  {doctorDept}
                </div>
              </div>
            </div>
            <div className="mt-3 line-clamp-2" style={{ fontSize: 12, lineHeight: 1.75, color: '#8a94a6' }}>
              擅长：{doctor.specialty || '常见精神心理疾病的诊断与治疗'}
            </div>
          </div>

          <div className="mx-3 mt-2 rounded-[10px] bg-white px-3 py-3">
            <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1f2937' }}>医生服务</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {serviceCards.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  className="flex items-start gap-2 rounded-[8px] px-3 py-3 text-left"
                  style={{ background: '#f6fbfa' }}
                >
                  <span className="mt-[2px] flex items-center justify-center rounded-full text-white" style={{ width: 30, height: 30, background: TEAL }}>
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block" style={{ fontSize: 13.5, color: '#1f2937' }}>{item.label}</span>
                    <span className="mt-[2px] block line-clamp-2" style={{ fontSize: 10.5, lineHeight: 1.5, color: '#8a94a6' }}>{item.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mx-3 mt-2 rounded-[10px] bg-white px-4 py-3">
            <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1f2937' }}>擅长</div>
            <p className="mt-2" style={{ fontSize: 12.5, lineHeight: 1.9, color: '#5b6472' }}>
              {doctor.specialty || '常见精神心理疾病的诊断与治疗'}
            </p>
          </div>

          <div className="mx-3 mt-2 rounded-[10px] bg-white px-4 py-3">
            <div style={{ fontSize: 14.5, fontWeight: 600, color: '#1f2937' }}>医生介绍</div>
            <p className="mt-2" style={{ fontSize: 12.5, lineHeight: 1.9, color: '#5b6472' }}>
              {doctor.bio || `${doctor.name}，${doctor.title || '医师'}，${doctorDept}。长期从事精神心理科临床工作，擅长常见精神心理疾病的规范化诊疗与随访管理。`}
            </p>
          </div>

          <div className="mx-3 mt-2 rounded-[10px] bg-white px-4 py-3">
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 14.5, fontWeight: 600, color: '#1f2937' }}>患者评价</span>
              <button type="button" onClick={() => showToast('暂无更多评价')} style={{ fontSize: 12, color: '#8a94a6' }}>
                查看全部 <ChevronRight size={12} className="inline" />
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {[
                { user: '李**', text: '医生回复很耐心，解释清楚，用药注意事项讲得很细。' },
                { user: '王**', text: '线上复诊很方便，不用来回跑医院，复诊开药很顺利。' },
              ].map((item) => (
                <div key={item.user} className="rounded-[8px]" style={{ background: '#f8fafb', padding: '8px 10px' }}>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 12, color: '#5b6472' }}>{item.user}</span>
                    <span style={{ fontSize: 11.5, color: '#e8890c' }}>★★★★★</span>
                  </div>
                  <div className="mt-[3px]" style={{ fontSize: 12, lineHeight: 1.7, color: '#7a8699' }}>{item.text}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2 border-t border-[#eef1f4] bg-white px-4 py-3" style={{ maxWidth: 460 }}>
            <button
              type="button"
              onClick={() => {
                setService('consult');
                startForm();
              }}
              className="w-full text-white"
              style={{ height: 44, borderRadius: 22, background: TEAL, fontSize: 15 }}
            >
              图文咨询 ¥20
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 病情描述 ---------------- */
  /* ---------------- 护理服务 / 自助开单：选项目 + 预约信息 ---------------- */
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
        onBack={() => setView('notice')}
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
              onClick={() => setRecordsOpen(true)}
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

      {recordsOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40" onClick={() => setRecordsOpen(false)}>
          <div
            className="max-h-[70vh] w-full max-w-[460px] overflow-y-auto rounded-t-[16px] bg-white px-4 pb-6 pt-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 text-center text-[15px] font-medium text-[#1f2937]">我的问诊记录</div>
            <div className="space-y-2">
              {records.map((item) => (
                <div key={item.id} className="rounded-[10px] border border-[#eef1f4] px-3 py-2.5">
                  <div className="flex items-center justify-between text-[13px] text-[#1f2937]">
                    <span>{SERVICE_META[item.service]?.label || '图文咨询'} · {item.dept}</span>
                    <span className="text-[11.5px] text-[#8a94a6]">{item.createdAt.slice(0, 10)}</span>
                  </div>
                  <div className="mt-1 text-[12px] text-[#5b6472]">接诊医生：{item.doctorName || '待分配'}</div>
                  <div className="mt-1 line-clamp-2 text-[11.5px] text-[#8a94a6]">{item.symptom}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 病情描述表单（对齐录屏：添加图片 + 就诊人 + 病情描述 + 症状项） ---------------- */
interface ConsultFormProps {
  dept: string;
  doctorName: string;
  service: IhService;
  patient: IhPatient | null;
  onBack: () => void;
  onToast?: (text: string) => void;
  onSubmit: (payload: { symptom: string; onset: string; past: string; family: string; allergy: string }) => void;
}

function ConsultForm({ dept, doctorName, service, patient, onBack, onToast, onSubmit }: ConsultFormProps) {
  const [symptom, setSymptom] = useState('');
  const [onset, setOnset] = useState('');
  const [duration, setDuration] = useState('');
  const [worse, setWorse] = useState('');
  const [past, setPast] = useState('');
  const [allergy, setAllergy] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');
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
    for (let i = 0; i < Math.min(files.length, 4 - images.length); i += 1) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      next.push(URL.createObjectURL(file));
    }
    if (next.length) setImages((prev) => [...prev, ...next].slice(0, 4));
  };

  const submit = () => {
    if (!symptom.trim()) {
      setError('请填写病情描述');
      return;
    }
    setError('');
    onSubmit({
      symptom: symptom.trim(),
      onset,
      past: [duration ? `症状持续：${duration}` : '', worse ? `病情变化：${worse}` : '', past ? `既往史：${past}` : '']
        .filter(Boolean)
        .join('；'),
      family: '',
      allergy,
    });
  };

  const fields: Array<{ label: string; value: string; set: (value: string) => void; placeholder: string }> = [
    { label: '症状', value: onset, set: setOnset, placeholder: '如：情绪低落、入睡困难、心慌' },
    { label: '持续时间', value: duration, set: setDuration, placeholder: '如：2 周 / 3 个月' },
    { label: '病情变化', value: worse, set: setWorse, placeholder: '如：逐渐加重 / 服药后好转' },
    { label: '当前用药', value: past, set: setPast, placeholder: '如：舍曲林 50mg 每日一次' },
    { label: '过敏史', value: allergy, set: setAllergy, placeholder: '如：青霉素过敏（无则填“无”）' },
  ];

  return (
    <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
      <div className="mx-auto min-h-screen bg-[#f5f7f9] pb-24" style={{ maxWidth: 460, margin: '0 auto' }}>
        <div
          className="sticky top-0 z-30 flex items-center px-2 text-white"
          style={{ height: 46, background: `linear-gradient(180deg, ${TEAL} 0%, ${TEAL_DARK} 100%)` }}
        >
          <button type="button" onClick={onBack} className="flex items-center justify-center" style={{ width: 36, height: 36 }}>
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 text-center" style={{ fontSize: 17 }}>病情描述</div>
          <div style={{ width: 36 }} />
        </div>

        <div className="px-3 pt-3">
          <div className="rounded-[8px] bg-white px-3 py-3">
            <div className="flex items-start justify-between">
              <div>
                <div style={{ fontSize: 14, color: '#1f2937' }}>添加图片</div>
                <div className="mt-[2px]" style={{ fontSize: 11, color: '#9aa4b2' }}>检查报告、化验单、患处照片（最多 4 张）</div>
              </div>
              <div className="flex items-center gap-1" style={{ fontSize: 11.5, color: '#9aa4b2' }}>
                <User size={13} />
                {patient?.name || '未选择'}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {images.map((src) => (
                <span key={src} className="relative overflow-hidden rounded-[6px] border border-[#e6eaee]" style={{ width: 74, height: 74 }}>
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
              {images.length < 4 && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-1 rounded-[6px] border border-dashed border-[#cfd6de] text-[#9aa4b2]"
                  style={{ width: 74, height: 74, fontSize: 11 }}
                >
                  <Upload size={18} />
                  上传图片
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
          </div>

          <div className="mt-2 rounded-[8px] bg-white px-3 py-3">
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 14, color: '#1f2937' }}>
                就诊人
                {patient?.name ? <span className="ml-2" style={{ fontSize: 12.5, color: '#5b6472' }}>{patient.name}</span> : null}
                {patient?.gender ? <span className="ml-1" style={{ fontSize: 12, color: '#8a94a6' }}>{patient.gender}</span> : null}
                {patient?.age ? <span className="ml-1" style={{ fontSize: 12, color: '#8a94a6' }}>{patient.age}岁</span> : null}
              </span>
              <button type="button" onClick={() => onToast?.('请在患者端首页「切换就诊人」')} style={{ fontSize: 12, color: TEAL }}>
                切换就诊人
              </button>
            </div>
            <div className="mt-[6px]" style={{ fontSize: 11.5, color: '#9aa4b2' }}>
              {SERVICE_META[service].label}
              {dept ? ` · ${dept}` : ''}
              {doctorName ? ` · ${doctorName}` : ''}
            </div>
          </div>

          <div className="mt-2 rounded-[8px] bg-white px-3 py-3">
            <div style={{ fontSize: 14, color: '#1f2937' }}>
              病情描述 <span style={{ color: '#e05252' }}>*</span>
            </div>
            <textarea
              value={symptom}
              onChange={(event) => setSymptom(event.target.value)}
              rows={5}
              placeholder="请详细描述本次就诊的主要症状、起病时间、诱因、既往治疗经过以及想要解决的问题"
              className="mt-2 w-full rounded-[6px] px-3 py-2 outline-none"
              style={{ background: '#f6f8fa', fontSize: 13, lineHeight: 1.8, border: '1px solid #eef1f4' }}
            />
            <div className="mt-[6px] text-right" style={{ fontSize: 11, color: '#b6bec9' }}>{symptom.length}/500</div>
          </div>

          <div ref={formRef} className="mt-2 rounded-[8px] bg-white px-3 py-1">
            {fields.map((field) => {
              const open = expanded === field.label;
              return (
                <div key={field.label} className="border-b border-[#f4f6f8] last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : field.label)}
                    className="flex w-full items-center py-[11px] text-left"
                  >
                    <span className="shrink-0" style={{ width: 76, fontSize: 13, color: '#1f2937' }}>{field.label}</span>
                    <span className="min-w-0 flex-1 truncate" style={{ fontSize: 12.5, color: field.value ? '#1f2937' : '#bec6d1' }}>
                      {field.value || '请填写'}
                    </span>
                    <ChevronRight
                      size={14}
                      style={{ color: '#c2cad4', transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}
                    />
                  </button>
                  {open && (
                    <div className="pb-3">
                      <input
                        autoFocus
                        value={field.value}
                        onChange={(event) => field.set(event.target.value)}
                        placeholder={field.placeholder}
                        className="h-[36px] w-full rounded-[6px] px-3 outline-none placeholder:text-[#bec6d1]"
                        style={{ background: '#f6f8fa', fontSize: 12.5, border: '1px solid #e6eaee' }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-2 rounded-[8px] px-3 py-2" style={{ background: '#f7fbfb', fontSize: 11.5, lineHeight: 1.85, color: '#7a8699' }}>
            提交后医生将在 24 小时内回复。线上问诊仅面向复诊患者，急危重症请立即到院急诊。
          </div>

          {error && <div className="mt-2 px-1" style={{ fontSize: 12, color: '#e05252' }}>{error}</div>}
        </div>

        <div className="fixed bottom-0 left-1/2 z-30 w-full -translate-x-1/2 border-t border-[#eef1f4] bg-white px-4 py-3" style={{ maxWidth: 460 }}>
          <button
            type="button"
            onClick={submit}
            className="w-full text-white"
            style={{ height: 44, borderRadius: 22, background: TEAL, fontSize: 15 }}
          >
            提交咨询
          </button>
        </div>
      </div>
    </div>
  );
}
