import React from 'react';
import { DocumentPrintHeader } from '@client/src/components/print/DocumentPrintHeader';
import { formatAge } from '@shared/utils/age';
import {
  getPatientNoLabel,
  normalizeDepartmentName,
  resolveWard,
} from '@client/src/utils/patient-info';
import { formatCnDateTimeFull } from '@client/src/utils/format-cn-datetime';

export interface EmrStandardScreenHeaderProps {
  title: string;
  patient?: {
    name?: string;
    gender?: string;
    age?: string | number;
    department?: string;
    ward?: string;
    bedNo?: string;
    patientNo?: string;
    admissionDate?: string;
    dischargeDate?: string;
  } | null;
  className?: string;
}

/**
 * 住院各文书统一的屏幕表头：院徽 + 院名 + 文书名 + 两行患者信息。
 * 与「首次病程记录」标准表头保持同一版式；科别不带“几病区”，病区只出现一次。
 */
export function EmrStandardScreenHeader({ title, patient, className = '' }: EmrStandardScreenHeaderProps) {
  const p = patient || {};
  const dept = normalizeDepartmentName(p.department || '');
  const ward = resolveWard(p.ward, p.department);
  const admission = formatCnDateTimeFull(p.admissionDate || '');
  const discharge = formatCnDateTimeFull(p.dischargeDate || '');
  const noLabel = p.patientNo ? getPatientNoLabel(p.patientNo) : '住院号';

  return (
    <div className={`emr-standard-screen-header ${className}`}>
      <DocumentPrintHeader title={title} showDivider={false} className="emr-standard-screen-title" />
      <div className="emr-standard-info">
        <div className="emr-standard-info-row">
          <span><b>姓名：</b>{p.name || ''}</span>
          <span><b>性别：</b>{p.gender || ''}</span>
          <span><b>年龄：</b>{p.age ? formatAge(p.age) : ''}</span>
          <span><b>科别：</b>{dept}</span>
          <span><b>病区：</b>{ward || ''}</span>
          <span><b>床号：</b>{p.bedNo || ''}</span>
        </div>
        <div className="emr-standard-info-row">
          <span><b>{noLabel}：</b>{p.patientNo || ''}</span>
          <span><b>入院日期：</b><span style={{ display: 'inline-block', minWidth: 168 }}>{admission}</span></span>
          <span><b>出院日期：</b><span style={{ display: 'inline-block', minWidth: 168 }}>{discharge}</span></span>
        </div>
      </div>
    </div>
  );
}

export default EmrStandardScreenHeader;
