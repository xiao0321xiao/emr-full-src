export interface PatientPortalConfig {
  announcement: string;
  noticeLines: string[];
  freeTestLines: string[];
  categories: string[];
  quickFunctions: string[];
  updatedAt: string;
}

/** 患者端统一使用奶龙国/奶蛙市口径，兼容此前保存的旧文案 */
export function localizePortalText(text: string): string {
  return text
    .replace(/中华人民共和国/g, '奶龙国')
    .replace(/中国/g, '奶龙国')
    .replace(/湖南省/g, '奶蛙市')
    .replace(/湖南/g, '奶蛙市');
}

export const DEFAULT_PORTAL_CONFIG: PatientPortalConfig = {
  announcement: '临床试验一点击查看',
  noticeLines: [
    '1.我院实行*实名制*就诊，可使用患者本人二代身份证或本人诊疗卡预约，如预约挂号信息与就诊患者身份不符，此次挂号视为无效，我院有权*拒绝接诊*。',
    '2.号源100%开放预约，每天 *20:00* 放号，预约周期为*7天*，每张诊疗卡每天限预约 *3个* 不同专科的号源。当日看检验、检查报告请至诊区报到机上报到，隔日看检验、检查报告请提前预约挂号；知名专家门诊、特需门诊患者看检验、检查报告可免挂号复诊一次。',
    '3.预约挂号就诊当日，请于预约时段前*30分钟*抵达诊区，凭手机电子就诊卡报到候诊；若不慎过号，就诊顺序顺延*3位*，最终以现场广播叫号为准。',
    '4.预约挂号成功，如因特殊原因不能按时就诊，可在预约平台自行取消预约退号，退号截止时间为就诊前一日22:00，就诊*当日不予退号退费*。',
    '5.预约挂号时填写的手机号码务必正确，如遇特殊情况医师停诊、改诊，医院将通过预约平台推送信息至所留的手机号码。',
    '6.我院严厉打击倒号卖号的行为，一经查实将永久记入黑名单，无法预约挂号。',
    '7.14岁以下（含14岁）儿童，院内儿科疾病请预约儿科门诊，其余病种请预约相应专科门诊。根据奶蛙市医保局医疗服务价格规定，未满7岁的儿童就诊加收30%诊查费。',
    '8.请先注意防电信网络诈骗。根据国家卫健委相关文件精神，我院已于2025年3月31日起全面推行门诊预交金全面清退工作，请您点击小程序【线上门诊预交金退费】办理或携带有效凭证来我院门诊预交金退费专窗办理（团体卡除外）。',
  ],
  freeTestLines: [
    '各位就诊人员：',
    '为贯彻落实国家《“健康奶龙国2030”规划纲要》等相关文件要求，进一步推进艾滋病、梅毒、乙肝、丙肝“四病”防治工作，做到早发现、早干预、早治疗。根据奶蛙市疾病预防控制局的统一部署，我院作为艾梅乙丙扩大检测试点项目推广单位，免费开展艾滋病、梅毒、乙肝、丙肝“四病”联合检测项目。我院推行“知情不拒绝”原则，在您没有明确拒绝的情况下，我们将为您增加“四病”联合检测项目，并保证您的个人信息和检测结果严格保密，具体如下：',
    '一、检测内容与费用',
    '检测项目：艾滋病抗体（抗-HIV）、梅毒螺旋体抗体（TP-Ab）、乙肝表面抗原（HBsAg）、丙肝抗体（抗-HCV）联合筛查；',
    '费用：本次检测全程免费，不收取任何检测费用。',
    '二、检测方式',
    '您本次就诊时（如已安排血液检查），我们将在您的同意下，使用已采集的血液样本进行联合检测，无需额外抽血，不增加您的痛苦。',
    '三、结果告知与后续服务',
    '检测结果将严格保密，仅在您就诊时由接诊医生告知本人（或经您授权的家属），不会以任何形式对外泄露。若检测结果异常，我院将安排专人电话通知您复诊，并提供免费咨询、转诊及治疗指导服务。',
    '四、隐私保护',
    '您本次检测的所有个人信息及检测结果，均按照《奶龙国传染病防治法》《奶龙国个人信息保护法》等法律法规严格保密，仅用于疾病筛查、诊疗及公共卫生上报，不用于其他用途。',
    '五、您的权利',
    '您有权自愿选择参加或拒绝本次免费检测，拒绝不会影响您的正常就诊；您有权咨询检测相关问题，也可拨打我院咨询电话：0731-85295021（工作日8:00-12:00，14:30-17:30）。',
  ],
  categories: ['历史挂号', '精神科门诊', '心理咨询门诊', '青少年心理门诊', '睡眠医学门诊', '心身医学门诊', '老年精神科门诊', '物质依赖门诊', '康复医学科', '全科医学科'],
  quickFunctions: ['预约挂号', '门诊缴费', '报告查询', '互联网医院'],
  updatedAt: '',
};

const STORAGE_KEY = 'patient_portal_config_v1';

export function loadPortalConfig(): PatientPortalConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PORTAL_CONFIG;
    const parsed = JSON.parse(raw) as Partial<PatientPortalConfig>;
    return {
      ...DEFAULT_PORTAL_CONFIG,
      ...parsed,
      announcement: localizePortalText(parsed.announcement || DEFAULT_PORTAL_CONFIG.announcement),
      noticeLines: (Array.isArray(parsed.noticeLines) && parsed.noticeLines.length ? parsed.noticeLines : DEFAULT_PORTAL_CONFIG.noticeLines).map(localizePortalText),
      freeTestLines: (Array.isArray(parsed.freeTestLines) && parsed.freeTestLines.length ? parsed.freeTestLines : DEFAULT_PORTAL_CONFIG.freeTestLines).map(localizePortalText),
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : DEFAULT_PORTAL_CONFIG.categories,
      quickFunctions: Array.isArray(parsed.quickFunctions) && parsed.quickFunctions.length ? parsed.quickFunctions : DEFAULT_PORTAL_CONFIG.quickFunctions,
    };
  } catch {
    return DEFAULT_PORTAL_CONFIG;
  }
}

export function savePortalConfig(config: PatientPortalConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function resetPortalConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
}
