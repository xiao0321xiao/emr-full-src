import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, AlertCircle, ChevronRight, ShieldCheck } from 'lucide-react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { toast } from 'sonner';
import { Image } from '@client/src/components/ui/image';

const REMEMBER_KEY = 'his_login_remember';

interface RememberedLogin {
  employeeNo: string;
  password: string;
  remember: boolean;
}

function readRemembered(): RememberedLogin | null {
  try {
    const raw = localStorage.getItem(REMEMBER_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<RememberedLogin>;
    if (data.remember === false) return null;
    if (!data.employeeNo) return null;
    return {
      employeeNo: data.employeeNo,
      password: data.password || '',
      remember: true,
    };
  } catch {
    return null;
  }
}

export default function LoginPage() {
  const { login, isAuthenticated } = useHisAuth();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const navigate = useNavigate();
  const location = useLocation();
  const [employeeNo, setEmployeeNo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/hospital';

  // 打开登录页时自动带出上次成功登录的工号与密码
  useEffect(() => {
    const saved = readRemembered();
    if (saved) {
      setEmployeeNo(saved.employeeNo);
      setPassword(saved.password);
      setRemember(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    document.title = `登录 - ${hospitalName} HIS 系统`;
  }, [hospitalName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!employeeNo.trim()) {
      setError('请输入工号');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }

    setLoading(true);
    try {
      const success = await login(employeeNo.trim(), password);
      if (success) {
        try {
          if (remember) {
            localStorage.setItem(
              REMEMBER_KEY,
              JSON.stringify({ employeeNo: employeeNo.trim(), password, remember: true }),
            );
          } else {
            localStorage.removeItem(REMEMBER_KEY);
          }
        } catch {
          /* 存储失败不影响登录 */
        }
        toast.success('登录成功');
        navigate(from, { replace: true });
      } else {
        setError('工号或密码错误');
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message ||
        '登录失败，请稍后重试';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#f3f7fc]">
      {/* 浅色背景装饰 */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-blue-200/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-1/4 h-[560px] w-[560px] rounded-full bg-teal-100/30 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(15,42,74,.9) 1px, transparent 1px), linear-gradient(90deg, rgba(15,42,74,.9) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* 左上角品牌：中文院名 + HIS 系统 */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 sm:px-12">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white shadow-[0_10px_28px_-16px_rgba(15,42,74,0.45)] ring-1 ring-slate-200">
            <Image src={nailongEmblem} alt="医院院徽" className="h-10 w-10 rounded-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-x-2">
              <div className="inline-block align-top">
                <div className="whitespace-nowrap text-[15px] font-semibold leading-6 text-slate-900">{hospitalName}</div>
                <div
                  className="mt-0.5 w-full text-[9.5px] font-medium uppercase text-slate-400"
                  style={{ textAlign: 'justify', textAlignLast: 'justify', letterSpacing: '0' }}
                >
                  {hospitalEnName}
                </div>
              </div>
              <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-blue-700">HIS 系统</span>
            </div>
          </div>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/70 px-3 py-1.5 text-[11px] text-slate-500 backdrop-blur sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          院内安全登录
        </span>
      </header>

      {/* 登录卡片 */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-8">
        <div className="w-full max-w-[430px]">
          <div className="rounded-[26px] border border-slate-200/80 bg-white/95 p-7 shadow-[0_30px_80px_-52px_rgba(15,42,74,0.55)] backdrop-blur sm:p-9">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-[0_10px_26px_-18px_rgba(15,42,74,0.5)] ring-1 ring-slate-200">
                <Image src={nailongEmblem} alt="医院院徽" className="h-[52px] w-[52px] rounded-full object-cover" />
              </div>
              <div className="inline-block max-w-full align-top">
                <div className="whitespace-nowrap text-[17px] font-bold tracking-wide text-slate-900">{hospitalName}</div>
                <div
                  className="mt-1 w-full text-[10.5px] font-medium uppercase tracking-[0.06em] text-slate-500"
                  style={{ textAlign: 'justify', textAlignLast: 'justify' }}
                >
                  {hospitalEnName}
                </div>
              </div>
              <h1 className="mt-4 text-[26px] font-bold tracking-tight text-slate-900">欢迎登录</h1>
              <p className="mt-2 text-[13px] leading-6 text-slate-500">请使用院内工号与密码登录 HIS 系统</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="employeeNo" className="mb-1.5 block text-[12px] font-medium text-slate-600">工号</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <Input
                    id="employeeNo"
                    value={employeeNo}
                    onChange={(e) => setEmployeeNo(e.target.value)}
                    placeholder="请输入工号"
                    autoComplete="username"
                    autoFocus
                    className="h-12 rounded-xl border-slate-200 bg-slate-50/80 pl-11 text-[14px] focus:border-blue-400 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-[12px] font-medium text-slate-600">密码</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    autoComplete="current-password"
                    className="h-12 rounded-xl border-slate-200 bg-slate-50/80 pl-11 pr-11 text-[14px] focus:border-blue-400 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    aria-label={showPassword ? '隐藏密码' : '显示密码'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[12px] text-red-600">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <label className="flex cursor-pointer select-none items-center gap-2 text-[12px] text-slate-500">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0f5e63]"
                />
                记住工号与密码，下次自动填入
              </label>

              <Button
                type="submit"
                disabled={loading}
                className="mt-2 h-12 w-full rounded-xl bg-[#0f5e63] text-[14px] font-semibold text-white shadow-[0_14px_28px_-18px_rgba(15,94,99,0.9)] transition hover:bg-[#0b4c50]"
              >
                {loading ? '登录中...' : '登 录'}
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </form>

            <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-4 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                加密传输 · 安全登录
              </span>
              <span>遇到问题请联系信息科</span>
            </div>
          </div>

          <p className="mt-7 text-center text-[11px] leading-5 text-slate-400">
            © 2026 {hospitalName} · 仅供院内授权人员使用
          </p>
        </div>
      </main>
    </div>
  );
}
