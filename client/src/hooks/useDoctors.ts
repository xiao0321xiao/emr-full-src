import { useState, useEffect, useMemo, useRef } from 'react';
import { listUsers } from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { DEPT_ALIAS_GROUPS } from '@client/src/data/departments-extra';
import lekeAvatar from '@client/src/assets/hospital/doctor-leke.jpg';

// ========== 医生列表全局缓存 ==========
// 模块级 promise 缓存：同一时刻只发一次请求，5 分钟内复用结果
let _cachedDoctors: Doctor[] | null = null;
let _cachePromise: Promise<Doctor[]> | null = null;
let _cacheExpiry = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 分钟

function fetchDoctorsCached(): Promise<Doctor[]> {
  const now = Date.now();
  if (_cachedDoctors && now < _cacheExpiry && _cachePromise) {
    return _cachePromise;
  }
  if (_cachePromise && now < _cacheExpiry) {
    return _cachePromise;
  }
  _cachePromise = listUsers({ role: 'doctor' })
    .then((res) => {
      const users: HisUser[] = res.items || [];
      if (users.length > 0) {
        const active = users.filter((u: HisUser) => u.isActive);
        _cachedDoctors = active.map(hisUserToDoctor);
      } else {
        // API 返回为空时 fallback 到本地默认医生数据
        _cachedDoctors = [...DEFAULT_DOCTORS];
      }
      _cacheExpiry = Date.now() + CACHE_TTL;
      return _cachedDoctors;
    })
    .catch(() => {
      // API 失败时 fallback 到本地默认医生数据，保证前端可用
      _cachedDoctors = [...DEFAULT_DOCTORS];
      _cacheExpiry = Date.now() + CACHE_TTL;
      _cachePromise = Promise.resolve(_cachedDoctors);
      return _cachedDoctors;
    });
  return _cachePromise;
}

// ========== 近义科室分组（互通）==========
// 同一组内的科室视为等价：传入任意别名，返回该组全部医生
// 数据源：统一科室源 DEPT_ALIAS_GROUPS（departments-extra.ts）
export { DEPT_ALIAS_GROUPS as DEPT_SYNONYM_GROUPS };

const DEPT_SYNONYM_MAP: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const group of DEPT_ALIAS_GROUPS) {
    for (const name of group) {
      map.set(name, group);
    }
  }
  return map;
})();

/** 获取某科室的全部近义科室名（含自身）；不在分组中则返回仅含自身的数组 */
export function getDeptSynonyms(department: string): string[] {
  return DEPT_SYNONYM_MAP.get(department) ?? [department];
}

