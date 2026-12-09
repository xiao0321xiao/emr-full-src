import { useState, useEffect } from 'react';
import { getOperatingRooms, listSurgeryRequests } from '@client/src/api/his';
import { INITIAL_ROOMS } from './constants';
import {
  LayoutDashboard,
  Scissors,
  Clock,
  CheckCircle,
  PlayCircle,
  Building2,
  CalendarClock,
  PieChart,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

interface OrRoom {
  id: string;
  status: 'active' | 'idle' | 'cleaning' | 'preparing';
  surgery: string;
  surgeon: string;
  patient: string;
  startTime: string;
  expectedEnd: string;
}

interface TodaySurgery {
  id: string;
  time: string;
  room: string;
  patient: string;
  surgery: string;
  surgeon: string;
  status: 'completed' | 'ongoing' | 'preparing' | 'pending';
  duration: string;
  type: string;
}

const OR_ROOMS: OrRoom[] = [];

// 种子手术数据（已清空：默认不再注入示例数据，由用户真实录入）
const SEED_SURGERIES: { id: string; room: string; startTime: string; duration: number; patient: string; surgery: string; surgeon: string; type: string; anesthesiaType: string; surgeryDate?: string }[] = [];

function toDashboardSurgery(s: { id: string; room: string; startTime: string; duration: number; patient: string; surgery: string; surgeon: string; type: string; anesthesiaType: string }): TodaySurgery {
  return {
    id: s.id,
    time: s.startTime,
    room: s.room,
    patient: s.patient,
    surgery: s.surgery,
    surgeon: s.surgeon,
    status: 'pending',
    duration: `${s.duration}h`,
    type: s.type,
  };
}

function toDashboardRoom(r: { id: string; code: string; name: string; status: string }): OrRoom {
  return {
    id: r.code || r.id,
    status: (r.status === '使用中' ? 'active' : r.status === '清洁中' ? 'cleaning' : r.status === '维护中' ? 'preparing' : 'idle') as OrRoom['status'],
    surgery: '',
    surgeon: '',
    patient: '',
    startTime: '',
    expectedEnd: '',
  };
}

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  iconBg: string;
  iconColor: string;
}

