/**
 * 当前登录医生：登录哪个医生的账号，就默认哪位医生的姓名与签名
 */
export interface CurrentDoctor {
  name: string;
  empNo: string;
  departmentId: string;
  signatureUrl: string;
}

export function getCurrentDoctor(): CurrentDoctor {
  const empty: CurrentDoctor = { name: '', empNo: '', departmentId: '', signatureUrl: '' };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem('his_user');
    if (!raw) return empty;
    const u = JSON.parse(raw) as {
      realName?: string;
      name?: string;
      employeeNo?: string;
      empNo?: string;
      departmentId?: string;
      signatureUrl?: string;
      signature_url?: string;
    };
    return {
      name: (u.realName || u.name || '').trim(),
      empNo: (u.employeeNo || u.empNo || '').trim(),
      departmentId: (u.departmentId || '').trim(),
      signatureUrl: (u.signatureUrl || u.signature_url || '').trim(),
    };
  } catch {
    return empty;
  }
}

export function getCurrentDoctorName(fallback = ''): string {
  return getCurrentDoctor().name || fallback;
}
