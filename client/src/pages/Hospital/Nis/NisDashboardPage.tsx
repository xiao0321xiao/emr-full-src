import {
  LayoutDashboard,
  Users,
  BedDouble,
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  CheckCircle,
  Heart,
  Thermometer,
  Pill,
  Syringe,
  Droplets,
  UserCheck,
  FileText,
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

const MOCK_BEDS = [
  { no: '201-1', name: '张大爷', age: 72, diagnosis: '冠心病', level: '一级护理', status: 'critical', nurse: '张护士' },
  { no: '201-2', name: '李阿姨', age: 65, diagnosis: '高血压3级', level: '二级护理', status: 'stable', nurse: '张护士' },
  { no: '202-1', name: '王大爷', age: 78, diagnosis: '心力衰竭', level: '一级护理', status: 'critical', nurse: '李护士' },
  { no: '202-2', name: '赵阿姨', age: 58, diagnosis: '心律失常', level: '二级护理', status: 'stable', nurse: '李护士' },
  { no: '203-1', name: '刘大爷', age: 68, diagnosis: '心梗术后', level: '特级护理', status: 'critical', nurse: '王护士' },
  { no: '203-2', name: '陈阿姨', age: 55, diagnosis: '心绞痛', level: '二级护理', status: 'stable', nurse: '王护士' },
  { no: '204-1', name: '孙大爷', age: 70, diagnosis: '糖尿病', level: '三级护理', status: 'stable', nurse: '赵护士' },
  { no: '204-2', name: '周阿姨', age: 62, diagnosis: '高血脂', level: '三级护理', status: 'stable', nurse: '赵护士' },
  { no: '205-1', name: '吴大爷', age: 75, diagnosis: '肺心病', level: '一级护理', status: 'critical', nurse: '钱护士' },
  { no: '205-2', name: '郑阿姨', age: 50, diagnosis: '心肌炎', level: '二级护理', status: 'stable', nurse: '钱护士' },
];

const MOCK_TASKS = [
  { id: 1, type: 'vital', patient: '刘大爷', bed: '203-1', content: '测血压、体温、脉搏、呼吸', time: '08:00', level: 'must', status: 'pending' },
  { id: 2, type: 'medication', patient: '张大爷', bed: '201-1', content: '阿司匹林肠溶片 100mg 口服', time: '08:30', level: 'must', status: 'pending' },
  { id: 3, type: 'infusion', patient: '王大爷', bed: '202-1', content: '生理盐水250ml + 硝酸甘油10mg 静滴', time: '09:00', level: 'must', status: 'pending' },
  { id: 4, type: 'treatment', patient: '李阿姨', bed: '201-2', content: '换药（左下肢）', time: '10:00', level: 'normal', status: 'pending' },
  { id: 5, type: 'vital', patient: '吴大爷', bed: '205-1', content: '测血压（每4小时）', time: '12:00', level: 'must', status: 'pending' },
  { id: 6, type: 'medication', patient: '赵阿姨', bed: '202-2', content: '硝苯地平缓释片 30mg 口服', time: '08:30', level: 'must', status: 'done' },
  { id: 7, type: 'blood', patient: '刘大爷', bed: '203-1', content: '采血（生化全套）', time: '06:30', level: 'normal', status: 'done' },
  { id: 8, type: 'skin', patient: '王大爷', bed: '202-1', content: '压疮护理', time: '14:00', level: 'normal', status: 'pending' },
];

const workloadData = [
  { name: '张护士', tasks: 12, patients: 4, score: 85 },
  { name: '李护士', tasks: 10, patients: 4, score: 72 },
  { name: '王护士', tasks: 15, patients: 3, score: 95 },
  { name: '赵护士', tasks: 8, patients: 4, score: 60 },
  { name: '钱护士', tasks: 11, patients: 5, score: 78 },
];

const maxScore = Math.max(...workloadData.map((w) => w.score));

export default function NisDashboardPage() {
  const criticalCount = MOCK_BEDS.filter((b) => b.status === 'critical').length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'vital': return <Thermometer className="w-4 h-4" />;
      case 'medication': return <Pill className="w-4 h-4" />;
      case 'infusion': return <Droplets className="w-4 h-4" />;
      case 'treatment': return <Syringe className="w-4 h-4" />;
      case 'blood': return <Heart className="w-4 h-4" />;
      case 'skin': return <Activity className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'vital': return 'bg-blue-100 text-blue-600';
      case 'medication': return 'bg-purple-100 text-purple-600';
      case 'infusion': return 'bg-emerald-100 text-emerald-600';
      case 'treatment': return 'bg-amber-100 text-amber-600';
      case 'blood': return 'bg-red-100 text-red-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <LayoutDashboard className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">NIS 护理信息系统</h1>
          <p className="text-sm text-slate-500">病区概览 · 护理工作量统计</p>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          value="42/50"
          label="在院床位数"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={MOCK_BEDS.length}
          label="我的管床"
          change={0}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={criticalCount}
          label="危重患者"
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          value={MOCK_TASKS.filter((t) => t.status === 'pending').length}
          label="待执行任务"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value={MOCK_TASKS.filter((t) => t.status === 'done').length}
          label="已完成"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<FileText className="w-5 h-5" />}
          value={5}
          label="待写文书"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 病区概览 + 工作量 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 床位一览 */}
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              病区床位一览
              <Badge variant="secondary" className="text-xs ml-auto">心内科一病区 · 2F</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="grid grid-cols-5 gap-2">
              {MOCK_BEDS.map((bed) => (
                <div
                  key={bed.no}
                  className={`p-3 rounded-lg border text-center transition-all hover:shadow-sm cursor-pointer ${
                    bed.status === 'critical'
                      ? 'border-red-300 bg-red-50'
                      : bed.level === '特级护理'
                      ? 'border-amber-300 bg-amber-50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-mono text-slate-500">{bed.no}</span>
                    {bed.status === 'critical' && (
                      <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                    )}
                  </div>
                  <div className="font-medium text-slate-800 text-sm">{bed.name}</div>
                  <div className="text-xs text-slate-400">{bed.age}岁</div>
                  <div className="text-xs text-slate-500 mt-1 truncate" title={bed.diagnosis}>
                    {bed.diagnosis}
                  </div>
                  <div className="mt-1.5">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        bed.level === '特级护理'
                          ? 'text-red-600 border-red-300'
                          : bed.level === '一级护理'
                          ? 'text-orange-600 border-orange-300'
                          : bed.level === '二级护理'
                          ? 'text-amber-600 border-amber-300'
                          : 'text-emerald-600 border-emerald-300'
                      }`}
                    >
                      {bed.level}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 护理工作量 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              护理工作量
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            {workloadData.map((nurse) => (
              <div key={nurse.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700 font-medium">{nurse.name}</span>
                  <span className="text-slate-500 text-xs">
                    {nurse.tasks}项任务 · {nurse.patients}人
                  </span>
                </div>
                <div className="h-4 bg-slate-200 rounded-full overflow-hidden flex items-center px-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      nurse.score > 85 ? 'bg-red-400' : nurse.score > 70 ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${(nurse.score / maxScore) * 100}%` }}
                  />
                </div>
                <div className="text-right text-xs text-slate-400 mt-0.5">
                  负荷 {nurse.score}%
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 今日护理任务 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            今日护理任务
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            待执行 {MOCK_TASKS.filter((t) => t.status === 'pending').length} 项
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-20">时间</TableHead>
                <TableHead className="w-16">类型</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>任务内容</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_TASKS.map((task) => (
                <TableRow key={task.id} className="hover:bg-slate-50">
                  <TableCell className="text-sm font-medium text-slate-700">{task.time}</TableCell>
                  <TableCell>
                    <div className={`w-7 h-7 rounded flex items-center justify-center ${getTypeColor(task.type)}`}>
                      {getTypeIcon(task.type)}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-slate-800 text-sm">{task.patient}</TableCell>
                  <TableCell className="text-sm text-slate-600 font-mono">{task.bed}</TableCell>
                  <TableCell className="text-sm text-slate-600">{task.content}</TableCell>
                  <TableCell>
                    {task.level === 'must' ? (
                      <Badge variant="destructive" className="text-xs">必读</Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">常规</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {task.status === 'done' ? (
                      <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">待执行</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {task.status === 'pending' && (
                      <button className="text-sm text-blue-600 hover:text-blue-700">执行确认</button>
                    )}
                    {task.status === 'done' && (
                      <button className="text-sm text-slate-500 hover:text-slate-600">查看</button>
                    )}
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
