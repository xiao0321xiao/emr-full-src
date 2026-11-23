import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listExamRequests } from '@client/src/api/his';
import type { HisExamRequest } from '@shared/api.interface';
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

interface DeptStat { dept: string; count: number; percent: number; color: string }
interface LabSample {
  id: string;
  patientName: string;
  item: string;
  dept: string;
  doctor: string;
  receivedAt: string;
  status: string;
}
interface QcStatusItem { name: string; status: 'normal' | 'abnormal'; lastCheck: string; result: string }

const DEPT_COLORS = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-rose-500', 'bg-cyan-500'];

function loadQcRecords(): { instrument: string; date: string; status: string }[] {
  try {
    const raw = localStorage.getItem('lis_qc_records');
    return raw ? (JSON.parse(raw) as { instrument: string; date: string; status: string }[]) : [];
  } catch {
    return [];
  }
}

export default function LisDashboardPage() {
  const navigate = useNavigate();
  const [patientSearch, setPatientSearch] = useState('');
  const [labRequests, setLabRequests] = useState<HisExamRequest[]>([]);
  const [qcRecords] = useState(() => loadQcRecords());

  useEffect(() => {
    let cancelled = false;
    listExamRequests()
      .then((list) => {
        if (cancelled) return;
        setLabRequests((Array.isArray(list) ? list : []).filter((r) => r.requestType === 'lab'));
      })
      .catch(() => {
        if (!cancelled) setLabRequests([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totalSamples = labRequests.length;
  const resulted = labRequests.filter((r) => r.status === 'resulted').length;
  const completedRate = totalSamples > 0 ? Math.round((resulted / totalSamples) * 100) : 0;
  const pendingReviews = labRequests.filter(
    (r) => r.status === 'pending' || r.status === 'sampling' || r.status === 'processing',
  ).length;

  const qcAbnormalCount = qcRecords.filter((r) => r.status !== 'in-control').length;
  const qcTotalCount = qcRecords.length;

  const deptStats: DeptStat[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of labRequests) {
      const dept = r.departmentTo || r.department || '未指定科室';
      map.set(dept, (map.get(dept) || 0) + 1);
    }
    const total = labRequests.length;
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([dept, count], i) => ({
        dept,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
        color: DEPT_COLORS[i % DEPT_COLORS.length],
      }));
  }, [labRequests]);
  const maxCount = Math.max(...deptStats.map((d) => d.count), 1);

  const qcStatuses: QcStatusItem[] = useMemo(() => {
    const latest = new Map<string, { instrument: string; date: string; status: string }>();
    for (const r of qcRecords) {
      const prev = latest.get(r.instrument);
      if (!prev || r.date >= prev.date) latest.set(r.instrument, r);
    }
    return Array.from(latest.values()).map((r) => ({
      name: r.instrument,
      status: r.status === 'in-control' ? 'normal' : 'abnormal',
      lastCheck: r.date,
      result: r.status === 'in-control' ? '在控' : r.status === 'warning' ? '警告' : '失控',
    }));
  }, [qcRecords]);

  const samples: LabSample[] = labRequests.map((r) => ({
    id: r.id,
    patientName: r.patientName || '未填写',
    item: r.examItem,
    dept: r.department || r.departmentTo || '未指定',
    doctor: r.orderingDoctor || '--',
    receivedAt: r.resultTime ? String(r.resultTime).slice(0, 16).replace('T', ' ') : '--',
    status: r.status,
  }));

  const filteredSamples = samples.filter((s) =>
    patientSearch.trim() === '' || s.patientName.includes(patientSearch.trim())
  );

  const handleViewDetail = () => {
    navigate('/hospital/lis/specimen');
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center gap-2">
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
          icon={<CheckCircle className="w-5 h-5" />}
          value={resulted}
          label="已出报告"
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
            {deptStats.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">暂无数据</div>
            ) : (
              <div className="space-y-4">
                {deptStats.map((item) => (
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
            {qcStatuses.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">暂无质控数据</div>
            ) : (
              qcStatuses.map((item) => (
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
         <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
           <CardTitle className="text-base font-medium flex items-center gap-2">
             <AlertTriangle className="w-4 h-4 text-red-500" />
             检验申请与标本队列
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
             <Badge variant="destructive" className="text-xs self-start sm:self-auto">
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
                <TableHead>申请医生</TableHead>
                <TableHead>结果时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSamples.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-sm text-slate-400">
                    {patientSearch ? '未找到匹配患者的标本' : '暂无检验申请记录'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredSamples.map((sample) => (
                  <TableRow key={sample.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-sm text-slate-600">{sample.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{sample.patientName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{sample.item}</TableCell>
                    <TableCell className="text-sm text-slate-600">{sample.dept}</TableCell>
                    <TableCell className="text-sm text-slate-600">{sample.doctor}</TableCell>
                    <TableCell className="text-sm text-slate-600">{sample.receivedAt}</TableCell>
                    <TableCell>
                      {sample.status === 'resulted' ? (
                        <Badge variant="default" className="text-xs bg-emerald-500">
                          <CheckCircle className="w-3 h-3 mr-1" />已出报告
                        </Badge>
                      ) : sample.status === 'processing' || sample.status === 'sampling' ? (
                        <Badge variant="secondary" className="text-xs">
                          <Activity className="w-3 h-3 mr-1" />检测中
                        </Badge>
                      ) : sample.status === 'cancelled' ? (
                        <Badge variant="outline" className="text-xs text-slate-500">
                          <XCircle className="w-3 h-3 mr-1" />已取消
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">
                          <Clock className="w-3 h-3 mr-1" />待采样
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
