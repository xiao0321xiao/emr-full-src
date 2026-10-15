import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig, ScaleFactor } from '@client/src/data/scales';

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

/**
 * 打印报告
 */
export function printReport(): void {
  window.print();
}

/**
 * 导出图片（使用 html2canvas，动态加载 + CDN 兜底）
 * 确保长报告完整截图，无截断、无空白、无黑块
 */
export async function exportImage(
  scale: ScaleConfig,
  record: GetAssessmentResponse
): Promise<void> {
  const element = document.getElementById('report-content');
  if (!element) {
    throw new Error('未找到报告内容元素，请刷新页面后重试');
  }

  // 保存当前滚动位置，导出完成后恢复
  const savedScrollX = window.scrollX;
  const savedScrollY = window.scrollY;

  // 克隆元素用的占位容器，导出完成后移除
  let cloneWrapper: HTMLDivElement | null = null;

  try {
    // 先将页面滚动到顶部，避免视口偏移导致截图截断
    window.scrollTo(0, 0);

    // 确保元素内部也滚到顶部
    element.scrollTop = 0;

    // 等待两帧 + 短暂延迟，确保页面重排完成、字体图片等资源已渲染
    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTimeout(resolve, 100);
        });
      });
    });

    // 加载 html2canvas（仅 npm 包，不依赖 CDN）
    let html2canvas: any;
    try {
      html2canvas = await loadHtml2Canvas();
    } catch (loadErr: unknown) {
      const msg = loadErr instanceof Error ? loadErr.message : String(loadErr);
      throw new Error(`导出组件加载失败：${msg}`);
    }

    // 读取元素完整尺寸（导出前读取，避免布局偏移）
    const rect = element.getBoundingClientRect();
    const fullWidth = Math.ceil(Math.max(element.scrollWidth, rect.width));
    const fullHeight = Math.ceil(Math.max(element.scrollHeight, rect.height));

    if (fullHeight <= 0 || fullWidth <= 0) {
      throw new Error('报告内容尺寸异常，无法导出图片');
    }

    if (fullHeight > 20000) {
      throw new Error(`报告内容过长（${fullHeight}px），超出图片导出限制`);
    }

    let canvas: HTMLCanvasElement;
    try {
      canvas = await html2canvas(element, {
        // 2 倍清晰度，兼顾文件大小和清晰度
        scale: 2,
        // 允许跨域图片
        useCORS: true,
        allowTaint: false,
        // 强制白色背景，避免透明区域变成黑块
        backgroundColor: '#ffffff',
        // 关闭日志
        logging: false,
        // 用元素完整尺寸确保长报告不截断
        windowWidth: fullWidth,
        windowHeight: fullHeight,
        // 画布尺寸与元素实际尺寸一致
        width: fullWidth,
        height: fullHeight,
        // 从元素左上角开始渲染，不考虑滚动偏移（已先 scrollTo 到顶）
        scrollX: 0,
        scrollY: 0,
        // 保证文字渲染清晰
        letterRendering: false,
        // onclone：在克隆节点上做导出前的最后调整
        onclone: (_doc: Document, clonedEl: HTMLElement) => {
          // 强制克隆元素使用完整高度、完整宽度，避免被父容器裁剪
          clonedEl.style.position = 'relative';
          clonedEl.style.top = '0';
          clonedEl.style.left = '0';
          clonedEl.style.width = `${fullWidth}px`;
          clonedEl.style.height = 'auto';
          clonedEl.style.minHeight = `${fullHeight}px`;
          clonedEl.style.maxHeight = 'none';
          clonedEl.style.overflow = 'visible';
          clonedEl.style.transform = 'none';
          clonedEl.style.boxShadow = 'none';
          clonedEl.style.margin = '0';
          // 隐藏打印时应该隐藏的元素
          const printHidden = clonedEl.querySelectorAll('.print\\:hidden');
          printHidden.forEach((el: Element) => {
            (el as HTMLElement).style.display = 'none';
          });
        },
      });
    } catch (renderErr: unknown) {
      const msg = renderErr instanceof Error ? renderErr.message : String(renderErr);
      throw new Error(`图片生成失败：${msg}。请稍后重试。`);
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
    // 重新抛出，调用方（页面）用 toast 展示
    const msg = err instanceof Error ? err.message : '导出图片失败';
    throw new Error(msg);
  } finally {
    // 清理克隆容器
    if (cloneWrapper && cloneWrapper.parentNode) {
      cloneWrapper.parentNode.removeChild(cloneWrapper);
    }
    // 无论成功失败，都恢复滚动位置
    window.scrollTo(savedScrollX, savedScrollY);
  }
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
      const rawScore = record.factorScores[name] ?? 0;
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
      const rawScore = record.factorScores[name] ?? 0;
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
    // @ts-ignore - 可能未安装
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
    // @ts-ignore - 可能未安装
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
