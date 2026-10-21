import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  Clock,
  Stethoscope,
  User,
  CreditCard,
  CheckCircle,
  Printer,
  ChevronRight,
  QrCode,
  Smartphone,
  Landmark,
} from 'lucide-react';

const departments = [
  { name: '内科', icon: '🫀', color: 'bg-blue-100 text-blue-700' },
  { name: '外科', icon: '🩺', color: 'bg-emerald-100 text-emerald-700' },
  { name: '妇产科', icon: '🤰', color: 'bg-pink-100 text-pink-700' },
  { name: '儿科', icon: '👶', color: 'bg-amber-100 text-amber-700' },
  { name: '骨科', icon: '🦴', color: 'bg-purple-100 text-purple-700' },
  { name: '眼科', icon: '👁️', color: 'bg-cyan-100 text-cyan-700' },
  { name: '耳鼻喉', icon: '👂', color: 'bg-orange-100 text-orange-700' },
  { name: '皮肤科', icon: '🧴', color: 'bg-rose-100 text-rose-700' },
  { name: '口腔科', icon: '🦷', color: 'bg-indigo-100 text-indigo-700' },
  { name: '中医科', icon: '🌿', color: 'bg-green-100 text-green-700' },
  { name: '神经内科', icon: '🧠', color: 'bg-violet-100 text-violet-700' },
  { name: '心血管内科', icon: '❤️', color: 'bg-red-100 text-red-700' },
];

const doctors = [
  { id: 1, name: '李主任', title: '主任医师', dept: '心内科', fee: 50, morning: 15, afternoon: 10, rating: 4.9 },
  { id: 2, name: '王医生', title: '副主任医师', dept: '心内科', fee: 35, morning: 20, afternoon: 20, rating: 4.8 },
  { id: 3, name: '张医生', title: '主治医师', dept: '心内科', fee: 20, morning: 25, afternoon: 25, rating: 4.7 },
  { id: 4, name: '赵主任', title: '主任医师', dept: '心内科', fee: 50, morning: 12, afternoon: 0, rating: 4.9 },
];

const steps = [
  { id: 1, label: '选择类型' },
  { id: 2, label: '选择科室' },
  { id: 3, label: '选择医生' },
  { id: 4, label: '确认信息' },
  { id: 5, label: '支付' },
  { id: 6, label: '完成' },
];

