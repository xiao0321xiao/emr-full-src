import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import '../hospital-tables.css';
import {
  LayoutDashboard,
  Users,
  Wallet,
  Package,
  Wrench,
  PieChart,
  FileText,
  Home as HomeIcon,
  Building2,
  ChevronDown,
  ChevronRight,
  Activity,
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
  {
    key: 'dashboard',
    label: '工作台',
    icon: <LayoutDashboard size={18} />,
    path: '/hospital/hrp/dashboard',
  },
  {
    key: 'hr',
    label: '人事管理',
    icon: <Users size={18} />,
    children: [
      { key: 'hr-staff', label: '人员档案', path: '/hospital/hrp/hr/staff' },
      { key: 'hr-attendance', label: '考勤管理', path: '/hospital/hrp/hr/attendance' },
      { key: 'hr-salary', label: '薪酬管理', path: '/hospital/hrp/hr/salary' },
    ],
  },
  {
    key: 'finance',
    label: '财务管理',
    icon: <Wallet size={18} />,
    children: [
      { key: 'fin-charge', label: '收费处', path: '/hospital/hrp/charge-desk' },
      { key: 'fin-revenue', label: '收入管理', path: '/hospital/hrp/finance/revenue' },
      { key: 'fin-expense', label: '支出管理', path: '/hospital/hrp/finance/expense' },
      { key: 'fin-report', label: '财务报表', path: '/hospital/hrp/finance/report' },
    ],
  },
  {
    key: 'material',
    label: '物资管理',
    icon: <Package size={18} />,
    path: '/hospital/hrp/material',
  },
  {
    key: 'inventory',
    label: '物资库存',
    icon: <Package size={18} />,
    path: '/hospital/hrp/inventory',
  },
  {
    key: 'purchase',
    label: '采购管理',
    icon: <Activity size={18} />,
    path: '/hospital/hrp/purchase',
  },
  {
    key: 'warehouse',
    label: '出入库管理',
    icon: <Activity size={18} />,
    path: '/hospital/hrp/warehouse',
  },
  {
    key: 'equipment',
    label: '设备管理',
    icon: <Wrench size={18} />,
    path: '/hospital/hrp/equipment',
  },
  {
    key: 'cost',
    label: '成本核算',
    icon: <PieChart size={18} />,
    path: '/hospital/hrp/cost',
  },
  {
    key: 'admin-docs',
    label: '行政文书',
    icon: <FileText size={18} />,
    path: '/hospital/hrp/admin-docs',
  },
];

export default function HrpLayout() {
  const location = useLocation();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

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
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">HRP 资源规划</span>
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

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          <span className="text-sm text-slate-500">当前位置：HRP 医院资源规划系统</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <NavLink
              to="/hospital"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              <MapPin size={14} />
              🏥 医院导航
            </NavLink>
            <span className="text-slate-500">行政后勤</span>
            <CurrentUserSwitcher
              roleLabel="管理员"
              storageKey="hrp_current_staff"
              defaultName="乐可"
              source="doctor"
            />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
