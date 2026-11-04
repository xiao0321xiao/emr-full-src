import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import type { Patient } from '@client/src/data/patients';

const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
const DEFAULT_HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

export function formatDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '—';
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

  const bedNo = patient?.bedNo || '—';
  const patientNo = patient?.patientNo || '—';
  const patientNoLabel = getPatientNoLabel(patient?.patientNo || '');
  const dept = patient?.department || '—';
  const ward = patient?.ward || deriveWardFromDept(patient?.department || '');
  const wardDisplay = ward || '—';
  const admitDate = admissionDateValue
    ? formatDateTime(admissionDateValue)
    : formatDateTime(patient?.admissionDate);

  const titleChars = title;
  const dash = '—';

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
        <div className="flex flex-col" style={{ width: '420px', minWidth: '420px' }}>
          <div
            className="font-bold leading-tight"
            style={{
              fontFamily: 'SimHei, 微软雅黑, sans-serif',
              fontSize: '24px',
              letterSpacing: '3px',
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              width: '100%',
              height: '30px',
              lineHeight: '30px',
            }}
          >
            {hName}
          </div>
          <div
            className="leading-tight mt-2"
            style={{
              fontFamily: '"Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", "Lucida Calligraphy", "Edwardian Script ITC", cursive',
              fontSize: '13px',
              letterSpacing: '0.5px',
              fontStyle: 'italic',
              fontWeight: 600,
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              width: '100%',
              height: '18px',
              lineHeight: '18px',
            }}
          >
            {hEn}
          </div>
        </div>
      </div>
      <h2
        className="text-center font-bold mt-2 mb-2"
        style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif', letterSpacing: '0.15em', fontSize: '24px', color: '#000' }}
      >
        {titleChars}
      </h2>
      <div
        style={{
          lineHeight: '1.8',
          fontSize: '13px',
          fontFamily: 'SimSun, 宋体, serif',
          color: '#000',
          display: 'flex',
          flexWrap: 'wrap',
          rowGap: '2px',
          columnGap: '0',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          姓名：<span style={{ display: 'inline-block', minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0 }}>{patient?.name || dash}</span>
        </span>
        <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          性别：<span style={{ display: 'inline-block', minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0 }}>{patient?.gender || dash}</span>
        </span>
        <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          年龄：<span style={{ display: 'inline-block', minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0 }}>{patient?.age ? `${patient.age}岁` : dash}</span>
        </span>
        <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          科别：<span style={{ display: 'inline-block', minWidth: '5em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0 }}>{dept}</span>
        </span>
        <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          病区：<span style={{ display: 'inline-block', minWidth: '5em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0 }}>{wardDisplay}</span>
        </span>
        <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          床号：<span style={{ display: 'inline-block', minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0 }}>{bedNo}</span>
        </span>
        <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          {patientNoLabel}：<span style={{ display: 'inline-block', minWidth: '8em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0 }}>{patientNo}</span>
        </span>
        {extraRightInfo && (
          <>
            <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
            <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>{extraRightInfo}</span>
          </>
        )}
        <span style={{ margin: '0 2px', flexShrink: 0 }}>　</span>
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}>
          {admissionDateLabel}：<span style={{ display: 'inline-block', minWidth: '12em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', flexShrink: 0, wordBreak: 'break-all' }}>{admitDate}</span>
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
  const dash = '—';

  return (
    <div className="flex justify-end mt-8">
      <div className="relative pr-4 pb-[30mm]">
        <div className="inline-flex flex-col items-start" style={{ minWidth: '300px' }}>
          <div className="flex items-center text-sm" style={{ minHeight: '36px', width: '100%', color: '#000' }}>
            <span style={{ fontFamily: 'SimSun, 宋体, serif', flexShrink: 0, whiteSpace: 'nowrap', color: '#000' }}>
              {signLabel}：
            </span>
            {signingDoctor ? (
              <>
                <span style={{ fontFamily: 'SimSun, 宋体, serif', flexShrink: 0, whiteSpace: 'nowrap', color: '#000', fontWeight: 500 }}>
                  {signingDoctor}
                </span>
                {signatureImgSrc && (
                  <div
                    className="overflow-hidden flex-shrink-0 flex items-center justify-center"
                    style={{ width: '110px', height: '36px', marginLeft: '20px' }}
                  >
                    <Image
                      src={signatureImgSrc}
                      alt="电子签名"
                      className="w-full h-full object-contain opacity-90"
                      style={{ backgroundColor: 'transparent', display: 'block' }}
                    />
                  </div>
                )}
              </>
            ) : editable ? (
              <span
                className="inline-block text-slate-400 text-center cursor-pointer hover:text-blue-500 transition-colors"
                style={{ height: '28px', lineHeight: '28px', fontFamily: 'SimSun, 宋体, serif', borderBottom: '1px solid #cbd5e1' }}
                onClick={() => onSelectDoctor && onSelectDoctor('')}
              >
                点击选择医生
              </span>
            ) : (
              <span style={{ fontFamily: 'SimSun, 宋体, serif', color: '#94a3b8' }}>{dash}</span>
            )}
          </div>
          <div
            className="w-full flex text-sm mt-1"
            style={{ fontFamily: 'SimSun, 宋体, serif', color: '#000' }}
          >
            <span style={{ flexShrink: 0, whiteSpace: 'nowrap', color: '#000' }}>{dateLabel}：</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#000', fontWeight: 'normal' }}>{dateTimeStr}</span>
          </div>
        </div>
        {showSeal && sealImgSrc && (
          <Image
            src={sealImgSrc}
            alt="医院公章"
            style={{
              position: 'absolute',
              right: '-10px',
              top: '-20px',
              width: '50mm',
              height: '50mm',
              zIndex: 10,
              pointerEvents: 'none',
              opacity: 0.85,
              transform: 'rotate(-15deg)',
            }}
          />
        )}
      </div>
    </div>
  );
}
