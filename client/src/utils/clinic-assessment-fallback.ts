/**
 * 按患者身份回捞病历测评报告。
 * 门诊病历页与患者扫码页共用同一套判定，避免“医生端显示已完成、手机端又让重做”。
 */
import { searchAssessments } from '@client/src/api';
import type { ClinicAssessmentResult } from '@shared/api.interface';

export interface RecordIdentityLike {
  id?: string;
  patientName?: string;
  gender?: string;
  age?: number | string;
  visitDate?: string;
  createdAt?: number | string;
}

export async function fallbackAssessmentsByIdentity(
  record: RecordIdentityLike,
): Promise<ClinicAssessmentResult[]> {
  if (!record.patientName?.trim()) return [];
  const res = await searchAssessments({ userName: record.patientName.trim(), pageSize: 50 });
  const visitDay = (record.visitDate || '').slice(0, 10);
  // 只回捞“本次病历创建之后”的未关联作答；同一患者以前就诊/以前开具的量表
  // 不能因为同名、同性别、同年龄就被新病历自动继承。
  const recordStart = new Date(record.createdAt || '').getTime();
  // 列表接口可能返回下划线字段（scale_key/total_score/_created_at），这里两套命名都兼容读取。
  const pick = (item: Record<string, unknown>, camel: string, snake: string) =>
    (item[camel] ?? item[snake] ?? '') as unknown;
  const localDay = (raw: unknown): string => {
    if (!raw) return '';
    const d = new Date(String(raw));
    if (isNaN(d.getTime())) return '';
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  return (res.items || [])
    .filter((rawItem) => {
      const item = rawItem as unknown as Record<string, unknown>;
      if (record.gender && String(item.gender || '') !== record.gender) return false;
      if (record.age && String(item.age ?? '') !== String(record.age)) return false;
      // 已明确关联到另一份病历的作答，绝不能再挂到新病历上。
      const linkedRecordId = String(pick(item, 'clinicRecordId', 'clinic_record_id') || '');
      if (linkedRecordId && linkedRecordId !== record.id) return false;
      // 医生/患者手动解除过关联的报告，不允许自动回捞。
      const reliability = item.reliability as { manualUnlinked?: boolean } | null | undefined;
      if (reliability && typeof reliability === 'object' && reliability.manualUnlinked === true) return false;
      const createdRaw = pick(item, 'createdAt', '_created_at') || item.created_at;
      const createdAt = new Date(String(createdRaw || '')).getTime();
      if (recordStart && (!createdAt || createdAt < recordStart)) return false;
      if (visitDay) {
        const itemDay = localDay(createdRaw);
        if (itemDay && itemDay !== visitDay) return false;
      }
      return true;
    })
    .map((rawItem) => {
      const item = rawItem as unknown as Record<string, unknown>;
      return {
        id: String(item.id || ''),
        scaleKey: String(pick(item, 'scaleKey', 'scale_key') || ''),
        scaleName: String(pick(item, 'scaleName', 'scale_name') || ''),
        totalScore: (pick(item, 'totalScore', 'total_score') ?? null) as number,
        rawScore: (pick(item, 'rawScore', 'raw_score') ?? null) as number | null,
        resultLevel: String(pick(item, 'resultLevel', 'result_level') || ''),
        resultDiagnosis: String(pick(item, 'resultDiagnosis', 'result_diagnosis') || ''),
        resultSuggestion: String(pick(item, 'resultSuggestion', 'result_suggestion') || ''),
        factorScores: (pick(item, 'factorScores', 'factor_scores') || {}) as Record<string, number>,
        gender: (item.gender ?? '') as string,
        age: (item.age ?? '') as number | string,
        /* 可靠性必须带出来：否则病历页把已评估的报告一律标成“可靠性未评估”，
           与综合报告里的“已评估 N/N”自相矛盾。 */
        reliability: ((item.reliability ?? null) as ClinicAssessmentResult['reliability']),
        createdAt: String(pick(item, 'createdAt', '_created_at') || item.created_at || ''),
      } as ClinicAssessmentResult;
    });
}
