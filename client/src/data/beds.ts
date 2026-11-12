// 床位数据（mock）
// 用于床位选择、床位分配等场景
// 命名规则：科室 → 科室全名 + 中文数字 + 病区（如精神科 → 精神科一病区、精神科二病区...）
// 每病区 100 张床位（001床-100床）

export type BedStatus = 'empty' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
export type BedType = 'general' | 'icu' | 'vip' | 'isolation' | 'single' | 'double';

export interface BedItem {
  id: string;
  bedNo: string;         // 床号（001-100）
  department: string;    // 科室（如 精神科）
  ward: string;          // 病区（如 精神科一病区）
  roomNo: string;        // 房间号
  bedType: BedType;      // 床位类型
  status: BedStatus;     // 床位状态
  price: number;         // 床位日费（元）
  patientName?: string;  // 占用患者姓名（occupied 状态）
  reservedAt?: string;   // 预约时间（reserved 状态）
}

// 住院科室 → 该病区数量映射
// 科室名必须与 EXTRA_DEPARTMENTS（departments-extra.ts）51个科室严格一致
// 住院科室 → 该病区数量映射
// 临床住院科室统一 5 个病区，每病区 100 张床位
// 门诊/医技/辅助科室不设住院病区（wards: 0）
const INPATIENT_DEPARTMENTS: { name: string; wards: number }[] = [
  // ===== 精神心理科系（临床住院科室，每科5病区）=====
  { name: '精神科', wards: 5 },
  { name: '精神心理科', wards: 5 },
  { name: '临床心理科', wards: 5 },
  { name: '心身医学科', wards: 5 },
  { name: '心理科', wards: 5 },
  { name: '老年精神科', wards: 5 },
  { name: '儿童精神科', wards: 5 },
  { name: '成瘾医学科', wards: 5 },
  { name: '精神卫生中心', wards: 5 },
  { name: '睡眠医学科', wards: 5 },
  { name: '精神康复科', wards: 5 },
  // 非住院/治疗室类（0病区）
  { name: '精神药理学', wards: 0 },
  { name: '心理治疗', wards: 0 },
  { name: 'MECT治疗室', wards: 0 },
  { name: 'rTMS治疗室', wards: 0 },
  // ===== 内科系统（临床住院科室，每科5病区）=====
  { name: '神经内科', wards: 5 },
  { name: '心内科', wards: 5 },
  { name: '呼吸内科', wards: 5 },
  { name: '消化内科', wards: 5 },
  { name: '肾内科', wards: 5 },
  { name: '内分泌科', wards: 5 },
  { name: '血液内科', wards: 5 },
  { name: '感染科', wards: 5 },
  { name: '风湿免疫科', wards: 5 },
  { name: '全科医学科', wards: 5 },
  { name: '老年病科', wards: 5 },
  { name: '老年医学科', wards: 5 },
  { name: '变态反应科', wards: 5 },
  { name: '骨质疏松科', wards: 5 },
  { name: '热带病科', wards: 5 },
  { name: '肝病科', wards: 5 },
  { name: '脑血管病科', wards: 5 },
  { name: '安宁疗护科', wards: 5 },
  // ===== 外科系统（临床住院科室，每科5病区）=====
  { name: '普通外科', wards: 5 },
  { name: '普外科', wards: 5 },
  { name: '骨科', wards: 5 },
  { name: '神经外科', wards: 5 },
  { name: '心胸外科', wards: 5 },
  { name: '胸外科', wards: 5 },
  { name: '泌尿外科', wards: 5 },
  { name: '肿瘤科', wards: 5 },
  { name: '肛肠科', wards: 5 },
  { name: '肛肠外科', wards: 5 },
  { name: '心脏外科', wards: 5 },
  { name: '肝胆外科', wards: 5 },
  { name: '胃肠外科', wards: 5 },
  { name: '乳腺外科', wards: 5 },
  { name: '血管外科', wards: 5 },
  { name: '烧伤整形科', wards: 5 },
  { name: '整形外科', wards: 5 },
  { name: '疼痛科', wards: 5 },
  { name: '减重代谢外科', wards: 5 },
  { name: '甲状腺外科', wards: 5 },
  { name: '结直肠外科', wards: 5 },
  { name: '脊柱外科', wards: 5 },
  { name: '关节外科', wards: 5 },
  { name: '运动医学科', wards: 5 },
  { name: '手足外科', wards: 5 },
  { name: '创面修复科', wards: 5 },
  { name: '神经介入科', wards: 5 },
  { name: '足踝外科', wards: 5 },
  { name: '创伤骨科', wards: 5 },
  { name: '手外科', wards: 5 },
  { name: '器官移植科', wards: 5 },
  { name: '功能神经外科', wards: 5 },
  // ===== 妇儿眼耳鼻喉皮肤口腔（临床住院科室，每科5病区）=====
  { name: '妇产科', wards: 5 },
  { name: '儿科', wards: 5 },
  { name: '眼科', wards: 5 },
  { name: '耳鼻喉科', wards: 5 },
  { name: '皮肤科', wards: 5 },
  { name: '口腔科', wards: 5 },
  { name: '男科', wards: 5 },
  { name: '围产医学科', wards: 5 },
  { name: '新生儿科', wards: 5 },
  { name: '妇科', wards: 5 },
  { name: '产科', wards: 5 },
  { name: '生殖医学科', wards: 5 },
  { name: '小儿外科', wards: 5 },
  { name: '优生优育科', wards: 5 },
  { name: '医疗美容科', wards: 5 },
  { name: '儿童保健科', wards: 5 },
  { name: '妇女保健科', wards: 5 },
  { name: '计划生育科', wards: 5 },
  { name: '产前诊断科', wards: 5 },
  { name: '小儿呼吸科', wards: 5 },
  { name: '小儿消化科', wards: 5 },
  { name: '小儿心血管科', wards: 5 },
  { name: '小儿神经科', wards: 5 },
  { name: '小儿血液科', wards: 5 },
  { name: '小儿肾病科', wards: 5 },
  { name: '儿童康复科', wards: 5 },
  // ===== 急诊重症康复中医（临床住院科室，每科5病区）=====
  { name: '急诊科', wards: 5 },
  { name: '重症医学科', wards: 5 },
  { name: 'ICU', wards: 1 },
  { name: '康复医学科', wards: 5 },
  { name: '中医科', wards: 5 },
  { name: '针灸推拿科', wards: 5 },
  { name: '中西医结合科', wards: 5 },
  { name: '临床营养科', wards: 5 },
  { name: '癫痫中心', wards: 5 },
  { name: '职业病科', wards: 5 },
  // 非住院（0病区）
  { name: '麻醉科', wards: 0 },
  { name: '临床药学科', wards: 0 },
  // ===== 医技科室（不设住院病区）=====
  { name: '药剂科', wards: 0 },
  { name: '检验科', wards: 0 },
  { name: '放射科', wards: 0 },
  { name: '影像科', wards: 0 },
  { name: '超声科', wards: 0 },
  { name: '心电图室', wards: 0 },
  { name: '病理科', wards: 0 },
  { name: '营养科', wards: 0 },
  { name: '核医学科', wards: 0 },
  { name: '介入放射科', wards: 0 },
  { name: '放疗科', wards: 0 },
  { name: '输血科', wards: 0 },
  { name: '高压氧科', wards: 0 },
  { name: '健康管理科', wards: 0 },
  { name: '功能检查科', wards: 0 },
  { name: '血透室', wards: 0 },
  { name: '内镜中心', wards: 0 },
  { name: 'CT室', wards: 0 },
  { name: 'MRI室', wards: 0 },
  { name: '肺功能室', wards: 0 },
  { name: '脑电图室', wards: 0 },
  { name: '肌电图室', wards: 0 },
  { name: '中药房', wards: 0 },
  { name: '西药房', wards: 0 },
  { name: '门诊药房', wards: 0 },
  { name: '住院药房', wards: 0 },
  { name: '静脉用药调配中心', wards: 0 },
  { name: '消毒供应中心', wards: 0 },
  { name: '手术室', wards: 0 },
  { name: '理疗科', wards: 0 },
  { name: '康复治疗科', wards: 0 },
  { name: '激光治疗室', wards: 0 },
  { name: '热疗室', wards: 0 },
  { name: '微生物检验室', wards: 0 },
  { name: '生化检验室', wards: 0 },
  { name: '免疫检验室', wards: 0 },
  { name: '分子诊断室', wards: 0 },
  { name: '骨密度检查室', wards: 0 },
  { name: '心导管室', wards: 0 },
  { name: '尿动力学检查室', wards: 0 },
  // ===== 行政/门诊/职能科室（0病区）=====
  { name: '门诊部', wards: 0 },
  { name: '特需门诊', wards: 0 },
  { name: '体检中心', wards: 0 },
  { name: '医务科', wards: 0 },
  { name: '护理部', wards: 0 },
  { name: '院感科', wards: 0 },
  { name: '遗传咨询门诊', wards: 0 },
  { name: '记忆门诊', wards: 0 },
  { name: '病案室', wards: 0 },
  { name: '伦理委员会办公室', wards: 0 },
  { name: '科研科', wards: 0 },
  { name: '教学科', wards: 0 },
  { name: '物价科', wards: 0 },
  { name: '工会', wards: 0 },
  { name: '团委', wards: 0 },
  { name: '院办', wards: 0 },
  { name: '党办', wards: 0 },
  { name: '质控科', wards: 0 },
  { name: '信息科', wards: 0 },
  { name: '人事科', wards: 0 },
  { name: '财务科', wards: 0 },
  { name: '医保科', wards: 0 },
  { name: '设备科', wards: 0 },
  { name: '后勤保障部', wards: 0 },
  { name: '保卫科', wards: 0 },
  { name: '科教科', wards: 0 },
  { name: '医患沟通办', wards: 0 },
  { name: '审计科', wards: 0 },
  { name: '采购中心', wards: 0 },
  // ===== 兼容旧别名 =====
  { name: '心血管内科', wards: 5 },
  { name: '呼吸科', wards: 5 },
  { name: '消化科', wards: 5 },
  { name: '肾脏内科', wards: 5 },
  { name: '肾病科', wards: 5 },
  { name: '内分泌与代谢科', wards: 5 },
  { name: '神经科', wards: 5 },
  { name: '神经病学', wards: 5 },
];

