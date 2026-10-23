import { useState } from 'react';
import {
  ImageIcon,
  FileCheck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  MonitorPlay,
  CheckCircle,
  Clock,
  Server,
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

interface PendingExam {
  id: string;
  patientName: string;
  modality: string;
  bodyPart: string;
  studyType: string;
  examTime: string;
  urgency: string;
}

const MOCK_MODALITY_STATS: { name: string; count: number; color: string }[] = [];

const MOCK_DEVICE_STATUS: { name: string; status: string; patientCount: number; avgTime: string }[] = [];

const INITIAL_PENDING: PendingExam[] = [
  { id: 'PE001', patientName: '李仁杰', modality: 'CT', bodyPart: '胸部', studyType: '胸部CT平扫', examTime: '2026-10-23 09:30', urgency: '普通' },
  { id: 'PE002', patientName: '王秀兰', modality: 'MRI', bodyPart: '头部', studyType: '头颅MRI平扫+增强', examTime: '2026-10-23 08:45', urgency: '急诊' },
  { id: 'PE003', patientName: '张志远', modality: 'DR', bodyPart: '腰椎', studyType: '腰椎正侧位', examTime: '2026-10-23 10:15', urgency: '普通' },
  { id: 'PE004', patientName: '刘芳', modality: 'CT', bodyPart: '腹部', studyType: '腹部CT增强', examTime: '2026-10-23 07:50', urgency: '急查' },
  { id: 'PE005', patientName: '赵大海', modality: '超声', bodyPart: '心脏', studyType: '心脏彩超', examTime: '2026-10-23 11:00', urgency: '普通' },
];

export default function PacsDashboardPage() {
  const [patientSearch, setPatientSearch] = useState('');
  const MOCK_PENDING_REPORTS = INITIAL_PENDING;
  const filteredPending = MOCK_PENDING_REPORTS.filter((r) =>
    patientSearch.trim() === '' || r.patientName.includes(patientSearch.trim())
  );
  const pendingReports = filteredPending.length;
  const totalExams = MOCK_PENDING_REPORTS.length + 5; // 模拟今日已完成+待报告总数
  const reportRate = totalExams > 0 ? Math.round((5 / totalExams) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">PACS 影像系统</h1>
          <p className="text-sm text-slate-500">今日检查量 · 待报告数 · 设备状态</p>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard
          icon={<ImageIcon className="w-5 h-5" />}
          value={totalExams}
          label="今日检查量"
          change={0}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<FileCheck className="w-5 h-5" />}
          value={`${reportRate}%`}
          label="报告完成率"
          change={0}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          value={pendingReports}
          label="待写报告"
          change={0}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={0}
          label="急诊待阅"
          change={0}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          icon={<MonitorPlay className="w-5 h-5" />}
          value="0/0"
          label="设备运行中"
          change={0}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 中部两栏 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 检查类型分布 */}
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              各类型检查量
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
              {MOCK_MODALITY_STATS.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  暂无检查数据
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {MOCK_MODALITY_STATS.map((item) => (
                    <div key={item.name} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-10 h-10 rounded-lg ${item.color} flex items-center justify-center text-white font-bold`}>
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-xl text-slate-800">{item.count}</div>
                          <div className="text-xs text-slate-500">{item.name}</div>
                        </div>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${item.color} rounded-full`}
                          style={{ width: `${item.count > 0 ? `${(item.count / 145) * 100}%` : '0%'}` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </CardContent>
        </Card>

        {/* 设备状态 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Server className="w-4 h-4 text-blue-600" />
              设备运行状态
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {MOCK_DEVICE_STATUS.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                暂无设备数据
              </div>
            ) : (
              MOCK_DEVICE_STATUS.map((device) => (
                <div
                  key={device.name}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        device.status === 'running' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-medium text-slate-700">{device.name}</div>
                      <div className="text-xs text-slate-400">
                        今日 {device.patientCount} 例 · 平均 {device.avgTime}
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      device.status === 'running'
                        ? 'text-emerald-600 border-emerald-300'
                        : 'text-amber-600 border-amber-300'
                    }`}
                  >
                    {device.status === 'running' ? '运行中' : '维护中'}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* 待写报告列表 */}
      <Card className="overflow-hidden">
         <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between gap-3">
           <CardTitle className="text-base font-medium flex items-center gap-2">
             <Clock className="w-4 h-4 text-amber-500" />
             待写报告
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
             <Badge variant="secondary" className="text-xs">共 {filteredPending.length} 例</Badge>
           </div>
         </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>检查编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>检查部位</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>检查时间</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
              <TableBody>
                {filteredPending.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-slate-400 text-sm">
                      {patientSearch ? '未找到匹配患者的报告' : '暂无待写报告'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPending.map((item) => (
                 <TableRow key={item.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{item.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{item.patientName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                      {item.modality}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{item.bodyPart}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.studyType}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.examTime}</TableCell>
                  <TableCell>
                    {item.urgency === '急诊' ? (
                      <Badge variant="destructive" className="text-xs">急诊</Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">普通</Badge>
                    )}
                  </TableCell>
                   <TableCell className="text-right">
                     <button
                       className="text-sm text-blue-600 hover:text-blue-700"
                       onClick={() => toast.info('请从检查列表选择')}
                     >
                       立即阅片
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
