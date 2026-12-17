import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  CalendarCheck,
  Clock,
  CreditCard,
  FileText,
  BedDouble,
  Receipt,
  Wallet,
  Search,
  Star,
  PhoneCall,
  Bell,
} from 'lucide-react';

const services = [
  { icon: CalendarCheck, label: '预约挂号', color: 'from-blue-500 to-blue-600', desc: '在线预约专家号', path: '/hospital/kiosk/register' },
  { icon: Clock, label: '当日挂号', color: 'from-emerald-500 to-emerald-600', desc: '当天科室挂号', path: '/hospital/kiosk/register' },
  { icon: CreditCard, label: '门诊缴费', color: 'from-amber-500 to-amber-600', desc: '门诊费用支付', path: '/hospital/kiosk/payment' },
  { icon: FileText, label: '报告打印', color: 'from-purple-500 to-purple-600', desc: '检验检查报告', path: '/hospital/kiosk/report' },
  { icon: BedDouble, label: '住院预交', color: 'from-pink-500 to-pink-600', desc: '住院押金缴纳', path: '/hospital/kiosk/payment' },
  { icon: Receipt, label: '发票打印', color: 'from-cyan-500 to-cyan-600', desc: '电子发票打印', path: '/hospital/kiosk/report' },
  { icon: Wallet, label: '就诊卡充值', color: 'from-orange-500 to-orange-600', desc: '账户余额充值', path: '/hospital/kiosk/payment' },
  { icon: Search, label: '信息查询', color: 'from-indigo-500 to-indigo-600', desc: '费用/就诊查询', path: '/hospital/kiosk/report' },
  { icon: Star, label: '满意度评价', color: 'from-rose-500 to-rose-600', desc: '服务评价反馈', path: '/hospital/kiosk/register' },
];

export default function KioskHomePage() {
  const navigate = useNavigate();

  return (
    <div className="h-full flex flex-col">
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-5 py-6 text-white">
        <h1 className="text-2xl font-bold mb-1">自助服务终端</h1>
        <p className="text-sm text-blue-100">便捷就医 · 智慧服务</p>
        <div className="mt-3 flex items-center gap-2">
          <Bell size={16} className="flex-shrink-0" />
          <p className="text-xs text-blue-100 leading-tight">
            温馨提示：请携带好您的就诊卡或身份证
          </p>
        </div>
      </div>

      {/* 功能入口九宫格 */}
      <div className="flex-1 px-4 py-4">
        <h2 className="text-base font-bold text-slate-700 mb-3">请选择服务</h2>
        <div className="grid grid-cols-3 gap-3">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.label}
                onClick={() => {
                  navigate(s.path);
                  toast.success(`正在进入${s.label}`);
                }}
                className="flex flex-col items-center bg-white rounded-2xl p-3 shadow-md active:scale-95 transition-transform border border-slate-100"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-2 shadow-lg`}>
                  <Icon size={28} className="text-white" />
                </div>
                <span className="text-sm font-bold text-slate-700">{s.label}</span>
                <span className="text-[10px] text-slate-400 mt-0.5 text-center leading-tight">
                  {s.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 操作指引 */}
      <div className="px-4 pb-3">
        <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
          <h3 className="text-sm font-bold text-blue-700 mb-2">操作指引</h3>
          <div className="grid grid-cols-3 gap-2 text-xs text-blue-600">
            <div className="text-center">
              <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center mx-auto mb-1 text-blue-700 font-bold">1</div>
              <p className="text-[10px]">选择服务</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center mx-auto mb-1 text-blue-700 font-bold">2</div>
              <p className="text-[10px]">刷卡/扫码</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center mx-auto mb-1 text-blue-700 font-bold">3</div>
              <p className="text-[10px]">确认办理</p>
            </div>
          </div>
        </div>
      </div>

      {/* 紧急呼叫 */}
      <div className="px-4 pb-4">
        <button
          onClick={() => toast.info('正在呼叫工作人员，请稍候...')}
          className="w-full bg-red-50 text-red-600 rounded-xl py-3 flex items-center justify-center gap-2 font-bold border border-red-200 active:bg-red-100"
        >
          <PhoneCall size={20} />
          紧急呼叫工作人员
        </button>
      </div>
    </div>
  );
}