// 中文数字 1-99
const CN_NUMBERS = [
  '', '一', '二', '三', '四', '五', '六', '七', '八', '九',
  '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九',
  '二十', '二十一', '二十二', '二十三', '二十四', '二十五', '二十六', '二十七', '二十八', '二十九',
  '三十', '三十一', '三十二', '三十三', '三十四', '三十五', '三十六', '三十七', '三十八', '三十九',
  '四十', '四十一', '四十二', '四十三', '四十四', '四十五', '四十六', '四十七', '四十八', '四十九',
  '五十',
];

function numberToChinese(num: number): string {
  if (num > 0 && num < CN_NUMBERS.length) return CN_NUMBERS[num];
  return String(num);
}

// 每病区 100 张床位
const BEDS_PER_WARD = 100;
// 每间房 4 床（用于生成房间号）
const BEDS_PER_ROOM = 4;

function generateBeds(): BedItem[] {
  const beds: BedItem[] = [];
  let idCounter = 1;

  for (const dept of INPATIENT_DEPARTMENTS) {
    const isIcu = dept.name === 'ICU';
    for (let wardIdx = 1; wardIdx <= dept.wards; wardIdx++) {
      // ICU 不编号，其他用「科室全名+中文数字+病区」格式
      // 如 精神科 → 精神科一病区、精神科二病区
      let wardName: string;
      if (isIcu) {
        wardName = 'ICU';
      } else {
        wardName = `${dept.name}${numberToChinese(wardIdx)}病区`;
      }

      for (let bedNum = 1; bedNum <= BEDS_PER_WARD; bedNum++) {
        const bedNo = String(bedNum).padStart(3, '0');
        const roomNum = Math.ceil(bedNum / BEDS_PER_ROOM);
        const roomNo = String(roomNum).padStart(2, '0');
        const bedType: BedType = isIcu ? 'icu' : 'general';
        const price = isIcu ? 800 : 80;

        beds.push({
          id: `bed_${idCounter.toString().padStart(6, '0')}`,
          bedNo,
          department: dept.name,
          ward: wardName,
          roomNo,
          bedType,
          status: 'empty' as BedStatus,
          price,
        });
        idCounter += 1;
      }
    }
  }

  return beds;
}

