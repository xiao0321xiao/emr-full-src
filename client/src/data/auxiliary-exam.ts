export interface AuxExamItem {
  key: string;
  name: string;
  defaultResult?: string;
  presetResults: string[];
}

export interface AuxExamCategory {
  key: string;
  name: string;
  items: AuxExamItem[];
}

export const AUXILIARY_EXAM_CATEGORIES: AuxExamCategory[] = [
  {
    key: 'lab',
    name: '化验',
    items: [
      {
        key: 'cbc',
        name: '血常规',
        defaultResult: '未见异常',
        presetResults: ['未见异常', '白细胞升高', '贫血', '血小板减少'],
      },
      {
        key: 'urine',
        name: '尿常规',
        defaultResult: '未见异常',
        presetResults: ['未见异常', '尿蛋白阳性', '尿糖阳性', '血尿'],
      },
      {
        key: 'stool',
        name: '便常规',
        defaultResult: '未见异常',
        presetResults: ['未见异常', '便潜血阳性', '白细胞增多'],
      },
      {
        key: 'biochem',
        name: '生化全套（肝肾功能/电解质/血糖血脂）',
        defaultResult: '肝肾功能正常',
        presetResults: ['肝肾功能正常', '转氨酶升高', '肌酐升高', '血脂异常', '血糖升高', '电解质紊乱'],
      },
      {
        key: 'thyroid',
        name: '甲状腺功能',
        defaultResult: '正常',
        presetResults: ['正常', '甲亢', '甲减', '亚临床甲减'],
      },
      {
        key: 'sex-hormone',
        name: '性激素',
        defaultResult: '正常',
        presetResults: ['正常', '睾酮偏低', '雌激素异常'],
      },
      {
        key: 'lithium-level',
        name: '血锂浓度',
        defaultResult: '',
        presetResults: ['', '0.6mmol/L（治疗范围内）', '0.8mmol/L（治疗范围内）', '1.2mmol/L（偏高）'],
      },
      {
        key: 'vpa-level',
        name: '丙戊酸浓度',
        defaultResult: '',
        presetResults: ['', '50μg/ml（治疗范围内）', '80μg/ml（治疗范围内）', '120μg/ml（偏高）'],
      },
      {
        key: 'cbz-level',
        name: '卡马西平浓度',
        defaultResult: '',
        presetResults: ['', '6μg/ml（治疗范围内）', '10μg/ml（治疗范围内）', '14μg/ml（偏高）'],
      },
      {
        key: 'hbv',
        name: '乙肝两对半',
        defaultResult: '正常（全阴性）',
        presetResults: ['正常（全阴性）', '小三阳', '大三阳', '表面抗体阳性（有免疫力）'],
      },
      {
        key: 'syphilis-hiv',
        name: '梅毒/HIV',
        defaultResult: '阴性',
        presetResults: ['阴性', '梅毒抗体阳性', 'HIV抗体阳性'],
      },
      {
        key: 'pregnancy',
        name: '妊娠试验',
        defaultResult: '阴性',
        presetResults: ['阴性', '阳性'],
      },
      {
        key: 'coagulation',
        name: '凝血功能',
        defaultResult: '正常',
        presetResults: ['正常', 'PT延长', 'APTT延长', '纤维蛋白原降低'],
      },
      {
        key: 'blood-type',
        name: '血型',
        defaultResult: 'A型 Rh阳性',
        presetResults: ['A型 Rh阳性', 'B型 Rh阳性', 'O型 Rh阳性', 'AB型 Rh阳性', 'Rh阴性'],
      },
      {
        key: 'myocardial-enzymes',
        name: '心肌酶谱',
        defaultResult: '正常',
        presetResults: ['正常', '肌钙蛋白升高', 'CK-MB升高', '肌红蛋白升高'],
      },
      {
        key: 'tumor-markers',
        name: '肿瘤标志物',
        defaultResult: '正常范围',
        presetResults: ['正常范围', 'AFP升高', 'CEA升高', 'CA125升高', 'PSA升高'],
      },
      {
        key: 'insulin',
        name: '胰岛素',
        defaultResult: '正常',
        presetResults: ['正常', '空腹胰岛素升高', '胰岛素释放延迟'],
      },
      {
        key: 'c-peptide',
        name: 'C肽',
        defaultResult: '正常',
        presetResults: ['正常', 'C肽偏低', 'C肽释放延迟'],
      },
      {
        key: 'hba1c',
        name: '糖化血红蛋白',
        defaultResult: '正常（<6.5%）',
        presetResults: ['正常（<6.5%）', '6.5%（达标）', '7.5%（偏高）', '9.0%（控制不佳）'],
      },
    ],
  },
  {
    key: 'electrophys',
    name: '电生理',
    items: [
      {
        key: 'ecg',
        name: '心电图',
        defaultResult: '窦性心律，正常范围',
        presetResults: ['窦性心律，正常范围', '窦性心动过速', '窦性心动过缓', '房性早搏', '室性早搏', 'ST-T改变', '房颤'],
      },
      {
        key: 'eeg',
        name: '脑电图（EEG）',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '未见明显痫样放电', '弥漫性慢波', '痫样放电', '轻度异常脑电图'],
      },
      {
        key: 'holter',
        name: '动态心电图（Holter）',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '偶发早搏', '频发早搏', '心肌缺血改变'],
      },
      {
        key: 'p300',
        name: 'P300事件相关电位',
        defaultResult: '正常',
        presetResults: ['正常', 'P300潜伏期延长', 'P300波幅降低'],
      },
      {
        key: 'eye-movement',
        name: '眼动检查',
        defaultResult: '正常',
        presetResults: ['正常', '眼球运动障碍', '凝视障碍'],
      },
      {
        key: 'psg',
        name: '多导睡眠图（PSG）',
        defaultResult: '正常',
        presetResults: ['正常', '睡眠结构紊乱', 'REM睡眠减少', 'OSAHS（中度）'],
      },
      {
        key: 'emg',
        name: '肌电图',
        defaultResult: '正常',
        presetResults: ['正常', '神经源性损害', '肌源性损害'],
      },
      {
        key: 'evoked-potential',
        name: '诱发电位',
        defaultResult: '正常',
        presetResults: ['正常', '潜伏期延长', '波幅降低'],
      },
    ],
  },
  {
    key: 'imaging',
    name: '影像',
    items: [
      {
        key: 'head-ct',
        name: '头颅CT',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '脑萎缩', '腔隙性脑梗死', '脑出血'],
      },
      {
        key: 'head-mri',
        name: '头颅MRI',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '脑白质变性', '腔隙性梗死灶', '海马萎缩', '脑室扩大'],
      },
      {
        key: 'cervical-mri',
        name: '颈椎MRI',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '颈椎间盘突出（C5/6）', '颈椎退行性变', '颈椎管狭窄'],
      },
      {
        key: 'lumbar-mri',
        name: '腰椎MRI',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '腰椎间盘突出（L4/5）', '腰椎退行性变', '腰椎管狭窄'],
      },
      {
        key: 'chest-xray',
        name: '胸片',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '肺纹理增粗', '肺部感染', '心影增大'],
      },
      {
        key: 'chest-ct',
        name: '胸部CT',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '肺部结节', '肺炎', '肺气肿', '肺大疱'],
      },
      {
        key: 'abdominal-us',
        name: '腹部B超',
        defaultResult: '肝胆胰脾未见异常',
        presetResults: ['肝胆胰脾未见异常', '脂肪肝', '胆囊结石', '肝囊肿', '肾囊肿'],
      },
      {
        key: 'thyroid-bus',
        name: '甲状腺B超',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '甲状腺结节（TI-RADS 3类）', '甲状腺弥漫性病变', '甲状腺肿大'],
      },
      {
        key: 'cardiac-echo',
        name: '心脏彩超',
        defaultResult: '心内结构未见明显异常',
        presetResults: ['心内结构未见明显异常', '左室舒张功能减退', '二尖瓣轻度返流', '三尖瓣轻度返流', 'EF：65%'],
      },
      {
        key: 'tcd',
        name: '经颅多普勒（TCD）',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '脑供血不足', '脑血管痉挛', '椎动脉血流减慢'],
      },
      {
        key: 'fnirs',
        name: '近红外脑功能成像（fNIRS）',
        defaultResult: '正常',
        presetResults: ['正常', '前额叶激活减低', '不对称性激活'],
      },
      {
        key: 'bone-density',
        name: '骨密度',
        defaultResult: '正常',
        presetResults: ['正常', '骨量减少', '骨质疏松', '严重骨质疏松'],
      },
      {
        key: 'pet-ct',
        name: 'PET-CT',
        defaultResult: '未见明显异常代谢',
        presetResults: ['未见明显异常代谢', '全身多发高代谢灶', '局部代谢增高'],
      },
    ],
  },
  {
    key: 'psych-test',
    name: '心理测评',
    items: [
      {
        key: 'scl90',
        name: 'SCL-90',
        defaultResult: '未见明显异常',
        presetResults: ['未见明显异常', '轻度焦虑抑郁状态', '中度躯体化', '精神病性症状'],
      },
      {
        key: 'sds',
        name: 'SDS',
        defaultResult: '正常',
        presetResults: ['正常', '轻度抑郁', '中度抑郁', '重度抑郁'],
      },
      {
        key: 'sas',
        name: 'SAS',
        defaultResult: '正常',
        presetResults: ['正常', '轻度焦虑', '中度焦虑', '重度焦虑'],
      },
      {
        key: 'hamd',
        name: 'HAMD',
        defaultResult: '正常',
        presetResults: ['正常', '轻度抑郁', '中度抑郁', '重度抑郁'],
      },
      {
        key: 'hama',
        name: 'HAMA',
        defaultResult: '正常',
        presetResults: ['正常', '轻度焦虑', '中度焦虑', '重度焦虑'],
      },
      {
        key: 'bprs',
        name: 'BPRS',
        defaultResult: '正常',
        presetResults: ['正常', '轻度精神病性症状', '中度精神病性症状'],
      },
      {
        key: 'panss',
        name: 'PANSS',
        defaultResult: '阴性症状为主',
        presetResults: ['阴性症状为主', '阳性症状为主', '混合型', '总分：75分'],
      },
      {
        key: 'mmse',
        name: 'MMSE',
        defaultResult: '正常（28分）',
        presetResults: ['正常（28分）', '轻度认知障碍（22分）', '中度认知障碍（15分）', '重度认知障碍（8分）'],
      },
      {
        key: 'moca',
        name: 'MoCA',
        defaultResult: '正常（27分）',
        presetResults: ['正常（27分）', '轻度认知障碍（22分）', '中度认知障碍（16分）'],
      },
      {
        key: 'wais',
        name: '韦氏智力测验',
        defaultResult: '智商：105（平常）',
        presetResults: ['智商：105（平常）', '智商：90（平常）', '智商：120（超常）', '智商：75（边界）'],
      },
      {
        key: 'mmpi',
        name: 'MMPI',
        defaultResult: '无明显异常人格',
        presetResults: ['无明显异常人格', '疑病量表升高', '抑郁量表升高', '偏执量表升高'],
      },
      {
        key: 'rorschach',
        name: '罗夏墨迹测验',
        defaultResult: '正常人格组织',
        presetResults: ['正常人格组织', '思维障碍倾向', '情绪调节困难'],
      },
      {
        key: 'tat',
        name: 'TAT主题统觉测验',
        defaultResult: '正常',
        presetResults: ['正常', '成就动机强', '亲密关系障碍', '攻击性倾向'],
      },
    ],
  },
];

export function getTotalAuxExamCount(): number {
  return AUXILIARY_EXAM_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
}
