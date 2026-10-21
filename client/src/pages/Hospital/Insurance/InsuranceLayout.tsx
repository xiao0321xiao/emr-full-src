import type { ReactNode } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  FileCheck,
  Globe,
  BookOpen,
  BarChart3,
  Home as HomeIcon,
  Building2,
} from 'lucide-react';

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  path: string;
}

const menuItems: MenuItem[] = [
  { key: 'dashboard', label: '医保首页', icon: <LayoutDashboard size={18} />, path: '/hospital/insurance/dashboard' },
  { key: 'settlement', label: '医保结算', icon: <Receipt size={18} />, path: '/hospital/insurance/settlement' },
  { key: 'audit', label: '费用审核', icon: <FileCheck size={18} />, path: '/hospital/insurance/audit' },
  { key: 'remote', label: '异地结算', icon: <Globe size={18} />, path: '/hospital/insurance/remote' },
  { key: 'catalog', label: '医保目录', icon: <BookOpen size={18} />, path: '/hospital/insurance/catalog' },
  { key: 'report', label: '统计报表', icon: <BarChart3 size={18} />, path: '/hospital/insurance/report' },
];

export default function InsuranceLayout() {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">医保结算系统</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              className={`flex items-center px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-slate-200'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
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
          <span className="text-sm text-slate-500">当前位置：医保结算系统</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <span>操作员：王医保</span>
            <span>科室：医保办</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
