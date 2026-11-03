import { type ReactNode, useRef, useEffect, useState } from 'react';
import { Image } from '@client/src/components/ui/image';
import './a4-outpatient-record.css';

/** 诊断条目 */
export interface PrintDiagnosisItem {
  name: string;
  icd10?: string;
  isSuspected?: boolean;
}

/** 处方条目 */
export interface PrintPrescriptionItem {
  drugName: string;
  spec?: string;
  dosageForm?: string;
  quantity?: string;
  usage?: string;
  frequency?: string;
  days?: number | string;
  remark?: string;
}

/** 辅助检查条目 */
export interface PrintAuxExamItem {
  name: string;
  result?: string;
  unit?: string;
  isPending?: boolean;
}

/** 签名医生 */
export interface PrintDoctor {
  name: string;
  signatureUrl?: string;
}

/** 神经精神检查子项 */
export interface NeuroExamItem {
  label: string;
  content: string;
}

/** A4 门诊病历打印组件 Props */
export interface OutpatientRecordA4Props {
  /** 医院信息 */
  hospital: {
    name: string;
    enName?: string;
    emblem?: string;
    stamp?: string;
  };
  /** 患者信息 */
  patient: {
    name: string;
    gender: string;
    age: string;
    department: string;
    recordNo?: string;
    visitDate: string;
    phone?: string;
  };
  /** 病历正文 */
  content: {
    chiefComplaint?: string;
    presentIllness?: string;
    pastHistory?: string;
    personalHistory?: string;
    familyHistory?: string;
    physicalExam?: string;
    neuroExam?: NeuroExamItem[];
    specialtyExam?: { name: string; result: string }[];
    auxiliaryExam?: PrintAuxExamItem[];
    auxiliaryExamText?: string;
    preliminaryDiagnosis?: string;
    diagnoses?: PrintDiagnosisItem[];
    treatmentPlan?: string;
    treatmentItems?: string[];
    prescriptions?: PrintPrescriptionItem[];
  };
  /** 签名区 */
  signature: {
    doctors: PrintDoctor[];
    stamped?: boolean;
    date?: string;
  };
  /** 二维码（可选）：放在辅助检查栏内 */
  qrCode?: {
    svgString?: string;
    imageUrl?: string;
    label?: string;
    subLabel?: string;
  };
  /** 渲染模式 */
  mode?: 'screen' | 'print' | 'export';
  /** 额外 className */
  className?: string;
}

/**
 * 门诊病历 A4 统一版式组件
 * - 页眉：院徽 + 医院名 + 门诊病历标题
 * - 患者信息：表格式
 * - 正文：主诉、现病史、既往史、个人史/家族史、体格检查、
 *         辅助检查（含二维码）、初步印象、诊断、诊疗意见、处方
 * - 页脚：医师签名 + 日期 + 医院公章
 *
 * 设计原则：
 * 1. 单位用 mm/pt，保证打印与导出一致
 * 2. page-break-inside: avoid 防止关键段落被切断
 * 3. 二维码放在辅助检查内右侧，不单独成页
 * 4. 诊断/诊疗意见水平排列，不竖排
 */
