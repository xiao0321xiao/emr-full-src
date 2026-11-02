import React from 'react';
import {
  formatPatientLine,
  type PatientInfoForFormat,
} from '@client/src/utils/patient-info';

/**
 * 行内患者信息显示组件
 * 统一格式：科室：xx 病区：xx 床号：xx 住院号/门诊号：xx
 */
export const PatientInfoLine: React.FC<
  PatientInfoForFormat & { className?: string }
> = ({ department, ward, bedNo, patientNo, className }) => {
  const text = formatPatientLine({ department, ward, bedNo, patientNo });
  return <span className={className}>{text}</span>;
};

export default PatientInfoLine;
