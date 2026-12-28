/**
 * 患者端账号停用守卫
 * 管理员在「患者端账号管理」里停用账号后，患者端要立刻被踢出：
 * 1）定时轮询 /api/patient-portal/accounts/:id/session-state；2）任何接口返回「账号已停用」403 时由拦截器广播事件。
 * 命中后清空本地登录态，并在页面上盖一层不可穿透的弹窗，只提示「你的账号因违规已被停用」，其余功能一律不可用。
 */
import { getAccountSessionState } from '@client/src/api/patientPortal';
import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';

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
  installPortalRestrictInterceptor();
}

/* 全科停诊：只在「图文咨询」页面内显示提示条，挂号/预约等其它页面不受影响 */
const SUSPEND_BANNER_ID = 'portal-suspend-banner';

function renderSuspendBanner(reason: string) {
  if (typeof document === 'undefined') return;
  let bar = document.getElementById(SUSPEND_BANNER_ID);
  if (!bar) {
    bar = document.createElement('div');
    bar.id = SUSPEND_BANNER_ID;
    bar.setAttribute(
      'style',
      [
        'position:sticky', 'top:0', 'left:0', 'right:0', 'z-index:60',
        'background:#fff4e5', 'color:#b45309', 'border-bottom:1px solid #fcd9a8',
        'font-size:12.5px', 'line-height:1.5', 'padding:6px 14px', 'text-align:center',
        'font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif',
      ].join(';'),
    );
    const host = document.querySelector('.patient-portal') || document.body;
    host.insertBefore(bar, host.firstChild);
  }
  bar.textContent = reason
    ? `图文咨询暂停中（${reason}），暂停期间不能在线问诊，请留意开诊通知`
    : '图文咨询暂停中，暂停期间不能在线问诊，请留意开诊通知';
}

/** 进入图文咨询页面时调用：查询停诊状态并显示提示条 */
export async function mountConsultSuspendBanner(): Promise<void> {
  const status = await fetchPortalServiceStatus(true);
  if (status.suspended) renderSuspendBanner(status.reason);
  else removeSuspendBanner();
}

/** 离开图文咨询页面时调用：移除提示条 */
export function unmountConsultSuspendBanner(): void {
  removeSuspendBanner();
}

function removeSuspendBanner() {
  if (typeof document === 'undefined') return;
  const bar = document.getElementById(SUSPEND_BANNER_ID);
  if (bar) bar.remove();
}

/* ---------------------------------------------------------------------------
   全局兜底：不管是哪个页面、哪个按钮发出的「挂号」「图文咨询」提交请求，
   只要当前账号被永久拒诊，就在请求层直接拦掉并弹窗，谁都绕不过去。
--------------------------------------------------------------------------- */
const RESTRICTED_CONSULT_TEXT = '你已被永久拒诊，图文咨询提交失败';
const RESTRICTED_REGISTRATION_TEXT = '你已被永久拒诊，挂号失败';

function readPortalIdentity(): {
  accountId?: string;
  patientName?: string;
  patientNo?: string;
  phone?: string;
} {
  try {
    const raw = localStorage.getItem('portal_current_account');
    const account = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    if (!account) return {};
    return {
      accountId: String(account.id || ''),
      patientName: String(account.name || ''),
      patientNo: String(account.patientNo || ''),
      phone: String(account.phone || ''),
    };
  } catch {
    return {};
  }
}

function installPortalRestrictInterceptor() {
  const flag = window as unknown as { __portalRestrictInterceptor?: boolean };
  if (flag.__portalRestrictInterceptor) return;
  flag.__portalRestrictInterceptor = true;
  axiosForBackend.interceptors.request.use(async (config) => {
    const method = String(config?.method || 'get').toLowerCase();
    const url = String(config?.url || '');
    if (method !== 'post') return config;
    let scope: 'consult' | 'registration' | null = null;
    if (/\/api\/his\/registrations(\?|$)/.test(url)) scope = 'registration';
    else if (/\/api\/portal\/consult-threads(\?|$)/.test(url)) scope = 'consult';
    if (!scope) return config;
    const blocked = await blockIfPortalRestricted(scope, readPortalIdentity());
    if (!blocked) return config;
    const error = new Error(
      scope === 'consult' ? RESTRICTED_CONSULT_TEXT : RESTRICTED_REGISTRATION_TEXT,
    ) as Error & { isPortalRestricted?: boolean };
    error.isPortalRestricted = true;
    throw error;
  });
}

/* 永久拒诊（图文咨询 / 挂号）：不是封号，只是某项服务被限制。
   命中 403 时弹一个不可穿透的提示层，讲清「你已被限制」以及去哪里办，再让用户自己关掉。 */
const RESTRICT_OVERLAY_ID = 'portal-restricted-overlay';

export function showPortalRestrictedDialog(title: string, desc: string) {
  if (typeof document === 'undefined') return;
  const exist = document.getElementById(RESTRICT_OVERLAY_ID);
  if (exist) exist.remove();
  const wrap = document.createElement('div');
  wrap.id = RESTRICT_OVERLAY_ID;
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
      'width:100%', 'max-width:340px', 'background:#fff', 'border-radius:16px',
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
  const titleEl = document.createElement('div');
  titleEl.textContent = title;
  titleEl.setAttribute('style', 'font-size:17px;font-weight:600;color:#111827;line-height:1.6;');
  const descEl = document.createElement('div');
  descEl.textContent = desc;
  descEl.setAttribute('style', 'margin-top:10px;font-size:13px;color:#6b7280;line-height:1.8;text-align:left;');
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
  btn.onclick = () => wrap.remove();
  wrap.onclick = (event) => { if (event.target === wrap) wrap.remove(); };
  card.appendChild(icon);
  card.appendChild(titleEl);
  card.appendChild(descEl);
  card.appendChild(btn);
  wrap.appendChild(card);
  document.body.appendChild(wrap);
}

