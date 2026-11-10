import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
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
  // 表头：院徽 + 中英文院名（英文通过 letter-spacing 补到与中文同宽）
  const CN_NAME = '奶龙国第一人民医院';
  const EN_NAME = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";
  const CN_FONT_SIZE = 32;
  const CN_LETTER_SPACING = 8; // px
  const EMBLEM_SIZE = 60;

  // 中文文字块宽度
  const cnCharCount = CN_NAME.length;
  const cnBlockWidth = cnCharCount * CN_FONT_SIZE + (cnCharCount - 1) * CN_LETTER_SPACING;

  // 英文字号与字距：通过 letter-spacing 补到与中文同宽（宽差 ≤2px）
  const EN_FONT_SIZE = 14;
  const enCharCount = EN_NAME.length; // 含空格
  const enCharWidthRatio = 0.5; // 宋体英文字符半宽
  const enTotalCharWidth = enCharCount * EN_FONT_SIZE * enCharWidthRatio;
  const enLetterSpacingVal = (cnBlockWidth - enTotalCharWidth) / Math.max(1, enCharCount - 1);
  const EN_LETTER_SPACING = `${Math.max(0, enLetterSpacingVal).toFixed(1)}px`;

  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 16;
  const LINE_HEIGHT = 1.9;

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
        padding: '18mm 20mm',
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
      <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', whiteSpace: 'nowrap', ...extraValueStyle }}>
        {value || '—'}
      </span>
    </div>
  );

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 顶部区域：院徽 + 中英院名（等宽居中，垂直居中） + 住院证标题 + 登记号 */}
        <div style={{ position: 'relative', marginBottom: 4 }}>
          {/* 院徽 + 中英文院名：整体水平居中 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              marginBottom: 6,
            }}
          >
            <Image
              src={hospitalEmblem}
              alt="院徽"
              style={{
                width: EMBLEM_SIZE,
                height: EMBLEM_SIZE,
                objectFit: 'contain',
                borderRadius: '50%',
                background: 'transparent',
              }}
            />
            <div
              style={{
                width: cnBlockWidth,
                minWidth: cnBlockWidth,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: CN_FONT_SIZE,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: `${CN_LETTER_SPACING}px`,
                  lineHeight: 1.2,
                  textAlign: 'center',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  paddingLeft: `${CN_LETTER_SPACING}px`,
                }}
              >
                {CN_NAME}
              </div>
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: EN_FONT_SIZE,
                  color: '#000',
                  letterSpacing: EN_LETTER_SPACING,
                  lineHeight: 1.2,
                  textAlign: 'center',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  marginTop: 4,
                  fontStyle: 'normal',
                  fontWeight: 'normal',
                }}
              >
                {EN_NAME}
              </div>
            </div>
          </div>

          {/* 住院证标题：居中放在院名正下方，横线上方 */}
          <div
            style={{
              fontFamily: FONT,
              fontSize: 26,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: '1em',
              lineHeight: 1.4,
              textAlign: 'center',
              paddingLeft: '1em',
              margin: '6px 0 0 0',
              whiteSpace: 'nowrap',
            }}
          >
            住&nbsp;&nbsp;院&nbsp;&nbsp;证
          </div>

          {/* 登记号：右对齐，在横线上方，与住院证同一行右侧 */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              bottom: 2,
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
            {fieldRow('姓　　名：', data.patientName || '')}
            {fieldRow('性　　别：', data.patientGender || '')}
            {fieldRow('年　　龄：', data.patientAge ? `${data.patientAge}岁` : '')}
          </div>

          {/* 第2行：联系电话 */}
          <div style={{ marginBottom: 8 }}>
            {fieldRow('联系电话：', data.contactPhone || '')}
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
            {fieldRow('联 系 人：', data.contactPerson || '')}
            {fieldRow('联系人电话：', data.contactPersonPhone || '')}
          </div>

          {/* 第4行：初步诊断 */}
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
                whiteSpace: 'pre-wrap',
                wordBreak: 'normal',
                flex: 1,
                minWidth: 0,
                textAlign: 'left',
              }}
            >
              {formatDiagnosisList(data.preliminaryDiagnosis) || '—'}
            </span>
          </div>

          {/* 第5行：预约科室 */}
          <div style={{ marginBottom: 8 }}>
            {fieldRow('预约科室：', data.appointmentDepartment || '')}
          </div>

          {/* 第6行：预约病区 */}
          <div style={{ marginBottom: 8 }}>
            {fieldRow(
              '预约病区：',
              data.appointmentWard
                ? `${data.appointmentWard}${data.appointmentBed ? ` ${data.appointmentBed}床` : ''}`
                : '',
            )}
          </div>

          {/* 第7行：门诊日期 / 病情 / 是否日间 */}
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
            {fieldRow('病　　情：', conditionLabel(data.condition))}
            {fieldRow('是否日间：', data.isDaycare ? '是' : '否')}
          </div>

          {/* 第8行：住院押金（无下划线） */}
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
            <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>
              {data.depositAmount != null ? data.depositAmount : '—'}
            </span>
            <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>元</span>
          </div>

          {/* 第9行：申请科室 / 开证医师 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              marginBottom: 8,
            }}
          >
            {fieldRow('申请科室：', data.applyDepartment || '')}
            {fieldRow('开证医师：', data.prescribingDoctorName || '')}
          </div>

          {/* 医生签字区：居右，无下划线，与底部分隔线间距≥40px */}
          <div
            style={{
              marginTop: 50,
              marginBottom: 40,
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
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
              }}
            >
              医生签字：
            </span>
            <div
              style={{
                width: 160,
                minWidth: 160,
                maxWidth: 160,
                height: 48,
                minHeight: 48,
                maxHeight: 48,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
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