// ========== 科室 → 擅长方向映射 ==========
const DEPT_SPECIALTY_MAP: Array<[RegExp, string[]]> = [
  [/(精神心理科|精神科|临床心理科|心身医学科|心理科|精神卫生中心|儿童精神科)/, [
    '精神分裂症', '抑郁症', '焦虑症', '双相情感障碍', '失眠障碍',
    '青少年心理', '认知行为治疗', '强迫症', '创伤后应激障碍', '老年精神障碍',
  ]],
  [/泌尿外科/, ['前列腺疾病', '性功能障碍', '包皮手术', '泌尿系结石', '男性不育', '泌尿外科微创手术']],
  [/(心血管内科|心内科)/, ['高血压', '冠心病', '心律失常', '心力衰竭', '心肌病', '心脏介入治疗']],
  [/(消化内科|消化科)/, ['胃炎', '胃溃疡', '肠易激综合征', '肝硬化', '胰腺炎', '消化道出血', '胃肠镜诊疗']],
  [/(呼吸内科|呼吸科)/, ['肺炎', '哮喘', '慢性阻塞性肺疾病', '肺结核', '肺部感染', '呼吸衰竭']],
  [/(内分泌科|内分泌与代谢科)/, ['糖尿病', '甲状腺疾病', '肥胖症', '骨质疏松', '垂体疾病', '肾上腺疾病']],
  [/(神经内科|神经科|神经病学)/, ['脑卒中', '帕金森病', '癫痫', '头痛眩晕', '周围神经病变', '痴呆']],
  [/普外科/, ['阑尾炎', '疝气', '胆囊疾病', '甲状腺手术', '乳腺疾病', '胃肠肿瘤']],
  [/妇产科/, ['妇科炎症', '月经不调', '不孕症', '孕期保健', '产科并发症', '妇科肿瘤']],
  [/儿科/, ['小儿呼吸道感染', '小儿消化系统疾病', '儿童保健', '新生儿疾病', '小儿过敏']],
  [/中医科/, ['中医内科', '针灸推拿', '中医调理', '中药治疗', '亚健康调理', '慢性病调理']],
  [/针灸推拿科/, ['颈椎病', '腰椎病', '关节疼痛', '面瘫', '失眠针灸', '经络调理']],
  [/康复医学科/, ['脑卒中康复', '骨科术后康复', '神经康复', '运动损伤康复', '疼痛康复', '儿童康复']],
  [/皮肤科/, ['湿疹', '皮炎', '痤疮', '银屑病', '荨麻疹', '皮肤美容', '激光治疗']],
  [/眼科/, ['白内障', '青光眼', '近视矫正', '眼底病', '角膜炎', '斜视弱视']],
  [/耳鼻喉科/, ['中耳炎', '鼻炎鼻窦炎', '咽喉炎', '耳鸣耳聋', '眩晕', '扁桃体疾病']],
  [/口腔科/, ['牙齿矫正', '种植牙', '牙周病', '补牙拔牙', '口腔修复', '儿童牙科']],
  [/麻醉科/, ['临床麻醉', '疼痛治疗', '重症监护', '区域阻滞麻醉', '全身麻醉']],
  [/(放射科|影像科|医学影像科)/, ['X线诊断', 'CT诊断', 'MRI诊断', '介入放射', '影像造影']],
  [/(检验科|医学检验科)/, ['临床检验', '生化检验', '免疫检验', '微生物检验', '分子诊断']],
  [/(药剂科|药学部)/, ['临床药学', '药品调剂', '药物不良反应监测', '合理用药指导']],
  [/(体检中心|健康管理中心)/, ['健康体检', '健康评估', '慢性病筛查', '健康管理咨询']],
  [/全科医学科/, ['全科诊疗', '常见病多发病', '慢性病管理', '健康咨询', '预防保健']],
  [/病理科/, ['病理诊断', '术中冰冻', '细胞病理', '分子病理']],
];

const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

