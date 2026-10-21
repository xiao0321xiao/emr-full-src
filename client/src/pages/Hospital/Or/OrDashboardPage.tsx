import { useState } from 'react';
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
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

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

const OR_ROOMS = [
  { id: 'OR-01', status: 'active', surgery: '冠状动脉旁路移植术', surgeon: '王主任', patient: '张大爷', startTime: '08:30', expectedEnd: '12:00' },
  { id: 'OR-02', status: 'active', surgery: '全髋关节置换术', surgeon: '李主任', patient: '刘大爷', startTime: '09:00', expectedEnd: '11:30' },
  { id: 'OR-03', status: 'cleaning', surgery: '阑尾切除术', surgeon: '赵医生', patient: '陈小明', startTime: '08:00', expectedEnd: '09:30' },
  { id: 'OR-04', status: 'idle', surgery: '-', surgeon: '-', patient: '-', startTime: '-', expectedEnd: '-' },
  { id: 'OR-05', status: 'active', surgery: '腹腔镜胆囊切除术', surgeon: '孙主任', patient: '周阿姨', startTime: '09:30', expectedEnd: '11:00' },
  { id: 'OR-06', status: 'idle', surgery: '-', surgeon: '-', patient: '-', startTime: '-', expectedEnd: '-' },
  { id: 'OR-07', status: 'preparing', surgery: '前列腺电切术', surgeon: '钱主任', patient: '吴大爷', startTime: '10:30', expectedEnd: '12:30' },
  { id: 'OR-08', status: 'cleaning', surgery: '甲状腺次全切除术', surgeon: '郑医生', patient: '王女士', startTime: '07:30', expectedEnd: '09:30' },
];

const TODAY_SURGERIES = [
  { id: 'S001', time: '07:30', room: 'OR-08', patient: '王女士', surgery: '甲状腺次全切除术', surgeon: '郑医生', status: 'completed', duration: '2h' },
  { id: 'S002', time: '08:00', room: 'OR-03', patient: '陈小明', surgery: '阑尾切除术', surgeon: '赵医生', status: 'completed', duration: '1.5h' },
  { id: 'S003', time: '08:30', room: 'OR-01', patient: '张大爷', surgery: '冠状动脉旁路移植术', surgeon: '王主任', status: 'ongoing', duration: '3.5h' },
  { id: 'S004', time: '09:00', room: 'OR-02', patient: '刘大爷', surgery: '全髋关节置换术', surgeon: '李主任', status: 'ongoing', duration: '2.5h' },
  { id: 'S005', time: '09:30', room: 'OR-05', patient: '周阿姨', surgery: '腹腔镜胆囊切除术', surgeon: '孙主任', status: 'ongoing', duration: '1.5h' },
  { id: 'S006', time: '10:30', room: 'OR-07', patient: '吴大爷', surgery: '前列腺电切术', surgeon: '钱主任', status: 'preparing', duration: '2h' },
  { id: 'S007', time: '13:00', room: 'OR-03', patient: '孙先生', surgery: '腹股沟疝修补术', surgeon: '赵医生', status: 'pending', duration: '1h' },
  { id: 'S008', time: '13:30', room: 'OR-08', patient: '李阿姨', surgery: '乳腺肿块切除术', surgeon: '郑医生', status: 'pending', duration: '1.5h' },
  { id: 'S009', time: '14:00', room: 'OR-04', patient: '马大爷', surgery: '白内障超声乳化术', surgeon: '冯医生', status: 'pending', duration: '0.5h' },
  { id: 'S010', time: '14:30', room: 'OR-06', patient: '朱女士', surgery: '鼻中隔矫正术', surgeon: '陈医生', status: 'pending', duration: '1.5h' },
];

const SURGERY_TYPES = [
  { name: '普外科', count: 8, percent: 32, color: 'bg-blue-500' },
  { name: '骨科', count: 5, percent: 20, color: 'bg-emerald-500' },
  { name: '心胸外科', count: 4, percent: 16, color: 'bg-red-500' },
  { name: '泌尿外科', count: 3, percent: 12, color: 'bg-amber-500' },
  { name: '神经外科', count: 2, percent: 8, color: 'bg-purple-500' },
  { name: '眼科', count: 2, percent: 8, color: 'bg-cyan-500' },
  { name: '耳鼻喉科', count: 1, percent: 4, color: 'bg-pink-500' },
];

export default function OrDashboardPage() {
  const activeCount = OR_ROOMS.filter((r) => r.status === 'active').length;
  const idleCount = OR_ROOMS.filter((r) => r.status === 'idle').length;
  const completedCount = TODAY_SURGERIES.filter((s) => s.status === 'completed').length;
  const ongoingCount = TODAY_SURGERIES.filter((s) => s.status === 'ongoing').length;
  const pendingCount = TODAY_SURGERIES.filter((s) => s.status === 'pending' || s.status === 'preparing').length;
  const maxCount = Math.max(...SURGERY_TYPES.map((t) => t.count), 1);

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
          value={TODAY_SURGERIES.length}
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
          value={`${activeCount}/${OR_ROOMS.length}`}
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {OR_ROOMS.map((room) => (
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
            {SURGERY_TYPES.map((type) => (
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
            ))}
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
          <div className="relative">
            <div className="absolute left-16 top-0 bottom-0 w-0.5 bg-slate-200" />
            <div className="space-y-4">
              {TODAY_SURGERIES.map((surgery) => (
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
        </CardContent>
      </Card>
    </div>
  );
}
