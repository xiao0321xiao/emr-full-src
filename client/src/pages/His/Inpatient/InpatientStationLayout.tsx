import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { EmrPatientProvider } from '@client/src/pages/Hospital/Emr/EmrPatientContext';
import {
  BedDouble,
  ClipboardList,
  FileText,
  Stethoscope,
  Syringe,
  Pill,
  LogOut,
  ArrowLeftRight,
  FileBarChart,
  FileBadge,
  Scissors,
  UserRound,
  LayoutGrid,
} from 'lucide-react';

interface StationNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

interface StationNavGroup {
  title: string;
  items: StationNavItem[];
}

const groups: StationNavGroup[] = [
  {
    title: '住院管理',
    items: [
      { to: '/hospital/inpatient-station', label: '住院工作台', icon: <LayoutGrid size={16} />, end: true },
      { to: '/hospital/inpatient-station/admission', label: '办理住院', icon: <BedDouble size={16} /> },
      { to: '/hospital/inpatient-station/list', label: '在院患者', icon: <ClipboardList size={16} />, end: true },
      { to: '/hospital/inpatient-station/beds', label: '床位管理', icon: <BedDouble size={16} /> },
      { to: '/hospital/inpatient-station/transfer', label: '转科转床', icon: <ArrowLeftRight size={16} /> },
      { to: '/hospital/inpatient-station/discharge', label: '办理出院', icon: <LogOut size={16} /> },
    ],
  },
  {
    title: '住院病历',
    items: [
      { to: '/hospital/inpatient-station/emr/inpatient-record', label: '住院病历', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/daily-course', label: '日常病程记录', icon: <Stethoscope size={16} /> },
      { to: '/hospital/inpatient-station/course-record', label: '病程记录（合并成册）', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/first-course', label: '首次病程记录', icon: <FileBarChart size={16} /> },
      { to: '/hospital/inpatient-station/emr/rounds', label: '查房记录', icon: <UserRound size={16} /> },
      { to: '/hospital/inpatient-station/emr/preop-summary', label: '术前小结', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/surgery-note', label: '手术记录', icon: <Scissors size={16} /> },
      { to: '/hospital/inpatient-station/emr/postop-course', label: '术后首次病程记录', icon: <Stethoscope size={16} /> },
      { to: '/hospital/inpatient-station/emr/discussion', label: '疑难病例讨论', icon: <UserRound size={16} /> },
      { to: '/hospital/inpatient-station/emr/shift', label: '交接班记录', icon: <ArrowLeftRight size={16} /> },
      { to: '/hospital/inpatient-station/emr/death-record', label: '死亡记录', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/admission-note', label: '入院记录', icon: <FileText size={16} /> },
      { to: '/hospital/inpatient-station/emr/discharge-summary', label: '出院小结', icon: <FileBarChart size={16} /> },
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

/* 住院工作站子页加载/渲染失败时，兜底显示可操作的错误卡片，绝不留下整片白屏 */
class StationErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  componentDidCatch(error: Error) {
    this.setState({ error });
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-slate-200 bg-white px-6 text-center">
          <div className="text-base font-semibold text-slate-800">该住院页面加载失败</div>
          <div className="max-w-xl break-all text-xs text-slate-500">
            {this.state.error.message || '未知错误'}
          </div>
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

export default function InpatientStationLayout() {
  /* 兜底：子目录点下去 6 秒还没换页（分包卡住/页面挂在 Suspense），直接整页跳转，避免“点了没反应” */
  const guardNav = (to: string) => {
    const from = window.location.pathname;
    window.setTimeout(() => {
      if (window.location.pathname === from) {
        window.location.assign(to);
      }
    }, 6000);
  };
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* 左侧目录树单独滚动，右侧病案子页单独滚动；两者互不带着对方上下跑 */}
      <aside className="h-screen w-[232px] shrink-0 overflow-y-auto overscroll-contain border-r border-slate-200 bg-white">
        <div className="sticky top-0 z-20 border-b border-slate-100 bg-white px-3 py-3">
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
        <div className="px-2 py-2">
          {groups.map((group, gi) => (
            <div key={group.title} className={gi > 0 ? 'mt-3' : 'mt-1'}>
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
                        isActive
                          ? 'bg-blue-50 font-semibold text-blue-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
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
      </aside>
      <main className="h-screen min-w-0 flex-1 overflow-y-auto overscroll-contain p-4">
        {/* 住院病历子目录直接复用 EMR 页面，必须提供同一个患者上下文；
            否则日常病程、首次病程等页面调用 useEmrPatient() 会直接抛错，切患者时表头也不刷新。 */}
        <EmrPatientProvider>
          <StationErrorBoundary>
            <Outlet />
          </StationErrorBoundary>
        </EmrPatientProvider>
      </main>
    </div>
  );
}
