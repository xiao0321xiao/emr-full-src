/**
 * 互联网医院（患者端）
 * ------------------------------------------------------------
 * 按湘雅二院互联网医院小程序的路子做：青绿主题、白卡片、宫格入口。
 * 覆盖：专区首页 → 科室列表（科室介绍弹层）→ 医生列表 → 医生主页
 *      → 病情描述（上传图片/症状/既往史/家族史/过敏史）→ 风险告知 → 提交 → 已提交
 * 图文复诊、视频诊复用同一条链路，只是入口文案与提示不同。
 * 提交记录落到本机 localStorage，刷新后「我的问诊」仍能看到。
 */
import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  FileSearch,
  FlaskConical,
  HeartPulse,
  Hospital,
  MessageSquareText,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
  Upload,
  Video,
} from 'lucide-react';
import { useDoctors } from '@client/src/hooks/useDoctors';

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

type IhView = 'home' | 'dept' | 'doctors' | 'doctor' | 'quick' | 'form' | 'done';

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

export default function InternetHospitalPage({ patient, onBack, onOpenReports, initialService }: InternetHospitalProps) {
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
    setDeptIntroOpen(true);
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
    setView('form');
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
    const grid: Array<{ key: IhService; label: string; icon: JSX.Element }> = [
      { key: 'consult', label: '图文咨询', icon: <MessageSquareText size={24} /> },
      { key: 'followup', label: '图文复诊', icon: <ClipboardList size={24} /> },
      { key: 'video', label: '视频问诊', icon: <Video size={24} /> },
      { key: 'nursing', label: '护理服务', icon: <HeartPulse size={24} /> },
      { key: 'self-order', label: '自助开单', icon: <FlaskConical size={24} /> },
      { key: 'reports', label: '报告查询', icon: <FileSearch size={24} /> },
    ];

    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f7f9] pb-16">
          {header('互联网医院', onBack)}

          <div className="px-3 pt-3">
            <div className="flex h-[38px] items-center gap-2 rounded-full bg-white px-4 shadow-[0_2px_10px_-6px_rgba(15,42,74,0.3)]">
              <Search size={16} className="text-[#9aa4b2]" />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索医生、科室、疾病"
                className="h-full flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#a8b0bd]"
              />
            </div>
          </div>

          <section className="mx-3 mt-3 rounded-[12px] bg-white px-4 py-4">
            <div className="flex items-center gap-2 text-[15px] font-semibold" style={{ color: TEAL }}>
              <Stethoscope size={18} />
              互联网医院操作手册
            </div>
            <p className="mt-2 text-[12.5px] leading-[1.9] text-[#5b6472]">
              互联网医院是本院的线上诊疗渠道：选择科室与医生，填写病情描述并上传检查资料，医生会在 24 小时内回复。
              线上问诊不替代线下面诊，出现急症请立即到急诊就诊。
            </p>
            <button
              type="button"
              onClick={() => setRecordsOpen(true)}
              className="mt-3 inline-flex h-[30px] items-center rounded-full px-3 text-[12px]"
              style={{ background: TEAL_LIGHT, color: TEAL_DARK }}
            >
              我的问诊记录（{records.length}）
            </button>
          </section>

          <section className="mx-3 mt-3 rounded-[12px] bg-white px-2 py-4">
            <div className="grid grid-cols-3 gap-y-4">
              {grid.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => openService(item.key)}
                  className="flex flex-col items-center gap-2"
                >
                  <span
                    className="flex h-[52px] w-[52px] items-center justify-center rounded-full"
                    style={{ background: TEAL_LIGHT, color: TEAL_DARK }}
                  >
                    {item.icon}
                  </span>
                  <span className="text-[12px] text-[#333]">{item.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mx-3 mt-3 rounded-[12px] bg-white px-4 py-4">
            <h3 className="text-[15px] font-semibold text-[#1f2937]">我的医生</h3>
            <div className="mt-2 flex items-center justify-between rounded-[10px] bg-[#f7fbfb] px-3 py-3">
              <div className="min-w-0">
                <div className="text-[13px] text-[#333]">
                  当前就诊人：{patient?.name || '未选择'}
                  {patient?.patientNo ? <span className="ml-2 text-[12px] text-[#8a94a6]">卡号 {patient.patientNo}</span> : null}
                </div>
                <div className="mt-1 text-[11.5px] text-[#8a94a6]">线上问诊使用当前就诊人的健康档案</div>
              </div>
              <button
                type="button"
                onClick={() => openService('consult')}
                className="ml-3 shrink-0 rounded-full px-3 py-1.5 text-[12px] text-white"
                style={{ background: TEAL }}
              >
                去咨询
              </button>
            </div>
          </section>

          <section className="mx-3 mt-3 rounded-[12px] bg-white px-4 py-4">
            <h3 className="text-[15px] font-semibold text-[#1f2937]">名医推荐</h3>
            <div className="mt-2 space-y-2">
              {famousDoctors.map((doctor) => (
                <button
                  key={doctor.id}
                  type="button"
                  onClick={() => {
                    setActiveDept(normalizeDeptName(doctor.department));
                    setService('consult');
                    pickDoctor(doctor);
                  }}
                  className="flex w-full items-center gap-3 rounded-[10px] border border-[#eef1f4] px-3 py-2.5 text-left"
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
                    <div className="mt-0.5 truncate text-[12px] text-[#8a94a6]">{normalizeDeptName(doctor.department)}</div>
                    <div className="mt-0.5 line-clamp-1 text-[11.5px] text-[#8a94a6]">{doctor.specialty}</div>
                  </div>
                  <ChevronRight size={16} className="shrink-0 text-[#c3cad4]" />
                </button>
              ))}
              {famousDoctors.length === 0 && (
                <div className="py-6 text-center text-[12.5px] text-[#9aa4b2]">医生信息加载中…</div>
              )}
            </div>
          </section>

          <p className="mx-4 mb-6 mt-4 text-[11.5px] leading-[1.9] text-[#9aa4b2]">
            互联网医院为复诊患者提供线上诊疗服务，初诊、急危重症请到院就诊。
            线上开具的处方经药师审核后可在院内药房取药或选择配送。
          </p>
        </div>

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

  /* ---------------- 科室列表 ---------------- */
  if (view === 'dept') {
    const meta = SERVICE_META[service];
    const visible = keyword.trim()
      ? departments.filter((item) => item.name.includes(keyword.trim()))
      : departments;
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-10">
          {header(meta.label, () => setView('home'))}
          <div className="px-3 pt-3">
            <div className="flex h-[36px] items-center gap-2 rounded-full bg-[#f2f4f6] px-4">
              <Search size={15} className="text-[#9aa4b2]" />
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索科室"
                className="h-full flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#a8b0bd]"
              />
            </div>
            <p className="mt-2 px-1 text-[11.5px] text-[#8a94a6]">{meta.tip}</p>
          </div>
          <div className="mt-2 divide-y divide-[#f0f2f5]">
            {visible.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => pickDept(item.name)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left"
              >
                <div>
                  <div className="text-[14px] text-[#1f2937]">{item.name}</div>
                  <div className="mt-0.5 text-[11.5px] text-[#9aa4b2]">{item.count} 位医生可咨询</div>
                </div>
                <ChevronRight size={16} className="text-[#c3cad4]" />
              </button>
            ))}
            {visible.length === 0 && (
              <div className="py-14 text-center text-[12.5px] text-[#9aa4b2]">没有匹配的科室</div>
            )}
          </div>
        </div>

        {deptIntroOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-6">
            <div className="w-full max-w-[320px] rounded-[14px] bg-white px-5 pb-4 pt-5">
              <div className="text-center text-[15px] font-medium text-[#1f2937]">{activeDept}</div>
              <p className="mt-3 text-[12.5px] leading-[1.9] text-[#5b6472]">
                {activeDept}是本院的临床科室，提供门诊、住院与线上复诊服务。
                线上问诊仅面向已在本院就诊过的复诊患者；初诊、急危重症请到院就诊。
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setDeptIntroOpen(false)}
                  className="h-[38px] flex-1 rounded-full border border-[#dfe4ea] text-[13px] text-[#5b6472]"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={confirmDept}
                  className="h-[38px] flex-1 rounded-full text-[13px] text-white"
                  style={{ background: TEAL }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ---------------- 医生列表 ---------------- */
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

  /* ---------------- 医生主页 ---------------- */
  if (view === 'doctor' && activeDoctor) {
    const actions: Array<{ key: IhService; label: string; icon: JSX.Element }> = [
      { key: 'consult', label: '图文咨询', icon: <MessageSquareText size={20} /> },
      { key: 'followup', label: '图文复诊', icon: <ClipboardList size={20} /> },
      { key: 'video', label: '视频问诊', icon: <Video size={20} /> },
    ];
    return (
      <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-10">
          {header('医生主页', () => setView('doctors'))}
          <div className="px-4 py-4">
            <div className="flex items-center gap-3">
              {activeDoctor.avatar ? (
                <img src={activeDoctor.avatar} alt="" className="h-[58px] w-[58px] rounded-full object-cover" />
              ) : (
                <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#e7f8f6] text-[16px] text-[#0f9c93]">
                  {activeDoctor.name?.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0">
                <div className="text-[17px] font-semibold text-[#1f2937]">{activeDoctor.name}</div>
                <div className="mt-0.5 text-[12.5px] text-[#5b6472]">
                  {activeDoctor.title} · {normalizeDeptName(activeDoctor.department)}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {actions.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setService(item.key);
                    startForm();
                  }}
                  className="flex flex-col items-center gap-1.5 rounded-[10px] py-3"
                  style={{ background: TEAL_LIGHT, color: TEAL_DARK }}
                >
                  {item.icon}
                  <span className="text-[12px]">{item.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-5">
              <div className="text-[14px] font-medium text-[#1f2937]">擅长</div>
              <p className="mt-2 text-[12.5px] leading-[1.9] text-[#5b6472]">{activeDoctor.specialty || '暂无'}</p>
            </div>
            <div className="mt-4">
              <div className="text-[14px] font-medium text-[#1f2937]">医生简介</div>
              <p className="mt-2 text-[12.5px] leading-[1.9] text-[#5b6472]">{activeDoctor.bio || '暂无简介'}</p>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-[10px] bg-[#f7fbfb] px-3 py-3 text-[11.5px] leading-[1.8] text-[#7a8699]">
              <ShieldCheck size={15} className="mt-0.5 shrink-0" style={{ color: TEAL }} />
              线上问诊仅面向复诊患者，医生会在 24 小时内回复；急危重症请立即到院急诊。
            </div>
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

  if (view === 'form') {    return (
      <ConsultForm
        dept={activeDept}
        doctorName={activeDoctor?.name || ''}
        service={service}
        onBack={() => setView(activeDoctor ? 'doctor' : 'home')}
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

/* ---------------- 病情描述表单 ---------------- */
interface ConsultFormProps {
  dept: string;
  doctorName: string;
  service: IhService;
  onBack: () => void;
  onSubmit: (payload: { symptom: string; onset: string; past: string; family: string; allergy: string }) => void;
}

function ConsultForm({ dept, doctorName, service, onBack, onSubmit }: ConsultFormProps) {
  const [symptom, setSymptom] = useState('');
  const [onset, setOnset] = useState('');
  const [past, setPast] = useState('');
  const [family, setFamily] = useState('');
  const [allergy, setAllergy] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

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
      setError('请填写症状描述');
      return;
    }
    if (!agreed) {
      setError('请先阅读并同意《互联网医院就诊风险告知书》');
      return;
    }
    setError('');
    onSubmit({ symptom: symptom.trim(), onset, past, family, allergy });
  };

  return (
    <div className="patient-portal min-h-screen bg-[#f5f7f9] text-slate-800">
      <div className="mx-auto min-h-screen max-w-[460px] bg-white pb-24">
        <div
          className="sticky top-0 z-30 flex h-[46px] items-center px-2 text-white"
          style={{ background: `linear-gradient(180deg, ${TEAL} 0%, ${TEAL_DARK} 100%)` }}
        >
          <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 text-center text-[17px] font-medium">病情描述</div>
          <div className="h-9 w-9" />
        </div>

        <div className="px-4 pt-3 text-[12px] text-[#8a94a6]">
          {SERVICE_META[service].label} · {dept || '未选科室'}
          {doctorName ? ` · ${doctorName}` : ''}
        </div>

        <div className="mt-3 px-4">
          <div className="text-[13px] font-medium text-[#1f2937]">
            上传图片 <span className="text-[11.5px] font-normal text-[#9aa4b2]">（检查报告、化验单、患处照片，最多 4 张）</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {images.map((src) => (
              <span key={src} className="relative h-[72px] w-[72px] overflow-hidden rounded-[8px] border border-[#e6eaee]">
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((item) => item !== src))}
                  className="absolute right-0 top-0 flex h-[18px] w-[18px] items-center justify-center bg-black/55 text-[11px] text-white"
                >
                  ×
                </button>
              </span>
            ))}
            {images.length < 4 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-[72px] w-[72px] flex-col items-center justify-center gap-1 rounded-[8px] border border-dashed border-[#cfd6de] text-[11px] text-[#9aa4b2]"
              >
                <Upload size={18} />
                上传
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

        <div className="mt-4 px-4">
          <div className="text-[13px] font-medium text-[#1f2937]">
            症状描述 <span className="text-[#e05252]">*</span>
          </div>
          <textarea
            value={symptom}
            onChange={(event) => setSymptom(event.target.value)}
            rows={5}
            placeholder="请描述主要症状、持续时间、诱因、目前用药与想要解决的问题"
            className="mt-2 w-full rounded-[8px] border border-[#e6eaee] px-3 py-2.5 text-[13px] leading-[1.8] outline-none focus:border-[#18b7ad]"
          />
        </div>

        {[
          { label: '起病时间', value: onset, set: setOnset, placeholder: '如：3 天前 / 3 个月' },
          { label: '既往史', value: past, set: setPast, placeholder: '如：高血压 5 年，规律服药' },
          { label: '家族史', value: family, set: setFamily, placeholder: '如：父亲有糖尿病' },
          { label: '过敏史', value: allergy, set: setAllergy, placeholder: '如：青霉素过敏' },
        ].map((field) => (
          <div key={field.label} className="mt-3 px-4">
            <div className="text-[13px] font-medium text-[#1f2937]">{field.label}</div>
            <input
              value={field.value}
              onChange={(event) => field.set(event.target.value)}
              placeholder={field.placeholder}
              className="mt-2 h-[38px] w-full rounded-[8px] border border-[#e6eaee] px-3 text-[13px] outline-none focus:border-[#18b7ad]"
            />
          </div>
        ))}

        <label className="mt-5 flex items-start gap-2 px-4 text-[11.5px] leading-[1.8] text-[#5b6472]">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            className="mt-1 h-[14px] w-[14px]"
          />
          <span>
            我已阅读并同意《互联网医院就诊风险告知书》：线上问诊仅面向复诊患者，医生不开具麻醉药品与精神药品，
            病情变化或出现急症请及时到院就诊。
          </span>
        </label>

        {error && <div className="mt-3 px-4 text-[12px] text-[#e05252]">{error}</div>}
      </div>

      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[460px] -translate-x-1/2 border-t border-[#eef1f4] bg-white px-4 py-3">
        <button
          type="button"
          onClick={submit}
          className="h-[44px] w-full rounded-full text-[15px] text-white"
          style={{ background: TEAL }}
        >
          提交咨询
        </button>
      </div>
    </div>
  );
}
