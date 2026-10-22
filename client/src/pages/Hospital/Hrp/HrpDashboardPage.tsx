import { useMemo } from 'react';
import {
  Users,
  Wallet,
  Package,
  Wrench,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { useHrpStorage } from './storage';
import type { HrpUser, Equipment, InventoryItem, PurchaseOrder, CostItem } from './storage';

export default function HrpDashboardPage() {
  const [employees] = useHrpStorage<HrpUser[]>('employees', []);
  const [equipment] = useHrpStorage<Equipment[]>('equipment', []);
  const [inventory] = useHrpStorage<InventoryItem[]>('inventory', []);
  const [purchaseOrders] = useHrpStorage<PurchaseOrder[]>('purchase_orders', []);
  const [costs] = useHrpStorage<CostItem[]>('costs', []);

  // 人事统计
  const activeEmployees = employees.filter((e) => e.status !== '离职').length;
  const deptCount = useMemo(() => {
    const depts = new Set(employees.map((e) => e.department));
    return depts.size;
  }, [employees]);

  // 财务统计
  const totalBudget = costs.reduce((s, c) => s + c.budget, 0);
  const totalCost = costs.reduce((s, c) => s + c.amount, 0);
  const budgetVariance = totalBudget > 0 ? ((totalCost - totalBudget) / totalBudget) * 100 : 0;

  // 物资统计
  const totalMaterialValue = inventory.reduce((s, i) => s + i.stock * i.price, 0);
  const lowStockCount = inventory.filter((i) => i.stock < i.safety).length;

  // 设备统计
  const normalEquipment = equipment.filter((e) => e.status === 'normal').length;
  const totalEquipmentValue = equipment.reduce((s, e) => s + e.value, 0);

  // 采购待审批
  const pendingPurchase = purchaseOrders.filter((p) => p.status === '待审批').length;

  const hrStats = [
    { label: '在职员工', value: activeEmployees, unit: '人', icon: Users, color: 'bg-blue-500', trend: '+0' },
    { label: '部门数', value: deptCount, unit: '个', icon: PieChart, color: 'bg-emerald-500', trend: '' },
  ];

  const financeStats = [
    { label: '本期成本', value: (totalCost / 10000).toFixed(1), unit: '万元', icon: Wallet, color: 'bg-amber-500', trend: budgetVariance > 0 ? `+${budgetVariance.toFixed(1)}%` : `${budgetVariance.toFixed(1)}%` },
    { label: '预算执行率', value: totalBudget > 0 ? ((totalCost / totalBudget) * 100).toFixed(1) : '0', unit: '%', icon: FileText, color: 'bg-purple-500', trend: '' },
  ];

  const materialStats = [
    { label: '库存总值', value: (totalMaterialValue / 10000).toFixed(1), unit: '万元', icon: Package, color: 'bg-cyan-500', trend: '' },
    { label: '低库存预警', value: lowStockCount, unit: '项', icon: AlertTriangle, color: 'bg-red-500', trend: '' },
  ];

  const equipmentStats = [
    { label: '设备总数', value: equipment.length, unit: '台', icon: Wrench, color: 'bg-indigo-500', trend: '' },
    { label: '资产总值', value: (totalEquipmentValue / 10000).toFixed(0), unit: '万元', icon: DollarSign, color: 'bg-pink-500', trend: '' },
  ];

  // 成本分类分布
  const costByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of costs) {
      map[c.category] = (map[c.category] || 0) + c.amount;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [costs]);

  const colorList = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-pink-500', 'bg-cyan-500', 'bg-orange-500'];
  const totalCategoryValue = Math.max(costByCategory.reduce((s, c) => s + c.value, 0), 1);

  // 最近采购单
  const recentPurchases = purchaseOrders.slice(0, 5);

  const statusColors: Record<string, string> = {
    '待审批': 'bg-amber-100 text-amber-700',
    '已审批': 'bg-blue-100 text-blue-700',
    '已入库': 'bg-emerald-100 text-emerald-700',
    '已驳回': 'bg-red-100 text-red-700',
  };

  const renderStatCards = (stats: { label: string; value: string | number; unit: string; icon: any; color: string; trend: string }[]) => (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="p-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className={`w-7 h-7 rounded ${stat.color} flex items-center justify-center`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              {stat.label}
            </div>
            <div className="text-xl font-bold text-slate-800 mt-2 ml-9">
              {stat.value}
              <span className="text-xs font-normal text-slate-500 ml-0.5">{stat.unit}</span>
            </div>
            {stat.trend && (
              <div className="text-xs text-slate-400 mt-1 ml-9">
                {stat.trend.startsWith('-') ? (
                  <span className="text-emerald-500 inline-flex items-center">
                    <ArrowDownRight size={12} /> {stat.trend}
                  </span>
                ) : stat.trend.startsWith('+') ? (
                  <span className="text-red-500 inline-flex items-center">
                    <ArrowUpRight size={12} /> {stat.trend}
                  </span>
                ) : null}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* 四大模块概览卡 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="overflow-hidden border-t-4 border-t-blue-500">
          <CardHeader className="py-2 px-4 border-b border-slate-100">
            <CardTitle className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              人事管理
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {renderStatCards(hrStats)}
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-t-4 border-t-amber-500">
          <CardHeader className="py-2 px-4 border-b border-slate-100">
            <CardTitle className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-amber-500" />
              财务管理
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {renderStatCards(financeStats)}
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-t-4 border-t-cyan-500">
          <CardHeader className="py-2 px-4 border-b border-slate-100">
            <CardTitle className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Package className="w-4 h-4 text-cyan-500" />
              物资管理
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {renderStatCards(materialStats)}
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-t-4 border-t-indigo-500">
          <CardHeader className="py-2 px-4 border-b border-slate-100">
            <CardTitle className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-indigo-500" />
              设备管理
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {renderStatCards(equipmentStats)}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 成本分类饼图 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">成本构成分析</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {costByCategory.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">暂无成本数据</div>
            ) : (
              <>
                <div className="flex items-center justify-center mb-4">
                  <div
                    className="relative w-36 h-36 rounded-full flex items-center justify-center"
                    style={{
                      background: `conic-gradient(${costByCategory
                        .map((item, i, arr) => {
                          const prev = arr.slice(0, i).reduce((s, x) => s + x.value, 0);
                          const start = (prev / totalCategoryValue) * 100;
                          const end = ((prev + item.value) / totalCategoryValue) * 100;
                          const colorMap: Record<string, string> = {
                            'bg-blue-500': '#3b82f6',
                            'bg-emerald-500': '#10b981',
                            'bg-amber-500': '#f59e0b',
                            'bg-purple-500': '#a855f7',
                            'bg-pink-500': '#ec4899',
                            'bg-cyan-500': '#06b6d4',
                            'bg-orange-500': '#f97316',
                          };
                          return `${colorMap[colorList[i % colorList.length]] || '#3b82f6'} ${start}% ${end}%`;
                        })
                        .join(', ')})`,
                    }}
                  >
                    <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-lg font-bold text-slate-800">
                          {(totalCategoryValue / 10000).toFixed(0)}
                        </p>
                        <p className="text-xs text-slate-500">万元</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {costByCategory.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${colorList[idx % colorList.length]}`} />
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <span className="text-slate-800 font-medium">
                        {((item.value / totalCategoryValue) * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 最近采购 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium">最近采购申请</CardTitle>
            <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
              待审批 {pendingPurchase}
            </Badge>
          </CardHeader>
          <CardContent className="p-0">
            {recentPurchases.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">暂无采购记录</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentPurchases.map((p) => (
                  <div key={p.id} className="px-4 py-3 hover:bg-slate-50 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700">{p.name}</span>
                      <Badge className={`text-xs ${statusColors[p.status] || ''}`}>{p.status}</Badge>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-xs text-slate-500">
                      <span>{p.department} · {p.applicant}</span>
                      <span>¥{p.price * p.qty}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 设备状态分布 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">设备运行状态</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {equipment.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">暂无设备数据</div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-emerald-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-emerald-600">{normalEquipment}</div>
                    <div className="text-xs text-emerald-700">正常运行</div>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-amber-600">
                      {equipment.filter((e) => e.status === 'warning').length}
                    </div>
                    <div className="text-xs text-amber-700">待维护</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {equipment.filter((e) => e.status === 'maintenance').length}
                    </div>
                    <div className="text-xs text-blue-700">维修中</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {equipment.filter((e) => e.status === 'fault').length}
                    </div>
                    <div className="text-xs text-red-700">故障</div>
                  </div>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                  {[
                    { status: 'normal', color: 'bg-emerald-500' },
                    { status: 'warning', color: 'bg-amber-500' },
                    { status: 'maintenance', color: 'bg-blue-500' },
                    { status: 'fault', color: 'bg-red-500' },
                  ].map((s) => {
                    const count = equipment.filter((e) => e.status === s.status).length;
                    const pct = equipment.length > 0 ? (count / equipment.length) * 100 : 0;
                    return <div key={s.status} className={s.color} style={{ width: `${pct}%` }} />;
                  })}
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                  <span>设备完好率</span>
                  <span className="font-medium text-emerald-600">
                    {equipment.length > 0 ? ((normalEquipment / equipment.length) * 100).toFixed(1) : 0}%
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
