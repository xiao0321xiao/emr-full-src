import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { Home, MessageCircle, User, Stethoscope } from 'lucide-react';
import '../hospital-tables.css';

const tabs = [
  { key: 'home', label: '首页', icon: <Home size={20} />, path: '/hospital/mobile/home' },
  { key: 'consult', label: '问诊', icon: <Stethoscope size={20} />, path: '/hospital/mobile/consult' },
  { key: 'message', label: '消息', icon: <MessageCircle size={20} />, path: '/hospital/mobile/message' },
  { key: 'profile', label: '我的', icon: <User size={20} />, path: '/hospital/mobile/profile' },
];

export default function MobileHospitalLayout() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="h-screen bg-slate-200 flex items-center justify-center p-4">
      {/* 手机外框 */}
      <div className="relative w-[390px] h-[780px] bg-slate-900 rounded-[40px] p-[10px] shadow-2xl">
        {/* 听筒 */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-900 rounded-full z-10" />
        
        {/* 手机屏幕 */}
        <div className="w-full h-full bg-white rounded-[30px] overflow-hidden flex flex-col">
          {/* 状态栏 */}
          <div className="h-9 bg-blue-600 text-white flex items-center justify-between px-5 text-xs font-medium flex-shrink-0">
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <span>●●●●</span>
              <span>📶</span>
              <span>🔋</span>
            </div>
          </div>

          {/* 内容区 */}
          <div className="hospital-layout flex-1 overflow-hidden bg-slate-50">
            <Outlet />
          </div>

          {/* 底部导航 */}
          <nav className="h-14 bg-white border-t border-slate-200 flex items-center justify-around flex-shrink-0">
            {tabs.map((tab) => (
              <NavLink
                key={tab.key}
                to={tab.path}
                className={`flex flex-col items-center justify-center w-16 ${
                  isActive(tab.path) ? 'text-blue-600' : 'text-slate-400'
                }`}
              >
                {tab.icon}
                <span className="text-[10px] mt-0.5">{tab.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
