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

export function hasRealSignature(name: string, role: SignatureRole = 'doctor'): boolean {
  const trimmed = name?.trim();
  if (!trimmed) return false;
  if (role === 'doctor' || role === 'anesthesia' || role === 'therapist') return hasDoctorSignature(trimmed);
  if (role === 'nurse') return hasNurseSignature(trimmed);
  if (role === 'technician' || role === 'pharmacist') return hasTechSignature(trimmed) || hasDoctorSignature(trimmed);
  return false;
}
