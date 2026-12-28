/**
 * 量表临床解读总表。
 *
 * 207 个量表一个不落，全部逐条手写：量表定位 + 低/中/高三个分数段的临床含义 + 处置建议。
 * 报告页、打印报告单、患者端 PDF 统一从这里取文本，避免各写一套。
 */
import { MOOD_NOTES } from './mood';
import { PERSONALITY_NOTES } from './personality';
import { COGNITIVE_NOTES } from './cognitive';
import { CHILDREN_NOTES } from './children';
import { STRESS_NOTES } from './stress';
import { SOCIAL_NOTES } from './social';
import { INTERPERSONAL_NOTES } from './interpersonal';
import { FAMILY_NOTES } from './family';
import { SEXUAL_NOTES } from './sexual';
import { ADDICTION_NOTES } from './addiction';
import { CAREER_NOTES } from './career';
import { SOMATIC_NOTES } from './somatic';
import { CORE_NOTES } from './core';
import type { ScaleNoteTuple } from './mood';

export type { ScaleNoteTuple };

export const SCALE_CLINICAL_NOTES: Record<string, ScaleNoteTuple> = {
  ...MOOD_NOTES,
  ...PERSONALITY_NOTES,
  ...COGNITIVE_NOTES,
  ...CHILDREN_NOTES,
  ...STRESS_NOTES,
  ...SOCIAL_NOTES,
  ...INTERPERSONAL_NOTES,
  ...FAMILY_NOTES,
  ...SEXUAL_NOTES,
  ...ADDICTION_NOTES,
  ...CAREER_NOTES,
  ...SOMATIC_NOTES,
  ...CORE_NOTES,
};

export interface ScaleClinicalNote {
  /** 量表定位：测什么、计分口径 */
  about: string;
  /** 当前档位对应的临床含义 */
  band: string;
  /** 处置建议 */
  advice: string;
}

/**
 * 取某量表的临床解读。
 * levelIndex / levelCount 用该量表在本次结果中的档位序号，换算成低/中/高三段，
 * 保证解读文字与报告上显示的分级是同源的，不会出现“等级轻度、解读重度”。
 */
export function getScaleClinicalNote(
  key: string,
  levelIndex = 0,
  levelCount = 0,
): ScaleClinicalNote | null {
  const tuple = SCALE_CLINICAL_NOTES[key];
  if (!tuple) return null;
  const [about, low, mid, high, advice] = tuple;
  let band = mid || low || high || '';
  if (levelCount <= 1) {
    band = low || mid || high || '';
  } else {
    const ratio = levelIndex <= 0 ? 0 : levelIndex / (levelCount - 1);
    if (ratio <= 0.34) band = low || mid || high || '';
    else if (ratio < 0.67) band = mid || low || high || '';
    else band = high || mid || low || '';
  }
  return { about, band, advice };
}

/** 该量表是否有手写解读 */
export function hasScaleClinicalNote(key: string): boolean {
  return Boolean(SCALE_CLINICAL_NOTES[key]);
}
