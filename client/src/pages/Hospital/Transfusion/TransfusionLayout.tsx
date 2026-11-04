import { NavLink, useLocation, Outlet } from 'react-router-dom';
import '../hospital-tables.css';
import {
  LayoutDashboard,
  Home as HomeIcon,
  Building2,
  MapPin,
  FileText,
  Droplets,
} from 'lucide-react';

const menuItems = [
  {
    key: 'dashboard',
    label: '工作台',
    icon: <LayoutDashboard size={18} />,
    path: '/hospital/transfusion/dashboard',
  },
  {
    key: 'blood-requests',
    label: '输血申请',
    icon: <Droplets size={18} />,
    path: '/hospital/transfusion/blood-requests',
  },
  {
    key: 'transfusion-docs',
    label: '输血文书',
    icon: <FileText size={18} />,
    path: '/hospital/transfusion/transfusion-docs',
  },
];

export default function TransfusionLayout() {
  const location = useLocation();

  return (
    <div className="hospital-layout flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">输血管理系统</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {menuItems.map((item) => (
            <div key={item.key}>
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
            </div>
          ))}
        </nav>
        <div className="border-t border-slate-700 p-3">
          <NavLink
            to="/hospital"
            className="flex items-center text-sm text-slate-300 hover:text-white"
          >
            <HomeIcon size={16} className="mr-2" />
            返回医院导航
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          <span className="text-sm text-slate-500">当前位置：输血科管理系统</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <NavLink
              to="/hospital"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              <MapPin size={14} />
              🏥 医院导航
            </NavLink>
            <span>科室：输血科</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
