import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getSignatureByName, hasRealSignature } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { formatAge } from '@shared/utils/age';
import { DocumentPrintHeader } from '@client/src/components/print/DocumentPrintHeader';
import { lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';


interface DiagnosisItem {
  key: string;
  name: string;
  code: string;
}

interface SurgeryItemRow {
  name: string;
  code: string;
  level?: string;
}

interface SurgeryRequestPrintProps {
  data: {
    id: string;
    /** 申请单编号（后端生成的正式编号，优先使用） */
    requestNo?: string;
    patient: string;
    gender: string;
    age: number | string;
    birthDate?: string;
    phone?: string;
    dept: string;
    surgeryDept?: string;
    bedNo: string;
    patientNo: string;
    medicalRecordNo?: string;
    outpatientNoDisplay?: string;
    patientType?: string;
    allergies?: string;
    pastSurgeryHistory?: string;
    pastMedicalHistory?: string;
    comorbidities?: string;
    surgeries: SurgeryItemRow[] | string[];
    surgeryCode?: string;
    estimatedDurationDisplay?: string;
    surgerySite?: string;
    surgeryPosition?: string;
    incisionType?: string;
    surgeryIndication?: string;
    surgeryPurpose?: string;
    anesthesiaRequirements?: string;
    intraoperativeRequirements?: string;
    postoperativeNotes?: string;
    level: string;
    date: string;
    doctor: string;
    firstAssistant?: string;
    secondAssistant?: string;
    anesthesiologist?: string;
    scrubNurse?: string;
    circulatingNurse?: string;
    operatingRoom?: string;
    estimatedDuration?: string;
    bloodPreparation?: string;
    bloodAmount?: string;
    bloodLoss?: string;
    skinTest?: string;
    implants?: string;
    preoperativeMeds?: string;
    needIcu?: string;
    urgency: string;
    anesthesiaType: string;
    diagnosis: DiagnosisItem[];
    preoperativePrep?: string;
    specialNotes?: string;
    directorOpinion?: string;
    anesthesiaOpinion?: string;
    createdAt?: string;
    directorSignName?: string;
    directorTitle?: string;
    directorApprovedAt?: string;
    anesthesiologistSignName?: string;
    anesDate?: string;
    applicantTitle?: string;
    applicantSignerName?: string;
    applicantSignImageKey?: string;
    applicantSignedAt?: string;
    deptApproverSignerName?: string;
    deptApproverSignImageKey?: string;
    deptApproverSignedAt?: string;
    anesthesiaApproverSignerName?: string;
    anesthesiaApproverSignImageKey?: string;
    anesthesiaApproverSignedAt?: string;
  };
  embedded?: boolean;
  className?: string;
}

const formatDiagnosisWithCode = (diagnosis: DiagnosisItem[]): string =>
  diagnosis.map((d) =>
    formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name)),
  ).join('、');

import { formatCnDateTime, formatCnDate } from '@client/src/utils/format-cn-datetime';
import { Image } from '@client/src/components/ui/image';

