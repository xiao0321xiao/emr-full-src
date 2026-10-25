import React from 'react';
import { Image } from '@client/src/components/ui/image';
import type { HospitalCertificate } from '@shared/api.interface';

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
  width?: string;
  labelWidth?: string;
  suffix?: string;
}> = ({ label, value, width = 'auto', labelWidth = 'auto', suffix = '' }) => (
  <div className="inline-flex items-end" style={{ width }}>
    <span className="text-slate-900" style={{ width: labelWidth, flexShrink: 0, fontSize: 22 }}>
      {label}
    </span>
    <span
      className="text-slate-900 border-b border-slate-900 text-center flex-1"
      style={{ fontSize: 22, minHeight: 30, lineHeight: 1.4 }}
    >
      {value || '\u00A0'}
    </span>
    {suffix && (
      <span className="text-slate-900 ml-1" style={{ fontSize: 22 }}>
        {suffix}
      </span>
    )}
  </div>
);

export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  className = '',
}) => {
  return (
    <div
      className={`bg-white print:bg-white ${className}`}
      style={{
        fontFamily: '"SimSun", "宋体", "STSong", "FangSong", "仿宋", serif',
      }}
    >
      <div
        className="mx-auto bg-white"
        style={{ width: '210mm', minHeight: '297mm', padding: '20mm 18mm' }}
      >
        {/* 顶部区域：三栏布局 */}
        <div className="flex items-start justify-between mb-2">
          {/* 左侧：原二维码位置，留空 */}
          <div style={{ width: 120 }} />

          {/* 中间：医院名 + 住院证 */}
          <div className="flex-1 text-center">
            <div
              className="font-bold text-slate-900 tracking-wider"
              style={{ fontSize: 36, lineHeight: 1.3 }}
            >
              奶龙国第一人民医院
            </div>
            <div
              className="font-bold text-slate-900 tracking-[0.5em]"
              style={{ fontSize: 36, lineHeight: 1.5, marginTop: 4 }}
            >
              住&nbsp;院&nbsp;证
            </div>
          </div>

          {/* 右侧：登记号（去掉条形码） */}
          <div style={{ width: 200, textAlign: 'right' }}>
            <div className="text-slate-900 font-bold" style={{ fontSize: 22, marginTop: 60 }}>
              登记号：
              <span className="tracking-widest">{data.registrationNo || ''}</span>
            </div>
          </div>
        </div>

        {/* 顶部黑线分隔 */}
        <div className="border-b-2 border-slate-900 mb-6" />

        {/* 内容区：逐行字段，与样本布局一致 */}
        <div className="space-y-5 text-slate-900">
          {/* 第一行：姓名 / 性别 / 年龄 */}
          <div className="flex items-start gap-8">
            <FieldLine label="姓名：" value={data.patientName || ''} width="30%" />
            <FieldLine label="性别：" value={data.patientGender || ''} width="22%" />
            <FieldLine label="年龄：" value={data.patientAge || ''} width="22%" suffix="岁" />
          </div>

          {/* 第二行：联系电话 */}
          <div className="flex items-start">
            <FieldLine label="联系电话：" value={data.contactPhone || ''} width="45%" />
          </div>

          {/* 第三行：联系人 / 联系人电话 */}
          <div className="flex items-start gap-8">
            <FieldLine label="联系人：" value={data.contactPerson || ''} width="35%" />
            <FieldLine label="联系人电话：" value={data.contactPersonPhone || ''} width="45%" />
          </div>

          {/* 第四行：初步诊断 */}
          <div className="flex items-start">
            <FieldLine
              label="初步诊断："
              value={data.preliminaryDiagnosis || ''}
              width="100%"
            />
          </div>

          {/* 第五行：预约科室 */}
          <div className="flex items-start">
            <FieldLine label="预约科室：" value={data.appointmentDepartment || ''} width="60%" />
          </div>

          {/* 第六行：预约病区 */}
          <div className="flex items-start">
            <FieldLine label="预约病区：" value={data.appointmentWard || ''} width="100%" />
          </div>

          {/* 第七行：门诊日期 / 病情 / 是否日间 */}
          <div className="flex items-start gap-6">
            <FieldLine
              label="门诊日期："
              value={formatDate(data.outpatientDate)}
              width="28%"
            />
            <FieldLine label="病情：" value={conditionLabel(data.condition)} width="22%" />
            <FieldLine
              label="是否日间"
              value={data.isDaycare ? '是' : '否'}
              width="18%"
            />
          </div>

          {/* 第八行：住院押金 */}
          <div className="flex items-start">
            <FieldLine
              label="住院押金："
              value={data.depositAmount != null ? String(data.depositAmount) : ''}
              width="45%"
              suffix="元"
            />
          </div>

          {/* 第九行：申请科室 / 开证医师 / 医生签字 */}
          <div className="flex items-start justify-between">
            <div className="flex items-start" style={{ width: '35%' }}>
              <FieldLine label="申请科室：" value={data.applyDepartment || ''} width="100%" />
            </div>
            <div className="flex items-start" style={{ width: '30%' }}>
              <FieldLine label="开证医师：" value={data.prescribingDoctorName || ''} width="100%" />
            </div>
            <div style={{ width: '25%' }}>
              <div className="flex items-end">
                <span className="text-slate-900" style={{ fontSize: 22, flexShrink: 0 }}>
                  医生签字：
                </span>
                <div
                  className="border-b border-slate-900 flex-1 relative"
                  style={{ minHeight: 30 }}
                >
                  {data.doctorSignature ? (
                    <Image
                      src={data.doctorSignature}
                      alt="医生签名"
                      className="absolute right-2 bottom-0 h-12 w-auto opacity-90"
                      style={{ transform: 'rotate(-5deg)' }}
                    />
                  ) : (
                    <span
                      className="absolute right-2 bottom-0 text-slate-700"
                      style={{
                        fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                        fontSize: 24,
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

        {/* 底部黑线 */}
        <div className="border-b-2 border-slate-900 mt-6" />
      </div>

      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            margin: 0;
            padding: 0;
          }
          .print-only-margin {
            display: block;
          }
        }
      `}</style>
    </div>
  );
};

export default HospitalCertificatePrint;
