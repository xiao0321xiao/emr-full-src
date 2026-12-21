import type { HospitalCertificate } from '@shared/api.interface';
import stampImg from '@client/src/assets/hospital-stamp.png';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { CERT_STAMP_SIZE_MM, resolveCertificateRegNo, resolveWardName, stripDeptHierarchyPrefix } from '@client/src/utils/certificate-constants';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';

// docx 库按需加载（首次导出住院证 Word 时才引入，约 300KB+）
interface DocxModule {
  Document: new (options: unknown) => unknown;
  Packer: { toBlob: (doc: unknown) => Promise<Blob> };
  Paragraph: new (options: unknown) => unknown;
  TextRun: new (options: unknown) => unknown;
  AlignmentType: { CENTER: string; RIGHT: string; LEFT: string; JUSTIFIED: string };
  BorderStyle: { SINGLE: string; NIL: string; NONE: string };
  ImageRun: new (options: unknown) => unknown;
  convertInchesToTwip: (inches: number) => number;
  convertMillimetersToTwip: (millimeters: number) => number;
  HorizontalPositionRelativeFrom: { COLUMN: string; MARGIN: string; PAGE: string };
  VerticalPositionRelativeFrom: { PARAGRAPH: string; MARGIN: string; PAGE: string };
  TextWrappingType: { NONE: string };
  Table: new (options: unknown) => unknown;
  TableRow: new (options: unknown) => unknown;
  TableCell: new (options: unknown) => unknown;
  WidthType: { PERCENTAGE: string; DXA: string; AUTO: string };
  VerticalAlign: { CENTER: string; BOTTOM: string; TOP: string };
  TableLayoutType: { FIXED: string; AUTO: string };
}

let docxModule: DocxModule | null = null;
async function getDocx(): Promise<DocxModule> {
  if (docxModule) return docxModule;
  const mod = await import('docx');
  docxModule = mod as unknown as DocxModule;
  return docxModule;
}

const FONT_SONG = 'SimSun';
const BODY_SIZE = 24; // 12pt ≈ 16px visual
const LINE_SPACING = { before: 100, after: 100, line: 540 };

/**
 * 将诊断字符串拆分为逐项列表
 * 支持分隔符：；;、,，\n 以及已有编号
 */
