// 全站统一科室数据源
// 所有科室下拉均应从本文件读取 EXTRA_DEPARTMENTS，保持全站一致
import type { HisDepartment } from '@shared/api.interface';
import { getDepartmentDisplayName } from '@client/src/utils/department-map';

export const EXTRA_DEPARTMENTS: HisDepartment[] = [
  // ===== 精神心理科系 =====
  { id: 'dept-psy-01', code: 'PSY', name: '精神科', deptType: 'clinical', description: '精神科' },
  { id: 'dept-psy-02', code: 'PSYP', name: '精神心理科', deptType: 'clinical', description: '精神心理科' },
  { id: 'dept-psy-03', code: 'CLINPSY', name: '临床心理科', deptType: 'clinical', description: '临床心理科' },
  { id: 'dept-psy-04', code: 'PSM', name: '心身医学科', deptType: 'clinical', description: '心身医学科' },
  { id: 'dept-psy-05', code: 'GEROPSY', name: '老年精神科', deptType: 'clinical', description: '老年精神科' },
  { id: 'dept-psy-06', code: 'CHILDPSY', name: '儿童精神科', deptType: 'clinical', description: '儿童精神科' },
  { id: 'dept-psy-07', code: 'ADDICTION', name: '成瘾医学科', deptType: 'clinical', description: '成瘾医学科' },
  { id: 'dept-psy-08', code: 'MHC', name: '精神卫生中心', deptType: 'clinical', description: '精神卫生中心' },
  { id: 'dept-psy-09', code: 'PSYPHARM', name: '精神药理学', deptType: 'clinical', description: '精神药理学' },
  { id: 'dept-psy-10', code: 'PSYCHOTHER', name: '心理治疗', deptType: 'clinical', description: '心理治疗' },
  { id: 'dept-psy-11', code: 'PSY', name: '心理科', deptType: 'clinical', description: '心理科' },
  { id: 'dept-psy-12', code: 'SLEEP', name: '睡眠医学科', deptType: 'clinical', description: '睡眠医学科' },
  { id: 'dept-psy-13', code: 'REHABPSY', name: '精神康复科', deptType: 'clinical', description: '精神康复科' },
  { id: 'dept-psy-14', code: 'MECT', name: 'MECT治疗室', deptType: 'clinical', description: 'MECT治疗室' },
  { id: 'dept-psy-15', code: 'RTMS', name: 'rTMS治疗室', deptType: 'clinical', description: 'rTMS治疗室' },

  // ===== 内科系统 =====
  { id: 'dept-int-01', code: 'NEU', name: '神经内科', deptType: 'clinical', description: '神经内科' },
  { id: 'dept-int-01b', code: 'NEURO', name: '神经科', deptType: 'clinical', description: '神经科' },
  { id: 'dept-int-01c', code: 'NEUROL', name: '神经病学', deptType: 'clinical', description: '神经病学' },
  { id: 'dept-int-02', code: 'CAR', name: '心内科', deptType: 'clinical', description: '心内科' },
  { id: 'dept-int-02b', code: 'CARDIO', name: '心血管内科', deptType: 'clinical', description: '心血管内科' },
  { id: 'dept-int-03', code: 'RES', name: '呼吸内科', deptType: 'clinical', description: '呼吸内科' },
  { id: 'dept-int-03b', code: 'RESP', name: '呼吸科', deptType: 'clinical', description: '呼吸科' },
  { id: 'dept-int-04', code: 'GAS', name: '消化内科', deptType: 'clinical', description: '消化内科' },
  { id: 'dept-int-04b', code: 'GASTRO', name: '消化科', deptType: 'clinical', description: '消化科' },
  { id: 'dept-int-05', code: 'NEP', name: '肾内科', deptType: 'clinical', description: '肾内科' },
  { id: 'dept-int-05b', code: 'NEPHRO', name: '肾脏内科', deptType: 'clinical', description: '肾脏内科' },
  { id: 'dept-int-05c', code: 'KIDNEY', name: '肾病科', deptType: 'clinical', description: '肾病科' },
  { id: 'dept-int-06', code: 'END', name: '内分泌科', deptType: 'clinical', description: '内分泌科' },
  { id: 'dept-int-06b', code: 'ENDOMET', name: '内分泌与代谢科', deptType: 'clinical', description: '内分泌与代谢科' },
  { id: 'dept-int-07', code: 'HEM', name: '血液内科', deptType: 'clinical', description: '血液内科' },
  { id: 'dept-int-08', code: 'INF', name: '感染科', deptType: 'clinical', description: '感染科' },
  { id: 'dept-int-09', code: 'RHEUM', name: '风湿免疫科', deptType: 'clinical', description: '风湿免疫科' },
  { id: 'dept-int-10', code: 'GP', name: '全科医学科', deptType: 'clinical', description: '全科医学科' },
  { id: 'dept-int-11', code: 'GER', name: '老年病科', deptType: 'clinical', description: '老年病科' },

  // ===== 外科系统 =====
  { id: 'dept-sur-01', code: 'GS', name: '普外科', deptType: 'clinical', description: '普外科' },
  { id: 'dept-sur-02', code: 'NS', name: '神经外科', deptType: 'clinical', description: '神经外科' },
  { id: 'dept-sur-03', code: 'ORT', name: '骨科', deptType: 'clinical', description: '骨科' },
  { id: 'dept-sur-04', code: 'URO', name: '泌尿外科', deptType: 'clinical', description: '泌尿外科' },
  { id: 'dept-sur-05', code: 'THO', name: '胸外科', deptType: 'clinical', description: '胸外科' },
  { id: 'dept-sur-06', code: 'ONC', name: '肿瘤科', deptType: 'clinical', description: '肿瘤科' },
  { id: 'dept-sur-07', code: 'COL', name: '肛肠科', deptType: 'clinical', description: '肛肠科' },
  { id: 'dept-sur-07b', code: 'COLSUR', name: '肛肠外科', deptType: 'clinical', description: '肛肠外科' },

  { id: 'dept-sur-08', code: 'CS', name: '心脏外科', deptType: 'clinical', description: '心脏外科' },
  { id: 'dept-sur-09', code: 'HBP', name: '肝胆外科', deptType: 'clinical', description: '肝胆外科' },
  { id: 'dept-sur-10', code: 'GI', name: '胃肠外科', deptType: 'clinical', description: '胃肠外科' },
  { id: 'dept-sur-11', code: 'BR', name: '乳腺外科', deptType: 'clinical', description: '乳腺外科' },
  { id: 'dept-sur-12', code: 'VAS', name: '血管外科', deptType: 'clinical', description: '血管外科' },
  { id: 'dept-sur-13', code: 'BURN', name: '烧伤整形科', deptType: 'clinical', description: '烧伤整形科' },
  { id: 'dept-sur-14', code: 'PAIN', name: '疼痛科', deptType: 'clinical', description: '疼痛科' },


  // ===== 妇儿眼耳鼻喉皮肤口腔 =====
  { id: 'dept-wch-01', code: 'OBG', name: '妇产科', deptType: 'clinical', description: '妇产科' },
  { id: 'dept-wch-02', code: 'PED', name: '儿科', deptType: 'clinical', description: '儿科' },
  { id: 'dept-wch-03', code: 'OPH', name: '眼科', deptType: 'clinical', description: '眼科' },
  { id: 'dept-wch-04', code: 'ENT', name: '耳鼻喉科', deptType: 'clinical', description: '耳鼻喉科' },
  { id: 'dept-wch-05', code: 'STO', name: '口腔科', deptType: 'clinical', description: '口腔科' },
  { id: 'dept-wch-06', code: 'DER', name: '皮肤科', deptType: 'clinical', description: '皮肤科' },

  { id: 'dept-wch-07', code: 'AND', name: '男科', deptType: 'clinical', description: '男科' },
  { id: 'dept-wch-08', code: 'PERI', name: '围产医学科', deptType: 'clinical', description: '围产医学科' },
  { id: 'dept-wch-09', code: 'NEO', name: '新生儿科', deptType: 'clinical', description: '新生儿科' },


  // ===== 急诊重症康复中医 =====
  { id: 'dept-ec-01', code: 'EM', name: '急诊科', deptType: 'clinical', description: '急诊科' },
  { id: 'dept-ec-02', code: 'ICU', name: 'ICU', deptType: 'clinical', description: '重症医学科' },
  { id: 'dept-ec-03', code: 'REHAB', name: '康复医学科', deptType: 'clinical', description: '康复医学科' },
  { id: 'dept-ec-04', code: 'TCM', name: '中医科', deptType: 'clinical', description: '中医科' },
  { id: 'dept-ec-05', code: 'ACU', name: '针灸推拿科', deptType: 'clinical', description: '针灸推拿科' },
  { id: 'dept-ec-06', code: 'ANE', name: '麻醉科', deptType: 'clinical', description: '麻醉科' },

  // ===== 医技科室 =====
  { id: 'dept-tech-01', code: 'PHAR', name: '药剂科', deptType: 'medical_tech', description: '药剂科' },
  { id: 'dept-tech-02', code: 'LAB', name: '检验科', deptType: 'medical_tech', description: '检验科' },
  { id: 'dept-tech-03', code: 'RAD', name: '放射科', deptType: 'medical_tech', description: '放射科' },
  { id: 'dept-tech-08', code: 'IMG', name: '影像科', deptType: 'medical_tech', description: '影像科' },
  { id: 'dept-tech-04', code: 'US', name: '超声科', deptType: 'medical_tech', description: '超声科' },
  { id: 'dept-tech-05', code: 'ECG', name: '心电图室', deptType: 'medical_tech', description: '心电图室' },
  { id: 'dept-tech-06', code: 'PATH', name: '病理科', deptType: 'medical_tech', description: '病理科' },
  { id: 'dept-tech-07', code: 'NUT', name: '营养科', deptType: 'medical_tech', description: '营养科' },
  { id: 'dept-tech-09', code: 'NUC', name: '核医学科', deptType: 'medical_tech', description: '核医学科' },
  { id: 'dept-tech-10', code: 'IR', name: '介入放射科', deptType: 'medical_tech', description: '介入放射科' },
  { id: 'dept-tech-11', code: 'RADON', name: '放疗科', deptType: 'medical_tech', description: '放疗科' },
  { id: 'dept-tech-12', code: 'BLOOD', name: '输血科', deptType: 'medical_tech', description: '输血科' },
  { id: 'dept-tech-13', code: 'HBO', name: '高压氧科', deptType: 'medical_tech', description: '高压氧科' },
  { id: 'dept-tech-14', code: 'HC', name: '健康管理科', deptType: 'medical_tech', description: '健康管理科' },


  { id: 'dept-oth-01', code: 'OCC', name: '职业病科', deptType: 'clinical', description: '职业病科' },
  { id: 'dept-oth-02', code: 'CPHARM', name: '临床药学科', deptType: 'clinical', description: '临床药学科' },

  // ===== 扩容新增（2026-10-31，总量 100+） =====

  // -- 外科亚专科补充 --
  { id: 'dept-sur-15', code: 'PLASTIC', name: '整形外科', deptType: 'clinical', description: '整形外科' },
  { id: 'dept-sur-16', code: 'BARIATRIC', name: '减重代谢外科', deptType: 'clinical', description: '减重代谢外科' },
  { id: 'dept-sur-17', code: 'THYROID', name: '甲状腺外科', deptType: 'clinical', description: '甲状腺外科' },
  { id: 'dept-sur-18', code: 'CRS', name: '结直肠外科', deptType: 'clinical', description: '结直肠外科' },
  { id: 'dept-sur-19', code: 'SPINE', name: '脊柱外科', deptType: 'clinical', description: '脊柱外科' },
  { id: 'dept-sur-20', code: 'JOINT', name: '关节外科', deptType: 'clinical', description: '关节外科' },
  { id: 'dept-sur-21', code: 'SPORTS', name: '运动医学科', deptType: 'clinical', description: '运动医学科' },
  { id: 'dept-sur-22', code: 'HAND', name: '手足外科', deptType: 'clinical', description: '手足外科' },
  { id: 'dept-sur-23', code: 'WOUND', name: '创面修复科', deptType: 'clinical', description: '创面修复科' },

  // -- 妇儿亚专科补充 --
  { id: 'dept-wch-10', code: 'GYN', name: '妇科', deptType: 'clinical', description: '妇科' },
  { id: 'dept-wch-11', code: 'OBS', name: '产科', deptType: 'clinical', description: '产科' },
  { id: 'dept-wch-12', code: 'REPRO', name: '生殖医学科', deptType: 'clinical', description: '生殖医学科' },
  { id: 'dept-wch-13', code: 'PEDSURG', name: '小儿外科', deptType: 'clinical', description: '小儿外科' },
  { id: 'dept-wch-14', code: 'EUGENICS', name: '优生优育科', deptType: 'clinical', description: '优生优育科' },
  { id: 'dept-wch-15', code: 'GENETIC', name: '遗传咨询门诊', deptType: 'functional', description: '遗传咨询门诊' },
  { id: 'dept-wch-16', code: 'AESTHETIC', name: '医疗美容科', deptType: 'clinical', description: '医疗美容科' },

  // -- 其他临床专科补充 --
  { id: 'dept-ec-07', code: 'INTMED', name: '中西医结合科', deptType: 'clinical', description: '中西医结合科' },
  { id: 'dept-ec-08', code: 'CLINNUT', name: '临床营养科', deptType: 'clinical', description: '临床营养科' },
  { id: 'dept-ec-09', code: 'HD', name: '血透室', deptType: 'medical_tech', description: '血透室' },
  { id: 'dept-ec-10', code: 'ENDO', name: '内镜中心', deptType: 'medical_tech', description: '内镜中心' },
  { id: 'dept-ec-11', code: 'CEREBRO', name: '脑血管病科', deptType: 'clinical', description: '脑血管病科' },
  { id: 'dept-ec-12', code: 'EPILEPSY', name: '癫痫中心', deptType: 'clinical', description: '癫痫中心' },
  { id: 'dept-ec-13', code: 'HOSPICE', name: '安宁疗护科', deptType: 'clinical', description: '安宁疗护科' },

  // -- 医技补充 --
  { id: 'dept-tech-15', code: 'FUNC', name: '功能检查科', deptType: 'medical_tech', description: '功能检查科' },

  // -- 门诊与职能科室 --
  { id: 'dept-opd-01', code: 'OPD', name: '门诊部', deptType: 'functional', description: '门诊部' },
  { id: 'dept-opd-02', code: 'VIPOPD', name: '特需门诊', deptType: 'functional', description: '特需门诊' },
  { id: 'dept-opd-03', code: 'PE', name: '体检中心', deptType: 'functional', description: '体检中心' },
  { id: 'dept-adm-01', code: 'MEDAFF', name: '医务科', deptType: 'functional', description: '医务科' },
  { id: 'dept-adm-02', code: 'NURSING', name: '护理部', deptType: 'functional', description: '护理部' },
  { id: 'dept-adm-03', code: 'INFCTRL', name: '院感科', deptType: 'functional', description: '院感科' },

  // ===== 扩容新增（医技辅助 / 行政职能 / 临床补充）=====

  // -- 医技辅助科室补充 --
  { id: 'dept-tech-16', code: 'CTROOM', name: 'CT室', deptType: 'medical_tech', description: 'CT 平扫与增强扫描' },
  { id: 'dept-tech-17', code: 'MRIROOM', name: 'MRI室', deptType: 'medical_tech', description: '磁共振平扫与增强检查' },
  { id: 'dept-tech-18', code: 'PFT', name: '肺功能室', deptType: 'medical_tech', description: '肺通气/弥散功能、支气管激发试验' },
  { id: 'dept-tech-19', code: 'EEG', name: '脑电图室', deptType: 'medical_tech', description: '常规/动态脑电图、视频脑电监测' },
  { id: 'dept-tech-20', code: 'EMG', name: '肌电图室', deptType: 'medical_tech', description: '肌电图、神经传导速度测定' },
  { id: 'dept-tech-21', code: 'TCMRX', name: '中药房', deptType: 'medical_tech', description: '中药饮片及中成药调配' },
  { id: 'dept-tech-22', code: 'WESTRX', name: '西药房', deptType: 'medical_tech', description: '西药及中成药调配' },
  { id: 'dept-tech-23', code: 'OPDRX', name: '门诊药房', deptType: 'medical_tech', description: '门诊处方调剂与用药交代' },
  { id: 'dept-tech-24', code: 'WARDRX', name: '住院药房', deptType: 'medical_tech', description: '住院医嘱集中调配与配送' },
  { id: 'dept-tech-25', code: 'PIVAS', name: '静脉用药调配中心', deptType: 'medical_tech', description: '静脉用药集中调配与配伍审核' },
  { id: 'dept-tech-26', code: 'CSSD', name: '消毒供应中心', deptType: 'medical_tech', description: '复用器械清洗消毒与灭菌供应' },
  { id: 'dept-tech-27', code: 'OR', name: '手术室', deptType: 'medical_tech', description: '各科手术配合与麻醉实施场所' },
  { id: 'dept-tech-28', code: 'PHYSIO', name: '理疗科', deptType: 'medical_tech', description: '光、电、磁、热等物理因子治疗' },
  { id: 'dept-tech-29', code: 'REHABTECH', name: '康复治疗科', deptType: 'medical_tech', description: '运动治疗、作业治疗、言语吞咽治疗' },
  { id: 'dept-tech-30', code: 'LASER', name: '激光治疗室', deptType: 'medical_tech', description: '皮肤及体表良性病变激光治疗' },
  { id: 'dept-tech-31', code: 'HYPERTHERMIA', name: '热疗室', deptType: 'medical_tech', description: '肿瘤深部/浅部热疗' },

  // -- 行政职能科室 --
  { id: 'dept-adm-04', code: 'HOSPOFF', name: '院办', deptType: 'functional', description: '医院行政综合事务与文秘管理' },
  { id: 'dept-adm-05', code: 'PARTYOFF', name: '党办', deptType: 'functional', description: '党委办公室，党建与精神文明建设' },
  { id: 'dept-adm-06', code: 'QC', name: '质控科', deptType: 'functional', description: '医疗质量与病案质量监控' },
  { id: 'dept-adm-07', code: 'IT', name: '信息科', deptType: 'functional', description: 'HIS 与信息系统运维、数据管理' },
  { id: 'dept-adm-08', code: 'HR', name: '人事科', deptType: 'functional', description: '人员招聘、考核与档案管理' },
  { id: 'dept-adm-09', code: 'FIN', name: '财务科', deptType: 'functional', description: '财务核算、收费与成本管理' },
  { id: 'dept-adm-10', code: 'INSUR', name: '医保科', deptType: 'functional', description: '医保结算、医保政策与费用审核' },
  { id: 'dept-adm-11', code: 'EQUIP', name: '设备科', deptType: 'functional', description: '医疗设备采购、维护与计量管理' },
  { id: 'dept-adm-12', code: 'LOGISTICS', name: '后勤保障部', deptType: 'functional', description: '水电气、车辆、餐饮等后勤保障' },
  { id: 'dept-adm-13', code: 'SECURITY', name: '保卫科', deptType: 'functional', description: '治安消防与院内安全防范' },
  { id: 'dept-adm-14', code: 'RESEDU', name: '科教科', deptType: 'functional', description: '科研课题、继续教育与教学管理' },
  { id: 'dept-adm-15', code: 'PATREL', name: '医患沟通办', deptType: 'functional', description: '投诉接待与医患纠纷调处' },
  { id: 'dept-adm-16', code: 'AUDIT', name: '审计科', deptType: 'functional', description: '内部财务与经营审计' },
  { id: 'dept-adm-17', code: 'PROCURE', name: '采购中心', deptType: 'functional', description: '药品、耗材与设备集中采购' },

  // -- 临床专科补充 --
  { id: 'dept-int-12', code: 'ALLERGY', name: '变态反应科', deptType: 'clinical', description: '过敏原检测与过敏性疾病诊治' },
  { id: 'dept-int-13', code: 'OSTEO', name: '骨质疏松科', deptType: 'clinical', description: '骨密度评估与骨质疏松规范治疗' },
  { id: 'dept-sur-24', code: 'OTX', name: '器官移植科', deptType: 'clinical', description: '肾、肝等器官移植评估与随访' },
  { id: 'dept-sur-25', code: 'FNSU', name: '功能神经外科', deptType: 'clinical', description: '帕金森、癫痫等功能性神经疾病手术' },
  { id: 'dept-wch-17', code: 'CHILDHB', name: '儿童保健科', deptType: 'clinical', description: '儿童生长发育监测与保健指导' },
  { id: 'dept-wch-18', code: 'WOMHB', name: '妇女保健科', deptType: 'clinical', description: '妇女各期保健与两癌筛查' },
  { id: 'dept-wch-19', code: 'FAMPLAN', name: '计划生育科', deptType: 'clinical', description: '计划生育技术服务与避孕指导' },
  // ===== 扩容新增（2026-11-01，目标 160+） =====

  { id: 'dept-int-14', code: 'TROP', name: '热带病科', deptType: 'clinical', description: '热带与寄生虫感染性疾病诊治' },
  { id: 'dept-int-15', code: 'GERIMED', name: '老年医学科', deptType: 'clinical', description: '老年综合评估与多病共存管理' },
  { id: 'dept-psy-16', code: 'MEMORY', name: '记忆门诊', deptType: 'clinical', description: '认知功能筛查与记忆力障碍早期干预' },
  { id: 'dept-wch-20', code: 'PRENATAL', name: '产前诊断科', deptType: 'clinical', description: '产前筛查、遗传咨询与介入性产前诊断' },
  { id: 'dept-wch-21', code: 'PEDRESP', name: '小儿呼吸科', deptType: 'clinical', description: '儿童哮喘、肺炎与呼吸道疾病诊治' },
  { id: 'dept-wch-22', code: 'PEDGI', name: '小儿消化科', deptType: 'clinical', description: '儿童腹泻、腹痛与消化系统疾病诊治' },
  { id: 'dept-wch-23', code: 'PEDCARD', name: '小儿心血管科', deptType: 'clinical', description: '先天性心脏病与儿童心律失常诊治' },
  { id: 'dept-wch-24', code: 'PEDNEURO', name: '小儿神经科', deptType: 'clinical', description: '儿童癫痫、脑瘫与神经系统疾病诊治' },
  { id: 'dept-wch-25', code: 'PEDHEM', name: '小儿血液科', deptType: 'clinical', description: '儿童贫血、白血病与出凝血疾病诊治' },
  { id: 'dept-wch-26', code: 'PEDNEPH', name: '小儿肾病科', deptType: 'clinical', description: '儿童肾病综合征、肾炎与泌尿系统疾病诊治' },
  { id: 'dept-wch-27', code: 'PEDREHAB', name: '儿童康复科', deptType: 'clinical', description: '儿童运动、语言与认知发育康复训练' },
  { id: 'dept-sur-26', code: 'NIR', name: '神经介入科', deptType: 'clinical', description: '颅内动脉瘤、血管狭窄的介入诊疗' },
  { id: 'dept-sur-27', code: 'FOOTANKLE', name: '足踝外科', deptType: 'clinical', description: '足踝创伤、畸形矫正与运动损伤诊疗' },
  { id: 'dept-sur-28', code: 'ORTHTRAUMA', name: '创伤骨科', deptType: 'clinical', description: '四肢与骨盆骨折的复位内固定治疗' },
  { id: 'dept-sur-29', code: 'HANDSURG', name: '手外科', deptType: 'clinical', description: '手部创伤、显微修复与功能重建' },
  { id: 'dept-ec-14', code: 'LIVER', name: '肝病科', deptType: 'clinical', description: '病毒性肝炎、肝硬化与肝衰竭诊治' },
  { id: 'dept-tech-32', code: 'MICROLAB', name: '微生物检验室', deptType: 'medical_tech', description: '细菌培养、鉴定与药敏试验' },
  { id: 'dept-tech-33', code: 'BIOCHEM', name: '生化检验室', deptType: 'medical_tech', description: '肝肾功能、血糖血脂等生化项目检测' },
  { id: 'dept-tech-34', code: 'IMMUNOLAB', name: '免疫检验室', deptType: 'medical_tech', description: '免疫球蛋白、自身抗体与肿瘤标志物检测' },
  { id: 'dept-tech-35', code: 'MOLDX', name: '分子诊断室', deptType: 'medical_tech', description: 'PCR 核酸检测与基因变异分析' },
  { id: 'dept-tech-36', code: 'BMDROOM', name: '骨密度检查室', deptType: 'medical_tech', description: '双能 X 线骨密度测定与骨质疏松评估' },
  { id: 'dept-tech-37', code: 'CATHLAB', name: '心导管室', deptType: 'medical_tech', description: '冠脉造影、支架植入及心电生理检查' },
  { id: 'dept-tech-38', code: 'URODYN', name: '尿动力学检查室', deptType: 'medical_tech', description: '下尿路功能评估与神经源性膀胱检查' },
  { id: 'dept-adm-18', code: 'MEDREC', name: '病案室', deptType: 'functional', description: '病案归档、编码与首页质量管理' },
  { id: 'dept-adm-19', code: 'IRBOFF', name: '伦理委员会办公室', deptType: 'functional', description: '临床研究伦理审查与受试者权益保护' },
  { id: 'dept-adm-20', code: 'RESEARCH', name: '科研科', deptType: 'functional', description: '科研项目申报、经费与成果管理' },
  { id: 'dept-adm-21', code: 'TEACHING', name: '教学科', deptType: 'functional', description: '住院医师规范化培训与院校教学管理' },
  { id: 'dept-adm-22', code: 'PRICEOFF', name: '物价科', deptType: 'functional', description: '医疗服务价格项目维护与收费核查' },
  { id: 'dept-adm-23', code: 'UNION', name: '工会', deptType: 'functional', description: '职工权益维护与文体活动组织' },
  { id: 'dept-adm-24', code: 'YOUTH', name: '团委', deptType: 'functional', description: '青年团员管理与志愿服务组织' },

];

