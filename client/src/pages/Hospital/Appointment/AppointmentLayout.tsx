import type { ReactNode } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import '../hospital-tables.css';
import {
  LayoutDashboard,
  CalendarClock,
  ClipboardList,
  Stethoscope,
  BarChart3,
  Home as HomeIcon,
  Building2,
  Users,
  XCircle,
} from 'lucide-react';

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  path?: string;
  children?: { key: string; label: string; path: string }[];
}

const menuItems: MenuItem[] = [
  { key: 'dashboard', label: '工作台', icon: <LayoutDashboard size={18} />, path: '/hospital/appointment/dashboard' },
  { key: 'schedule', label: '排班管理', icon: <CalendarClock size={18} />, path: '/hospital/appointment/schedule' },
  { key: 'records', label: '预约记录', icon: <ClipboardList size={18} />, path: '/hospital/appointment/records' },
  { key: 'doctors', label: '出诊医生', icon: <Stethoscope size={18} />, path: '/hospital/appointment/doctors' },
  { key: 'stats', label: '统计分析', icon: <BarChart3 size={18} />, path: '/hospital/appointment/stats' },
  { key: 'patients', label: '患者管理', icon: <Users size={18} />, path: '/hospital/appointment/patients' },
  { key: 'noshow', label: '爽约管理', icon: <XCircle size={18} />, path: '/hospital/appointment/no-show' },
];

export default function AppointmentLayout() {
  const location = useLocation();

  return (
    <div className="hospital-layout flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">预约挂号平台</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
           {menuItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.path!}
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
          <NavLink to="/hospital" className="flex items-center text-sm text-slate-300 hover:text-white">
            <HomeIcon size={16} className="mr-2" />
            返回医院导航
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          <span className="text-sm text-slate-500">当前位置：预约挂号平台</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
             <span className="text-sm text-slate-600">管理员</span>
            <span>门诊部</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
