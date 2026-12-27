// 药品库存种子数据（共 282 种）
// 由 client/src/data/drug-database.ts 的 DRUG_LIST 转换生成

export interface DrugSeedItem {
  drugKey: string;
  drugName: string;
  specLabel: string;
  manufacturer: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  lowStockThreshold: number;
  batchNo: string;
  expiryDate: string;
}

function calcThreshold(price: number): number {
  if (price < 10) return 30;
  if (price < 50) return 20;
  if (price < 100) return 15;
  return 10;
}

function pad(n: number): string {
  return n.toString().padStart(4, '0');
}

// 原始药品数据（从 DRUG_LIST 提取并转换）
const RAW_DRUGS: Array<Omit<DrugSeedItem, 'quantity' | 'lowStockThreshold' | 'batchNo' | 'expiryDate'>> = [
  // ===== 原有常用药（15种） =====
  { drugKey: 'drug_001', drugName: '阿莫西林胶囊', specLabel: '0.25g*24粒', manufacturer: '华北制药股份有限公司', unit: '盒', unitPrice: 15.8 },
  { drugKey: 'drug_002', drugName: '头孢呋辛酯片', specLabel: '0.25g*12片', manufacturer: '葛兰素史克', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_003', drugName: '布洛芬缓释胶囊', specLabel: '0.3g*20粒', manufacturer: '中美史克', unit: '盒', unitPrice: 28.5 },
  { drugKey: 'drug_004', drugName: '奥美拉唑肠溶胶囊', specLabel: '20mg*14粒', manufacturer: '阿斯利康', unit: '盒', unitPrice: 68.0 },
  { drugKey: 'drug_005', drugName: '硝苯地平缓释片', specLabel: '20mg*30片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_006', drugName: '二甲双胍片', specLabel: '0.5g*60片', manufacturer: '中美上海施贵宝', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_007', drugName: '阿托伐他汀钙片', specLabel: '20mg*7片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_008', drugName: '氯雷他定片', specLabel: '10mg*6片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_009', drugName: '左氧氟沙星片', specLabel: '0.5g*4片', manufacturer: '第一三共制药', unit: '盒', unitPrice: 78.0 },
  { drugKey: 'drug_010', drugName: '复方甘草片', specLabel: '100片', manufacturer: '北京同仁堂', unit: '瓶', unitPrice: 8.5 },
  { drugKey: 'drug_011', drugName: '氨溴索口服液', specLabel: '100ml', manufacturer: '勃林格殷格翰', unit: '瓶', unitPrice: 32.0 },
  { drugKey: 'drug_012', drugName: '蒙脱石散', specLabel: '3g*10袋', manufacturer: '博福-益普生', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_013', drugName: '维生素C片', specLabel: '0.1g*100片', manufacturer: '东北制药总厂', unit: '瓶', unitPrice: 5.5 },
  { drugKey: 'drug_014', drugName: '甲硝唑片', specLabel: '0.2g*100片', manufacturer: '华中药业股份有限公司', unit: '瓶', unitPrice: 12.0 },
  { drugKey: 'drug_015', drugName: '地西泮片', specLabel: '2.5mg*100片', manufacturer: '北京益民药业', unit: '瓶', unitPrice: 8.0 },
  // ===== 精神科药物（106种） =====
  // 抗精神病药（典型）
  { drugKey: 'drug_psy_001', drugName: '氯丙嗪片', specLabel: '片剂25mg、50mg；注射液25mg/1ml、50mg/2ml', manufacturer: '上海信谊、江苏恩华、华北制药、山东信谊、东北制药、天津金耀、上海上药', unit: '盒', unitPrice: 15.0 },
  { drugKey: 'drug_psy_002', drugName: '奋乃静片', specLabel: '片剂2mg、4mg', manufacturer: '上海信谊、山东信谊、江苏恩华、山西振东、华北制药', unit: '盒', unitPrice: 12.0 },
  { drugKey: 'drug_psy_003', drugName: '氟奋乃静片', specLabel: '片剂2mg、5mg；长效针25mg/1ml', manufacturer: '上海信谊、江苏恩华、山东信谊、浙江仙琚、河南天方', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_004', drugName: '三氟拉嗪片', specLabel: '片剂1mg、5mg', manufacturer: '上海信谊、江苏恩华、山东信谊、齐鲁制药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_psy_005', drugName: '硫达嗪片', specLabel: '片剂25mg、50mg', manufacturer: '上海信谊、东北制药、山东信谊、江苏恩华', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_psy_006', drugName: '氟哌啶醇片', specLabel: '片剂2mg、4mg；注射液5mg/1ml；长效针50mg/1ml', manufacturer: '上海上药、江苏恩华、宁波大红鹰、山东信谊、西南药业、辉瑞（原研）', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_psy_007', drugName: '氟哌利多注射液', specLabel: '注射液5mg/2ml', manufacturer: '上海上药、江苏恩华、山东信谊、上海旭东海普、武汉人福', unit: '支', unitPrice: 25.0 },
  { drugKey: 'drug_psy_008', drugName: '五氟利多片', specLabel: '片剂20mg', manufacturer: '上海信谊、江苏恩华、山东信谊、湖南洞庭、河北天成', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_009', drugName: '舒必利片', specLabel: '片剂0.1g；注射液100mg/2ml', manufacturer: '上海信谊、江苏恩华、齐鲁制药、山东信谊、天津金耀、浙江康恩贝', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_psy_010', drugName: '氯普噻吨片', specLabel: '片剂25mg、50mg；注射液30mg/2ml', manufacturer: '上海信谊、江苏恩华、山东信谊、西南药业、湖南洞庭', unit: '盒', unitPrice: 20.0 },
  { drugKey: 'drug_psy_011', drugName: '氟哌噻吨片', specLabel: '片剂0.5mg、3mg、10mg；长效针20mg/1ml、100mg/1ml', manufacturer: '丹麦灵北（原研）、上海信谊、成都康弘、山东信谊', unit: '盒', unitPrice: 120.0 },
  { drugKey: 'drug_psy_012', drugName: '珠氯噻醇片', specLabel: '片剂10mg、25mg；长效针200mg/1ml', manufacturer: '丹麦灵北（原研）、上海信谊、浙江海正', unit: '盒', unitPrice: 150.0 },
  { drugKey: 'drug_psy_013', drugName: '洛沙平片', specLabel: '片剂2.5mg、5mg、10mg、25mg、50mg', manufacturer: '美国华生（原研）、国内较少，部分企业如齐鲁制药', unit: '盒', unitPrice: 45.0 },
  // 抗精神病药（非典型）
  { drugKey: 'drug_psy_014', drugName: '氯氮平片', specLabel: '片剂25mg、50mg', manufacturer: '江苏恩华、上海信谊、宁波大红鹰、湖南洞庭、山东信谊、常州四药、广东彼迪', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_psy_015', drugName: '奥氮平片', specLabel: '片剂2.5mg、5mg、10mg；口崩片5mg、10mg', manufacturer: '礼来（再普乐）、江苏豪森、华海药业、齐鲁制药、石药欧意、成都康弘、浙江海正、瑞阳制药', unit: '盒', unitPrice: 95.0 },
  { drugKey: 'drug_psy_016', drugName: '利培酮片', specLabel: '片剂1mg、2mg、3mg；口服液1mg/ml；长效微球25mg、37.5mg、50mg', manufacturer: '强生（维思通）、齐鲁制药、常州四药、西安杨森、浙江华海、浙江海正、石药集团', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_017', drugName: '帕利哌酮缓释片', specLabel: '缓释片3mg、6mg、9mg；长效针50mg、75mg、100mg、150mg（一月）、175mg、263mg、350mg、525mg（三月）', manufacturer: '强生（芮达）、江苏豪森、齐鲁制药、成都康弘', unit: '盒', unitPrice: 160.0 },
  { drugKey: 'drug_psy_018', drugName: '喹硫平片', specLabel: '片剂25mg、100mg、200mg、300mg；缓释片50mg、200mg、300mg、400mg', manufacturer: '阿斯利康（思瑞康）、湖南洞庭、齐鲁制药、江苏豪森、上海中西、成都康弘', unit: '盒', unitPrice: 75.0 },
  { drugKey: 'drug_psy_019', drugName: '阿立哌唑片', specLabel: '片剂5mg、10mg、15mg；口崩片10mg、15mg；长效针300mg、400mg（阿立哌唑月桂酰）', manufacturer: '大冢制药（安律凡）、成都康弘、上海中西、齐鲁制药、浙江海正、石药集团', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_psy_020', drugName: '齐拉西酮胶囊', specLabel: '胶囊20mg、40mg、60mg、80mg；注射液20mg', manufacturer: '辉瑞（卓乐定）、重庆药友、江苏恩华、齐鲁制药、成都康弘', unit: '盒', unitPrice: 70.0 },
  { drugKey: 'drug_psy_021', drugName: '氨磺必利片', specLabel: '片剂50mg、200mg', manufacturer: '赛诺菲（索里昂）、齐鲁制药、石药集团、成都康弘、江苏豪森', unit: '盒', unitPrice: 60.0 },
  { drugKey: 'drug_psy_022', drugName: '布南色林片', specLabel: '片剂2mg、4mg', manufacturer: '日本住友（原研）、国内较少，部分企业如齐鲁制药', unit: '盒', unitPrice: 90.0 },
  { drugKey: 'drug_psy_023', drugName: '鲁拉西酮片', specLabel: '片剂20mg、40mg、80mg', manufacturer: '日本住友（原研）、国内较少，部分企业如华海药业', unit: '盒', unitPrice: 120.0 },
  { drugKey: 'drug_psy_024', drugName: '伊潘立酮片', specLabel: '片剂1mg、2mg、4mg、6mg、8mg、10mg、12mg', manufacturer: '美国诺华（原研）、国内较少', unit: '盒', unitPrice: 180.0 },
  { drugKey: 'drug_psy_025', drugName: '阿塞那平舌下片', specLabel: '舌下片5mg、10mg', manufacturer: '日本大冢（原研）、国内较少', unit: '盒', unitPrice: 150.0 },
  { drugKey: 'drug_psy_026', drugName: '卡利拉嗪胶囊', specLabel: '胶囊1.5mg、3mg、4.5mg、6mg', manufacturer: '美国艾尔建（原研）、国内较少', unit: '盒', unitPrice: 250.0 },
  { drugKey: 'drug_psy_027', drugName: '依匹哌唑片', specLabel: '片剂0.25mg、0.5mg、1mg、2mg、3mg、4mg', manufacturer: '丹麦灵北（原研）、国内较少', unit: '盒', unitPrice: 280.0 },
  // 抗抑郁药（SSRI）
  { drugKey: 'drug_psy_028', drugName: '氟西汀胶囊', specLabel: '胶囊20mg；分散片20mg；口服液20mg/5ml', manufacturer: '礼来（百忧解）、常州四药、上海中西、华海药业、浙江海正、齐鲁制药', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_psy_029', drugName: '帕罗西汀片', specLabel: '片剂20mg；肠溶缓释片12.5mg、25mg', manufacturer: '葛兰素史克（赛乐特）、华海药业、浙江尖峰、齐鲁制药、成都康弘', unit: '盒', unitPrice: 75.0 },
  { drugKey: 'drug_psy_030', drugName: '舍曲林片', specLabel: '片剂50mg、100mg', manufacturer: '辉瑞（左洛复）、华海药业、浙江京新、齐鲁制药、成都康弘', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_031', drugName: '氟伏沙明片', specLabel: '片剂50mg、100mg', manufacturer: '雅培（兰释）、桂林南药、江苏恩华、齐鲁制药、华海药业', unit: '盒', unitPrice: 55.0 },
  { drugKey: 'drug_psy_032', drugName: '西酞普兰片', specLabel: '片剂20mg、40mg；口服液', manufacturer: '丹麦灵北（喜普妙）、昆明积大、山东京卫、华海药业、齐鲁制药', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_psy_033', drugName: '艾司西酞普兰片', specLabel: '片剂5mg、10mg、20mg', manufacturer: '丹麦灵北（来士普）、华海药业、京新药业、齐鲁制药、成都康弘、石药欧意', unit: '盒', unitPrice: 95.0 },
  // 抗抑郁药（SNRI）
  { drugKey: 'drug_psy_034', drugName: '文拉法辛缓释胶囊', specLabel: '胶囊/缓释片37.5mg、75mg、150mg', manufacturer: '惠氏（怡诺思）、成都康弘、齐鲁制药、华海药业、浙江海正', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_psy_035', drugName: '度洛西汀肠溶胶囊', specLabel: '胶囊/肠溶片20mg、30mg、60mg', manufacturer: '礼来（欣百达）、上海中西、华海药业、齐鲁制药、成都康弘', unit: '盒', unitPrice: 95.0 },
  { drugKey: 'drug_psy_036', drugName: '米那普仑片', specLabel: '片剂25mg、50mg', manufacturer: '法国皮尔法伯（原研）、国内部分，如华海药业', unit: '盒', unitPrice: 80.0 },
  { drugKey: 'drug_psy_037', drugName: '左旋米那普仑缓释片', specLabel: '缓释片20mg、40mg、80mg', manufacturer: '美国森林（原研）、国内较少', unit: '盒', unitPrice: 150.0 },
  // 抗抑郁药（其他）
  { drugKey: 'drug_psy_038', drugName: '米氮平片', specLabel: '片剂15mg、30mg、45mg；口崩片15mg、30mg', manufacturer: '默沙东（瑞美隆）、华海药业、哈尔滨三联、齐鲁制药、成都康弘', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_039', drugName: '安非他酮缓释片', specLabel: '缓释片150mg、300mg', manufacturer: '葛兰素史克（悦刻）、华海药业、齐鲁制药', unit: '盒', unitPrice: 75.0 },
  { drugKey: 'drug_psy_040', drugName: '曲唑酮片', specLabel: '片剂25mg、50mg、100mg', manufacturer: '意大利美纳里尼（美抒玉）、沈阳福宁、华海药业、齐鲁制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_041', drugName: '伏硫西汀片', specLabel: '片剂5mg、10mg、20mg', manufacturer: '丹麦灵北（心达悦）', unit: '盒', unitPrice: 135.0 },
  { drugKey: 'drug_psy_042', drugName: '维拉佐酮片', specLabel: '片剂10mg、20mg、40mg', manufacturer: '美国默沙东（原研）、国内较少', unit: '盒', unitPrice: 180.0 },
  { drugKey: 'drug_psy_043', drugName: '阿戈美拉汀片', specLabel: '片剂25mg', manufacturer: '法国施维雅（维度新）', unit: '盒', unitPrice: 95.0 },
  { drugKey: 'drug_psy_044', drugName: '艾氯胺酮鼻喷剂', specLabel: '鼻喷剂28mg/喷', manufacturer: '强生（原研）', unit: '盒', unitPrice: 250.0 },
  { drugKey: 'drug_psy_045', drugName: '阿米替林片', specLabel: '片剂25mg、50mg', manufacturer: '上海信谊、江苏恩华、常州四药、山东信谊、华北制药', unit: '盒', unitPrice: 12.0 },
  { drugKey: 'drug_psy_046', drugName: '氯米帕明片', specLabel: '片剂10mg、25mg；注射液25mg/2ml', manufacturer: '丹麦灵北（安拿芬尼）、上海信谊、江苏恩华、山东信谊', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_psy_047', drugName: '多塞平片', specLabel: '片剂25mg、50mg', manufacturer: '上海信谊、江苏恩华、山东信谊、华北制药', unit: '盒', unitPrice: 10.0 },
  { drugKey: 'drug_psy_048', drugName: '丙咪嗪片', specLabel: '片剂25mg', manufacturer: '上海信谊、江苏恩华、山东信谊', unit: '盒', unitPrice: 15.0 },
  { drugKey: 'drug_psy_049', drugName: '去甲替林片', specLabel: '片剂10mg、25mg', manufacturer: '国内较少，部分企业如上海信谊', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_psy_050', drugName: '马普替林片', specLabel: '片剂25mg、50mg', manufacturer: '诺华（原研）、国内部分，如上海信谊', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_051', drugName: '米安色林片', specLabel: '片剂30mg、60mg', manufacturer: '荷兰欧加农（特法洛）、上海信谊、江苏恩华', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_052', drugName: '吗氯贝胺片', specLabel: '片剂150mg', manufacturer: '国内较少，部分企业如上海信谊', unit: '盒', unitPrice: 40.0 },
  { drugKey: 'drug_psy_053', drugName: '圣约翰草提取物片', specLabel: '片剂300mg', manufacturer: '德国威玛舒培（路优泰）', unit: '盒', unitPrice: 38.0 },
  // 抗焦虑/镇静催眠药（BZDs）
  { drugKey: 'drug_psy_054', drugName: '地西泮片', specLabel: '片剂2.5mg、5mg；注射液10mg/2ml', manufacturer: '山东信谊、东北制药、上海上药、天津金耀、华北制药、武汉人福', unit: '盒', unitPrice: 12.0 },
  { drugKey: 'drug_psy_055', drugName: '劳拉西泮片', specLabel: '片剂0.5mg、1mg、2mg', manufacturer: '大西洋制药（罗拉）、华海药业、江苏恩华、齐鲁制药', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_psy_056', drugName: '阿普唑仑片', specLabel: '片剂0.4mg', manufacturer: '山东信谊、上海信谊、江苏恩华、华北制药、常州四药', unit: '盒', unitPrice: 12.0 },
  { drugKey: 'drug_psy_057', drugName: '艾司唑仑片', specLabel: '片剂1mg', manufacturer: '常州四药、山东信谊、上海信谊、华北制药、江苏恩华', unit: '盒', unitPrice: 8.0 },
  { drugKey: 'drug_psy_058', drugName: '氯硝西泮片', specLabel: '片剂0.5mg、2mg', manufacturer: '江苏恩华、上海信谊、齐鲁制药、山东信谊、湖南洞庭', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_psy_059', drugName: '奥沙西泮片', specLabel: '片剂15mg', manufacturer: '北京益民、上海信谊、山东信谊、江苏恩华', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_psy_060', drugName: '硝西泮片', specLabel: '片剂5mg、10mg', manufacturer: '上海信谊、山东信谊、江苏恩华、华北制药', unit: '盒', unitPrice: 15.0 },
  { drugKey: 'drug_psy_061', drugName: '氟西泮胶囊', specLabel: '胶囊15mg、30mg', manufacturer: '上海信谊、山东信谊、江苏恩华', unit: '盒', unitPrice: 20.0 },
  { drugKey: 'drug_psy_062', drugName: '替马西泮胶囊', specLabel: '胶囊7.5mg、15mg、30mg', manufacturer: '国内较少', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_063', drugName: '咪达唑仑片', specLabel: '片剂15mg；注射液5mg/1ml、10mg/2ml', manufacturer: '江苏恩华、上海上药、山东信谊、宜昌人福', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_064', drugName: '三唑仑片', specLabel: '片剂0.125mg、0.25mg', manufacturer: '国内严格管控，厂家极少，如山东信谊', unit: '盒', unitPrice: 25.0 },
  // 抗焦虑/镇静催眠药（非BZD）
  { drugKey: 'drug_psy_065', drugName: '唑吡坦片', specLabel: '片剂10mg；口崩片10mg', manufacturer: '赛诺菲（思诺思）、华海药业、江苏恩华、齐鲁制药', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_066', drugName: '佐匹克隆片', specLabel: '片剂7.5mg', manufacturer: '赛诺菲（忆孟返）、华海药业、江苏恩华、齐鲁制药', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_psy_067', drugName: '右佐匹克隆片', specLabel: '片剂2mg、3mg', manufacturer: '上海中西、成都康弘、华海药业、齐鲁制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_068', drugName: '扎来普隆胶囊', specLabel: '胶囊/片剂5mg、10mg', manufacturer: '华海药业、江苏恩华、齐鲁制药、成都康弘', unit: '盒', unitPrice: 32.0 },
  // 抗焦虑/镇静催眠药（其他）
  { drugKey: 'drug_psy_069', drugName: '丁螺环酮片', specLabel: '片剂5mg、10mg', manufacturer: '华海药业、江苏恩华、常州四药、齐鲁制药', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_psy_070', drugName: '坦度螺酮胶囊', specLabel: '胶囊/片剂5mg、10mg', manufacturer: '日本住友（原研）、成都倍特、江苏恩华、齐鲁制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_071', drugName: '雷美替胺片', specLabel: '片剂8mg', manufacturer: '日本武田（原研）、国内较少', unit: '盒', unitPrice: 120.0 },
  { drugKey: 'drug_psy_072', drugName: '苏沃雷生片', specLabel: '片剂5mg、10mg、15mg、20mg', manufacturer: '默沙东（原研）、国内较少', unit: '盒', unitPrice: 180.0 },
  { drugKey: 'drug_psy_073', drugName: '羟嗪片', specLabel: '片剂10mg、25mg；糖浆', manufacturer: '国内多家，如上海信谊、山东信谊', unit: '盒', unitPrice: 15.0 },
  // 心境稳定剂
  { drugKey: 'drug_psy_074', drugName: '碳酸锂片', specLabel: '片剂250mg、300mg；缓释片300mg、450mg', manufacturer: '湖南千金、江苏恩华、上海信谊、山东信谊、华北制药', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_psy_075', drugName: '丙戊酸钠片', specLabel: '片剂200mg、500mg；缓释片500mg；口服液200mg/ml；注射剂400mg/4ml', manufacturer: '赛诺菲（德巴金）、湖南湘中、上海信谊、江苏恩华、山东信谊', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_076', drugName: '丙戊酸镁片', specLabel: '片剂250mg、500mg；缓释片500mg', manufacturer: '湖南湘中、山东信谊、江苏恩华', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_077', drugName: '拉莫三嗪片', specLabel: '片剂25mg、50mg、100mg、200mg；分散片', manufacturer: '葛兰素史克（利必通）、华海药业、江苏恩华、齐鲁制药', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_078', drugName: '卡马西平片', specLabel: '片剂100mg、200mg；缓释片400mg', manufacturer: '诺华（得理多）、上海信谊、江苏恩华、山东信谊、华北制药', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_psy_079', drugName: '奥卡西平片', specLabel: '片剂150mg、300mg、600mg', manufacturer: '诺华（曲莱）、华海药业、江苏恩华、齐鲁制药、成都康弘', unit: '盒', unitPrice: 55.0 },
  { drugKey: 'drug_psy_080', drugName: '托吡酯片', specLabel: '片剂25mg、50mg、100mg；胶囊', manufacturer: '强生（妥泰）、华海药业、江苏恩华、齐鲁制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_081', drugName: '加巴喷丁胶囊', specLabel: '胶囊/片剂100mg、300mg、400mg', manufacturer: '辉瑞（纽诺汀）、江苏恩华、齐鲁制药、华海药业', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_082', drugName: '普瑞巴林胶囊', specLabel: '胶囊25mg、75mg、150mg、300mg', manufacturer: '辉瑞（乐瑞卡）、华海药业、石药集团、齐鲁制药、江苏恩华', unit: '盒', unitPrice: 75.0 },
  { drugKey: 'drug_psy_083', drugName: '左乙拉西坦片', specLabel: '片剂250mg、500mg、1000mg；口服液；注射剂', manufacturer: '优时比（开浦兰）、华海药业、江苏恩华、齐鲁制药、石药集团', unit: '盒', unitPrice: 95.0 },
  // 抗ADHD药物
  { drugKey: 'drug_psy_084', drugName: '哌甲酯片', specLabel: '片剂10mg；缓释片18mg、36mg、54mg', manufacturer: '诺华（利他林/专注达）、华海药业、江苏恩华', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_085', drugName: '托莫西汀胶囊', specLabel: '胶囊10mg、18mg、25mg、40mg、60mg', manufacturer: '礼来（择思达）、华海药业、齐鲁制药、成都康弘', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_psy_086', drugName: '胍法辛缓释片', specLabel: '缓释片1mg、2mg、3mg、4mg', manufacturer: '夏尔（原研）、国内较少', unit: '盒', unitPrice: 150.0 },
  { drugKey: 'drug_psy_087', drugName: '可乐定片', specLabel: '片剂0.075mg、0.1mg；缓释片0.1mg', manufacturer: '国内多家，如上海信谊、山东信谊、江苏恩华', unit: '盒', unitPrice: 15.0 },
  // 抗痴呆药
  { drugKey: 'drug_psy_088', drugName: '多奈哌齐片', specLabel: '片剂5mg、10mg；口崩片5mg、10mg', manufacturer: '卫材（安理申）、华海药业、齐鲁制药、成都康弘、江苏豪森', unit: '盒', unitPrice: 95.0 },
  { drugKey: 'drug_psy_089', drugName: '卡巴拉汀胶囊', specLabel: '胶囊1.5mg、3mg、4.5mg、6mg；贴片4.6mg、9.5mg', manufacturer: '诺华（艾斯能）、华海药业、齐鲁制药', unit: '盒', unitPrice: 75.0 },
  { drugKey: 'drug_psy_090', drugName: '加兰他敏片', specLabel: '片剂4mg、8mg、12mg；缓释胶囊', manufacturer: '强生（原研）、国内部分，如华海药业', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_091', drugName: '美金刚片', specLabel: '片剂10mg、20mg', manufacturer: '丹麦灵北（易倍申）、华海药业、齐鲁制药、成都康弘', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_psy_092', drugName: '石杉碱甲片', specLabel: '片剂50μg、100μg', manufacturer: '上海复旦复华、河南太龙、浙江海正', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_psy_093', drugName: '奥拉西坦胶囊', specLabel: '胶囊/注射液多种规格', manufacturer: '石药集团、齐鲁制药、江苏恩华、成都康弘', unit: '盒', unitPrice: 40.0 },
  { drugKey: 'drug_psy_094', drugName: '吡拉西坦片', specLabel: '片剂0.4g、0.8g；注射液', manufacturer: '国内多家，如上海信谊、山东信谊、华北制药、石药集团', unit: '盒', unitPrice: 18.0 },
  // 酒精/物质依赖治疗药
  { drugKey: 'drug_psy_095', drugName: '纳曲酮片', specLabel: '片剂50mg', manufacturer: '国内多家，如上海信谊、江苏恩华', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_psy_096', drugName: '阿坎酸片', specLabel: '片剂333mg', manufacturer: '国内较少', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_psy_097', drugName: '双硫仑片', specLabel: '片剂250mg', manufacturer: '国内较少', unit: '盒', unitPrice: 30.0 },
  { drugKey: 'drug_psy_098', drugName: '美沙酮口服液', specLabel: '口服液10mg/ml、20mg/ml', manufacturer: '国家定点生产，如东北制药', unit: '瓶', unitPrice: 25.0 },
  { drugKey: 'drug_psy_099', drugName: '丁丙诺啡片', specLabel: '片剂0.2mg、0.4mg、2mg、8mg；贴片', manufacturer: '国内多家，如天津药物研究院、上海信谊', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_100', drugName: '伐尼克兰片', specLabel: '片剂0.5mg、1mg', manufacturer: '辉瑞（畅沛）', unit: '盒', unitPrice: 180.0 },
  // 其他精神科辅助用药
  { drugKey: 'drug_psy_101', drugName: '氟哌噻吨美利曲辛片', specLabel: '片剂10.5mg（氟哌噻吨0.5mg+美利曲辛10mg）', manufacturer: '丹麦灵北（黛力新）、成都倍特、山东信谊', unit: '盒', unitPrice: 55.0 },
  { drugKey: 'drug_psy_102', drugName: '九味镇心颗粒', specLabel: '颗粒6g/袋', manufacturer: '北京同仁堂、承德颈复康、华润三九', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_psy_103', drugName: '舒肝解郁胶囊', specLabel: '胶囊0.36g', manufacturer: '成都康弘、华润三九、山东沃华', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_psy_104', drugName: '解郁丸', specLabel: '小蜜丸每袋10g', manufacturer: '河南宛西制药、山东沃华、吉林敖东', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_psy_105', drugName: '安神补脑液', specLabel: '口服液10ml/支', manufacturer: '吉林敖东、山东鲁南、华润三九', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_psy_106', drugName: '枣仁安神胶囊', specLabel: '胶囊0.45g', manufacturer: '华润三九、浙江康恩贝、山东沃华', unit: '盒', unitPrice: 30.0 },
  // ===== 新增常用药 =====
  { drugKey: 'drug_com_001', drugName: '维生素B6片', specLabel: '10mg*100片', manufacturer: '华中制药', unit: '瓶', unitPrice: 4.5 },
  { drugKey: 'drug_com_002', drugName: '维生素B1片', specLabel: '10mg*100片', manufacturer: '天津力生制药', unit: '瓶', unitPrice: 3.5 },
  { drugKey: 'drug_com_003', drugName: '维生素B12片', specLabel: '25μg*100片', manufacturer: '华北制药', unit: '瓶', unitPrice: 8.0 },
  { drugKey: 'drug_com_004', drugName: '谷维素片', specLabel: '10mg*100片', manufacturer: '上海金山制药', unit: '瓶', unitPrice: 6.5 },
  { drugKey: 'drug_com_005', drugName: '对乙酰氨基酚片', specLabel: '0.5g*20片', manufacturer: '中美史克', unit: '盒', unitPrice: 12.0 },
  { drugKey: 'drug_com_006', drugName: '头孢克肟胶囊', specLabel: '100mg*6粒', manufacturer: '广州白云山制药', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_com_007', drugName: '头孢拉定胶囊', specLabel: '0.25g*24粒', manufacturer: '华北制药', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_com_008', drugName: '雷贝拉唑钠肠溶片', specLabel: '10mg*7片', manufacturer: '卫材药业', unit: '盒', unitPrice: 75.0 },
  { drugKey: 'drug_com_009', drugName: '多潘立酮片', specLabel: '10mg*30片', manufacturer: '西安杨森', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_com_010', drugName: '阿司匹林肠溶片', specLabel: '100mg*30片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_com_011', drugName: '硫酸氢氯吡格雷片', specLabel: '75mg*7片', manufacturer: '赛诺菲', unit: '盒', unitPrice: 108.0 },
  { drugKey: 'drug_com_012', drugName: '苯磺酸氨氯地平片', specLabel: '5mg*7片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_com_013', drugName: '辛伐他汀片', specLabel: '20mg*7片', manufacturer: '默沙东', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_com_014', drugName: '西替利嗪片', specLabel: '10mg*6片', manufacturer: '优时比', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_com_015', drugName: '泼尼松片', specLabel: '5mg*100片', manufacturer: '浙江仙琚制药', unit: '瓶', unitPrice: 6.0 },
  { drugKey: 'drug_com_016', drugName: '甲泼尼龙片', specLabel: '4mg*30片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_com_017', drugName: '葡萄糖酸钙片', specLabel: '0.5g*100片', manufacturer: '哈药集团', unit: '瓶', unitPrice: 12.0 },
  { drugKey: 'drug_com_018', drugName: '氯化钾缓释片', specLabel: '0.5g*24片', manufacturer: '广州迈特兴华', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_com_019', drugName: '0.9%氯化钠注射液', specLabel: '500ml', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 5.5 },
  { drugKey: 'drug_com_020', drugName: '5%葡萄糖注射液', specLabel: '500ml', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 5.0 },
  { drugKey: 'drug_com_021', drugName: '复合维生素B片', specLabel: '100片', manufacturer: '广东恒健制药', unit: '瓶', unitPrice: 6.0 },
  // ===== 多厂家/多规格药品 =====
  // 舍曲林
  { drugKey: 'drug_psy_107', drugName: '盐酸舍曲林片', specLabel: '50mg*14片', manufacturer: '浙江华海药业', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_psy_108', drugName: '盐酸舍曲林片', specLabel: '50mg*14片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 98.0 },
  { drugKey: 'drug_psy_109', drugName: '盐酸舍曲林片', specLabel: '50mg*14片', manufacturer: '广东彼迪药业', unit: '盒', unitPrice: 42.0 },
  // 氟西汀
  { drugKey: 'drug_psy_110', drugName: '盐酸氟西汀胶囊', specLabel: '20mg*28粒', manufacturer: '礼来制药', unit: '盒', unitPrice: 260.0 },
  { drugKey: 'drug_psy_111', drugName: '盐酸氟西汀分散片', specLabel: '20mg*14片', manufacturer: '上海中西制药', unit: '盒', unitPrice: 68.0 },
  // 帕罗西汀
  { drugKey: 'drug_psy_112', drugName: '盐酸帕罗西汀片', specLabel: '20mg*10片', manufacturer: '葛兰素史克', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_psy_113', drugName: '盐酸帕罗西汀片', specLabel: '20mg*14片', manufacturer: '浙江华海药业', unit: '盒', unitPrice: 55.0 },
  // 艾司西酞普兰
  { drugKey: 'drug_psy_114', drugName: '草酸艾司西酞普兰片', specLabel: '10mg*7片', manufacturer: '丹麦灵北制药', unit: '盒', unitPrice: 108.0 },
  { drugKey: 'drug_psy_115', drugName: '草酸艾司西酞普兰片', specLabel: '10mg*14片', manufacturer: '山东京卫制药', unit: '盒', unitPrice: 65.0 },
  // 文拉法辛
  { drugKey: 'drug_psy_116', drugName: '盐酸文拉法辛缓释胶囊', specLabel: '75mg*14粒', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 135.0 },
  { drugKey: 'drug_psy_117', drugName: '盐酸文拉法辛缓释片', specLabel: '75mg*14片', manufacturer: '成都康弘药业', unit: '盒', unitPrice: 85.0 },
  // 奥氮平
  { drugKey: 'drug_psy_118', drugName: '奥氮平片', specLabel: '5mg*28片', manufacturer: '礼来制药', unit: '盒', unitPrice: 390.0 },
  { drugKey: 'drug_psy_119', drugName: '奥氮平片', specLabel: '5mg*14片', manufacturer: '江苏豪森药业', unit: '盒', unitPrice: 85.0 },
  // 利培酮
  { drugKey: 'drug_psy_120', drugName: '利培酮片', specLabel: '1mg*20片', manufacturer: '西安杨森', unit: '盒', unitPrice: 75.0 },
  { drugKey: 'drug_psy_121', drugName: '利培酮口崩片', specLabel: '1mg*20片', manufacturer: '吉林省西点药业', unit: '盒', unitPrice: 55.0 },
  // 喹硫平
  { drugKey: 'drug_psy_122', drugName: '富马酸喹硫平片', specLabel: '200mg*20片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 280.0 },
  { drugKey: 'drug_psy_123', drugName: '富马酸喹硫平片', specLabel: '100mg*30片', manufacturer: '湖南洞庭药业', unit: '盒', unitPrice: 65.0 },
  // 丙戊酸钠
  { drugKey: 'drug_psy_124', drugName: '丙戊酸钠缓释片', specLabel: '0.5g*30片', manufacturer: '赛诺菲制药', unit: '盒', unitPrice: 88.0 },
  { drugKey: 'drug_psy_125', drugName: '丙戊酸钠片', specLabel: '0.2g*100片', manufacturer: '湖南省湘中制药', unit: '瓶', unitPrice: 25.0 },
  // 碳酸锂
  { drugKey: 'drug_psy_126', drugName: '碳酸锂缓释片', specLabel: '0.3g*100片', manufacturer: '江苏恩华药业', unit: '瓶', unitPrice: 35.0 },
  // 阿普唑仑
  { drugKey: 'drug_psy_127', drugName: '阿普唑仑片', specLabel: '0.4mg*100片', manufacturer: '山东信谊制药', unit: '瓶', unitPrice: 18.0 },
  // 艾司唑仑
  { drugKey: 'drug_psy_128', drugName: '艾司唑仑片', specLabel: '1mg*100片', manufacturer: '山东信谊制药', unit: '瓶', unitPrice: 15.0 },
  // 佐匹克隆
  { drugKey: 'drug_psy_129', drugName: '右佐匹克隆片', specLabel: '3mg*6片', manufacturer: '成都康弘药业', unit: '盒', unitPrice: 35.0 },
  // ===== 心血管系统药物 =====
  { drugKey: 'drug_cv_001', drugName: '厄贝沙坦片', specLabel: '150mg*7片', manufacturer: '赛诺菲制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_cv_002', drugName: '厄贝沙坦氢氯噻嗪片', specLabel: '150mg/12.5mg*7片', manufacturer: '赛诺菲制药', unit: '盒', unitPrice: 55.0 },
  { drugKey: 'drug_cv_003', drugName: '缬沙坦胶囊', specLabel: '80mg*7粒', manufacturer: '诺华制药', unit: '盒', unitPrice: 52.0 },
  { drugKey: 'drug_cv_004', drugName: '氯沙坦钾片', specLabel: '50mg*7片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 48.0 },
  { drugKey: 'drug_cv_005', drugName: '苯磺酸氨氯地平片', specLabel: '5mg*7片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_cv_006', drugName: '苯磺酸左旋氨氯地平片', specLabel: '2.5mg*14片', manufacturer: '施慧达药业', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_cv_007', drugName: '美托洛尔缓释片', specLabel: '47.5mg*7片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_cv_008', drugName: '比索洛尔片', specLabel: '5mg*10片', manufacturer: '默克制药', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_cv_009', drugName: '依那普利片', specLabel: '10mg*16片', manufacturer: '扬子江药业', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_cv_010', drugName: '培哚普利片', specLabel: '4mg*30片', manufacturer: '施维雅制药', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_cv_011', drugName: '氢氯噻嗪片', specLabel: '25mg*100片', manufacturer: '常州制药', unit: '瓶', unitPrice: 8.0 },
  { drugKey: 'drug_cv_012', drugName: '螺内酯片', specLabel: '20mg*100片', manufacturer: '上海信谊药厂', unit: '瓶', unitPrice: 18.0 },
  { drugKey: 'drug_cv_013', drugName: '呋塞米片', specLabel: '20mg*100片', manufacturer: '江苏亚邦爱普森', unit: '瓶', unitPrice: 12.0 },
  { drugKey: 'drug_cv_014', drugName: '单硝酸异山梨酯片', specLabel: '20mg*48片', manufacturer: '鲁南贝特制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_cv_015', drugName: '阿司匹林肠溶片', specLabel: '100mg*30片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_cv_016', drugName: '氯吡格雷片', specLabel: '75mg*7片', manufacturer: '赛诺菲制药', unit: '盒', unitPrice: 98.0 },
  { drugKey: 'drug_cv_017', drugName: '华法林钠片', specLabel: '2.5mg*60片', manufacturer: '上海信谊药厂', unit: '瓶', unitPrice: 52.0 },
  { drugKey: 'drug_cv_018', drugName: '瑞舒伐他汀钙片', specLabel: '10mg*7片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_cv_019', drugName: '普伐他汀钠片', specLabel: '20mg*7片', manufacturer: '第一三共制药', unit: '盒', unitPrice: 52.0 },
  { drugKey: 'drug_cv_020', drugName: '地高辛片', specLabel: '0.25mg*30片', manufacturer: '上海信谊药厂', unit: '瓶', unitPrice: 22.0 },
  // ===== 呼吸系统药物 =====
  { drugKey: 'drug_res_001', drugName: '布地奈德福莫特罗吸入剂', specLabel: '160μg/4.5μg*60吸', manufacturer: '阿斯利康', unit: '支', unitPrice: 260.0 },
  { drugKey: 'drug_res_002', drugName: '沙美特罗替卡松吸入剂', specLabel: '250μg/50μg*60吸', manufacturer: '葛兰素史克', unit: '支', unitPrice: 245.0 },
  { drugKey: 'drug_res_003', drugName: '噻托溴铵粉吸入剂', specLabel: '18μg*10粒', manufacturer: '勃林格殷格翰', unit: '盒', unitPrice: 145.0 },
  { drugKey: 'drug_res_004', drugName: '孟鲁司特钠片', specLabel: '10mg*5片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_res_005', drugName: '沙丁胺醇气雾剂', specLabel: '100μg/揿*200揿', manufacturer: '葛兰素史克', unit: '支', unitPrice: 35.0 },
  { drugKey: 'drug_res_006', drugName: '异丙托溴铵气雾剂', specLabel: '20μg/揿*200揿', manufacturer: '勃林格殷格翰', unit: '支', unitPrice: 58.0 },
  { drugKey: 'drug_res_007', drugName: '复方甲氧那明胶囊', specLabel: '60粒', manufacturer: '上海第一三共', unit: '瓶', unitPrice: 48.0 },
  { drugKey: 'drug_res_008', drugName: '桉柠蒎肠溶软胶囊', specLabel: '0.3g*12粒', manufacturer: '北京远大九和药业', unit: '盒', unitPrice: 32.0 },
  // ===== 消化系统药物 =====
  { drugKey: 'drug_gi_001', drugName: '泮托拉唑钠肠溶片', specLabel: '40mg*14片', manufacturer: '德国奈科明', unit: '盒', unitPrice: 78.0 },
  { drugKey: 'drug_gi_002', drugName: '雷贝拉唑钠肠溶片', specLabel: '10mg*14片', manufacturer: '卫材药业', unit: '盒', unitPrice: 95.0 },
  { drugKey: 'drug_gi_003', drugName: '埃索美拉唑镁肠溶片', specLabel: '20mg*7片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 72.0 },
  { drugKey: 'drug_gi_004', drugName: '多潘立酮片', specLabel: '10mg*30片', manufacturer: '西安杨森', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_gi_005', drugName: '莫沙必利片', specLabel: '5mg*24片', manufacturer: '鲁南贝特制药', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_gi_006', drugName: '铝碳酸镁咀嚼片', specLabel: '0.5g*20片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_gi_007', drugName: '双歧杆菌三联活菌胶囊', specLabel: '0.21g*24粒', manufacturer: '上海信谊药厂', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_gi_008', drugName: '地衣芽孢杆菌活菌胶囊', specLabel: '0.25g*12粒', manufacturer: '东北制药集团', unit: '盒', unitPrice: 22.0 },
  // ===== 内分泌/糖尿病药物 =====
  { drugKey: 'drug_endo_001', drugName: '格列美脲片', specLabel: '2mg*15片', manufacturer: '赛诺菲制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_endo_002', drugName: '格列齐特缓释片', specLabel: '30mg*30片', manufacturer: '施维雅制药', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_endo_003', drugName: '瑞格列奈片', specLabel: '1mg*30片', manufacturer: '诺和诺德', unit: '盒', unitPrice: 68.0 },
  { drugKey: 'drug_endo_004', drugName: '阿卡波糖片', specLabel: '50mg*30片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 48.0 },
  { drugKey: 'drug_endo_005', drugName: '伏格列波糖片', specLabel: '0.2mg*30片', manufacturer: '武田制药', unit: '盒', unitPrice: 55.0 },
  { drugKey: 'drug_endo_006', drugName: '吡格列酮片', specLabel: '15mg*7片', manufacturer: '武田制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_endo_007', drugName: '西格列汀片', specLabel: '100mg*7片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 68.0 },
  { drugKey: 'drug_endo_008', drugName: '达格列净片', specLabel: '10mg*14片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_endo_009', drugName: '左甲状腺素钠片', specLabel: '50μg*100片', manufacturer: '默克制药', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_endo_010', drugName: '甲巯咪唑片', specLabel: '10mg*50片', manufacturer: '默克制药', unit: '盒', unitPrice: 35.0 },
  // ===== 泌尿系统药物 =====
  { drugKey: 'drug_uro_001', drugName: '坦索罗辛缓释胶囊', specLabel: '0.2mg*10粒', manufacturer: '安斯泰来制药', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_uro_002', drugName: '非那雄胺片', specLabel: '5mg*10片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 72.0 },
  { drugKey: 'drug_uro_003', drugName: '托特罗定片', specLabel: '2mg*14片', manufacturer: '南京美瑞制药', unit: '盒', unitPrice: 45.0 },
  // ===== 维生素及矿物质类 =====
  { drugKey: 'drug_vit_001', drugName: '维生素B1片', specLabel: '10mg*100片', manufacturer: '华中药业股份有限公司', unit: '瓶', unitPrice: 4.5 },
  { drugKey: 'drug_vit_002', drugName: '维生素B6片', specLabel: '10mg*100片', manufacturer: '华中药业股份有限公司', unit: '瓶', unitPrice: 3.8 },
  { drugKey: 'drug_vit_003', drugName: '维生素B12片', specLabel: '25μg*100片', manufacturer: '山西云鹏制药', unit: '瓶', unitPrice: 6.5 },
  { drugKey: 'drug_vit_004', drugName: '维生素D3滴剂', specLabel: '400IU*30粒', manufacturer: '国药控股星鲨制药', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_vit_005', drugName: '维生素E软胶囊', specLabel: '100mg*30粒', manufacturer: '浙江医药股份有限公司', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_vit_006', drugName: '复合维生素B片', specLabel: '100片', manufacturer: '华中药业股份有限公司', unit: '瓶', unitPrice: 5.2 },
  { drugKey: 'drug_vit_007', drugName: '叶酸片', specLabel: '0.4mg*31片', manufacturer: '北京斯利安药业', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_vit_008', drugName: '甲钴胺片', specLabel: '0.5mg*20片', manufacturer: '卫材药业', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_vit_009', drugName: '维生素A软胶囊', specLabel: '2.5万IU*100粒', manufacturer: '南京海鲸药业', unit: '瓶', unitPrice: 12.0 },
  { drugKey: 'drug_vit_010', drugName: '碳酸钙D3片', specLabel: '600mg*60片', manufacturer: '惠氏制药', unit: '瓶', unitPrice: 58.0 },
  // ===== 镇痛及非甾体抗炎药 =====
  { drugKey: 'drug_pain_001', drugName: '对乙酰氨基酚片', specLabel: '0.5g*20片', manufacturer: '上海强生制药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_pain_002', drugName: '塞来昔布胶囊', specLabel: '0.2g*6粒', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 48.0 },
  { drugKey: 'drug_pain_003', drugName: '氨酚待因片', specLabel: '20片', manufacturer: '国药集团工业有限公司', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_pain_004', drugName: '盐酸曲马多缓释片', specLabel: '100mg*10片', manufacturer: '萌蒂制药', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_pain_005', drugName: '双氯芬酸钠缓释片', specLabel: '75mg*10片', manufacturer: '北京诺华制药', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_pain_006', drugName: '美洛昔康片', specLabel: '7.5mg*7片', manufacturer: '勃林格殷格翰', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_pain_007', drugName: '萘普生缓释片', specLabel: '0.5g*10片', manufacturer: '浙江惠松制药', unit: '盒', unitPrice: 18.0 },
  // ===== 激素类药物 =====
  { drugKey: 'drug_horm_001', drugName: '左甲状腺素钠片', specLabel: '50μg*100片', manufacturer: '默克雪兰诺', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_horm_002', drugName: '泼尼松片', specLabel: '5mg*100片', manufacturer: '浙江仙琚制药', unit: '瓶', unitPrice: 8.5 },
  { drugKey: 'drug_horm_003', drugName: '地塞米松片', specLabel: '0.75mg*100片', manufacturer: '广东柏赛罗药业', unit: '瓶', unitPrice: 10.0 },
  { drugKey: 'drug_horm_004', drugName: '黄体酮胶囊', specLabel: '50mg*20粒', manufacturer: '浙江仙琚制药', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_horm_005', drugName: '左炔诺孕酮片', specLabel: '0.75mg*2片', manufacturer: '华润紫竹药业', unit: '盒', unitPrice: 25.0 },
  { drugKey: 'drug_horm_006', drugName: '甲泼尼龙片', specLabel: '4mg*30片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_horm_007', drugName: '螺内酯片', specLabel: '20mg*100片', manufacturer: '杭州民生药业', unit: '瓶', unitPrice: 18.0 },
  // ===== 抗生素类（补充） =====
  { drugKey: 'drug_abx_001', drugName: '头孢克肟胶囊', specLabel: '0.1g*6粒', manufacturer: '广州白云山制药', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_abx_002', drugName: '莫西沙星片', specLabel: '0.4g*3片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_abx_003', drugName: '阿奇霉素分散片', specLabel: '0.25g*6片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 52.0 },
  { drugKey: 'drug_abx_004', drugName: '盐酸克林霉素胶囊', specLabel: '0.15g*12粒', manufacturer: '重庆华邦制药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_abx_005', drugName: '注射用万古霉素', specLabel: '0.5g/支', manufacturer: '礼来制药', unit: '支', unitPrice: 128.0 },
  { drugKey: 'drug_abx_006', drugName: '注射用美罗培南', specLabel: '0.5g/支', manufacturer: '住友制药', unit: '支', unitPrice: 185.0 },
  { drugKey: 'drug_abx_007', drugName: '头孢克洛胶囊', specLabel: '0.25g*6粒', manufacturer: '礼来制药', unit: '盒', unitPrice: 42.0 },
  { drugKey: 'drug_abx_008', drugName: '罗红霉素分散片', specLabel: '0.15g*12片', manufacturer: '哈药六厂', unit: '盒', unitPrice: 22.0 },
  // ===== 降压药（补充） =====
  { drugKey: 'drug_anti_001', drugName: '苯磺酸氨氯地平片', specLabel: '5mg*7片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_anti_002', drugName: '缬沙坦胶囊', specLabel: '80mg*7粒', manufacturer: '北京诺华制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_anti_003', drugName: '氯沙坦钾片', specLabel: '50mg*7片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 48.0 },
  { drugKey: 'drug_anti_004', drugName: '酒石酸美托洛尔片', specLabel: '25mg*20片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 15.0 },
  { drugKey: 'drug_anti_005', drugName: '富马酸比索洛尔片', specLabel: '5mg*10片', manufacturer: '默克雪兰诺', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_anti_006', drugName: '依那普利片', specLabel: '10mg*10片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_anti_007', drugName: '盐酸贝那普利片', specLabel: '10mg*14片', manufacturer: '北京诺华制药', unit: '盒', unitPrice: 42.0 },
  { drugKey: 'drug_anti_008', drugName: '氢氯噻嗪片', specLabel: '25mg*100片', manufacturer: '山西云鹏制药', unit: '瓶', unitPrice: 6.5 },
  // ===== 降糖药（补充） =====
  { drugKey: 'drug_diab_001', drugName: '格列美脲片', specLabel: '2mg*15片', manufacturer: '赛诺菲安万特', unit: '盒', unitPrice: 52.0 },
  { drugKey: 'drug_diab_002', drugName: '阿卡波糖片', specLabel: '50mg*30片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_diab_003', drugName: '达格列净片', specLabel: '10mg*14片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 62.0 },
  { drugKey: 'drug_diab_004', drugName: '磷酸西格列汀片', specLabel: '100mg*7片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 68.0 },
  { drugKey: 'drug_diab_005', drugName: '门冬胰岛素注射液', specLabel: '300IU/3ml(笔芯)', manufacturer: '诺和诺德', unit: '支', unitPrice: 95.0 },
  { drugKey: 'drug_diab_006', drugName: '甘精胰岛素注射液', specLabel: '300IU/3ml(预填充)', manufacturer: '赛诺菲安万特', unit: '支', unitPrice: 185.0 },
  { drugKey: 'drug_diab_007', drugName: '利拉鲁肽注射液', specLabel: '18mg/3ml(预填充)', manufacturer: '诺和诺德', unit: '支', unitPrice: 420.0 },
  // ===== 消化系统药物（补充） =====
  { drugKey: 'drug_dig_001', drugName: '雷贝拉唑钠肠溶片', specLabel: '10mg*7片', manufacturer: '卫材药业', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_dig_002', drugName: '铝碳酸镁咀嚼片', specLabel: '0.5g*20片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_dig_003', drugName: '多潘立酮片', specLabel: '10mg*30片', manufacturer: '西安杨森', unit: '盒', unitPrice: 22.0 },
  { drugKey: 'drug_dig_004', drugName: '枸橼酸莫沙必利片', specLabel: '5mg*24片', manufacturer: '鲁南贝特制药', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_dig_005', drugName: '乳果糖口服溶液', specLabel: '15ml*6袋', manufacturer: '雅培制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_dig_006', drugName: '复方甘草酸苷片', specLabel: '25mg*100片', manufacturer: '卫材药业', unit: '瓶', unitPrice: 85.0 },
  { drugKey: 'drug_dig_007', drugName: '注射用还原型谷胱甘肽', specLabel: '0.6g/支', manufacturer: '重庆药友制药', unit: '支', unitPrice: 28.0 },
  { drugKey: 'drug_dig_008', drugName: '熊去氧胆酸胶囊', specLabel: '250mg*25粒', manufacturer: '德国福克大药厂', unit: '盒', unitPrice: 220.0 },
  // ===== 呼吸系统药物（补充） =====
  { drugKey: 'drug_resp_001', drugName: '乙酰半胱氨酸泡腾片', specLabel: '0.6g*4片', manufacturer: '意大利赞邦', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_resp_002', drugName: '吸入用布地奈德混悬液', specLabel: '1mg/2ml*5支', manufacturer: '阿斯利康', unit: '盒', unitPrice: 68.0 },
  { drugKey: 'drug_resp_003', drugName: '硫酸沙丁胺醇气雾剂', specLabel: '100μg/揿*200揿', manufacturer: '葛兰素史克', unit: '瓶', unitPrice: 32.0 },
  { drugKey: 'drug_resp_004', drugName: '硫酸特布他林雾化液', specLabel: '5mg/2ml*5支', manufacturer: '阿斯利康', unit: '盒', unitPrice: 48.0 },
  { drugKey: 'drug_resp_005', drugName: '孟鲁司特钠咀嚼片', specLabel: '5mg*5片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_resp_006', drugName: '噻托溴铵粉雾剂', specLabel: '18μg*10粒', manufacturer: '勃林格殷格翰', unit: '盒', unitPrice: 85.0 },
  // ===== 神经系统药物（补充） =====
  { drugKey: 'drug_neuro_001', drugName: '阿司匹林肠溶片', specLabel: '100mg*30片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_neuro_002', drugName: '硫酸氢氯吡格雷片', specLabel: '75mg*7片', manufacturer: '赛诺菲安万特', unit: '盒', unitPrice: 68.0 },
  { drugKey: 'drug_neuro_003', drugName: '辛伐他汀片', specLabel: '20mg*7片', manufacturer: '默沙东制药', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_neuro_004', drugName: '盐酸文拉法辛缓释胶囊', specLabel: '75mg*14粒', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 98.0 },
  // ===== 泌尿系统药物（补充） =====
  { drugKey: 'drug_uro_004', drugName: '索利那新片', specLabel: '5mg*10片', manufacturer: '安斯泰来制药', unit: '盒', unitPrice: 95.0 },
  { drugKey: 'drug_uro_005', drugName: '托拉塞米片', specLabel: '20mg*6片', manufacturer: '南京新港药业', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_uro_006', drugName: '呋塞米片', specLabel: '20mg*100片', manufacturer: '上海朝晖药业', unit: '瓶', unitPrice: 9.5 },
  // ===== 抗生素（扩充） =====
  { drugKey: 'drug_abx_009', drugName: '头孢克肟胶囊', specLabel: '0.1g*6粒', manufacturer: '广州白云山制药', unit: '盒', unitPrice: 32.0 },
  { drugKey: 'drug_abx_010', drugName: '头孢地尼胶囊', specLabel: '0.1g*10粒', manufacturer: '天津中央药业', unit: '盒', unitPrice: 48.0 },
  { drugKey: 'drug_abx_011', drugName: '阿莫西林克拉维酸钾片', specLabel: '0.375g*6片', manufacturer: '华北制药股份有限公司', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_abx_012', drugName: '盐酸莫西沙星片', specLabel: '0.4g*3片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_abx_013', drugName: '阿奇霉素分散片', specLabel: '0.25g*6片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_abx_014', drugName: '克林霉素胶囊', specLabel: '0.15g*12粒', manufacturer: '重庆药友制药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_abx_015', drugName: '甲硝唑注射液', specLabel: '0.5g/100ml', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 5.5 },
  { drugKey: 'drug_abx_016', drugName: '注射用亚胺培南西司他丁钠', specLabel: '0.5g/支', manufacturer: '默沙东制药', unit: '支', unitPrice: 220.0 },
  // ===== 降压药（扩充） =====
  { drugKey: 'drug_anti_009', drugName: '硝苯地平控释片', specLabel: '30mg*7片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 38.0 },
  { drugKey: 'drug_anti_010', drugName: '厄贝沙坦片', specLabel: '150mg*7片', manufacturer: '赛诺菲安万特', unit: '盒', unitPrice: 42.0 },
  { drugKey: 'drug_anti_011', drugName: '吲达帕胺片', specLabel: '2.5mg*30片', manufacturer: '天津力生制药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_anti_012', drugName: '盐酸特拉唑嗪片', specLabel: '2mg*14片', manufacturer: '雅培制药', unit: '盒', unitPrice: 25.0 },
  // ===== 降糖药（扩充） =====
  { drugKey: 'drug_diab_008', drugName: '格列齐特缓释片', specLabel: '30mg*30片', manufacturer: '施维雅制药', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_diab_009', drugName: '恩格列净片', specLabel: '10mg*10片', manufacturer: '勃林格殷格翰', unit: '盒', unitPrice: 65.0 },
  // ===== 心血管（扩充） =====
  { drugKey: 'drug_cardio_001', drugName: '阿司匹林肠溶片', specLabel: '100mg*30片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 18.0 },
  { drugKey: 'drug_cardio_002', drugName: '硫酸氢氯吡格雷片', specLabel: '75mg*7片', manufacturer: '赛诺菲安万特', unit: '盒', unitPrice: 68.0 },
  { drugKey: 'drug_cardio_003', drugName: '阿托伐他汀钙片', specLabel: '20mg*7片', manufacturer: '辉瑞制药', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_cardio_004', drugName: '瑞舒伐他汀钙片', specLabel: '10mg*7片', manufacturer: '阿斯利康', unit: '盒', unitPrice: 52.0 },
  { drugKey: 'drug_cardio_005', drugName: '硝酸甘油片', specLabel: '0.5mg*100片', manufacturer: '北京益民药业', unit: '瓶', unitPrice: 12.0 },
  { drugKey: 'drug_cardio_006', drugName: '单硝酸异山梨酯片', specLabel: '20mg*48片', manufacturer: '鲁南贝特制药', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_cardio_007', drugName: '华法林钠片', specLabel: '2.5mg*60片', manufacturer: '上海上药信谊', unit: '瓶', unitPrice: 22.0 },
  { drugKey: 'drug_cardio_008', drugName: '利伐沙班片', specLabel: '10mg*5片', manufacturer: '拜耳医药', unit: '盒', unitPrice: 138.0 },
  { drugKey: 'drug_cardio_009', drugName: '地高辛片', specLabel: '0.25mg*100片', manufacturer: '上海上药信谊', unit: '瓶', unitPrice: 28.0 },
  // ===== 输液/溶媒 =====
  { drugKey: 'drug_iv_001', drugName: '0.9%氯化钠注射液', specLabel: '250ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 3.2 },
  { drugKey: 'drug_iv_002', drugName: '0.9%氯化钠注射液', specLabel: '500ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 4.5 },
  { drugKey: 'drug_iv_003', drugName: '5%葡萄糖注射液', specLabel: '250ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 3.0 },
  { drugKey: 'drug_iv_004', drugName: '5%葡萄糖注射液', specLabel: '500ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 4.2 },
  { drugKey: 'drug_iv_005', drugName: '10%葡萄糖注射液', specLabel: '500ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 4.8 },
  { drugKey: 'drug_iv_006', drugName: '葡萄糖氯化钠注射液', specLabel: '500ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 4.5 },
  { drugKey: 'drug_iv_007', drugName: '乳酸林格氏液', specLabel: '500ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 6.8 },
  { drugKey: 'drug_iv_008', drugName: '甘露醇注射液', specLabel: '250ml/袋', manufacturer: '四川科伦药业', unit: '袋', unitPrice: 5.5 },
  { drugKey: 'drug_iv_009', drugName: '脂肪乳注射液', specLabel: '250ml/瓶', manufacturer: '华瑞制药', unit: '瓶', unitPrice: 45.0 },
  { drugKey: 'drug_iv_010', drugName: '复方氨基酸注射液', specLabel: '250ml/瓶', manufacturer: '华瑞制药', unit: '瓶', unitPrice: 38.0 },
  // ===== 急救药 =====
  { drugKey: 'drug_er_001', drugName: '盐酸肾上腺素注射液', specLabel: '1mg/1ml/支', manufacturer: '武汉远大制药', unit: '支', unitPrice: 8.5 },
  { drugKey: 'drug_er_002', drugName: '重酒石酸去甲肾上腺素注射液', specLabel: '2mg/1ml/支', manufacturer: '上海禾丰制药', unit: '支', unitPrice: 12.0 },
  { drugKey: 'drug_er_003', drugName: '盐酸多巴胺注射液', specLabel: '20mg/2ml/支', manufacturer: '上海禾丰制药', unit: '支', unitPrice: 6.5 },
  { drugKey: 'drug_er_004', drugName: '硫酸阿托品注射液', specLabel: '0.5mg/1ml/支', manufacturer: '天津金耀药业', unit: '支', unitPrice: 4.8 },
  { drugKey: 'drug_er_005', drugName: '盐酸利多卡因注射液', specLabel: '0.1g/5ml/支', manufacturer: '上海禾丰制药', unit: '支', unitPrice: 3.5 },
  { drugKey: 'drug_er_006', drugName: '盐酸胺碘酮注射液', specLabel: '150mg/3ml/支', manufacturer: '赛诺菲安万特', unit: '支', unitPrice: 85.0 },
  { drugKey: 'drug_er_007', drugName: '纳洛酮注射液', specLabel: '0.4mg/1ml/支', manufacturer: '北京华素制药', unit: '支', unitPrice: 22.0 },
  { drugKey: 'drug_er_008', drugName: '呋塞米注射液', specLabel: '20mg/2ml/支', manufacturer: '上海朝晖药业', unit: '支', unitPrice: 5.5 },
  { drugKey: 'drug_er_009', drugName: '地塞米松磷酸钠注射液', specLabel: '5mg/1ml/支', manufacturer: '天津金耀药业', unit: '支', unitPrice: 2.8 },
  { drugKey: 'drug_er_010', drugName: '注射用甲泼尼龙琥珀酸钠', specLabel: '40mg/支', manufacturer: '辉瑞制药', unit: '支', unitPrice: 32.0 },
  // ===== 维生素/营养 =====
  { drugKey: 'drug_vit_001', drugName: '维生素C片', specLabel: '0.1g*100片', manufacturer: '东北制药总厂', unit: '瓶', unitPrice: 5.5 },
  { drugKey: 'drug_vit_002', drugName: '维生素B6片', specLabel: '10mg*100片', manufacturer: '天津力生制药', unit: '瓶', unitPrice: 6.0 },
  { drugKey: 'drug_vit_003', drugName: '维生素B12片', specLabel: '25μg*100片', manufacturer: '山西云鹏制药', unit: '瓶', unitPrice: 8.5 },
  { drugKey: 'drug_vit_004', drugName: '叶酸片', specLabel: '0.4mg*31片', manufacturer: '北京斯利安药业', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_vit_005', drugName: '甲钴胺片', specLabel: '0.5mg*20片', manufacturer: '卫材药业', unit: '盒', unitPrice: 35.0 },
  { drugKey: 'drug_vit_006', drugName: '复合维生素B片', specLabel: '100片', manufacturer: '天津力生制药', unit: '瓶', unitPrice: 7.5 },
  { drugKey: 'drug_vit_007', drugName: '维生素D3滴剂', specLabel: '400IU*30粒', manufacturer: '青岛双鲸药业', unit: '盒', unitPrice: 45.0 },
  { drugKey: 'drug_vit_008', drugName: '碳酸钙D3片', specLabel: '1.2g*60片', manufacturer: '惠氏制药', unit: '瓶', unitPrice: 58.0 },
  { drugKey: 'drug_vit_009', drugName: '葡萄糖酸钙片', specLabel: '0.5g*100片', manufacturer: '山东新华制药', unit: '瓶', unitPrice: 12.0 },
  { drugKey: 'drug_vit_010', drugName: '蛋白质粉', specLabel: '450g/罐', manufacturer: '汤臣倍健', unit: '罐', unitPrice: 168.0 },
  // ===== 中成药 =====
  { drugKey: 'drug_tcm_001', drugName: '板蓝根颗粒', specLabel: '10g*20袋', manufacturer: '白云山和记黄埔', unit: '盒', unitPrice: 15.8 },
  { drugKey: 'drug_tcm_002', drugName: '连花清瘟胶囊', specLabel: '0.35g*24粒', manufacturer: '石家庄以岭药业', unit: '盒', unitPrice: 22.5 },
  { drugKey: 'drug_tcm_003', drugName: '藿香正气水', specLabel: '10ml*10支', manufacturer: '北京同仁堂', unit: '盒', unitPrice: 12.0 },
  { drugKey: 'drug_tcm_004', drugName: '逍遥丸', specLabel: '60g/瓶', manufacturer: '北京同仁堂', unit: '瓶', unitPrice: 18.5 },
  { drugKey: 'drug_tcm_005', drugName: '六味地黄丸', specLabel: '60g/瓶', manufacturer: '北京同仁堂', unit: '瓶', unitPrice: 20.0 },
  { drugKey: 'drug_tcm_006', drugName: '金匮肾气丸', specLabel: '60g/瓶', manufacturer: '北京同仁堂', unit: '瓶', unitPrice: 22.0 },
  { drugKey: 'drug_tcm_007', drugName: '补中益气丸', specLabel: '60g/瓶', manufacturer: '北京同仁堂', unit: '瓶', unitPrice: 19.5 },
  { drugKey: 'drug_tcm_008', drugName: '归脾丸', specLabel: '60g/瓶', manufacturer: '北京同仁堂', unit: '瓶', unitPrice: 21.0 },
  { drugKey: 'drug_tcm_009', drugName: '血府逐瘀丸', specLabel: '9g*10丸', manufacturer: '北京同仁堂', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_tcm_010', drugName: '朱砂安神丸', specLabel: '9g*10丸', manufacturer: '北京同仁堂', unit: '盒', unitPrice: 25.0 },
  // ===== 抗抑郁药补充：丙米嗪 =====
  { drugKey: 'drug_psy_130', drugName: '丙米嗪片', specLabel: '片剂25mg', manufacturer: '上海信谊、山东信谊、江苏恩华', unit: '盒', unitPrice: 18.0 },
  // ===== 褪黑素及助眠类 =====
  { drugKey: 'drug_sleep_001', drugName: '褪黑素片', specLabel: '3mg*60片', manufacturer: '汤臣倍健', unit: '瓶', unitPrice: 68.0 },
  // ===== 男科用药 =====
  // ED治疗
  { drugKey: 'drug_male_001', drugName: '枸橼酸西地那非片', specLabel: '50mg*2片', manufacturer: '辉瑞制药（万艾可）', unit: '盒', unitPrice: 128.0 },
  { drugKey: 'drug_male_002', drugName: '他达拉非片', specLabel: '20mg*1片', manufacturer: '礼来制药（希爱力）', unit: '盒', unitPrice: 118.0 },
  { drugKey: 'drug_male_003', drugName: '盐酸伐地那非片', specLabel: '10mg*1片', manufacturer: '拜耳医药（艾力达）', unit: '盒', unitPrice: 98.0 },
  { drugKey: 'drug_male_004', drugName: '阿伐那非片', specLabel: '100mg*1片', manufacturer: '上海汇伦生物', unit: '盒', unitPrice: 88.0 },
  // 前列腺增生
  { drugKey: 'drug_male_005', drugName: '甲磺酸多沙唑嗪缓释片', specLabel: '4mg*7片', manufacturer: '辉瑞制药（可多华）', unit: '盒', unitPrice: 58.0 },
  { drugKey: 'drug_male_006', drugName: '度他雄胺软胶囊', specLabel: '0.5mg*10粒', manufacturer: '葛兰素史克（安福达）', unit: '盒', unitPrice: 85.0 },
  { drugKey: 'drug_male_007', drugName: '锯棕榈提取物胶囊', specLabel: '160mg*60粒', manufacturer: 'Swanson/普丽普莱', unit: '瓶', unitPrice: 128.0 },
  { drugKey: 'drug_male_008', drugName: '普乐安片', specLabel: '0.5g*60片', manufacturer: '云南白药集团', unit: '瓶', unitPrice: 25.0 },
  { drugKey: 'drug_male_009', drugName: '前列舒通胶囊', specLabel: '0.4g*36粒', manufacturer: '保定天浩制药', unit: '盒', unitPrice: 38.0 },
  // 雄激素
  { drugKey: 'drug_male_010', drugName: '十一酸睾酮软胶囊', specLabel: '40mg*16粒', manufacturer: '南京欧加农制药（安特尔）', unit: '盒', unitPrice: 145.0 },
  { drugKey: 'drug_male_011', drugName: '睾酮贴剂', specLabel: '16.3mg/贴*30贴', manufacturer: '江苏亚邦强生', unit: '盒', unitPrice: 398.0 },
  { drugKey: 'drug_male_012', drugName: '丙酸睾酮注射液', specLabel: '25mg/1ml*10支', manufacturer: '上海通用药业', unit: '盒', unitPrice: 45.0 },
  // 早泄
  { drugKey: 'drug_male_013', drugName: '盐酸达泊西汀片', specLabel: '30mg*3片', manufacturer: '美纳里尼（必利劲）', unit: '盒', unitPrice: 248.0 },
  { drugKey: 'drug_male_014', drugName: '复方利多卡因凝胶', specLabel: '10g/支', manufacturer: '同方药业集团', unit: '支', unitPrice: 35.0 },
  // 其他男科
  { drugKey: 'drug_male_015', drugName: '迈之灵片', specLabel: '150mg*20片', manufacturer: '德国礼达大药厂', unit: '盒', unitPrice: 65.0 },
  { drugKey: 'drug_male_016', drugName: '枸橼酸氯米芬胶囊', specLabel: '50mg*20粒', manufacturer: '广州康和药业', unit: '盒', unitPrice: 28.0 },
  { drugKey: 'drug_male_017', drugName: '枸橼酸他莫昔芬片', specLabel: '10mg*60片', manufacturer: '扬子江药业', unit: '瓶', unitPrice: 35.0 },
];

// 生成完整种子数据：添加 quantity / lowStockThreshold / batchNo / expiryDate
export const DRUG_SEEDS: DrugSeedItem[] = RAW_DRUGS.map((drug, index) => ({
  ...drug,
  quantity: 100000,
  lowStockThreshold: calcThreshold(drug.unitPrice),
  batchNo: `B2026${pad(index + 1)}`,
  expiryDate: '2028-12-31',
}));
