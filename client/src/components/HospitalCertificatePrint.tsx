import React from 'react';
import { Image } from '@client/src/components/ui/image';
import type { HospitalCertificate } from '@shared/api.interface';
import { translateDiagnosisString } from '@client/src/utils/icd-diagnosis-map';

interface HospitalCertificatePrintProps {
  data: HospitalCertificate;
  className?: string;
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

const FieldLine: React.FC<{
  label: string;
  value: string;
  width?: string | number;
  labelWidth?: string | number;
  suffix?: string;
}> = ({ label, value, width = 'auto', labelWidth = 'auto', suffix = '' }) => (
  <div
    style={{
      display: 'inline-block',
      width: typeof width === 'number' ? `${width}px` : width,
      verticalAlign: 'bottom',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
      <span
        style={{
          fontFamily: '"SimSun", "宋体", serif',
          fontSize: 22,
          color: '#000',
          width: typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth,
          flexShrink: 0,
          whiteSpace: 'nowrap',
          lineHeight: 1.4,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: '"SimSun", "宋体", serif',
          fontSize: 22,
          color: '#000',
          flex: 1,
          borderBottom: '1px solid #000',
          minHeight: 32,
          lineHeight: 1.4,
          textAlign: 'left',
          paddingLeft: 2,
        }}
      >
        {value || '\u00A0'}
      </span>
      {suffix && (
        <span
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            fontSize: 22,
            color: '#000',
            marginLeft: 4,
            flexShrink: 0,
            lineHeight: 1.4,
            paddingBottom: 1,
          }}
        >
          {suffix}
        </span>
      )}
    </div>
  </div>
);

export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  className = '',
}) => {
  return (
    <div className={className} style={{ fontFamily: '"SimSun", "宋体", serif' }}>
      <div
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '20mm 20mm',
          background: '#fff',
          color: '#000',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        {/* 顶部标题区 */}
        <div style={{ position: 'relative', marginBottom: 8 }}>
          {/* 右上角登记号 */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              textAlign: 'right',
              fontSize: 18,
              fontFamily: '"SimSun", "宋体", serif',
              color: '#000',
            }}
          >
            登记号：
            <span style={{ letterSpacing: 1 }}>{data.registrationNo || ''}</span>
          </div>

          {/* 中间医院名 + 住院证 */}
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: '"SimSun", "宋体", serif',
                fontSize: 36,
                fontWeight: 'bold',
                color: '#000',
                letterSpacing: '0.1em',
                lineHeight: 1.3,
              }}
            >
              奶龙国第一人民医院
            </div>
            <div
              style={{
                fontFamily: '"SimSun", "宋体", serif',
                fontSize: 34,
                fontWeight: 'bold',
                color: '#000',
                letterSpacing: '0.8em',
                lineHeight: 1.5,
                marginTop: 6,
                paddingLeft: '0.8em',
              }}
            >
              住&nbsp;院&nbsp;证
            </div>
          </div>
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 12, marginBottom: 24 }} />

        {/* 内容区：逐行字段 */}
        <div style={{ color: '#000' }}>
          {/* 第1行：姓名 / 性别 / 年龄 */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine label="姓名：" value={data.patientName || ''} width={260} labelWidth={70} />
            <span style={{ display: 'inline-block', width: 40 }} />
            <FieldLine label="性别：" value={data.patientGender || ''} width={160} labelWidth={70} />
            <span style={{ display: 'inline-block', width: 40 }} />
            <FieldLine label="年龄：" value={data.patientAge || ''} width={160} labelWidth={70} suffix="岁" />
          </div>

          {/* 第2行：联系电话 */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine label="联系电话：" value={data.contactPhone || ''} width={380} labelWidth={100} />
          </div>

          {/* 第3行：联系人 / 联系人电话 */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine label="联系人：" value={data.contactPerson || ''} width={280} labelWidth={80} />
            <span style={{ display: 'inline-block', width: 50 }} />
            <FieldLine label="联系人电话：" value={data.contactPersonPhone || ''} width={320} labelWidth={110} />
          </div>

          {/* 第4行：初步诊断（下划线横贯整行） */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine
              label="初步诊断："
              value={translateDiagnosisString(data.preliminaryDiagnosis || '')}
              width="100%"
              labelWidth={100}
            />
          </div>

          {/* 第5行：预约科室 */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine label="预约科室：" value={data.appointmentDepartment || ''} width={420} labelWidth={100} />
          </div>

          {/* 第6行：预约病区（下划线横贯整行） */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine
              label="预约病区："
              value={data.appointmentWard || ''}
              width="100%"
              labelWidth={100}
            />
          </div>

          {/* 第7行：门诊日期 / 病情 / 是否日间 */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine
              label="门诊日期："
              value={formatDate(data.outpatientDate)}
              width={240}
              labelWidth={90}
            />
            <span style={{ display: 'inline-block', width: 40 }} />
            <FieldLine label="病情：" value={conditionLabel(data.condition)} width={160} labelWidth={60} />
            <span style={{ display: 'inline-block', width: 40 }} />
            <FieldLine
              label="是否日间："
              value={data.isDaycare ? '是' : '否'}
              width={160}
              labelWidth={90}
            />
          </div>

          {/* 第8行：住院押金 */}
          <div style={{ marginBottom: 22 }}>
            <FieldLine
              label="住院押金："
              value={data.depositAmount != null ? String(data.depositAmount) : ''}
              width={320}
              labelWidth={100}
              suffix="元"
            />
          </div>

          {/* 第9行：申请科室 / 开证医师 / 医生签字 */}
          <div style={{ marginBottom: 22, display: 'flex', alignItems: 'flex-end' }}>
            <FieldLine label="申请科室：" value={data.applyDepartment || ''} width={260} labelWidth={90} />
            <span style={{ display: 'inline-block', width: 30 }} />
            <FieldLine label="开证医师：" value={data.prescribingDoctorName || ''} width={220} labelWidth={90} />
            <span style={{ display: 'inline-block', width: 30 }} />
            {/* 医生签字 */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <span
                  style={{
                    fontFamily: '"SimSun", "宋体", serif',
                    fontSize: 22,
                    color: '#000',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    lineHeight: 1.4,
                  }}
                >
                  医生签字：
                </span>
                <div
                  style={{
                    flex: 1,
                    borderBottom: '1px solid #000',
                    minHeight: 32,
                    position: 'relative',
                  }}
                >
                  {data.doctorSignature ? (
                    <Image
                      src={data.doctorSignature}
                      alt="医生签名"
                      style={{
                        position: 'absolute',
                        right: 8,
                        bottom: 2,
                        height: 44,
                        width: 'auto',
                        transform: 'rotate(-5deg)',
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        position: 'absolute',
                        right: 8,
                        bottom: 2,
                        fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                        fontSize: 26,
                        color: '#000',
                      }}
                    >
                      {data.prescribingDoctorName || ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 16 }} />
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
