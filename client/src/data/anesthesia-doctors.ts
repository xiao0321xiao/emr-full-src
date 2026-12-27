export interface AnesthesiaDoctor {
  id: string;
  name: string;
  empNo?: string;
  department: string;
  title: string;
  level?: string;
  hasSignature?: boolean;
}

export const DEFAULT_ANESTHESIA_DOCTORS: AnesthesiaDoctor[] = [
  { id: 'a1', name: '乐峰', empNo: 'A001', department: '麻醉科', title: '主任医师', hasSignature: true },
  { id: 'a2', name: '乐涛', empNo: 'A002', department: '麻醉科', title: '副主任医师', hasSignature: true },
  { id: 'a3', name: '乐波', empNo: 'A003', department: '麻醉科', title: '主治医师', hasSignature: true },
  { id: 'a4', name: '乐磊', empNo: 'A004', department: '麻醉科', title: '主治医师', hasSignature: true },
  { id: 'a5', name: '乐浩', empNo: 'A005', department: '麻醉科', title: '住院医师', hasSignature: true },
  { id: 'a6', name: '乐然', empNo: 'A006', department: '麻醉科', title: '主治医师', hasSignature: true },
  { id: 'a7', name: '乐翔', empNo: 'A007', department: '麻醉科', title: '副主任医师', hasSignature: true },
  { id: 'a8', name: '乐鹏', empNo: 'A008', department: '麻醉科', title: '住院医师', hasSignature: true },
];
