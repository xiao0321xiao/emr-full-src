import { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { useLocalStorage, genId } from './utils/useLocalStorage';

interface DispenseDrug {
  id: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
}

interface DispenseOrder {
  id: string;
  patient: string;
  dept: string;
  doctorName: string;
  windowNo: string;
  drugs: DispenseDrug[];
  status: 'pending' | 'dispensing' | 'dispensed';
  pharmacistName?: string;
  dispensedAt?: string;
  createdAt: string;
}

const STORAGE_KEY = 'pis_dispense_orders';

const WINDOWS = ['1号窗口', '2号窗口', '3号窗口', '4号窗口'];

export default function DispensePage() {
  const [orders, setOrders] = useLocalStorage<DispenseOrder[]>(STORAGE_KEY, []);
  const [scanCode, setScanCode] = useState('');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [drugs, setDrugs] = useState<(DispenseDrug & { checked: boolean })[]>([]);
  const [currentPharmacist, setCurrentPharmacist] = useState(() => {
    try {
      const raw = localStorage.getItem('pis_current_staff');
      if (raw) return JSON.parse(raw).name || '';
    } catch { /* ignore */ }
    return '';
  });

  const waiting = useMemo(() => orders.filter((o) => o.status === 'pending'), [orders]);
  const dispensed = useMemo(() => orders.filter((o) => o.status === 'dispensed'), [orders]);
  const currentOrder = useMemo(() => orders.find((o) => o.id === currentId) || null, [orders, currentId]);

  const allChecked = drugs.length > 0 && drugs.every((d) => d.checked);

  const windowStats = useMemo(() => {
    return WINDOWS.map((w) => {
      const todayDispensed = dispensed.filter((o) => {
        const d = o.dispensedAt || '';
        return o.windowNo === w && d.startsWith(new Date().toISOString().slice(0, 10));
      }).length;
      const working = waiting.some((o) => o.windowNo === w);
      return {
        windowNo: w,
        count: todayDispensed,
        status: working ? '工作中' : (todayDispensed > 0 ? '工作中' : '空闲'),
      };
    });
  }, [waiting, dispensed]);

  const handleScan = () => {
    if (!scanCode.trim()) {
      toast.error('请输入处方单号');
      return;
    }
    // 查找匹配的处方
    const found = waiting.find((o) => o.id === scanCode.trim());
    if (found) {
      setCurrentId(found.id);
      setDrugs(found.drugs.map((d) => ({ ...d, checked: false })));
      setOrders((prev) => prev.map((o) => (o.id === found.id ? { ...o, status: 'dispensing' } : o)));
      toast.success(`已载入处方 ${found.id}`);
    } else {
      toast.error('未找到该处方号');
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
    setOrders((prev) =>
      prev.map((o) =>
        o.id === currentId
          ? {
              ...o,
              status: 'dispensed',
              pharmacistName: currentPharmacist || '药师',
              dispensedAt: new Date().toISOString(),
            }
          : o,
      ),
    );
    toast.success('发药确认完成');
    setCurrentId(null);
    setDrugs([]);
  };

  // 点击排队列表中的项载入
  const handlePickFromQueue = (order: DispenseOrder) => {
    setCurrentId(order.id);
    setDrugs(order.drugs.map((d) => ({ ...d, checked: false })));
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'dispensing' } : o)));
  };

  // 演示：新增一张待发药处方
  const handleAddDemo = () => {
    const demo: DispenseOrder = {
      id: 'RX' + Date.now().toString().slice(-8),
      patient: '演示患者',
      dept: '内科',
      doctorName: '—',
      windowNo: WINDOWS[Math.floor(Math.random() * WINDOWS.length)],
      drugs: [
        { id: genId('d'), name: '阿莫西林胶囊', spec: '0.25g*24粒', qty: 2, unit: '盒' },
        { id: genId('d'), name: '布洛芬缓释胶囊', spec: '0.3g*20粒', qty: 1, unit: '盒' },
      ],
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [demo, ...prev]);
    toast.success('已新增一张待发药处方');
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
                    w.status === '工作中' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'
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
        <div className="mt-2">
          <Button size="sm" variant="outline" onClick={handleAddDemo}>
            + 新增待发药处方（演示）
          </Button>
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
                    <span className="text-xs font-mono text-blue-600">{item.id}</span>
                    <span className="text-xs text-slate-400">{item.windowNo}</span>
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
                    {item.drugs.length} 种药品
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
              <Button size="default" onClick={handleScan}>载入处方</Button>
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
              <div className="py-16 text-center text-slate-400 text-sm">
                请扫码或从左侧选择处方
              </div>
            ) : (
              <>
                {/* 处方信息 */}
                <div className="px-3 py-2 bg-blue-50 text-sm grid grid-cols-4 gap-2">
                  <div>
                    <span className="text-slate-500 text-xs">处方号：</span>
                    <span className="text-blue-700 font-mono">{currentOrder.id}</span>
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
                    <span className="text-slate-700">{currentOrder.windowNo}</span>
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
                          {drug.qty} <span className="text-xs font-normal text-slate-500">{drug.unit}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 底部操作 */}
                <div className="px-3 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    已核对 <span className="font-bold text-emerald-600">{drugs.filter((d) => d.checked).length}</span> / {drugs.length} 项
                  </span>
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
                  <td className="py-2 px-3 font-mono text-xs text-blue-600">{h.id}</td>
                  <td className="py-2 px-3 text-slate-700">{h.patient}</td>
                  <td className="py-2 px-3 text-center text-slate-600">{h.drugs.length}</td>
                  <td className="py-2 px-3 text-slate-600">{h.windowNo}</td>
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
    </div>
  );
}
