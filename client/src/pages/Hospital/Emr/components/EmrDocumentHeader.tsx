import { SignatureBlock } from '@client/src/components/signature-block/SignatureBlock';
import { formatSignatureDateTime } from '@client/src/components/signature-block/SignatureBlock';
import { useState, useCallback, useMemo } from 'react';
import { Image } from '@client/src/components/ui/image';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import '@client/src/components/a4-stacking.css';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { SECTION_EN_MAP } from '../utils/section-titles';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import type { Patient } from '@client/src/data/patients';

const DEFAULT_HOSPITAL_NAME = HOSPITAL_CN_NAME;
const DEFAULT_HOSPITAL_EN = HOSPITAL_EN_NAME;

export function formatDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function formatDateTimeMinute(dateStr: string | undefined | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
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

export function getNowDateTimeMinuteString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface EmrDocumentHeaderProps {
  title: string;
  patient: Patient | null;
  showPageNo?: boolean;
  extraRightInfo?: string;
  admissionDateLabel?: string;
  admissionDateValue?: string;
  titleEn?: string;
  centered?: boolean;
}

export function EmrDocumentHeader({
  title,
  patient,
  showPageNo = false,
  extraRightInfo = '',
  admissionDateLabel = '入院日期',
  admissionDateValue,
  titleEn: titleEnProp = '',
  centered = false,
}: EmrDocumentHeaderProps) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || DEFAULT_HOSPITAL_NAME;
  const hEn = hospitalEnName || DEFAULT_HOSPITAL_EN;

  const resolvedTitleEn: string = (() => {
    if (titleEnProp) return titleEnProp;
    if (SECTION_EN_MAP[title]) return SECTION_EN_MAP[title];
    const readmissionMatch = title.match(/^第\d+次入院记录$/);
    if (readmissionMatch) return 'READMISSION RECORD';
    return '';
  })();

  const bedNo = patient?.bedNo || '—';
  const patientNo = patient?.patientNo || '—';
  const patientNoLabel = getPatientNoLabel(patient?.patientNo || '');
  const dept = patient?.department || '—';
  const ward = patient?.ward || deriveWardFromDept(patient?.department || '');
  const wardDisplay = ward || '—';
  const admitDate = admissionDateValue
    ? formatDateTimeMinute(admissionDateValue)
    : formatDateTimeMinute(patient?.admissionDate);

  const dash = '—';

  const emblemUrl = typeof window !== 'undefined'
    ? new URL(nailongEmblem, window.location.href).href
    : nailongEmblem;

  const headerHtml = useMemo(() => buildPrintHeaderHtml({
    emblemUrl,
    hospitalName: hName,
    hospitalEn: hEn,
    title,
    titleEn: resolvedTitleEn,
    showDivider: true,
    dividerWidth: '1.5px',
    emblemSize: 46,
    cnFontSize: 22,
    enFontSize: 11,
    titleFontSize: 22,
    cnLetterSpacing: '2px',
    enLetterSpacing: '0.5px',
    titleLetterSpacing: '0.15em',
    hospitalBlockWidth: centered ? 0 : 380,
    rightContentHtml: showPageNo ? '<div style="font-size:12px;color:#64748b;">第 1 页</div>' : '',
    autoLetterSpacing: true,
    centered,
  }), [emblemUrl, hName, hEn, title, resolvedTitleEn, showPageNo, centered]);

  return (
    <div className="relative mb-4">
      <style>{PRINT_HEADER_CSS}</style>
      <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <div className="emr-patient-bar" style={{
        width: '100%',
        fontSize: '12.5px',
        fontFamily: 'SimSun, 宋体, serif',
        color: '#000',
        padding: '0 2px',
        boxSizing: 'border-box',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', flexWrap: 'nowrap' }}>
          <span style={{ whiteSpace: 'nowrap' }}>姓名：{patient?.name || dash}</span>
          <span style={{ whiteSpace: 'nowrap' }}>性别：{patient?.gender || dash}</span>
          <span style={{ whiteSpace: 'nowrap' }}>年龄：{patient?.age ? `${patient.age}岁` : dash}</span>
          <span style={{ whiteSpace: 'nowrap', minWidth: '110px' }}>科别：{dept}</span>
          <span style={{ whiteSpace: 'nowrap', minWidth: '90px' }}>病区：{wardDisplay}</span>
          <span style={{ whiteSpace: 'nowrap' }}>床号：{bedNo}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', marginTop: '8px', flexWrap: 'nowrap' }}>
          <span style={{ whiteSpace: 'nowrap', minWidth: '140px' }}>{patientNoLabel}：{patientNo}</span>
          {extraRightInfo && <span style={{ whiteSpace: 'nowrap' }}>{extraRightInfo}</span>}
          <span style={{ whiteSpace: 'nowrap', flex: 1, textAlign: 'right' }}>{admissionDateLabel}：{admitDate}</span>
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
      className={`a4-paper mx-auto ${className}`}
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: '20mm 25mm',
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
  const [imgError, setImgError] = useState(false);
  const handleImgError = useCallback(() => setImgError(true), []);
  const dateTimeStr = dateValue
    ? formatSignatureDateTime(dateValue)
    : formatSignatureDateTime(new Date());
  const dash = '—';
  const LABEL_WIDTH = 72;
  const VALUE_WIDTH = 220;

  const displayName = signatureImgSrc && !imgError ? '' : signingDoctor || '';
  const displaySigImg = signatureImgSrc && !imgError ? signatureImgSrc : '';

  return (
    <div className="flex justify-end mt-8">
      <div className="relative pr-4 pb-[30mm]">
        {editable && !signingDoctor ? (
          <div
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              gap: '6px',
              fontFamily: 'SimSun, 宋体, serif',
              color: '#000',
              fontSize: '14px',
              marginTop: '14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span
                style={{
                  width: `${LABEL_WIDTH}px`,
                  flexShrink: 0,
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                  paddingBottom: '2px',
                }}
              >
                {signLabel}：
              </span>
              <span
                className="text-slate-400 cursor-pointer hover:text-blue-500"
                style={{
                  width: `${VALUE_WIDTH}px`,
                  height: '28px',
                  lineHeight: '28px',
                  textAlign: 'center',
                  transition: 'color 0.2s',
                  borderBottom: '1px solid #000',
                  paddingBottom: '2px',
                  boxSizing: 'border-box',
                }}
                onClick={() => onSelectDoctor && onSelectDoctor('')}
              >
                点击选择医生
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '4px',
              }}
            >
              <span
                style={{
                  width: `${LABEL_WIDTH}px`,
                  flexShrink: 0,
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                  paddingBottom: '2px',
                }}
              >
                {dateLabel}：
              </span>
              <span
                style={{
                  width: `${VALUE_WIDTH}px`,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  borderBottom: '1px solid #000',
                  paddingBottom: '2px',
                  minHeight: '28px',
                  boxSizing: 'border-box',
                  color: '#94a3b8',
                }}
              >
                {dash}
              </span>
            </div>
          </div>
        ) : (
          <SignatureBlock
            doctorName={displayName}
            signatureImg={displaySigImg}
            date={dateTimeStr}
            signLabel={signLabel}
            labelWidth={LABEL_WIDTH}
            valueWidth={VALUE_WIDTH}
            alignRight={false}
          />
        )}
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
