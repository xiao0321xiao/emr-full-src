import { getDoctorSignature, hasDoctorSignature } from './doctor-signature';
import { NURSE_SIGNATURE_MAP } from './nurse-signature-map';
import { TECH_SIGNATURE_MAP } from './tech-signature-map';

export type SignatureRole = 'doctor' | 'nurse' | 'anesthesia' | 'technician' | 'therapist' | 'pharmacist';

const BASE_URL = import.meta.env.BASE_URL || '/';

function getNurseSignature(name: string): string | null {
  const filename = NURSE_SIGNATURE_MAP[name];
  if (!filename) return null;
  return `${BASE_URL}signatures/nurse/${filename}`;
}

function getTechSignature(name: string): string | null {
  const filename = TECH_SIGNATURE_MAP[name];
  if (!filename) return null;
  return `${BASE_URL}signatures/tech/${filename}`;
}

function hasNurseSignature(name: string): boolean {
  return name in NURSE_SIGNATURE_MAP;
}

function hasTechSignature(name: string): boolean {
  return name in TECH_SIGNATURE_MAP;
}

export function getSignatureByName(name: string, role: SignatureRole = 'doctor'): string {
  const trimmed = name?.trim();
  if (!trimmed) return '';

  if (role === 'doctor' || role === 'anesthesia' || role === 'therapist') {
    const docSig = getDoctorSignature(trimmed);
    if (docSig) return docSig;
  }
  if (role === 'nurse') {
    const nurseSig = getNurseSignature(trimmed);
    if (nurseSig) return nurseSig;
  }
  if (role === 'technician' || role === 'pharmacist') {
    const techSig = getTechSignature(trimmed);
    if (techSig) return techSig;
  }
  if (role === 'pharmacist') {
    const docSig = getDoctorSignature(trimmed);
    if (docSig) return docSig;
  }

  // 没有真实签名时返回空字符串，禁止伪造签名
  return '';
}

/** 把“乐可/黄昕柔”这类多医师签名串拆成独立姓名 */
export function splitSigningNames(raw: string | undefined | null): string[] {
  return String(raw || '')
    .split(/[\/／、,，]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * 逐个医师给出“姓名 + 签名图”：
 * - 签名串里有多人时按 / 拆开，每人各自出图（乐可走真迹、其余走打印体），不再把整串画成一张打印图
 * - 单人时优先用调用方传入的签名图
 */
export function getSigningPeople(
  raw: string | undefined | null,
  role: SignatureRole = 'doctor',
  fallbackImg?: string,
): Array<{ name: string; img: string }> {
  const names = splitSigningNames(raw);
  if (!names.length) return [];
  return names.map((name, idx) => ({
    name,
    img: getSignatureByName(name, role) || (idx === 0 ? fallbackImg || '' : ''),
  }));
}

export function hasRealSignature(name: string, role: SignatureRole = 'doctor'): boolean {
  const trimmed = name?.trim();
  if (!trimmed) return false;
  if (role === 'doctor' || role === 'anesthesia' || role === 'therapist') return hasDoctorSignature(trimmed);
  if (role === 'nurse') return hasNurseSignature(trimmed);
  if (role === 'technician' || role === 'pharmacist') return hasTechSignature(trimmed) || hasDoctorSignature(trimmed);
  return false;
}
