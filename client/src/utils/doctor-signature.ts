/**
 * 医生签名资源管理
 * —— 所有签名均来自用户提供的 834 位签名表（SIGNATURE_MAP）
 * —— 乐可、乐平使用单独上传的真迹原图
 * —— 乐铜 / 乐理 / 乐漂 优先使用 SIGNATURE_MAP 中的签名，缺失时回退到乐可真迹
 * —— 其余姓名（含护士）统一走 SIGNATURE_MAP，查到即返回、查不到返回空
 */
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png?inline';
import lepingRealSig from '@client/src/assets/doctor-signatures/leping-real.png?inline';
import { SIGNATURE_MAP } from './signature-map.generated';

export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';

  if (name === '乐可') return SIGNATURE_MAP[name] ?? lekeRealSig;
  if (name === '乐平' || name === '乐坪') return SIGNATURE_MAP[name] ?? lepingRealSig;

  const fallbackToLeke = ['乐铜', '乐理', '乐漂'];
  if (fallbackToLeke.includes(name)) {
    return SIGNATURE_MAP[name] ?? lekeRealSig;
  }

  return SIGNATURE_MAP[name] ?? '';
}

export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  if (!name) return false;
  // 有真迹或回退方案的名字
  if (name === '乐可' || name === '乐平' || name === '乐坪') return true;
  if (SIGNATURE_MAP[name]) return true;
  if (name === '乐铜' || name === '乐理' || name === '乐漂') return true;
  return Boolean(SIGNATURE_MAP[name]);
}

export function generateDoctorSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}

export function getDoctorHandwrittenSignature(
  doctorName: string,
  doctorId?: string,
): string {
  return getDoctorSignature(doctorName, doctorId);
}
