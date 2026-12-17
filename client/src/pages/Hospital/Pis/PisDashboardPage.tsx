import { useState, useEffect } from 'react';
import {
  Pill,
  Clock,
  AlertTriangle,
  FileText,
  TrendingUp,
  Package,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';
import { listDrugInventory } from '@client/src/api/his';
import type { HisDrugInventory } from '@shared/api.interface';

const efficiencyMetrics = [
  { label: '平均发药时间', value: '—', unit: '分钟/张', icon: Clock },
  { label: '人均日处方量', value: '—', unit: '张/人', icon: TrendingUp },
  { label: '处方合格率', value: '—', unit: '%', icon: ShieldAlert },
];

const windowStats = [
  { window: '1号窗口', count: 0, avgTime: '—' },
  { window: '2号窗口', count: 0, avgTime: '—' },
  { window: '3号窗口', count: 0, avgTime: '—' },
  { window: '4号窗口', count: 0, avgTime: '—' },
];

const emptyTrend = [0, 0, 0, 0, 0, 0, 0];
const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export default function PisDashboardPage() {
  const [drugs, setDrugs] = useState<HisDrugInventory[]>([]);
  const [lowStockDrugs, setLowStockDrugs] = useState<HisDrugInventory[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [dispenses, setDispenses] = useState<any[]>([]);

  useEffect(() => {
    const fetchDrugs = async () => {
      try {
        const data = await listDrugInventory();
        setDrugs(data || []);
        setLowStockDrugs(data.filter((d) => d.quantity < d.lowStockThreshold).slice(0, 5));
      } catch {
        setDrugs([]);
      }
    };
    fetchDrugs();
  }, []);

  useEffect(() => {
    try {
      const p = localStorage.getItem('pis_prescriptions');
      if (p) setPrescriptions(JSON.parse(p));
    } catch { /* ignore */ }
    try {
      const d = localStorage.getItem('pis_dispense_orders');
      if (d) setDispenses(JSON.parse(d));
    } catch { /* ignore */ }
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayPrescriptions = prescriptions.filter((p) => p.createdAt?.startsWith(today));
  const pendingReview = prescriptions.filter((p) => p.status === '待审核').length;
  const pendingDispense = dispenses.filter((o) => o.status === 'pending').length;
  const todayDispensed = dispenses.filter((o) => {
    return o.status === 'dispensed' && o.dispensedAt?.startsWith(today);
  }).length;

  const stats = [
    {
      label: '今日处方数',
      value: String(todayPrescriptions.length),
      unit: '张',
      icon: FileText,
      color: 'bg-blue-500',
      change: todayPrescriptions.length > 0 ? `已审核 ${todayPrescriptions.filter(p => p.status !== '待审核').length}` : '暂无数据',
    },
    {
      label: '待审核',
      value: String(pendingReview),
      unit: '张',
      icon: Clock,
      color: 'bg-amber-500',
      change: pendingReview > 0 ? '待处理' : '全部完成',
    },
    {
      label: '待发药',
      value: String(pendingDispense),
      unit: '张',
      icon: Package,
      color: 'bg-emerald-500',
      change: pendingDispense > 0 ? '排队中' : '全部完成',
    },
    {
      label: '库存预警品种',
      value: String(lowStockDrugs.length),
      unit: '种',
      icon: AlertTriangle,
      color: 'bg-red-500',
      change: lowStockDrugs.length > 0 ? '需处理' : '正常',
    },
    {
      label: '今日已发药',
      value: String(todayDispensed),
      unit: '张',
      icon: Pill,
      color: 'bg-purple-500',
      change: '实时统计',
    },
  ];

  // 发药窗口统计（从本地发药记录聚合）
  const computedWindowStats = windowStats.map((w) => {
    const count = dispenses.filter((o) =>
      o.windowNo === w.window && o.status === 'dispensed' && o.dispensedAt?.startsWith(today)
    ).length;
    return { ...w, count };
  });
  const maxWindowCount = Math.max(...computedWindowStats.map((w) => w.count), 1);

  const maxTrend = Math.max(...emptyTrend, 1);

  return (
    <div className="space-y-4">
      {/* 顶部统计卡 */}
      <div className="grid grid-cols-5 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-slate-800">{stat.value}</span>
                    <span className="text-xs text-slate-400">{stat.unit}</span>
                  </div>
                  <p className="text-xs text-blue-600 mt-1">{stat.change}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <Icon size={20} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* 处方趋势 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">近7日处方量趋势</h3>
            <button className="text-xs text-blue-600 flex items-center">
              详情 <ChevronRight size={12} />
            </button>
          </div>
          <div className="h-48 flex items-end gap-2 px-2">
            {emptyTrend.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-sm min-h-[4px]"
                  style={{ height: `${Math.max((v / maxTrend) * 100, 4)}%` }}
                />
                <span className="text-[10px] text-slate-400 mt-1">{days[i]}</span>
              </div>
            ))}
          </div>
          {prescriptions.length === 0 && (
            <p className="text-xs text-slate-400 text-center mt-2">暂无历史处方数据</p>
          )}
        </div>

        {/* 发药效率 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">发药效率</h3>
            <button className="text-xs text-blue-600 flex items-center">
              详情 <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {efficiencyMetrics.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-slate-500">{m.label}</p>
                    <p className="text-lg font-bold text-slate-800">
                      {m.value}<span className="text-xs font-normal text-slate-500 ml-1">{m.unit}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 今日发药统计 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">今日发药窗口统计</h3>
            <span className="text-xs text-slate-400">单位：张</span>
          </div>
          <div className="space-y-3">
            {computedWindowStats.map((w) => (
              <div key={w.window} className="flex items-center gap-3">
                <span className="text-xs text-slate-600 w-16 flex-shrink-0">{w.window}</span>
                <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full flex items-center justify-end pr-2"
                    style={{ width: `${Math.max((w.count / maxWindowCount) * 100, w.count > 0 ? 8 : 0)}%` }}
                  >
                    {w.count > 0 && <span className="text-[10px] text-white font-medium">{w.count}</span>}
                  </div>
                </div>
                <span className="text-xs text-slate-400 w-16 text-right flex-shrink-0">{w.avgTime}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 库存预警列表 */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-500" />
            库存预警列表
          </h3>
          <button className="text-xs text-blue-600 flex items-center">
            查看全部 <ChevronRight size={12} />
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-slate-500 border-b border-slate-100">
              <th className="text-left py-2 font-medium">药品名称</th>
              <th className="text-left py-2 font-medium">规格</th>
              <th className="text-right py-2 font-medium">当前库存</th>
              <th className="text-right py-2 font-medium">安全库存</th>
              <th className="text-center py-2 font-medium">状态</th>
            </tr>
          </thead>
          <tbody>
            {lowStockDrugs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400 text-sm">
                  {drugs.length === 0 ? '正在加载库存数据...' : '暂无库存预警'}
                </td>
              </tr>
            ) : (
              lowStockDrugs.map((item) => {
                const isCritical = item.quantity === 0 || item.quantity < item.lowStockThreshold / 2;
                return (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 text-slate-700">{item.drugName}</td>
                    <td className="py-2.5 text-slate-500 text-xs">{item.specLabel || '—'}</td>
                    <td className="py-2.5 text-right text-slate-700">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-2.5 text-right text-slate-400 text-xs">
                      {item.lowStockThreshold} {item.unit}
                    </td>
                    <td className="py-2.5 text-center">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          isCritical
                            ? 'bg-red-100 text-red-600'
                            : 'bg-amber-100 text-amber-600'
                        }`}
                      >
                        {isCritical ? '紧急缺货' : '库存不足'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
