import React, { useRef, useEffect, useState } from 'react';
import type { HospitalCertificate } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { stripIcdCodeFromText } from '@client/src/utils/icd-diagnosis-map';
import { formatAge } from '@shared/utils/age';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';

interface HospitalCertificatePrintProps {
  data: HospitalCertificate;
  className?: string;
  embedded?: boolean;
  stamped?: boolean;
}

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const conditionLabel = (condition?: string): string => {
  if (!condition) return '';
  if (condition === 'urgent') return '紧急';
  return '普通';
};

const formatDiagnosisList = (raw?: string): string => {
  if (!raw?.trim()) return '';
  const stripped = stripIcdCodeFromText(raw);
  let parts: string[] = stripped.split(/\n+/).map((s: string) => s.trim()).filter(Boolean);
  parts = parts.flatMap((p: string) =>
    p.split(/[；;、]/).map((s: string) => s.trim()).filter(Boolean)
  );
  parts = parts.map((p: string) => p.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  const seen = new Set<string>();
  const unique = parts.filter((p: string) => {
    const key = p.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return unique.join('； ');
};

export const HospitalCertificatePrint: React.FC<HospitalCertificatePrintProps> = ({
  data,
  className = '',
  embedded = false,
  stamped = false,
}) => {
  const CN_NAME = '奶龙国第一人民医院';
  const EN_NAME = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";
  const CN_FONT_SIZE = 32;
  const CN_LETTER_SPACING = 8;
  const EMBLEM_SIZE = 60;

  const cnCharCount = CN_NAME.length;
  const cnBlockWidth = cnCharCount * CN_FONT_SIZE + (cnCharCount - 1) * CN_LETTER_SPACING;

  const EN_FONT_SIZE = 14;
  const cnRef = useRef<HTMLDivElement>(null);
  const enRef = useRef<HTMLDivElement>(null);
  const [enSpacing, setEnSpacing] = useState<string>('0px');

  useEffect(() => {
    const cnEl = cnRef.current;
    const enEl = enRef.current;
    if (!cnEl || !enEl) return;
    const wCN = cnEl.getBoundingClientRect().width;
    const wEN = enEl.getBoundingClientRect().width;
    const text = enEl.textContent || '';
    const n = text.length;
    if (wCN <= 0 || wEN <= 0 || n < 2) return;
    const ls = (wCN - wEN) / (n - 1);
    if (isNaN(ls) || !isFinite(ls)) return;
    const clamped = Math.max(0, Math.min(ls, 20));
    setEnSpacing(`${clamped.toFixed(2)}px`);
  }, []);

  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 16;
  const LINE_HEIGHT = 1.9;

  const outerStyle: React.CSSProperties = embedded
    ? {
        width: '100%',
        minHeight: '100%',
        background: '#fff',
        color: '#000',
        boxSizing: 'border-box',
        position: 'relative',
      }
    : {
        width: '210mm',
        minHeight: '297mm',
        padding: '18mm 20mm',
        background: '#fff',
        color: '#000',
        margin: '0 auto',
        boxSizing: 'border-box',
        position: 'relative',
      };

  const fieldRow = (label: string, value: string): React.ReactNode => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 0, whiteSpace: 'nowrap' }}>
      <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', flexShrink: 0, whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', whiteSpace: 'nowrap' }}>
        {value || '—'}
      </span>
    </div>
  );

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        <div style={{ position: 'relative' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <Image
              src={hospitalEmblem}
              alt="院徽"
              style={{
                width: EMBLEM_SIZE,
                height: EMBLEM_SIZE,
                objectFit: 'contain',
                borderRadius: '50%',
                background: 'transparent',
              }}
            />
            <div
              style={{
                width: cnBlockWidth,
                minWidth: cnBlockWidth,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <div
                ref={cnRef}
                style={{
                  fontFamily: FONT,
                  fontSize: CN_FONT_SIZE,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: `${CN_LETTER_SPACING}px`,
                  lineHeight: 1.2,
                  textAlign: 'center',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  paddingLeft: `${CN_LETTER_SPACING}px`,
                }}
              >
                {CN_NAME}
              </div>
              <div
                ref={enRef}
                style={{
                  fontFamily: FONT,
                  fontSize: EN_FONT_SIZE,
                  color: '#000',
                  letterSpacing: enSpacing,
                  lineHeight: 1.2,
                  textAlign: 'center',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  marginTop: 4,
                  fontStyle: 'normal',
                  fontWeight: 'normal',
                }}
              >
                {EN_NAME}
              </div>
            </div>
          </div>

          <div
            style={{
              fontFamily: FONT,
              fontSize: 28,
              fontWeight: 'bold',
              color: '#000',
              lineHeight: 1.4,
              textAlign: 'center',
              marginTop: 8,
              marginBottom: 2,
              whiteSpace: 'nowrap',
            }}
          >
            住院证
          </div>

          <div
            style={{
              position: 'absolute',
              right: 0,
              bottom: 2,
              fontFamily: FONT,
              fontSize: 14,
              color: '#000',
              whiteSpace: 'nowrap',
              textAlign: 'right',
            }}
          >
            登记号：{data.registrationNo || '—'}
          </div>
        </div>

        <div style={{ borderBottom: '1px solid #000', marginTop: 2, marginBottom: 16 }} />

        <div style={{ color: '#000', fontSize: FONT_SIZE, fontFamily: FONT, lineHeight: LINE_HEIGHT }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'baseline',
              gap: 32,
              marginBottom: 8,
            }}
          >
            {fieldRow('姓名：', data.patientName)}
            {fieldRow('性别：', data.patientGender)}
            {fieldRow('年龄：', formatAge(data.patientAge))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'baseline',
              gap: 32,
              marginBottom: 8,
            }}
          >
            {fieldRow('科别：', data.appointmentDepartment)}
            {fieldRow('病室：', data.appointmentWard)}
            {fieldRow('床号：', data.appointmentBed)}
          </div>

          <div style={{ marginBottom: 8 }}>
            {fieldRow('住院号：', data.registrationNo)}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0,
              marginBottom: 8,
            }}
          >
            <span
              style={{
                fontFamily: FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                flexShrink: 0,
                whiteSpace: 'nowrap',
                paddingTop: 2,
              }}
            >
              诊断：
            </span>
            <span
              style={{
                fontFamily: FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                whiteSpace: 'pre-wrap',
                wordBreak: 'normal',
                flex: 1,
                minWidth: 0,
                textAlign: 'left',
              }}
            >
              {formatDiagnosisList(data.preliminaryDiagnosis) || '—'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'baseline',
              gap: 32,
              marginBottom: 8,
            }}
          >
            {fieldRow('入院日期：', formatDate(data.outpatientDate || data.createdAt))}
            {fieldRow('病情：', conditionLabel(data.condition))}
            {fieldRow('是否日间：', data.isDaycare === undefined ? '' : data.isDaycare ? '是' : '否')}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 0,
              marginBottom: 8,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000', flexShrink: 0 }}>
              住院押金：
            </span>
            <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>
              {data.depositAmount != null && data.depositAmount !== '' ? String(data.depositAmount) : '—'}
            </span>
            <span style={{ fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>元</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'baseline',
              gap: 32,
              marginBottom: 8,
            }}
          >
            {fieldRow('申请科室：', data.applyDepartment)}
            {fieldRow('开证医师：', data.prescribingDoctorName)}
          </div>

          <div style={{ marginBottom: 8 }}>
            {fieldRow('联系电话：', data.contactPhone)}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'baseline',
              gap: 32,
              marginBottom: 8,
            }}
          >
            {fieldRow('联系人：', data.contactPerson)}
            {fieldRow('联系人电话：', data.contactPersonPhone)}
          </div>
        </div>

        <div style={{ borderBottom: '1px solid #000', marginTop: 24 }} className="no-break-inside" />

        <div
          style={{
            marginTop: 40,
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 8,
            position: 'relative',
          }}
          className="no-break-inside"
        >
          <span
            style={{
              fontFamily: FONT,
              fontSize: FONT_SIZE,
              color: '#000',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            医师签名：
          </span>
          {data.doctorSignature ? (
            <div
              style={{
                width: 160,
                height: 48,
                minWidth: 160,
                maxWidth: 160,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Image
                src={data.doctorSignature}
                alt="医师签名"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  backgroundColor: 'transparent',
                  display: 'block',
                  margin: '0 auto',
                }}
              />
            </div>
          ) : (
            <span
              style={{
                fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                fontSize: 24,
                color: '#000',
                whiteSpace: 'nowrap',
                minWidth: '80px',
                textAlign: 'center',
              }}
            >
              {data.prescribingDoctorName || '—'}
            </span>
          )}

          {stamped && (
            <Image
              src={stampImg}
              alt="医院业务专用章"
              style={{
                position: 'absolute',
                right: 0,
                bottom: '-30px',
                width: '45mm',
                height: '45mm',
                zIndex: 0,
                opacity: 0.85,
                pointerEvents: 'none',
                objectFit: 'contain',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalCertificatePrint;
