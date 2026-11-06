// 常用药组模板
// 用于 OrderDialog multi 模式下一键套用一组药品
// 匹配方式：按 genericName 在 DRUG_SPEC_LIST 中查找（精确 > 包含 > 第一个）

export interface CommonDrugTemplate {
  genericName: string;   // 药品通用名，用于匹配 DRUG_SPEC_LIST
  doseAmount: string;    // 默认剂量数值
  doseUnit: string;      // 剂量单位
  frequency: string;     // 频次（对应 FREQUENCY_OPTIONS）
  usageRoute: string;    // 用法
  administrationRoute: string; // 给药途径
  courseDays?: string;   // 默认疗程天数
  timeSpec?: string;     // 时间说明
}

export interface CommonDrugGroup {
  id: string;
  name: string;
  description?: string;
  drugs: CommonDrugTemplate[];
}

export const COMMON_DRUG_GROUPS: CommonDrugGroup[] = [
  {
    id: 'antipsychotic-standard',
    name: '抗精神病药常规组',
    description: '利培酮 + 苯海索（对抗锥体外系反应）',
    drugs: [
      {
        genericName: '利培酮片',
        doseAmount: '1',
        doseUnit: 'mg',
        frequency: '每日2次(BID)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '不限',
      },
      {
        genericName: '苯海索片',
        doseAmount: '2',
        doseUnit: 'mg',
        frequency: '每日2次(BID)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '不限',
      },
    ],
  },
  {
    id: 'sedative-hypnotic',
    name: '镇静催眠组',
    description: '艾司唑仑 + 右佐匹克隆（入睡困难 + 睡眠维持）',
    drugs: [
      {
        genericName: '艾司唑仑片',
        doseAmount: '1',
        doseUnit: 'mg',
        frequency: '每晚1次(QN)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '睡前',
      },
      {
        genericName: '右佐匹克隆片',
        doseAmount: '3',
        doseUnit: 'mg',
        frequency: '每晚1次(QN)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '睡前',
      },
    ],
  },
  {
    id: 'antidepressant-standard',
    name: '抗抑郁常规组',
    description: '舍曲林 + 阿普唑仑（急性期催眠辅助）',
    drugs: [
      {
        genericName: '舍曲林片',
        doseAmount: '50',
        doseUnit: 'mg',
        frequency: '每日1次(QD)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '早餐后',
      },
      {
        genericName: '阿普唑仑片',
        doseAmount: '0.4',
        doseUnit: 'mg',
        frequency: '每晚1次(QN)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '睡前',
      },
    ],
  },
  {
    id: 'mood-stabilizer',
    name: '情感稳定剂组',
    description: '丙戊酸钠缓释 + 喹硫平（双相躁狂急性期）',
    drugs: [
      {
        genericName: '丙戊酸钠缓释片',
        doseAmount: '0.5',
        doseUnit: 'g',
        frequency: '每日2次(BID)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '不限',
      },
      {
        genericName: '喹硫平片',
        doseAmount: '100',
        doseUnit: 'mg',
        frequency: '每晚1次(QN)',
        usageRoute: '口服',
        administrationRoute: '口服',
        timeSpec: '睡前',
      },
    ],
  },
];

export default COMMON_DRUG_GROUPS;
