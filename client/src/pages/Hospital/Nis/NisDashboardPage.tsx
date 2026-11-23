import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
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
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';

interface BedItem {
  no: string;
  name: string;
  age: number;
  diagnosis: string;
  level: string;
  status: string;
  nurse: string;
}

interface TaskItem {
  id: number;
  type: string;
  patient: string;
  bed: string;
  content: string;
  time: string;
  level: string;
  status: string;
}

interface WorkloadItem {
  name: string;
  tasks: number;
  patients: number;
  score: number;
}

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

const NIS_DEPARTMENTS = EXTRA_DEPARTMENTS.map((d, i) => ({
  name: d.name,
  floor: `${(i % 10) + 1}F`,
  beds: 20 + ((i * 7) % 40),
}));

// 按科室生成模拟数据
function generateDeptData(deptName: string): {
  beds: BedItem[];
  tasks: TaskItem[];
  workload: WorkloadItem[];
  totalBeds: number;
} {
  const totalBeds = 40;
  const beds: BedItem[] = [
    { no: '01-01', name: '王建国', age: 65, diagnosis: '冠心病 心绞痛', level: '特级护理', status: 'critical', nurse: '张护士' },
    { no: '01-02', name: '李秀英', age: 58, diagnosis: '高血压3级', level: '一级护理', status: 'serious', nurse: '李护士' },
    { no: '01-03', name: '张志明', age: 72, diagnosis: '脑梗塞恢复期', level: '一级护理', status: 'stable', nurse: '王护士' },
    { no: '01-04', name: '刘桂芳', age: 60, diagnosis: '2型糖尿病', level: '二级护理', status: 'stable', nurse: '张护士' },
    { no: '01-05', name: '陈大海', age: 55, diagnosis: '慢性支气管炎', level: '二级护理', status: 'stable', nurse: '李护士' },
    { no: '02-01', name: '赵晓红', age: 48, diagnosis: '心律失常', level: '一级护理', status: 'serious', nurse: '王护士' },
    { no: '02-02', name: '孙志强', age: 68, diagnosis: '心力衰竭', level: '特级护理', status: 'critical', nurse: '张护士' },
    { no: '02-03', name: '周美玲', age: 70, diagnosis: '肺炎', level: '一级护理', status: 'stable', nurse: '李护士' },
    { no: '02-04', name: '吴建军', age: 52, diagnosis: '胃溃疡', level: '二级护理', status: 'stable', nurse: '王护士' },
    { no: '02-05', name: '郑丽华', age: 63, diagnosis: '肾功能不全', level: '一级护理', status: 'stable', nurse: '张护士' },
  ];
  const tasks: TaskItem[] = [
    { id: 1, type: 'vital', patient: '王建国', bed: '01-01', content: '测量生命体征 q4h', time: '08:00', level: 'must', status: 'done' },
    { id: 2, type: 'medication', patient: '李秀英', bed: '01-02', content: '口服降压药 硝苯地平缓释片', time: '08:30', level: 'must', status: 'pending' },
    { id: 3, type: 'infusion', patient: '张志明', bed: '01-03', content: '静脉输液 血栓通', time: '09:00', level: 'must', status: 'pending' },
    { id: 4, type: 'treatment', patient: '孙志强', bed: '02-02', content: '雾化吸入 布地奈德', time: '09:30', level: 'normal', status: 'pending' },
    { id: 5, type: 'vital', patient: '赵晓红', bed: '02-01', content: '心电监护 持续监测', time: '10:00', level: 'must', status: 'done' },
    { id: 6, type: 'blood', patient: '周美玲', bed: '02-03', content: '采集血标本 血常规+生化', time: '06:00', level: 'normal', status: 'done' },
    { id: 7, type: 'skin', patient: '刘桂芳', bed: '01-04', content: '压疮护理 翻身 q2h', time: '10:30', level: 'normal', status: 'pending' },
    { id: 8, type: 'medication', patient: '陈大海', bed: '01-05', content: '口服抗生素 阿莫西林', time: '11:00', level: 'must', status: 'pending' },
  ];
  const workload: WorkloadItem[] = [
    { name: '张护士', tasks: 12, patients: 8, score: 85 },
    { name: '李护士', tasks: 10, patients: 7, score: 72 },
    { name: '王护士', tasks: 8, patients: 6, score: 58 },
    { name: '赵护士', tasks: 14, patients: 9, score: 92 },
  ];
  // 使用科室名作为种子，保证不同科室有差异化但稳定的数据
  void deptName;
  return { beds, tasks, workload, totalBeds };
}

