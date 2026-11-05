import { Image } from '@client/src/components/ui/image';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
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

  const dash = '—';

  return (
    <div className="relative mb-4">
      <PrintDocumentHeader
        hospitalName={hName}
        hospitalEn={hEn}
        title={title}
        cnFontSize={24}
        enFontSize={13}
        cnLetterSpacing="3px"
        enLetterSpacing="0.5px"
        titleFontSize={24}
        titleLetterSpacing="0.15em"
        hospitalBlockWidth={420}
        showDivider={true}
        dividerWidth="1.5px"
        rightContent={showPageNo ? <div className="text-xs text-slate-500">第 1 页</div> : undefined}
      />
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
          marginTop: '2px',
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
  dateLabel = '日　　期',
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
        {/* 签名+日期容器：宽度由第一行（签名行）撑开，日期行通过 width:0+minWidth:100% 跟随且不撑宽 */}
        <div
          style={{
            display: 'inline-block',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            fontSize: '14px',
          }}
        >
          {/* 签名行：标签 + 下划线区（打印体名字 + 电子签名图，从左到右） */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              minHeight: '36px',
              whiteSpace: 'nowrap',
              color: '#000',
              gap: '4px',
            }}
          >
            <span style={{ flexShrink: 0, whiteSpace: 'nowrap', color: '#000', fontSize: 14 }}>
              {signLabel}：
            </span>
            <div style={{
              flex: 1,
              borderBottom: '1px solid #000',
              minHeight: 36,
              display: 'flex',
              alignItems: 'flex-end',
              gap: '6px',
              paddingBottom: 2,
              overflow: 'visible',
            }}>
            {signingDoctor ? (
              <>
                <span
                  style={{
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    color: '#000',
                    fontWeight: 400,
                    fontSize: 14,
                    paddingLeft: 4,
                    lineHeight: 1.3,
                  }}
                >
                  {signingDoctor}
                </span>
                {signatureImgSrc && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-end',
                      height: '36px',
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src={signatureImgSrc}
                      alt="电子签名"
                      style={{
                        height: '36px',
                        width: 'auto',
                        maxWidth: '140px',
                        objectFit: 'contain',
                        opacity: 0.9,
                        backgroundColor: 'transparent',
                        display: 'block',
                      }}
                    />
                  </div>
                )}
              </>
            ) : editable ? (
              <span
                className="text-slate-400 cursor-pointer hover:text-blue-500"
                style={{
                  height: '28px',
                  lineHeight: '28px',
                  textAlign: 'center',
                  transition: 'color 0.2s',
                  padding: '0 4px',
                }}
                onClick={() => onSelectDoctor && onSelectDoctor('')}
              >
                点击选择医生
              </span>
            ) : (
              <span style={{ color: '#94a3b8', padding: '0 4px' }}>{dash}</span>
            )}
            </div>
          </div>
          {/* 日期行：占位标签（透明）+ 日期标签 + 日期值下划线，宽度与签名行等宽 */}
          <div
            style={{
              display: 'flex',
              marginTop: '6px',
              whiteSpace: 'nowrap',
              color: '#000',
              width: '0',
              minWidth: '100%',
              alignItems: 'flex-end',
              gap: '4px',
            }}
          >
            <span style={{ flexShrink: 0, whiteSpace: 'nowrap', color: '#000', fontSize: 14, visibility: 'hidden' }}>
              {signLabel}：
            </span>
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'flex-end',
              gap: '4px',
            }}>
              <span style={{ flexShrink: 0, whiteSpace: 'nowrap', color: '#000', fontSize: 14 }}>
                {dateLabel}：
              </span>
              <span
                style={{
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  color: '#000',
                  fontWeight: 'normal',
                  fontSize: 14,
                  borderBottom: '1px solid #000',
                  padding: '0 4px',
                  minHeight: 22,
                }}
              >
                {dateTimeStr}
              </span>
            </div>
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
