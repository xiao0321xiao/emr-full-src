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
  { name: '精神科一病区', rooms: ['601', '602', '603', '604', '605'] },
  { name: '儿童精神科病区', rooms: ['606', '607', '608', '609'] },
  { name: '精神心理科病区', rooms: ['610', '611', '612', '613'] },
  { name: '心身医学科病区', rooms: ['614', '615', '616'] },
  { name: '老年精神科病区', rooms: ['617', '618', '619', '620'] },
  { name: '成瘾科病区', rooms: ['621', '622', '623'] },
  { name: '急诊科', rooms: ['E1', 'E2', 'E3', 'E4'] },
  { name: '儿科一病区', rooms: ['701', '702', '703', '704', '705'] },
  { name: '新生儿科', rooms: ['706', '707', '708'] },
  { name: '肿瘤科一病区', rooms: ['801', '802', '803', '804', '805'] },
  { name: '肾内科一病区', rooms: ['211', '212', '213', '214'] },
  { name: '血液内科一病区', rooms: ['215', '216', '217', '218'] },
  { name: '内分泌科一病区', rooms: ['219', '220', '221', '222'] },
  { name: '风湿免疫科病区', rooms: ['223', '224', '225'] },
  { name: '感染科病区', rooms: ['901', '902', '903', '904'] },
  { name: '康复医学科病区', rooms: ['R1', 'R2', 'R3', 'R4'] },
  { name: '眼科病区', rooms: ['1101', '1102', '1103'] },
  { name: '耳鼻喉科病区', rooms: ['1104', '1105', '1106'] },
  { name: '口腔科病区', rooms: ['1107', '1108'] },
  { name: '皮肤科病区', rooms: ['1109', '1110'] },
  { name: '泌尿外科一病区', rooms: ['1201', '1202', '1203', '1204'] },
  { name: '肛肠外科病区', rooms: ['1205', '1206', '1207'] },
  { name: '胸外科一病区', rooms: ['1301', '1302', '1303', '1304'] },
  { name: '神经外科一病区', rooms: ['1305', '1306', '1307', '1308'] },
  { name: '心外科病区', rooms: ['1309', '1310', '1311'] },
  { name: '烧伤整形外科病区', rooms: ['1401', '1402', '1403'] },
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
        const bedNo = `${room}室${i}床`;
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

// 按科室+状态筛选（默认只返回空床）
export function getAvailableBeds(department: string): BedItem[] {
  return BED_LIST.filter(
    (bed) => bed.department === department && bed.status === 'empty'
  );
}
