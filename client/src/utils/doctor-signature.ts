/**
 * 医生签名资源管理
 * —— 所有医生签名均来自用户提供的 834 位医生签名表
 * —— 乐可、乐平使用单独上传的真迹原图
 * —— 乐怡复用护士签名资源（同一人跨岗使用，位于 public 目录）
 * —— 乐铜 / 乐理 / 乐漂优先使用 SIGNATURE_MAP 中的签名，缺失时回退到乐可真迹
 * —— 其余医生使用用户上传的手写签名图
 * —— 表内未包含的医生返回空字符串（显示空白签名位）
 */
import lekeRealSig from '@client/src/assets/doctor-signatures/leke-real.png';
import lepingRealSig from '@client/src/assets/doctor-signatures/leping-real.png';
import { SIGNATURE_MAP } from './signature-map.generated';

const BASE_URL = import.meta.env.BASE_URL || '/';

export function getDoctorSignature(doctorName: string, _doctorId?: string): string {
  const name = doctorName?.trim();
  if (!name) return '';

  // 真迹原图优先
  if (name === '乐可') return lekeRealSig;
  if (name === '乐平' || name === '乐坪') return lepingRealSig;

  // 乐怡：护士签名，位于 public 目录，通过 BASE_URL 访问
  if (name === '乐怡') return `${BASE_URL}signatures/nurse/乐怡.png`;

  // 以下名字优先查 SIGNATURE_MAP，找不到时回退到乐可真迹
  if (name === '乐铜' || name === '乐理' || name === '乐漂') {
    return SIGNATURE_MAP[name] ?? lekeRealSig;
  }

  return SIGNATURE_MAP[name] ?? '';
}

export function hasDoctorSignature(doctorName: string, _doctorId?: string): boolean {
  const name = doctorName?.trim();
  if (!name) return false;
  // 有真迹或回退方案的名字
  if (name === '乐可' || name === '乐平' || name === '乐坪') return true;
  if (name === '乐怡') return true;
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
