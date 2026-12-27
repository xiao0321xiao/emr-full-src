/**
 * 生成“可分享给他人”的链接。
 *
 * 本地部署版跑在 127.0.0.1 / localhost 上，别人扫码是打不开的，
 * 所以凡是需要发给患者（测评码、扫码测评、结果回报）的链接，
 * 一律指向线上版；线上版打开后走线上接口，结果落线上库，
 * 再由 local-api 的同步任务拉回本地，双端一致。
 */
export const ONLINE_APP_BASE =
  (import.meta as any)?.env?.VITE_ONLINE_APP_BASE ||
  'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';

const LOCAL_HOSTS = ['127.0.0.1', 'localhost', '0.0.0.0', '[::1]'];

export function isLocalDeployment(): boolean {
  if (typeof window === 'undefined') return false;
  return LOCAL_HOSTS.includes(window.location.hostname);
}

/** 部署基路径：云端跑在 /app/<appId> 子路径下，本地部署是根路径 */
export function appBasePath(): string {
  if (typeof window === 'undefined') return '';
  const envBase = String((import.meta as any)?.env?.CLIENT_BASE_PATH || '');
  if (envBase && envBase !== '/') return envBase.replace(/\/$/, '');
  const m = /^\/app\/[A-Za-z0-9_-]+/.exec(window.location.pathname || '');
  return m ? m[0] : '';
}

/** path 以 / 开头，返回可对外分享的绝对地址 */
export function resolveShareUrl(path: string): string {
  const p = path.startsWith('/') ? path : '/' + path;
  if (isLocalDeployment()) return ONLINE_APP_BASE.replace(/\/$/, '') + p;
  if (typeof window === 'undefined') return p;
  return window.location.origin + appBasePath() + p;
}

/** 线上接口前缀：本地走 vite 的 /spark 反代，线上直接用同源 /api */
export function onlineApiBase(): string {
  return isLocalDeployment() ? '/spark/api' : '/api';
}

export function resolveOnlineApiUrl(path: string): string {
  const p = path.startsWith('/api') ? path.slice(4) : path;
  return onlineApiBase() + (p.startsWith('/') ? p : '/' + p);
}
