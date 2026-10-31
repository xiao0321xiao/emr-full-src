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
  { id: 'dept-psy-07', code: 'ADDICTION', name: '成瘾医学科', deptType: 'clinical', description: '成瘾医学科' },
  { id: 'dept-psy-08', code: 'MHC', name: '精神卫生中心', deptType: 'clinical', description: '精神卫生中心' },
  { id: 'dept-psy-09', code: 'PSYPHARM', name: '精神药理学', deptType: 'clinical', description: '精神药理学' },
  { id: 'dept-psy-10', code: 'PSYCHOTHER', name: '心理治疗', deptType: 'clinical', description: '心理治疗' },
  { id: 'dept-psy-11', code: 'PSY', name: '心理科', deptType: 'clinical', description: '心理科' },
  { id: 'dept-psy-12', code: 'SLEEP', name: '睡眠医学科', deptType: 'clinical', description: '睡眠医学科' },
  { id: 'dept-psy-13', code: 'REHABPSY', name: '精神康复科', deptType: 'clinical', description: '精神康复科' },
  { id: 'dept-psy-14', code: 'MECT', name: 'MECT治疗室', deptType: 'clinical', description: 'MECT治疗室' },
  { id: 'dept-psy-15', code: 'RTMS', name: 'rTMS治疗室', deptType: 'clinical', description: 'rTMS治疗室' },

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
  { id: 'dept-int-10', code: 'GP', name: '全科医学科', deptType: 'clinical', description: '全科医学科' },
  { id: 'dept-int-11', code: 'GER', name: '老年病科', deptType: 'clinical', description: '老年病科' },

  // ===== 外科系统 =====
  { id: 'dept-sur-01', code: 'GS', name: '普外科', deptType: 'clinical', description: '普外科' },
  { id: 'dept-sur-02', code: 'NS', name: '神经外科', deptType: 'clinical', description: '神经外科' },
  { id: 'dept-sur-03', code: 'ORT', name: '骨科', deptType: 'clinical', description: '骨科' },
  { id: 'dept-sur-04', code: 'URO', name: '泌尿外科', deptType: 'clinical', description: '泌尿外科' },
  { id: 'dept-sur-05', code: 'THO', name: '胸外科', deptType: 'clinical', description: '胸外科' },
  { id: 'dept-sur-06', code: 'ONC', name: '肿瘤科', deptType: 'clinical', description: '肿瘤科' },
  { id: 'dept-sur-07', code: 'COL', name: '肛肠科', deptType: 'clinical', description: '肛肠科' },

  { id: 'dept-sur-08', code: 'CS', name: '心脏外科', deptType: 'clinical', description: '心脏外科' },
  { id: 'dept-sur-09', code: 'HBP', name: '肝胆外科', deptType: 'clinical', description: '肝胆外科' },
  { id: 'dept-sur-10', code: 'GI', name: '胃肠外科', deptType: 'clinical', description: '胃肠外科' },
  { id: 'dept-sur-11', code: 'BR', name: '乳腺外科', deptType: 'clinical', description: '乳腺外科' },
  { id: 'dept-sur-12', code: 'VAS', name: '血管外科', deptType: 'clinical', description: '血管外科' },
  { id: 'dept-sur-13', code: 'BURN', name: '烧伤整形科', deptType: 'clinical', description: '烧伤整形科' },
  { id: 'dept-sur-14', code: 'PAIN', name: '疼痛科', deptType: 'clinical', description: '疼痛科' },


  // ===== 妇儿眼耳鼻喉皮肤口腔 =====
  { id: 'dept-wch-01', code: 'OBG', name: '妇产科', deptType: 'clinical', description: '妇产科' },
  { id: 'dept-wch-02', code: 'PED', name: '儿科', deptType: 'clinical', description: '儿科' },
  { id: 'dept-wch-03', code: 'OPH', name: '眼科', deptType: 'clinical', description: '眼科' },
  { id: 'dept-wch-04', code: 'ENT', name: '耳鼻喉科', deptType: 'clinical', description: '耳鼻喉科' },
  { id: 'dept-wch-05', code: 'STO', name: '口腔科', deptType: 'clinical', description: '口腔科' },
  { id: 'dept-wch-06', code: 'DER', name: '皮肤科', deptType: 'clinical', description: '皮肤科' },

  { id: 'dept-wch-07', code: 'AND', name: '男科', deptType: 'clinical', description: '男科' },
  { id: 'dept-wch-08', code: 'PERI', name: '围产医学科', deptType: 'clinical', description: '围产医学科' },
  { id: 'dept-wch-09', code: 'NEO', name: '新生儿科', deptType: 'clinical', description: '新生儿科' },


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
  { id: 'dept-tech-08', code: 'IMG', name: '影像科', deptType: 'medical_tech', description: '影像科' },
  { id: 'dept-tech-04', code: 'US', name: '超声科', deptType: 'medical_tech', description: '超声科' },
  { id: 'dept-tech-05', code: 'ECG', name: '心电图室', deptType: 'medical_tech', description: '心电图室' },
  { id: 'dept-tech-06', code: 'PATH', name: '病理科', deptType: 'medical_tech', description: '病理科' },
  { id: 'dept-tech-07', code: 'NUT', name: '营养科', deptType: 'medical_tech', description: '营养科' },
  { id: 'dept-tech-09', code: 'NUC', name: '核医学科', deptType: 'medical_tech', description: '核医学科' },
  { id: 'dept-tech-10', code: 'IR', name: '介入放射科', deptType: 'medical_tech', description: '介入放射科' },
  { id: 'dept-tech-11', code: 'RADON', name: '放疗科', deptType: 'medical_tech', description: '放疗科' },
  { id: 'dept-tech-12', code: 'BLOOD', name: '输血科', deptType: 'medical_tech', description: '输血科' },
  { id: 'dept-tech-13', code: 'HBO', name: '高压氧科', deptType: 'medical_tech', description: '高压氧科' },
  { id: 'dept-tech-14', code: 'HC', name: '健康管理科', deptType: 'medical_tech', description: '健康管理科' },


  { id: 'dept-oth-01', code: 'OCC', name: '职业病科', deptType: 'clinical', description: '职业病科' },
  { id: 'dept-oth-02', code: 'CPHARM', name: '临床药学科', deptType: 'clinical', description: '临床药学科' },

  // ===== 扩容新增（2026-10-31，总量 100+） =====

  // -- 外科亚专科补充 --
  { id: 'dept-sur-15', code: 'PLASTIC', name: '整形外科', deptType: 'clinical', description: '整形外科' },
  { id: 'dept-sur-16', code: 'BARIATRIC', name: '减重代谢外科', deptType: 'clinical', description: '减重代谢外科' },
  { id: 'dept-sur-17', code: 'THYROID', name: '甲状腺外科', deptType: 'clinical', description: '甲状腺外科' },
  { id: 'dept-sur-18', code: 'CRS', name: '结直肠外科', deptType: 'clinical', description: '结直肠外科' },
  { id: 'dept-sur-19', code: 'SPINE', name: '脊柱外科', deptType: 'clinical', description: '脊柱外科' },
  { id: 'dept-sur-20', code: 'JOINT', name: '关节外科', deptType: 'clinical', description: '关节外科' },
  { id: 'dept-sur-21', code: 'SPORTS', name: '运动医学科', deptType: 'clinical', description: '运动医学科' },
  { id: 'dept-sur-22', code: 'HAND', name: '手足外科', deptType: 'clinical', description: '手足外科' },
  { id: 'dept-sur-23', code: 'WOUND', name: '创面修复科', deptType: 'clinical', description: '创面修复科' },

  // -- 妇儿亚专科补充 --
  { id: 'dept-wch-10', code: 'GYN', name: '妇科', deptType: 'clinical', description: '妇科' },
  { id: 'dept-wch-11', code: 'OBS', name: '产科', deptType: 'clinical', description: '产科' },
  { id: 'dept-wch-12', code: 'REPRO', name: '生殖医学科', deptType: 'clinical', description: '生殖医学科' },
  { id: 'dept-wch-13', code: 'PEDSURG', name: '小儿外科', deptType: 'clinical', description: '小儿外科' },
  { id: 'dept-wch-14', code: 'EUGENICS', name: '优生优育科', deptType: 'clinical', description: '优生优育科' },
  { id: 'dept-wch-15', code: 'GENETIC', name: '遗传咨询门诊', deptType: 'functional', description: '遗传咨询门诊' },
  { id: 'dept-wch-16', code: 'AESTHETIC', name: '医疗美容科', deptType: 'clinical', description: '医疗美容科' },

  // -- 其他临床专科补充 --
  { id: 'dept-ec-07', code: 'INTMED', name: '中西医结合科', deptType: 'clinical', description: '中西医结合科' },
  { id: 'dept-ec-08', code: 'CLINNUT', name: '临床营养科', deptType: 'clinical', description: '临床营养科' },
  { id: 'dept-ec-09', code: 'HD', name: '血透室', deptType: 'medical_tech', description: '血透室' },
  { id: 'dept-ec-10', code: 'ENDO', name: '内镜中心', deptType: 'medical_tech', description: '内镜中心' },
  { id: 'dept-ec-11', code: 'CEREBRO', name: '脑血管病科', deptType: 'clinical', description: '脑血管病科' },
  { id: 'dept-ec-12', code: 'EPILEPSY', name: '癫痫中心', deptType: 'clinical', description: '癫痫中心' },
  { id: 'dept-ec-13', code: 'HOSPICE', name: '安宁疗护科', deptType: 'clinical', description: '安宁疗护科' },

  // -- 医技补充 --
  { id: 'dept-tech-15', code: 'FUNC', name: '功能检查科', deptType: 'medical_tech', description: '功能检查科' },

  // -- 门诊与职能科室 --
  { id: 'dept-opd-01', code: 'OPD', name: '门诊部', deptType: 'functional', description: '门诊部' },
  { id: 'dept-opd-02', code: 'VIPOPD', name: '特需门诊', deptType: 'functional', description: '特需门诊' },
  { id: 'dept-opd-03', code: 'PE', name: '体检中心', deptType: 'functional', description: '体检中心' },
  { id: 'dept-adm-01', code: 'MEDAFF', name: '医务科', deptType: 'functional', description: '医务科' },
  { id: 'dept-adm-02', code: 'NURSING', name: '护理部', deptType: 'functional', description: '护理部' },
  { id: 'dept-adm-03', code: 'INFCTRL', name: '院感科', deptType: 'functional', description: '院感科' },
];

