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

const FONT = '"SimSun", "宋体", serif';
const FONT_SIZE = 15;
const LINE_HEIGHT = 2.0;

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
      lineHeight: LINE_HEIGHT,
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
  // 值为 4 个全角空格的宽度（用于诊断悬挂缩进）
  const HANGING_INDENT = '4em';

  return (
    <div
      className={className}
      style={{
        fontFamily: FONT,
        fontSize: FONT_SIZE,
        lineHeight: LINE_HEIGHT,
        color: '#000',
        position: 'relative',
      }}
    >
      {/* ===== 页眉 ===== */}
      <div style={{ position: 'relative', marginBottom: 4 }}>
        {/* 标题：住　院　证，24px、居中、字距 0.3em */}
        <div
          style={{
            fontSize: 24,
            fontWeight: 'normal',
            textAlign: 'center',
            letterSpacing: '0.3em',
            fontFamily: FONT,
            color: '#000',
            lineHeight: 1.5,
            whiteSpace: 'nowrap',
          }}
        >
          住　院　证
        </div>
        {/* 标题右侧：登记号 */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: FONT_SIZE,
            color: '#000',
            textAlign: 'right',
            whiteSpace: 'nowrap',
            fontFamily: FONT,
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          <span style={{ marginRight: 4 }}>登记号：</span>
          <span
            style={{
              display: 'inline-block',
              width: 180,
              borderBottom: '1px solid #000',
              textAlign: 'left',
              paddingBottom: 2,
              lineHeight: LINE_HEIGHT,
            }}
          >
            {data.registrationNo || '\u00A0'}
          </span>
        </div>
      </div>

      {/* ===== 标题下方通栏横线（全纸第 1 条） ===== */}
      <div style={{ borderBottom: '1px solid #000', marginBottom: 6 }} />

      {/* ===== 字段区域（逐行排列，行间无横线） ===== */}
      <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT, lineHeight: LINE_HEIGHT }}>
        {/* 第1行：姓　　名 / 性　　别 / 年　　龄 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '1.5em',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>姓　　名：</span>
            <UnderlineValue value={data.patientName || ''} flex={1} align="left" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>性　　别：</span>
            <UnderlineValue value={data.patientGender || ''} flex={1} align="left" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>年　　龄：</span>
            <UnderlineValue value={data.patientAge ? `${data.patientAge}岁` : ''} flex={1} align="left" />
          </div>
        </div>

        {/* 第2行：联 系 电 话 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>联 系 电 话：</span>
            <UnderlineValue value={data.contactPhone || ''} flex={1} align="left" />
          </div>
        </div>

        {/* 第3行：联 系 人 / 联系人电话 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '1.5em',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>联 系 人：</span>
            <UnderlineValue value={data.contactPerson || ''} flex={1} align="left" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>联系人电话：</span>
            <UnderlineValue value={data.contactPersonPhone || ''} flex={1} align="left" />
          </div>
        </div>

        {/* 第4行：初 步 诊 断（多行时第二行起悬挂缩进 4 个全角空格） */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 0,
          }}
        >
          <span style={{ whiteSpace: 'nowrap', flexShrink: 0, alignSelf: 'flex-start' }}>
            初 步 诊 断：
          </span>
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
              // 第二行悬挂缩进：padding-left + 负 textIndent 实现
              paddingLeft: HANGING_INDENT,
              textIndent: `-${HANGING_INDENT}`,
            }}
          >
            {formatDiagnosisList(data.preliminaryDiagnosis) || '\u00A0'}
          </span>
        </div>

        {/* 第5行：预 约 科 室 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>预 约 科 室：</span>
          <UnderlineValue value={data.appointmentDepartment || ''} flex={1} align="left" />
        </div>

        {/* 第6行：预 约 病 区 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>预 约 病 区：</span>
          <UnderlineValue
            value={
              data.appointmentWard
                ? `${data.appointmentWard}${data.appointmentBed ? `  ${data.appointmentBed}床` : ''}`
                : ''
            }
            flex={1}
            align="left"
          />
        </div>

        {/* 第7行：门 诊 日 期 / 病情 / 是否日间（保证一行不折行） */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '1.5em',
            whiteSpace: 'nowrap',
            flexWrap: 'nowrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>门 诊 日 期：</span>
            <UnderlineValue value={formatDate(data.outpatientDate)} flex={1} align="left" noWrap />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>病情：</span>
            <UnderlineValue value={conditionLabel(data.condition)} flex={1} align="left" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>是否日间：</span>
            <UnderlineValue value={data.isDaycare ? '是' : '否'} flex={1} align="left" />
          </div>
        </div>

        {/* 第8行：住 院 押 金（数字写在横线上，后跟「元」） */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>住 院 押 金：</span>
          <UnderlineValue
            value={data.depositAmount != null ? String(data.depositAmount) : ''}
            width={140}
            align="left"
          />
          <span style={{ marginLeft: 8, whiteSpace: 'nowrap', verticalAlign: 'baseline' }}>元</span>
        </div>

        {/* 第9行：申 请 科 室 / 开证医师 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '1.5em',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>申 请 科 室：</span>
            <UnderlineValue value={data.applyDepartment || ''} flex={1} align="left" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', flex: 1, minWidth: 0 }}>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>开证医师：</span>
            <UnderlineValue value={data.prescribingDoctorName || ''} flex={1} align="left" />
          </div>
        </div>
      </div>

      {/* ===== 签名区（右下） ===== */}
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
        {/* 印章：盖在右下签名区上方，42mm × 42mm，透明度 0.9 */}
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
            gap: 6,
          }}
        >
          {/* 医生签名行：横线约 180px，签名图 / 打印体姓名居中于横线上方 */}
          <div style={{ position: 'relative', width: 180, textAlign: 'center' }}>
            {/* 签名图或打印体姓名，居中于横线上方 */}
            <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {data.doctorSignature ? (
                <Image
                  src={data.doctorSignature}
                  alt="医生签字"
                  placeholder="empty"
                  style={{
                    maxWidth: '80%',
                    maxHeight: 36,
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
                    fontFamily: FONT,
                    fontSize: FONT_SIZE,
                    color: '#000',
                    whiteSpace: 'nowrap',
                    lineHeight: 1,
                  }}
                >
                  {data.prescribingDoctorName}
                </span>
              ) : null}
            </div>
            {/* 签名横线 */}
            <div style={{ borderBottom: '1px solid #000', width: 180 }} />
          </div>

          {/* 日期：右对齐，YYYY-MM-DD，在签名横线下方 */}
          <div style={{ width: 180, textAlign: 'right', fontSize: FONT_SIZE, fontFamily: FONT }}>
            {formatDate(data.outpatientDate)}
          </div>
        </div>
      </div>

      {/* ===== 页尾通栏横线（全纸第 2 条也是最后一条） ===== */}
      <div style={{ borderTop: '1px solid #000', marginTop: 16 }} />
    </div>
  );
};

export default HospitalCertificatePrint;
