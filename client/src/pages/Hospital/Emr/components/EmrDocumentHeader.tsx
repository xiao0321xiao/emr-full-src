import { Image } from '@client/src/components/ui/image';
import { formatAge } from '@shared/utils/age';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { getPatientNoLabel, normalizeDepartmentName, resolveWard } from '@client/src/utils/patient-info';
import { formatCnDateTime, formatCnDate, formatCnDateTimeFull, formatIsoDateTimeFull } from '@client/src/utils/format-cn-datetime';
import type { Patient } from '@client/src/data/patients';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import { getSigningPeople, type SignatureRole } from '@client/src/utils/signature-utils';

const DEFAULT_HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const DEFAULT_HOSPITAL_EN = "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";

export function formatDateTime(dateStr: string | undefined | null): string {
  return formatCnDateTime(dateStr);
}

export const formatIsoDateTime = formatDateTime;

export function formatDate(dateStr: string | undefined | null): string {
  return formatCnDate(dateStr);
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
  dischargeDateValue?: string;
}

export function EmrDocumentHeader({
  title,
  patient,
  showPageNo = false,
  extraRightInfo = '',
  admissionDateLabel = '入院日期',
  admissionDateValue,
  dischargeDateValue,
}: EmrDocumentHeaderProps) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || DEFAULT_HOSPITAL_NAME;
  const hEn = hospitalEnName || DEFAULT_HOSPITAL_EN;

  const bedNo = patient?.bedNo || '';
  // 住院文书优先使用住院号，避免患者主档的 MZ 门诊号覆盖 ZY 住院号
  const patientNo = patient?.inpatientNo || patient?.patientNo || '';
  // 住院文书（有入院日期）一律显示“住院号”，不能沿用门诊号 MZ 前缀判断
  const hasAdmissionInfo = Boolean(admissionDateValue || patient?.admissionDate);
  const patientNoLabel = hasAdmissionInfo ? '住院号' : getPatientNoLabel(patient?.patientNo || '');
  const dept = normalizeDepartmentName(patient?.department || '');
  const ward = resolveWard(patient?.ward, patient?.department);
  const wardDisplay = ward || '';
  const admitDate = admissionDateValue
    ? formatIsoDateTimeFull(admissionDateValue)
    : formatIsoDateTimeFull(patient?.admissionDate);
  const dischargeDate = dischargeDateValue
    ? formatIsoDateTimeFull(dischargeDateValue)
    : formatIsoDateTimeFull(patient?.dischargeDate);

  const dash = '';

  return (
    <div className="relative mb-4">
      <PrintDocumentHeader
        hospitalName={hName}
        hospitalEn={hEn}
        title={title}
        emblemSize={64}
        cnFontSize={32}
        enFontSize={15}
        cnLetterSpacing="0px"
        enLetterSpacing="0px"
        titleFontSize={21}
        titleLetterSpacing="0.1em"
        nameBlockWidthRatio={0.8}
        showDivider
        dividerWidth="1.5px"
        rightContent={showPageNo ? <div className="text-xs text-slate-500">第 1 页</div> : undefined}
      />
      <div
        style={{
          lineHeight: '1.8',
          fontSize: '13px',
          fontFamily: 'SimSun, 宋体, serif',
          color: '#000',
          marginTop: '2px',
        }}
      >
        {/* 第一行：姓名 / 性别 / 年龄 / 科别 / 病区 / 床号 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '2px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            姓名：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{patient?.name || dash}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            性别：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{patient?.gender || dash}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            年龄：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{patient?.age ? formatAge(patient.age) : dash}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1.5 }}>
            科别：<span style={{ display: 'inline-block', flex: 1, minWidth: '5em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{dept}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1.5 }}>
            病区：<span style={{ display: 'inline-block', flex: 1, minWidth: '5em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{wardDisplay}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            床号：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{bedNo}</span>
          </div>
        </div>
        {/* 第二行：住院号 / 入院日期 / 出院日期 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 2 }}>
            {patientNoLabel}：<span style={{ display: 'inline-block', flex: 1, minWidth: '8em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{patientNo}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          {extraRightInfo && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>{extraRightInfo}</div>
              <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
            </>
          )}
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 3 }}>
            {admissionDateLabel}：<span style={{ display: 'inline-block', flex: 1, minWidth: '12em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{admitDate}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 3 }}>
            出院日期：<span style={{ display: 'inline-block', flex: 1, minWidth: '12em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{dischargeDate}</span>
          </div>
        </div>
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
      className={`mx-auto bg-white border border-slate-300 rounded-lg shadow-sm print:border-0 print:shadow-none print:h-auto print:max-h-none print:overflow-visible ${className}`}
      style={{
        width: '210mm',
        maxWidth: '100%',
        height: 'auto',
        maxHeight: 'none',
        overflow: 'visible',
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
  showTime?: boolean;
  showSeal?: boolean;
  sealImgSrc?: string;
  editable?: boolean;
  role?: SignatureRole;
  onSelectDoctor?: (name: string) => void;
  onRevoke?: () => void;
}

export function formatIsoDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function EmrSignatureBlock({
  signingDoctor,
  signatureImgSrc,
  signLabel = '医师签名',
  dateLabel = '日期',
  dateValue,
  showTime = false,
  showSeal = false,
  sealImgSrc,
  editable = false,
  role = 'doctor',
  onSelectDoctor,
  onRevoke,
}: EmrSignatureBlockProps) {
  const dateStr = dateValue
    ? (showTime ? formatCnDateTimeFull(dateValue) : formatIsoDate(dateValue))
    : getTodayDateString();
  const dash = '';

  /* 签名串可能是“乐可/黄昕柔”：按 / 拆开逐个出签名图，乐可走真迹、其余走打印体 */
  const signingPeople = getSigningPeople(signingDoctor, role, signatureImgSrc);

  const labelGap = 4;
  const rowGap = 7;

  const isDateLabel = dateLabel.replace(/[：:\s]/g, '') === '日期';

  const labelStyle: React.CSSProperties = {
    whiteSpace: 'nowrap',
    textAlign: 'right',
    color: '#000',
    fontSize: 14,
    lineHeight: '28px',
    fontFamily: 'SimSun, 宋体, serif',
  };

  const valueStyle: React.CSSProperties = {
    padding: 0,
    textAlign: 'left',
    lineHeight: '28px',
    minHeight: '30px',
    whiteSpace: 'nowrap',
    overflow: 'visible',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    color: '#000',
    boxSizing: 'border-box',
    fontSize: 14,
    fontFamily: 'SimSun, 宋体, serif',
  };

  return (
    <div style={{ marginTop: '18px' }}>
      <div
        className="relative"
        style={{
          display: 'grid',
          gridTemplateColumns: 'max-content max-content',
          columnGap: `${labelGap}px`,
          rowGap: `${rowGap}px`,
          width: 'max-content',
          marginLeft: 'auto',
          marginRight: 0,
          fontFamily: 'SimSun, 宋体, serif',
          color: '#000',
          fontSize: '14px',
        }}
      >
        <span style={labelStyle}>{signLabel}：</span>
        <div style={valueStyle}>
              {editable ? (
                <SignatureSelect
                  role={role}
                  value={signingDoctor || undefined}
                  label="选择医师"
                  editable
                  variant="button"
                  onSelect={(person) => onSelectDoctor && onSelectDoctor(person.name)}
                  onRevoke={onRevoke}
                />
              ) : signingDoctor ? (
                <>
                  {signingPeople.filter((p) => p.name).map((person, idx) => (
                    <span
                      key={`${person.name}-${idx}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'flex-end',
                        whiteSpace: 'nowrap',
                        color: '#000',
                        fontWeight: 400,
                        fontSize: 14,
                        lineHeight: '28px',
                      }}
                    >
                      {idx > 0 && (
                        <span style={{ margin: '0 1px', color: '#000', fontSize: 14, lineHeight: '28px' }}>/</span>
                      )}
                      <span>{person.name}</span>
                      {person.img && (
                        <Image
                          src={person.img}
                          alt={`${person.name}签名`}
                          style={{
                            height: '38px',
                            width: 'auto',
                            objectFit: 'contain',
                            verticalAlign: 'bottom',
                            backgroundColor: 'transparent',
                            marginLeft: '1px',
                            marginBottom: '1px',
                          }}
                        />
                      )}
                    </span>
                  ))}
                  {signingPeople.length === 0 && (
                    <span style={{ whiteSpace: 'nowrap' }}>{signingDoctor}</span>
                  )}
                </>
              ) : (
                <span style={{ color: '#94a3b8' }}>{dash}</span>
              )}
            </div>
          </div>
          <div style={rowStyle}>
            {isDateLabel ? (
              <span style={labelStyle}>日　　期：</span>
            ) : (
              <span style={labelStyle}>{dateLabel}：</span>
            )}
            <div style={valueStyle}>
              <span
                style={{
                  whiteSpace: 'nowrap',
                  color: '#000',
                  fontWeight: 'normal',
                  fontSize: 14,
                  lineHeight: '28px',
                  fontFamily: 'SimSun, 宋体, serif',
                }}
              >
                {dateStr}
              </span>
            </div>
        <span style={labelStyle}>{isDateLabel ? '日　　期：' : `${dateLabel}：`}</span>
        <div style={valueStyle}>
          <span
            style={{
              whiteSpace: 'nowrap',
              color: '#000',
              fontWeight: 'normal',
              fontSize: 14,
              lineHeight: '28px',
              fontFamily: 'SimSun, 宋体, serif',
            }}
          >
            {dateStr}
          </span>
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