/**
 * 合并后端科室与前端统一科室
 * 以 EXTRA_DEPARTMENTS（168个）为基准，保持顺序和数量不变；
 * 后端同名为科室的 id/code/deptType/description 等字段会覆盖前端默认值，
 * 确保后端真实 ID 被保留，同时科室列表永远完整。
 */
export function mergeWithExtraDepts(depts: HisDepartment[]): HisDepartment[] {
  const byName = new Map<string, HisDepartment>();
  for (const d of depts) {
    byName.set(d.name, d);
  }
  return EXTRA_DEPARTMENTS.map((extraDept) => {
    const serverDept = byName.get(extraDept.name);
    if (serverDept) {
      return { ...extraDept, ...serverDept };
    }
    return extraDept;
  });
}

/**
 * 所有科室（168 个）的名称数组，用于仅需要科室名的筛选/下拉场景
 */
export const DEPARTMENT_NAMES: string[] = EXTRA_DEPARTMENTS.map((d) => d.name);

// ========== 科室别名分组 ==========
// 同一组内的科室互为别名：搜索命中任一成员，则整组都出现在结果中
// 医生筛选也按此分组：选某科室则返回整组医生
export const DEPT_ALIAS_GROUPS: string[][] = [
  // 精神心理组
  ['心理科', '精神心理科', '精神科', '临床心理科', '心身医学科', '精神卫生中心', '儿童精神科'],
  // 肛肠组
  ['肛肠科', '肛肠外科'],
  // 心血管组
  ['心血管内科', '心内科'],
  // 呼吸组
  ['呼吸内科', '呼吸科'],
  // 消化组
  ['消化内科', '消化科'],
  // 肾脏组
  ['肾内科', '肾脏内科', '肾病科'],
  // 内分泌组
  ['内分泌科', '内分泌与代谢科', '内分泌与代谢病科'],
  // 神经组
  ['神经内科', '神经科', '神经病学'],
  // 泌尿男科组
  ['泌尿外科', '男科'],
  // 普外组
  ['普通外科', '普外科'],
];

