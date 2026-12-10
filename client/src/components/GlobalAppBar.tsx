import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Download, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * 全院统一状态条：时间 / 星期 / 登录账号 / 工号 / 职级 / 科室 / 退出登录
 * 登录后在所有页面顶部常驻显示
 */
export const GlobalAppBar: React.FC = () => {
  const { isAuthenticated, user, logout } = useHisAuth();
  const navigate = useNavigate();
  const [now, setNow] = useState<Date>(() => new Date());
  const [appVersion, setAppVersion] = useState<string>('1.9.44');
  const [hasUpdate, setHasUpdate] = useState<boolean>(false);
  const [isShellClient, setIsShellClient] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch('/__shell/version', { cache: 'no-store' });
        if (r.ok) {
          const j = await r.json();
          if (!cancelled && j?.version) {
            setAppVersion(String(j.version));
            setIsShellClient(true);
          }
        }
      } catch { /* 网页端没有该接口，忽略 */ }
      try {
        const r = await fetch('/__shell/update/check', { cache: 'no-store' });
        if (r.ok) {
          const j = await r.json();
          if (!cancelled) setHasUpdate(Boolean(j?.update || j?.hasUpdate));
        }
      } catch { /* ignore */ }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    document.body.classList.add('has-appbar');
    return () => document.body.classList.remove('has-appbar');
  }, [isAuthenticated]);

  if (!isAuthenticated || !user) return null;

  const timeText = `${now.getFullYear()}年${pad(now.getMonth() + 1)}月${pad(now.getDate())}日 ${WEEKDAYS[now.getDay()]} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const roles = (user.roles || []).map((r) => ({ admin: '管理员', doctor: '医师', nurse: '护士', pharmacist: '药师' })[r] || r);
  const levelText = [user.title, user.level].filter(Boolean).join(' · ');

  const handleLogout = async (): Promise<void> => {
    try {
      await logout();
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem('his_role');
      localStorage.removeItem('doctor_profile');
    } catch {
      // ignore
    }
    navigate('/his/login');
  };

  return (
    <>
      <style>{`
        body.has-appbar { padding-top: 34px; }
        body.has-appbar .h-screen { height: calc(100vh - 34px) !important; }
        body.has-appbar .min-h-screen { min-height: calc(100vh - 34px) !important; }
        @media print {
          body.has-appbar { padding-top: 0 !important; }
          .app-topbar { display: none !important; }
        }
      `}</style>
      <div
        className="app-topbar"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 34,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '0 14px',
          background: 'linear-gradient(90deg,#12395c 0%,#1f4e79 45%,#2b6cb0 100%)',
          color: '#fff',
          fontSize: 12,
          lineHeight: 1,
          zIndex: 4000,
          boxShadow: '0 1px 6px rgba(15,40,70,.25)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, overflow: 'hidden' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
            <UserRound size={13} />
            {user.realName}
            {user.employeeNo ? <span style={{ fontWeight: 400, opacity: 0.85 }}>（工号 {user.employeeNo}）</span> : null}
          </span>
          {levelText ? <span style={{ opacity: 0.92 }}>{levelText}</span> : null}
          {user.department ? (
            <span style={{ opacity: 0.92, paddingLeft: 8, borderLeft: '1px solid rgba(255,255,255,.32)' }}>
              {user.department}
            </span>
          ) : null}
          {roles.length > 0 ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 7px', borderRadius: 9, background: 'rgba(255,255,255,.16)', fontSize: 11 }}>
              <ShieldCheck size={11} />
              {roles.join(' / ')}
            </span>
          ) : null}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span
            title="当前应用版本"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '1px 7px', borderRadius: 9,
              background: 'rgba(255,255,255,.16)', fontSize: 11,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            v{appVersion}
          </span>
          <span
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 11,
              color: hasUpdate ? '#fde68a' : 'rgba(255,255,255,.78)',
            }}
          >
            <Download size={11} />
            {isShellClient ? (hasUpdate ? '有新版本' : '已是最新') : '网页版'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontVariantNumeric: 'tabular-nums' }}>
            <Clock size={13} />
            {timeText}
          </span>
          <button
            type="button"
            onClick={() => void handleLogout()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              height: 22,
              padding: '0 10px',
              borderRadius: 4,
              border: '1px solid rgba(255,255,255,.6)',
              background: 'rgba(255,255,255,.12)',
              color: '#fff',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            <LogOut size={11} />
            退出登录
          </button>
        </div>
      </div>
    </>
  );
};

export default GlobalAppBar;

