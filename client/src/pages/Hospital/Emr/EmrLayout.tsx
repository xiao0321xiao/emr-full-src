import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { EmrPatientProvider } from './EmrPatientContext';
import '../hospital-tables.css';
import {
  LayoutDashboard,
  FileText,
  Stethoscope,
  ClipboardList,
  Pill,
  Home as HomeIcon,
  ChevronDown,
  ChevronRight,
  Activity,
  Building2,
  FilePlus,
  FileSearch,
  Folder,
  HandHeart,
  ShieldCheck,
  Search,
  Bookmark,
  ScanLine,
  Building,
  User,
  MapPin,
  BookOpen,
  MessageSquare,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  path?: string;
  children?: { key: string; label: string; path: string }[];
}

const menuItems: MenuItem[] = [
  {
    key: 'dashboard',
    label: '工作台',
    icon: <LayoutDashboard size={18} />,
    path: '/hospital/emr/dashboard',
  },
  {
    key: 'outpatient',
    label: '门诊病历',
    icon: <FilePlus size={18} />,
    children: [
      { key: 'op-new', label: '新建门诊病历', path: '/hospital/emr/outpatient/new' },
      { key: 'op-list', label: '我的门诊病历', path: '/hospital/emr/outpatient/list' },
      { key: 'op-templates', label: '门诊病历模板', path: '/hospital/emr/outpatient/templates' },
      { key: 'op-docs', label: '门急诊文书', path: '/hospital/emr/outpatient-docs' },
    ],
  },
  {
    key: 'inpatient',
    label: '住院病历',
    icon: <Stethoscope size={18} />,
    children: [
      { key: 'ip-admission', label: '入院记录', path: '/hospital/emr/inpatient/admission' },
      { key: 'ip-readmission', label: '再次/多次入院记录', path: '/hospital/emr/inpatient/readmission' },
      { key: 'ip-record', label: '住院病历（大病历）', path: '/hospital/emr/inpatient/record' },
      { key: 'ip-first-course', label: '首次病程记录', path: '/hospital/emr/inpatient/first-course' },
      { key: 'ip-daily-course', label: '日常病程记录', path: '/hospital/emr/inpatient/daily-course' },
      { key: 'ip-rounds', label: '上级医师查房记录', path: '/hospital/emr/inpatient/rounds' },
      { key: 'ip-preop-summary', label: '术前小结', path: '/hospital/emr/inpatient/preop-summary' },
      { key: 'ip-postop-course', label: '术后首次病程', path: '/hospital/emr/inpatient/postop-course' },
      { key: 'ip-discussion', label: '疑难病例讨论', path: '/hospital/emr/inpatient/discussion' },
      { key: 'ip-shift', label: '交接班记录', path: '/hospital/emr/inpatient/shift' },
      { key: 'ip-transfer', label: '转科记录', path: '/hospital/emr/inpatient/transfer' },
      { key: 'ip-surgery', label: '手术记录', path: '/hospital/emr/inpatient/surgery' },
      { key: 'ip-anesthesia', label: '麻醉记录', path: '/hospital/emr/inpatient/anesthesia' },
      { key: 'ip-discharge', label: '出院小结', path: '/hospital/emr/inpatient/discharge-summary' },
      { key: 'ip-death', label: '死亡记录/死亡讨论', path: '/hospital/emr/inpatient/death' },
      { key: 'ip-docs', label: '住院病案文书', path: '/hospital/emr/inpatient-docs' },
    ],
  },
  {
    key: 'orders',
    label: '医嘱处方',
    icon: <Pill size={18} />,
    children: [
      { key: 'ord-long', label: '长期医嘱', path: '/hospital/emr/orders/long-term' },
      { key: 'ord-temp', label: '临时医嘱', path: '/hospital/emr/orders/temporary' },
      { key: 'ord-rx', label: '处方开具', path: '/hospital/emr/orders/prescription' },
      { key: 'ord-outpatient-rx', label: '门诊处方', path: '/hospital/emr/outpatient-prescription' },
      { key: 'ord-exec', label: '医嘱执行查询', path: '/hospital/emr/orders/execution' },
      { key: 'ord-docs', label: '医嘱处方文书', path: '/hospital/emr/orders-docs' },
    ],
  },
  {
    key: 'consent',
    label: '知情同意书',
    icon: <HandHeart size={18} />,
    children: [
      { key: 'cn-surgery', label: '手术同意书', path: '/hospital/emr/consent/surgery' },
      { key: 'cn-anesthesia', label: '麻醉同意书', path: '/hospital/emr/consent/anesthesia' },
      { key: 'cn-special', label: '特殊检查/治疗同意书', path: '/hospital/emr/consent/special' },
      { key: 'cn-selfpay', label: '自费项目同意书', path: '/hospital/emr/consent/self-pay' },
      { key: 'cn-critical', label: '病危/病重通知书', path: '/hospital/emr/consent/critical' },
      { key: 'cn-involuntary', label: '精神卫生法第三十条第二款 非自愿住院通知书', path: '/hospital/emr/consent/involuntary' },
      { key: 'cn-narcotics', label: '麻精药品院外使用知情同意书', path: '/hospital/emr/consent/narcotics' },
      { key: 'cn-docs', label: '全部知情同意书', path: '/hospital/emr/consent-docs' },
    ],
  },
  {
    key: 'specialty',
    label: '专科记录',
    icon: <Stethoscope size={18} />,
    children: [
      { key: 'sp-docs', label: '专科文书', path: '/hospital/emr/specialty-docs' },
    ],
  },
  {
    key: 'consultation',
    label: '会诊管理',
    icon: <MessageSquare size={18} />,
    children: [
      { key: 'cs-list', label: '会诊申请', path: '/hospital/emr/consultation' },
    ],
  },
  {
    key: 'quality',
    label: '病历质控',
    icon: <ShieldCheck size={18} />,
    children: [
      { key: 'qc-list', label: '质控评分', path: '/hospital/emr/quality/list' },
      { key: 'qc-defect', label: '缺陷管理', path: '/hospital/emr/quality/defect' },
      { key: 'qc-archive', label: '病历归档', path: '/hospital/emr/quality/archive' },
      { key: 'qc-final', label: '终末质控', path: '/hospital/emr/quality/final' },
    ],
  },
  {
    key: 'search',
    label: '病历检索',
    icon: <Search size={18} />,
    children: [
      { key: 'sr-patient', label: '按患者查', path: '/hospital/emr/search/patient' },
      { key: 'sr-diagnosis', label: '按诊断查', path: '/hospital/emr/search/diagnosis' },
      { key: 'sr-department', label: '按科室查', path: '/hospital/emr/search/department' },
    ],
  },
  {
    key: 'templates',
    label: '模板管理',
    icon: <Bookmark size={18} />,
    path: '/hospital/emr/templates',
  },
  {
    key: 'doc-center',
    label: '全部文书',
    icon: <BookOpen size={18} />,
    path: '/hospital/emr/center',
  },
];