function StatCard({ icon, value, label, iconBg, iconColor }: StatCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <span className={iconColor}>{icon}</span>
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function OrDashboardPage() {
  const [roomSource, setRoomSource] = useState<{ id: string; code: string; name: string; status: string }[]>(INITIAL_ROOMS);
  const [surgerySource, setSurgerySource] = useState<TodaySurgery[]>([]);

  useEffect(() => {
    let cancelled = false;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    Promise.all([getOperatingRooms(), listSurgeryRequests({ page: 1, pageSize: 500 })])
      .then(([roomsData, requests]) => {
        if (cancelled) return;
        const nextRooms = Array.isArray(roomsData)
          ? (roomsData as unknown as { id: string; code: string; name: string; status: string }[])
          : [];
        if (nextRooms.length > 0) setRoomSource(nextRooms);
        const items = requests.items || [];
        const mapped: TodaySurgery[] = [];
        for (const r of items) {
          if ((r.scheduledDate || '') !== today) continue;
          let status: TodaySurgery['status'] = 'pending';
          if (r.status === 'completed') status = 'completed';
          else if (r.status === 'in_progress') status = 'ongoing';
          else if (r.status === 'scheduled' || r.status === 'approved') status = 'preparing';
          mapped.push({
            id: r.id,
            time: r.scheduledTime || '',
            room: r.room || '',
            patient: r.patientName || '',
            surgery: r.surgeryName || '',
            surgeon: r.surgeonName || '',
            status,
            duration: r.estimatedDuration ? `${r.estimatedDuration}h` : '',
            type: r.surgeryType === 'emergency' ? '急诊手术' : '择期手术',
          });
        }
        setSurgerySource(mapped);
      })
      .catch(() => {
        if (!cancelled) setSurgerySource([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rooms = roomSource.map(toDashboardRoom);
  const surgeries = surgerySource;

  const activeCount = rooms.filter((r) => r.status === 'active').length;
  const completedCount = surgeries.filter((s) => s.status === 'completed').length;
  const ongoingCount = surgeries.filter((s) => s.status === 'ongoing').length;
  const pendingCount = surgeries.filter(
    (s) => s.status === 'pending' || s.status === 'preparing',
  ).length;

  const typeCounts = surgeries.reduce<Record<string, number>>((acc, s) => {
    acc[s.type] = (acc[s.type] || 0) + 1;
    return acc;
  }, {});
  const surgeryTypes = Object.entries(typeCounts).map(([name, count]) => ({
    name,
    count,
    percent: surgeries.length > 0 ? Math.round((count / surgeries.length) * 100) : 0,
    color: 'bg-blue-500',
  }));
  const maxCount = surgeryTypes.length > 0 ? Math.max(...surgeryTypes.map((t) => t.count)) : 1;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="text-xs bg-red-500">使用中</Badge>;
      case 'idle':
        return <Badge className="text-xs bg-emerald-500">空闲</Badge>;
      case 'cleaning':
        return <Badge className="text-xs bg-amber-500">消毒中</Badge>;
      case 'preparing':
        return <Badge className="text-xs bg-blue-500">准备中</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">未知</Badge>;
    }
  };

  const getStatusBorder = (status: string) => {
    switch (status) {
      case 'active': return 'border-red-300 bg-red-50';
      case 'idle': return 'border-emerald-300 bg-emerald-50';
      case 'cleaning': return 'border-amber-300 bg-amber-50';
      case 'preparing': return 'border-blue-300 bg-blue-50';
      default: return 'border-slate-200 bg-white';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <LayoutDashboard className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">手术麻醉系统</h1>
          <p className="text-sm text-slate-500">手术中心概览 · 手术间状态 · 今日手术</p>
        </div>
      </div>

      {/* 顶部统计 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard
          icon={<Scissors className="w-5 h-5" />}
          value={surgeries.length}
          label="今日手术数"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value={completedCount}
          label="已完成"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<PlayCircle className="w-5 h-5" />}
          value={ongoingCount}
          label="进行中"
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          value={pendingCount}
          label="待开始"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<Building2 className="w-5 h-5" />}
          value={`${activeCount}/${rooms.length}`}
          label="手术间使用"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 手术间状态看板 + 手术类型分布 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              手术间状态看板
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            {rooms.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                暂无手术间数据
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className={`p-3 rounded-lg border transition-all hover:shadow-sm ${getStatusBorder(room.status)}`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold text-slate-700">{room.id}</span>
                      {getStatusBadge(room.status)}
                    </div>
                    {room.status !== 'idle' ? (
                      <>
                        <div className="text-sm font-medium text-slate-800 truncate" title={room.surgery}>
                          {room.surgery}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          主刀：{room.surgeon}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {room.patient} · {room.startTime}
                        </div>
                      </>
                    ) : (
                      <div className="text-sm text-slate-400 mt-2">暂无手术</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-600" />
              手术类型分布
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2.5">
            {surgeryTypes.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-sm">
                暂无手术数据
              </div>
            ) : (
              surgeryTypes.map((type) => (
                <div key={type.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600">{type.name}</span>
                    <span className="text-slate-500">{type.count}台 · {type.percent}%</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${type.color} rounded-full transition-all`}
                      style={{ width: `${(type.count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* 今日手术时间轴 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-blue-600" />
            今日手术时间轴
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {surgeries.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              今日暂无手术安排
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-16 top-0 bottom-0 w-0.5 bg-slate-200" />
              <div className="space-y-4">
                {surgeries.map((surgery) => (
                  <div key={surgery.id} className="flex gap-4 relative">
                    <div className="w-14 flex-shrink-0 text-sm font-mono text-slate-500 text-right pt-0.5">
                      {surgery.time}
                    </div>
                    <div className={`absolute left-16 top-1.5 w-3 h-3 rounded-full border-2 border-white z-10 ${
                      surgery.status === 'completed' ? 'bg-emerald-500' :
                      surgery.status === 'ongoing' ? 'bg-red-500' :
                      surgery.status === 'preparing' ? 'bg-blue-500' :
                      'bg-slate-300'
                    }`} />
                    <div className="ml-10 flex-1 bg-white border border-slate-200 rounded-lg p-3 hover:shadow-sm transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-800">{surgery.patient}</span>
                          <Badge variant="outline" className="text-xs">{surgery.room}</Badge>
                          <span className="text-sm text-slate-600">{surgery.surgery}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">主刀：{surgery.surgeon}</span>
                          <span className="text-xs text-slate-400">预计{surgery.duration}</span>
                          {surgery.status === 'completed' && (
                            <Badge className="text-xs bg-emerald-500"><CheckCircle className="w-3 h-3 mr-1" />已完成</Badge>
                          )}
                          {surgery.status === 'ongoing' && (
                            <Badge className="text-xs bg-red-500"><Activity className="w-3 h-3 mr-1" />进行中</Badge>
                          )}
                          {surgery.status === 'preparing' && (
                            <Badge className="text-xs bg-blue-500"><Clock className="w-3 h-3 mr-1" />准备中</Badge>
                          )}
                          {surgery.status === 'pending' && (
                            <Badge variant="outline" className="text-xs text-slate-500">待开始</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
