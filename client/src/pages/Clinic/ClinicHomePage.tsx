import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Stethoscope, ArrowRight, X, FileText, Search, Shield, UserPlus, Check, ChevronDown, Plus } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';
import {
  savePendingRegistration,
  type RegistrationForm,
} from '@client/src/data/clinic';
import {
  CLINIC_DEPARTMENTS as DEPARTMENTS,
  getClinicDepartmentName as getDepartmentName,
} from '@client/src/data/departments-extra';
import { addPatient } from '@client/src/store/patientStore';

const ClinicHomePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegistrationForm>({
    patientName: '',
    gender: '',
    age: '',
    phone: '',
    idCard: '',
    address: '',
    department: '',
    departments: [],
    chiefComplaint: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deptSearchQuery, setDeptSearchQuery] = useState('');
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [customDepartments, setCustomDepartments] = useState<{ key: string; name: string; isCustom: boolean }[]>([]);
  const deptDropdownRef = useRef<HTMLDivElement>(null);

  // 患者搜索状态（PatientSearchBar）
  const [pagePatient, setPagePatient] = useState<PatientInfo | null>(null);
  const [showManualAdd, setShowManualAdd] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.patientName.trim()) newErrors.patientName = '请填写姓名';
    if (!form.gender) newErrors.gender = '请选择性别';
    if (!form.age.trim()) newErrors.age = '请填写年龄';
    if (form.departments.length === 0) newErrors.departments = '请选择就诊科室';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

  // 新患者（未从 PatientSearchBar 选中）保存到患者库
    if (!pagePatient && form.patientName.trim()) {
      try {
        await addPatient({
          name: form.patientName.trim(),
          gender: (form.gender as string) || '男',
          age: String(Number(form.age) || 0),
          phone: form.phone,
          idCard: form.idCard,
          address: form.address,
          department: form.departments.length > 0
            ? getDepartmentName(form.departments[0])
            : '',
          patientType: 'outpatient',
        });
      } catch (err) {
        logger.error('保存新患者失败', err);
      }
    }

    savePendingRegistration(form);
    navigate('/clinic/consult');
  };

  const update = (field: keyof RegistrationForm, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePatientSelect = (patient: PatientInfo) => {
    setPagePatient(patient);
    const ageNum = patient.age ? patient.age.replace(' 岁', '').replace('岁', '') : '';
    setForm((prev) => ({
      ...prev,
      patientName: patient.name,
      gender: patient.gender === '男' || patient.gender === '女' ? patient.gender : prev.gender,
      age: ageNum,
      phone: patient.phone || prev.phone,
      idCard: patient.idCardNo || prev.idCard,
      department: patient.department || patient.clinicDept || prev.department,
      departments: (patient.department || patient.clinicDept) && prev.departments.length === 0
        ? [patient.department || patient.clinicDept || '']
        : prev.departments,
    }));
    clearError('patientName');
    clearError('gender');
    clearError('age');
    setShowManualAdd(false);
  };

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        deptDropdownRef.current &&
        !deptDropdownRef.current.contains(e.target as Node)
      ) {
        setDeptDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDepartment = (key: string) => {
    const current = form.departments;
    const index = current.indexOf(key);
    let next: string[];
    if (index >= 0) {
      next = current.filter((k) => k !== key);
    } else {
      next = [...current, key];
    }
    setForm((prev) => ({
      ...prev,
      departments: next,
      department: next.length > 0 ? next[0] : '',
    }));
    clearError('departments');
  };

  const removeDepartment = (key: string) => {
    const next = form.departments.filter((k) => k !== key);
    setForm((prev) => ({
      ...prev,
      departments: next,
      department: next.length > 0 ? next[0] : '',
    }));
  };

  const allDepartments = [...customDepartments, ...DEPARTMENTS];
  const isMaxSelected = false;

  const getDeptDisplayName = (key: string): string => {
    const custom = customDepartments.find((d) => d.key === key);
    if (custom) return custom.name;
    return getDepartmentName(key);
  };
  const addCustomDepartment = () => {
    const name = deptSearchQuery.trim();
    if (!name) return;
    const key = `custom-${name}`;
    if (customDepartments.some((d) => d.key === key)) {
      toggleDepartment(key);
      return;
    }
    const newDept = { key, name, isCustom: true };
    setCustomDepartments((prev) => [...prev, newDept]);
    toggleDepartment(key);
  };

  return (
    <>
      <div className="min-h-screen bg-[#f0f7ff]">
        {/* 顶部标题区 */}
        <div
          className="bg-[#2c5282] text-white"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          <div className="max-w-[720px] mx-auto px-4 md:px-6 py-6 md:py-8">
             <div className="flex items-start justify-between gap-4">
               <div className="flex items-center gap-3">
                 <Link
                   to="/hospital"
                   className="text-white/70 hover:text-white flex items-center gap-1 text-sm transition-colors mr-1"
                 >
                   ← 返回医院导航
                 </Link>
                 <div className="w-10 h-10 rounded-[2px] bg-white/15 flex items-center justify-center border border-white/20">
                   <Stethoscope className="w-5 h-5" />
                 </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-wide">
                  挂号系统
                </h1>
                <p className="text-xs text-white/70 mt-0.5">
                  Psychological Clinic Registration
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/clinic/my-records')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-[2px] text-sm transition-colors whitespace-nowrap"
                data-testid="my-records-link"
              >
                <FileText className="w-4 h-4" />
                我的病历
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[720px] mx-auto px-4 md:px-6 py-6 pb-12">
          <div className="bg-white border border-[#bee3f8] rounded-[2px] shadow-sm">
            <div
              className="px-5 md:px-6 py-3 bg-[#3182ce] text-white"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            >
              <h2 className="text-base font-bold">
                患者基本信息
              </h2>
              <p className="text-xs text-white/80 mt-0.5">
                请填写基本信息，完成后进入问诊
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-5 md:p-8 space-y-5">
              {/* 患者搜索（PatientSearchBar） */}
              <div>
                <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                  选择患者 <span className="text-[#c53030]">*</span>
                </label>
                <PatientSearchBar
                  patient={pagePatient}
                  onSelect={handlePatientSelect}
                  placeholder="点击搜索选择患者"
                />
                {errors.patientName && (
                  <p className="text-xs text-[#c53030] mt-1">
                    {errors.patientName}
                  </p>
                )}

                {/* 历史就诊提示 */}
                {pagePatient && (
                  <div className="mt-2 flex items-center gap-1.5 px-2 py-1.5 bg-[#f0fff4] border border-[#c6f6d5] rounded-[2px] text-xs text-[#276749]">
                    <Check className="w-3.5 h-3.5" />
                    <span>已匹配患者库 · {pagePatient.department || pagePatient.clinicDept || ''}</span>
                  </div>
                )}

                {/* 新增患者入口 */}
                <button
                  type="button"
                  onClick={() => setShowManualAdd((v) => !v)}
                  className="mt-2 text-xs text-[#3182ce] hover:text-[#2c5282] flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {showManualAdd ? '取消新建' : '未找到？新建患者档案'}
                </button>
              </div>

              {/* 性别 + 年龄 并排 */}
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                      性别 <span className="text-[#c53030]">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.gender}
                      onChange={(e) => update('gender', e.target.value)}
                      list="gender-options"
                      placeholder="请选择或输入性别"
                      className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded-[2px] focus:outline-none focus:border-[#3182ce] transition-colors"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                    <datalist id="gender-options">
                      <option value="男" />
                      <option value="女" />
                    </datalist>
                  {errors.gender && (
                    <p className="text-xs text-[#c53030] mt-1">{errors.gender}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                    年龄 <span className="text-[#c53030]">*</span>
                  </label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={(e) => update('age', e.target.value)}
                    placeholder="岁"
                    min={0}
                    max={150}
                    className={`w-full px-3 py-2 border rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] transition-colors ${
                       errors.age ? 'border-[#fc8181]' : 'border-[#cbd5e0]'
                     }`}
                     style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                  {errors.age && (
                    <p className="text-xs text-[#c53030] mt-1">{errors.age}</p>
                  )}
                </div>
              </div>

              {/* 联系电话 + 身份证号 并排 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                    联系电话{' '}
                    <span className="text-[#a0aec0] font-normal">（选填）</span>
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="请输入联系电话"
                    className="w-full px-3 py-2 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] transition-colors"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                    身份证号{' '}
                    <span className="text-[#a0aec0] font-normal">（选填）</span>
                  </label>
                  <input
                    type="text"
                    value={form.idCard}
                    onChange={(e) => update('idCard', e.target.value)}
                    placeholder="请输入身份证号"
                    className="w-full px-3 py-2 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] transition-colors"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>
              </div>

              {/* 地址 */}
              <div>
                <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                  地址 <span className="text-[#a0aec0] font-normal">（选填）</span>
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => update('address', e.target.value)}
                  placeholder="请输入地址"
                  className="w-full px-3 py-2 border border-[#cbd5e0] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] transition-colors"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
              </div>

              {/* 就诊科室 - 多选 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-[#2d3748]">
                    就诊科室 <span className="text-[#c53030]">*</span>
                  </label>
                  <span className="text-xs text-[#718096]">
                     已选 <span className="text-[#3182ce] font-medium">{form.departments.length}</span> 个
                     {form.departments.length > 1 && (
                       <span className="ml-2 px-1.5 py-0.5 bg-[#ebf8ff] text-[#3182ce] border border-[#bee3f8] rounded-[2px] text-[10px] font-medium">
                         多科会诊
                       </span>
                     )}
                  </span>
                </div>

                {/* 已选科室展示 */}
                {form.departments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3 p-2 bg-[#f7fafc] border border-[#bee3f8] rounded-[2px]">
                     {form.departments.map((key, idx) => (
                       <span
                         key={key}
                         className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-[2px] ${
                           idx === 0
                             ? 'bg-[#3182ce] text-white border border-[#3182ce]'
                             : 'bg-[#ebf8ff] text-[#3182ce] border border-[#bee3f8]'
                         }`}
                      >
                        {idx === 0 && (
                          <span className="text-[10px] opacity-80">主</span>
                        )}
                        <span>{getDeptDisplayName(key)}</span>
                        <button
                          type="button"
                          onClick={() => removeDepartment(key)}
                          className="ml-0.5 hover:opacity-70"
                          aria-label={`删除${getDeptDisplayName(key)}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* 科室下拉表格 */}
                <div className="relative" ref={deptDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDeptDropdownOpen((v) => !v)}
                    className="w-full px-3 py-2 text-left text-sm border border-[#bee3f8] rounded-[2px] bg-white hover:border-[#3182ce] focus:outline-none focus:border-[#3182ce] transition-colors flex items-center justify-between"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  >
                    <span className={form.departments.length > 0 ? 'text-[#2d3748]' : 'text-[#a0aec0]'}>
                      {form.departments.length > 0
                        ? `已选 ${form.departments.length} 个科室`
                        : '请选择就诊科室'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#a0aec0] transition-transform ${
                        deptDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {deptDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-[#bee3f8] rounded-[2px] shadow-lg overflow-hidden">
                      <div className="p-2 border-b border-[#e2e8f0]">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                          <input
                            type="text"
                            value={deptSearchQuery}
                            onChange={(e) => setDeptSearchQuery(e.target.value)}
                            placeholder="搜索科室"
                            className="w-full pl-8 pr-3 py-1.5 border border-[#e2e8f0] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] bg-[#f7fafc]"
                            style={{ fontFamily: '"SimSun", "宋体", serif' }}
                          />
                        </div>
                      </div>

                      <div className="max-h-96 overflow-y-auto">
                        {(() => {
                          const query = deptSearchQuery.trim();
                          const filtered = query
                            ? allDepartments.filter(
                                (d) =>
                                  d.name.includes(query) ||
                                  (d.key || '').toLowerCase().includes(query.toLowerCase()),
                              )
                            : allDepartments;
                          const canAddCustom = query && !allDepartments.some(
                            (d) => d.name === query,
                          );
                          return (
                            <>
                              {canAddCustom && (
                                <button
                                  type="button"
                                  onClick={addCustomDepartment}
                                  className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-[#3182ce] hover:bg-[#ebf8ff] border-b border-[#e2e8f0] transition-colors"
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>添加自定义科室「{query}」</span>
                                </button>
                              )}
                              {filtered.length === 0 && !canAddCustom ? (
                                <div
                                  className="text-center py-6 text-[#a0aec0] text-sm"
                                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                >
                                  未找到匹配的科室
                                </div>
                              ) : (
                                filtered.map((dept) => {
                                  const deptKey = dept.key;
                                  const isSelected = form.departments.includes(deptKey);
                                  const isPrimary = form.departments[0] === deptKey;
                                  const disabled = !isSelected && isMaxSelected;
                                  return (
                                    <button
                                      key={deptKey}
                                      type="button"
                                      onClick={() => toggleDepartment(deptKey)}
                                      disabled={disabled}
                                      className={`w-full px-3 py-2 text-sm text-left flex items-center justify-between transition-colors ${
                                        isSelected
                                          ? isPrimary
                                            ? 'bg-[#ebf8ff] text-[#3182ce] font-medium'
                                            : 'bg-[#f0fff4] text-[#38a169]'
                                          : disabled
                                            ? 'bg-[#f7fafc] text-[#cbd5e0] cursor-not-allowed'
                                            : 'text-[#2d3748] hover:bg-[#f7fafc]'
                                      }`}
                                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                                    >
                                      <span className="flex items-center gap-2">
                                        <span
                                          className={`w-4 h-4 border rounded-[2px] flex items-center justify-center ${
                                            isSelected
                                              ? 'bg-[#3182ce] border-[#3182ce] text-white'
                                              : 'border-[#cbd5e0]'
                                          }`}
                                        >
                                          {isSelected && <Check className="w-3 h-3" />}
                                        </span>
                                        {dept.name}
                                        {(dept as { isCustom?: boolean }).isCustom && (
                                          <span className="text-[10px] px-1 py-0.5 bg-[#fef3c7] text-[#92400e] rounded-[2px]">
                                            自定义
                                          </span>
                                        )}
                                      </span>
                                      {isPrimary && (
                                        <span className="text-[10px] px-1.5 py-0.5 bg-[#3182ce] text-white rounded-[2px]">
                                          主诊
                                        </span>
                                      )}
                                    </button>
                                  );
                                })
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
                {errors.departments && (
                  <p className="text-xs text-[#c53030] mt-1">
                    {errors.departments}
                  </p>
                )}
                <p className="text-xs text-[#a0aec0] mt-1">
                  点击科室选中，第一个选中的为主诊科室；如需取消点击已选科室上的 ×
                </p>
              </div>

              {/* 提交按钮 */}
              <button
                type="submit"
                 className="w-full py-2.5 bg-[#3182ce] hover:bg-[#2c5282] text-white font-medium rounded-[2px] transition-colors flex items-center justify-center gap-2"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                开始问诊
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

        </main>
      </div>
    </>
  );
};

export default ClinicHomePage;