export const BED_LIST: BedItem[] = generateBeds();

/**
 * 获取某科室下的所有病区列表
 */
export function getWardsByDepartment(department: string): string[] {
  const wards = new Set<string>();
  for (const bed of BED_LIST) {
    if (bed.department === department) {
      wards.add(bed.ward);
    }
  }
  return sortByWardNumber(Array.from(wards));
}

/**
 * 中文数字（一~九十九）转阿拉伯数字
 */
function chineseToNumber(cn: string): number {
  if (!cn) return 0;
  const digits: Record<string, number> = {
    '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
    '六': 6, '七': 7, '八': 8, '九': 9,
  };
  if (cn === '十') return 10;
  if (cn.startsWith('十')) return 10 + (digits[cn[1]] || 0);
  if (cn.endsWith('十')) return (digits[cn[0]] || 0) * 10;
  const shiIdx = cn.indexOf('十');
  if (shiIdx > 0) {
    return (digits[cn[0]] || 0) * 10 + (digits[cn[shiIdx + 1]] || 0);
  }
  return digits[cn] || 0;
}

/**
 * 从病区名中提取中文数字并转阿拉伯数字（用于排序）
 * 如「精神一病区」→ 1，「精神十病区」→ 10，「ICU」→ 0（排最前）
 */
