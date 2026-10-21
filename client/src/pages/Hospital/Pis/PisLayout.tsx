import { NavLink, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardCheck,
  PackageCheck,
  Pill,
  ClipboardList,
  AlertTriangle,
  Home as HomeIcon,
  Building2,
} from 'lucide-react';

const menuItems = [
  { key: 'dashboard', label: '药房首页', icon: LayoutDashboard, path: '/hospital/pis/dashboard' },
  { key: 'review', label: '处方审核', icon: ClipboardCheck, path: '/hospital/pis/review' },
  { key: 'dispense', label: '发药核对', icon: PackageCheck, path: '/hospital/pis/dispense' },
  { key: 'inventory', label: '药品库存', icon: Pill, path: '/hospital/pis/inventory' },
  { key: 'stocktake', label: '药品盘点', icon: ClipboardList, path: '/hospital/pis/stocktake' },
  { key: 'special', label: '特殊药品管理', icon: AlertTriangle, path: '/hospital/pis/special' },
];

export default function PisLayout() {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">PIS 药房系统</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.key}
                to={item.path}
                className={`flex items-center px-4 py-2.5 text-sm hover:bg-slate-700 transition-colors ${
                  location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-slate-200'
                }`}
              >
                <Icon size={18} className="mr-3" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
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
          <span className="text-sm text-slate-500">当前位置：PIS 药房信息系统</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <span>药师：王药师</span>
            <span>科室：药剂科</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
