import { Link, Outlet } from 'react-router-dom';
import { Settings } from 'lucide-react';

const Layout = () => {
  return (
    <div className="min-h-screen bg-[#f7fafc] flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-[#2b6cb0] flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h1 className="text-base md:text-lg font-bold text-[#1a202c]">
              心理测评助手
            </h1>
          </Link>

          <Link
            to="/admin/login"
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#2b6cb0] rounded-md hover:bg-[#f7fafc] transition-colors"
          >
            <Settings size={16} strokeWidth={2} />
            <span>管理</span>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
