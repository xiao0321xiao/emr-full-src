import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  Plus,
  X,
  ChevronUp,
  ChevronDown,
  Save,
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
  getPendingRegistration,
  clearPendingRegistration,
  saveRecord,
  createEmptyRecord,
  type ClinicRecord,
 } from '@client/src/data/clinic';

const SectionBlock = ({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section className="mb-6">
    <h3
      className="text-base font-bold text-[#1a365d] mb-3 pb-1.5 border-b border-[#e2e8f0] flex items-center gap-2"
      style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
    >
      <span className="text-[#2b6cb0]">{number}</span>
      {title}
    </h3>
    <div>{children}</div>
  </section>
);

const textareaClass =
  'w-full px-3 py-2 border border-[#cbd5e0] rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#2b6cb0]/40 transition-colors';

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
    return Object.values(diseases)
      .filter((d: DiseaseInfo) => {
        if (record?.diagnoses.includes(d.key)) return false;
        if (d.name.toLowerCase().includes(q)) return true;
        if (d.englishName.toLowerCase().includes(q)) return true;
        if (d.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
        return false;
      })
      .slice(0, 10);
  }, [diagnosisQuery, record?.diagnoses]);

  const addDiagnosis = (diseaseKey: string) => {
    if (!record) return;
    setRecord({
      ...record,
      diagnoses: [...record.diagnoses, diseaseKey],
    });
    setDiagnosisQuery('');
    setShowDiagnosisDropdown(false);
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
          className="bg-white border border-[#e2e8f0] p-5 md:p-8"
          style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
        >
          {/* 主诉 */}
          <SectionBlock number="一、" title="主诉">
            <textarea
              value={record.chiefComplaint}
              onChange={(e) => updateField('chiefComplaint', e.target.value)}
              rows={2}
              className={textareaClass}
              placeholder="请填写主诉，如：情绪低落3个月，加重1周"
            />
          </SectionBlock>

          {/* 现病史 */}
          <SectionBlock number="二、" title="现病史">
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
            />
          </SectionBlock>

          {/* 既往史 */}
          <SectionBlock number="三、" title="既往史">
            <textarea
              value={record.pastHistory}
              onChange={(e) => updateField('pastHistory', e.target.value)}
              rows={3}
              className={textareaClass}
              placeholder="既往疾病史、手术外伤史、过敏史、预防接种史..."
            />
          </SectionBlock>

          {/* 个人史 */}
          <SectionBlock number="四、" title="个人史">
            <textarea
              value={record.personalHistory}
              onChange={(e) => updateField('personalHistory', e.target.value)}
              rows={3}
              className={textareaClass}
              placeholder="生活习惯、烟酒嗜好、月经史（女）、婚姻生育史、学习/工作情况..."
            />
          </SectionBlock>

          {/* 家族史 */}
          <SectionBlock number="五、" title="家族史">
            <textarea
              value={record.familyHistory}
              onChange={(e) => updateField('familyHistory', e.target.value)}
              rows={2}
              className={textareaClass}
              placeholder="家族中有无精神疾病史、遗传病史、近亲婚配史..."
            />
          </SectionBlock>

          {/* 体格检查 */}
          <SectionBlock number="六、" title="体格检查">
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#4a5568] mb-1.5 font-medium">
                  一般状况
                </label>
                <textarea
                  value={record.physicalExam.general}
                  onChange={(e) =>
                    updatePhysicalExam('general', e.target.value)
                  }
                  rows={2}
                  className={textareaClass}
                  placeholder="体温、脉搏、呼吸、血压、神志..."
                />
              </div>

              <div className="border-t border-[#e2e8f0] pt-4">
                <p className="text-sm font-medium text-[#4a5568] mb-3">
                  神经精神检查
                </p>
                <div className="space-y-3">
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
                    <div key={item.field} className="flex items-start gap-3">
                      <label className="text-sm text-[#718096] w-20 flex-shrink-0 pt-1">
                        {item.label}：
                      </label>
                      <div className="flex flex-wrap gap-1.5 flex-1">
                        {item.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              toggleNeuroPsychOption(item.field, opt)
                            }
                            className={`px-2.5 py-1 text-xs border rounded transition-colors ${
                              record.physicalExam[item.field].includes(opt)
                                ? 'bg-[#2b6cb0] text-white border-[#2b6cb0]'
                                : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:border-[#2b6cb0]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex items-start gap-3">
                    <label className="text-sm text-[#718096] w-20 flex-shrink-0 pt-1">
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
                    />
                  </div>
                </div>
              </div>
            </div>
          </SectionBlock>

          {/* 辅助检查 */}
          <SectionBlock number="七、" title="辅助检查">
            <textarea
              value={record.auxiliaryExam}
              onChange={(e) => updateField('auxiliaryExam', e.target.value)}
              rows={3}
              className={textareaClass}
              placeholder="血常规、生化、脑电图、头颅CT/MRI、心理测评等..."
            />
          </SectionBlock>

          {/* 初步诊断 */}
          <SectionBlock number="八、" title="初步诊断">
            <div className="space-y-3">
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
                  className={textareaClass}
                />
                {showDiagnosisDropdown &&
                  diseaseResults.length > 0 &&
                  diagnosisQuery && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#e2e8f0] rounded-md shadow-lg z-20 max-h-64 overflow-y-auto">
                      {diseaseResults.map((d) => (
                        <button
                          key={d.key}
                          type="button"
                          onClick={() => addDiagnosis(d.key)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-[#f7fafc] flex items-start gap-2 border-b border-[#f1f5f9] last:border-b-0"
                        >
                          <Plus className="w-4 h-4 text-[#2b6cb0] flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[#1a202c] font-medium">
                              {d.name}
                            </p>
                            <p className="text-xs text-[#718096]">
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
                <div className="space-y-2">
                  {record.diagnoses.map((key, index) => {
                    const d = diseases[key];
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-2 px-3 py-2 bg-[#f7fafc] border border-[#e2e8f0] rounded-md"
                      >
                        <span className="text-xs text-[#2b6cb0] font-medium w-8">
                          {index === 0 ? '主诊断' : `${index + 1}.`}
                        </span>
                        <span className="text-sm text-[#1a202c] flex-1">
                          {d?.name || key}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => moveDiagnosis(index, 'up')}
                            disabled={index === 0}
                            className="p-1 text-[#718096] hover:text-[#2b6cb0] disabled:opacity-30 disabled:cursor-not-allowed"
                            aria-label="上移"
                          >
                            <ChevronUp className="w-4 h-4" />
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
                            <ChevronDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeDiagnosis(index)}
                            className="p-1 text-[#c53030] hover:bg-[#fed7d7] rounded"
                            aria-label="删除"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {record.diagnoses.length === 0 && (
                <p className="text-xs text-[#a0aec0] text-center py-2">
                  尚未添加诊断，请在上方搜索疾病
                </p>
              )}
            </div>
          </SectionBlock>

          {/* 处理意见/处方 */}
          <SectionBlock number="九、" title="处理意见 / 处方">
            <div className="space-y-4">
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
                  className={textareaClass}
                />
                {showDrugDropdown &&
                  drugResults.length > 0 &&
                  drugQuery && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#e2e8f0] rounded-md shadow-lg z-20 max-h-64 overflow-y-auto">
                      {drugResults.map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => addPrescription(m.key)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-[#f7fafc] flex items-start gap-2 border-b border-[#f1f5f9] last:border-b-0"
                        >
                          <Plus className="w-4 h-4 text-[#2b6cb0] flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[#1a202c] font-medium">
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
                    return (
                      <div
                        key={index}
                        className="p-3 bg-[#f7fafc] border border-[#e2e8f0] rounded-md"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs text-[#2b6cb0] font-medium">
                            {index + 1}.
                          </span>
                          <span className="text-sm font-medium text-[#1a202c] flex-1">
                            {med?.genericName || p.drugKey}
                          </span>
                          <button
                            type="button"
                            onClick={() => removePrescription(index)}
                            className="p-1 text-[#c53030] hover:bg-[#fed7d7] rounded"
                            aria-label="删除"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-[#718096] block mb-1">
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
                              className="w-full px-2 py-1.5 text-sm border border-[#cbd5e0] rounded focus:outline-none focus:ring-1 focus:ring-[#2b6cb0]/40"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-[#718096] block mb-1">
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
                              className="w-full px-2 py-1.5 text-sm border border-[#cbd5e0] rounded focus:outline-none focus:ring-1 focus:ring-[#2b6cb0]/40"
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
                <label className="block text-sm text-[#4a5568] mb-1.5 font-medium">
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
                />
              </div>
            </div>
          </SectionBlock>

          {/* 健康宣教 */}
          <SectionBlock number="十、" title="健康宣教与复诊建议">
            <textarea
              value={record.healthEducation}
              onChange={(e) => updateField('healthEducation', e.target.value)}
              rows={3}
              className={textareaClass}
              placeholder="用药注意事项、生活建议、复诊时间等..."
            />
          </SectionBlock>
        </div>
      </main>

      {/* 底部固定操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#e2e8f0] shadow-lg z-20">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-3 flex justify-end">
          <button
            onClick={handleGenerate}
            className="px-6 py-2.5 bg-[#2b6cb0] hover:bg-[#2c5282] text-white font-medium rounded-md transition-colors flex items-center gap-2 text-sm"
            style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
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
