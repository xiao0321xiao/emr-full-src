import { useState, useEffect, useRef } from 'react';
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

/**
 * 院名双行品牌区：中文院名定宽度，英文院名按实测宽度缩放到与中文名完全等长。
 * 用实测而不是纯 CSS 两端对齐，是因为中文字号大于英文时英文自然宽度会撑大容器，
 * 导致 text-align:justify 失效（末行没有可拉伸的空间）。
 */
function BrandTitles({
  name,
  en,
  nameClassName,
  enClassName,
  enFontSize,
  center = false,
}: {
  name: string;
  en: string;
  nameClassName: string;
  enClassName: string;
  enFontSize: number;
  center?: boolean;
}) {
  const nameRef = useRef<HTMLDivElement | null>(null);
  const enRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fit = () => {
      const nameEl = nameRef.current;
      const enEl = enRef.current;
      if (!nameEl || !enEl) return;
      const target = nameEl.getBoundingClientRect().width;
      if (!target) return;

      enEl.style.whiteSpace = 'nowrap';
      enEl.style.width = 'max-content';
      enEl.style.letterSpacing = '0px';
      enEl.style.fontSize = `${enFontSize}px`;
      const natural = enEl.getBoundingClientRect().width;
      if (!natural) return;

      // 只缩放字号让整行英文自然宽度＝中文名宽度，不再靠字间距硬凑，
      // 否则英文会溢出到右侧的「HIS 系统」徽标上
      const scaled = Math.min(enFontSize, (enFontSize * target) / natural);
      enEl.style.fontSize = `${Math.round(Math.max(enFontSize * 0.55, scaled) * 100) / 100}px`;
      enEl.style.width = `${target}px`;
      enEl.style.overflow = 'hidden';
    };

    fit();
    const timer = window.setTimeout(fit, 120);
    const timer2 = window.setTimeout(fit, 400);
    window.addEventListener('resize', fit);
    // 字体加载完成后中文宽度会变，重新对齐一次，避免英文比中文短
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => fit()).catch(() => undefined);
    }
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && nameRef.current) {
      ro = new ResizeObserver(() => fit());
      ro.observe(nameRef.current);
    }
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(timer2);
      window.removeEventListener('resize', fit);
      if (ro) ro.disconnect();
    };
  }, [name, en, enFontSize]);

  return (
    <div className={`min-w-0 overflow-hidden align-top ${center ? 'inline-block text-center' : 'inline-block'}`}>
      <div ref={nameRef} className={nameClassName}>{name}</div>
      <div ref={enRef} className={enClassName}>{en}</div>
    </div>
  );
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
      <header className="relative z-10 flex items-center justify-between gap-3 px-5 py-5 sm:px-12 sm:py-6">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white shadow-[0_10px_28px_-16px_rgba(15,42,74,0.45)] ring-1 ring-slate-200 sm:h-12 sm:w-12">
            <Image src={nailongEmblem} alt="医院院徽" className="h-9 w-9 rounded-full object-cover sm:h-10 sm:w-10" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex w-fit max-w-full min-w-0 items-center gap-x-2">
              <div className="min-w-0 flex-1 overflow-hidden">
                <BrandTitles
                  name={hospitalName}
                  en={hospitalEnName}
                  nameClassName="inline-block max-w-full truncate whitespace-nowrap text-[13.5px] font-semibold leading-5 text-slate-900 sm:text-[15px] sm:leading-6"
                  enClassName="mt-0.5 text-[9px] font-medium uppercase text-slate-400 sm:text-[9.5px]"
                  enFontSize={9.5}
                />
              </div>
              <span className="shrink-0 rounded-md bg-blue-50 px-1.5 py-0.5 text-[10.5px] font-semibold tracking-[0.08em] text-blue-700 sm:text-[11px] sm:tracking-[0.12em]">HIS 系统</span>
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
              <BrandTitles
                center
                name={hospitalName}
                en={hospitalEnName}
                nameClassName="inline-block w-max whitespace-nowrap text-[17px] font-bold tracking-wide text-slate-900"
                enClassName="mt-1 text-[10.5px] font-medium uppercase text-slate-500"
                enFontSize={10.5}
              />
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
