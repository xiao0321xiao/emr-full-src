import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { formatCnDate, formatCnDateTime } from '@client/src/utils/format-cn-datetime';
import stampImg from '@client/src/assets/hospital-stamp.gif';

interface HospitalCertificatePrintProps {
  data: HospitalCertificate;
  className?: string;
  embedded?: boolean;
  stamped?: boolean;
}

const conditionLabel = (condition?: string): string => {
  if (condition === 'urgent') return '紧急';
  return '普通';
};

/**
 * 将诊断字符串拆分为逐项列表
 * 支持分隔符：；;、\n 以及已有编号
 * 注意：不按逗号（, ，）拆分，避免带逗号的完整诊断名被误拆
 * 例如："双相情感障碍，目前为混合发作" 作为整体保留
 */
const formatDiagnosisList = (raw?: string): string => {
  if (!raw?.trim()) return '';
  const stripped = stripIcdCodeFromText(raw);
  let parts = stripped.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  parts = parts.flatMap((p) =>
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
  return unique.join('； ');
};

/**
 * 下划线填空样式的字段值
 * 空值显示空白下划线（保持占位），不为"—"
 */
const UnderlineValue: React.FC<{
  value: string;
  width: number;
  align?: 'left' | 'center';
}> = ({ value, width, align = 'center' }) => (
  <span
    style={{
      display: 'inline-block',
      minWidth: width,
      width,
      borderBottom: '1px solid #000',
      textAlign: align,
      verticalAlign: 'baseline',
      paddingBottom: 1,
      lineHeight: 1.6,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    }}
  >
    {value || '\u00A0'}
  </span>
);

export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  className = '',
  embedded = false,
  stamped = false,
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 22;
  const LINE_HEIGHT = 1.8;

  const outerStyle: React.CSSProperties = embedded
    ? {
        width: '100%',
        minHeight: '100%',
        background: '#fff',
        color: '#000',
        boxSizing: 'border-box',
        position: 'relative',
      }
    : {
        width: '210mm',
        minHeight: '297mm',
        padding: '18mm 20mm',
        background: '#fff',
        color: '#000',
        margin: '0 auto',
        boxSizing: 'border-box',
        position: 'relative',
      };

  // 表头：中文院名 + 英文院名等宽
  const CN_FONT_SIZE = 32;
  const CN_TEXT = '奶龙国第一人民医院';
  const EN_TEXT = DEFAULT_HOSPITAL_EN;
  // 中文宽度（近似）：字数 × 字号 × 字距系数
  const CN_LETTER_SPACING = 4;
  const cnBlockWidth = Math.round(CN_TEXT.length * CN_FONT_SIZE + (CN_TEXT.length - 1) * CN_LETTER_SPACING + 16);

  const cnFontStyle: React.CSSProperties = {
    fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
    fontSize: CN_FONT_SIZE,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: `${CN_LETTER_SPACING}px`,
    lineHeight: 1.25,
    textAlign: 'center',
    width: cnBlockWidth,
    display: 'block',
    whiteSpace: 'nowrap',
  };

  // 英文：使用 justify + textAlignLast 实现两端对齐，与中文等宽
  // 字号根据中英文宽度比近似计算，同时通过 justify 拉伸到与中文一致
  const EN_FONT_SIZE = 15;
  const enFontStyle: React.CSSProperties = {
    fontFamily: "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
    fontSize: EN_FONT_SIZE,
    fontWeight: 500,
    color: '#000',
    fontStyle: 'italic',
    lineHeight: 1.3,
    marginTop: 3,
    textAlign: 'justify',
    textAlignLast: 'justify',
    width: cnBlockWidth,
    display: 'block',
    height: Math.round(EN_FONT_SIZE * 1.4),
    whiteSpace: 'nowrap',
    overflow: 'visible',
  };

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* ===== 表头：无院徽，中文居中 + 英文一行等长 ===== */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
          <div style={cnFontStyle}>{CN_TEXT}</div>
          <div style={enFontStyle}>{EN_TEXT}</div>
        </div>

        {/* ===== 标题行：住院证（大字居中）+ 登记号（右对齐同行） ===== */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 8,
          }}
        >
          {/* 左侧占位，让标题居中 */}
          <div style={{ width: 200, visibility: 'hidden' }} />
          <div
            style={{
              fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
              fontSize: 30,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: '0.4em',
              textAlign: 'center',
              lineHeight: 1.3,
              flex: 1,
            }}
          >
            住　　院　　证
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 16,
              fontWeight: 'normal',
              color: '#000',
              whiteSpace: 'nowrap',
              textAlign: 'right',
              paddingBottom: 4,
              width: 200,
            }}
          >
            登记号：{data.registrationNo || ''}
          </div>
        </div>

        {/* ===== 横线 ===== */}
        <div style={{ borderBottom: '2px solid #000', marginBottom: 20 }} />

        {/* ===== 信息栏：标签带中文冒号，值为下划线填空样式 ===== */}
        <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT, lineHeight: LINE_HEIGHT }}>
          {/* 第1行：姓名 / 性别 / 年龄 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>姓　名：</span>
            <UnderlineValue value={data.patientName || ''} width={160} />
            <span style={{ marginLeft: 24, marginRight: 4 }}>性别：</span>
            <UnderlineValue value={data.patientGender || ''} width={120} />
            <span style={{ marginLeft: 24, marginRight: 4 }}>年龄：</span>
            <UnderlineValue value={data.patientAge ? `${data.patientAge}岁` : ''} width={140} />
          </div>

          {/* 第2行：联系电话 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>联系电话：</span>
            <UnderlineValue value={data.contactPhone || ''} width={400} />
          </div>

          {/* 第3行：联系人 / 联系人电话 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>联系人：</span>
            <UnderlineValue value={data.contactPerson || ''} width={160} />
            <span style={{ marginLeft: 24, marginRight: 4 }}>联系人电话：</span>
            <UnderlineValue value={data.contactPersonPhone || ''} width={280} />
          </div>

          {/* 初步诊断 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4, verticalAlign: 'baseline' }}>初步诊断：</span>
            <span
              style={{
                display: 'inline-block',
                width: 420,
                borderBottom: '1px solid #000',
                textAlign: 'left',
                verticalAlign: 'baseline',
                paddingBottom: 1,
                lineHeight: 1.6,
                minHeight: 36,
                wordBreak: 'break-all',
              }}
            >
              {formatDiagnosisList(data.preliminaryDiagnosis) || '\u00A0'}
            </span>
          </div>

          {/* 预约科室 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>预约科室：</span>
            <UnderlineValue value={data.appointmentDepartment || ''} width={420} />
          </div>

          {/* 预约病区 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>预约病区：</span>
            <UnderlineValue
              value={data.appointmentWard ? `${data.appointmentWard}${data.appointmentBed ? `  ${data.appointmentBed}床` : ''}` : ''}
              width={420}
            />
          </div>

          {/* 门诊日期 / 病情 / 是否日间 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>门诊日期：</span>
            <UnderlineValue value={formatCnDate(data.outpatientDate)} width={180} />
            <span style={{ marginLeft: 24, marginRight: 4 }}>病情：</span>
            <UnderlineValue value={conditionLabel(data.condition)} width={120} />
            <span style={{ marginLeft: 24, marginRight: 4 }}>是否日间：</span>
            <UnderlineValue value={data.isDaycare ? '是' : '否'} width={120} />
          </div>

          {/* 住院押金 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>住院押金：</span>
            <UnderlineValue value={data.depositAmount != null ? String(data.depositAmount) : ''} width={180} />
            <span style={{ marginLeft: 4 }}>元</span>
          </div>

          {/* 申请科室 / 开证医师 */}
          <div style={{ marginBottom: 14 }}>
            <span style={{ marginRight: 4 }}>申请科室：</span>
            <UnderlineValue value={data.applyDepartment || ''} width={220} />
            <span style={{ marginLeft: 24, marginRight: 4 }}>开证医师：</span>
            <UnderlineValue value={data.prescribingDoctorName || ''} width={220} />
          </div>
        </div>

        {/* ===== 医生签字区 + 印章 ===== */}
        <div
          style={{
            marginTop: 30,
            position: 'relative',
            minHeight: '55mm',
            overflow: 'visible',
          }}
          className="no-break-inside"
        >
          {/* 医生签字：右下角，三行纵向 */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {/* 第一行：医师：姓名 （电子签名） */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                fontFamily: FONT,
                fontSize: 13,
                color: '#000',
                fontWeight: 'normal',
                whiteSpace: 'nowrap',
                lineHeight: 1.4,
              }}>
                <span>医师：{data.prescribingDoctorName || ''}</span>
                <span>（电子签名）</span>
              </div>
              {/* 第二行：签名图容器 160x48，等比缩放 */}
              <div style={{
                width: 160,
                height: 48,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {data.doctorSignature ? (
                  <Image
                    src={data.doctorSignature}
                    alt="医生签名"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      backgroundColor: 'transparent',
                      display: 'block',
                    }}
                  />
                ) : (
                  <span style={{
                    fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                    fontSize: 28,
                    color: '#000',
                    lineHeight: 1,
                  }}>
                    {data.prescribingDoctorName || ''}
                  </span>
                )}
              </div>
              {/* 第三行：日期 */}
              <div style={{
                fontFamily: FONT,
                fontSize: 13,
                color: '#000',
                whiteSpace: 'nowrap',
                textAlign: 'left',
                lineHeight: 1.4,
              }}>
                日期：{formatCnDateTime(data.createdAt || data.outpatientDate)}
              </div>
            </div>
          </div>

          {/* 医院业务专用章：5cm 直径，右下角 */}
          {stamped && (
            <Image
              src={stampImg}
              alt="医院业务专用章"
              style={{
                position: 'absolute',
                right: 0,
                bottom: '-8mm',
                width: '50mm',
                height: '50mm',
                zIndex: 0,
                opacity: 0.9,
                pointerEvents: 'none',
                objectFit: 'contain',
              }}
            />
          )}
        </div>

        {/* ===== 底部横线 ===== */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 20 }} className="no-break-inside" />
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
