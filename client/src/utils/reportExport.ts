import type { GetAssessmentResponse } from '@shared/api.interface';
import { getScaleAssessor, type ScaleConfig, type ScaleFactor } from '@client/src/data/scales';
import { calculateScore, findLevel, isAnswerSetComplete } from '@client/src/utils/scoring';
import type { ScoringResult } from '@client/src/utils/scoring';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { formatAge } from './format-age';
import { exportA4PagedImages } from './export-a4-image';
import { getDoctorSignature } from './doctor-signature';
import hospitalEmblem from '@client/src/assets/hospital/nailong-emblem.png?inline';
import { buildTypeResult, isTypeScale } from './scale-type-report';
import { getScaleReportTemplate } from './scale-report-template';
import { buildSingleDimensionRow } from './single-dimension-report';
import { getScaleClinicalNote } from '@client/src/data/scale-notes';

/**
 * 将节点内所有 img 的 src 预加载为 data URL
 * 避免 html-to-image 在 SVG foreignObject 中加载图片时抛出 ErrorEvent 导致 toPng 失败
 */
export async function preloadImagesToDataUrl(root: HTMLElement): Promise<void> {
  const imgs = root.querySelectorAll('img');
  const promises: Promise<void>[] = [];
  imgs.forEach((img: HTMLImageElement) => {
    if (!img.src || img.src.startsWith('data:')) return;
    promises.push(
      fetch(img.src)
        .then((res) => res.blob())
        .then((blob) => new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        }))
        .then((dataUrl: string) => {
          img.src = dataUrl;
          if (img.srcset) img.srcset = '';
        })
        .catch(() => {
          // 单图失败不阻塞整体导出
        })
    );
  });
  await Promise.all(promises);
}

/**
 * 生成报告编号：6位由 seed 派生的字母数字串 + 测评日期时间
 * 同一份记录在页面、打印、导出 Word 中必须保持一致，不能每次刷新都变化。
 * 格式示例：A3X9K2-20261020143025
 */
export function generateReportNo(
  seed?: string,
  dateInput?: string | number | Date,
): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const source = (seed || '').trim() || 'PSYCH-REPORT';
  // FNV-1a 简易哈希，保证同一 seed 得到同一编号
  let hash = 2166136261;
  for (let i = 0; i < source.length; i++) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let randomPart = '';
  let h = hash >>> 0;
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(h % chars.length);
    h = Math.floor(h / chars.length) + (i + 17);
  }
  let date = dateInput !== undefined ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) date = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  const timePart = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `${randomPart}-${timePart}`;
}

// 记录打印前被修改过的节点，避免恢复时全量扫描 body *（O(N) 很慢）
const printModifiedNodes = new Set<HTMLElement>();

/**
 * 打印前清理水印/签名的DOM处理（@beforeprint触发，比CSS更彻底）
 */
function cleanupDomForPrint(): void {
  try {
    printModifiedNodes.clear();
    const allEls = document.querySelectorAll('body *');
    for (let i = 0; i < allEls.length; i++) {
      const el = allEls[i] as HTMLElement;
      el.style.backgroundImage = 'none';
    }
    const wmSelectors = [
      '[class*="watermark"]', '[class*="Watermark"]', '[class*="WATERMARK"]',
      '[class*="badge"]', '[class*="Badge"]',
      '[class*="ai-generated"]', '[class*="aiGenerated"]',
      '[class*="AiGenerated"]', '[class*="AIGenerated"]',
      '[class*="doubao"]', '[class*="Doubao"]',
      '[data-watermark]', '[data-badge]', '[data-ai-badge]', '[data-doubao]',
      '[style*="position: fixed"]',
    ].join(',');
    const wmNodes: HTMLElement[] = [];
    const wmList = document.querySelectorAll(wmSelectors);
    for (let i = 0; i < wmList.length; i++) {
      wmNodes.push(wmList[i] as HTMLElement);
    }
    // 只遍历疑似水印容器，不再全量扫描 body *
    for (let i = 0; i < wmList.length; i++) {
      const container = wmList[i] as HTMLElement;
      const leafNodes = container.querySelectorAll('*');
      for (let j = 0; j < leafNodes.length; j++) {
        const tel = leafNodes[j] as HTMLElement;
        if (tel.children && tel.children.length > 0) continue;
        const txt = (tel.textContent || '').trim();
        if (!txt) continue;
        if (/豆包|AI生成|豆AI|doubao/i.test(txt)) {
          wmNodes.push(tel);
        }
      }
    }
    for (let i = 0; i < wmNodes.length; i++) {
      const w = wmNodes[i];
      (w as any)._printOrigDisplay = w.style.display;
      (w as any)._printOrigVisibility = w.style.visibility;
      (w as any)._printOrigOpacity = w.style.opacity;
      w.style.display = 'none';
      w.style.visibility = 'hidden';
      w.style.opacity = '0';
      printModifiedNodes.add(w);
    }
  } catch {
    // 清理失败不阻塞打印
  }
}

/**
 * 打印后恢复DOM
 */
