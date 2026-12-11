import { Image } from '@client/src/components/ui/image';
import { formatAge } from '@shared/utils/age';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { formatCnDateTime, formatCnDate } from '@client/src/utils/format-cn-datetime';
import type { Patient } from '@client/src/data/patients';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import type { SignatureRole } from '@client/src/utils/signature-utils';

const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
const DEFAULT_HOSPITAL_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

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
  // 住院文书优先用住院号（ZY 开头），不能把门诊号（MZ 开头）当住院号打印。
  const hasAdmissionInfo = Boolean(admissionDateValue || patient?.admissionDate);
  const patientNo =
    (hasAdmissionInfo ? patient?.inpatientNo : patient?.patientNo) ||
    patient?.patientNo ||
    patient?.inpatientNo ||
    (patient as any)?.inpatientNos?.[0] ||
    '';
  const patientNoLabel = hasAdmissionInfo ? '住院号' : getPatientNoLabel(patient?.patientNo || patientNo);
  // 兼容旧数据/后端返回的不同字段名，避免已编排科室病区后病程表头仍显示空白。
  // 同时从全局患者库/床位编排缓存兜底，床位编排后即使当前 patient 对象还是旧快照也能带出科室病区。
  const stay = getPatientStayInfo(patient?.id);
  const dept = patient?.department || (patient as any)?.deptName || (patient as any)?.currentDeptName || (patient as any)?.admissionDeptName || stay.department || '';
  const ward = patient?.ward || (patient as any)?.wardName || (patient as any)?.currentWardName || stay.ward || deriveWardFromDept(dept);
  const finalBedNo = bedNo || stay.bedNo || '';
  const wardDisplay = ward || '';
  const admitDate = admissionDateValue
    ? formatDateTime(admissionDateValue)
    : formatDateTime(patient?.admissionDate);
  const dischargeDate = dischargeDateValue
    ? formatDateTime(dischargeDateValue)
    : formatDateTime(patient?.dischargeDate);
  const isRealValue = (value: string) => {
    const text = String(value || '').trim();
    return text !== '' && !/^[-—–]+$/.test(text);
  };
  const showPatientNo = isRealValue(patientNo);
  const showAdmitDate = isRealValue(admitDate);
  /* 出院日期是住院病历表头的固定字段，在院患者显示“未出院”，不能整项隐藏。 */
  const showDischargeDate = true;
  const dischargeDateText = showDischargeDate && isRealValue(dischargeDate) ? dischargeDate : '未出院';
  const showSecondRow = showPatientNo || showAdmitDate || showDischargeDate || Boolean(extraRightInfo);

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
            床号：<span style={{ display: 'inline-block', flex: 1, minWidth: '3em', maxWidth: '6em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center' }}>{finalBedNo}</span>
          </div>
        </div>
        {/* 第二行：住院号 / 入院日期 / 出院日期；空值与「-」不显示 */}
        {showSecondRow && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {showPatientNo && (
            <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 2 }}>
              {patientNoLabel}：<span style={{ display: 'inline-block', flex: 1, minWidth: '8em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{patientNo}</span>
            </div>
          )}
          {showPatientNo && (extraRightInfo || showAdmitDate || showDischargeDate) && (
            <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          )}
          {extraRightInfo && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 1 }}>{extraRightInfo}</div>
              {(showAdmitDate || showDischargeDate) && <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>}
            </>
          )}
          {showAdmitDate && (
            <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 3 }}>
              {admissionDateLabel}：<span style={{ display: 'inline-block', flex: 1, minWidth: '12em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{admitDate}</span>
            </div>
          )}
          {showAdmitDate && showDischargeDate && (
            <span style={{ margin: '0 4px', flexShrink: 0 }}>　</span>
          )}
          {showDischargeDate && (
            <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', flex: 3 }}>
              出院日期：<span style={{ display: 'inline-block', flex: 1, minWidth: '12em', padding: '0 2px', lineHeight: '1.4', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>{dischargeDateText}</span>
            </div>
          )}
        </div>
        )}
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
        // 屏幕预览与 A4 打印页边距保持一致，避免“预览留白大、打印边距小”的错位
        padding: '12mm 15mm 15mm 18mm',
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
  /** 签名日期是否显示时分秒（病程记录类文书开启） */
  showTime?: boolean;
  showSeal?: boolean;
  sealImgSrc?: string;
  editable?: boolean;
  /** 是否允许一次选择多名医师（病程签名用） */
  multiple?: boolean;
  role?: SignatureRole;
  onSelectDoctor?: (name: string) => void;
  /** 多医师模式下的选择回调 */
  onSelectDoctors?: (names: string[]) => void;
  onRevoke?: () => void;
}

