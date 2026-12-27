export interface MedicationSpec {
  form: string;
  strength: string;
  packageSize: string;
  label: string;
  manufacturers: string[];
}

export const MEDICATION_FORM_LABELS: Record<string, string> = {
  tablet: '普通片',
  'sustained-release': '缓释片',
  'controlled-release': '控释片',
  capsule: '胶囊',
  injection: '注射液',
  'oral-solution': '口服液',
  sublingual: '舌下片',
  granule: '颗粒',
  suspension: '混悬液',
  'dry-suspension': '干混悬剂',
  syrup: '糖浆',
  suppository: '栓剂',
  'effervescent-tablet': '泡腾片',
  'enteric-tablet': '肠溶片',
  'enteric-capsule': '肠溶胶囊',
  chewable: '咀嚼片',
  'dispersible-tablet': '分散片',
  drop: '滴剂',
  'eye-drops': '滴眼液',
  'nasal-spray': '喷鼻剂',
  buccal: '含片',
  ointment: '软膏',
  cream: '乳膏',
  gel: '乳胶剂',
  lotion: '洗剂',
  'disinfectant-solution': '消毒液',
  'topical-oil': '外用油剂',
  'aerosol-spray': '气雾剂',
  'pre-filled-pen': '预填充笔',
  'cartridge': '笔芯',
  'transdermal-patch': '贴片',
  'powder': '散剂',
  'pill': '大蜜丸',
  'water-honey-pill': '水蜜丸',
  'concentrated-pill': '浓缩丸',
  'water-pill': '水丸',
  'paste': '膏剂',
  'cotton-pad': '棉片',
  'soft-capsule': '软胶囊',
};

export const FREQUENCY_OPTIONS = [
  '每日1次(QD)',
  '每日2次(BID)',
  '每日3次(TID)',
  '每日4次(QID)',
  '每6小时1次',
  '每8小时1次',
  '每12小时1次',
  '每晚1次(QN)',
  '每周1次',
  '必要时(PRN)',
];

export const TIME_OPTIONS = [
  '饭前', '饭后', '餐中', '睡前', '晨起空腹',
  '早晚分服', '空腹', '餐时', '临睡前',
  'bid', 'tid', 'qid', 'qn', 'qod', 'qd',
];

export const ROUTE_OPTIONS = [
  '口服',
  '肌内注射',
  '静脉注射',
  '静脉滴注',
  '皮下注射',
  '外用',
  '舌下含服',
  '雾化吸入',
  '直肠给药',
  '阴道给药',
  '眼用',
  '耳用',
  '鼻用',
];

export const FREQUENCY_PRESETS = [
  '每日1次（早上）',
  '每日1次（中午）',
  '每日1次（晚上）',
  '每日1次（睡前）',
  '每日2次（早晚）',
  '每日2次（早中）',
  '每日2次（中晚）',
  '每日3次（早中晚）',
  '每日4次（早中晚睡前）',
  '自定义',
];

