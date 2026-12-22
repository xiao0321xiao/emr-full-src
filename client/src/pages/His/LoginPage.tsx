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
import { loadLastLogin, saveLastLogin } from '@client/src/utils/lastLogin';

export default function LoginPage() {
  const { login, isAuthenticated } = useHisAuth();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const navigate = useNavigate();
  const location = useLocation();
  /* 上次登录过的账号密码自动填好（只是填写，仍需本人点登录） */
  const [employeeNo, setEmployeeNo] = useState(() => loadLastLogin().employeeNo);
  const [password, setPassword] = useState(() => loadLastLogin().password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/hospital';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    document.title = `登录 - ${hospitalName} HIS 系统`;
  }, [hospitalName]);

  /* 被云端强行下线（账号停用/删除）后回到登录页，明确告诉本人原因 */
  useEffect(() => {
    const reason = sessionStorage.getItem('his_kick_reason');
    if (!reason) return;
    sessionStorage.removeItem('his_kick_reason');
    setError(reason);
    toast.error(reason);
  }, []);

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
        saveLastLogin(employeeNo.trim(), password);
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
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white shadow-[0_10px_28px_-16px_rgba(15_42_74_0.45)] ring-1 ring-slate-200">
            <Image src={nailongEmblem} alt="医院院徽" className="h-10 w-10 rounded-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 text-[15px] font-semibold leading-6 text-slate-900">
              <span className="whitespace-nowrap">{hospitalName}</span>
              <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-blue-700">HIS 系统</span>
            </div>
            <p className="mt-0.5 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">
              {hospitalEnName} · HIS SYSTEM
            </p>
          </div>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/70 px-3 py-1.5 text-[11px] text-slate-500 backdrop-blur sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          院内安全登录
        </span>
      </header>

      {/* 登录卡片 */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-8">
        <div className="w-full max-w-[430px]" style={{ width: '100%', maxWidth: 430 }}>
          <div
            className="rounded-[26px] border border-slate-200/80 bg-white/95 backdrop-blur"
            style={{
              padding: '34px 34px 26px',
              borderRadius: 26,
              background: '#ffffff',
              border: '1px solid rgba(226,232,240,0.9)',
              boxShadow: '0 30px 80px -52px rgba(15,42,74,0.55)',
            }}
          >
            <div style={{ marginBottom: 26 }}>
              <div
                className="rounded-2xl bg-blue-50 ring-1 ring-blue-100"
                style={{
                  width: 56,
                  height: 56,
                  margin: '0 auto 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Image src={nailongEmblem} alt="医院院徽" className="h-11 w-11 rounded-full object-cover" />
              </div>
              {/* 院名：中文一行，英文一行，英文按中文宽度两端对齐（等长） */}
              <div style={{ width: 'fit-content', margin: '0 auto', textAlign: 'center' }}>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: 1,
                    color: '#0f2a4a',
                    lineHeight: 1.3,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {hospitalName}
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 9,
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    color: '#64748b',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    width: '100%',
                    textAlign: 'justify',
                    textAlignLast: 'justify',
                  }}
                >
                  {hospitalEnName}
                </div>
              </div>
              <h1 className="text-[27px] font-bold tracking-tight text-slate-900" style={{ margin: '18px 0 0', textAlign: 'center' }}>欢迎登录</h1>
              <p className="text-[13px] leading-6 text-slate-500" style={{ margin: '8px 0 0', textAlign: 'center' }}>请使用院内工号与密码登录 HIS 系统</p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
              <div>
                <label htmlFor="employeeNo" className="block text-[12px] font-medium text-slate-600" style={{ marginBottom: 6 }}>工号</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <Input
                    id="employeeNo"
                    value={employeeNo}
                    onChange={(e) => setEmployeeNo(e.target.value)}
                    placeholder="请输入工号"
                    autoComplete="username"
                    autoFocus
                    className="rounded-xl border-slate-200 bg-slate-50/80 text-[14px] focus:border-blue-400 focus:bg-white"
                    style={{ height: 48, width: '100%', paddingLeft: 44, borderRadius: 12 }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-[12px] font-medium text-slate-600" style={{ marginBottom: 6 }}>密码</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    autoComplete="current-password"
                    className="rounded-xl border-slate-200 bg-slate-50/80 text-[14px] focus:border-blue-400 focus:bg-white"
                    style={{ height: 48, width: '100%', paddingLeft: 44, paddingRight: 44, borderRadius: 12 }}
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

              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl text-[14px] font-semibold text-white"
                style={{
                  height: 48,
                  width: '100%',
                  borderRadius: 12,
                  background: '#0f5e63',
                  color: '#ffffff',
                  fontSize: 14,
                  fontWeight: 600,
                  marginTop: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                }}
              >
                {loading ? '登录中...' : '登 录'}
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </form>

            <div className="flex items-center justify-between border-t border-slate-100 text-[11px] text-slate-400" style={{ marginTop: 24, paddingTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                加密传输 · 安全登录
              </span>
              <span>遇到问题请联系信息科</span>
            </div>
          </div>

          <p className="text-center text-[11px] leading-5 text-slate-400" style={{ marginTop: 24, textAlign: 'center' }}>
            © 2026 {hospitalName} · 仅供院内授权人员使用
          </p>
        </div>
      </main>
    </div>
  );
}
