import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Stethoscope, ArrowRight, X, FileText, Search, Shield } from 'lucide-react';
import {
  DEPARTMENTS,
  savePendingRegistration,
  getDepartmentName,
  type RegistrationForm,
} from '@client/src/data/clinic';

const ClinicHomePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegistrationForm>({
    patientName: '',
    gender: '',
    age: '',
    phone: '',
    department: '',
    departments: [],
    chiefComplaint: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deptSearchQuery, setDeptSearchQuery] = useState('');

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.patientName.trim()) newErrors.patientName = '请填写姓名';
    if (!form.gender) newErrors.gender = '请选择性别';
    if (!form.age.trim()) newErrors.age = '请填写年龄';
    if (form.departments.length === 0) newErrors.departments = '请选择就诊科室';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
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

  const isMaxSelected = false;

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
                  心理门诊挂号系统
                </h1>
                <p className="text-xs text-white/70 mt-0.5">
                  Psychological Clinic Registration
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-[2px] text-sm transition-colors whitespace-nowrap"
                aria-label="管理员后台"
                title="管理员后台"
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">管理员后台</span>
              </Link>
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
              {/* 姓名 */}
              <div>
                <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                  姓名 <span className="text-[#c53030]">*</span>
                </label>
                <input
                  type="text"
                  value={form.patientName}
                  onChange={(e) => update('patientName', e.target.value)}
                  placeholder="请输入姓名"
                  className={`w-full px-3 py-2 border rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] transition-colors ${
                    errors.patientName
                      ? 'border-[#fc8181]'
                      : 'border-[#cbd5e0]'
                  }`}
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                />
                {errors.patientName && (
                  <p className="text-xs text-[#c53030] mt-1">
                    {errors.patientName}
                  </p>
                )}
              </div>

              {/* 性别 + 年龄 并排 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                    性别 <span className="text-[#c53030]">*</span>
                  </label>
                  <div className="flex gap-2">
                    {['男', '女'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => update('gender', g)}
                         className={`flex-1 py-2 text-sm border rounded-[2px] transition-colors ${
                           form.gender === g
                             ? 'bg-[#3182ce] text-white border-[#3182ce]'
                             : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:border-[#3182ce] hover:text-[#3182ce]'
                         }`}
                         style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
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

              {/* 联系电话 */}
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
                        <span>{getDepartmentName(key)}</span>
                        <button
                          type="button"
                          onClick={() => removeDepartment(key)}
                          className="ml-0.5 hover:opacity-70"
                          aria-label={`删除${getDepartmentName(key)}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* 科室搜索框 */}
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a0aec0]" />
                  <input
                    type="text"
                    value={deptSearchQuery}
                    onChange={(e) => setDeptSearchQuery(e.target.value)}
                    placeholder="搜索科室"
                    className="w-full pl-9 pr-3 py-2 border border-[#bee3f8] rounded-[2px] text-sm focus:outline-none focus:border-[#3182ce] transition-colors bg-[#f7fafc]"
                    style={{ fontFamily: '"SimSun", "宋体", serif' }}
                  />
                </div>

                {/* 科室选择 grid */}
                {(() => {
                  const query = deptSearchQuery.trim().toLowerCase();
                  const filtered = query
                    ? DEPARTMENTS.filter(
                        (d) =>
                          d.name.includes(deptSearchQuery) ||
                          d.key.includes(query),
                      )
                    : DEPARTMENTS;
                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-6 text-[#a0aec0] text-sm" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
                        未找到匹配的科室
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                      {filtered.map((dept) => {
                    const isSelected = form.departments.includes(dept.key);
                    const isPrimary = form.departments[0] === dept.key;
                    const disabled = !isSelected && isMaxSelected;
                    return (
                       <button
                         key={dept.key}
                         type="button"
                         onClick={() => toggleDepartment(dept.key)}
                         disabled={disabled}
                         className={`relative py-2 px-2 text-sm border rounded-[2px] transition-colors ${
                           isSelected
                             ? isPrimary
                               ? 'bg-[#3182ce] text-white border-[#3182ce] font-medium'
                               : 'bg-[#ebf8ff] text-[#3182ce] border-[#3182ce]'
                             : disabled
                               ? 'bg-[#f7fafc] text-[#cbd5e0] border-[#e2e8f0] cursor-not-allowed'
                               : 'bg-white text-[#2d3748] border-[#cbd5e0] hover:border-[#3182ce] hover:text-[#3182ce]'
                         }`}
                         style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {isPrimary && (
                          <span className="absolute top-0.5 right-1 text-[9px] opacity-80">主诊</span>
                        )}
                        {dept.name}
                      </button>
                      );
                    })}
                  </div>
                );
                })()}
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

          {/* 底部声明 */}
          <p
            className="text-xs text-center text-[#718096] mt-6"
            style={{ fontFamily: '"SimSun", "宋体", serif' }}
          >
            本功能为模拟体验，生成内容不构成诊疗建议
          </p>
        </main>
      </div>
    </>
  );
};

export default ClinicHomePage;