export const SurgeryRequestPrint: React.FC<SurgeryRequestPrintProps> = ({
  data,
  className = '',
  embedded = false,
}) => {
  const FONT = '"Songti SC", "SimSun", "宋体", "STSong", Georgia, serif';
  const DATE_FONT = '"KaiTi", "楷体", "STKaiti", "Songti SC", "SimSun", serif';
  const FONT_SIZE = 12.5;
  const LINE_HEIGHT = 1.6;
  // 签名列标题字号：默认 12px，空间不足时最小缩至 10px
  const SIGN_COL_TITLE_FONT = 'clamp(10px, 1.6vw, 12px)';
  // 签名姓名楷体字号：默认 22px，空间不足时最小缩至 14px（签字名不会太小）
  const SIGN_NAME_FONT = 'clamp(14px, 2.8vw, 22px)';
  // 日期行字号：默认 11px，空间不足时最小缩至 10px
  const SIGN_DATE_FONT = 'clamp(10px, 1.4vw, 11px)';

  const isInpatientByNo = (no: string): boolean => {
    if (!no) return true;
    const upper = no.toUpperCase().trim();
    if (upper.startsWith('MZ')) return false;
    if (upper.startsWith('ZY')) return true;
    return true;
  };

  const headerWrapRef = useRef<HTMLDivElement>(null);
  const [enNameScale, setEnNameScale] = useState<number>(1);
  const [headerReady, setHeaderReady] = useState<boolean>(false);
  const DIVIDER_W = 642.844;
  const NAME_BLOCK_RATIO = 0.8;
  const EMBLEM_GAP = 8.4;

  useEffect(() => {
    if (!headerWrapRef.current) return;
    const headerEl = headerWrapRef.current.querySelector(
      '.surgery-request-header',
    ) as HTMLElement | null;
    const rowEl = headerWrapRef.current.querySelector(
      '.surgery-request-header .doc-header-row',
    ) as HTMLElement | null;
    const namesEl = headerWrapRef.current.querySelector(
      '.surgery-request-header .doc-hospital-names',
    ) as HTMLElement | null;
    const emblemEl = headerWrapRef.current.querySelector(
      '.surgery-request-header .doc-hospital-emblem',
    ) as HTMLElement | null;
    const cnEl = headerWrapRef.current.querySelector(
      '.surgery-request-header .doc-hospital-name-cn',
    ) as HTMLElement | null;
    const enEl = headerWrapRef.current.querySelector(
      '.surgery-request-header .doc-hospital-name-en',
    ) as HTMLElement | null;
    if (!headerEl || !rowEl || !namesEl || !emblemEl || !cnEl || !enEl) return;

    let iteration = 0;
    let cnFontPt = 24;

    const fit = (): void => {
      iteration += 1;
      if (iteration > 5) {
        setHeaderReady(true);
        return;
      }

      cnEl.style.fontSize = `${cnFontPt}pt`;

      const namesRect = namesEl.getBoundingClientRect();
      const cnRect = cnEl.getBoundingClientRect();
      const enRect = enEl.getBoundingClientRect();
      const textBlockH = namesRect.height;
      const cnW = cnRect.width;
      const enW = enRect.width;

      if (textBlockH <= 0 || cnW <= 0 || enW <= 0) {
        requestAnimationFrame(fit);
        return;
      }

      emblemEl.style.width = `${textBlockH}px`;
      emblemEl.style.height = `${textBlockH}px`;

      const enScale = cnW / enW;
      enEl.style.transform = `scaleX(${enScale})`;
      enEl.style.transformOrigin = 'center center';

      const targetBlockW = DIVIDER_W * NAME_BLOCK_RATIO;
      const currentBlockW = textBlockH + EMBLEM_GAP + cnW;

      if (Math.abs(currentBlockW - targetBlockW) / targetBlockW < 0.01) {
        setEnNameScale(enScale);
        setHeaderReady(true);
        return;
      }

      const scaleRatio = (targetBlockW - EMBLEM_GAP) / (textBlockH + cnW);
      cnFontPt = cnFontPt * scaleRatio;
      requestAnimationFrame(fit);
    };

    requestAnimationFrame(fit);
  }, []);

  const outerStyle: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    color: '#000',
    fontFamily: FONT,
    fontSize: FONT_SIZE,
    lineHeight: LINE_HEIGHT,
    WebkitPrintColorAdjust: 'exact',
    printColorAdjust: 'exact',
    ['--en-name-scale' as string]: enNameScale,
    opacity: headerReady ? 1 : 0,
    transition: 'opacity 0.1s ease-out',
  };

  const labelStyle: React.CSSProperties = {
    whiteSpace: 'nowrap',
    minWidth: '56px',
    padding: '2px',
    textAlign: 'center',
    verticalAlign: 'middle',
    fontWeight: 700,
    backgroundColor: '#fff',
    color: '#000',
    fontSize: '9.5pt',
  };

  const wideLabelStyle: React.CSSProperties = {
    ...labelStyle,
    minWidth: '72px',
  };

  const sectionLabelStyle: React.CSSProperties = {
    ...labelStyle,
    textAlign: 'center',
  };

  const wideSectionLabelStyle: React.CSSProperties = {
    ...wideLabelStyle,
    textAlign: 'center',
    verticalAlign: 'middle',
  };

  const valueStyle: React.CSSProperties = {
    textAlign: 'center',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    lineHeight: 1.5,
    backgroundColor: '#fff',
    color: '#000',
    padding: '2px',
    fontSize: '9.5pt',
  };

  const valueNumStyle: React.CSSProperties = {
    ...valueStyle,
    fontVariantNumeric: 'tabular-nums',
  };

  const longValueStyle: React.CSSProperties = {
    textAlign: 'left',
    verticalAlign: 'top',
    whiteSpace: 'normal',
    wordBreak: 'break-all',
    overflowWrap: 'anywhere',
    overflow: 'hidden',
    lineHeight: 1.5,
    padding: '4px 6px',
    minHeight: '60px',
    backgroundColor: '#fff',
    color: '#000',
    fontSize: '9.5pt',
  };

  const diagnosisNames = data.diagnosis?.length
    ? formatDiagnosisWithCode(data.diagnosis)
    : '';

  // UUID 正则：用于过滤住院号/门诊号/病历号中的 UUID
  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const safePatientNo = data.patientNo && !UUID_REGEX.test(data.patientNo) ? data.patientNo : '';
  const safeMedicalRecordNo = data.medicalRecordNo && !UUID_REGEX.test(data.medicalRecordNo)
    ? data.medicalRecordNo
    : '';

  // 规范化手术项目为 SurgeryItemRow 数组
  const surgeryRows: SurgeryItemRow[] = useMemo(() => {
    if (!data.surgeries || data.surgeries.length === 0) return [];
    return data.surgeries.map((s) => {
      if (typeof s === 'string') {
        return { name: s, code: '' };
      }
      return s;
    });
  }, [data.surgeries]);

  // 预计时长显示格式
  const durationDisplay = data.estimatedDurationDisplay
    ?? (data.estimatedDuration
      ? `${data.estimatedDuration}${/分钟/.test(String(data.estimatedDuration)) ? '' : ' 分钟'}`
      : '');

  // 申请医师签名（新字段优先，回退到老字段 doctor）
  const applicantSigner = data.applicantSignerName || data.doctor || '';
  const applicantSignImageKey = data.applicantSignImageKey || (data.doctor && hasRealSignature(data.doctor, 'doctor') ? data.doctor : '') || '';
  const applicantSignedAt = data.applicantSignedAt || data.createdAt || data.date || '';
  const applicantSigSrc = applicantSignImageKey && hasRealSignature(applicantSignImageKey, 'doctor')
    ? getSignatureByName(applicantSignImageKey, 'doctor')
    : '';

  // 科主任审批签名（新字段优先，回退到老字段 directorSignName）
  const deptApproverSigner = data.deptApproverSignerName || data.directorSignName || '';
  const deptApproverSignImageKey = data.deptApproverSignImageKey
    || (data.directorSignName && hasRealSignature(data.directorSignName, 'doctor') ? data.directorSignName : '')
    || '';
  const deptApproverSignedAt = data.deptApproverSignedAt || data.directorApprovedAt || '';
  const deptApproverSigSrc = deptApproverSignImageKey && hasRealSignature(deptApproverSignImageKey, 'doctor')
    ? getSignatureByName(deptApproverSignImageKey, 'doctor')
    : '';

  // 麻醉科审批签名（新字段优先，回退到老字段 anesthesiologistSignName）
  const anesthesiaApproverSigner = data.anesthesiaApproverSignerName || data.anesthesiologistSignName || '';
  const anesthesiaApproverSignImageKey = data.anesthesiaApproverSignImageKey
    || (data.anesthesiologistSignName && hasRealSignature(data.anesthesiologistSignName, 'anesthesia') ? data.anesthesiologistSignName : '')
    || '';
  const anesthesiaApproverSignedAt = data.anesthesiaApproverSignedAt || data.anesDate || '';
  const anesthesiaApproverSigSrc = anesthesiaApproverSignImageKey && hasRealSignature(anesthesiaApproverSignImageKey, 'anesthesia')
    ? getSignatureByName(anesthesiaApproverSignImageKey, 'anesthesia')
    : '';

  const isInpatient = isInpatientByNo(safePatientNo || '');
  const noLabel = isInpatient ? '住院号' : '门诊号';
  const bedDisplay = isInpatient ? (data.bedNo || '') : '×';
  const inpatientNoDisplay = isInpatient ? safePatientNo : '';
  const outpatientNoDisplay = isInpatient
    ? (data.outpatientNoDisplay && !UUID_REGEX.test(data.outpatientNoDisplay) ? data.outpatientNoDisplay : '')
    : safePatientNo;

  const formatRequestNo = (id: string): string => {
    // 优先使用后端返回的正式编号
    if (data.requestNo && data.requestNo !== '预览' && data.requestNo.trim()) {
      return data.requestNo;
    }
    if (!id || id === '预览') return '';
    const date = data.date || new Date().toISOString().slice(0, 10);
    const ymd = date.replace(/-/g, ''); // YYYYMMDD
    // 3 位序号：取 ID 末 3 位的数字或哈希（降级方案，以后端返回为准）
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0;
    }
    const seq = String(Math.abs(hash) % 1000).padStart(3, '0');
    // 5 位大写防伪码，剔除 O/0/I/1 易混淆字符
    const ANTI_FORGERY_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    let seed = Math.abs(hash);
    for (let i = 0; i < 5; i++) {
      code += ANTI_FORGERY_CHARS[seed % ANTI_FORGERY_CHARS.length];
      seed = Math.floor(seed / ANTI_FORGERY_CHARS.length);
    }
    return `SQ${ymd}${seq}${code}`;
  };



  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div id="surgery-request-paper" style={outerStyle}>
        <div ref={headerWrapRef}>
          <DocumentPrintHeader
            title="手术申请单"
            titleEn="SURGERY REQUEST FORM"
            className="surgery-request-header"
          />
        </div>
        <style>{`
          .surgery-request-header { margin: 0 auto 16px !important; width: 642.844px !important; overflow: visible !important; }
          .surgery-request-header .doc-header-row {
            justify-content: center !important;
            gap: 8.4px !important;
          }
          .surgery-request-header .doc-hospital-emblem {
            object-fit: contain !important;
            flex-shrink: 0 !important;
            overflow: visible !important;
            border-radius: 0 !important;
          }
          .surgery-request-header .doc-hospital-names {
            flex: 0 0 auto !important;
            width: auto !important;
          }
          .surgery-request-header .doc-hospital-name-cn {
            display: block !important;
            font-weight: 700 !important;
            letter-spacing: 0.5px !important;
            text-align: center !important;
            white-space: nowrap !important;
            width: auto !important;
          }
          .surgery-request-header .doc-hospital-name-cn > span {
            display: inline !important;
            flex: none !important;
          }
          .surgery-request-header .doc-hospital-name-en {
            font-weight: 700 !important;
            white-space: nowrap !important;
            display: block !important;
            text-align: center !important;
            width: auto !important;
            transform-origin: center center !important;
          }
          .surgery-request-header .doc-hospital-name-en > span {
            display: inline !important;
            flex: none !important;
          }
          .surgery-request-header.with-divider::after {
            width: 642.844px !important;
            left: 0 !important;
            transform: none !important;
          }
        `}</style>
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'nowrap',
            gap: '8px',
            fontFamily: FONT,
            fontSize: 12,
            letterSpacing: 0,
            color: '#000',
            marginBottom: 8,
          }}
          className="no-break-inside"
        >
          <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>申请单编号：{formatRequestNo(data.id)}</span>
          <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>申请科室：{data.dept || ''}</span>
          <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto', fontFamily: DATE_FONT }}>申请日期：{formatCnDate(data.createdAt) || formatCnDate(data.date)}</span>
        </div>

        {/* 信息表格 */}
        <table className="print-table" style={{ width: '100%', tableLayout: 'auto', borderCollapse: 'collapse' }}>
          <tbody>
            {/* 第1行：姓名 / 性别 / 年龄 / 出生日期 / 科室 / 联系电话 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>姓名</th>
              <td style={valueStyle}>{data.patient || ''}</td>
              <th style={labelStyle}>性别</th>
              <td style={valueStyle}>{data.gender || ''}</td>
              <th style={labelStyle}>年龄</th>
              <td style={valueNumStyle}>{formatAge(data.age)}</td>
              <th style={labelStyle}>申请科室</th>
              <td style={{ ...valueStyle, fontSize: '9pt' }}>{data.dept || ''}</td>
            </tr>
            {/* 第2行：床号 / 住院号 / 门诊号 / 病历号 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>床号</th>
              <td style={valueStyle}>{bedDisplay}</td>
              <th style={labelStyle}>住院号</th>
              <td style={valueStyle}>{inpatientNoDisplay}</td>
              <th style={labelStyle}>门诊号</th>
              <td style={valueStyle}>{outpatientNoDisplay}</td>
              <th style={labelStyle}>病历号</th>
              <td style={valueStyle}>{data.medicalRecordNo || ''}</td>
            </tr>
            {/* 第3行：过敏史 / 既往史 / 既往手术史 / 合并症 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>过敏史</th>
              <td style={valueStyle}>{data.allergies || '无'}</td>
              <th style={labelStyle}>既往史</th>
              <td style={valueStyle}>{data.pastMedicalHistory || '无'}</td>
              <th style={labelStyle}>既往手术史</th>
              <td style={valueStyle}>{data.pastSurgeryHistory || '无'}</td>
              <th style={labelStyle}>合并症</th>
              <td style={valueStyle}>{data.comorbidities || '无'}</td>
            </tr>
            {/* 第4行：拟施手术（多行 + 编码） */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>拟施手术</th>
              <td style={{ ...longValueStyle, padding: '4px 8px', lineHeight: '1.7' }} colSpan={7}>
                {surgeryRows.length > 0 ? (
                  <div>
                    {surgeryRows.map((item: SurgeryItemRow, i: number) => (
                      <div
                        key={i}
                        className="surgery-row-item"
                        style={{
                          whiteSpace: 'normal',
                          wordBreak: 'break-all',
                          padding: '2px 0',
                          lineHeight: '1.7',
                        }}
                      >
                        {i + 1}. {item.name}
                        {item.code && (
                          <span
                            style={{
                              fontFamily: 'Consolas, Monaco, monospace',
                              fontSize: '11.5px',
                              color: '#4a5568',
                              marginLeft: '6px',
                            }}
                          >
                            （ICD-9: {item.code}）
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  '\u00A0'
                )}
              </td>
            </tr>
            {/* 第5行：手术部位 / 手术体位 / 切口类型 */}
            <tr className="no-break-inside">
              <th style={sectionLabelStyle}>手术部位</th>
              <td style={valueStyle}>{data.surgerySite || ''}</td>
              <th style={labelStyle}>手术体位</th>
              <td style={valueStyle}>{data.surgeryPosition || ''}</td>
              <th style={labelStyle}>切口类型</th>
              <td style={valueStyle}>{data.incisionType || ''}</td>
              <th style={wideLabelStyle}>是否ICU</th>
              <td style={valueStyle}>{data.needIcu || '否'}</td>
            </tr>
            {/* 第6行：手术科室 / 手术级别 / 急诊类型 / 麻醉方式 */}
            <tr className="no-break-inside">
              <th style={sectionLabelStyle}>手术科室</th>
              <td style={valueStyle}>{data.surgeryDept || data.dept || ''}</td>
              <th style={labelStyle}>手术级别</th>
              <td style={valueStyle}>{data.level || ''}</td>
              <th style={labelStyle}>急诊类型</th>
              <td style={valueStyle}>{data.urgency || '择期'}</td>
              <th style={labelStyle}>麻醉方式</th>
              <td style={valueStyle}>{data.anesthesiaType || ''}</td>
            </tr>
            {/* 第7行：手术医师 / 第一助手 / 第二助手 / 麻醉医师 */}
            <tr className="no-break-inside">
              <th style={sectionLabelStyle}>手术医师</th>
              <td style={valueStyle}>{data.doctor || ''}</td>
              <th style={wideLabelStyle}>第一助手</th>
              <td style={valueStyle}>{data.firstAssistant || ''}</td>
              <th style={wideLabelStyle}>第二助手</th>
              <td style={valueStyle}>{data.secondAssistant || ''}</td>
              <th style={labelStyle}>麻醉医师</th>
              <td style={valueStyle}>{data.anesthesiologist || ''}</td>
            </tr>
            {/* 第8行：洗手护士 / 巡回护士 / 手术间 / 手术日期 */}
            <tr className="no-break-inside">
              <th style={sectionLabelStyle}>洗手护士</th>
              <td style={valueStyle}>{data.scrubNurse || ''}</td>
              <th style={labelStyle}>巡回护士</th>
              <td style={valueStyle}>{data.circulatingNurse || ''}</td>
              <th style={labelStyle}>手术间</th>
              <td style={valueStyle}>{data.operatingRoom || ''}</td>
              <th style={labelStyle}>手术日期</th>
              <td style={{ ...valueStyle, fontFamily: DATE_FONT, fontSize: '9pt' }}>{data.date || ''}</td>
            </tr>
            {/* 第9行：预计时长 / 是否备血 / 备血量 / 是否皮试 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>预计时长</th>
              <td style={valueStyle}>{durationDisplay}</td>
              <th style={sectionLabelStyle}>是否备血</th>
              <td style={valueStyle}>{data.bloodPreparation || '否'}</td>
              <th style={sectionLabelStyle}>备血量</th>
              <td style={valueNumStyle}>{data.bloodAmount || ''}</td>
              <th style={sectionLabelStyle}>是否皮试</th>
              <td style={valueStyle}>{data.skinTest || '否'}</td>
            </tr>
            {/* 第9.5行：预计出血量（单独一行保持8列对齐） */}
            <tr className="no-break-inside">
              <th style={{ ...wideLabelStyle, verticalAlign: 'top' }}>预计出血量</th>
              <td style={longValueStyle} colSpan={7}>{data.bloodLoss || ''}</td>
            </tr>
            {/* 第10行：植入物/器材 / 术前用药 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>植入物/器材</th>
              <td style={longValueStyle} colSpan={3}>{data.implants || '无'}</td>
              <th style={{ ...wideLabelStyle, verticalAlign: 'top' }}>术前用药</th>
              <td style={longValueStyle} colSpan={3}>{data.preoperativeMeds || '无'}</td>
            </tr>
            {/* 第11行：手术指征 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>手术指征</th>
              <td style={longValueStyle} colSpan={7}>
                {data.surgeryIndication || '\u00A0'}
              </td>
            </tr>
            {/* 第12行：手术目的 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>手术目的</th>
              <td style={longValueStyle} colSpan={7}>
                {data.surgeryPurpose || '\u00A0'}
              </td>
            </tr>
            {/* 第13行：术前诊断 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>术前诊断</th>
              <td style={longValueStyle} colSpan={7}>
                {diagnosisNames || '\u00A0'}
              </td>
            </tr>
            {/* 第14行：术前准备 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>术前准备</th>
              <td style={longValueStyle} colSpan={7}>
                {data.preoperativePrep || '\u00A0'}
              </td>
            </tr>
            {/* 第15行：麻醉要求 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>麻醉要求</th>
              <td style={longValueStyle} colSpan={7}>
                {data.anesthesiaRequirements || '\u00A0'}
              </td>
            </tr>
            {/* 第16行：术中特殊要求 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>术中特殊要求</th>
              <td style={longValueStyle} colSpan={7}>
                {data.intraoperativeRequirements || '\u00A0'}
              </td>
            </tr>
            {/* 第17行：术后注意事项 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>术后注意事项</th>
              <td style={longValueStyle} colSpan={7}>
                {data.postoperativeNotes || '\u00A0'}
              </td>
            </tr>
            {/* 第18行：特殊注意 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>特殊注意</th>
              <td style={{ ...longValueStyle, minHeight: '48px' }} colSpan={7}>
                {data.specialNotes || '\u00A0'}
              </td>
            </tr>
            {/* 第19行：科主任意见 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>科主任意见</th>
              <td style={longValueStyle} colSpan={7}>
                {data.directorOpinion || '\u00A0'}
              </td>
            </tr>
            {/* 第20行：麻醉科意见 */}
            <tr className="no-break-inside">
              <th style={wideSectionLabelStyle}>麻醉科意见</th>
              <td style={longValueStyle} colSpan={7}>
                {data.anesthesiaOpinion || '\u00A0'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 审批签名区：三列等宽同行，每列标题在上、签名居中、日期在下
          列宽度自适应，内容放不下时自动缩字号（最小 10px） */}
        <div
          className="no-break-inside"
          style={{
            marginTop: '6mm',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'stretch',
            gap: 0,
            width: '100%',
            fontFamily: FONT,
            color: '#000',
            flexWrap: 'nowrap',
          }}
        >
          {/* 申请医师 */}
          <div
            style={{
              flex: '1 1 33.33%',
              width: '33.33%',
              minWidth: 0,
              padding: '0 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 6,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                fontSize: SIGN_COL_TITLE_FONT,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                lineHeight: '1.4',
              }}
            >
              申请医师：
            </div>
            <div
              style={{
                width: '100%',
                height: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {applicantSigSrc ? (
                <Image
                  src={applicantSigSrc}
                  alt="申请医师签名"
                  style={{
                    height: '42px',
                    width: 'auto',
                    maxWidth: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : applicantSigner ? (
                <span
                  style={{
                    fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                    fontSize: SIGN_NAME_FONT,
                    color: '#000',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    lineHeight: '1.2',
                  }}
                >
                  {applicantSigner}
                </span>
              ) : (
                <span style={{ fontSize: 11, color: '#a0aec0' }}>（签名）</span>
              )}
            </div>
            <div
              style={{
                width: '100%',
                fontSize: SIGN_DATE_FONT,
                color: '#000',
                fontFamily: DATE_FONT,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                borderBottom: '1px solid #000',
                paddingBottom: '2px',
                minHeight: '18px',
                lineHeight: '1.4',
              }}
            >
              日期：{applicantSignedAt ? formatCnDateTime(applicantSignedAt) : ''}
            </div>
          </div>

          {/* 科主任审批 */}
          <div
            style={{
              flex: '1 1 33.33%',
              width: '33.33%',
              minWidth: 0,
              padding: '0 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 6,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                fontSize: SIGN_COL_TITLE_FONT,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                lineHeight: '1.4',
              }}
            >
              科主任审批：
            </div>
            <div
              style={{
                width: '100%',
                height: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {deptApproverSigSrc ? (
                <Image
                  src={deptApproverSigSrc}
                  alt="科主任签名"
                  style={{
                    height: '42px',
                    width: 'auto',
                    maxWidth: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : deptApproverSigner ? (
                <span
                  style={{
                    fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                    fontSize: SIGN_NAME_FONT,
                    color: '#000',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    lineHeight: '1.2',
                  }}
                >
                  {deptApproverSigner}
                </span>
              ) : (
                <span style={{ fontSize: 11, color: '#a0aec0' }}>（签名）</span>
              )}
            </div>
            <div
              style={{
                width: '100%',
                fontSize: SIGN_DATE_FONT,
                color: '#000',
                fontFamily: DATE_FONT,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                borderBottom: '1px solid #000',
                paddingBottom: '2px',
                minHeight: '18px',
                lineHeight: '1.4',
              }}
            >
              日期：{deptApproverSignedAt ? formatCnDateTime(deptApproverSignedAt) : ''}
            </div>
          </div>

          {/* 麻醉科审批 */}
          <div
            style={{
              flex: '1 1 33.33%',
              width: '33.33%',
              minWidth: 0,
              padding: '0 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 6,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                fontSize: SIGN_COL_TITLE_FONT,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                lineHeight: '1.4',
              }}
            >
              麻醉科审批：
            </div>
            <div
              style={{
                width: '100%',
                height: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {anesthesiaApproverSigSrc ? (
                <Image
                  src={anesthesiaApproverSigSrc}
                  alt="麻醉医师签名"
                  style={{
                    height: '42px',
                    width: 'auto',
                    maxWidth: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : anesthesiaApproverSigner ? (
                <span
                  style={{
                    fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                    fontSize: SIGN_NAME_FONT,
                    color: '#000',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    lineHeight: '1.2',
                  }}
                >
                  {anesthesiaApproverSigner}
                </span>
              ) : (
                <span style={{ fontSize: 11, color: '#a0aec0' }}>（签名）</span>
              )}
            </div>
            <div
              style={{
                width: '100%',
                fontSize: SIGN_DATE_FONT,
                color: '#000',
                fontFamily: DATE_FONT,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                borderBottom: '1px solid #000',
                paddingBottom: '2px',
                minHeight: '18px',
                lineHeight: '1.4',
              }}
            >
              日期：{anesthesiaApproverSignedAt ? formatCnDateTime(anesthesiaApproverSignedAt) : ''}
            </div>
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '2px solid #000', marginTop: 40 }} className="no-break-inside" />

      </div>
    </div>
  );
};

export default SurgeryRequestPrint;
