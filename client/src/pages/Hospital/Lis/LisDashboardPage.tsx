import { useState } from 'react';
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
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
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

const MOCK_DEPT_STATS: { dept: string; count: number; percent: number; color: string }[] = [];

const MOCK_URGENT_SAMPLES: { id: string; patientName: string; patientId: string; item: string; dept: string; priority: string; receivedAt: string; status: string }[] = [
  { id: 'U001', patientName: '李仁杰', patientId: 'ZY20261001', item: '心肌酶谱+肌钙蛋白', dept: '心内科', priority: '急诊', receivedAt: '2026-10-23 09:15', status: '检验中' },
  { id: 'U002', patientName: '王建国', patientId: 'ZY20261002', item: '血常规+CRP', dept: '呼吸内科', priority: '急查', receivedAt: '2026-10-23 08:30', status: '已完成' },
  { id: 'U003', patientName: '李秀英', patientId: 'ZY20261003', item: '血气分析', dept: 'ICU', priority: '急诊', receivedAt: '2026-10-23 10:05', status: '检验中' },
  { id: 'U004', patientName: '张志强', patientId: 'ZY20261004', item: '凝血功能', dept: '普外科', priority: '急查', receivedAt: '2026-10-23 07:45', status: '已完成' },
  { id: 'U005', patientName: '陈美玲', patientId: 'ZY20261005', item: '血氨+肝功能', dept: '消化内科', priority: '急诊', receivedAt: '2026-10-23 09:50', status: '待复核' },
];

const MOCK_QC_STATUS: { name: string; status: string; lastCheck: string; result: string }[] = [];

export default function LisDashboardPage() {
  const [patientSearch, setPatientSearch] = useState('');
  const maxCount = Math.max(...MOCK_DEPT_STATS.map((d) => d.count), 1);
  const totalSamples = MOCK_DEPT_STATS.reduce((sum, d) => sum + d.count, 0);
  const completedRate = 0;
  const pendingReviews = 0;
  const qcAbnormalCount = 0;
  const qcTotalCount = 0;

  const filteredSamples = MOCK_URGENT_SAMPLES.filter((s) =>
    patientSearch.trim() === '' || s.patientName.includes(patientSearch.trim())
  );
  const urgentSamples = filteredSamples.length;

  const handleViewDetail = () => {
    toast.info('功能开发中');
  };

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
          change={0}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<FileCheck className="w-5 h-5" />}
          value={`${completedRate}%`}
          label="报告完成率"
          change={0}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          value={pendingReviews}
          label="待审核报告"
          change={0}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={urgentSamples}
          label="急诊标本"
          change={0}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          value={`${qcAbnormalCount}/${qcTotalCount}`}
          label="质控异常项"
          change={0}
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
            {MOCK_DEPT_STATS.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">暂无数据</div>
            ) : (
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
            )}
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
            {MOCK_QC_STATUS.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">暂无质控数据</div>
            ) : (
              MOCK_QC_STATUS.map((item) => (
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
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* 下部：急诊标本列表 */}
      <Card className="overflow-hidden">
         <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between gap-3">
           <CardTitle className="text-base font-medium flex items-center gap-2">
             <AlertTriangle className="w-4 h-4 text-red-500" />
             急诊/危急标本
           </CardTitle>
           <div className="flex items-center gap-3 ml-auto">
             <div className="relative">
               <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
               <Input
                 placeholder="搜索患者姓名"
                 value={patientSearch}
                 onChange={(e) => setPatientSearch(e.target.value)}
                 className="pl-8 h-8 w-44 text-sm"
               />
             </div>
             <Badge variant="destructive" className="text-xs">
               共 {filteredSamples.length} 份
             </Badge>
           </div>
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
              {filteredSamples.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-sm text-slate-400">
                    {patientSearch ? '未找到匹配患者的标本' : '暂无急诊/危急标本'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredSamples.map((sample) => (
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
                      <button
                        className="text-sm text-blue-600 hover:text-blue-700"
                        onClick={handleViewDetail}
                      >
                        查看详情
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
