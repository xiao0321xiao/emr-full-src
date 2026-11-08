import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  VerticalAlign,
} from 'docx';

let fileSaverCache: { saveAs: (blob: Blob, filename: string) => void } | null = null;

async function loadFileSaver(): Promise<{ saveAs: (blob: Blob, filename: string) => void }> {
  if (fileSaverCache) return fileSaverCache;
  try {
    const mod = await import(/* @vite-ignore */ 'file-saver');
    fileSaverCache = mod as { saveAs: (blob: Blob, filename: string) => void };
    return fileSaverCache;
  } catch {
    // CDN fallback
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/file-saver@2.0.5/dist/FileSaver.min.js';
      script.onload = () => {
        const win = window as { saveAs?: (blob: Blob, filename: string) => void };
        if (!win.saveAs) {
          reject(new Error('file-saver 加载失败'));
          return;
        }
        fileSaverCache = { saveAs: win.saveAs };
        resolve(fileSaverCache);
      };
      script.onerror = () => reject(new Error('file-saver 加载失败'));
      document.head.appendChild(script);
    });
  }
}

// ===== HTML 解析 → DOCX 子元素 =====

/**
 * 从 DOM 元素中提取文本内容，按段落生成 Paragraph 数组。
 * 简化版本：支持 h1-h3 标题、p 段落、br 换行、b/strong 粗体、i/em 斜体、
 * 以及 table 表格。其余元素递归展开为文本。
 */
function convertNodeToDocxChildren(node: Node): (Paragraph | Table)[] {
  const result: (Paragraph | Table)[] = [];
  walkNode(node, result);
  return result;
}

function walkNode(node: Node, result: (Paragraph | Table)[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent ?? '').replace(/\s+/g, ' ');
    if (!text) return;
    result.push(
      new Paragraph({
        children: [new TextRun({ text, font: '宋体', size: 24 })],
      }),
    );
    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  // 标题
  if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
    const text = (el.textContent ?? '').trim();
    if (!text) return;
    const headingMap = {
      h1: HeadingLevel.HEADING_1,
      h2: HeadingLevel.HEADING_2,
      h3: HeadingLevel.HEADING_3,
    } as const;
    result.push(
      new Paragraph({
        heading: headingMap[tag],
        spacing: { before: 200, after: 100 },
        children: [
          new TextRun({
            text,
            bold: true,
            font: '宋体',
            size: tag === 'h1' ? 36 : tag === 'h2' ? 32 : 28,
          }),
        ],
      }),
    );
    return;
  }

  // 段落
  if (tag === 'p' || tag === 'div' || tag === 'section' || tag === 'article') {
    const paragraph = buildParagraphFromInline(el);
    if (paragraph) result.push(paragraph);
    return;
  }

  // 列表（简化：每项一个 Paragraph，前缀 • 或数字）
  if (tag === 'ul' || tag === 'ol') {
    const items = el.querySelectorAll('li');
    items.forEach((li, idx) => {
      const prefix = tag === 'ol' ? `${idx + 1}. ` : '• ';
      const text = (li.textContent ?? '').trim();
      if (!text) return;
      result.push(
        new Paragraph({
          children: [
            new TextRun({ text: prefix, font: '宋体', size: 24 }),
            new TextRun({ text, font: '宋体', size: 24 }),
          ],
        }),
      );
    });
    return;
  }

  // 表格
  if (tag === 'table') {
    const table = buildTableFromHtml(el);
    if (table) result.push(table);
    return;
  }

  // br / hr
  if (tag === 'br') {
    result.push(new Paragraph({ children: [] }));
    return;
  }
  if (tag === 'hr') {
    result.push(
      new Paragraph({
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
        },
        children: [],
      }),
    );
    return;
  }

  // 其他容器类：递归处理子节点
  const childNodes = node.childNodes;
  for (let i = 0; i < childNodes.length; i += 1) {
    walkNode(childNodes[i], result);
  }
}

/** 从行内元素构建一个 Paragraph（支持 b/strong、i/em、br） */
function buildParagraphFromInline(el: HTMLElement): Paragraph | null {
  const runs: TextRun[] = [];
  collectInlineRuns(el, runs, { bold: false, italic: false });
  if (runs.length === 0) {
    // 空段落也保留
    return new Paragraph({ children: [new TextRun({ text: '', font: '宋体', size: 24 })] });
  }
  return new Paragraph({
    spacing: { after: 80 },
    children: runs,
  });
}

