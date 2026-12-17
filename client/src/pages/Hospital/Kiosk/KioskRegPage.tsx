import { useState, useEffect } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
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
import * as api from '@client/src/api/his';
import type { HisDepartment, HisUser } from '@shared/api.interface';

const steps = [
  { id: 1, label: '选择类型' },
  { id: 2, label: '选择科室' },
  { id: 3, label: '选择医生' },
  { id: 4, label: '确认信息' },
  { id: 5, label: '支付' },
  { id: 6, label: '完成' },
];

const timeSlots = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00'];

function getDeptIcon(name: string): string {
  const map: Record<string, string> = {
    '内科': '🫀',
    '外科': '🩺',
    '妇产科': '🤰',
    '儿科': '👶',
    '骨科': '🦴',
    '眼科': '👁️',
    '耳鼻喉': '👂',
    '皮肤科': '🧴',
    '口腔科': '🦷',
    '中医科': '🌿',
    '神经内科': '🧠',
    '心血管内科': '❤️',
    '呼吸内科': '🫁',
    '消化内科': '🟢',
    '内分泌科': '💊',
    '肾内科': '🫘',
    '血液科': '🔴',
    '肿瘤科': '🎗️',
    '神经外科': '🧠',
    '心胸外科': '❤️',
    '肝胆外科': '🫀',
    '胃肠外科': '🟢',
    '泌尿外科': '💧',
    '烧伤整形科': '✨',
    '放射科': '🩻',
    '检验科': '🧪',
    '超声科': '📡',
    '病理科': '🔬',
    '药剂科': '💊',
    '急诊科': '🚑',
    '重症医学科': '🏥',
  };
  return map[name] || '🏥';
}

