import { useState, useMemo, useEffect } from 'react';
import {
  QrCode,
  CheckCircle2,
  Clock,
  User,
  Pill,
  PackageCheck,
  History,
  ScanLine,
  CheckSquare,
  Square,
  Printer,
  Image as ImageIcon,
  Eye,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  getPrescriptions,
  updatePrescriptionStatus,
  subscribePrescriptions,
  updateInventoryQty,
  findInventoryItemByName,
  type PharmacyOrder,
} from '@client/src/utils/pharmacy-data';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface DispenseDrug {
  id: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  checked: boolean;
}

const WINDOWS = ['1号窗口', '2号窗口', '3号窗口', '4号窗口'];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function DispensePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [orders, setOrders] = useState<PharmacyOrder[]>(() => getPrescriptions());
  const [scanCode, setScanCode] = useState('');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [drugs, setDrugs] = useState<DispenseDrug[]>([]);
  const [currentPharmacist, setCurrentPharmacist] = useState(() => {
    try {
      const raw = localStorage.getItem('pis_current_staff');
      if (raw) return JSON.parse(raw).name || '';
    } catch { /* ignore */ }
    return '';
  });

  // 订阅共享处方数据变化
  useEffect(() => {
    const unsubscribe = subscribePrescriptions((updated) => {
      setOrders(updated);
    });
    return unsubscribe;
  }, []);

  // 待发药：status = picking（已调配）
  const waiting = useMemo(() => orders.filter((o) => o.status === 'picking'), [orders]);
  const dispensed = useMemo(() => orders.filter((o) => o.status === 'dispensed'), [orders]);
  const currentOrder = useMemo(
    () => orders.find((o) => o.id === currentId) || null,
    [orders, currentId],
  );
  const [viewMode, setViewMode] = useState(false);

  const allChecked = drugs.length > 0 && drugs.every((d) => d.checked);

  const windowStats = useMemo(() => {
    return WINDOWS.map((w) => {
      const windowNum = parseInt(w, 10);
      const todayDispensed = dispensed.filter((o) => {
        const d = o.dispensedAt || '';
        return o.window === windowNum && d.startsWith(new Date().toISOString().slice(0, 10));
      }).length;
      const working = waiting.some((o) => o.window === windowNum);
      return {
        windowNo: w,
        count: todayDispensed,
        status: working ? '工作中' : todayDispensed > 0 ? '工作中' : '空闲',
      };
    });
  }, [waiting, dispensed]);

  const loadOrder = (order: PharmacyOrder) => {
    setCurrentId(order.id);
    setDrugs(
      order.drugItems.map((d) => ({
        id: d.id,
        name: d.drugName,
        spec: d.spec,
        qty: d.quantity,
        unit: d.unit,
        checked: false,
      })),
    );
    updatePrescriptionStatus(order.id, 'picking');
  };

  const handleScan = () => {
    if (!scanCode.trim()) {
      toast.error('请输入处方单号');
      return;
    }
    // 按 prescriptionNo 或 id 查找
    const found = waiting.find(
      (o) => o.prescriptionNo === scanCode.trim() || o.id === scanCode.trim(),
    );
    if (found) {
      loadOrder(found);
      toast.success(`已载入处方 ${found.prescriptionNo}`);
    } else {
      toast.error('未找到该处方号（可能尚未调配）');
    }
    setScanCode('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleScan();
  };

  const toggleDrug = (id: string) => {
    setDrugs((prev) => prev.map((d) => (d.id === id ? { ...d, checked: !d.checked } : d)));
  };

  const checkAll = () => {
    setDrugs((prev) => prev.map((d) => ({ ...d, checked: true })));
  };

  const handleDispense = () => {
    if (!currentId) return;
    if (!allChecked) {
      toast.error('请先核对所有药品');
      return;
    }
    updatePrescriptionStatus(currentId, 'dispensed', {
      pharmacistName: currentPharmacist || '药师',
      dispensedAt: new Date().toISOString(),
    });
    // 扣减库存：按药品名称匹配库存项
    for (const drug of drugs) {
      const invItem = findInventoryItemByName(drug.name);
      if (invItem) {
        updateInventoryQty(invItem.drugKey, -drug.qty);
      }
    }
    toast.success('发药确认完成，库存已扣减');
    setCurrentId(null);
    setDrugs([]);
  };

  // 点击排队列表中的项载入
  const handlePickFromQueue = (order: PharmacyOrder) => {
    loadOrder(order);
  };

  const buildPrintHtml = (): string => {
    if (!currentOrder) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const pharmacistSig = getSignatureByName(currentPharmacist || currentOrder.pharmacistName || '', 'doctor');
    const checkerSig = getSignatureByName(currentOrder.pharmacistName || '', 'doctor');

    const drugsHtml = drugs.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px;">暂无药品</td></tr>'
      : drugs.map((drug: DispenseDrug) => {
          return `
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;color:#334155;font-weight:500;">${drug.name.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${drug.spec.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;font-weight:600;">${drug.qty} ${drug.unit.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">—</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">—</td>
            </tr>
          `;
        }).join('');

    const dispenseTime = currentOrder.dispensedAt
      ? new Date(currentOrder.dispensedAt).toLocaleString('zh-CN', { hour12: false })
      : new Date().toLocaleString('zh-CN', { hour12: false });

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>发药核对单</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; }
  .print-table th { background: #f1f5f9; padding: 8px; border: 1px solid #cbd5e1; font-size: 13px; font-weight: 600; color: #475569; text-align: center; }
  .print-table td { border: 1px solid #e2e8f0; }
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>处方号：${currentOrder.prescriptionNo}</div>
      <div>发药窗口：${currentOrder.window}号窗口</div>
    </div>
  </div>
  <h1 class="print-title">发药核对单</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">处方信息</div>
      <div class="print-info-grid">
        <div><span class="label">患者姓名：</span>${currentOrder.patient}</div>
        <div><span class="label">科室：</span>${currentOrder.dept || '—'}</div>
        <div><span class="label">窗口：</span>${currentOrder.window}号窗口</div>
        <div><span class="label">处方号：</span>${currentOrder.prescriptionNo}</div>
        <div><span class="label">药品数量：</span>${drugs.length} 种</div>
        <div><span class="label">发药时间：</span>${dispenseTime}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">药品明细</div>
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:30%;">药品名称</th>
            <th style="width:20%;">规格</th>
            <th style="width:15%;">数量</th>
            <th style="width:18%;">批号</th>
            <th style="width:17%;">有效期</th>
          </tr>
        </thead>
        <tbody>${drugsHtml}</tbody>
      </table>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>发药人</div>
        <img src="${pharmacistSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${currentPharmacist || currentOrder.pharmacistName || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>核对人</div>
        <img src="${checkerSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${currentOrder.pharmacistName || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>发药时间</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${dispenseTime}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!currentOrder) {
      toast.error('请先选择处方');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
    if (!currentOrder) {
      toast.error('请先选择处方');
      return;
    }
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
          return exportA4PagedImages(body, { fileName: '发药核对单' });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const waitTime = (createdAt: string): string => {
    const diff = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
    if (diff < 1) return '刚刚';
    return `${diff}分`;
  };

  return (
    <div className="space-y-4">
      {/* 发药窗口状态 */}
      <div>
        <h3 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
          <PackageCheck size={16} className="text-blue-600" />
          发药窗口状态
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {windowStats.map((w) => (
            <div
              key={w.windowNo}
              className={`bg-white rounded-lg p-3 shadow-sm border ${
                w.status === '工作中' ? 'border-emerald-200' : 'border-slate-100'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-slate-700">{w.windowNo}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    w.status === '工作中'
                      ? 'bg-emerald-100 text-emerald-600'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {w.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <User size={12} />
                {w.status === '工作中' ? '发药中' : '—'}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>今日 {w.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* 排队列表 */}
        <div className="col-span-2 bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Clock size={16} className="text-amber-500" />
              待发药排队
            </h3>
            <Badge className="bg-amber-100 text-amber-700 border-0">{waiting.length} 张</Badge>
          </div>
          <div className="divide-y divide-slate-50 max-h-[500px] overflow-y-auto">
            {waiting.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-sm">暂无待发药处方</div>
            ) : (
              waiting.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handlePickFromQueue(item)}
                  className={`p-3 hover:bg-slate-50 cursor-pointer ${
                    currentId === item.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-blue-600">{item.prescriptionNo}</span>
                    <span className="text-xs text-slate-400">{item.window}号窗口</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <User size={14} className="text-slate-400" />
                      {item.patient}
                    </span>
                    <span className="text-xs text-amber-600 flex items-center gap-1">
                      <Clock size={12} />
                      等候{waitTime(item.createdAt)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    <Pill size={12} className="inline mr-1 -mt-0.5" />
                    {item.drugItems.length} 种药品
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 发药核对区 */}
        <div className="col-span-3 space-y-4">
          {/* 扫码区 */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
            <h3 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
              <ScanLine size={16} className="text-blue-600" />
              处方扫码发药
            </h3>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <QrCode size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="扫码或输入处方单号，按回车确认"
                  className="pl-10 h-10 text-base"
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
              <Button size="default" onClick={handleScan}>
                载入处方
              </Button>
            </div>
          </div>

          {/* 药品核对 */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <CheckSquare size={16} className="text-emerald-600" />
                药品核对 - 当前处方
              </h3>
              {drugs.length > 0 && (
                <button onClick={checkAll} className="text-xs text-blue-600 hover:underline">
                  全部核对
                </button>
              )}
            </div>

            {!currentOrder ? (
              <div className="py-16 text-center text-slate-400 text-sm">请扫码或从左侧选择处方</div>
            ) : (
              <>
                {/* 处方信息 */}
                <div className="px-3 py-2 bg-blue-50 text-sm grid grid-cols-4 gap-2">
                  <div>
                    <span className="text-slate-500 text-xs">处方号：</span>
                    <span className="text-blue-700 font-mono">{currentOrder.prescriptionNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs">患者：</span>
                    <span className="text-slate-700">{currentOrder.patient}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs">科室：</span>
                    <span className="text-slate-700">{currentOrder.dept}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs">窗口：</span>
                    <span className="text-slate-700">{currentOrder.window}号窗口</span>
                  </div>
                </div>

                {/* 药品清单 */}
                <div className="divide-y divide-slate-50">
                  {drugs.map((drug) => (
                    <div
                      key={drug.id}
                      onClick={() => toggleDrug(drug.id)}
                      className={`px-3 py-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50 ${
                        drug.checked ? 'bg-emerald-50/50' : ''
                      }`}
                    >
                      {drug.checked ? (
                        <CheckSquare size={20} className="text-emerald-600 flex-shrink-0" />
                      ) : (
                        <Square size={20} className="text-slate-300 flex-shrink-0" />
                      )}
                      <Pill size={18} className={drug.checked ? 'text-emerald-600' : 'text-blue-500'} />
                      <div className="flex-1">
                        <p className="text-sm text-slate-700 font-medium">{drug.name}</p>
                        <p className="text-xs text-slate-400">{drug.spec}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-700">
                          {drug.qty}{' '}
                          <span className="text-xs font-normal text-slate-500">{drug.unit}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 底部操作 */}
                <div className="px-3 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2">
                  <span className="text-sm text-slate-600">
                    已核对{' '}
                    <span className="font-bold text-emerald-600">
                      {drugs.filter((d) => d.checked).length}
                    </span>{' '}
                    / {drugs.length} 项
                  </span>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handlePrint}>
                      <Printer className="w-4 h-4 mr-1" />
                      打印
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleExportImage}>
                      <ImageIcon className="w-4 h-4 mr-1" />
                      导出图片
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
                      <Eye className="w-4 h-4 mr-1" />
                      查看
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      disabled={!allChecked}
                      className={allChecked ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                      onClick={handleDispense}
                    >
                      <PackageCheck size={16} className="mr-1" />
                      确认发药
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 发药历史 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50">
          <h3 className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <History size={16} className="text-slate-500" />
            今日发药历史
          </h3>
        </div>
        <table className="w-full text-sm">
          <thead className="text-xs text-slate-500 bg-slate-50/50">
            <tr>
              <th className="text-left py-2 px-3 font-medium">处方号</th>
              <th className="text-left py-2 px-3 font-medium">患者</th>
              <th className="text-center py-2 px-3 font-medium">药品数</th>
              <th className="text-left py-2 px-3 font-medium">窗口</th>
              <th className="text-left py-2 px-3 font-medium">药师</th>
              <th className="text-left py-2 px-3 font-medium">发药时间</th>
              <th className="text-center py-2 px-3 font-medium">状态</th>
            </tr>
          </thead>
          <tbody>
            {dispensed.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                  暂无发药记录
                </td>
              </tr>
            ) : (
              dispensed.map((h) => (
                <tr key={h.id} className="border-t border-slate-50 hover:bg-slate-50">
                  <td className="py-2 px-3 font-mono text-xs text-blue-600">{h.prescriptionNo}</td>
                  <td className="py-2 px-3 text-slate-700">{h.patient}</td>
                  <td className="py-2 px-3 text-center text-slate-600">{h.drugItems.length}</td>
                  <td className="py-2 px-3 text-slate-600">{h.window}号窗口</td>
                  <td className="py-2 px-3 text-slate-600">{h.pharmacistName || '—'}</td>
                  <td className="py-2 px-3 text-slate-500 text-xs">
                    {h.dispensedAt ? new Date(h.dispensedAt).toLocaleTimeString() : '—'}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <CheckCircle2 size={16} className="text-emerald-500 mx-auto" />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* 查看模式全屏覆盖 */}
      {viewMode && currentOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览</span>
              <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={() => setViewMode(false)}>
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden shadow-2xl">
              <iframe
                title="A4 预览"
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: '70vh' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
