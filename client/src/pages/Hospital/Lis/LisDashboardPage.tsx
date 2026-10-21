import {
  FlaskConical,
  FileCheck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  Clock,
  CheckCircle,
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

const MOCK_DEPT_STATS = [
  { dept: '临床化学', count: 186, percent: 100, color: 'bg-blue-500' },
  { dept: '血液学', count: 245, percent: 95, color: 'bg-emerald-500' },
  { dept: '免疫学', count: 132, percent: 88, color: 'bg-purple-500' },
  { dept: '微生物学', count: 58, percent: 72, color: 'bg-amber-500' },
  { dept: '分子生物学', count: 42, percent: 90, color: 'bg-pink-500' },
  { dept: '尿液/体液', count: 198, percent: 98, color: 'bg-cyan-500' },
];

const MOCK_URGENT_SAMPLES = [
  { id: 'S20240115001', patientName: '张明', patientId: 'P001', item: '心肌酶谱+肌钙蛋白', dept: '心内科', priority: 'emergency', receivedAt: '14:30', status: 'testing' },
  { id: 'S20240115002', patientName: '李华', patientId: 'P002', item: '急诊生化全项', dept: '急诊科', priority: 'emergency', receivedAt: '14:25', status: 'pending' },
  { id: 'S20240115003', patientName: '王芳', patientId: 'P003', item: '凝血功能+D二聚体', dept: '神经内科', priority: 'emergency', receivedAt: '14:15', status: 'completed' },
  { id: 'S20240115004', patientName: '赵强', patientId: 'P004', item: '血气分析', dept: 'ICU', priority: 'emergency', receivedAt: '14:10', status: 'completed' },
  { id: 'S20240115005', patientName: '陈静', patientId: 'P005', item: '血常规+CRP', dept: '呼吸内科', priority: 'urgent', receivedAt: '14:00', status: 'testing' },
];

const MOCK_QC_STATUS = [
  { name: '生化分析仪1号', status: 'normal', lastCheck: '14:00', result: '在控' },
  { name: '血液分析仪', status: 'normal', lastCheck: '13:30', result: '在控' },
  { name: '免疫分析仪', status: 'warning', lastCheck: '14:30', result: '1个项目偏高' },
  { name: '凝血分析仪', status: 'normal', lastCheck: '13:00', result: '在控' },
  { name: '血气分析仪', status: 'normal', lastCheck: '14:15', result: '在控' },
];

export default function LisDashboardPage() {
  const maxCount = Math.max(...MOCK_DEPT_STATS.map((d) => d.count), 1);
  const totalSamples = MOCK_DEPT_STATS.reduce((sum, d) => sum + d.count, 0);
  const completedRate = 92.5;

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">LIS 检验信息系统</h1>
          <p className="text-sm text-slate-500">今日标本概览 · 报告完成率 · 质控状态</p>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard
          icon={<FlaskConical className="w-5 h-5" />}
          value={totalSamples}
          label="今日标本数"
          change={8.5}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<FileCheck className="w-5 h-5" />}
          value={`${completedRate}%`}
          label="报告完成率"
          change={2.3}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          value={47}
          label="待审核报告"
          change={-5.1}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={5}
          label="急诊标本"
          change={-12.3}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          value="1/10"
          label="质控异常项"
          change={1}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 中部三栏 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 各专业组标本量 */}
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              各专业组标本量统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-4">
              {MOCK_DEPT_STATS.map((item) => (
                <div key={item.dept} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-slate-600">{item.dept}</div>
                  <div className="flex-1 h-7 bg-slate-100 rounded overflow-hidden relative">
                    <div
                      className={`h-full ${item.color} rounded transition-all duration-500`}
                      style={{ width: `${(item.count / maxCount) * 100}%` }}
                    />
                    <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                      {item.count} 份
                    </div>
                  </div>
                  <div className="w-16 text-right">
                    <Badge variant="outline" className="text-xs">
                      {item.percent}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 仪器质控状态 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              仪器质控状态
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {MOCK_QC_STATUS.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      item.status === 'normal' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-700">{item.name}</div>
                    <div className="text-xs text-slate-400">最近质控：{item.lastCheck}</div>
                  </div>
                </div>
                <Badge
                  variant={item.status === 'normal' ? 'default' : 'secondary'}
                  className={`text-xs ${
                    item.status === 'normal' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {item.result}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 下部：急诊标本列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            急诊/危急标本
          </CardTitle>
          <Badge variant="destructive" className="text-xs">
            共 {MOCK_URGENT_SAMPLES.length} 份
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>标本编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>检验项目</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>接收时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_URGENT_SAMPLES.map((sample) => (
                <TableRow key={sample.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{sample.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{sample.patientName}</TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.item}</TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.dept}</TableCell>
                  <TableCell>
                    <Badge
                      variant="destructive"
                      className={`text-xs ${sample.priority === 'emergency' ? '' : 'bg-amber-500'}`}
                    >
                      {sample.priority === 'emergency' ? '急诊' : '急查'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{sample.receivedAt}</TableCell>
                  <TableCell>
                    {sample.status === 'completed' ? (
                      <Badge variant="default" className="text-xs bg-emerald-500">
                        <CheckCircle className="w-3 h-3 mr-1" />已完成
                      </Badge>
                    ) : sample.status === 'testing' ? (
                      <Badge variant="secondary" className="text-xs">
                        <Activity className="w-3 h-3 mr-1" />检测中
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">
                        <Clock className="w-3 h-3 mr-1" />待检测
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <button className="text-sm text-blue-600 hover:text-blue-700">查看详情</button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
