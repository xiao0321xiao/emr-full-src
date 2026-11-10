const DATA_VERSION_KEY = 'his_data_version';
const CURRENT_VERSION = 2;

const BUSINESS_KEY_PREFIXES = [
  'his_',
  'emr_',
  'lis_',
  'pacs_',
  'ris_',
  'hrp_',
  'nis_',
  'or_',
  'icu_',
  'pis_',
  'clinic_',
  'oa_',
  'insurance_',
  'bed_',
  'patient_',
];

export function checkAndClearOldData(): void {
  if (typeof window === 'undefined') return;
  try {
    const storedVersion = localStorage.getItem(DATA_VERSION_KEY);
    if (storedVersion === String(CURRENT_VERSION)) return;

    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key === DATA_VERSION_KEY) continue;
      const lower = key.toLowerCase();
      if (BUSINESS_KEY_PREFIXES.some((prefix) => lower.startsWith(prefix))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(DATA_VERSION_KEY, String(CURRENT_VERSION));
  } catch {
    // ignore
  }
}