export const MEDICATION_SPEC_MAP: Record<string, MedicationSpec[]> = {
  sertraline: [
    { form: 'tablet', strength: '50mg', packageSize: '14片', label: '50mg*14片（左洛复）', manufacturers: ['美国辉瑞 左洛复'] },
    { form: 'tablet', strength: '50mg', packageSize: '14片', label: '50mg*14片', manufacturers: ['浙江京新药业', '成都康弘 唯他停', '华海药业 曲优'] },
    { form: 'tablet', strength: '50mg', packageSize: '28片', label: '50mg*28片', manufacturers: ['美国辉瑞 左洛复', '浙江京新药业'] },
    { form: 'tablet', strength: '100mg', packageSize: '14片', label: '100mg*14片', manufacturers: ['美国辉瑞 左洛复', '华海药业 曲优'] },
  ],
  paroxetine: [
    { form: 'tablet', strength: '20mg', packageSize: '10片', label: '20mg*10片（赛乐特）', manufacturers: ['中美史克 赛乐特'] },
    { form: 'tablet', strength: '20mg', packageSize: '14片', label: '20mg*14片（乐友）', manufacturers: ['浙江华海 乐友'] },
    { form: 'tablet', strength: '20mg', packageSize: '14片', label: '20mg*14片', manufacturers: ['江苏万高药业'] },
    { form: 'sustained-release', strength: '25mg', packageSize: '10片', label: '25mg*10片（缓释）', manufacturers: ['中美史克 赛乐特'] },
  ],
  escitalopram: [
    { form: 'tablet', strength: '10mg', packageSize: '14片', label: '10mg*14片', manufacturers: ['灵北 来士普', '山东京卫 百适可'] },
    { form: 'tablet', strength: '10mg', packageSize: '28片', label: '10mg*28片', manufacturers: ['灵北 来士普', '山东京卫 百适可'] },
    { form: 'tablet', strength: '5mg', packageSize: '14片', label: '5mg*14片', manufacturers: ['灵北 来士普'] },
    { form: 'oral-solution', strength: '10mg/5ml', packageSize: '150ml', label: '10mg/5ml*150ml', manufacturers: ['灵北 来士普'] },
  ],
  venlafaxine: [
    { form: 'sustained-release', strength: '75mg', packageSize: '14粒', label: '75mg*14粒（缓释/怡诺思）', manufacturers: ['美国惠氏 怡诺思'] },
    { form: 'sustained-release', strength: '75mg', packageSize: '14片', label: '75mg*14片（缓释/博乐欣）', manufacturers: ['成都康弘 博乐欣'] },
    { form: 'sustained-release', strength: '75mg', packageSize: '14片', label: '75mg*14片（缓释/瑞必乐）', manufacturers: ['江苏豪森 瑞必乐'] },
    { form: 'sustained-release', strength: '150mg', packageSize: '10粒', label: '150mg*10粒（缓释）', manufacturers: ['美国惠氏 怡诺思', '成都康弘 博乐欣'] },
    { form: 'tablet', strength: '25mg', packageSize: '16片', label: '25mg*16片', manufacturers: ['成都康弘 博乐欣'] },
  ],
  duloxetine: [
    { form: 'capsule', strength: '60mg', packageSize: '14粒', label: '60mg*14粒', manufacturers: ['礼来 欣百达', '上海中西 奥思平'] },
    { form: 'capsule', strength: '30mg', packageSize: '14粒', label: '30mg*14粒', manufacturers: ['礼来 欣百达'] },
  ],
  fluoxetine: [
    { form: 'capsule', strength: '20mg', packageSize: '28粒', label: '20mg*28粒（百忧解）', manufacturers: ['美国礼来 百忧解'] },
    { form: 'tablet', strength: '20mg', packageSize: '14片', label: '20mg*14片（开克）', manufacturers: ['常州华生 开克'] },
    { form: 'capsule', strength: '20mg', packageSize: '14粒', label: '20mg*14粒（奥麦伦）', manufacturers: ['山西仟源 奥麦伦'] },
  ],
  fluvoxamine: [
    { form: 'tablet', strength: '50mg', packageSize: '30片', label: '50mg*30片', manufacturers: ['雅培 兰释'] },
  ],
  citalopram: [
    { form: 'tablet', strength: '20mg', packageSize: '14片', label: '20mg*14片', manufacturers: ['灵北 喜普妙'] },
  ],
  mirtazapine: [
    { form: 'tablet', strength: '30mg', packageSize: '10片', label: '30mg*10片（瑞美隆）', manufacturers: ['荷兰欧加农 瑞美隆'] },
    { form: 'tablet', strength: '30mg', packageSize: '20片', label: '30mg*20片', manufacturers: ['哈尔滨三联 米尔宁', '山西康宝药业'] },
    { form: 'tablet', strength: '15mg', packageSize: '20片', label: '15mg*20片', manufacturers: ['荷兰欧加农 瑞美隆', '哈尔滨三联 米尔宁'] },
  ],
  olanzapine: [
    { form: 'tablet', strength: '5mg', packageSize: '28片', label: '5mg*28片（再普乐）', manufacturers: ['美国礼来 再普乐'] },
    { form: 'tablet', strength: '5mg', packageSize: '28片', label: '5mg*28片（欧兰宁）', manufacturers: ['江苏豪森 欧兰宁'] },
    { form: 'tablet', strength: '5mg', packageSize: '30片', label: '5mg*30片', manufacturers: ['印度太阳药业'] },
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['美国礼来 再普乐', '江苏豪森 欧兰宁'] },
    { form: 'tablet', strength: '2.5mg', packageSize: '28片', label: '2.5mg*28片', manufacturers: ['美国礼来 再普乐', '江苏豪森 欧兰宁'] },
  ],
  quetiapine: [
    { form: 'tablet', strength: '25mg', packageSize: '20片', label: '25mg*20片', manufacturers: ['英国阿斯利康 思瑞康', '湖南洞庭 启维', '江苏恩华'] },
    { form: 'tablet', strength: '100mg', packageSize: '30片', label: '100mg*30片（启维）', manufacturers: ['湖南洞庭 启维'] },
    { form: 'tablet', strength: '100mg', packageSize: '48片', label: '100mg*48片', manufacturers: ['江苏恩华'] },
    { form: 'tablet', strength: '200mg', packageSize: '20片', label: '200mg*20片（思瑞康）', manufacturers: ['英国阿斯利康 思瑞康'] },
    { form: 'sustained-release', strength: '300mg', packageSize: '10片', label: '300mg*10片（缓释）', manufacturers: ['英国阿斯利康 思瑞康'] },
  ],
  risperidone: [
    { form: 'tablet', strength: '1mg', packageSize: '20片', label: '1mg*20片（维思通）', manufacturers: ['西安杨森 维思通'] },
    { form: 'tablet', strength: '1mg', packageSize: '30片', label: '1mg*30片', manufacturers: ['江苏恩华', '齐鲁制药', '浙江华海', '常州四药 可同'] },
    { form: 'tablet', strength: '2mg', packageSize: '20片', label: '2mg*20片', manufacturers: ['西安杨森 维思通', '江苏恩华', '齐鲁制药'] },
    { form: 'oral-solution', strength: '1mg/ml', packageSize: '30ml', label: '1mg/ml*30ml', manufacturers: ['西安杨森 维思通'] },
  ],
  aripiprazole: [
    { form: 'tablet', strength: '5mg', packageSize: '10片', label: '5mg*10片', manufacturers: ['大冢 安律凡', '成都康弘 博思清'] },
    { form: 'tablet', strength: '10mg', packageSize: '10片', label: '10mg*10片', manufacturers: ['大冢 安律凡', '成都康弘 博思清'] },
  ],
  paliperidone: [
    { form: 'controlled-release', strength: '3mg', packageSize: '7片', label: '3mg*7片（控释）', manufacturers: ['杨森 芮达'] },
    { form: 'controlled-release', strength: '6mg', packageSize: '7片', label: '6mg*7片（控释）', manufacturers: ['杨森 芮达'] },
  ],
  valproate: [
    { form: 'sustained-release', strength: '500mg', packageSize: '30片', label: '0.5g*30片（缓释/德巴金）', manufacturers: ['法国赛诺菲 德巴金'] },
    { form: 'tablet', strength: '200mg', packageSize: '100片', label: '0.2g*100片', manufacturers: ['湖南湘中 神泰'] },
    { form: 'tablet', strength: '200mg', packageSize: '60片', label: '0.2g*60片', manufacturers: ['浙江京新药业'] },
  ],
  'lithium-carbonate': [
    { form: 'tablet', strength: '250mg', packageSize: '100片', label: '0.25g*100片', manufacturers: ['江苏恩华药业', '江苏联环药业', '江西景德镇制药', '上海上药中西制药'] },
    { form: 'tablet', strength: '200mg', packageSize: '100片', label: '0.2g*100片', manufacturers: ['湖南千金湘江药业'] },
    { form: 'sustained-release', strength: '300mg', packageSize: '100片', label: '300mg*100片（缓释）', manufacturers: ['江苏联环药业', '江苏恩华药业'] },
  ],
  carbamazepine: [
    { form: 'tablet', strength: '200mg', packageSize: '30片', label: '0.2g*30片（得理多）', manufacturers: ['北京诺华 得理多'] },
    { form: 'tablet', strength: '100mg', packageSize: '100片', label: '0.1g*100片', manufacturers: ['上海复旦复华', '江苏鹏鹞药业'] },
    { form: 'sustained-release', strength: '200mg', packageSize: '30片', label: '200mg*30片（缓释）', manufacturers: ['北京诺华 得理多'] },
  ],
  lamotrigine: [
    { form: 'tablet', strength: '50mg', packageSize: '30片', label: '50mg*30片', manufacturers: ['葛兰素 利必通', '三金 安闲'] },
    { form: 'tablet', strength: '100mg', packageSize: '30片', label: '100mg*30片', manufacturers: ['葛兰素 利必通'] },
  ],
  estazolam: [
    { form: 'tablet', strength: '1mg', packageSize: '100片', label: '1mg*100片', manufacturers: ['山东信谊', '北京益民', '江苏恩华'] },
    { form: 'tablet', strength: '2mg', packageSize: '100片', label: '2mg*100片', manufacturers: ['山东信谊', '北京益民'] },
  ],
  alprazolam: [
    { form: 'tablet', strength: '0.4mg', packageSize: '100片', label: '0.4mg*100片', manufacturers: ['北京益民', '山东信谊', '江苏恩华'] },
    { form: 'tablet', strength: '0.4mg', packageSize: '20片', label: '0.4mg*20片', manufacturers: ['湖南洞庭'] },
  ],
  clonazepam: [
    { form: 'tablet', strength: '2mg', packageSize: '100片', label: '2mg*100片', manufacturers: ['湖南洞庭'] },
  ],
  diazepam: [
    { form: 'tablet', strength: '2.5mg', packageSize: '100片', label: '2.5mg*100片', manufacturers: ['天津信谊'] },
    { form: 'injection', strength: '10mg/2ml', packageSize: '10支', label: '10mg/2ml*10支', manufacturers: ['天津信谊'] },
  ],
  zolpidem: [
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['赛诺菲 思诺思', '湖南洞庭 诺宾'] },
  ],
  eszopiclone: [
    { form: 'tablet', strength: '3mg', packageSize: '14片', label: '3mg*14片', manufacturers: ['江苏天士力 文飞', '广东逸舒 右佐匹克隆'] },
  ],
  buspirone: [
    { form: 'tablet', strength: '10mg', packageSize: '20片', label: '10mg*20片', manufacturers: ['北大医药 一舒'] },
  ],
  hydroxyzine: [
    { form: 'tablet', strength: '25mg', packageSize: '30片', label: '25mg*30片', manufacturers: ['重庆科瑞'] },
  ],
  clomipramine: [
    { form: 'tablet', strength: '25mg', packageSize: '30片', label: '25mg*30片', manufacturers: ['诺华 安拿芬尼', '湖南洞庭'] },
  ],
  clozapine: [
    { form: 'tablet', strength: '25mg', packageSize: '100片', label: '25mg*100片', manufacturers: ['江苏恩华', '广东彼迪药业', '湖南洞庭药业', '上海信谊'] },
    { form: 'tablet', strength: '50mg', packageSize: '100片', label: '50mg*100片', manufacturers: ['江苏恩华', '广东彼迪药业'] },
    { form: 'injection', strength: '25mg/1ml', packageSize: '10支', label: '25mg/1ml*10支', manufacturers: ['上海信谊'] },
  ],
  chlorpromazine: [
    { form: 'tablet', strength: '25mg', packageSize: '100片', label: '25mg*100片', manufacturers: ['上海信谊'] },
    { form: 'injection', strength: '25mg/1ml', packageSize: '10支', label: '25mg/1ml*10支', manufacturers: ['上海信谊'] },
  ],
  haloperidol: [
    { form: 'tablet', strength: '2mg', packageSize: '100片', label: '2mg*100片', manufacturers: ['上海信谊'] },
  ],
  zuclopenthixol: [
    { form: 'tablet', strength: '10mg', packageSize: '20片', label: '10mg*20片', manufacturers: ['灵北'] },
  ],
  sulpiride: [
    { form: 'tablet', strength: '100mg', packageSize: '100片', label: '100mg*100片', manufacturers: ['上海信谊'] },
  ],
  ziprasidone: [
    { form: 'capsule', strength: '40mg', packageSize: '10粒', label: '40mg*10粒', manufacturers: ['辉瑞 卓乐定'] },
  ],
  brexpiprazole: [
    { form: 'tablet', strength: '2mg', packageSize: '14片', label: '2mg*14片', manufacturers: ['灵北 罗舒达'] },
  ],
  blonanserin: [
    { form: 'tablet', strength: '4mg', packageSize: '20片', label: '4mg*20片', manufacturers: ['住友 洛珊'] },
  ],
  vortioxetine: [
    { form: 'tablet', strength: '10mg', packageSize: '14片', label: '10mg*14片', manufacturers: ['灵北 心达悦'] },
  ],
  agomelatine: [
    { form: 'tablet', strength: '25mg', packageSize: '14片', label: '25mg*14片', manufacturers: ['施维雅 维度新', '江苏豪森 阿美宁'] },
  ],
  trazodone: [
    { form: 'tablet', strength: '50mg', packageSize: '20片', label: '50mg*20片', manufacturers: ['美时 每素玉'] },
    { form: 'sustained-release', strength: '150mg', packageSize: '10片', label: '150mg*10片（缓释）', manufacturers: ['美时 每素玉'] },
  ],
  'atomoxetine': [
    { form: 'capsule', strength: '25mg', packageSize: '10粒', label: '25mg*10粒', manufacturers: ['礼来 择思达'] },
    { form: 'capsule', strength: '40mg', packageSize: '10粒', label: '40mg*10粒', manufacturers: ['礼来 择思达'] },
  ],
  'methylphenidate': [
    { form: 'tablet', strength: '10mg', packageSize: '20片', label: '10mg*20片', manufacturers: ['哌甲酯'] },
    { form: 'controlled-release', strength: '18mg', packageSize: '10片', label: '18mg*10片（控释）', manufacturers: ['哌甲酯 专注达'] },
  ],
  memantine: [
    { form: 'tablet', strength: '10mg', packageSize: '28片', label: '10mg*28片', manufacturers: ['灵北 易倍申', '广州白云山'] },
  ],
  donepezil: [
    { form: 'tablet', strength: '5mg', packageSize: '7片', label: '5mg*7片', manufacturers: ['卫材 安理申', '重庆华森'] },
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['卫材 安理申'] },
  ],
  // ===== 全科药物（精简为主要规格） =====
  ibuprofen: [
    { form: 'tablet', strength: '0.2g', packageSize: '24片', label: '0.2g*24片', manufacturers: ['芬必得', '中美史克'] },
    { form: 'sustained-release', strength: '0.3g', packageSize: '20粒', label: '0.3g*20粒（缓释）', manufacturers: ['芬必得', '中美史克'] },
    { form: 'suspension', strength: '100ml:2g', packageSize: '100ml', label: '100ml:2g', manufacturers: ['美林', '上海强生'] },
    { form: 'granule', strength: '0.2g', packageSize: '12袋', label: '0.2g*12袋', manufacturers: ['安瑞克', '哈药六厂'] },
  ],
  paracetamol: [
    { form: 'tablet', strength: '0.5g', packageSize: '12片', label: '0.5g*12片', manufacturers: ['泰诺林', '上海强生'] },
    { form: 'sustained-release', strength: '0.65g', packageSize: '6片', label: '0.65g*6片（缓释）', manufacturers: ['泰诺林', '上海强生'] },
    { form: 'suspension', strength: '100ml:3.2g', packageSize: '100ml', label: '100ml:3.2g', manufacturers: ['泰诺林', '上海强生'] },
    { form: 'suppository', strength: '150mg', packageSize: '10枚', label: '150mg*10枚', manufacturers: ['小儿退热栓', '广州白云山'] },
  ],
  aspirin: [
    { form: 'tablet', strength: '0.3g', packageSize: '100片', label: '0.3g*100片', manufacturers: ['拜阿司匹灵', '拜耳'] },
    { form: 'enteric-tablet', strength: '100mg', packageSize: '30片', label: '100mg*30片（肠溶）', manufacturers: ['拜阿司匹灵', '拜耳'] },
    { form: 'effervescent-tablet', strength: '0.5g', packageSize: '10片', label: '0.5g*10片（泡腾）', manufacturers: ['巴米尔', '阿斯利康'] },
  ],
  'compound-paracetamol-amantadine': [
    { form: 'tablet', strength: '复方', packageSize: '12片', label: '12片/盒', manufacturers: ['感康', '吉林吴太'] },
    { form: 'capsule', strength: '复方', packageSize: '12粒', label: '12粒/盒', manufacturers: ['快克', '海南亚洲'] },
    { form: 'granule', strength: '复方', packageSize: '10袋', label: '6g*10袋', manufacturers: ['仁和可立克', '仁和药业'] },
  ],
  '999-ganmao-ling': [
    { form: 'granule', strength: '10g', packageSize: '9袋', label: '10g*9袋', manufacturers: ['999', '华润三九'] },
  ],
  'lian-hua-qing-wen': [
    { form: 'capsule', strength: '0.35g', packageSize: '24粒', label: '0.35g*24粒', manufacturers: ['以岭药业'] },
    { form: 'granule', strength: '6g', packageSize: '10袋', label: '6g*10袋', manufacturers: ['以岭药业'] },
  ],
  'ban-lan-gen': [
    { form: 'granule', strength: '10g', packageSize: '20袋', label: '10g*20袋', manufacturers: ['白云山', '广州白云山'] },
    { form: 'oral-solution', strength: '10ml', packageSize: '10支', label: '10ml*10支', manufacturers: ['白云山', '广州白云山'] },
  ],
  'ganmao-qingre': [
    { form: 'granule', strength: '12g', packageSize: '12袋', label: '12g*12袋', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  amoxicillin: [
    { form: 'capsule', strength: '0.25g', packageSize: '24粒', label: '0.25g*24粒', manufacturers: ['阿莫仙', '珠海联邦'] },
    { form: 'tablet', strength: '0.5g', packageSize: '12片', label: '0.5g*12片', manufacturers: ['再林', '先声药业'] },
    { form: 'granule', strength: '0.125g', packageSize: '12袋', label: '0.125g*12袋', manufacturers: ['再林', '先声药业'] },
    { form: 'dry-suspension', strength: '0.25g', packageSize: '12袋', label: '0.25g*12袋', manufacturers: ['阿莫仙', '珠海联邦'] },
  ],
  cefixime: [
    { form: 'capsule', strength: '0.1g', packageSize: '6粒', label: '0.1g*6粒', manufacturers: ['世福素', '广州白云山'] },
    { form: 'tablet', strength: '0.1g', packageSize: '6片', label: '0.1g*6片', manufacturers: ['世福素', '广州白云山'] },
    { form: 'granule', strength: '50mg', packageSize: '6袋', label: '50mg*6袋', manufacturers: ['世福素', '广州白云山'] },
  ],
  cefuroxime: [
    { form: 'tablet', strength: '0.25g', packageSize: '6片', label: '0.25g*6片', manufacturers: ['西力欣', '葛兰素史克'] },
    { form: 'capsule', strength: '0.25g', packageSize: '6粒', label: '0.25g*6粒', manufacturers: ['西力欣', '葛兰素史克'] },
  ],
  cefdinir: [
    { form: 'capsule', strength: '0.1g', packageSize: '6粒', label: '0.1g*6粒', manufacturers: ['全泽复', '日本藤泽'] },
    { form: 'tablet', strength: '0.1g', packageSize: '6片', label: '0.1g*6片', manufacturers: ['全泽复', '日本藤泽'] },
    { form: 'granule', strength: '50mg', packageSize: '9袋', label: '50mg*9袋', manufacturers: ['全泽复', '日本藤泽'] },
  ],
  azithromycin: [
    { form: 'tablet', strength: '0.25g', packageSize: '6片', label: '0.25g*6片', manufacturers: ['希舒美', '辉瑞'] },
    { form: 'capsule', strength: '0.25g', packageSize: '6粒', label: '0.25g*6粒', manufacturers: ['希舒美', '辉瑞'] },
    { form: 'dry-suspension', strength: '0.1g', packageSize: '6袋', label: '0.1g*6袋', manufacturers: ['希舒美', '辉瑞'] },
    { form: 'granule', strength: '0.25g', packageSize: '6袋', label: '0.25g*6袋', manufacturers: ['维宏', '石药集团'] },
  ],
  roxithromycin: [
    { form: 'tablet', strength: '0.15g', packageSize: '12片', label: '0.15g*12片', manufacturers: ['严迪', '哈药六厂'] },
    { form: 'capsule', strength: '0.15g', packageSize: '12粒', label: '0.15g*12粒', manufacturers: ['罗力得', '安万特'] },
    { form: 'granule', strength: '50mg', packageSize: '12袋', label: '50mg*12袋', manufacturers: ['严迪', '哈药六厂'] },
  ],
  levofloxacin: [
    { form: 'tablet', strength: '0.5g', packageSize: '7片', label: '0.5g*7片', manufacturers: ['可乐必妥', '第一三共'] },
    { form: 'tablet', strength: '0.1g', packageSize: '12片', label: '0.1g*12片', manufacturers: ['来立信', '浙江医药'] },
    { form: 'eye-drops', strength: '5ml:24.4mg', packageSize: '5ml', label: '5ml:24.4mg', manufacturers: ['可乐必妥', '参天制药'] },
  ],
  moxifloxacin: [
    { form: 'tablet', strength: '0.4g', packageSize: '3片', label: '0.4g*3片', manufacturers: ['拜复乐', '拜耳'] },
    { form: 'injection', strength: '250ml:0.4g', packageSize: '250ml', label: '250ml:0.4g', manufacturers: ['拜复乐', '拜耳'] },
  ],
  metronidazole: [
    { form: 'tablet', strength: '0.2g', packageSize: '100片', label: '0.2g*100片', manufacturers: ['灭滴灵', '武汉远大'] },
    { form: 'injection', strength: '100ml:0.5g', packageSize: '100ml', label: '100ml:0.5g', manufacturers: ['灭滴灵', '武汉远大'] },
    { form: 'suppository', strength: '0.5g', packageSize: '10枚', label: '0.5g*10枚', manufacturers: ['灭滴灵', '武汉远大'] },
  ],
  clindamycin: [
    { form: 'capsule', strength: '0.15g', packageSize: '12粒', label: '0.15g*12粒', manufacturers: ['克林美', '华北制药'] },
    { form: 'tablet', strength: '0.15g', packageSize: '12片', label: '0.15g*12片', manufacturers: ['克林美', '华北制药'] },
  ],
  omeprazole: [
    { form: 'enteric-capsule', strength: '20mg', packageSize: '14粒', label: '20mg*14粒（肠溶）', manufacturers: ['洛赛克', '阿斯利康'] },
    { form: 'enteric-tablet', strength: '20mg', packageSize: '14片', label: '20mg*14片（肠溶）', manufacturers: ['洛赛克', '阿斯利康'] },
    { form: 'enteric-tablet', strength: '20mg', packageSize: '28片', label: '20mg*28片（肠溶）', manufacturers: ['奥克', '常州四药'] },
  ],
  rabeprazole: [
    { form: 'enteric-tablet', strength: '10mg', packageSize: '14片', label: '10mg*14片（肠溶）', manufacturers: ['波利特', '卫材'] },
    { form: 'enteric-tablet', strength: '20mg', packageSize: '7片', label: '20mg*7片（肠溶）', manufacturers: ['波利特', '卫材'] },
    { form: 'enteric-capsule', strength: '20mg', packageSize: '7粒', label: '20mg*7粒（肠溶）', manufacturers: ['瑞波特', '江苏豪森'] },
  ],
  pantoprazole: [
    { form: 'enteric-tablet', strength: '40mg', packageSize: '7片', label: '40mg*7片（肠溶）', manufacturers: ['潘妥洛克', '武田制药'] },
    { form: 'enteric-capsule', strength: '40mg', packageSize: '7粒', label: '40mg*7粒（肠溶）', manufacturers: ['潘妥洛克', '武田制药'] },
  ],
  lansoprazole: [
    { form: 'enteric-tablet', strength: '30mg', packageSize: '14片', label: '30mg*14片（肠溶）', manufacturers: ['达克普隆', '武田制药'] },
    { form: 'enteric-capsule', strength: '30mg', packageSize: '14粒', label: '30mg*14粒（肠溶）', manufacturers: ['达克普隆', '武田制药'] },
  ],
  famotidine: [
    { form: 'tablet', strength: '20mg', packageSize: '24片', label: '20mg*24片', manufacturers: ['高舒达', '安斯泰来'] },
    { form: 'injection', strength: '2ml:20mg', packageSize: '2ml', label: '2ml:20mg', manufacturers: ['高舒达', '安斯泰来'] },
  ],
  hydrotalcite: [
    { form: 'chewable', strength: '0.5g', packageSize: '24片', label: '0.5g*24片（咀嚼）', manufacturers: ['达喜', '拜耳'] },
    { form: 'chewable', strength: '0.5g', packageSize: '30片', label: '0.5g*30片（咀嚼）', manufacturers: ['威地美', '重庆华森'] },
  ],
  domperidone: [
    { form: 'tablet', strength: '10mg', packageSize: '30片', label: '10mg*30片', manufacturers: ['吗丁啉', '西安杨森'] },
    { form: 'suspension', strength: '100ml:100mg', packageSize: '100ml', label: '100ml:100mg', manufacturers: ['吗丁啉', '西安杨森'] },
  ],
  mosapride: [
    { form: 'tablet', strength: '5mg', packageSize: '24片', label: '5mg*24片', manufacturers: ['快力', '鲁南贝特'] },
    { form: 'tablet', strength: '5mg', packageSize: '12片', label: '5mg*12片', manufacturers: ['加斯清', '大日本住友'] },
  ],
  'compound-digestive-enzymes': [
    { form: 'capsule', strength: '0.32g', packageSize: '24粒', label: '0.32g*24粒', manufacturers: ['达吉', '韩国韩林'] },
    { form: 'capsule', strength: '0.32g', packageSize: '20粒', label: '0.32g*20粒', manufacturers: ['星昊美彤', '北京星昊'] },
  ],
  bifidobacterium: [
    { form: 'capsule', strength: '0.21g', packageSize: '24粒', label: '0.21g*24粒', manufacturers: ['培菲康', '上海信谊'] },
    { form: 'powder', strength: '1g', packageSize: '12袋', label: '1g*12袋', manufacturers: ['培菲康', '上海信谊'] },
  ],
  montmorillonite: [
    { form: 'powder', strength: '3g', packageSize: '10袋', label: '3g*10袋', manufacturers: ['思密达', '博福益普生'] },
    { form: 'powder', strength: '3g', packageSize: '12袋', label: '3g*12袋', manufacturers: ['必奇', '先声药业'] },
  ],
  lactulose: [
    { form: 'oral-solution', strength: '15ml', packageSize: '6袋', label: '15ml*6袋', manufacturers: ['杜密克', '雅培'] },
    { form: 'oral-solution', strength: '100ml:66.7g', packageSize: '100ml', label: '100ml:66.7g', manufacturers: ['利动', '北京韩美'] },
  ],
  amlodipine: [
    { form: 'tablet', strength: '5mg', packageSize: '7片', label: '5mg*7片', manufacturers: ['络活喜', '辉瑞'] },
    { form: 'tablet', strength: '5mg', packageSize: '14片', label: '5mg*14片', manufacturers: ['压氏达', '北京赛科'] },
    { form: 'tablet', strength: '2.5mg', packageSize: '14片', label: '2.5mg*14片', manufacturers: ['络活喜', '辉瑞'] },
  ],
  'nifedipine-cr': [
    { form: 'controlled-release', strength: '30mg', packageSize: '7片', label: '30mg*7片（控释）', manufacturers: ['拜新同', '拜耳'] },
    { form: 'controlled-release', strength: '60mg', packageSize: '7片', label: '60mg*7片（控释）', manufacturers: ['拜新同', '拜耳'] },
  ],
  valsartan: [
    { form: 'capsule', strength: '80mg', packageSize: '7粒', label: '80mg*7粒', manufacturers: ['代文', '诺华'] },
    { form: 'tablet', strength: '80mg', packageSize: '7片', label: '80mg*7片', manufacturers: ['缬克', '常州四药'] },
    { form: 'tablet', strength: '160mg', packageSize: '7片', label: '160mg*7片', manufacturers: ['代文', '诺华'] },
  ],
  losartan: [
    { form: 'tablet', strength: '50mg', packageSize: '7片', label: '50mg*7片', manufacturers: ['科素亚', '默沙东'] },
    { form: 'tablet', strength: '100mg', packageSize: '7片', label: '100mg*7片', manufacturers: ['科素亚', '默沙东'] },
  ],
  irbesartan: [
    { form: 'tablet', strength: '150mg', packageSize: '7片', label: '150mg*7片', manufacturers: ['安博维', '赛诺菲'] },
    { form: 'tablet', strength: '300mg', packageSize: '7片', label: '300mg*7片', manufacturers: ['安博维', '赛诺菲'] },
    { form: 'capsule', strength: '150mg', packageSize: '7粒', label: '150mg*7粒', manufacturers: ['吉加', '恒瑞医药'] },
  ],
  benazepril: [
    { form: 'tablet', strength: '10mg', packageSize: '14片', label: '10mg*14片', manufacturers: ['洛汀新', '诺华'] },
    { form: 'tablet', strength: '5mg', packageSize: '14片', label: '5mg*14片', manufacturers: ['洛汀新', '诺华'] },
  ],
  enalapril: [
    { form: 'tablet', strength: '10mg', packageSize: '16片', label: '10mg*16片', manufacturers: ['依苏', '扬子江药业'] },
    { form: 'tablet', strength: '5mg', packageSize: '16片', label: '5mg*16片', manufacturers: ['悦宁定', '默沙东'] },
  ],
  metoprolol: [
    { form: 'sustained-release', strength: '47.5mg', packageSize: '7片', label: '47.5mg*7片（缓释）', manufacturers: ['倍他乐克', '阿斯利康'] },
    { form: 'tablet', strength: '25mg', packageSize: '20片', label: '25mg*20片', manufacturers: ['倍他乐克', '阿斯利康'] },
    { form: 'sustained-release', strength: '95mg', packageSize: '7片', label: '95mg*7片（缓释）', manufacturers: ['倍他乐克', '阿斯利康'] },
  ],
  bisoprolol: [
    { form: 'tablet', strength: '5mg', packageSize: '10片', label: '5mg*10片', manufacturers: ['康忻', '默克'] },
    { form: 'tablet', strength: '2.5mg', packageSize: '10片', label: '2.5mg*10片', manufacturers: ['康忻', '默克'] },
    { form: 'tablet', strength: '5mg', packageSize: '18片', label: '5mg*18片', manufacturers: ['博苏', '北京华素'] },
  ],
  hydrochlorothiazide: [
    { form: 'tablet', strength: '25mg', packageSize: '100片', label: '25mg*100片', manufacturers: ['双氢克尿噻', '常药'] },
  ],
  indapamide: [
    { form: 'sustained-release', strength: '1.5mg', packageSize: '30片', label: '1.5mg*30片（缓释）', manufacturers: ['纳催离', '施维雅'] },
    { form: 'tablet', strength: '2.5mg', packageSize: '30片', label: '2.5mg*30片', manufacturers: ['寿比山', '天津力生'] },
  ],
  metformin: [
    { form: 'tablet', strength: '0.25g', packageSize: '48片', label: '0.25g*48片', manufacturers: ['格华止', '施贵宝'] },
    { form: 'sustained-release', strength: '0.5g', packageSize: '30片', label: '0.5g*30片（缓释）', manufacturers: ['格华止XR', '施贵宝'] },
    { form: 'enteric-tablet', strength: '0.25g', packageSize: '48片', label: '0.25g*48片（肠溶）', manufacturers: ['君力达', '北京圣永'] },
  ],
  glimepiride: [
    { form: 'tablet', strength: '2mg', packageSize: '15片', label: '2mg*15片', manufacturers: ['亚莫利', '赛诺菲'] },
    { form: 'tablet', strength: '1mg', packageSize: '30片', label: '1mg*30片', manufacturers: ['万苏平', '江苏万邦'] },
  ],
  gliclazide: [
    { form: 'sustained-release', strength: '30mg', packageSize: '30片', label: '30mg*30片（缓释）', manufacturers: ['达美康', '施维雅'] },
    { form: 'tablet', strength: '80mg', packageSize: '60片', label: '80mg*60片', manufacturers: ['达美康', '施维雅'] },
  ],
  acarbose: [
    { form: 'tablet', strength: '50mg', packageSize: '30片', label: '50mg*30片', manufacturers: ['拜唐苹', '拜耳'] },
    { form: 'chewable', strength: '50mg', packageSize: '30片', label: '50mg*30片（咀嚼）', manufacturers: ['卡博平', '杭州中美'] },
    { form: 'tablet', strength: '100mg', packageSize: '30片', label: '100mg*30片', manufacturers: ['拜唐苹', '拜耳'] },
  ],
  sitagliptin: [
    { form: 'tablet', strength: '100mg', packageSize: '7片', label: '100mg*7片', manufacturers: ['捷诺维', '默沙东'] },
    { form: 'tablet', strength: '100mg', packageSize: '14片', label: '100mg*14片', manufacturers: ['捷诺维', '默沙东'] },
  ],
  dapagliflozin: [
    { form: 'tablet', strength: '10mg', packageSize: '14片', label: '10mg*14片', manufacturers: ['安达唐', '阿斯利康'] },
    { form: 'tablet', strength: '5mg', packageSize: '14片', label: '5mg*14片', manufacturers: ['安达唐', '阿斯利康'] },
  ],
  empagliflozin: [
    { form: 'tablet', strength: '10mg', packageSize: '10片', label: '10mg*10片', manufacturers: ['欧唐静', '勃林格殷格翰'] },
    { form: 'tablet', strength: '25mg', packageSize: '10片', label: '25mg*10片', manufacturers: ['欧唐静', '勃林格殷格翰'] },
  ],
  liraglutide: [
    { form: 'injection', strength: '3ml:18mg', packageSize: '1支（预填充笔）', label: '3ml:18mg(预填充笔)', manufacturers: ['诺和力', '诺和诺德'] },
  ],
  'insulin-glargine': [
    { form: 'injection', strength: '3ml:300单位', packageSize: '1支（预填充笔）', label: '3ml:300单位(预填充笔)', manufacturers: ['来得时', '赛诺菲'] },
    { form: 'injection', strength: '3ml:300单位', packageSize: '1支（笔芯）', label: '3ml:300单位(笔芯)', manufacturers: ['长秀霖', '甘李药业'] },
  ],
  'insulin-aspart': [
    { form: 'injection', strength: '3ml:300单位', packageSize: '1支（笔芯）', label: '3ml:300单位(笔芯)', manufacturers: ['诺和锐', '诺和诺德'] },
    { form: 'injection', strength: '3ml:300单位', packageSize: '1支（预填充笔）', label: '3ml:300单位(预填充笔)', manufacturers: ['诺和锐', '诺和诺德'] },
  ],
  'isophane-nph': [
    { form: 'injection', strength: '3ml:300单位', packageSize: '1支（笔芯）', label: '3ml:300单位(笔芯)', manufacturers: ['诺和灵N', '诺和诺德'] },
    { form: 'injection', strength: '3ml:300单位', packageSize: '1支（预填充笔）', label: '3ml:300单位(预填充笔)', manufacturers: ['诺和灵N', '诺和诺德'] },
  ],
  atorvastatin: [
    { form: 'tablet', strength: '20mg', packageSize: '7片', label: '20mg*7片', manufacturers: ['立普妥', '辉瑞'] },
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['立普妥', '辉瑞'] },
    { form: 'tablet', strength: '20mg', packageSize: '7片', label: '20mg*7片', manufacturers: ['阿乐', '北京嘉林'] },
  ],
  rosuvastatin: [
    { form: 'tablet', strength: '10mg', packageSize: '28片', label: '10mg*28片', manufacturers: ['可定', '阿斯利康'] },
    { form: 'tablet', strength: '5mg', packageSize: '28片', label: '5mg*28片', manufacturers: ['可定', '阿斯利康'] },
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['瑞旨', '鲁南贝特'] },
  ],
  simvastatin: [
    { form: 'tablet', strength: '20mg', packageSize: '7片', label: '20mg*7片', manufacturers: ['舒降之', '默沙东'] },
    { form: 'tablet', strength: '10mg', packageSize: '10片', label: '10mg*10片', manufacturers: ['正旨平', '鲁南贝特'] },
  ],
  pravastatin: [
    { form: 'tablet', strength: '20mg', packageSize: '7片', label: '20mg*7片', manufacturers: ['普拉固', '第一三共'] },
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['普拉固', '第一三共'] },
  ],
  fenofibrate: [
    { form: 'sustained-release', strength: '0.2g', packageSize: '10粒', label: '0.2g*10粒（缓释）', manufacturers: ['力平之', '利博福尼'] },
    { form: 'tablet', strength: '0.1g', packageSize: '40片', label: '0.1g*40片', manufacturers: ['利必非', '上海爱的发'] },
  ],
  ezetimibe: [
    { form: 'tablet', strength: '10mg', packageSize: '10片', label: '10mg*10片', manufacturers: ['益适纯', '默沙东'] },
    { form: 'tablet', strength: '10mg', packageSize: '30片', label: '10mg*30片', manufacturers: ['益适纯', '默沙东'] },
  ],
  'yunnan-baiyao-spray': [
    { form: 'aerosol-spray', strength: '85g+30g', packageSize: '1套（双瓶）', label: '85g+30g(双瓶)', manufacturers: ['云南白药', '云南白药集团'] },
  ],
  'safflower-oil': [
    { form: 'topical-oil', strength: '20ml', packageSize: '1瓶', label: '20ml/瓶', manufacturers: ['斧标正红花油', '梁介福'] },
    { form: 'topical-oil', strength: '25ml', packageSize: '1瓶', label: '25ml/瓶', manufacturers: ['依马打正红花油', '香港联华'] },
  ],
  'diclofenac-gel': [
    { form: 'gel', strength: '20g', packageSize: '1支', label: '20g/支', manufacturers: ['扶他林', '诺华'] },
    { form: 'gel', strength: '50g', packageSize: '1支', label: '50g/支', manufacturers: ['扶他林', '诺华'] },
  ],
  mupirocin: [
    { form: 'ointment', strength: '5g', packageSize: '1支', label: '5g/支', manufacturers: ['百多邦', '中美史克'] },
    { form: 'ointment', strength: '15g', packageSize: '1支', label: '15g/支', manufacturers: ['百多邦', '中美史克'] },
  ],
  'erythromycin-ointment': [
    { form: 'ointment', strength: '10g', packageSize: '1支', label: '10g/支', manufacturers: ['红霉素软膏', '马应龙药业'] },
  ],
  'dexamethasone-cream': [
    { form: 'cream', strength: '20g', packageSize: '1支', label: '20g/支', manufacturers: ['皮炎平', '999华润三九'] },
    { form: 'cream', strength: '30g', packageSize: '1支', label: '30g/支', manufacturers: ['皮炎平', '999华润三九'] },
  ],
  'calamine-lotion': [
    { form: 'lotion', strength: '100ml', packageSize: '1瓶', label: '100ml/瓶', manufacturers: ['炉甘石洗剂', '上海运佳'] },
  ],
  'povidone-iodine': [
    { form: 'disinfectant-solution', strength: '100ml', packageSize: '1瓶', label: '100ml/瓶', manufacturers: ['碘伏消毒液', '利尔康'] },
    { form: 'disinfectant-solution', strength: '500ml', packageSize: '1瓶', label: '500ml/瓶', manufacturers: ['碘伏消毒液', '利尔康'] },
  ],
  'alcohol-pads': [
    { form: 'cotton-pad', strength: '60mm*60mm', packageSize: '100片/盒', label: '60mm*60mm*100片/盒', manufacturers: ['酒精棉片', '海氏海诺'] },
  ],
  'vitamin-c': [
    { form: 'tablet', strength: '0.1g', packageSize: '100片', label: '0.1g*100片', manufacturers: ['维福佳', '华中药业'] },
    { form: 'effervescent-tablet', strength: '1g', packageSize: '10片', label: '1g*10片（泡腾）', manufacturers: ['力度伸', '拜耳'] },
    { form: 'chewable', strength: '0.1g', packageSize: '60片', label: '0.1g*60片（咀嚼）', manufacturers: ['果维康', '石药集团'] },
  ],
  'vitamin-b-complex': [
    { form: 'tablet', strength: '0.1g', packageSize: '100片', label: '0.1g*100片', manufacturers: ['维福佳', '华中药业'] },
  ],
  'vitamin-d3': [
    { form: 'drop', strength: '400IU', packageSize: '30粒', label: '400IU*30粒', manufacturers: ['伊可新', '达因药业'] },
    { form: 'soft-capsule', strength: '400IU', packageSize: '60粒', label: '400IU*60粒', manufacturers: ['星鲨', '国药控股星鲨'] },
    { form: 'tablet', strength: '0.25μg', packageSize: '60片', label: '0.25μg*60片', manufacturers: ['罗盖全', '上海罗氏'] },
  ],
  'calcium-carbonate-d3': [
    { form: 'chewable', strength: '600mg', packageSize: '60片', label: '600mg*60片（咀嚼）', manufacturers: ['钙尔奇D', '惠氏'] },
    { form: 'tablet', strength: '600mg', packageSize: '30片', label: '600mg*30片', manufacturers: ['凯思立D', '通用电气'] },
  ],
  multivitamin: [
    { form: 'tablet', strength: '复方', packageSize: '30片', label: '30片/瓶', manufacturers: ['善存', '惠氏'] },
    { form: 'tablet', strength: '复方', packageSize: '100片', label: '100片/瓶', manufacturers: ['善存', '惠氏'] },
    { form: 'chewable', strength: '复方', packageSize: '30片', label: '30片/瓶', manufacturers: ['金施尔康', '施贵宝'] },
  ],
  'folic-acid': [
    { form: 'tablet', strength: '0.4mg', packageSize: '31片', label: '0.4mg*31片', manufacturers: ['斯利安', '北京斯利安'] },
    { form: 'tablet', strength: '5mg', packageSize: '100片', label: '5mg*100片', manufacturers: ['叶酸片', '江苏联环'] },
  ],
  'ferrous-succinate': [
    { form: 'tablet', strength: '0.1g', packageSize: '20片', label: '0.1g*20片', manufacturers: ['速力菲', '金陵药业'] },
    { form: 'sustained-release', strength: '0.45g', packageSize: '10片', label: '0.45g*10片（缓释）', manufacturers: ['福乃得', '广州迈特兴华'] },
  ],
  'zinc-gluconate': [
    { form: 'oral-solution', strength: '10ml', packageSize: '12支', label: '10ml*12支', manufacturers: ['三精牌', '哈药三精'] },
    { form: 'tablet', strength: '70mg', packageSize: '48片', label: '70mg*48片', manufacturers: ['葡萄糖酸锌片', '南岛制药'] },
    { form: 'granule', strength: '70mg', packageSize: '12袋', label: '70mg*12袋', manufacturers: ['葡萄糖酸锌颗粒', '神苗药业'] },
  ],
  'liuwei-dihuang': [
    { form: 'concentrated-pill', strength: '200丸', packageSize: '1瓶', label: '200丸/瓶', manufacturers: ['仲景', '宛西制药'] },
    { form: 'pill', strength: '9g', packageSize: '10丸', label: '9g*10丸', manufacturers: ['同仁堂', '北京同仁堂'] },
    { form: 'water-honey-pill', strength: '60g', packageSize: '1瓶', label: '60g/瓶', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  'jingui-shenqi': [
    { form: 'pill', strength: '6g', packageSize: '10丸', label: '6g*10丸', manufacturers: ['同仁堂', '北京同仁堂'] },
    { form: 'water-honey-pill', strength: '60g', packageSize: '1瓶', label: '60g/瓶', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  'xiaoyao-wan': [
    { form: 'concentrated-pill', strength: '200丸', packageSize: '1瓶', label: '200丸/瓶', manufacturers: ['仲景', '宛西制药'] },
    { form: 'water-pill', strength: '60g', packageSize: '1瓶', label: '60g/瓶', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  'guipi-wan': [
    { form: 'pill', strength: '9g', packageSize: '10丸', label: '9g*10丸', manufacturers: ['同仁堂', '北京同仁堂'] },
    { form: 'concentrated-pill', strength: '200丸', packageSize: '1瓶', label: '200丸/瓶', manufacturers: ['仲景', '宛西制药'] },
  ],
  'huoxiang-zhengqi': [
    { form: 'oral-solution', strength: '10ml', packageSize: '10支', label: '10ml*10支', manufacturers: ['太极', '太极集团'] },
    { form: 'capsule', strength: '0.3g', packageSize: '12粒', label: '0.3g*12粒', manufacturers: ['太极', '太极集团'] },
    { form: 'pill', strength: '2.6g', packageSize: '6袋', label: '2.6g*6袋', manufacturers: ['天士力', '天士力制药'] },
  ],
  'baohe-wan': [
    { form: 'water-pill', strength: '6g', packageSize: '10袋', label: '6g*10袋', manufacturers: ['同仁堂', '北京同仁堂'] },
    { form: 'concentrated-pill', strength: '200丸', packageSize: '1瓶', label: '200丸/瓶', manufacturers: ['仲景', '宛西制药'] },
  ],
  'yinqiao-jiedu': [
    { form: 'tablet', strength: '0.5g', packageSize: '24片', label: '0.5g*24片', manufacturers: ['同仁堂', '北京同仁堂'] },
    { form: 'granule', strength: '15g', packageSize: '10袋', label: '15g*10袋', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  'niuhuang-jiedu': [
    { form: 'tablet', strength: '0.25g', packageSize: '24片', label: '0.25g*24片', manufacturers: ['同仁堂', '北京同仁堂'] },
    { form: 'pill', strength: '3g', packageSize: '10丸', label: '3g*10丸', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  'buzhong-yiqi': [
    { form: 'concentrated-pill', strength: '200丸', packageSize: '1瓶', label: '200丸/瓶', manufacturers: ['仲景', '宛西制药'] },
    { form: 'pill', strength: '9g', packageSize: '10丸', label: '9g*10丸', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  'shenling-baizhu': [
    { form: 'powder', strength: '6g', packageSize: '10袋', label: '6g*10袋', manufacturers: ['同仁堂', '北京同仁堂'] },
    { form: 'pill', strength: '9g', packageSize: '10丸', label: '9g*10丸', manufacturers: ['同仁堂', '北京同仁堂'] },
  ],
  loratadine: [
    { form: 'tablet', strength: '10mg', packageSize: '6片', label: '10mg*6片', manufacturers: ['开瑞坦', '拜耳'] },
    { form: 'tablet', strength: '10mg', packageSize: '10片', label: '10mg*10片', manufacturers: ['息斯敏', '杨森制药'] },
    { form: 'syrup', strength: '60ml:60mg', packageSize: '60ml', label: '60ml:60mg', manufacturers: ['开瑞坦', '拜耳'] },
  ],
  cetirizine: [
    { form: 'tablet', strength: '10mg', packageSize: '6片', label: '10mg*6片', manufacturers: ['仙特明', 'UCB'] },
    { form: 'drop', strength: '10ml:100mg', packageSize: '10ml', label: '10ml:100mg', manufacturers: ['仙特明', 'UCB'] },
    { form: 'tablet', strength: '10mg', packageSize: '12片', label: '10mg*12片', manufacturers: ['西可韦', '苏州东瑞'] },
  ],
  ebastine: [
    { form: 'tablet', strength: '10mg', packageSize: '10片', label: '10mg*10片', manufacturers: ['开思亭', '艾美罗'] },
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['思金', '杭州澳医保灵'] },
  ],
  desloratadine: [
    { form: 'tablet', strength: '5mg', packageSize: '6片', label: '5mg*6片', manufacturers: ['恩理思', '先灵葆雅'] },
    { form: 'dry-suspension', strength: '30g:18mg', packageSize: '30g', label: '30g:18mg', manufacturers: ['芙必叮', '海南普利'] },
  ],
  chlorpheniramine: [
    { form: 'tablet', strength: '4mg', packageSize: '100片', label: '4mg*100片', manufacturers: ['扑尔敏', '太原药业'] },
  ],
  ambroxol: [
    { form: 'tablet', strength: '30mg', packageSize: '20片', label: '30mg*20片', manufacturers: ['沐舒坦', '勃林格殷格翰'] },
    { form: 'sustained-release', strength: '75mg', packageSize: '10粒', label: '75mg*10粒（缓释）', manufacturers: ['沐舒坦', '勃林格殷格翰'] },
    { form: 'oral-solution', strength: '100ml:300mg', packageSize: '100ml', label: '100ml:300mg', manufacturers: ['沐舒坦', '勃林格殷格翰'] },
  ],
  acetylcysteine: [
    { form: 'effervescent-tablet', strength: '0.6g', packageSize: '4片', label: '0.6g*4片（泡腾）', manufacturers: ['富露施', '意大利赞邦'] },
    { form: 'granule', strength: '0.2g', packageSize: '10袋', label: '0.2g*10袋', manufacturers: ['富露施', '意大利赞邦'] },
  ],
  dextromethorphan: [
    { form: 'tablet', strength: '15mg', packageSize: '20片', label: '15mg*20片', manufacturers: ['惠菲宣', '惠氏'] },
    { form: 'syrup', strength: '120ml', packageSize: '120ml', label: '120ml', manufacturers: ['美可婷', '白云山'] },
    { form: 'sustained-release', strength: '30mg', packageSize: '10片', label: '30mg*10片（缓释）', manufacturers: ['可乐尔', '联邦制药'] },
  ],
  'compound-licorice': [
    { form: 'tablet', strength: '复方', packageSize: '100片', label: '100片/瓶', manufacturers: ['复方甘草片', '广州白云山'] },
  ],
  'chuanbei-pipa': [
    { form: 'paste', strength: '150ml', packageSize: '1瓶', label: '150ml/瓶', manufacturers: ['京都念慈庵', '香港京都念慈庵'] },
    { form: 'syrup', strength: '100ml', packageSize: '1瓶', label: '100ml/瓶', manufacturers: ['999', '华润三九'] },
  ],
  'jizhi-tangjiang': [
    { form: 'syrup', strength: '100ml', packageSize: '1瓶', label: '100ml/瓶', manufacturers: ['太极', '太极集团'] },
    { form: 'syrup', strength: '200ml', packageSize: '1瓶', label: '200ml/瓶', manufacturers: ['太极', '太极集团'] },
  ],
  'aspirin-ec': [
    { form: 'enteric-tablet', strength: '100mg', packageSize: '30片', label: '100mg*30片（肠溶）', manufacturers: ['拜阿司匹灵', '拜耳'] },
    { form: 'enteric-tablet', strength: '25mg', packageSize: '100片', label: '25mg*100片（肠溶）', manufacturers: ['阿司匹林肠溶片', '沈阳奥吉娜'] },
  ],
  clopidogrel: [
    { form: 'tablet', strength: '75mg', packageSize: '7片', label: '75mg*7片', manufacturers: ['波立维', '赛诺菲'] },
    { form: 'tablet', strength: '75mg', packageSize: '14片', label: '75mg*14片', manufacturers: ['波立维', '赛诺菲'] },
    { form: 'tablet', strength: '25mg', packageSize: '20片', label: '25mg*20片', manufacturers: ['泰嘉', '深圳信立泰'] },
  ],
  warfarin: [
    { form: 'tablet', strength: '2.5mg', packageSize: '60片', label: '2.5mg*60片', manufacturers: ['华法林钠片', '上海信谊'] },
    { form: 'tablet', strength: '3mg', packageSize: '60片', label: '3mg*60片', manufacturers: ['华法林钠片', '上海信谊'] },
  ],
  dabigatran: [
    { form: 'capsule', strength: '110mg', packageSize: '10粒', label: '110mg*10粒', manufacturers: ['泰毕全', '勃林格殷格翰'] },
    { form: 'capsule', strength: '150mg', packageSize: '10粒', label: '150mg*10粒', manufacturers: ['泰毕全', '勃林格殷格翰'] },
  ],
  nitroglycerin: [
    { form: 'sublingual', strength: '0.5mg', packageSize: '100片', label: '0.5mg*100片', manufacturers: ['硝酸甘油片', '北京益民'] },
    { form: 'transdermal-patch', strength: '10mg/贴', packageSize: '10贴', label: '10mg/贴*10贴', manufacturers: ['尼采贴', '诺华'] },
  ],
  'isosorbide-mononitrate': [
    { form: 'sustained-release', strength: '40mg', packageSize: '30片', label: '40mg*30片（缓释）', manufacturers: ['依姆多', '阿斯利康'] },
    { form: 'tablet', strength: '20mg', packageSize: '48片', label: '20mg*48片', manufacturers: ['鲁南欣康', '鲁南贝特'] },
    { form: 'sustained-release', strength: '50mg', packageSize: '24片', label: '50mg*24片（缓释）', manufacturers: ['鲁南欣康', '鲁南贝特'] },
  ],
  'chloramphenicol-eye-drops': [
    { form: 'eye-drops', strength: '8ml:20mg', packageSize: '8ml', label: '8ml:20mg', manufacturers: ['润舒', '山东博士伦福瑞达'] },
  ],
  'levofloxacin-eye-drops': [
    { form: 'eye-drops', strength: '5ml:24.4mg', packageSize: '5ml', label: '5ml:24.4mg', manufacturers: ['可乐必妥', '参天制药'] },
    { form: 'eye-drops', strength: '5ml:15mg', packageSize: '5ml', label: '5ml:15mg', manufacturers: ['海伦', '齐鲁制药'] },
  ],
  'sodium-cromoglicate-eye-drops': [
    { form: 'eye-drops', strength: '8ml:160mg', packageSize: '8ml', label: '8ml:160mg', manufacturers: ['色甘酸钠滴眼液', '武汉五景'] },
  ],
  'sodium-hyaluronate-eye-drops': [
    { form: 'eye-drops', strength: '5ml:5mg', packageSize: '5ml', label: '5ml:5mg', manufacturers: ['海露', '德国URSAPHARM'] },
    { form: 'eye-drops', strength: '0.1%*5ml', packageSize: '5ml', label: '0.1%*5ml', manufacturers: ['爱丽', '参天制药'] },
  ],
  'oxymetazoline-nasal-spray': [
    { form: 'nasal-spray', strength: '10ml:5mg', packageSize: '10ml', label: '10ml:5mg', manufacturers: ['达芬霖', '深圳大佛'] },
    { form: 'nasal-spray', strength: '15ml', packageSize: '15ml', label: '15ml', manufacturers: ['欧太林', '葛兰素史克'] },
  ],
  'budesonide-nasal-spray': [
    { form: 'nasal-spray', strength: '64μg/喷', packageSize: '120喷', label: '64μg/喷*120喷', manufacturers: ['雷诺考特', '阿斯利康'] },
  ],
  'cydiodine-buccal': [
    { form: 'buccal', strength: '1.5mg', packageSize: '24片', label: '1.5mg*24片', manufacturers: ['华素片', '华素制药'] },
  ],
  'watermelon-frost-buccal': [
    { form: 'buccal', strength: '0.6g', packageSize: '24片', label: '0.6g*24片', manufacturers: ['三金', '桂林三金'] },
    { form: 'aerosol-spray', strength: '2.5g', packageSize: '1支', label: '2.5g/支', manufacturers: ['三金', '桂林三金'] },
  ],
  // 补全缺失的精神科药物规格（与 medications.ts 键名一致）
  'magnesium-valproate': [
    { form: 'tablet', strength: '250mg', packageSize: '100片', label: '250mg*100片', manufacturers: ['湖南湘中 神泰'] },
    { form: 'tablet', strength: '500mg', packageSize: '30片', label: '500mg*30片', manufacturers: ['山东信谊 神泰'] },
    { form: 'sustained-release', strength: '500mg', packageSize: '30片', label: '500mg*30片（缓释）', manufacturers: ['湖南湘中 神泰'] },
  ],
  'sodium-valproate': [
    { form: 'tablet', strength: '200mg', packageSize: '100片', label: '200mg*100片', manufacturers: ['湖南湘中 神泰'] },
    { form: 'sustained-release', strength: '500mg', packageSize: '30片', label: '500mg*30片（缓释/德巴金）', manufacturers: ['法国赛诺菲 德巴金'] },
    { form: 'oral-solution', strength: '12g/300ml', packageSize: '300ml', label: '12g/300ml', manufacturers: ['法国赛诺菲 德巴金'] },
    { form: 'injection', strength: '400mg', packageSize: '1支', label: '400mg/支', manufacturers: ['法国赛诺菲 德巴金'] },
  ],
  amisulpride: [
    { form: 'tablet', strength: '200mg', packageSize: '20片', label: '200mg*20片（索里昂）', manufacturers: ['法国赛诺菲 索里昂'] },
    { form: 'tablet', strength: '100mg', packageSize: '30片', label: '100mg*30片（帕可）', manufacturers: ['齐鲁制药 帕可'] },
    { form: 'tablet', strength: '200mg', packageSize: '30片', label: '200mg*30片（帕可）', manufacturers: ['齐鲁制药 帕可'] },
  ],
  tandospirone: [
    { form: 'capsule', strength: '10mg', packageSize: '48粒', label: '10mg*48粒（律康）', manufacturers: ['四川科瑞德 律康'] },
    { form: 'capsule', strength: '10mg', packageSize: '24粒', label: '10mg*24粒（律康）', manufacturers: ['四川科瑞德 律康'] },
    { form: 'tablet', strength: '10mg', packageSize: '30片', label: '10mg*30片（希德）', manufacturers: ['日本住友 希德'] },
  ],
  zopiclone: [
    { form: 'tablet', strength: '7.5mg', packageSize: '14片', label: '7.5mg*14片（依梦返）', manufacturers: ['法国赛诺菲 依梦返'] },
    { form: 'tablet', strength: '7.5mg', packageSize: '20片', label: '7.5mg*20片（三辰）', manufacturers: ['齐鲁制药 三辰'] },
  ],
};

export function getMedicationForms(drugKey: string): string[] {
  const specs = MEDICATION_SPEC_MAP[drugKey];
  if (!specs) return [];
  return [...new Set(specs.map((s) => s.form))];
}

export function getMedicationSpecs(drugKey: string, form: string): MedicationSpec[] {
  const specs = MEDICATION_SPEC_MAP[drugKey];
  if (!specs) return [];
  return specs.filter((s) => s.form === form);
}

export function getDefaultSpecLabel(drugKey: string): string {
  const specs = MEDICATION_SPEC_MAP[drugKey];
  if (!specs || specs.length === 0) return '';
  return specs[0].label;
}

export function getDefaultManufacturer(drugKey: string): string {
  const specs = MEDICATION_SPEC_MAP[drugKey];
  if (!specs || specs.length === 0 || !specs[0].manufacturers.length) return '';
  return specs[0].manufacturers[0];
}

export function getDefaultForm(drugKey: string): string {
  const specs = MEDICATION_SPEC_MAP[drugKey];
  if (!specs || specs.length === 0) return 'tablet';
  return specs[0].form;
}

// 剂量单位选项
export const DOSAGE_UNIT_OPTIONS = ['mg', 'g', 'ml', 'μg', '片', '粒', '支', '袋', '滴', 'IU'];

// 按厂家维度组织规格：返回 { manufacturer, specs: {label, strength, packageSize, form}[] }[]
export function getMedicationByManufacturer(drugKey: string): {
  manufacturer: string;
  specs: { label: string; strength: string; packageSize: string; form: string }[];
}[] {
  const specs = MEDICATION_SPEC_MAP[drugKey];
  if (!specs) return [];
  const map = new Map<string, { label: string; strength: string; packageSize: string; form: string }[]>();
  for (const s of specs) {
    for (const m of s.manufacturers) {
      if (!map.has(m)) map.set(m, []);
      map.get(m)!.push({
        label: s.label,
        strength: s.strength,
        packageSize: s.packageSize,
        form: s.form,
      });
    }
  }
  return Array.from(map.entries()).map(([manufacturer, specsList]) => ({
    manufacturer,
    specs: specsList,
  }));
}

// 从规格 strength 中提取剂量单位
export function extractDoseUnitFromStrength(strength: string): string {
  if (!strength) return 'mg';
  const match = strength.match(/(mg|g|ml|μg|mcg|万单位|IU|U)/i);
  if (!match) return 'mg';
  const unit = match[1];
  if (/^(mg|g|ml)$/i.test(unit)) return unit.toLowerCase();
  if (unit.toLowerCase() === 'mcg') return 'μg';
  return unit;
}
