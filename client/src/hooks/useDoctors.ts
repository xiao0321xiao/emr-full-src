import { useState, useEffect, useMemo, useRef } from 'react';
import { listUsers } from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import { getDoctorSignature, resolveSignatureSource } from '@client/src/utils/doctor-signature';
import { DEPT_ALIAS_GROUPS } from '@client/src/data/departments-extra';
import { NAIWA_BIO } from '@client/src/data/leadership';
import { DOCTOR_AVATAR_HASHES } from '@client/src/data/doctor-avatar-manifest';

// ========== 医生列表全局缓存 ==========
// 模块级 promise 缓存：同一时刻只发一次请求，5 分钟内复用结果
let _cachedDoctors: Doctor[] | null = null;
let _cachePromise: Promise<Doctor[]> | null = null;
let _cacheExpiry = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 分钟

/** 医生档案保存后必须清掉模块级缓存，否则页面会继续显示旧介绍。 */
export function invalidateDoctorsCache(): void {
  _cachedDoctors = null;
  _cachePromise = null;
  _cacheExpiry = 0;
}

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
        const active = users.filter((u: HisUser) => u.isActive !== false);
        const mapped = active.map(hisUserToDoctor);
        _cachedDoctors = mapped;
      } else {
        _cachedDoctors = [];
      }
      _cacheExpiry = Date.now() + CACHE_TTL;
      return _cachedDoctors;
    })
    .catch(() => {
      /* 医院接口失败时保持空列表，不再用编辑器演示医生兜底 */
      _cachedDoctors = [];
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

// ========== 患者端医生“擅长 / 介绍”统一升级 ==========
// 乐可、黄昕柔保留后台原有资料，其余医生生成各自不同的高端专家简介。
const PREMIUM_PROFILE_EXCLUDED = new Set(['乐可', '黄昕柔', '小乖']);

const PSY_DEPTS = /(精神|心理|心身|睡眠|儿少)/;
const PSY_DISORDERS = [
  '难治性抑郁症', '双相情感障碍', '强迫症', '社交焦虑障碍', '广泛性焦虑障碍', '惊恐障碍',
  '创伤后应激障碍', '精神分裂症', '分裂情感性障碍', '老年期抑郁', '产后抑郁', '青少年情绪障碍',
  '进食障碍', '酒精使用障碍', '镇静催眠药依赖', '慢性失眠', '躯体症状障碍', '心身疾病',
  '边缘型人格障碍', '注意缺陷多动障碍', '孤独症谱系障碍', '抽动障碍', '适应障碍', '强迫性行为成瘾',
];
const PSY_POPULATIONS = [
  '青少年学生', '围产期女性', '老年共病患者', '职场高压人群', '慢性躯体疾病共病者',
  '难治性复发病例', '首次发病青年', '女性更年期人群', '高自杀风险人群', '合并人格问题的复杂病例',
];
const PSY_MODALITIES = [
  '药物基因组学指导的个体化用药', '认知行为治疗（CBT）', '正念认知治疗（MBCT）', '辩证行为治疗（DBT）',
  '眼动脱敏与再加工（EMDR）', '重复经颅磁刺激（rTMS）', '改良电休克治疗（MECT）的围治疗期管理',
  '长效针剂的依从性管理', '家庭系统治疗', '团体心理治疗', '睡眠节律重建', '动机访谈与防复发训练',
];
const PSY_TECHNIQUES = PSY_MODALITIES;
const GENERAL_TECHNIQUES = [
  '多学科联合诊疗（MDT）',
  '精准风险分层与个体化方案设计',
  '微创与快速康复技术',
  '全病程数字化随访',
  '循证用药与安全管理',
  '早期筛查与预警模型',
  '功能影像与精准评估',
  '复杂病例的全周期管理',
];
const CARE_PHILOSOPHIES = [
  '循证为本、个体化施治、全周期管理',
  '先精准评估，再分层干预，最后长期随访',
  '以患者长期功能恢复为核心，而非只处理单次症状',
  '多学科协作、最小有效干预、最大程度保护功能',
  '把复杂问题拆解为可执行的阶段目标',
  '诊疗方案必须同时兼顾疗效、安全与生活质量',
  '让患者听得懂、做得到、坚持得下去',
];
const HONORS = [
  '省级医学科技进步二等奖',
  '省级临床重点专科建设先进个人',
  '全国中青年医师临床技能竞赛一等奖',
  '省级“十佳青年医师”',
  '医院年度疑难病例诊疗一等奖',
  '省级卫生健康系统先进工作者',
  '全国学术会议优秀论文奖',
  '省级医学新技术引进奖',
];

function pickFromPool<T>(pool: T[], seed: number, count: number): T[] {
  const picked: T[] = [];
  let current = Math.abs(seed) || 1;
  while (picked.length < count && picked.length < pool.length) {
    current = (current * 9301 + 49297) % 233280;
    const item = pool[current % pool.length];
    if (!picked.includes(item)) picked.push(item);
  }
  return picked;
}

function premiumSpecialty(dept: string, seed: number): string {
  if (PSY_DEPTS.test(dept)) {
    const d = pickFromPool(PSY_DISORDERS, seed, 3);
    const p = pickFromPool(PSY_POPULATIONS, seed + 31, 2);
    const m = pickFromPool(PSY_MODALITIES, seed + 71, 2);
    return `${d[0]}、${d[1]}的精准分型与全病程管理，尤其关注${p[0]}的${d[2]}早期识别；擅长${m[0]}与${m[1]}。`;
  }
  const base = dept || '本专业';
  const focus = [
    `${base}疑难危重症的多学科协作诊疗`,
    `${base}疾病的精准分型与个体化治疗`,
    `${base}慢性病的全程管理与并发症防控`,
    `${base}疾病的早期筛查与风险分层`,
    `${base}复杂病例的微创与快速康复`,
    `${base}难治性病例的综合方案设计`,
    `${base}疾病的功能保护与生活质量提升`,
  ];
  const population = ['高龄共病患者', '首诊疑难病例', '复发性难治病例', '合并多系统疾病患者', '围手术期患者'];
  const modality = [
    '多学科联合诊疗（MDT）', '循证用药与安全管理', '微创与加速康复技术', '全病程数字化随访',
    '功能评估与精准干预', '个体化营养与康复方案',
  ];
  const f = pickFromPool(focus, seed, 2);
  const p = pickFromPool(population, seed + 41, 1);
  const m = pickFromPool(modality, seed + 83, 2);
  return `${f[0]}、${f[1]}；尤其擅长${p[0]}的风险评估与分层干预；在${m[0]}、${m[1]}方面形成系统化诊疗路径。`;
}

function premiumRole(title: string): string {
  if (title.includes('主任医师')) return '学科带头人';
  if (title.includes('副主任医师')) return '学科骨干';
  if (title.includes('主治')) return '青年学术骨干';
  if (title.includes('药师')) return '临床药学专家';
  if (title.includes('技师')) return '技术骨干';
  if (title.includes('护')) return '护理骨干';
  return '青年医师';
}

function generatePremiumProfile(dept: string, title: string, name: string, seedKey: string): { specialty: string; bio: string } {
  const seed = nameHash(`${name}|${dept}|${title}|${seedKey}`);
  const specialty = premiumSpecialty(dept, seed);
  const isPsy = PSY_DEPTS.test(dept);
  const deptBase = dept || '本专业';
  const highlights = isPsy
    ? pickFromPool(PSY_DISORDERS, seed + 137, 3)
    : [`${deptBase}疑难危重症`, `${deptBase}慢性病与共病`, `${deptBase}复杂病例`];
  const techniques = pickFromPool(isPsy ? PSY_TECHNIQUES : GENERAL_TECHNIQUES, seed + 17, 2);
  const philosophy = CARE_PHILOSOPHIES[seed % CARE_PHILOSOPHIES.length];
  const honor = HONORS[(seed + 5) % HONORS.length];
  const role = premiumRole(title);
  const projectCount = 3 + (seed % 6);
  const paperCount = 12 + (seed % 29);
  const bookCount = 2 + (seed % 5);
  const visitCount = 6000 + (seed % 9) * 1000;
  const complexCount = 800 + (seed % 12) * 100;
  const templates = [
    `${name}，${title}，${dept}${role}。长期专注于${highlights[0]}、${highlights[1]}的临床诊疗与机制研究，主张“${philosophy}”，在${techniques[0]}与${techniques[1]}方面形成系统化诊疗路径。曾赴国内顶尖${deptBase}中心研修，主持及参与国家级、省部级课题${projectCount}项，以第一/通讯作者发表学术论文${paperCount}篇，参编专业著作${bookCount}部。多次受邀在全国学术会议作专题报告，获${honor}。年门诊量逾${visitCount}人次，累计管理复杂病例${complexCount}余例，以循证、精细和充分沟通见长。`,
    `${name}，${title}，${dept}${role}，${deptBase}疑难病例诊疗与临床研究方向学术骨干。深耕${highlights[0]}、${highlights[1]}及${highlights[2]}，擅长将${techniques[0]}与${techniques[1]}联合应用于个体化诊疗。曾于国内知名${deptBase}中心进修，主持${projectCount}项科研课题，发表SCI及核心期刊论文${paperCount}篇，参编专著${bookCount}部，获${honor}。注重“${philosophy}”，年门诊量逾${visitCount}人次，复杂病例诊疗经验丰富。`,
    `${name}，${title}，${dept}${role}。专注${highlights[0]}与${highlights[1]}，在${techniques[0]}、${techniques[1]}方面积累了丰富经验，倡导“${philosophy}”。先后在国内多家顶尖${deptBase}中心交流学习，主持或参与课题${projectCount}项，发表论文${paperCount}篇，参编专业著作${bookCount}部，多次在国家级学术会议作专题发言，获${honor}。年门诊量逾${visitCount}人次，善于为疑难复杂患者制定全周期、个体化诊疗方案。`,
  ];
  return { specialty, bio: templates[seed % templates.length] };
}

/* 头像兜底：乐可、黄昕柔使用随包静态图。云端旧 CDN 链接（aka.doubaocdn.com）已 403 失效，
   继续用会裂图并回退成姓氏色块，这里统一换成可随应用分发的本地资源。 */
/* 云端部署在 /app/<appId>/ 子路径下，写成 "/doctor-xxx" 会跑到域名根目录导致 404 裂图，
   这里按当前地址推导应用前缀，本地（根目录）与云端（子路径）都能取到。 */
function withAppBase(file: string): string {
  try {
    const segs = window.location.pathname.split('/').filter(Boolean);
    const prefix = segs[0] === 'app' && segs.length >= 2 ? `/${segs[0]}/${segs[1]}` : '';
    return `${prefix}/${file}`;
  } catch {
    return `/${file}`;
  }
}

/* 已定稿的 4 位医生头像，保持原图不动 */
const DOCTOR_AVATAR_OVERRIDE: Record<string, string> = {
  乐可: withAppBase('doctor-leke.jpg'),
  黄昕柔: withAppBase('doctor-huangxinrou.webp'),
  小乖: withAppBase('doctor-xiaoguai.webp'),
  奶蛙: withAppBase('doctor-naiwa.png'),
};

/* 按「奶蛙」角色设定图统一生成的小怪兽医生头像（不同科室服装 + 不同视角），一人一张 */
const DOCTOR_AVATAR_GENERATED: Record<string, string> = {
  乐康: 'doctor-lekang.jpg',
  乐安: 'doctor-lean.jpg',
  乐平: 'doctor-leping.jpg',
  乐清: 'doctor-leqing.jpg',
  乐山: 'doctor-leshan.jpg',
  乐天: 'doctor-letian.jpg',
  乐意: 'doctor-leyi.jpg',
  乐欣: 'doctor-lexin.jpg',
  乐怡: 'doctor-leyi2.jpg',
  乐华: 'doctor-lehua.jpg',
  乐荣: 'doctor-lerong.jpg',
  乐富: 'doctor-lefu.jpg',
  乐贵: 'doctor-legui.jpg',
  乐福: 'doctor-lefu2.jpg',
  乐寿: 'doctor-leshou.jpg',
  乐乐: 'doctor-lele.jpg',
  乐笑: 'doctor-lexiao.jpg',
  乐欢: 'doctor-lehuan.jpg',
  乐念: 'doctor-lenian.jpg',
  乐思: 'doctor-lesi.jpg',
  乐梦: 'doctor-lemeng.jpg',
  乐灵: 'doctor-leling.jpg',
  乐明: 'doctor-leming.jpg',
  乐亮: 'doctor-leliang.jpg',
  乐辉: 'doctor-lehui.jpg',
  乐宜: 'doctor-leyi3.jpg',
  乐辰: 'doctor-lechen.jpg',
};

/* 同名医生按科室区分：两个「乐悦」，妇科 / 麻醉科 */
const DOCTOR_AVATAR_BY_DEPT: Record<string, string> = {
  '乐悦|妇科': 'doctor-leyue.jpg',
  '乐悦|麻醉科': 'doctor-leyue2.jpg',
};

/* 科室系头像：按「奶蛙」三视图统一生成的吉祥物医生形象（白大褂 + 各科系服装道具），
   全院 800 余名医生不可能一人一张，这里按科系分组共用同一批形象，
   再用姓名哈希稳定分派，保证每个人都有一张同风格的吉祥物头像，且同一个人头像不会变。
   顺序即优先级：越具体的科系写在越前面。 */
const DOCTOR_AVATAR_FAMILY: Array<{ test: RegExp; files: string[] }> = [
  { test: /(精神|心理|心身|睡眠|儿少)/, files: ['doctor-jingshen.jpg', 'doctor-lekang.jpg', 'doctor-lean.jpg'] },
  { test: /(妇产|妇科|产科|生殖|产前)/, files: ['doctor-fuchan.jpg', 'doctor-leyue.jpg'] },
  { test: /(儿科|新生儿|儿童)/, files: ['doctor-erke.jpg', 'doctor-lehua.jpg'] },
  { test: /(中医|针灸|推拿)/, files: ['doctor-zhongyi.jpg', 'doctor-legui.jpg', 'doctor-lefu.jpg'] },
  { test: /(皮肤|整形|美容)/, files: ['doctor-pifu.jpg', 'doctor-leshou.jpg'] },
  { test: /(康复)/, files: ['doctor-kangfu.jpg', 'doctor-lemeng.jpg'] },
  { test: /(药剂|药学|药房|药检)/, files: ['doctor-yaoshi.jpg', 'doctor-lehui.jpg'] },
  { test: /(麻醉|手术室)/, files: ['doctor-mazui.jpg', 'doctor-lechen.jpg', 'doctor-leyue2.jpg'] },
  { test: /(急诊|ICU|重症|抢救)/i, files: ['doctor-jizhen.jpg'] },
  { test: /(体检|健康管理)/, files: ['doctor-tijian.jpg'] },
  { test: /(耳鼻喉)/, files: ['doctor-erbihou.jpg'] },
  { test: /(眼科|眼视光)/, files: ['doctor-yanke.jpg'] },
  { test: /(口腔|牙)/, files: ['doctor-kouqiang.jpg'] },
  { test: /(泌尿)/, files: ['doctor-leqing.jpg', 'doctor-waike1.jpg'] },
  { test: /(骨|关节|脊柱|创伤)/, files: ['doctor-lerong.jpg', 'doctor-waike2.jpg'] },
  { test: /(检验|放射|影像|超声|心电|病理|内镜|介入|PET-CT|病案)/i, files: ['doctor-yiji.jpg', 'doctor-lele.jpg', 'doctor-lexiao.jpg'] },
  { test: /(肿瘤)/, files: ['doctor-waike2.jpg', 'doctor-neike2.jpg'] },
  { test: /(外科|普外|心胸|神经外|肝胆|甲乳|甲状腺|乳腺|疝|血管|肛肠|烧伤)/, files: ['doctor-waike1.jpg', 'doctor-waike2.jpg', 'doctor-leyi.jpg'] },
  { test: /(内科|心内|消化|呼吸|内分泌|糖尿病|血液|肾内|风湿|神经内|老年|全科|感染|住院|综合|门诊)/, files: ['doctor-neike1.jpg', 'doctor-neike2.jpg', 'doctor-leshan.jpg'] },
];

/* 兜底形象：科室为空或未匹配到任何科系时用通用白大褂形象 */
const DOCTOR_AVATAR_GENERIC = ['doctor-neike1.jpg', 'doctor-waike1.jpg'];

/** 按科系 + 姓名哈希稳定挑选吉祥物头像；同一医生每次结果一致 */
function familyAvatar(name: string, dept?: string): string {
  const d = String(dept || '');
  const hit = d ? DOCTOR_AVATAR_FAMILY.find((item) => item.test.test(d)) : undefined;
  const files = hit ? hit.files : DOCTOR_AVATAR_GENERIC;
  const seed = nameHash(`${name}|${d}`) || 1;
  return withAppBase(files[seed % files.length]);
}

/** 医生独占头像文件名：app_users.id 的 FNV-1a 哈希（与生成脚本一致），无文件时返回空串 */
export function doctorAvatarToken(id?: string): string {
  const key = String(id || '').trim();
  if (!key) return '';
  let h = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0');
  return DOCTOR_AVATAR_HASHES.has(hex) ? hex : '';
}

/** 一人一张：每位医生对应 doctor-avatar/<hash>.jpg（姿势、取景、色调按 id 稳定变化） */
export function doctorAvatarById(id?: string): string | undefined {
  const hex = doctorAvatarToken(id);
  return hex ? withAppBase(`doctor-avatar/${hex}.jpg`) : undefined;
}

export function resolveDoctorAvatar(name: string, url?: string, dept?: string, id?: string): string | undefined {
  const fixed = DOCTOR_AVATAR_OVERRIDE[name];
  if (fixed) return fixed;
  const byDept = dept ? DOCTOR_AVATAR_BY_DEPT[`${name}|${dept}`] : undefined;
  if (byDept) return withAppBase(byDept);
  const generated = DOCTOR_AVATAR_GENERATED[name];
  if (generated) return withAppBase(generated);
  /* 医生自己上传的真实照片优先保留；其余（含已失效的旧 CDN 链接）统一走吉祥物头像，
     不再回退成姓氏色块 —— 全院医生患者端都应显示奶蛙医生头像。 */
  const raw = String(url || '').trim();
  if (raw && !/aka\.doubaocdn\.com/i.test(raw)) return raw;
  /* 有医生 ID 时优先生成到「这个人自己的」独占头像文件，同科室医生也各不相同 */
  const perDoctor = doctorAvatarById(id);
  if (perDoctor) return perDoctor;
  return familyAvatar(name, dept);
}

/* 住院科室 UUID → 科室名兜底：app_users.department 字段历史上为空（只落了 department_id），
   为空时按 ID 还原科室，避免医生在挂号/科室筛选里显示成「未分配」而查不到。 */
const DEPT_ID_NAME_FALLBACK: Record<string, string> = {
  'f3c0a6d2-8e4b-4f6a-9c1d-2b7e5a8c0d31': '精神病学科',
  '2c8c904a-3c41-4dab-be8a-154df4bb4e7e': '精神病学科·精神科一病区',
  '5acbc9a3-b3b0-4a24-b011-8c4825eb0d47': '精神病学科·精神科二病区',
  '78909288-1fc6-4945-b163-de4dd9cabaab': '精神病学科·临床心理一病区',
  '4bae7a90-d5e4-4c1b-8a2b-73a445cb0b75': '精神病学科·临床心理二病区',
  '305fa373-40ee-4a02-8aba-a50731bd9bcd': '精神病学科·临床心理三病区',
  '5dceab06-b0a6-4cd1-983c-afebb21459c2': '精神病学科·临床心理四病区',
};

export function hisUserToDoctor(user: HisUser): Doctor {
  const dept = (user.department || '').trim()
    || DEPT_ID_NAME_FALLBACK[String(user.departmentId || '')]
    || '未分配';
  const depts = [dept];
  const deptIds = user.departmentId ? [user.departmentId] : undefined;
  const title = user.title || '医师';
  const generated = generateDoctorInfo(dept, title, user.realName);
  const introText = (user.introduction || '').replace(/奶龙国第一人民医院/g, '奶龙国奶蛙市第一人民医院');
  const keepOriginal = PREMIUM_PROFILE_EXCLUDED.has(user.realName);
  const premium = keepOriginal ? null : generatePremiumProfile(dept, title, user.realName, user.employeeNo || user.id);
  /* 后台资料里填了「擅长」就以后台为准（乐可/黄昕柔/小乖的最新资料都在库里），
     没填才用按科室生成的兜底文案 */
  const rawSpecialty = String(user.specialty || '').trim();
  const specialty = rawSpecialty || (premium ? premium.specialty : generated.specialty);
  const clinicHours = generated.clinicHours;
  const bio = premium ? premium.bio : (introText || generateDoctorBio(dept, title, user.realName, specialty));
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
    avatar: resolveDoctorAvatar(user.realName, user.avatarUrl, dept, user.id),
    clinicHours,
    hasSignature: true,
    signatureData: resolveSignatureSource(user.signatureUrl, user.realName),
    isDirector: isAllDepts || undefined,
    isAllDepartments: isAllDepts || undefined,
  };
}

/* 内置医生：奶蛙。后台 app_users 里没有这条人员记录，但业务上需要他作为医生
   出现在挂号、门诊、住院、签名等所有医生选择器里，所以这里做一份常驻兜底。 */
/* 院长奶蛙：兼任全科医学科与精神病学科，患者端展示院长职务与完整自我介绍 */
const NAIWA_SPECIALTY = '全科医学与精神病学双学科：全院各科室常见病、多发病、疑难病与罕见病诊治，精神分裂症、双相情感障碍、抑郁与焦虑障碍的药物、心理与物理治疗';

export const BUILTIN_NAIWA_DOCTOR: Doctor = {
  id: 'builtin_naiwa',
  name: '奶蛙',
  gender: '男',
  empNo: 'X0002',
  department: '全科医学科',
  departments: ['全科医学科', '精神病学科'],
  title: '主任医师',
  role: '院长',
  specialty: NAIWA_SPECIALTY,
  bio: NAIWA_BIO,
  avatar: resolveDoctorAvatar('奶蛙'),
  clinicHours: '周一至周五 全天',
  hasSignature: true,
  signatureData: resolveSignatureSource(undefined, '奶蛙'),
  isDirector: true,
};

export function useDoctors(department?: string) {
  const [baseDoctors, setBaseDoctors] = useState<Doctor[]>([]);
  const [customDoctors, setCustomDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const loadedRef = useRef(false);

  const doctors = useMemo(() => {
    /* 名册里若已存在「奶蛙」记录，统一按院长档案覆盖，保证科室/职务/自我介绍一致 */
    const merged = [...baseDoctors, ...customDoctors].map((doctor) => {
      if (doctor.name !== '奶蛙' && doctor.name !== '奶蛙医生') return doctor;
      return {
        ...doctor,
        department: '全科医学科',
        departments: ['全科医学科', '精神病学科'],
        title: '主任医师',
        role: '院长',
        specialty: NAIWA_SPECIALTY,
        bio: NAIWA_BIO,
        avatar: resolveDoctorAvatar('奶蛙'),
      };
    });
    if (!merged.some((d) => d.name === '奶蛙' || d.name === '奶蛙医生')) {
      merged.push(BUILTIN_NAIWA_DOCTOR);
    }
    return merged;
  }, [baseDoctors, customDoctors]);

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
      /* 精神病学科是汇总科室：医师实际挂在各病区/亚专科（精神病学科一病区、临床心理二病区、精神康复科…），
         精确同义词匹配会只剩科主任一人，这里按精神科体系兜底 */
      const isPsychDept = /精神|心理|心身|焦虑|抑郁|双相|睡眠|失眠|强迫|孤独症|自闭|抽动|成瘾|依赖|儿少|围产/.test(department);
      list = doctors.filter((d: Doctor) => {
        if (d.isAllDepartments) return true;
        const deptList = d.departments && d.departments.length > 0
          ? d.departments
          : [d.department];
        if (deptList.some((deptName: string) => synSet.has(deptName))) return true;
        if (isPsychDept) {
          return deptList.some((deptName: string) => /精神|心理|心身|psych/i.test(String(deptName || '')));
        }
        return false;
      });
    }
    /* 固定置顶顺序：乐可第一、奶蛙第二、黄昕柔第三、小乖第四，其余按职称排序 */
    const pinRank = (d: Doctor) => {
      if (d.name === '乐可') return 0;
      if (d.name === '奶蛙' || d.name === '奶蛙医生') return 1;
      if (d.name === '黄昕柔') return 2;
      if (d.name === '小乖' || String(d.empNo || '') === 'X0001') return 3;
      return 10;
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
