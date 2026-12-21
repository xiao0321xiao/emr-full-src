import React from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import stampImg from '@client/src/assets/hospital-stamp.png';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { CERT_STAMP_SIZE_MM, resolveCertificateRegNo, resolveWardName, stripDeptHierarchyPrefix } from '@client/src/utils/certificate-constants';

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
 * 科室/病区名去掉层级前缀：历史数据里存成
 * 「精神病学科·精神病学科·精神病学科·精神科一病区」，打印只保留末级「精神科一病区」。
 * 只有单级名称（如「临床心理二病区」「一病区」）时原样返回，不做猜测。
 */
const stripDeptPrefix = stripDeptHierarchyPrefix;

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
  // 后端未存登记号时与门诊/ HIS 列表同口径派生（ZZ + 记录 id 后 8 位），避免预览/打印/导出出现空登记号
  const regNo = resolveCertificateRegNo(data);
  const FONT_SIZE = 22;
  const LINE_HEIGHT = 1.8;
  /* 签名图源：后端入库的签名（多为空，超长 base64 不入库）→ 本地签名库按开证医师姓名取真迹；
     两处都没有时才退回楷体姓名文字，避免出现「只有名字没有签名」的空白观感 */
  const signatureSrc = (() => {
    const saved = String(data.doctorSignature || '').trim();
    if (saved) return saved;
    const name = String(data.prescribingDoctorName || '').trim();
    return name ? getDoctorSignature(name) : '';
  })();

  const outerStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: '210mm',
    minHeight: '297mm',
    padding: '20mm 18mm',
    boxSizing: 'border-box',
    color: '#000',
    fontFamily: FONT,
    fontSize: FONT_SIZE,
    lineHeight: LINE_HEIGHT,
    position: 'relative',
  };

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div id="admission-cert-paper" style={outerStyle}>
        {/* 顶部区域：医院名 + 住院证（均居中），登记号（右上角小字号） */}
        <div style={{ position: 'relative', textAlign: 'center', marginBottom: 4 }}>
          {/* 医院名称 */}
          <div
            style={{
              fontFamily: 'SimHei, "黑体", sans-serif',
              fontSize: 28,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: '1px',
              lineHeight: 1.3,
              textAlign: 'center',
              whiteSpace: 'nowrap',
              paddingRight: 0,
              paddingLeft: 0,
            }}
          >
            奶龙国奶蛙市第一人民医院
          </div>
          {/* 医院英文副标题 */}
          <div
            style={{
              fontFamily: "'Palatino', 'Palatino Linotype', Georgia, 'Times New Roman', serif",
              fontSize: 11,
              fontWeight: 'normal',
              color: '#000',
              letterSpacing: '1px',
              lineHeight: 1.4,
              textAlign: 'center',
              whiteSpace: 'nowrap',
              paddingRight: 0,
              paddingLeft: 0,
              marginTop: 4,
            }}
          >
            NAILONGGUO NAIWA CITY FIRST PEOPLE&apos;S HOSPITAL
          </div>
          {/* 住院证标题行：登记号单独占一行靠右，避免与居中标题重叠 */}
          <div
            style={{
              position: 'relative',
              marginTop: 6,
            }}
          >
            <div
              style={{
                fontFamily: FONT,
                fontSize: 13,
                fontWeight: 'normal',
                color: '#000',
                lineHeight: 1.2,
                textAlign: 'right',
                whiteSpace: 'nowrap',
                marginBottom: 2,
              }}
            >
              登记号：{regNo}
            </div>
            {/* 住院证：居中 */}
            <div
              style={{
                fontFamily: FONT,
                fontSize: 34,
                fontWeight: 'bold',
                color: '#000',
                letterSpacing: '0.8em',
                lineHeight: 1.5,
                paddingLeft: '0.8em',
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              住&nbsp;院&nbsp;证
            </div>
          </div>
        </div>

        {/* 顶部横线：用实体色块而不是空 div 的 border-bottom。
            导出图片/打印的清理逻辑会把「高度≤6px 且只有 border-bottom 的空元素」当占位下划线删掉，
            这条标题横线曾被一并删掉，改成有高度有背景色的实线后不会再被误删 */}
        <div
          style={{
            height: 3,
            lineHeight: '3px',
            fontSize: 0,
            backgroundColor: '#000',
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact',
            marginTop: 12,
            marginBottom: 20,
          }}
        />

        {/* 内容区：逐行字段，大部分无下划线 */}
        <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT }}>
          {/* 第1行：姓名 / 性别 / 年龄（无下划线，姓名单行不折行） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            <span style={{ display: 'inline-block', width: '42%', whiteSpace: 'nowrap' }}>
              姓{'　'}{'　'}名：{data.patientName || ''}
            </span>
            <span style={{ display: 'inline-block', width: '27%', paddingLeft: '1em', whiteSpace: 'nowrap' }}>
              性别：{data.patientGender || ''}
            </span>
            <span style={{ display: 'inline-block', width: '27%', paddingLeft: '1em', whiteSpace: 'nowrap' }}>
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
            预约科室：{stripDeptPrefix(data.appointmentDepartment)}
          </div>

          {/* 第6行：预约病区（无下划线） */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            预约病区：{resolveWardName(data.appointmentWard, data.appointmentDepartment)}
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
          {data.greenChannel ? (
            <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
              绿色通道：是
            </div>
          ) : null}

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

          {/* 第9行：申请科室 / 开证医师（无下划线）；公章盖在开证医师姓名正中间 */}
          <div style={{ marginBottom: 18, lineHeight: LINE_HEIGHT }}>
            <span style={{ display: 'inline-block', width: '48%' }}>
              申请科室：{data.applyDepartment || ''}
            </span>
            <span style={{ display: 'inline-block', width: '48%', whiteSpace: 'nowrap' }}>
              开证医师：
              <span
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: `${FONT_SIZE}px`,
                  verticalAlign: 'text-bottom',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ position: 'relative', zIndex: 1, lineHeight: 1 }}>
                  {data.prescribingDoctorName || ''}
                </span>
                {stamped && (
                  <img
                    src={stampImg}
                    alt="医院业务专用章"
                    style={{
                      position: 'absolute',
                      left: 'calc(50% + 0.09em)',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: `${CERT_STAMP_SIZE_MM}mm`,
                      height: `${CERT_STAMP_SIZE_MM}mm`,
                      maxWidth: 'none',
                      zIndex: 0,
                      opacity: 0.82,
                      mixBlendMode: 'multiply',
                      pointerEvents: 'none',
                      objectFit: 'contain',
                    }}
                  />
                )}
              </span>
            </span>
          </div>

          {/* 医生签字区：印章已移到第9行开证医师姓名上，此处只放签名 */}
          <div
            style={{
              marginTop: 10,
              position: 'relative',
              minHeight: '40mm',
              overflow: 'visible',
            }}
            className="no-break-inside"
          >
            {/* 医生签字：居右，签名在右侧 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: FONT_SIZE,
                    color: '#000',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    lineHeight: LINE_HEIGHT,
                  }}
                >
                  医生签字：
                </span>
                {signatureSrc ? (
                  <img
                    src={signatureSrc}
                    alt={`${data.prescribingDoctorName || '医生'}签名`}
                    style={{
                      maxHeight: '40px',
                      height: '40px',
                      width: 'auto',
                      maxWidth: '180px',
                      objectFit: 'contain',
                      backgroundColor: 'transparent',
                      display: 'block',
                      flexShrink: 0,
                      zIndex: 1,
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
                    }}
                  >
                    {data.prescribingDoctorName || ''}
                  </span>
                )}
              </div>
            </div>

            {/* 签字行下方整行横线 */}
            <div
              style={{
                width: '100%',
                borderTop: '2px solid #000',
                marginTop: '6px',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
