import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Mail,
  Settings,
  FileText,
  BarChart3,
  Users,
  ArrowLeft,
} from 'lucide-react';

interface MenuItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const MENU_ITEMS: MenuItem[] = [
  {
    to: '/hospital/email/config',
    label: '邮件配置',
    icon: <Mail className="w-4 h-4" />,
  },
  {
    to: '/hospital/email/rules',
    label: '通知规则',
    icon: <Settings className="w-4 h-4" />,
  },
  {
    to: '/hospital/email/templates',
    label: '邮件模板',
    icon: <FileText className="w-4 h-4" />,
  },
  {
    to: '/hospital/email/logs',
    label: '发送记录',
    icon: <BarChart3 className="w-4 h-4" />,
  },
  {
    to: '/hospital/email/recipients',
    label: '收件人管理',
    icon: <Users className="w-4 h-4" />,
  },
];

const AdminEmailSidebar: React.FC = () => {
  const navigate = useNavigate();

  return (
    <aside
      className="flex flex-col h-screen bg-white border-r border-gray-200 sticky top-0"
      style={{
        width: '220px',
        boxShadow: '1px 0 3px rgba(0,0,0,0.04)',
      }}
    >
      {/* 顶部模块名 */}
      <div
        className="flex items-center gap-3 px-5 py-5 border-b border-gray-100"
        style={{ minHeight: '64px' }}
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: '#3182ce' }}
        >
          <Mail className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-[15px] font-semibold text-gray-800 leading-tight">
            邮箱管理
          </h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Email Management</p>
        </div>
      </div>

      {/* 菜单列表 */}
      <nav className="flex-1 py-3 px-3 space-y-1 overflow-y-auto">
        {MENU_ITEMS.map((item: MenuItem) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={false}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] transition-all',
                isActive
                  ? 'bg-blue-50 text-[#3182ce] font-medium'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800',
              ].join(' ')
            }
          >
            <span
              className="flex-shrink-0"
              style={{ minWidth: '16px' }}
            >
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* 底部返回 */}
      <div className="border-t border-gray-100 p-3">
        <button
          onClick={() => navigate('/hospital')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all"
        >
          <ArrowLeft className="w-4 h-4 flex-shrink-0" />
          <span>返回医院导航</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminEmailSidebar;
