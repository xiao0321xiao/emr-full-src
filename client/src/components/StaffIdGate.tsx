import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import { useHisAuth } from '@client/src/hooks/useHisAuth';

/**
 * 心理测评首页的工号验证门。
 *
 * 需求：进入量表列表（图一）前必须先做一次工号验证，避免患者/非本院人员直接进入评估模块。
 * 复用 HIS 工号登录接口（工号 + 密码），登录态与 HIS 共用 his_token；
 * 已登录（含从互联网医院/门诊跳转过来）直接放行，不再二次输入。
 */
const REMEMBER_KEY = 'assess_gate_remember';

interface StaffIdGateProps {
  children: React.ReactNode;
}

const StaffIdGate: React.FC<StaffIdGateProps> = ({ children }) => {
  const { isAuthenticated, loading, login } = useHisAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(REMEMBER_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { username?: string; password?: string };
        if (saved.username) setUsername(saved.username);
        if (saved.password) setPassword(saved.password);
      }
    } catch {
      /* ignore */
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
        正在校验工号…
      </div>
    );
  }

  if (isAuthenticated) return <>{children}</>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('请输入工号和密码');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await login(username, password);
      try {
        if (remember) {
          localStorage.setItem(
            REMEMBER_KEY,
            JSON.stringify({ username: username.trim(), password }),
          );
        } else {
          localStorage.removeItem(REMEMBER_KEY);
        }
      } catch {
        /* ignore */
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || '工号或密码错误，请核对后重试';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-sm border border-slate-200 p-7">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#3182ce] flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-lg font-bold text-slate-800">心理测评 · 工号验证</h1>
          <p className="text-xs text-slate-500 mt-1">请输入本院工号与密码后进入量表列表</p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <span className="text-xs text-slate-600">工号</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入工号"
              autoComplete="username"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#3182ce]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-600">密码</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#3182ce]"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600 select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4"
            />
            记住工号和密码，下次直接进入
          </label>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-600">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#3182ce] text-white text-sm font-medium py-2.5 hover:bg-[#2b6cb0] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            验证并进入
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
          <Link to="/admin/login" className="hover:text-[#3182ce]">
            管理员入口
          </Link>
          <Link to="/hospital" className="hover:text-[#3182ce]">
            返回 HIS 系统
          </Link>
        </div>

        <Link
          to="/patient"
          className="mt-3 block w-full rounded-lg border border-slate-200 bg-slate-50 py-2 text-center text-xs text-slate-500 transition hover:border-[#3182ce] hover:text-[#3182ce]"
        >
          返回互联网医院首页
        </Link>
      </div>
    </div>
  );
};

export default StaffIdGate;
