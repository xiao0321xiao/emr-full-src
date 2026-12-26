import React, { Component, type ReactNode, useEffect, useRef } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { EmrPatientProvider } from './Emr/EmrPatientContext';
import '../Hospital/hospital-tables.css';
import {
  FolderOpen,
  BedDouble,
  ClipboardList,
  FileBadge,
  FileChartColumnIncreasing,
  FileSearch,
  FileText,
  House,
  LayoutGrid,
  LogOut,
  ArrowLeftRight,
  MessageSquare,
  Pill,
  Plus,
  Scissors,
  Stethoscope,
  Syringe,
  UserRound,
} from 'lucide-react';

interface MenuGroup {
  title: string;
  items: { to: string; label: string; icon: ReactNode; end?: boolean }[];
}

const groups: MenuGroup[] = [
  {
    title: '住院管理',
    items: [
      { to: '/hospital/inpatient-station', label: '住院工作台', icon: <LayoutGrid size={16} />, end: true },
      { to: '/hospital/inpatient-station/doc-center', label: '历史文书中心', icon: <FileSearch size={16} /> },
      { to: '/hospital/inpatient-station/admission', label: '办理住院', icon: <BedDouble size={16} /> },
      { to: '/hospital/inpatient-station/list', label: '在院患者', icon: <ClipboardList size={16} />, end: true },
      { to: '/hospital/inpatient-station/beds', label: '床位管理', icon: <BedDouble size={16} /> },
      { to: '/hospital/inpatient-station/transfer', label: '转科转床', icon: <ArrowLeftRight size={16} /> },
      { to: '/hospital/inpatient-station/discharge', label: '办理出院', icon: <LogOut size={16} /> },
      { to: '/hospital/inpatient-station/discharged-archive', label: '出院病历调阅', icon: <FolderOpen size={16} /> },
    ],
  },
  {
    title: '住院病历',
    items: [
      { to: '/hospital/inpatient-station/emr/inpatient-record', label: '住院病历', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/record-home', label: '住院病案首页', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/daily-course', label: '日常病程记录', icon: <Stethoscope size={16} /> },
      { to: '/hospital/inpatient-station/course-record', label: '病程记录（合并成册）', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/first-course', label: '首次病程记录', icon: <FileChartColumnIncreasing size={16} /> },
      { to: '/hospital/inpatient-station/emr/rounds', label: '查房记录', icon: <UserRound size={16} /> },
      { to: '/hospital/inpatient-station/emr/consultation-note', label: '会诊记录', icon: <MessageSquare size={16} /> },
      { to: '/hospital/inpatient-station/emr/preop-summary', label: '术前小结', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/surgery-note', label: '手术记录', icon: <Scissors size={16} /> },
      { to: '/hospital/inpatient-station/emr/postop-course', label: '术后首次病程记录', icon: <Stethoscope size={16} /> },
      { to: '/hospital/inpatient-station/emr/discussion', label: '疑难病例讨论', icon: <UserRound size={16} /> },
      { to: '/hospital/inpatient-station/emr/shift', label: '交接班记录', icon: <ArrowLeftRight size={16} /> },
      { to: '/hospital/inpatient-station/emr/death-record', label: '死亡记录', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/admission-note', label: '入院记录', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/discharge-summary', label: '出院小结', icon: <FileChartColumnIncreasing size={16} /> },
      { to: '/hospital/inpatient-station/emr/discharge-record', label: '出院记录', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/discharge-diagnosis', label: '出院疾病诊断书', icon: <FileBadge size={16} /> },
    ],
  },
  {
    title: '知情同意书',
    items: [
      { to: '/hospital/inpatient-station/emr/consent/surgery', label: '手术知情同意书', icon: <Scissors size={16} /> },
      { to: '/hospital/inpatient-station/emr/consent/anesthesia', label: '麻醉知情同意书', icon: <Syringe size={16} /> },
      { to: '/hospital/inpatient-station/emr/consent/special', label: '特殊检查治疗同意书', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/consent/self-pay', label: '自费项目同意书', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/consent/critical', label: '病危通知书', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/consent/involuntary', label: '非自愿住院同意书', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/consent/narcotics', label: '麻醉药品知情同意书', icon: <Pill size={16} /> },
    ],
  },
  {
    title: '医嘱处方',
    items: [
      { to: '/hospital/inpatient-station/orders', label: '医嘱工作台', icon: <Syringe size={16} /> },
      { to: '/hospital/inpatient-station/orders/long-term', label: '长期医嘱单', icon: <ClipboardList size={16} /> },
      { to: '/hospital/inpatient-station/orders/temporary', label: '临时医嘱单', icon: <ClipboardList size={16} /> },
      { to: '/hospital/inpatient-station/orders/execution', label: '医嘱执行', icon: <Syringe size={16} /> },
      { to: '/hospital/inpatient-station/prescription', label: '住院处方', icon: <Pill size={16} /> },
    ],
  },
];

class StationErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  componentDidCatch(error: Error) {
    const message = String(error?.message || '');
    const isChunkError = /dynamically imported module|Importing a module script failed|Loading chunk/i.test(message);
    if (isChunkError && typeof window !== 'undefined') {
      try {
        const lastReload = Number(sessionStorage.getItem('emr_chunk_auto_reload_at') || '0');
        if (Date.now() - lastReload > 10000) {
          sessionStorage.setItem('emr_chunk_auto_reload_at', String(Date.now()));
          window.location.reload();
          return;
        }
      } catch {
        // 无法访问 sessionStorage 时仍展示原错误页
      }
    }
    this.setState({ error });
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-slate-200 bg-white px-6 text-center">
          <div className="text-base font-semibold text-slate-800">该住院页面加载失败</div>
          <div className="max-w-xl break-all text-xs text-slate-500">{this.state.error.message || '未知错误'}</div>
          <button
            type="button"
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            onClick={() => {
              this.setState({ error: null });
              window.location.reload();
            }}
          >
            重新加载
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function InpatientStationLayout() {
  const asideRef = useRef<HTMLElement | null>(null);

  /* 兜底：子目录点下去 6 秒还没换页（分包卡住/页面挂在 Suspense），直接整页跳转，避免“点了没反应” */
  const guardNav = (to: string) => {
    const from = window.location.pathname;
    window.setTimeout(() => {
      if (window.location.pathname === from) {
        window.location.assign(to);
      }
    }, 6000);
  };

  useEffect(() => {
    const aside = asideRef.current;
    if (!aside) return;
    const key = 'inpatient-station-aside-scroll';
    const saved = Number(sessionStorage.getItem(key) || '0');
    const onScroll = () => sessionStorage.setItem(key, String(aside.scrollTop));
    let attempts = 0;
    let stopped = false;
    /* 新页面首次渲染时侧栏内容高度可能还没撑开，直接设置会被夹到 0；
       连续几帧重试，恢复成功后再监听滚动，避免初始 0 覆盖已保存位置。 */
    const restore = () => {
      if (stopped) return;
      if (saved > 0) aside.scrollTop = saved;
      if (saved > 0 && Math.abs(aside.scrollTop - saved) > 1 && attempts < 10) {
        attempts += 1;
        window.setTimeout(restore, 60);
        return;
      }
      stopped = true;
      aside.addEventListener('scroll', onScroll, { passive: true });
    };
    window.requestAnimationFrame(restore);
    return () => {
      stopped = true;
      aside.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <aside className="flex h-screen w-[232px] shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="shrink-0 border-b border-slate-100 bg-white px-3 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <LayoutGrid size={16} />
            </span>
            <div>
              <div className="text-[15px] font-bold text-slate-900">住院工作站</div>
              <div className="text-[10px] text-slate-500">独立板块 · 数据与原住院管理互通</div>
            </div>
          </div>
        </div>
        <div ref={asideRef} className="hide-scrollbar flex-1 overflow-y-auto overscroll-contain px-2 py-2">
          {groups.map((group, index) => (
            <div key={group.title} className={index > 0 ? 'mt-3' : 'mt-1'}>
              <div className="flex items-center gap-1 px-2 pb-1 text-[12px] font-bold tracking-wide text-slate-500">
                <span className="h-3 w-0.5 rounded bg-emerald-500" />
                {group.title}
              </div>
              <nav className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => guardNav(item.to)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] transition ${
                        isActive ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    <span className="text-slate-400">{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
        <div className="shrink-0 border-t border-slate-200 p-2">
          <Link
            to="/hospital"
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-slate-600 transition hover:bg-slate-50 hover:text-emerald-700"
            title="返回医院导航"
          >
            <House size={16} />
            返回医院导航
          </Link>
        </div>
      </aside>
      <main className="h-screen min-w-0 flex-1 overflow-y-auto overscroll-contain p-4">
        <EmrPatientProvider>
          <StationErrorBoundary>
            <Outlet />
          </StationErrorBoundary>
        </EmrPatientProvider>
      </main>
    </div>
  );
}

export default InpatientStationLayout;
