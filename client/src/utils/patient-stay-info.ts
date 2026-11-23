import { getAllGlobalPatients } from '@client/src/utils/patient-store';
import { deriveWardFromDept } from '@client/src/utils/patient-info';
import { formatCnDate } from '@client/src/utils/format-cn-datetime';

export interface PatientStayInfo {
  department: string;
  ward: string;
  bedNo: string;
  gender: string;
  age?: number | string;
  admissionDate: string;
  dischargeDate: string;
}

/** 从全局患者库按患者 ID 解析住院信息，供同意书患者信息栏展示与打印共用 */
export function getPatientStayInfo(patientId?: string): PatientStayInfo {
  const empty: PatientStayInfo = {
    department: '',
    ward: '',
    bedNo: '',
    gender: '',
    admissionDate: '',
    dischargeDate: '',
  };
  if (!patientId) return empty;
  try {
    const patient = getAllGlobalPatients().find((item) => item.id === patientId);
    if (!patient) return empty;
    return {
      department: patient.department || '',
      ward: patient.ward || deriveWardFromDept(patient.department || ''),
      bedNo: patient.bedNo || '',
      gender: patient.gender || '',
      age: patient.age,
      admissionDate: formatCnDate(patient.admissionDate),
      dischargeDate: formatCnDate(patient.dischargeDate),
    };
  } catch {
    return empty;
  }
}
