// 手术操作字典（ICD-9-CM-3 国家临床版3.0 章节体系）
// 依据：ICD-9-CM-3 手术操作分类、《全国医疗服务项目技术规范（2023版）》、《医疗机构手术分级管理办法》

export interface SurgeryItem {
  id: string;           // 唯一ID：surg_0001 递增
  name: string;         // 手术名称（中文全称）
  icd9Code: string;     // ICD-9-CM-3 编码（如 47.09）
  chapter: string;      // 所属章节名称
  chapterCode: string;  // 章节编码范围（如 "42-54"）
  system: string;       // 所属系统（如"消化系统"）
  grade: '一级' | '二级' | '三级' | '四级';  // 手术分级
  price?: number;       // 参考价格（元），可选
  aliases?: string[];   // 别名/简称，用于搜索匹配
}

export const SURGERY_CATALOG: SurgeryItem[] = [
  // ==================== 第0章 操作和介入 ====================
  { id: 'surg_0001', name: '经皮冠状动脉介入治疗(PCI)', icd9Code: '00.66', chapter: '操作和介入', chapterCode: '00', system: '心血管系统', grade: '四级', price: 25000 },
  { id: 'surg_0002', name: '经皮腔内血管成形术(PTA)', icd9Code: '00.61', chapter: '操作和介入', chapterCode: '00', system: '心血管系统', grade: '三级', price: 12000 },
  { id: 'surg_0003', name: '冠状动脉支架植入术', icd9Code: '00.66', chapter: '操作和介入', chapterCode: '00', system: '心血管系统', grade: '四级', price: 30000 },
  { id: 'surg_0004', name: '颈动脉支架植入术', icd9Code: '00.63', chapter: '操作和介入', chapterCode: '00', system: '神经系统', grade: '四级', price: 28000 },
  { id: 'surg_0005', name: '颅内动脉瘤栓塞术', icd9Code: '00.55', chapter: '操作和介入', chapterCode: '00', system: '神经系统', grade: '四级', price: 80000 },
  { id: 'surg_0006', name: '经导管动脉化疗栓塞术(TACE)', icd9Code: '00.52', chapter: '操作和介入', chapterCode: '00', system: '消化系统', grade: '三级', price: 15000 },
  { id: 'surg_0007', name: '内镜下逆行胰胆管造影(ERCP)', icd9Code: '00.51', chapter: '操作和介入', chapterCode: '00', system: '消化系统', grade: '三级', price: 8000 },
  { id: 'surg_0008', name: '支气管动脉栓塞术', icd9Code: '00.53', chapter: '操作和介入', chapterCode: '00', system: '呼吸系统', grade: '三级', price: 12000 },
  { id: 'surg_0009', name: '经颈静脉肝内门体分流术(TIPS)', icd9Code: '00.54', chapter: '操作和介入', chapterCode: '00', system: '消化系统', grade: '四级', price: 50000 },
  { id: 'surg_0010', name: '下腔静脉滤器植入术', icd9Code: '00.60', chapter: '操作和介入', chapterCode: '00', system: '心血管系统', grade: '三级', price: 18000 },
  { id: 'surg_0011', name: '射频消融术(心脏)', icd9Code: '00.50', chapter: '操作和介入', chapterCode: '00', system: '心血管系统', grade: '四级', price: 35000 },
  { id: 'surg_0012', name: '主动脉夹层腔内修复术', icd9Code: '00.62', chapter: '操作和介入', chapterCode: '00', system: '心血管系统', grade: '四级', price: 120000 },

  // ==================== 第1章 神经系统手术(01-05) ====================
  { id: 'surg_0013', name: '开颅血肿清除术', icd9Code: '01.39', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 15000 },
  { id: 'surg_0014', name: '颅骨切除术', icd9Code: '01.25', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 12000 },
  { id: 'surg_0015', name: '脑肿瘤切除术', icd9Code: '01.59', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 30000 },
  { id: 'surg_0016', name: '脑室腹腔分流术(V-P分流)', icd9Code: '02.34', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 20000 },
  { id: 'surg_0017', name: '颅内动脉瘤夹闭术', icd9Code: '03.51', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 50000 },
  { id: 'surg_0018', name: '垂体瘤切除术(经鼻蝶入路)', icd9Code: '07.62', chapter: '神经系统手术', chapterCode: '01-05', system: '内分泌系统', grade: '四级', price: 35000 },
  { id: 'surg_0019', name: '脊髓肿瘤切除术', icd9Code: '03.40', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 40000 },
  { id: 'surg_0020', name: '三叉神经半月节封闭术', icd9Code: '04.05', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '二级', price: 2000 },
  { id: 'surg_0021', name: '颅骨修补术', icd9Code: '02.03', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 25000 },
  { id: 'surg_0022', name: '硬脑膜修补术', icd9Code: '02.12', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 10000 },
  { id: 'surg_0023', name: '脑脓肿切开引流术', icd9Code: '01.31', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 12000 },
  { id: 'surg_0024', name: '高血压脑出血钻孔引流术', icd9Code: '01.39', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '二级', price: 8000 },
  { id: 'surg_0025', name: '脑膜瘤切除术', icd9Code: '01.51', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 35000 },
  { id: 'surg_0026', name: '胶质瘤切除术', icd9Code: '01.59', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 40000 },
  { id: 'surg_0027', name: '听神经瘤切除术', icd9Code: '04.01', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 45000 },
  { id: 'surg_0028', name: '三叉神经痛微血管减压术', icd9Code: '04.05', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 30000 },
  { id: 'surg_0029', name: '面肌痉挛微血管减压术', icd9Code: '04.05', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 30000 },
  { id: 'surg_0030', name: '脊柱裂修补术', icd9Code: '03.71', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 20000 },
  { id: 'surg_0031', name: '脊髓空洞引流术', icd9Code: '03.71', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 35000 },
  { id: 'surg_0032', name: '周围神经吻合术', icd9Code: '04.60', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '三级', price: 15000 },
  { id: 'surg_0033', name: '神经松解术', icd9Code: '04.60', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '二级', price: 5000 },
  { id: 'surg_0034', name: '脑室外引流术', icd9Code: '02.21', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '二级', price: 6000 },
  { id: 'surg_0035', name: '慢性硬膜下血肿钻孔引流术', icd9Code: '01.31', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '二级', price: 5000 },
  { id: 'surg_0036', name: '大脑半球切除术', icd9Code: '01.52', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 60000 },
  { id: 'surg_0037', name: '胼胝体切开术', icd9Code: '01.32', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 45000 },
  { id: 'surg_0038', name: '迷走神经刺激器植入术', icd9Code: '04.07', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 120000 },
  { id: 'surg_0039', name: '脑深部电刺激术(DBS)', icd9Code: '02.93', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '四级', price: 200000 },
  { id: 'surg_0040', name: '腰椎穿刺术', icd9Code: '03.31', chapter: '神经系统手术', chapterCode: '01-05', system: '神经系统', grade: '一级', price: 300 },

  // ==================== 第2章 内分泌系统手术(06-07) ====================
  { id: 'surg_0041', name: '甲状腺次全切除术', icd9Code: '06.39', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 8000 },
  { id: 'surg_0042', name: '甲状腺癌根治术', icd9Code: '06.4', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 15000 },
  { id: 'surg_0043', name: '甲状旁腺切除术', icd9Code: '06.89', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 12000 },
  { id: 'surg_0044', name: '肾上腺切除术', icd9Code: '07.22', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 18000 },
  { id: 'surg_0045', name: '垂体切除术(经颅入路)', icd9Code: '07.61', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '四级', price: 40000 },
  { id: 'surg_0046', name: '甲状腺腺瘤切除术', icd9Code: '06.32', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '二级', price: 5000 },
  { id: 'surg_0047', name: '甲状腺全切除术', icd9Code: '06.4', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 12000 },
  { id: 'surg_0048', name: '腔镜下甲状腺切除术', icd9Code: '06.39', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 15000 },
  { id: 'surg_0049', name: '甲状旁腺腺瘤切除术', icd9Code: '06.81', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 10000 },
  { id: 'surg_0050', name: '肾上腺腺瘤切除术', icd9Code: '07.21', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 16000 },
  { id: 'surg_0051', name: '肾上腺嗜铬细胞瘤切除术', icd9Code: '07.22', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '四级', price: 25000 },
  { id: 'surg_0052', name: '胰岛细胞瘤切除术', icd9Code: '07.42', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '四级', price: 20000 },
  { id: 'surg_0053', name: '胰腺部分切除术', icd9Code: '07.49', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '四级', price: 30000 },
  { id: 'surg_0054', name: '甲状腺舌管囊肿切除术', icd9Code: '06.7', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '二级', price: 4000 },
  { id: 'surg_0055', name: '胸腺切除术', icd9Code: '07.81', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 18000 },

  // ==================== 第3章 眼部手术(08-16) ====================
  { id: 'surg_0056', name: '白内障超声乳化吸除术', icd9Code: '13.41', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 6000 },
  { id: 'surg_0057', name: '白内障囊外摘除术', icd9Code: '13.59', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0058', name: '人工晶状体植入术', icd9Code: '13.72', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 5000 },
  { id: 'surg_0059', name: '青光眼小梁切除术', icd9Code: '12.64', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 5000 },
  { id: 'surg_0060', name: '视网膜脱离复位术', icd9Code: '14.49', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 10000 },
  { id: 'surg_0061', name: '玻璃体切割术', icd9Code: '14.79', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '四级', price: 18000 },
  { id: 'surg_0062', name: '斜视矫正术', icd9Code: '15.3', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 4000 },
  { id: 'surg_0063', name: '眼睑整形术', icd9Code: '08.89', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0064', name: '泪囊鼻腔吻合术', icd9Code: '09.81', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 4000 },
  { id: 'surg_0065', name: '角膜移植术', icd9Code: '11.63', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '四级', price: 30000 },
  { id: 'surg_0066', name: '双眼皮成形术(重睑术)', icd9Code: '08.89', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '一级', price: 5000 },
  { id: 'surg_0067', name: '眼袋切除术', icd9Code: '08.89', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 6000 },
  { id: 'surg_0068', name: '眼睑内翻矫正术', icd9Code: '08.49', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0069', name: '眼睑外翻矫正术', icd9Code: '08.49', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0070', name: '翼状胬肉切除术', icd9Code: '11.39', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '一级', price: 1500 },
  { id: 'surg_0071', name: '青光眼虹膜周切术', icd9Code: '12.12', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0072', name: '白内障囊内摘除术', icd9Code: '13.52', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 2000 },
  { id: 'surg_0073', name: '睫状体光凝术', icd9Code: '12.79', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 5000 },
  { id: 'surg_0074', name: '视网膜激光光凝术', icd9Code: '14.24', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0075', name: '眼内容物剜除术', icd9Code: '16.49', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 5000 },
  { id: 'surg_0076', name: '眼球摘除术', icd9Code: '16.49', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 4000 },
  { id: 'surg_0077', name: '义眼座植入术', icd9Code: '16.99', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 8000 },
  { id: 'surg_0078', name: '结膜瓣遮盖术', icd9Code: '11.59', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 2000 },
  { id: 'surg_0079', name: '角膜裂伤缝合术', icd9Code: '11.53', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0080', name: '泪小管吻合术', icd9Code: '09.73', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 6000 },
  { id: 'surg_0081', name: '眼眶肿瘤切除术', icd9Code: '16.09', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '四级', price: 20000 },
  { id: 'surg_0082', name: '上睑下垂矫正术', icd9Code: '08.34', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '二级', price: 5000 },
  { id: 'surg_0083', name: '近视激光矫正术(LASIK)', icd9Code: '11.71', chapter: '眼部手术', chapterCode: '08-16', system: '感觉器官', grade: '三级', price: 12000 },

  // ==================== 第4章 耳部手术(18-20) ====================
  { id: 'surg_0084', name: '鼓膜修补术', icd9Code: '19.4', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '二级', price: 5000 },
  { id: 'surg_0085', name: '乳突根治术', icd9Code: '20.49', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '三级', price: 10000 },
  { id: 'surg_0086', name: '人工耳蜗植入术', icd9Code: '20.96', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '四级', price: 150000 },
  { id: 'surg_0087', name: '镫骨切除术', icd9Code: '19.19', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '三级', price: 12000 },
  { id: 'surg_0088', name: '外耳道成形术', icd9Code: '18.5', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '三级', price: 10000 },
  { id: 'surg_0089', name: '鼓膜切开置管术', icd9Code: '20.01', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '二级', price: 2000 },
  { id: 'surg_0090', name: '鼓室成形术', icd9Code: '19.4', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '三级', price: 12000 },
  { id: 'surg_0091', name: '听骨链重建术', icd9Code: '19.19', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '三级', price: 15000 },
  { id: 'surg_0092', name: '耳前瘘管切除术', icd9Code: '18.5', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '二级', price: 3000 },
  { id: 'surg_0093', name: '耳廓假性囊肿切除术', icd9Code: '18.5', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '一级', price: 1000 },
  { id: 'surg_0094', name: '内耳开窗术', icd9Code: '19.09', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '四级', price: 25000 },
  { id: 'surg_0095', name: '中耳癌根治术', icd9Code: '20.49', chapter: '耳部手术', chapterCode: '18-20', system: '感觉器官', grade: '四级', price: 30000 },

  // ==================== 第5章 鼻、口、咽部手术(21-29) ====================
  { id: 'surg_0096', name: '扁桃体切除术', icd9Code: '28.3', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 5000 },
  { id: 'surg_0097', name: '鼻中隔偏曲矫正术', icd9Code: '21.5', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 6000 },
  { id: 'surg_0098', name: '鼻息肉切除术', icd9Code: '21.3', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 5000 },
  { id: 'surg_0099', name: '鼻窦炎根治术(鼻内镜下)', icd9Code: '22.51', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '三级', price: 12000 },
  { id: 'surg_0100', name: '唇裂修补术', icd9Code: '27.54', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '消化系统', grade: '三级', price: 8000 },
  { id: 'surg_0101', name: '腭裂修补术', icd9Code: '27.62', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '消化系统', grade: '三级', price: 10000 },
  { id: 'surg_0102', name: '舌切除术', icd9Code: '25.2', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '消化系统', grade: '三级', price: 12000 },
  { id: 'surg_0103', name: '腮腺切除术', icd9Code: '26.29', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '消化系统', grade: '三级', price: 10000 },
  { id: 'surg_0104', name: '下颌骨骨折切开复位内固定术', icd9Code: '76.76', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '肌肉骨骼系统', grade: '三级', price: 15000 },
  { id: 'surg_0105', name: '腺样体切除术', icd9Code: '28.6', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 5000 },
  { id: 'surg_0106', name: '鼻骨骨折复位术', icd9Code: '21.7', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 3000 },
  { id: 'surg_0107', name: '鼻甲部分切除术', icd9Code: '21.69', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 4000 },
  { id: 'surg_0108', name: '鼻窦炎上颌窦根治术(Caldwell-Luc)', icd9Code: '22.31', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 5000 },
  { id: 'surg_0109', name: '喉癌根治术', icd9Code: '30.4', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '四级', price: 30000 },
  { id: 'surg_0110', name: '声带息肉切除术', icd9Code: '30.09', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '二级', price: 4000 },
  { id: 'surg_0111', name: '腭咽成形术(UPPP)', icd9Code: '27.69', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '呼吸系统', grade: '三级', price: 10000 },
  { id: 'surg_0112', name: '颌下腺切除术', icd9Code: '26.32', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '消化系统', grade: '二级', price: 6000 },
  { id: 'surg_0113', name: '舌下腺切除术', icd9Code: '26.32', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '消化系统', grade: '二级', price: 5000 },
  { id: 'surg_0114', name: '口腔颌面部囊肿切除术', icd9Code: '27.3', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '消化系统', grade: '一级', price: 2000 },
  { id: 'surg_0115', name: '颞下颌关节成形术', icd9Code: '76.5', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '肌肉骨骼系统', grade: '四级', price: 25000 },
  { id: 'surg_0116', name: '隆鼻术', icd9Code: '21.89', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '感觉器官', grade: '二级', price: 8000 },
  { id: 'surg_0117', name: '鼻再造术', icd9Code: '21.89', chapter: '鼻口咽部手术', chapterCode: '21-29', system: '感觉器官', grade: '四级', price: 30000 },

  // ==================== 第6章 呼吸系统手术(30-34) ====================
  { id: 'surg_0118', name: '肺叶切除术', icd9Code: '32.49', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 25000 },
  { id: 'surg_0119', name: '全肺切除术', icd9Code: '32.5', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '四级', price: 35000 },
  { id: 'surg_0120', name: '肺段切除术', icd9Code: '32.39', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 28000 },
  { id: 'surg_0121', name: '肺癌根治术', icd9Code: '32.49', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '四级', price: 40000 },
  { id: 'surg_0122', name: '肺大疱切除术', icd9Code: '32.21', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 15000 },
  { id: 'surg_0123', name: '胸腔闭式引流术', icd9Code: '34.04', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '二级', price: 2000 },
  { id: 'surg_0124', name: '纵隔肿瘤切除术', icd9Code: '34.3', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '四级', price: 30000 },
  { id: 'surg_0125', name: '气管切开术', icd9Code: '31.1', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '二级', price: 2000 },
  { id: 'surg_0126', name: '支气管镜检查术', icd9Code: '33.42', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '二级', price: 1500 },
  { id: 'surg_0127', name: '肺楔形切除术', icd9Code: '32.29', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 20000 },
  { id: 'surg_0128', name: '肺脓肿切开引流术', icd9Code: '33.93', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 15000 },
  { id: 'surg_0129', name: '胸膜剥脱术', icd9Code: '34.59', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 18000 },
  { id: 'surg_0130', name: '胸廓成形术', icd9Code: '34.79', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 20000 },
  { id: 'surg_0131', name: '肺移植术', icd9Code: '33.6', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '四级', price: 300000 },
  { id: 'surg_0132', name: '食管气管瘘修补术', icd9Code: '31.79', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '四级', price: 35000 },
  { id: 'surg_0133', name: '膈疝修补术', icd9Code: '34.93', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 15000 },
  { id: 'surg_0134', name: '胸腺瘤切除术', icd9Code: '07.81', chapter: '呼吸系统手术', chapterCode: '30-34', system: '内分泌系统', grade: '三级', price: 20000 },
  { id: 'surg_0135', name: '胸腔镜下肺大疱切除术', icd9Code: '32.21', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 18000 },
  { id: 'surg_0136', name: '肺囊肿切除术', icd9Code: '32.29', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 18000 },
  { id: 'surg_0137', name: '脓胸清除术', icd9Code: '34.09', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '三级', price: 15000 },
  { id: 'surg_0138', name: '肺减容术', icd9Code: '32.29', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '四级', price: 50000 },
  { id: 'surg_0139', name: '气管成形术', icd9Code: '31.79', chapter: '呼吸系统手术', chapterCode: '30-34', system: '呼吸系统', grade: '四级', price: 40000 },

  // ==================== 第7章 心血管系统手术(35-39) ====================
  { id: 'surg_0140', name: '冠状动脉旁路移植术(CABG)', icd9Code: '36.19', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 80000, aliases: ['冠脉搭桥', '冠脉搭桥术', 'CABG', '冠状动脉搭桥'] },
  { id: 'surg_0141', name: '心脏瓣膜置换术(主动脉瓣)', icd9Code: '35.21', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 80000 },
  { id: 'surg_0142', name: '心脏瓣膜置换术(二尖瓣)', icd9Code: '35.23', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 80000 },
  { id: 'surg_0143', name: '心脏瓣膜成形术', icd9Code: '35.12', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 60000 },
  { id: 'surg_0144', name: '先天性心脏病修补术', icd9Code: '35.71', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 50000 },
  { id: 'surg_0145', name: '房间隔缺损修补术', icd9Code: '35.51', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 40000 },
  { id: 'surg_0146', name: '室间隔缺损修补术', icd9Code: '35.62', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 45000 },
  { id: 'surg_0147', name: '法洛四联症根治术', icd9Code: '35.81', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 80000 },
  { id: 'surg_0148', name: '心包剥脱术', icd9Code: '37.31', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 30000 },
  { id: 'surg_0149', name: '心脏起搏器植入术(永久)', icd9Code: '37.83', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '三级', price: 30000 },
  { id: 'surg_0150', name: '射频消融术(心内)', icd9Code: '37.34', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 40000 },
  { id: 'surg_0151', name: '主动脉瘤切除术', icd9Code: '38.44', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 80000 },
  { id: 'surg_0152', name: '心脏移植术', icd9Code: '37.51', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 300000 },
  { id: 'surg_0153', name: '大隐静脉高位结扎剥脱术', icd9Code: '38.59', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '二级', price: 5000 },
  { id: 'surg_0154', name: '动脉导管未闭结扎术', icd9Code: '38.85', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '三级', price: 20000 },
  { id: 'surg_0155', name: '主动脉夹层手术', icd9Code: '38.45', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 150000 },
  { id: 'surg_0156', name: '颈动脉内膜剥脱术', icd9Code: '38.12', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 30000 },
  { id: 'surg_0157', name: '下肢动脉旁路移植术', icd9Code: '39.29', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 25000 },
  { id: 'surg_0158', name: '深静脉血栓取栓术', icd9Code: '38.99', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '三级', price: 12000 },
  { id: 'surg_0159', name: '动脉瘤切除人造血管移植术', icd9Code: '38.48', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 60000 },
  { id: 'surg_0160', name: '心脏肿瘤切除术', icd9Code: '37.33', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 60000 },
  { id: 'surg_0161', name: '三尖瓣置换术', icd9Code: '35.27', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 80000 },
  { id: 'surg_0162', name: '肺动脉瓣狭窄矫治术', icd9Code: '35.35', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 50000 },
  { id: 'surg_0163', name: '主动脉弓置换术', icd9Code: '38.45', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 120000 },
  { id: 'surg_0164', name: '静脉曲张激光闭合术', icd9Code: '38.59', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '二级', price: 6000 },
  { id: 'surg_0165', name: '动静脉内瘘成形术', icd9Code: '39.27', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '二级', price: 3000 },
  { id: 'surg_0166', name: 'IABP主动脉内球囊反搏术', icd9Code: '37.68', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '四级', price: 15000 },
  { id: 'surg_0167', name: '心包穿刺引流术', icd9Code: '37.01', chapter: '心血管系统手术', chapterCode: '35-39', system: '心血管系统', grade: '二级', price: 2000 },

  // ==================== 第8章 造血和淋巴系统手术(40-41) ====================
  { id: 'surg_0168', name: '脾切除术', icd9Code: '41.5', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 12000 },
  { id: 'surg_0169', name: '淋巴结清扫术', icd9Code: '40.3', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 8000 },
  { id: 'surg_0170', name: '骨髓穿刺活检术', icd9Code: '40.11', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '一级', price: 500 },
  { id: 'surg_0171', name: '淋巴管造影术', icd9Code: '40.54', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '二级', price: 2000 },
  { id: 'surg_0172', name: '脾脏修补术', icd9Code: '41.43', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 10000 },
  { id: 'surg_0173', name: '脾部分切除术', icd9Code: '41.42', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 15000 },
  { id: 'surg_0174', name: '腋窝淋巴结清扫术', icd9Code: '40.3', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 6000 },
  { id: 'surg_0175', name: '腹股沟淋巴结清扫术', icd9Code: '40.3', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 8000 },
  { id: 'surg_0176', name: '颈部淋巴结清扫术', icd9Code: '40.3', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 10000 },
  { id: 'surg_0177', name: '胸腔淋巴结清扫术', icd9Code: '40.3', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 12000 },
  { id: 'surg_0178', name: '腹腔镜脾切除术', icd9Code: '41.5', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '三级', price: 18000 },
  { id: 'surg_0179', name: '淋巴管瘤切除术', icd9Code: '40.59', chapter: '造血和淋巴系统手术', chapterCode: '40-41', system: '造血淋巴系统', grade: '二级', price: 5000 },

  // ==================== 第9章 消化系统手术(42-54) ====================
  { id: 'surg_0180', name: '食管癌根治术', icd9Code: '42.41', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '四级', price: 50000 },
  { id: 'surg_0181', name: '食管胃吻合术', icd9Code: '42.55', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '四级', price: 40000 },
  { id: 'surg_0182', name: '胃大部切除术(毕I式)', icd9Code: '43.71', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 15000 },
  { id: 'surg_0183', name: '胃大部切除术(毕II式)', icd9Code: '43.71', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 15000 },
  { id: 'surg_0184', name: '胃癌根治术(D2)', icd9Code: '43.99', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '四级', price: 30000 },
  { id: 'surg_0185', name: '胃穿孔修补术', icd9Code: '44.41', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 8000 },
  { id: 'surg_0186', name: '迷走神经切断术', icd9Code: '44.01', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 12000 },
  { id: 'surg_0187', name: '阑尾切除术', icd9Code: '47.09', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 5000 },
  { id: 'surg_0188', name: '结肠癌根治术', icd9Code: '45.79', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 25000 },
  { id: 'surg_0189', name: '直肠癌根治术(Dixon)', icd9Code: '48.63', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '四级', price: 30000 },
  { id: 'surg_0190', name: '肠切除术', icd9Code: '45.62', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 15000 },
  { id: 'surg_0191', name: '肠造瘘术', icd9Code: '46.10', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 10000 },
  { id: 'surg_0192', name: '肠套叠复位术', icd9Code: '46.80', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 6000 },
  { id: 'surg_0193', name: '肠粘连松解术', icd9Code: '45.99', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 8000 },
  { id: 'surg_0194', name: '胆囊切除术(开腹)', icd9Code: '51.22', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 10000 },
  { id: 'surg_0195', name: '腹腔镜胆囊切除术(LC)', icd9Code: '51.23', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 12000 },
  { id: 'surg_0196', name: '胆总管探查取石术', icd9Code: '51.41', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 15000 },
  { id: 'surg_0197', name: '肝癌切除术', icd9Code: '50.22', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '四级', price: 30000 },
  { id: 'surg_0198', name: '肝叶切除术', icd9Code: '50.3', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '四级', price: 40000 },
  { id: 'surg_0199', name: '胰十二指肠切除术(Whipple)', icd9Code: '52.51', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '四级', price: 60000 },
  { id: 'surg_0200', name: '腹股沟疝修补术', icd9Code: '53.0', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 5000 },
  { id: 'surg_0201', name: '切口疝修补术', icd9Code: '53.42', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 10000 },
  { id: 'surg_0202', name: '脐疝修补术', icd9Code: '53.49', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 4000 },
  { id: 'surg_0203', name: '混合痔切除术', icd9Code: '49.46', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 4000 },
  { id: 'surg_0204', name: '肛瘘切除术', icd9Code: '49.12', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 4000 },
  { id: 'surg_0205', name: '肛裂切除术', icd9Code: '49.39', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '一级', price: 2000 },
  { id: 'surg_0206', name: '肛周脓肿切开引流术', icd9Code: '49.01', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '一级', price: 1500 },
  { id: 'surg_0207', name: '肝囊肿开窗引流术', icd9Code: '50.91', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 6000 },
  { id: 'surg_0208', name: '肝脓肿切开引流术', icd9Code: '50.01', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 12000 },
  { id: 'surg_0209', name: '胰腺假性囊肿内引流术', icd9Code: '52.4', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 18000 },
  { id: 'surg_0210', name: '胃造瘘术', icd9Code: '43.81', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '二级', price: 5000 },
  { id: 'surg_0211', name: '结直肠息肉切除术', icd9Code: '45.42', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '一级', price: 2000 },
  { id: 'surg_0212', name: '食管裂孔疝修补术', icd9Code: '44.66', chapter: '消化系统手术', chapterCode: '42-54', system: '消化系统', grade: '三级', price: 20000 },

  // ==================== 第10章 泌尿系统手术(55-59) ====================
  { id: 'surg_0213', name: '肾切除术', icd9Code: '55.51', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 15000 },
  { id: 'surg_0214', name: '肾部分切除术', icd9Code: '55.4', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '四级', price: 25000 },
  { id: 'surg_0215', name: '肾移植术', icd9Code: '55.69', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '四级', price: 150000 },
  { id: 'surg_0216', name: '肾结石经皮肾镜碎石取石术(PCNL)', icd9Code: '55.04', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 15000 },
  { id: 'surg_0217', name: '体外冲击波碎石术(ESWL)', icd9Code: '55.03', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '二级', price: 2000 },
  { id: 'surg_0218', name: '输尿管镜碎石取石术', icd9Code: '56.0', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 12000 },
  { id: 'surg_0219', name: '膀胱全切术', icd9Code: '57.79', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '四级', price: 35000 },
  { id: 'surg_0220', name: '肾囊肿去顶减压术', icd9Code: '55.21', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '二级', price: 6000 },
  { id: 'surg_0226', name: '肾上腺切除术', icd9Code: '07.22', chapter: '内分泌系统手术', chapterCode: '06-07', system: '内分泌系统', grade: '三级', price: 18000 },
  { id: 'surg_0227', name: '肾盂成形术', icd9Code: '55.86', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 15000 },
  { id: 'surg_0228', name: '输尿管膀胱再植术', icd9Code: '56.56', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 15000 },
  { id: 'surg_0229', name: '膀胱部分切除术', icd9Code: '57.6', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 12000 },
  { id: 'surg_0230', name: '膀胱造瘘术', icd9Code: '57.17', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '二级', price: 3000 },
  { id: 'surg_0231', name: '尿道吻合术', icd9Code: '58.31', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 12000 },
  { id: 'surg_0232', name: '肾穿刺造瘘术', icd9Code: '55.02', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '二级', price: 4000 },
  { id: 'surg_0233', name: '输尿管支架置入术(D-J管)', icd9Code: '56.99', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '二级', price: 3000 },
  { id: 'surg_0234', name: '经尿道膀胱肿瘤电切术(TURBT)', icd9Code: '57.51', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 12000 },
  { id: 'surg_0235', name: '肾癌根治术', icd9Code: '55.51', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '四级', price: 25000 },
  { id: 'surg_0236', name: '腹腔镜肾切除术', icd9Code: '55.51', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 20000 },
  { id: 'surg_0237', name: '尿道扩张术', icd9Code: '58.6', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '一级', price: 500 },
  { id: 'surg_0238', name: '膀胱颈切开术', icd9Code: '57.89', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 10000 },
  { id: 'surg_0239', name: '肾固定术', icd9Code: '55.7', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 12000 },
  { id: 'surg_0240', name: '输尿管切开取石术', icd9Code: '56.2', chapter: '泌尿系统手术', chapterCode: '55-59', system: '泌尿系统', grade: '三级', price: 10000 },

  // ==================== 第11章 男性生殖器官手术(60-64) ====================
  { id: 'surg_0241', name: '阴茎延长术', icd9Code: '64.92', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 12000, aliases: ['阴茎延长'] },
  { id: 'surg_0241b', name: '阴茎增长术', icd9Code: '64.92', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 12000, aliases: ['阴茎增长'] },
  { id: 'surg_0242', name: '阴茎增粗术', icd9Code: '64.99', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 15000, aliases: ['阴茎增粗'] },
  { id: 'surg_0243', name: '阴茎再造术', icd9Code: '64.99', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '四级', price: 80000 },
  { id: 'surg_0244', name: '阴茎假体植入术', icd9Code: '64.95', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '四级', price: 100000, aliases: ['阴茎假体'] },
  { id: 'surg_0245', name: '阴茎弯曲矫正术', icd9Code: '64.94', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 15000, aliases: ['阴茎弯曲'] },
  { id: 'surg_0246', name: '阴茎硬结症切除术', icd9Code: '64.95', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 18000, aliases: ['佩罗尼病手术', '阴茎硬结'] },
  { id: 'surg_0247', name: '阴茎部分切除术', icd9Code: '64.2', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 8000 },
  { id: 'surg_0248', name: '阴茎全切除术', icd9Code: '64.3', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '四级', price: 15000 },
  { id: 'surg_0249', name: '阴茎再植术', icd9Code: '64.99', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '四级', price: 30000 },
  { id: 'surg_0250', name: '包皮环切术', icd9Code: '64.0', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '一级', price: 1200, aliases: ['割包皮', '包皮手术'] },
  { id: 'surg_0251', name: '包茎松解术', icd9Code: '64.0', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '一级', price: 800, aliases: ['包茎扩张术'] },
  { id: 'surg_0252', name: '包皮系带成形术', icd9Code: '64.92', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '一级', price: 2000 },
  { id: 'surg_0253', name: '隐匿阴茎矫正术', icd9Code: '64.99', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 12000, aliases: ['隐匿性阴茎矫正术'] },
  { id: 'surg_0254', name: '尿道下裂修补术', icd9Code: '58.45', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '四级', price: 25000, aliases: ['尿道下裂修复术'] },
  { id: 'surg_0255', name: '尿道上裂修补术', icd9Code: '58.46', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '四级', price: 28000, aliases: ['尿道上裂修复术'] },
  { id: 'surg_0256', name: '尿道狭窄切除术', icd9Code: '58.39', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 15000, aliases: ['尿道狭窄手术'] },
  { id: 'surg_0257', name: '尿道成形术', icd9Code: '58.49', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 18000 },
  { id: 'surg_0258', name: '睾丸假体植入术', icd9Code: '62.99', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 15000, aliases: ['睾丸假体'] },
  { id: 'surg_0259', name: '睾丸切除术', icd9Code: '62.3', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 5000 },
  { id: 'surg_0260', name: '睾丸下降固定术', icd9Code: '62.5', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 6000 },
  { id: 'surg_0261', name: '睾丸鞘膜翻转术', icd9Code: '61.49', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 4000 },
  { id: 'surg_0262', name: '鞘膜积液切除术', icd9Code: '61.49', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 5000, aliases: ['睾丸鞘膜积液切除术'] },
  { id: 'surg_0263', name: '附睾切除术', icd9Code: '63.1', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 5000 },
  { id: 'surg_0264', name: '精索静脉曲张高位结扎术', icd9Code: '63.1', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 6000, aliases: ['精索静脉曲张手术'] },
  { id: 'surg_0265', name: '输精管结扎术', icd9Code: '63.71', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '一级', price: 1000, aliases: ['男扎', '男性结扎'] },
  { id: 'surg_0266', name: '输精管吻合术', icd9Code: '63.82', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 15000, aliases: ['输精管复通术'] },
  { id: 'surg_0267', name: '精囊切除术', icd9Code: '63.5', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 12000 },
  { id: 'surg_0268', name: '前列腺电切术(TURP)', icd9Code: '60.29', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 12000, aliases: ['经尿道前列腺电切术', 'TURP'] },
  { id: 'surg_0269', name: '前列腺癌根治术', icd9Code: '60.5', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '四级', price: 30000, aliases: ['前列腺根治术'] },
  { id: 'surg_0270', name: '前列腺穿刺活检术', icd9Code: '60.21', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 3000 },
  { id: 'surg_0271', name: '耻骨上前列腺切除术', icd9Code: '60.4', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 12000 },
  { id: 'surg_0272', name: '睾丸肿瘤根治术', icd9Code: '62.41', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '三级', price: 10000 },
  { id: 'surg_0273', name: '睾丸附睾切除术', icd9Code: '63.4', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 6000 },
  { id: 'surg_0274', name: '精索鞘膜积液切除术', icd9Code: '61.49', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 4000 },
  { id: 'surg_0275', name: '精液囊肿切除术', icd9Code: '63.3', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '一级', price: 2000 },
  { id: 'surg_0276', name: '睾丸扭转复位固定术', icd9Code: '62.5', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '二级', price: 6000 },
  { id: 'surg_0277', name: '精索脓肿切开引流术', icd9Code: '61.01', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '一级', price: 1500 },
  { id: 'surg_0278', name: '阴茎海绵体注射术', icd9Code: '64.99', chapter: '男性生殖器官手术', chapterCode: '60-64', system: '男性生殖器官手术', grade: '一级', price: 500 },

  // ==================== 第12章 女性生殖器官手术(65-71) ====================
  { id: 'surg_0279', name: '子宫全切术', icd9Code: '68.4', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 12000 },
  { id: 'surg_0270', name: '子宫次全切除术', icd9Code: '68.3', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 10000 },
  { id: 'surg_0271', name: '子宫肌瘤剔除术', icd9Code: '68.59', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 10000 },
  { id: 'surg_0272', name: '卵巢囊肿切除术', icd9Code: '65.24', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 6000 },
  { id: 'surg_0273', name: '卵巢癌根治术', icd9Code: '65.62', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '四级', price: 30000 },
  { id: 'surg_0274', name: '宫颈癌根治术', icd9Code: '68.49', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '四级', price: 25000 },
  { id: 'surg_0275', name: '输卵管结扎术', icd9Code: '66.39', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '一级', price: 1500 },
  { id: 'surg_0276', name: '输卵管吻合术', icd9Code: '66.76', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 15000 },
  { id: 'surg_0277', name: '宫外孕手术(输卵管切除术)', icd9Code: '66.62', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 8000 },
  { id: 'surg_0278', name: '阴道前后壁修补术', icd9Code: '70.51', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 6000 },
  { id: 'surg_0279', name: '子宫脱垂悬吊术', icd9Code: '69.22', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 15000 },
  { id: 'surg_0280', name: '前庭大腺囊肿造口术', icd9Code: '71.22', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '一级', price: 1500 },
  { id: 'surg_0281', name: '外阴切除术', icd9Code: '71.5', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 10000 },
  { id: 'surg_0282', name: '人工阴道成形术', icd9Code: '70.61', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '四级', price: 30000 },
  { id: 'surg_0283', name: '宫腔镜检查术', icd9Code: '68.12', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 2000 },
  { id: 'surg_0284', name: '腹腔镜卵巢囊肿切除术', icd9Code: '65.24', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 8000 },
  { id: 'surg_0285', name: '腹腔镜子宫切除术', icd9Code: '68.51', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 18000 },
  { id: 'surg_0286', name: '子宫内膜癌根治术', icd9Code: '68.49', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '四级', price: 28000 },
  { id: 'surg_0287', name: '卵巢切除术', icd9Code: '65.61', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 5000 },
  { id: 'surg_0288', name: '子宫附件切除术', icd9Code: '65.62', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 8000 },
  { id: 'surg_0289', name: '宫颈锥切术', icd9Code: '67.32', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 4000 },
  { id: 'surg_0290', name: '处女膜修补术', icd9Code: '70.99', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '一级', price: 3000 },
  { id: 'surg_0291', name: '阴道紧缩术', icd9Code: '70.59', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 6000 },
  { id: 'surg_0292', name: '处女膜闭锁切开术', icd9Code: '70.11', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '一级', price: 2000 },
  { id: 'surg_0293', name: '子宫肌瘤宫腔镜切除术', icd9Code: '68.29', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 8000 },
  { id: 'surg_0294', name: '盆腔粘连松解术', icd9Code: '68.59', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 5000 },
  { id: 'surg_0295', name: '卵巢畸胎瘤切除术', icd9Code: '65.24', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '二级', price: 6000 },
  { id: 'surg_0296', name: '子宫悬吊术', icd9Code: '69.22', chapter: '女性生殖器官手术', chapterCode: '65-71', system: '女性生殖系统', grade: '三级', price: 12000 },

  // ==================== 第13章 产科操作(72-75) ====================
  { id: 'surg_0297', name: '剖宫产术(子宫下段横切口)', icd9Code: '74.1', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '三级', price: 6000 },
  { id: 'surg_0298', name: '剖宫产术(纵切口)', icd9Code: '74.2', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '三级', price: 6000 },
  { id: 'surg_0299', name: '会阴侧切缝合术', icd9Code: '75.69', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '一级', price: 1000 },
  { id: 'surg_0300', name: '产钳助产术', icd9Code: '72.0', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 2000 },
  { id: 'surg_0301', name: '胎头吸引术', icd9Code: '72.71', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 1500 },
  { id: 'surg_0302', name: '人工剥离胎盘术', icd9Code: '75.4', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 1000 },
  { id: 'surg_0303', name: '诊断性刮宫术', icd9Code: '69.09', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 1000 },
  { id: 'surg_0304', name: '人工流产术(负压吸引)', icd9Code: '69.51', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '一级', price: 800 },
  { id: 'surg_0305', name: '人工流产钳刮术', icd9Code: '69.59', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 1500 },
  { id: 'surg_0306', name: '药物流产', icd9Code: '69.99', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '一级', price: 500 },
  { id: 'surg_0307', name: '宫内节育器放置术(上环)', icd9Code: '69.7', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '一级', price: 300 },
  { id: 'surg_0308', name: '宫内节育器取出术(取环)', icd9Code: '69.72', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '一级', price: 300 },
  { id: 'surg_0309', name: '羊膜腔穿刺术', icd9Code: '75.36', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 2000 },
  { id: 'surg_0310', name: '中期引产术', icd9Code: '75.99', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 3000 },
  { id: 'surg_0311', name: '臀位助产术', icd9Code: '72.6', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 2000 },
  { id: 'surg_0312', name: '臀位牵引术', icd9Code: '72.61', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '三级', price: 3000 },
  { id: 'surg_0313', name: '外阴阴道血肿清除术', icd9Code: '75.62', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 3000 },
  { id: 'surg_0314', name: '子宫颈环扎术', icd9Code: '67.5', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 5000 },
  { id: 'surg_0315', name: '内倒转术', icd9Code: '73.3', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '二级', price: 1500 },
  { id: 'surg_0316', name: '毁胎术', icd9Code: '73.99', chapter: '产科操作', chapterCode: '72-75', system: '女性生殖系统', grade: '三级', price: 2000 },

  // ==================== 第14章 肌肉骨骼系统手术(76-84) ====================
  { id: 'surg_0317', name: '全髋关节置换术', icd9Code: '81.51', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 40000 },
  { id: 'surg_0318', name: '全膝关节置换术', icd9Code: '81.54', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 45000 },
  { id: 'surg_0319', name: '半髋关节置换术(股骨头置换)', icd9Code: '81.52', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 25000 },
  { id: 'surg_0320', name: '胫骨骨折切开复位内固定术', icd9Code: '79.36', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 15000 },
  { id: 'surg_0321', name: '股骨骨折切开复位内固定术', icd9Code: '79.35', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 18000 },
  { id: 'surg_0322', name: '桡骨远端骨折切开复位内固定术', icd9Code: '79.33', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 10000 },
  { id: 'surg_0323', name: '肱骨骨折切开复位内固定术', icd9Code: '79.31', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 12000 },
  { id: 'surg_0324', name: '脊柱融合术(腰椎)', icd9Code: '81.07', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 40000 },
  { id: 'surg_0325', name: '腰椎间盘突出症髓核摘除术', icd9Code: '80.51', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 15000 },
  { id: 'surg_0326', name: '肩关节镜检查术', icd9Code: '80.21', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 5000 },
  { id: 'surg_0327', name: '膝关节镜检查术', icd9Code: '80.26', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 5000 },
  { id: 'surg_0328', name: '髋关节镜检查术', icd9Code: '80.25', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 8000 },
  { id: 'surg_0329', name: '前交叉韧带重建术', icd9Code: '81.45', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 20000 },
  { id: 'surg_0330', name: '半月板切除术', icd9Code: '80.6', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 8000 },
  { id: 'surg_0331', name: '骨肿瘤切除术', icd9Code: '77.6', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 20000 },
  { id: 'surg_0332', name: '下肢截肢术', icd9Code: '84.17', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 10000 },
  { id: 'surg_0333', name: '上肢截肢术', icd9Code: '84.07', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 10000 },
  { id: 'surg_0334', name: '骨髓炎清创术', icd9Code: '77.0', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 6000 },
  { id: 'surg_0335', name: '肌腱修补术', icd9Code: '83.65', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 5000 },
  { id: 'surg_0336', name: '腱鞘囊肿切除术', icd9Code: '83.31', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '一级', price: 2000 },
  { id: 'surg_0337', name: '颈椎前路减压融合术', icd9Code: '81.02', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 45000 },
  { id: 'surg_0338', name: '颈椎后路单开门椎管成形术', icd9Code: '03.09', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 50000 },
  { id: 'surg_0339', name: '骨盆骨折切开复位内固定术', icd9Code: '79.39', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 35000 },
  { id: 'surg_0340', name: '踝关节骨折切开复位内固定术', icd9Code: '79.36', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 10000 },
  { id: 'surg_0341', name: '跟骨骨折切开复位内固定术', icd9Code: '79.37', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 12000 },
  { id: 'surg_0342', name: '脊柱骨折切开复位内固定术', icd9Code: '79.69', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 30000 },
  { id: 'surg_0343', name: '肩袖修补术(关节镜下)', icd9Code: '83.63', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '三级', price: 18000 },
  { id: 'surg_0344', name: '髋关节脱位复位术', icd9Code: '79.55', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 3000 },
  { id: 'surg_0345', name: '肩关节脱位复位术', icd9Code: '79.71', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '一级', price: 1000 },
  { id: 'surg_0346', name: '骨髓移植术', icd9Code: '41.07', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '造血淋巴系统', grade: '四级', price: 100000 },
  { id: 'surg_0347', name: '拇外翻矫正术', icd9Code: '77.58', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 8000 },
  { id: 'surg_0348', name: '扳机指松解术', icd9Code: '82.21', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '一级', price: 2000 },
  { id: 'surg_0349', name: '腕管综合征减压术', icd9Code: '04.43', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 5000 },
  { id: 'surg_0350', name: '肘管综合征减压术', icd9Code: '04.49', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 5000 },
  { id: 'surg_0351', name: '骨折闭合复位外固定术', icd9Code: '79.11', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 3000 },
  { id: 'surg_0352', name: '骨科内固定取出术', icd9Code: '78.69', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '二级', price: 5000 },
  { id: 'surg_0353', name: '骨盆肿瘤切除术', icd9Code: '77.6', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 50000 },
  { id: 'surg_0354', name: '肩关节置换术', icd9Code: '81.8', chapter: '肌肉骨骼系统手术', chapterCode: '76-84', system: '肌肉骨骼系统', grade: '四级', price: 50000 },

  // ==================== 第15章 体被系统手术(85-86) ====================
  { id: 'surg_0355', name: '体表肿物切除术', icd9Code: '86.3', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 1000 },
  { id: 'surg_0356', name: '脂肪瘤切除术', icd9Code: '86.3', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 1500 },
  { id: 'surg_0357', name: '皮脂腺囊肿切除术', icd9Code: '86.3', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 1000 },
  { id: 'surg_0358', name: '皮肤恶性肿瘤切除术', icd9Code: '86.4', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 5000 },
  { id: 'surg_0359', name: '植皮术', icd9Code: '86.6', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 15000 },
  { id: 'surg_0360', name: '皮瓣转移术', icd9Code: '86.74', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 18000 },
  { id: 'surg_0361', name: '腋臭切除术', icd9Code: '86.72', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 3000 },
  { id: 'surg_0362', name: '隆鼻术', icd9Code: '85.51', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 10000 },
  { id: 'surg_0363', name: '隆胸术(假体)', icd9Code: '85.53', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 25000 },
  { id: 'surg_0364', name: '隆胸术(自体脂肪)', icd9Code: '85.53', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 20000 },
  { id: 'surg_0365', name: '脂肪抽吸术(吸脂)', icd9Code: '86.83', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 10000 },
  { id: 'surg_0366', name: '面部除皱术', icd9Code: '86.82', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 25000 },
  { id: 'surg_0367', name: '瘢痕切除术', icd9Code: '86.3', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 3000 },
  { id: 'surg_0368', name: '黑痣切除术', icd9Code: '86.3', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 800 },
  { id: 'surg_0369', name: '隆下巴术', icd9Code: '85.59', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 8000 },
  { id: 'surg_0370', name: '面部整形术(颧骨降低)', icd9Code: '85.59', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '四级', price: 30000 },
  { id: 'surg_0371', name: '下颌角整形术', icd9Code: '85.59', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '四级', price: 35000 },
  { id: 'surg_0372', name: '毛发移植术', icd9Code: '86.89', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 15000 },
  { id: 'surg_0373', name: '乳头内陷矫正术', icd9Code: '85.52', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 3000 },
  { id: 'surg_0374', name: '巨乳缩小术', icd9Code: '85.53', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 25000 },
  { id: 'surg_0375', name: '乳房下垂矫正术', icd9Code: '85.53', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 20000 },
  { id: 'surg_0376', name: '副乳切除术', icd9Code: '85.54', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 4000 },
  { id: 'surg_0377', name: '腹壁整形术', icd9Code: '86.83', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 20000 },
  { id: 'surg_0378', name: '面部自体脂肪填充术', icd9Code: '86.89', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '二级', price: 12000 },
  { id: 'surg_0379', name: '皮肤软组织扩张术', icd9Code: '86.93', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '三级', price: 15000 },
  { id: 'surg_0380', name: '甲床修补术', icd9Code: '86.25', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 1000 },
  { id: 'surg_0381', name: '脓肿切开引流术', icd9Code: '86.04', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 500 },
  { id: 'surg_0382', name: '拔甲术', icd9Code: '86.26', chapter: '体被系统手术', chapterCode: '85-86', system: '体被系统', grade: '一级', price: 200 },

  // ==================== 第16章 其他诊断性和治疗性操作(87-99) ====================
  { id: 'surg_0383', name: '胃镜检查术', icd9Code: '45.13', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '消化系统', grade: '二级', price: 800 },
  { id: 'surg_0384', name: '结肠镜检查术', icd9Code: '45.23', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '消化系统', grade: '二级', price: 1000 },
  { id: 'surg_0385', name: '膀胱镜检查术', icd9Code: '57.32', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '泌尿系统', grade: '二级', price: 800 },
  { id: 'surg_0386', name: '支气管镜检查术', icd9Code: '33.42', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '呼吸系统', grade: '二级', price: 1500 },
  { id: 'surg_0387', name: '关节镜检查术', icd9Code: '80.29', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '肌肉骨骼系统', grade: '二级', price: 5000 },
  { id: 'surg_0388', name: '胸腔穿刺术', icd9Code: '34.91', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '呼吸系统', grade: '一级', price: 300 },
  { id: 'surg_0389', name: '腹腔穿刺术', icd9Code: '54.91', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '消化系统', grade: '一级', price: 300 },
  { id: 'surg_0390', name: '腰椎穿刺术', icd9Code: '03.31', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '神经系统', grade: '一级', price: 300 },
  { id: 'surg_0391', name: '胸腔闭式引流术', icd9Code: '34.04', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '呼吸系统', grade: '二级', price: 2000 },
  { id: 'surg_0392', name: '中心静脉置管术', icd9Code: '38.93', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '心血管系统', grade: '二级', price: 1000 },
  { id: 'surg_0393', name: '气管插管术', icd9Code: '96.04', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '呼吸系统', grade: '二级', price: 500 },
  { id: 'surg_0394', name: '体外冲击波碎石术', icd9Code: '55.03', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '泌尿系统', grade: '二级', price: 2000 },
  { id: 'surg_0395', name: '血液透析', icd9Code: '39.95', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '泌尿系统', grade: '二级', price: 400 },
  { id: 'surg_0396', name: '血液灌流', icd9Code: '39.99', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '泌尿系统', grade: '二级', price: 800 },
  { id: 'surg_0397', name: '腹膜透析置管术', icd9Code: '54.93', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '泌尿系统', grade: '二级', price: 3000 },
  { id: 'surg_0398', name: '经皮肝穿刺胆道引流术(PTCD)', icd9Code: '51.98', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '消化系统', grade: '三级', price: 8000 },
  { id: 'surg_0399', name: '深静脉穿刺置管术', icd9Code: '38.93', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '心血管系统', grade: '二级', price: 800 },
  { id: 'surg_0400', name: '胸腔穿刺引流术', icd9Code: '34.91', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '呼吸系统', grade: '一级', price: 500 },
  { id: 'surg_0401', name: '换药术', icd9Code: '89.52', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '体被系统', grade: '一级', price: 50 },
  { id: 'surg_0402', name: '拆线术', icd9Code: '89.51', chapter: '其他诊断性和治疗性操作', chapterCode: '87-99', system: '体被系统', grade: '一级', price: 30 },
];

// ========== 辅助函数 ==========

/**
 * 按关键词搜索手术（匹配名称、ICD编码、系统）
 */
export function searchSurgeries(keyword: string): SurgeryItem[] {
  if (!keyword) return SURGERY_CATALOG;
  const lower = keyword.toLowerCase();
  return SURGERY_CATALOG.filter(
    (item: SurgeryItem) =>
      item.name.includes(keyword) ||
      item.icd9Code.toLowerCase().includes(lower) ||
      item.system.includes(keyword) ||
      item.chapter.includes(keyword) ||
      item.grade.includes(keyword) ||
      item.aliases?.some((a: string) => a.includes(keyword))
  );
}

/**
 * 按章节获取手术列表
 */
export function getSurgeriesByChapter(chapter: string): SurgeryItem[] {
  return SURGERY_CATALOG.filter((item: SurgeryItem) => item.chapter === chapter);
}

/**
 * 按手术分级获取手术列表
 */
export function getSurgeriesByGrade(grade: '一级' | '二级' | '三级' | '四级'): SurgeryItem[] {
  return SURGERY_CATALOG.filter((item: SurgeryItem) => item.grade === grade);
}

/**
 * 获取所有章节列表
 */
export function getAllChapters(): { chapter: string; chapterCode: string; count: number }[] {
  const map = new Map<string, { chapter: string; chapterCode: string; count: number }>();
  for (const item of SURGERY_CATALOG) {
    const key = item.chapter;
    if (!map.has(key)) {
      map.set(key, { chapter: item.chapter, chapterCode: item.chapterCode, count: 0 });
    }
    const entry = map.get(key);
    if (entry) entry.count += 1;
  }
  return Array.from(map.values());
}

/**
 * 获取所有系统列表
 */
export function getAllSystems(): string[] {
  const set = new Set<string>();
  for (const item of SURGERY_CATALOG) {
    set.add(item.system);
  }
  return Array.from(set).sort();
}

/**
 * 按系统分组统计
 */
export function getSurgeriesBySystem(system: string): SurgeryItem[] {
  return SURGERY_CATALOG.filter((item: SurgeryItem) => item.system === system);
}
