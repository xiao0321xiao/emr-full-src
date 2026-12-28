import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  sendForgotPasswordCode,
  verifyForgotPasswordCode,
  resetPassword,
} from '@client/src/api';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Phone, Lock, CheckCircle, AlertCircle, Heart, ArrowLeft, Mail } from 'lucide-react';

type Step = 'phone' | 'code' | 'reset' | 'success';

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('phone');

   const [email, setEmail] = useState('');
   const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [countdown, setCountdown] = useState(0);

   const validateEmail = (val: string): string => {
     if (!val) return '请输入邮箱地址';
     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return '请输入正确的邮箱地址';
     return '';
   };

   const validatePassword = (val: string): string => {
    if (!val) return '请输入新密码';
    if (val.length < 6 || val.length > 32) return '密码长度为 6-32 个字符';
    return '';
  };

  const getPasswordStrength = (val: string): { level: number; text: string; color: string } => {
    if (!val) return { level: 0, text: '', color: '' };
    let score = 0;
    if (val.length >= 8) score++;
    if (/[a-z]/.test(val) && /[A-Z]/.test(val)) score++;
    if (/\d/.test(val)) score++;
    if (/[^a-zA-Z0-9]/.test(val)) score++;
    if (score <= 1) return { level: 1, text: '弱', color: '#e53e3e' };
    if (score === 2) return { level: 2, text: '中', color: '#dd6b20' };
    if (score === 3) return { level: 3, text: '强', color: '#38a169' };
    return { level: 4, text: '很强', color: '#2f855a' };
  };

  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  const startCountdown = () => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }
    setCountdown(60);
    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

     const emailErr = validateEmail(email);
     if (emailErr) {
       setError(emailErr);
       return;
     }

     setLoading(true);
     try {
       await sendForgotPasswordCode({ email });
       setInfo('验证码已发送至您的手机，请注意查收');
       setStep('code');
       startCountdown();
    } catch (err: unknown) {
      logger.error('发送验证码失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(axiosErr.response?.data?.error?.message || '发送失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(code)) {
      setError('请输入6位验证码');
      return;
    }

    setLoading(true);
    try {
       const result = await verifyForgotPasswordCode({ email, code });
      setResetToken(result.token);
      setStep('reset');
    } catch (err: unknown) {
      logger.error('验证码校验失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(axiosErr.response?.data?.error?.message || '验证码错误');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const pwdErr = validatePassword(newPassword);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ token: resetToken, newPassword });
      setStep('success');
    } catch (err: unknown) {
      logger.error('重置密码失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(axiosErr.response?.data?.error?.message || '重置失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    setError('');
    setInfo('');
    try {
       await sendForgotPasswordCode({ email });
        setInfo('验证码已发送至您的邮箱，请注意查收');
       startCountdown();
    } catch (err: unknown) {
      logger.error('重发验证码失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(axiosErr.response?.data?.error?.message || '发送失败');
    }
  };

  const passwordStrength = getPasswordStrength(newPassword);

   return (
     <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center px-4 py-8">
       <div className="w-full" style={{ maxWidth: '420px' }}>
         <div className="text-center mb-8">
           <Link to="/" className="inline-flex items-center gap-2">
             <div className="w-12 h-12 rounded-xl bg-[#3182ce] flex items-center justify-center">
               <Heart className="w-6 h-6 text-white" />
             </div>
           </Link>
           <h1 className="mt-4 text-2xl font-bold text-[#1a202c]">重置密码</h1>
           <p className="mt-2 text-[14px] text-[#718096]">
             通过注册邮箱找回您的密码
           </p>
         </div>

        <div
          className="bg-white rounded-xl p-6 md:p-8"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          {/* 步骤指示器 */}
          <div className="flex items-center justify-between mb-8 px-2">
            {['输入手机号', '验证身份', '设置密码', '完成'].map((label: string, idx: number) => {
              const steps: Step[] = ['phone', 'code', 'reset', 'success'];
              const currentIdx = steps.indexOf(step);
              const active = idx <= currentIdx;
              return (
                <React.Fragment key={label}>
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-medium"
                      style={{
                        backgroundColor: active ? '#3182ce' : '#e2e8f0',
                        color: active ? '#fff' : '#a0aec0',
                      }}
                    >
                      {idx < currentIdx ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <span
                      className="text-[11px] mt-1"
                      style={{ color: active ? '#3182ce' : '#a0aec0' }}
                    >
                      {label}
                    </span>
                  </div>
                  {idx < 3 && (
                    <div
                      className="flex-1 h-0.5 mx-1"
                      style={{ backgroundColor: idx < currentIdx ? '#3182ce' : '#e2e8f0' }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {error && (
            <div
              className="flex items-center gap-2 p-3 rounded-lg text-[14px] mb-4"
              style={{ backgroundColor: '#fff5f5', color: '#e53e3e' }}
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {info && step === 'code' && (
            <div
              className="flex items-center gap-2 p-3 rounded-lg text-[14px] mb-4"
              style={{ backgroundColor: '#ebf8ff', color: '#2b6cb0' }}
            >
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>{info}</span>
            </div>
          )}

           {/* Step 1: 输入邮箱 */}
           {step === 'phone' && (
             <form onSubmit={handleSendCode} className="space-y-5">
               <div className="space-y-2">
                 <label className="text-[14px] font-medium text-gray-700">
                   注册邮箱
                 </label>
                 <div className="relative">
                   <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                   <Input
                     type="email"
                     value={email}
                     onChange={(e) => setEmail(e.target.value.trim())}
                     placeholder="请输入注册时的邮箱地址"
                     className="pl-10"
                   />
                 </div>
               </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                {loading ? '发送中...' : '获取验证码'}
              </Button>
            </form>
          )}

          {/* Step 2: 验证身份 */}
          {step === 'code' && (
            <form onSubmit={handleVerifyCode} className="space-y-5">
               <div className="text-[14px] text-gray-600 mb-2">
                 验证码已发送至：<span className="font-medium text-gray-900">{email}</span>
               </div>
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-gray-700">
                  6位验证码
                </label>
                <Input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="请输入6位验证码"
                  className="text-center text-lg tracking-widest h-12"
                  maxLength={6}
                />
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-gray-500">没收到？</span>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={countdown > 0}
                  className="text-[#3182ce] hover:underline font-medium disabled:text-gray-400 disabled:no-underline"
                >
                  {countdown > 0 ? `${countdown}秒后重新发送` : '重新发送'}
                </button>
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                {loading ? '验证中...' : '下一步'}
              </Button>
            </form>
          )}

          {/* Step 3: 设置新密码 */}
          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[14px] font-medium text-gray-700">
                  新密码
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="6-32 个字符"
                    className="pl-10"
                  />
                </div>
                {newPassword && passwordStrength.text && (
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((lv) => (
                        <div
                          key={lv}
                          className="h-1 w-6 rounded-full"
                          style={{
                            backgroundColor: lv <= passwordStrength.level ? passwordStrength.color : '#e2e8f0',
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-[12px]" style={{ color: passwordStrength.color }}>
                      密码强度：{passwordStrength.text}
                    </span>
                  </div>
                )}
                <p className="text-[12px] text-gray-500">
                  建议包含字母、数字和特殊字符，长度不少于8位
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[14px] font-medium text-gray-700">
                  确认新密码
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="请再次输入新密码"
                    className="pl-10"
                  />
                </div>
                {confirmPassword && newPassword && confirmPassword !== newPassword && (
                  <p className="text-[12px] text-red-500">两次输入的密码不一致</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                {loading ? '重置中...' : '确认重置密码'}
              </Button>
            </form>
          )}

          {/* Step 4: 完成 */}
          {step === 'success' && (
            <div className="text-center py-6 space-y-6">
              <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center" style={{ backgroundColor: '#f0fff4' }}>
                <CheckCircle className="w-10 h-10 text-[#38a169]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">密码重置成功</h3>
                <p className="text-[14px] text-gray-600">
                  您的新密码已生效，请使用新密码登录
                </p>
              </div>
              <Button
                onClick={() => navigate('/user/login')}
                className="w-full h-11 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                去登录
              </Button>
            </div>
          )}

          {/* 返回登录 */}
          {step !== 'success' && (
            <p className="text-center text-[13px] text-gray-500 mt-6">
              想起来了？{' '}
              <Link
                to="/user/login"
                className="text-[#3182ce] hover:underline font-medium"
              >
                返回登录
              </Link>
            </p>
          )}
        </div>

        <div className="text-center mt-6">
          <Link
            to="/patient"
            className="text-[14px] text-[#718096] hover:text-[#3182ce] transition-colors inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            返回互联网医院
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

