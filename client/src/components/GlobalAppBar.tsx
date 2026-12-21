import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Clock, Download, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { superiorDoctorOf } from '@client/src/data/doctor-hierarchy';
import { normalizeDepartmentName } from '@client/src/utils/patient-info';

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * 全院统一状态条：时间 / 星期 / 登录账号 / 工号 / 职级 / 科室 / 退出登录
 * 登录后在所有页面顶部常驻显示
 */
export const GlobalAppBar: React.FC = () => {
  const { isAuthenticated, user, logout } = useHisAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [now, setNow] = useState<Date>(() => new Date());
  const [appVersion, setAppVersion] = useState<string>('2.2.3');
  const [hasUpdate, setHasUpdate] = useState<boolean>(false);
  const [updateCheckState, setUpdateCheckState] = useState<'checking' | 'latest' | 'error' | 'needtoken' | 'disabled'>('checking');
  const [updateCheckError, setUpdateCheckError] = useState<string>('');
  const [checkingAgain, setCheckingAgain] = useState<boolean>(false);
  const [updateInfo, setUpdateInfo] = useState<{ latest: string; notes: string; url: string; mandatory: boolean } | null>(null);
  const [updateOpen, setUpdateOpen] = useState<boolean>(false);
  const [updatePhase, setUpdatePhase] = useState<'idle' | 'downloading' | 'ready' | 'error'>('idle');
  const [updatePercent, setUpdatePercent] = useState<number>(0);
  const [updateMessage, setUpdateMessage] = useState<string>('');

  const [shellAvailable, setShellAvailable] = useState<boolean | null>(null);

  /* 检查更新：区分「确实是最新」与「检查失败」，失败时不能谎报已是最新 */
  const checkUpdate = React.useCallback(async () => {
    try {
      const r = await fetch('/__shell/update/check', { cache: 'no-store' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      if (j?.disabled) { setUpdateCheckState('disabled'); setHasUpdate(false); return; }
      const has = Boolean(j?.update || j?.hasUpdate);
      setHasUpdate(has);
      if (has) {
        setUpdateInfo({
          latest: String(j?.latest || ''),
          notes: String(j?.notes || ''),
          url: String(j?.url || ''),
          mandatory: j?.mandatory !== false,
        });
        setUpdateCheckState('latest');
        setUpdateCheckError('');
        setUpdateOpen(true);
        return;
      }
      if (j?.error || j?.needToken) {
        setUpdateCheckState(j?.needToken ? 'needtoken' : 'error');
        setUpdateCheckError(String(j?.error || '未配置更新令牌'));
        return;
      }
      setUpdateCheckState('latest');
      setUpdateCheckError('');
    } catch (e) {
      setUpdateCheckState('error');
      setUpdateCheckError(e instanceof Error ? e.message : String(e));
    } finally {
      setCheckingAgain(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch('/__shell/version', { cache: 'no-store' });
        if (r.ok) {
          const j = await r.json();
          if (!cancelled && j?.version) {
            setAppVersion(String(j.version));
            setShellAvailable(true);
          } else if (!cancelled) {
            setShellAvailable(false);
          }
        } else if (!cancelled) {
          setShellAvailable(false);
        }
      } catch { /* 网页端没有该接口，忽略 */
        if (!cancelled) setShellAvailable(false);
      }
      if (cancelled) return;
      await checkUpdate();
    })();
    return () => { cancelled = true; };
  }, [checkUpdate]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  /* 患者侧页面（挂号端、患者端、专属码作答、自助量表、报告/任务查询、发票查验、登录页）
     一律不显示院内员工工号状态条 */
  const isPatientFacing = (pathname: string): boolean =>
    pathname === '/portal'
    || pathname.startsWith('/portal/')
    || pathname === '/patient'
    || pathname.startsWith('/patient/')
    || pathname === '/clinic/assessment-task'
    || pathname.startsWith('/clinic/assessment-task/')
    || pathname === '/clinic/self-check'
    || /^\/assessment\/[^/]+$/.test(pathname)
    || /^\/report\//.test(pathname)
    || /^\/task\//.test(pathname)
    || pathname === '/invoice-verify'
    || pathname.startsWith('/user/')
    || pathname === '/his/login'
    || pathname === '/admin/login';

  const hidden = !isAuthenticated || !user || isPatientFacing(location.pathname);

  useEffect(() => {
    if (hidden) return undefined;
    document.body.classList.add('has-appbar');
    return () => document.body.classList.remove('has-appbar');
  }, [hidden]);

  if (hidden) return null;

  const timeText = `${now.getFullYear()}年${pad(now.getMonth() + 1)}月${pad(now.getDate())}日 ${WEEKDAYS[now.getDay()]} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const roles = (user.roles || []).map((r) => ({ admin: '管理员', doctor: '医师', nurse: '护士', pharmacist: '药师' })[r] || r);
  const levelText = [user.title, user.level].filter(Boolean).join(' · ');
  /* 上级医生：全员统一为乐可；乐可本人登录时不显示该栏 */
  const superiorName = superiorDoctorOf(user.realName, user.employeeNo);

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

  const handleStartUpdate = async (): Promise<void> => {
    if (updatePhase === 'downloading' || updatePhase === 'ready') return;
    setUpdatePhase('downloading');
    setUpdatePercent(0);
    setUpdateMessage('正在准备更新包…');
    let timer = 0;
    let finished = false;
    let lastPercent = 0;
    const stop = () => {
      finished = true;
      if (timer) window.clearInterval(timer);
    };
    const poll = async (): Promise<void> => {
      try {
        const pr = await fetch('/__shell/update/progress', { cache: 'no-store' });
        const pj = await pr.json();
        if (finished) return;
        const percent = Math.max(0, Math.min(100, Number(pj?.percent || 0)));
        if (pj?.done) {
          stop();
          setUpdatePercent(100);
          setUpdatePhase('ready');
          setUpdateMessage('下载完成，点「立即重启安装」即可完成升级。');
          return;
        }
        if (pj?.error) {
          stop();
          setUpdatePhase('error');
          setUpdateMessage(String(pj.error));
          return;
        }
        if (pj?.active) {
          if (percent > 0) {
            lastPercent = percent;
            setUpdatePercent(percent);
          }
          setUpdateMessage(percent > 0 ? `正在下载更新包 ${percent.toFixed(0)}%` : '正在连接更新地址…');
        }
      } catch {
        stop();
        setUpdatePhase('error');
        setUpdateMessage('读取下载进度失败，请稍后重试。');
      }
    };
    /* 先开始轮询，再发下载请求：服务器下载大文件耗时较长，
       不能等 /update/apply 返回后才显示进度，否则界面会一直停在“正在连接”。 */
    timer = window.setInterval(poll, 800);
    void poll();
    const connectWatchdog = window.setTimeout(() => {
      if (!finished && lastPercent <= 0) {
        stop();
        setUpdatePhase('error');
        setUpdateMessage('连接更新服务器超时，请检查网络后重试。');
      }
    }, 45000);
    try {
      const r = await fetch('/__shell/update/apply', { method: 'POST', cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (finished) return;
      if (!j?.scheduled) {
        stop();
        window.clearTimeout(connectWatchdog);
        setUpdatePhase('error');
        setUpdateMessage(String(j?.reason || '无法启动更新，请稍后重试。'));
        return;
      }
      if (j?.ready) {
        stop();
        window.clearTimeout(connectWatchdog);
        setUpdatePercent(100);
        setUpdatePhase('ready');
        setUpdateMessage('最新安装包已准备好，点「立即重启安装」即可完成升级。');
        return;
      }
      window.clearTimeout(connectWatchdog);
      setUpdateMessage('正在下载更新包…');
    } catch {
      if (!finished) {
        stop();
        window.clearTimeout(connectWatchdog);
        setUpdatePhase('error');
        setUpdateMessage('无法连接本机更新服务，请稍后重试。');
      }
    }
  };

  const handleRestartToInstall = async (): Promise<void> => {
    setUpdateMessage('正在重启并安装，请稍候…');
    try {
      await fetch('/__shell/update/restart', { method: 'POST', cache: 'no-store' });
    } catch {
      setUpdateMessage('重启失败，请手动关闭程序后重新打开安装包完成升级。');
    }
  };

  return (
    <>
      <style>{`
        body.has-appbar { padding-top: 0; }
        body.has-appbar .h-screen { height: calc(100vh - 34px) !important; }
        body.has-appbar .min-h-screen { min-height: calc(100vh - 34px) !important; }
        @media print {
          body.has-appbar { padding-top: 0 !important; }
          .app-topbar { display: none !important; }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(251,146,60,.45); }
          50% { box-shadow: 0 0 0 4px rgba(251,146,60,0); }
        }
      `}</style>
      <div
        className="app-topbar"
        style={{
          position: 'sticky',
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
          </span>
          {levelText ? <span style={{ opacity: 0.92 }}>{levelText}</span> : null}
          {superiorName ? (
            <span style={{ opacity: 0.92, paddingLeft: 8, borderLeft: '1px solid rgba(255,255,255,.32)' }}>
              上级医生 {superiorName}
            </span>
          ) : null}
          {user.department ? (
            <span style={{ opacity: 0.92, paddingLeft: 8, borderLeft: '1px solid rgba(255,255,255,.32)' }}>
              {normalizeDepartmentName(user.department)}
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
          {hasUpdate ? (
            <button
              type="button"
              onClick={() => setUpdateOpen(true)}
              title={`新版本 ${updateInfo?.latest || ''} 可用，点击查看更新内容`}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                fontSize: 11, padding: '1px 8px', borderRadius: 9, cursor: 'pointer',
                color: '#fff', background: '#c2410c', border: '1px solid #fb923c',
                animation: 'pulse 1.8s ease-in-out infinite',
              }}
            >
              <Download size={11} />
              有新版本 {updateInfo?.latest ? `v${updateInfo.latest}` : ''}
            </button>
          ) : shellAvailable === false ? null : updateCheckState === 'latest' ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'rgba(255,255,255,.78)' }}>
              <Download size={11} />
              已是最新
            </span>
          ) : updateCheckState === 'disabled' ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'rgba(255,255,255,.6)' }}>
              <Download size={11} />
              自动更新已停用
            </span>
          ) : updateCheckState === 'error' ? (
            <button
              type="button"
              onClick={() => { if (checkingAgain) return; setCheckingAgain(true); setUpdateCheckState('checking'); void checkUpdate(); }}
              title={`检查更新失败${updateCheckError ? '：' + updateCheckError : ''}，点击重试`}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                fontSize: 11, padding: '1px 8px', borderRadius: 9, cursor: 'pointer',
                color: '#ffe4c2', background: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,214,170,.65)',
              }}
            >
              <Download size={11} />
              检查更新失败，点击重试
            </button>
          ) : updateCheckState === 'needtoken' ? (
            <span
              title={updateCheckError || '需要在客户端配置 GitHub 只读令牌才能检查更新'}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#ffe4c2' }}
            >
              <Download size={11} />
              未配置更新令牌
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'rgba(255,255,255,.6)' }}>
              <Download size={11} />
              检查更新中…
            </span>
          )}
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
      {updateOpen && updateInfo && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 5000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(15,23,42,.48)', padding: 16,
          }}
          onClick={() => setUpdateOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 520, maxWidth: '92vw', maxHeight: '82vh', overflow: 'auto',
              background: '#fff', borderRadius: 10, boxShadow: '0 18px 48px rgba(15,23,42,.35)',
            }}
          >
            <div style={{ padding: '14px 18px', background: 'linear-gradient(90deg,#12395c,#2b6cb0)', color: '#fff' }}>
              <div style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Download size={15} />
                发现新版本 v{updateInfo.latest || ''}
              </div>
              <div style={{ fontSize: 11, opacity: .85, marginTop: 3 }}>
                当前版本 v{appVersion}{updateInfo.mandatory ? ' · 建议立即更新' : ''}
              </div>
            </div>
            <div style={{ padding: '14px 18px' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 8 }}>本次更新内容</div>
              <div style={{
                fontSize: 12, lineHeight: 1.8, color: '#475569',
                background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8,
                padding: '10px 12px', whiteSpace: 'pre-wrap', minHeight: 72,
              }}>
                {updateInfo.notes || `升级到 v${updateInfo.latest}，修复已知问题并优化使用体验。`}
              </div>
              <div style={{ marginTop: 10, fontSize: 11, color: '#64748b' }}>
                安装包由 GitHub 发布，安装前请先退出正在运行的旧版本，数据会自动保留。
              </div>
            </div>
            <div style={{ padding: '0 18px 16px' }}>
              {updatePhase === 'downloading' && (
                <div style={{ marginBottom: 10 }}>
                  <div style={{ height: 6, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${updatePercent}%`, background: '#2b6cb0', transition: 'width .3s' }} />
                  </div>
                  <div style={{ marginTop: 4, fontSize: 11, color: '#475569' }}>{updateMessage}</div>
                </div>
              )}
              {updatePhase === 'ready' && (
                <div style={{ marginBottom: 10, fontSize: 11, color: '#15803d' }}>{updateMessage}</div>
              )}
              {updatePhase === 'error' && (
                <div style={{ marginBottom: 10, fontSize: 11, color: '#b91c1c' }}>{updateMessage}</div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setUpdateOpen(false)}
                  style={{
                    height: 32, padding: '0 14px', borderRadius: 6, cursor: 'pointer',
                    border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontSize: 12,
                  }}
                >
                  稍后提醒
                </button>
                <button
                  type="button"
                  onClick={() => { if (updatePhase === 'ready') void handleRestartToInstall(); else void handleStartUpdate(); }}
                  disabled={updatePhase === 'downloading'}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    height: 32, padding: '0 16px', borderRadius: 6,
                    border: 0, background: updatePhase === 'downloading' ? '#94a3b8' : '#2b6cb0',
                    color: '#fff', fontSize: 12, fontWeight: 600,
                    cursor: updatePhase === 'downloading' ? 'default' : 'pointer',
                  }}
                >
                  <Download size={13} />
                  {updatePhase === 'downloading' ? '下载中…' : updatePhase === 'ready' ? '立即重启安装' : '立即更新'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalAppBar;