function restoreDomAfterPrint(): void {
  try {
    printModifiedNodes.forEach((el) => {
      const node = el as any;
      if (node._printOrigDisplay !== undefined) {
        el.style.display = node._printOrigDisplay;
        delete node._printOrigDisplay;
      }
      if (node._printOrigVisibility !== undefined) {
        el.style.visibility = node._printOrigVisibility;
        delete node._printOrigVisibility;
      }
      if (node._printOrigOpacity !== undefined) {
        el.style.opacity = node._printOrigOpacity;
        delete node._printOrigOpacity;
      }
    });
    printModifiedNodes.clear();
  } catch {
    // 忽略恢复失败
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeprint', cleanupDomForPrint);
  window.addEventListener('afterprint', restoreDomAfterPrint);
}

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const formatDateShort = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

const getFileName = (scale: ScaleConfig, record: GetAssessmentResponse, ext: string): string => {
  const name = record.isAnonymous ? '匿名' : record.userName;
  const safeScaleName = scale.name.replace(/[（）()]/g, '').replace(/\s+/g, '');
  return `${safeScaleName}_${name}_${formatDateShort(record.createdAt)}.${ext}`;
};

const recalcFactorScores = (scale: ScaleConfig, record: GetAssessmentResponse): Record<string, number> => {
  if (scale.legacyRecord || !record.answers || record.answers.length === 0 || !isAnswerSetComplete(scale, record.answers)) return record.factorScores ?? {};
  try {
    return calculateScore(scale, record.answers, record.gender).factorScores ?? {};
  } catch {
    return record.factorScores ?? {};
  }
};

/**
 * 打印前用JS物理切片：克隆DOM →,&nbsp;测量高度 → 插入分页符
 * 支持两种容器：#report-content（单量表）和 .task-report-body（综合报告）\n */
function isSignatureBlock(el: HTMLElement): boolean {
    if (el.classList.contains('signature-block')) return true;
    if (el.querySelector('.signature-block')) return true;
    const text = el.textContent || '';
    const hasLeft = /心理咨询师[：:]|测试人（?医师|护士|知情者*）?[：:]|评定者（?知情者*）?[：:]/.test(text);
    const hasRight = /评定者[：:]|复核人（?医师|护士|知情者*）?[：:]|评定者（?知情者*）?[：:]/.test(text);
    return hasLeft && hasRight && el.children.length <= 6;
  }

  function processChildren(
    container: HTMLElement,
    startAccum: number,
    pageHeight: number,
    insertBreak: (el: Element) => void,
  ): number {
    const children = Array.from(container.children) as HTMLElement[];
    let accumulated = startAccum;

    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      const h = child.offsetHeight || 0;
      if (h === 0) continue;

      if (isSignatureBlock(child)) {
        if (accumulated + h > pageHeight) {
          insertBreak(child);
          accumulated = h;
        } else {
          accumulated += h;
        }
        continue;
      }

      if (h > pageHeight) {
        if (accumulated > 50) {
          insertBreak(child);
          accumulated = 0;
        }

        const tables = child.querySelectorAll(':scope > table, :scope > * > table');
        let sliced = false;
        tables.forEach((table) => {
          const tbody = table.querySelector('tbody');
          if (!tbody) return;
          const rows = Array.from(tbody.children) as HTMLTableRowElement[];
          if (rows.length < 5) return;

          let rowAccum = accumulated;
          for (let ri = 0; ri < rows.length; ri++) {
            const row = rows[ri];
            const rh = row.offsetHeight || 24;
            if (rowAccum + rh > pageHeight && rowAccum > 80) {
              row.style.pageBreakBefore = 'always';
              row.style.breakBefore = 'page';
              rowAccum = 0;
              sliced = true;
            }
            rowAccum += rh;
          }
          accumulated = rowAccum;
        });

        if (!sliced) {
          const overflow = h - (pageHeight - accumulated);
          const pagesSpanned = Math.ceil(overflow / pageHeight);
          accumulated = pageHeight - (overflow - pagesSpanned * pageHeight);
          accumulated = Math.max(0, Math.min(pageHeight, accumulated));
        }
      } else if (child.classList.contains('report-scale-card')) {
        const cardBody = child.querySelector(':scope > div:last-child') as HTMLElement | null;
        if (cardBody && cardBody.children.length > 1) {
          if (accumulated + (child.offsetHeight - cardBody.offsetHeight) > pageHeight) {
            insertBreak(child);
            accumulated = 0;
          }
          const headerH = child.offsetHeight - cardBody.offsetHeight;
          accumulated += headerH;
          accumulated = processChildren(cardBody, accumulated, pageHeight, insertBreak);
        } else {
          if (accumulated + h <= pageHeight) {
            accumulated += h;
          } else {
            insertBreak(child);
            accumulated = h;
          }
        }
      } else if (accumulated + h <= pageHeight) {
        accumulated += h;
      } else {
        insertBreak(child);
        accumulated = h;
      }
    }
    return accumulated;
  }

function jsPaginationPrint(): void {
  const PAGE_HEIGHT = 940;

  const sourceEl = document.querySelector<HTMLElement>('.task-report-body') ||
                   document.querySelector<HTMLElement>('#report-content');
  if (!sourceEl) {
    window.print();
    return;
  }

  sourceEl.querySelectorAll('.js-page-break').forEach((el) => el.remove());
  const markedRows = sourceEl.querySelectorAll('tr[style*="page-break-before"]');
  markedRows.forEach((row) => {
    (row as HTMLElement).style.pageBreakBefore = 'auto';
    (row as HTMLElement).style.breakBefore = 'auto';
  });

  const insertBreakBefore = (el: Element): void => {
    const pb = document.createElement('div');
    pb.className = 'js-page-break';
    pb.style.pageBreakBefore = 'always';
    pb.style.breakBefore = 'page';
    pb.style.height = '0';
    pb.style.lineHeight = '0';
    pb.style.fontSize = '0';
    pb.style.display = 'block';
    el.parentNode?.insertBefore(pb, el);
  };

  requestAnimationFrame(() => {
    try {
      processChildren(sourceEl, 0, PAGE_HEIGHT, insertBreakBefore);
    } catch (e) {
      logger.error('打印分页失败', e);
    }

    setTimeout(() => {
      window.print();
      setTimeout(() => {
        sourceEl.querySelectorAll('.js-page-break').forEach((el) => el.remove());
        const rows = sourceEl.querySelectorAll('tr[style*="page-break-before"]');
        rows.forEach((row) => {
          (row as HTMLElement).style.pageBreakBefore = 'auto';
          (row as HTMLElement).style.breakBefore = 'auto';
        });
      }, 300);
    }, 80);
  });
}

/**
 * 打印报告
 */
export function printReport(): void {
  jsPaginationPrint();
}

/**
 * 将克隆节点中的所有 canvas 替换为 dataURL 图片
 * 保证 html-to-image 能正确捕获 ECharts 等 canvas 渲染的图表
 */
function replaceCanvasWithImages(
  cloned: HTMLElement,
  sourceEl: HTMLElement,
): Array<Promise<void>> {
  const promises: Array<Promise<void>> = [];
  const cloneCanvases = cloned.querySelectorAll('canvas');
  const origCanvases = sourceEl.querySelectorAll('canvas');

  for (let i = 0; i < cloneCanvases.length; i++) {
    const cloneCvs = cloneCanvases[i] as HTMLCanvasElement;
    const origCvs = origCanvases[i] as HTMLCanvasElement | undefined;
    const parent = cloneCvs.parentNode;
    if (!parent) continue;

      try {
        const cloneWidth = cloneCvs.clientWidth || cloneCvs.offsetWidth || 0;
        const cloneHeight = cloneCvs.clientHeight || cloneCvs.offsetHeight || 0;

        let dataUrl: string | null = null;
        let naturalW = 0;
        let naturalH = 0;

        if (origCvs) {
          try {
            dataUrl = origCvs.toDataURL('image/png');
            naturalW = origCvs.width;
            naturalH = origCvs.height;
          } catch {
            dataUrl = null;
          }
        }

        if (!dataUrl || dataUrl === 'data:,' || naturalW === 0 || naturalH === 0) continue;

      const origCssW = origCvs?.clientWidth || origCvs?.offsetWidth || cloneWidth;
      const origCssH = origCvs?.clientHeight || origCvs?.offsetHeight || cloneHeight;

      const targetW = cloneWidth > 0 ? cloneWidth : origCssW;
      const targetH = cloneHeight > 0 ? cloneHeight : origCssH;

      if (targetW <= 0 || targetH <= 0) continue;

      const img = document.createElement('img');
      img.src = dataUrl;
      img.alt = '';
      img.style.width = `${targetW}px`;
      img.style.height = `${targetH}px`;
      img.style.display = 'block';
      img.style.maxWidth = 'none';
      img.style.maxHeight = 'none';
      img.style.verticalAlign = 'top';
      img.style.objectFit = 'fill';

      promises.push(
        new Promise<void>((resolve: () => void) => {
          if (img.complete) {
            resolve();
          } else {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }
        })
      );

      parent.replaceChild(img, cloneCvs);
    } catch {
      // 单张 canvas 转换失败不阻塞导出
    }
  }

  return promises;
}

