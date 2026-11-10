/**
 * 药房共享数据层
 * 统一管理处方数据和库存数据，打通 HIS 门诊 → 药房各模块的数据同步
 *
 * 数据流：
 *   医生开药 → 共享处方(pending) → 处方审核 → 门诊药房调配 → 发药核对 → 扣减库存
 */

import type { HisOrder } from '@shared/api.interface';

// ==================== localStorage Keys ====================

export const PHARMACY_PRESCRIPTIONS_KEY = 'pharmacy_prescriptions';
export const PHARMACY_INVENTORY_KEY = 'pharmacy_inventory';

// ==================== 类型定义 ====================

export interface PharmacyDrugItem {
  id: string;
  drugName: string;
  spec: string;
  dosage?: string;
  usage?: string;
  quantity: number;
  unit: string;
  price?: number;
  days?: number;
}

/**
 * 处方状态（统一英文枚举，各页面展示时转中文）
 * pending       待审核（刚开的处方）
 * reviewing     审核中
 * approved      审核通过（待调配）
 * rejected      已驳回
 * returned_edit 退回修改
 * picking       调配中
 * dispensed     已发药
 * returned      已退药
 */
export type PharmacyOrderStatus =
  | 'pending'
  | 'reviewing'
  | 'approved'
  | 'rejected'
  | 'returned_edit'
  | 'picking'
  | 'dispensed'
  | 'returned';

export interface PharmacyOrder {
  id: string;
  prescriptionNo: string;
  patient: string;
  patientNo?: string;
  patientId?: string;
  dept: string;
  doctor: string;
  doctorId?: string;
  /** 药品描述字符串，用于列表快速展示 */
  drugs: string;
  /** 药品明细数组 */
  drugItems: PharmacyDrugItem[];
  /** 药品总数量（合计） */
  qty: number;
  /** 总金额 */
  amount: number;
  status: PharmacyOrderStatus;
  /** 门诊 / 住院 */
  type: 'outpatient' | 'inpatient';
  /** 发药窗口号（数字） */
  window: number;
  /** 诊断 */
  diagnosis?: string;
  /** 过敏史 */
  allergy?: string;
  /** 用药提示 */
  tips?: string[];
  /** 审核意见 */
  reviewNote?: string;
  reviewerName?: string;
  reviewedAt?: string;
  /** 发药药师 */
  pharmacistName?: string;
  dispensedAt?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  drugKey: string;
  drugName: string;
  specLabel: string;
  manufacturer: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  lowStockThreshold: number;
  batchNo?: string;
  expiryDate?: string;
  category?: string;
}

// ==================== 状态 ↔ 中文标签 ====================

export const STATUS_LABELS: Record<PharmacyOrderStatus, string> = {
  pending: '待审核',
  reviewing: '审核中',
  approved: '已通过',
  rejected: '已驳回',
  returned_edit: '退回修改',
  picking: '调配中',
  dispensed: '已发药',
  returned: '已退药',
};

export const STATUS_COLORS: Record<PharmacyOrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-600',
  reviewing: 'bg-blue-100 text-blue-600',
  approved: 'bg-emerald-100 text-emerald-600',
  rejected: 'bg-red-100 text-red-600',
  returned_edit: 'bg-orange-100 text-orange-600',
  picking: 'bg-blue-100 text-blue-700',
  dispensed: 'bg-emerald-100 text-emerald-700',
  returned: 'bg-red-100 text-red-700',
};

// ==================== 初始处方种子数据 ====================

