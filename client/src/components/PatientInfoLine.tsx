import React from 'react';
import {
  getPatientNoLabel,
  resolveWard,
} from '@client/src/utils/patient-info';

export interface PatientInfoLineProps {
  name?: string;
  gender?: string;
  age?: string;
  email?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  patientNo?: string;
  admissionDate?: string;
  className?: string;
}

export const PatientInfoLine: React.FC<PatientInfoLineProps> = ({
  name,
  gender,
  age,
  email,
  department,
  ward,
  bedNo,
  patientNo,
  admissionDate,
  className = '',
}) => {
  const resolvedWard = resolveWard(ward, department);
  const inpatientNoLabel = patientNo ? getPatientNoLabel(patientNo) : '住院号';

  const fields: { label: string; value: string | undefined; minWidth?: string; noWrap?: boolean }[] = [
    { label: '姓名', value: name, minWidth: '3em' },
    { label: '性别', value: gender, minWidth: '3em' },
    { label: '年龄', value: age, minWidth: '3em' },
    ...(email ? [{ label: '电子邮箱', value: email, minWidth: '10em' }] : []),
    { label: '科别', value: department, minWidth: '110px' },
    { label: '病区', value: resolvedWard || undefined, minWidth: '90px' },
    { label: '床号', value: bedNo, minWidth: '3em' },
    { label: inpatientNoLabel, value: patientNo, minWidth: '140px', noWrap: true },
    { label: '入院日期', value: admissionDate, minWidth: '12em' },
  ];

  return (
    <div
      className={`flex flex-wrap items-baseline ${className}`}
      style={{ rowGap: '2px', columnGap: 0 }}
    >
      {fields.map((field, idx) => (
        <span
          key={field.label}
          className="inline-flex items-baseline"
          style={{ flexShrink: 0 }}
        >
          <span className="text-sm" style={{ color: '#000', whiteSpace: 'nowrap', flexShrink: 0, display: 'inline-block', width: '4em', textAlign: 'justify', textJustify: 'inter-character' }}>{field.label}：</span>
          <span
            className="text-sm text-center"
            style={{
              borderBottom: '1px solid #94a3b8',
              minWidth: field.minWidth || '3em',
              maxWidth: '100%',
              padding: '0 2px',
              display: 'inline-block',
              whiteSpace: field.noWrap ? 'nowrap' : 'normal',
              wordBreak: field.noWrap ? 'normal' : 'break-word',
              overflow: field.noWrap ? 'visible' : 'visible',
              textOverflow: 'clip',
              lineHeight: '1.4',
              color: '#000',
              fontWeight: 500,
              verticalAlign: 'bottom',
            }}
          >
            {field.value || '—'}
          </span>
          {idx < fields.length - 1 && (
            <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
          )}
        </span>
      ))}
    </div>
  );
};

export default PatientInfoLine;
