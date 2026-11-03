import { type ReactNode, useMemo, useRef, useEffect, useState } from 'react';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';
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

/** 签名条目渲染 */
function SignatureItem({
  doctorName,
  label = '医师签名',
}: {
  doctorName: string;
  label?: string;
}) {
  const sigUrl = doctorName ? getSignatureByName(doctorName, 'doctor') : '';

  return (
    <div className="progress-signature-item">
      <div className="progress-signature-label">{label}：</div>
      <div className="progress-signature-line-box">
        {sigUrl ? (
          <div className="sig-with-name">
            <div className="sig-image-wrap">
              <Image
                src={sigUrl}
                alt={`${doctorName}签名`}
                className="progress-signature-image"
              />
            </div>
            <span className="sig-printed-name">
              {doctorName}
            </span>
          </div>
        ) : (
          <span className="progress-signature-name">{doctorName || ''}</span>
        )}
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
            <SignatureItem doctorName={note.doctorName || ''} />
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
          <SignatureItem doctorName={note.doctorName || ''} />
          {note.secondDoctorName && <SignatureItem doctorName={note.secondDoctorName} />}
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [cnWidth, setCnWidth] = useState(0);
  const [enWidth, setEnWidth] = useState(0);

  // 测量中英文宽度，用于等宽对齐
  useEffect(() => {
    if (mode !== 'screen' || !containerRef.current) return;
    const cnEl = containerRef.current.querySelector<HTMLElement>('.progress-hospital-cn');
    const enEl = containerRef.current.querySelector<HTMLElement>('.progress-hospital-en');
    if (cnEl && enEl) {
      setCnWidth(cnEl.offsetWidth);
      setEnWidth(enEl.offsetWidth);
    }
  }, [mode, hospital.name, hospital.enName]);

  const enScaleX = cnWidth > 0 && enWidth > 0 ? cnWidth / enWidth : 1;

  const containerClass =
    'progress-a4-print ' + (mode === 'export' ? 'export-mode ' : '');

  // 分离首次病程和日常病程
  const firstProgress = notes.find((n) => n.noteType === 'first_progress');
  const otherNotes = notes.filter((n) => n.noteType !== 'first_progress');

  return (
    <div className={containerClass} ref={containerRef} data-a4-progress-record>
      {/* ===== 页眉 ===== */}
      <div className="progress-page-header">
        {/* 左侧：患者信息 */}
        <div className="progress-header-left">
          <div className="info-line">
            <span className="info-label">姓名：</span>
            <span className="info-value">{patient.name || '—'}</span>
            <span className="info-label" style={{ marginLeft: '2em' }}>性别：</span>
            <span className="info-value">{patient.gender || '—'}</span>
            <span className="info-label" style={{ marginLeft: '2em' }}>年龄：</span>
            <span className="info-value">{patient.age || '—'}</span>
          </div>
          <div className="info-line">
            <span className="info-label">病区：</span>
            <span className="info-value">{patient.ward || patient.department || '—'}</span>
            <span className="info-label" style={{ marginLeft: '2em' }}>床号：</span>
            <span className="info-value">{patient.bedNo || '—'}</span>
            <span className="info-label" style={{ marginLeft: '2em' }}>住院号：</span>
            <span className="info-value">{patient.inpatientNo || '—'}</span>
          </div>
        </div>

        {/* 右侧：院徽 + 医院中英文 + 病程记录 */}
        <div className="progress-header-right">
          {hospital.emblem && (
            <Image
              src={hospital.emblem}
              alt="院徽"
              className="progress-emblem"
            />
          )}
          <div className="progress-hospital-block">
            <div className="progress-hospital-cn">{hospital.name}</div>
            <div
              className="progress-hospital-en"
              style={{
                transform: mode === 'screen' ? `scaleX(${enScaleX})` : undefined,
              }}
            >
              {hospital.enName}
            </div>
            <div className="progress-record-title">病程记录</div>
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