/** 服务端 403 且属于永久拒诊：返回被限制的服务名，否则返回空串 */
export function portalRestrictedScope(error: unknown): '' | 'consult' | 'registration' {
  const status = Number((error as { status?: number; response?: { status?: number } })?.status
    || (error as { response?: { status?: number } })?.response?.status
    || 0);
  const text = String(
    (error as { response?: { data?: { error?: { message?: string }; message?: string } } })?.response?.data?.error?.message
    || (error as { response?: { data?: { message?: string } } })?.response?.data?.message
    || (error as Error)?.message
    || '',
  );
  if (!/拒诊|限制/.test(text)) return '';
  if (/图文咨询|在线问诊|咨询/.test(text)) return 'consult';
  if (/挂号/.test(text)) return 'registration';
  if (status === 403) return 'consult';
  return '';
}

/** 统一弹「已被限制」提示；命中返回 true */
export function notifyIfRestricted(error: unknown): boolean {
  const scope = portalRestrictedScope(error);
  if (!scope) return false;
  if (scope === 'consult') {
    showPortalRestrictedDialog(
      '你已被限制使用在线问诊',
      '该账号已被设为图文咨询永久拒诊，无法提交或继续在线问诊。如需恢复，请到医院门诊服务台或联系管理员办理。',
    );
  } else {
    showPortalRestrictedDialog(
      '你已被限制自助挂号',
      '该账号已被设为挂号永久拒诊，无法在线预约挂号。如需就诊，请携带证件到院现场挂号。',
    );
  }
  return true;
}

export interface PortalRestriction {
  consultBlocked: boolean;
  registrationBlocked: boolean;
  matched?: string;
}

/** 全科停诊状态（带 15 秒缓存，避免每次提交都多打一次接口） */
let serviceStatusCache: { at: number; value: { suspended: boolean; reason: string } } = { at: 0, value: { suspended: false, reason: '' } };

export async function fetchPortalServiceStatus(force = false): Promise<{ suspended: boolean; reason: string }> {
  if (!force && Date.now() - serviceStatusCache.at < 15000) return serviceStatusCache.value;
  try {
    const res = await axiosForBackend.get('/api/portal/service-status');
    const data = (res?.data || {}) as { suspended?: boolean; reason?: string };
    serviceStatusCache = { at: Date.now(), value: { suspended: !!data.suspended, reason: String(data.reason || '') } };
    return serviceStatusCache.value;
  } catch {
    /* 取不到按开诊处理，避免误拦患者 */
    return { suspended: false, reason: '' };
  }
}

/** 提交前自查：读服务端该账号的永久拒诊标记 */
export async function fetchPortalRestriction(params: {
  patientName?: string;
  patientNo?: string;
  phone?: string;
  patientId?: string;
  idCard?: string;
}): Promise<PortalRestriction> {
  try {
    const res = await axiosForBackend.get('/api/portal/restriction', { params });
    const data = (res?.data || {}) as { consultBlocked?: boolean; registrationBlocked?: boolean; matched?: string };
    return {
      consultBlocked: Boolean(data.consultBlocked),
      registrationBlocked: Boolean(data.registrationBlocked),
      matched: String(data.matched || ''),
    };
  } catch {
    return { consultBlocked: false, registrationBlocked: false };
  }
}

/**
 * 提交前拦截：命中永久拒诊就弹窗并返回 true，调用方必须立刻 return，不发请求。
 * 挂号、图文咨询都要先过这一关，避免「看起来提交成功了」的错觉。
 */
export async function blockIfPortalRestricted(
  scope: 'consult' | 'registration',
  params: { patientName?: string; patientNo?: string; phone?: string; patientId?: string; idCard?: string },
): Promise<boolean> {
  /* 全科停诊只针对图文咨询：挂号、预约等其它服务不受影响 */
  if (scope === 'consult') {
    const service = await fetchPortalServiceStatus();
    if (service.suspended) {
      const why = String(service.reason || '').trim();
      showPortalRestrictedDialog(
        '图文咨询暂停中',
        `医院已发出停诊通知${why ? `：${why}` : ''}。停诊期间暂不受理在线问诊（图文咨询），可正常预约挂号、到院就诊，请留意医院后续开诊通知。`,
      );
      return true;
    }
  }
  const info = await fetchPortalRestriction(params);
  const blocked = scope === 'consult' ? info.consultBlocked : info.registrationBlocked;
  if (!blocked) return false;
  if (scope === 'consult') {
    showPortalRestrictedDialog(
      '你已被永久拒诊，提交失败',
      '因违反医院规定，该账号已被永久拉黑，无法提交图文咨询（在线问诊）。',
    );
  } else {
    showPortalRestrictedDialog(
      '你已被永久拒诊，挂号失败',
      '因违反医院规定，该账号已被永久拉黑，无法在线挂号。如需就诊，请携带证件到院现场办理。',
    );
  }
  return true;
}