/**
 * 导出综合任务报告图片（5量表综合报告）
 * 使用离屏克隆容器，完全不影响页面布局，无闪烁
 * 导出宽度固定 794px（A4 标准宽度），高度自适应
 * @param el 报告DOM元素引用
 * @param fileName 下载文件名
 * @param doctorName 医生姓名，用于签名位替换
 */
export async function exportTaskReportImage(
  el: HTMLElement,
  fileName: string,
  _doctorName = '',
): Promise<void> {
  const safeName = fileName.endsWith('.png') ? fileName.replace(/\.png$/, '') : fileName;
  await exportA4PagedImages(el, { fileName: safeName });
}

/**
 * 导出单量表报告图片（自动分页多图）
 * 内部调用统一的 A4 智能分页导出工具，在最近空白行处切页，不截断文字
 * @param scale 量表配置
 * @param record 测评记录数据
 * @param doctorName 医生姓名（兼容旧签名，未使用）
 */
export async function exportImage(
  scale: ScaleConfig,
  record: GetAssessmentResponse,
  _doctorName = '',
): Promise<void> {
  const element = document.getElementById('report-content');
  if (!element) {
    throw new Error('未找到报告内容元素，请刷新页面后重试');
  }
  const fileName = getFileName(scale, record, 'png').replace(/\.png$/, '');
  await exportA4PagedImages(element, { fileName });
}

/**
 * 检测浏览器支持的最大 canvas 高度（保守估算）
 * 桌面 Chrome/Firefox/Safari 约 16384px，iOS Safari 约 8192px
 * 超过此高度的 canvas 可能渲染失败或出现空白/截断
 */
function getMaxCanvasHeight(): number {
  // 常见值：桌面 Chrome/Firefox/Safari 约 16384，iOS Safari 约 8192
  // 保守估计：用 16384 作为默认上限
  const testCanvas = document.createElement('canvas');
  const ctx = testCanvas.getContext('2d');
  if (!ctx) return 16384;

  // 二分检测太耗时，直接按常见设备给一个保守值
  // 移动端（包括平板）按 8192 估算
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  return isMobile ? 8192 : 16384;
}

/**
 * 导出 Word 文档（复用打印 HTML，保证 Word 与打印一致）
 * 使用 exportNodeToDocx 将打印 DOM 转为 Word，
 * 表头、表格线、签名区、20mm 页边距均与打印预览一致。
 */
export async function exportWord(
  scale: ScaleConfig,
  record: GetAssessmentResponse,
  doctorName = '',
  printHtml = '',
): Promise<void> {
  const { exportNodeToDocx } = await import('./export-html-to-docx');

  // 构造导出根节点：用临时容器承载打印 HTML
  const container = document.createElement('div');
  container.innerHTML = printHtml || buildReportPrintHtml(scale, record, doctorName);

  // 优先取 .rpt-page 或 body 的第一元素；无则用 container 本身
  const root = container.querySelector('.rpt-page') as HTMLElement
    || container.querySelector('body > *') as HTMLElement
    || container;

  // 20mm 页边距（与打印 @page margin 一致）
  const margins20Mm = { top: 1134, right: 1134, bottom: 1134, left: 1134 };

  await exportNodeToDocx(root, {
    fileName: getFileName(scale, record, 'docx'),
    margins: margins20Mm,
  });
}

import { buildTypeRadarSvg } from './type-radar';
const getFactorSeverity = (
  name: string,
  score: number,
  factors: Record<string, ScaleFactor> | undefined,
  factorCutOff: number | undefined,
  optionCount: number | 'yesno' | 'item' | undefined,
): { level: string; color: string } => {
  const factor = factors?.[name];

  // 正向因子（社会支持、共情能力等）：分数越高越好，按高低水平描述，避免出现“重度”这类症状词
  if (factor?.positive) {
    const positiveMax = factor.maxScore && factor.maxScore > 0
      ? factor.maxScore
      : (factor.count ?? 1);
    const ratio = positiveMax > 0 ? score / positiveMax : 0;
    if (ratio < 0.45) return { level: '偏低', color: '#dc3545' };
    if (ratio < 0.7) return { level: '中等', color: '#f0a020' };
    return { level: '良好', color: '#28a745' };
  }

  const count = factor?.count ?? 1;
  const options = typeof optionCount === 'number' ? optionCount : 0;
  const maxScore = factor?.maxScore && factor.maxScore > 0
    ? factor.maxScore
    : count * Math.max(options - 1, 1);

  if (factorCutOff !== undefined && factorCutOff > 0) {
    if (score < factorCutOff) return { level: '正常', color: '#28a745' };
    if (score < factorCutOff * 1.5) return { level: '轻度', color: '#f0a020' };
    if (score < factorCutOff * 2) return { level: '中度', color: '#dd6b20' };
    return { level: '重度', color: '#dc3545' };
  }

  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio <= 0.25) return { level: '正常', color: '#28a745' };
  if (ratio <= 0.5) return { level: '轻度', color: '#f0a020' };
  if (ratio <= 0.75) return { level: '中度', color: '#dd6b20' };
  return { level: '重度', color: '#dc3545' };
};