const formatDiagnosisList = (raw?: string): string[] => {
  if (!raw?.trim()) return [];
  const stripped = stripIcdCodeFromText(raw);
  let parts: string[] = stripped.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  parts = parts.flatMap((p: string) =>
    p.split(/[；;、]/).map((s) => s.trim()).filter(Boolean)
  );
  parts = parts.map((p) => p.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  const seen = new Set<string>();
  const unique = parts.filter((p) => {
    const key = p.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return unique;
};

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const conditionLabel = (condition?: string): string => {
  if (condition === 'urgent') return '紧急';
  return '普通';
};

async function loadImageBase64(url: string): Promise<{ data: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas not available'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      resolve({
        data: dataUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.onerror = () => reject(new Error(`Image load failed: ${url}`));
    img.src = url;
  });
}

export async function exportHospitalCertificateToDocx(
  data: HospitalCertificate,
  options?: { stamped?: boolean },
): Promise<void> {
  const stamped = options?.stamped ?? true;
  const docx = await getDocx();
  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    AlignmentType,
    BorderStyle,
    ImageRun,
    convertInchesToTwip,
    convertMillimetersToTwip,
    HorizontalPositionRelativeFrom,
    VerticalPositionRelativeFrom,
    TextWrappingType,
    Table,
    TableRow,
    TableCell,
    WidthType,
    VerticalAlign,
    TableLayoutType,
  } = docx;

  const nilBorder = {
    top: { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' },
  };

  // children can be Paragraph or Table
  const children: unknown[] = [];

  // ========== 医院名 ==========
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: '奶龙国奶蛙市第一人民医院',
          bold: true,
          size: 72,
          font: FONT_SONG,
        }),
      ],
      spacing: { after: 60 },
    }),
  );

  // ========== 英文副标题 ==========
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: DEFAULT_HOSPITAL_EN,
          size: 28,
          font: 'Georgia',
          color: '333333',
          characterSpacing: 180,
        }),
      ],
      spacing: { after: 200 },
    }),
  );

  // ========== 住院证 + 登记号（同一行，用表格实现） ==========
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: nilBorder,
      rows: [
        new TableRow({
          children: [
            // 左侧占位（保证住院证居中）
            new TableCell({
              width: { size: 15, type: WidthType.PERCENTAGE },
              borders: nilBorder,
              verticalAlign: VerticalAlign.BOTTOM,
              children: [new Paragraph({ children: [] })],
            }),
            // 中间：住院证（居中大字）
            new TableCell({
              width: { size: 70, type: WidthType.PERCENTAGE },
              borders: nilBorder,
              verticalAlign: VerticalAlign.BOTTOM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: '住 院 证',
                      bold: true,
                      size: 68,
                      font: FONT_SONG,
                      characterSpacing: 600,
                    }),
                  ],
                  spacing: { after: 0 },
                }),
              ],
            }),
            // 右侧：登记号（右对齐小字号）
            new TableCell({
              width: { size: 15, type: WidthType.PERCENTAGE },
              borders: nilBorder,
              verticalAlign: VerticalAlign.BOTTOM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: `登记号：${resolveCertificateRegNo(data)}`,
                      size: 20,
                      font: FONT_SONG,
                    }),
                  ],
                  spacing: { after: 0 },
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  );

  // ========== 顶部粗黑线 ==========
  children.push(
    new Paragraph({
      children: [],
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 18, color: '000000' },
      },
      spacing: { before: 120, after: 200 },
    }),
  );

  // ========== 内容字段 ==========

  // 姓名/性别/年龄
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '姓名：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: data.patientName || '', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000性别：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: data.patientGender || '', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000年龄：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: `${data.patientAge || ''}岁`, size: BODY_SIZE, font: FONT_SONG }),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // 联系电话
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '联系电话：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: data.contactPhone || '', size: BODY_SIZE, font: FONT_SONG }),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // 联系人/联系人电话
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '联系人：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: data.contactPerson || '', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000联系人电话：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: data.contactPersonPhone || '', size: BODY_SIZE, font: FONT_SONG }),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // 初步诊断（逐项列出）
  const diagnosisLines = formatDiagnosisList(data.preliminaryDiagnosis);
  if (diagnosisLines.length === 0) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: '初步诊断：', size: BODY_SIZE, font: FONT_SONG }),
        ],
        spacing: LINE_SPACING,
      }),
    );
  } else {
    diagnosisLines.forEach((line, idx) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: idx === 0 ? '初步诊断：' : '          ',
              size: BODY_SIZE,
              font: FONT_SONG,
            }),
            new TextRun({ text: line, size: BODY_SIZE, font: FONT_SONG }),
          ],
          spacing: { before: idx === 0 ? 100 : 40, after: 40, line: 480 },
        }),
      );
    });
  }

  // 预约科室
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '预约科室：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: stripDeptHierarchyPrefix(data.appointmentDepartment), size: BODY_SIZE, font: FONT_SONG }),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // 预约病区
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '预约病区：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: resolveWardName(data.appointmentWard, data.appointmentDepartment), size: BODY_SIZE, font: FONT_SONG }),
        // 与网页预览一致：有床位时同一行补「床位：xxx床」
        ...(data.appointmentBed
          ? [new TextRun({ text: `\u3000\u3000床位：${data.appointmentBed}床`, size: BODY_SIZE, font: FONT_SONG })]
          : []),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // 门诊日期/病情/是否日间
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '门诊日期：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: formatDate(data.outpatientDate), size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000病情：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: conditionLabel(data.condition), size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000是否日间：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: data.isDaycare ? '是' : '否', size: BODY_SIZE, font: FONT_SONG }),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // 住院押金（带下划线）
  const depositText = data.depositAmount != null ? String(data.depositAmount) : '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0';
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '住院押金：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({
          text: depositText,
          size: BODY_SIZE,
          font: FONT_SONG,
          underline: { type: 'single', color: '000000' },
        }),
        new TextRun({ text: ' 元', size: BODY_SIZE, font: FONT_SONG }),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // 申请科室/开证医师（行内叠加公章：衬于文字下方，居中压在开证医师姓名上）
  const doctorName = data.prescribingDoctorName || '';
  const applyDept = data.applyDepartment || '';
  let stampRun: unknown = null;
  if (stamped) {
    try {
      const stamp = await loadImageBase64(stampImg);
      // 与网页版共用同一常量：6cm 见方；12pt 宋体一个汉字约 4.233mm
      const stampWidthMm = CERT_STAMP_SIZE_MM;
      const stampWidthPx = Math.round((stampWidthMm / 25.4) * 96);
      const stampHeightPx = Math.round(stampWidthPx * (stamp.height / stamp.width));
      const charW = 4.233;
      // “申请科室：”5字 + 科室 + 3个全角空格 + “开证医师：”5字，姓名中心位置
      const nameCenterMm = (5 + applyDept.length + 3 + 5 + doctorName.length / 2) * charW;
      const offsetXMm = Math.max(0, nameCenterMm - stampWidthMm / 2);
      // 段内文本行高约 9.5mm，章中心对齐文字中心
      const offsetYMm = 9.5 / 2 - stampWidthMm / 2;
      stampRun = new TextRun({
        children: [
          new ImageRun({
            data: stamp.data,
            transformation: { width: stampWidthPx, height: stampHeightPx },
            type: 'png',
            floating: {
              horizontalPosition: {
                relative: HorizontalPositionRelativeFrom.COLUMN,
                offset: convertMillimetersToTwip(offsetXMm),
              },
              verticalPosition: {
                relative: VerticalPositionRelativeFrom.PARAGRAPH,
                offset: convertMillimetersToTwip(offsetYMm),
              },
              wrap: { type: TextWrappingType.NONE },
              behindDocument: true,
            },
          }),
        ],
      });
    } catch {
      stampRun = null;
    }
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '申请科室：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: applyDept, size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000开证医师：', size: BODY_SIZE, font: FONT_SONG }),
        new TextRun({ text: doctorName, size: BODY_SIZE, font: FONT_SONG }),
        ...(stampRun ? [stampRun] : []),
      ],
      spacing: LINE_SPACING,
    }),
  );

  // ========== 医生签字区（表格实现：一条横线 + 签名在横线上方） ==========
  let signatureContent: unknown;
  /* 库里不存 base64 签名（太大），导出 Word 时按开证医师姓名从本地签名库取真迹 */
  const sigSource = data.doctorSignature
    || getDoctorSignature(String(data.prescribingDoctorName || ''));
  if (sigSource) {
    try {
      const sig = await loadImageBase64(sigSource);
      const maxHeight = 40;
      const scale = maxHeight / sig.height;
      const finalWidth = Math.round(sig.width * scale);
      signatureContent = new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            children: [
              new ImageRun({
                data: sig.data,
                transformation: {
                  width: finalWidth,
                  height: maxHeight,
                },
                type: 'png',
              }),
            ],
          }),
        ],
        spacing: { before: 40, after: 0, line: 400 },
      });
    } catch {
      signatureContent = new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: data.prescribingDoctorName || '',
            size: 28,
            font: '楷体',
          }),
        ],
        spacing: { before: 120, after: 0, line: 400 },
      });
    }
  } else {
    signatureContent = new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: data.prescribingDoctorName || '',
          size: 28,
          font: '楷体',
        }),
      ],
      spacing: { before: 120, after: 0, line: 400 },
    });
  }

  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: nilBorder,
      rows: [
        new TableRow({
          children: [
            // 左侧占位（65%）
            new TableCell({
              width: { size: 65, type: WidthType.PERCENTAGE },
              borders: nilBorder,
              children: [new Paragraph({ children: [] })],
            }),
            // 医生签字：标签（右对齐，10%）
            new TableCell({
              width: { size: 10, type: WidthType.PERCENTAGE },
              borders: nilBorder,
              verticalAlign: VerticalAlign.BOTTOM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: '医生签字：',
                      size: BODY_SIZE,
                      font: FONT_SONG,
                    }),
                  ],
                  spacing: { after: 0 },
                }),
              ],
            }),
            // 签名区（带下边框，25%）
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' },
                bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
                left: { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' },
                right: { style: BorderStyle.NIL, size: 0, color: 'FFFFFF' },
              },
              verticalAlign: VerticalAlign.BOTTOM,
              children: [signatureContent],
            }),
          ],
        }),
      ],
    }),
  );

  // ========== 底部粗黑线 ==========
  children.push(
    new Paragraph({
      children: [],
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 18, color: '000000' },
      },
      spacing: { before: 400 },
    }),
  );

  // ========== 文档配置 ==========
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertInchesToTwip(8.27),
              height: convertInchesToTwip(11.69),
            },
            margin: {
              top: convertInchesToTwip(0.7),
              right: convertInchesToTwip(0.8),
              bottom: convertInchesToTwip(0.7),
              left: convertInchesToTwip(0.8),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `住院证_${resolveCertificateRegNo(data) || data.patientName || '未命名'}.docx`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
