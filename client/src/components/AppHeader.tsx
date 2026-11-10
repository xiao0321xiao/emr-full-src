import { Link, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useUserAuth } from '@client/src/hooks/useUserAuth';

const AppHeader = () => {
  const { isLoggedIn, username, logout } = useUserAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-[960px] mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link
            to="/admin/login"
            className="p-1.5 text-gray-400 hover:text-[#3182ce] transition-colors rounded hover:bg-gray-50"
            aria-label="管理员入口"
            title="管理员入口"
          >
            <Shield className="h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="text-lg md:text-xl font-bold text-[#3182ce] hover:opacity-80 transition-opacity"
          >
            心理测评助手
          </Link>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {isLoggedIn ? (
            <>
              <span className="text-sm text-[#4a5568] hidden sm:inline">
                {username}
              </span>
              <Link
                to="/user/my-records"
                className="text-sm text-[#3182ce] hover:text-[#2c5282] font-medium px-2 py-1 rounded-lg hover:bg-[#ebf8ff] transition-colors"
              >
                我的记录
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-[#718096] hover:text-[#c53030] px-2 py-1 rounded hover:bg-red-50 transition-colors"
              >
                退出登录
              </button>
            </>
          ) : (
            <Link
              to="/user/login"
              className="text-sm md:text-base font-medium text-white bg-[#3182ce] hover:bg-[#2c5282] px-4 py-2 rounded-lg transition-colors"
            >
              登录/注册
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
