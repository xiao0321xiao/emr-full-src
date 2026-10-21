export interface Patient {
  id: string;
  name: string;
  gender: string;
  age: number;
  department: string;
  bedNo: string;
  hospitalNo: string;
  diagnosis: string;
}

export const PATIENT_LIST: Patient[] = [];