// 用姓名生成稳定的 hash 值
function nameHash(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function getSpecialtyPool(department: string): string[] {
  for (const [pattern, pool] of DEPT_SPECIALTY_MAP) {
    if (pattern.test(department)) return pool;
  }
  // 未匹配科室：根据科室名生成 2-3 个相关方向
  const base = department.replace(/科$/, '');
  return [`${base}疾病诊治`, `${base}常见病`, `${base}专科诊疗`];
}

function getTitleRank(title: string): 'chief' | 'associate' | 'attending' | 'resident' {
  if (title.includes('主任') && !title.includes('副主任')) return 'chief';
  if (title.includes('副主任')) return 'associate';
  if (title.includes('主治')) return 'attending';
  if (title.includes('住院')) return 'resident';
  // 心理治疗师等按 level 关键词粗略推断
  if (title.includes('高级') || title.includes('主任')) return 'chief';
  if (title.includes('副主任')) return 'associate';
  if (title.includes('中级') || title.includes('主治')) return 'attending';
  return 'attending'; // 默认主治医师
}

interface DoctorInfo {
  specialty: string;
  clinicHours: string;
}

function generateDoctorBio(
  department: string,
  title: string,
  name: string,
  specialty: string
): string {
  return `${name}，${title}，从事${department}临床工作多年，擅长${specialty}。具有丰富的临床经验和专业诊疗能力，致力于为患者提供优质的医疗服务。`;
}

function generateDoctorInfo(department: string, title: string, name: string): DoctorInfo {
  const hash = nameHash(name + department);

  // ===== 擅长领域 =====
  const pool = getSpecialtyPool(department);
  const count = 2 + (hash % 2); // 2-3 个
  const picked: string[] = [];
  let seed = hash;
  while (picked.length < count && picked.length < pool.length) {
    seed = (seed * 9301 + 49297) % 233280;
    const idx = seed % pool.length;
    if (!picked.includes(pool[idx])) picked.push(pool[idx]);
  }
  const specialty = picked.join('、');

  // ===== 坐诊时间 =====
  const rank = getTitleRank(title);
  let dayCount: number;
  let periods: '上午' | '下午' | '全天';
  let pattern: 'interleaved' | 'range'; // 间隔分布 或 连续范围

  switch (rank) {
    case 'chief':
      dayCount = 3;
      periods = hash % 2 === 0 ? '上午' : '全天';
      pattern = 'interleaved';
      break;
    case 'associate':
      dayCount = 2 + (hash % 2); // 2-3 天
      periods = '全天';
      pattern = hash % 2 === 0 ? 'interleaved' : 'range';
      break;
    case 'attending':
      dayCount = 4 + (hash % 2); // 4-5 天
      periods = hash % 2 === 0 ? '上午' : '下午';
      pattern = 'range';
      break;
    case 'resident':
    default:
      dayCount = 5;
      periods = '全天';
      pattern = 'range';
      break;
  }

  let clinicHours = '';
  if (pattern === 'range' && dayCount >= 4) {
    // 连续范围：周一至周五
    const startIdx = hash % Math.max(1, (7 - dayCount + 1));
    const endIdx = startIdx + dayCount - 1;
    if (endIdx < 5) {
      clinicHours = `${WEEKDAYS[startIdx]}至${WEEKDAYS[endIdx]} ${periods}`;
    } else {
      // 跨周末就改用间隔模式
      pattern = 'interleaved';
    }
  }

  if (pattern === 'interleaved' || !clinicHours) {
    // 间隔：挑具体几天
    const dayIndices: number[] = [];
    let s = hash;
    const pool2 = [0, 1, 2, 3, 4, 5]; // 周一到周六可选，周日少用
    while (dayIndices.length < dayCount && dayIndices.length < pool2.length) {
      s = (s * 9301 + 49297) % 233280;
      const idx = s % pool2.length;
      if (!dayIndices.includes(pool2[idx])) dayIndices.push(pool2[idx]);
    }
    dayIndices.sort((a, b) => a - b);
    const dayNames = dayIndices.map((i) => WEEKDAYS[i]).join('、');
    clinicHours = `${dayNames} ${periods}`;
  }

  return { specialty, clinicHours };
}

function hisUserToDoctor(user: HisUser): Doctor {
  const dept = user.department || '未分配';
  const depts = user.department ? [user.department] : ['未分配'];
  const deptIds = user.departmentId ? [user.departmentId] : undefined;
  const title = user.title || '医师';
  const generated = generateDoctorInfo(dept, title, user.realName);
  const specialty = (user.specialty || '').trim() || generated.specialty;
  const clinicHours = generated.clinicHours;
  const bio = user.introduction || generateDoctorBio(dept, title, user.realName, specialty);
  // 乐可：全科室医生，所有科室科主任
  const isAllDepts = user.realName === '乐可';
  return {
    id: user.id,
    name: user.realName,
    gender: user.gender,
    empNo: user.employeeNo,
    department: dept,
    departments: depts,
    deptId: user.departmentId,
    deptIds,
    title,
    level: user.level,
    specialty,
    bio,
    avatarUrl: user.avatarUrl || (user.realName === '乐可' ? lekeAvatar : undefined),
    clinicHours,
    hasSignature: true,
    signatureData: user.signatureUrl || getDoctorSignature(user.realName),
    isDirector: isAllDepts || undefined,
    isAllDepartments: isAllDepts || undefined,
  };
}

export function useDoctors(department?: string) {
  const [baseDoctors, setBaseDoctors] = useState<Doctor[]>([]);
  const [customDoctors, setCustomDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const loadedRef = useRef(false);

  const doctors = useMemo(
    () => [...baseDoctors, ...customDoctors],
    [baseDoctors, customDoctors],
  );

  const loadDoctors = async () => {
    try {
      setLoading(true);
      const result = await fetchDoctorsCached();
      setBaseDoctors(result);
      loadedRef.current = true;
    } catch {
      setBaseDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 如果已有缓存数据，立即同步，避免 loading 闪烁
    if (_cachedDoctors && loadedRef.current === false) {
      setBaseDoctors(_cachedDoctors);
      setLoading(false);
      loadedRef.current = true;
      // 后台静默刷新（如果过期）
      if (Date.now() >= _cacheExpiry) {
        void fetchDoctorsCached().then((fresh) => {
          setBaseDoctors(fresh);
        }).catch(() => {});
      }
      return;
    }
    void loadDoctors();
  }, []);

  const addDoctor = (doctor: Omit<Doctor, 'id'>) => {
    const newDoctor: Doctor = {
      ...doctor,
      id: `custom_${Date.now()}`,
    };
    setCustomDoctors((prev) => [...prev, newDoctor]);
    return newDoctor;
  };

  const removeDoctor = (id: string) => {
    // 先从自定义列表删
    if (id.startsWith('custom_')) {
      setCustomDoctors((prev) => prev.filter((d) => d.id !== id));
      return;
    }
    // 基础数据的删除通过本地过滤标记（保留 baseDoctors 不变，不影响其他组件）
    setCustomDoctors((prev) => prev.filter((d) => d.id !== id));
    setBaseDoctors((prev) => prev.filter((d) => d.id !== id));
  };

  const updateDoctor = (id: string, updates: Partial<Doctor>) => {
    if (id.startsWith('custom_')) {
      setCustomDoctors((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...updates } : d))
      );
      return;
    }
    setBaseDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates } : d))
    );
  };

  // 按科室筛选（近义科室互通），科主任置顶
  const filteredDoctors = useMemo(() => {
    let list: Doctor[];
    if (!department) {
      list = doctors;
    } else {
      const synonyms = getDeptSynonyms(department);
      const synSet = new Set(synonyms);
      list = doctors.filter((d: Doctor) => {
        if (d.isAllDepartments) return true;
        const deptList = d.departments && d.departments.length > 0
          ? d.departments
          : [d.department];
        return deptList.some((deptName: string) => synSet.has(deptName));
      });
    }
    // 排序：科主任置顶 → 工号 0002（科室副主任）紧随其后 → 其余按职称级别降序
    const pinRank = (d: Doctor) => {
      if (d.isDirector) return 0;
      if (String(d.empNo || '') === '0002' || d.name === '黄昕柔') return 1;
      return 2;
    };
    return [...list].sort((a: Doctor, b: Doctor) => {
      const pinA = pinRank(a);
      const pinB = pinRank(b);
      if (pinA !== pinB) return pinA - pinB;
      const rankA = getTitleRank(a.title);
      const rankB = getTitleRank(b.title);
      const rankOrder: Record<string, number> = {
        chief: 4,
        associate: 3,
        attending: 2,
        resident: 1,
      };
      return (rankOrder[rankB] ?? 0) - (rankOrder[rankA] ?? 0);
    });
  }, [doctors, department]);

  const defaultDoctor = filteredDoctors.find((d) => d.hasSignature) || filteredDoctors[0];

  return {
    doctors: filteredDoctors,
    loading,
    addDoctor,
    removeDoctor,
    updateDoctor,
    defaultDoctor,
    refresh: loadDoctors,
  };
}