/** 科室名 → 全部别名（含自身）的映射 */
const DEPT_ALIAS_MAP: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const group of DEPT_ALIAS_GROUPS) {
    for (const name of group) {
      map.set(name, group);
    }
  }
  return map;
})();

/**
 * 获取某科室的全部别名科室名（含自身）；不在别名组中则返回仅含自身的数组
 */
export function getDeptAliases(deptName: string): string[] {
  return DEPT_ALIAS_MAP.get(deptName) ?? [deptName];
}

/**
 * 别名科室搜索扩展：给定搜索关键词，返回因别名匹配而需要额外加入结果的科室名集合
 * 用法：常规 name 匹配 + 别名扩展命中
 */
export function getAliasExpandedMatches(
  keyword: string,
  allDeptNames: string[],
): Set<string> {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return new Set(allDeptNames);

  const result = new Set<string>();
  // 1. 直接名称匹配
  for (const name of allDeptNames) {
    if (name.toLowerCase().includes(kw)) {
      result.add(name);
    }
  }
  // 2. 别名组扩展：任一别名命中则整组加入
  for (const group of DEPT_ALIAS_GROUPS) {
    const groupHit = group.some((name) => name.toLowerCase().includes(kw));
    if (groupHit) {
      for (const name of group) {
        if (allDeptNames.includes(name)) {
          result.add(name);
        }
      }
    }
  }
  return result;
}

