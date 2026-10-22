// 床位数据（mock）
// 用于床位选择、床位分配等场景

export type BedStatus = 'empty' | 'occupied' | 'cleaning' | 'maintenance';
export type BedType = 'general' | 'icu' | 'vip' | 'isolation' | 'single' | 'double';

export interface BedItem {
  id: string;
  bedNo: string;         // 床号
  department: string;    // 科室
  ward: string;          // 病区
  roomNo: string;        // 房间号
  bedType: BedType;      // 床位类型
  status: BedStatus;     // 床位状态
  price: number;         // 床位日费（元）
}

const departments = [
  { name: '心内科一病区' },
  { name: '呼吸内科一病区' },
  { name: '消化内科一病区' },
  { name: '普外科一病区' },
  { name: '骨科一病区' },
  { name: '神经内科一病区' },
  { name: '妇产科一病区' },
  { name: 'ICU' },
  { name: '精神科一病区' },
  { name: '儿童精神科病区' },
  { name: '精神心理科病区' },
  { name: '心身医学科病区' },
  { name: '老年精神科病区' },
  { name: '成瘾科病区' },
  { name: '急诊科' },
  { name: '儿科一病区' },
  { name: '新生儿科' },
  { name: '肿瘤科一病区' },
  { name: '肾内科一病区' },
  { name: '血液内科一病区' },
  { name: '内分泌科一病区' },
  { name: '风湿免疫科病区' },
  { name: '感染科病区' },
  { name: '康复医学科病区' },
  { name: '眼科病区' },
  { name: '耳鼻喉科病区' },
  { name: '口腔科病区' },
  { name: '皮肤科病区' },
  { name: '泌尿外科一病区' },
  { name: '肛肠外科病区' },
  { name: '胸外科一病区' },
  { name: '神经外科一病区' },
  { name: '心外科病区' },
  { name: '烧伤整形外科病区' },
];

// 每科室统一配置：25间房 × 每间4床 = 100张床位
const ROOMS_PER_DEPT = 25;
const BEDS_PER_ROOM = 4;

function generateBeds(): BedItem[] {
  const beds: BedItem[] = [];
  let idCounter = 1;

  for (const dept of departments) {
    const isIcu = dept.name === 'ICU';
    for (let roomIdx = 1; roomIdx <= ROOMS_PER_DEPT; roomIdx++) {
      const roomNo = roomIdx.toString().padStart(3, '0');
      for (let bedIdx = 1; bedIdx <= BEDS_PER_ROOM; bedIdx++) {
        const bedNo = `${roomNo}-${bedIdx}`;
        const bedType: BedType = isIcu ? 'icu' : 'general';
        const price = isIcu ? 800 : 80;

        beds.push({
          id: `bed_${idCounter.toString().padStart(4, '0')}`,
          bedNo,
          department: dept.name,
          ward: dept.name,
          roomNo,
          bedType,
          status: 'empty',
          price,
        });
        idCounter += 1;
      }
    }
  }

  return beds;
}

export const BED_LIST: BedItem[] = generateBeds();

// 按科室筛选
export function getBedsByDepartment(department: string): BedItem[] {
  return BED_LIST.filter((bed) => bed.department === department);
}

// 按状态筛选
export function getBedsByStatus(status: BedStatus): BedItem[] {
  return BED_LIST.filter((bed) => bed.status === status);
}

// 按科室+状态筛选（默认只返回空床）
export function getAvailableBeds(department: string): BedItem[] {
  return BED_LIST.filter(
    (bed) => bed.department === department && bed.status === 'empty'
  );
}
