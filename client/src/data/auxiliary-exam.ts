export interface AuxExamItem {
  key: string;
  name: string;
  defaultResult?: string;
}

export interface AuxExamCategory {
  key: string;
  name: string;
  items: AuxExamItem[];
}

export const AUXILIARY_EXAM_CATEGORIES: AuxExamCategory[] = [
  {
    key: 'lab',
    name: '化验检查',
    items: [
      { key: 'cbc', name: '血常规', defaultResult: '正常' },
      { key: 'urine', name: '尿常规', defaultResult: '正常' },
      { key: 'stool', name: '便常规', defaultResult: '正常' },
      { key: 'biochem', name: '生化全套（肝肾功能/电解质/血糖血脂）', defaultResult: '肝肾功能正常' },
      { key: 'thyroid', name: '甲状腺功能', defaultResult: '正常' },
      { key: 'sex-hormone', name: '性激素', defaultResult: '正常' },
      { key: 'lithium-level', name: '血锂浓度', defaultResult: '' },
      { key: 'vpa-level', name: '丙戊酸浓度', defaultResult: '' },
      { key: 'cbz-level', name: '卡马西平浓度', defaultResult: '' },
      { key: 'hbv', name: '乙肝两对半', defaultResult: '正常' },
      { key: 'syphilis-hiv', name: '梅毒/HIV', defaultResult: '阴性' },
      { key: 'pregnancy', name: '妊娠试验', defaultResult: '阴性' },
    ],
  },
  {
    key: 'electrophys',
    name: '电生理检查',
    items: [
      { key: 'ecg', name: '心电图', defaultResult: '窦性心律，正常范围' },
      { key: 'eeg', name: '脑电图（EEG）', defaultResult: '未见明显异常' },
      { key: 'p300', name: '事件相关电位 P300', defaultResult: '' },
      { key: 'eye-movement', name: '眼动检查', defaultResult: '' },
      { key: 'psg', name: '多导睡眠图（PSG）', defaultResult: '' },
    ],
  },
  {
    key: 'imaging',
    name: '影像学检查',
    items: [
      { key: 'head-ct', name: '头颅 CT', defaultResult: '未见明显异常' },
      { key: 'head-mri', name: '头颅 MRI', defaultResult: '未见明显异常' },
      { key: 'tcd', name: '经颅多普勒（TCD）', defaultResult: '未见明显异常' },
      { key: 'fnirs', name: '近红外脑功能成像（fNIRS）', defaultResult: '' },
      { key: 'thyroid-bus', name: '甲状腺 B 超', defaultResult: '未见明显异常' },
    ],
  },
  {
    key: 'psych-test',
    name: '心理测评',
    items: [
      { key: 'scl90', name: 'SCL-90', defaultResult: '' },
      { key: 'sds', name: 'SDS（抑郁自评量表）', defaultResult: '' },
      { key: 'sas', name: 'SAS（焦虑自评量表）', defaultResult: '' },
      { key: 'hamd', name: 'HAMD（汉密尔顿抑郁量表）', defaultResult: '' },
      { key: 'hama', name: 'HAMA（汉密尔顿焦虑量表）', defaultResult: '' },
      { key: 'bprs', name: 'BPRS（简明精神病评定量表）', defaultResult: '' },
      { key: 'panss', name: 'PANSS（阳性与阴性症状量表）', defaultResult: '' },
      { key: 'mmse', name: 'MMSE（简易精神状态检查）', defaultResult: '' },
      { key: 'moca', name: 'MoCA（蒙特利尔认知评估）', defaultResult: '' },
      { key: 'wais', name: '韦氏智力测验', defaultResult: '' },
      { key: 'mmpi', name: 'MMPI（明尼苏达多相人格调查表）', defaultResult: '' },
    ],
  },
];

export function getTotalAuxExamCount(): number {
  return AUXILIARY_EXAM_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
}
