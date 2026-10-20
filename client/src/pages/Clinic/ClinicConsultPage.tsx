import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  Plus,
  X,
  ChevronUp,
  ChevronDown,
  Save,
  Pencil,
} from 'lucide-react';
import { diseases, type DiseaseInfo } from '@client/src/data/encyclopedia';
import { medications, type MedicationInfo } from '@client/src/data/medications';
import {
  CONSCIOUSNESS_OPTIONS,
  ORIENTATION_OPTIONS,
  PERCEPTION_OPTIONS,
  THINKING_OPTIONS,
  EMOTION_OPTIONS,
  COGNITION_OPTIONS,
  BEHAVIOR_OPTIONS,
  DIAGNOSIS_COMBO_OPTIONS,
  getPendingRegistration,
  clearPendingRegistration,
  saveRecord,
  createEmptyRecord,
  getDiagnosisDisplay,
  type ClinicRecord,
  type DiagnosisItem,
} from '@client/src/data/clinic';

const labelStyle: React.CSSProperties = {
  fontFamily: '"SimSun", "宋体", serif',
  color: '#1a202c',
};

const textareaClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm resize-none focus:outline-none focus:border-[#2b6cb0] bg-white';

const inputClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#2b6cb0] bg-white';

const chipClassBase =
  'px-2 py-0.5 text-xs border rounded-[2px] transition-colors';

const chipActive = 'bg-[#2b6cb0] text-white border-[#2b6cb0]';
const chipInactive = 'bg-white text-[#1a202c] border-[#cbd5e0] hover:border-[#2b6cb0]';

type FieldKey =
  | 'chiefComplaint'
  | 'presentIllness'
  | 'pastHistory'
  | 'personalHistory'
  | 'familyHistory'
  | 'auxiliaryExam'
  | 'nonDrugTreatment'
  | 'healthEducation';

const ClinicConsultPage = () => {
  const navigate = useNavigate();
  const [record, setRecord] = useState<ClinicRecord | null>(null);

  // 诊断搜索
  const [diagnosisQuery, setDiagnosisQuery] = useState('');
  const [showDiagnosisDropdown, setShowDiagnosisDropdown] = useState(false);
  const diagnosisSearchRef = useRef<HTMLDivElement>(null);
  const [expandedComboIndex, setExpandedComboIndex] = useState<number | null>(null);

  // 药物搜索
  const [drugQuery, setDrugQuery] = useState('');
  const [showDrugDropdown, setShowDrugDropdown] = useState(false);
  const drugSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pending = getPendingRegistration();
    if (!pending) {
      navigate('/clinic');
      return;
    }
    setRecord(createEmptyRecord(pending));
    clearPendingRegistration();
  }, [navigate]);

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        diagnosisSearchRef.current &&
        !diagnosisSearchRef.current.contains(e.target as Node)
      ) {
        setShowDiagnosisDropdown(false);
      }
      if (
        drugSearchRef.current &&
        !drugSearchRef.current.contains(e.target as Node)
      ) {
        setShowDrugDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const updateField = (field: FieldKey, value: string) => {
    setRecord((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const updatePhysicalExam = (
    field: 'general' | 'notes',
    value: string,
  ) => {
    setRecord((prev) =>
      prev
        ? { ...prev, physicalExam: { ...prev.physicalExam, [field]: value } }
        : prev,
    );
  };

  type NeuroPsychField =
    | 'consciousness'
    | 'orientation'
    | 'perception'
    | 'thinking'
    | 'emotion'
    | 'cognition'
    | 'behavior';

  const toggleNeuroPsychOption = (field: NeuroPsychField, opt: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      const current = prev.physicalExam[field];
      const next = current.includes(opt)
        ? current.filter((v) => v !== opt)
        : [...current, opt];
      return {
        ...prev,
        physicalExam: { ...prev.physicalExam, [field]: next },
      };
    });
  };

  // 搜索疾病
  const diseaseResults = useMemo(() => {
    if (!diagnosisQuery.trim()) return [];
    const q = diagnosisQuery.toLowerCase();
    const selectedKeys = new Set(
      record?.diagnoses.map((di: DiagnosisItem) => di.diseaseKey) ?? [],
    );
    return Object.values(diseases)
      .filter((d: DiseaseInfo) => {
        if (selectedKeys.has(d.key)) return false;
        const nameMatch = d.name.toLowerCase().includes(q);
        const icdMatch =
          d.icdDiagnosisName?.toLowerCase().includes(q) ?? false;
        const englishMatch = d.englishName.toLowerCase().includes(q);
        const aliasMatch =
          d.aliases?.some((a: string) => a.toLowerCase().includes(q)) ??
          false;
        const combo = DIAGNOSIS_COMBO_OPTIONS[d.key];
        const comboMatch = combo
          ? combo.episodeTypes.some((ep) => ep.toLowerCase().includes(q)) ||
            combo.specifiers.some((sp) => sp.toLowerCase().includes(q))
          : false;
        return nameMatch || icdMatch || englishMatch || aliasMatch || comboMatch;
      })
      .slice(0, 10);
  }, [diagnosisQuery, record?.diagnoses]);

  const addDiagnosis = (diseaseKey: string) => {
    if (!record) return;
    const combo = DIAGNOSIS_COMBO_OPTIONS[diseaseKey];
    const item: DiagnosisItem = { diseaseKey };
    if (combo) {
      if (combo.episodeTypes.length > 0) {
        item.episodeType = combo.episodeTypes[0];
      }
      if (combo.specifiers.length > 0) {
        item.specifiers = [combo.specifiers[0]];
      }
    }
    setRecord({
      ...record,
      diagnoses: [...record.diagnoses, item],
    });
    if (combo) {
      setExpandedComboIndex(record.diagnoses.length);
    }
    setDiagnosisQuery('');
    setShowDiagnosisDropdown(false);
  };

  const removeDiagnosis = (index: number) => {
    if (!record) return;
    const newDiagnoses = [...record.diagnoses];
    newDiagnoses.splice(index, 1);
    setRecord({ ...record, diagnoses: newDiagnoses });
    if (expandedComboIndex === index) {
      setExpandedComboIndex(null);
    } else if (
      expandedComboIndex !== null &&
      expandedComboIndex > index
    ) {
      setExpandedComboIndex(expandedComboIndex - 1);
    }
  };

  const moveDiagnosis = (index: number, direction: 'up' | 'down') => {
    if (!record) return;
    const newDiagnoses = [...record.diagnoses];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= newDiagnoses.length) return;
    [newDiagnoses[index], newDiagnoses[target]] = [
      newDiagnoses[target],
      newDiagnoses[index],
    ];
    setRecord({ ...record, diagnoses: newDiagnoses });
    if (expandedComboIndex === index) {
      setExpandedComboIndex(target);
    } else if (expandedComboIndex === target) {
      setExpandedComboIndex(index);
    }
  };

  const updateDiagnosisItem = (
    index: number,
    patch: Partial<DiagnosisItem>,
  ) => {
    if (!record) return;
    const newDiagnoses = [...record.diagnoses];
    newDiagnoses[index] = { ...newDiagnoses[index], ...patch };
    setRecord({ ...record, diagnoses: newDiagnoses });
  };

  const toggleSpecifier = (index: number, spec: string) => {
    if (!record) return;
    const current = record.diagnoses[index].specifiers ?? [];
    const next = current.includes(spec)
      ? current.filter((s) => s !== spec)
      : [...current, spec];
    updateDiagnosisItem(index, { specifiers: next });
  };

  // 搜索药物
  const drugResults = useMemo(() => {
    if (!drugQuery.trim()) return [];
    const q = drugQuery.toLowerCase();
    return Object.values(medications)
      .filter((m: MedicationInfo) => {
        if (record?.prescriptions.some((p) => p.drugKey === m.key))
          return false;
        if (m.genericName.toLowerCase().includes(q)) return true;
        if (m.englishName.toLowerCase().includes(q)) return true;
        if (m.brandNames.some((b) => b.toLowerCase().includes(q))) return true;
        return false;
      })
      .slice(0, 10);
  }, [drugQuery, record?.prescriptions]);

  const addPrescription = (drugKey: string) => {
    if (!record) return;
    setRecord({
      ...record,
      prescriptions: [
        ...record.prescriptions,
        { drugKey, dosage: '', duration: '' },
      ],
    });
    setDrugQuery('');
    setShowDrugDropdown(false);
  };

  const removePrescription = (index: number) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    newPrescriptions.splice(index, 1);
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  const updatePrescription = (
    index: number,
    field: 'dosage' | 'duration',
    value: string,
  ) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    newPrescriptions[index] = {
      ...newPrescriptions[index],
      [field]: value,
    };
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  const handleGenerate = () => {
    if (!record) return;
    saveRecord(record);
    navigate(`/clinic/record/${record.id}`);
  };

  if (!record) {
    return (
      <div className="min-h-screen bg-[#fafbfc] flex items-center justify-center">
        <p className="text-[#718096]">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部患者信息栏 */}
      <div className="bg-white border-b border-[#e2e8f0] sticky top-0 z-10">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-[#4a5568] flex-wrap">
            <Stethoscope className="w-4 h-4 text-[#2b6cb0]" />
            <span className="font-medium text-[#1a365d]">
              {record.patientName}
            </span>
            <span className="text-[#cbd5e0]">|</span>
            <span>{record.gender}</span>
            <span className="text-[#cbd5e0]">|</span>
            <span>{record.age}岁</span>
            <span className="text-[#cbd5e0]">|</span>
            <span>{record.department}</span>
            <span className="text-[#cbd5e0]">|</span>
            <span className="text-[#718096]">病历号：{record.recordNo}</span>
          </div>
        </div>
      </div>

      {/* 免责提示条（小灰字） */}
      <div className="bg-white border-b border-[#e2e8f0]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-2 text-center">
          <p className="text-xs text-[#a0aec0]" style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}>
            本问诊为模拟体验，不构成真实诊疗建议
          </p>
        </div>
      </div>

      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-6 pb-24">
        <div
          className="bg-white border border-[#cbd5e0] rounded-[2px] p-5 md:p-6"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            color: '#1a202c',
            lineHeight: '1.8',
            fontSize: '14px',
          }}
        >
          {/* 主诉 */}
          <div className="mb-3">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1" style={labelStyle}>
                主&#12288;&#12288;诉：
              </span>
              <textarea
                value={record.chiefComplaint}
                onChange={(e) => updateField('chiefComplaint', e.target.value)}
                rows={2}
                className={textareaClass + ' flex-1'}
                placeholder="请填写主诉，如：情绪低落3个月，加重1周"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 现病史 */}
          <div className="mb-3">
            <p className="mb-1" style={labelStyle}>
              现&#12288;病&#12288;史：
            </p>
            <div className="pl-10">
              <textarea
                value={record.presentIllness}
                onChange={(e) => updateField('presentIllness', e.target.value)}
                rows={5}
                className={textareaClass}
                placeholder={`起病时间：
诱因：
主要症状特点：
加重/缓解因素：
伴随症状：
诊治经过：
一般情况（饮食/睡眠/二便/体重变化）：`}
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 既往史 */}
          <div className="mb-3">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1" style={labelStyle}>
                既&#12288;往&#12288;史：
              </span>
              <textarea
                value={record.pastHistory}
                onChange={(e) => updateField('pastHistory', e.target.value)}
                rows={3}
                className={textareaClass + ' flex-1'}
                placeholder="既往疾病史、手术外伤史、过敏史、预防接种史..."
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 个人史 */}
          <div className="mb-3">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1" style={labelStyle}>
                个&#12288;人&#12288;史：
              </span>
              <textarea
                value={record.personalHistory}
                onChange={(e) => updateField('personalHistory', e.target.value)}
                rows={3}
                className={textareaClass + ' flex-1'}
                placeholder="生活习惯、烟酒嗜好、月经史（女）、婚姻生育史、学习/工作情况..."
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 家族史 */}
          <div className="mb-3">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1" style={labelStyle}>
                家&#12288;族&#12288;史：
              </span>
              <textarea
                value={record.familyHistory}
                onChange={(e) => updateField('familyHistory', e.target.value)}
                rows={2}
                className={textareaClass + ' flex-1'}
                placeholder="家族中有无精神疾病史、遗传病史、近亲婚配史..."
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 体格检查 */}
          <div className="mb-3">
            <p className="mb-1" style={labelStyle}>
              体 格 检 查：
            </p>
            <div className="pl-10 space-y-2">
              <div className="flex items-start gap-2">
                <span className="flex-shrink-0 pt-1 text-sm" style={labelStyle}>
                  一般情况：
                </span>
                <textarea
                  value={record.physicalExam.general}
                  onChange={(e) =>
                    updatePhysicalExam('general', e.target.value)
                  }
                  rows={2}
                  className={textareaClass + ' flex-1'}
                  placeholder="体温、脉搏、呼吸、血压、神志..."
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>

              <div>
                <p className="text-sm mb-2" style={labelStyle}>
                  神经精神检查：
                </p>
                <div className="space-y-2">
                  {[
                    {
                      label: '意识',
                      field: 'consciousness' as const,
                      options: CONSCIOUSNESS_OPTIONS,
                    },
                    {
                      label: '定向力',
                      field: 'orientation' as const,
                      options: ORIENTATION_OPTIONS,
                    },
                    {
                      label: '感知觉',
                      field: 'perception' as const,
                      options: PERCEPTION_OPTIONS,
                    },
                    {
                      label: '思维',
                      field: 'thinking' as const,
                      options: THINKING_OPTIONS,
                    },
                    {
                      label: '情感',
                      field: 'emotion' as const,
                      options: EMOTION_OPTIONS,
                    },
                    {
                      label: '认知功能',
                      field: 'cognition' as const,
                      options: COGNITION_OPTIONS,
                    },
                    {
                      label: '意志行为',
                      field: 'behavior' as const,
                      options: BEHAVIOR_OPTIONS,
                    },
                  ].map((item) => (
                    <div key={item.field} className="flex items-start gap-2">
                      <label className="text-xs text-[#4a5568] w-16 flex-shrink-0 pt-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        {item.label}：
                      </label>
                      <div className="flex flex-wrap gap-1 flex-1">
                        {item.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              toggleNeuroPsychOption(item.field, opt)
                            }
                            className={`${chipClassBase} ${
                              record.physicalExam[item.field].includes(opt)
                                ? chipActive
                                : chipInactive
                            }`}
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex items-start gap-2">
                    <label className="text-xs text-[#4a5568] w-16 flex-shrink-0 pt-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      补充说明：
                    </label>
                    <textarea
                      value={record.physicalExam.notes}
                      onChange={(e) =>
                        updatePhysicalExam('notes', e.target.value)
                      }
                      rows={2}
                      className={textareaClass + ' flex-1'}
                      placeholder="其他体格检查发现或补充说明..."
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 辅助检查 */}
          <div className="mb-3">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1" style={labelStyle}>
                辅 助 检 查：
              </span>
              <textarea
                value={record.auxiliaryExam}
                onChange={(e) => updateField('auxiliaryExam', e.target.value)}
                rows={3}
                className={textareaClass + ' flex-1'}
                placeholder="血常规、生化、脑电图、头颅CT/MRI、心理测评等..."
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 诊断 */}
          <div className="mb-3">
            <p className="mb-1" style={labelStyle}>
              诊&#12288;&#12288;断：
            </p>
            <div className="pl-10 space-y-2">
              {/* 搜索框 */}
              <div className="relative" ref={diagnosisSearchRef}>
                <input
                  type="text"
                  value={diagnosisQuery}
                  onChange={(e) => {
                    setDiagnosisQuery(e.target.value);
                    setShowDiagnosisDropdown(true);
                  }}
                  onFocus={() => setShowDiagnosisDropdown(true)}
                  placeholder="搜索疾病名称添加诊断..."
                  className={inputClass}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
                {showDiagnosisDropdown &&
                  diseaseResults.length > 0 &&
                  diagnosisQuery && (
                    <div className="absolute top-full left-0 right-0 mt-0.5 bg-white border border-[#cbd5e0] rounded-[2px] shadow-sm z-20 max-h-64 overflow-y-auto">
                      {diseaseResults.map((d) => (
                        <button
                          key={d.key}
                          type="button"
                          onClick={() => addDiagnosis(d.key)}
                          className="w-full px-2 py-1.5 text-left text-sm hover:bg-[#f7fafc] flex items-start gap-2 border-b border-[#e2e8f0] last:border-b-0"
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          <Plus className="w-3.5 h-3.5 text-[#2b6cb0] flex-shrink-0 mt-0.5" />
                           <div className="flex-1 min-w-0">
                             <p className="text-[#1a202c] truncate">
                               {d.name}
                             </p>
                             {d.icdDiagnosisName &&
                               d.icdDiagnosisName !== d.name && (
                                 <p className="text-xs text-[#718096] truncate">
                                   {d.icdDiagnosisName}
                                 </p>
                               )}
                             <p className="text-xs text-[#a0aec0]">
                               {d.englishName}
                               {d.categoryName && ` · ${d.categoryName}`}
                             </p>
                           </div>
                        </button>
                      ))}
                    </div>
                  )}
              </div>

              {/* 已选诊断 */}
              {record.diagnoses.length > 0 && (
                <div className="space-y-1.5">
                  {record.diagnoses.map((item, index) => {
                    const d = diseases[item.diseaseKey];
                    const combo = DIAGNOSIS_COMBO_OPTIONS[item.diseaseKey];
                    const displayName = getDiagnosisDisplay(
                      item,
                      d?.icdDiagnosisName || d?.name,
                    );
                    const isExpanded = expandedComboIndex === index;
                    return (
                      <div
                        key={item.diseaseKey + index}
                        className="border border-[#cbd5e0] rounded-[2px] overflow-hidden"
                      >
                        <div className="flex items-center gap-2 px-2 py-1.5 bg-white">
                          <span className="text-xs text-[#2b6cb0] w-10 flex-shrink-0" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                            {index === 0 ? '主诊断' : `${index + 1}.`}
                          </span>
                          <span className="text-sm text-[#1a202c] flex-1 truncate" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                            {displayName}
                          </span>
                          <div className="flex items-center gap-0.5 flex-shrink-0">
                            {combo && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedComboIndex(
                                    isExpanded ? null : index,
                                  )
                                }
                                className={`p-1 rounded-[2px] transition-colors ${isExpanded ? 'text-[#2b6cb0] bg-[#ebf8ff]' : 'text-[#718096] hover:text-[#2b6cb0] hover:bg-[#ebf8ff]'}`}
                                aria-label={isExpanded ? '收起编辑' : '编辑诊断'}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => moveDiagnosis(index, 'up')}
                              disabled={index === 0}
                              className="p-1 text-[#718096] hover:text-[#2b6cb0] disabled:opacity-30 disabled:cursor-not-allowed"
                              aria-label="上移"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveDiagnosis(index, 'down')}
                              disabled={
                                index === record.diagnoses.length - 1
                              }
                              className="p-1 text-[#718096] hover:text-[#2b6cb0] disabled:opacity-30 disabled:cursor-not-allowed"
                              aria-label="下移"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeDiagnosis(index)}
                              className="p-1 text-[#c53030] hover:bg-[#fed7d7] rounded-[2px]"
                              aria-label="删除"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        {isExpanded && combo && (
                          <div className="px-2 py-2 border-t border-[#cbd5e0] bg-[#fafbfc] space-y-2">
                            {combo.episodeTypes.length > 0 && (
                              <div>
                                <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  发作类型
                                </label>
                                <div className="flex flex-wrap gap-1">
                                  {combo.episodeTypes.map((ep) => (
                                    <button
                                      key={ep}
                                      type="button"
                                      onClick={() =>
                                        updateDiagnosisItem(index, {
                                          episodeType: ep,
                                        })
                                      }
                                      className={`${chipClassBase} ${item.episodeType === ep ? chipActive : chipInactive}`}
                                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                    >
                                      {ep}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                            {combo.specifiers.length > 0 && (
                              <div>
                                <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  附加标注
                                </label>
                                <div className="flex flex-wrap gap-1">
                                  {combo.specifiers.map((sp) => {
                                    const active = (
                                      item.specifiers ?? []
                                    ).includes(sp);
                                    return (
                                      <button
                                        key={sp}
                                        type="button"
                                        onClick={() =>
                                          toggleSpecifier(index, sp)
                                        }
                                        className={`${chipClassBase} ${active ? chipActive : chipInactive}`}
                                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                      >
                                        {sp}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                            <div className="pt-1 border-t border-dashed border-[#cbd5e0]">
                              <p className="text-xs text-[#718096] mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                诊断名称预览：
                              </p>
                              <p className="text-sm text-[#1a202c]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                {combo.namePattern(
                                  item.episodeType,
                                  item.specifiers,
                                )}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {record.diagnoses.length === 0 && (
                <p className="text-xs text-[#a0aec0] text-center py-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  尚未添加诊断，请在上方搜索疾病
                </p>
              )}
            </div>
          </div>

          {/* 诊疗意见 */}
          <div className="mb-3">
            <p className="mb-1" style={labelStyle}>
              诊 疗 意 见：
            </p>
            <div className="pl-10 space-y-2">
              {/* 药物搜索 */}
              <div className="relative" ref={drugSearchRef}>
                <input
                  type="text"
                  value={drugQuery}
                  onChange={(e) => {
                    setDrugQuery(e.target.value);
                    setShowDrugDropdown(true);
                  }}
                  onFocus={() => setShowDrugDropdown(true)}
                  placeholder="搜索药物名称添加处方..."
                  className={inputClass}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
                {showDrugDropdown &&
                  drugResults.length > 0 &&
                  drugQuery && (
                    <div className="absolute top-full left-0 right-0 mt-0.5 bg-white border border-[#cbd5e0] rounded-[2px] shadow-sm z-20 max-h-64 overflow-y-auto">
                      {drugResults.map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => addPrescription(m.key)}
                          className="w-full px-2 py-1.5 text-left text-sm hover:bg-[#f7fafc] flex items-start gap-2 border-b border-[#e2e8f0] last:border-b-0"
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          <Plus className="w-3.5 h-3.5 text-[#2b6cb0] flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[#1a202c]">
                              {m.genericName}
                            </p>
                            <p className="text-xs text-[#718096]">
                              {m.englishName}
                              {m.categoryName && ` · ${m.categoryName}`}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
              </div>

              {/* 处方列表 */}
              {record.prescriptions.length > 0 && (
                <div className="space-y-1.5">
                  {record.prescriptions.map((p, index) => {
                    const med = medications[p.drugKey];
                    return (
                      <div
                        key={index}
                        className="p-2 border border-[#cbd5e0] rounded-[2px] bg-white"
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-xs text-[#2b6cb0]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                            {index + 1}.
                          </span>
                          <span className="text-sm text-[#1a202c] flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                            {med?.genericName || p.drugKey}
                          </span>
                          <button
                            type="button"
                            onClick={() => removePrescription(index)}
                            className="p-1 text-[#c53030] hover:bg-[#fed7d7] rounded-[2px]"
                            aria-label="删除"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                              用法用量
                            </label>
                            <input
                              type="text"
                              value={p.dosage}
                              onChange={(e) =>
                                updatePrescription(
                                  index,
                                  'dosage',
                                  e.target.value,
                                )
                              }
                              placeholder="如 5mg qd 早餐后"
                              className={inputClass}
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            />
                          </div>
                          <div>
                            <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                              疗程
                            </label>
                            <input
                              type="text"
                              value={p.duration}
                              onChange={(e) =>
                                updatePrescription(
                                  index,
                                  'duration',
                                  e.target.value,
                                )
                              }
                              placeholder="如 4周"
                              className={inputClass}
                              style={{ fontFamily: '"SimSun", "宋体", serif' }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 非药物治疗 */}
              <div>
                <label className="block text-xs text-[#4a5568] mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  非药物治疗/其他建议
                </label>
                <textarea
                  value={record.nonDrugTreatment}
                  onChange={(e) =>
                    updateField('nonDrugTreatment', e.target.value)
                  }
                  rows={2}
                  className={textareaClass}
                  placeholder="如心理治疗、休息建议、生活方式调整等..."
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>
            </div>
          </div>

          {/* 健康宣教 */}
          <div className="mb-3">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 pt-1" style={labelStyle}>
                健康宣教：
              </span>
              <textarea
                value={record.healthEducation}
                onChange={(e) => updateField('healthEducation', e.target.value)}
                rows={3}
                className={textareaClass + ' flex-1'}
                placeholder="用药注意事项、生活建议、复诊时间等..."
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>
        </div>
      </main>

      {/* 底部固定操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#cbd5e0] z-20">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-3 flex justify-end">
          <button
            onClick={handleGenerate}
            className="px-6 py-2 bg-[#2b6cb0] hover:bg-[#2c5282] text-white rounded-[2px] transition-colors flex items-center gap-2 text-sm"
            style={{ fontFamily: '"SimSun", "宋体", serif' }}
          >
            <Save className="w-4 h-4" />
            生成病历单
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClinicConsultPage;