export function OutpatientRecordA4({
  hospital,
  patient,
  content,
  signature,
  qrCode,
  mode = 'screen',
  className = '',
}: OutpatientRecordA4Props): ReactNode {
  const cnNameRef = useRef<HTMLDivElement>(null);
  const [cnWidth, setCnWidth] = useState<number>(0);
  const [enScale, setEnScale] = useState<number>(1);

  // 测量中文名实际宽度，用于英文名等宽对齐
  useEffect(() => {
    if (!cnNameRef.current || !hospital.enName) return;
    const cnW = cnNameRef.current.getBoundingClientRect().width;
    if (cnW <= 0) return;
    setCnWidth(cnW);
    // 英文名原始宽度（用一个隐藏的测量元素？这里近似用字符数估算）
    // 更精确的做法：英文名容器宽度=中文名宽度，内部英文用 scaleX 拉伸
    // 我们先设容器宽度=cnW，内部英文默认不缩放（scaleX=1），
    // 但英文名容器本身就是宽的，所以英文会被拉长撑满
    // 这里用一个简化方案：容器宽度 = 中文名宽度，英文名用 text-align-last: justify 撑满
    // 但 justify 对单行英文效果不好，改用 transform scaleX
    // 需要先测量英文原始宽度 — 用一个离屏测量
    const measureSpan = document.createElement('span');
    measureSpan.style.cssText = `
      position: absolute;
      visibility: hidden;
      white-space: nowrap;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 8.5pt;
      letter-spacing: 1px;
      pointer-events: none;
    `;
    measureSpan.textContent = hospital.enName;
    document.body.appendChild(measureSpan);
    const enW = measureSpan.getBoundingClientRect().width;
    document.body.removeChild(measureSpan);
    if (enW > 0) {
      setEnScale(cnW / enW);
    }
  }, [hospital.name, hospital.enName, mode]);

  const containerClass =
    'a4-record-print ' +
    (mode === 'export' ? 'export-mode ' : '') +
    className;

  return (
    <div className={containerClass} data-a4-outpatient-record>
      {/* ===== 页眉 ===== */}
      <div className="record-header">
        <div className="header-top">
          <div className="emblem-block">
            {hospital.emblem && (
              <Image
                src={hospital.emblem}
                alt="医院院徽"
                className="hospital-emblem"
              />
            )}
            <div className="hospital-names">
              <div ref={cnNameRef} className="hospital-name-cn">{hospital.name}</div>
              {hospital.enName && (
                <div
                  className="hospital-name-en"
                  style={{
                    width: cnWidth > 0 ? `${cnWidth}px` : 'auto',
                  }}
                >
                  <span
                    className="hospital-name-en-inner"
                    style={{
                      display: 'inline-block',
                      transform: cnWidth > 0 ? `scaleX(${enScale})` : 'none',
                      transformOrigin: 'center center',
                      width: '100%',
                      textAlign: 'center',
                    }}
                  >
                    {hospital.enName}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="record-title-block">
            <div className="record-title-cn">门 诊 病 历</div>
            <div className="record-title-en">OUTPATIENT MEDICAL RECORD</div>
          </div>
        </div>
        <div className="header-divider" />

        {/* 患者信息表 */}
        <table className="patient-info-table">
          <tbody>
            <tr>
              <td style={{ width: '25%' }}>
                <span className="label">姓名：</span>
                <span className="value">{patient.name || '____________'}</span>
              </td>
              <td style={{ width: '25%' }}>
                <span className="label">性别：</span>
                <span className="value">{patient.gender || '____'}</span>
              </td>
              <td style={{ width: '25%' }}>
                <span className="label">年龄：</span>
                <span className="value">{patient.age || '________'}</span>
              </td>
              <td style={{ width: '25%' }}>
                <span className="label">门诊号：</span>
                <span className="value">{patient.recordNo || '__________'}</span>
              </td>
            </tr>
            <tr>
              <td colSpan={2}>
                <span className="label">就诊科室：</span>
                <span className="value">{patient.department || '__________'}</span>
              </td>
              <td colSpan={2}>
                <span className="label">就诊日期：</span>
                <span className="value">{patient.visitDate || '__________'}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ===== 正文 ===== */}

      {/* 主诉（单行） */}
      <div className="record-section section-inline keep-together">
        <span className="section-label">主  诉：</span>
        <span className="section-content">
          {content.chiefComplaint || <span className="underline-empty">&nbsp;</span>}
        </span>
      </div>

      {/* 现病史（多行） */}
      <div className="record-section section-block">
        <span className="section-label">现 病 史：</span>
        <div className="section-content whitespace-pre-wrap">
          {content.presentIllness || <span className="underline-empty">&nbsp;</span>}
        </div>
      </div>

      {/* 既往史（单行） */}
      <div className="record-section section-inline keep-together">
        <span className="section-label">既 往 史：</span>
        <span className="section-content">
          {content.pastHistory || <span className="underline-empty">&nbsp;</span>}
        </span>
      </div>

      {/* 个人史 / 家族史 两列 */}
      {(content.personalHistory || content.familyHistory) && (
        <div className="two-col-section">
          <div className="col">
            <span className="section-label">个 人 史：</span>
            <div className="section-content whitespace-pre-wrap" style={{ textIndent: 0 }}>
              {content.personalHistory || '—'}
            </div>
          </div>
          <div className="col">
            <span className="section-label">家 族 史：</span>
            <div className="section-content whitespace-pre-wrap" style={{ textIndent: 0 }}>
              {content.familyHistory || '—'}
            </div>
          </div>
        </div>
      )}

      {/* 体格检查 */}
      <div className="record-section section-block">
        <span className="section-label">体 格 检 查：</span>
        <div className="section-content whitespace-pre-wrap">
          {content.physicalExam || <span className="underline-empty">&nbsp;</span>}
        </div>

        {/* 神经精神检查子项 */}
        {content.neuroExam && content.neuroExam.length > 0 && (
          <div className="neuro-section">
            <div className="neuro-subtitle">神经精神检查：</div>
            <div className="neuro-list">
              {content.neuroExam.map((item: NeuroExamItem, idx: number) => (
                <div key={idx} className="neuro-item">
                  <strong>{item.label}：</strong>
                  {item.content}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 专科检查 */}
        {content.specialtyExam && content.specialtyExam.length > 0 && (
          <div className="neuro-section">
            <div className="neuro-subtitle">专科检查：</div>
            <div className="neuro-list">
              {content.specialtyExam.map((item, idx: number) => (
                <div key={idx} className="neuro-item">
                  <strong>{item.name}：</strong>
                  {item.result}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 辅助检查（含二维码） */}
      <div className="record-section aux-exam-section">
        <span className="section-label">辅 助 检 查：</span>
        <div className="aux-exam-body">
          <div className="aux-exam-lines">
            {renderAuxExamLines(content)}
          </div>
          {/* 二维码：放在辅助检查栏内右侧 */}
          {qrCode && (
            <div className="aux-qr-box" aria-label="二维码">
              {qrCode.svgString && (
                <div
                  dangerouslySetInnerHTML={{ __html: qrCode.svgString }}
                  style={{ width: '22mm', height: '22mm', lineHeight: 0 }}
                />
              )}
              {qrCode.imageUrl && !qrCode.svgString && (
                <Image
                  src={qrCode.imageUrl}
                  alt={qrCode.label || '二维码'}
                  style={{ width: '22mm', height: '22mm', objectFit: 'contain' }}
                />
              )}
              {qrCode.label && (
                <div className="aux-qr-label">{qrCode.label}</div>
              )}
              {qrCode.subLabel && (
                <div className="aux-qr-label" style={{ color: '#718096' }}>
                  {qrCode.subLabel}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 初步印象 */}
      {content.preliminaryDiagnosis && (
        <div className="record-section section-block keep-together">
          <span className="section-label">初 步 印 象：</span>
          <div className="section-content whitespace-pre-wrap">
            {content.preliminaryDiagnosis}
          </div>
        </div>
      )}

      {/* 诊断（编号列表） */}
      {content.diagnoses && content.diagnoses.length > 0 && (
        <div className="record-section">
          <span className="section-label">诊  断：</span>
          <ol className="numbered-list">
            {content.diagnoses.map((d: PrintDiagnosisItem, idx: number) => (
              <li key={idx}>
                <span className="item-main">
                  {d.name}
                  {d.isSuspected && '？'}
                </span>
                {d.icd10 && <span className="item-icd">({d.icd10})</span>}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* 诊疗意见（编号列表） */}
      {renderTreatmentSection(content)}

      {/* 处方（Rx 表格） */}
      {content.prescriptions && content.prescriptions.length > 0 && (
        <div className="record-section rx-section">
          <div className="rx-label">Rx</div>
          <table className="rx-table">
            <thead>
              <tr>
                <th style={{ width: '30%' }}>药品名称</th>
                <th style={{ width: '15%' }}>规格</th>
                <th style={{ width: '10%' }}>数量</th>
                <th style={{ width: '30%' }}>用法用量</th>
                <th style={{ width: '15%' }}>备注</th>
              </tr>
            </thead>
            <tbody>
              {content.prescriptions.map((p: PrintPrescriptionItem, idx: number) => (
                <tr key={idx}>
                  <td>
                    <strong>{p.drugName}</strong>
                  </td>
                  <td>{p.spec || p.dosageForm || '—'}</td>
                  <td>{p.quantity || '—'}</td>
                  <td className="rx-usage">
                    {p.usage || p.frequency
                      ? `${p.usage || ''} ${p.frequency || ''}`.trim()
                      : '—'}
                    {p.days ? ` × ${p.days}天` : ''}
                  </td>
                  <td className="rx-remark">{p.remark || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== 页脚：签名区 ===== */}
      <div
        className={`signature-block ${signature.stamped ? 'has-stamp' : ''}`}
      >
        {signature.stamped && hospital.stamp && (
          <Image
            src={hospital.stamp}
            alt="医院公章"
            className="hospital-stamp"
          />
        )}
        <div className="signature-row">
          {signature.doctors.map((doc: PrintDoctor, idx: number) => (
            <div key={idx} className="signature-item">
              <span className="sig-label">医师签名：</span>
              <div className="sig-line-box">
                {doc.signatureUrl ? (
                  <Image
                    src={doc.signatureUrl}
                    alt={`${doc.name} 签名`}
                    className="sig-image"
                  />
                ) : (
                  <span className="sig-name">{doc.name}</span>
                )}
              </div>
            </div>
          ))}
          {signature.doctors.length === 0 && (
            <div className="signature-item">
              <span className="sig-label">医师签名：</span>
              <div className="sig-line-box" />
            </div>
          )}
        </div>
        {signature.date && (
          <div className="print-date">{signature.date}</div>
        )}
      </div>
    </div>
  );
}

/* ---------- 辅助渲染函数 ---------- */

function renderAuxExamLines(content: OutpatientRecordA4Props['content']): ReactNode {
  // 优先用结构化的 items
  if (content.auxiliaryExam && content.auxiliaryExam.length > 0) {
    return (
      <>
        {content.auxiliaryExam.map((item: PrintAuxExamItem, idx: number) => (
          <div key={idx} className="aux-exam-line">
            {item.isPending ? (
              <>【待查】{item.name}</>
            ) : item.result ? (
              <>
                {item.name}：{item.result}
                {item.unit || ''}
              </>
            ) : (
              <>【待查】{item.name}</>
            )}
          </div>
        ))}
      </>
    );
  }

  // 回退到纯文本
  if (content.auxiliaryExamText) {
    const lines = content.auxiliaryExamText
      .split('\n')
      .filter((l: string) => l.trim());
    if (lines.length > 0) {
      return (
        <>
          {lines.map((line: string, idx: number) => (
            <div key={idx} className="aux-exam-line">
              {line}
            </div>
          ))}
        </>
      );
    }
  }

  return <div className="aux-exam-line" style={{ color: '#a0aec0' }}>—</div>;
}

function renderTreatmentSection(content: OutpatientRecordA4Props['content']): ReactNode {
  // 编号列表形式
  if (content.treatmentItems && content.treatmentItems.length > 0) {
    return (
      <div className="record-section">
        <span className="section-label">诊疗意见：</span>
        <ol className="numbered-list">
          {content.treatmentItems.map((item: string, idx: number) => (
            <li key={idx}>
              <span className="item-main whitespace-pre-wrap">{item}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  // 纯文本形式
  if (content.treatmentPlan) {
    return (
      <div className="record-section section-block">
        <span className="section-label">诊疗意见：</span>
        <div className="section-content whitespace-pre-wrap">
          {content.treatmentPlan}
        </div>
      </div>
    );
  }

  return null;
}

export default OutpatientRecordA4;