const buildResultInterpretation = (
  scale: ScaleConfig,
  totalScore: number | string,
  resultLevel: string,
  factorScores: Record<string, number>,
  factorEntries: Array<[string, ScaleFactor | null]>,
  recordDiagnosis = '',
  missingSavedScore = false,
): string => {
  const parts: string[] = [];

  // 类型型量表：只讲人格类型与维度偏好，绝不出现「总分属于某严重程度」
  if (isTypeScale(scale)) {
    const typeRes = buildTypeResult(scale, factorScores);
    return typeRes.diagnosis;
  }

  if (missingSavedScore) {
    parts.push('该答卷未答完整，历史等级与诊断仅供参考。');
  } else if (scale.scoreRule.toStandard) {
    parts.push(
      `本次测评标准分为 ${Number.isInteger(totalScore) ? totalScore : Number(totalScore).toFixed(1)} 分。`,
    );
  } else {
    parts.push(`本次测评总分为 ${totalScore} 分。`);
  }

  if (scale.specialReport === 'epq') {
    const readT = (key: string): number | null => {
      const direct = factorScores[key];
      if (typeof direct === 'number') return direct;
      const matched = Object.entries(factorScores).find(([name]) => name.startsWith(key));
      return matched && typeof matched[1] === 'number' ? matched[1] : null;
    };
    const eT = readT('E');
    const nT = readT('N');
    if (eT !== null && nT !== null) {
      const temperament =
        eT > 50 && nT > 50
          ? '胆汁质（外向、不稳定）'
          : eT > 50
            ? '多血质（外向、稳定）'
            : nT > 50
              ? '抑郁质（内向、不稳定）'
              : '粘液质（内向、稳定）';
      parts.push(
        `根据 EPQ 艾森克人格问卷测评结果，您的气质类型为${temperament}（E=${eT.toFixed(1)}，N=${nT.toFixed(1)}）。`,
      );
    } else {
      parts.push('EPQ 为人格测验，结果按各维度分析解释，不评定严重程度等级。');
    }
  } else {
    if (resultLevel && resultLevel !== '未评定') {
      parts.push(`测评结果属于【${resultLevel}】水平。`);
    }

    const levels = scale.scoreRule.levels ?? [];
    const byName = levels.find((l) => l.level === resultLevel);
    const levelInfo =
      byName ||
      levels.find((l) => Number(totalScore) >= l.min && Number(totalScore) <= l.max) ||
      levels[0] ||
      null;
    const levelInfoMatchesLevel = byName?.level === resultLevel;

    const interpretation = levelInfoMatchesLevel
      ? levelInfo?.interpretation?.trim()
      : '';
    const diagnosis = levelInfoMatchesLevel
      ? levelInfo?.diagnosis?.trim()
      : (recordDiagnosis && recordDiagnosis !== '暂无诊断信息'
        ? recordDiagnosis
        : levelInfo?.diagnosis?.trim());
    if (interpretation) {
      parts.push(interpretation);
    } else if (diagnosis) {
      parts.push(diagnosis);
    } else {
      const lv = resultLevel || '未评定';
      if (lv.includes('阴性') || lv.includes('无') || lv.includes('正常') || lv.includes('良好')) {
        parts.push('整体心理状态较为平稳，未发现明显的症状表现，社会功能基本完好。');
      } else if (lv.includes('轻度') || lv.includes('可能') || lv.includes('中等')) {
        parts.push('存在一定程度的症状表现，对日常生活和情绪状态有轻度影响，但尚未严重损害社会功能。');
      } else if (lv.includes('中度')) {
        parts.push('症状表现较为明显，已经对日常功能和情绪状态造成中等程度的影响，需要引起重视。');
      } else if (lv.includes('重度') || lv.includes('严重') || lv.includes('极重') || lv.includes('阳性')) {
        parts.push('症状表现突出且严重，已对日常生活、工作学习和社会功能造成明显损害。');
      } else {
        parts.push('建议结合临床访谈和进一步评估以明确当前心理状态。');
      }
    }
  }

  // 各因子条目数可能不同，item 型量表按每因子条目均分比较
  const perItemMetric = scale.optionType === 'item';
  const topFactors = factorEntries
    .map(([name, factor]) => {
      const score = factorScores[name] ?? 0;
      const count = factor?.count && factor.count > 0 ? factor.count : 1;
      return {
        name,
        score,
        desc: factor?.desc ?? '',
        metric: perItemMetric ? score / count : score,
      };
    })
    .filter((f) => f.score > 0)
    .sort((a, b) => b.metric - a.metric)
    .slice(0, 2);

  if (topFactors.length >= 1) {
    const topNames = topFactors.map((f) => `「${f.name}」`).join('和');
    const desc = topFactors[0].desc.replace(/[。．.；;，,、\s]+$/u, '');
    // 与报告页同口径：各因子得分接近时不虚指“相对突出”
    const scoresGap =
      topFactors.length >= 2 ? topFactors[0].metric - topFactors[1].metric : Infinity;
    const tieThreshold = Math.max(0.5, topFactors[0].metric * 0.1);
    if (scoresGap <= tieThreshold) {
      parts.push('从各维度来看，各维度得分较为接近，未见某一维度明显突出。');
    } else if (desc) {
      parts.push(`从各维度来看，${topNames}维度得分相对突出，主要表现为${desc}。`);
    } else {
      parts.push(`从各维度来看，${topNames}维度得分相对较高，建议重点关注。`);
    }
  }

  return parts.join('');
};

/**
 * 从 scale + record 动态构建报告打印 HTML（与 ReportPage 的 buildPrintHtml 结构对齐）
 * 当调用方未传入 printHtml 时作为兜底。
 */
