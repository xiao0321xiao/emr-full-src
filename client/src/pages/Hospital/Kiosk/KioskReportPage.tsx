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
  X,
} from 'lucide-react';
import * as api from '@client/src/api/his';
import type { HisDepartment, HisUser } from '@shared/api.interface';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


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
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [step, setStep] = useState<'readcard' | 'list' | 'preview'>('readcard');
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [printing, setPrinting] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [doctors, setDoctors] = useState<HisUser[]>([]);
  const [showFullPreview, setShowFullPreview] = useState(false);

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

  const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
  const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const report = selectedReport;
    if (!report) return '';
    const reportNo = `BG${Date.now().toString().slice(-8)}`;
    const sigUrl = getSignatureByName(report.doctorName, 'doctor');

    // 检验/检查项目表格
    let itemsHtml = '';
    if (report.type === '检验') {
      const labItems = [
        { name: '白细胞计数 (WBC)', result: '6.5', ref: '4.0-10.0', unit: '×10⁹/L', status: 'normal' },
        { name: '红细胞计数 (RBC)', result: '4.8', ref: '4.0-5.5', unit: '×10¹²/L', status: 'normal' },
        { name: '血红蛋白 (HGB)', result: '148', ref: '120-160', unit: 'g/L', status: 'normal' },
        { name: '血小板计数 (PLT)', result: '220', ref: '100-300', unit: '×10⁹/L', status: 'normal' },
        { name: '中性粒细胞百分比 (NEUT%)', result: '62.3', ref: '50-70', unit: '%', status: 'normal' },
        { name: '淋巴细胞百分比 (LYMPH%)', result: '28.5', ref: '20-40', unit: '%', status: 'normal' },
        { name: '单核细胞百分比 (MONO%)', result: '6.8', ref: '3-10', unit: '%', status: 'normal' },
        { name: '嗜酸性粒细胞百分比 (EO%)', result: '2.1', ref: '0.5-5', unit: '%', status: 'normal' },
        { name: '嗜碱性粒细胞百分比 (BASO%)', result: '0.3', ref: '0-1', unit: '%', status: 'normal' },
      ];
      itemsHtml = `
        <table class="report-table">
          <thead>
            <tr>
              <th style="width:40%;">项目名称</th>
              <th style="width:20%;">结果</th>
              <th style="width:25%;">参考范围</th>
              <th style="width:15%;">单位</th>
            </tr>
          </thead>
          <tbody>
            ${labItems.map((item) => `
              <tr>
                <td>${escapeHtml(item.name)}</td>
                <td class="result-${item.status}">${item.result}</td>
                <td>${item.ref}</td>
                <td>${item.unit}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else {
      // 检查报告
      itemsHtml = `
        <div class="exam-section">
          <div class="exam-label">检查部位：</div>
          <div class="exam-value">胸部</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">扫描方式：</div>
          <div class="exam-value">平扫</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">层厚：</div>
          <div class="exam-value">5mm</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">影像所见：</div>
          <div class="exam-value">双肺纹理清晰，未见明显异常密度影。纵隔居中，心影形态大小正常。双侧胸腔未见积液。胸膜未见增厚。骨性胸廓未见明显异常。</div>
        </div>
        <div class="exam-section">
          <div class="exam-label">诊断意见：</div>
          <div class="exam-value exam-conclusion">胸部CT平扫未见明显异常。</div>
        </div>
      `;
    }

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>检验报告单</title>
<style>
  @page { size: A4 portrait; margin: 18mm 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 13px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 18px; border-bottom: 2px solid #2563eb; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1e3a8a; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e3a8a; margin: 10px 0 20px 0; letter-spacing: 0.25em; }
  .report-subtitle { text-align: center; font-size: 15px; color: #1e293b; margin-top: -10px; margin-bottom: 18px; }
  .report-no { text-align: center; font-size: 12px; color: #64748b; margin-bottom: 18px; }
  .patient-info { border: 1px solid #cbd5e1; border-radius: 4px; padding: 10px 14px; margin-bottom: 18px; background: #f8fafc; font-size: 13px; }
  .patient-info-row { display: flex; flex-wrap: wrap; gap: 8px 24px; }
  .patient-info-item { display: flex; gap: 4px; }
  .patient-info-label { color: #64748b; }
  .patient-info-value { color: #1e293b; font-weight: 500; }
  .report-table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 18px; }
  .report-table th, .report-table td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; vertical-align: middle; }
  .report-table th { background: #eff6ff; font-weight: bold; color: #1e40af; text-align: center; }
  .result-normal { color: #1a202c; font-weight: 500; }
  .result-high { color: #dc2626; font-weight: bold; }
  .result-low { color: #2563eb; font-weight: bold; }
  .exam-section { margin-bottom: 10px; display: flex; gap: 8px; font-size: 13px; line-height: 1.8; }
  .exam-label { flex-shrink: 0; color: #64748b; width: 90px; }
  .exam-value { flex: 1; color: #1a202c; }
  .exam-conclusion { font-weight: bold; color: #1e3a8a; }
  .print-footer-note { font-size: 11px; color: #94a3b8; text-align: center; margin: 16px 0; font-style: italic; }
  .print-sign-area { margin-top: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
  .print-sign-block { text-align: center; }
  .print-sign-line { width: 140px; border-top: 1px solid #475569; margin: 0 auto 6px auto; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #1e293b; margin-bottom: 2px; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; margin: 0 auto; display: block; }
  .print-sign-date { font-size: 11px; color: #64748b; margin-top: 2px; }
  .report-bottom { margin-top: 20px; display: flex; justify-content: space-between; font-size: 12px; color: #475569; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>报告类型：${escapeHtml(report.type)}</div>
      <div>报告编号：${reportNo}</div>
    </div>
  </div>
  <h1 class="print-title">检验报告单</h1>
  <div class="report-subtitle">${escapeHtml(report.name)}</div>
  <div class="report-no">第 ${report.prints + 1} 次打印 &nbsp;·&nbsp; 打印时间：${new Date().toLocaleString('zh-CN', { hour12: false })}</div>
  <div class="patient-info">
    <div class="patient-info-row">
      <div class="patient-info-item"><span class="patient-info-label">姓名：</span><span class="patient-info-value">就诊卡用户</span></div>
      <div class="patient-info-item"><span class="patient-info-label">卡号：</span><span class="patient-info-value">${escapeHtml(cardNumber)}</span></div>
      <div class="patient-info-item"><span class="patient-info-label">科室：</span><span class="patient-info-value">${escapeHtml(report.dept)}</span></div>
      <div class="patient-info-item"><span class="patient-info-label">报告日期：</span><span class="patient-info-value">${escapeHtml(report.date)}</span></div>
      <div class="patient-info-item"><span class="patient-info-label">医生：</span><span class="patient-info-value">${escapeHtml(report.doctorName)}</span></div>
    </div>
  </div>
  ${itemsHtml}
  <div class="print-footer-note">（本报告仅作参考，以医院出具的正式报告为准）</div>
  <div class="report-bottom">
    <span>检验/检查日期：${escapeHtml(report.date)}</span>
    <span>审核日期：${escapeHtml(report.date)}</span>
  </div>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">检验/检查技师</div>
      <div class="print-sign-line"></div>
      <div class="print-sign-date">${report.date}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">报告医生签名</div>
      <img src="${sigUrl}" class="print-sign-img" alt="签名" />
      <div class="print-sign-name">${escapeHtml(report.doctorName)}</div>
      <div class="print-sign-date">${report.date}</div>
    </div>
    <div class="print-sign-block">
      <div class="print-sign-label">审核医生</div>
      <div class="print-sign-line"></div>
      <div class="print-sign-date">${report.date}</div>
    </div>
  </div>
</body></html>
    `;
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
    // 同源 A4 渲染打印
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setPrinting(false);
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        setPrinting(false);
        setPrintSuccess(true);
      }, 300);
    };
  };

  const handleExportImage = () => {
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '检验报告单' });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  const handleViewReport = () => {
    setShowFullPreview(true);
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
                  onClick={handleViewReport}
                  className="w-full bg-emerald-50 text-emerald-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-emerald-200 active:scale-98"
                >
                  <Eye size={18} />
                  查看报告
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

      {/* 全屏 A4 预览模式 */}
      {showFullPreview && selectedReport && (
        <div className="fixed inset-0 z-50 bg-slate-900/90 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-800 text-white">
            <span className="font-bold">A4 报告预览</span>
            <button
              onClick={() => setShowFullPreview(false)}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-auto flex items-start justify-center p-6 bg-slate-100">
            <iframe
              title="检验报告单预览"
              srcDoc={buildPrintHtml()}
              className="bg-white shadow-2xl border-0"
              style={{ width: '794px', minHeight: '1123px' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
