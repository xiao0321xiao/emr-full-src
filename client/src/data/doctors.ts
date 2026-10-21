export interface Doctor {
  id: string;
  name: string;
  department: string;
  title: string;
  hasSignature?: boolean;
}

export const DEFAULT_DOCTORS: Doctor[] = [
  { id: '1', name: '乐可', department: '全科医学科', title: '主治医师', hasSignature: true },
];