function getCurrentDoctor() {
  try {
    const raw = localStorage.getItem('his_doctors');
    if (raw) {
      const doctors = JSON.parse(raw);
      if (Array.isArray(doctors) && doctors.length > 0) {
        const onDuty = doctors.find((d: { onDuty?: boolean; duty?: boolean }) => d.onDuty || d.duty);
        const target = onDuty || doctors[0];
        return {
          name: target.name || target.doctorName || '乐可',
          department: target.department || target.dept || '全科医学科',
        };
      }
    }
  } catch {
    /* ignore */
  }
  return { name: '乐可', department: '全科医学科' };
}

export default function EmrLayout() {
  const location = useLocation();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [doctor, setDoctor] = useState({ name: '乐可', department: '全科医学科' });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setDoctor(getCurrentDoctor());
  }, []);

  useEffect(() => {
    for (const item of menuItems) {
      if (item.children && item.children.some((c) => location.pathname.startsWith(c.path))) {
        setExpandedKey(item.key);
        return;
      }
    }
    setExpandedKey(null);
  }, [location.pathname]);

  const toggle = (key: string) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  const isActive = (path?: string, children?: { path: string }[]) => {
    if (path && location.pathname === path) return true;
    if (children && children.some((c) => location.pathname.startsWith(c.path))) return true;
    return false;
  };

  return (
    <div className="hospital-layout flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0 hidden md:flex">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">EMR 电子病历</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {menuItems.map((item) => (
            <div key={item.key}>
              {item.path ? (
                <NavLink
                  to={item.path}
                  className={`flex items-center px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                    location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-slate-200'
                  }`}
                >
                  <span className="mr-3">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ) : (
                <button
                  onClick={() => toggle(item.key)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                    isActive(item.path, item.children) ? 'text-blue-400' : 'text-slate-200'
                  }`}
                >
                  <span className="flex items-center">
                    <span className="mr-3">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {expandedKey === item.key ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              )}
              {item.children && expandedKey === item.key && (
                <div className="bg-slate-900/50">
                  {item.children.map((child) => (
                    <NavLink
                      key={child.key}
                      to={child.path}
                      className={`flex items-center pl-11 pr-4 py-2 text-sm hover:bg-slate-700 transition-colors ${
                        location.pathname.startsWith(child.path)
                          ? 'text-blue-400 bg-slate-700/50 border-l-2 border-blue-500'
                          : 'text-slate-400'
                      }`}
                    >
                      <Activity size={12} className="mr-2 opacity-60" />
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="border-t border-slate-700 p-3 space-y-2">
          <NavLink to="/his/dashboard" className="flex items-center text-sm text-slate-300 hover:text-white">
            <LayoutDashboard size={16} className="mr-2" />
            返回 HIS 系统
          </NavLink>
          <NavLink to="/hospital" className="flex items-center text-sm text-slate-300 hover:text-white">
            <HomeIcon size={16} className="mr-2" />
            返回医院导航
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* 移动端抽屉遮罩 */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/50 z-40 print:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* 移动端抽屉侧栏 */}
        <aside
          className={`md:hidden fixed top-0 left-0 h-full w-64 z-50 bg-slate-800 text-white flex flex-col transform transition-transform duration-300 print:hidden ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700 flex-shrink-0">
            <Building2 size={22} className="text-blue-400 mr-2 flex-shrink-0" />
            <span className="font-bold text-lg flex-1">EMR 电子病历</span>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-white hover:bg-slate-700 hover:text-white"
              onClick={() => setSidebarOpen(false)}
              aria-label="关闭菜单"
            >
              <X size={18} />
            </Button>
          </div>
          <nav className="flex-1 overflow-y-auto py-2 min-h-0">
            {menuItems.map((item) => (
              <div key={item.key}>
                {item.path ? (
                  <NavLink
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                      location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-slate-200'
                    }`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ) : (
                  <button
                    onClick={() => toggle(item.key)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                      isActive(item.path, item.children) ? 'text-blue-400' : 'text-slate-200'
                    }`}
                  >
                    <span className="flex items-center">
                      <span className="mr-3">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {expandedKey === item.key ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                )}
                {item.children && expandedKey === item.key && (
                  <div className="bg-slate-900/50">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.key}
                        to={child.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center pl-11 pr-4 py-2 text-sm hover:bg-slate-700 transition-colors ${
                          location.pathname.startsWith(child.path)
                            ? 'text-blue-400 bg-slate-700/50 border-l-2 border-blue-500'
                            : 'text-slate-400'
                        }`}
                      >
                        <Activity size={12} className="mr-2 opacity-60" />
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="border-t border-slate-700 p-3 space-y-2">
            <NavLink to="/his/dashboard" onClick={() => setSidebarOpen(false)} className="flex items-center text-sm text-slate-300 hover:text-white">
              <LayoutDashboard size={16} className="mr-2" />
              返回 HIS 系统
            </NavLink>
            <NavLink to="/hospital" onClick={() => setSidebarOpen(false)} className="flex items-center text-sm text-slate-300 hover:text-white">
              <HomeIcon size={16} className="mr-2" />
              返回医院导航
            </NavLink>
          </div>
        </aside>

        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          {/* 移动端菜单按钮 */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden w-9 h-9 mr-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen(true)}
            aria-label="打开EMR菜单"
          >
            <Menu size={18} />
          </Button>
          <span className="text-sm text-slate-500 md:inline hidden">当前位置：EMR 电子病历系统</span>
          <span className="text-sm font-medium text-slate-700 md:hidden">EMR 电子病历</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <NavLink
              to="/hospital"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              <MapPin size={14} />
              🏥 医院导航
            </NavLink>
            <span className="flex items-center gap-1">
              <User size={14} className="text-blue-600" />
              主治医师：{doctor.name}
            </span>
            <span className="flex items-center gap-1">
              <Building size={14} className="text-blue-600" />
              科室：{doctor.department}
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><EmrPatientProvider><Outlet /></EmrPatientProvider></main>
      </div>
    </div>
  );
}
