import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import '../hospital-tables.css';
import { EmrPatientProvider } from '../Emr/EmrPatientContext';
import {
  LayoutDashboard,
  CalendarClock,
  FileText,
  Receipt,
  Package,
  Home as HomeIcon,
  Building2,
  Activity,
  ClipboardList,
  Stethoscope,
  HeartPulse,
  BarChart3,
  ChevronDown,
  ChevronRight,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import CurrentUserSwitcher from '@client/src/components/CurrentUserSwitcher';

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
    path: '/hospital/or/dashboard',
  },
  {
    key: 'schedule',
    label: '手术排班',
    icon: <CalendarClock size={18} />,
    path: '/hospital/or/schedule',
  },
  {
    key: 'request',
    label: '手术申请',
    icon: <ClipboardList size={18} />,
    path: '/hospital/or/surgery-request',
  },
  {
    key: 'preop',
    label: '术前访视',
    icon: <Stethoscope size={18} />,
    path: '/hospital/or/preop-visit',
  },
  {
    key: 'anesthesia',
    label: '麻醉记录',
    icon: <Activity size={18} />,
    path: '/hospital/or/anesthesia',
  },
  {
    key: 'record',
    label: '手术记录',
    icon: <FileText size={18} />,
    path: '/hospital/or/surgery-record',
  },
  {
    key: 'pacu',
    label: '术后复苏',
    icon: <HeartPulse size={18} />,
    path: '/hospital/or/pacu',
  },
  {
    key: 'billing',
    label: '手术费用',
    icon: <Receipt size={18} />,
    path: '/hospital/or/billing',
  },
  {
    key: 'consumables',
    label: '耗材管理',
    icon: <Package size={18} />,
    path: '/hospital/or/consumables',
  },
  {
    key: 'rooms',
    label: '手术间管理',
    icon: <Building2 size={18} />,
    path: '/hospital/or/rooms',
  },
  {
    key: 'surgery-docs',
    label: '手术麻醉文书',
    icon: <FileText size={18} />,
    path: '/hospital/or/surgery-docs',
  },
  {
    key: 'statistics',
    label: '统计分析',
    icon: <BarChart3 size={18} />,
    path: '/hospital/or/statistics',
  },
];

export default function OrLayout() {
  const location = useLocation();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  return (
    <div className="hospital-layout flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0 hidden md:flex">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">OR 手术麻醉</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {menuItems.map((item) => (
            <div key={item.key}>
              {item.path ? (
                <NavLink
                  to={item.path}
                  className={`flex items-center px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                    location.pathname === item.path
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-200'
                  }`}
                >
                  <span className="mr-3">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ) : (
                <button
                  onClick={() => toggle(item.key)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors text-slate-200"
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
            <span className="font-bold text-lg flex-1">OR 手术麻醉</span>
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
                      location.pathname === item.path
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-200'
                    }`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ) : (
                  <button
                    onClick={() => toggle(item.key)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors text-slate-200"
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
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden w-9 h-9 mr-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen(true)}
            aria-label="打开OR菜单"
          >
            <Menu size={18} />
          </Button>
          <span className="text-sm text-slate-500 md:inline hidden">当前位置：手术麻醉系统</span>
          <span className="text-sm font-medium text-slate-700 md:hidden">OR 手术麻醉</span>
          <div className="ml-auto flex items-center gap-2 md:gap-4 text-sm text-slate-600">
            <NavLink
              to="/hospital"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              <MapPin size={14} />
              <span className="hidden sm:inline">🏥 医院导航</span>
            </NavLink>
            <span className="text-slate-500 hidden md:inline">手术中心</span>
            <CurrentUserSwitcher
              roleLabel="主刀医师"
              storageKey="or_current_staff"
              defaultName="乐可"
              source="doctor"
            />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><EmrPatientProvider><Outlet /></EmrPatientProvider></main>
      </div>
    </div>
  );
}
