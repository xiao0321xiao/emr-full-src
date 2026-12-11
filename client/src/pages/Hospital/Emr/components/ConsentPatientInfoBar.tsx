import { useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';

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
  const stay = useMemo(() => getPatientStayInfo(patientId), [patientId]);
  const deptText = useMemo(() => {
    const raw = String(department || stay.department || '').trim();
    if (!raw) return '';
    const key = raw.replace(/_/g, '-');
    const hit = EXTRA_DEPARTMENTS.find(
      (d) => d.id === raw || d.id === key || d.name === raw,
    );
    return hit?.name || (raw.startsWith('dept') ? '' : raw);
  }, [department, stay.department]);
  const wardText = ward || stay.ward || deriveWardFromDept(deptText);
  const ageText = age === undefined || age === '' ? '' : formatAge(age);
  const noLabel = getPatientNoLabel(patientNo);
  const admit = admissionDate || stay.admissionDate;
  const discharge = dischargeDate || stay.dischargeDate;
  const isRealValue = (value?: string | number | null) => {
    const text = String(value ?? '').trim();
    return text !== '' && !/^[-—–]+$/.test(text);
  };
  const showPatientNo = isRealValue(patientNo);
  const showAdmit = isRealValue(admit);
  const showDischarge = isRealValue(discharge);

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
        <div style={itemStyle}><span>科别：</span><span style={valueStyle}>{deptText}</span></div>
        <div style={itemStyle}><span>病区：</span><span style={valueStyle}>{wardText}</span></div>
        <div style={itemStyle}><span>床号：</span><span style={valueStyle}>{bedNo}</span></div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, width: '100%' }}>
        {showPatientNo && <div style={{ ...itemStyle, flex: 1.2 }}><span>{noLabel}：</span><span style={valueStyle}>{patientNo}</span></div>}
        {showAdmit && <div style={{ ...itemStyle, flex: 1.2 }}><span>入院日期：</span><span style={valueStyle}>{admit}</span></div>}
        {showDischarge && <div style={{ ...itemStyle, flex: 1.2 }}><span>出院日期：</span><span style={valueStyle}>{discharge}</span></div>}
      </div>
    </div>
  );
}

export default ConsentPatientInfoBar;
