import type { ReactNode } from 'react';
import { useState } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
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
    icon: <FileText size={18} />,
    path: '/hospital/emr/outpatient',
  },
  {
    key: 'inpatient',
    label: '住院病历',
    icon: <Stethoscope size={18} />,
    path: '/hospital/emr/inpatient',
  },
  {
    key: 'orders',
    label: '医嘱处方',
    icon: <Pill size={18} />,
    path: '/hospital/emr/orders',
  },
  {
    key: 'quality',
    label: '病历质控',
    icon: <ClipboardList size={18} />,
    children: [
      { key: 'qc-list', label: '质控评分', path: '/hospital/emr/quality/list' },
      { key: 'qc-defect', label: '缺陷管理', path: '/hospital/emr/quality/defect' },
    ],
  },
];

export default function EmrLayout() {
  const location = useLocation();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    quality: true,
  });

  const toggle = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isActive = (path?: string, children?: { path: string }[]) => {
    if (path && location.pathname === path) return true;
    if (children && children.some((c) => location.pathname.startsWith(c.path))) return true;
    return false;
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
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
                  {expanded[item.key] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              )}
              {item.children && expanded[item.key] && (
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
        <div className="border-t border-slate-700 p-3">
          <NavLink to="/his" className="flex items-center text-sm text-slate-300 hover:text-white">
            <HomeIcon size={16} className="mr-2" />
            返回HIS系统
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          <span className="text-sm text-slate-500">当前位置：EMR 电子病历系统</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <span>主治医师：张明华</span>
            <span>科室：内科</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
