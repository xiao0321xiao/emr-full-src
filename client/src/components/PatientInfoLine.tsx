import React from 'react';
import {
  getPatientNoLabel,
  resolveWard,
} from '@client/src/utils/patient-info';

export interface PatientInfoLineProps {
  name?: string;
  gender?: string;
  age?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  patientNo?: string;
  admissionDate?: string;
  className?: string;
}

/**
 * 行内患者信息显示组件（三甲医院文书规范）
 * 字段顺序：姓名 / 性别 / 年龄 / 科别 / 病区 / 床号 / 住院号 / 入院日期
 * 布局：flex-wrap，放不下时自动换行
 * 空值显示细横杠「—」
 * 字段间用全角空格「　」隔开
 * 每个字段 flexShrink: 0
 * 下划线保持细线 border-bottom: 1px solid #94a3b8
 */
export const PatientInfoLine: React.FC<PatientInfoLineProps> = ({
  name,
  gender,
  age,
  department,
  ward,
  bedNo,
  patientNo,
  admissionDate,
  className = '',
}) => {
  const resolvedWard = resolveWard(ward, department);
  const inpatientNoLabel = patientNo ? getPatientNoLabel(patientNo) : '住院号';

  const fields: { label: string; value: string | undefined }[] = [
    { label: '姓名', value: name },
    { label: '性别', value: gender },
    { label: '年龄', value: age },
    { label: '科别', value: department },
    { label: '病区', value: resolvedWard || undefined },
    { label: '床号', value: bedNo },
    { label: inpatientNoLabel, value: patientNo },
    { label: '入院日期', value: admissionDate },
  ];

  return (
    <div
      className={`flex flex-wrap items-baseline ${className}`}
      style={{ rowGap: '2px' }}
    >
      {fields.map((field, idx) => (
        <span
          key={field.label}
          className="inline-flex items-baseline"
          style={{ flexShrink: 0 }}
        >
          <span className="text-slate-500 text-sm">{field.label}：</span>
          <span
            className="text-slate-800 text-sm font-medium text-center"
            style={{
              borderBottom: '1px solid #94a3b8',
              minWidth: '3em',
              padding: '0 2px',
              display: 'inline-block',
            }}
          >
            {field.value || '—'}
          </span>
          {idx < fields.length - 1 && (
            <span style={{ margin: '0 0.5em', flexShrink: 0 }}>　</span>
          )}
        </span>
      ))}
    </div>
  );
};

export default PatientInfoLine;