export function buildReportPrintHtml(
  scale: ScaleConfig,
  record: GetAssessmentResponse,
  doctorName: string,
  aiOverride?: { diagnosis?: string; suggestion?: string; interpretation?: string },
): string {
  const scaleLegacyRecord = Boolean(scale.legacyRecord);
  const answersComplete = isAnswerSetComplete(scale, record.answers || []);
  const legacyRecord = scaleLegacyRecord || !answersComplete;
  const incompleteAnswerWarning = !scaleLegacyRecord && !answersComplete;
  const factorScores = recalcFactorScores(scale, record);
  const factorEntries: Array<[string, ScaleFactor | null]> = legacyRecord
    ? Object.keys(factorScores).map((name) => [name, null])
    : scale.factors
      ? Object.entries(scale.factors)
      : [];
  const isScl90 = scale.specialReport === 'scl90';
  const isEpq = scale.specialReport === 'epq';
  const isSds = scale.key === 'sds';
  const isHama = scale.key === 'hama';
  const compactHeader = isSds || isHama;
  const forceAdviceBreak = scale.key === 'gad7';
  const keepDimensionTogether = ['scl90', 'sas', 'gad7', 'mdq', 'hrsd', 'hamd_24'].includes(scale.key);
  const userName = record.isAnonymous ? '匿名' : record.userName;
  const testDate = formatDate(record.createdAt);
  let recalculatedResult: ScoringResult | null = null;
  if (!legacyRecord) {
    try {
      recalculatedResult = calculateScore(scale, record.answers || [], record.gender);
    } catch {
      // 计分异常时回退库内旧值，避免打断导出
      recalculatedResult = null;
    }
  }
  const savedTotalScore: number | null =
    typeof record.totalScore === 'number' && !Number.isNaN(record.totalScore) ? record.totalScore : null;
  const savedRawScore: number | null =
    typeof record.rawScore === 'number' && !Number.isNaN(record.rawScore) ? record.rawScore : null;
  const missingSavedScore = incompleteAnswerWarning && savedTotalScore === null;
  const totalScore = legacyRecord
    ? savedTotalScore ?? 0
    : recalculatedResult?.totalScore ?? savedTotalScore ?? 0;
  const rawTotalScore =
    typeof recalculatedResult?.rawScore === 'number'
      ? recalculatedResult.rawScore
      : savedRawScore ?? totalScore;
  const displayTotalScore: number | string = missingSavedScore ? '-' : totalScore;
  const displayRawTotalScore: number | string = missingSavedScore ? '-' : rawTotalScore;
  const isStandardized = Boolean(scale.scoreRule.toStandard);
  const standardScore = isStandardized ? totalScore : rawTotalScore;
  const displayStandardScore: number | string = missingSavedScore ? '-' : standardScore;
  // Word 与页面报告统一使用重算后的等级/诊断，避免旧记录的 result_level 与当前计分口径不一致
  const resultLevel = recalculatedResult?.resultLevel || record.resultLevel || '-';
  const resultDiagnosis = (aiOverride?.diagnosis || '').trim() || recalculatedResult?.resultDiagnosis || record.resultDiagnosis || '';
  const resultSuggestion = (aiOverride?.suggestion || '').trim()
    || (isEpq
      ? (record.resultSuggestion || recalculatedResult?.resultSuggestion || '')
      : (recalculatedResult?.resultSuggestion || record.resultSuggestion || ''));
  const levelColor = resultLevel.includes('重度') || resultLevel.includes('阳性') || resultLevel.includes('严重')
    ? '#c53030'
    : resultLevel.includes('轻度') || resultLevel.includes('中度') || resultLevel.includes('临界')
    ? '#dd6b20'
    : '#38a169';
  const scoreLevels = scale.scoreRule.levels ?? [];
  const exportLevelIdx = scoreLevels.findIndex((lv) => lv.level === resultLevel);
  const exportClinicalNote = getScaleClinicalNote(
    scale.key,
    exportLevelIdx < 0 ? 0 : exportLevelIdx,
    scoreLevels.length,
  );
  const resultInterpretation = (aiOverride?.interpretation || '').trim()
    || `${exportClinicalNote?.about || ''}${buildResultInterpretation(
      scale,
      totalScore,
      resultLevel,
      factorScores,
      factorEntries,
      exportClinicalNote?.band || resultDiagnosis,
      missingSavedScore,
    )}`;
  const exportSuggestion = (() => {
    const note = exportClinicalNote?.advice?.trim() || '';
    const base = (resultSuggestion || '').trim();
    const generic = !base || base === '暂无建议' || base.includes('请结合各维度得分') || base.includes('请结合临床访谈');
    if (note && generic) return note;
    if (note && base && !base.includes(note)) return `${note}${base.endsWith('。') ? base : `${base}。`}`;
    return base || note;
  })();

  // EPQ 的因子表需要“原始分 + 标准分(T)”，通用 factorScores 对 EPQ 会给 0
  const epqRawScores: Record<string, number> = {};
  const epqTScores: Record<string, number> = {};
  if (isEpq) {
    const epqScoring = scale.scoring as unknown as
      | Record<string, { positive: number[]; reverse: number[] }>
      | undefined;
    if (epqScoring) {
      for (const key of ['P', 'E', 'N', 'L']) {
        const sf = epqScoring[key];
        if (!sf) continue;
        let raw = 0;
        for (const idx of sf.positive) if (Number(record.answers?.[idx]) === 1) raw += 1;
        for (const idx of sf.reverse) if (Number(record.answers?.[idx]) === 0) raw += 1;
        epqRawScores[key] = raw;
      }
    }
    const tScores = recalculatedResult?.factorScores ?? {};
    for (const key of ['P', 'E', 'N', 'L']) {
      const direct = tScores[key];
      const matched = Object.entries(tScores).find(([name]) => name.startsWith(key));
      const value = typeof direct === 'number' ? direct : matched?.[1];
      if (typeof value === 'number') epqTScores[key] = value;
    }
  }
  const getEpqLevel = (t: number, key: string): string => {
    if (t >= 61.5) {
      if (key === 'P') return '偏高';
      if (key === 'E') return '偏外向';
      if (key === 'N') return '情绪不稳定';
      if (key === 'L') return '掩饰性高';
    }
    if (t <= 38.5) {
      if (key === 'P') return '偏低';
      if (key === 'E') return '偏内向';
      if (key === 'N') return '情绪稳定';
      if (key === 'L') return '掩饰性低';
    }
    return '中间型';
  };
  const epqFactorEntries = isEpq
    ? [...factorEntries].sort(
        ([a], [b]) => ['P', 'E', 'N', 'L'].indexOf(a.trim().charAt(0)) - ['P', 'E', 'N', 'L'].indexOf(b.trim().charAt(0)),
      )
    : factorEntries;

  /* 单维度量表（没有 ≥2 个可计分维度）：补一行「量表总分」维度明细，
     与报告页保持一致，避免导出件里只剩总分没有维度。 */
  const singleDimRow = epqFactorEntries.length === 0
    ? buildSingleDimensionRow(scale, { __total__: rawTotalScore })
    : null;

  const sigHeight = 44;
  const sigHtmlFor = (raw: string) => {
    const name = (raw || '').trim() || '未签';
    if (name === '未签') return name;
    const url = getDoctorSignature(name);
    return `<img src="${url}" alt="签名" height="${sigHeight}" style="display:inline-block;height:${sigHeight}px;width:auto;max-height:${sigHeight}px;max-width:180px;object-fit:contain;vertical-align:middle;" />`;
  };
  // 双签：优先记录已保存的测试人/复核人，缺失回退传入医生名
  const testerSigHtml = sigHtmlFor(record.testerName || doctorName);
  const reviewerSigHtml = sigHtmlFor(record.reviewerName || doctorName);
  const assessor = scale.assessor ?? getScaleAssessor(scale.name);
  const signLabels: [string, string] =
    assessor === 'doctor'
      ? ['测试人（医师）', '复核人（医师）']
      : assessor === 'nurse'
        ? ['测试人（护士）', '复核人（护士）']
        : assessor === 'informant'
          ? ['评定者（知情者）', '评定者（知情者）']
          : ['心理咨询师', '评定者'];

  // 每个量表自己的报告模板：人格/类型量表讲「人格类型、维度倾向、占比」，不出严重程度
  const reportTpl = getScaleReportTemplate(scale);
  const typeReport = isTypeScale(scale) ? buildTypeResult(scale, factorScores) : null;
  const typeLevelMatch = /^([A-Z]{2,5})\s*[（(](.+?)[)）]/.exec(resultLevel || '');
  const typeCode = typeLevelMatch ? typeLevelMatch[1] : (typeReport ? resultLevel : '');
  const typeName = typeLevelMatch ? typeLevelMatch[2] : '';
  const typePreferenceText = (typeReport?.dimensions ?? [])
    .map((d) => d.preference)
    .filter(Boolean)
    .join('；');

  // 因子表格行
  const factorRows = epqFactorEntries.length > 0
    ? epqFactorEntries.map(([name, factor]: [string, ScaleFactor | null]) => {
        const epqKey = name.trim().charAt(0).toUpperCase();
        const raw = isEpq ? (epqRawScores[epqKey] ?? 0) : (factorScores[name] ?? 0);
        const count = factor?.count || 1;
        // SCL-90 等带 norm 的因子，recalcFactorScores 返回的已经是均分，
        // 不能再除一次题目数，否则 Word 会显示“60 / 0.42”，与页面“60 / 5.00”不一致。
        const avg =
          factor?.norm !== undefined ||
          scale.averageScore ||
          scale.scoreRule.factorCutOff !== undefined
            ? raw
            : count > 0
              ? raw / count
              : raw;
        const tScore = isEpq ? epqTScores[epqKey] : undefined;
        const severity = scale.key === 'mdq'
          ? {
              level: raw > 0 ? '阳性' : '阴性',
              color: raw > 0 ? '#dc3545' : '#28a745',
            }
          : isEpq && typeof tScore === 'number'
          ? {
              level: getEpqLevel(tScore, epqKey),
              color: getEpqLevel(tScore, epqKey) === '中间型' ? '#38a169' : '#dd6b20',
            }
          : scale.averageScore
            ? (() => {
                const level = findLevel(raw, scale.scoreRule.levels ?? []);
                return { level: level.level, color: level.color || '#333' };
              })()
            : getFactorSeverity(
                name,
                raw,
                scale.factors,
                scale.scoreRule.factorCutOff,
                scale.optionType,
              );
        const level = severity.level;
        const lvlColor = severity.color;
        if (reportTpl.isType) {
          const pref = typeReport?.dimensions.find((d) => d.name === name)?.preference || '—';
          const pct = count > 0 ? `${Math.round((raw / count) * 100)}%` : '—';
          return `<tr>
          <td style="border:1px solid #a0aec0;padding:2px 6px;text-align:center;">${name}</td>
          <td style="border:1px solid #a0aec0;padding:2px 6px;text-align:center;white-space:nowrap;">${Number.isInteger(raw) ? raw : raw.toFixed(1)}</td>
          <td style="border:1px solid #a0aec0;padding:2px 6px;text-align:center;white-space:nowrap;">${pct}</td>
          <td style="border:1px solid #a0aec0;padding:2px 6px;text-align:center;color:#2b6cb0;white-space:nowrap;">${pref}</td>
          <td style="border:1px solid #a0aec0;padding:2px 6px;text-align:left;font-size:12px;color:#555;">${factor?.desc || '-'}</td>
        </tr>`;
        }
        const scoreDisplay = isScl90
          ? `${Math.round(raw * count)} <span style="color:#888;font-size:12px;">/ ${avg.toFixed(2)}</span>`
          : Math.abs(avg - raw) > 0.005
            ? `${Number.isInteger(raw) ? raw : raw.toFixed(1)} <span style="color:#888;font-size:12px;">/ ${avg.toFixed(2)}</span>`
            : Number.isInteger(raw) ? String(raw) : avg.toFixed(2);
        if (isEpq) {
          return `<tr>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;">${name}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;white-space:nowrap;">${raw}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;white-space:nowrap;">${typeof tScore === 'number' ? tScore.toFixed(1) : '-'}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;color:${lvlColor};white-space:nowrap;">${level}</td>
        </tr>`;
        }
        return `<tr>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;">${name}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;white-space:nowrap;">${scoreDisplay}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;color:${lvlColor};white-space:nowrap;">${level}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:left;font-size:${isSds ? '10.5px' : '12px'};color:#555;">${factor?.desc || '-'}</td>
        </tr>`;
      }).join('')
    : singleDimRow
      ? `<tr>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;">${singleDimRow.name}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;white-space:nowrap;">${Number.isInteger(singleDimRow.raw) ? singleDimRow.raw : singleDimRow.raw.toFixed(1)}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:center;color:${singleDimRow.color};white-space:nowrap;">${singleDimRow.level}</td>
          <td style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};text-align:left;font-size:${isSds ? '10.5px' : '12px'};color:#555;">${singleDimRow.count > 0 ? `共 ${singleDimRow.count} 题，均分 ${singleDimRow.avg === null ? '-' : singleDimRow.avg.toFixed(2)}，定为「${singleDimRow.level}」` : '-'}</td>
        </tr>`
      : '';

  const nameWidthPt = 220;
  const cnNameChars: string[] = [];
  for (const ch of '奶龙国奶蛙市第一人民医院') cnNameChars.push(`<span>${ch}</span>`);
  const enNameChars: string[] = [];
  for (const ch of "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL") {
    enNameChars.push(`<span>${ch === ' ' ? '&nbsp;' : ch}</span>`);
  }

  const resultHeaderHtml = reportTpl.isType
    ? `<div><span style="font-weight:600;">${reportTpl.totalLabel}：</span><span style="font-weight:700;font-size:18px;color:#2b6cb0;">${typeCode || resultLevel}</span>${typeName ? `<span style="font-weight:600;margin-left:18px;">${reportTpl.standardLabel}：</span><span style="font-weight:700;">${typeName}</span>` : ''}</div>
       <div><span style="font-weight:600;">${reportTpl.levelLabel}：</span>${typePreferenceText || '—'}</div>`
    : `${isStandardized
        ? `<div><span style="font-weight:600;">总粗分：</span><span style="font-weight:700;font-size:18px;">${displayRawTotalScore}</span><span style="font-weight:600;margin-left:24px;">标准分：</span><span style="font-weight:700;font-size:18px;">${displayTotalScore}</span></div>`
        : `<div><span style="font-weight:600;">总粗分：</span><span style="font-weight:700;font-size:18px;">${displayRawTotalScore}</span><span style="font-weight:600;margin-left:24px;">标准分：</span><span style="font-weight:700;font-size:18px;">${displayStandardScore}</span></div>`}
       ${isEpq ? '' : `<div><span style="font-weight:600;">${reportTpl.levelLabel}：</span><span style="font-weight:700;color:${levelColor};">${resultLevel}</span></div>`}
       ${isEpq ? '' : `<div><span style="font-weight:600;">${reportTpl.diagnosisTitle}：</span>${resultDiagnosis}</div>`}`;

  const typeRadarDims = (() => {
    const dims = typeReport?.dimensions ?? [];
    const maxScore = Math.max(...dims.map((d) => d.score), 1);
    return dims.map((d) => ({ ...d, count: d.count > 0 ? d.count : maxScore }));
  })();
  const typeRadarSvg = reportTpl.isType ? buildTypeRadarSvg(typeRadarDims) : '';

  return `
<div class="rpt-page" style="font-family:'SimSun','宋体',serif;font-size:${isSds ? '12.5px' : '13.5px'};line-height:${isSds ? '1.5' : '1.65'};color:#1a202c;background:#fff;">
  <div style="text-align:right;font-size:13px;color:#4a5568;line-height:1.8;margin-bottom:6px;">
    <div>报告编号：${generateReportNo(record.id, record.createdAt)}</div>
  </div>

  <table border="0" align="center" style="border:none;border-collapse:collapse;margin:0 auto 6px auto;">
    <tr>
      <td style="border:none;padding:0;vertical-align:middle;"><img src="${hospitalEmblem}" alt="医院院徽" width="60" height="60" style="width:60px;height:60px;border-radius:50%;object-fit:cover;display:block;" /></td>
      <td style="border:none;padding:0 0 0 3px;vertical-align:middle;text-align:left;">
        <div style="display:inline-block;width:${nameWidthPt}pt;">
          <div style="display:flex;justify-content:space-between;width:${nameWidthPt}pt;font-family:'SimHei','黑体','STHeiti',sans-serif;font-size:20pt;font-weight:700;line-height:1.2;color:#000;white-space:nowrap;">${cnNameChars.join('')}</div>
          <div style="display:flex;justify-content:space-between;width:${nameWidthPt}pt;font-family:'Palatino','Palatino Linotype',Georgia,'Times New Roman',serif;font-style:italic;font-size:9pt;color:#4a5568;line-height:1.35;margin-top:3px;white-space:nowrap;">${enNameChars.join('')}</div>
        </div>
      </td>
    </tr>
  </table>

  <div style="text-align:center;font-family:'SimHei','黑体','STHeiti',sans-serif;font-size:16pt;font-weight:700;letter-spacing:0.4em;text-indent:0.4em;line-height:1.2;color:#000;margin:2mm 0 4px 0;">心理测评报告单</div>
  <div style="text-align:right;font-size:13px;color:#4a5568;line-height:1.8;">测评日期：${testDate}</div>

  <div style="text-align:center;font-size:24px;font-weight:700;margin:10px 0 ${compactHeader ? '18px' : '24px'};letter-spacing:4px;">${scale.name}</div>

  <table border="0" style="width:100%;border-collapse:collapse;font-size:13px;margin:0;">
    <tr>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">姓名</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${userName}</td>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">性别</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${record.gender || '-'}</td>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">年龄</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${formatAge(record.age, '-')}</td>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">文化程度</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${record.education || '-'}</td>
    </tr>
    <tr>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">婚姻状况</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${record.maritalStatus || '-'}</td>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">住院号</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${record.inpatientNo || '-'}</td>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">出院日期</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${record.dischargeDate ? formatDate(record.dischargeDate) : '-'}</td>
      <td style="width:10%;border:1px solid #cbd5e0;padding:4px 6px;background:#f7fafc;font-weight:600;text-align:center;">入院日期</td>
      <td style="width:15%;border:1px solid #cbd5e0;padding:4px 6px;text-align:center;">${record.admissionDate ? formatDate(record.admissionDate) : '-'}</td>
    </tr>
  </table>

  ${incompleteAnswerWarning ? `<div style="margin:8px 0;padding:10px 12px;border:1px solid #f6ad55;border-radius:8px;background:#fffaf0;color:#9c4221;font-size:13px;line-height:1.6;">该答卷存在未答题目，以下分数与等级按历史保存结果展示，不作为完整临床评定依据。</div>` : ''}

  <div style="margin-bottom:6px;margin-top:${compactHeader ? '12px' : '20px'};">
    <div style="font-size:15px;font-weight:700;color:#2b6cb0;margin-bottom:6px;padding-left:8px;border-left:4px solid #2b6cb0;">测验结果</div>
    <div style="padding:10px 14px;background:#f7fafc;border:1px solid #e2e8f0;border-radius:4px;font-size:14px;line-height:1.6;">
      ${resultHeaderHtml}
    </div>
  </div>

  <div style="margin-bottom:6px;">
    <div style="font-size:15px;font-weight:700;color:#2b6cb0;margin-bottom:6px;padding-left:8px;border-left:4px solid #2b6cb0;">结果解读</div>
    <div style="border-left:5px solid ${levelColor};background:#f7fafc;padding:8px 12px;font-size:${isSds ? '12.5px' : '13px'};line-height:${compactHeader ? '1.45' : '1.55'};color:#2d3748;">
      <p style="margin:0;text-indent:2em;">${resultInterpretation}</p>
    </div>
  </div>

  ${!isEpq && !reportTpl.isType && scoreLevels.length > 0 ? `
  <div style="margin-bottom:6px;">
    <div style="font-size:15px;font-weight:700;color:#2b6cb0;margin-bottom:6px;padding-left:8px;border-left:4px solid #2b6cb0;">得分梯度</div>
    <div style="font-size:14px;line-height:1.9;">
      <div><span style="font-weight:700;">总分 ${displayTotalScore} 分</span><span style="margin-left:12px;color:${levelColor};font-weight:700;">${resultLevel}</span></div>
      <div style="margin-top:6px;font-size:12px;color:#4a5568;">临床分界值参考：${scoreLevels.map((l) => `${l.level}（${l.min}-${l.max}分）`).join('；')}</div>
    </div>
  </div>` : ''}

  ${reportTpl.isType && typeReport ? `
  <div style="margin-bottom:6px;">
    <div style="font-size:15px;font-weight:700;color:#2b6cb0;margin-bottom:6px;padding-left:8px;border-left:4px solid #2b6cb0;">人格剖析图</div>
    <div style="text-align:center;margin:2px 0 6px;">${typeRadarSvg}</div>
    <div style="font-size:12px;color:#4a5568;text-align:center;margin-bottom:8px;">雷达图显示各维度在本量表上的偏好强度（占该维度题数的百分比），越靠外表示该维度偏好越明显。</div>
    <div style="font-size:15px;font-weight:700;color:#2b6cb0;margin-bottom:6px;padding-left:8px;border-left:4px solid #2b6cb0;">${reportTpl.factorSectionTitle}</div>
    <table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:12.5px;line-height:1.35;">
      <colgroup>
        <col style="width:26%" /><col style="width:13%" /><col style="width:11%" /><col style="width:18%" /><col style="width:32%" />
      </colgroup>
      <thead>
        <tr>
          <th style="border:1px solid #a0aec0;padding:4px 6px;background:#edf2f7;font-weight:600;text-align:center;">${reportTpl.factorNameLabel}</th>
          <th style="border:1px solid #a0aec0;padding:4px 6px;background:#edf2f7;font-weight:600;text-align:center;">${reportTpl.factorScoreLabel}</th>
          <th style="border:1px solid #a0aec0;padding:4px 6px;background:#edf2f7;font-weight:600;text-align:center;">${reportTpl.factorAvgLabel}</th>
          <th style="border:1px solid #a0aec0;padding:4px 6px;background:#edf2f7;font-weight:600;text-align:center;">${reportTpl.factorLevelLabel}</th>
          <th style="border:1px solid #a0aec0;padding:4px 6px;background:#edf2f7;font-weight:600;text-align:center;">说明</th>
        </tr>
      </thead>
      <tbody>${factorRows}</tbody>
    </table>
  </div>` : ''}

  ${(epqFactorEntries.length > 0 || singleDimRow) && !reportTpl.isType ? `
  ${keepDimensionTogether ? '<table border="0" style="width:100%;border:none;border-collapse:collapse;page-break-inside:avoid;"><tr><td style="border:none;padding:0;">' : ''}
  <div style="margin-bottom:6px;">
    <div style="font-size:15px;font-weight:700;color:#2b6cb0;margin-bottom:6px;padding-left:8px;border-left:4px solid #2b6cb0;">${reportTpl.factorSectionTitle}</div>
    <table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:${isEpq ? '13px' : isSds ? '11px' : '12px'};line-height:1.3;">
      <colgroup>
        <col style="width:${isEpq ? '24%' : '26%'}" />
        <col style="width:${isEpq ? '12%' : '11%'}" />
        <col style="width:${isEpq ? '15%' : '11%'}" />
        <col style="width:${isEpq ? '49%' : '52%'}" />
      </colgroup>
      <thead>
        <tr>
          <th width="${isEpq ? '24%' : '26%'}" style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};background:#edf2f7;font-weight:600;text-align:center;">因子名称</th>
          <th width="${isEpq ? '12%' : '11%'}" style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};background:#edf2f7;font-weight:600;text-align:center;white-space:nowrap;">${isEpq ? '原始分' : reportTpl.factorScoreLabel}</th>
          <th width="${isEpq ? '15%' : '11%'}" style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};background:#edf2f7;font-weight:600;text-align:center;white-space:nowrap;">${isEpq ? '标准分(T)' : reportTpl.factorLevelLabel}</th>
          <th width="${isEpq ? '49%' : '52%'}" style="border:1px solid #a0aec0;padding:${isEpq ? '4px 8px' : isSds ? '1px 4px' : '2px 6px'};background:#edf2f7;font-weight:600;text-align:center;">${isEpq ? '结果说明' : '说明'}</th>
        </tr>
      </thead>
      <tbody>${factorRows}</tbody>
    </table>
  </div>
  ${keepDimensionTogether ? '</td></tr></table>' : ''}` : ''}

  <table border="0" style="width:100%;border:none;border-collapse:collapse;page-break-inside:avoid;${forceAdviceBreak ? 'page-break-before:always;' : ''}"><tr><td style="border:none;padding:0;">
  <div style="margin-bottom:6px;">
    <div style="font-size:15px;font-weight:700;color:#2b6cb0;margin-bottom:6px;padding-left:8px;border-left:4px solid #2b6cb0;">专业建议</div>
    <div style="padding:${isSds ? '8px 12px' : '12px 16px'};background:#f0fff4;border:1px solid #c6f6d5;border-radius:4px;font-size:14px;line-height:1.8;text-indent:2em;color:#22543d;">${exportSuggestion}</div>
  </div>
  </td></tr></table>

  <table border="0" style="width:100%;border:none;border-collapse:collapse;page-break-inside:avoid;"><tr><td style="border:none;padding:0;">
  <table border="0" style="width:100%;margin-top:${isScl90 ? '0' : '2px'};font-size:${isScl90 ? '13px' : '14px'};line-height:${isScl90 ? '1.35' : '1.6'};border:none;border-collapse:collapse;">
    <tr>
      <td style="width:12%;border:none;padding:0;text-align:left;white-space:nowrap;vertical-align:bottom;">${signLabels[0]}：</td>
      <td style="width:22%;height:${sigHeight}px;border:none;border-bottom:1px solid #4a5568;padding:0 0 2px 0;text-align:left;vertical-align:bottom;">${testerSigHtml}</td>
      <td style="width:9%;border:none;padding:0 0 0 6px;text-align:left;white-space:nowrap;vertical-align:bottom;">${signLabels[1]}：</td>
      <td style="width:22%;height:${sigHeight}px;border:none;border-bottom:1px solid #4a5568;padding:0 0 2px 0;text-align:left;vertical-align:bottom;">${reviewerSigHtml}</td>
      <td style="width:35%;border:none;padding:0;text-align:right;white-space:nowrap;vertical-align:bottom;color:#4a5568;">日期：${testDate}</td>
    </tr>
  </table>

  ${scale.remark ? `
  <div style="margin-top:24px;padding-top:12px;border-top:1px dashed #cbd5e0;font-size:12px;color:#a0aec0;text-align:center;line-height:1.6;">${scale.remark}</div>` : ''}
  </td></tr></table>
</div>`;
}