const SEED_PRESCRIPTIONS: Omit<PharmacyOrder, 'id' | 'prescriptionNo' | 'createdAt'>[] = [
  {
    patient: '张伟', patientNo: 'P202611001', dept: '心内科', doctor: '李医生', doctorId: 'doc_li',
    drugs: '阿莫西林胶囊 0.25g*24粒 1盒 / 布洛芬缓释胶囊 0.3g*20粒 1盒',
    drugItems: [
      { id: 'd1', drugName: '阿莫西林胶囊', spec: '0.25g*24粒', dosage: '0.5g/次', usage: '口服 tid', quantity: 1, unit: '盒', price: 18.5, days: 6 },
      { id: 'd2', drugName: '布洛芬缓释胶囊', spec: '0.3g*20粒', dosage: '0.3g/次', usage: '口服 q12h', quantity: 1, unit: '盒', price: 22.0, days: 10 },
    ],
    qty: 2, amount: 40.5, status: 'pending', type: 'outpatient', window: 1,
    diagnosis: '上呼吸道感染 发热', allergy: '青霉素过敏',
    tips: ['患者有青霉素过敏史，阿莫西林为青霉素类药物，需谨慎使用', '布洛芬可能影响肾功能，患者肾功能正常可使用'],
  },
  {
    patient: '王芳', patientNo: 'P202611002', dept: '呼吸内科', doctor: '赵医生', doctorId: 'doc_zhao',
    drugs: '头孢呋辛酯片 0.25g*12片 2盒 / 氨溴索口服溶液 100ml 2瓶',
    drugItems: [
      { id: 'd1', drugName: '头孢呋辛酯片', spec: '0.25g*12片', dosage: '0.25g/次', usage: '口服 bid', quantity: 2, unit: '盒', price: 45.0, days: 12 },
      { id: 'd2', drugName: '氨溴索口服溶液', spec: '100ml:0.6g', dosage: '10ml/次', usage: '口服 tid', quantity: 2, unit: '瓶', price: 35.0, days: 10 },
    ],
    qty: 4, amount: 160.0, status: 'pending', type: 'outpatient', window: 2,
    diagnosis: '急性支气管炎', allergy: '',
    tips: ['头孢呋辛与氨溴索联用无明确相互作用'],
  },
  {
    patient: '刘洋', patientNo: 'P202611003', dept: '内分泌科', doctor: '孙医生', doctorId: 'doc_sun',
    drugs: '二甲双胍片 0.5g*20片 3盒',
    drugItems: [
      { id: 'd1', drugName: '二甲双胍片', spec: '0.5g*20片', dosage: '0.5g/次', usage: '口服 tid', quantity: 3, unit: '盒', price: 32.0, days: 20 },
    ],
    qty: 3, amount: 96.0, status: 'approved', type: 'outpatient', window: 1,
    diagnosis: '2型糖尿病', allergy: '',
    reviewerName: '张药师', reviewedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    patient: '陈明', patientNo: 'P202611004', dept: '心血管内科', doctor: '周医生', doctorId: 'doc_zhou',
    drugs: '氨氯地平片 5mg*7片 4盒 / 阿司匹林肠溶片 100mg*30片 2盒 / 辛伐他汀片 20mg*10片 3盒',
    drugItems: [
      { id: 'd1', drugName: '氨氯地平片', spec: '5mg*7片', dosage: '5mg/次', usage: '口服 qd', quantity: 4, unit: '盒', price: 42.0, days: 28 },
      { id: 'd2', drugName: '阿司匹林肠溶片', spec: '100mg*30片', dosage: '100mg/次', usage: '口服 qd', quantity: 2, unit: '盒', price: 15.8, days: 60 },
      { id: 'd3', drugName: '辛伐他汀片', spec: '20mg*10片', dosage: '20mg/次', usage: '口服 qn', quantity: 3, unit: '盒', price: 48.0, days: 30 },
    ],
    qty: 9, amount: 343.6, status: 'pending', type: 'inpatient', window: 3,
    diagnosis: '高血压2级 冠心病 高脂血症', allergy: '',
    tips: ['三种药物联用需注意监测血压和肝功能', '阿司匹林建议与食物同服减少胃肠道刺激'],
  },
  {
    patient: '赵丽', patientNo: 'P202611005', dept: '消化内科', doctor: '吴医生', doctorId: 'doc_wu',
    drugs: '奥美拉唑肠溶胶囊 20mg*14粒 2盒 / 蒙脱石散 3g*10袋 1盒',
    drugItems: [
      { id: 'd1', drugName: '奥美拉唑肠溶胶囊', spec: '20mg*14粒', dosage: '20mg/次', usage: '口服 qd', quantity: 2, unit: '盒', price: 38.0, days: 28 },
      { id: 'd2', drugName: '蒙脱石散', spec: '3g*10袋', dosage: '3g/次', usage: '口服 tid', quantity: 1, unit: '盒', price: 25.0, days: 3 },
    ],
    qty: 3, amount: 101.0, status: 'rejected', type: 'outpatient', window: 2,
    diagnosis: '急性胃肠炎', allergy: '',
    reviewNote: '蒙脱石散与奥美拉唑建议间隔2小时服用，已退回医生修改', reviewerName: '李药师',
    reviewedAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    patient: '孙强', patientNo: 'P202611006', dept: '皮肤科', doctor: '郑医生', doctorId: 'doc_zheng',
    drugs: '氯雷他定片 10mg*6片 2盒',
    drugItems: [
      { id: 'd1', drugName: '氯雷他定片', spec: '10mg*6片', dosage: '10mg/次', usage: '口服 qd', quantity: 2, unit: '盒', price: 28.0, days: 12 },
    ],
    qty: 2, amount: 56.0, status: 'pending', type: 'outpatient', window: 1,
    diagnosis: '荨麻疹', allergy: '',
  },
  {
    patient: '周美玲', patientNo: 'P202611007', dept: '肾内科', doctor: '钱医生', doctorId: 'doc_qian',
    drugs: '左氧氟沙星片 0.5g*5片 1盒',
    drugItems: [
      { id: 'd1', drugName: '左氧氟沙星片', spec: '0.5g*5片', dosage: '0.5g/次', usage: '口服 qd', quantity: 1, unit: '盒', price: 58.0, days: 5 },
    ],
    qty: 1, amount: 58.0, status: 'returned_edit', type: 'inpatient', window: 3,
    diagnosis: '尿路感染', allergy: '',
    reviewNote: '患者肾功能不全（肌酐清除率<50ml/min），左氧氟沙星需调整剂量。建议减量或换用其他抗生素。',
    reviewerName: '王药师', reviewedAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    patient: '吴建军', patientNo: 'P202611008', dept: '神经内科', doctor: '冯医生', doctorId: 'doc_feng',
    drugs: '硝苯地平控释片 30mg*7片 4盒',
    drugItems: [
      { id: 'd1', drugName: '硝苯地平控释片', spec: '30mg*7片', dosage: '30mg/次', usage: '口服 qd', quantity: 4, unit: '盒', price: 36.0, days: 28 },
    ],
    qty: 4, amount: 144.0, status: 'reviewing', type: 'outpatient', window: 2,
    diagnosis: '高血压3级', allergy: '',
  },
];

