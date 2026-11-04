import type { ReactNode } from 'react';
import { useState } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import '../hospital-tables.css';
import {
  LayoutDashboard,
  ClipboardCheck,
  PackageCheck,
  Pill,
  ClipboardList,
  FileText,
  AlertTriangle,
  Home as HomeIcon,
  Building2,
  Activity,
  ChevronDown,
  ChevronRight,
  Store,
  BookOpen,
  BarChart3,
  MapPin,
} from 'lucide-react';
import CurrentUserSwitcher from '@client/src/components/CurrentUserSwitcher';

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  path?: string;
  children?: { key: string; label: string; path: string }[];
}

const menuItems: MenuItem[] = [
  { key: 'dashboard', label: '工作台', icon: <LayoutDashboard size={18} />, path: '/hospital/pis/dashboard' },
  {
    key: 'outpatient',
    label: '门诊药房',
    icon: <Store size={18} />,
    path: '/hospital/pis/outpatient',
  },
  {
    key: 'inpatient',
    label: '住院药房',
    icon: <Pill size={18} />,
    path: '/hospital/pis/inpatient',
  },
  { key: 'review', label: '处方审核', icon: <ClipboardCheck size={18} />, path: '/hospital/pis/review' },
  { key: 'dispense', label: '发药核对', icon: <PackageCheck size={18} />, path: '/hospital/pis/dispense' },
  { key: 'inventory', label: '药品库存', icon: <Pill size={18} />, path: '/hospital/pis/inventory' },
  { key: 'stocktake', label: '药品盘点', icon: <ClipboardList size={18} />, path: '/hospital/pis/stocktake' },
  { key: 'special', label: '特殊药品管理', icon: <AlertTriangle size={18} />, path: '/hospital/pis/special' },
  { key: 'catalog', label: '药品目录', icon: <BookOpen size={18} />, path: '/hospital/pis/drug-catalog' },
  { key: 'report', label: '统计报表', icon: <BarChart3 size={18} />, path: '/hospital/pis/report' },
  { key: 'pharmacy-docs', label: '药事文书', icon: <FileText size={18} />, path: '/hospital/pis/pharmacy-docs' },
];

export default function PisLayout() {
  const location = useLocation();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const toggle = (key: string) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className="hospital-layout flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">PIS 药房系统</span>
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

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          <span className="text-sm text-slate-500">当前位置：PIS 药房信息系统</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <NavLink
              to="/hospital"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              <MapPin size={14} />
              🏥 医院导航
            </NavLink>
            <span className="text-slate-500">科室：药剂科</span>
            <CurrentUserSwitcher
              roleLabel="药师"
              storageKey="pis_current_staff"
              source="doctor"
            />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
