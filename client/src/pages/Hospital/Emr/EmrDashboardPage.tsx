import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageLoadTimer } from '@client/src/hooks/usePageLoadTimer';
import {
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Bell,
  User,
  Calendar,
  Stethoscope,
  Pill,
} from 'lucide-react';
import type { DocRecord, HisNurseSchedule } from '@shared/api.interface';
import { emrDocs, his } from '@client/src/api';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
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

const OVERDUE_HOURS = 72;

function toLocalDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateTime(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getDepartment(record: DocRecord): string {
  const dept = record.formData?.department;
  if (typeof dept === 'string' && dept.trim()) return dept;
  return record.doctorName?.trim() || '—';
}

function getAgeHours(record: DocRecord): number {
  const t = new Date(record.updatedAt || record.createdAt).getTime();
  if (Number.isNaN(t)) return 0;
  return (Date.now() - t) / 36e5;
}

export default function EmrDashboardPage() {
  usePageLoadTimer('emr/dashboard');
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pending' | 'quality' | 'reminder'>('pending');
  const [records, setRecords] = useState<DocRecord[]>([]);
  const [schedules, setSchedules] = useState<HisNurseSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const today = toLocalDateString(new Date());
      const [docResult, scheduleResult] = await Promise.allSettled([
        emrDocs.listDocRecords(),
        his.listNurseSchedules({ startDate: today, endDate: today, pageSize: 200 }),
      ]);
      if (!alive) return;
      if (docResult.status === 'fulfilled') {
        setRecords(Array.isArray(docResult.value.items) ? docResult.value.items : []);
      } else {
        setRecords([]);
      }
      if (scheduleResult.status === 'fulfilled') {
        setSchedules(Array.isArray(scheduleResult.value.items) ? scheduleResult.value.items : []);
      } else {
        setSchedules([]);
      }
      setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const stats = useMemo(() => {
    const pending = records.filter((r) => r.status !== 'qc_done');
    const now = new Date();
    const completedThisMonth = records.filter((r) => {
      if (r.status !== 'qc_done') return false;
      const d = new Date(r.updatedAt || r.createdAt);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
    const overdue = pending.filter((r) => getAgeHours(r) > OVERDUE_HOURS);
    const total = records.length;
    const qcDone = records.filter((r) => r.status === 'qc_done').length;
    const qcRate = total > 0 ? ((qcDone / total) * 100).toFixed(1) : '0';
    return { pending, completedThisMonth, overdue, total, qcDone, qcRate };
  }, [records]);

  const pendingList = useMemo(
    () =>
      [...stats.pending].sort(
        (a, b) => new Date(a.updatedAt || a.createdAt).getTime() - new Date(b.updatedAt || b.createdAt).getTime()
      ),
    [stats.pending]
  );

  const qualityStats = useMemo(() => {
    const total = records.length || 1;
    return [
      { category: '草稿', count: records.filter((r) => r.status === 'draft').length, color: 'bg-slate-400' },
      { category: '已保存', count: records.filter((r) => r.status === 'saved').length, color: 'bg-blue-500' },
      { category: '待审核', count: records.filter((r) => r.status === 'pending_review').length, color: 'bg-amber-500' },
      { category: '待质控', count: records.filter((r) => r.status === 'qc_pending').length, color: 'bg-purple-500' },
      { category: '已质控', count: records.filter((r) => r.status === 'qc_done').length, color: 'bg-emerald-500' },
    ].map((item) => ({ ...item, percent: Math.round((item.count / total) * 100) }));
  }, [records]);

  const reminders = useMemo(
    () =>
      stats.overdue.slice(0, 6).map((r) => ({
        id: r.id,
        type: 'warning' as const,
        title: `${r.patientName || '未填写患者'} · ${r.docName}`,
        time: formatDateTime(r.updatedAt || r.createdAt),
        desc: `已超过 ${OVERDUE_HOURS} 小时未完成，请尽快书写并提交。`,
      })),
    [stats.overdue]
  );

  const handleWriteEmr = (type: string) => {
    if (type.includes('住院')) {
      navigate('/hospital/emr/inpatient');
    } else {
      navigate('/hospital/emr/outpatient');
    }
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">EMR 工作台</h1>
            <p className="text-sm text-slate-500">待办病历 · 质控统计 · 今日提醒</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1 text-slate-600">
            <Calendar className="w-4 h-4" />
             {new Date().toLocaleDateString('zh-CN')}
          </Badge>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<FileText className="w-5 h-5" />}
          value={loading ? '—' : stats.pending.length}
          label="待完成病历"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value={loading ? '—' : stats.completedThisMonth.length}
          label="本月已完成"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={loading ? '—' : stats.overdue.length}
          label={`超 ${OVERDUE_HOURS} 小时未完成`}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<BarChart3 className="w-5 h-5" />}
          value={loading ? '—' : `${stats.qcRate}%`}
          label="质控完成率"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 左侧：待办病历列表 */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              待办病历列表
            </CardTitle>
            <div className="flex gap-1 flex-wrap w-full sm:w-auto">
              <Button
                variant={activeTab === 'pending' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('pending')}
                className="text-xs"
              >
                 待完成 ({stats.pending.length})
              </Button>
              <Button
                variant={activeTab === 'quality' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('quality')}
                className="text-xs"
              >
                质控统计
              </Button>
              <Button
                variant={activeTab === 'reminder' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('reminder')}
                className="text-xs"
              >
                今日提醒
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {activeTab === 'pending' && (
              loading ? (
                <div className="py-12 text-center text-sm text-slate-400">正在读取病历数据…</div>
              ) : pendingList.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead>文书编号</TableHead>
                        <TableHead>患者姓名</TableHead>
                        <TableHead>科室/医师</TableHead>
                        <TableHead>病历类型</TableHead>
                        <TableHead>最后更新</TableHead>
                        <TableHead>状态</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingList.map((item) => (
                        <TableRow key={item.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-sm text-slate-600">{item.docId}</TableCell>
                          <TableCell className="font-medium text-slate-800">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              {item.patientName || '未填写患者'}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">
                            <div>{getDepartment(item)}</div>
                            <div className="text-xs text-slate-400">{item.doctorName || '未签名'}</div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{item.docName}</TableCell>
                          <TableCell className="text-sm text-slate-600">
                            {formatDateTime(item.updatedAt || item.createdAt)}
                          </TableCell>
                          <TableCell>
                            {getAgeHours(item) > OVERDUE_HOURS ? (
                              <Badge variant="destructive" className="text-xs">超期</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">待完成</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="default"
                              className="text-xs"
                              onClick={() => handleWriteEmr(item.docName)}
                            >
                              立即书写
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-slate-400">
                  <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无待完成病历
                </div>
              )
            )}

            {activeTab === 'quality' && (
              records.length > 0 ? (
                <div className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    {qualityStats.map((item) => (
                      <div key={item.category} className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-3xl font-bold text-slate-800">{item.count}</div>
                        <div className="text-sm text-slate-500 mt-1">{item.category}</div>
                        <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${item.color} rounded-full`}
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                        <div className="text-xs text-slate-400 mt-1">{item.percent}%</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-slate-400 text-center">
                    共 {records.length} 份文书记录，已质控 {stats.qcDone} 份
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-slate-400">
                  <BarChart3 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无质控数据
                </div>
              )
            )}

            {activeTab === 'reminder' && (
              reminders.length > 0 ? (
                <div className="p-4 space-y-3">
                  {reminders.map((reminder) => (
                    <div
                      key={reminder.id}
                      className="flex gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-amber-100 text-amber-600">
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-800">{reminder.title}</span>
                          <span className="text-xs text-slate-400">{reminder.time}</span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">{reminder.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-slate-400">
                  <Bell className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无超期提醒
                </div>
              )
            )}
          </CardContent>
        </Card>

        {/* 右侧：快捷操作 + 今日排班 */}
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium">快捷操作</CardTitle>
            </CardHeader>
            <CardContent className="p-3 grid grid-cols-2 gap-2">
              {[
                { label: '新建门诊病历', icon: <FileText className="w-5 h-5" />, color: 'bg-blue-100 text-blue-600', action: () => navigate('/hospital/emr/outpatient') },
                { label: '新建住院病历', icon: <Stethoscope className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600', action: () => navigate('/hospital/emr/inpatient') },
                { label: '医嘱录入', icon: <Pill className="w-5 h-5" />, color: 'bg-amber-100 text-amber-600', action: () => navigate('/hospital/emr/orders') },
                { label: '病历质控', icon: <CheckCircle className="w-5 h-5" />, color: 'bg-purple-100 text-purple-600', action: () => setActiveTab('quality') },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={action.action}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-blue-300 transition-colors"
                >
                  <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}>
                    {action.icon}
                  </div>
                  <span className="text-xs text-slate-600">{action.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                今日排班
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {loading ? (
                <div className="py-8 text-center text-sm text-slate-400">正在读取排班…</div>
              ) : schedules.length > 0 ? (
                <div className="space-y-2">
                  {schedules.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-800 truncate">
                          {item.nurseName || '未命名护士'}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {item.departmentName || '—'}
                        </div>
                      </div>
                      <Badge
                        variant={item.isActive ? 'default' : 'secondary'}
                        className="text-xs flex-shrink-0"
                      >
                        {item.isActive ? item.shiftType : '休息'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-slate-400">
                  <User className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  今日暂无排班
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
