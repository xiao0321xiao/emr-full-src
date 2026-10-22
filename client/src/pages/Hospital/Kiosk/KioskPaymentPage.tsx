import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  QrCode,
  Receipt,
  CheckCircle,
  Smartphone,
  Landmark,
  Shield,
  User,
} from 'lucide-react';
import * as api from '@client/src/api/his';
import type { HisDepartment, HisUser } from '@shared/api.interface';

interface BillItem {
  id: string;
  name: string;
  amount: number;
  dept: string;
  date: string;
  type: string;
}

function generateBills(depts: HisDepartment[], doctors: HisUser[]): BillItem[] {
  const types = [
    { name: '门诊挂号费', type: '挂号', amount: 50 },
    { name: '心电图检查', type: '检查', amount: 35 },
    { name: '血常规检验', type: '检验', amount: 28 },
    { name: '肝功能检验', type: '检验', amount: 68 },
    { name: '阿莫西林胶囊', type: '药品', amount: 18.5 },
    { name: '布洛芬缓释胶囊', type: '药品', amount: 22.8 },
    { name: '胸部CT平扫', type: '检查', amount: 280 },
  ];
  const items: BillItem[] = [];
  const today = new Date();
  for (let i = 0; i < 5; i += 1) {
    const t = types[i % types.length];
    const dept = depts[i % depts.length];
    const date = new Date(today.getTime() - i * 3600 * 1000);
    items.push({
      id: `bill-${i}`,
      name: t.name,
      amount: t.amount,
      dept: dept?.name || '门诊',
      date: `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
      type: t.type,
    });
  }
  return items;
}

export default function KioskPaymentPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'readcard' | 'list' | 'pay' | 'success'>('readcard');
  const [payMethod, setPayMethod] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [doctors, setDoctors] = useState<HisUser[]>([]);
  const [billItems, setBillItems] = useState<BillItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.listDepartments().catch(() => [] as HisDepartment[]),
      api.listUsers({ role: 'doctor' }).then((r) => r.items).catch(() => [] as HisUser[]),
    ]).then(([depts, docs]) => {
      if (!cancelled) {
        setDepartments(depts);
        setDoctors(docs);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const handleReadCard = () => {
    const cardNo = cardNumber || `CARD${Date.now().toString().slice(-8)}`;
    setCardNumber(cardNo);
    // Generate bills from real department data
    const bills = generateBills(departments.length > 0 ? departments : [{ id: '1', code: '01', name: '门诊', deptType: 'clinical' as const }], doctors);
    setBillItems(bills);
    setStep('list');
  };

  const handlePay = () => {
    setStep('pay');
  };

  const handlePayMethod = (method: string) => {
    setPayMethod(method);
    // Save payment record to localStorage
    try {
      const record = {
        id: `PAY-${Date.now()}`,
        cardNumber,
        items: billItems,
        totalAmount,
        method,
        createdAt: new Date().toISOString(),
        status: 'success',
      };
      const existing = JSON.parse(localStorage.getItem('kiosk_payments') || '[]');
      existing.push(record);
      localStorage.setItem('kiosk_payments', JSON.stringify(existing));
    } catch {
      // ignore
    }
    setTimeout(() => setStep('success'), 2000);
  };

  const totalAmount = billItems.reduce((sum, item) => sum + item.amount, 0);

  const typeColors: Record<string, string> = {
    挂号: 'bg-blue-100 text-blue-600',
    检查: 'bg-purple-100 text-purple-600',
    检验: 'bg-amber-100 text-amber-600',
    药品: 'bg-emerald-100 text-emerald-600',
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 顶部 */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3">
        <div className="flex items-center mb-1">
          <button
            onClick={() => (step === 'readcard' ? navigate('/hospital/kiosk') : setStep('readcard'))}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-2"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="font-bold">门诊缴费</span>
        </div>
        <p className="text-xs text-blue-100 ml-10">方便快捷，无需排队</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* 读卡区域 */}
        {step === 'readcard' && (
          <div className="p-6">
            <h2 className="text-lg font-bold text-slate-800 text-center mb-6">请读取就诊卡</h2>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-8 text-center mb-6 border-2 border-blue-200 border-dashed">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white flex items-center justify-center shadow-md">
                <CreditCard size={48} className="text-blue-600" />
              </div>
              <p className="text-base font-bold text-blue-800 mb-1">插入就诊卡</p>
              <p className="text-sm text-blue-600">或扫描就诊码/二维码</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <QrCode size={20} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">电子就诊卡</p>
                  <p className="text-xs text-slate-500">打开手机APP出示二维码</p>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200">
              <p className="text-sm text-amber-700">
                💡 提示：首次使用需要先到人工窗口建档激活
              </p>
            </div>

            <button
              onClick={handleReadCard}
              className="w-full mt-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 rounded-2xl text-lg active:scale-98 shadow-lg"
            >
              模拟读卡（演示）
            </button>
          </div>
        )}

        {/* 待缴费列表 */}
        {step === 'list' && (
          <div className="p-4">
            <div className="bg-blue-50 rounded-2xl p-4 mb-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center">
                  <User size={20} className="text-blue-700" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">就诊卡用户</p>
                  <p className="text-xs text-slate-500">就诊卡号：{cardNumber}</p>
                </div>
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-800 mb-3">
              待缴费项目 <span className="text-red-500">({billItems.length}项)</span>
            </h3>

            <div className="space-y-2 mb-4">
              {billItems.map((item) => (
                <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${typeColors[item.type] || 'bg-slate-100 text-slate-600'}`}>
                    {item.type}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.dept} · {item.date}</p>
                  </div>
                  <span className="text-base font-bold text-red-500">¥{item.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* 合计 */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-base text-amber-700 font-medium">应付金额</span>
                <span className="text-3xl font-bold text-red-500">¥{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePay}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 rounded-2xl text-lg active:scale-98 shadow-lg"
            >
              去支付
            </button>
          </div>
        )}

        {/* 支付方式选择 */}
        {step === 'pay' && (
          <div className="p-4">
            <h2 className="text-lg font-bold text-slate-800 mb-2 text-center">选择支付方式</h2>
            <div className="text-center mb-6">
              <p className="text-sm text-slate-500">应付金额</p>
              <p className="text-4xl font-bold text-red-500">¥{totalAmount.toFixed(2)}</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handlePayMethod('wechat')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-green-200 bg-green-50 active:scale-98 transition-transform"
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
                onClick={() => handlePayMethod('alipay')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-blue-200 bg-blue-50 active:scale-98 transition-transform"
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
                onClick={() => handlePayMethod('medical')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-cyan-200 bg-cyan-50 active:scale-98 transition-transform"
              >
                <div className="w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center">
                  <Shield size={24} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-cyan-700">医保支付</p>
                  <p className="text-xs text-cyan-600">插入社保卡结算</p>
                </div>
              </button>

              <button
                onClick={() => handlePayMethod('bank')}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-purple-200 bg-purple-50 active:scale-98 transition-transform"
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

        {/* 支付成功 */}
        {step === 'success' && (
          <div className="p-6 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle size={48} className="text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">支付成功</h2>
            <p className="text-sm text-slate-500 mb-6">缴费已完成，请注意查收</p>

            <div className="bg-white rounded-2xl border-2 border-dashed border-emerald-200 p-4 mb-6 text-left">
              <h3 className="text-sm font-bold text-slate-700 mb-3 text-center">缴费凭条</h3>
              <div className="border-t border-dashed border-slate-200 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">交易流水号</span>
                  <span className="text-slate-800 font-mono text-xs">JF{Date.now().toString().slice(-12)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">项目数</span>
                  <span className="text-slate-800">{billItems.length}项</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">支付方式</span>
                  <span className="text-slate-800">
                    {payMethod === 'wechat' ? '微信支付' : payMethod === 'alipay' ? '支付宝' : payMethod === 'medical' ? '医保支付' : '银行卡'}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-100">
                  <span className="text-slate-500">支付金额</span>
                  <span className="text-red-500 font-bold text-base">¥{totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-98 shadow-lg">
                打印发票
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
