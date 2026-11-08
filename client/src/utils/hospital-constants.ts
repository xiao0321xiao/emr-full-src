/**
 * 医院统一常量
 * 全院所有页面引用，禁止硬编码院名
 */

export const HOSPITAL_CN_NAME = '奶龙国第一人民医院';

export const HOSPITAL_EN_NAME = 'NAILONGGUO FIRST PEOPLE\'S HOSPITAL';

// ===== 页眉字号常量（DocHeader 等组件统一引用） =====

/** 页眉中文院名字号（px） */
export const HEADER_CN_FONT_SIZE = 36;

/** 页眉英文院名字号（px） */
export const HEADER_EN_FONT_SIZE = 12;

/** 页眉主标题中文本字号（px） */
export const HEADER_TITLE_FONT_SIZE = 26;

/** 页眉主标题英文本字号（px） */
export const HEADER_TITLE_EN_FONT_SIZE = 11;

/**
 * 院徽尺寸与中文院名字号的比例（emblemSize = round(cnFontSize * EMBLEM_SIZE_RATIO)）
 * 中文行高 ≈ 字号 × 1.25；院徽直径 ≈ 行高 × HOSPITAL_EMBLEM_SIZE_RATIO(1.024) ≈ 字号 × 1.28
 */
export const EMBLEM_SIZE_RATIO = 1.28;

/**
 * 院徽直径 = 中文院名行高 × 院徽尺寸比
 * 行高 ≈ 字号 × 1.25
 * 即：emblemSize = cnFontSize × 1.25 × HOSPITAL_EMBLEM_SIZE_RATIO
 */
export const HOSPITAL_EMBLEM_SIZE_RATIO = 1.25;

/** 页眉英文院名字距上限（em 单位），等宽算法中 letter-spacing 的最大值 */
export const HEADER_EN_MAX_LETTER_SPACING_EM = 0.2;

/** 页眉中文院名字间距 */
export const HEADER_CN_LETTER_SPACING = '0.35em';
