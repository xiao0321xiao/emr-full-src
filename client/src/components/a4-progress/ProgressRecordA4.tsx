import { type ReactNode, useMemo } from 'react';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { normalizeDepartmentName, resolveWard } from '@client/src/utils/patient-info';
import DocumentPrintHeader from '@client/src/components/print/DocumentPrintHeader';
import './a4-progress-record.css';

export interface ProgressNoteItem {
  id: string;
  noteType:
    | 'first_progress'
    | 'daily'
    | 'senior_rounding'
    | 'pre_shift'
    | 'pre_discharge'
    | 'surgical'
    | 'anesthesia'
    | 'consultation';
  title: string;
  content: string;
  doctorName?: string;
  noteTime: string;
  /** 第二签名医生（可选） */
  secondDoctorName?: string;
}

export interface ProgressRecordA4Props {
  /** 医院信息 */
  hospital: {
    name: string;
    enName: string;
    emblem?: string;
    stamp?: string;
  };
  /** 患者信息 */
  patient: {
    name: string;
    gender?: string;
    age?: string;
    department?: string;
    ward?: string;
    bedNo?: string;
    inpatientNo?: string;
    admissionDate?: string;
    diagnosis?: string;
  };
  /** 病程记录列表（已排好序：首次病程在前，其余按时间正序） */
  notes: ProgressNoteItem[];
  /** 渲染模式 */
  mode?: 'screen' | 'print' | 'export';
}

const NOTE_TYPE_LABELS: Record<string, string> = {
  admission: '入院记录',
  first_progress: '首次病程记录',
  daily: '日常病程记录',
  senior_rounding: '上级医师查房',
  pre_shift: '交接班记录',
  consultation: '转科记录',
  pre_discharge: '出院记录',
  surgical: '手术记录',
  anesthesia: '麻醉记录',
};

function getNoteTypeLabel(type: string): string {
  return NOTE_TYPE_LABELS[type] || type;
}

function formatNoteTime(iso: string): string {
  if (!iso) return '';
  return iso.slice(0, 16).replace('T', ' ');
}

/**
 * 解析首次病程记录的 6 个小节
 * 从 content 文本中提取：病例特点、初步诊断、诊断依据、鉴别诊断、病例分型、诊疗计划
 */
function parseFirstProgressSections(content: string): {
  caseFeatures: string;
  preliminaryDiagnosis: string;
  diagnosticBasis: string;
  differentialDiagnosis: string;
  caseType: string;
  treatmentPlan: string;
} {
  const result = {
    caseFeatures: '',
    preliminaryDiagnosis: '',
    diagnosticBasis: '',
    differentialDiagnosis: '',
    caseType: '',
    treatmentPlan: '',
  };

  if (!content) return result;

  // 尝试匹配常见的小节标题模式
  const patterns: { key: keyof typeof result; label: string[] }[] = [
    { key: 'caseFeatures', label: ['病例特点', '病例特点：', '一、病例特点', '1、病例特点'] },
    { key: 'preliminaryDiagnosis', label: ['初步诊断', '初步诊断：', '二、初步诊断', '2、初步诊断', '入院诊断'] },
    { key: 'diagnosticBasis', label: ['诊断依据', '诊断依据：', '三、诊断依据', '3、诊断依据'] },
    { key: 'differentialDiagnosis', label: ['鉴别诊断', '鉴别诊断：', '四、鉴别诊断', '4、鉴别诊断'] },
    { key: 'caseType', label: ['病例分型', '病例分型：', '五、病例分型', '5、病例分型'] },
    { key: 'treatmentPlan', label: ['诊疗计划', '诊疗计划：', '六、诊疗计划', '6、诊疗计划'] },
  ];

  const lines = content.split('\n');
  let currentKey: keyof typeof result | null = null;
  const buffers: Record<string, string[]> = {
    caseFeatures: [],
    preliminaryDiagnosis: [],
    diagnosticBasis: [],
    differentialDiagnosis: [],
    caseType: [],
    treatmentPlan: [],
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (currentKey) buffers[currentKey].push('');
      continue;
    }

    let matched = false;
    for (const { key, label } of patterns) {
      for (const lbl of label) {
        if (trimmed.startsWith(lbl) || trimmed === lbl.replace('：', '')) {
          currentKey = key;
          // 提取标签后的内容（如果同行有内容）
          const rest = trimmed.slice(lbl.length).replace(/^[:：\s]+/, '').trim();
          if (rest) {
            buffers[key].push(rest);
          }
          matched = true;
          break;
        }
      }
      if (matched) break;
    }

    if (!matched && currentKey) {
      buffers[currentKey].push(trimmed);
    } else if (!matched && !currentKey) {
      // 前面的内容归到病例特点
      buffers.caseFeatures.push(trimmed);
      currentKey = 'caseFeatures';
    }
  }

  for (const key of Object.keys(buffers) as (keyof typeof result)[]) {
    result[key] = buffers[key]
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return result;
}

