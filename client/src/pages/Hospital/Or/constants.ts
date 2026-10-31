export interface OperationRoom {
  id: string;
  code: string;
  name: string;
  level: string;
  type: string;
  status: '空闲' | '使用中' | '清洁中' | '维护中';
  equipment: string[];
  floor: string;
  remark: string;
}

const EQUIPMENT_POOL = [
  '麻醉机', '监护仪', '手术床', '无影灯', '电刀', '腹腔镜',
  '胸腔镜', '宫腔镜', 'C臂机', '超声刀', '吸引器', '高频电刀',
];

/**
 * 生成 100 间手术间初始数据。
 * - 编号 OR-001 ~ OR-100
 * - 百级 20 间 (OR-001~020) / 千级 40 间 (OR-021~060) / 万级 40 间 (OR-061~100)
 * - 楼层：3楼(1-30) / 4楼(31-60) / 5楼(61-100)
 * - 状态：空闲 70 / 使用中 25 / 维护中 5（高等级使用中比例稍高）
 */
function generateInitialRooms(): OperationRoom[] {
  const rooms: OperationRoom[] = [];

  // 使用中分布（共 25 间）：百级 8 / 千级 10 / 万级 7
  const inUseIndices = new Set<number>([
    // 百级：1,3,5,7,9,11,13,15 (8间)
    1, 3, 5, 7, 9, 11, 13, 15,
    // 千级：21,25,29,33,37,41,45,49,53,57 (10间)
    21, 25, 29, 33, 37, 41, 45, 49, 53, 57,
    // 万级：61,66,71,76,81,86,91 (7间)
    61, 66, 71, 76, 81, 86, 91,
  ]);

  // 维护中分布（共 5 间）：百级 1 / 千级 2 / 万级 2
  const maintenanceIndices = new Set<number>([17, 30, 50, 70, 90]);

  for (let i = 1; i <= 100; i++) {
    const numStr = String(i).padStart(3, '0');
    const id = `or-${numStr}`;
    const code = `OR-${numStr}`;
    const name = `${i}号手术间`;

    // 洁净级别
    let level: string;
    if (i <= 20) level = '百级';
    else if (i <= 60) level = '千级';
    else level = '万级';

    // 楼层
    let floor: string;
    if (i <= 30) floor = '3楼';
    else if (i <= 60) floor = '4楼';
    else floor = '5楼';

    // 状态
    let status: OperationRoom['status'];
    if (maintenanceIndices.has(i)) status = '维护中';
    else if (inUseIndices.has(i)) status = '使用中';
    else status = '空闲';

    // 设备：百级 7-8 件 / 千级 6-7 件 / 万级 5-6 件
    // 基础设备（所有手术间都有）
    const baseEquipment = ['麻醉机', '监护仪', '手术床', '无影灯'];
    let extra: string[] = [];

    if (level === '百级') {
      // 7-8件：基础4件 + 3-4件高级设备（按序号轮换选取）
      const advanced = ['电刀', '腹腔镜', '胸腔镜', '宫腔镜', 'C臂机', '超声刀', '吸引器', '高频电刀'];
      const pickCount = 3 + (i % 2); // 3或4
      extra = [];
      for (let k = 0; k < pickCount; k++) {
        extra.push(advanced[(i + k) % advanced.length]);
      }
    } else if (level === '千级') {
      // 6-7件：基础4件 + 2-3件
      const mid = ['电刀', '腹腔镜', 'C臂机', '吸引器', '高频电刀', '超声刀'];
      const pickCount = 2 + (i % 2);
      extra = [];
      for (let k = 0; k < pickCount; k++) {
        extra.push(mid[(i + k) % mid.length]);
      }
    } else {
      // 万级：5-6件：基础4件 + 1-2件
      const basic = ['电刀', '吸引器', '高频电刀'];
      const pickCount = 1 + (i % 2);
      extra = [];
      for (let k = 0; k < pickCount; k++) {
        extra.push(basic[(i + k) % basic.length]);
      }
    }

    const equipment = [...baseEquipment, ...extra];
    // 去重（保险）
    const seen = new Set<string>();
    const uniqueEquipment: string[] = [];
    for (const eq of equipment) {
      if (!seen.has(eq)) {
        seen.add(eq);
        uniqueEquipment.push(eq);
      }
    }

    // 备注
    const remark = status === '维护中' ? '定期维护保养' : '';

    rooms.push({
      id,
      code,
      name,
      level,
      type: '洁净手术室',
      status,
      equipment: uniqueEquipment,
      floor,
      remark,
    });
  }

  return rooms;
}

export const INITIAL_ROOMS: OperationRoom[] = generateInitialRooms();

/**
 * 从 localStorage 读取的 or_rooms 数据统一规范化为 OperationRoom[]。
 * 兼容历史数据：可能是字符串数组（旧版 SchedulePage 的 DEFAULT_ROOMS 写入）。
 */
export function normalizeRooms(raw: unknown): OperationRoom[] {
  if (!Array.isArray(raw) || raw.length === 0) return INITIAL_ROOMS;
  const first = raw[0];
  if (typeof first === 'string') {
    // 旧版字符串数组：["OR-01", "OR-02", ...]
    return INITIAL_ROOMS;
  }
  if (first && typeof first === 'object' && 'code' in first) {
    return raw as OperationRoom[];
  }
  return INITIAL_ROOMS;
}
