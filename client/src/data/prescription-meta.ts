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
};

export const FREQUENCY_OPTIONS = [
  '每日1次',
  '每日2次',
  '每日3次',
  '每日4次',
  '每晚1次',
  '隔日1次',
  '必要时',
];

export const TIME_OPTIONS = ['饭前', '饭后', '睡前', '空腹'];

export const ROUTE_OPTIONS = ['口服', '肌注', '静注'];

export const MEDICATION_SPEC_MAP: Record<string, MedicationSpec[]> = {
  sertraline: [
    { form: 'tablet', strength: '50mg', packageSize: '14片', label: '50mg*14片', manufacturers: ['辉瑞 左洛复', '京新药业 唯他停', '华海药业 曲优'] },
    { form: 'tablet', strength: '50mg', packageSize: '28片', label: '50mg*28片', manufacturers: ['辉瑞 左洛复', '京新药业 唯他停'] },
    { form: 'tablet', strength: '100mg', packageSize: '14片', label: '100mg*14片', manufacturers: ['辉瑞 左洛复', '华海药业 曲优'] },
  ],
  paroxetine: [
    { form: 'tablet', strength: '20mg', packageSize: '10片', label: '20mg*10片', manufacturers: ['中美史克 赛乐特', '浙江华海'] },
    { form: 'tablet', strength: '20mg', packageSize: '30片', label: '20mg*30片', manufacturers: ['中美史克 赛乐特', '浙江华海'] },
    { form: 'sustained-release', strength: '25mg', packageSize: '10片', label: '25mg*10片（缓释）', manufacturers: ['中美史克 赛乐特'] },
  ],
  escitalopram: [
    { form: 'tablet', strength: '10mg', packageSize: '14片', label: '10mg*14片', manufacturers: ['灵北 来士普', '山东京卫 百适可'] },
    { form: 'tablet', strength: '10mg', packageSize: '28片', label: '10mg*28片', manufacturers: ['灵北 来士普', '山东京卫 百适可'] },
    { form: 'tablet', strength: '5mg', packageSize: '14片', label: '5mg*14片', manufacturers: ['灵北 来士普'] },
    { form: 'oral-solution', strength: '10mg/5ml', packageSize: '150ml', label: '10mg/5ml*150ml', manufacturers: ['灵北 来士普'] },
  ],
  venlafaxine: [
    { form: 'sustained-release', strength: '75mg', packageSize: '10粒', label: '75mg*10粒（缓释）', manufacturers: ['辉瑞 怡诺思', '成都康弘 博乐欣'] },
    { form: 'sustained-release', strength: '150mg', packageSize: '10粒', label: '150mg*10粒（缓释）', manufacturers: ['辉瑞 怡诺思', '成都康弘 博乐欣'] },
    { form: 'tablet', strength: '25mg', packageSize: '16片', label: '25mg*16片', manufacturers: ['成都康弘 博乐欣'] },
  ],
  duloxetine: [
    { form: 'capsule', strength: '60mg', packageSize: '14粒', label: '60mg*14粒', manufacturers: ['礼来 欣百达', '上海中西 奥思平'] },
    { form: 'capsule', strength: '30mg', packageSize: '14粒', label: '30mg*14粒', manufacturers: ['礼来 欣百达'] },
  ],
  fluoxetine: [
    { form: 'tablet', strength: '20mg', packageSize: '28片', label: '20mg*28片', manufacturers: ['礼来 百忧解', '常州华生 奥麦伦'] },
    { form: 'capsule', strength: '20mg', packageSize: '14粒', label: '20mg*14粒', manufacturers: ['礼来 百忧解'] },
  ],
  fluvoxamine: [
    { form: 'tablet', strength: '50mg', packageSize: '30片', label: '50mg*30片', manufacturers: ['雅培 兰释'] },
  ],
  citalopram: [
    { form: 'tablet', strength: '20mg', packageSize: '14片', label: '20mg*14片', manufacturers: ['灵北 喜普妙'] },
  ],
  mirtazapine: [
    { form: 'tablet', strength: '30mg', packageSize: '10片', label: '30mg*10片', manufacturers: ['欧加农 瑞美隆', '哈尔滨三联 米尔宁'] },
    { form: 'tablet', strength: '15mg', packageSize: '20片', label: '15mg*20片', manufacturers: ['欧加农 瑞美隆'] },
  ],
  olanzapine: [
    { form: 'tablet', strength: '5mg', packageSize: '14片', label: '5mg*14片', manufacturers: ['礼来 再普乐', '江苏豪森 欧兰宁'] },
    { form: 'tablet', strength: '10mg', packageSize: '7片', label: '10mg*7片', manufacturers: ['礼来 再普乐', '江苏豪森 欧兰宁'] },
    { form: 'tablet', strength: '2.5mg', packageSize: '28片', label: '2.5mg*28片', manufacturers: ['礼来 再普乐'] },
  ],
  quetiapine: [
    { form: 'tablet', strength: '100mg', packageSize: '20片', label: '100mg*20片', manufacturers: ['阿斯利康 思瑞康', '苏州第壹 启维'] },
    { form: 'tablet', strength: '200mg', packageSize: '20片', label: '200mg*20片', manufacturers: ['阿斯利康 思瑞康', '苏州第壹 启维'] },
    { form: 'tablet', strength: '25mg', packageSize: '20片', label: '25mg*20片', manufacturers: ['阿斯利康 思瑞康'] },
    { form: 'sustained-release', strength: '300mg', packageSize: '10片', label: '300mg*10片（缓释）', manufacturers: ['阿斯利康 思瑞康'] },
  ],
  risperidone: [
    { form: 'tablet', strength: '1mg', packageSize: '20片', label: '1mg*20片', manufacturers: ['杨森 维思通', '常州四药 可同'] },
    { form: 'tablet', strength: '2mg', packageSize: '20片', label: '2mg*20片', manufacturers: ['杨森 维思通', '常州四药 可同'] },
    { form: 'oral-solution', strength: '1mg/ml', packageSize: '30ml', label: '1mg/ml*30ml', manufacturers: ['杨森 维思通'] },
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
    { form: 'sustained-release', strength: '500mg', packageSize: '30片', label: '500mg*30片（缓释）', manufacturers: ['赛诺菲 德巴金', '湖南湘中 神泰'] },
    { form: 'tablet', strength: '200mg', packageSize: '100片', label: '200mg*100片', manufacturers: ['湖南湘中 神泰'] },
  ],
  'lithium-carbonate': [
    { form: 'tablet', strength: '300mg', packageSize: '100片', label: '300mg*100片', manufacturers: ['江苏联环', '江西景德镇'] },
    { form: 'sustained-release', strength: '300mg', packageSize: '100片', label: '300mg*100片（缓释）', manufacturers: ['江苏联环'] },
  ],
  carbamazepine: [
    { form: 'tablet', strength: '100mg', packageSize: '100片', label: '100mg*100片', manufacturers: ['上海复旦复华'] },
    { form: 'sustained-release', strength: '200mg', packageSize: '30片', label: '200mg*30片（缓释）', manufacturers: ['北京诺华 得理多'] },
  ],
  lamotrigine: [
    { form: 'tablet', strength: '50mg', packageSize: '30片', label: '50mg*30片', manufacturers: ['葛兰素 利必通', '三金 安闲'] },
    { form: 'tablet', strength: '100mg', packageSize: '30片', label: '100mg*30片', manufacturers: ['葛兰素 利必通'] },
  ],
  estazolam: [
    { form: 'tablet', strength: '1mg', packageSize: '20片', label: '1mg*20片', manufacturers: ['华中药业'] },
    { form: 'tablet', strength: '2mg', packageSize: '20片', label: '2mg*20片', manufacturers: ['华中药业'] },
  ],
  alprazolam: [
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