export interface ClinicDepartmentOption {
  key: string;
  name: string;
}

const NAME_TO_KEY: Record<string, string> = {
  '精神科': 'psychiatry',
  '心理科': 'psychology',
  '精神心理科': 'psycho-psychology',
  '临床心理科': 'clinical-psychology',
  '心身医学科': 'psychosomatic-medicine',
  '老年精神科': 'geriatric-psychiatry',
  '儿童精神科': 'child-psychiatry',
  '成瘾医学科': 'addiction-medicine',
  '成瘾科': 'addiction',
  '精神卫生中心': 'mental-health-center',
  '精神药理学': 'psychopharmacology',
  '心理治疗': 'psychotherapy',
  '睡眠医学科': 'sleep-medicine',
  '精神康复科': 'rehabilitation-psychiatry',
  'MECT治疗室': 'mect-treatment',
  'rTMS治疗室': 'rtms-treatment',
  '神经内科': 'neurology',
  '神经科': 'neurology-dept',
  '神经病学': 'neurology-science',
  '心内科': 'cardiology',
  '心血管内科': 'cardiovascular-medicine',
  '呼吸内科': 'respiratory',
  '呼吸科': 'respiratory-dept',
  '消化内科': 'gastroenterology',
  '消化科': 'gastroenterology-dept',
  '肾内科': 'nephrology',
  '肾脏内科': 'kidney-medicine',
  '肾病科': 'kidney-disease',
  '内分泌科': 'endocrinology',
  '内分泌与代谢科': 'endocrinology-metabolism',
  '血液内科': 'hematology',
  '感染科': 'infectious-disease',
  '风湿免疫科': 'rheumatology',
  '普外科': 'general-surgery',
  '神经外科': 'neurosurgery',
  '骨科': 'orthopedics',
  '泌尿外科': 'urology',
  '胸外科': 'thoracic-surgery',
  '肿瘤科': 'oncology',
  '肛肠科': 'colorectal-surgery',
  '肛肠外科': 'anorectal-surgery',
  '妇产科': 'obstetrics-gynecology',
  '儿科': 'pediatrics',
  '眼科': 'ophthalmology',
  '耳鼻喉科': 'ent',
  '口腔科': 'stomatology',
  '皮肤科': 'dermatology',
  '急诊科': 'emergency',
  'ICU': 'icu',
  '重症医学科': 'intensive-care',
  '康复医学科': 'rehabilitation',
  '中医科': 'tcm',
  '针灸推拿科': 'acupuncture-tuina',
  '麻醉科': 'anesthesiology',
  '药剂科': 'pharmacy',
  '检验科': 'laboratory',
  '放射科': 'radiology',
  '超声科': 'ultrasound',
  '心电图室': 'ecg-room',
  '病理科': 'pathology',
  '营养科': 'nutrition',
  '影像科': 'medical-imaging',
  '整形外科': 'plastic-surgery',
  '减重代谢外科': 'bariatric-surgery',
  '甲状腺外科': 'thyroid-surgery',
  '结直肠外科': 'colorectal-surgery-crs',
  '脊柱外科': 'spine-surgery',
  '关节外科': 'joint-surgery',
  '运动医学科': 'sports-medicine',
  '手足外科': 'hand-foot-surgery',
  '创面修复科': 'wound-repair',
  '妇科': 'gynecology',
  '产科': 'obstetrics',
  '生殖医学科': 'reproductive-medicine',
  '小儿外科': 'pediatric-surgery',
  '优生优育科': 'eugenics',
  '遗传咨询门诊': 'genetic-counseling',
  '医疗美容科': 'medical-aesthetics',
  '中西医结合科': 'integrative-medicine',
  '临床营养科': 'clinical-nutrition',
  '血透室': 'hemodialysis',
  '内镜中心': 'endoscopy-center',
  '脑血管病科': 'cerebrovascular',
  '癫痫中心': 'epilepsy-center',
  '安宁疗护科': 'hospice-care',
  '功能检查科': 'functional-examination',
  '门诊部': 'outpatient-department',
  '特需门诊': 'vip-outpatient',
  '体检中心': 'health-checkup',
  '医务科': 'medical-affairs',
  '护理部': 'nursing-department',
  '院感科': 'infection-control',
  'CT室': 'ct-room',
  'MRI室': 'mri-room',
  '肺功能室': 'pulmonary-function',
  '脑电图室': 'eeg-room',
  '肌电图室': 'emg-room',
  '中药房': 'tcm-pharmacy',
  '西药房': 'western-pharmacy',
  '门诊药房': 'outpatient-pharmacy',
  '住院药房': 'inpatient-pharmacy',
  '静脉用药调配中心': 'pivas',
  '消毒供应中心': 'cssd',
  '手术室': 'operating-room',
  '理疗科': 'physiotherapy',
  '康复治疗科': 'rehabilitation-therapy',
  '激光治疗室': 'laser-room',
  '热疗室': 'hyperthermia-room',
  '院办': 'hospital-office',
  '党办': 'party-office',
  '质控科': 'quality-control',
  '信息科': 'information-tech',
  '人事科': 'human-resources',
  '财务科': 'finance',
  '医保科': 'medical-insurance',
  '设备科': 'equipment',
  '后勤保障部': 'logistics',
  '保卫科': 'security',
  '科教科': 'research-education',
  '医患沟通办': 'patient-relations',
  '审计科': 'audit',
  '采购中心': 'procurement',
  '变态反应科': 'allergy',
  '骨质疏松科': 'osteoporosis',
  '器官移植科': 'organ-transplant',
  '功能神经外科': 'functional-neurosurgery',
  '儿童保健科': 'child-health',
  '妇女保健科': 'women-health',
  '计划生育科': 'family-planning',
  '热带病科': 'trop',
  '老年医学科': 'gerimed',
  '记忆门诊': 'memory',
  '产前诊断科': 'prenatal',
  '小儿呼吸科': 'pedresp',
  '小儿消化科': 'pedgi',
  '小儿心血管科': 'pedcard',
  '小儿神经科': 'pedneuro',
  '小儿血液科': 'pedhem',
  '小儿肾病科': 'pedneph',
  '儿童康复科': 'pedrehab',
  '神经介入科': 'nir',
  '足踝外科': 'footankle',
  '创伤骨科': 'orthtrauma',
  '手外科': 'handsurg',
  '肝病科': 'liver',
  '微生物检验室': 'microlab',
  '生化检验室': 'biochem',
  '免疫检验室': 'immunolab',
  '分子诊断室': 'moldx',
  '骨密度检查室': 'bmdroom',
  '心导管室': 'cathlab',
  '尿动力学检查室': 'urodyn',
  '病案室': 'medrec',
  '伦理委员会办公室': 'irboff',
  '科研科': 'research',
  '教学科': 'teaching',
  '物价科': 'priceoff',
  '工会': 'union',
  '团委': 'youth',
};

