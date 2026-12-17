/* 医师层级（行政隶属）：全院统一由同一位上级医生带教/审核。
   默认上级医生为乐可；乐可本人登录时不显示“上级医生”这一项。 */
export const SUPERIOR_DOCTOR_NAME = '乐可';

/** 是否本人就是那位最高上级（乐可，工号 0001，账号 LEKE） */
export function isSuperiorDoctorSelf(name?: string | null, empNo?: string | null): boolean {
  const n = (name || '').trim();
  const e = (empNo || '').trim().toUpperCase();
  if (n && n === SUPERIOR_DOCTOR_NAME) return true;
  return e === '0001' || e === 'LEKE' || e === 'Y0001';
}

/** 当前这位医生应显示的上级医生姓名；本人即上级时返回空串（不显示该栏） */
export function superiorDoctorOf(name?: string | null, empNo?: string | null): string {
  return isSuperiorDoctorSelf(name, empNo) ? '' : SUPERIOR_DOCTOR_NAME;
}