interface InlineStyle {
  bold: boolean;
  italic: boolean;
}

function collectInlineRuns(node: Node, runs: TextRun[], style: InlineStyle): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? '';
    if (!text) return;
    runs.push(
      new TextRun({
        text,
        bold: style.bold,
        italics: style.italic,
        font: '宋体',
        size: 24,
      }),
    );
    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (tag === 'br') {
    runs.push(new TextRun({ text: '\n', font: '宋体', size: 24 }));
    return;
  }

  const nextStyle: InlineStyle = { ...style };
  if (tag === 'b' || tag === 'strong') nextStyle.bold = true;
  if (tag === 'i' || tag === 'em') nextStyle.italic = true;

  const childNodes = node.childNodes;
  for (let i = 0; i < childNodes.length; i += 1) {
    collectInlineRuns(childNodes[i], runs, nextStyle);
  }
}

/** 从 HTML table 元素构建 docx Table */
function buildTableFromHtml(tableEl: HTMLElement): Table | null {
  const rows = tableEl.querySelectorAll('tr');
  if (rows.length === 0) return null;

  const docxRows: TableRow[] = [];

  rows.forEach((tr) => {
    const cells = tr.querySelectorAll('td, th');
    const docxCells: TableCell[] = [];
    cells.forEach((cell) => {
      const isHeader = cell.tagName.toLowerCase() === 'th';
      const text = (cell.textContent ?? '').trim();
      docxCells.push(
        new TableCell({
          verticalAlign: VerticalAlign.CENTER,
          width: { size: 2000, type: WidthType.DXA },
          children: [
            new Paragraph({
              alignment: isHeader ? AlignmentType.CENTER : AlignmentType.LEFT,
              children: [
                new TextRun({
                  text,
                  bold: isHeader,
                  font: '宋体',
                  size: 22,
                }),
              ],
            }),
          ],
        }),
      );
    });
    docxRows.push(new TableRow({ children: docxCells }));
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: docxRows,
  });
}

/**
 * 将 HTML 字符串解析为 DOCX 子元素数组；解析失败时退化为纯文本分段。
 */
function htmlToDocxChildren(html: string): (Paragraph | Table)[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    if (doc.querySelector('parsererror')) {
      return fallbackTextToParagraphs(html);
    }
    const body = doc.body;
    if (!body) return fallbackTextToParagraphs(html);
    const children = convertNodeToDocxChildren(body);
    if (children.length === 0) return fallbackTextToParagraphs(html);
    return children;
  } catch {
    return fallbackTextToParagraphs(html);
  }
}

function fallbackTextToParagraphs(text: string): Paragraph[] {
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (!clean) {
    return [new Paragraph({ children: [new TextRun({ text: '', font: '宋体', size: 24 })] })];
  }
  return clean.split(/\n\s*\n/).map(
    (para) =>
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: para.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim(),
            font: '宋体',
            size: 24,
          }),
        ],
      }),
  );
}

// ===== 导出入口 =====

export interface ExportDocxOptions {
  fileName: string;
}

/**
 * 把 HTML 字符串转成 DOCX 并下载。
 * @param html HTML 字符串
 * @param options fileName 文件名（不含扩展名时会自动补 .docx）
 */
export async function exportDocxFromHtml(
  html: string,
  options: ExportDocxOptions,
): Promise<void> {
  const { fileName } = options;
  const safeName = ensureDocxExtension(fileName);

  const children = htmlToDocxChildren(html);

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const fileSaver = await loadFileSaver();
  const blob = await Packer.toBlob(doc);
  fileSaver.saveAs(blob, safeName);
}

/**
 * 把 DOM 元素的 innerHTML 转成 DOCX 并下载。
 * @param element 源 DOM 元素
 * @param options fileName 文件名（不含扩展名时会自动补 .docx）
 */
export async function exportDocxFromDom(
  element: HTMLElement,
  options: ExportDocxOptions,
): Promise<void> {
  const html = element.innerHTML;
  return exportDocxFromHtml(html, options);
}

function ensureDocxExtension(name: string): string {
  if (!name) return 'document.docx';
  return /\.docx$/i.test(name) ? name : `${name}.docx`;
}
