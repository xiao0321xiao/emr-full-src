import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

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
  let parts: string[] = stripped.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  parts = parts.flatMap((p) =>
    p.split(/[；;、]/).map((s) => s.trim()).filter(Boolean)
  );
  parts = parts.map((p) => p.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = parts.filter((p) => {
    const key = p.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return unique.join('； ');
};

// 标签统一宽度（约 5 个汉字 + 冒号，分散对齐后冒号位置一致）
const LABEL_WIDTH = '5em';

/**
 * 等宽分散对齐标签
 * 所有标签（2 字、3 字、4 字）放入相同宽度容器，
 * 用 text-align: justify 让文字拉开，冒号始终靠右对齐
 */
const FieldLabel: React.FC<{ children: string }> = ({ children }) => (
  <span
    style={{
      display: 'inline-block',
      width: LABEL_WIDTH,
      minWidth: LABEL_WIDTH,
      textAlign: 'justify',
      textAlignLast: 'justify',
      textJustify: 'inter-character',
      whiteSpace: 'nowrap',
      verticalAlign: 'baseline',
      lineHeight: 2.0,
      flexShrink: 0,
    }}
  >
    {children}
  </span>
);

/**
 * 下划线填空样式的字段值
 * 空值显示空白下划线（保持占位）
 */
const UnderlineValue: React.FC<{
  value: string;
  width?: number | string;
  align?: 'left' | 'center';
  flex?: number | string;
  noWrap?: boolean;
}> = ({ value, width, align = 'left', flex, noWrap = true }) => (
  <span
    style={{
      display: 'inline-block',
      flex: flex ?? undefined,
      minWidth: width ?? undefined,
      width: width ?? undefined,
      borderBottom: '1px solid #000',
      textAlign: align,
      verticalAlign: 'baseline',
      paddingBottom: 2,
      lineHeight: 2.0,
      wordBreak: 'normal',
      overflowWrap: 'normal',
      whiteSpace: noWrap ? 'nowrap' : 'normal',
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
  const FONT_SIZE = 15;
  const LINE_HEIGHT = 2.0;
  const ROW_GAP = 0; // 行间无分隔线，行间距由行高决定

  // 当 embedded=true 时由外部容器控制尺寸和 padding
  const outerStyle: React.CSSProperties = embedded
    ? {
        width: '100%',
        minHeight: '100%',
        background: '#fff',
        color: '#000',
        boxSizing: 'border-box',
        position: 'relative',
        fontFamily: FONT,
        fontSize: FONT_SIZE,
        lineHeight: LINE_HEIGHT,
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
        fontFamily: FONT,
        fontSize: FONT_SIZE,
        lineHeight: LINE_HEIGHT,
      };

  // ===== 页眉常量（与门诊病历风格一致：院徽 + 中文院名 + 英文院名） =====
  const EMBLEM_SIZE = 42;
  const CN_FONT_SIZE = 30;
  const CN_TEXT = '奶龙国第一人民医院';
  const EN_TEXT = 'THE FIRST PEOPLE\'S HOSPITAL OF NAILONG';
  const EN_FONT_SIZE = 11;
  // 中文块宽度（字宽近似字号）
  const cnBlockWidth = Math.round(CN_TEXT.length * CN_FONT_SIZE);

  return (
    <div className={className}>
      <div style={outerStyle}>
        {/* ===== 页眉：院徽 + 中文院名 + 英文院名（整体水平居中） ===== */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            marginBottom: 8,
          }}
        >
          <Image
            src={nailongEmblem}
            alt="院徽"
            placeholder="empty"
            style={{
              width: EMBLEM_SIZE,
              height: EMBLEM_SIZE,
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
              display: 'block',
            }}
          />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              flexShrink: 0,
              width: cnBlockWidth,
            }}
          >
            <div
              style={{
                fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
                fontSize: CN_FONT_SIZE,
                fontWeight: 'bold',
                color: '#000',
                lineHeight: 1.2,
                height: Math.round(CN_FONT_SIZE * 1.25),
                whiteSpace: 'nowrap',
                flexShrink: 0,
                textAlign: 'center',
              }}
            >
              {CN_TEXT}
            </div>
            <div
              style={{
                fontFamily: "'Times New Roman', 'Palatino', Georgia, serif",
                fontSize: EN_FONT_SIZE,
                fontWeight: 'normal',
                color: '#000',
                lineHeight: 1.2,
                marginTop: 3,
                height: Math.round(EN_FONT_SIZE * 1.6),
                whiteSpace: 'nowrap',
                flexShrink: 0,
                textAlign: 'justify',
                textAlignLast: 'justify',
                textJustify: 'inter-word',
                letterSpacing: 0.3,
              }}
            >
              {EN_TEXT}
            </div>
          </div>
        </div>

        {/* ===== 标题行：左侧「住院证」 + 右侧「登记号」 ===== */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: 10,
            marginBottom: 6,
          }}
          className="no-break-inside"
        >
          {/* 左侧：住院证 */}
          <div
            style={{
              fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
              fontSize: 24,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: '0.5em',
              paddingLeft: '0.5em',
              lineHeight: 1.3,
            }}
          >
            住　院　证
          </div>
          {/* 右侧：登记号 */}
          <div
            style={{
              fontSize: FONT_SIZE,
              fontFamily: FONT,
              color: '#000',
              lineHeight: LINE_HEIGHT,
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'baseline',
              paddingBottom: 2,
            }}
          >
            <span style={{ marginRight: 4 }}>登记号：</span>
            <span
              style={{
                display: 'inline-block',
                minWidth: 120,
                borderBottom: '1px solid #000',
                textAlign: 'center',
                paddingBottom: 2,
              }}
            >
              {data.registrationNo || '\u00A0'}
            </span>
          </div>
        </div>

        {/* ===== 标题下方唯一一条通栏横线 ===== */}
        <div style={{ borderBottom: '1px solid #000', marginBottom: 14 }} />

        {/* ===== 字段区域 ===== */}
        <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT, lineHeight: LINE_HEIGHT }}>
          {/* 第1行：姓名 / 性别 / 年龄 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '1.5em',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>姓名：</FieldLabel>
              <UnderlineValue value={data.patientName || ''} flex={1} align="left" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>性别：</FieldLabel>
              <UnderlineValue value={data.patientGender || ''} flex={1} align="left" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>年龄：</FieldLabel>
              <UnderlineValue value={data.patientAge ? `${data.patientAge}岁` : ''} flex={1} align="left" />
            </div>
          </div>

          {/* 第2行：联系电话 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>联系电话：</FieldLabel>
              <UnderlineValue value={data.contactPhone || ''} flex={1} align="left" />
            </div>
          </div>

          {/* 第3行：联系人 / 联系人电话 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '1.5em',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>联系人：</FieldLabel>
              <UnderlineValue value={data.contactPerson || ''} flex={1} align="left" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>联系人电话：</FieldLabel>
              <UnderlineValue value={data.contactPersonPhone || ''} flex={1} align="left" />
            </div>
          </div>

          {/* 第4行：初步诊断（整段多行，第二行悬挂缩进） */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0,
            }}
          >
            <FieldLabel>初步诊断：</FieldLabel>
            <span
              style={{
                flex: 1,
                minWidth: 0,
                display: 'inline-block',
                borderBottom: '1px solid #000',
                verticalAlign: 'baseline',
                lineHeight: LINE_HEIGHT,
                minHeight: Math.round(FONT_SIZE * LINE_HEIGHT * 2),
                paddingBottom: 2,
                wordBreak: 'normal',
                overflowWrap: 'normal',
                whiteSpace: 'pre-wrap',
                textAlign: 'left',
                textIndent: 0,
                // 第二行悬挂缩进：padding-left + 负 textIndent 实现
                paddingLeft: 0,
              }}
            >
              {formatDiagnosisList(data.preliminaryDiagnosis) || '\u00A0'}
            </span>
          </div>

          {/* 第5行：预约科室 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
            }}
          >
            <FieldLabel>预约科室：</FieldLabel>
            <UnderlineValue value={data.appointmentDepartment || ''} flex={1} align="left" />
          </div>

          {/* 第6行：预约病区 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
            }}
          >
            <FieldLabel>预约病区：</FieldLabel>
            <UnderlineValue
              value={data.appointmentWard ? `${data.appointmentWard}${data.appointmentBed ? `  ${data.appointmentBed}床` : ''}` : ''}
              flex={1}
              align="left"
            />
          </div>

          {/* 第7行：门诊日期 / 病情 / 是否日间 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '1.5em',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>门诊日期：</FieldLabel>
              <UnderlineValue value={formatDate(data.outpatientDate)} flex={1} align="left" noWrap />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>病情：</FieldLabel>
              <UnderlineValue value={conditionLabel(data.condition)} flex={1} align="left" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>是否日间：</FieldLabel>
              <UnderlineValue value={data.isDaycare ? '是' : '否'} flex={1} align="left" />
            </div>
          </div>

          {/* 第8行：住院押金 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
            }}
          >
            <FieldLabel>住院押金：</FieldLabel>
            <UnderlineValue value={data.depositAmount != null ? String(data.depositAmount) : ''} width={140} align="center" />
            <span style={{ marginLeft: 8, whiteSpace: 'nowrap', verticalAlign: 'baseline' }}>元</span>
          </div>

          {/* 第9行：申请科室 / 开证医师 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '1.5em',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>申请科室：</FieldLabel>
              <UnderlineValue value={data.applyDepartment || ''} flex={1} align="left" />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
              <FieldLabel>开证医师：</FieldLabel>
              <UnderlineValue value={data.prescribingDoctorName || ''} flex={1} align="left" />
            </div>
          </div>
        </div>

        {/* ===== 签名区（右下，签名居中于横线） ===== */}
        <div
          style={{
            marginTop: 40,
            position: 'relative',
            minHeight: '50mm',
            overflow: 'visible',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          className="no-break-inside"
        >
          {/* 医院业务专用章 */}
          {stamped && (
            <Image
              src={stampImg}
              alt="医院业务专用章"
              placeholder="empty"
              style={{
                position: 'absolute',
                right: 20,
                top: -20,
                width: '42mm',
                height: '42mm',
                zIndex: 0,
                opacity: 0.9,
                pointerEvents: 'none',
                objectFit: 'contain',
              }}
            />
          )}
          {/* 右下角签名区 */}
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 10,
            }}
          >
            {/* 医生签字行 */}
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <span
                style={{
                  width: '5em',
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  textJustify: 'inter-character',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  lineHeight: LINE_HEIGHT,
                }}
              >
                医生签字：
              </span>
              <span
                style={{
                  width: 180,
                  height: 40,
                  position: 'relative',
                  borderBottom: '1px solid #000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {data.doctorSignature ? (
                  <Image
                    src={data.doctorSignature}
                    alt="医生签字"
                    placeholder="empty"
                    style={{
                      position: 'absolute',
                      bottom: 2,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      maxWidth: '80%',
                      maxHeight: 34,
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      background: 'transparent',
                      pointerEvents: 'none',
                    }}
                  />
                ) : data.prescribingDoctorName ? (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 2,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontFamily: FONT,
                      fontSize: FONT_SIZE,
                      color: '#000',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {data.prescribingDoctorName}
                  </span>
                ) : null}
              </span>
            </div>
            {/* 日期行 */}
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <span
                style={{
                  width: '5em',
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  textJustify: 'inter-character',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  lineHeight: LINE_HEIGHT,
                }}
              >
                日　期：
              </span>
              <span
                style={{
                  width: 180,
                  height: 36,
                  position: 'relative',
                  borderBottom: '1px solid #000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontFamily: FONT,
                    fontSize: FONT_SIZE,
                    color: '#000',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatDate(data.outpatientDate)}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* ===== 页尾通栏横线 ===== */}
        <div style={{ borderTop: '1px solid #000', marginTop: 16 }} />
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
