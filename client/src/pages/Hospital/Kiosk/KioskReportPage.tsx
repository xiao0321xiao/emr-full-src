import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  FileText,
  Printer,
  Mail,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';

const reports = [
  { id: 1, name: '血常规检验报告', date: '2026-01-15', status: '已出', prints: 0, type: '检验' },
  { id: 2, name: '心电图检查报告', date: '2026-01-15', status: '已出', prints: 1, type: '检查' },
  { id: 3, name: '肝功能检验报告', date: '2026-01-14', status: '已出', prints: 0, type: '检验' },
  { id: 4, name: '胸部CT检查报告', date: '2026-01-14', status: '未出', prints: 0, type: '检查' },
  { id: 5, name: '尿常规检验报告', date: '2026-01-13', status: '已出', prints: 2, type: '检验' },
];

export default function KioskReportPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'readcard' | 'list' | 'preview'>('readcard');
  const [selectedReport, setSelectedReport] = useState<typeof reports[0] | null>(null);
  const [printing, setPrinting] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);

  const handleReadCard = () => {
    setStep('list');
  };

  const handlePreview = (report: typeof reports[0]) => {
    setSelectedReport(report);
    setStep('preview');
  };

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => {
      setPrinting(false);
      setPrintSuccess(true);
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 顶部 */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3">
        <div className="flex items-center mb-1">
          <button
            onClick={() => {
              if (step === 'readcard') navigate('/kiosk');
              else if (step === 'preview') setStep('list');
              else setStep('readcard');
            }}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-2"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="font-bold">报告打印</span>
        </div>
        <p className="text-xs text-blue-100 ml-10">检验检查报告自助打印</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* 读卡区域 */}
        {step === 'readcard' && (
          <div className="p-6">
            <h2 className="text-lg font-bold text-slate-800 text-center mb-6">请读取就诊卡</h2>
            
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl p-8 text-center mb-6 border-2 border-purple-200 border-dashed">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white flex items-center justify-center shadow-md">
                <FileText size={48} className="text-purple-600" />
              </div>
              <p className="text-base font-bold text-purple-800 mb-1">刷卡或扫码</p>
              <p className="text-sm text-purple-600">获取您的检查检验报告</p>
            </div>

            <div className="bg-blue-50 rounded-2xl p-4 mb-4 border border-blue-200">
              <h3 className="text-sm font-bold text-blue-700 mb-2">📋 报告说明</h3>
              <ul className="text-xs text-blue-600 space-y-1">
                <li>• 支持检验报告和检查报告打印</li>
                <li>• 每份报告可免费打印1次</li>
                <li>• 再次打印需收取工本费</li>
                <li>• 报告出具后会有短信通知</li>
              </ul>
            </div>

            <button
              onClick={handleReadCard}
              className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 rounded-2xl text-lg active:scale-98 shadow-lg"
            >
              模拟读卡（演示）
            </button>
          </div>
        )}

        {/* 报告列表 */}
        {step === 'list' && (
          <div className="p-4">
            <div className="bg-blue-50 rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-bold text-slate-800">张三</p>
                  <p className="text-xs text-slate-500">共 {reports.length} 份报告，{reports.filter(r => r.status === '已出').length} 份可打印</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">{reports.filter(r => r.status === '已出').length}</p>
                  <p className="text-xs text-slate-500">份可打印</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className={`rounded-2xl border-2 p-4 ${
                    report.status === '已出'
                      ? 'border-emerald-200 bg-emerald-50/50 active:scale-98 cursor-pointer'
                      : 'border-slate-200 bg-slate-50 opacity-60'
                  }`}
                  onClick={() => report.status === '已出' && handlePreview(report)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      report.status === '已出' ? 'bg-emerald-100' : 'bg-slate-200'
                    }`}>
                      <FileText size={24} className={report.status === '已出' ? 'text-emerald-600' : 'text-slate-400'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-base font-bold text-slate-800 truncate">{report.name}</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock size={12} />
                        <span>{report.date}</span>
                        <span>·</span>
                        <span>{report.type}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          report.status === '已出'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {report.status === '已出' ? <CheckCircle size={12} className="inline mr-0.5 -mt-0.5" /> : <AlertCircle size={12} className="inline mr-0.5 -mt-0.5" />}
                          {report.status}
                        </span>
                        <span className="text-xs text-slate-400">
                          已打印 {report.prints} 次
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 预览和打印 */}
        {step === 'preview' && selectedReport && (
          <div className="p-4">
            <h2 className="text-base font-bold text-slate-800 mb-3">{selectedReport.name}</h2>
            
            {/* 报告预览区域 */}
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 mb-4 shadow-sm">
              <div className="text-center mb-4 border-b border-dashed border-slate-200 pb-3">
                <h3 className="text-lg font-bold text-slate-800">人民医院</h3>
                <p className="text-sm text-slate-600">{selectedReport.name}</p>
                <p className="text-xs text-slate-400 mt-1">
                  报告编号：BG2026011500{selectedReport.id}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">姓名</span>
                    <span className="text-slate-800">张三</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">性别</span>
                    <span className="text-slate-800">男</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">年龄</span>
                    <span className="text-slate-800">35岁</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">科室</span>
                    <span className="text-slate-800">心内科</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
                <p className="text-xs font-bold text-slate-700 mb-2">检验/检查结果</p>
                <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600 space-y-1">
                  <div className="flex justify-between">
                    <span>白细胞计数 (WBC)</span>
                    <span className="text-emerald-600">6.5 ×10⁹/L</span>
                  </div>
                  <div className="flex justify-between">
                    <span>红细胞计数 (RBC)</span>
                    <span className="text-emerald-600">4.8 ×10¹²/L</span>
                  </div>
                  <div className="flex justify-between">
                    <span>血红蛋白 (HGB)</span>
                    <span className="text-emerald-600">148 g/L</span>
                  </div>
                  <div className="flex justify-between">
                    <span>血小板计数 (PLT)</span>
                    <span className="text-amber-600">220 ×10⁹/L</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2">
                  （仅为示例，实际报告以医院出具为准）
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-dashed border-slate-200 text-right text-xs text-slate-400">
                <p>报告日期：{selectedReport.date}</p>
                <p>医师：李检验</p>
              </div>
            </div>

            {/* 打印状态 */}
            {printSuccess ? (
              <div className="bg-emerald-50 rounded-2xl p-4 text-center border border-emerald-200 mb-4">
                <CheckCircle size={32} className="text-emerald-500 mx-auto mb-2" />
                <p className="text-base font-bold text-emerald-700">打印完成</p>
                <p className="text-xs text-emerald-600 mt-1">请在打印出口领取您的报告</p>
              </div>
            ) : printing ? (
              <div className="bg-blue-50 rounded-2xl p-4 text-center border border-blue-200 mb-4">
                <div className="w-10 h-10 mx-auto mb-2 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-base font-bold text-blue-700">正在打印...</p>
                <p className="text-xs text-blue-600 mt-1">请稍候，约需10秒</p>
              </div>
            ) : null}

            {/* 操作按钮 */}
            {!printSuccess && !printing && (
              <div className="space-y-3">
                <button
                  onClick={handlePrint}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-98 shadow-lg"
                >
                  <Printer size={20} />
                  打印报告
                </button>
                <button
                  className="w-full bg-emerald-50 text-emerald-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-emerald-200 active:scale-98"
                >
                  <Eye size={18} />
                  预览大图
                </button>
                <button
                  className="w-full bg-purple-50 text-purple-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-purple-200 active:scale-98"
                >
                  <Mail size={18} />
                  发送到邮箱
                </button>
              </div>
            )}

            {printSuccess && (
              <div className="space-y-3">
                <button
                  onClick={() => { setStep('list'); setPrintSuccess(false); setSelectedReport(null); }}
                  className="w-full bg-slate-100 text-slate-700 font-bold py-3.5 rounded-2xl active:scale-98"
                >
                  继续打印其他报告
                </button>
                <button
                  onClick={() => navigate('/kiosk')}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3.5 rounded-2xl active:scale-98 shadow-lg"
                >
                  返回首页
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
