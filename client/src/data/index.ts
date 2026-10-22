export { PATIENT_LIST, GENDER_OPTIONS } from './patients';
export type { Patient, GenderOption } from './patients';

export { DEFAULT_DOCTORS } from './doctors';
export type { Doctor } from './doctors';

export { DRUG_SPEC_LIST } from './drugs';
export type { DrugSpecItem } from './drugs';

export { EXAM_ITEMS_EXPANSION, EXAM_CATEGORIES } from './exam-items';
export type { ExamItem, ExamCategory } from './exam-items';

export { DEPARTMENTS } from './clinic';

// ICD-9-CM-3 全量手术操作字典
export { ICD9_SURGERY_LIST, searchIcd9Surgeries } from './surgery-icd9cm3';
export type { Icd9SurgeryItem } from './surgery-icd9cm3';

// ICD-10-PCS 手术编码字典
export { ICD10_PCS_LIST, searchIcd10Pcs } from './surgery-icd10pcs';
export type { Icd10PcsItem } from './surgery-icd10pcs';

// 卫健委2023版全量收费项目
export { CHARGE_ITEMS_FULL, CHARGE_CATEGORIES as FULL_CHARGE_CATEGORIES, searchChargeItemsFull } from './charge-items-full';
export type { ChargeItem as FullChargeItem } from './charge-items-full';

// 全量检查检验项目
export { EXAM_ITEMS_FULL, EXAM_CATEGORIES_FULL, searchExamItemsFull, getExamItemsByCategoryFull } from './exam-items-full';
export type { ExamItem as FullExamItem } from './exam-items-full';