export const CLINIC_DEPARTMENTS: ClinicDepartmentOption[] = EXTRA_DEPARTMENTS.map(
  (d) => ({
    key: NAME_TO_KEY[d.name] ?? d.code.toLowerCase(),
    name: d.name,
  }),
);

export function getClinicDepartmentName(key: string): string {
  if (!key) return '';
  const found = CLINIC_DEPARTMENTS.find((d) => d.key === key);
  if (found?.name) return found.name;
  // 兜底：老英文科室代码再经 department-map 转中文；仍识别不出才回退原 key
  const mapped = getDepartmentDisplayName(key);
  return mapped && mapped !== '-' ? mapped : key;
}

export function getClinicDepartmentDisplay(
  department: string,
  departments?: string[],
): string {
  if (departments && departments.length > 0) {
    const names = departments.map((k) => getClinicDepartmentName(k));
    if (names.length === 1) return names[0];
    return names.join('、');
  }
  if (department && department.includes(',')) {
    const keys = department.split(',').filter(Boolean);
    const names = keys.map((k) => getClinicDepartmentName(k.trim()));
    if (names.length === 1) return names[0];
    return names.join('、');
  }
  return department ? getClinicDepartmentName(department) || department : '';
}

export function isMultiConsult(department: string, departments?: string[]): boolean {
  if (departments && departments.length > 1) return true;
  if (department && department.includes(',')) return true;
  return false;
}

