import { useMemo } from 'react';
import {
  CalendarCheck,
  Users,
  UserX,
  Building,
  TrendingUp,
  CalendarClock,
  Stethoscope,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useSchedules, useAppointments } from './storage';
import { useDoctors } from '@client/src/hooks/useDoctors';

export default function AppointmentDashboardPage() {
  const { schedules } = useSchedules();
  const { appointments } = useAppointments();
  const { doctors, loading: doctorsLoading } = useDoctors();

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todaySchedules = schedules.filter((s) => s.date === today && s.status === '可预约');
    const todayTotalSlots = todaySchedules.reduce((sum, s) => sum + s.total, 0);
    const todayBooked = appointments.filter(
      (a) => a.date === today && a.status !== '已取消'
    ).length;
    const noShowCount = appointments.filter((a) => a.status === '爽约').length;
    const deptSet = new Set(schedules.filter((s) => s.status === '可预约').map((s) => s.dept));

    return [
      { label: '今日号源', value: todayTotalSlots, unit: '个', icon: CalendarCheck, color: 'bg-blue-500' },
      { label: '今日预约', value: todayBooked, unit: '人次', icon: Users, color: 'bg-emerald-500' },
      { label: '爽约数', value: noShowCount, unit: '人', icon: UserX, color: 'bg-red-500' },
      { label: '出诊科室', value: deptSet.size, unit: '个', icon: Building, color: 'bg-purple-500' },
    ];
  }, [schedules, appointments]);

  // 科室预约排行
  const deptRanking = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of appointments) {
      if (a.status === '已取消') continue;
      map.set(a.dept, (map.get(a.dept) || 0) + 1);
    }
    const arr = Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    return arr;
  }, [appointments]);
  const maxDept = deptRanking.length > 0 ? Math.max(...deptRanking.map((d) => d.count)) : 0;

  // 科室号源实时监控
  const deptAvailability = useMemo(() => {
    const map = new Map<string, { total: number; booked: number }>();
    for (const s of schedules) {
      if (!map.has(s.dept)) map.set(s.dept, { total: 0, booked: 0 });
      const d = map.get(s.dept)!;
      d.total += s.total;
    }
    for (const a of appointments) {
      if (a.status === '已取消') continue;
      const d = map.get(a.dept);
      if (d) d.booked += 1;
    }
    return Array.from(map.entries())
      .map(([dept, { total, booked }]) => ({
        dept,
        remaining: Math.max(0, total - booked),
        total,
        booked,
      }))
      .slice(0, 6);
  }, [schedules, appointments]);

  // 今日出诊医生
  const todayDoctors = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const docIds = new Set(
      schedules.filter((s) => s.date === today && s.status === '可预约').map((s) => s.doctorId)
    );
    return doctors.filter((d) => docIds.has(d.id));
  }, [schedules, doctors]);

  // 爽约名单
  const noShows = useMemo(() => {
    const map = new Map<string, { name: string; count: number; lastTime: string }>();
    for (const a of appointments) {
      if (a.status !== '爽约') continue;
      const key = a.patientName;
      if (!map.has(key)) {
        map.set(key, { name: key, count: 0, lastTime: a.noShowTime || a.createdAt });
      }
      const entry = map.get(key)!;
      entry.count += 1;
      if ((a.noShowTime || a.createdAt) > entry.lastTime) {
        entry.lastTime = a.noShowTime || a.createdAt;
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [appointments]);

  return (
    <div className="space-y-4">
      {/* 顶部统计卡 */}
      <div className="grid grid-cols-4 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-slate-800">{stat.value}</span>
                    <span className="text-xs text-slate-400">{stat.unit}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    共 {schedules.length} 个排班
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <Icon size={20} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* 科室预约排行 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">科室预约排行TOP10</h3>
          </div>
          <div className="space-y-2">
            {deptRanking.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">暂无预约数据</p>
            ) : (
              deptRanking.map((dept, i) => (
                <div key={dept.name} className="flex items-center gap-2">
                  <span className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                    i < 3 ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {i + 1}
                  </span>
                  <span className="text-xs text-slate-600 w-16 flex-shrink-0">{dept.name}</span>
                  <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        i < 3 ? 'bg-gradient-to-r from-blue-500 to-blue-400' : 'bg-gradient-to-r from-slate-300 to-slate-200'
                      } flex items-center justify-end pr-2`}
                      style={{ width: `${maxDept > 0 ? (dept.count / maxDept) * 100 : 0}%` }}
                    >
                      <span className="text-[10px] text-white font-medium">{dept.count}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 今日出诊医生 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Stethoscope size={16} className="text-emerald-500" />
              今日出诊医生
            </h3>
            <span className="text-xs text-slate-400">
              {todayDoctors.length} 位
            </span>
          </div>
          {doctorsLoading ? (
            <div className="py-8 text-center">
              <div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : todayDoctors.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">今日暂无排班</p>
          ) : (
            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              {todayDoctors.map((doc) => (
                <div key={doc.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Stethoscope size={14} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 font-medium truncate">{doc.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {doc.department} · {doc.title}
                    </p>
                  </div>
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex-shrink-0">
                    出诊中
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 爽约名单 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <AlertCircle size={16} className="text-red-500" />
              爽约名单
            </h3>
          </div>
          <div className="space-y-2">
            {noShows.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">暂无爽约记录</p>
            ) : (
              noShows.map((p, i) => (
                <div key={i} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">
                      {p.name.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm text-slate-700">{p.name}</p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Clock size={10} />
                        {p.lastTime.slice(0, 16).replace('T', ' ')}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                    爽约{p.count}次
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 号源实时监控 */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <CalendarClock size={16} className="text-blue-600" />
            号源实时监控
          </h3>
          <span className="text-xs text-slate-400">全部排班剩余号源</span>
        </div>
        {deptAvailability.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">暂无排班数据</p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {deptAvailability.map((dept) => {
              const rate = dept.total > 0 ? (dept.booked / dept.total) * 100 : 0;
              return (
                <div key={dept.dept} className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm font-medium text-slate-700 mb-2">{dept.dept}</p>
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-blue-600">号源</span>
                        <span className="text-slate-500">{dept.booked}/{dept.total}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">
                      剩余 <span className="text-emerald-600 font-medium">{dept.remaining}</span> 号
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
