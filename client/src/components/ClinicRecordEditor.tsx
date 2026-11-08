import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { ClinicRecord } from '@client/src/data/clinic';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import PagedA4Container from '@client/src/components/PagedA4Container';
import './a4-stacking.css';
import { Image } from '@client/src/components/ui/image';

/**
 * 门诊病历编辑器（A4 纸面行内下划线风格）
 * - 所有输入框均为底部单线下划线，与纸面融为一体
 * - label 采用全角空格对齐，符合中文病历排版习惯
 * - 数据通过 value / onChange 双向绑定
 */
export interface ClinicRecordEditorProps {
  value: ClinicRecord;
  onChange: (record: ClinicRecord) => void;
  /** 是否展示顶部患者信息栏（姓名/性别/年龄/科别/就诊日期/病历号等） */
  showPatientHeader?: boolean;
  /** 只读模式 */
  readOnly?: boolean;
  className?: string;
  /**
   * 裸画布模式：不包外层 a4-canvas（灰底 + 滚动条），由父容器（如 A4DocumentDialog）接管滚动。
   * 用于嵌套在已有 a4-canvas / a4-editor-dialog 的场景，避免双滚动条。
   */
  bareCanvas?: boolean;
}

// ========== 纸面样式常量 ==========
const PAPER_FONT: React.CSSProperties = {
  fontFamily: '"SimSun", "宋体", "Songti SC", serif',
  color: '#1a202c',
  lineHeight: '1.8',
  fontSize: '14px',
};

const LABEL_STYLE: React.CSSProperties = {
  ...PAPER_FONT,
  flexShrink: 0,
  paddingTop: '2px',
};

// 下划线输入框通用样式：透明底 + 底部边线
const baseInputClass = [
  'bg-transparent',
  'border-0 border-b border-slate-300',
  'focus:border-blue-500 focus:outline-none focus:ring-0',
  'rounded-none',
  'px-1 py-0.5',
  'text-[14px]',
  'w-full',
  'resize-none',
].join(' ');

const textareaClass = baseInputClass;
const inputClass = baseInputClass;

// 4 字 label 用全角空格对齐到 6 字宽度（主诉→"主　　　诉："）
// 6 字 label 本身就对齐（现病史→"现　病　史："）
// 统一用 inline-block + 固定宽度对齐，比全角空格更稳
const labelWidth = '6em'; // 6 个汉字宽
const labelStyleWidth: React.CSSProperties = {
  ...LABEL_STYLE,
  width: labelWidth,
  textAlign: 'right',
  display: 'inline-block',
};

