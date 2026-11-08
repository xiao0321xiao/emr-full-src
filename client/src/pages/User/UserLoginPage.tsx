import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { userLogin } from '@client/src/api';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { User, Lock, AlertCircle, Heart } from 'lucide-react';

const UserLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useUserAuth();

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const searchParams = new URLSearchParams(location.search);
  const redirectFromUrl = searchParams.get('redirect');
  const stateRedirect =
    (location.state as { redirect?: string; from?: string })?.redirect ||
    (location.state as { from?: string })?.from;
  const rawFrom = redirectFromUrl || stateRedirect || '/';
  const from = rawFrom.startsWith('/') && !rawFrom.startsWith('//') ? rawFrom : '/';
  const safeFrom = from.startsWith('/user/login') ? '/' : from;

  const validateUsername = (val: string): string => {
    if (!val) return '请输入用户名';
    if (val.length < 3 || val.length > 20) return '用户名长度为 3-20 个字符';
    if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(val))
      return '用户名只能包含字母、数字、下划线或中文';
    return '';
  };

  const validatePassword = (val: string): string => {
    if (!val) return '请输入密码';
    if (val.length < 6 || val.length > 32) return '密码长度为 6-32 个字符';
    return '';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const usernameErr = validateUsername(loginUsername);
    if (usernameErr) {
      setLoginError(usernameErr);
      return;
    }
    const passwordErr = validatePassword(loginPassword);
    if (passwordErr) {
      setLoginError(passwordErr);
      return;
    }

    setLoginLoading(true);
    try {
      const result = await userLogin({
        username: loginUsername,
        password: loginPassword,
      });
      login(result.token, result.username);
      navigate(safeFrom, { replace: true });
    } catch (err: unknown) {
      logger.error('登录失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setLoginError(axiosErr.response?.data?.error?.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center px-4 py-8">
      <div className="w-full" style={{ maxWidth: '420px' }}>
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 rounded-xl bg-[#3182ce] flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-[#1a202c]">心理测评助手</h1>
          <p className="mt-2 text-[14px] text-[#718096]">
            登录后可查看您的测评记录
          </p>
        </div>

        <div
          className="bg-white rounded-xl p-6 md:p-8"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          <form onSubmit={handleLogin} className="space-y-5">
            {loginError && (
              <div
                className="flex items-center gap-2 p-3 rounded-lg text-[14px]"
                style={{ backgroundColor: '#fff5f5', color: '#e53e3e' }}
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[14px] font-medium text-gray-700">用户名</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-medium text-gray-700">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Link
                to="/user/forgot-password"
                className="text-[13px] text-[#3182ce] hover:underline"
              >
                忘记密码？
              </Link>
            </div>

            <Button
              type="submit"
              disabled={loginLoading}
              className="w-full h-11 bg-[#3182ce] hover:bg-[#2c5282]"
            >
              {loginLoading ? '登录中...' : '登 录'}
            </Button>

            <p className="text-center text-[13px] text-gray-500">
              账号由医院管理员统一分配，如有问题请联系系统管理员
            </p>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link
            to="/"
            className="text-[14px] text-[#718096] hover:text-[#3182ce] transition-colors"
          >
            ← 返回首页
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UserLoginPage;
