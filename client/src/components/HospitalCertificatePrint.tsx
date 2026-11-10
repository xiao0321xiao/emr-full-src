import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';

interface HospitalCertificatePrintProps {
  data: HospitalCertificate;
  className?: string;
  embedded?: boolean;
  stamped?: boolean;
}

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

export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  className = '',
  embedded = false,
  stamped = false,
}) => {
  // 表头：院徽左 + 中英文院名居中（英文用 justify 与中文等宽）
  const CN_NAME = '奶龙国第一人民医院';
  const EN_NAME = DEFAULT_HOSPITAL_EN;
  const CN_FONT_SIZE = 22;
  const CN_LETTER_SPACING = 2; // px
  const EMBLEM_SIZE = 50; // 约占表头高度 80%

  // 中文文字块宽度（字宽 + 字间距）
  const cnCharCount = CN_NAME.length;
  const cnBlockWidth = cnCharCount * CN_FONT_SIZE + (cnCharCount - 1) * CN_LETTER_SPACING;

  // 英文字号：接近中文宽度即可，由 text-align:justify 精确填满等宽
  const EN_FONT_SIZE = 11;
  const EN_FONT = '"Times New Roman", "Palatino Linotype", Georgia, "宋体", serif';
  const CN_FONT = '"SimSun", "宋体", serif';

  const FONT = CN_FONT;
  const FONT_SIZE = 16;
  const LINE_HEIGHT = 1.9;

  // 医生签名图
  const signatureImg = getDoctorSignature(
    data.prescribingDoctorName || '',
    data.prescribingDoctorId,
  );

  const outerStyle: React.CSSProperties = embedded
    ? {
        width: '100%',
        minHeight: '100%',
        background: '#fff',
        color: '#000',
        boxSizing: 'border-box',
        position: 'relative',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }
    : {
        width: '210mm',
        minHeight: '297mm',
        padding: '20mm',
        background: '#fff',
        color: '#000',
        margin: '0 auto',
        boxSizing: 'border-box',
        position: 'relative',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      };

  const fieldRow = (label: string, value: string, extraValueStyle: React.CSSProperties = {}): React.ReactNode => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 0, whiteSpace: 'nowrap', flex: '1 1 0', minWidth: 0 }}>
      <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', flexShrink: 0, whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', whiteSpace: 'nowrap', flex: 1, ...extraValueStyle }}>
        {value}
      </span>
    </div>
  );

  const fieldRowUnderline = (label: string, value: string): React.ReactNode => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 0, whiteSpace: 'nowrap', flex: '1 1 0', minWidth: 0 }}>
      <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', flexShrink: 0, whiteSpace: 'nowrap' }}>
        {label}
      </span>
      {value ? (
        <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', whiteSpace: 'nowrap', flex: 1 }}>
          {value}
        </span>
      ) : (
        <span
          style={{
            display: 'inline-block',
            minWidth: 160,
            borderBottom: '1px solid #000',
            height: 1,
            alignSelf: 'center',
            marginLeft: 4,
          }}
        />
      )}
    </div>
  );

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 顶部区域：院徽左 + 院名居中 + 住院证标题 + 登记号 */}
        <div style={{ position: 'relative', marginBottom: 4 }}>
          {/* 院徽 + 中英文院名：院徽绝对定位左侧，院名块水平居中 */}
          <div style={{ position: 'relative', marginBottom: 6, minHeight: EMBLEM_SIZE }}>
            {/* 院徽：左侧绝对定位，圆形 */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                width: EMBLEM_SIZE,
                height: EMBLEM_SIZE,
              }}
            >
              <Image
                src={hospitalEmblem}
                alt="院徽"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: '50%',
                  background: 'transparent',
                  display: 'block',
                }}
              />
            </div>

            {/* 中英文院名：水平居中，英文用 justify 精确填满与中文等宽 */}
            <div
              style={{
                width: cnBlockWidth,
                minWidth: cnBlockWidth,
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'stretch',
              }}
            >
              <div
                style={{
                  fontFamily: CN_FONT,
                  fontSize: CN_FONT_SIZE,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: `${CN_LETTER_SPACING}px`,
                  lineHeight: 1.2,
                  textAlign: 'left',
                  width: '100%',
                  whiteSpace: 'nowrap',
                }}
              >
                {CN_NAME}
              </div>
              <div
                style={{
                  fontFamily: EN_FONT,
                  fontSize: EN_FONT_SIZE,
                  color: '#000',
                  lineHeight: 1.2,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  textJustify: 'inter-word',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  marginTop: 4,
                  fontStyle: 'normal',
                  fontWeight: 400,
                }}
              >
                {EN_NAME}
              </div>
            </div>
          </div>

          {/* 住院证标题 + 登记号：同一行，标题在左，登记号在右，均在横线上方 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 24,
              marginTop: 6,
            }}
          >
            <div
              style={{
                fontFamily: FONT,
                fontSize: 26,
                fontWeight: 'bold',
                color: '#000',
                letterSpacing: '1em',
                lineHeight: 1.4,
                paddingLeft: '1em',
                whiteSpace: 'nowrap',
              }}
            >
              住&nbsp;&nbsp;院&nbsp;&nbsp;证
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 14,
                color: '#000',
                whiteSpace: 'nowrap',
                textAlign: 'right',
              }}
            >
              登记号：{data.registrationNo || '—'}
            </div>
          </div>
        </div>

        {/* 顶部横线 */}
        <div style={{ borderBottom: '1px solid #000', marginBottom: 14 }} />

        {/* 内容区：逐行字段，标签+值紧凑，块间用 space-between 分布 */}
        <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT, lineHeight: LINE_HEIGHT }}>
          {/* 第1行：姓名 / 性别 / 年龄 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              marginBottom: 8,
            }}
          >
            {fieldRow('姓名：', data.patientName || '')}
            {fieldRow('性别：', data.patientGender || '')}
            {fieldRow('年龄：', data.patientAge ? `${data.patientAge}岁` : '')}
          </div>

          {/* 第2行：联系电话 */}
          <div style={{ marginBottom: 8 }}>
            {fieldRowUnderline('联系电话：', data.contactPhone || '')}
          </div>

          {/* 第3行：联系人 / 联系人电话 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              marginBottom: 8,
            }}
          >
            {fieldRowUnderline('联系人：', data.contactPerson || '')}
            {fieldRowUnderline('联系人电话：', data.contactPersonPhone || '')}
          </div>

          {/* 第4行：初步诊断（悬挂缩进：续行对齐到值起始位置） */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0,
              marginBottom: 8,
            }}
          >
            <span
              style={{
                fontFamily: FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                flexShrink: 0,
                whiteSpace: 'nowrap',
                paddingTop: 2,
              }}
            >
              初步诊断：
            </span>
            <span
              style={{
                fontFamily: FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                wordBreak: 'break-word',
                flex: 1,
                minWidth: 0,
                textAlign: 'left',
                lineHeight: LINE_HEIGHT,
              }}
            >
              {formatDiagnosisList(data.preliminaryDiagnosis)}
            </span>
          </div>

          {/* 第5行：预约科室 / 预约病区 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              marginBottom: 8,
            }}
          >
            {fieldRowUnderline('预约科室：', data.appointmentDepartment || '')}
            {fieldRowUnderline(
              '预约病区：',
              data.appointmentWard
                ? `${data.appointmentWard}${data.appointmentBed ? ` ${data.appointmentBed}床` : ''}`
                : '',
            )}
          </div>

          {/* 第6行：门诊日期 / 病情 / 是否日间 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              marginBottom: 8,
            }}
          >
            {fieldRow('门诊日期：', formatDate(data.outpatientDate || data.createdAt))}
            {fieldRow('病情：', conditionLabel(data.condition))}
            {fieldRow('是否日间：', data.isDaycare ? '是' : '否')}
          </div>

          {/* 第7行：住院押金（值带下划线 + 元） */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 0,
              marginBottom: 8,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', flexShrink: 0 }}>
              住院押金：
            </span>
            {data.depositAmount != null ? (
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#000',
                  borderBottom: '1px solid #000',
                  minWidth: 60,
                  textAlign: 'center',
                  display: 'inline-block',
                  padding: '0 4px',
                }}
              >
                {data.depositAmount}
              </span>
            ) : (
              <span
                style={{
                  flex: 0,
                  minWidth: 60,
                  borderBottom: '1px solid #000',
                  height: 1,
                  alignSelf: 'center',
                }}
              />
            )}
            <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>元</span>
          </div>

          {/* 第8行：申请科室 / 开证医师 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              marginBottom: 8,
            }}
          >
            {fieldRowUnderline('申请科室：', data.applyDepartment || '')}
            {fieldRowUnderline('开证医师：', data.prescribingDoctorName || '')}
          </div>

          {/* 医生签字区：居右，签名图压在预留下划线上方，与末横线间距≥40px */}
          <div
            style={{
              marginTop: 50,
              marginBottom: 40,
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'flex-end',
              gap: 12,
              position: 'relative',
              minHeight: 56,
            }}
            className="no-break-inside"
          >
            <span
              style={{
                fontFamily: FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                paddingBottom: 4,
              }}
            >
              医生签字：
            </span>
            <div
              style={{
                width: 160,
                minWidth: 160,
                maxWidth: 160,
                flexShrink: 0,
                position: 'relative',
              }}
            >
              {/* 签名图容器：160×48，object-fit:contain，不放大、不溢出 */}
              <div
                style={{
                  width: 160,
                  height: 48,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {signatureImg ? (
                  <Image
                    src={signatureImg}
                    alt="医生签名"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      backgroundColor: 'transparent',
                      display: 'block',
                      margin: '0 auto',
                    }}
                  />
                ) : (
                  <span
                    style={{
                      fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                      fontSize: 24,
                      color: '#000',
                      whiteSpace: 'nowrap',
                      textAlign: 'center',
                    }}
                  >
                    {data.prescribingDoctorName || ''}
                  </span>
                )}
              </div>
              {/* 预留下划线 */}
              <div style={{ borderBottom: '1px solid #000', marginTop: 0 }} />
            </div>

            {/* 医院业务专用章 */}
            {stamped && (
              <Image
                src={stampImg}
                alt="医院业务专用章"
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: '-30px',
                  width: '45mm',
                  height: '45mm',
                  zIndex: 0,
                  opacity: 0.85,
                  pointerEvents: 'none',
                  objectFit: 'contain',
                }}
              />
            )}
          </div>
        </div>

        {/* 底部横线 */}
        <div style={{ borderBottom: '1px solid #000' }} className="no-break-inside" />
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
