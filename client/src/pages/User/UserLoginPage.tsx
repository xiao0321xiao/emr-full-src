import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { userLogin, userRegister } from '@client/src/api';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@client/src/components/ui/tabs';
import { User, Lock, Phone, Mail, AlertCircle, Heart } from 'lucide-react';

const UserLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useUserAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // 登录表单
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // 注册表单
   const [regUsername, setRegUsername] = useState('');
   const [regEmail, setRegEmail] = useState('');
   const [regPhone, setRegPhone] = useState('');
   const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const redirectFromUrl = searchParams.get('redirect');
  const stateRedirect =
    (location.state as { redirect?: string; from?: string })?.redirect ||
    (location.state as { from?: string })?.from;
  const rawFrom = redirectFromUrl || stateRedirect || '/';
  // 只允许站内相对路径跳转，防止开放重定向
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

   const validatePhone = (val: string): string => {
     if (!val) return '请输入手机号码';
     if (!/^1\d{10}$/.test(val)) return '请输入正确的11位手机号码';
     return '';
   };

   const validateEmail = (val: string): string => {
     if (!val) return '请输入邮箱地址';
     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return '请输入正确的邮箱地址';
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess(false);

     const usernameErr = validateUsername(regUsername);
     if (usernameErr) {
       setRegError(usernameErr);
       return;
     }
     const emailErr = validateEmail(regEmail);
     if (emailErr) {
       setRegError(emailErr);
       return;
     }
     const phoneErr = validatePhone(regPhone);
    if (phoneErr) {
      setRegError(phoneErr);
      return;
    }
    const passwordErr = validatePassword(regPassword);
    if (passwordErr) {
      setRegError(passwordErr);
      return;
    }
    if (!/^1\d{10}$/.test(regPhone)) {
      setRegError('请输入正确的11位手机号码');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('两次输入的密码不一致');
      return;
    }

    setRegLoading(true);
    try {
      // 注册成功后自动登录
       await userRegister({
          username: regUsername,
          password: regPassword,
          phone: regPhone,
          email: regEmail,
        });
      const loginResult = await userLogin({
        username: regUsername,
        password: regPassword,
      });
      login(loginResult.token, loginResult.username);
      setRegSuccess(true);
      setTimeout(() => {
        navigate(safeFrom, { replace: true });
      }, 800);
    } catch (err: unknown) {
      logger.error('注册失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setRegError(axiosErr.response?.data?.error?.message || '注册失败，请稍后重试');
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center px-4 py-8">
      <div className="w-full" style={{ maxWidth: '420px' }}>
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 rounded-xl bg-[#3182ce] flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-[#1a202c]">心理测评</h1>
          <p className="mt-2 text-[14px] text-[#718096]">
            {activeTab === 'login' ? '登录后可查看您的测评记录' : '注册账号，保存您的测评历史'}
          </p>
        </div>

        {/* 卡片 */}
        <div
          className="bg-white rounded-xl p-6 md:p-8"
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              setActiveTab(v as 'login' | 'register');
              setLoginError('');
              setRegError('');
              setRegSuccess(false);
            }}
          >
            <TabsList className="w-full mb-6 grid grid-cols-2 bg-gray-100">
              <TabsTrigger value="login">登录</TabsTrigger>
              <TabsTrigger value="register">注册</TabsTrigger>
            </TabsList>

            {/* 登录 */}
            <TabsContent value="login">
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
                  还没有账号？{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('register')}
                    className="text-[#3182ce] hover:underline font-medium"
                  >
                    立即注册
                  </button>
                </p>
              </form>
            </TabsContent>

            {/* 注册 */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-5">
                {regError && (
                  <div
                    className="flex items-center gap-2 p-3 rounded-lg text-[14px]"
                    style={{ backgroundColor: '#fff5f5', color: '#e53e3e' }}
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{regError}</span>
                  </div>
                )}
                {regSuccess && (
                  <div
                    className="flex items-center gap-2 p-3 rounded-lg text-[14px]"
                    style={{ backgroundColor: '#f0fff4', color: '#2f855a' }}
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>注册成功，正在跳转...</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[14px] font-medium text-gray-700">用户名</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="text"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="3-20 个字符，支持字母/数字/中文/下划线"
                      className="pl-10"
                    />
                  </div>
                </div>

                 <div className="space-y-2">
                    <label className="text-[14px] font-medium text-gray-700">邮箱 <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value.trim())}
                        placeholder="用于找回密码的邮箱"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[14px] font-medium text-gray-700">手机号码 <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                      placeholder="请输入11位手机号码"
                      className="pl-10"
                      maxLength={11}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[14px] font-medium text-gray-700">密码</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="6-32 个字符"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[14px] font-medium text-gray-700">确认密码</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="password"
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="请再次输入密码"
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={regLoading || regSuccess}
                  className="w-full h-11 bg-[#3182ce] hover:bg-[#2c5282]"
                >
                  {regLoading ? '注册中...' : '注 册'}
                </Button>

                <p className="text-center text-[13px] text-gray-500">
                  已有账号？{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('login')}
                    className="text-[#3182ce] hover:underline font-medium"
                  >
                    去登录
                  </button>
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>

        {/* 返回互联网医院（患者端挂号首页），不回心理测评首页 */}
        <div className="text-center mt-6">
          <Link
            to="/patient"
            className="text-[14px] text-[#718096] hover:text-[#3182ce] transition-colors"
          >
            ← 返回互联网医院
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UserLoginPage;

