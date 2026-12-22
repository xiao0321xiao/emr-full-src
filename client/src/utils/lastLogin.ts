/* 记住上一次登录的工号与密码：只做「自动填写」，绝不自动登录，
   用户仍需自己点登录按钮。密码做一层 base64 混淆后再落 localStorage，
   避免明文肉眼可见（本地存储本身不具备加密能力）。 */
const LAST_LOGIN_KEY = 'his_last_login_account_v1';

function enc(v: string): string {
  try {
    const bytes = new TextEncoder().encode(v);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin);
  } catch {
    return '';
  }
}

function dec(v: string): string {
  try {
    if (!v) return '';
    const bin = atob(v);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

export function saveLastLogin(employeeNo: string, password: string): void {
  try {
    const account = String(employeeNo || '').trim();
    if (!account) return;
    localStorage.setItem(
      LAST_LOGIN_KEY,
      JSON.stringify({ e: enc(account), p: enc(String(password || '')) }),
    );
  } catch {
    /* 存储被禁用时忽略，不影响登录 */
  }
}

export function loadLastLogin(): { employeeNo: string; password: string } {
  try {
    const raw = localStorage.getItem(LAST_LOGIN_KEY);
    if (!raw) return { employeeNo: '', password: '' };
    const obj = JSON.parse(raw) as { e?: string; p?: string };
    return { employeeNo: dec(obj.e || ''), password: dec(obj.p || '') };
  } catch {
    return { employeeNo: '', password: '' };
  }
}
