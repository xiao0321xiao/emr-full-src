import { searchAssessments } from '@client/src/api/index';
import type { AssessmentRecord } from '@shared/api.interface';

/**
 * 按患者姓名 + 量表类型查找最新的一条测评结果
 *
 * @param patientName 患者姓名（模糊匹配）
 * @param scaleKey 量表 key（精确匹配），如 'sds'、'sas'、'phq9'
 * @returns 最新的测评记录，找不到时返回 null
 */
export async function getLatestAssessmentByPatientAndScale(
  patientName: string,
  scaleKey: string,
): Promise<AssessmentRecord | null> {
  if (!patientName || !scaleKey) return null;

  try {
    const response = await searchAssessments({
      userName: patientName,
      scaleKey,
      page: 1,
      pageSize: 1,
    });
    return response.items?.[0] ?? null;
  } catch {
    return null;
  }
}

export interface AssessmentResultForDoc {
  scaleKey: string;
  scaleName: string;
  totalScore: number | null;
  resultLevel: string;
  resultDiagnosis: string;
  resultSuggestion: string;
  factorScores: Record<string, number>;
  createdAt: string;
  userName: string;
}

/**
 * 供文书页（DocFormPage）调用的工具函数：
 * 按患者姓名 + 量表类型查找匹配的最新测评结果，返回文书展示所需的字段子集
 *
 * @param patientName 患者姓名
 * @param scaleKey 量表 key
 * @returns 测评结果摘要，找不到时返回 null
 */
export async function getAssessmentResultForDoc(
  patientName: string,
  scaleKey: string,
): Promise<AssessmentResultForDoc | null> {
  const record = await getLatestAssessmentByPatientAndScale(patientName, scaleKey);
  if (!record) return null;

  return {
    scaleKey: record.scaleKey,
    scaleName: record.scaleName,
    totalScore: record.totalScore,
    resultLevel: record.resultLevel,
    resultDiagnosis: record.resultDiagnosis,
    resultSuggestion: record.resultSuggestion,
    factorScores: record.factorScores,
    createdAt: record.createdAt,
    userName: record.userName,
  };
}

/**
 * 批量获取同一患者多个量表的最新测评结果
 *
 * @param patientName 患者姓名
 * @param scaleKeys 量表 key 数组
 * @returns 按 scaleKey 索引的最新测评结果映射
 */
export async function getBatchAssessmentResults(
  patientName: string,
  scaleKeys: string[],
): Promise<Record<string, AssessmentResultForDoc | null>> {
  const results: Record<string, AssessmentResultForDoc | null> = {};
  await Promise.all(
    scaleKeys.map(async (key) => {
      results[key] = await getAssessmentResultForDoc(patientName, key);
    }),
  );
  return results;
}
