import type { Patient } from '@client/src/data/patients';

/**
 * 字段 key → 患者属性 映射
 * 从 Patient 对象中提取对应字段的值
 */
export function getPatientFieldValue(
  fieldKey: string,
  patient: Patient | null,
): string {
  if (!patient) return '';

  const key = fieldKey.toLowerCase();

  // 姓名
  if (key === 'patientname' || key === 'name' || key === 'patient_name') {
    return patient.name || '';
  }

  // 性别
  if (key === 'gender' || key === 'sex') {
    return patient.gender || '';
  }

  // 年龄
  if (key === 'age') {
    return patient.age ? String(patient.age) : '';
  }

  // 科室
  if (key === 'department' || key === 'dept') {
    return patient.department || '';
  }

  // 病区
  if (key === 'ward' || /ward/.test(key)) {
    return patient.ward || '';
  }

  // 床号
  if (key === 'bedno' || key === 'bed' || /bed.*no/.test(key)) {
    return patient.bedNo || '';
  }

  // 住院号
  if (key === 'inpatientno' || key === 'inpatient_no' || /住院号/.test(fieldKey)) {
    return patient.inpatientNo || '';
  }

  // 病案号 / 患者号（兼容门诊号）
  if (
    key === 'patientno' ||
    key === 'patient_no' ||
    /病案号/.test(fieldKey) ||
    /patient.*no/.test(key)
  ) {
    return patient.patientNo || '';
  }

  // 门诊号
  if (key === 'outpatientno' || key === 'outpatient_no' || /门诊号/.test(fieldKey)) {
    return patient.outpatientNo || '';
  }

  // 入院日期
  if (
    key === 'admissiondate' ||
    key === 'admission_date' ||
    /入院日期/.test(fieldKey)
  ) {
    return patient.admissionDate || '';
  }

  // 出生日期
  if (
    key === 'birthdate' ||
    key === 'birth_date' ||
    key === 'birthday' ||
    /出生日期|生日/.test(fieldKey)
  ) {
    return ''; // Patient 类型中暂无该字段
  }

  // 身份证号
  if (key === 'idcard' || key === 'id_card' || /身份证/.test(fieldKey)) {
    return patient.idCard || '';
  }

  // 电话
  if (key === 'phone' || key === 'telephone' || /电话|手机/.test(fieldKey)) {
    return patient.phone || '';
  }

  // 地址
  if (key === 'address' || /地址/.test(fieldKey)) {
    return patient.address || '';
  }

  // 诊断
  if (key === 'diagnosis' || /诊断/.test(fieldKey)) {
    return patient.diagnosis || '';
  }

  // 患者类型
  if (key === 'patienttype' || key === 'patient_type' || /患者类型/.test(fieldKey)) {
    return patient.patientType || '';
  }

  // 工作单位
  if (
    key === 'workunit' ||
    key === 'work_unit' ||
    /工作单位|单位/.test(fieldKey)
  ) {
    return ''; // Patient 类型中暂无该字段
  }

  // 联系人姓名
  if (
    key === 'contactname' ||
    key === 'contact_name' ||
    /联系人姓名|联系人/.test(fieldKey)
  ) {
    return ''; // Patient 类型中暂无该字段
  }

  // 联系人电话
  if (
    key === 'contactphone' ||
    key === 'contact_phone' ||
    /联系人电话|联系电话/.test(fieldKey)
  ) {
    return ''; // Patient 类型中暂无该字段
  }

  // 国籍 / 民族
  if (key === 'nationality' || /国籍|民族/.test(fieldKey)) {
    return ''; // Patient 类型中暂无该字段
  }

  // 籍贯
  if (key === 'nativeplace' || key === 'native_place' || /籍贯/.test(fieldKey)) {
    return ''; // Patient 类型中暂无该字段
  }

  // 婚姻状况
  if (
    key === 'maritalstatus' ||
    key === 'marital_status' ||
    /婚姻/.test(fieldKey)
  ) {
    return ''; // Patient 类型中暂无该字段
  }

  // 职业
  if (key === 'occupation' || /职业/.test(fieldKey)) {
    return ''; // Patient 类型中暂无该字段
  }

  // 默认返回空
  return '';
}

/**
 * 判断一个字段 key 是否为"日期类型"字段
 */
export function isDateField(fieldKey: string): boolean {
  const key = fieldKey.toLowerCase();
  return (
    /date/.test(key) ||
    /日期/.test(fieldKey) ||
    /时间/.test(fieldKey) ||
    key === 'visitdate' ||
    key === 'admissiondate' ||
    key === 'birthdate' ||
    key === 'recorddate' ||
    key === 'issuedate' ||
    key === 'transferdate' ||
    key === 'lastvisitdate' ||
    key === 'followupdate'
  );
}
