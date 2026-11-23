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
 * 生成手术间初始数据（共 115 间）。
 * - 洁净手术间 100 间：编号 OR-001 ~ OR-100
 *   - 百级 20 间 (OR-001~020) / 千级 40 间 (OR-021~060) / 万级 40 间 (OR-061~100)
 *   - 楼层：3楼(1-30) / 4楼(31-60) / 5楼(61-100)
 * - 急诊手术室 5 间：ER-01 ~ ER-05，1楼
 * - 门诊手术室 10 间：OP-01 ~ OP-10，2楼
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

  // 急诊手术室 5 间 (ER-01 ~ ER-05)
  for (let i = 1; i <= 5; i++) {
    const numStr = String(i).padStart(2, '0');
    const baseEquipment = ['麻醉机', '监护仪', '手术床', '无影灯', '电刀', '吸引器', '除颤仪', '呼吸机', '急救车'];
    // 前2间配备更全的高级急救设备
    const extra = i <= 2
      ? ['自体血回输机', '血气分析仪', '加温毯']
      : i <= 4 ? ['血气分析仪'] : [];
    rooms.push({
      id: `or-emergency-${numStr}`,
      code: `ER-${numStr}`,
      name: `急诊${i}号手术室`,
      level: '万级',
      type: '急诊手术室',
      status: '空闲' as const,
      equipment: [...baseEquipment, ...extra],
      floor: '1楼',
      remark: i === 1 ? '急诊综合手术室，配备最完善急救设备' : `急诊手术室 ${i}号，24小时急诊手术专用`,
    });
  }

  // 门诊手术室 10 间 (OP-01 ~ OP-10)
  for (let i = 1; i <= 10; i++) {
    const numStr = String(i).padStart(2, '0');
    // 前5间为小手术室（基础设备），后5间有条件做门诊中大型手术
    const baseEquipment = ['麻醉机', '监护仪', '手术床', '无影灯', '电刀', '吸引器'];
    const extra = i <= 5 ? [] : ['腹腔镜', '高频电刀'];
    rooms.push({
      id: `or-outpatient-${numStr}`,
      code: `OP-${numStr}`,
      name: `门诊${i}号手术室`,
      level: '万级',
      type: '门诊手术室',
      status: '空闲' as const,
      equipment: [...baseEquipment, ...extra],
      floor: '2楼',
      remark: i <= 5 ? '门诊小手术专用' : '门诊中大型手术专用',
    });
  }

  return rooms;
}

export const INITIAL_ROOMS: OperationRoom[] = generateInitialRooms();

/**
 * 获取所有手术间的下拉选项列表，用于各页面 Select 组件。
 * 返回 [{ value: code, label: `${code} ${name}`, room: OperationRoom }]
 */
export function getRoomSelectOptions(rooms?: OperationRoom[]): Array<{ value: string; label: string; code: string; name: string; type: string }> {
  const source = rooms ?? INITIAL_ROOMS;
  return source.map((r) => ({
    value: r.code,
    label: `${r.code} ${r.name}（${r.type}）`,
    code: r.code,
    name: r.name,
    type: r.type,
  }));
}

/**
 * 按类型分组获取手术间数量统计
 */
export function getRoomStats(rooms: OperationRoom[]): Record<string, number> {
  const stats: Record<string, number> = {};
  for (const r of rooms) {
    stats[r.type] = (stats[r.type] || 0) + 1;
  }
  return stats;
}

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
