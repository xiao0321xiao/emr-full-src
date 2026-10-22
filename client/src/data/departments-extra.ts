// 全站统一科室数据源
// 所有科室下拉均应从本文件读取 EXTRA_DEPARTMENTS，保持全站一致
import type { HisDepartment } from '@shared/api.interface';

export const EXTRA_DEPARTMENTS: HisDepartment[] = [
  // ===== 精神心理科系 =====
  { id: 'dept-psy-01', code: 'PSY', name: '精神科', deptType: 'clinical', description: '精神科' },
  { id: 'dept-psy-02', code: 'PSYP', name: '精神心理科', deptType: 'clinical', description: '精神心理科' },
  { id: 'dept-psy-03', code: 'CLINPSY', name: '临床心理科', deptType: 'clinical', description: '临床心理科' },
  { id: 'dept-psy-04', code: 'PSM', name: '心身医学科', deptType: 'clinical', description: '心身医学科' },
  { id: 'dept-psy-05', code: 'GEROPSY', name: '老年精神科', deptType: 'clinical', description: '老年精神科' },
  { id: 'dept-psy-06', code: 'CHILDPSY', name: '儿童精神科', deptType: 'clinical', description: '儿童精神科' },
  { id: 'dept-psy-07', code: 'ADDICTION', name: '成瘾科', deptType: 'clinical', description: '成瘾科' },
  { id: 'dept-psy-08', code: 'MHC', name: '精神卫生中心', deptType: 'clinical', description: '精神卫生中心' },

  // ===== 内科系统 =====
  { id: 'dept-int-01', code: 'NEU', name: '神经内科', deptType: 'clinical', description: '神经内科' },
  { id: 'dept-int-02', code: 'CAR', name: '心内科', deptType: 'clinical', description: '心内科' },
  { id: 'dept-int-03', code: 'RES', name: '呼吸内科', deptType: 'clinical', description: '呼吸内科' },
  { id: 'dept-int-04', code: 'GAS', name: '消化内科', deptType: 'clinical', description: '消化内科' },
  { id: 'dept-int-05', code: 'NEP', name: '肾内科', deptType: 'clinical', description: '肾内科' },
  { id: 'dept-int-06', code: 'END', name: '内分泌科', deptType: 'clinical', description: '内分泌科' },
  { id: 'dept-int-07', code: 'HEM', name: '血液内科', deptType: 'clinical', description: '血液内科' },
  { id: 'dept-int-08', code: 'INF', name: '感染科', deptType: 'clinical', description: '感染科' },
  { id: 'dept-int-09', code: 'RHEUM', name: '风湿免疫科', deptType: 'clinical', description: '风湿免疫科' },

  // ===== 外科系统 =====
  { id: 'dept-sur-01', code: 'GS', name: '普外科', deptType: 'clinical', description: '普外科' },
  { id: 'dept-sur-02', code: 'NS', name: '神经外科', deptType: 'clinical', description: '神经外科' },
  { id: 'dept-sur-03', code: 'ORT', name: '骨科', deptType: 'clinical', description: '骨科' },
  { id: 'dept-sur-04', code: 'URO', name: '泌尿外科', deptType: 'clinical', description: '泌尿外科' },
  { id: 'dept-sur-05', code: 'THO', name: '胸外科', deptType: 'clinical', description: '胸外科' },
  { id: 'dept-sur-06', code: 'ONC', name: '肿瘤科', deptType: 'clinical', description: '肿瘤科' },

  // ===== 妇儿眼耳鼻喉皮肤口腔 =====
  { id: 'dept-wch-01', code: 'OBG', name: '妇产科', deptType: 'clinical', description: '妇产科' },
  { id: 'dept-wch-02', code: 'PED', name: '儿科', deptType: 'clinical', description: '儿科' },
  { id: 'dept-wch-03', code: 'OPH', name: '眼科', deptType: 'clinical', description: '眼科' },
  { id: 'dept-wch-04', code: 'ENT', name: '耳鼻喉科', deptType: 'clinical', description: '耳鼻喉科' },
  { id: 'dept-wch-05', code: 'STO', name: '口腔科', deptType: 'clinical', description: '口腔科' },
  { id: 'dept-wch-06', code: 'DER', name: '皮肤科', deptType: 'clinical', description: '皮肤科' },

  // ===== 急诊重症康复中医 =====
  { id: 'dept-ec-01', code: 'EM', name: '急诊科', deptType: 'clinical', description: '急诊科' },
  { id: 'dept-ec-02', code: 'ICU', name: 'ICU', deptType: 'clinical', description: '重症医学科' },
  { id: 'dept-ec-03', code: 'REHAB', name: '康复医学科', deptType: 'clinical', description: '康复医学科' },
  { id: 'dept-ec-04', code: 'TCM', name: '中医科', deptType: 'clinical', description: '中医科' },
  { id: 'dept-ec-05', code: 'ACU', name: '针灸推拿科', deptType: 'clinical', description: '针灸推拿科' },
  { id: 'dept-ec-06', code: 'ANE', name: '麻醉科', deptType: 'clinical', description: '麻醉科' },

  // ===== 医技科室 =====
  { id: 'dept-tech-01', code: 'PHAR', name: '药剂科', deptType: 'medical_tech', description: '药剂科' },
  { id: 'dept-tech-02', code: 'LAB', name: '检验科', deptType: 'medical_tech', description: '检验科' },
  { id: 'dept-tech-03', code: 'RAD', name: '放射科', deptType: 'medical_tech', description: '放射科' },
  { id: 'dept-tech-04', code: 'US', name: '超声科', deptType: 'medical_tech', description: '超声科' },
  { id: 'dept-tech-05', code: 'ECG', name: '心电图室', deptType: 'medical_tech', description: '心电图室' },
  { id: 'dept-tech-06', code: 'PATH', name: '病理科', deptType: 'medical_tech', description: '病理科' },
  { id: 'dept-tech-07', code: 'NUT', name: '营养科', deptType: 'medical_tech', description: '营养科' },
];

/**
 * 合并后端科室与前端统一科室
 * 按名称逐个去重：每个补充科室只有在后端列表中不存在同名科室时才追加
 */
export function mergeWithExtraDepts(depts: HisDepartment[]): HisDepartment[] {
  const existingNames = new Set(depts.map((d) => d.name));
  const missing = EXTRA_DEPARTMENTS.filter((d) => !existingNames.has(d.name));
  if (missing.length === 0) return depts;
  return [...depts, ...missing];
}

export default EXTRA_DEPARTMENTS;
