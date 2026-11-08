import { SignatureBlock } from '@client/src/components/signature-block/SignatureBlock';
import { formatSignatureDateTime } from '@client/src/components/signature-block/SignatureBlock';
import { useState, useCallback, useRef, useEffect } from 'react';
import { Image } from '@client/src/components/ui/image';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import '@client/src/components/a4-stacking.css';
import { deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { PagedA4Container } from '@client/src/components/PagedA4Container';
import type { Patient } from '@client/src/data/patients';
// 打印用工具（buildPrintHeaderHtml / PRINT_HEADER_CSS）保留在 print-header.ts 中，
// 各页面自行 import 用于打印/导出 PDF，EmrDocumentHeader 屏幕渲染不再使用。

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
  centered = true,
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
    ? formatDateTimeMinute(admissionDateValue)
    : formatDateTimeMinute(patient?.admissionDate);

  const dash = '—';

  const emblemUrl = typeof window !== 'undefined'
    ? new URL(hospitalEmblem, window.location.href).href
    : hospitalEmblem;

  // 院徽大小 = 中文字号 × 1.28
  const CN_FONT_SIZE = 22;
  const EMBLEM_SIZE = Math.round(CN_FONT_SIZE * 1.28); // ≈ 28px

  const cnRef = useRef<HTMLSpanElement>(null);
  const [cnWidth, setCnWidth] = useState(0);

  useEffect(() => {
    if (cnRef.current) {
      setCnWidth(cnRef.current.offsetWidth);
    }
  }, [hName]);

  return (
    <div className="relative pb-3" style={{ width: '100%' }}>
      {/* ===== 页眉：院徽 + 院名（中+英） —— 整块水平居中 ===== */}
      <div style={{
        display: 'flex',
        justifyContent: centered ? 'center' : 'flex-start',
        alignItems: 'center',
        gap: '16px',
        width: '100%',
      }}>
        <Image
          src={emblemUrl}
          alt="院徽"
          style={{
            width: `${EMBLEM_SIZE}px`,
            height: `${EMBLEM_SIZE}px`,
            objectFit: 'contain',
            flexShrink: 0,
            display: 'block',
            background: 'transparent',
          }}
        />
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          flexShrink: 0,
          gap: '2px',
        }}>
          <span
            ref={cnRef}
            style={{
              fontFamily: 'SimHei, 微软雅黑, 黑体, sans-serif',
              fontSize: `${CN_FONT_SIZE}px`,
              fontWeight: 700,
              color: '#1a365d',
              letterSpacing: '2px',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              display: 'block',
            }}
          >
            {hName}
          </span>
          {cnWidth > 0 && (
            <span
              style={{
                fontFamily: "'Times New Roman', Times, 'SimSun', serif",
                fontSize: '11px',
                fontWeight: 'normal',
                color: '#4a5568',
                lineHeight: 1.2,
                width: `${cnWidth}px`,
                textAlign: 'justify',
                textAlignLast: 'justify',
                textJustify: 'inter-character',
                whiteSpace: 'nowrap',
                display: 'block',
                overflow: 'visible',
              }}
            >
              {hEn}
            </span>
          )}
        </div>
      </div>

      {/* ===== 文档标题：左对齐，只有中文 ===== */}
      <div style={{
        marginTop: '8px',
        marginBottom: '6px',
        fontSize: '22px',
        fontWeight: 400,
        fontFamily: 'SimHei, 微软雅黑, 黑体, sans-serif',
        textAlign: 'left',
        color: '#000',
        lineHeight: 1.3,
      }}>
        {title}
      </div>

      {/* ===== 患者信息栏（两排 flex justify-between，12.5px 宋体） ===== */}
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

      {/* ===== 黑色下划线分隔线 ===== */}
      <div style={{
        borderBottom: '1.5px solid #000',
        marginTop: '4px',
      }} />
    </div>
  );
}

interface EmrA4ContainerProps {
  children: React.ReactNode;
  className?: string;
  pageHeader?: React.ReactNode;
  showPageNumbers?: boolean;
}

export function EmrA4Container({
  children,
  className = '',
  pageHeader,
  showPageNumbers = true,
}: EmrA4ContainerProps) {
  // 传了 pageHeader 则启用分页堆叠模式（多张 A4 纸 + 每页重复页眉 + 页码）
  if (pageHeader) {
    return (
      <PagedA4Container
        className={className}
        pageHeader={pageHeader}
        showPageNumbers={showPageNumbers}
      >
        {children}
      </PagedA4Container>
    );
  }
  // 旧行为：单张长纸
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
