import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import type { Patient } from '@client/src/data/patients';

const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
const DEFAULT_HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

export function formatDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '＿＿＿';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function getTodayDateString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function getNowDateTimeString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

interface EmrDocumentHeaderProps {
  title: string;
  patient: Patient | null;
  showPageNo?: boolean;
  extraRightInfo?: string;
  admissionDateLabel?: string;
  admissionDateValue?: string;
}

export function EmrDocumentHeader({
  title,
  patient,
  showPageNo = false,
  extraRightInfo = '',
  admissionDateLabel = '入院日期',
  admissionDateValue,
}: EmrDocumentHeaderProps) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || DEFAULT_HOSPITAL_NAME;
  const hEn = hospitalEnName || DEFAULT_HOSPITAL_EN;

  const bedNo = patient?.bedNo || '＿＿＿';
  const patientNo = patient?.patientNo || '＿＿＿';
  const patientNoLabel = getPatientNoLabel(patient?.patientNo || '');
  const dept = patient?.department || '＿＿＿';
  const ward = patient?.ward || deriveWardFromDept(patient?.department || '');
  const wardDisplay = ward || '＿＿＿';
  const admitDate = admissionDateValue
    ? formatDateTime(admissionDateValue)
    : formatDateTime(patient?.admissionDate);

  const titleChars = title;

  return (
    <div className="relative pb-1 mb-4 border-b border-slate-700">
      {showPageNo && (
        <div className="absolute right-0 top-0 text-xs text-slate-500">第 1 页</div>
      )}
      <div className="flex items-center justify-center mb-1" style={{ gap: '4px' }}>
        <Image
          src={nailongEmblem}
          alt="院徽"
          className="rounded-full object-cover shrink-0"
          style={{ width: '67px', height: '67px' }}
        />
        <div className="flex flex-col items-stretch" style={{ minWidth: '380px' }}>
          <div
            className="font-bold text-slate-900 leading-tight"
            style={{
              fontFamily: 'SimHei, 微软雅黑, sans-serif',
              fontSize: '22px',
              letterSpacing: '2px',
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              width: '100%',
            }}
          >
            {hName}
          </div>
          <div
            className="leading-tight mt-1.5"
            style={{
              fontFamily: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif',
              fontSize: '11px',
              letterSpacing: '0.5px',
              fontStyle: 'italic',
              fontWeight: 500,
              color: '#000',
              textAlign: 'center',
              width: '100%',
            }}
          >
            {hEn}
          </div>
        </div>
      </div>
      <h2
        className="text-center font-bold text-slate-800 mt-1 mb-2"
        style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif', letterSpacing: '0.15em', fontSize: '24px' }}
      >
        {titleChars}
      </h2>
      <div
        className="flex justify-between text-slate-700 overflow-hidden"
        style={{ lineHeight: '1.8', fontSize: '13px', fontFamily: 'SimSun, 宋体, serif', gap: '20px' }}
      >
        <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
          姓名：{patient?.name || '＿＿＿'}　性别：{patient?.gender || '＿＿＿'}　年龄：{patient?.age ? `${patient.age}岁` : '＿＿＿'}　科别：{dept}　病区：{wardDisplay}　床号：{bedNo}
        </span>
        <span style={{ whiteSpace: 'nowrap', textAlign: 'right', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {patientNoLabel}：{patientNo}　{extraRightInfo ? `${extraRightInfo}　` : ''}{admissionDateLabel}：{admitDate}
        </span>
      </div>
    </div>
  );
}

interface EmrA4ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function EmrA4Container({ children, className = '' }: EmrA4ContainerProps) {
  return (
    <div
      className={`mx-auto bg-white border border-slate-300 rounded-lg shadow-sm print:border-0 print:shadow-none ${className}`}
      style={{
        width: '210mm',
        maxWidth: '100%',
        minHeight: '297mm',
        padding: '20mm 18mm',
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  );
}

interface EmrSignatureBlockProps {
  signingDoctor: string;
  signatureImgSrc?: string;
  signLabel?: string;
  dateLabel?: string;
  dateValue?: string;
  showSeal?: boolean;
  sealImgSrc?: string;
  editable?: boolean;
  onSelectDoctor?: (name: string) => void;
  onRevoke?: () => void;
}

export function EmrSignatureBlock({
  signingDoctor,
  signatureImgSrc,
  signLabel = '医师签名',
  dateLabel = '日期',
  dateValue,
  showSeal = false,
  sealImgSrc,
  editable = false,
  onSelectDoctor,
  onRevoke,
}: EmrSignatureBlockProps) {
  const dateTimeStr = dateValue ? formatDateTime(dateValue) : getNowDateTimeString();

  return (
    <div className="flex justify-end mt-8">
      <div className="relative pr-4 pb-[30mm]">
        <div className="inline-flex flex-col items-start" style={{ minWidth: '260px' }}>
          {/* 第1行：医师签名 + 名字 + 电子签名图 + 横线（紧凑靠左） */}
          <div className="flex items-center text-sm text-slate-700" style={{ minHeight: '32px', width: '100%' }}>
            <span style={{ fontFamily: 'SimSun, 宋体, serif', flexShrink: 0 }}>
              {signLabel}：
            </span>
            {signingDoctor ? (
              <>
                <span style={{ fontFamily: 'SimSun, 宋体, serif', flexShrink: 0 }}>
                  {signingDoctor}
                </span>
                {signatureImgSrc && (
                  <div
                    className="overflow-hidden flex-shrink-0 flex items-center justify-center"
                    style={{ width: '100px', height: '32px', marginLeft: '6px' }}
                  >
                    <Image
                      src={signatureImgSrc}
                      alt="电子签名"
                      className="w-full h-full object-contain opacity-90"
                      style={{ backgroundColor: 'transparent', display: 'block' }}
                    />
                  </div>
                )}
                <span className="flex-1 border-b border-slate-400 ml-2" style={{ height: '1px' }} />
              </>
            ) : editable ? (
              <span
                className="inline-block border-b border-slate-400 text-slate-400 text-center cursor-pointer hover:border-blue-400 hover:text-blue-500 transition-colors flex-1"
                style={{ height: '28px', lineHeight: '28px', fontFamily: 'SimSun, 宋体, serif' }}
                onClick={() => onSelectDoctor && onSelectDoctor('')}
              >
                点击选择医生
              </span>
            ) : (
              <span className="flex-1 border-b border-slate-300" style={{ height: '1px' }} />
            )}
          </div>
          {/* 第2行：日期，标签与值紧挨，紧凑靠左 */}
          <div
            className="w-full flex text-sm text-slate-700 mt-1"
            style={{ fontFamily: 'SimSun, 宋体, serif' }}
          >
            <span style={{ flexShrink: 0 }}>日　　期：</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dateTimeStr}</span>
          </div>
        </div>
        {showSeal && sealImgSrc && (
          <Image
            src={sealImgSrc}
            alt="医院公章"
            style={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: '50mm',
              height: '50mm',
              zIndex: 0,
              pointerEvents: 'none',
              opacity: 0.85,
            }}
          />
        )}
      </div>
    </div>
  );
}
