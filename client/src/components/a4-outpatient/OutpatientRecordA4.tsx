import React, { type ReactNode } from 'react';
import { DocumentPrintHeader } from '@client/src/components/print/DocumentPrintHeader';
import { resolveDiagnosisItemName, normalizeDiagnosisList } from '@client/src/utils/icd-diagnosis-map';
import { useCustomDiagnoses, buildCustomNameLookup } from '@client/src/hooks/use-custom-diagnoses';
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
  manufacturer?: string;
  spec?: string;
  dosageForm?: string;
  quantity?: string;
  quantityUnit?: string;
  dosageAmount?: string;
  usage?: string;
  frequency?: string;
  route?: string;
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
    /** 初步印象（等价于 preliminaryDiagnosis，兼容字段） */
    preliminaryImpression?: string;
    preliminaryImpressions?: { diseaseKey?: string; diseaseName?: string; displayName?: string; suspected?: boolean }[];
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
  const { data: customDiagnoses } = useCustomDiagnoses();
  const customNameLookup = buildCustomNameLookup(customDiagnoses);

  const containerClass =
    'a4-record-print ' +
    (mode === 'export' ? 'export-mode ' : '') +
    className;

  return (
    <div className={containerClass} data-a4-outpatient-record>
      {/* ===== 页眉 ===== */}
      <DocumentPrintHeader
        hospitalName={hospital.name}
        hospitalEnName={hospital.enName}
        title="门 诊 病 历"
        titleEn="OUTPATIENT MEDICAL RECORD"
        emblemUrl={hospital.emblem}
      />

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

      {/* 初步印象（始终显示标题，空内容留空） */}
      <div className="record-section section-block keep-together">
        <span className="section-label">初 步 印 象：</span>
        <div className="section-content" style={{ textIndent: 0 }}>
          {renderPreliminaryImpression(content, customNameLookup)}
        </div>
      </div>

      {/* 诊断（始终显示标签栏，空内容显示下划线占位） */}
      <div className="record-section">
        <span className="section-label">诊  断：</span>
        {content.diagnoses && content.diagnoses.length > 0 ? (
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
        ) : (
          null
        )}
      </div>

      {/* 诊疗意见（编号列表） */}
      {renderTreatmentSection(content)}

      {/* 处方（Rx 单行格式） */}
      {content.prescriptions && content.prescriptions.length > 0 && (
        <div className="record-section rx-section">
          <div className="rx-label">Rⅹ</div>
          <div className="rx-list">
            {content.prescriptions.map((p: PrintPrescriptionItem, idx: number) => {
              const manufacturer = p.manufacturer || '';
              const spec = p.spec || p.dosageForm || '';
              const qty = p.quantity || '';
              const qtyUnit = p.quantityUnit || (qty ? '盒' : '');
              const firstLine =
                `${p.drugName}` +
                `${manufacturer ? ` [${manufacturer}]` : ''}` +
                `${spec ? `[${spec}]` : ''}` +
                `${qty ? ` X ${qty}${qtyUnit}` : ''}`;
              const usageParts: string[] = [];
              if (p.dosageAmount) usageParts.push(`每次${p.dosageAmount}`);
              if (p.frequency) usageParts.push(p.frequency);
              if (p.route) usageParts.push(p.route);
              if (p.days) usageParts.push(`${p.days}天`);
              const usageLine = usageParts.join('  ') || p.usage || '遵医嘱';
              return (
                <div key={idx} className="rx-item">
                  <div className="rx-line1">
                    <span className="rx-index">{idx + 1}.</span>
                    <span className="rx-line1-content">{firstLine}</span>
                  </div>
                  <div className="rx-line2">用法：{usageLine}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== 页脚：签名区 ===== */}
      <div
        className={`signature-block ${signature.stamped ? 'has-stamp' : ''}`}
      >
        <div className="signature-row">
          {signature.doctors.map((doc: PrintDoctor, idx: number) => (
            <div key={idx} className="signature-item">
              <span className="sig-label">
                医师签名：
                {idx === 0 && signature.stamped && hospital.stamp && (
                  <Image
                    src={hospital.stamp}
                    alt="医院公章"
                    className="hospital-stamp"
                  />
                )}
              </span>
              <div className="sig-line-box">
                <span className="sig-name">{doc.name || '—'}</span>
                {doc.signatureUrl && (
                  <Image
                    src={doc.signatureUrl}
                    alt={`${doc.name} 签名`}
                    className="sig-image"
                  />
                )}
              </div>
            </div>
          ))}
          {signature.doctors.length === 0 && (
            <div className="signature-item">
              <span className="sig-label">
                医师签名：
                {signature.stamped && hospital.stamp && (
                  <Image
                    src={hospital.stamp}
                    alt="医院公章"
                    className="hospital-stamp"
                  />
                )}
              </span>
              <div className="sig-line-box">
                <span className="sig-name">—</span>
              </div>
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

function renderPreliminaryImpression(
  content: OutpatientRecordA4Props['content'],
  customNameLookup?: (key: string) => string | undefined,
): ReactNode {
  const arr = content.preliminaryImpressions?.length
    ? content.preliminaryImpressions
    : (content as { preliminaryDiagnoses?: Array<{ diseaseName?: string; displayName?: string; diseaseKey?: string; episodeType?: string; severity?: string; subtype?: string; course?: string; specifiers?: string[]; suspected?: boolean }> }).preliminaryDiagnoses;
  if (arr && arr.length > 0) {
    const normalized = normalizeDiagnosisList(
      arr.map((item) => ({
        diseaseKey: item.diseaseKey || '',
        diseaseName: item.diseaseName,
        displayName: item.displayName,
        customName: (item as { customName?: string }).customName,
        name: (item as { name?: string }).name,
        episodeType: (item as { episodeType?: string }).episodeType,
        severity: (item as { severity?: string }).severity,
        subtype: (item as { subtype?: string }).subtype,
        course: (item as { course?: string }).course,
        specifiers: (item as { specifiers?: string[] }).specifiers,
        isSuspected: item.suspected ?? false,
      })),
      { customNameLookup },
    );
    if (normalized.length > 0) {
      return (
        <div className="diag-number-list">
          {normalized.map((item, idx) => (
            <div key={idx} className="diag-line">
              <span className="diag-num">{idx + 1}.</span>
              <span className="diag-name">{item.name}{item.isSuspected && !/[？?]$/.test(item.name) ? '？' : ''}</span>
            </div>
          ))}
        </div>
      );
    }
  }
  const text = content.preliminaryDiagnosis || content.preliminaryImpression;
  if (text) return text;
  return null;
}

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