const DEPT_ICON_RULES: Array<{ pattern: RegExp; icon: string; color: string }> = [
  { pattern: /精神|心理|心身|成瘾|睡眠|MECT|rTMS|康复/, icon: 'Brain', color: '#805ad5' },
  { pattern: /神经/, icon: 'Brain', color: '#805ad5' },
  { pattern: /心内|心血管|心脏|心胸/, icon: 'Heart', color: '#e53e3e' },
  { pattern: /呼吸|肺/, icon: 'Wind', color: '#3182ce' },
  { pattern: /消化|胃肠|肝胆|脾胃/, icon: 'UtensilsCrossed', color: '#dd6b20' },
  { pattern: /肾内|泌尿|肾病|肾脏|尿动力/, icon: 'Droplets', color: '#3182ce' },
  { pattern: /内分泌|代谢|糖尿病|甲亢|甲减/, icon: 'Pill', color: '#d69e2e' },
  { pattern: /血液|血/, icon: 'Droplet', color: '#c53030' },
  { pattern: /感染|传染/, icon: 'Bug', color: '#c05621' },
  { pattern: /风湿|免疫/, icon: 'Shield', color: '#319795' },
  { pattern: /全科|老年/, icon: 'Stethoscope', color: '#2c5282' },
  { pattern: /普外|外科/, icon: 'Scissors', color: '#c53030' },
  { pattern: /骨科|骨伤/, icon: 'Bone', color: '#a0aec0' },
  { pattern: /胸外|肿瘤|肿瘤科/, icon: 'Target', color: '#b83280' },
  { pattern: /肛肠/, icon: 'Activity', color: '#dd6b20' },
  { pattern: /妇产|产科|妇科/, icon: 'Baby', color: '#d53f8c' },
  { pattern: /儿科|儿童|小儿/, icon: 'Baby', color: '#ed64a6' },
  { pattern: /眼科|视光|眼底/, icon: 'Eye', color: '#3182ce' },
  { pattern: /耳鼻喉|耳鼻咽喉|听力|咽喉/, icon: 'Ear', color: '#38a169' },
  { pattern: /皮肤/, icon: 'Hand', color: '#38b2ac' },
  { pattern: /口腔|牙科|牙体|牙髓|正畸|种植/, icon: 'Sparkles', color: '#d69e2e' },
  { pattern: /急诊|急救|ICU|重症/, icon: 'Siren', color: '#c53030' },
  { pattern: /康复/, icon: 'Dumbbell', color: '#38a169' },
  { pattern: /中医|中药|针灸|推拿|骨伤/, icon: 'Leaf', color: '#38a169' },
  { pattern: /放射|影像|CT|MRI|核医学|介入/, icon: 'ScanLine', color: '#718096' },
  { pattern: /检验|化验|输血/, icon: 'FlaskConical', color: '#d69e2e' },
  { pattern: /超声|B超|彩超|心电|心电图|脑电图|肌电|肺功能/, icon: 'Activity', color: '#319795' },
  { pattern: /病理/, icon: 'Microscope', color: '#805ad5' },
  { pattern: /药剂|药学|药房|药/, icon: 'Pill', color: '#38a169' },
  { pattern: /营养|营养师/, icon: 'Apple', color: '#38a169' },
  { pattern: /康复治疗|理疗|物理治疗/, icon: 'Dumbbell', color: '#68d391' },
  { pattern: /病案|病历|病史/, icon: 'FileText', color: '#718096' },
  { pattern: /伦理/, icon: 'Scale', color: '#805ad5' },
  { pattern: /科研|研究|实验室/, icon: 'FlaskConical', color: '#4a5568' },
  { pattern: /教学|教育|培训/, icon: 'GraduationCap', color: '#2b6cb0' },
  { pattern: /物价|财务|收费|结算|医保/, icon: 'DollarSign', color: '#38a169' },
  { pattern: /工会/, icon: 'Users', color: '#dd6b20' },
  { pattern: /团委|青年/, icon: 'HeartHandshake', color: '#ed64a6' },
  { pattern: /护理|护士|门诊|导诊/, icon: 'HeartPulse', color: '#fc8181' },
  { pattern: /行政|办公|院长|主任|人事|宣传|信息/, icon: 'Building2', color: '#a0aec0' },
  { pattern: /供应|消毒|设备|维修/, icon: 'Wrench', color: '#718096' },
  { pattern: /内窥镜|内镜|腔镜/, icon: 'Camera', color: '#4299e1' },
];

export function getDeptIconName(deptName: string): { icon: string; color: string } {
  for (const rule of DEPT_ICON_RULES) {
    if (rule.pattern.test(deptName)) {
      return { icon: rule.icon, color: rule.color };
    }
  }
  return { icon: 'Building2', color: '#a0aec0' };
}

export default EXTRA_DEPARTMENTS;
