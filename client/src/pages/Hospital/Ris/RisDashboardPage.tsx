import { useEffect, useMemo, useState } from 'react';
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
  UserCheck,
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
import { listExamRequests } from '@client/src/api/his';
import type { HisExamRequest } from '@shared/api.interface';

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

const STATUS_LABELS: Record<string, string> = {
  pending: '待检查',
  paid: '已缴费',
  sampling: '已采样',
  processing: '检查中',
  resulted: '已出报告',
  cancelled: '已取消',
};

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-slate-50 text-slate-600 border-slate-200',
  paid: 'bg-blue-50 text-blue-700 border-blue-200',
  sampling: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  processing: 'bg-amber-50 text-amber-700 border-amber-200',
  resulted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

function categoryOf(item: HisExamRequest): string {
  const text = `${item.examItem ?? ''} ${item.examCategory ?? ''}`.toUpperCase();
  if (text.includes('MRI') || text.includes('磁共振')) return 'MRI';
  if (text.includes('CT')) return 'CT';
  if (text.includes('超声') || text.includes('B超') || text.includes('彩超')) return '超声';
  if (text.includes('DR') || text.includes('X光') || text.includes('X线') || text.includes('胸片')) return 'DR/X光';
  return '其他';
}

export default function RisDashboardPage() {
  const [requests, setRequests] = useState<HisExamRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    listExamRequests()
      .then((list) => {
        if (!active) return;
        setRequests((list ?? []).filter((item) => item.requestType === 'radiology'));
        setLoadError('');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setRequests([]);
        setLoadError(error instanceof Error ? error.message : '检查申请加载失败');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const total = requests.length;
  const pendingCount = requests.filter((i) => i.status === 'pending' || i.status === 'paid').length;
  const checkingCount = requests.filter((i) => i.status === 'processing' || i.status === 'sampling').length;
  const completedCount = requests.filter((i) => i.status === 'resulted').length;
  const cancelledCount = requests.filter((i) => i.status === 'cancelled').length;
  const reportRate = total > 0 ? `${Math.round((completedCount / total) * 100)}%` : '0%';

  const statusBars = [
    { name: '待检查', count: pendingCount, color: 'bg-slate-400' },
    { name: '检查中', count: checkingCount, color: 'bg-amber-500' },
    { name: '已出报告', count: completedCount, color: 'bg-emerald-500' },
    { name: '已取消', count: cancelledCount, color: 'bg-red-400' },
  ];
  const maxStatus = Math.max(1, ...statusBars.map((i) => i.count));

  const typeStats = useMemo(() => {
    const colors: Record<string, string> = {
      CT: 'bg-blue-500',
      MRI: 'bg-purple-500',
      'DR/X光': 'bg-emerald-500',
      超声: 'bg-amber-500',
      其他: 'bg-slate-400',
    };
    const counts: Record<string, number> = { CT: 0, MRI: 0, 'DR/X光': 0, 超声: 0, 其他: 0 };
    requests.forEach((item) => {
      counts[categoryOf(item)] = (counts[categoryOf(item)] ?? 0) + 1;
    });
    return Object.keys(counts).map((name) => ({
      name,
      count: counts[name],
      pct: total > 0 ? Math.round((counts[name] / total) * 100) : 0,
      color: colors[name] ?? 'bg-slate-400',
    }));
  }, [requests, total]);

  const pendingList = useMemo(
    () => requests.filter((i) => i.status === 'pending' || i.status === 'paid' || i.status === 'processing').slice(0, 8),
    [requests],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">RIS 放射信息系统</h1>
          <p className="text-sm text-slate-500">检查申请 · 检查进度 · 报告率</p>
        </div>
      </div>

      {loadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          检查申请加载失败：{loadError}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <StatCard icon={<CalendarCheck className="w-5 h-5" />} value={total} label="检查申请总数" iconBg="bg-blue-100" iconColor="text-blue-600" />
        <StatCard icon={<UserCheck className="w-5 h-5" />} value={pendingCount} label="待检查" iconBg="bg-emerald-100" iconColor="text-emerald-600" />
        <StatCard icon={<Activity className="w-5 h-5" />} value={checkingCount} label="检查中" iconBg="bg-amber-100" iconColor="text-amber-600" />
        <StatCard icon={<ClipboardList className="w-5 h-5" />} value={completedCount} label="已完成" iconBg="bg-cyan-100" iconColor="text-cyan-600" />
        <StatCard icon={<FileEdit className="w-5 h-5" />} value={completedCount} label="已报告" iconBg="bg-purple-100" iconColor="text-purple-600" />
        <StatCard icon={<CheckCircle className="w-5 h-5" />} value={reportRate} label="报告率" iconBg="bg-teal-100" iconColor="text-teal-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              检查申请状态分布
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {statusBars.map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">{item.name}</span>
                  <span className="text-slate-500">{item.count} 例</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all`}
                    style={{ width: `${(item.count / maxStatus) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {!loading && total === 0 && (
              <div className="text-center text-sm text-slate-400 py-6">暂无放射检查申请记录</div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              各类型占比
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {typeStats.map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">{item.name}</span>
                  <span className="text-slate-500">{item.count} 例 ({item.pct}%)</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full transition-all`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-blue-600" />
              待检查申请
            </CardTitle>
            <Badge variant="secondary" className="text-xs">{pendingList.length} 条</Badge>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>患者</TableHead>
                  <TableHead>检查项目</TableHead>
                  <TableHead>申请科室</TableHead>
                  <TableHead>开单医生</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-sm text-slate-400 py-6">加载中…</TableCell>
                  </TableRow>
                ) : pendingList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-sm text-slate-400 py-6">暂无待检查申请</TableCell>
                  </TableRow>
                ) : (
                  pendingList.map((item) => (
                    <TableRow key={item.id} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-800 text-sm">{item.patientName || '—'}</TableCell>
                      <TableCell className="text-sm text-slate-600 truncate max-w-[160px]">{item.examItem || '—'}</TableCell>
                      <TableCell className="text-sm text-slate-600">{item.department || item.departmentTo || '—'}</TableCell>
                      <TableCell className="text-sm text-slate-600">{item.orderingDoctor || '—'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs ${STATUS_BADGE[item.status] ?? 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                          {STATUS_LABELS[item.status] ?? item.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" />
              当前检查队列
            </CardTitle>
            <Badge variant="secondary" className="text-xs">{pendingCount + checkingCount} 人等待/在检</Badge>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {loading ? (
              <div className="text-center text-sm text-slate-400 py-6">加载中…</div>
            ) : pendingList.length === 0 ? (
              <div className="text-center text-sm text-slate-400 py-6">暂无排队申请</div>
            ) : (
              pendingList.map((item, index) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    item.status === 'processing' ? 'border-blue-300 bg-blue-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white ${
                        item.status === 'processing' ? 'bg-blue-500' : 'bg-slate-400'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="font-medium text-slate-800 text-sm">{item.patientName || '—'}</div>
                      <div className="text-xs text-slate-500">{item.examItem || '—'}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">{item.departmentTo || item.department || '—'}</div>
                    {item.status === 'processing' ? (
                      <span className="text-xs text-blue-600 flex items-center justify-end gap-1">
                        <UserCheck className="w-3 h-3" />检查中
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">等待中</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
