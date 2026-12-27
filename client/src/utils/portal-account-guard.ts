/**
 * 患者端账号停用守卫
 * 管理员在「患者端账号管理」里停用账号后，患者端要立刻被踢出：
 * 1）定时轮询 /api/patient-portal/accounts/:id/session-state；2）任何接口返回「账号已停用」403 时由拦截器广播事件。
 * 命中后清空本地登录态，并在页面上盖一层不可穿透的弹窗，只提示「你的账号因违规已被停用」，其余功能一律不可用。
 */
import { getAccountSessionState } from '@client/src/api/patientPortal';

const OVERLAY_ID = 'portal-account-guard-overlay';
let pollTimer: number | null = null;
let shown = false;

function clearPortalSession() {
  const keys = [
    'portal_current_account',
    'portal_current_patient',
    'portal_logged_accounts',
    'portal_account_patients',
    'portal_bound_patients',
  ];
  keys.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  });
}

function renderOverlay(message: string) {
  if (document.getElementById(OVERLAY_ID)) return;
  const wrap = document.createElement('div');
  wrap.id = OVERLAY_ID;
  wrap.setAttribute(
    'style',
    [
      'position:fixed', 'inset:0', 'z-index:2147483600',
      'background:rgba(15,23,42,0.55)', 'backdrop-filter:blur(2px)',
      'display:flex', 'align-items:center', 'justify-content:center',
      'padding:24px', 'font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif',
    ].join(';'),
  );
  const card = document.createElement('div');
  card.setAttribute(
    'style',
    [
      'width:100%', 'max-width:330px', 'background:#fff', 'border-radius:16px',
      'padding:26px 22px 18px', 'text-align:center', 'box-shadow:0 18px 50px rgba(0,0,0,0.22)',
    ].join(';'),
  );
  const icon = document.createElement('div');
  icon.textContent = '!';
  icon.setAttribute(
    'style',
    [
      'width:56px', 'height:56px', 'margin:0 auto 14px', 'border-radius:50%',
      'background:#fee2e2', 'color:#dc2626', 'font-size:30px', 'font-weight:700',
      'line-height:56px',
    ].join(';'),
  );
  const title = document.createElement('div');
  title.textContent = message || '你的账号因违规已被停用';
  title.setAttribute('style', 'font-size:17px;font-weight:600;color:#111827;line-height:1.6;');
  const desc = document.createElement('div');
  desc.textContent = '当前账号已无法使用挂号、缴费、报告、在线咨询等全部功能，如有疑问请联系医院管理员。';
  desc.setAttribute('style', 'margin-top:10px;font-size:13px;color:#6b7280;line-height:1.8;text-align:left;');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = '我知道了';
  btn.setAttribute(
    'style',
    [
      'margin-top:20px', 'width:100%', 'height:42px', 'border:none', 'border-radius:10px',
      'background:#1fac93', 'color:#fff', 'font-size:15px', 'font-weight:600', 'cursor:pointer',
    ].join(';'),
  );
  btn.onclick = () => {
    /* 只允许刷新回登录页，不允许继续使用任何功能 */
    window.location.reload();
  };
  card.appendChild(icon);
  card.appendChild(title);
  card.appendChild(desc);
  card.appendChild(btn);
  wrap.appendChild(card);
  document.body.appendChild(wrap);
}

export function blockPortalAccount(message = '你的账号因违规已被停用') {
  if (shown) return;
  shown = true;
  clearPortalSession();
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
  renderOverlay(message);
}

async function checkOnce() {
  let accountId = '';
  try {
    const raw = localStorage.getItem('portal_current_account');
    const account = raw ? (JSON.parse(raw) as { id?: string }) : null;
    accountId = String(account?.id || '');
  } catch {
    accountId = '';
  }
  if (!accountId) return;
  try {
    const data = await getAccountSessionState(accountId);
    if (data?.status === 'disabled') blockPortalAccount(data.message || '你的账号因违规已被停用');
  } catch {
    /* 网络异常不算停用 */
  }
}

/** 挂载守卫：只需在患者端入口调用一次 */
export function installPortalAccountGuard() {
  if (typeof window === 'undefined') return;
  if ((window as unknown as { __portalGuardInstalled?: boolean }).__portalGuardInstalled) return;
  (window as unknown as { __portalGuardInstalled?: boolean }).__portalGuardInstalled = true;
  window.addEventListener('portal-account-disabled', (event) => {
    const detail = (event as CustomEvent<{ message?: string }>).detail;
    blockPortalAccount(detail?.message || '你的账号因违规已被停用');
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'portal_current_account' && event.newValue) void checkOnce();
  });
  void checkOnce();
  pollTimer = window.setInterval(() => void checkOnce(), 6000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void checkOnce();
  });
}
