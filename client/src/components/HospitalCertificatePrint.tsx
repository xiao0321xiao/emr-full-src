import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import stampImg from '@client/src/assets/hospital-stamp.gif';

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
      lineHeight: 1.6,
      flexShrink: 0,
    }}
  >
    {children}
  </span>
);

/**
 * 下划线填空样式的字段值
 * 空值显示空白下划线（保持占位），不为"—"
 */
const UnderlineValue: React.FC<{
  value: string;
  width?: number | string;
  align?: 'left' | 'center';
  flex?: number | string;
}> = ({ value, width, align = 'center', flex }) => (
  <span
    style={{
      display: 'inline-block',
      flex: flex ?? undefined,
      minWidth: width ?? undefined,
      width: width ?? undefined,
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

const PlainValue: React.FC<{
  value: string;
  flex?: number | string;
}> = ({ value, flex }) => (
  <span
    style={{
      display: 'inline-block',
      flex: flex ?? undefined,
      textAlign: 'left',
      verticalAlign: 'baseline',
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

  // 表头：中文院名 + 英文院名 整体居中（旧版无院徽）
  const CN_FONT_SIZE = 24;
  const CN_TEXT = '奶龙国第一人民医院';
  const EN_TEXT = 'NAILONG FIRST PEOPLE\'S HOSPITAL';
  const CN_LETTER_SPACING = 2;
  // 中文块宽度（字 + 字距）
  const cnBlockWidth = Math.round(
    CN_TEXT.length * CN_FONT_SIZE + (CN_TEXT.length - 1) * CN_LETTER_SPACING
  );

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

  // 英文：Serif 大写，13px，字母间距拉开与中文视觉等宽
  const EN_FONT_SIZE = 13;
  const enFontStyle: React.CSSProperties = {
    fontFamily: "'Times New Roman', 'Palatino', Georgia, serif",
    fontSize: EN_FONT_SIZE,
    fontWeight: 600,
    color: '#000',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    lineHeight: 1.3,
    marginTop: 4,
    textAlign: 'justify',
    textAlignLast: 'justify',
    textJustify: 'inter-word',
    width: cnBlockWidth,
    display: 'block',
    height: Math.round(EN_FONT_SIZE * 1.6),
    whiteSpace: 'nowrap',
    overflow: 'visible',
  };

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* ===== 表头：中文院名 + 英文院名 整体居中（旧版无院徽） ===== */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <div style={cnFontStyle}>{CN_TEXT}</div>
          <div style={enFontStyle}>{EN_TEXT}</div>
        </div>

        {/* ===== 标题行：住院证（大字，居中偏左）+ 登记号（右对齐同行） ===== */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 8,
          }}
        >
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
              paddingLeft: '0.4em', // 抵消最后一个字的 letterSpacing 让视觉更居中
            }}
          >
            住　　院　　证
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 15,
              fontWeight: 'normal',
              color: '#000',
              whiteSpace: 'nowrap',
              textAlign: 'right',
              paddingBottom: 4,
              width: 160,
            }}
          >
            登记号：{data.registrationNo || ''}
          </div>
        </div>

        {/* ===== 横线 ===== */}
        <div style={{ borderBottom: '2px solid #000', marginBottom: 20 }} />

        {/* ===== 信息栏：标签等宽分散对齐，值横线等宽 ===== */}
        <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT, lineHeight: LINE_HEIGHT }}>
          {/* 第1行：姓名 / 性别 / 年龄 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '1em',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>姓名：</FieldLabel>
              <PlainValue value={data.patientName || ''} flex={1} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>性别：</FieldLabel>
              <PlainValue value={data.patientGender || ''} flex={1} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>年龄：</FieldLabel>
              <PlainValue value={data.patientAge ? `${data.patientAge}岁` : ''} flex={1} />
            </div>
          </div>

          {/* 第2行：联系电话 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '1em',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>联系电话：</FieldLabel>
              <UnderlineValue value={data.contactPhone || ''} flex={1} align="left" />
            </div>
          </div>

          {/* 第3行：联系人 / 联系人电话 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '1em',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>联系人：</FieldLabel>
              <PlainValue value={data.contactPerson || ''} flex={1} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>联系人电话：</FieldLabel>
              <PlainValue value={data.contactPersonPhone || ''} flex={1} />
            </div>
          </div>

          {/* 初步诊断：标签固定宽，值占剩余宽度，多行自然换行左对齐 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0,
              marginBottom: 14,
            }}
          >
            <FieldLabel>初步诊断：</FieldLabel>
            <span
              style={{
                flex: 1,
                minWidth: 0,
                display: 'inline-block',
                textAlign: 'justify',
                textAlignLast: 'justify',
                textJustify: 'inter-character',
                verticalAlign: 'baseline',
                lineHeight: 1.6,
                minHeight: 36,
                wordBreak: 'break-all',
                whiteSpace: 'pre-wrap',
              }}
            >
              {formatDiagnosisList(data.preliminaryDiagnosis) || '\u00A0'}
            </span>
          </div>

          {/* 预约科室 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 0,
              marginBottom: 14,
            }}
          >
            <FieldLabel>预约科室：</FieldLabel>
            <PlainValue value={data.appointmentDepartment || ''} flex={1} />
          </div>

          {/* 预约病区 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 0,
              marginBottom: 14,
            }}
          >
            <FieldLabel>预约病区：</FieldLabel>
            <PlainValue
              value={data.appointmentWard ? `${data.appointmentWard}${data.appointmentBed ? `  ${data.appointmentBed}床` : ''}` : ''}
              flex={1}
            />
          </div>

          {/* 门诊日期 / 病情 / 是否日间 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '1em',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>门诊日期：</FieldLabel>
              <PlainValue value={formatDate(data.outpatientDate)} flex={1} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>病情：</FieldLabel>
              <PlainValue value={conditionLabel(data.condition)} flex={1} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>是否日间：</FieldLabel>
              <PlainValue value={data.isDaycare ? '是' : '否'} flex={1} />
            </div>
          </div>

          {/* 住院押金 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 0,
              marginBottom: 14,
            }}
          >
            <FieldLabel>住院押金：</FieldLabel>
            <UnderlineValue value={data.depositAmount != null ? String(data.depositAmount) : ''} width={140} align="center" />
            <span style={{ marginLeft: 8, whiteSpace: 'nowrap', verticalAlign: 'baseline' }}>元</span>
          </div>

          {/* 申请科室 / 开证医师 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '1em',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>申请科室：</FieldLabel>
              <PlainValue value={data.applyDepartment || ''} flex={1} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, minWidth: 0 }}>
              <FieldLabel>开证医师：</FieldLabel>
              <PlainValue value={data.prescribingDoctorName || ''} flex={1} />
            </div>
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
          {/* 签字 + 日期组：右下角，只显示开证医师一个人的签名 */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 12,
              position: 'relative',
              zIndex: 1,
            }}
          >
            {/* 医生签字行 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                fontSize: FONT_SIZE,
                fontFamily: FONT,
                color: '#000',
              }}
            >
              <FieldLabel>医生签字：</FieldLabel>
              <div
                style={{
                  position: 'relative',
                  width: 160,
                  height: 50,
                  borderBottom: '1px solid #000',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                }}
              >
                {/* 签名图：在横线上方居中，不压线；加载失败时隐藏，显示手写体姓名兜底 */}
                {data.doctorSignature ? (
                  <>
                    <Image
                      src={data.doctorSignature}
                      alt="医生签名"
                      placeholder="empty"
                      style={{
                        height: 36,
                        maxHeight: 36,
                        width: 'auto',
                        maxWidth: '100%',
                        objectFit: 'contain',
                        backgroundColor: 'transparent',
                        display: 'block',
                        position: 'absolute',
                        bottom: 2,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 1,
                      }}
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement | null;
                        if (fallback) fallback.style.display = 'block';
                      }}
                    />
                    <span
                      style={{
                        display: 'none',
                        fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                        fontSize: 26,
                        color: '#000',
                        position: 'absolute',
                        bottom: 2,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        lineHeight: 1,
                        zIndex: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {data.prescribingDoctorName || ''}
                    </span>
                  </>
                ) : (
                  <span
                    style={{
                      fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                      fontSize: 26,
                      color: '#000',
                      position: 'absolute',
                      bottom: 2,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      lineHeight: 1,
                      zIndex: 1,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {data.prescribingDoctorName || ''}
                  </span>
                )}
              </div>
            </div>

            {/* 日期行 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                fontSize: FONT_SIZE,
                fontFamily: FONT,
                color: '#000',
              }}
            >
              <FieldLabel>日　　期：</FieldLabel>
              <div
                style={{
                  width: 160,
                  height: 28,
                  borderBottom: '1px solid #000',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  textAlign: 'center',
                  paddingBottom: 1,
                  lineHeight: 1.6,
                }}
              >
                <span style={{ fontSize: FONT_SIZE - 2 }}>
                  {formatDate(data.outpatientDate) || '\u00A0'}
                </span>
              </div>
            </div>
          </div>

          {/* 医院业务专用章：右下角签名区右上方，不压住签名和日期 */}
          {stamped && (
            <Image
              src={stampImg}
              alt="医院业务专用章"
              placeholder="empty"
              style={{
                position: 'absolute',
                right: 20,
                top: -30,
                width: '42mm',
                height: '42mm',
                zIndex: 0,
                opacity: 0.9,
                pointerEvents: 'none',
                objectFit: 'contain',
              }}
            />
          )}
        </div>

        {/* ===== 底部横线 ===== */}
        <div style={{ borderTop: '1px solid #000', marginTop: 20 }} className="no-break-inside" />
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
