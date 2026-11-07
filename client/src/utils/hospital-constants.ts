/**
 * 医院统一常量
 * 全院所有页面引用，禁止硬编码院名
 */

export const HOSPITAL_CN_NAME = '奶龙国第一人民医院';

export const HOSPITAL_EN_NAME = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

/**
 * 院徽直径 = 中文院名行高 × 院徽尺寸比
 * 行高 ≈ 字号 × 1.25
 * 即：emblemSize = cnFontSize × 1.25 × HOSPITAL_EMBLEM_SIZE_RATIO
 */
export const HOSPITAL_EMBLEM_SIZE_RATIO = 1.25;
