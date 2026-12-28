import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { adminLogin } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Shield, Lock, User, ArrowLeft, AlertCircle } from 'lucide-react';

const AdminLoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { isAdmin, checking, login } = useAdminAuth();

  useEffect(() => {
    // 必须等服务端确认过 admin_token 才跳后台，避免「本地残留令牌/医生令牌」被当成已登录
    if (!checking && isAdmin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [checking, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);
    try {
      const result = await adminLogin({ username: username.trim(), password });
      login(result.token, result.username);
      navigate('/admin/dashboard', { replace: true });
    } catch (err: unknown) {
      logger.error('管理员登录失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  if (checking || isAdmin) return null;

  return (
    <div
      className="min-h-screen flex items-center justify-center py-8 px-4"
      style={{ backgroundColor: '#f7fafc' }}
    >
      <div className="w-full" style={{ maxWidth: '420px' }}>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-[#3182ce] text-[14px] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </Link>

        <div
          className="bg-white rounded-lg p-8 md:p-10"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">管理员登录</h1>
            <p className="text-[14px] text-gray-500">心理测评后台管理系统</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[14px] font-medium text-gray-700 mb-2">
                用户名
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-[15px] focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent transition-all"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-[14px] font-medium text-gray-700 mb-2">
                密码
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-[15px] focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent transition-all"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div
                className="flex items-start gap-2 p-3 rounded-lg text-[14px]"
                style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 text-white font-medium rounded-lg text-[16px] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
              style={{ backgroundColor: '#3182ce' }}
            >
              {loading ? '登录中...' : '登 录'}
            </button>
          </form>
        </div>

        <p className="text-center text-[13px] text-gray-400 mt-6">
          仅限管理员使用，登录即表示您同意遵守相关管理规定
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
