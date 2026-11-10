import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig, ScaleFactor } from '@client/src/data/scales';
import { calculateScore } from '@client/src/utils/scoring';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { formatAge } from './format-age';
import { exportA4PagedImages } from './export-a4-image';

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
 * 生成报告编号：6位随机字母数字串 + 年月日时分秒
 * 格式示例：A3X9K2-20261020143025
 */
export function generateReportNo(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const now = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  const timePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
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
  if (!record.answers || record.answers.length === 0) return record.factorScores ?? {};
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
    return /心理咨询师[：:]/.test(text) && /评定者[：:]/.test(text) && el.children.length <= 6;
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
 * 导出 Word 文档（动态加载 docx + file-saver）
 */
export async function exportWord(
  scale: ScaleConfig,
  record: GetAssessmentResponse,
  doctorName = '',
): Promise<void> {
  const factorScores = recalcFactorScores(scale, record);
  const docx = await loadDocx();
  const fileSaver = await loadFileSaver();

  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    AlignmentType,
    BorderStyle,
    HeadingLevel,
    VerticalAlign,
  } = docx;

  const isScl90 = scale.specialReport === 'scl90';
  const children: any[] = [];

  // 标题
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: scale.name,
          bold: true,
          size: 36,
          font: '宋体',
        }),
      ],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      border: {
        bottom: { color: '1a4d8c', space: 10, style: BorderStyle.SINGLE, size: 12 },
      },
      children: [
        new TextRun({
          text: '测 评 报 告',
          bold: true,
          size: 28,
          color: '1a4d8c',
          font: '宋体',
        }),
      ],
    })
  );

  // 基本信息
  children.push(
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({ text: '姓名：', bold: true, size: 24, font: '宋体' }),
        new TextRun({
          text: record.isAnonymous ? '匿名' : record.userName,
          size: 24,
          font: '宋体',
        }),
        new TextRun({ text: '    性别：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: record.gender || '-', size: 24, font: '宋体' }),
        new TextRun({ text: '    年龄：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: formatAge(record.age, '-'), size: 24, font: '宋体' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 400 },
      children: [
        new TextRun({ text: '测评日期：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: formatDate(record.createdAt), size: 24, font: '宋体' }),
      ],
    })
  );

  // 诊断提示
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
      children: [
        new TextRun({ text: '诊断结果', bold: true, size: 28, font: '宋体', color: '1a4d8c' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({ text: '总分：', bold: true, size: 24, font: '宋体' }),
        new TextRun({ text: String(record.totalScore), bold: true, size: 28, font: '宋体' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({ text: '结果等级：', bold: true, size: 24, font: '宋体' }),
        new TextRun({
          text: record.resultLevel,
          bold: true,
          size: 26,
          font: '宋体',
          color: 'c53030',
        }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 400 },
      children: [
        new TextRun({ text: '诊断说明：', size: 24, font: '宋体' }),
        new TextRun({ text: record.resultDiagnosis, size: 24, font: '宋体' }),
      ],
    })
  );

  // 维度分析
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
      children: [
        new TextRun({ text: '维度分析', bold: true, size: 28, font: '宋体', color: '1a4d8c' }),
      ],
    })
  );

  if (isScl90 && scale.factors) {
    const factorEntries = Object.entries(scale.factors);
    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '因子名称', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '因子分', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '均分', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '参考常模', true),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '结果解释', true),
      ],
    });
    const bodyRows = factorEntries.map(([name, factor]: [string, ScaleFactor]) => {
      const rawScore = factorScores[name] ?? 0;
      const count = factor.count || 1;
      const avgScore = rawScore / count;
      const isPositive = avgScore >= 2;
      return new TableRow({
        children: [
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, name),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, rawScore.toFixed(1)),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, avgScore.toFixed(2)),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, factor.normText || (factor.norm ?? '').toString()),
          makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
            isPositive ? '筛查阳性' : '正常范围',
            false,
            isPositive ? 'c53030' : '2f855a'
          ),
        ],
      });
    });
    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...bodyRows],
    });
    children.push(table);

    // SCL-90 统计指标
    const answers = record.answers;
    let positiveItems = 0;
    let positiveSymptomSum = 0;
    for (const score of answers) {
      if (score >= 1) {
        positiveItems += 1;
        positiveSymptomSum += score;
      }
    }
    const totalAvg = answers.length > 0 ? record.totalScore / answers.length : 0;
    const positiveAvg = positiveItems > 0 ? positiveSymptomSum / positiveItems : 0;

    children.push(
      new Paragraph({
        spacing: { before: 200, after: 100 },
        children: [
          new TextRun({ text: `总分：${record.totalScore}    `, size: 24, font: '宋体' }),
          new TextRun({ text: `总均分：${totalAvg.toFixed(2)}    `, size: 24, font: '宋体' }),
          new TextRun({ text: `阳性项目数：${positiveItems}    `, size: 24, font: '宋体' }),
          new TextRun({ text: `阳性症状均分：${positiveAvg.toFixed(2)}`, size: 24, font: '宋体' }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { after: 400 },
        children: [
          new TextRun({
            text: '注：因子分 ≥ 2 分提示可能存在该因子相关症状，筛查阳性。',
            size: 20,
            color: '718096',
            font: '宋体',
          }),
        ],
      })
    );
  } else if (scale.factors && Object.keys(scale.factors).length > 0) {
    const factorEntries = Object.entries(scale.factors);
    const hasAvg = factorEntries.some(([, f]) => f.count);
    const hasNorm = factorEntries.some(([, f]) => f.normText);

    const headerCells: any[] = [
      makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '因子名称', true),
      makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '原始分', true),
    ];
    if (hasAvg) headerCells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '均分', true));
    if (hasNorm) headerCells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '参考常模', true));
    headerCells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, '结果解释', true));

    const headerRow = new TableRow({ tableHeader: true, children: headerCells });

    const bodyRows = factorEntries.map(([name, factor]: [string, ScaleFactor]) => {
      const rawScore = factorScores[name] ?? 0;
      const avgScore = factor.count ? rawScore / factor.count : null;
      let interpretation = '正常范围';
      let color = '2f855a';
      if (factor.norm !== undefined) {
        const val = avgScore ?? rawScore;
        if (val > factor.norm * 1.5) {
          interpretation = '显著高于常模';
          color = 'c53030';
        } else if (val > factor.norm) {
          interpretation = '高于常模';
          color = 'dd6b20';
        } else {
          interpretation = '正常范围';
          color = '2f855a';
        }
      }
      const cells: any[] = [
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, name),
        makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign, String(rawScore)),
      ];
      if (hasAvg) {
        cells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
          avgScore !== null ? avgScore.toFixed(2) : '-'
        ));
      }
      if (hasNorm) {
        cells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
          factor.normText || '-'
        ));
      }
      cells.push(makeWordCell(TableCell, Paragraph, TextRun, AlignmentType, BorderStyle, VerticalAlign,
        factor.norm !== undefined ? interpretation : (factor.desc || '-'),
        false,
        color
      ));
      return new TableRow({ children: cells });
    });

    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...bodyRows],
    });
    children.push(table);
    children.push(new Paragraph({ spacing: { after: 400 }, children: [] }));
  }

  // 专业建议
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
      children: [
        new TextRun({ text: '专业建议', bold: true, size: 28, font: '宋体', color: '1a4d8c' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      spacing: { after: 400, line: 360 },
      children: [new TextRun({ text: record.resultSuggestion, size: 24, font: '宋体' })],
    })
  );

  // 可靠性评估
  if (record.reliability) {
    const rel = record.reliability;
    const relText = rel.level === 'high' ? '高' : rel.level === 'medium' ? '中' : '低';
    const avgTimeSec = (rel.avgTimePerQuestion / 1000).toFixed(1);
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
        children: [
          new TextRun({
            text: '作答可靠性评估',
            bold: true,
            size: 28,
            font: '宋体',
            color: '1a4d8c',
          }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({ text: '可靠性等级：', bold: true, size: 24, font: '宋体' }),
          new TextRun({ text: relText, bold: true, size: 24, font: '宋体', color: '2f855a' }),
          new TextRun({ text: '    平均答题时间：', bold: true, size: 24, font: '宋体' }),
          new TextRun({ text: `${avgTimeSec} 秒/题`, size: 24, font: '宋体' }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { after: 400, line: 360 },
        children: [new TextRun({ text: rel.details, size: 24, font: '宋体' })],
      })
    );
  }

  // 签名
  children.push(
    new Paragraph({
      spacing: { before: 600, after: 100 },
      alignment: AlignmentType.RIGHT,
      border: { top: { color: 'cccccc', space: 10, style: BorderStyle.SINGLE, size: 6 } },
      children: [
        new TextRun({ text: `心理咨询师：${doctorName || '乐可'}`, size: 24, font: '宋体' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({ text: `评定者：${doctorName || '乐可'}`, size: 24, font: '宋体' }),
      ],
    })
  );

  // 备注
  if (scale.remark) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 100 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: scale.remark,
            size: 20,
            color: '718096',
            font: '宋体',
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  fileSaver.saveAs(blob, getFileName(scale, record, 'docx'));
}

function makeWordCell(
  TableCell: any,
  Paragraph: any,
  TextRun: any,
  AlignmentType: any,
  BorderStyle: any,
  VerticalAlign: any,
  text: string,
  isHeader = false,
  color = '1a202c'
): any {
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text,
            bold: isHeader,
            color: isHeader ? 'ffffff' : color,
            size: isHeader ? 22 : 22,
            font: '宋体',
          }),
        ],
      }),
    ],
    shading: isHeader ? { fill: '1a4d8c' } : undefined,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
      left: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
      right: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
    },
  });
}

let docxCache: any = null;

async function loadDocx(): Promise<any> {
  if (docxCache) return docxCache;
  try {
    const mod = await import(/* @vite-ignore */ 'docx');
    docxCache = mod;
    return docxCache;
  } catch {
    throw new Error('docx 库未安装，无法导出 Word');
  }
}

let fileSaverCache: any = null;

async function loadFileSaver(): Promise<any> {
  if (fileSaverCache) return fileSaverCache;
  try {
    const mod = await import(/* @vite-ignore */ 'file-saver');
    fileSaverCache = mod;
    return fileSaverCache;
  } catch {
    // CDN fallback
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/file-saver@2.0.5/dist/FileSaver.min.js';
      script.onload = () => {
        fileSaverCache = { saveAs: (window as any).saveAs };
        resolve(fileSaverCache);
      };
      script.onerror = () => reject(new Error('file-saver 加载失败'));
      document.head.appendChild(script);
    });
  }
}
