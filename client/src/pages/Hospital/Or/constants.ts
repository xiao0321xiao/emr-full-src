export interface OperationRoom {
  id: string;
  code: string;
  name: string;
  level: string;
  type: string;
  status: '空闲' | '使用中' | '清洁中' | '维护中';
  equipment: string[];
  remark: string;
}

export const INITIAL_ROOMS: OperationRoom[] = [
  { id: 'or-01', code: 'OR-01', name: '1号手术间', level: '百级', type: '洁净手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', '腹腔镜', '手术床', '无影灯'], remark: '' },
  { id: 'or-02', code: 'OR-02', name: '2号手术间', level: '百级', type: '洁净手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', '手术床', '无影灯', '电刀'], remark: '' },
  { id: 'or-03', code: 'OR-03', name: '3号手术间', level: '千级', type: '洁净手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', '手术床', '无影灯'], remark: '' },
  { id: 'or-04', code: 'OR-04', name: '4号手术间', level: '千级', type: '洁净手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', '手术床', '无影灯', '吸引器'], remark: '' },
  { id: 'or-05', code: 'OR-05', name: '5号手术间', level: '万级', type: '洁净手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', '手术床', '无影灯'], remark: '' },
  { id: 'or-06', code: 'OR-06', name: '6号手术间', level: '万级', type: '介入手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', 'C臂机', '手术床', '无影灯'], remark: '' },
  { id: 'or-07', code: 'OR-07', name: '7号手术间', level: '十万级', type: '门诊手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', '手术床', '无影灯'], remark: '' },
  { id: 'or-08', code: 'OR-08', name: '8号手术间', level: '万级', type: '感染手术室', status: '空闲', equipment: ['手术刀', '麻醉机', '监护仪', '手术床', '无影灯', '吸引器'], remark: '' },
];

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
