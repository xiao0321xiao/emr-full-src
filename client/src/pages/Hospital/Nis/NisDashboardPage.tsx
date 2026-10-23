import { useState } from 'react';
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

const NIS_DEPARTMENTS = [
  { name: '心内科一病区', floor: '2F', beds: 50 },
  { name: '呼吸内科病区', floor: '3F', beds: 45 },
  { name: '神经内科病区', floor: '4F', beds: 48 },
  { name: '普外科病区', floor: '5F', beds: 52 },
  { name: '骨科病区', floor: '6F', beds: 40 },
  { name: 'ICU', floor: '7F', beds: 20 },
];

// 按科室生成确定性模拟数据
function generateDeptData(deptName: string): {
  beds: BedItem[];
  tasks: TaskItem[];
  workload: WorkloadItem[];
  totalBeds: number;
} {
  const dept = NIS_DEPARTMENTS.find((d) => d.name === deptName) ?? NIS_DEPARTMENTS[0];
  const seed = deptName.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const bedCount = Math.max(8, dept.beds - (seed % 20));
  const surnames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴'];
  const givenNames = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋'];
  const diagnoses = [
    '冠心病', '高血压', '糖尿病', '脑梗塞', '肺炎',
    '胃溃疡', '骨折', '心律失常', '心衰', '慢阻肺',
  ];
  const levels = ['特级护理', '一级护理', '二级护理', '三级护理'];
  const statuses = ['normal', 'normal', 'normal', 'critical'];
  const nurses = ['张护士', '李护士', '王护士', '赵护士', '陈护士'];
  const beds: BedItem[] = [];
  for (let i = 0; i < bedCount; i++) {
    const s = (seed + i * 7) % 100;
    beds.push({
      no: `${String(Math.floor(i / 4) + 1).padStart(2, '0')}${(i % 4) + 1}`,
      name: surnames[s % surnames.length] + givenNames[(s + 3) % givenNames.length],
      age: 25 + (s % 60),
      diagnosis: diagnoses[s % diagnoses.length],
      level: levels[s % levels.length],
      status: statuses[s % statuses.length],
      nurse: nurses[s % nurses.length],
    });
  }
  const taskTypes = ['vital', 'medication', 'infusion', 'treatment', 'blood', 'skin'];
  const taskContents = [
    '测量生命体征', '口服给药', '静脉输液', '换药治疗',
    '采血化验', '压疮护理', '血糖监测', '吸氧护理',
  ];
  const tasks: TaskItem[] = [];
  const taskCount = Math.min(12, bedCount);
  for (let i = 0; i < taskCount; i++) {
    const s = (seed + i * 11) % 100;
    const bedIdx = s % bedCount;
    tasks.push({
      id: i + 1,
      type: taskTypes[s % taskTypes.length],
      patient: beds[bedIdx].name,
      bed: beds[bedIdx].no,
      content: taskContents[s % taskContents.length],
      time: `${8 + Math.floor(s / 10)}:${(s * 3) % 60 < 10 ? '0' : ''}${(s * 3) % 60}`,
      level: s % 3 === 0 ? '高' : '普通',
      status: s % 4 === 0 ? 'done' : 'pending',
    });
  }
  const workload: WorkloadItem[] = nurses.map((name, idx) => ({
    name,
    tasks: 5 + ((seed + idx * 3) % 8),
    patients: 4 + ((seed + idx * 2) % 6),
    score: 60 + ((seed + idx * 7) % 35),
  }));
  return { beds, tasks, workload, totalBeds: dept.beds };
}

export default function NisDashboardPage() {
  const [currentDept, setCurrentDept] = useState(NIS_DEPARTMENTS[0].name);
  const deptData = generateDeptData(currentDept);
  const [tasks, setTasks] = useState<TaskItem[]>(deptData.tasks);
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

  const handleViewDetail = () => {
    toast.info('功能开发中');
  };

  const handleExecuteTask = (task: TaskItem) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: 'done' } : t))
    );
    toast.success(`已执行：${task.content}`);
  };

  const handleViewTask = (task: TaskItem) => {
    toast.info(`任务详情：${task.content}`);
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 + 科室选择 */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">NIS 护理信息系统</h1>
            <p className="text-sm text-slate-500">病区概览 · 护理工作量统计</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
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
                暂无床位数据
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-2">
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
                    onClick={handleViewDetail}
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
                暂无工作量数据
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
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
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
    </div>
  );
}
