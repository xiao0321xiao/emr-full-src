import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  ImageRun,
  convertInchesToTwip,
} from 'docx';
import type { HospitalCertificate } from '@shared/api.interface';

const FONT_SONG = 'SimSun';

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

export async function exportHospitalCertificateToDocx(data: HospitalCertificate): Promise<void> {
  const children: Paragraph[] = [];

  // 医院名
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: '奶龙国第一人民医院',
          bold: true,
          size: 36,
          font: FONT_SONG,
        }),
      ],
      spacing: { after: 80 },
    }),
  );

  // 英文副标题
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: 'NAILONG FIRST PEOPLE\'S HOSPITAL',
          size: 14,
          font: 'Georgia',
          color: '333333',
        }),
      ],
      spacing: { after: 360 },
    }),
  );

  // 住院证标题
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: '住 院 证',
          bold: true,
          size: 34,
          font: FONT_SONG,
          characterSpacing: 500,
        }),
      ],
      spacing: { after: 120 },
    }),
  );

  // 登记号（右对齐）
  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({
          text: `登记号：${data.registrationNo || ''}`,
          size: 21,
          font: FONT_SONG,
        }),
      ],
      spacing: { after: 100 },
    }),
  );

  // 顶部粗黑线
  children.push(
    new Paragraph({
      children: [],
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 18, color: '000000' },
      },
      spacing: { after: 200 },
    }),
  );

  const lineSpacing = { before: 120, after: 120, line: 540 };

  // 姓名/性别/年龄
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '姓名：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.patientName || '', size: 22, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000性别：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.patientGender || '', size: 22, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000年龄：', size: 22, font: FONT_SONG }),
        new TextRun({ text: `${data.patientAge || ''}岁`, size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 联系电话
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '联系电话：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.contactPhone || '', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 联系人/联系人电话
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '联系人：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.contactPerson || '', size: 22, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000联系人电话：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.contactPersonPhone || '', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 初步诊断
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '初步诊断：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.preliminaryDiagnosis || '', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 预约科室
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '预约科室：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.appointmentDepartment || '', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 预约病区
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '预约病区：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.appointmentWard || '', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 门诊日期/病情/是否日间
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '门诊日期：', size: 22, font: FONT_SONG }),
        new TextRun({ text: formatDate(data.outpatientDate), size: 22, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000病情：', size: 22, font: FONT_SONG }),
        new TextRun({ text: conditionLabel(data.condition), size: 22, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000是否日间：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.isDaycare ? '是' : '否', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 住院押金（带下划线）
  const depositText = data.depositAmount != null ? String(data.depositAmount) : '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0';
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '住院押金：', size: 22, font: FONT_SONG }),
        new TextRun({
          text: depositText,
          size: 22,
          font: FONT_SONG,
          underline: { type: 'single', color: '000000' },
        }),
        new TextRun({ text: ' 元', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 申请科室/开证医师
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: '申请科室：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.applyDepartment || '', size: 22, font: FONT_SONG }),
        new TextRun({ text: '\u3000\u3000\u3000开证医师：', size: 22, font: FONT_SONG }),
        new TextRun({ text: data.prescribingDoctorName || '', size: 22, font: FONT_SONG }),
      ],
      spacing: lineSpacing,
    }),
  );

  // 医生签字（右对齐）
  let signatureRun: TextRun | null = null;
  if (data.doctorSignature) {
    try {
      const sig = await loadImageBase64(data.doctorSignature);
      const maxHeight = 40;
      const scale = maxHeight / sig.height;
      const finalWidth = Math.round(sig.width * scale);
      const finalHeight = maxHeight;
      signatureRun = new TextRun({
        children: [
          new ImageRun({
            data: sig.data,
            transformation: {
              width: finalWidth,
              height: finalHeight,
            },
            type: 'png',
          }),
        ],
      });
    } catch (imgErr) {
      signatureRun = new TextRun({
        text: data.prescribingDoctorName || '',
        size: 28,
        font: '楷体',
      });
    }
  } else {
    signatureRun = new TextRun({
      text: data.prescribingDoctorName || '',
      size: 28,
      font: '楷体',
    });
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({ text: '医生签字：', size: 22, font: FONT_SONG }),
        new TextRun({
          text: '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0',
          size: 22,
          font: FONT_SONG,
          underline: { type: 'single', color: '000000' },
        }),
      ],
      spacing: { before: 400, after: 0, line: 600 },
    }),
  );

  if (signatureRun && data.doctorSignature) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        indent: { right: convertInchesToTwip(0.6) },
        children: [signatureRun],
        spacing: { before: -600, after: 0, line: 400 },
      }),
    );
  }

  // 底部粗黑线
  children.push(
    new Paragraph({
      children: [],
      border: {
        top: { style: BorderStyle.SINGLE, size: 18, color: '000000' },
      },
      spacing: { before: 600 },
    }),
  );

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
              top: convertInchesToTwip(0.8),
              right: convertInchesToTwip(0.8),
              bottom: convertInchesToTwip(0.8),
              left: convertInchesToTwip(0.8),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `住院证_${data.registrationNo || data.patientName || '未命名'}.docx`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
