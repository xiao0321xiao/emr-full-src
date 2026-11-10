/**
 * 病历质控数据存储（localStorage）
 * 用于前端演示：病历提交"待质控"后自动写入质控列表
 * 质控人员可查看、填写质控意见、标记完成
 */

import { logger } from '@lark-apaas/client-toolkit/logger';

const QUALITY_RECORDS_KEY = 'quality_records_v1';

export interface QualityRecord {
  id: string;
  /** 关联的病历记录 ID */
  recordId: string;
  patientName: string;
  /** 文书类型：门诊病历 / 入院记录 / 病程记录 等 */
  documentType: string;
  department: string;
  doctor: string;
  status: 'pending' | 'completed';
  submitTime: string;
  qualityTime?: string;
  qualityDoctor?: string;
  qualityOpinion?: string;
  /** 缺陷项（文本数组） */
  defects?: string[];
  /** 质控评分（0-100） */
  score?: number;
}

function readAll(): QualityRecord[] {
  try {
    const raw = localStorage.getItem(QUALITY_RECORDS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr;
    return [];
  } catch (e) {
    logger.error('读取质控记录失败', e);
    return [];
  }
}

function writeAll(records: QualityRecord[]): void {
  try {
    localStorage.setItem(QUALITY_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    logger.error('写入质控记录失败', e);
  }
}

/** 获取所有质控记录（按提交时间倒序） */
export function getQualityRecords(): QualityRecord[] {
  const all = readAll();
  return all.sort((a, b) => (b.submitTime || '').localeCompare(a.submitTime || ''));
}

/** 新增一条待质控记录（按 recordId 去重：已存在则不重复添加） */
export function addQualityRecord(record: Omit<QualityRecord, 'id' | 'status'> & { status?: 'pending' | 'completed' }): QualityRecord {
  const all = readAll();
  // 同一份病历已在质控列表中则不重复添加
  const existing = all.find((r) => r.recordId === record.recordId);
  if (existing) return existing;

  const newRecord: QualityRecord = {
    id: `qc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    recordId: record.recordId,
    patientName: record.patientName,
    documentType: record.documentType || '门诊病历',
    department: record.department,
    doctor: record.doctor,
    status: record.status || 'pending',
    submitTime: record.submitTime,
    defects: record.defects || [],
    score: record.score,
  };
  all.unshift(newRecord);
  writeAll(all);
  logger.info('新增质控记录', newRecord.id, newRecord.patientName);
  return newRecord;
}

/** 标记质控完成 */
export function completeQualityRecord(id: string, params: {
  qualityOpinion: string;
  defects?: string[];
  score?: number;
  qualityDoctor?: string;
}): QualityRecord | null {
  const all = readAll();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    status: 'completed',
    qualityTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
    qualityDoctor: params.qualityDoctor || all[idx].qualityDoctor,
    qualityOpinion: params.qualityOpinion,
    defects: params.defects || all[idx].defects,
    score: params.score ?? all[idx].score,
  };
  writeAll(all);
  return all[idx];
}

/** 更新质控记录 */
export function updateQualityRecord(id: string, patch: Partial<QualityRecord>): QualityRecord | null {
  const all = readAll();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch };
  writeAll(all);
  return all[idx];
}

/** 删除质控记录 */
export function deleteQualityRecord(id: string): void {
  const all = readAll();
  const filtered = all.filter((r) => r.id !== id);
  writeAll(filtered);
}

/** 按状态筛选 */
export function getQualityRecordsByStatus(status: 'pending' | 'completed' | 'all' = 'all'): QualityRecord[] {
  const all = getQualityRecords();
  if (status === 'all') return all;
  return all.filter((r) => r.status === status);
}

/** 中文状态标签 */
export const QUALITY_STATUS_LABELS: Record<'pending' | 'completed', string> = {
  pending: '待质控',
  completed: '已质控',
};