export default function KioskRegPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [regType, setRegType] = useState<'appointment' | 'today' | null>(null);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<typeof doctors[0] | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'morning' | 'afternoon' | null>(null);
  const [payMethod, setPayMethod] = useState<string | null>(null);

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else navigate('/kiosk');
  };

  const handleTypeSelect = (type: 'appointment' | 'today') => {
    setRegType(type);
    setStep(2);
  };

  const handleDeptSelect = (name: string) => {
    setSelectedDept(name);
    setStep(3);
  };

  const handleDoctorSelect = (doc: typeof doctors[0], period: 'morning' | 'afternoon') => {
    setSelectedDoctor(doc);
    setSelectedPeriod(period);
    setStep(4);
  };

  const handleConfirm = () => {
    setStep(5);
  };

  const handlePay = (method: string) => {
    setPayMethod(method);
    setTimeout(() => setStep(6), 1500);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 顶部步骤条 */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3">
        <div className="flex items-center mb-2">
          <button onClick={goBack} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-2 active:bg-white/30">
            <ArrowLeft size={18} />
          </button>
          <span className="font-bold">自助挂号</span>
        </div>
        {/* 步骤指示器 */}
        <div className="flex items-center justify-between px-1">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  step > s.id ? 'bg-emerald-400 text-white' :
                  step === s.id ? 'bg-white text-blue-600' : 'bg-white/30 text-white/70'
                }`}
              >
                {step > s.id ? <CheckCircle size={14} /> : s.id}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`w-8 h-0.5 mx-0.5 ${
                    step > s.id ? 'bg-emerald-400' : 'bg-white/30'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between px-0.5 mt-1">
          {steps.map((s) => (
            <span key={s.id} className={`text-[9px] ${step === s.id ? 'text-white' : 'text-blue-200'}`}>
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* 步骤内容 */}
      <div className="flex-1 overflow-y-auto">
        {/* Step 1: 选择类型 */}
        {step === 1 && (
          <div className="p-5">
            <h2 className="text-lg font-bold text-slate-800 mb-1">请选择挂号类型</h2>
            <p className="text-sm text-slate-500 mb-5">根据您的需求选择预约或当日挂号</p>
            <div className="space-y-4">
              <button
                onClick={() => handleTypeSelect('appointment')}
                className="w-full bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-300 rounded-2xl p-5 text-left active:scale-98 transition-transform"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <CalendarCheck size={32} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-blue-800">预约挂号</h3>
                    <p className="text-sm text-blue-600 mt-1">提前预约未来7天号源</p>
                    <p className="text-xs text-blue-500 mt-0.5">专家号 / 普通号 均可预约</p>
                  </div>
                  <ChevronRight size={24} className="text-blue-400" />
                </div>
              </button>

              <button
                onClick={() => handleTypeSelect('today')}
                className="w-full bg-gradient-to-r from-emerald-50 to-emerald-100 border-2 border-emerald-300 rounded-2xl p-5 text-left active:scale-98 transition-transform"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                    <Clock size={32} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-emerald-800">当日挂号</h3>
                    <p className="text-sm text-emerald-600 mt-1">挂当天剩余号源</p>
                    <p className="text-xs text-emerald-500 mt-0.5">即挂即看，无需等待</p>
                  </div>
                  <ChevronRight size={24} className="text-emerald-400" />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: 选择科室 */}
        {step === 2 && (
          <div className="p-4">
            <h2 className="text-lg font-bold text-slate-800 mb-1">请选择科室</h2>
            <p className="text-sm text-slate-500 mb-4">点击选择您要挂号的科室</p>
            <div className="grid grid-cols-3 gap-3">
              {departments.map((dept) => (
                <button
                  key={dept.name}
                  onClick={() => handleDeptSelect(dept.name)}
                  className={`flex flex-col items-center p-3 rounded-2xl border-2 active:scale-95 transition-transform ${dept.color} border-transparent hover:border-current`}
                >
                  <div className="text-3xl mb-1">{dept.icon}</div>
                  <span className="text-sm font-bold">{dept.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: 选择医生 */}
        {step === 3 && (
          <div className="p-4">
            <h2 className="text-lg font-bold text-slate-800 mb-1">请选择医生</h2>
            <p className="text-sm text-slate-500 mb-4">
              当前科室：<span className="text-blue-600 font-medium">{selectedDept}</span>
            </p>
            <div className="space-y-3">
              {doctors.map((doc) => (
                <div key={doc.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <User size={24} className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-slate-800">{doc.name}</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{doc.title}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{doc.dept}</p>
                      <p className="text-sm text-amber-500 mt-0.5">★ {doc.rating}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-600">¥{doc.fee}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleDoctorSelect(doc, 'morning')}
                      disabled={doc.morning === 0}
                      className={`py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-between ${
                        doc.morning > 0
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 active:bg-blue-100'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>上午</span>
                      <span className="text-xs">
                        {doc.morning > 0 ? `余${doc.morning}号` : '已满'}
                      </span>
                    </button>
                    <button
                      onClick={() => handleDoctorSelect(doc, 'afternoon')}
                      disabled={doc.afternoon === 0}
                      className={`py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-between ${
                        doc.afternoon > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 active:bg-emerald-100'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>下午</span>
                      <span className="text-xs">
                        {doc.afternoon > 0 ? `余${doc.afternoon}号` : '已满'}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: 确认信息 */}
        {step === 4 && selectedDoctor && (
          <div className="p-4">
            <h2 className="text-lg font-bold text-slate-800 mb-4">确认挂号信息</h2>
            
            <div className="bg-blue-50 rounded-2xl p-4 mb-4">
              <h3 className="text-sm font-bold text-blue-700 mb-3 flex items-center gap-2">
                <User size={16} /> 患者信息
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">姓名</span>
                  <span className="text-slate-800 font-medium">张三</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">性别/年龄</span>
                  <span className="text-slate-800">男 / 35岁</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">就诊卡号</span>
                  <span className="text-slate-800 font-mono text-xs">1234567890</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <Stethoscope size={16} /> 挂号信息
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">科室</span>
                  <span className="text-slate-800 font-medium">{selectedDoctor.dept}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">医生</span>
                  <span className="text-slate-800 font-medium">{selectedDoctor.name} ({selectedDoctor.title})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">就诊日期</span>
                  <span className="text-slate-800">2026-01-15 {selectedPeriod === 'morning' ? '上午' : '下午'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">挂号类型</span>
                  <span className="text-slate-800">{regType === 'appointment' ? '预约挂号' : '当日挂号'}</span>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 rounded-2xl p-4 mb-4 border border-amber-200">
              <div className="flex justify-between items-center">
                <span className="text-sm text-amber-700">挂号费</span>
                <span className="text-2xl font-bold text-amber-600">¥{selectedDoctor.fee}.00</span>
              </div>
            </div>

            <button
              onClick={handleConfirm}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 rounded-2xl text-lg active:scale-98 shadow-lg"
            >
              确认并支付
            </button>
          </div>
        )}

        {/* Step 5: 支付界面 */}
        {step === 5 && selectedDoctor && (
          <div className="p-4">
            <h2 className="text-lg font-bold text-slate-800 mb-2">选择支付方式</h2>
            <div className="text-center mb-4">
              <p className="text-sm text-slate-500">应付金额</p>
              <p className="text-4xl font-bold text-red-500">¥{selectedDoctor.fee}.00</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handlePay('wechat')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-green-200 bg-green-50 active:scale-98 transition-transform"
              >
                <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center">
                  <QrCode size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-green-700">微信支付</p>
                  <p className="text-xs text-green-600">使用微信扫描二维码支付</p>
                </div>
                <ChevronRight size={20} className="text-green-400" />
              </button>

              <button
                onClick={() => handlePay('alipay')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-blue-200 bg-blue-50 active:scale-98 transition-transform"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
                  <Smartphone size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-blue-700">支付宝</p>
                  <p className="text-xs text-blue-600">使用支付宝扫描二维码支付</p>
                </div>
                <ChevronRight size={20} className="text-blue-400" />
              </button>

              <button
                onClick={() => handlePay('bank')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-purple-200 bg-purple-50 active:scale-98 transition-transform"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center">
                  <CreditCard size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-purple-700">银行卡</p>
                  <p className="text-xs text-purple-600">插入银行卡完成支付</p>
                </div>
                <ChevronRight size={20} className="text-purple-400" />
              </button>

              <button
                onClick={() => handlePay('social')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-cyan-200 bg-cyan-50 active:scale-98 transition-transform"
              >
                <div className="w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center">
                  <Landmark size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-cyan-700">社保卡</p>
                  <p className="text-xs text-cyan-600">使用社保卡支付（医保结算）</p>
                </div>
                <ChevronRight size={20} className="text-cyan-400" />
              </button>
            </div>

            {payMethod && (
              <div className="mt-6 text-center">
                <div className="w-32 h-32 mx-auto bg-white border-2 border-slate-200 rounded-xl flex items-center justify-center mb-3">
                  <QrCode size={80} className="text-slate-700" />
                </div>
                <p className="text-sm text-slate-600">正在生成支付二维码...</p>
                <p className="text-xs text-slate-400 mt-1">请使用{payMethod === 'wechat' ? '微信' : payMethod === 'alipay' ? '支付宝' : payMethod === 'bank' ? '银行卡' : '社保卡'}完成支付</p>
              </div>
            )}
          </div>
        )}

        {/* Step 6: 完成 */}
        {step === 6 && selectedDoctor && (
          <div className="p-6 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle size={48} className="text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">挂号成功</h2>
            <p className="text-sm text-slate-500 mb-6">请按时前往科室候诊</p>

            <div className="bg-white rounded-2xl border-2 border-dashed border-emerald-200 p-4 mb-6 text-left">
              <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">挂号凭条</h3>
              <div className="space-y-1.5 text-sm border-t border-dashed border-slate-200 pt-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">挂号单号</span>
                  <span className="text-slate-800 font-mono text-xs">GH2026011500123</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">患者</span>
                  <span className="text-slate-800">张三</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">科室</span>
                  <span className="text-slate-800">{selectedDoctor.dept}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">医生</span>
                  <span className="text-slate-800">{selectedDoctor.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">就诊时间</span>
                  <span className="text-slate-800">2026-01-15 {selectedPeriod === 'morning' ? '上午' : '下午'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">挂号费</span>
                  <span className="text-red-500 font-bold">¥{selectedDoctor.fee}.00</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-98 shadow-lg">
                <Printer size={20} />
                打印凭条
              </button>
              <button
                onClick={() => { setStep(1); setRegType(null); setSelectedDept(null); setSelectedDoctor(null); setSelectedPeriod(null); setPayMethod(null); }}
                className="w-full bg-slate-100 text-slate-700 font-bold py-3.5 rounded-2xl active:scale-98"
              >
                返回首页
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