/** 签名条目渲染（统一样式：标签固定宽度右对齐，签名/日期下划线长度一致） */
function SignatureItem({
  doctorName,
  label = '医师签名',
  date,
  dateLabel = '日期',
}: {
  doctorName: string;
  label?: string;
  date?: string;
  dateLabel?: string;
}) {
  const sigUrl = doctorName ? getSignatureByName(doctorName, 'doctor') : '';

  // 统一签名尺寸：标签固定宽度右对齐（冒号对齐），下划线长度一致
  const labelWidth = 72;
  const valueWidth = 160;
  const minUnderlineWidth = 120;
  const gap = 6;
  const lineHeight = 26;

  const isDateLabel = dateLabel.replace(/[：:\s]/g, '') === '日期';

  const labelStyle: React.CSSProperties = {
    width: labelWidth,
    minWidth: labelWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    textAlign: 'left',
    color: '#000',
    fontSize: '10.5pt',
    lineHeight: `${lineHeight}px`,
    fontFamily: 'SimSun, "宋体", serif',
  };

  const valueStyle: React.CSSProperties = {
    width: valueWidth,
    minWidth: minUnderlineWidth,
    maxWidth: valueWidth,
    flexShrink: 0,
    borderBottom: '1px solid #000',
    textAlign: 'left',
    lineHeight: `${lineHeight}px`,
    height: lineHeight,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'flex-end',
    color: '#000',
    boxSizing: 'border-box',
    paddingBottom: '1px',
  };

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'flex-end',
    gap: `${gap}px`,
    color: '#000',
    marginBottom: '3px',
  };

  const formatDate = (iso: string): string => {
    if (!iso) return '';
    return iso.slice(0, 10);
  };

  return (
    <div className="progress-signature-item">
      <div style={rowStyle}>
        <span style={labelStyle}>{label}：</span>
        <div style={valueStyle}>
          {doctorName ? (
            <>
              <span
                style={{
                  whiteSpace: 'nowrap',
                  color: '#000',
                  fontSize: '10.5pt',
                  lineHeight: `${lineHeight}px`,
                  fontFamily: 'SimSun, "宋体", serif',
                }}
              >
                {doctorName}
              </span>
              {sigUrl ? (
                <Image
                  src={sigUrl}
                  alt={`${doctorName}签名`}
                  style={{
                    height: '22px',
                    width: 'auto',
                    objectFit: 'contain',
                    backgroundColor: 'transparent',
                    marginLeft: '4px',
                    display: 'block',
                  }}
                />
              ) : null}
            </>
          ) : null}
        </div>
      </div>
      <div style={rowStyle}>
        {isDateLabel ? (
          <span style={{ ...labelStyle, display: 'flex', justifyContent: 'space-between' }}>
            <span>日</span>
            <span>期：</span>
          </span>
        ) : (
          <span style={labelStyle}>{dateLabel}：</span>
        )}
        <div style={valueStyle}>
          <span
            style={{
              whiteSpace: 'nowrap',
              color: '#000',
              fontSize: '10.5pt',
              lineHeight: `${lineHeight}px`,
              fontFamily: 'SimSun, "宋体", serif',
            }}
          >
            {date ? formatDate(date) : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

/** 首次病程记录 6 小节渲染 */
function FirstProgressBlock({ note }: { note: ProgressNoteItem }) {
  const sections = useMemo(() => parseFirstProgressSections(note.content), [note.content]);
  const noteTime = formatNoteTime(note.noteTime);

  const sectionDefs = [
    { key: 'caseFeatures' as const, label: '病例特点：', block: true },
    { key: 'preliminaryDiagnosis' as const, label: '初步诊断：', block: true },
    { key: 'diagnosticBasis' as const, label: '诊断依据：', block: true },
    { key: 'differentialDiagnosis' as const, label: '鉴别诊断：', block: true },
    { key: 'caseType' as const, label: '病例分型：', block: false },
    { key: 'treatmentPlan' as const, label: '诊疗计划：', block: true },
  ];

  return (
    <div className="first-progress-block">
      <div className="first-progress-title">首次病程记录</div>
      <div className="first-progress-time">{noteTime}</div>

      {sectionDefs.map((sec) => {
        const text = sections[sec.key];
        if (!text) return null;
        return (
          <div
            key={sec.key}
            className={`first-progress-section ${sec.block ? 'first-progress-section-block' : ''}`}
          >
            <span className="first-progress-section-title">{sec.label}</span>
            <span className="first-progress-section-content whitespace-pre-wrap">
              {text}
            </span>
          </div>
        );
      })}

      {/* 如果没解析出任何小节，回退显示全文 */}
      {Object.values(sections).every((v) => !v) && (
        <div className="progress-note-body">{note.content}</div>
      )}

      <div className="first-progress-sign">
        <div className="progress-signature-block">
          <div className="progress-signature-row">
            <SignatureItem doctorName={note.doctorName || ''} date={note.noteTime} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** 日常病程记录条目渲染 */
function DailyProgressNote({ note }: { note: ProgressNoteItem }) {
  const noteTime = formatNoteTime(note.noteTime);
  const typeLabel = getNoteTypeLabel(note.noteType);

  const hasSecondDoctor = Boolean(note.secondDoctorName);

  return (
    <div className="progress-note-item">
      <div className="progress-note-head">
        <span className="progress-note-time">{noteTime}</span>
        <span className="progress-note-type">{note.title || typeLabel}</span>
      </div>
      <div className="progress-note-body">{note.content}</div>
      <div className="progress-signature-block">
        <div className={`progress-signature-row ${hasSecondDoctor ? 'two-doctors' : ''}`}>
          <SignatureItem doctorName={note.doctorName || ''} date={note.noteTime} />
          {note.secondDoctorName && <SignatureItem doctorName={note.secondDoctorName} date={note.noteTime} />}
        </div>
      </div>
    </div>
  );
}

/**
 * 住院病程记录 A4 版式组件
 * 参考湘雅二医院纸质病程范本：
 * - 页眉：左侧患者信息 / 右侧院徽+医院中英文+病程记录标题
 * - 连续文档结构：首次病程在前，日常病程按日期正序
 * - 每条记录独立签名区（支持2位医生并排）
 * - 页脚：左侧页码 "第 X 页"
 * - 公章：右下角，直径 50mm
 */
export function ProgressRecordA4({
  hospital,
  patient,
  notes,
  mode = 'screen',
}: ProgressRecordA4Props): ReactNode {
  const containerClass =
    'progress-a4-print ' + (mode === 'export' ? 'export-mode ' : '');

  // 分离首次病程和日常病程
  const firstProgress = notes.find((n) => n.noteType === 'first_progress');
  const otherNotes = notes.filter((n) => n.noteType !== 'first_progress');

  return (
    <div className={containerClass} data-a4-progress-record>
      {/* ===== 页眉 ===== */}
      <div className="progress-page-header">
        {/* 顶部：统一文书表头（院徽 + 医院中英文 + 标题） */}
        <DocumentPrintHeader
          hospitalName={hospital.name}
          hospitalEnName={hospital.enName}
          title="病程记录"
          emblemUrl={hospital.emblem}
          showDivider
        />
        {/* 患者信息：严格两行，第一行 6 项，第二行住院号/入院日期/出院日期 */}
        <div className="progress-header-patient">
          <div className="progress-info-row progress-info-row-primary">
            {[
              { label: '姓名', value: patient.name },
              { label: '性别', value: patient.gender },
              { label: '年龄', value: patient.age },
              { label: '科别', value: normalizeDepartmentName(patient.department) },
              { label: '病区', value: resolveWard(patient.ward, patient.department) },
              { label: '床号', value: patient.bedNo },
            ].map((field) => (
              <span key={field.label} className="info-field">
                <span className="info-label">{field.label}：</span>
                <span className="info-value">{field.value || '—'}</span>
              </span>
            ))}
          </div>
          <div className="progress-info-row progress-info-row-secondary">
            {[
              { label: '住院号', value: patient.inpatientNo },
              { label: '入院日期', value: patient.admissionDate },
              { label: '出院日期', value: (patient as { dischargeDate?: string }).dischargeDate },
            ].map((field) => (
              <span key={field.label} className="info-field">
                <span className="info-label">{field.label}：</span>
                <span className="info-value">{field.value || '—'}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="progress-header-spacer" />

      {/* ===== 正文 ===== */}
      {notes.length === 0 ? (
        <div className="progress-empty">暂无病程记录</div>
      ) : (
        <>
          {/* 首次病程记录（特殊版式：6 个小节） */}
          {firstProgress && <FirstProgressBlock note={firstProgress} />}

          {/* 其余日常病程记录 */}
          {otherNotes.map((note) => (
            <DailyProgressNote key={note.id} note={note} />
          ))}
        </>
      )}

      {/* ===== 公章 ===== */}
      {hospital.stamp && (
        <div className="progress-stamp-container">
          <Image
            src={hospital.stamp}
            alt="医院公章"
            className="progress-hospital-stamp"
          />
        </div>
      )}

      {/* ===== 页码（屏幕预览时在底部显示） ===== */}
      {mode === 'screen' && (
        <div className="progress-page-footer">第 1 页</div>
      )}
    </div>
  );
}

export default ProgressRecordA4;
