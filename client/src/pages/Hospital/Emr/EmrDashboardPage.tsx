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
    <div className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white px-4 py-4 shadow-[0_10px_30px_-26px_rgba(15,42,74,0.55)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-28px_rgba(15,42,74,0.6)]">
      <div className={`absolute inset-x-0 top-0 h-[3px] ${iconBg}`} />
      <div className="flex items-center gap-3">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
          <span className={iconColor}>{icon}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[24px] font-bold leading-none tracking-tight text-slate-800">{value}</div>
          <div className="mt-1.5 truncate text-[12px] text-slate-500">{label}</div>
        </div>
        {change !== undefined && (
          <span
            className={`flex shrink-0 items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-medium ${
              changePositive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
            }`}
          >
            {changePositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
    </div>
  );
}

const OVERDUE_HOURS = 72;

function toLocalDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatChineseDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}年${p(d.getMonth() + 1)}月${p(d.getDate())}日`;
}

function formatDateTime(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}年${p(d.getMonth() + 1)}月${p(d.getDate())}日 ${p(d.getHours())}时${p(d.getMinutes())}分`;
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
    <div className="space-y-5 pb-6">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#102b4d] via-[#174a7c] to-[#1f7a83] px-6 py-5 text-white shadow-[0_24px_60px_-42px_rgba(15,42,74,0.85)]">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 backdrop-blur">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-[22px] font-bold tracking-wide">EMR 工作台</h1>
              <p className="mt-0.5 text-[13px] text-blue-100/80">待办病历 · 质控统计 · 今日提醒</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-blue-50 backdrop-blur">
              <Calendar className="h-3.5 w-3.5" />
              {formatChineseDate(new Date())}
            </span>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={<FileText className="w-5 h-5" />}
          value={loading ? '—' : stats.pending.length}
          label="待完成病历"
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value={loading ? '—' : stats.completedThisMonth.length}
          label="本月已完成"
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={loading ? '—' : stats.overdue.length}
          label={`超 ${OVERDUE_HOURS} 小时未完成`}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<BarChart3 className="w-5 h-5" />}
          value={loading ? '—' : `${stats.qcRate}%`}
          label="质控完成率"
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
        />
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* 左侧：待办病历列表 */}
        <Card className="overflow-hidden rounded-2xl border-slate-100 shadow-[0_12px_36px_-30px_rgba(15,42,74,0.55)] lg:col-span-2">
          <CardHeader className="flex flex-col items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-800">
                <Clock className="h-4 w-4 text-blue-600" />
                待办病历列表
              </CardTitle>
              <p className="mt-1 text-[11px] text-slate-400">按最后更新时间从早到晚排序</p>
            </div>
            <div className="flex w-full flex-wrap gap-1 rounded-full bg-slate-100 p-1 sm:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab('pending')}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'pending'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                待完成 ({stats.pending.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quality')}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'quality'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                质控统计
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reminder')}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === 'reminder'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                今日提醒
              </button>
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
                      <TableRow className="border-b border-slate-100 bg-slate-50/80 hover:bg-slate-50/80">
                        <TableHead className="text-[11px] font-medium text-slate-500">文书编号</TableHead>
                        <TableHead className="text-[11px] font-medium text-slate-500">患者姓名</TableHead>
                        <TableHead className="text-[11px] font-medium text-slate-500">科室 / 医师</TableHead>
                        <TableHead className="text-[11px] font-medium text-slate-500">病历类型</TableHead>
                        <TableHead className="text-[11px] font-medium text-slate-500">最后更新</TableHead>
                        <TableHead className="text-[11px] font-medium text-slate-500">状态</TableHead>
                        <TableHead className="text-right text-[11px] font-medium text-slate-500">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingList.map((item) => (
                        <TableRow key={item.id} className="border-b border-slate-50 transition hover:bg-blue-50/40">
                          <TableCell className="font-mono text-xs text-slate-500">{item.docId}</TableCell>
                          <TableCell className="font-medium text-slate-800">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-50 to-cyan-50 ring-1 ring-blue-100">
                                <User className="h-3.5 w-3.5 text-blue-600" />
                              </div>
                              {item.patientName || '未填写患者'}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-slate-600">
                            <div>{getDepartment(item)}</div>
                            <div className="mt-0.5 text-[11px] text-slate-400">{item.doctorName || '未签名'}</div>
                          </TableCell>
                          <TableCell className="text-xs text-slate-600">{item.docName}</TableCell>
                          <TableCell className="text-xs text-slate-500">
                            {formatDateTime(item.updatedAt || item.createdAt)}
                          </TableCell>
                          <TableCell>
                            {getAgeHours(item) > OVERDUE_HOURS ? (
                              <span className="inline-flex rounded-full bg-red-50 px-2 py-1 text-[11px] font-medium text-red-600">超期</span>
                            ) : (
                              <span className="inline-flex rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700">待完成</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              className="h-7 rounded-full bg-blue-600 px-3 text-[11px] hover:bg-blue-700"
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
          <Card className="overflow-hidden rounded-2xl border-slate-100 shadow-[0_12px_36px_-30px_rgba(15,42,74,0.55)]">
            <CardHeader className="border-b border-slate-100 px-4 py-3.5">
              <CardTitle className="text-[14px] font-semibold text-slate-800">快捷操作</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 p-3">
              {[
                { label: '新建门诊病历', icon: <FileText className="w-5 h-5" />, color: 'bg-blue-50 text-blue-600', action: () => navigate('/hospital/emr/outpatient') },
                { label: '新建住院病历', icon: <Stethoscope className="w-5 h-5" />, color: 'bg-emerald-50 text-emerald-600', action: () => navigate('/hospital/emr/inpatient') },
                { label: '医嘱录入', icon: <Pill className="w-5 h-5" />, color: 'bg-amber-50 text-amber-600', action: () => navigate('/hospital/emr/orders') },
                { label: '病历质控', icon: <CheckCircle className="w-5 h-5" />, color: 'bg-violet-50 text-violet-600', action: () => setActiveTab('quality') },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={action.action}
                  className="flex flex-col items-center gap-2 rounded-xl border border-slate-100 bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-blue-100 hover:bg-blue-50/30 hover:shadow-sm"
                >
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.color}`}>
                    {action.icon}
                  </div>
                  <span className="text-[11px] font-medium text-slate-600">{action.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="overflow-hidden rounded-2xl border-slate-100 shadow-[0_12px_36px_-30px_rgba(15,42,74,0.55)]">
            <CardHeader className="border-b border-slate-100 px-4 py-3.5">
              <CardTitle className="flex items-center gap-2 text-[14px] font-semibold text-slate-800">
                <Calendar className="h-4 w-4 text-blue-600" />
                今日排班
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 p-4">
              {loading ? (
                <div className="py-8 text-center text-sm text-slate-400">正在读取排班…</div>
              ) : schedules.length > 0 ? (
                <div className="space-y-2">
                  {schedules.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-slate-800">
                          {item.nurseName || '未命名护士'}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          {item.departmentName || '—'}
                        </div>
                      </div>
                      <span className={`ml-2 shrink-0 rounded-full px-2 py-1 text-[11px] font-medium ${
                        item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.isActive ? item.shiftType : '休息'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-slate-400">
                  <User className="mx-auto mb-2 h-10 w-10 text-slate-300" />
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
