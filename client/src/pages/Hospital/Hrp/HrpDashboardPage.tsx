import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Package,
  Wrench,
  AlertTriangle,
  CheckCircle,
  Clock,
  Bell,
  BarChart3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  change?: number;
  iconBg: string;
  iconColor: string;
}

function StatCard({ icon, value, label, change, iconBg, iconColor }: StatCardProps) {
  const changePositive = (change ?? 0) >= 0;
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <span className={iconColor}>{icon}</span>
          </div>
          {change !== undefined && (
            <span
              className={`flex items-center gap-0.5 text-xs font-medium ${
                changePositive ? 'text-emerald-600' : 'text-red-500'
              }`}
            >
              {changePositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(change).toFixed(1)}%
            </span>
          )}
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

const MONTHLY_DATA = [
  { month: '7月', income: 1850, expense: 1620 },
  { month: '8月', income: 1920, expense: 1680 },
  { month: '9月', income: 2050, expense: 1750 },
  { month: '10月', income: 1980, expense: 1720 },
  { month: '11月', income: 2100, expense: 1800 },
  { month: '12月', income: 2280, expense: 1950 },
  { month: '1月', income: 2350, expense: 2010 },
];

const LOW_STOCK_ITEMS = [
  { id: 1, name: '一次性注射器 5ml', stock: 120, safety: 500, dept: '护理部' },
  { id: 2, name: '无菌手套 7.5号', stock: 45, safety: 200, dept: '手术室' },
  { id: 3, name: '医用纱布敷料', stock: 80, safety: 300, dept: '外科' },
  { id: 4, name: '动脉留置针 20G', stock: 5, safety: 30, dept: 'ICU' },
  { id: 5, name: '一次性引流袋', stock: 60, safety: 150, dept: '内科' },
];

const DEPT_STATS = [
  { dept: '临床科室', count: 285, percent: 58 },
  { dept: '医技科室', count: 86, percent: 17 },
  { dept: '护理人员', count: 68, percent: 14 },
  { dept: '行政后勤', count: 52, percent: 11 },
];

const TITLE_STATS = [
  { title: '主任医师', count: 28, color: 'bg-red-500' },
  { title: '副主任医师', count: 56, color: 'bg-orange-500' },
  { title: '主治医师', count: 98, color: 'bg-amber-500' },
  { title: '住院医师', count: 103, color: 'bg-blue-500' },
];

const TODOS = [
  { id: 1, type: 'purchase', title: '待审批采购单', desc: '检验科设备采购申请', count: 3, priority: 'high' },
  { id: 2, type: 'invoice', title: '待入账发票', desc: '本月共12张发票待处理', count: 12, priority: 'medium' },
  { id: 3, type: 'attendance', title: '考勤异常', desc: '5名员工考勤异常需处理', count: 5, priority: 'medium' },
  { id: 4, type: 'maintenance', title: '设备维保提醒', desc: '3台设备本月需维保', count: 3, priority: 'low' },
  { id: 5, type: 'contract', title: '合同到期提醒', desc: '2份采购合同即将到期', count: 2, priority: 'high' },
];

export default function HrpDashboardPage() {
  const maxIncome = Math.max(...MONTHLY_DATA.map((d) => d.income));
  const totalIncome = MONTHLY_DATA[MONTHLY_DATA.length - 1].income;
  const totalExpense = MONTHLY_DATA[MONTHLY_DATA.length - 1].expense;
  const totalStaff = DEPT_STATS.reduce((s, d) => s + d.count, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <LayoutDashboard className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">HRP 医院资源规划</h1>
          <p className="text-sm text-slate-500">综合运营概览 · 人财物一体化管理</p>
        </div>
      </div>

      {/* 顶部统计卡 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard
          icon={<DollarSign className="w-5 h-5" />}
          value={`¥${totalIncome}万`}
          label="本月收入"
          change={8.5}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<TrendingDown className="w-5 h-5" />}
          value={`¥${totalExpense}万`}
          label="本月支出"
          change={5.2}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={totalStaff}
          label="在职员工"
          change={1.2}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Package className="w-5 h-5" />}
          value="¥285万"
          label="物资库存金额"
          change={-2.1}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<Wrench className="w-5 h-5" />}
          value={186}
          label="设备总数（台）"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 中部：收支趋势 + 待办事项 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 收支趋势 */}
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              月度收支趋势
              <Badge variant="secondary" className="ml-auto text-xs">近7个月（单位：万元）</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-end justify-between h-52 gap-3">
              {MONTHLY_DATA.map((item) => (
                <div key={item.month} className="flex-1 flex flex-col items-center">
                  <div className="w-full flex gap-1 items-end h-44">
                    <div className="flex-1 flex flex-col items-center">
                      <div className="text-xs text-emerald-600 font-medium mb-0.5">{item.income}</div>
                      <div
                        className="w-full bg-emerald-500 rounded-t transition-all hover:bg-emerald-600"
                        style={{ height: `${(item.income / maxIncome) * 100}%` }}
                      />
                    </div>
                    <div className="flex-1 flex flex-col items-center">
                      <div className="text-xs text-red-500 font-medium mb-0.5">{item.expense}</div>
                      <div
                        className="w-full bg-red-400 rounded-t transition-all hover:bg-red-500"
                        style={{ height: `${(item.expense / maxIncome) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 mt-2">{item.month}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-6 mt-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded" />
                <span className="text-sm text-slate-600">收入</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded" />
                <span className="text-sm text-slate-600">支出</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">本月结余：</span>
                <span className="text-sm font-bold text-emerald-600">¥{totalIncome - totalExpense}万</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 待办事项 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-500" />
              待办事项
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {TODOS.map((todo) => (
              <div
                key={todo.id}
                className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  todo.priority === 'high' ? 'bg-red-500' :
                  todo.priority === 'medium' ? 'bg-amber-500' :
                  'bg-blue-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-800">{todo.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{todo.desc}</div>
                </div>
                <Badge variant="outline" className="text-xs flex-shrink-0">
                  {todo.count}项
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 下部：库存预警 + 人员概况 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 物资库存预警 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              库存预警
              <Badge variant="destructive" className="ml-auto text-xs">
                {LOW_STOCK_ITEMS.length}项
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {LOW_STOCK_ITEMS.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-lg border border-amber-200 bg-amber-50/50"
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-800">{item.name}</span>
                  <Badge
                    className={`text-xs ${item.stock < item.safety * 0.2 ? 'bg-red-500' : 'bg-amber-500'}`}
                  >
                    {item.stock < item.safety * 0.2 ? '紧缺' : '不足'}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex-1 h-2 bg-amber-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.stock < item.safety * 0.2 ? 'bg-red-500' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min((item.stock / item.safety) * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 flex-shrink-0">
                    {item.stock}/{item.safety}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">使用科室：{item.dept}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 人员概况 - 部门分布 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              人员部门分布
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {DEPT_STATS.map((dept) => (
              <div key={dept.dept}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">{dept.dept}</span>
                  <span className="text-slate-500">{dept.count}人 · {dept.percent}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${dept.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 人员概况 - 职称分布 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              职称分布统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="relative h-36 flex items-end justify-center gap-6">
              {TITLE_STATS.map((item) => (
                <div key={item.title} className="flex flex-col items-center">
                  <div className="text-sm font-bold text-slate-700 mb-1">{item.count}</div>
                  <div
                    className={`w-12 ${item.color} rounded-t transition-all hover:opacity-80`}
                    style={{ height: `${(item.count / 110) * 100}px` }}
                  />
                  <div className="text-xs text-slate-500 mt-1.5">{item.title}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 text-center">
              <span className="text-sm text-slate-500">卫生技术人员共 </span>
              <span className="text-lg font-bold text-blue-600">
                {TITLE_STATS.reduce((s, t) => s + t.count, 0)}
              </span>
              <span className="text-sm text-slate-500"> 人</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