function getDeptColor(name: string): string {
  const palette = [
    'bg-blue-100 text-blue-700',
    'bg-emerald-100 text-emerald-700',
    'bg-pink-100 text-pink-700',
    'bg-amber-100 text-amber-700',
    'bg-purple-100 text-purple-700',
    'bg-cyan-100 text-cyan-700',
    'bg-orange-100 text-orange-700',
    'bg-rose-100 text-rose-700',
    'bg-indigo-100 text-indigo-700',
    'bg-green-100 text-green-700',
    'bg-violet-100 text-violet-700',
    'bg-red-100 text-red-700',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}

function getDoctorFee(title?: string): number {
  if (!title) return 20;
  if (title.includes('主任')) return 50;
  if (title.includes('副主任')) return 35;
  if (title.includes('主治')) return 20;
  return 15;
}

export default function KioskRegPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [regType, setRegType] = useState<'appointment' | 'today' | null>(null);
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<HisUser | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [doctors, setDoctors] = useState<HisUser[]>([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.listDepartments()
      .then((data) => {
        if (!cancelled) {
          setDepartments(data.filter((d) => d.deptType === 'clinical'));
          setLoadingDepts(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingDepts(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!selectedDept) return;
    setLoadingDoctors(true);
    let cancelled = false;
    api.listUsers({ role: 'doctor', departmentId: selectedDept.id })
      .then((res) => {
        if (!cancelled) {
          setDoctors(res.items.filter((u) => u.isActive));
          setLoadingDoctors(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingDoctors(false);
      });
    return () => { cancelled = true; };
  }, [selectedDept]);

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else navigate('/hospital/kiosk');
  };

  const handleTypeSelect = (type: 'appointment' | 'today') => {
    setRegType(type);
    setStep(2);
  };

  const handleDeptSelect = (dept: HisDepartment) => {
    setSelectedDept(dept);
    setSelectedDoctor(null);
    setSelectedTime(null);
    setStep(3);
  };

  const handleDoctorSelect = (doc: HisUser, time: string) => {
    setSelectedDoctor(doc);
    setSelectedTime(time);
    setStep(4);
  };

  const handleConfirm = () => {
    setStep(5);
  };

  const handlePay = (method: string) => {
    if (paying) return;
    setPaying(true);
    setPayMethod(method);
    if (selectedDoctor && selectedDept && selectedTime && regType) {
      const record = {
        id: `REG-${Date.now()}`,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.realName,
        doctorTitle: selectedDoctor.title,
        deptId: selectedDept.id,
        deptName: selectedDept.name,
        time: selectedTime,
        regType,
        fee: getDoctorFee(selectedDoctor.title) ?? 0,
        payMethod: method,
        createdAt: new Date().toISOString(),
        status: 'success',
      };
      try {
        const raw = localStorage.getItem('kiosk_registrations');
        const existing = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(existing)) {
          localStorage.setItem('kiosk_registrations', JSON.stringify([record]));
        } else {
          const trimmed = existing.slice(-99);
          trimmed.push(record);
          localStorage.setItem('kiosk_registrations', JSON.stringify(trimmed));
        }
      } catch {
        try { localStorage.setItem('kiosk_registrations', JSON.stringify([record])); } catch { /* ignore */ }
      }
    }
    setTimeout(() => {
      setPaying(false);
      setStep(6);
    }, 1500);
  };

  const fee = selectedDoctor ? getDoctorFee(selectedDoctor.title) ?? 0 : 0;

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
            {loadingDepts ? (
              <div className="text-center py-10 text-slate-400 text-sm flex items-center justify-center gap-2">
                <Spinner className="w-5 h-5" />
                加载中...
              </div>
            ) : departments.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">暂无科室数据</div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {departments.map((dept) => {
                  const colorClass = getDeptColor(dept.name);
                  return (
                    <button
                      key={dept.id}
                      onClick={() => handleDeptSelect(dept)}
                      className={`flex flex-col items-center p-3 rounded-2xl border-2 active:scale-95 transition-transform ${colorClass} border-transparent hover:border-current`}
                    >
                      <div className="text-3xl mb-1">{getDeptIcon(dept.name)}</div>
                      <span className="text-sm font-bold">{dept.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 3: 选择医生和时段 */}
        {step === 3 && (
          <div className="p-4">
            <h2 className="text-lg font-bold text-slate-800 mb-1">请选择医生与时段</h2>
            <p className="text-sm text-slate-500 mb-4">
              当前科室：<span className="text-blue-600 font-medium">{selectedDept?.name}</span>
            </p>
            {loadingDoctors ? (
              <div className="text-center py-10 text-slate-400 text-sm flex items-center justify-center gap-2">
                <Spinner className="w-5 h-5" />
                加载中...
              </div>
            ) : doctors.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">该科室暂无医生</div>
            ) : (
              <div className="space-y-3">
                {doctors.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <User size={24} className="text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-slate-800">{doc.realName}</span>
                          {doc.title && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{doc.title}</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{doc.department || selectedDept?.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-blue-600">¥{getDoctorFee(doc.title)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-2 font-medium">选择时段</p>
                    <div className="grid grid-cols-4 gap-2">
                      {timeSlots.slice(0, 8).map((t) => {
                        const isMorning = parseInt(t, 10) < 12;
                        const available = isMorning ? (timeSlots.indexOf(t) % 3 !== 0) : (timeSlots.indexOf(t) % 2 !== 0);
                        return (
                          <button
                            key={t}
                            onClick={() => available && handleDoctorSelect(doc, t)}
                            disabled={!available}
                            className={`py-2 rounded-lg text-xs font-medium ${
                              available
                                ? 'bg-blue-50 text-blue-700 border border-blue-200 active:bg-blue-100'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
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
                  <span className="text-slate-800 font-medium">就诊卡用户</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">就诊卡号</span>
                  <span className="text-slate-800 font-mono text-xs">CARD-{selectedDept?.code || '0000'}</span>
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
                  <span className="text-slate-800 font-medium">{selectedDept?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">医生</span>
                  <span className="text-slate-800 font-medium">
                    {selectedDoctor.realName} {selectedDoctor.title ? `(${selectedDoctor.title})` : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">就诊时间</span>
                  <span className="text-slate-800">
                    {regType === 'appointment' ? '预约' : '当日'} · {selectedTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">挂号类型</span>
                  <span className="text-slate-800">{regType === 'appointment' ? '预约挂号' : '当日挂号'}</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-base text-amber-700 font-medium">挂号费</span>
                <span className="text-3xl font-bold text-red-500">¥{fee.toFixed(2)}</span>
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

        {/* Step 5: 支付方式 */}
        {step === 5 && (
          <div className="p-4">
            <h2 className="text-lg font-bold text-slate-800 mb-2 text-center">选择支付方式</h2>
            <div className="text-center mb-6">
              <p className="text-sm text-slate-500">应付金额</p>
              <p className="text-4xl font-bold text-red-500">¥{fee.toFixed(2)}</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handlePay('wechat')}
                disabled={paying}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-green-200 bg-green-50 active:scale-98 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center">
                  <QrCode size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-green-700">微信支付</p>
                  <p className="text-xs text-green-600">微信扫码支付</p>
                </div>
              </button>

              <button
                onClick={() => handlePay('alipay')}
                disabled={paying}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-blue-200 bg-blue-50 active:scale-98 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
                  <Smartphone size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-blue-700">支付宝</p>
                  <p className="text-xs text-blue-600">支付宝扫码支付</p>
                </div>
              </button>

              <button
                onClick={() => handlePay('medical')}
                disabled={paying}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-cyan-200 bg-cyan-50 active:scale-98 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center">
                  <CreditCard size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-cyan-700">医保支付</p>
                  <p className="text-xs text-cyan-600">插入社保卡结算</p>
                </div>
              </button>

              <button
                onClick={() => handlePay('bank')}
                disabled={paying}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-purple-200 bg-purple-50 active:scale-98 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center">
                  <Landmark size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-purple-700">银行卡</p>
                  <p className="text-xs text-purple-600">插入银行卡支付</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Step 6: 完成 */}
        {step === 6 && (
          <div className="p-6 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle size={48} className="text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">挂号成功</h2>
            <p className="text-sm text-slate-500 mb-6">请按时前往科室就诊</p>

            <div className="bg-white rounded-2xl border-2 border-dashed border-emerald-200 p-4 mb-6 text-left">
              <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">挂号凭条</h3>
              <div className="border-t border-dashed border-slate-200 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">挂号单号</span>
                  <span className="text-slate-800 font-mono text-xs">
                    GH{Date.now().toString().slice(-10)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">科室</span>
                  <span className="text-slate-800">{selectedDept?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">医生</span>
                  <span className="text-slate-800">{selectedDoctor?.realName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">就诊时间</span>
                  <span className="text-slate-800">{selectedTime}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-100">
                  <span className="text-slate-500">支付金额</span>
                  <span className="text-red-500 font-bold text-base">¥{fee.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-98 shadow-lg">
                <Printer size={18} />
                打印凭条
              </button>
              <button
                onClick={() => navigate('/hospital/kiosk')}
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
