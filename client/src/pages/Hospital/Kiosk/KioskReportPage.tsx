import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Printer,
  Mail,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  User,
  Image as ImageIcon,
} from 'lucide-react';
import * as api from '@client/src/api/his';
import type { HisDepartment, HisUser } from '@shared/api.interface';

interface ReportItem {
  id: string;
  name: string;
  date: string;
  status: '已出' | '未出';
  prints: number;
  type: '检验' | '检查';
  dept: string;
  doctorName: string;
}

function generateReports(depts: HisDepartment[], doctors: HisUser[]): ReportItem[] {
  const examItems = [
    { name: '胸部CT平扫', type: '检查' as const },
    { name: '心电图检查', type: '检查' as const },
    { name: '腹部彩超', type: '检查' as const },
  ];
  const labItems = [
    { name: '血常规检验', type: '检验' as const },
    { name: '肝功能检验', type: '检验' as const },
    { name: '尿常规检验', type: '检验' as const },
  ];
  const all = [...examItems, ...labItems];
  const today = new Date();
  return all.map((item, i) => {
    const dept = depts[i % Math.max(depts.length, 1)];
    const doc = doctors[i % Math.max(doctors.length, 1)];
    const date = new Date(today.getTime() - i * 24 * 3600 * 1000);
    return {
      id: `report-${i}`,
      name: item.name,
      date: date.toISOString().split('T')[0],
      status: i < 4 ? '已出' : '未出',
      prints: i === 1 ? 1 : 0,
      type: item.type,
      dept: dept?.name || '相关科室',
      doctorName: doc?.realName || '医师',
    };
  });
}

export default function KioskReportPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'readcard' | 'list' | 'preview'>('readcard');
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [printing, setPrinting] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [doctors, setDoctors] = useState<HisUser[]>([]);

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
    const cardNo = `CARD${Date.now().toString().slice(-8)}`;
    setCardNumber(cardNo);
    const generated = generateReports(departments, doctors);
    setReports(generated);
    setStep('list');
  };

  const handlePreview = (report: ReportItem) => {
    setSelectedReport(report);
    setStep('preview');
  };

  const handlePrint = () => {
    setPrinting(true);
    // Save print record to localStorage
    if (selectedReport) {
      try {
        const existing = JSON.parse(localStorage.getItem('kiosk_prints') || '[]');
        existing.push({
          reportId: selectedReport.id,
          reportName: selectedReport.name,
          cardNumber,
          printedAt: new Date().toISOString(),
        });
        localStorage.setItem('kiosk_prints', JSON.stringify(existing));
      } catch {
        // ignore
      }
    }
    setTimeout(() => {
      setPrinting(false);
      setPrintSuccess(true);
    }, 2000);
  };

  const handleExportImage = () => {
    const node = document.querySelector('[data-print-content]') || document.querySelector('.print-content');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '检验报告' }).catch(() => {});
      }).catch(() => {});
      return;
    }
    // fallback：报告预览卡片
    const card = document.querySelector('.bg-white.border-2.border-slate-200.rounded-2xl');
    if (card instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(card, { fileName: '检验报告' }).catch(() => {});
      }).catch(() => {});
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 顶部 */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3">
        <div className="flex items-center mb-1">
          <button
            onClick={() => {
              if (step === 'readcard') navigate('/hospital/kiosk');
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
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center">
                    <User size={20} className="text-blue-700" />
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-800">就诊卡用户</p>
                    <p className="text-xs text-slate-500">共 {reports.length} 份报告，{reports.filter((r) => r.status === '已出').length} 份可打印</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">{reports.filter((r) => r.status === '已出').length}</p>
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
                          {report.status === '已出'
                            ? <><CheckCircle size={12} className="inline mr-0.5 -mt-0.5" />已出</>
                            : <><AlertCircle size={12} className="inline mr-0.5 -mt-0.5" />未出</>}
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
                <h3 className="text-lg font-bold text-slate-800">医院检查报告</h3>
                <p className="text-sm text-slate-600">{selectedReport.name}</p>
                <p className="text-xs text-slate-400 mt-1">
                  报告编号：BG{Date.now().toString().slice(-8)}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">姓名</span>
                    <span className="text-slate-800">就诊卡用户</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">卡号</span>
                    <span className="text-slate-800 font-mono">{cardNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">科室</span>
                    <span className="text-slate-800">{selectedReport.dept}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">报告类型</span>
                    <span className="text-slate-800">{selectedReport.type}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
                <p className="text-xs font-bold text-slate-700 mb-2">检验/检查结果</p>
                <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600 space-y-1">
                  {selectedReport.type === '检验' ? (
                    <>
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
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <span>检查部位</span>
                        <span>胸部</span>
                      </div>
                      <div className="flex justify-between">
                        <span>扫描方式</span>
                        <span>平扫</span>
                      </div>
                      <div className="flex justify-between">
                        <span>层厚</span>
                        <span>5mm</span>
                      </div>
                      <div className="text-slate-500 mt-2">
                        影像所见：双肺纹理清晰，未见明显异常密度影。
                      </div>
                    </>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 mt-2">
                  （本报告仅作参考，以医院出具的正式报告为准）
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-dashed border-slate-200 text-right text-xs text-slate-400">
                <p>报告日期：{selectedReport.date}</p>
                <p>医师：{selectedReport.doctorName}</p>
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
                <div className="w-10 h-10 mx-auto mb-2 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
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
                  onClick={handleExportImage}
                  className="w-full bg-slate-50 text-slate-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-slate-200 active:scale-98"
                >
                  <ImageIcon size={18} />
                  导出图片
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
                  onClick={() => navigate('/hospital/kiosk')}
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
