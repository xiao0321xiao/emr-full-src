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
        cnLetterSpacing="2px"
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
            年龄：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', borderBottom: '1px solid #94a3b8', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{patient?.age ? `${patient.age}岁` : dash}</span>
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

export function EmrSignatureBlock({
  signingDoctor,
  signatureImgSrc,
  signLabel = '医师签名',
  dateLabel = '日　　　　期',
  dateValue,
  showSeal = false,
  sealImgSrc,
  editable = false,
  onSelectDoctor,
  onRevoke,
}: EmrSignatureBlockProps) {
  const [imgError, setImgError] = useState(false);
  const handleImgError = useCallback(() => setImgError(true), []);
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
          {/* 签名行：标签 + 下划线区（打印体名字 + 电子签名图，居中显示） */}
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
              width: '280px',
              flexShrink: 0,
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
          {/* 日期行：日期标签 + 日期值下划线（横线与签名行等长对齐，内容居中） */}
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
              width: '280px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              position: 'relative',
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
              {/* 日期标签：叠放在横线左侧上方，与横线左对齐 */}
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: 2,
                  whiteSpace: 'nowrap',
                  color: '#000',
                  fontSize: 14,
                  pointerEvents: 'none',
                }}
              >
                {dateLabel}：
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
