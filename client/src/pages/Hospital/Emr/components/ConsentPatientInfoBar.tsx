import { useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { formatCnDate } from '@client/src/utils/format-cn-datetime';
import { getAllGlobalPatients } from '@client/src/utils/patient-store';

export interface ConsentPatientInfoBarProps {
  patientId?: string;
  name?: string;
  gender?: string;
  age?: string | number;
  department?: string;
  ward?: string;
  bedNo?: string;
  patientNo?: string;
  admissionDate?: string;
  dischargeDate?: string;
}

function resolveStatusDates(patientId?: string): { admissionDate: string; dischargeDate: string } {
  if (!patientId) return { admissionDate: '', dischargeDate: '' };
  try {
    const patient = getAllGlobalPatients().find((item) => item.id === patientId);
    return {
      admissionDate: formatCnDate(patient?.admissionDate),
      dischargeDate: formatCnDate(patient?.dischargeDate || patient?.admissionDate),
    };
  } catch {
    return { admissionDate: '', dischargeDate: '' };
  }
}

/**
 * 图 2 版式患者信息栏：
 * 第一行 姓名 / 性别 / 年龄 / 科别 / 病区 / 床号
 * 第二行 门诊号或住院号 / 入院日期 / 出院日期
 */
export function ConsentPatientInfoBar({
  patientId,
  name,
  gender,
  age,
  department = '',
  ward = '',
  bedNo = '',
  patientNo = '',
  admissionDate,
  dischargeDate,
}: ConsentPatientInfoBarProps) {
  const dates = useMemo(() => resolveStatusDates(patientId), [patientId]);
  const wardText = ward || deriveWardFromDept(department);
  const ageText = age === undefined || age === '' ? '' : formatAge(age);
  const noLabel = getPatientNoLabel(patientNo);
  const admit = admissionDate || dates.admissionDate;
  const discharge = dischargeDate || dates.dischargeDate;

  const itemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'baseline',
    gap: 2,
    minWidth: 0,
    whiteSpace: 'nowrap',
    flex: 1,
  };
  const valueStyle: React.CSSProperties = {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    paddingLeft: 2,
  };

  return (
    <div
      className="consent-patient-info"
      style={{
        fontFamily: 'SimSun, 宋体, serif',
        fontSize: 13,
        lineHeight: 1.8,
        color: '#000',
        margin: '2px 0 12px',
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, width: '100%' }}>
        <div style={itemStyle}><span>姓名：</span><span style={valueStyle}>{name || ''}</span></div>
        <div style={itemStyle}><span>性别：</span><span style={valueStyle}>{gender || ''}</span></div>
        <div style={itemStyle}><span>年龄：</span><span style={valueStyle}>{ageText}</span></div>
        <div style={itemStyle}><span>科别：</span><span style={valueStyle}>{department}</span></div>
        <div style={itemStyle}><span>病区：</span><span style={valueStyle}>{wardText}</span></div>
        <div style={itemStyle}><span>床号：</span><span style={valueStyle}>{bedNo}</span></div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, width: '100%' }}>
        <div style={{ ...itemStyle, flex: 1.2 }}><span>{noLabel}：</span><span style={valueStyle}>{patientNo}</span></div>
        <div style={{ ...itemStyle, flex: 1.2 }}><span>入院日期：</span><span style={valueStyle}>{admit}</span></div>
        <div style={{ ...itemStyle, flex: 1.2 }}><span>出院日期：</span><span style={valueStyle}>{discharge}</span></div>
      </div>
    </div>
  );
}

export default ConsentPatientInfoBar;