const ClinicRecordEditor: React.FC<ClinicRecordEditorProps> = ({
  value,
  onChange,
  showPatientHeader = true,
  readOnly = false,
  className = '',
  bareCanvas = false,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);
  const PAGE_HEIGHT = 1123;
  const PAGE_GAP = 24;
  const PADDING_TOP_BOTTOM = 20 * 3.78 * 2; // 20mm * 2 ≈ 151px

  // 根据内容高度计算需要多少张纸（编辑模式 a4-stack 用）
  const recalcPages = useCallback(() => {
    const el = contentRef.current;
    if (!el) return;
    const contentHeight = el.scrollHeight;
    const usablePerPage = PAGE_HEIGHT - PADDING_TOP_BOTTOM;
    const pages = Math.max(1, Math.ceil(contentHeight / usablePerPage));
    setPageCount(pages);
  }, [PAGE_HEIGHT, PADDING_TOP_BOTTOM]);

  // textarea 自动撑高 + 重算页数（编辑模式）
  useEffect(() => {
    if (readOnly) return;
    const root = contentRef.current;
    if (!root) return;
    const resizeAll = () => {
      const textareas = root.querySelectorAll<HTMLTextAreaElement>('textarea');
      textareas.forEach((ta: HTMLTextAreaElement) => {
        ta.style.height = 'auto';
        ta.style.height = `${ta.scrollHeight}px`;
      });
      recalcPages();
    };
    resizeAll();
    const timer = window.setTimeout(resizeAll, 50);
    return () => window.clearTimeout(timer);
  }, [value, readOnly, recalcPages]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'TEXTAREA') {
      const ta = target as HTMLTextAreaElement;
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight}px`;
      // 编辑时 textarea 撑高后重算页数（防抖避免频繁重算）
      window.requestAnimationFrame(() => recalcPages());
    }
  };

  // ========== 更新助手 ==========
  const update = <K extends keyof ClinicRecord>(field: K, val: ClinicRecord[K]) => {
    onChange({ ...value, [field]: val });
  };

  const updatePE = <K extends keyof ClinicRecord['physicalExam']>(
    field: K,
    val: ClinicRecord['physicalExam'][K],
  ) => {
    onChange({
      ...value,
      physicalExam: { ...value.physicalExam, [field]: val },
    });
  };

  // 只读模式下展示纯文本
  const renderValue = (val: string, placeholder = '无') => {
    if (!readOnly) return null;
    return val || <span className="text-slate-300">{placeholder}</span>;
  };

  // ========== 病历内容 JSX（编辑/只读共用同一结构） ==========
  const recordContent = (
    <div style={PAPER_FONT}>
        {/* ====== 病历标题 ====== */}
        <div className="text-center mb-4">
          <h1 className="text-xl font-bold tracking-widest" style={PAPER_FONT}>
            门 诊 病 历
          </h1>
        </div>

        {/* ====== 患者信息头 ====== */}
        {showPatientHeader && (
          <div
            className="border-b border-slate-300 pb-3 mb-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm"
            style={PAPER_FONT}
          >
            <div className="flex items-baseline gap-1">
              <span className="text-slate-600 flex-shrink-0">姓　　名：</span>
              {readOnly ? (
                <span className="flex-1 border-b border-transparent">{value.patientName}</span>
              ) : (
                <input
                  type="text"
                  value={value.patientName}
                  onChange={(e) => update('patientName', e.target.value)}
                  className={`${inputClass} flex-1`}
                  style={PAPER_FONT}
                  placeholder="患者姓名"
                />
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-slate-600 flex-shrink-0">性　　别：</span>
              {readOnly ? (
                <span className="flex-1 border-b border-transparent">{value.gender}</span>
              ) : (
                <input
                  type="text"
                  value={value.gender}
                  onChange={(e) => update('gender', e.target.value)}
                  className={`${inputClass} flex-1`}
                  style={PAPER_FONT}
                  placeholder="男/女"
                />
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-slate-600 flex-shrink-0">年　　龄：</span>
              {readOnly ? (
                <span className="flex-1 border-b border-transparent">{value.age} 岁</span>
              ) : (
                <div className="flex-1 flex items-baseline gap-1">
                  <input
                    type="text"
                    value={value.age}
                    onChange={(e) => update('age', e.target.value)}
                    className={`${inputClass} w-16`}
                    style={PAPER_FONT}
                    placeholder=""
                  />
                  <span className="text-slate-600">岁</span>
                </div>
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-slate-600 flex-shrink-0">科　　别：</span>
              {readOnly ? (
                <span className="flex-1 border-b border-transparent">{value.department}</span>
              ) : (
                <input
                  type="text"
                  value={value.department}
                  onChange={(e) => update('department', e.target.value)}
                  className={`${inputClass} flex-1`}
                  style={PAPER_FONT}
                  placeholder="就诊科室"
                />
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-slate-600 flex-shrink-0">就诊日期：</span>
              {readOnly ? (
                <span className="flex-1 border-b border-transparent">{value.visitDate}</span>
              ) : (
                <input
                  type="text"
                  value={value.visitDate}
                  onChange={(e) => update('visitDate', e.target.value)}
                  className={`${inputClass} flex-1`}
                  style={PAPER_FONT}
                  placeholder="YYYY-MM-DD"
                />
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-slate-600 flex-shrink-0">病历号：</span>
              {readOnly ? (
                <span className="flex-1 border-b border-transparent">{value.recordNo}</span>
              ) : (
                <input
                  type="text"
                  value={value.recordNo}
                  onChange={(e) => update('recordNo', e.target.value)}
                  className={`${inputClass} flex-1`}
                  style={PAPER_FONT}
                  placeholder="病历编号"
                />
              )}
            </div>
          </div>
        )}

        {/* ====== 主诉 ====== */}
        <div className="mb-3 flex items-start gap-1">
          <span style={labelStyleWidth}>主　　诉：</span>
          {readOnly ? (
            <div className="flex-1 min-h-[1.8em]">{renderValue(value.chiefComplaint)}</div>
          ) : (
            <textarea
              value={value.chiefComplaint}
              onChange={(e) => update('chiefComplaint', e.target.value)}
              rows={1}
              className={`${textareaClass} flex-1`}
              style={PAPER_FONT}
              placeholder="请填写主诉"
            />
          )}
        </div>

        {/* ====== 现病史 ====== */}
        <div className="mb-3">
          <div className="flex items-start gap-1">
            <span style={labelStyleWidth}>现　病　史：</span>
            {readOnly ? (
              <div className="flex-1 whitespace-pre-wrap">{renderValue(value.presentIllness)}</div>
            ) : (
              <textarea
                value={value.presentIllness}
                onChange={(e) => update('presentIllness', e.target.value)}
                rows={4}
                className={`${textareaClass} flex-1`}
                style={PAPER_FONT}
                placeholder="起病时间、诱因、主要症状特点、加重缓解因素、伴随症状..."
              />
            )}
          </div>
        </div>

        {/* ====== 既往史 ====== */}
        <div className="mb-3 flex items-start gap-1">
          <span style={labelStyleWidth}>既　往　史：</span>
          {readOnly ? (
            <div className="flex-1 whitespace-pre-wrap">{renderValue(value.pastHistory)}</div>
          ) : (
            <textarea
              value={value.pastHistory}
              onChange={(e) => update('pastHistory', e.target.value)}
              rows={2}
              className={`${textareaClass} flex-1`}
              style={PAPER_FONT}
              placeholder="既往疾病史、手术外伤史、过敏史、预防接种史..."
            />
          )}
        </div>

        {/* ====== 个人史 ====== */}
        <div className="mb-3 flex items-start gap-1">
          <span style={labelStyleWidth}>个　人　史：</span>
          {readOnly ? (
            <div className="flex-1 whitespace-pre-wrap">{renderValue(value.personalHistory)}</div>
          ) : (
            <textarea
              value={value.personalHistory}
              onChange={(e) => update('personalHistory', e.target.value)}
              rows={2}
              className={`${textareaClass} flex-1`}
              style={PAPER_FONT}
              placeholder="生活习惯、烟酒嗜好、月经史（女）、婚姻生育史..."
            />
          )}
        </div>

        {/* ====== 家族史 ====== */}
        <div className="mb-3 flex items-start gap-1">
          <span style={labelStyleWidth}>家　族　史：</span>
          {readOnly ? (
            <div className="flex-1 whitespace-pre-wrap">{renderValue(value.familyHistory)}</div>
          ) : (
            <textarea
              value={value.familyHistory}
              onChange={(e) => update('familyHistory', e.target.value)}
              rows={1}
              className={`${textareaClass} flex-1`}
              style={PAPER_FONT}
              placeholder="家族中有无精神疾病史、遗传病史..."
            />
          )}
        </div>

        {/* ====== 体格检查 ====== */}
        <div className="mb-3">
          <div className="flex items-start gap-1">
            <span style={labelStyleWidth}>体格检查：</span>
            <div className="flex-1 space-y-2">
              {/* 一般情况 */}
              <div className="flex items-start gap-1">
                <span
                  className="flex-shrink-0 text-slate-600"
                  style={{ ...PAPER_FONT, width: '5em', textAlign: 'right', paddingTop: '2px' }}
                >
                  一般情况：
                </span>
                {readOnly ? (
                  <div className="flex-1 whitespace-pre-wrap">
                    {renderValue(value.physicalExam.general)}
                  </div>
                ) : (
                  <textarea
                    value={value.physicalExam.general}
                    onChange={(e) => updatePE('general', e.target.value)}
                    rows={1}
                    className={`${textareaClass} flex-1`}
                    style={PAPER_FONT}
                    placeholder="体温、脉搏、呼吸、血压、神志..."
                  />
                )}
              </div>

              {/* 神经精神检查 - 简述版（多行文本） */}
              <div className="flex items-start gap-1">
                <span
                  className="flex-shrink-0 text-slate-600"
                  style={{ ...PAPER_FONT, width: '5em', textAlign: 'right', paddingTop: '2px' }}
                >
                  神经精神：
                </span>
                {readOnly ? (
                  <div className="flex-1 whitespace-pre-wrap">
                    {renderValue(value.physicalExam.notes || '神志清，精神可，接触可，对答切题。')}
                  </div>
                ) : (
                  <textarea
                    value={value.physicalExam.notes}
                    onChange={(e) => updatePE('notes', e.target.value)}
                    rows={3}
                    className={`${textareaClass} flex-1`}
                    style={PAPER_FONT}
                    placeholder="神志、精神状态、接触、言谈、思维、情感、认知、行为等..."
                  />
                )}
              </div>

              {/* 专科检查（自定义） */}
              {value.physicalExam.customSpecialtyExams &&
                value.physicalExam.customSpecialtyExams.length > 0 && (
                  <div className="space-y-1">
                    {value.physicalExam.customSpecialtyExams.map((item) => (
                      <div key={item.id} className="flex items-start gap-1">
                        <span
                          className="flex-shrink-0 text-slate-600"
                          style={{
                            ...PAPER_FONT,
                            width: '5em',
                            textAlign: 'right',
                            paddingTop: '2px',
                          }}
                        >
                          {item.name || item.category}：
                        </span>
                        {readOnly ? (
                          <div className="flex-1 whitespace-pre-wrap">
                            {renderValue(item.result || '')}
                          </div>
                        ) : (
                          <textarea
                            value={item.result || ''}
                            rows={1}
                            className={`${textareaClass} flex-1`}
                            style={PAPER_FONT}
                            placeholder="检查结果"
                            readOnly={readOnly}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>
        </div>

        {/* ====== 辅助检查 ====== */}
        <div className="mb-3 flex items-start gap-1">
          <span style={labelStyleWidth}>辅助检查：</span>
          {readOnly ? (
            <div className="flex-1 whitespace-pre-wrap">{renderValue(value.auxiliaryExam)}</div>
          ) : (
            <textarea
              value={value.auxiliaryExam}
              onChange={(e) => update('auxiliaryExam', e.target.value)}
              rows={2}
              className={`${textareaClass} flex-1`}
              style={PAPER_FONT}
              placeholder="实验室检查、影像学检查、心理测评等结果..."
            />
          )}
        </div>

        {/* ====== 诊断 ====== */}
        <div className="mb-3 flex items-start gap-1">
          <span style={labelStyleWidth}>诊　　断：</span>
          {readOnly ? (
            <div className="flex-1 whitespace-pre-wrap">
              {value.diagnoses && value.diagnoses.length > 0
                ? value.diagnoses
                    .map(
                      (d, i) =>
                        `${i + 1}. ${d.displayName || d.customName || d.diseaseKey || ''}${
                          d.icd10 ? `（${d.icd10}）` : ''
                        }`,
                    )
                    .join('\n')
                : renderValue('')}
            </div>
          ) : (
            <textarea
              value={
                value.diagnoses
                  ? value.diagnoses
                      .map((d) => d.displayName || d.customName || d.diseaseKey || '')
                      .filter(Boolean)
                      .join('\n')
                  : ''
              }
              onChange={(e) => {
                const lines = e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const diagnoses = lines.map((line) => ({
                  diseaseKey: '',
                  displayName: line,
                  customName: line,
                }));
                update('diagnoses', diagnoses as ClinicRecord['diagnoses']);
              }}
              rows={2}
              className={`${textareaClass} flex-1`}
              style={PAPER_FONT}
              placeholder="每行一个诊断"
            />
          )}
        </div>

        {/* ====== 治疗计划 / 处置 ====== */}
        <div className="mb-3 flex items-start gap-1">
          <span style={labelStyleWidth}>处理意见：</span>
          {readOnly ? (
            <div className="flex-1 whitespace-pre-wrap">
              {value.treatmentPlan && value.treatmentPlan.length > 0
                ? value.treatmentPlan
                    .map((t, i) => `${i + 1}. ${t.name || t.details || ''}`)
                    .join('\n')
                : renderValue(value.nonDrugTreatment || '')}
            </div>
          ) : (
            <div className="flex-1 space-y-2">
              {/* 治疗计划（简要） */}
              <textarea
                value={
                  value.treatmentPlan
                    ? value.treatmentPlan
                        .map((t) => t.name || t.details || '')
                        .filter(Boolean)
                        .join('\n')
                    : ''
                }
                onChange={(e) => {
                  const lines = e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const plan = lines.map((line, i) => ({
                    key: `plan_${i}`,
                    name: line,
                    type: 'other' as const,
                  }));
                  update(
                    'treatmentPlan',
                    plan as ClinicRecord['treatmentPlan'],
                  );
                }}
                rows={2}
                className={textareaClass}
                style={PAPER_FONT}
                placeholder="每行一项治疗/处置建议"
              />
              {/* 非药物治疗 */}
              <div className="flex items-start gap-1">
                <span
                  className="flex-shrink-0 text-slate-600 text-xs"
                  style={{ ...PAPER_FONT, width: '5em', textAlign: 'right', paddingTop: '2px' }}
                >
                  其他建议：
                </span>
                <textarea
                  value={value.nonDrugTreatment}
                  onChange={(e) => update('nonDrugTreatment', e.target.value)}
                  rows={1}
                  className={`${textareaClass} flex-1`}
                  style={PAPER_FONT}
                  placeholder="心理治疗、休息建议、生活方式调整等..."
                />
              </div>
            </div>
          )}
        </div>

        {/* ====== 健康宣教 ====== */}
        <div className="mb-6 flex items-start gap-1">
          <span style={labelStyleWidth}>健康宣教：</span>
          {readOnly ? (
            <div className="flex-1 whitespace-pre-wrap">{renderValue(value.healthEducation)}</div>
          ) : (
            <textarea
              value={value.healthEducation}
              onChange={(e) => update('healthEducation', e.target.value)}
              rows={2}
              className={`${textareaClass} flex-1`}
              style={PAPER_FONT}
              placeholder="用药注意事项、生活建议、复诊时间等..."
            />
          )}
        </div>

      {/* ====== 医生签名区 ====== */}
      <div className="pt-4 border-t border-slate-200">
        <div className="flex items-end justify-between gap-6">
          <div className="flex items-baseline gap-1">
            <span className="text-slate-600 flex-shrink-0">医生签名：</span>
            <div className="flex-1 min-w-[120px] text-right">
                {value.doctorName ? (
                  <div className="flex flex-col items-end">
                    {(() => {
                      const sigUrl = getDoctorSignature(value.doctorName);
                      const hasSig = Boolean(sigUrl);
                      const sigHidden = (value.signatureHidden || []).includes(value.doctorName);
                      if (hasSig && !sigHidden) {
                        return (
                          <SigImage
                            src={sigUrl}
                            name={value.doctorName}
                            height={40}
                          />
                        );
                      }
                      return (
                        <span className="text-slate-800" style={PAPER_FONT}>
                          {value.doctorName}
                        </span>
                      );
                    })()}
                  </div>
                ) : (
                <span className="text-slate-300">_______________</span>
              )}
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-slate-600 flex-shrink-0">日期：</span>
            <span className="text-slate-800" style={PAPER_FONT}>
              {value.visitDate || '_______________'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  // ========== 编辑模式：a4-stack（连续内容 + 背景纸视觉，保留 textarea 交互） ==========
  if (!readOnly) {
    const papers = Array.from({ length: pageCount }, (_, i) => (
      <div
        key={i}
        className="a4-stack-paper"
        style={{
          top: `${i * (PAGE_HEIGHT + PAGE_GAP)}px`,
          borderRadius: '0',
        }}
      >
        <div className="a4-page-footer">
          第 {i + 1} 页 / 共 {pageCount} 页
        </div>
      </div>
    ));

    const stackInner = (
      <div
        className="a4-stack"
        style={{
          height: `${pageCount * PAGE_HEIGHT + (pageCount - 1) * PAGE_GAP}px`,
          overflow: 'visible',
        }}
      >
        {papers}
        <div
          ref={contentRef}
          className="a4-stack-content"
          onInput={handleInput}
          style={{ overflow: 'visible' }}
        >
          {recordContent}
        </div>
      </div>
    );

    if (bareCanvas) {
      return (
        <div
          className={className}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'visible' }}
        >
          {stackInner}
        </div>
      );
    }
    return (
      <div className={`a4-canvas ${className}`} style={{ overflowX: 'hidden' }}>
        {stackInner}
      </div>
    );
  }

  // ========== 只读模式：PagedA4Container 真分页 ==========
  if (bareCanvas) {
    return (
      <PagedA4Container
        className={className}
        bareMode
        showPageNumbers
      >
        {recordContent}
      </PagedA4Container>
    );
  }

  return (
    <PagedA4Container className={className} showPageNumbers>
      {recordContent}
    </PagedA4Container>
  );
};

export default ClinicRecordEditor;

// ====== 签名图组件（原生 img + onError 楷体回落，无破图） ======
interface SigImageProps {
  src: string;
  name: string;
  height?: number;
  className?: string;
}

const SigImage: React.FC<SigImageProps> = ({ src, name, height = 40, className = '' }) => {
  const [errored, setErrored] = useState(false);
  useEffect(() => setErrored(false), [src]);
  if (errored || !src) {
    return (
      <span
        className={className}
        style={{
          fontFamily: "'Ma Shan Zheng','STKaiti','KaiTi','楷体',serif",
          color: '#1a202c',
          fontSize: `${height}px`,
          lineHeight: 1,
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
      >
        {name}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={`${name}签名`}
      className={className}
      style={{
        height: `${height}px`,
        width: 'auto',
        objectFit: 'contain',
        display: 'inline-block',
        verticalAlign: 'middle',
        background: 'transparent',
      }}
      onError={() => setErrored(true)}
    />
  );
};
