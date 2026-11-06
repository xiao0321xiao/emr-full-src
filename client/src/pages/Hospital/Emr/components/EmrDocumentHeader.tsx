import { useState, useCallback } from 'react';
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

const TITLE_EN_MAP: Record<string, string> = {
  '入院记录': 'ADMISSION RECORD',
  '首次病程记录': 'FIRST COURSE RECORD',
  '日常病程记录': 'DAILY PROGRESS NOTE',
  '上级医师查房记录': 'SENIOR PHYSICIAN WARD ROUND RECORD',
  '术前小结': 'PREOPERATIVE SUMMARY',
  '术后首次病程记录': 'FIRST POSTOPERATIVE NOTE',
  '疑难病例讨论': 'DIFFICULT CASE DISCUSSION',
  '交接班记录': 'HANDOVER RECORD',
  '转科记录': 'TRANSFER RECORD',
  '手术记录': 'OPERATION RECORD',
  '麻醉记录': 'ANESTHESIA RECORD',
  '出院小结': 'DISCHARGE SUMMARY',
  '死亡记录': 'DEATH RECORD',
  '会诊单': 'CONSULTATION SHEET',
  '转诊单': 'REFERRAL FORM',
  '住院须知/入院告知': 'ADMISSION NOTICE',
  '知情同意书': 'INFORMED CONSENT',
  '再入院记录': 'READMISSION RECORD',
};

interface EmrDocumentHeaderProps {
  title: string;
  patient: Patient | null;
  showPageNo?: boolean;
  extraRightInfo?: string;
  admissionDateLabel?: string;
  admissionDateValue?: string;
  titleEn?: string;
}

export function EmrDocumentHeader({
  title,
  patient,
  showPageNo = false,
  extraRightInfo = '',
  admissionDateLabel = '入院日期',
  admissionDateValue,
  titleEn: titleEnProp = '',
}: EmrDocumentHeaderProps) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const hName = hospitalName || DEFAULT_HOSPITAL_NAME;
  const hEn = hospitalEnName || DEFAULT_HOSPITAL_EN;

  // 标题英文名：传入优先 → 映射表查找 → 动态模式匹配 → 空字符串
  const resolvedTitleEn: string = (() => {
    if (titleEnProp) return titleEnProp;
    if (TITLE_EN_MAP[title]) return TITLE_EN_MAP[title];
    // 匹配「第N次入院记录」模式（如：第2次入院记录）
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

  return (
    <div className="relative mb-4">
      <PrintDocumentHeader
        hospitalName={hName}
        hospitalEn={hEn}
        title={title}
        titleEn={resolvedTitleEn}
        emblemSize={46}
        showDivider={true}
        rightContent={showPageNo ? <div className="text-xs text-slate-500">第 1 页</div> : undefined}
      />
      <div
        style={{
          width: '100%',
          fontSize: '12.5px',
          fontFamily: 'SimSun, 宋体, serif',
          color: '#000',
          marginTop: '8px',
          padding: '0 2px',
          boxSizing: 'border-box',
          marginBottom: '8px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', flexWrap: 'nowrap' }}>
          <span style={{ whiteSpace: 'nowrap' }}>姓名：{patient?.name || dash}</span>
          <span style={{ whiteSpace: 'nowrap' }}>性别：{patient?.gender || dash}</span>
          <span style={{ whiteSpace: 'nowrap' }}>年龄：{patient?.age ? `${patient.age}岁` : dash}</span>
          <span style={{ whiteSpace: 'nowrap' }}>科别：{dept}</span>
          <span style={{ whiteSpace: 'nowrap' }}>病区：{wardDisplay}</span>
          <span style={{ whiteSpace: 'nowrap' }}>床号：{bedNo}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', marginTop: '8px', flexWrap: 'nowrap' }}>
          <span style={{ whiteSpace: 'nowrap' }}>{patientNoLabel}：{patientNo}</span>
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
      className={`mx-auto bg-white border border-slate-300 rounded-lg shadow-sm print:border-0 print:shadow-none ${className}`}
      style={{
        width: '210mm',
        maxWidth: '100%',
        minHeight: '297mm',
        padding: '20mm 25mm',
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
  const [imgError, setImgError] = useState(false);
  const handleImgError = useCallback(() => setImgError(true), []);
  const dateTimeStr = dateValue ? formatDateTimeMinute(dateValue) : getNowDateTimeMinuteString();
  const dash = '—';

  // 标签宽度：容纳最宽的"日　　期："（5 个全角字宽 + 余量），两行标签左对齐
  const LABEL_WIDTH = '84px';

  return (
    <div className="flex justify-end mt-8">
      <div className="relative pr-4 pb-[30mm]">
        {/* 签名+日期容器：固定宽度，标签左对齐，横线等长 */}
        <div
          style={{
            display: 'inline-block',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            fontSize: '14px',
          }}
        >
          {/* 签名行：标签（固定宽，左对齐） + 下划线区（打印体名字 + 电子签名图，居中显示） */}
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
            <span style={{ width: LABEL_WIDTH, flexShrink: 0, whiteSpace: 'nowrap', color: '#000', fontSize: 14, textAlign: 'left' }}>
              {signLabel}：
            </span>
            <div style={{
              flex: 1,
              minWidth: '200px',
              borderBottom: '1px solid #000',
              minHeight: 36,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              gap: '10px',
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
                    lineHeight: 1.3,
                  }}
                >
                  {signingDoctor}
                </span>
                {signatureImgSrc && !imgError && (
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
                      onError={handleImgError}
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
                {imgError && signingDoctor && (
                  <span
                    style={{
                      fontFamily: 'cursive',
                      fontStyle: 'italic',
                      color: '#666',
                      fontSize: '18px',
                      lineHeight: 1,
                      paddingBottom: '2px',
                    }}
                  >
                    {signingDoctor}
                  </span>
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
          {/* 日期行：标签（与签名行同宽，左对齐） + 下划线区（与签名行横线等长，日期值居中） */}
          <div
            style={{
              display: 'flex',
              marginTop: '6px',
              whiteSpace: 'nowrap',
              color: '#000',
              alignItems: 'flex-end',
              gap: '4px',
            }}
          >
            <span style={{ width: LABEL_WIDTH, flexShrink: 0, whiteSpace: 'nowrap', color: '#000', fontSize: 14, textAlign: 'left' }}>
              {dateLabel}：
            </span>
            <div style={{
              flex: 1,
              minWidth: '200px',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}>
              <span
                style={{
                  width: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  color: '#000',
                  fontWeight: 'normal',
                  fontSize: 14,
                  borderBottom: '1px solid #000',
                  padding: '0 4px',
                  minHeight: 22,
                  textAlign: 'center',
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