function buildSeedPrescriptions(): PharmacyOrder[] {
  const now = new Date();
  return SEED_PRESCRIPTIONS.map((seed, i) => ({
    id: `SEED${i + 1}`,
    prescriptionNo: `CF202611${String(i + 1).padStart(4, '0')}`,
    createdAt: new Date(now.getTime() - i * 1800000).toISOString(),
    ...seed,
  }));
}

// ==================== 初始库存种子数据 ====================

const SEED_INVENTORY: Omit<InventoryItem, 'id'>[] = [
  { drugKey: 'DRG001', drugName: '阿莫西林胶囊', specLabel: '0.25g*24粒', manufacturer: '华北制药', quantity: 500, unit: '盒', unitPrice: 18.5, lowStockThreshold: 50, category: '抗生素' },
  { drugKey: 'DRG002', drugName: '布洛芬缓释胶囊', specLabel: '0.3g*20粒', manufacturer: '中美史克', quantity: 320, unit: '盒', unitPrice: 22.0, lowStockThreshold: 40, category: '解热镇痛' },
  { drugKey: 'DRG003', drugName: '维生素C片', specLabel: '100mg*100片', manufacturer: '东北制药', quantity: 800, unit: '瓶', unitPrice: 8.5, lowStockThreshold: 100, category: '维生素' },
  { drugKey: 'DRG004', drugName: '头孢呋辛酯片', specLabel: '0.25g*12片', manufacturer: '葛兰素史克', quantity: 200, unit: '盒', unitPrice: 45.0, lowStockThreshold: 30, category: '抗生素' },
  { drugKey: 'DRG005', drugName: '奥美拉唑肠溶胶囊', specLabel: '20mg*14粒', manufacturer: '阿斯利康', quantity: 260, unit: '盒', unitPrice: 38.0, lowStockThreshold: 30, category: '消化系统' },
  { drugKey: 'DRG006', drugName: '氯雷他定片', specLabel: '10mg*6片', manufacturer: '拜耳医药', quantity: 180, unit: '盒', unitPrice: 28.0, lowStockThreshold: 25, category: '抗过敏' },
  { drugKey: 'DRG007', drugName: '二甲双胍片', specLabel: '0.5g*20片', manufacturer: '中美上海施贵宝', quantity: 240, unit: '盒', unitPrice: 32.0, lowStockThreshold: 30, category: '降糖药' },
  { drugKey: 'DRG008', drugName: '氨氯地平片', specLabel: '5mg*7片', manufacturer: '辉瑞制药', quantity: 150, unit: '盒', unitPrice: 42.0, lowStockThreshold: 20, category: '心血管' },
  { drugKey: 'DRG009', drugName: '阿司匹林肠溶片', specLabel: '100mg*30片', manufacturer: '拜耳医药', quantity: 360, unit: '盒', unitPrice: 15.8, lowStockThreshold: 50, category: '心血管' },
  { drugKey: 'DRG010', drugName: '蒙脱石散', specLabel: '3g*10袋', manufacturer: '博福-益普生', quantity: 400, unit: '盒', unitPrice: 25.0, lowStockThreshold: 40, category: '消化系统' },
  { drugKey: 'DRG011', drugName: '左氧氟沙星片', specLabel: '0.5g*5片', manufacturer: '第一三共', quantity: 180, unit: '盒', unitPrice: 58.0, lowStockThreshold: 25, category: '抗生素' },
  { drugKey: 'DRG012', drugName: '氨溴索口服溶液', specLabel: '100ml:0.6g', manufacturer: '勃林格殷格翰', quantity: 220, unit: '瓶', unitPrice: 35.0, lowStockThreshold: 30, category: '呼吸系统' },
  { drugKey: 'DRG013', drugName: '复方甘草片', specLabel: '100片', manufacturer: '广州白云山', quantity: 500, unit: '瓶', unitPrice: 12.0, lowStockThreshold: 60, category: '呼吸系统' },
  { drugKey: 'DRG014', drugName: '硝苯地平控释片', specLabel: '30mg*7片', manufacturer: '拜耳医药', quantity: 160, unit: '盒', unitPrice: 36.0, lowStockThreshold: 20, category: '心血管' },
  { drugKey: 'DRG015', drugName: '辛伐他汀片', specLabel: '20mg*10片', manufacturer: '默沙东', quantity: 200, unit: '盒', unitPrice: 48.0, lowStockThreshold: 25, category: '心血管' },
];

