/**
 * 医生签名资源管理
 * —— 所有医生签名均来自用户提供的 834 位医生签名表
 * —— 乐可、乐平使用单独上传的真迹原图
 * —— 其余医生使用用户上传的手写签名图
 * —— 表内未包含的医生返回空字符串（显示空白签名位）
 */
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png';
import lepingRealSig from '@client/src/assets/doctor-signatures/leping-real.png';
import { SIGNATURE_MAP } from './signature-map.generated';

function resolvePublicSig(path: string): string {
  if (!path) return '';
  return resolveAppUrl(path);
}

export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';
  if (name === '乐可') return lekeRealSig;
  if (name === '乐平') return lepingRealSig;
  const sigPath = SIGNATURE_MAP[name];
  if (!sigPath) return '';
  return resolvePublicSig(sigPath);
}

export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  if (!name) return false;
  if (name === '乐可') return true;
  if (name === '乐平') return true;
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