export function formatIsoDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 文书屏幕签名区的日期：纯日期统一显示为“YYYY年MM月DD日”，已带中文/时间的只取年月日 */
function formatSignatureDate(dateStr: string | undefined | null, withTime = false): string {
  if (!dateStr) return '';
  const pad = (n: number | string) => String(n).padStart(2, '0');
  if (withTime) {
    const cn = String(dateStr).match(/^(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2})[：:时](\d{1,2})分?(?:[：:]?(\d{1,2})秒?)?)?/);
    if (cn) {
      const [, y, m, d, hh, mi, ss] = cn;
      return `${y}年${pad(m)}月${pad(d)}日 ${pad(hh || 0)}:${pad(mi || 0)}:${pad(ss || 0)}`;
    }
    const iso = String(dateStr).match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2})[：:](\d{1,2})(?:[：:](\d{1,2}))?)?/);
    if (iso) {
      const [, y, m, d, hh, mi, ss] = iso;
      return `${y}年${pad(m)}月${pad(d)}日 ${pad(hh || 0)}:${pad(mi || 0)}:${pad(ss || 0)}`;
    }
    const dt = new Date(dateStr);
    if (!isNaN(dt.getTime())) {
      return `${dt.getFullYear()}年${pad(dt.getMonth() + 1)}月${pad(dt.getDate())}日 ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
    }
    return dateStr;
  }
  const cn = String(dateStr).match(/^(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (cn) {
    const [, y, m, d] = cn;
    return `${y}年${m.padStart(2, '0')}月${d.padStart(2, '0')}日`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || /^\d{4}\/\d{2}\/\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split(/[-\/]/);
    return `${y}年${m}月${d}日`;
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}年${pad(d.getMonth() + 1)}月${pad(d.getDate())}日`;
}

export function EmrSignatureBlock({
  signingDoctor,
  signatureImgSrc,
  signLabel = '医师签名',
  dateLabel = '日　　期',
  dateValue,
  showTime = false,
  showSeal = false,
  sealImgSrc,
  editable = false,
  multiple = false,
  role = 'doctor',
  onSelectDoctor,
  onSelectDoctors,
  onRevoke,
}: EmrSignatureBlockProps) {
  const dateStr = dateValue ? formatSignatureDate(dateValue, showTime) : getTodayDateString();
  const dash = '';

  const labelWidth = 80;
  const labelGap = 8;
  const rowGap = 7;

  const labelStyle: React.CSSProperties = {
    width: labelWidth,
    minWidth: labelWidth,
    maxWidth: labelWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    textAlign: 'left',
    color: '#000',
    fontSize: 14,
    lineHeight: '28px',
    fontFamily: 'SimSun, 宋体, serif',
  };

  const valueStyle: React.CSSProperties = {
    width: 'auto',
    minWidth: 150,
    maxWidth: '100%',
    flexShrink: 0,
    padding: '0 4px',
    textAlign: 'left',
    lineHeight: '28px',
    minHeight: '30px',
    whiteSpace: 'nowrap',
    overflow: 'visible',
    display: 'flex',
    alignItems: 'center',
    color: '#000',
    boxSizing: 'border-box',
    fontSize: 14,
    fontFamily: 'SimSun, 宋体, serif',
  };

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'flex-end',
    gap: labelGap,
    color: '#000',
  };

  return (
    <div style={{ marginTop: '18px' }}>
      <div className="relative" style={{ width: 'fit-content', maxWidth: '100%', marginLeft: 'auto', marginRight: 0 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            fontSize: '14px',
            gap: `${rowGap}px`,
          }}
        >
          <div style={rowStyle}>
            <span style={labelStyle}>
              {signLabel}：
            </span>
            <div style={valueStyle}>
              {editable && multiple ? (
                <SignatureSelect
                  role={role}
                  multiple
                  values={String(signingDoctor || '').split(/[\/、,，]/).map((n) => n.trim()).filter(Boolean)}
                  label={signingDoctor ? '' : '选择医师（可多选）'}
                  editable
                  variant="button"
                  onChange={(names) => onSelectDoctors && onSelectDoctors(names)}
                  onRevoke={onRevoke}
                />
              ) : editable ? (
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
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      whiteSpace: 'nowrap',
                      color: '#000',
                      fontWeight: 400,
                      fontSize: 14,
                      lineHeight: '28px',
                    }}
                  >
                    {signingDoctor}
                  </span>
                  {signatureImgSrc && (
                    <Image
                      src={signatureImgSrc}
                      alt={signingDoctor}
                      title={signingDoctor}
                      style={{
                        height: '30px',
                        width: 'auto',
                        maxWidth: '140px',
                        objectFit: 'contain',
                        verticalAlign: 'middle',
                        backgroundColor: 'transparent',
                      }}
                    />
                  )}
                </div>
              ) : (
                <span style={{ color: '#94a3b8' }}>{dash}</span>
              )}
            </div>
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>
              {dateLabel}：
            </span>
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
