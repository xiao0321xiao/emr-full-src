/* 诊断名称分隔：ICD 诊断全名本身可能含中文逗号（如「双相情感障碍，目前为伴有精神病性症状的重度抑郁发作」），
   因此只能用顿号、分号或换行作为多条诊断的分隔符，不能按逗号拆分。 */
import icd10 from '@client/src/data/icd10.min.json';
import { icd10Extra } from '@client/src/data/icd10-extra';

export const DIAGNOSIS_SEPARATOR = '、';

function normalizeDiagnosisName(value: string): string {
  return String(value || '').replace(/\s+/g, '').replace(/,/g, '，').trim();
}

/* 完整 ICD 名称集合：用于把旧数据里被拆成「双相情感障碍」「目前为……」的碎片重新合并 */
const ICD_FULL_NAMES = new Set<string>(
  [...(icd10 as [string, string][]), ...icd10Extra]
    .map(([, name]) => normalizeDiagnosisName(name))
    .filter(Boolean),
);

const ICD_CODE_BY_NAME = new Map<string, string>();
for (const [code, name] of [...(icd10 as [string, string][]), ...icd10Extra]) {
  const key = normalizeDiagnosisName(name);
  if (key && !ICD_CODE_BY_NAME.has(key)) ICD_CODE_BY_NAME.set(key, code);
}

/** 按完整 ICD 病名查疾病编码，供病案首页诊断栏自动回填 */
export function lookupDiagnosisCode(name: string | null | undefined): string {
  const key = normalizeDiagnosisName(String(name || ''));
  return key ? (ICD_CODE_BY_NAME.get(key) || '') : '';
}

function mergeIcdFragments(names: string[]): string[] {
  const out: string[] = [];
  for (const raw of names) {
    const name = raw.trim();
    if (!name) continue;
    if (out.length > 0) {
      const merged = `${out[out.length - 1]}，${name}`;
      if (ICD_FULL_NAMES.has(normalizeDiagnosisName(merged))) {
        out[out.length - 1] = merged;
        continue;
      }
    }
    out.push(name);
  }
  return out;
}

export function splitDiagnosisNames(value: string | null | undefined): string[] {
  const names = String(value || '')
    .split(/、|；|;|\r?\n/)
    .map((s) => s.replace(/^\s*\d+[.、]\s*/, '').trim())
    .filter(Boolean);
  return mergeIcdFragments(names);
}

export function joinDiagnosisNames(names: string[]): string {
  return names.map((s) => s.trim()).filter(Boolean).join(DIAGNOSIS_SEPARATOR);
}
