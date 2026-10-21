import {
  CalendarCheck,
  ClipboardList,
  FileEdit,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Users,
  Activity,
  CheckCircle,
  Clock,
  AlertTriangle,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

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

const MOCK_APPOINTMENT_TODAY = [
  { id: 'APP001', name: '李大明', type: 'CT', item: '胸部CT平扫+增强', dept: '呼吸内科', time: '09:00', status: 'confirmed' },
  { id: 'APP002', name: '王晓红', type: 'MRI', item: '头颅MRI增强', dept: '神经内科', time: '09:30', status: 'confirmed' },
  { id: 'APP003', name: '张建国', type: 'CT', item: '腹部CT增强', dept: '消化内科', time: '10:00', status: 'arrived' },
  { id: 'APP004', name: '刘芳', type: 'DR', item: '腰椎正侧位', dept: '骨科', time: '10:30', status: 'confirmed' },
  { id: 'APP005', name: '陈志强', type: 'CT', item: '头颅CT平扫', dept: '急诊科', time: '急诊', status: 'urgent' },
  { id: 'APP006', name: '赵雅琴', type: 'DR', item: '胸部正位', dept: '心内科', time: '11:00', status: 'completed' },
];

const MOCK_QUEUE = [
  { id: 'Q001', name: '张建国', type: 'CT', item: '腹部CT增强', room: 'CT 2号机', waitNo: 'A003', status: 'checking' },
  { id: 'Q002', name: '刘芳', type: 'DR', item: '腰椎正侧位', room: 'DR 1号机', waitNo: 'B012', status: 'waiting' },
  { id: 'Q003', name: '陈志强', type: 'CT', item: '头颅CT平扫', room: 'CT 1号机', waitNo: 'A004', status: 'urgent' },
  { id: 'Q004', name: '孙伟', type: 'US', item: '腹部彩超', room: '彩超1号机', waitNo: 'C008', status: 'waiting' },
  { id: 'Q005', name: '周敏', type: 'US', item: '甲状腺彩超', room: '彩超2号机', waitNo: 'C009', status: 'waiting' },
];

const hourlyData = [
  { hour: '8:00', count: 12 },
  { hour: '9:00', count: 25 },
  { hour: '10:00', count: 38 },
  { hour: '11:00', count: 42 },
  { hour: '12:00', count: 15 },
  { hour: '13:00', count: 18 },
  { hour: '14:00', count: 35 },
  { hour: '15:00', count: 40 },
  { hour: '16:00', count: 33 },
  { hour: '17:00', count: 20 },
];

export default function RisDashboardPage() {
  const maxCount = Math.max(...hourlyData.map((d) => d.count));

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">RIS 放射信息系统</h1>
          <p className="text-sm text-slate-500">今日预约 · 检查量 · 报告率</p>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <StatCard
          icon={<CalendarCheck className="w-5 h-5" />}
          value={68}
          label="今日预约"
          change={5.2}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<ClipboardList className="w-5 h-5" />}
          value={52}
          label="已检查"
          change={3.8}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={16}
          label="待检查"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<FileEdit className="w-5 h-5" />}
          value={45}
          label="已报告"
          change={7.1}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value="86.5%"
          label="报告率"
          change={2.3}
          iconBg="bg-cyan-100"
          iconColor="text-cyan-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={3}
          label="急诊"
          change={-10.5}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
      </div>

      {/* 中部两栏 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* 检查时段分布 */}
        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              今日检查时段分布
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-end justify-between h-48 gap-2">
              {hourlyData.map((d) => (
                <div key={d.hour} className="flex-1 flex flex-col items-center gap-1">
                  <div className="text-xs font-medium text-slate-600">{d.count}</div>
                  <div
                    className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t transition-all hover:from-blue-700 hover:to-blue-500"
                    style={{ height: `${(d.count / maxCount) * 100}%`, minHeight: '4px' }}
                  />
                  <div className="text-xs text-slate-400">{d.hour}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 检查类型分布 */}
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              各类型占比
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {[
              { name: 'CT', count: 68, color: 'bg-blue-500', pct: 32 },
              { name: 'MRI', count: 32, color: 'bg-purple-500', pct: 15 },
              { name: 'DR/X光', count: 145, color: 'bg-emerald-500', pct: 40 },
              { name: '超声', count: 96, color: 'bg-amber-500', pct: 0 },
              { name: '其他', count: 30, color: 'bg-slate-400', pct: 13 },
            ].map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">{item.name}</span>
                  <span className="text-slate-500">{item.count} 例 ({item.pct}%)</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 下部两栏 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 今日预约 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-blue-600" />
              今日预约
            </CardTitle>
            <Badge variant="secondary" className="text-xs">{MOCK_APPOINTMENT_TODAY.length} 人</Badge>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>姓名</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>检查项目</TableHead>
                  <TableHead>预约时间</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_APPOINTMENT_TODAY.slice(0, 6).map((appt) => (
                  <TableRow key={appt.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium text-slate-800 text-sm">{appt.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                        {appt.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600 truncate max-w-[140px]">{appt.item}</TableCell>
                    <TableCell className="text-sm text-slate-600">{appt.time}</TableCell>
                    <TableCell>
                      {appt.status === 'confirmed' && <Badge variant="outline" className="text-xs">已预约</Badge>}
                      {appt.status === 'arrived' && <Badge variant="secondary" className="text-xs">已签到</Badge>}
                      {appt.status === 'urgent' && <Badge variant="destructive" className="text-xs">急诊</Badge>}
                      {appt.status === 'completed' && <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* 排队叫号 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" />
              当前排队
            </CardTitle>
            <Badge variant="secondary" className="text-xs">{MOCK_QUEUE.length} 人等待</Badge>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {MOCK_QUEUE.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  item.status === 'checking'
                    ? 'border-blue-300 bg-blue-50'
                    : item.status === 'urgent'
                    ? 'border-red-300 bg-red-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white ${
                    item.status === 'checking' ? 'bg-blue-500' :
                    item.status === 'urgent' ? 'bg-red-500' : 'bg-slate-400'
                  }`}>
                    {item.waitNo}
                  </div>
                  <div>
                    <div className="font-medium text-slate-800 text-sm">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.item}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">{item.room}</div>
                  {item.status === 'checking' && (
                    <span className="text-xs text-blue-600 flex items-center justify-end gap-1">
                      <UserCheck className="w-3 h-3" />检查中
                    </span>
                  )}
                  {item.status === 'waiting' && (
                    <span className="text-xs text-slate-400">等待中</span>
                  )}
                  {item.status === 'urgent' && (
                    <span className="text-xs text-red-600 flex items-center justify-end gap-1">
                      <AlertTriangle className="w-3 h-3" />急诊优先
                    </span>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