// ==================== 底层读写 ====================

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    // 触发自定义事件，通知同页面其他组件
    window.dispatchEvent(new CustomEvent('pharmacy-data-change', { detail: { key } }));
  } catch {
    // ignore quota errors
  }
}

function genId(prefix: string): string {
  return prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

// ==================== 处方相关方法 ====================

/** 获取所有处方 */
export function getPrescriptions(): PharmacyOrder[] {
  const items = readLS<PharmacyOrder[]>(PHARMACY_PRESCRIPTIONS_KEY, []);
  if (items.length === 0) {
    // 首次加载，初始化种子数据
    const seeded = buildSeedPrescriptions();
    writeLS(PHARMACY_PRESCRIPTIONS_KEY, seeded);
    return seeded;
  }
  return items;
}

/** 保存全量处方（谨慎使用，优先用增量方法） */
export function savePrescriptions(orders: PharmacyOrder[]): void {
  writeLS(PHARMACY_PRESCRIPTIONS_KEY, orders);
}

/**
 * 新增处方
 * 自动生成 id、prescriptionNo、createdAt，默认 status='pending'
 */
export function addPrescription(
  order: Omit<PharmacyOrder, 'id' | 'prescriptionNo' | 'status' | 'createdAt' | 'window'> & {
    status?: PharmacyOrderStatus;
    window?: number;
  },
): PharmacyOrder {
  const id = genId('RX');
  const prescriptionNo = 'CF' + Date.now().toString().slice(-10);
  const windowNo = order.window ?? Math.floor(Math.random() * 3) + 1;

  const newOrder: PharmacyOrder = {
    id,
    prescriptionNo,
    status: 'pending',
    createdAt: new Date().toISOString(),
    window: windowNo,
    ...order,
  };

  const all = getPrescriptions();
  all.unshift(newOrder);
  savePrescriptions(all);
  return newOrder;
}

/** 更新处方状态 */
export function updatePrescriptionStatus(
  id: string,
  status: PharmacyOrderStatus,
  extra?: Partial<PharmacyOrder>,
): PharmacyOrder | null {
  const all = getPrescriptions();
  const idx = all.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], status, ...extra };
  savePrescriptions(all);
  return all[idx];
}

/** 按状态过滤处方 */
export function getPrescriptionsByStatus(status: PharmacyOrderStatus | PharmacyOrderStatus[]): PharmacyOrder[] {
  const all = getPrescriptions();
  const target = Array.isArray(status) ? status : [status];
  return all.filter((o) => target.includes(o.status));
}

// ==================== 库存相关方法 ====================

/** 获取库存列表 */
export function getInventory(): InventoryItem[] {
  const items = readLS<InventoryItem[]>(PHARMACY_INVENTORY_KEY, []);
  if (items.length === 0) {
    // 首次加载，初始化种子数据
    const seeded: InventoryItem[] = SEED_INVENTORY.map((s) => ({
      ...s,
      id: genId('INV'),
    }));
    writeLS(PHARMACY_INVENTORY_KEY, seeded);
    return seeded;
  }
  return items;
}