export function extractWardNumber(wardName: string): number {
  const match = wardName.match(/([一二三四五六七八九十]+)病区/);
  if (match) return chineseToNumber(match[1]);
  return 0;
}

/**
 * 按病区中文数字从小到大排序
 */
function sortByWardNumber(wards: string[]): string[] {
  return [...wards].sort((a, b) => extractWardNumber(a) - extractWardNumber(b));
}

/**
 * 获取某科室下的病区统计（病区名 + 总床数 + 空床数）
 */
export function getWardStatsByDepartment(department: string): {
  id: string;
  name: string;
  totalBeds: number;
  availableBeds: number;
}[] {
  const wardMap = new Map<string, { total: number; available: number }>();
  for (const bed of BED_LIST) {
    if (bed.department !== department) continue;
    const current = wardMap.get(bed.ward) ?? { total: 0, available: 0 };
    current.total += 1;
    if (bed.status === 'empty') current.available += 1;
    wardMap.set(bed.ward, current);
  }
  return Array.from(wardMap.entries())
    .sort(([a], [b]) => extractWardNumber(a) - extractWardNumber(b))
    .map(([name, stats]) => ({
      id: name,
      name,
      totalBeds: stats.total,
      availableBeds: stats.available,
    }));
}

/**
 * 按科室筛选床位
 */
export function getBedsByDepartment(department: string): BedItem[] {
  return BED_LIST.filter((bed) => bed.department === department);
}

/**
 * 按病区筛选床位
 */
export function getBedsByWard(ward: string): BedItem[] {
  return BED_LIST.filter((bed) => bed.ward === ward);
}

/**
 * 按状态筛选
 */
export function getBedsByStatus(status: BedStatus): BedItem[] {
  return BED_LIST.filter((bed) => bed.status === status);
}

/**
 * 按科室+状态筛选（默认只返回空床）
 */
export function getAvailableBeds(department: string): BedItem[] {
  return BED_LIST.filter(
    (bed) => bed.department === department && bed.status === 'empty'
  );
}

/**
 * 按病区+状态筛选（默认只返回空床）
 */
export function getAvailableBedsByWard(ward: string): BedItem[] {
  return BED_LIST.filter(
    (bed) => bed.ward === ward && bed.status === 'empty'
  );
}
