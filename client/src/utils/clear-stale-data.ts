const DATA_VERSION_KEY = 'his_data_version';
const CURRENT_VERSION = 2;

export function checkAndClearOldData(): void {
  if (typeof window === 'undefined') return;
  try {
    const storedVersion = localStorage.getItem(DATA_VERSION_KEY);
    if (storedVersion === String(CURRENT_VERSION)) return;
    localStorage.setItem(DATA_VERSION_KEY, String(CURRENT_VERSION));
  } catch {
    // ignore
  }
}

const PRESERVED_PREFIXES = [
  'his_outpatient_records',
  'his_inpatient_records',
  'emr_admission_note_',
  'emr_inpatient_record_',
  'emr_rounds_',
  'emr_daily_course_',
  'emr_consent_',
  'emr_shift_',
  'emr_readmission_note_',
  'emr_discharge_note_',
  'emr_operation_record_',
  'emr_first_course_',
  'clinic_records',
  'doc_center_record_',
];

export function getPreservedKeys(): string[] {
  if (typeof window === 'undefined') return [];
  const result: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (PRESERVED_PREFIXES.some((p) => key.startsWith(p))) {
      result.push(key);
    }
  }
  return result;
}
