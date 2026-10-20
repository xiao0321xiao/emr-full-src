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
  ChevronRight,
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
  formatPrescriptionDisplay,
  type ClinicRecord,
  type DiagnosisItem,
  type PrescriptionItem,
  type AuxExamChecked,
} from '@client/src/data/clinic';
import {
  DIAGNOSIS_CATEGORIES,
  type DiagnosisCombo,
} from '@client/src/data/diagnosis-combo';
import {
  AUXILIARY_EXAM_CATEGORIES,
  type AuxExamItem,
} from '@client/src/data/auxiliary-exam';
import {
  MEDICATION_FORM_LABELS,
  FREQUENCY_OPTIONS,
  TIME_OPTIONS,
  ROUTE_OPTIONS,
  getMedicationForms,
  getMedicationSpecs,
  getDefaultForm,
  getDefaultSpecLabel,
  getDefaultManufacturer,
} from '@client/src/data/prescription-meta';

const labelStyle: React.CSSProperties = {
  fontFamily: '"SimSun", "宋体", serif',
  color: '#1a202c',
};

const textareaClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm resize-none focus:outline-none focus:border-[#2b6cb0] bg-white';

const inputClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#2b6cb0] bg-white';

const selectClass =
  'w-full px-2 py-1.5 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#2b6cb0] bg-white appearance-none cursor-pointer';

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
  const [showCategoryBrowse, setShowCategoryBrowse] = useState(false);
  const [expandedCategoryKey, setExpandedCategoryKey] = useState<string | null>(null);

  // 诊断组合弹层
  const [comboModalOpen, setComboModalOpen] = useState(false);
  const [comboDraft, setComboDraft] = useState<DiagnosisItem | null>(null);
  const [comboEditIndex, setComboEditIndex] = useState<number | null>(null);

  // 辅助检查
  const [auxExamChecked, setAuxExamChecked] = useState<AuxExamChecked>({});
  const [auxExamOther, setAuxExamOther] = useState('');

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

  // 搜索疾病（基于 DIAGNOSIS_COMBO_OPTIONS）
  const diseaseResults = useMemo(() => {
    if (!diagnosisQuery.trim()) return [];
    const q = diagnosisQuery.toLowerCase();
    const selectedKeys = new Set(
      record?.diagnoses.map((di: DiagnosisItem) => di.diseaseKey) ?? [],
    );
    const results: { key: string; baseName: string; icd10?: string; combo: DiagnosisCombo }[] = [];
    for (const [key, combo] of Object.entries(DIAGNOSIS_COMBO_OPTIONS)) {
      if (selectedKeys.has(key)) continue;
      const nameMatch = combo.baseName.toLowerCase().includes(q);
      const icd10Match = combo.icd10?.toLowerCase().includes(q) ?? false;
      const icd11Match = combo.icd11?.toLowerCase().includes(q) ?? false;
      const aliasMatch =
        combo.aliases?.some((a: string) => a.toLowerCase().includes(q)) ??
        false;
      const subtypeMatch =
        combo.subtypes?.some((s: string) => s.toLowerCase().includes(q)) ??
        false;
      const episodeMatch =
        combo.episodeTypes?.some((e: string) => e.toLowerCase().includes(q)) ??
        false;
      const severityMatch =
        combo.severity?.some((s: string) => s.toLowerCase().includes(q)) ??
        false;
      const specifierMatch =
        combo.specifiers?.some((s: string) => s.toLowerCase().includes(q)) ??
        false;
      const courseMatch =
        combo.courses?.some((c: string) => c.toLowerCase().includes(q)) ??
        false;
      if (
        nameMatch ||
        icd10Match ||
        icd11Match ||
        aliasMatch ||
        subtypeMatch ||
        episodeMatch ||
        severityMatch ||
        specifierMatch ||
        courseMatch
      ) {
        results.push({ key, baseName: combo.baseName, icd10: combo.icd10, combo });
      }
    }
    return results.slice(0, 10);
  }, [diagnosisQuery, record?.diagnoses]);

  const hasComboOptions = (combo: DiagnosisCombo | undefined): boolean => {
    if (!combo) return false;
    return (
      (combo.episodeTypes?.length ?? 0) > 0 ||
      (combo.severity?.length ?? 0) > 0 ||
      (combo.subtypes?.length ?? 0) > 0 ||
      (combo.courses?.length ?? 0) > 0 ||
      (combo.specifiers?.length ?? 0) > 0
    );
  };

  const openComboModal = (diseaseKey: string, existingItem?: DiagnosisItem, editIndex?: number) => {
    const combo = DIAGNOSIS_COMBO_OPTIONS[diseaseKey];
    const draft: DiagnosisItem = existingItem
      ? { ...existingItem }
      : { diseaseKey };
    if (combo && !existingItem) {
      if (combo.episodeTypes?.length) {
        draft.episodeType = combo.episodeTypes[0];
      }
      if (combo.severity?.length) {
        draft.severity = combo.severity[0];
      }
      if (combo.subtypes?.length) {
        draft.subtype = combo.subtypes[0];
      }
      if (combo.courses?.length) {
        draft.course = combo.courses[0];
      }
      if (combo.specifiers?.length) {
        draft.specifiers = [];
      }
    }
    setComboDraft(draft);
    setComboEditIndex(editIndex ?? null);
    setComboModalOpen(true);
  };

  const addDiagnosis = (diseaseKey: string) => {
    const combo = DIAGNOSIS_COMBO_OPTIONS[diseaseKey];
    if (hasComboOptions(combo)) {
      openComboModal(diseaseKey);
    } else {
      if (!record) return;
      const item: DiagnosisItem = { diseaseKey };
      setRecord({
        ...record,
        diagnoses: [...record.diagnoses, item],
      });
    }
    setDiagnosisQuery('');
    setShowDiagnosisDropdown(false);
  };

  const confirmCombo = () => {
    if (!record || !comboDraft) return;
    if (comboEditIndex !== null) {
      const newDiagnoses = [...record.diagnoses];
      newDiagnoses[comboEditIndex] = comboDraft;
      setRecord({ ...record, diagnoses: newDiagnoses });
    } else {
      setRecord({
        ...record,
        diagnoses: [...record.diagnoses, comboDraft],
      });
    }
    setComboModalOpen(false);
    setComboDraft(null);
    setComboEditIndex(null);
  };

  const cancelCombo = () => {
    setComboModalOpen(false);
    setComboDraft(null);
    setComboEditIndex(null);
  };

  const toggleDraftSpecifier = (spec: string) => {
    if (!comboDraft) return;
    const current = comboDraft.specifiers ?? [];
    const next = current.includes(spec)
      ? current.filter((s) => s !== spec)
      : [...current, spec];
    setComboDraft({ ...comboDraft, specifiers: next });
  };

  const removeDiagnosis = (index: number) => {
    if (!record) return;
    const newDiagnoses = [...record.diagnoses];
    newDiagnoses.splice(index, 1);
    setRecord({ ...record, diagnoses: newDiagnoses });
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
  };

  const editDiagnosis = (index: number) => {
    if (!record) return;
    const item = record.diagnoses[index];
    openComboModal(item.diseaseKey, item, index);
  };

  // 辅助检查
  const toggleAuxExamItem = (itemKey: string) => {
    setAuxExamChecked((prev) => {
      const existing = prev[itemKey];
      const next = { ...prev };
      if (existing?.checked) {
        next[itemKey] = { checked: false, result: existing.result };
      } else {
        next[itemKey] = { checked: true, result: existing?.result ?? '' };
      }
      syncAuxExamToRecord(next, auxExamOther);
      return next;
    });
  };

  const updateAuxExamResult = (itemKey: string, result: string) => {
    setAuxExamChecked((prev) => {
      const next = { ...prev };
      const existing = prev[itemKey];
      next[itemKey] = {
        checked: existing?.checked ?? false,
        result,
      };
      syncAuxExamToRecord(next, auxExamOther);
      return next;
    });
  };

  const updateAuxExamOther = (value: string) => {
    setAuxExamOther(value);
    syncAuxExamToRecord(auxExamChecked, value);
  };

  const syncAuxExamToRecord = (checked: AuxExamChecked, other: string) => {
    const parts: string[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        const state = checked[item.key];
        if (state?.checked) {
          const result = state.result.trim() || item.defaultResult || '未填写';
          parts.push(`${item.name}：${result}`);
        }
      }
    }
    if (other.trim()) {
      parts.push(`其他：${other.trim()}`);
    }
    updateField('auxiliaryExam', parts.join('；'));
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
    const defaultForm = getDefaultForm(drugKey);
    const defaultSpecLabel = getDefaultSpecLabel(drugKey);
    const defaultManufacturer = getDefaultManufacturer(drugKey);
    const specs = getMedicationSpecs(drugKey, defaultForm);
    const defaultStrength = specs[0]?.strength || '';
    const item: PrescriptionItem = {
      drugKey,
      form: defaultForm,
      specLabel: defaultSpecLabel,
      manufacturer: defaultManufacturer,
      dosageAmount: defaultStrength,
      frequency: FREQUENCY_OPTIONS[0],
      timing: '',
      route: ROUTE_OPTIONS[0],
      durationDays: '',
      quantity: '1',
      dosage: '',
      duration: '',
    };
    recomputePrescriptionLegacy(item);
    setRecord({
      ...record,
      prescriptions: [...record.prescriptions, item],
    });
    setDrugQuery('');
    setShowDrugDropdown(false);
  };

  const recomputePrescriptionLegacy = (item: PrescriptionItem): void => {
    const parts: string[] = [];
    if (item.dosageAmount) parts.push(item.dosageAmount);
    if (item.frequency) parts.push(item.frequency);
    if (item.timing) parts.push(item.timing);
    if (item.route) parts.push(item.route);
    item.dosage = parts.join(' ').trim();
    item.duration = item.durationDays ? `${item.durationDays}天` : '';
  };

  const removePrescription = (index: number) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    newPrescriptions.splice(index, 1);
    setRecord({ ...record, prescriptions: newPrescriptions });
  };

  const updatePrescriptionField = (
    index: number,
    field: keyof PrescriptionItem,
    value: string,
  ) => {
    if (!record) return;
    const newPrescriptions = [...record.prescriptions];
    const item = { ...newPrescriptions[index], [field]: value } as PrescriptionItem;

    if (field === 'form') {
      const specs = getMedicationSpecs(item.drugKey, value);
      if (specs.length > 0) {
        item.specLabel = specs[0].label;
        item.manufacturer = specs[0].manufacturers[0] || '';
        item.dosageAmount = specs[0].strength;
      } else {
        item.specLabel = '';
        item.manufacturer = '';
      }
    }

    if (field === 'specLabel') {
      const forms = getMedicationForms(item.drugKey);
      for (const form of forms) {
        const specs = getMedicationSpecs(item.drugKey, form);
        const found = specs.find((s) => s.label === value);
        if (found) {
          item.manufacturer = found.manufacturers[0] || '';
          item.dosageAmount = found.strength;
          break;
        }
      }
    }

    recomputePrescriptionLegacy(item);
    newPrescriptions[index] = item;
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

  const currentCombo = comboDraft
    ? DIAGNOSIS_COMBO_OPTIONS[comboDraft.diseaseKey]
    : null;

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
            <p className="mb-1" style={labelStyle}>
              辅 助 检 查：
            </p>
            <div className="pl-10 space-y-2">
              <p className="text-xs text-[#718096]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                勾选已做检查并填写结果
              </p>
              {AUXILIARY_EXAM_CATEGORIES.map((cat) => (
                <div key={cat.key} className="border border-[#e2e8f0] rounded-[2px] overflow-hidden">
                  <div className="px-2 py-1 bg-[#f7fafc] border-b border-[#e2e8f0]">
                    <span className="text-xs font-medium text-[#2b6cb0]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                      {cat.name}
                    </span>
                  </div>
                  <div className="divide-y divide-[#edf2f7]">
                    {cat.items.map((item: AuxExamItem) => {
                      const state = auxExamChecked[item.key];
                      const checked = state?.checked ?? false;
                      const result = state?.result ?? '';
                      return (
                        <div
                          key={item.key}
                          className="flex items-center gap-2 px-2 py-1.5"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAuxExamItem(item.key)}
                            className="w-3.5 h-3.5 accent-[#2b6cb0] flex-shrink-0 cursor-pointer"
                          />
                          <span
                            className={`text-xs flex-shrink-0 w-36 truncate ${checked ? 'text-[#1a202c]' : 'text-[#a0aec0]'}`}
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {item.name}
                          </span>
                          <input
                            type="text"
                            value={result}
                            onChange={(e) =>
                              updateAuxExamResult(item.key, e.target.value)
                            }
                            disabled={!checked}
                            placeholder={item.defaultResult || ''}
                            className={`flex-1 px-2 py-1 text-xs border rounded-[2px] focus:outline-none bg-white ${
                              checked
                                ? 'border-[#cbd5e0] focus:border-[#2b6cb0] text-[#1a202c]'
                                : 'border-[#e2e8f0] bg-[#f7fafc] text-[#cbd5e0] cursor-not-allowed'
                            }`}
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div>
                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  其他：
                </label>
                <textarea
                  value={auxExamOther}
                  onChange={(e) => updateAuxExamOther(e.target.value)}
                  rows={2}
                  className={textareaClass}
                  placeholder="其他辅助检查结果..."
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>
            </div>
          </div>

          {/* 诊断 */}
          <div className="mb-3">
            <p className="mb-1" style={labelStyle}>
              诊&#12288;&#12288;断：
            </p>
            <div className="pl-10 space-y-2">
              {/* 搜索框 + 分类浏览 */}
              <div className="relative" ref={diagnosisSearchRef}>
                <input
                  type="text"
                  value={diagnosisQuery}
                  onChange={(e) => {
                    setDiagnosisQuery(e.target.value);
                    setShowDiagnosisDropdown(true);
                  }}
                  onFocus={() => setShowDiagnosisDropdown(true)}
                  placeholder="搜索疾病名称、ICD编码、别名添加诊断..."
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
                          className="w-full px-2 py-1.5 text-left text-sm hover:bg-[#f7fafc] flex items-center gap-2 border-b border-[#e2e8f0] last:border-b-0"
                          style={{ fontFamily: '"SimSun", "宋体", serif' }}
                        >
                          <Plus className="w-3.5 h-3.5 text-[#2b6cb0] flex-shrink-0" />
                          <span className="flex-1 text-[#1a202c] truncate">
                            {d.baseName}
                          </span>
                          {d.icd10 && (
                            <span className="text-xs text-[#a0aec0] flex-shrink-0">
                              {d.icd10}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
              </div>

              {/* 按分类浏览 */}
              <div className="border border-[#e2e8f0] rounded-[2px] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowCategoryBrowse(!showCategoryBrowse)}
                  className="w-full px-2 py-1.5 flex items-center gap-2 bg-[#f7fafc] hover:bg-[#edf2f7] transition-colors text-left"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-[#2b6cb0] flex-shrink-0 transition-transform ${showCategoryBrowse ? 'rotate-90' : ''}`}
                  />
                  <span className="text-xs text-[#2b6cb0]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    按分类浏览（共{DIAGNOSIS_CATEGORIES.length}大类）
                  </span>
                </button>
                {showCategoryBrowse && (
                  <div className="max-h-80 overflow-y-auto">
                    {DIAGNOSIS_CATEGORIES.map((cat) => {
                      const isExpanded = expandedCategoryKey === cat.key;
                      return (
                        <div key={cat.key} className="border-t border-[#edf2f7] first:border-t-0">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCategoryKey(isExpanded ? null : cat.key)
                            }
                            className="w-full px-2 py-1.5 flex items-center gap-2 hover:bg-[#f7fafc] text-left"
                          >
                            <ChevronRight
                              className={`w-3 h-3 text-[#718096] flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                            />
                            <span className="text-xs text-[#4a5568] flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                              {cat.name}
                              <span className="text-[#a0aec0] ml-1">
                                ({cat.diseaseKeys.length})
                              </span>
                            </span>
                          </button>
                          {isExpanded && (
                            <div className="px-2 pb-1.5 flex flex-wrap gap-1">
                              {cat.diseaseKeys.map((dk) => {
                                const combo = DIAGNOSIS_COMBO_OPTIONS[dk];
                                const selected = record.diagnoses.some(
                                  (di) => di.diseaseKey === dk,
                                );
                                if (!combo) return null;
                                return (
                                  <button
                                    key={dk}
                                    type="button"
                                    onClick={() => {
                                      if (!selected) addDiagnosis(dk);
                                    }}
                                    disabled={selected}
                                    className={`px-1.5 py-0.5 text-xs border rounded-[2px] transition-colors flex items-center gap-1 ${
                                      selected
                                        ? 'bg-[#edf2f7] text-[#a0aec0] border-[#e2e8f0] cursor-not-allowed'
                                        : 'bg-white text-[#1a202c] border-[#cbd5e0] hover:border-[#2b6cb0] hover:text-[#2b6cb0]'
                                    }`}
                                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                  >
                                    <span>{combo.baseName}</span>
                                    {combo.icd10 && (
                                      <span className="text-[#a0aec0]">
                                        {combo.icd10}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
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
                            {combo && hasComboOptions(combo) && (
                              <button
                                type="button"
                                onClick={() => editDiagnosis(index)}
                                className="p-1 rounded-[2px] transition-colors text-[#718096] hover:text-[#2b6cb0] hover:bg-[#ebf8ff]"
                                aria-label="编辑诊断"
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
                      </div>
                    );
                  })}
                </div>
              )}

              {record.diagnoses.length === 0 && (
                <p className="text-xs text-[#a0aec0] text-center py-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  尚未添加诊断，请搜索或按分类浏览选择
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
                <div className="space-y-2">
                  {record.prescriptions.map((p, index) => {
                    const med = medications[p.drugKey];
                    const forms = getMedicationForms(p.drugKey);
                    const specs = p.form
                      ? getMedicationSpecs(p.drugKey, p.form)
                      : [];
                    const currentSpec = specs.find(
                      (s) => s.label === p.specLabel,
                    );
                    const manufacturers = currentSpec?.manufacturers ?? [];
                    const hasNewFields = p.form !== undefined;
                    const display = formatPrescriptionDisplay(p, med);

                    return (
                      <div
                        key={index}
                        className="p-2 border border-[#cbd5e0] rounded-[2px] bg-white space-y-2"
                      >
                        <div className="flex items-center gap-2">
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

                        {hasNewFields ? (
                          <>
                            {/* 剂型/规格/厂家 */}
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  剂型
                                </label>
                                <select
                                  value={p.form || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'form',
                                      e.target.value,
                                    )
                                  }
                                  className={selectClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                >
                                  {forms.map((f) => (
                                    <option key={f} value={f}>
                                      {MEDICATION_FORM_LABELS[f] || f}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  规格
                                </label>
                                <select
                                  value={p.specLabel || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'specLabel',
                                      e.target.value,
                                    )
                                  }
                                  className={selectClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                >
                                  {specs.map((s) => (
                                    <option key={s.label} value={s.label}>
                                      {s.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  厂家
                                </label>
                                <select
                                  value={p.manufacturer || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'manufacturer',
                                      e.target.value,
                                    )
                                  }
                                  className={selectClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                >
                                  {manufacturers.map((m) => (
                                    <option key={m} value={m}>
                                      {m}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* 剂量/频次/时间/途径 */}
                            <div className="grid grid-cols-4 gap-2">
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  每次剂量
                                </label>
                                <input
                                  type="text"
                                  value={p.dosageAmount || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'dosageAmount',
                                      e.target.value,
                                    )
                                  }
                                  placeholder="如 50mg"
                                  className={inputClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '12px' }}
                                />
                              </div>
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  频次
                                </label>
                                <select
                                  value={p.frequency || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'frequency',
                                      e.target.value,
                                    )
                                  }
                                  className={selectClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '12px' }}
                                >
                                  {FREQUENCY_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  时间
                                </label>
                                <select
                                  value={p.timing || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'timing',
                                      e.target.value,
                                    )
                                  }
                                  className={selectClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '12px' }}
                                >
                                  <option value="">不限</option>
                                  {TIME_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  途径
                                </label>
                                <select
                                  value={p.route || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'route',
                                      e.target.value,
                                    )
                                  }
                                  className={selectClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif', fontSize: '12px' }}
                                >
                                  {ROUTE_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* 疗程/盒数 */}
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  疗程（天）
                                </label>
                                <input
                                  type="text"
                                  value={p.durationDays || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'durationDays',
                                      e.target.value,
                                    )
                                  }
                                  placeholder="如 28"
                                  className={inputClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                />
                              </div>
                              <div>
                                <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                  盒数
                                </label>
                                <input
                                  type="text"
                                  value={p.quantity || ''}
                                  onChange={(e) =>
                                    updatePrescriptionField(
                                      index,
                                      'quantity',
                                      e.target.value,
                                    )
                                  }
                                  placeholder="如 2"
                                  className={inputClass}
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                />
                              </div>
                            </div>

                            {/* 处方预览 */}
                            <div className="pt-1 border-t border-dashed border-[#e2e8f0]">
                              <p className="text-xs text-[#718096] mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                处方预览：
                              </p>
                              <p className="text-xs text-[#1a202c]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                {display.nameLine}
                              </p>
                              <p className="text-xs text-[#4a5568]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                {display.usageLine}
                              </p>
                            </div>
                          </>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-xs text-[#4a5568] block mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                                用法用量
                              </label>
                              <input
                                type="text"
                                value={p.dosage}
                                onChange={(e) =>
                                  updatePrescriptionField(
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
                                  updatePrescriptionField(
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
                        )}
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

      {/* 诊断组合弹层 */}
      {comboModalOpen && comboDraft && currentCombo && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white border border-[#cbd5e0] rounded-[2px] shadow-lg w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="px-3 py-2 border-b border-[#cbd5e0] flex items-center gap-2 bg-[#f7fafc]">
              <span className="text-sm font-medium text-[#1a202c] flex-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                {currentCombo.baseName}
              </span>
              {currentCombo.icd10 && (
                <span className="text-xs text-[#a0aec0]">
                  ICD-10: {currentCombo.icd10}
                </span>
              )}
              <button
                type="button"
                onClick={cancelCombo}
                className="p-0.5 text-[#718096] hover:text-[#c53030]"
                aria-label="关闭"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-3">
              {currentCombo.episodeTypes && currentCombo.episodeTypes.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    发作类型
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {currentCombo.episodeTypes.map((ep) => (
                      <button
                        key={ep}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, episodeType: ep })
                        }
                        className={`${chipClassBase} ${comboDraft.episodeType === ep ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {ep}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {currentCombo.severity && currentCombo.severity.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    严重程度
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {currentCombo.severity.map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, severity: sev })
                        }
                        className={`${chipClassBase} ${comboDraft.severity === sev ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {currentCombo.subtypes && currentCombo.subtypes.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    亚型
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {currentCombo.subtypes.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, subtype: st })
                        }
                        className={`${chipClassBase} ${comboDraft.subtype === st ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {currentCombo.courses && currentCombo.courses.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    病程
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {currentCombo.courses.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() =>
                          setComboDraft({ ...comboDraft, course: c })
                        }
                        className={`${chipClassBase} ${comboDraft.course === c ? chipActive : chipInactive}`}
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {currentCombo.specifiers && currentCombo.specifiers.length > 0 && (
                <div>
                  <label className="block text-xs text-[#4a5568] mb-1" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                    附加标注（可多选）
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {currentCombo.specifiers.map((sp) => {
                      const active = (
                        comboDraft.specifiers ?? []
                      ).includes(sp);
                      return (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => toggleDraftSpecifier(sp)}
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
              <div className="pt-2 border-t border-dashed border-[#cbd5e0]">
                <p className="text-xs text-[#718096] mb-0.5" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  诊断名称预览：
                </p>
                <p className="text-sm text-[#1a202c]" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                  {getDiagnosisDisplay(comboDraft, currentCombo.baseName)}
                </p>
              </div>
            </div>
            <div className="px-3 py-2 border-t border-[#cbd5e0] flex justify-end gap-2 bg-[#fafbfc]">
              <button
                type="button"
                onClick={cancelCombo}
                className="px-3 py-1 text-xs border border-[#cbd5e0] rounded-[2px] text-[#4a5568] hover:bg-white"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmCombo}
                className="px-3 py-1 text-xs bg-[#2b6cb0] text-white rounded-[2px] hover:bg-[#2c5282]"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}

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
