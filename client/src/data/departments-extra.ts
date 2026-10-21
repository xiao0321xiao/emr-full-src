// 前端补充科室（后端可能缺失时的兜底）
// 用于在后端科室列表中找不到精神科相关科室时，前端补充展示
import type { HisDepartment } from '@shared/api.interface';

export const EXTRA_DEPARTMENTS: HisDepartment[] = [
  {
    id: 'dept-psychiatry-01',
    code: 'PSY',
    name: '精神科',
    deptType: 'clinical',
    description: '精神科',
  },
  {
    id: 'dept-psychiatry-02',
    code: 'PSYP',
    name: '精神心理科',
    deptType: 'clinical',
    description: '精神心理科',
  },
  {
    id: 'dept-psychiatry-03',
    code: 'CLINPSY',
    name: '临床心理科',
    deptType: 'clinical',
    description: '临床心理科',
  },
  {
    id: 'dept-psychiatry-04',
    code: 'PSYCHO',
    name: '心身医学科',
    deptType: 'clinical',
    description: '心身医学科',
  },
  {
    id: 'dept-psychiatry-05',
    code: 'MHC',
    name: '精神卫生中心',
    deptType: 'clinical',
    description: '精神卫生中心',
  },
];

/**
 * 合并后端科室与前端补充科室
 * 如果后端已有精神科相关科室（名称包含"精神"或"心理"），则不重复补充
 */
export function mergeWithExtraDepts(depts: HisDepartment[]): HisDepartment[] {
  const hasPsychiatry = depts.some(
    (d) => d.name.includes('精神') || d.name.includes('心理') || d.name.includes('心身')
  );
  if (hasPsychiatry) return depts;
  return [...depts, ...EXTRA_DEPARTMENTS];
}

export default EXTRA_DEPARTMENTS;
