import { useEffect, useMemo, useState } from 'react';
import {
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  ClipboardList,
  Pill,
  ChevronRight,
  Warehouse,
  TrendingDown,
  AlertTriangle,
  DollarSign,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { listDrugInventory } from '@client/src/api/his';
import type { HisDrugInventory } from '@shared/api.interface';

const warehouseModules = [
  {
    icon: ArrowDownToLine,
    title: '药品入库',
    desc: '药品采购入库、入库单管理、供应商信息',
    path: '/his/pharmacy/warehouse/inbound',
    color: 'text-blue-600 bg-blue-50',
  },
  {
    icon: ArrowUpFromLine,
    title: '药品出库',
    desc: '科室领药、出库单管理、出库统计',
    path: '/his/pharmacy/warehouse/outbound',
    color: 'text-green-600 bg-green-50',
  },
  {
    icon: ClipboardList,
    title: '库存盘点',
    desc: '定期盘点、盘盈盘亏、库存调整',
    path: '/his/pharmacy/inventory',
    color: 'text-purple-600 bg-purple-50',
  },
  {
    icon: Pill,
    title: '药品目录',
    desc: '药品基础信息维护、规格价格管理',
    path: '/his/basic/drug-dict',
    color: 'text-amber-600 bg-amber-50',
  },
];

export default function WarehouseHomePage() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState<HisDrugInventory[] | null>(null);

  useEffect(() => {
    listDrugInventory()
      .then((rows) => setInventory(rows || []))
      .catch(() => setInventory([]));
  }, []);

  const lowStockItems = useMemo(() => {
    const rows = inventory ?? [];
    return rows
      .filter((item) => Number(item.quantity) <= Number(item.lowStockThreshold ?? 0))
      .slice(0, 3)
      .map((item) => ({
        name: item.drugName,
        spec: item.specLabel || '',
        stock: Number(item.quantity),
        minStock: Number(item.lowStockThreshold ?? 0),
        unit: item.unit || '盒',
      }));
  }, [inventory]);

  const warehouseStats = useMemo(() => {
    const rows = inventory ?? [];
    const totalValue = rows.reduce(
      (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
      0,
    );
    const lowCount = rows.filter(
      (item) => Number(item.quantity) <= Number(item.lowStockThreshold ?? 0),
    ).length;
    const valueText = inventory === null
      ? '—'
      : totalValue >= 100000000
        ? `¥${(totalValue / 100000000).toFixed(2)}亿`
        : `¥${Math.round(totalValue).toLocaleString()}`;
    return [
      { label: '药品种类', value: inventory === null ? '—' : rows.length.toLocaleString(), icon: Pill, color: 'text-blue-600 bg-blue-50' },
      { label: '库存总值', value: valueText, icon: DollarSign, color: 'text-green-600 bg-green-50' },
      { label: '低库存预警', value: inventory === null ? '—' : lowCount.toLocaleString(), icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
      { label: '本月出库', value: '—', icon: TrendingDown, color: 'text-purple-600 bg-purple-50' },
    ];
  }, [inventory]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">药库管理</h1>
        <p className="text-sm text-slate-500 mt-1">
          药品入库、出库、库存盘点与药品目录管理
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {warehouseStats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-slate-800">{stat.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 功能入口 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Warehouse className="w-4 h-4 text-blue-600" />
            药库功能
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {warehouseModules.map((mod) => (
              <Card
                key={mod.title}
                className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate(mod.path)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${mod.color}`}>
                      <mod.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">{mod.title}</h3>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{mod.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 低库存预警 */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            低库存预警
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/his/pharmacy/inventory')}>
            查看全部
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {lowStockItems.length === 0 ? (
              <div className="text-sm text-slate-400 py-8 text-center">
                {inventory === null ? '加载中...' : '暂无低库存药品'}
              </div>
            ) : lowStockItems.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-amber-50/50 border border-amber-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                    <Pill className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <div className="font-medium text-slate-800 text-sm">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.spec}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm">
                    当前库存：<span className="font-semibold text-amber-600">{item.stock} {item.unit}</span>
                  </div>
                  <div className="text-xs text-slate-500">最低库存：{item.minStock} {item.unit}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 快速操作 */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate('/his/pharmacy/warehouse/inbound')}>
          <ArrowDownToLine className="w-4 h-4 mr-2" />
          药品入库
        </Button>
        <Button variant="outline" onClick={() => navigate('/his/pharmacy/warehouse/outbound')}>
          <ArrowUpFromLine className="w-4 h-4 mr-2" />
          药品出库
        </Button>
        <Button variant="outline" onClick={() => navigate('/his/pharmacy/inventory')}>
          <ClipboardList className="w-4 h-4 mr-2" />
          库存盘点
        </Button>
      </div>
    </div>
  );
}
