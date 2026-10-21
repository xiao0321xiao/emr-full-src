import { useState } from 'react';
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
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';

interface WaitingItem {
  id: string;
  patient: string;
  drugCount: number;
  waitTime: string;
  windowNo: string;
}

interface WindowStatus {
  windowNo: string;
  currentPatient: string | null;
  dispensed: number;
  avgTime: string;
  status: '工作中' | '空闲' | '暂停';
}

const waitingList: WaitingItem[] = [
  { id: 'RX20260115021', patient: '张三', drugCount: 3, waitTime: '5分', windowNo: '1号' },
  { id: 'RX20260115022', patient: '李四', drugCount: 2, waitTime: '3分', windowNo: '1号' },
  { id: 'RX20260115023', patient: '王五', drugCount: 5, waitTime: '8分', windowNo: '2号' },
  { id: 'RX20260115024', patient: '赵六', drugCount: 2, waitTime: '2分', windowNo: '3号' },
  { id: 'RX20260115025', patient: '钱七', drugCount: 4, waitTime: '6分', windowNo: '2号' },
  { id: 'RX20260115026', patient: '孙八', drugCount: 1, waitTime: '1分', windowNo: '4号' },
];

const windowList: WindowStatus[] = [
  { windowNo: '1号窗口', currentPatient: '张三', dispensed: 85, avgTime: '2.3分', status: '工作中' },
  { windowNo: '2号窗口', currentPatient: '王五', dispensed: 78, avgTime: '2.5分', status: '工作中' },
  { windowNo: '3号窗口', currentPatient: '赵六', dispensed: 92, avgTime: '2.1分', status: '工作中' },
  { windowNo: '4号窗口', currentPatient: null, dispensed: 60, avgTime: '2.8分', status: '空闲' },
  { windowNo: '5号窗口', currentPatient: null, dispensed: 0, avgTime: '—', status: '暂停' },
  { windowNo: '6号窗口', currentPatient: null, dispensed: 45, avgTime: '2.6分', status: '空闲' },
];

const currentDispense = {
  id: 'RX20260115021',
  patient: '张三',
  dept: '内科',
  doctor: '李主任',
  window: '1号窗口',
  drugs: [
    { id: 1, name: '阿莫西林胶囊', spec: '0.25g*24粒', qty: 2, unit: '盒', checked: false },
    { id: 2, name: '布洛芬缓释胶囊', spec: '0.3g*20粒', qty: 1, unit: '盒', checked: false },
    { id: 3, name: '复方甘草片', spec: '100片', qty: 1, unit: '瓶', checked: false },
  ],
};

const dispenseHistory = [
  { id: 'RX20260115015', patient: '周**', time: '10:45:32', drugs: 2, window: '1号窗口', pharmacist: '王药师' },
  { id: 'RX20260115014', patient: '吴**', time: '10:42:18', drugs: 4, window: '2号窗口', pharmacist: '李药师' },
  { id: 'RX20260115013', patient: '郑**', time: '10:38:56', drugs: 1, window: '3号窗口', pharmacist: '张药师' },
  { id: 'RX20260115012', patient: '冯**', time: '10:35:20', drugs: 3, window: '1号窗口', pharmacist: '王药师' },
  { id: 'RX20260115011', patient: '陈**', time: '10:31:45', drugs: 2, window: '4号窗口', pharmacist: '刘药师' },
];

const statusColor: Record<string, string> = {
  工作中: 'bg-emerald-100 text-emerald-600',
  空闲: 'bg-blue-100 text-blue-600',
  暂停: 'bg-slate-100 text-slate-500',
};

export default function DispensePage() {
  const [scanCode, setScanCode] = useState('');
  const [drugs, setDrugs] = useState(currentDispense.drugs);
  const allChecked = drugs.every((d) => d.checked);

  const toggleDrug = (id: number) => {
    setDrugs((prev) => prev.map((d) => (d.id === id ? { ...d, checked: !d.checked } : d)));
  };

  const checkAll = () => {
    setDrugs((prev) => prev.map((d) => ({ ...d, checked: true })));
  };

  return (
    <div className="space-y-4">
      {/* 发药窗口状态 */}
      <div>
        <h3 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
          <PackageCheck size={16} className="text-blue-600" />
          发药窗口状态
        </h3>
        <div className="grid grid-cols-6 gap-3">
          {windowList.map((w) => (
            <div
              key={w.windowNo}
              className={`bg-white rounded-lg p-3 shadow-sm border ${
                w.status === '工作中' ? 'border-emerald-200' : 'border-slate-100'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-slate-700">{w.windowNo}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${statusColor[w.status]}`}>
                  {w.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                <User size={12} />
                {w.currentPatient || '—'}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>已发 {w.dispensed}</span>
                <span>平均 {w.avgTime}</span>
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
            <Badge className="bg-amber-100 text-amber-700 border-0">{waitingList.length} 张</Badge>
          </div>
          <div className="divide-y divide-slate-50 max-h-[500px] overflow-y-auto">
            {waitingList.map((item, index) => (
              <div
                key={item.id}
                className={`p-3 hover:bg-slate-50 cursor-pointer ${index === 0 ? 'bg-blue-50' : ''}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-blue-600">{item.id}</span>
                  <span className="text-xs text-slate-400">{item.windowNo}窗口</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                    <User size={14} className="text-slate-400" />
                    {item.patient}
                  </span>
                  <span className="text-xs text-amber-600 flex items-center gap-1">
                    <Clock size={12} />
                    等候{item.waitTime}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  <Pill size={12} className="inline mr-1 -mt-0.5" />
                  {item.drugCount} 种药品
                </div>
              </div>
            ))}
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
                />
              </div>
              <Button size="default">确认发药</Button>
            </div>
          </div>

          {/* 药品核对 */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <CheckSquare size={16} className="text-emerald-600" />
                药品核对 - 当前处方
              </h3>
              <button onClick={checkAll} className="text-xs text-blue-600 hover:underline">
                全部核对
              </button>
            </div>

            {/* 处方信息 */}
            <div className="px-3 py-2 bg-blue-50 text-sm grid grid-cols-4 gap-2">
              <div>
                <span className="text-slate-500 text-xs">处方号：</span>
                <span className="text-blue-700 font-mono">{currentDispense.id}</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs">患者：</span>
                <span className="text-slate-700">{currentDispense.patient}</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs">科室：</span>
                <span className="text-slate-700">{currentDispense.dept}</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs">窗口：</span>
                <span className="text-slate-700">{currentDispense.window}</span>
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
              >
                <PackageCheck size={16} className="mr-1" />
                确认发药
              </Button>
            </div>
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
            {dispenseHistory.map((h) => (
              <tr key={h.id} className="border-t border-slate-50 hover:bg-slate-50">
                <td className="py-2 px-3 font-mono text-xs text-blue-600">{h.id}</td>
                <td className="py-2 px-3 text-slate-700">{h.patient}</td>
                <td className="py-2 px-3 text-center text-slate-600">{h.drugs}</td>
                <td className="py-2 px-3 text-slate-600">{h.window}</td>
                <td className="py-2 px-3 text-slate-600">{h.pharmacist}</td>
                <td className="py-2 px-3 text-slate-500 text-xs">{h.time}</td>
                <td className="py-2 px-3 text-center">
                  <CheckCircle2 size={16} className="text-emerald-500 mx-auto" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
