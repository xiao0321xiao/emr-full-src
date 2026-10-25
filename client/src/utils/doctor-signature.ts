/**
 * 医生签名资源管理
 * —— 所有医生签名均来自用户提供的 834 位医生签名表
 * —— 乐可、乐平使用单独上传的真迹原图
 * —— 其余医生使用用户上传的手写签名图
 * —— 表内未包含的医生返回空字符串（显示空白签名位）
 */
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png';
import lepingRealSig from '@client/src/assets/doctor-signatures/leping-real.png';
import { SIGNATURE_MAP } from './signature-map.generated';

/**
 * 获取医生签名图 URL
 * - 乐可：使用真迹图
 * - 其他医生：从用户签名表中查找
 * - 表内未包含：返回空字符串（调用方应显示空白占位）
 * @param doctorName 医生姓名
 * @returns 签名图 URL，无签名时返回空字符串
 */
export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';
  if (name === '乐可') return lekeRealSig;
  if (name === '乐平') return lepingRealSig;
  return SIGNATURE_MAP[name] ?? '';
}

/**
 * 是否有签名图
 * @param doctorName 医生姓名
 */
export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  if (!name) return false;
  if (name === '乐可') return true;
  if (name === '乐平') return true;
  return Boolean(SIGNATURE_MAP[name]);
}

/**
 * 生成医生手写风格签名（兼容旧 API，等价于 getDoctorSignature）
 */
export function generateDoctorSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}

/**
 * 兼容旧 API：获取手写签名
 */
export function getDoctorHandwrittenSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}
