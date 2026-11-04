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

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 顶部区域：医院名 + 住院证（均居中），登记号（右上角小字号） */}
        <div style={{ position: 'relative', marginBottom: 4 }}>
          {/* 医院名称 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Image
              src={nailongEmblem}
              alt="院徽"
              style={{
                width: 67,
                height: 67,
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <div style={{ width: 420 }}>
              <div
                style={{
                  fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: '3px',
                  lineHeight: 1.3,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  display: 'block',
                }}
              >
                奶龙国第一人民医院
              </div>
              <div
                style={{
                  fontFamily: '"Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", "Lucida Calligraphy", "Edwardian Script ITC", cursive',
                  fontSize: 13,
                  fontWeight: 600,
                  fontStyle: 'italic',
                  color: '#000',
                  letterSpacing: '0.5px',
                  lineHeight: 1.4,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  marginTop: 3,
                  width: '100%',
                  display: 'block',
                }}
              >
                THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
              </div>
            </div>
          </div>
          {/* 住院证标题行：包含居中的住院证 + 右侧登记号 */}
          <div
            style={{
              position: 'relative',
              marginTop: 8,
              minHeight: 51,
            }}
          >
            {/* 住院证：绝对居中 */}
            <div
              style={{
                fontFamily: 'SimHei, "黑体", sans-serif',
                fontSize: 20,
                fontWeight: 'bold',
                color: '#000',
                letterSpacing: '0.15em',
                lineHeight: 1.5,
                textAlign: 'center',
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
                bottom: 0,
                whiteSpace: 'nowrap',
              }}
            >
              住院证
            </div>
            {/* 登记号：右侧小字号，不影响标题居中 */}
            <div
              style={{
                position: 'absolute',
                right: 0,
                bottom: 6,
                fontFamily: FONT,
                fontSize: 14,
                fontWeight: 'normal',
                color: '#000',
                whiteSpace: 'nowrap',
                textAlign: 'right',
              }}
            >
              登记号：{data.registrationNo || ''}
            </div>
          </div>
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 12, marginBottom: 20 }} />

        {/* 内容区：逐行字段，大部分无下划线 */}
        <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT }}>
          {/* 第1行：姓名 / 性别 / 年龄（无下划线） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            <span style={{ display: 'inline-block', width: '34%' }}>
              姓{'　'}{'　'}名：{data.patientName || ''}
            </span>
            <span style={{ display: 'inline-block', width: '30%', paddingLeft: '1em' }}>
              性别：{data.patientGender || ''}
            </span>
            <span style={{ display: 'inline-block', width: '30%', paddingLeft: '1em' }}>
              年龄：{data.patientAge || ''}岁
            </span>
          </div>

          {/* 第2行：联系电话（无下划线） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            联系电话：{data.contactPhone || ''}
          </div>

          {/* 第3行：联系人 / 联系人电话（无下划线） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            <span style={{ display: 'inline-block', width: '48%' }}>
              联 {' '}系 {' '}人：{data.contactPerson || ''}
            </span>
            <span style={{ display: 'inline-block', width: '48%' }}>
              联系人电话：{data.contactPersonPhone || ''}
            </span>
          </div>

          {/* 第4行：初步诊断（分号分隔，无序号） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            {formatDiagnosisList(data.preliminaryDiagnosis) ? (
              <>
                <span>初步诊断：</span>
                <span>{formatDiagnosisList(data.preliminaryDiagnosis)}</span>
              </>
            ) : (
              '初步诊断：'
            )}
          </div>

          {/* 第5行：预约科室（无下划线） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            预约科室：{data.appointmentDepartment || ''}
          </div>

          {/* 第6行：预约病区（无下划线） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            预约病区：{data.appointmentWard || ''}
            {data.appointmentBed ? `  床位：${data.appointmentBed}床` : ''}
          </div>

          {/* 第7行：门诊日期 / 病情 / 是否日间（无下划线，三项同行，flex布局） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT, display: 'flex', alignItems: 'baseline' }}>
            <span style={{ whiteSpace: 'nowrap' }}>
              门诊日期：{formatDate(data.outpatientDate)}
            </span>
            <span style={{ marginLeft: 40, whiteSpace: 'nowrap' }}>
              病情：{conditionLabel(data.condition)}
            </span>
            <span style={{ marginLeft: 40, whiteSpace: 'nowrap' }}>
              是否日间：{data.isDaycare ? '是' : '否'}
            </span>
          </div>

          {/* 第8行：住院押金（有下划线，值在横线上） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            <span style={{ display: 'inline-block', verticalAlign: 'bottom' }}>住院押金：</span>
            <span
              style={{
                display: 'inline-block',
                minWidth: 140,
                borderBottom: '1px solid #000',
                textAlign: 'center',
                verticalAlign: 'bottom',
                paddingBottom: 2,
              }}
            >
              {data.depositAmount != null ? data.depositAmount : '\u00A0'}
            </span>
            <span style={{ display: 'inline-block', marginLeft: 4, verticalAlign: 'bottom' }}>元</span>
          </div>

          {/* 第9行：申请科室 / 开证医师（无下划线） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            <span style={{ display: 'inline-block', width: '48%' }}>
              申请科室：{data.applyDepartment || ''}
            </span>
            <span style={{ display: 'inline-block', width: '48%' }}>
              开证医师：{data.prescribingDoctorName || ''}
            </span>
          </div>

          {/* 医生签字 + 印章区：印章右下角绝对定位，5cm 直径完整显示不裁切 */}
          <div
            style={{
              marginTop: 30,
              position: 'relative',
              minHeight: '55mm',
              overflow: 'visible',
            }}
            className="no-break-inside"
          >
            {/* 医生签字：横线居右，签名居中在横线内 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: FONT_SIZE,
                    color: '#000',
                    fontWeight: 500,
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    lineHeight: LINE_HEIGHT,
                  }}
                >
                  医生签字：
                </span>
                {data.doctorSignature ? (
                  <Image
                    src={data.doctorSignature}
                    alt="医生签名"
                    style={{
                      maxHeight: '30px',
                      height: '30px',
                      width: 'auto',
                      objectFit: 'contain',
                      backgroundColor: 'transparent',
                      display: 'block',
                      flexShrink: 0,
                      zIndex: 1,
                      marginLeft: '20px',
                    }}
                  />
                ) : (
                  <span
                    style={{
                      fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                      fontSize: 26,
                      color: '#000',
                      whiteSpace: 'nowrap',
                      zIndex: 1,
                      marginLeft: '20px',
                    }}
                  >
                    {data.prescribingDoctorName || ''}
                  </span>
                )}
              </div>
            </div>

            {/* 医院业务专用章：5cm 直径，右下角，不被任何容器裁切 */}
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
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 30 }} className="no-break-inside" />
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
