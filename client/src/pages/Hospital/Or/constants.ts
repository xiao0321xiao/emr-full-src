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

// ===================== 手术麻醉耗材初始化数据 =====================

export interface InitialConsumable {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  stock: number;
  safety: number;
  price: number;
  category: string;
}

/**
 * 生成手术麻醉常用耗材初始数据（35种）
 * 每种初始库存 10000 件，安全库存 500
 */
export function generateInitialConsumables(): InitialConsumable[] {
  const list: Array<Omit<InitialConsumable, 'id' | 'code'>> = [
    // ===== 缝合线类（6种）=====
    { name: '可吸收缝线 Vicryl', spec: '3-0 圆针', unit: '包', stock: 10000, safety: 500, price: 85, category: '缝合线类' },
    { name: '可吸收缝线 Vicryl', spec: '4-0 角针', unit: '包', stock: 10000, safety: 500, price: 92, category: '缝合线类' },
    { name: '丝线（慕丝）', spec: '7# 10团/盒', unit: '盒', stock: 10000, safety: 800, price: 45, category: '缝合线类' },
    { name: '丝线（慕丝）', spec: '4# 10团/盒', unit: '盒', stock: 10000, safety: 800, price: 42, category: '缝合线类' },
    { name: '尼龙线 Prolene', spec: '5-0 角针', unit: '包', stock: 10000, safety: 300, price: 128, category: '缝合线类' },
    { name: '聚丙烯缝合线', spec: '6-0 圆针', unit: '包', stock: 10000, safety: 200, price: 156, category: '缝合线类' },

    // ===== 注射器/输液器类（5种）=====
    { name: '一次性注射器', spec: '5ml 100支/盒', unit: '盒', stock: 10000, safety: 1000, price: 28, category: '注射器/输液器类' },
    { name: '一次性注射器', spec: '20ml 50支/盒', unit: '盒', stock: 10000, safety: 600, price: 35, category: '注射器/输液器类' },
    { name: '一次性输液器', spec: '带针 0.7mm 25支/包', unit: '包', stock: 10000, safety: 800, price: 42, category: '注射器/输液器类' },
    { name: '静脉留置针', spec: '20G 50支/盒', unit: '盒', stock: 10000, safety: 600, price: 168, category: '注射器/输液器类' },
    { name: '动脉留置针', spec: '22G 20支/盒', unit: '盒', stock: 10000, safety: 200, price: 245, category: '注射器/输液器类' },

    // ===== 手套/口罩/手术衣类（5种）=====
    { name: '无菌手术手套', spec: '7.5# 50副/盒', unit: '盒', stock: 10000, safety: 1000, price: 120, category: '防护用品类' },
    { name: '无菌手术手套', spec: '7# 50副/盒', unit: '盒', stock: 10000, safety: 1000, price: 118, category: '防护用品类' },
    { name: '一次性手术衣', spec: '无菌加强型 30件/箱', unit: '箱', stock: 10000, safety: 500, price: 480, category: '防护用品类' },
    { name: '医用外科口罩', spec: '无菌 50只/盒', unit: '盒', stock: 10000, safety: 2000, price: 35, category: '防护用品类' },
    { name: '无菌防护面屏', spec: '头戴式 20个/盒', unit: '盒', stock: 10000, safety: 300, price: 85, category: '防护用品类' },

    // ===== 纱布/棉球/敷料类（5种）=====
    { name: '无菌纱布块', spec: '8cm×10cm 200块/包', unit: '包', stock: 10000, safety: 1500, price: 56, category: '敷料类' },
    { name: '脱脂棉球', spec: '500g/包', unit: '包', stock: 10000, safety: 800, price: 28, category: '敷料类' },
    { name: '无菌手术巾', spec: '40cm×60cm 50条/包', unit: '包', stock: 10000, safety: 800, price: 95, category: '敷料类' },
    { name: '透明伤口敷料', spec: '10cm×12cm 50片/盒', unit: '盒', stock: 10000, safety: 400, price: 165, category: '敷料类' },
    { name: '医用棉垫', spec: '20cm×30cm 100片/包', unit: '包', stock: 10000, safety: 500, price: 72, category: '敷料类' },

    // ===== 麻醉耗材类（6种）=====
    { name: '一次性气管导管', spec: '7.5# 10支/盒', unit: '盒', stock: 10000, safety: 300, price: 320, category: '麻醉耗材类' },
    { name: '一次性气管导管', spec: '7.0# 10支/盒', unit: '盒', stock: 10000, safety: 300, price: 320, category: '麻醉耗材类' },
    { name: '麻醉呼吸回路', spec: '成人型 20套/箱', unit: '箱', stock: 10000, safety: 200, price: 560, category: '麻醉耗材类' },
    { name: '人工鼻（湿热交换器）', spec: '成人型 50个/盒', unit: '盒', stock: 10000, safety: 400, price: 180, category: '麻醉耗材类' },
    { name: '麻醉面罩', spec: '成人中号 20个/包', unit: '包', stock: 10000, safety: 300, price: 95, category: '麻醉耗材类' },
    { name: '呼吸囊（储气囊）', spec: '1L 乳胶', unit: '个', stock: 10000, safety: 100, price: 48, category: '麻醉耗材类' },

    // ===== 手术器械类耗材（5种）=====
    { name: '一次性电刀笔', spec: '普通型 30支/盒', unit: '盒', stock: 10000, safety: 400, price: 240, category: '手术器械耗材类' },
    { name: '腹腔镜穿刺鞘', spec: '10mm 10支/盒', unit: '盒', stock: 10000, safety: 150, price: 680, category: '手术器械耗材类' },
    { name: '吸引器头', spec: '不锈钢 10支/包', unit: '包', stock: 10000, safety: 500, price: 65, category: '手术器械耗材类' },
    { name: '手术刀片', spec: '11# 100片/盒', unit: '盒', stock: 10000, safety: 1000, price: 45, category: '手术器械耗材类' },
    { name: '超声刀头', spec: 'HAR36 1把/盒', unit: '盒', stock: 10000, safety: 50, price: 3800, category: '手术器械耗材类' },

    // ===== 其他常用耗材（3种）=====
    { name: '引流管', spec: '28# 25根/包', unit: '包', stock: 10000, safety: 300, price: 120, category: '其他耗材' },
    { name: '中心静脉导管套件', spec: '双腔 7Fr 5套/盒', unit: '盒', stock: 10000, safety: 100, price: 420, category: '其他耗材' },
    { name: '加温毯', spec: '一次性 10条/箱', unit: '箱', stock: 10000, safety: 150, price: 580, category: '其他耗材' },
  ];

  return list.map((item, index) => ({
    ...item,
    id: `init-c-${index + 1}`,
    code: `HC-${String(index + 1).padStart(3, '0')}`,
  }));
}

export const INITIAL_CONSUMABLES: InitialConsumable[] = generateInitialConsumables();
