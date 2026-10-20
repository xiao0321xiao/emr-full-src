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
    name: '检验科',
    items: [
      // 三大常规
      {
        key: 'cbc',
        name: '血常规',
        defaultResult: '未见异常',
        presetResults: ['', '未见异常', '白细胞升高', '白细胞减少', '贫血（轻度）', '贫血（中度）', '血小板减少', '血小板增多'],
      },
      {
        key: 'cbc-crp',
        name: '血常规+CRP',
        defaultResult: '未见异常',
        presetResults: ['', '未见异常', '白细胞及CRP均升高', 'CRP升高', '白细胞升高'],
      },
      {
        key: 'urine',
        name: '尿常规',
        defaultResult: '未见异常',
        presetResults: ['', '未见异常', '尿蛋白阳性(+)', '尿蛋白阳性(++)', '尿糖阳性', '镜下血尿', '白细胞尿', '酮体阳性'],
      },
      {
        key: 'stool',
        name: '便常规+潜血',
        defaultResult: '未见异常',
        presetResults: ['', '未见异常', '便潜血阳性', '白细胞增多', '红细胞增多', '脂肪球阳性'],
      },
      {
        key: 'reticulocyte',
        name: '网织红细胞计数',
        defaultResult: '正常范围',
        presetResults: ['', '正常范围', '升高', '降低'],
      },
      // 生化-肝肾功能
      {
        key: 'liver-function',
        name: '肝功能',
        defaultResult: '正常',
        presetResults: ['', '正常', 'ALT升高', 'AST升高', '总胆红素升高', '直接胆红素升高', '白蛋白降低', '球蛋白升高', 'ALP升高', 'GGT升高'],
      },
      {
        key: 'renal-function',
        name: '肾功能',
        defaultResult: '正常',
        presetResults: ['', '正常', '肌酐升高', '尿素氮升高', '尿酸升高', '胱抑素C升高'],
      },
      {
        key: 'electrolytes',
        name: '电解质（钾钠氯钙镁磷）',
        defaultResult: '正常',
        presetResults: ['', '正常', '低钾血症', '高钾血症', '低钠血症', '高钠血症', '低钙血症', '高钙血症'],
      },
      {
        key: 'blood-glucose',
        name: '空腹血糖',
        defaultResult: '正常',
        presetResults: ['', '正常', '空腹血糖受损', '升高（糖尿病范围）', '低血糖'],
      },
      {
        key: 'hba1c',
        name: '糖化血红蛋白',
        defaultResult: '正常（<6.5%）',
        presetResults: ['', '正常（<6.5%）', '6.5%（达标）', '7.5%（偏高）', '9.0%（控制不佳）'],
      },
      {
        key: 'lipid-profile',
        name: '血脂四项',
        defaultResult: '正常',
        presetResults: ['', '正常', '总胆固醇升高', '甘油三酯升高', 'LDL升高', 'HDL降低', '混合型高脂血症'],
      },
      {
        key: 'homocysteine',
        name: '同型半胱氨酸',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '中度升高'],
      },
      {
        key: 'total-bile-acid',
        name: '总胆汁酸',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'cholinesterase',
        name: '胆碱酯酶',
        defaultResult: '正常',
        presetResults: ['', '正常', '降低', '升高'],
      },
      {
        key: 'lactate',
        name: '乳酸',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '显著升高'],
      },
      // 心肌酶谱
      {
        key: 'ck',
        name: '肌酸激酶（CK）',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '显著升高'],
      },
      {
        key: 'ck-mb',
        name: 'CK-MB',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '显著升高'],
      },
      {
        key: 'troponin-i',
        name: '肌钙蛋白I',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高', '显著升高'],
      },
      {
        key: 'myoglobin',
        name: '肌红蛋白',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'bnp',
        name: 'BNP',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: 'amylase',
        name: '淀粉酶',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '显著升高'],
      },
      {
        key: 'lipase',
        name: '脂肪酶',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '显著升高'],
      },
      // 凝血
      {
        key: 'coagulation-four',
        name: '凝血四项（PT/APTT/TT/FIB）',
        defaultResult: '正常',
        presetResults: ['', '正常', 'PT延长', 'APTT延长', 'TT延长', '纤维蛋白原降低', '纤维蛋白原升高'],
      },
      {
        key: 'd-dimer',
        name: 'D-二聚体',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: 'inr',
        name: 'INR',
        defaultResult: '正常',
        presetResults: ['', '正常', '延长（治疗范围）', '明显延长'],
      },
      // 免疫
      {
        key: 'immunoglobulins',
        name: '免疫球蛋白（IgG/IgA/IgM）',
        defaultResult: '正常',
        presetResults: ['', '正常', 'IgG升高', 'IgA升高', 'IgM升高', 'IgG降低'],
      },
      {
        key: 'complement-c3c4',
        name: '补体C3/C4',
        defaultResult: '正常',
        presetResults: ['', '正常', 'C3降低', 'C4降低', 'C3C4均降低'],
      },
      {
        key: 'ana',
        name: '抗核抗体（ANA）',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性（核均质型）', '阳性（核颗粒型）', '阳性（核仁型）'],
      },
      {
        key: 'anti-dsdna',
        name: '抗dsDNA抗体',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性'],
      },
      {
        key: 'rf',
        name: '类风湿因子（RF）',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: 'anti-ccp',
        name: '抗CCP抗体',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性', '强阳性'],
      },
      {
        key: 'aso',
        name: '抗链球菌溶血素O（ASO）',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'esr',
        name: '血沉（ESR）',
        defaultResult: '正常',
        presetResults: ['', '正常', '增快', '明显增快'],
      },
      {
        key: 'crp',
        name: 'C反应蛋白（CRP）',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: 'pct',
        name: '降钙素原（PCT）',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高', '显著升高'],
      },
      // 激素-甲状腺
      {
        key: 'thyroid-function',
        name: '甲状腺功能（TSH/FT3/FT4）',
        defaultResult: '正常',
        presetResults: ['', '正常', '甲亢', '甲减', '亚临床甲亢', '亚临床甲减'],
      },
      {
        key: 'thyroid-antibodies',
        name: '甲状腺抗体（TGAb/TPOAb/TRAb）',
        defaultResult: '阴性',
        presetResults: ['', '阴性', 'TPOAb阳性', 'TGAb阳性', 'TRAb阳性'],
      },
      // 激素-性激素
      {
        key: 'sex-hormones-six',
        name: '性激素六项（FSH/LH/E2/P/T/PRL）',
        defaultResult: '正常',
        presetResults: ['', '正常', '睾酮偏低', '雌激素异常', '泌乳素升高', 'FSH升高'],
      },
      // 其他激素
      {
        key: 'cortisol',
        name: '皮质醇',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '降低'],
      },
      {
        key: 'acth',
        name: '促肾上腺皮质激素（ACTH）',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '降低'],
      },
      {
        key: 'growth-hormone',
        name: '生长激素',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '降低'],
      },
      {
        key: 'insulin',
        name: '胰岛素',
        defaultResult: '正常',
        presetResults: ['', '正常', '空腹胰岛素升高', '胰岛素释放延迟', '胰岛素降低'],
      },
      {
        key: 'c-peptide',
        name: 'C肽',
        defaultResult: '正常',
        presetResults: ['', '正常', 'C肽偏低', 'C肽释放延迟'],
      },
      {
        key: 'aldosterone',
        name: '醛固酮',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '降低'],
      },
      {
        key: 'renin',
        name: '肾素活性',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '降低'],
      },
      {
        key: 'pth',
        name: '甲状旁腺激素（PTH）',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '降低'],
      },
      {
        key: 'vitamin-d',
        name: '维生素D',
        defaultResult: '正常',
        presetResults: ['', '正常', '不足', '缺乏'],
      },
      // 肿瘤标志物
      {
        key: 'tumor-markers-panel',
        name: '肿瘤标志物组合',
        defaultResult: '正常范围',
        presetResults: ['', '正常范围', 'AFP升高', 'CEA升高', 'CA125升高', 'CA19-9升高', 'PSA升高'],
      },
      {
        key: 'afp',
        name: '甲胎蛋白（AFP）',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: 'cea',
        name: '癌胚抗原（CEA）',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: 'ca125',
        name: 'CA125',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '明显升高'],
      },
      {
        key: 'ca199',
        name: 'CA19-9',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '明显升高'],
      },
      {
        key: 'ca153',
        name: 'CA15-3',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'ca724',
        name: 'CA72-4',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'psa',
        name: '前列腺特异性抗原（PSA）',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: 'cyfra21-1',
        name: 'CYFRA21-1',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'nse',
        name: '神经元特异性烯醇化酶（NSE）',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'scc',
        name: '鳞状细胞癌相关抗原（SCC）',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'beta-hcg',
        name: 'β-HCG',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高'],
      },
      {
        key: 'ferritin',
        name: '铁蛋白',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高', '降低'],
      },
      // 感染筛查
      {
        key: 'hbv-five',
        name: '乙肝五项',
        defaultResult: '正常（全阴性）',
        presetResults: ['', '正常（全阴性）', '小三阳', '大三阳', '表面抗体阳性（有免疫力）', '小二阳'],
      },
      {
        key: 'hcv-ab',
        name: '丙肝抗体（HCV-Ab）',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性'],
      },
      {
        key: 'hiv-ab',
        name: '艾滋病抗体（HIV-Ab）',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性（待确认）'],
      },
      {
        key: 'tp-ab',
        name: '梅毒抗体（TP-Ab）',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性'],
      },
      {
        key: 'tb-ab',
        name: '结核抗体',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性'],
      },
      {
        key: 'mycoplasma-ab',
        name: '肺炎支原体抗体',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性（IgM）', '阳性（IgG）'],
      },
      {
        key: 'chlamydia-ab',
        name: '衣原体抗体',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性'],
      },
      {
        key: 'legionella-ab',
        name: '军团菌抗体',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性'],
      },
      // 血药浓度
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
      // 其他
      {
        key: 'blood-type',
        name: '血型（ABO+RhD）',
        defaultResult: 'A型 Rh阳性',
        presetResults: ['', 'A型 Rh阳性', 'B型 Rh阳性', 'O型 Rh阳性', 'AB型 Rh阳性', 'A型 Rh阴性', 'B型 Rh阴性', 'O型 Rh阴性', 'AB型 Rh阴性'],
      },
      {
        key: 'cross-match',
        name: '交叉配血',
        defaultResult: '配血相合',
        presetResults: ['', '配血相合', '配血不相合'],
      },
      {
        key: 'urine-microalbumin',
        name: '尿微量白蛋白',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '明显升高'],
      },
      {
        key: '24h-urine-protein',
        name: '24h尿蛋白定量',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度升高', '肾病范围'],
      },
      {
        key: 'urine-hcg',
        name: '尿HCG',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性'],
      },
      {
        key: 'stool-culture',
        name: '粪便培养',
        defaultResult: '无致病菌生长',
        presetResults: ['', '无致病菌生长', '检出沙门菌', '检出志贺菌'],
      },
      {
        key: 'blood-culture',
        name: '血培养',
        defaultResult: '无细菌生长',
        presetResults: ['', '无细菌生长', '检出革兰阳性球菌', '检出革兰阴性杆菌', '检出真菌'],
      },
      {
        key: 'sputum-culture',
        name: '痰培养',
        defaultResult: '正常菌群生长',
        presetResults: ['', '正常菌群生长', '检出肺炎克雷伯菌', '检出铜绿假单胞菌', '检出真菌'],
      },
      {
        key: 'urine-culture',
        name: '尿培养',
        defaultResult: '无细菌生长',
        presetResults: ['', '无细菌生长', '检出大肠杆菌', '念珠菌生长'],
      },
      {
        key: 'drug-sensitivity',
        name: '药敏试验',
        defaultResult: '敏感',
        presetResults: ['', '敏感', '中介', '耐药'],
      },
    ],
  },
  {
    key: 'radiology',
    name: '放射科',
    items: [
      // X光平片
      {
        key: 'chest-xray',
        name: '胸部X光正位片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肺纹理增粗', '肺部感染', '心影增大', '胸腔积液'],
      },
      {
        key: 'chest-xray-lateral',
        name: '胸部X光侧位片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '未见明确肺内占位', '纵隔未见增宽'],
      },
      {
        key: 'abdominal-xray',
        name: '腹部平片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肠管积气扩张', '多发气液平面', '膈下游离气体'],
      },
      {
        key: 'cervical-xray',
        name: '颈椎正侧位片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '颈椎退行性变', '颈椎生理曲度变直', '椎间隙狭窄'],
      },
      {
        key: 'lumbar-xray',
        name: '腰椎正侧位片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '腰椎退行性变', '腰椎骨质增生', '椎间隙狭窄'],
      },
      {
        key: 'pelvis-xray',
        name: '骨盆平片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '骨盆骨质增生', '骶髂关节间隙模糊'],
      },
      {
        key: 'knee-xray',
        name: '膝关节正侧位片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '膝关节退行性变', '关节间隙狭窄', '骨质增生'],
      },
      {
        key: 'shoulder-xray',
        name: '肩关节正位片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肩周炎改变', '肩峰下间隙狭窄'],
      },
      {
        key: 'skull-xray',
        name: '头颅平片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '颅骨骨质未见异常'],
      },
      {
        key: 'sinus-xray',
        name: '鼻窦片',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '上颌窦黏膜增厚', '上颌窦积液'],
      },
      {
        key: 'chest-xray-cxr',
        name: '胸片（常规）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肺纹理增粗', '肺部感染', '心影增大'],
      },
      // CT
      {
        key: 'head-ct',
        name: '头颅CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '脑萎缩', '腔隙性脑梗死', '脑出血', '蛛网膜下腔出血'],
      },
      {
        key: 'chest-ct',
        name: '胸部CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肺部结节', '肺炎', '肺气肿', '肺大疱', '纵隔淋巴结肿大'],
      },
      {
        key: 'chest-hrct',
        name: '胸部高分辨CT（HRCT）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '磨玻璃影', '网格影', '蜂窝肺', '支气管扩张'],
      },
      {
        key: 'abdominal-ct',
        name: '腹部CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '脂肪肝', '肝囊肿', '胆结石', '胰腺未见异常', '脾大'],
      },
      {
        key: 'pelvic-ct',
        name: '盆腔CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '子宫附件未见异常', '前列腺未见异常', '盆腔淋巴结肿大'],
      },
      {
        key: 'cervical-ct',
        name: '颈椎CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '颈椎间盘突出', '颈椎管狭窄', '骨质增生'],
      },
      {
        key: 'lumbar-ct',
        name: '腰椎CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '腰椎间盘突出', '腰椎管狭窄', '骨质增生'],
      },
      {
        key: 'sinus-ct',
        name: '鼻窦CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '鼻窦炎', '鼻息肉', '鼻中隔偏曲'],
      },
      {
        key: 'temporal-bone-ct',
        name: '颞骨CT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '中耳乳突炎', '听小骨未见异常'],
      },
      {
        key: 'ct-enhanced',
        name: 'CT增强扫描',
        defaultResult: '未见明显异常强化',
        presetResults: ['', '未见明显异常强化', '病灶轻度强化', '病灶明显强化', '环形强化'],
      },
      {
        key: 'cta-head-neck',
        name: '头颈部CTA',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '颈动脉狭窄', '颅内动脉瘤', '血管闭塞'],
      },
      {
        key: 'cta-chest',
        name: '胸部CTA（肺动脉）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肺动脉栓塞', '主动脉夹层'],
      },
      {
        key: 'cta-abdomen',
        name: '腹部CTA',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '腹主动脉瘤', '肾动脉狭窄'],
      },
      {
        key: 'cta-lower-limb',
        name: '下肢CTA',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '动脉狭窄', '动脉闭塞'],
      },
      {
        key: 'ctu',
        name: 'CT尿路成像（CTU）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '输尿管结石', '肾盂积水', '尿路占位'],
      },
      // MRI
      {
        key: 'head-mri',
        name: '头颅MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '脑白质变性', '腔隙性梗死灶', '海马萎缩', '脑室扩大', '颅内占位'],
      },
      {
        key: 'cervical-mri',
        name: '颈椎MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '颈椎间盘突出（C5/6）', '颈椎退行性变', '颈椎管狭窄'],
      },
      {
        key: 'lumbar-mri',
        name: '腰椎MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '腰椎间盘突出（L4/5）', '腰椎退行性变', '腰椎管狭窄'],
      },
      {
        key: 'knee-mri',
        name: '膝关节MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '半月板损伤', '前后交叉韧带损伤', '关节腔积液'],
      },
      {
        key: 'shoulder-mri',
        name: '肩关节MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肩袖损伤', '肩袖撕裂', '肩关节积液'],
      },
      {
        key: 'hip-mri',
        name: '髋关节MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '股骨头缺血坏死', '髋关节积液', '髋臼发育不良'],
      },
      {
        key: 'abdominal-mri',
        name: '腹部MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肝囊肿', '肝血管瘤', '胰腺未见异常'],
      },
      {
        key: 'pelvic-mri',
        name: '盆腔MRI',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '子宫肌瘤', '前列腺增生', '盆腔积液'],
      },
      {
        key: 'mra-brain',
        name: '脑血管MRA',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '血管狭窄', '动脉瘤', '血管畸形'],
      },
      {
        key: 'mra-neck',
        name: '颈部血管MRA',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '颈动脉狭窄', '椎动脉纤细'],
      },
      {
        key: 'mrcp',
        name: 'MRCP（磁共振胰胆管成像）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '胆总管扩张', '胆囊结石', '胰管扩张'],
      },
      {
        key: 'mru',
        name: 'MRU（磁共振尿路成像）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肾盂积水', '输尿管扩张', '尿路梗阻'],
      },
      {
        key: 'mri-enhanced',
        name: '增强MRI',
        defaultResult: '未见明显异常强化',
        presetResults: ['', '未见明显异常强化', '病灶强化', '环形强化', '脑膜强化'],
      },
      // 核医学/全身影像
      {
        key: 'pet-ct',
        name: '全身PET-CT',
        defaultResult: '未见明显异常代谢',
        presetResults: ['', '未见明显异常代谢', '全身多发高代谢灶', '局部代谢增高', '可疑恶性病灶'],
      },
      {
        key: 'bone-scan',
        name: '全身骨扫描（ECT）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '多发骨转移灶', '局部浓聚灶', '退行性改变'],
      },
      // DSA
      {
        key: 'coronary-angiography',
        name: '冠状动脉造影（DSA）',
        defaultResult: '未见明显狭窄',
        presetResults: ['', '未见明显狭窄', '单支病变', '多支病变', '左主干病变'],
      },
      {
        key: 'cerebral-angiography',
        name: '脑血管造影（DSA）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '动脉瘤', '脑血管畸形', '血管狭窄'],
      },
      {
        key: 'lower-limb-angiography',
        name: '下肢血管造影（DSA）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '动脉狭窄', '动脉闭塞', '侧支循环形成'],
      },
    ],
  },
  {
    key: 'ultrasound',
    name: '超声科',
    items: [
      // 腹部
      {
        key: 'abdominal-us',
        name: '腹部B超（肝/胆/胰/脾/双肾）',
        defaultResult: '肝胆胰脾双肾未见异常',
        presetResults: ['', '肝胆胰脾双肾未见异常', '脂肪肝（轻度）', '脂肪肝（中度）', '胆囊结石', '肝囊肿', '肾囊肿', '肾结石'],
      },
      {
        key: 'adrenal-us',
        name: '肾上腺B超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肾上腺结节', '肾上腺增粗'],
      },
      {
        key: 'ascites-us',
        name: '腹腔积液B超',
        defaultResult: '未见明显积液',
        presetResults: ['', '未见明显积液', '少量积液', '中量积液', '大量积液'],
      },
      // 泌尿系
      {
        key: 'urinary-us',
        name: '泌尿系B超（肾/输尿管/膀胱）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肾结石', '输尿管结石', '膀胱结石', '肾盂积水', '膀胱壁毛糙'],
      },
      {
        key: 'prostate-us',
        name: '前列腺B超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '前列腺增生（轻度）', '前列腺增生（中度）', '前列腺钙化灶', '前列腺结节'],
      },
      // 妇科/产科
      {
        key: 'gynecology-us',
        name: '妇科B超（子宫/附件）',
        defaultResult: '子宫附件未见异常',
        presetResults: ['', '子宫附件未见异常', '子宫肌瘤', '卵巢囊肿', '盆腔积液', '子宫内膜增厚'],
      },
      {
        key: 'transvaginal-us',
        name: '经阴道超声',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '子宫肌瘤', '卵巢囊肿', '子宫内膜息肉'],
      },
      {
        key: 'obstetrics-early',
        name: '早孕B超',
        defaultResult: '宫内早孕',
        presetResults: ['', '宫内早孕', '未见胎心搏动', '异位妊娠待排', '宫内早孕（活胎）'],
      },
      {
        key: 'obstetrics-mid',
        name: '中孕B超',
        defaultResult: '胎儿发育符合孕周',
        presetResults: ['', '胎儿发育符合孕周', '胎儿大小与孕周相符', '羊水正常', '胎盘位置正常'],
      },
      {
        key: 'obstetrics-late',
        name: '晚孕B超',
        defaultResult: '胎儿发育正常',
        presetResults: ['', '胎儿发育正常', '羊水偏少', '脐带绕颈一周', '胎位正常', '胎盘成熟度II级'],
      },
      {
        key: 'nt-scan',
        name: 'NT检查',
        defaultResult: 'NT值正常',
        presetResults: ['', 'NT值正常', 'NT值增厚', 'NT正常，鼻骨可见'],
      },
      {
        key: 'anomaly-scan',
        name: '大排畸（系统胎儿超声）',
        defaultResult: '未见明显结构异常',
        presetResults: ['', '未见明显结构异常', '胎儿发育未见明显畸形', '建议进一步检查'],
      },
      // 心血管
      {
        key: 'cardiac-echo',
        name: '心脏彩超（超声心动图）',
        defaultResult: '心内结构未见明显异常',
        presetResults: ['', '心内结构未见明显异常', '左室舒张功能减退', '二尖瓣轻度返流', '三尖瓣轻度返流', 'EF：65%', '室壁运动异常'],
      },
      {
        key: 'carotid-us',
        name: '颈动脉彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '颈动脉内膜增厚', '颈动脉斑块（单发）', '颈动脉狭窄', '双侧颈动脉粥样硬化'],
      },
      {
        key: 'vertebral-us',
        name: '椎动脉彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '椎动脉纤细', '椎动脉血流减慢', '椎动脉狭窄'],
      },
      {
        key: 'lower-limb-artery-us',
        name: '下肢动脉彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '动脉硬化斑块', '动脉狭窄', '动脉闭塞'],
      },
      {
        key: 'lower-limb-vein-us',
        name: '下肢静脉彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '静脉瓣功能不全', '深静脉血栓形成', '静脉曲张'],
      },
      {
        key: 'abdominal-aorta-us',
        name: '腹主动脉彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '腹主动脉硬化', '腹主动脉瘤'],
      },
      // 浅表器官
      {
        key: 'thyroid-us',
        name: '甲状腺彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '甲状腺结节（TI-RADS 3类）', '甲状腺结节（TI-RADS 4a类）', '甲状腺弥漫性病变', '甲状腺肿大'],
      },
      {
        key: 'breast-us',
        name: '乳腺彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '乳腺增生', '乳腺结节（BI-RADS 3类）', '乳腺结节（BI-RADS 4a类）', '乳腺囊肿'],
      },
      {
        key: 'scrotum-us',
        name: '阴囊彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '附睾囊肿', '精索静脉曲张', '睾丸鞘膜积液'],
      },
      {
        key: 'eye-us',
        name: '眼球彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '玻璃体混浊', '视网膜脱离待排'],
      },
      {
        key: 'lymph-node-us',
        name: '淋巴结彩超',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '反应性增生', '淋巴结肿大（结构正常）', '异常淋巴结'],
      },
      // 其他
      {
        key: 'pleural-effusion-us',
        name: '胸腔积液超声定位',
        defaultResult: '未见明显积液',
        presetResults: ['', '未见明显积液', '少量积液', '中量积液', '大量积液'],
      },
      {
        key: 'us-guided-biopsy',
        name: '超声引导下穿刺',
        defaultResult: '穿刺成功',
        presetResults: ['', '穿刺成功', '穿刺取材满意', '穿刺取材欠满意'],
      },
      {
        key: 'transrectal-us',
        name: '经直肠超声',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '前列腺增生', '前列腺结节', '精囊腺增大'],
      },
    ],
  },
  {
    key: 'function',
    name: '功能科',
    items: [
      // 心电
      {
        key: 'ecg',
        name: '常规心电图（ECG）',
        defaultResult: '窦性心律，正常范围',
        presetResults: ['', '窦性心律，正常范围', '窦性心动过速', '窦性心动过缓', '房性早搏', '室性早搏', 'ST-T改变', '房颤', '完全性右束支传导阻滞'],
      },
      {
        key: 'holter',
        name: '24小时动态心电图（Holter）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '偶发早搏', '频发早搏', '心肌缺血改变', '阵发性房颤'],
      },
      {
        key: 'treadmill-exercise',
        name: '运动平板试验',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性（ST段压低）', '可疑阳性', '阴性（运动量不足）'],
      },
      {
        key: 'abpm',
        name: '24小时动态血压监测（ABPM）',
        defaultResult: '正常范围',
        presetResults: ['', '正常范围', '白天血压偏高', '夜间血压偏高', '杓型曲线消失', '全天血压升高'],
      },
      // 肺功能
      {
        key: 'pulmonary-function',
        name: '肺功能检查',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度阻塞性通气功能障碍', '中度阻塞性通气功能障碍', '限制性通气功能障碍', '混合性通气功能障碍'],
      },
      {
        key: 'diffusion-capacity',
        name: '弥散功能',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度降低', '中度降低', '重度降低'],
      },
      {
        key: 'bronchodilator-test',
        name: '支气管舒张试验',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性', '弱阳性'],
      },
      // 神经电生理
      {
        key: 'eeg',
        name: '脑电图（EEG）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '未见明显痫样放电', '弥漫性慢波', '痫样放电', '轻度异常脑电图'],
      },
      {
        key: '24h-eeg',
        name: '24小时动态脑电图',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '可见痫样放电', '睡眠结构异常', '轻度异常'],
      },
      {
        key: 'vep',
        name: '视觉诱发电位（VEP）',
        defaultResult: '正常',
        presetResults: ['', '正常', 'P100潜伏期延长', '波幅降低'],
      },
      {
        key: 'baep',
        name: '脑干听觉诱发电位（BAEP）',
        defaultResult: '正常',
        presetResults: ['', '正常', '各波潜伏期延长', '波形分化不良'],
      },
      {
        key: 'sep',
        name: '体感诱发电位（SEP）',
        defaultResult: '正常',
        presetResults: ['', '正常', '潜伏期延长', '波幅降低'],
      },
      {
        key: 'emg',
        name: '肌电图+神经传导速度（EMG+NCV）',
        defaultResult: '正常',
        presetResults: ['', '正常', '神经源性损害', '肌源性损害', '周围神经病变'],
      },
      // TCD
      {
        key: 'tcd',
        name: '经颅多普勒（TCD）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '脑供血不足', '脑血管痉挛', '椎动脉血流减慢', '血流速度增快'],
      },
      // 胃肠动力
      {
        key: 'gastroscopy',
        name: '胃镜检查',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '慢性浅表性胃炎', '慢性萎缩性胃炎', '胃息肉', '胃溃疡', '十二指肠球部溃疡'],
      },
      {
        key: 'colonoscopy',
        name: '肠镜检查',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '慢性结肠炎', '结肠息肉', '溃疡性结肠炎', '结肠憩室'],
      },
      {
        key: '24h-ph-monitoring',
        name: '24小时食管pH监测',
        defaultResult: '正常',
        presetResults: ['', '正常', '病理性酸反流', '生理性反流'],
      },
      {
        key: 'gastric-emptying',
        name: '胃排空试验',
        defaultResult: '正常',
        presetResults: ['', '正常', '胃排空延迟', '胃排空加快'],
      },
      // 睡眠
      {
        key: 'psg',
        name: '多导睡眠监测（PSG）',
        defaultResult: '正常',
        presetResults: ['', '正常', '睡眠结构紊乱', 'REM睡眠减少', 'OSAHS（轻度）', 'OSAHS（中度）', 'OSAHS（重度）'],
      },
      // 近红外脑功能成像
      {
        key: 'fnirs',
        name: '近红外脑功能成像（fNIRS）',
        defaultResult: '正常',
        presetResults: ['', '正常', '前额叶激活减低', '不对称性激活'],
      },
      // 骨密度
      {
        key: 'bone-density',
        name: '骨密度检查',
        defaultResult: '正常',
        presetResults: ['', '正常', '骨量减少', '骨质疏松', '严重骨质疏松'],
      },
      // P300
      {
        key: 'p300',
        name: 'P300事件相关电位',
        defaultResult: '正常',
        presetResults: ['', '正常', 'P300潜伏期延长', 'P300波幅降低'],
      },
      {
        key: 'eye-movement',
        name: '眼动检查',
        defaultResult: '正常',
        presetResults: ['', '正常', '眼球运动障碍', '凝视障碍'],
      },
    ],
  },
  {
    key: 'endoscopy',
    name: '内镜科',
    items: [
      {
        key: 'gastroscopy-endoscopy',
        name: '胃镜（上消化道内镜）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '慢性浅表性胃炎', '慢性萎缩性胃炎', '胃息肉', '胃溃疡', '反流性食管炎'],
      },
      {
        key: 'painless-gastroscopy',
        name: '无痛胃镜',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '慢性浅表性胃炎', '胃息肉', '胃溃疡'],
      },
      {
        key: 'colonoscopy-endoscopy',
        name: '肠镜（结肠镜）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '慢性结肠炎', '结肠息肉', '溃疡性结肠炎', '结肠憩室'],
      },
      {
        key: 'painless-colonoscopy',
        name: '无痛肠镜',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '结肠息肉', '慢性结肠炎'],
      },
      {
        key: 'ercp',
        name: '十二指肠镜（ERCP）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '胆总管结石', '胆管狭窄', '乳头旁憩室'],
      },
      {
        key: 'bronchoscopy',
        name: '支气管镜',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '支气管黏膜炎症', '支气管内新生物', '支气管狭窄', '支气管扩张'],
      },
      {
        key: 'nasopharyngoscopy',
        name: '鼻咽镜',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '腺样体肥大', '鼻咽部黏膜充血', '鼻中隔偏曲'],
      },
      {
        key: 'laryngoscopy',
        name: '喉镜',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '声带小结', '声带息肉', '慢性喉炎', '声带麻痹'],
      },
      {
        key: 'cystoscopy',
        name: '膀胱镜',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '膀胱结石', '膀胱肿瘤', '膀胱小梁增生', '前列腺增生突入膀胱'],
      },
      {
        key: 'ureteroscopy',
        name: '输尿管镜',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '输尿管结石', '输尿管狭窄', '输尿管息肉'],
      },
      {
        key: 'arthroscopy',
        name: '关节镜检查',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '半月板损伤', '交叉韧带损伤', '滑膜增生'],
      },
      {
        key: 'laparoscopy-diagnostic',
        name: '腹腔镜检查',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '腹腔粘连', '子宫内膜异位症', '盆腔炎症'],
      },
    ],
  },
  {
    key: 'nuclear-medicine',
    name: '核医学科',
    items: [
      {
        key: 'bone-scan-nm',
        name: '全身骨扫描（ECT）',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '多发骨转移灶', '局部浓聚灶', '退行性改变'],
      },
      {
        key: 'thyroid-iodine-uptake',
        name: '甲状腺摄碘率测定',
        defaultResult: '正常',
        presetResults: ['', '正常', '升高（甲亢）', '降低（甲减/甲状腺炎）'],
      },
      {
        key: 'thyroid-ect',
        name: '甲状腺ECT',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '热结节', '温结节', '凉结节', '冷结节'],
      },
      {
        key: 'parathyroid-scintigraphy',
        name: '甲状旁腺显像',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '甲状旁腺腺瘤', '甲状旁腺增生'],
      },
      {
        key: 'myocardial-perfusion',
        name: '心肌灌注显像',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '心肌缺血', '心肌梗死灶', '可逆性缺血'],
      },
      {
        key: 'myocardial-metabolism',
        name: '心肌代谢显像',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '心肌存活', '心肌无存活'],
      },
      {
        key: 'renal-dynamic',
        name: '肾动态显像+GFR',
        defaultResult: '正常',
        presetResults: ['', '正常', '单侧肾功能受损', '双侧肾功能受损', 'GFR降低'],
      },
      {
        key: 'hepatobiliary-scan',
        name: '肝胆动态显像',
        defaultResult: '正常',
        presetResults: ['', '正常', '胆道梗阻', '急性胆囊炎', '胆管闭锁'],
      },
      {
        key: 'pulmonary-perfusion',
        name: '肺灌注/通气显像',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '肺栓塞', '灌注缺损', '通气/灌注不匹配'],
      },
      {
        key: 'brain-perfusion',
        name: '脑血流灌注显像',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '局部血流灌注减低', '局部血流灌注增高', '弥漫性血流减少'],
      },
      {
        key: 'pet-ct-nm',
        name: 'PET-CT',
        defaultResult: '未见明显异常代谢',
        presetResults: ['', '未见明显异常代谢', '全身多发高代谢灶', '局部代谢增高', '可疑恶性病灶'],
      },
      {
        key: 'pet-mri',
        name: 'PET-MRI',
        defaultResult: '未见明显异常代谢',
        presetResults: ['', '未见明显异常代谢', '局部代谢增高', '多发高代谢灶'],
      },
      {
        key: 'iodine-131-therapy',
        name: '碘131治疗',
        defaultResult: '治疗后改变',
        presetResults: ['', '治疗后改变', '甲状腺残留功能减低', '未见明显摄取'],
      },
    ],
  },
  {
    key: 'pathology',
    name: '病理科',
    items: [
      {
        key: 'routine-pathology',
        name: '常规病理检查',
        defaultResult: '未见明显异常',
        presetResults: ['', '未见明显异常', '良性病变', '交界性病变', '恶性肿瘤', '慢性炎症改变'],
      },
      {
        key: 'biopsy-pathology',
        name: '活检病理',
        defaultResult: '待回报',
        presetResults: ['', '待回报', '慢性炎症', '良性病变', '恶性肿瘤', '不典型增生'],
      },
      {
        key: 'tct',
        name: '液基薄层细胞学检查（TCT）',
        defaultResult: '未见上皮内病变',
        presetResults: ['', '未见上皮内病变', 'ASC-US', 'ASC-H', 'LSIL', 'HSIL', '鳞状细胞癌'],
      },
      {
        key: 'lct',
        name: 'LCT液基细胞学',
        defaultResult: '未见上皮内病变',
        presetResults: ['', '未见上皮内病变', 'ASC-US', 'LSIL', 'HSIL'],
      },
      {
        key: 'pleural-fluid-cytology',
        name: '胸水细胞学',
        defaultResult: '未见癌细胞',
        presetResults: ['', '未见癌细胞', '找到可疑癌细胞', '找到腺癌细胞', '间皮细胞增生'],
      },
      {
        key: 'ascitic-fluid-cytology',
        name: '腹水细胞学',
        defaultResult: '未见癌细胞',
        presetResults: ['', '未见癌细胞', '找到可疑癌细胞', '找到腺癌细胞'],
      },
      {
        key: 'sputum-cytology',
        name: '痰涂片细胞学',
        defaultResult: '未见癌细胞',
        presetResults: ['', '未见癌细胞', '找到可疑癌细胞', '找到鳞癌细胞', '找到腺癌细胞'],
      },
      {
        key: 'immunohistochemistry',
        name: '免疫组化',
        defaultResult: '待回报',
        presetResults: ['', '待回报', '阳性', '阴性', '部分阳性', '弥漫强阳性'],
      },
      {
        key: 'special-stain',
        name: '特殊染色',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '阳性', '弱阳性'],
      },
      {
        key: 'molecular-pathology',
        name: '分子病理/基因检测',
        defaultResult: '野生型',
        presetResults: ['', '野生型', 'EGFR突变阳性', 'ALK融合阳性', 'PD-L1阳性（TPS>50%）', 'KRAS突变阳性'],
      },
      {
        key: 'intraoperative-frozen',
        name: '术中冰冻病理',
        defaultResult: '良性',
        presetResults: ['', '良性', '恶性', '交界性', '待常规石蜡确诊'],
      },
    ],
  },
  {
    key: 'specialized-exam',
    name: '男科/妇科专项',
    items: [
      {
        key: 'semen-analysis',
        name: '精液常规',
        defaultResult: '正常',
        presetResults: ['', '正常', '少精子症', '弱精子症', '畸形精子症', '无精子症', '精液不液化'],
      },
      {
        key: 'leucorrhea-routine',
        name: '白带常规',
        defaultResult: '正常',
        presetResults: ['', '正常', '清洁度III度', '霉菌阳性', '滴虫阳性', '线索细胞阳性', '细菌性阴道病'],
      },
      {
        key: 'cervical-tct',
        name: '宫颈TCT',
        defaultResult: '未见上皮内病变',
        presetResults: ['', '未见上皮内病变', 'ASC-US', 'LSIL', 'HSIL'],
      },
      {
        key: 'hpv-test',
        name: 'HPV检测',
        defaultResult: '阴性',
        presetResults: ['', '阴性', '低危型阳性', '高危型阳性', 'HPV16阳性', 'HPV18阳性'],
      },
      {
        key: 'vaginal-microecology',
        name: '阴道微生态检测',
        defaultResult: '正常',
        presetResults: ['', '正常', '菌群失调', '乳酸杆菌减少', '需氧菌性阴道炎'],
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
        presetResults: ['', '未见明显异常', '轻度焦虑抑郁状态', '中度躯体化', '精神病性症状'],
      },
      {
        key: 'sds',
        name: 'SDS',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度抑郁', '中度抑郁', '重度抑郁'],
      },
      {
        key: 'sas',
        name: 'SAS',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度焦虑', '中度焦虑', '重度焦虑'],
      },
      {
        key: 'hamd',
        name: 'HAMD',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度抑郁', '中度抑郁', '重度抑郁'],
      },
      {
        key: 'hama',
        name: 'HAMA',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度焦虑', '中度焦虑', '重度焦虑'],
      },
      {
        key: 'bprs',
        name: 'BPRS',
        defaultResult: '正常',
        presetResults: ['', '正常', '轻度精神病性症状', '中度精神病性症状'],
      },
      {
        key: 'panss',
        name: 'PANSS',
        defaultResult: '阴性症状为主',
        presetResults: ['', '阴性症状为主', '阳性症状为主', '混合型', '总分：75分'],
      },
      {
        key: 'mmse',
        name: 'MMSE',
        defaultResult: '正常（28分）',
        presetResults: ['', '正常（28分）', '轻度认知障碍（22分）', '中度认知障碍（15分）', '重度认知障碍（8分）'],
      },
      {
        key: 'moca',
        name: 'MoCA',
        defaultResult: '正常（27分）',
        presetResults: ['', '正常（27分）', '轻度认知障碍（22分）', '中度认知障碍（16分）'],
      },
      {
        key: 'wais',
        name: '韦氏智力测验',
        defaultResult: '智商：105（平常）',
        presetResults: ['', '智商：105（平常）', '智商：90（平常）', '智商：120（超常）', '智商：75（边界）'],
      },
      {
        key: 'mmpi',
        name: 'MMPI',
        defaultResult: '无明显异常人格',
        presetResults: ['', '无明显异常人格', '疑病量表升高', '抑郁量表升高', '偏执量表升高'],
      },
      {
        key: 'rorschach',
        name: '罗夏墨迹测验',
        defaultResult: '正常人格组织',
        presetResults: ['', '正常人格组织', '思维障碍倾向', '情绪调节困难'],
      },
      {
        key: 'tat',
        name: 'TAT主题统觉测验',
        defaultResult: '正常',
        presetResults: ['', '正常', '成就动机强', '亲密关系障碍', '攻击性倾向'],
      },
    ],
  },
];

export function getTotalAuxExamCount(): number {
  return AUXILIARY_EXAM_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
}
