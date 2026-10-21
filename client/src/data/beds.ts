// 床位数据（mock）
// 用于床位选择、床位分配等场景

export type BedStatus = 'empty' | 'occupied' | 'cleaning' | 'maintenance';
export type BedType = 'general' | 'icu' | 'vip' | 'isolation';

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
  { name: '心内科一病区', rooms: ['301', '302', '303', '304', '305'] },
  { name: '呼吸内科一病区', rooms: ['201', '202', '203', '204', '205'] },
  { name: '消化内科一病区', rooms: ['206', '207', '208', '209', '210'] },
  { name: '普外科一病区', rooms: ['401', '402', '403', '404', '410'] },
  { name: '骨科一病区', rooms: ['306', '307', '308', '309', '310'] },
  { name: '神经内科一病区', rooms: ['101', '102', '103', '108', '109'] },
  { name: '妇产科一病区', rooms: ['501', '502', '503', '504', '505'] },
  { name: 'ICU', rooms: ['ICU1', 'ICU2', 'ICU3', 'ICU4', 'ICU5'] },
];

const statuses: BedStatus[] = ['empty', 'occupied', 'cleaning', 'maintenance'];

function generateBeds(): BedItem[] {
  const beds: BedItem[] = [];
  let idCounter = 1;

  for (const dept of departments) {
    for (let roomIdx = 0; roomIdx < dept.rooms.length; roomIdx++) {
      const room = dept.rooms[roomIdx];
      // 每个房间3张床
      for (let i = 1; i <= 3; i++) {
        const bedNo = `${room}-${i}`;
        let bedType: BedType;
        if (dept.name === 'ICU') {
          bedType = 'icu';
        } else if (roomIdx === dept.rooms.length - 1 && i === 3) {
          // 每科最后一间房的3床作为VIP
          bedType = 'vip';
        } else {
          bedType = 'general';
        }
        // 伪随机但固定分布
        const statusIdx = (idCounter + i) % 7;
        const status: BedStatus = statusIdx < 3 ? 'occupied' : statusIdx < 5 ? 'empty' : statusIdx === 5 ? 'cleaning' : 'maintenance';
        const price = bedType === 'icu' ? 800 : bedType === 'vip' ? 300 : 60;

        beds.push({
          id: `bed_${idCounter.toString().padStart(3, '0')}`,
          bedNo,
          department: dept.name,
          ward: dept.name,
          roomNo: room,
          bedType,
          status,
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
