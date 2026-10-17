import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig, ScaleFactor } from '@client/src/data/scales';
import { calculateScore } from '@client/src/utils/scoring';
import { logger } from '@lark-apaas/client-toolkit/logger';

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
 * 打印报告
 */
export function printReport(): void {
  window.print();
}

/**
 * 导出综合任务报告图片（5量表综合报告）
 * 使用离屏克隆容器，完全不影响页面布局，无闪烁
 * @param el 报告DOM元素引用
 * @param fileName 下载文件名
 */
export async function exportTaskReportImage(
  el: HTMLElement,
  fileName: string,
): Promise<void> {
  let offscreenContainer: HTMLDivElement | null = null;
  try {
    // 等待字体加载
    if ('fonts' in document && typeof (document as any).fonts?.ready === 'object') {
      try {
        await (document as any).fonts.ready;
      } catch {
        // 忽略字体加载失败
      }
    }

    // 创建离屏容器：放在视口外，用户完全看不到
    offscreenContainer = document.createElement('div');
    offscreenContainer.style.position = 'absolute';
    offscreenContainer.style.left = '-9999px';
    offscreenContainer.style.top = '0';
    offscreenContainer.style.width = '794px';
    offscreenContainer.style.opacity = '0';
    offscreenContainer.style.pointerEvents = 'none';
    offscreenContainer.style.zIndex = '-1';
    offscreenContainer.style.overflow = 'visible';
    document.body.appendChild(offscreenContainer);

    // 深克隆报告内容到离屏容器
    const cloned = el.cloneNode(true) as HTMLElement;
    // 强制克隆元素为 A4 宽度，确保表格按 794px 宽度排版
    cloned.style.width = '794px';
    cloned.style.maxWidth = '794px';
    cloned.style.minWidth = '794px';
    cloned.style.margin = '0';
    cloned.style.padding = cloned.style.padding || '48px 56px';
    cloned.style.boxSizing = 'border-box';
    cloned.style.position = 'relative';
    cloned.style.left = 'auto';
    cloned.style.right = 'auto';
    cloned.style.transform = 'none';
    cloned.style.boxShadow = 'none';
    offscreenContainer.appendChild(cloned);

    // 预生成所有 canvas 的 dataURL，并在克隆 DOM 中替换为 img
    // 解决 html2canvas 无法可靠捕获 ECharts canvas 内容的问题
    const origCanvases = el.querySelectorAll('canvas');
    const cloneCanvases = cloned.querySelectorAll('canvas');
    for (let i = 0; i < origCanvases.length && i < cloneCanvases.length; i++) {
      const origCvs = origCanvases[i] as HTMLCanvasElement;
      const cloneCvs = cloneCanvases[i] as HTMLCanvasElement;
      try {
        const cssWidth = origCvs.clientWidth || origCvs.offsetWidth;
        const cssHeight = origCvs.clientHeight || origCvs.offsetHeight;
        if (cssWidth <= 0 || cssHeight <= 0) continue;

        let dataUrl: string | null = null;
        try {
          dataUrl = origCvs.toDataURL('image/png');
        } catch {
          dataUrl = null;
        }
        if (!dataUrl || dataUrl === 'data:,') continue;

        const img = document.createElement('img');
        img.src = dataUrl;
        img.style.width = `${cssWidth}px`;
        img.style.height = `${cssHeight}px`;
        img.style.display = 'block';
        img.style.position = 'relative';
        cloneCvs.parentNode?.replaceChild(img, cloneCvs);
      } catch {
        // 单张 canvas 转换失败不阻塞整个导出
      }
    }

    // 所有表格单元格强制水平+垂直居中，内联样式确保 html2canvas 能读到
    const allCells = cloned.querySelectorAll('th, td');
    for (let i = 0; i < allCells.length; i++) {
      const cell = allCells[i] as HTMLElement;
      cell.style.textAlign = 'center';
      cell.style.verticalAlign = 'middle';
    }

    // 等待一帧确保克隆 DOM 布局稳定
    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });

    const fullWidth = Math.ceil(cloned.offsetWidth || cloned.scrollWidth || 794);
    const fullHeight = Math.ceil(cloned.offsetHeight || cloned.scrollHeight || 1000);

    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(cloned, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: fullWidth + 200,
      windowHeight: fullHeight + 200,
      width: fullWidth,
      height: fullHeight,
      scrollX: 0,
      scrollY: 0,
    });

    const link = document.createElement('a');
    link.download = fileName;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err: unknown) {
    logger.error('综合报告导出图片失败', err);
    throw err;
  } finally {
    // 清理离屏容器
    if (offscreenContainer && offscreenContainer.parentNode) {
      offscreenContainer.parentNode.removeChild(offscreenContainer);
    }
  }
}