/** 保存全量库存 */
export function saveInventory(items: InventoryItem[]): void {
  writeLS(PHARMACY_INVENTORY_KEY, items);
}

/**
 * 增减库存数量
 * @param drugKey 药品编码
 * @param delta 增量（正数=增加，负数=减少）
 * @returns 更新后的库存项，找不到返回 null
 */
export function updateInventoryQty(drugKey: string, delta: number): InventoryItem | null {
  const all = getInventory();
  const idx = all.findIndex((item) => item.drugKey === drugKey);
  if (idx === -1) return null;
  const newQty = Math.max(0, all[idx].quantity + delta);
  all[idx] = { ...all[idx], quantity: newQty };
  saveInventory(all);
  return all[idx];
}

/** 按 drugKey 查找库存项 */
export function findInventoryItem(drugKey: string): InventoryItem | undefined {
  return getInventory().find((item) => item.drugKey === drugKey);
}

/** 按药品名称查找库存项（包含匹配，取第一个） */
export function findInventoryItemByName(drugName: string): InventoryItem | undefined {
  const name = drugName.trim().toLowerCase();
  const all = getInventory();
  // 先精确匹配
  const exact = all.find((item) => item.drugName.toLowerCase() === name);
  if (exact) return exact;
  // 再前缀/包含匹配
  return all.find(
    (item) =>
      item.drugName.toLowerCase().includes(name) ||
      name.includes(item.drugName.toLowerCase()),
  );
}

// ==================== HIS 医嘱 → 药房处方 转换 ====================

/**
 * 从 HIS 药品医嘱生成药房处方
 * 支持将单条或多条 HisOrder 合并为一张处方
 */
export function createPrescriptionFromHisOrders(params: {
  orders: HisOrder[];
  patient: string;
  patientNo?: string;
  patientId?: string;
  dept: string;
  doctor: string;
  diagnosis?: string;
  allergy?: string;
  type: 'outpatient' | 'inpatient';
}): PharmacyOrder {
  const { orders, patient, patientNo, patientId, dept, doctor, diagnosis, allergy, type } = params;

  const drugItems: PharmacyDrugItem[] = orders.map((order) => {
    // 从 content 中解析药名和规格："阿莫西林 0.25g*24粒"
    const parts = order.content?.split(' ') || [];
    const drugName = parts[0] || order.content || '未知药品';
    const spec = parts.slice(1).join(' ') || '';
    return {
      id: genId('D'),
      drugName,
      spec,
      dosage: order.dosage || undefined,
      usage: order.route ? `${order.route}${order.frequency ? ` ${order.frequency}` : ''}` : undefined,
      quantity: 1, // HIS 单条医嘱默认 1 单位
      unit: '盒',
      price: order.price || 0,
      days: order.frequency ? undefined : undefined,
    };
  });

  const drugs = drugItems.map((d) => `${d.drugName} ${d.spec} ×${d.quantity}`).join('；');
  const qty = drugItems.reduce((sum: number, d) => sum + d.quantity, 0);
  const amount = drugItems.reduce((sum: number, d) => sum + (d.price || 0) * d.quantity, 0);

  return addPrescription({
    patient,
    patientNo,
    patientId,
    dept,
    doctor,
    drugs,
    drugItems,
    qty,
    amount,
    type,
    diagnosis,
    allergy,
    tips: [],
  });
}

// ==================== 数据变化订阅 ====================

type Unsubscribe = () => void;

/**
 * 订阅处方数据变化
 * 当任何地方修改了处方数据时触发回调
 */
export function subscribePrescriptions(callback: (orders: PharmacyOrder[]) => void): Unsubscribe {
  const handler = (e: Event) => {
    const evt = e as CustomEvent<{ key: string }>;
    if (evt.detail?.key === PHARMACY_PRESCRIPTIONS_KEY) {
      callback(getPrescriptions());
    }
  };
  window.addEventListener('pharmacy-data-change', handler);
  return () => window.removeEventListener('pharmacy-data-change', handler);
}

/**
 * 订阅库存数据变化
 */
export function subscribeInventory(callback: (items: InventoryItem[]) => void): Unsubscribe {
  const handler = (e: Event) => {
    const evt = e as CustomEvent<{ key: string }>;
    if (evt.detail?.key === PHARMACY_INVENTORY_KEY) {
      callback(getInventory());
    }
  };
  window.addEventListener('pharmacy-data-change', handler);
  return () => window.removeEventListener('pharmacy-data-change', handler);
}
