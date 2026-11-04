const STORAGE_PREFIX = 'doc_center_record_';

export interface DocRecord {
  id: string;
  docId: number;
  docName: string;
  patientId?: string;
  patientName: string;
  formData: Record<string, string | string[]>;
  doctorName?: string;
  /** 多医生签名（数组形式，新字段；兼容旧的 doctorName 单值） */
  doctorNames?: string[];
  doctorSigned: boolean;
  status: 'draft' | 'saved' | 'pending_review' | 'qc_pending' | 'qc_done';
  createdAt: string;
  updatedAt: string;
}

function getAllRecords(): DocRecord[] {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keys.push(key);
      }
    }
    return keys
      .map((k) => {
        try {
          return JSON.parse(localStorage.getItem(k) || 'null') as DocRecord | null;
        } catch {
          return null;
        }
      })
      .filter((r): r is DocRecord => r !== null)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

export function getDocHistoryCount(docId: number): number {
  return getAllRecords().filter((r) => r.docId === docId).length;
}

export function getDocHistory(docId: number, patientId?: string): DocRecord[] {
  return getAllRecords().filter(
    (r) => r.docId === docId && (!patientId || r.patientId === patientId)
  );
}

export function getDocRecord(id: string): DocRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + id);
    return raw ? (JSON.parse(raw) as DocRecord) : null;
  } catch {
    return null;
  }
}

export function saveDocRecord(record: DocRecord): void {
  const now = new Date().toISOString();
  const toSave = { ...record, updatedAt: now };
  if (!toSave.createdAt) toSave.createdAt = now;
  localStorage.setItem(STORAGE_PREFIX + record.id, JSON.stringify(toSave));
}

export function createNewRecord(
  docId: number,
  docName: string
): DocRecord {
  const id = `doc_${docId}_${Date.now()}`;
  const now = new Date().toISOString();
  return {
    id,
    docId,
    docName,
    patientId: '',
    patientName: '',
    formData: {},
    doctorName: '乐可',
    doctorSigned: false,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  };
}

export function deleteDocRecord(id: string): void {
  localStorage.removeItem(STORAGE_PREFIX + id);
}