/**
 * 合并后端科室与前端统一科室
 * 以 EXTRA_DEPARTMENTS（101个）为基准，保持顺序和数量不变；
 * 后端同名为科室的 id/code/deptType/description 等字段会覆盖前端默认值，
 * 确保后端真实 ID 被保留，同时科室列表永远完整。
 */
export function mergeWithExtraDepts(depts: HisDepartment[]): HisDepartment[] {
  const byName = new Map<string, HisDepartment>();
  for (const d of depts) {
    byName.set(d.name, d);
  }
  return EXTRA_DEPARTMENTS.map((extraDept) => {
    const serverDept = byName.get(extraDept.name);
    if (serverDept) {
      return { ...extraDept, ...serverDept };
    }
    return extraDept;
  });
}

/**
 * 所有科室（101 个）的名称数组，用于仅需要科室名的筛选/下拉场景
 */
export const DEPARTMENT_NAMES: string[] = EXTRA_DEPARTMENTS.map((d) => d.name);

export interface ClinicDepartmentOption {
  key: string;
  name: string;
}

const NAME_TO_KEY: Record<string, string> = {
  '精神科': 'psychiatry',
  '心理科': 'psychology',
  '精神心理科': 'psycho-psychology',
  '临床心理科': 'clinical-psychology',
  '心身医学科': 'psychosomatic-medicine',
  '老年精神科': 'geriatric-psychiatry',
  '儿童精神科': 'child-psychiatry',
  '成瘾医学科': 'addiction-medicine',
  '成瘾科': 'addiction',
  '精神卫生中心': 'mental-health-center',
  '精神药理学': 'psychopharmacology',
  '心理治疗': 'psychotherapy',
  '睡眠医学科': 'sleep-medicine',
  '精神康复科': 'rehabilitation-psychiatry',
  'MECT治疗室': 'mect-treatment',
  'rTMS治疗室': 'rtms-treatment',
  '神经内科': 'neurology',
  '心内科': 'cardiology',
  '呼吸内科': 'respiratory',
  '消化内科': 'gastroenterology',
  '肾内科': 'nephrology',
  '内分泌科': 'endocrinology',
  '血液内科': 'hematology',
  '感染科': 'infectious-disease',
  '风湿免疫科': 'rheumatology',
  '普外科': 'general-surgery',
  '神经外科': 'neurosurgery',
  '骨科': 'orthopedics',
  '泌尿外科': 'urology',
  '胸外科': 'thoracic-surgery',
  '肿瘤科': 'oncology',
  '肛肠科': 'colorectal-surgery',
  '妇产科': 'obstetrics-gynecology',
  '儿科': 'pediatrics',
  '眼科': 'ophthalmology',
  '耳鼻喉科': 'ent',
  '口腔科': 'stomatology',
  '皮肤科': 'dermatology',
  '急诊科': 'emergency',
  'ICU': 'icu',
  '重症医学科': 'intensive-care',
  '康复医学科': 'rehabilitation',
  '中医科': 'tcm',
  '针灸推拿科': 'acupuncture-tuina',
  '麻醉科': 'anesthesiology',
  '药剂科': 'pharmacy',
  '检验科': 'laboratory',
  '放射科': 'radiology',
  '超声科': 'ultrasound',
  '心电图室': 'ecg-room',
  '病理科': 'pathology',
  '营养科': 'nutrition',
  '影像科': 'medical-imaging',
  '整形外科': 'plastic-surgery',
  '减重代谢外科': 'bariatric-surgery',
  '甲状腺外科': 'thyroid-surgery',
  '结直肠外科': 'colorectal-surgery-crs',
  '脊柱外科': 'spine-surgery',
  '关节外科': 'joint-surgery',
  '运动医学科': 'sports-medicine',
  '手足外科': 'hand-foot-surgery',
  '创面修复科': 'wound-repair',
  '妇科': 'gynecology',
  '产科': 'obstetrics',
  '生殖医学科': 'reproductive-medicine',
  '小儿外科': 'pediatric-surgery',
  '优生优育科': 'eugenics',
  '遗传咨询门诊': 'genetic-counseling',
  '医疗美容科': 'medical-aesthetics',
  '中西医结合科': 'integrative-medicine',
  '临床营养科': 'clinical-nutrition',
  '血透室': 'hemodialysis',
  '内镜中心': 'endoscopy-center',
  '脑血管病科': 'cerebrovascular',
  '癫痫中心': 'epilepsy-center',
  '安宁疗护科': 'hospice-care',
  '功能检查科': 'functional-examination',
  '门诊部': 'outpatient-department',
  '特需门诊': 'vip-outpatient',
  '体检中心': 'health-checkup',
  '医务科': 'medical-affairs',
  '护理部': 'nursing-department',
  '院感科': 'infection-control',
};

export const CLINIC_DEPARTMENTS: ClinicDepartmentOption[] = EXTRA_DEPARTMENTS.map(
  (d) => ({
    key: NAME_TO_KEY[d.name] ?? d.code.toLowerCase(),
    name: d.name,
  }),
);

export function getClinicDepartmentName(key: string): string {
  const found = CLINIC_DEPARTMENTS.find((d) => d.key === key);
  return found?.name ?? key;
}

export function getClinicDepartmentDisplay(
  department: string,
  departments?: string[],
): string {
  if (departments && departments.length > 0) {
    const names = departments.map((k) => getClinicDepartmentName(k));
    if (names.length === 1) return names[0];
    return names.join('、');
  }
  if (department && department.includes(',')) {
    const keys = department.split(',').filter(Boolean);
    const names = keys.map((k) => getClinicDepartmentName(k.trim()));
    if (names.length === 1) return names[0];
    return names.join('、');
  }
  return department ? getClinicDepartmentName(department) || department : '';
}

export function isMultiConsult(department: string, departments?: string[]): boolean {
  if (departments && departments.length > 1) return true;
  if (department && department.includes(',')) return true;
  return false;
}

export default EXTRA_DEPARTMENTS;
