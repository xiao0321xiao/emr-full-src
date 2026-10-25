/**
 * 住院证打印组件
 * 样式参照住院证样本：顶部医院名+大标题+登记号，内容区表格排列，底部医生签字
 */
import React from 'react';
import { Image } from '@client/src/components/ui/image';
import type { HospitalCertificate } from '@shared/api.interface';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

interface HospitalCertificatePrintProps {
  data: HospitalCertificate;
  className?: string;
}

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
};

const conditionLabel = (condition?: string): string => {
  if (condition === 'urgent') return '紧急';
  return '普通';
};

export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  className = '',
}) => {
  return (
    <div
      className={`bg-white print:bg-white ${className}`}
      style={{
        fontFamily: '"SimSun", "宋体", "STSong", serif',
      }}
    >
      <div className="p-8 print:p-4 max-w-[760px] mx-auto">
        {/* 顶部抬头 */}
        <div className="flex items-start justify-between border-b-2 border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <Image
              src={nailongEmblem}
              alt="医院院徽"
              className="object-cover"
              style={{ width: 56, height: 56, borderRadius: '50%' }}
            />
            <div>
              <div className="text-2xl font-bold text-slate-800 tracking-wide">
                奶龙国第一人民医院
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5 tracking-wider">
                THE FIRST PEOPLE'S HOSPITAL OF NAILONGGUO
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold tracking-[0.3em] text-slate-800">
              住 院 证
            </div>
            <div className="text-xs text-slate-500 mt-1 tracking-wide">
              HOSPITALIZATION CERTIFICATE
            </div>
          </div>
        </div>

        {/* 登记号（右对齐） */}
        <div className="flex justify-end mb-3">
          <div className="text-sm text-slate-700">
            登记号：<span className="font-bold tracking-wider">{data.registrationNo}</span>
          </div>
        </div>

        {/* 患者信息表格 */}
        <table className="w-full border-collapse text-sm text-slate-800 mb-4">
          <tbody>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 w-[15%] text-center font-medium">
                姓 名
              </td>
              <td className="border border-slate-400 px-3 py-2 w-[35%]">
                {data.patientName || ''}
              </td>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 w-[15%] text-center font-medium">
                性 别
              </td>
              <td className="border border-slate-400 px-3 py-2 w-[35%]">
                {data.patientGender || ''}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                年 龄
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {data.patientAge || ''}
              </td>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                联系电话
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {data.contactPhone || ''}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                联 系 人
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {data.contactPerson || ''}
              </td>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                联系人电话
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {data.contactPersonPhone || ''}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium align-top">
                初步诊断
              </td>
              <td colSpan={3} className="border border-slate-400 px-3 py-2 min-h-[60px]">
                {data.preliminaryDiagnosis || ''}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                预约科室
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {data.appointmentDepartment || ''}
              </td>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                预约病区
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {data.appointmentWard || ''}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                门诊日期
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {formatDate(data.outpatientDate)}
              </td>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                病 情
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {conditionLabel(data.condition)}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                是否日间
              </td>
              <td className="border border-slate-400 px-3 py-2">
                {data.isDaycare ? '是' : '否'}
              </td>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                住院押金
              </td>
              <td className="border border-slate-400 px-3 py-2">
                ¥ {data.depositAmount != null ? Number(data.depositAmount).toFixed(2) : '0.00'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-2 bg-slate-50 text-center font-medium">
                申请科室
              </td>
              <td colSpan={3} className="border border-slate-400 px-3 py-2">
                {data.applyDepartment || ''}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 底部：医生签字（右对齐） */}
        <div className="flex justify-end items-end mt-8 min-h-[80px]">
          <div className="text-right">
            <div className="text-sm text-slate-700 mb-2">
              开证医师：<span className="font-medium">{data.prescribingDoctorName || ''}</span>
            </div>
            <div className="relative inline-block">
              {data.doctorSignature ? (
                <Image
                  src={data.doctorSignature}
                  alt="医生签名"
                  className="h-10 w-auto opacity-90"
                  style={{ transform: 'rotate(-5deg)' }}
                />
              ) : (
                <span
                  className="text-2xl text-slate-700"
                  style={{ fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive' }}
                >
                  {data.prescribingDoctorName || ''}
                </span>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              签发日期：{formatDate(data.createdAt)}
            </div>
          </div>
        </div>
      </div>

      {/* 打印样式 */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 15mm;
          }
          body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
};

export default HospitalCertificatePrint;
