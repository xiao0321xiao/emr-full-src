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

export const PATIENT_LIST: Patient[] = [
  { id: 'p1', name: '王建国', gender: '男', age: 62, department: '心内科一病区', bedNo: '302-1', hospitalNo: 'ZY202401001', diagnosis: '冠心病 不稳定型心绞痛' },
  { id: 'p2', name: '李秀英', gender: '女', age: 58, department: '呼吸内科一病区', bedNo: '205-3', hospitalNo: 'ZY202401002', diagnosis: '慢性阻塞性肺疾病急性加重' },
  { id: 'p3', name: '张大明', gender: '男', age: 45, department: '普外科一病区', bedNo: '410-2', hospitalNo: 'ZY202401003', diagnosis: '胆囊结石伴慢性胆囊炎' },
  { id: 'p4', name: '陈美玲', gender: '女', age: 35, department: '妇产科一病区', bedNo: '503-1', hospitalNo: 'ZY202401004', diagnosis: '子宫肌瘤' },
  { id: 'p5', name: '刘德山', gender: '男', age: 78, department: '神经内科一病区', bedNo: '108-2', hospitalNo: 'ZY202401005', diagnosis: '脑出血（基底节区）' },
  { id: 'p6', name: '赵小蝶', gender: '女', age: 28, department: '精神科一病区', bedNo: '602-1', hospitalNo: 'ZY202401006', diagnosis: '抑郁发作' },
  { id: 'p7', name: '孙志强', gender: '男', age: 52, department: '骨科一病区', bedNo: '308-3', hospitalNo: 'ZY202401007', diagnosis: '腰椎间盘突出症' },
  { id: 'p8', name: '周淑芬', gender: '女', age: 67, department: '内分泌科一病区', bedNo: '212-1', hospitalNo: 'ZY202401008', diagnosis: '2型糖尿病 糖尿病酮症' },
  { id: 'p9', name: '吴海涛', gender: '男', age: 41, department: '泌尿外科一病区', bedNo: '405-2', hospitalNo: 'ZY202401009', diagnosis: '肾结石' },
  { id: 'p10', name: '郑丽娟', gender: '女', age: 55, department: '消化内科一病区', bedNo: '208-2', hospitalNo: 'ZY202401010', diagnosis: '胃溃疡' },
];
