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
 * 生成手术间初始数据（共 102 间）。
 * - 洁净手术间 100 间：编号 OR-001 ~ OR-100
 *   - 百级 20 间 (OR-001~020) / 千级 40 间 (OR-021~060) / 万级 40 间 (OR-061~100)
 *   - 楼层：3楼(1-30) / 4楼(31-60) / 5楼(61-100)
 * - 急诊手术室 1 间：OR-E01，1楼
 * - 门诊手术室 1 间：OR-O01，2楼
 * - 状态：全部空闲（用户可自行编辑）
 */
function generateInitialRooms(): OperationRoom[] {
  const rooms: OperationRoom[] = [];

  // 100 间洁净手术间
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

    // 状态：全部空闲
    const status: OperationRoom['status'] = '空闲';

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

    rooms.push({
      id,
      code,
      name,
      level,
      type: '洁净手术室',
      status,
      equipment: uniqueEquipment,
      floor,
      remark: '',
    });
  }

  // 急诊手术室
  rooms.push({
    id: 'or-emergency-01',
    code: 'OR-E01',
    name: '急诊手术室',
    level: '万级',
    type: '急诊手术室',
    status: '空闲',
    equipment: ['麻醉机', '监护仪', '手术床', '无影灯', '电刀', '吸引器', '除颤仪', '呼吸机', '急救车'],
    floor: '1楼',
    remark: '24小时急诊手术专用，配备急救设备',
  });

  // 门诊手术室
  rooms.push({
    id: 'or-outpatient-01',
    code: 'OR-O01',
    name: '门诊手术室',
    level: '万级',
    type: '门诊手术室',
    status: '空闲',
    equipment: ['麻醉机', '监护仪', '手术床', '无影灯', '电刀', '吸引器'],
    floor: '2楼',
    remark: '门诊小手术专用',
  });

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
