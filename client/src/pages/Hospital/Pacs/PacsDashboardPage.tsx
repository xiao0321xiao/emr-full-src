import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ImageIcon,
  FileCheck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  MonitorPlay,
  Clock,
  Server,
  Search,
} from 'lucide-react';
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
  sampling: '已登记',
  processing: '检查中',
  resulted: '已出报告',
  cancelled: '已取消',
};

function modalityOf(item: HisExamRequest): string {
  const text = `${item.examItem ?? ''} ${item.examCategory ?? ''}`.toUpperCase();
  if (text.includes('MRI') || text.includes('磁共振')) return 'MRI';
  if (text.includes('CT')) return 'CT';
  if (text.includes('超声') || text.includes('B超') || text.includes('彩超')) return 'US';
  if (text.includes('DR') || text.includes('X光') || text.includes('X线') || text.includes('胸片')) return 'DR';
  return '其他';
}

const MODALITY_COLORS: Record<string, string> = {
  CT: 'bg-blue-600',
  MRI: 'bg-purple-600',
  US: 'bg-amber-500',
  DR: 'bg-emerald-600',
  其他: 'bg-slate-500',
};

export default function PacsDashboardPage() {
  const navigate = useNavigate();
  const [patientSearch, setPatientSearch] = useState('');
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
        setLoadError(error instanceof Error ? error.message : '影像申请加载失败');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalExams = requests.length;
  const resulted = requests.filter((i) => i.status === 'resulted').length;
  const pendingReports = requests.filter((i) => i.status === 'pending' || i.status === 'paid' || i.status === 'processing').length;
  const urgentCount = requests.filter((i) => i.status === 'processing' && (i.examItem ?? '').includes('急')).length;
  const reportRate = totalExams > 0 ? Math.round((resulted / totalExams) * 100) : 0;

  const modalityStats = useMemo(() => {
    const counts: Record<string, number> = { CT: 0, MRI: 0, US: 0, DR: 0, 其他: 0 };
    requests.forEach((item) => {
      counts[modalityOf(item)] = (counts[modalityOf(item)] ?? 0) + 1;
    });
    return Object.keys(counts).map((name) => ({ name, count: counts[name], color: MODALITY_COLORS[name] ?? 'bg-slate-500' }));
  }, [requests]);

  const deptStats = useMemo(() => {
    const map = new Map<string, number>();
    requests.forEach((item) => {
      const dept = item.department || item.departmentTo || '未填写科室';
      map.set(dept, (map.get(dept) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [requests]);

  const filteredPending = useMemo(
    () =>
      requests
        .filter((i) => i.status !== 'resulted' && i.status !== 'cancelled')
        .filter((i) => patientSearch.trim() === '' || (i.patientName ?? '').includes(patientSearch.trim())),
    [requests, patientSearch],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center gap-2">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">PACS 影像系统</h1>
          <p className="text-sm text-slate-500">检查申请 · 待报告 · 科室分布</p>
        </div>
      </div>

      {loadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          影像申请加载失败：{loadError}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard icon={<ImageIcon className="w-5 h-5" />} value={totalExams} label="检查申请总量" iconBg="bg-blue-100" iconColor="text-blue-600" />
        <StatCard icon={<FileCheck className="w-5 h-5" />} value={`${reportRate}%`} label="报告完成率" iconBg="bg-emerald-100" iconColor="text-emerald-600" />
        <StatCard icon={<Clock className="w-5 h-5" />} value={pendingReports} label="待写报告" iconBg="bg-amber-100" iconColor="text-amber-600" />
        <StatCard icon={<AlertTriangle className="w-5 h-5" />} value={urgentCount} label="急诊在检" iconBg="bg-red-100" iconColor="text-red-600" />
        <StatCard icon={<MonitorPlay className="w-5 h-5" />} value={`${resulted}/${totalExams}`} label="报告/申请" iconBg="bg-purple-100" iconColor="text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              各类型检查量
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {loading ? (
              <div className="py-12 text-center text-slate-400 text-sm">加载中…</div>
            ) : totalExams === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">暂无检查数据</div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {modalityStats.map((item) => (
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
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${(item.count / Math.max(1, totalExams)) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Server className="w-4 h-4 text-blue-600" />
              申请科室分布
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {loading ? (
              <div className="py-8 text-center text-slate-400 text-sm">加载中…</div>
            ) : deptStats.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">暂无科室数据</div>
            ) : (
              deptStats.map((dept) => (
                <div key={dept.name} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <div className="text-sm font-medium text-slate-700">{dept.name}</div>
                  </div>
                  <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">{dept.count} 例</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            待写报告
          </CardTitle>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 sm:w-44">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者姓名"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="pl-8 h-8 w-full text-sm"
              />
            </div>
            <Badge variant="secondary" className="text-xs self-start sm:self-auto">共 {filteredPending.length} 例</Badge>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>检查编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>开单医生</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center text-slate-400 text-sm">加载中…</TableCell>
                </TableRow>
              ) : filteredPending.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center text-slate-400 text-sm">
                    {patientSearch ? '未找到匹配患者的报告' : '暂无待写报告'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredPending.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-sm text-slate-600">{item.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{item.patientName || '—'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                        {modalityOf(item)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{item.examItem || '—'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{item.department || item.departmentTo || '—'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{item.orderingDoctor || '—'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs text-slate-600 border-slate-300">
                        {STATUS_LABELS[item.status] ?? item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <button className="text-sm text-blue-600 hover:text-blue-700" onClick={() => navigate(`/hospital/pacs/viewer?examId=${item.id}`)}>查看影像</button>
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
