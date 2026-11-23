import { useState, useEffect } from 'react';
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
import { listInpatients, listOrders } from '@client/src/api/his';

interface BedItem {
  no: string;
  name: string;
  age: number;
  diagnosis: string;
  level: string;
  status: string;
  nurse: string;
  dept: string;
}

interface TaskItem {
  id: string;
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

const ORDER_TYPE_MAP: Record<string, string> = {
  drug: 'medication',
  medication: 'medication',
  exam: 'treatment',
  laboratory: 'blood',
  treatment: 'treatment',
  nursing: 'vital',
  operation: 'treatment',
  other: 'treatment',
};

const isTodoOrderStatus = (status?: string) =>
  !status || status === 'pending' || status === 'active' || status === 'verified';

const formatOrderTime = (startTime?: string): string => {
  if (!startTime) return '';
  const d = new Date(startTime);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export default function NisDashboardPage() {
  /* 科室：默认「全部科室」，避免选中科室把真实病区数据筛成空 */
  const [currentDept, setCurrentDept] = useState('all');
  const [allBeds, setAllBeds] = useState<BedItem[]>([]);
  const [allTasks, setAllTasks] = useState<TaskItem[]>([]);
  const [executedCount, setExecutedCount] = useState(0);
  const [workloadData, setWorkloadData] = useState<WorkloadItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [bedDetail, setBedDetail] = useState<BedItem | null>(null);
  const [taskDetail, setTaskDetail] = useState<TaskItem | null>(null);

  /* 病区概览接真实数据：住院患者库出床位卡，医嘱库出待执行任务 */
  const fetchDashboard = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [ipRes, orderRes] = await Promise.all([
        listInpatients({ page: 1, pageSize: 200 }),
        listOrders().catch(() => []),
      ]);
      const rows = (ipRes as any)?.items || [];
      const bedItems: BedItem[] = rows.map((r: any) => {
        const level = r.nursingGrade || '二级护理';
        return {
          no: r.bedNo || '—',
          name: r.patientName || r.name || '',
          age: r.age != null ? Number(r.age) || 0 : 0,
          diagnosis: r.diagnosis || '',
          level,
          status: level === '特级护理' || level === '一级护理' ? 'critical' : 'stable',
          nurse: '',
          dept: r.currentDeptName || r.admittingDeptName || '',
        };
      });
      setAllBeds(bedItems);

      const orders = Array.isArray(orderRes) ? orderRes : [];
      setExecutedCount(orders.filter((o) => o.status === 'executed').length);
      const todo = orders
        .filter((o) => isTodoOrderStatus(o.status))
        .slice(0, 12)
        .map<TaskItem>((o) => ({
          id: String(o.id),
          type: ORDER_TYPE_MAP[String(o.orderCategory || '')] || 'treatment',
          patient: o.patientName || '',
          bed: o.bedNo || '',
          content: o.content || '',
          time: formatOrderTime(o.startTime),
          level: o.orderType === 'temporary' ? 'must' : 'normal',
          status: 'pending',
        }));
      setAllTasks(todo);

      /* 执行护士工作量：按已执行医嘱的执行人聚合任务数与管床数 */
      const byNurse = new Map<string, { tasks: number; patients: Set<string> }>();
      orders.forEach((o) => {
        const nurse = String(o.nurseName || '').trim();
        if (!nurse) return;
        const stat = byNurse.get(nurse) || { tasks: 0, patients: new Set<string>() };
        stat.tasks += 1;
        if (o.inpatientId) stat.patients.add(o.inpatientId);
        byNurse.set(nurse, stat);
      });
      setWorkloadData(
        Array.from(byNurse.entries()).map(([name, stat]) => ({
          name,
          tasks: stat.tasks,
          patients: stat.patients.size,
          score: Math.min(100, stat.tasks * 5),
        })),
      );
    } catch {
      toast.error('病区数据加载失败，请检查后端服务');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboard();
  }, []);

  /* 切科室只做筛选；选中科室没有在院患者时回退展示全部，避免整页空白 */
  const handleDeptChange = (dept: string) => {
    setCurrentDept(dept);
  };

  const matchedBeds = currentDept === 'all'
    ? allBeds
    : allBeds.filter(
        (b) => b.dept === currentDept || b.dept.includes(currentDept) || currentDept.includes(b.dept),
      );
  const deptFallback = currentDept !== 'all' && matchedBeds.length === 0 && allBeds.length > 0;
  const beds = deptFallback ? allBeds : matchedBeds;

  const matchedTasks = currentDept === 'all'
    ? allTasks
    : allTasks.filter(
        (t) => beds.some((b) => (b.name && b.name === t.patient) || (b.no !== '—' && b.no === t.bed)),
      );
  const tasks = deptFallback ? allTasks : matchedTasks;

  const occupiedBeds = beds.length;
  const myPatients = beds.length;
  const criticalCount = beds.filter((b) => b.status === 'critical').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
  const doneTasks = executedCount;
  const pendingDocs = 0;
  const workload = workloadData;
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

  const executeTask = (task: TaskItem) => {
    setAllTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: 'done' } : t)));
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
              <SelectItem value="all">全部科室</SelectItem>
              {NIS_DEPARTMENTS.map((dept) => (
                <SelectItem key={dept.name} value={dept.name}>
                  {dept.name}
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
          value={occupiedBeds}
          label="在院患者数"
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
              <Badge variant="secondary" className="text-xs ml-auto">
                {currentDept === 'all' ? '全部科室' : currentDept}
                {deptFallback ? '（本科室暂无在院，显示全部）' : ''}
              </Badge>
              {loading && <span className="text-xs text-slate-400 animate-pulse">同步中</span>}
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
                          onClick={() => executeTask(task)}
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
