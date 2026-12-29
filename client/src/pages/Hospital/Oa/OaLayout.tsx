import type { ReactNode } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import '../hospital-tables.css';
import {
  LayoutDashboard,
  FileText,
  FileSignature,
  CheckSquare,
  Bell,
  CalendarClock,
  Users,
  Home as HomeIcon,
  Building2,
  Award,
  Mail,
  Stamp,
} from 'lucide-react';
import OaUserSwitcher from './OaUserSwitcher';

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  path: string;
}

const menuItems: MenuItem[] = [
  { key: 'dashboard', label: 'OA首页', icon: <LayoutDashboard size={18} />, path: '/hospital/oa/dashboard' },
  { key: 'document', label: '公文流转', icon: <FileText size={18} />, path: '/hospital/oa/document' },
  { key: 'official-doc', label: '公文生成器', icon: <Stamp size={18} />, path: '/hospital/oa/official-doc' },
  { key: 'contract', label: '合同管理', icon: <FileSignature size={18} />, path: '/hospital/oa/contract' },
  { key: 'invite', label: '职位邀请函', icon: <Mail size={18} />, path: '/hospital/oa/invite' },
  { key: 'award', label: '奖状生成器', icon: <Award size={18} />, path: '/hospital/oa/award' },
  { key: 'approval', label: '审批中心', icon: <CheckSquare size={18} />, path: '/hospital/oa/approval' },
  { key: 'notice', label: '通知公告', icon: <Bell size={18} />, path: '/hospital/oa/notice' },
  { key: 'attendance', label: '考勤管理', icon: <CalendarClock size={18} />, path: '/hospital/oa/attendance' },
  { key: 'contacts', label: '通讯录', icon: <Users size={18} />, path: '/hospital/oa/contacts' },
];

export default function OaLayout() {
  const location = useLocation();

  return (
    <div className="hospital-layout flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">OA 办公系统</span>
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
          <NavLink to="/hospital" className="flex items-center text-sm text-slate-300 hover:text-white">
            <HomeIcon size={16} className="mr-2" />
            返回医院导航
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          <span className="text-sm text-slate-500">当前位置：OA 办公自动化系统</span>
          <div className="ml-auto">
            <OaUserSwitcher roleLabel="当前用户" storageKey="oa_current_user" />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
