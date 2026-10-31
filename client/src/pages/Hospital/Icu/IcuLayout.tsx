import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  FileText,
  ClipboardList,
  Home as HomeIcon,
  Building2,
  Heart,
  Users,
  Handshake,
  Microscope,
  Wrench,
  ChevronDown,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';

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
    path: '/hospital/icu/dashboard',
  },
  {
    key: 'patient',
    label: '患者一览',
    icon: <Users size={18} />,
    path: '/hospital/icu/patients',
  },
  {
    key: 'monitor',
    label: '监护记录',
    icon: <Activity size={18} />,
    path: '/hospital/icu/monitor',
  },
  {
    key: 'nursing',
    label: '护理文书',
    icon: <FileText size={18} />,
    path: '/hospital/icu/nursing',
  },
  {
    key: 'orders',
    label: '医嘱管理',
    icon: <ClipboardList size={18} />,
    path: '/hospital/icu/orders',
  },
  {
    key: 'scores',
    label: '评分系统',
    icon: <Heart size={18} />,
    children: [
      { key: 'apache', label: 'APACHE II', path: '/hospital/icu/scores' },
      { key: 'sofa', label: 'SOFA评分', path: '/hospital/icu/scores' },
      { key: 'gcs', label: 'GCS评分', path: '/hospital/icu/scores' },
    ],
  },
  {
    key: 'handover',
    label: '交班记录',
    icon: <Handshake size={18} />,
    path: '/hospital/icu/handover',
  },
  {
    key: 'infection',
    label: '感染监控',
    icon: <Microscope size={18} />,
    path: '/hospital/icu/infection',
  },
  {
    key: 'equipment',
    label: '设备管理',
    icon: <Wrench size={18} />,
    path: '/hospital/icu/equipment',
  },
];

export default function IcuLayout() {
  const location = useLocation();
  const { profile } = useDoctorProfile();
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
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-60 bg-slate-800 text-white flex flex-col flex-shrink-0">
        <div className="h-14 flex items-center px-4 bg-slate-900 border-b border-slate-700">
          <Building2 size={22} className="text-blue-400 mr-2" />
          <span className="font-bold text-lg">ICU 重症监护</span>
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
        <div className="border-t border-slate-700 p-3">
          <NavLink to="/hospital" className="flex items-center text-sm text-slate-300 hover:text-white">
            <HomeIcon size={16} className="mr-2" />
            返回医院导航
          </NavLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 bg-white border-b border-slate-200 flex items-center px-4 flex-shrink-0">
          <span className="text-sm text-slate-500">当前位置：ICU 重症监护系统</span>
          <div className="ml-auto flex items-center gap-4 text-sm text-slate-600">
            <NavLink
              to="/hospital"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
            >
              <MapPin size={14} />
              🏥 医院导航
            </NavLink>
            <span>ICU病区</span>
            <span>值班医生：{profile.name || '未设置'}</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4"><Outlet /></main>
      </div>
    </div>
  );
}