/**
 * 导出图片（使用 html2canvas）
 * 使用离屏克隆容器，完全不影响页面布局，无闪烁
 */
export async function exportImage(
  scale: ScaleConfig,
  record: GetAssessmentResponse
): Promise<void> {
  const element = document.getElementById('report-content');
  if (!element) {
    throw new Error('未找到报告内容元素，请刷新页面后重试');
  }

  let offscreenContainer: HTMLDivElement | null = null;

  try {
    // 等待字体加载完成，避免字体未就绪导致文字渲染异常
    if ('fonts' in document && typeof (document as any).fonts?.ready === 'object') {
      try {
        await (document as any).fonts.ready;
      } catch {
        // 字体 ready 失败不阻塞导出
      }
    }

    // 加载 html2canvas（仅 npm 包，不依赖 CDN）
    let html2canvas: any;
    try {
      html2canvas = await loadHtml2Canvas();
    } catch (loadErr: unknown) {
      const msg = loadErr instanceof Error ? loadErr.message : String(loadErr);
      throw new Error(`导出组件加载失败：${msg}`);
    }

    // 创建离屏容器：放在视口外，用户完全看不到
    offscreenContainer = document.createElement('div');
    offscreenContainer.style.position = 'absolute';
    offscreenContainer.style.left = '-9999px';
    offscreenContainer.style.top = '0';
    offscreenContainer.style.width = '794px';
    offscreenContainer.style.opacity = '0';
    offscreenContainer.style.pointerEvents = 'none';
    offscreenContainer.style.zIndex = '-1';
    offscreenContainer.style.overflow = 'visible';
    document.body.appendChild(offscreenContainer);

    // 深克隆报告内容到离屏容器
    const cloned = element.cloneNode(true) as HTMLElement;
    // 强制 A4 宽度，确保表格按 794px 宽度排版
    cloned.style.position = 'relative';
    cloned.style.width = '794px';
    cloned.style.height = 'auto';
    cloned.style.maxWidth = 'none';
    cloned.style.maxHeight = 'none';
    cloned.style.overflow = 'visible';
    cloned.style.transform = 'none';
    cloned.style.boxShadow = 'none';
    cloned.style.margin = '0';
    cloned.style.left = 'auto';
    cloned.style.right = 'auto';
    cloned.style.boxSizing = 'border-box';
    offscreenContainer.appendChild(cloned);

    // 隐藏克隆元素里的 print:hidden 元素（导出不需要按钮等）
    const printHidden = cloned.getElementsByClassName('print:hidden');
    for (let i = 0; i < printHidden.length; i++) {
      (printHidden[i] as HTMLElement).style.display = 'none';
    }

    // 预生成所有 canvas 的 dataURL，并在克隆 DOM 中替换为 img
    // 解决 html2canvas 无法可靠捕获 ECharts canvas 内容的问题
    const origCanvases = element.querySelectorAll('canvas');
    const cloneCanvases = cloned.querySelectorAll('canvas');
    const imgLoadPromises: Array<Promise<void>> = [];

    for (let i = 0; i < origCanvases.length && i < cloneCanvases.length; i++) {
      const origCvs = origCanvases[i] as HTMLCanvasElement;
      const cloneCvs = cloneCanvases[i] as HTMLCanvasElement;
      try {
        const cssWidth = origCvs.clientWidth || origCvs.offsetWidth;
        const cssHeight = origCvs.clientHeight || origCvs.offsetHeight;
        if (cssWidth <= 0 || cssHeight <= 0) continue;

        let dataUrl: string | null = null;
        try {
          dataUrl = origCvs.toDataURL('image/png');
        } catch {
          dataUrl = null;
        }

        if (!dataUrl || dataUrl === 'data:,') continue;

        const img = document.createElement('img');
        img.src = dataUrl;
        img.style.width = `${cssWidth}px`;
        img.style.height = `${cssHeight}px`;
        img.style.display = 'block';
        img.style.position = 'relative';
        img.style.objectFit = 'contain';
        img.style.verticalAlign = 'top';
        img.alt = '';
        img.crossOrigin = 'anonymous';

        imgLoadPromises.push(
          new Promise<void>((resolve: () => void) => {
            if (img.complete) {
              resolve();
            } else {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }
          })
        );

        const parent = cloneCvs.parentNode;
        if (parent) {
          parent.replaceChild(img, cloneCvs);
        }
      } catch {
        // 单张 canvas 转换失败不阻塞整个导出
      }
    }

    // 等待所有替换的 img 加载完成
    if (imgLoadPromises.length > 0) {
      try {
        await Promise.all(imgLoadPromises);
      } catch {
        // 忽略图片加载失败
      }
    }

    // 所有表格单元格强制水平+垂直居中，内联样式确保 html2canvas 能读到
    const allCells = cloned.querySelectorAll('th, td');
    for (let i = 0; i < allCells.length; i++) {
      const cell = allCells[i] as HTMLElement;
      cell.style.textAlign = 'center';
      cell.style.verticalAlign = 'middle';
    }

    // 等待多帧确保布局稳定 + ECharts 替换的图片渲染完成
    await new Promise<void>((resolve: () => void) => {
      let frameCount = 0;
      const tick = () => {
        frameCount += 1;
        if (frameCount >= 4) {
          setTimeout(resolve, 200);
        } else {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
    });

    // 测量完整尺寸
    const fullWidth = Math.ceil(cloned.offsetWidth || cloned.scrollWidth || 794);
    const fullHeight = Math.ceil(cloned.offsetHeight || cloned.scrollHeight || 1000);

    if (fullHeight <= 0 || fullWidth <= 0) {
      throw new Error('报告内容尺寸异常，无法导出图片');
    }

    // 检测浏览器 canvas 最大高度限制
    const maxCanvasHeight = getMaxCanvasHeight();
    const estimatedCanvasHeight = fullHeight * 2;
    if (estimatedCanvasHeight > maxCanvasHeight) {
      if (fullHeight * 1.5 > maxCanvasHeight) {
        throw new Error(
          `报告过长（约 ${fullHeight}px），超出浏览器图片导出限制。建议使用「打印」功能保存为 PDF。`
        );
      }
    }

    const exportScale = fullHeight > 8000 ? 1.5 : 2;
    const windowWidth = fullWidth + 200;
    const windowHeight = fullHeight + 200;

    let canvas: HTMLCanvasElement;
    try {
      canvas = await html2canvas(cloned, {
        scale: exportScale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth,
        windowHeight,
        width: fullWidth,
        height: fullHeight,
        scrollX: 0,
        scrollY: 0,
        letterRendering: false,
      });
    } catch (renderErr: unknown) {
      const msg = renderErr instanceof Error ? renderErr.message : String(renderErr);
      throw new Error(`图片生成失败：${msg}。请稍后重试或使用打印功能。`);
    }

    if (!canvas || canvas.width === 0 || canvas.height === 0) {
      throw new Error('图片生成失败，画布为空，请稍后重试');
    }

    // 下载 PNG
    const link = document.createElement('a');
    link.download = getFileName(scale, record, 'png');
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err: unknown) {
    // 重新抛出带中文提示的 Error，调用方用 toast 展示
    const msg = err instanceof Error ? err.message : '导出图片失败，请稍后重试';
    throw new Error(msg);
  } finally {
    // 清理离屏容器
    if (offscreenContainer && offscreenContainer.parentNode) {
      offscreenContainer.parentNode.removeChild(offscreenContainer);
    }
  }
}

/**
 * 检测浏览器支持的最大 canvas 高度
 * 一般桌面浏览器为 16384px，移动端可能为 8192px 或更低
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

let html2canvasCache: any = null;

/**
 * 加载 html2canvas：通过动态 import 从已安装的 npm 包加载
 * 不依赖 CDN，确保内网/离线环境可用
 */
async function loadHtml2Canvas(): Promise<any> {
  if (html2canvasCache) return html2canvasCache;

  try {
    const mod = await import('html2canvas');
    html2canvasCache = mod.default || mod;
    return html2canvasCache;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`html2canvas 加载失败：${msg}`);
  }
}

/**
 * 导出 Word 文档（动态加载 docx + file-saver）
 */
export async function exportWord(
  scale: ScaleConfig,
  record: GetAssessmentResponse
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
        new TextRun({ text: `${record.age || '-'}岁`, size: 24, font: '宋体' }),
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
        new TextRun({ text: '心理咨询师：乐可', size: 24, font: '宋体' }),
      ],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({ text: '评定者：乐可', size: 24, font: '宋体' }),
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
