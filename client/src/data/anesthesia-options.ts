// 麻醉方式选项
// 按麻醉方式分类，用于手术申请时的麻醉方式选择

export interface AnesthesiaOption {
  category: string;
  name: string;
  code: string;
}

export const ANESTHESIA_OPTIONS: AnesthesiaOption[] = [
  // 全身麻醉
  { category: '全身麻醉', name: '气管插管全身麻醉', code: 'GA_ETT' },
  { category: '全身麻醉', name: '静脉全身麻醉', code: 'GA_IV' },
  { category: '全身麻醉', name: '吸入全身麻醉', code: 'GA_INH' },
  { category: '全身麻醉', name: '静吸复合麻醉', code: 'GA_COMBO' },

  // 椎管内麻醉
  { category: '椎管内麻醉', name: '蛛网膜下腔阻滞（腰麻）', code: 'RA_SPINAL' },
  { category: '椎管内麻醉', name: '硬膜外阻滞', code: 'RA_EPIDURAL' },
  { category: '椎管内麻醉', name: '腰硬联合阻滞', code: 'RA_CSEA' },
  { category: '椎管内麻醉', name: '骶管阻滞', code: 'RA_CAUDAL' },

  // 神经阻滞
  { category: '神经阻滞', name: '臂丛神经阻滞', code: 'NB_BRACHIAL' },
  { category: '神经阻滞', name: '颈丛神经阻滞', code: 'NB_CERVICAL' },
  { category: '神经阻滞', name: '坐骨神经阻滞', code: 'NB_SCIATIC' },
  { category: '神经阻滞', name: '股神经阻滞', code: 'NB_FEMORAL' },

  // 局部麻醉
  { category: '局部麻醉', name: '局部浸润麻醉', code: 'LA_INFILT' },
  { category: '局部麻醉', name: '表面麻醉', code: 'LA_TOPICAL' },
  { category: '局部麻醉', name: '区域阻滞麻醉', code: 'LA_FIELD' },

  // 镇静麻醉
  { category: '镇静麻醉', name: '静脉镇静麻醉', code: 'SED_IV' },
  { category: '镇静麻醉', name: '清醒镇静麻醉', code: 'SED_CONSCIOUS' },

  // 其他
  { category: '其他', name: '针刺麻醉', code: 'OTHER_ACU' },
  { category: '其他', name: '低温麻醉', code: 'OTHER_HYPOTHERMIA' },
];
