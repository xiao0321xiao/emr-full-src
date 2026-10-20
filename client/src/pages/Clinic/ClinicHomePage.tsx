import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, AlertTriangle, ArrowRight } from 'lucide-react';
import {
  DEPARTMENTS,
  savePendingRegistration,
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
    chiefComplaint: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.patientName.trim()) newErrors.patientName = '请填写姓名';
    if (!form.gender) newErrors.gender = '请选择性别';
    if (!form.age.trim()) newErrors.age = '请填写年龄';
    if (!form.department) newErrors.department = '请选择就诊科室';
    if (!form.chiefComplaint.trim()) newErrors.chiefComplaint = '请填写主诉';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    savePendingRegistration(form);
    navigate('/clinic/consult');
  };

  const update = (field: keyof RegistrationForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#fafbfc]">
      {/* 顶部标题区 */}
      <div
        className="bg-gradient-to-b from-[#1a365d] to-[#2c5282] text-white"
        style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
      >
        <div className="max-w-[720px] mx-auto px-4 md:px-6 py-10 md:py-14">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-wide">
                模拟门诊 · 网上问诊
              </h1>
              <p className="text-sm text-white/70 mt-1">
                Simulated Outpatient Clinic
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[720px] mx-auto px-4 md:px-6 -mt-4 pb-12">
        {/* 免责提示 */}
        <div className="bg-[#fff5f5] border border-[#feb2b2] rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#c53030] flex-shrink-0 mt-0.5" />
          <p
            className="text-sm text-[#742a2a] leading-relaxed"
            style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
          >
            <strong>重要提示：</strong>
            本功能为模拟体验，仅供娱乐和学习参考，
            <strong>不构成任何真实诊疗建议</strong>。
            如有身体不适，请及时前往正规医疗机构就诊。
          </p>
        </div>

        {/* 挂号表单 */}
        <div className="bg-white border border-[#e2e8f0] rounded-lg shadow-sm">
          <div
            className="px-5 md:px-8 py-4 border-b border-[#e2e8f0] bg-[#f7fafc]"
            style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
          >
            <h2 className="text-lg font-bold text-[#1a365d]">
              挂号信息
            </h2>
            <p className="text-xs text-[#718096] mt-1">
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
                className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#2b6cb0]/40 transition-colors ${
                  errors.patientName
                    ? 'border-[#fc8181]'
                    : 'border-[#cbd5e0]'
                }`}
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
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
                      className={`flex-1 py-2 text-sm border rounded-md transition-colors ${
                        form.gender === g
                          ? 'bg-[#2b6cb0] text-white border-[#2b6cb0]'
                          : 'bg-white text-[#4a5568] border-[#cbd5e0] hover:border-[#2b6cb0]'
                      }`}
                      style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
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
                  className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#2b6cb0]/40 transition-colors ${
                    errors.age ? 'border-[#fc8181]' : 'border-[#cbd5e0]'
                  }`}
                  style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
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
                className="w-full px-3 py-2 border border-[#cbd5e0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#2b6cb0]/40 transition-colors"
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              />
            </div>

            {/* 就诊科室 */}
            <div>
              <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                就诊科室 <span className="text-[#c53030]">*</span>
              </label>
              <select
                value={form.department}
                onChange={(e) => update('department', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2b6cb0]/40 transition-colors ${
                  errors.department
                    ? 'border-[#fc8181]'
                    : 'border-[#cbd5e0]'
                }`}
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              >
                <option value="">请选择科室</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept.key} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p className="text-xs text-[#c53030] mt-1">
                  {errors.department}
                </p>
              )}
            </div>

            {/* 主诉 */}
            <div>
              <label className="block text-sm font-medium text-[#2d3748] mb-1.5">
                主诉 <span className="text-[#c53030]">*</span>
              </label>
              <textarea
                value={form.chiefComplaint}
                onChange={(e) => update('chiefComplaint', e.target.value)}
                placeholder="请简要描述您的主要不适...
如：情绪低落3个月，失眠2周"
                rows={4}
                className={`w-full px-3 py-2 border rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#2b6cb0]/40 transition-colors ${
                  errors.chiefComplaint
                    ? 'border-[#fc8181]'
                    : 'border-[#cbd5e0]'
                }`}
                style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
              />
              {errors.chiefComplaint && (
                <p className="text-xs text-[#c53030] mt-1">
                  {errors.chiefComplaint}
                </p>
              )}
            </div>

            {/* 提交按钮 */}
            <button
              type="submit"
              className="w-full py-3 bg-[#2b6cb0] hover:bg-[#2c5282] text-white font-medium rounded-md transition-colors flex items-center justify-center gap-2"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              开始问诊
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* 底部声明 */}
        <p
          className="text-xs text-center text-[#a0aec0] mt-6"
          style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
        >
          本功能为模拟体验，生成内容不构成诊疗建议
        </p>
      </main>
    </div>
  );
};

export default ClinicHomePage;
