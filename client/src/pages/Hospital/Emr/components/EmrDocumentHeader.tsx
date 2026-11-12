import { useState, useEffect, useRef } from 'react';
import { Image } from '@client/src/components/ui/image';
import { formatAge } from '@shared/utils/age';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { formatCnDateTime, formatCnDate } from '@client/src/utils/format-cn-datetime';
import type { Patient } from '@client/src/data/patients';

const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
const DEFAULT_HOSPITAL_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

export function formatDateTime(dateStr: string | undefined | null): string {
  return formatCnDateTime(dateStr);
}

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
          marginTop: '2px',
        }}
      >
        {/* 第一行：姓名 / 性别 / 年龄 / 科别 / 病区 —— 两端对齐 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '2px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            姓名：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{patient?.name || dash}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            性别：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{patient?.gender || dash}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            年龄：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{patient?.age ? formatAge(patient.age) : dash}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1.5 }}>
            科别：<span style={{ display: 'inline-block', flex: 1, minWidth: '5em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{dept}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1.5 }}>
            病区：<span style={{ display: 'inline-block', flex: 1, minWidth: '5em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{wardDisplay}</span>
          </div>
        </div>
        {/* 第二行：床号 / 住院号 / 入院日期 —— 两端对齐 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>
            床号：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{bedNo}</span>
          </div>
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 2 }}>
            {patientNoLabel}：<span style={{ display: 'inline-block', flex: 1, minWidth: '8em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{patientNo}</span>
          </div>
          {extraRightInfo && (
            <>
              <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>{extraRightInfo}</div>
            </>
          )}
          <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 3 }}>
            {admissionDateLabel}：<span style={{ display: 'inline-block', flex: 1, minWidth: '12em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{admitDate}</span>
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

export function formatIsoDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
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
  const dateTimeStr = dateValue ? formatIsoDateTime(dateValue) : getNowDateTimeString();
  const dash = '—';
  const [dateFontSize, setDateFontSize] = useState(14);
  const dateSpanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = dateSpanRef.current;
    if (!el) return;
    const parent = el.parentElement;
    if (!parent) return;
    let size = 14;
    const check = () => {
      if (el.scrollWidth <= parent.clientWidth - 8 || size <= 9) return;
      size -= 0.5;
      el.style.fontSize = `${size}px`;
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
    setDateFontSize(size);
  }, [dateTimeStr]);

  const labelWidth = '76px';
  const valueWidth = '210px';
  const blockWidth = '286px';

  const labelStyle: React.CSSProperties = {
    width: labelWidth,
    flex: 'none',
    whiteSpace: 'nowrap',
    textAlign: 'left',
    color: '#000',
    fontSize: 14,
    lineHeight: '22px',
  };

  const valueStyle: React.CSSProperties = {
    width: valueWidth,
    flex: 'none',
    borderBottom: '1px solid #000',
    padding: '0 4px 2px 4px',
    textAlign: 'left',
    lineHeight: '22px',
    minHeight: '24px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'flex-end',
    color: '#000',
  };

  return (
    <div style={{ marginTop: '18px' }}>
      <div className="relative" style={{ width: blockWidth, marginLeft: 'auto', marginRight: 0, paddingBottom: '30mm' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            fontSize: '14px',
            gap: '7px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              color: '#000',
            }}
          >
            <span style={labelStyle}>
              {signLabel}：
            </span>
            <div style={valueStyle}>
              {signingDoctor ? (
                <>
                  <span
                    style={{
                      whiteSpace: 'nowrap',
                      color: '#000',
                      fontWeight: 400,
                      fontSize: 14,
                      lineHeight: '22px',
                    }}
                  >
                    {signingDoctor}
                  </span>
                  {signatureImgSrc && (
                    <Image
                      src={signatureImgSrc}
                      alt="电子签名"
                      style={{
                        height: '38px',
                        width: 'auto',
                        objectFit: 'contain',
                        verticalAlign: 'bottom',
                        backgroundColor: 'transparent',
                        marginLeft: '5px',
                      }}
                    />
                  )}
                </>
              ) : editable ? (
                <span
                  className="text-slate-400 cursor-pointer hover:text-blue-500"
                  style={{
                    lineHeight: '22px',
                    textAlign: 'left',
                    transition: 'color 0.2s',
                    whiteSpace: 'nowrap',
                  }}
                  onClick={() => onSelectDoctor && onSelectDoctor('')}
                >
                  点击选择医生
                </span>
              ) : (
                <span style={{ color: '#94a3b8' }}>{dash}</span>
              )}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              color: '#000',
            }}
          >
            <span style={labelStyle}>
              {dateLabel}：
            </span>
            <div style={valueStyle}>
              <span
                ref={dateSpanRef}
                style={{
                  whiteSpace: 'nowrap',
                  color: '#000',
                  fontWeight: 'normal',
                  fontSize: dateFontSize,
                  lineHeight: '22px',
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