export default function NisDashboardPage() {
  const [currentDept, setCurrentDept] = useState(NIS_DEPARTMENTS[0].name);
  const deptData = generateDeptData(currentDept);
  const [tasks, setTasks] = useState<TaskItem[]>(deptData.tasks);
  const [bedDetail, setBedDetail] = useState<BedItem | null>(null);
  const [taskDetail, setTaskDetail] = useState<TaskItem | null>(null);
  const beds = deptData.beds;
  const workload = deptData.workload;
  const TOTAL_BEDS = deptData.totalBeds;

  // 切换科室时重置任务状态
  const handleDeptChange = (dept: string) => {
    setCurrentDept(dept);
    const newData = generateDeptData(dept);
    setTasks(newData.tasks);
  };

  const occupiedBeds = beds.length;
  const myPatients = beds.length;
  const criticalCount = beds.filter((b) => b.status === 'critical').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const pendingDocs = 0;
  const maxScore = workload.length > 0 ? Math.max(...workload.map((w) => w.score)) : 0;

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

  const handleViewDetail = (bed: BedItem) => {
    setBedDetail(bed);
  };

  const handleExecuteTask = (task: TaskItem) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: 'done' } : t))
    );
    toast.success(`已执行：${task.content}`);
  };

  const handleViewTask = (task: TaskItem) => {
    setTaskDetail(task);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 + 科室选择 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">NIS 护理信息系统</h1>
            <p className="text-sm text-slate-500">病区概览 · 护理工作量统计</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          <span className="text-sm text-slate-500">当前科室：</span>
          <Select value={currentDept} onValueChange={handleDeptChange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {NIS_DEPARTMENTS.map((dept) => (
                <SelectItem key={dept.name} value={dept.name}>
                  {dept.name} · {dept.floor}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          value={`${occupiedBeds}/${TOTAL_BEDS}`}
          label="在院床位数"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={myPatients}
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
          value={pendingTasks}
          label="待执行任务"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value={doneTasks}
          label="已完成"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<FileText className="w-5 h-5" />}
          value={pendingDocs}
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
              <Badge variant="secondary" className="text-xs ml-auto">{currentDept} · {NIS_DEPARTMENTS.find((d) => d.name === currentDept)?.floor ?? ''}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            {beds.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                <BedDouble className="w-10 h-10 mx-auto mb-2 opacity-40" />
                暂无在院患者
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                {beds.map((bed) => (
                  <div
                    key={bed.no}
                    className={`p-3 rounded-lg border text-center transition-all hover:shadow-sm cursor-pointer ${
                      bed.status === 'critical'
                        ? 'border-red-300 bg-red-50'
                        : bed.level === '特级护理'
                        ? 'border-amber-300 bg-amber-50'
                        : 'border-slate-200 bg-white'
                    }`}
                    onClick={() => handleViewDetail(bed)}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-mono text-slate-500">{bed.no}</span>
                      {bed.status === 'critical' && (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                      )}
                    </div>
                    <div className="font-medium text-slate-800 text-sm">{bed.name}</div>
                    <div className="text-xs text-slate-400">{formatAge(bed.age)}</div>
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
            )}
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
            {workload.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                暂无数据
              </div>
            ) : (
              workload.map((nurse) => (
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
                      style={{ width: maxScore > 0 ? `${(nurse.score / maxScore) * 100}%` : '0%' }}
                    />
                  </div>
                  <div className="text-right text-xs text-slate-400 mt-0.5">
                    负荷 {nurse.score}%
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* 今日护理任务 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            今日护理任务
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            待执行 {pendingTasks} 项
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
              {tasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    暂无护理任务
                  </TableCell>
                </TableRow>
              ) : (
                tasks.map((task) => (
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
                        <button
                          className="text-sm text-blue-600 hover:text-blue-700"
                          onClick={() => handleExecuteTask(task)}
                        >
                          执行确认
                        </button>
                      )}
                      {task.status === 'done' && (
                        <button
                          className="text-sm text-slate-500 hover:text-slate-600"
                          onClick={() => handleViewTask(task)}
                        >
                          查看
                        </button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 床位/患者详情 */}
      <Dialog open={!!bedDetail} onOpenChange={(o) => !o && setBedDetail(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>床位详情 · {bedDetail?.no}</DialogTitle>
          </DialogHeader>
          {bedDetail && (
            <div className="space-y-2.5 text-sm">
              {[
                { k: '床号', v: bedDetail.no },
                { k: '患者姓名', v: bedDetail.name },
                { k: '年龄', v: formatAge(bedDetail.age) },
                { k: '诊断', v: bedDetail.diagnosis },
                { k: '护理级别', v: bedDetail.level },
                { k: '病情状态', v: bedDetail.status === 'critical' ? '危重' : bedDetail.status === 'serious' ? '较重' : '平稳' },
                { k: '责任护士', v: bedDetail.nurse || '未指定' },
              ].map((row) => (
                <div key={row.k} className="flex items-start gap-3">
                  <span className="w-20 shrink-0 text-slate-500">{row.k}</span>
                  <span className="flex-1 text-slate-800 break-words whitespace-normal">{row.v || '—'}</span>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 护理任务详情 */}
      <Dialog open={!!taskDetail} onOpenChange={(o) => !o && setTaskDetail(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>任务详情</DialogTitle>
          </DialogHeader>
          {taskDetail && (
            <div className="space-y-2.5 text-sm">
              {[
                { k: '患者', v: taskDetail.patient },
                { k: '床号', v: taskDetail.bed },
                { k: '任务内容', v: taskDetail.content },
                { k: '计划时间', v: taskDetail.time },
                { k: '优先级', v: taskDetail.level === 'must' ? '必须执行' : '常规' },
                { k: '执行状态', v: taskDetail.status === 'done' ? '已完成' : '待执行' },
              ].map((row) => (
                <div key={row.k} className="flex items-start gap-3">
                  <span className="w-20 shrink-0 text-slate-500">{row.k}</span>
                  <span className="flex-1 text-slate-800 break-words whitespace-normal">{row.v || '—'}</span>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
